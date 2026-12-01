// The files of the artwork of the road shields (shields/artwork/), as scripts/update-shields.mjs writes them.

/**
 * The artwork in the units of its pixels: a viewBox of its width and height, from 0, with the drawing scaled into it.
 * (A renderer can size an image by its viewBox, as map-jr-gl does: a drawing in millimetres, of 5.8 by 6.4, was a speck.)
 * And without a `<use>` of a shape that the file does not have (Americana's `#state_outline`).
 */
export function pixels(svg) {
    const root = /<svg[^>]*>/.exec(svg)[0], num = k => +new RegExp(` ${k}="([-\\d.]+)"`).exec(root)[1];
    const [x, y, w, h] = /viewBox="([^"]*)"/.exec(root)[1].split(/[\s,]+/).map(Number), W = num('width'), H = num('height');
    const ids = new Set([...svg.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
    svg = svg.replace(/<use\b[^>]*?(?:xlink:)?href="#([^"]+)"[^>]*?(?:\/>|>\s*<\/use>)/g, (use, id) => ids.has(id) ? use : '');
    const near = (a, b) => Math.abs(a - b) < 0.01;
    if (near(x, 0) && near(y, 0) && near(w, W) && near(h, H)) return svg;
    const sx = W / w, sy = H / h, r = v => String(Math.round(v * 10000) / 10000);
    return svg.replace(root, root.replace(/viewBox="[^"]*"/, `viewBox="0 0 ${W} ${H}"`)).replace(/(<svg[^>]*>)([\s\S]*)<\/svg>/, `$1<g transform="matrix(${r(sx)} 0 0 ${r(sy)} ${r(-x * sx)} ${r(-y * sy)})">$2</g></svg>`);
}
