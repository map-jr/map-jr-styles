// A report on a built style, for a review of its design: what a screenshot does not show at once.
//   node scripts/audit.mjs [name] [--zooms 2,5,8,11,14,17] [--json]
// For each color scheme it lists:
//   - the labels whose text has a low contrast with their halo, or with the land (the background) when the halo is
//     thin or faint: WCAG contrast below 3 (4.5 for text under 12 px is better, but map labels have a halo)
//   - the colors that are the same in light and dark, which are often a dark branch that was forgotten (the glaciers
//     of the light map were white in the dark one)
//   - a zoom ladder: for each zoom, the layers that draw, by source layer, so that a gap or a pile-up shows
//   - the colors of the categories of POI badges (styles/poi.mjs): the contrast of the white glyph on each, and the
//     nearest other category (a distance in OKLab, where below about 0.08 two categories look alike)
// Data-driven values are read for a feature with no properties: the default arm of each `match`.
import {readFileSync} from 'node:fs';
import {Color, latest} from '@maplibre/maplibre-gl-style-spec';

const args = process.argv.slice(2), name = args.find(a => !a.startsWith('--') && !/^[\d,.]+$/.test(a)) ?? 'elevation';
const zooms = (args[args.indexOf('--zooms') + 1] ?? '').match(/^[\d.,]+$/) ? args[args.indexOf('--zooms') + 1].split(',').map(Number) : [2, 5, 8, 11, 14, 17];
const style = JSON.parse(readFileSync(new URL(`../dist/styles/${name}.json`, import.meta.url), 'utf8'));
const SCHEMES = ['light', 'dark'];
const out = {name, contrast: [], unchanged: [], ladder: {}};

/**
 * The value of a property of a layer at a zoom, in a scheme; undefined when it cannot be read. It reads the forms that
 * the styles use: a `case` on the global state, `interpolate` and `step` on the zoom, the old zoom functions, and the
 * default arm of a `match` on the feature. (createExpression of the style specification cannot be used here: it
 * types a color curve outside of a style as a string.)
 */
function value(layer, kind, key, zoom, scheme) {
    const spec = latest[`${kind}_${layer.type}`]?.[key], v = layer[kind]?.[key];
    if (!spec) return undefined;
    const out = read(v === undefined ? spec.default : v, zoom, {...defaults, 'color-scheme': scheme});
    return spec.type === 'color' && typeof out === 'string' ? Color.parse(out) : out;
}
const defaults = Object.fromEntries(Object.entries(style.state ?? {}).map(([k, s]) => [k, s.default]));
const mix = (a, b, t) => typeof a === 'number' && typeof b === 'number' ? a + (b - a) * t
    : (([x, y]) => x && y ? new Color(...['r', 'g', 'b', 'a'].map(c => x[c] + (y[c] - x[c]) * t)) : undefined)([a, b].map(c => typeof c === 'string' ? Color.parse(c) : c));
function read(v, zoom, state) {
    if (!Array.isArray(v)) {
        if (v && typeof v === 'object' && Array.isArray(v.stops)) return read(['interpolate', ['exponential', v.base ?? 1], ['zoom'], ...v.stops.flat()], zoom, state);
        return v;
    }
    const [op, ...a] = v;
    if (op === 'literal') return a[0];
    if (op === 'global-state') return state[a[0]];
    if (op === 'get' || op === 'has') return undefined;
    if (op === '==' || op === '!=') { const [x, y] = a.map(e => read(e, zoom, state)); return op === '==' ? x === y : x !== y; }
    if (op === 'all') return a.every(e => read(e, zoom, state));
    if (op === 'any') return a.some(e => read(e, zoom, state));
    if (op === '!') return !read(a[0], zoom, state);
    if (op === 'case') { for (let i = 0; i < a.length - 1; i += 2) if (read(a[i], zoom, state)) return read(a[i + 1], zoom, state); return read(a.at(-1), zoom, state); }
    if (op === 'match') { const x = read(a[0], zoom, state); for (let i = 1; i < a.length - 1; i += 2) if (x !== undefined && [a[i]].flat().includes(x)) return read(a[i + 1], zoom, state); return read(a.at(-1), zoom, state); }
    if (op === 'coalesce') { for (const e of a) { const x = read(e, zoom, state); if (x != null) return x; } return undefined; }
    if (op === 'step' && a[0]?.[0] === 'zoom') { let out = a[1]; for (let i = 2; i < a.length; i += 2) if (zoom >= a[i]) out = a[i + 1]; return read(out, zoom, state); }
    if (op === 'interpolate' && a[1]?.[0] === 'zoom') {
        const stops = []; for (let i = 2; i < a.length; i += 2) stops.push([a[i], a[i + 1]]);
        if (zoom <= stops[0][0]) return read(stops[0][1], zoom, state);
        if (zoom >= stops.at(-1)[0]) return read(stops.at(-1)[1], zoom, state);
        const j = stops.findIndex(([z]) => z > zoom), [[z0, v0], [z1, v1]] = [stops[j - 1], stops[j]], base = a[0][0] === 'exponential' ? a[0][1] : 1;
        const t = base === 1 ? (zoom - z0) / (z1 - z0) : (base ** (zoom - z0) - 1) / (base ** (z1 - z0) - 1);
        return mix(read(v0, zoom, state), read(v1, zoom, state), t);
    }
    return undefined;
}
const visible = (l, zoom, scheme) => (l.minzoom ?? 0) <= zoom && zoom < (l.maxzoom ?? 24) && value(l, 'layout', 'visibility', zoom, scheme) !== 'none';

// Colors: relative luminance and contrast of WCAG 2, with alpha composed over the color under it.
// (Color of the style specification has its channels premultiplied by alpha.)
const rgba = c => c && typeof c === 'object' && 'r' in c ? [c.r / (c.a || 1), c.g / (c.a || 1), c.b / (c.a || 1), c.a] : null;
const over = (top, under) => top && under ? [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3])).concat(1) : null;
const lum = c => { const f = x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const hex = c => '#' + c.slice(0, 3).map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');

const bg = style.layers.find(l => l.type === 'background');
for (const scheme of SCHEMES) {
    for (const l of style.layers.filter(l => l.type === 'symbol' && l.layout?.['text-field'] !== undefined)) {
        const worst = {ratio: Infinity};
        for (const zoom of zooms) {
            if (!visible(l, zoom, scheme)) continue;
            const land = rgba(value(bg, 'paint', 'background-color', zoom, scheme));
            const text = over(rgba(value(l, 'paint', 'text-color', zoom, scheme)), land), halo = rgba(value(l, 'paint', 'text-halo-color', zoom, scheme));
            const width = value(l, 'paint', 'text-halo-width', zoom, scheme) ?? 0;
            if (!text || !land) continue;
            // (A halo that is wide and opaque enough stands between the text and the map; else the land does.)
            const behind = width >= 1 && halo && halo[3] >= 0.5 ? over(halo, land) : land;
            const r = ratio(text, behind);
            if (r < worst.ratio) Object.assign(worst, {ratio: r, zoom, text: hex(text), behind: hex(behind), against: behind === land ? 'land' : 'halo'});
        }
        if (worst.ratio < 3) out.contrast.push({scheme, layer: l.id, ...worst, ratio: +worst.ratio.toFixed(2)});
    }
    out.ladder[scheme] = Object.fromEntries(zooms.map(zoom => [zoom, Object.entries(Object.groupBy(style.layers.filter(l => visible(l, zoom, scheme)), l => l['source-layer'] ?? l.source ?? l.type)).map(([k, ls]) => `${k} ${ls.length}`).join(', ')]));
}
// Colors that do not follow the scheme: the same at every zoom in light and dark.
for (const l of style.layers) for (const kind of ['paint']) for (const key of Object.keys(l[kind] ?? {})) {
    if (latest[`${kind}_${l.type}`]?.[key]?.type !== 'color') continue;
    // (Not a value that depends on the feature, which is undefined here.)
    const same = zooms.filter(z => visible(l, z, 'light')).every(z => value(l, kind, key, z, 'light') !== undefined && JSON.stringify(value(l, kind, key, z, 'light')) === JSON.stringify(value(l, kind, key, z, 'dark')));
    if (same && zooms.some(z => visible(l, z, 'light'))) out.unchanged.push(`${l.id} ${key}`);
}

if (args.includes('--json')) { console.log(JSON.stringify(out, null, 2)); process.exit(0); }
console.log(`# ${name}: audit at zooms ${zooms.join(', ')}\n`);
console.log(`## Labels with a contrast below 3:1\n`);
console.log(out.contrast.length ? out.contrast.map(c => `- ${c.scheme} \`${c.layer}\`: ${c.ratio}:1 at z${c.zoom}, text ${c.text} on the ${c.against} ${c.behind}`).join('\n') : 'None.');
console.log(`\n## Colors that are the same in light and dark\n\nSome are meant (a sign, a badge); check the others.\n`);
console.log(out.unchanged.length ? out.unchanged.map(u => `- \`${u}\``).join('\n') : 'None.');
for (const scheme of SCHEMES) {
    console.log(`\n## Layers that draw, by zoom (${scheme})\n`);
    for (const [z, list] of Object.entries(out.ladder[scheme])) console.log(`- z${z}: ${list}`);
}

// The colors of the POI badges: a white glyph on each, the same in both schemes.
const {CATEGORIES} = await import('../styles/poi.mjs');
const channels = h => h.match(/[0-9a-f]{2}/gi).map(x => parseInt(x, 16) / 255), lin = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const oklab = h => { const [r, g, b] = channels(h).map(lin), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s]; };
const apart = (a, b) => Math.hypot(...oklab(a).map((v, i) => v - oklab(b)[i]));
if (!args.includes('--json')) {
    console.log('\n## The colors of the POI badges\n\nA white glyph needs about 3:1; two categories nearer than about 0.08 look alike.\n');
    for (const [name, c] of Object.entries(CATEGORIES)) {
        const [near, d] = Object.entries(CATEGORIES).filter(([n]) => n !== name).map(([n, x]) => [n, apart(c, x)]).sort((p, q) => p[1] - q[1])[0];
        console.log(`- ${name} ${c}: white ${ratio([1, 1, 1], channels(c)).toFixed(2)}:1, nearest ${near} at ${d.toFixed(3)}`);
    }
}
