// POI icons as badges: the white glyph of a sprite icon on a disc or a rounded square in the color of its category.
//
// The only slot is {{background}}, the color of the plate. The plate has a gradient from light to dark and a darker
// rim, which keeps it apart from the map in the light and in the dark scheme alike.
import {optimize} from 'svgo';

/** The size of a badge, in CSS pixels. The glyphs of the sprite are 11. (An odd size keeps them on whole pixels.) */
export const SIZE = 17;
const C = SIZE / 2;
/** The number of decimals of the paths of a glyph. */
const PRECISION = 1;
const SHEEN = '<linearGradient id="g" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".26"/><stop offset="1" stop-opacity=".14"/></linearGradient>';
/** Each shape: `plate(inset, paint)` draws it, `inset` from the edge of the image. */
const PLATES = {
    disc: (d, paint) => `<circle cx="${C}" cy="${C}" r="${C - d}" ${paint}/>`,
    tile: (d, paint) => `<rect x="${d}" y="${d}" width="${SIZE - 2 * d}" height="${SIZE - 2 * d}" rx="${4.5 - d}" ${paint}/>`,
};

/**
 * The template of a sprite icon (lib/icons.mjs) as a badge of `shape` ('disc' or 'tile'): its glyph, without the
 * plate and the halo that it has in the sprite, in the middle of the new plate. (A style has more than a hundred of
 * them, so the plate is written short: the gradient and the rim are one shape.)
 */
export function badge(template, shape = 'disc') {
    const root = /<svg[^>]*>/.exec(template)[0], box = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(root);
    const glyph = template.slice(root.length, -'</svg>'.length).replace(/<(?:rect|path|circle)\b[^>]*\{\{(?:border|background)\}\}[^>]*\/>/g, '');
    if (!box || box[1] !== box[2] || !glyph.includes('{{color}}') || /\{\{(?!color\}\})/.test(glyph)) throw new Error('badge: the icon is not a glyph in a square, with a plate or a halo that can be removed.');
    const plate = PLATES[shape], d = (SIZE - box[1]) / 2;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}">${SHEEN}`
        + plate(0, 'fill="{{background}}"') + plate(.4, 'fill="url(#g)" stroke="#000" stroke-opacity=".22" stroke-width=".8"')
        + `<g fill="#fff"${d ? ` transform="translate(${d} ${d})"` : ''}>${glyph.replaceAll(' fill="{{color}}"', '')}</g></svg>`;
    // The glyph with one decimal: a tenth of a pixel of a badge of 17 does not show, and the paths are most of what a
    // style weighs with gzip. (svgo keeps the sum of the steps of a path, so that the rounding does not add up.)
    return optimize(svg, {plugins: [{name: 'convertPathData', params: {floatPrecision: PRECISION}}]}).data;
}
