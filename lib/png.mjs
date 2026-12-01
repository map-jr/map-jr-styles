// PNG files of 8 bits for each of red, green, blue and alpha, not interlaced: the sprite of the MapLibre styles, and
// the shield artwork that scripts/update-shields.mjs reads.
import {deflateSync, inflateSync, crc32} from 'node:zlib';

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
/** The byte of a filter type, from the byte, the one to its left (a), the one above (b) and the one above left (c). */
const paeth = (a, b, c) => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; };
const PREDICT = [() => 0, a => a, (a, b) => b, (a, b) => (a + b) >> 1, paeth];

/** The pixels of a PNG file: {width, height, data}, with four bytes for each pixel. */
export function decode(file) {
    const chunks = []; let width, height;
    for (let at = 8; at < file.length;) {
        const length = file.readUInt32BE(at), type = file.toString('latin1', at + 4, at + 8), body = file.subarray(at + 8, at + 8 + length);
        if (type === 'IHDR') { width = body.readUInt32BE(0); height = body.readUInt32BE(4); if (body[8] !== 8 || body[9] !== 6 || body[12] !== 0) throw new Error('png: not an RGBA image of 8 bits, not interlaced.'); }
        if (type === 'IDAT') chunks.push(body);
        at += length + 12;
    }
    const raw = inflateSync(Buffer.concat(chunks)), stride = width * 4, data = Buffer.alloc(stride * height);
    for (let y = 0; y < height; y++) {
        const predict = PREDICT[raw[y * (stride + 1)]], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
        for (let i = 0; i < stride; i++) data[y * stride + i] = line[i] + predict(i >= 4 ? data[y * stride + i - 4] : 0, y ? data[(y - 1) * stride + i] : 0, y && i >= 4 ? data[(y - 1) * stride + i - 4] : 0);
    }
    return {width, height, data};
}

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
    const chunk = (type, body) => { const out = Buffer.alloc(body.length + 12); out.writeUInt32BE(body.length, 0); out.write(type, 4, 'latin1'); body.copy(out, 8); out.writeUInt32BE(crc32(out.subarray(4, body.length + 8)), body.length + 8); return out; };
    const header = Buffer.alloc(13); header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header.set([8, 6, 0, 0, 0], 8);
    return Buffer.concat([SIGNATURE, chunk('IHDR', header), chunk('IDAT', deflateSync(raw, {level: 9, memLevel: 9})), chunk('IEND', Buffer.alloc(0))]);
}
