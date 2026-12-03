// POI icons as badges: a white glyph on a disc or a rounded square in the color of its category.
//
// The plate has a gradient from light to dark, and a ring of a darker shade of its color around it, which keeps it apart
// from the map in the light and in the dark scheme. Its color is in the image: a badge is the same in both schemes.
import {optimize} from 'svgo';

/** The size of a badge, in CSS pixels, and of its glyph. (Odd sizes keep the middle on a whole pixel.) */
export const SIZE = 19, GLYPH = 13;
const C = SIZE / 2;
/** The number of decimals of the paths of a glyph. */
const PRECISION = 1;
const SHEEN = '<linearGradient id="g" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".42"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-opacity=".1"/></linearGradient>';
/** Each shape: `plate(inset, paint)` draws it, `inset` from the edge of the image. */
const PLATES = {
    disc: (d, paint) => `<circle cx="${C}" cy="${C}" r="${C - d}" ${paint}/>`,
    tile: (d, paint) => `<rect x="${d}" y="${d}" width="${SIZE - 2 * d}" height="${SIZE - 2 * d}" rx="${5 - d}" ${paint}/>`,
};

/**
 * A glyph for a badge: `shapes`, the SVG of its shapes with no fill, in a square box of `box`, where the glyph takes
 * `size` in the middle. (A Pinhead icon fills its box of 15; a sprite icon has a glyph of 11 in a box of 17, or of 15
 * for public transport.)
 */
export const glyph = (shapes, box, size = box) => ({shapes, box, size});

/** The glyph of the template of a sprite icon (lib/icons.mjs), without the plate and the halo that it has in the sprite. */
export function spriteGlyph(template) {
    const root = /<svg[^>]*>/.exec(template)[0], box = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(root);
    const shapes = template.slice(root.length, -'</svg>'.length).replace(/<(?:rect|path|circle)\b[^>]*\{\{(?:border|background)\}\}[^>]*\/>/g, '');
    if (!box || box[1] !== box[2] || !['15', '17'].includes(box[1]) || !shapes.includes('{{color}}') || /\{\{(?!color\}\})/.test(shapes)) throw new Error('badge: the icon is not a glyph of 11 in a square of 15 or 17, with a plate or a halo that can be removed.');
    return glyph(shapes.replaceAll(' fill="{{color}}"', ''), +box[1], 11);
}

/** A darker shade of a color (#rrggbb): the ring of a badge. */
const shade = c => '#' + c.slice(1).match(/../g).map(x => Math.round(parseInt(x, 16) * 0.82).toString(16).padStart(2, '0')).join('');

/** The cutout of a tile ('cutout'): a white disc, with the glyph smaller in it, in the color of the plate. */
const CUTOUT = {r: 7.4, glyph: 10.8};

/**
 * The badge of a glyph, on a `shape` of `color`: 'disc', 'tile' (a rounded square), or 'cutout' (a rounded square with
 * a white disc in it, and the glyph in the disc, as the roundel of a metro).
 */
export function badge({shapes, box, size}, color, shape = 'disc') {
    const cutout = shape === 'cutout', plate = PLATES[cutout ? 'tile' : shape];
    if (!plate) throw new Error(`badge: no shape "${shape}".`);
    const k = (cutout ? CUTOUT.glyph : GLYPH) / size, at = C - k * box / 2;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}">${SHEEN}`
        + plate(0, `fill="${shade(color)}"`) + plate(1, `fill="${color}"`) + plate(1, 'fill="url(#g)"')
        + (cutout ? `<circle cx="${C}" cy="${C}" r="${CUTOUT.r}" fill="#fff"/>` : '')
        + `<g fill="${cutout ? color : '#fff'}" transform="translate(${+at.toFixed(3)} ${+at.toFixed(3)}) scale(${+k.toFixed(4)})">${shapes}</g></svg>`;
    // The glyph with one decimal: a tenth of a pixel of a badge does not show, and the paths are most of what a style
    // weighs with gzip. (svgo keeps the sum of the steps of a path, so that the rounding does not add up.)
    return optimize(svg, {plugins: [{name: 'convertPathData', params: {floatPrecision: PRECISION}}]}).data;
}
