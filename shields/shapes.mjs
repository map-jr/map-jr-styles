// The shapes of the road shields, as SVG templates. A shield does not stretch: each shape is drawn for each number
// of characters that it can hold (`sizes`), so that its curves and its border stay as they are drawn, and the number
// is set in the middle of it by the symbol layer.
//
// Slots: {{background}} (the field), {{border}} (the outline), {{color}} (a second color of the shape: the crown of
// an Interstate shield) and {{shade}} (a thin line around the outline, which keeps a white outline visible on a light
// map). Each shape has a slight gradient from light to dark over its field.

/** The gradient over the field of a shield. */
const SHEEN = '<linearGradient id="g" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".14"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-opacity=".1"/></linearGradient>';
const svg = (w, h, body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs>${SHEEN}${defs}</defs>${body}</svg>`;
const n = v => String(Math.round(v * 100) / 100);

/** A plate of three nested shapes: the shade, the border and the field, each `inset` further in. */
const nested = (w, h, shape) => svg(w, h, `${shape(0, 'fill="{{shade}}"')}${shape(.5, 'fill="{{border}}"')}${shape(1.65, 'fill="{{background}}"')}${shape(1.65, 'fill="url(#g)"')}`);
const rect = (w, h, radius) => nested(w, h, (d, paint) => `<rect x="${d}" y="${d}" width="${w - 2 * d}" height="${h - 2 * d}" rx="${n(Math.max(radius - d, 1))}" ${paint}/>`);
/** A hexagon with a point at the left and at the right. (`d / sin(atan2(h/2, POINT))`: the inset of a slanted edge, along x.) */
const POINT = 4.5;
const hexagon = (w, h) => nested(w, h, (d, paint) => {
    const a = d / Math.sin(Math.atan2(h / 2, POINT)), b = POINT + d * Math.tan((Math.PI / 2 - Math.atan2(h / 2, POINT)) / 2);
    return `<path d="M${n(b)} ${d}H${n(w - b)}L${n(w - a)} ${h / 2}L${n(w - b)} ${h - d}H${n(b)}L${n(a)} ${h / 2}z" ${paint}/>`;
});

/**
 * A diamond, a point at each side. (Each edge moves in by `d`: a point at the side by
 * `d` times the edge over the half height, and one at the top by `d` times the edge over the half width.)
 */
const diamond = (w, h) => nested(w, h, (d, paint) => {
    const edge = Math.hypot(w / 2, h / 2), x = d * edge / (h / 2), y = d * edge / (w / 2);
    return `<path d="M${n(w / 2)} ${n(y)}L${n(w - x)} ${n(h / 2)}L${n(w / 2)} ${n(h - y)}L${n(x)} ${n(h / 2)}z" stroke-linejoin="round" ${paint}/>`;
});

/**
 * A shield from one outline, which is the middle of its border: the shade, the field, what `inside` draws on the
 * field (clipped to the outline), the gradient, and the border. `points` are the numbers of the path for the
 * narrowest shield, as [x, y] pairs; a wider shield moves them apart from the middle.
 */
const outlined = (w, h, base, commands, points, border, inside = '', join = 'stroke-linejoin="round"') => {
    const x = v => n(w / 2 + (v - base / 2) * (w / base)), d = commands.map((c, i) => c + points[i].map(([px, py]) => `${x(px)} ${py}`).join(' ')).join('') + 'z';
    return stroked(w, h, d, border, inside, join);
};
/** A shield from the path `d` of the middle of its border, as `outlined` draws it. */
const stroked = (w, h, d, border, inside = '', join = 'stroke-linejoin="round"') => {
    return svg(w, h, `<use href="#p" fill="none" stroke="{{shade}}" stroke-width="${n(border + 1)}" ${join}/>`
        + `<use href="#p" fill="{{background}}"/>${inside ? `<g clip-path="url(#c)">${inside}</g>` : ''}<use href="#p" fill="url(#g)"/>`
        + `<use href="#p" fill="none" stroke="{{border}}" stroke-width="${border}" ${join}/>`,
        `<path id="p" d="${d}"/><clipPath id="c"><use href="#p"/></clipPath>`);
};

/**
 * The shapes of OSM Americana's shield generator (its shield_canvas_draw), for the networks that Americana draws so:
 * the outline of each, at the size of the plates here, from the parameters that most of those networks have. `E` is
 * the inset of the middle of the border from the edge of the image, for the border and the shade around it.
 */
const EDGE = 1.3, E = (EDGE + 1) / 2, d2 = pts => 'M' + pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L') + 'z';
const drawnShape = (w, h, path) => stroked(w, h, path(w, h), EDGE);
const AMERICANA = {
    // An upright hexagon, a point at the top and at the bottom (Malaysia, Turkey, Greece, Croatia, Serbia).
    hexagonVertical: (w, h) => d2([[w / 2, E], [w - E, E + 3], [w - E, h - E - 3], [w / 2, h - E], [E, h - E - 3], [E, E + 3]]),
    // An upright octagon, its sides 10° from upright (Italy, Albania).
    octagonVertical: (w, h) => {
        const t = (h / 2 - E - 2) * Math.tan(Math.PI / 18);
        return d2([[w / 2, E], [w - E - t, E + 2], [w - E, h / 2], [w - E - t, h - E - 2], [w / 2, h - E], [E + t, h - E - 2], [E, h / 2], [E + t, E + 2]]);
    },
    // A plate with a point down, 5 pixels deep (Argentina, Uruguay, the Philippines, the urban routes of New Zealand).
    pentagon: (w, h) => d2([[E, E], [w - E, E], [w - E, h - E - 5], [w / 2, h - E], [E, h - E - 5]]),
    // Wider at the top, its sides 10° from upright (the regional roads of Ontario).
    trapezoid: (w, h) => { const t = (h - 2 * E) * Math.tan(Math.PI / 18); return d2([[E, E], [w - E, E], [w - E - t, h - E], [E + t, h - E]]); },
    // A flat top and straight sides to a point at the bottom, the lower 12 of 20 pixels curved (Virginia, Puerto Rico,
    // Nova Scotia, Hong Kong).
    escutcheon: (w, h) => {
        const x0 = E, x5 = w - E, x3 = w / 2, y0 = E, y5 = h - E, y2 = y5 - 12 * h / 20, y3 = (y2 + y5) / 2, y4 = (y3 + 2 * y5) / 3, x2 = (2 * x0 + x3) / 3, x4 = (x3 + 2 * x5) / 3;
        return `M${n(x3)} ${n(y5)}C${n(x2)} ${n(y4)} ${n(x0)} ${n(y3)} ${n(x0)} ${n(y2)}L${n(x0)} ${n(y0)}L${n(x5)} ${n(y0)}L${n(x5)} ${n(y2)}C${n(x5)} ${n(y3)} ${n(x4)} ${n(y4)} ${n(x3)} ${n(y5)}z`;
    },
    // The fishhead: rounded shoulders and a curve to a point at the bottom (the state routes of Australia, the state
    // highways of New Zealand).
    fishhead: (w, h) => {
        const x0 = E, x8 = w - E, x4 = w / 2, y0 = E, y6 = h - E, x1 = x0 + 1, x2 = x0 + 2.5, x6 = x8 - 2.5, x7 = x8 - 1, x3 = (x0 + x4) / 2, x5 = (x4 + x8) / 2;
        const y1 = y0 + 2, y2 = y0 + 4.5, y3 = y0 + 7, y4 = y6 - 6, y5 = y6 - 1, p = (...v) => v.map(n).join(' ');
        return `M${p(x4, y6)}C${p(x3, y5, x0, y4, x0, y3)}C${p(x0, y2, x1, y1, x2, y0)}L${p(x6, y0)}C${p(x7, y1, x8, y2, x8, y3)}C${p(x8, y4, x5, y5, x4, y6)}z`;
    },
};
/** The widths of a shape for 2 to 6 characters, as the plate: `extra` pixels wider for its slanted or pointed sides. */
const widths = extra => s => ({2: 21, 3: 27, 4: 32, 5: 38, 6: 44}[s] + extra);

/**
 * The commands and the points of an outline, from its right half: the start at the top middle, then each segment to
 * the bottom middle, as the points of a curve (two control points and the end) or of a line (the end). The left half
 * mirrors it.
 */
const mirrored = (base, [[start], ...segments]) => {
    const flip = ([x, y]) => [base - x, y], command = s => s.length === 3 ? 'C' : 'L', from = segments.map((_, i) => i ? segments[i - 1].at(-1) : start);
    const back = segments.map((s, i) => s.length === 3 ? [flip(s[1]), flip(s[0]), flip(from[i])] : [flip(from[i])]).reverse();
    return [['M', ...segments.map(command), ...segments.toReversed().map(command)], [[start], ...segments, ...back]];
};

/**
 * The right half of the US Route shield, with the proportions of the sign (after US_blank.svg of Wikimedia Commons,
 * which is in the public domain): a point in the middle of the top and one above each shoulder, a straight edge down
 * to the tip of the shoulder, a waist under it, and the body down to the point. In the 600 units of that drawing,
 * and here for a shield of 23 pixels.
 */
const US_ROUTE = [[[300, 10]], [[324, 30], [354, 42], [388, 42]], [[421, 42], [451, 30], [475, 10]], [[590, 125]], [[569, 155], [556, 192], [556, 231]], [[556, 259], [563, 287], [574, 311]],
    [[584, 332], [590, 355], [590, 380]], [[590, 468], [518, 540], [430, 540]], [[405, 540]], [[363, 540], [325, 559], [300, 590]]]
    .map(s => s.map(p => p.map(v => Math.round((11.5 + (v - 300) * 10.4 / 290) * 100) / 100)));

/**
 * Each shape: `sizes` are the numbers of characters that it is drawn for (a shorter number gets the first, a longer
 * one the last), `svg(size)` draws it, `offset` moves the number from the middle of the image, in ems, and `text`
 * makes the number smaller than on the other shapes (10, and 9 from 4 characters), in pixels, for 2 characters and
 * fewer, for 3, and for 4 and more.
 */
export const SHAPES = {
    rect: {sizes: [2, 3, 4, 5, 6], svg: s => rect({2: 21, 3: 27, 4: 32, 5: 38, 6: 44}[s], 17, 4.25)},
    pill: {sizes: [2, 3, 4, 5, 6], svg: s => rect({2: 20, 3: 27, 4: 32, 5: 38, 6: 44}[s], 18, 9)},
    hex: {sizes: [2, 3, 4, 5, 6], svg: s => hexagon({2: 26, 3: 32, 4: 37, 5: 43, 6: 49}[s], 17)},
    // The shapes of Americana. (A number is set above the middle of a shape with a point at the bottom, where it is
    // wider, by as much as Americana's padding puts it there.)
    hex_upright: {sizes: [2, 3, 4, 5, 6], svg: s => drawnShape(widths(1)(s), 20, AMERICANA.hexagonVertical)},
    octagon: {sizes: [2, 3, 4, 5, 6], svg: s => drawnShape(widths(3)(s), 20, AMERICANA.octagonVertical)},
    pentagon: {sizes: [2, 3, 4, 5, 6], offset: [0, -0.2], svg: s => drawnShape(widths(0)(s), 20, AMERICANA.pentagon)},
    trapezoid: {sizes: [2, 3, 4, 5, 6], offset: [0, -0.1], svg: s => drawnShape(widths(3)(s), 18, AMERICANA.trapezoid)},
    escutcheon: {sizes: [2, 3, 4], offset: [0, -0.2], svg: s => drawnShape(widths(1)(s), 21, AMERICANA.escutcheon)},
    fishhead: {sizes: [2, 3, 4], offset: [0, -0.2], svg: s => drawnShape(widths(2)(s), 21, AMERICANA.fishhead)},
    // The diamond of Michigan and North Carolina. (The number is in the middle, where a diamond is widest: it is wider
    // than high, and its number is a pixel smaller from 3 characters and two from 4, to stay off the points.)
    diamond: {sizes: [2, 3, 4], text: [0, -1, -1], svg: s => diamond({2: 26, 3: 33, 4: 37}[s], 24)},
    // The red crown and the white line under it; the number sits in the blue field below them.
    // (As wide for 3 characters as OSM Americana's, whose shield of 3 is 1.25 times as wide as that of 2, with a number
    // half a pixel smaller to keep off the curves of the sides.)
    us_interstate: {sizes: [2, 3, 4], offset: [0, 0.16], text: [0, -0.5, 0], svg: s => outlined({2: 24, 3: 29, 4: 34}[s], 23, 24, ['M', 'C', 'C', 'C', 'C'],
        [[[2.4, 3.3]], [[5.8, 4.4], [9.1, 3.9], [12, 1.9]], [[14.9, 3.9], [18.2, 4.4], [21.6, 3.3]], [[23.5, 9.4], [23.4, 17.4], [12, 21.5]], [[.6, 17.4], [.5, 9.4], [2.4, 3.3]]],
        1.3, '<path d="M0 0h40v7.3H0z" fill="{{color}}"/><path d="M0 7.3h40v.9H0z" fill="{{border}}"/>')},
    us_highway: {sizes: [2, 3, 4], svg: s => outlined({2: 23, 3: 29, 4: 34}[s], 23, 23, ...mirrored(23, US_ROUTE), 1.05, '', 'stroke-linejoin="miter" stroke-miterlimit="3"')},
};
