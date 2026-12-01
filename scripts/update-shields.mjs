// Writes shields/networks.json and shields/artwork/ from OSM Americana (CC0): its shield definitions
// (https://americanamap.org/shields.json), the colors of its shield artwork (https://americanamap.org/sprites/sprite@2x.json
// and .png) and the artwork itself (the folder icons/ of https://github.com/osm-americana/openstreetmap-americana).
//   node scripts/update-shields.mjs [folder] [icons]
// `folder` has local copies of shields.json, sprite@2x.json and sprite@2x.png in place of the download, and `icons`
// is the folder icons/ of a checkout of Americana in place of the download of each file.
//
// `looks`: a network that Americana draws as a plain shape has that shape and its colors. A network that it draws from
// artwork (most US states, the New Jersey Turnpike, the highways of Japan) has a plain plate in the colors of the
// artwork: the most common color inside it, and the most common color along its edge.
// `variants`: a network that carries a banner in Americana (US:US:Truck, with "TRK" over the shield of US:US) is
// listed with its network, and has the look of that network without the banner.
// `artwork`: the artwork of a network, which a style of map-jr-gl loads from a URL and draws in place of the plate:
// the files of shields/artwork/ for a number of 2, 3 and 4 characters (or one file for each number), the color of the
// number, and `notext` for a logo that has no number.
//
// Left out of `looks`, to keep the styles small, of the networks below a country or a state (a name of three parts
// and more, as "US:NJ:Bergen" or "KR:41:Ansan"): the county roads of the United States (the blue pentagon with a
// yellow number, about 500 networks), and each network whose sign is a white plate with a black outline (about 650),
// which is the neutral plate of the styles but for the color of the number. The others are kept: the turnpikes,
// parkways and toll roads of the United States, the departmental roads of France, the expressways of China, the
// prefectural roads of Japan, the state routes of Australia.
import {readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync} from 'node:fs';
import {optimize} from 'svgo';
import {decode as png} from '../lib/png.mjs';
import {pixels} from '../lib/artwork.mjs';

const HOST = 'https://americanamap.org/', ICONS = 'https://raw.githubusercontent.com/osm-americana/openstreetmap-americana/main/icons/', [dir, icons] = process.argv.slice(2);
const get = async (file, as) => dir ? (as === 'json' ? JSON.parse(readFileSync(`${dir}/${file}`, 'utf8')) : readFileSync(`${dir}/${file}`)) : as === 'json' ? (await fetch(HOST + file)).json() : Buffer.from(await (await fetch(HOST + file)).arrayBuffer());
const defs = await get('shields.json', 'json'), sprites = await get(dir ? 'sprite@2x.json' : 'sprites/sprite@2x.json', 'json'), sheet = png(await get(dir ? 'sprite@2x.png' : 'sprites/sprite@2x.png'));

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

// The shapes Americana draws, as the shapes of this repository (shields/shapes.mjs). A shape with no shape of its own
// here gets the plate, and so does a pentagon with its point up and a trapezoid with its short side up, which are
// drawn here the other way up (one network each: South Africa, the secondary highways of Ontario).
const SAME = ['escutcheon', 'fishhead', 'diamond'];
const SHAPE = ({drawFunc: f, params: p = {}}) => ({roundedRectangle: 'rect', pill: 'pill', ellipse: 'pill', hexagonHorizontal: 'hex', hexagonVertical: 'hex_upright', octagonVertical: 'octagon'})[f]
    ?? (SAME.includes(f) || f === 'pentagon' && p.pointUp === false || f === 'trapezoid' && !p.shortSideUp ? f : 'rect');
/** The look of a network: {shape, background, border, text}, or nothing for one that is left out. */
function look(network, def) {
    if (def.shapeBlank) {
        const p = def.shapeBlank.params ?? {};
        return {shape: SHAPE(def.shapeBlank), background: hex(p.fillColor), border: hex(p.strokeColor), text: hex(def.textColor ?? 'black')};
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

/**
 * The networks, and a network of its own for each route number that Americana draws in another way
 * (`overrideByRef`): `<network>|<ref>`, with the definition of the network and what the number changes in it, as
 * the QEW of CA:ON:primary is blue and yellow, and each lake of GLCT has its own logo. The style chooses such an entry
 * for a road of the network with the number. (Left out: a route drawn by a function of Americana's own, the belts of
 * Pittsburgh and the routes of Branson.) And `<network>|`, with no number, for the logo that Americana draws for a
 * route of the network that has none (`noref`: the Natchez Trace Parkway, the Florida Turnpike): artwork only.
 */
const CUSTOM = ['paBelt', 'branson'];
const entries = Object.entries(defs.networks).filter(([network]) => network !== 'default').flatMap(([network, {overrideByRef, ...def}]) => [[network, def, network],
    ...Object.entries(overrideByRef ?? {}).map(([ref, o]) => [`${network}|${ref}`, {...def, ...o}, network]).filter(([, d]) => !CUSTOM.includes(d.shapeBlank?.drawFunc)),
    ...def.noref?.spriteBlank ? [[`${network}|`, {...def, ...def.noref, notext: true, padding: undefined}, network]] : []]);
const looks = new Map(), variants = {};
let skipped = 0;
for (const [network, def, of] of entries) {
    if (network.endsWith('|')) continue;
    const v = look(of, def), local = of.split(':').length > 2;
    if (!v || !/^#[0-9a-f]{6}$/i.test(v.background + '')) { skipped++; continue; }
    if (local && (def.shapeBlank?.drawFunc === 'pentagon' || v.background === '#ffffff' && v.border === '#000000')) { skipped++; continue; }
    const key = JSON.stringify(v);
    looks.set(key, [...(looks.get(key) ?? []), network]);
}
// (A variant of a network that has a definition of its own is no variant, and one of two networks is of the first.)
for (const [network, def] of Object.entries(defs.networks)) for (const child of Object.keys(def.bannerMap ?? {})) if (!defs.networks[child]) variants[child] ??= network;
const out = [...looks].map(([key, networks]) => ({...JSON.parse(key), networks: networks.sort()})).sort((a, b) => b.networks.length - a.networks.length);
const sorted = Object.fromEntries(Object.entries(variants).sort(([a], [b]) => a < b ? -1 : 1));

// The artwork. A file of shields/artwork/ is a file of Americana, made small, with its size and a viewBox.
// - Americana can draw artwork in other colors (its black as `colorLighten`, its white as `colorDarken`, and what is
//   between them in between): such a file has the colors in its name, and a filter that gives each color its place.
// - Americana sets the number in a box of the artwork, which is not always in its middle. A style sets the number in
//   the middle of an image, so such a file has empty space on one side, which puts the box in the middle: its name
//   has the pixels (`.o0_2`: the box is 2 pixels below the middle of the artwork). Less than a pixel is left as it is.
// - Americana draws the number of a few networks across the lines of their artwork, with a halo (`textHaloColor`):
//   the map of DC and the outline of Oklahoma. A style has no halo for a number on artwork, so such a file has a
//   cutout in the color of the halo where the number goes: a rounded rectangle of the box of the number.
const folder = new URL('../shields/artwork/', import.meta.url), files = new Map(), art = new Map(), drawing = new Map();
const read = async name => icons ? readFileSync(`${icons}/${name}.svg`, 'utf8') : (await fetch(`${ICONS}${name}.svg`)).text();
const n2 = v => String(Math.round(v * 100) / 100);
const channels = c => rgb(hex(c)).map(v => v / 255), short = v => String(Math.round(v * 1000) / 1000);
async function file(name, lighten, darken, [dx, dy] = [0, 0], padding, halo) {
    const id = name.replace(/^shield_?/, '') + (lighten || darken ? `-${hex(lighten ?? 'black').slice(1)}-${hex(darken ?? 'white').slice(1)}` : '') + (dx || dy ? `.o${dx}_${dy}` : '');
    if (files.has(id)) return id;
    // (A file of elements with the prefix `svg:`, as shield_us_pipc, is the same without it: else svgo keeps its
    // Inkscape data, and the root is no `<svg ...>`.)
    let svg = (await read(name)).replace(/<(\/?)svg:/g, '<$1').replace(/<svg\b(?![^>]*\sxmlns=)/, '<svg xmlns="http://www.w3.org/2000/svg"');
    svg = optimize(svg, {multipass: true, floatPrecision: 2, plugins: ['preset-default', 'removeScripts']}).data;
    const root = /<svg[^>]*>/.exec(svg)[0], size = ['width', 'height'].map(k => +new RegExp(` ${k}="([\\d.]+)"`).exec(root)?.[1]);
    if (!size.every(v => v > 0)) throw new Error(`${name}: the artwork has no width and height.`);
    const box = (/viewBox="([^"]*)"/.exec(root)?.[1] ?? `0 0 ${size.join(' ')}`).split(/[\s,]+/).map(Number);
    // (The canvas grows by two times the distance, on the side away from the box, in the units of the viewBox.)
    const grown = [0, 1].map(i => [dx, dy][i] * box[i + 2] / size[i]), canvas = [box[0] + Math.min(0, 2 * grown[0]), box[1] + Math.min(0, 2 * grown[1]), box[2] + 2 * Math.abs(grown[0]), box[3] + 2 * Math.abs(grown[1])].map(v => Math.round(v * 100) / 100);
    svg = svg.replace(root, root.replace(/ (?:viewBox|width|height)="[^"]*"/g, '').replace('<svg', `<svg viewBox="${canvas.join(' ')}" width="${size[0] + 2 * Math.abs(dx)}" height="${size[1] + 2 * Math.abs(dy)}"`));
    if (lighten || darken) {
        const l = channels(lighten ?? 'black'), d = channels(darken ?? 'white'), row = i => [0, 1, 2].map(j => i === j ? short(d[i] - l[i]) : 0).join(' ') + ` 0 ${short(l[i])}`;
        if (/id="r"|<filter/.test(svg)) throw new Error(`${name}: the artwork has a filter already.`);
        svg = svg.replace(/(<svg[^>]*>)([\s\S]*)<\/svg>/, `$1<filter id="r" filterUnits="userSpaceOnUse" x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" color-interpolation-filters="sRGB"><feColorMatrix values="${row(0)} ${row(1)} ${row(2)} 0 0 0 1 0"/></filter><g filter="url(#r)">$2</g></svg>`);
    }
    // (After the filter, whose region is in the units of the drawing.)
    svg = pixels(svg);
    if (halo) {
        // (The box is in the middle of the file, which has grown for that: see above.)
        const W = size[0] + 2 * Math.abs(dx), H = size[1] + 2 * Math.abs(dy), w = size[0] - (padding.left ?? 0) - (padding.right ?? 0), h = size[1] - (padding.top ?? 0) - (padding.bottom ?? 0);
        svg = svg.replace(/<\/svg>$/, `<rect x="${n2((W - w) / 2)}" y="${n2((H - h) / 2)}" width="${n2(w)}" height="${n2(h)}" rx="1.5" fill="${hex(halo)}"/></svg>`);
    }
    files.set(id, svg + '\n');
    drawing.set(id, size);
    return id;
}
// Left out: artwork that is a plain white shape with an outline, where the same shape is for each city or region of
// a country (the cities and provinces of Korea, the states of Venezuela, the cities of the Netherlands). It is 203
// networks, which a style would name for a shape that is little more than a plate. (The shield with a crossbar of
// the states of Mexico and of the departments of Peru is kept: it is one shape for 54 networks.)
const PLAIN = [[/^KR:/, /^shield_kr_municipal/], [/^VE:/, /^shield_ve_t/], [/^NL:/, /^shield_nl_city/]];
for (const [network, def] of entries) {
    if (!def.spriteBlank || PLAIN.some(([of, sprite]) => of.test(network) && sprite.test([def.spriteBlank].flat()[0]))) continue;
    // (The box of the number is the image less its padding. A logo has no number.)
    const p = def.padding ?? {}, offset = def.notext ? [0, 0] : [((p.left ?? 0) - (p.right ?? 0)) / 2, ((p.top ?? 0) - (p.bottom ?? 0)) / 2].map(v => Math.abs(v) >= 1 ? Math.round(v) : 0);
    const images = [];
    for (const name of [def.spriteBlank].flat()) images.push(await file(name, def.colorLighten, def.colorDarken, offset, p, !def.notext && def.textHaloColor));
    // (`box`: the room of the number in each file, the artwork less its padding, in pixels, and `fit` its shape when it
    // is no rectangle, as Americana's textLayout: "ellipse", "southHalfEllipse" or "triangleDown". The style sets the
    // number as large as fits in it.)
    const box = images.map(id => [drawing.get(id)[0] - (p.left ?? 0) - (p.right ?? 0), drawing.get(id)[1] - (p.top ?? 0) - (p.bottom ?? 0)].map(v => Math.round(v * 10) / 10));
    const key = JSON.stringify({images, ...(def.notext ? {notext: true} : {text: hex(def.textColor ?? 'black'), box, ...(def.textLayout && {fit: def.textLayout.constraintFunc})})});
    art.set(key, [...(art.get(key) ?? []), network]);
}
const pictures = [...art].map(([key, networks]) => ({...JSON.parse(key), networks: networks.sort()})).sort((a, b) => b.networks.length - a.networks.length || (a.images[0] < b.images[0] ? -1 : 1));
rmSync(folder, {recursive: true, force: true});
mkdirSync(folder);
for (const [id, svg] of files) writeFileSync(new URL(id + '.svg', folder), svg);

const lines = list => list.map(o => '  ' + JSON.stringify(o)).join(',\n');
writeFileSync(new URL('../shields/networks.json', import.meta.url), `{\n"looks": [\n${lines(out)}\n],\n"variants": ${JSON.stringify(sorted, null, 1).replace(/\n /g, '\n  ').replace(/\n\}$/, '\n}')},\n"artwork": [\n${lines(pictures)}\n]\n}\n`);
console.log(`${out.reduce((n, o) => n + o.networks.length, 0)} networks in ${out.length} looks, and ${Object.keys(variants).length} variants; ${skipped} left out; artwork for ${pictures.reduce((n, o) => n + o.networks.length, 0)} networks in ${readdirSync(folder).length} files`);
