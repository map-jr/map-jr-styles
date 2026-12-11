// "Elevation Satellite": NASA's pictures of the whole Earth on a globe with stars, by day (Blue Marble Next Generation,
// July, with the relief of the land and the floor of the sea) or at night (Black Marble 2016), with the labels, borders
// and roads of Elevation Radar Atlas or Elevation Atlas on top. Global state chooses what it shows:
//
// - `imagery`: "day" (the default), "night", or "auto", which shows the day in the light color scheme and the night in
//   the dark one.
// - `overlay`: "radar" (the default) for the layers of Elevation Radar Atlas, "atlas" for those of Elevation Atlas, or
//   "none" for the pictures alone.
//
// The pictures are `blue-marble.pmtiles` and `black-marble.pmtiles` of a release of map-jr/natural-earth-tiles, which
// scripts/data.mjs unpacks into folders of WebP tiles, as it does the base map. NASA asks for a credit, so each source
// has the attribution "NASA", with a link to the page of the picture; a map shows only the one of the picture that it
// draws, as the other layer is hidden.
//
// The overlays are the two atlas styles, built as they are, without what would cover the pictures (the background, the
// shaded relief, and the fills of land, water and land cover), each layer shown only for its value of `overlay`. Over
// a picture the labels are those of the dark branch, light with dark halos, in either color scheme.
import {ssr} from '../lib/style.mjs';
import * as atlas from './elevation-atlas.mjs';
import * as radar from './elevation-radar-atlas.mjs';
import {readFileSync} from 'node:fs';

export const source = 'styles/src/elevation-satellite.json';

/** The folders of WebP tiles of the pictures, on styles.map-jr.org (DATA in scripts/data.mjs). */
export const BLUE_MARBLE = 'https://styles.map-jr.org/data/blue-marble-1.4.0';
export const BLACK_MARBLE = 'https://styles.map-jr.org/data/black-marble-1.4.0';

/** The overlays, by their value of the global state `overlay`, in the order in which they are drawn. */
const OVERLAYS = {radar, atlas};
/** The layers of the atlas styles that would cover the pictures. */
const COVERS = layer => ['background', 'raster'].includes(layer.type) || (layer.type === 'fill' && ['land', 'water', 'landcover'].includes(layer['source-layer']));

const DARK = JSON.stringify(['==', ['global-state', 'color-scheme'], 'dark']);
/** An expression with the colors of the dark branch only: `["case", DARK, dark, light]` becomes `dark`. */
function darkOnly(v) {
    if (!Array.isArray(v)) return v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, darkOnly(x)])) : v;
    if (v[0] === 'case' && v.length === 4 && JSON.stringify(v[1]) === DARK) return darkOnly(v[2]);
    if (v[0] === 'global-state' && v[1] === 'color-scheme') return 'dark';
    return v.map(darkOnly);
}

/** Shows `layer` only when `condition` holds, and its own `visibility` (a value or an expression of global state) too. */
function showWhen(layer, condition) {
    const own = layer.layout?.visibility;
    if (own === 'none') return;
    const when = own === undefined || own === 'visible' ? condition : ['all', condition, ['==', own, 'visible']];
    (layer.layout ??= {}).visibility = ['case', when, 'visible', 'none'];
}

const IMAGERY = ['global-state', 'imagery'];
/** The day: `imagery` "day", or "auto" (or any value but "night") in the light color scheme. */
export const DAY = ['any', ['==', IMAGERY, 'day'], ['all', ['!=', IMAGERY, 'night'], ['!=', ['global-state', 'color-scheme'], 'dark']]];

export function build(style, icons, options = {}) {
    style.state.imagery = {default: 'day'};
    style.state.overlay = {default: 'radar'};
    const day = (a, b) => ['case', DAY, a, b];

    // The pictures: 512-pixel tiles, drawn at twice the density of an ordinary screen, as the shaded relief of the
    // other styles is.
    // The imagery ends at zoom 6 (day) and 7 (night). Past zoom 8 it only blurs, so it fades to a tint of the
    // background by zoom 10 (further at night, where a city is a white glare), and the overlay carries the map from there.
    const fade = to => ['interpolate', ['linear'], ['zoom'], 8, 1, 10, to];
    style.sources.blue_marble = {type: 'raster', tiles: [`${BLUE_MARBLE}/{z}/{x}/{y}.webp`], tileSize: 256, maxzoom: 6,
        attribution: '<a href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/">NASA</a>'};
    style.sources.black_marble = {type: 'raster', tiles: [`${BLACK_MARBLE}/{z}/{x}/{y}.webp`], tileSize: 256, maxzoom: 7,
        attribution: '<a href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/">NASA</a>'};
    // (The background shows only past the pictures, at the poles of the globe: the color of the top row of each.)
    style.layers.push(
        {id: 'background', type: 'background', paint: {'background-color': day('#0d244c', '#040510')}},
        {id: 'blue_marble', type: 'raster', source: 'blue_marble', layout: {visibility: ['case', DAY, 'visible', 'none']}, paint: {'raster-resampling': 'linear', 'raster-opacity': fade(0.3)}},
        {id: 'black_marble', type: 'raster', source: 'black_marble', layout: {visibility: ['case', DAY, 'none', 'visible']}, paint: {'raster-resampling': 'linear', 'raster-opacity': fade(0.1)}},
    );
    // The sky over the horizon of a tilted map: the blue of the day, or the dark of the night.
    style.sky['sky-color'] = day(style.sky['sky-color'], '#02060f');
    style.sky['horizon-color'] = day(style.sky['horizon-color'], '#1a2540');

    // The overlays, each built as its own style is, from its own source.
    const images = (style.metadata['map-jr:images'] ??= {});
    for (const [name, mod] of Object.entries(OVERLAYS)) {
        const overlay = JSON.parse(readFileSync(mod.source, 'utf8'));
        mod.build(overlay, icons, options);
        for (const [id, s] of Object.entries(overlay.sources)) {
            if (style.sources[id] && JSON.stringify(style.sources[id]) !== JSON.stringify(s)) throw new Error(`elevation-satellite: the source "${id}" of ${name} differs from the other overlay's.`);
            style.sources[id] = s;
        }
        for (const [id, image] of Object.entries(overlay.metadata?.['map-jr:images'] ?? {})) {
            if (images[id] && JSON.stringify(images[id]) !== JSON.stringify(image)) throw new Error(`elevation-satellite: the image "${id}" of ${name} differs from the other overlay's.`);
            images[id] = image;
        }
        for (const [key, value] of Object.entries(overlay.state ?? {})) style.state[key] ??= value;
        for (const layer of overlay.layers) {
            if (COVERS(layer)) continue;
            const l = darkOnly({...layer, id: `${name}_${layer.id}`});
            showWhen(l, ['==', ['global-state', 'overlay'], name]);
            style.layers.push(l);
        }
    }
    // A source that only the left-out layers read (the shaded relief) goes too.
    const used = new Set(style.layers.map(l => l.source));
    for (const id of Object.keys(style.sources)) if (!used.has(id)) delete style.sources[id];
    if (!Object.keys(images).length) delete style.metadata['map-jr:images'];
    // MapLibre GL JS has no space and no stars: its sky has no such properties, and it refuses a style that has them.
    if (options.maplibre) for (const key of ['space-color', 'star-intensity', 'milky-way-intensity']) delete style.sky[key];
    ssr(style);
    delete style.name;
}
