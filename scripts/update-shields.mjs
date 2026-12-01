// Writes shields/networks.json from the shield definitions of OSM Americana (https://americanamap.org/shields.json, CC0)
// and from the colors of its shield artwork (https://americanamap.org/sprites/sprite@2x.json and .png, CC0).
//   node scripts/update-shields.mjs [folder]     (local copies of shields.json, sprite@2x.json and sprite@2x.png in place of the download)
//
// `looks`: a network that Americana draws as a plain shape has that shape and its colors. A network that it draws from
// artwork (most US states, the New Jersey Turnpike, the highways of Japan) has a plain plate in the colors of the
// artwork: the most common color inside it, and the most common color along its edge.
// `variants`: a network that carries a banner in Americana (US:US:Truck, with "TRK" over the shield of US:US) is
// listed with its network, and has the look of that network without the banner.
//
// Left out, to keep the styles small:
// - A network below a country or a state (a name of three parts and more, as "FR:01:D-road" or "CA:ON:primary"),
//   outside the United States: about 670 networks, which make a style a quarter larger.
// - In the United States, the county roads (the blue pentagon with a yellow number, about 500 networks) and each
//   other network below a state whose sign is a black number on white (about 250): that is the neutral plate of the
//   styles. The others are kept: the turnpikes, the parkways, the toll roads and the business routes.
import {readFileSync, writeFileSync} from 'node:fs';
import {inflateSync} from 'node:zlib';

const HOST = 'https://americanamap.org/', dir = process.argv[2];
const get = async (file, as) => dir ? (as === 'json' ? JSON.parse(readFileSync(`${dir}/${file}`, 'utf8')) : readFileSync(`${dir}/${file}`)) : as === 'json' ? (await fetch(HOST + file)).json() : Buffer.from(await (await fetch(HOST + file)).arrayBuffer());
const defs = await get('shields.json', 'json'), sprites = await get(dir ? 'sprite@2x.json' : 'sprites/sprite@2x.json', 'json'), sheet = png(await get(dir ? 'sprite@2x.png' : 'sprites/sprite@2x.png'));

/** The pixels of a PNG of 8 bits for each of red, green, blue and alpha, not interlaced: {width, height, data}. */
function png(file) {
    const chunks = []; let width, height;
    for (let at = 8; at < file.length;) {
        const length = file.readUInt32BE(at), type = file.toString('latin1', at + 4, at + 8), body = file.subarray(at + 8, at + 8 + length);
        if (type === 'IHDR') { width = body.readUInt32BE(0); height = body.readUInt32BE(4); if (body[8] !== 8 || body[9] !== 6 || body[12] !== 0) throw new Error('The sprite is not an RGBA PNG of 8 bits, not interlaced.'); }
        if (type === 'IDAT') chunks.push(body);
        at += length + 12;
    }
    const raw = inflateSync(Buffer.concat(chunks)), stride = width * 4, data = Buffer.alloc(stride * height);
    for (let y = 0; y < height; y++) {
        const filter = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
        for (let i = 0; i < stride; i++) {
            const a = i >= 4 ? data[y * stride + i - 4] : 0, b = y ? data[(y - 1) * stride + i] : 0, c = y && i >= 4 ? data[(y - 1) * stride + i - 4] : 0;
            const p = a + b - c, paeth = Math.abs(p - a) <= Math.abs(p - b) && Math.abs(p - a) <= Math.abs(p - c) ? a : Math.abs(p - b) <= Math.abs(p - c) ? b : c;
            data[y * stride + i] = line[i] + [0, a, b, (a + b) >> 1, paeth][filter];
        }
    }
    return {width, height, data};
}

// The sign colors of Americana. A color of the artwork becomes the nearest of them, so that the pixels between two
// colors do not count as colors of their own.
const PALETTE = ['#ffffff', '#000000', '#003f87', '#bf2033', '#006747', '#ffcd00', '#693f23', '#f38f00', '#652e7f'];
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const nearest = (r, g, b) => PALETTE.reduce((best, hex) => { const [x, y, z] = rgb(hex), d = (r - x) ** 2 + (g - y) ** 2 + (b - z) ** 2; return d < best.d ? {hex, d} : best; }, {d: Infinity}).hex;
const light = hex => { const [r, g, b] = rgb(hex); return .299 * r + .587 * g + .114 * b > 150; };
const NAMED = {white: '#ffffff', black: '#000000'};
/** The share of the pixels inside a piece of artwork that its most common color has at least, to be the color of the plate. */
const DOMINANT = 0.45;
const hex = c => NAMED[c] ?? c;

/** The colors of a piece of artwork: the most common color of its opaque pixels, and the most common one along its edge. */
function artwork(name) {
    const s = sprites[name];
    if (!s) return;
    const at = (x, y) => x < 0 || y < 0 || x >= s.width || y >= s.height ? 0 : sheet.data[((s.y + y) * sheet.width + s.x + x) * 4 + 3];
    const inside = new Map(), edge = new Map(), count = (m, k) => m.set(k, (m.get(k) ?? 0) + 1), most = m => [...m].sort((a, b) => b[1] - a[1])[0]?.[0];
    for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) {
        if (at(x, y) < 200) continue;
        const i = ((s.y + y) * sheet.width + s.x + x) * 4, color = nearest(sheet.data[i], sheet.data[i + 1], sheet.data[i + 2]);
        count([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) < 200) ? edge : inside, color);
    }
    // (A logo of many colors has no color that a plate can take: it is left out.)
    const pixels = [...inside.values()].reduce((a, b) => a + b, 0);
    return inside.size && inside.get(most(inside)) / pixels >= DOMINANT ? {background: most(inside), border: most(edge) ?? most(inside)} : undefined;
}

// The shapes Americana draws, as the shapes of this repository. A shape with no shape of its own here gets the plate.
const SHAPE = {roundedRectangle: 'rect', pill: 'pill', ellipse: 'pill', hexagonHorizontal: 'hex'};
/** The look of a network: {shape, background, border, text}, or nothing for one that is left out. */
function look(network, def) {
    if (def.shapeBlank) {
        const p = def.shapeBlank.params ?? {};
        return {shape: SHAPE[def.shapeBlank.drawFunc] ?? 'rect', background: hex(p.fillColor), border: hex(p.strokeColor), text: hex(def.textColor ?? 'black')};
    }
    if (!def.spriteBlank) return;
    const art = artwork([def.spriteBlank].flat()[0]);
    if (!art) return;
    // (Americana can draw the artwork in other colors: its white as `colorDarken`, and its black as `colorLighten`.)
    let {background, border} = art;
    if (def.colorDarken && background === '#ffffff') background = hex(def.colorDarken);
    if (def.colorLighten && border === '#000000') border = hex(def.colorLighten);
    // An edge in the color of the plate would not show, nor a black one around a dark plate: white around a dark
    // plate, black around a light one.
    if (border === background || border === '#000000' && !light(background)) border = light(background) ? '#000000' : '#ffffff';
    // (Artwork with no number is a logo: the number that the style writes on the plate has the color of the edge,
    // or black or white where that color would not show.)
    const contrast = light(background) ? '#000000' : '#ffffff';
    const text = def.textColor && light(hex(def.textColor)) !== light(background) ? hex(def.textColor) : light(border) !== light(background) ? border : contrast;
    // (A route of a US state has the pill, as the states that Americana draws as an ellipse.)
    return {shape: /^US:[A-Z]{2}$/.test(network) ? 'pill' : 'rect', background, border, text};
}

const SIGN = JSON.stringify(['#ffffff', '#000000', '#000000']);
const looks = new Map(), variants = {};
let skipped = 0;
for (const [network, def] of Object.entries(defs.networks)) {
    if (network === 'default') continue;
    const v = look(network, def), local = network.split(':').length > 2;
    if (!v || !/^#[0-9a-f]{6}$/i.test(v.background + '')) { skipped++; continue; }
    if (local && (!network.startsWith('US:') || def.shapeBlank?.drawFunc === 'pentagon' || JSON.stringify([v.background, v.border, v.text]) === SIGN)) { skipped++; continue; }
    const key = JSON.stringify(v);
    looks.set(key, [...(looks.get(key) ?? []), network]);
}
// (A variant of a network that has a definition of its own is no variant, and one of two networks is of the first.)
for (const [network, def] of Object.entries(defs.networks)) for (const child of Object.keys(def.bannerMap ?? {})) if (!defs.networks[child]) variants[child] ??= network;
const out = [...looks].map(([key, networks]) => ({...JSON.parse(key), networks: networks.sort()})).sort((a, b) => b.networks.length - a.networks.length);
const sorted = Object.fromEntries(Object.entries(variants).sort(([a], [b]) => a < b ? -1 : 1));
writeFileSync(new URL('../shields/networks.json', import.meta.url), `{\n"looks": [\n${out.map(o => '  ' + JSON.stringify(o)).join(',\n')}\n],\n"variants": ${JSON.stringify(sorted, null, 1).replace(/\n /g, '\n  ').replace(/\n\}$/, '\n}')}\n}\n`);
console.log(`${out.reduce((n, o) => n + o.networks.length, 0)} networks in ${out.length} looks, and ${Object.keys(variants).length} variants; ${skipped} left out`);
