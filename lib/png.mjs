// PNG files of 8 bits, not interlaced, with red, green, blue and alpha or with a palette: the sprite of the MapLibre
// styles, and the shield artwork that scripts/update-shields.mjs reads.
import {deflateSync, inflateSync, crc32} from 'node:zlib';

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
/** The byte of a filter type, from the byte, the one to its left (a), the one above (b) and the one above left (c). */
const paeth = (a, b, c) => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; };
const PREDICT = [() => 0, a => a, (a, b) => b, (a, b) => (a + b) >> 1, paeth];

/** The pixels of a PNG file: {width, height, data}, with four bytes for each pixel. */
export function decode(file) {
    const chunks = []; let width, height, type, colors, alphas = Buffer.alloc(0);
    for (let at = 8; at < file.length;) {
        const length = file.readUInt32BE(at), name = file.toString('latin1', at + 4, at + 8), body = file.subarray(at + 8, at + 8 + length);
        if (name === 'IHDR') { width = body.readUInt32BE(0); height = body.readUInt32BE(4); type = body[9]; if (body[8] !== 8 || ![3, 6].includes(type) || body[12] !== 0) throw new Error('png: not an image of 8 bits with alpha or a palette, not interlaced.'); }
        if (name === 'PLTE') colors = body;
        if (name === 'tRNS') alphas = body;
        if (name === 'IDAT') chunks.push(body);
        at += length + 12;
    }
    const bytes = type === 3 ? 1 : 4, raw = inflateSync(Buffer.concat(chunks)), stride = width * bytes, rows = Buffer.alloc(stride * height);
    for (let y = 0; y < height; y++) {
        const predict = PREDICT[raw[y * (stride + 1)]], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
        for (let i = 0; i < stride; i++) rows[y * stride + i] = line[i] + predict(i >= bytes ? rows[y * stride + i - bytes] : 0, y ? rows[(y - 1) * stride + i] : 0, y && i >= bytes ? rows[(y - 1) * stride + i - bytes] : 0);
    }
    if (type === 6) return {width, height, data: rows};
    // (A palette: each byte is the number of a color, which is opaque when the file gives it no alpha.)
    const data = Buffer.alloc(width * height * 4);
    for (let i = 0; i < rows.length; i++) data.set([colors[rows[i] * 3], colors[rows[i] * 3 + 1], colors[rows[i] * 3 + 2], alphas[rows[i]] ?? 255], i * 4);
    return {width, height, data};
}

const chunk = (type, body) => { const out = Buffer.alloc(body.length + 12); out.writeUInt32BE(body.length, 0); out.write(type, 4, 'latin1'); body.copy(out, 8); out.writeUInt32BE(crc32(out.subarray(4, body.length + 8)), body.length + 8); return out; };
const file = (width, height, type, ...chunks) => { const header = Buffer.alloc(13); header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header.set([8, type, 0, 0, 0], 8); return Buffer.concat([SIGNATURE, chunk('IHDR', header), ...chunks, chunk('IEND', Buffer.alloc(0))]); };
const deflate = raw => chunk('IDAT', deflateSync(raw, {level: 9, memLevel: 9}));

/**
 * A PNG file of the pixels, as small as zlib makes it: each row has the filter that leaves the smallest bytes (the
 * sum of their distances from zero, as libpng chooses it), and the rows are deflated at the highest level.
 */
export function encode({width, height, data}) {
    const stride = width * 4, raw = Buffer.alloc((stride + 1) * height), line = Buffer.alloc(stride);
    for (let y = 0; y < height; y++) {
        let best = Infinity;
        for (let type = 0; type < 5; type++) {
            let sum = 0;
            for (let i = 0; i < stride; i++) {
                const v = (data[y * stride + i] - PREDICT[type](i >= 4 ? data[y * stride + i - 4] : 0, y ? data[(y - 1) * stride + i] : 0, y && i >= 4 ? data[(y - 1) * stride + i - 4] : 0)) & 255;
                line[i] = v; sum += v < 128 ? v : 256 - v;
            }
            if (sum < best) { best = sum; raw[y * (stride + 1)] = type; line.copy(raw, y * (stride + 1) + 1); }
        }
    }
    return file(width, height, 6, deflate(raw));
}

/**
 * A PNG file of the pixels with a palette of 256 colors at most, which is a quarter of the size for a sprite of
 * icons. With more colors than that, each pixel gets the nearest color of the palette, and the palette is made for
 * the pixels:
 * - The colors that are near each other share one color of the palette, the middle of them (k-means). They are
 *   compared as they draw, that is with the alpha multiplied in, so that the color of a pixel that is nearly
 *   transparent counts for little, and a color counts by the number of its pixels.
 * - A color that fills an area (a square of four pixels, a few times) and that would get a color of the palette
 *   that is off is in the palette as it is, so that the color of a plain icon and of an outline stays exact.
 */
export function encodeIndexed({width, height, data}, most = 256) {
    // The colors of the image, each with the number of its pixels. (A transparent pixel has no color.)
    const pixel = i => data[i * 4 + 3] ? data.readUInt32BE(i * 4) : 0, counts = new Map(), areas = new Map();
    for (let i = 0; i < width * height; i++) {
        const c = pixel(i);
        counts.set(c, (counts.get(c) ?? 0) + 1);
        if (i % width < width - 1 && i < width * (height - 1) && pixel(i + 1) === c && pixel(i + width) === c && pixel(i + width + 1) === c) areas.set(c, (areas.get(c) ?? 0) + 1);
    }
    const colors = [...counts.keys()].sort((a, b) => a - b), n = colors.length, weight = colors.map(c => counts.get(c));
    const point = c => { const a = c & 255; return [(c >>> 24) * a / 255, (c >>> 16 & 255) * a / 255, (c >>> 8 & 255) * a / 255, a]; };
    const P = colors.map(point), far = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 + (p[3] - q[3]) ** 2;
    let centers = P, label = colors.map((_, i) => i);
    const assign = () => { label = P.map(p => { let k = 0, d = Infinity; for (let c = 0; c < centers.length; c++) { const e = far(p, centers[c]); if (e < d) { d = e; k = c; } } return k; }); };
    // A palette of `size` colors for the pixels: the most common color and then each time the color that is furthest
    // from those it has; then each color goes to the nearest of them, and each of them to the middle of its colors,
    // 40 times.
    const fit = size => {
        const nearest = P.map(() => Infinity);
        centers = [];
        for (let next = weight.indexOf(Math.max(...weight)); centers.length < size;) {
            const center = P[next];
            centers.push([...center]);
            let best = -1;
            for (let i = 0; i < n; i++) { nearest[i] = Math.min(nearest[i], far(P[i], center)); if (nearest[i] * Math.sqrt(weight[i]) > best) { best = nearest[i] * Math.sqrt(weight[i]); next = i; } }
        }
        for (let round = 0; round < 40; round++) {
            assign();
            const sums = centers.map(() => [0, 0, 0, 0, 0]);
            for (let i = 0; i < n; i++) { const s = sums[label[i]]; for (let j = 0; j < 4; j++) s[j] += P[i][j] * weight[i]; s[4] += weight[i]; }
            centers = centers.map((c, k) => sums[k][4] ? sums[k].slice(0, 4).map(v => v / sums[k][4]) : c);
        }
        assign();
    };
    if (n > most) {
        fit(most);
        // A color that fills an area, and whose color of the palette is off: it is in the palette as it is, and the
        // others share the rest.
        const off = colors.map((c, i) => i).filter(i => areas.get(colors[i]) >= AREA && far(P[i], centers[label[i]]) > OFF ** 2).sort((a, b) => weight[b] - weight[a]).slice(0, most / 4);
        if (off.length) { fit(most - off.length); centers.push(...off.map(i => [...P[i]])); assign(); }
    }
    // The palette, with the colors that are not opaque first, so that the file lists the alpha of those only.
    const byte = v => Math.max(0, Math.min(255, Math.round(v))), entry = c => { const a = byte(c[3]); return a ? [byte(c[0] * 255 / a), byte(c[1] * 255 / a), byte(c[2] * 255 / a), a] : [0, 0, 0, 0]; };
    const used = [...new Set(label)], entries = used.map(k => entry(centers[k])), order = used.map((_, i) => i).sort((a, b) => (entries[a][3] === 255) - (entries[b][3] === 255) || a - b);
    const place = new Map(order.map((i, at) => [used[i], at])), index = new Map(colors.map((c, i) => [c, place.get(label[i])]));
    const palette = order.map(i => entries[i]), clear = palette.filter(e => e[3] < 255).length;
    // (With a palette, a row is smallest as it is: no filter.)
    const raw = Buffer.alloc((width + 1) * height);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) raw[y * (width + 1) + 1 + x] = index.get(pixel(y * width + x));
    return file(width, height, 3, chunk('PLTE', Buffer.from(palette.flatMap(e => e.slice(0, 3)))), ...(clear ? [chunk('tRNS', Buffer.from(palette.slice(0, clear).map(e => e[3])))] : []), deflate(raw));
}
/**
 * The number of squares of four pixels that a color fills at least, to be in the palette as it is, and how far its
 * color of the palette is off at least (the distance of the two colors, where black and white are 442 apart).
 */
const AREA = 4, OFF = 6;
