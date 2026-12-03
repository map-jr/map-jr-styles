// The parts of the elevation styles that read the ground and the sea floor: contour lines, the names of regions, and
// bathymetry (which no style draws now).
import {scheme} from './style.mjs';

const at = (style, id) => { const i = style.layers.findIndex(l => l.id === id); if (i < 0) throw new Error(`the style has no layer "${id}".`); return i; };

/**
 * The intervals of the contour lines, by zoom: [interval, major interval], in feet and in metres. Each starts at the
 * zoom where lines of that interval are about 5 to 10 pixels apart on a slope of 30 degrees, so that steep ground
 * stays readable (map-jr-gl leaves out a contour tile with too many lines). The two units have about the same
 * density: 200 ft is 61 m, 100 ft is 30 m.
 */
export const CONTOURS = {
    ft: {11: [200, 1000], 13: [100, 500], 14: [50, 250], 16: [20, 100]},
    m: {11: [50, 250], 13: [25, 100], 14: [20, 100], 16: [10, 50]},
};

/**
 * Contour lines from the elevation source `dem`: a `contour` source for each unit (map-jr-gl makes the lines in the
 * browser), a layer of lines below `below`, and labels on the major lines as the lowest symbol layer, before `labels`.
 * The unit follows the global state `elevation-unit`, and the global state `contours` (true by default) switches them
 * off; a layer that is switched off loads no tiles, so the source of the other unit loads nothing. `relief` (see
 * lib/style.mjs) switches them off with the hillshade.
 */
export function contours(style, {dem, below, labels, color, label, halo, minzoom = 11}) {
    (style.state ??= {}).contours = {default: true};
    const lines = [], texts = [];
    for (const unit of ['ft', 'm']) {
        const source = `contours_${unit}`;
        style.sources[source] = {type: 'contour', source: dem, multiplier: unit === 'ft' ? 3.28084 : 1, thresholds: CONTOURS[unit], overzoom: 1, maxzoom: 15};
        const visibility = ['case', ['all', ['global-state', 'contours'], ['==', ['global-state', 'elevation-unit'], unit]], 'visible', 'none'];
        const major = ['==', ['get', 'level'], 1];
        lines.push({
            id: `contour_${unit}`, type: 'line', source, 'source-layer': 'contours', minzoom,
            layout: {'line-join': 'round', visibility},
            paint: {
                'line-color': ['case', major, color.major, color.minor],
                'line-width': ['interpolate', ['linear'], ['zoom'], minzoom, ['case', major, 0.7, 0.4], 15, ['case', major, 1.1, 0.6], 18, ['case', major, 1.6, 0.9]],
                'line-opacity': ['interpolate', ['linear'], ['zoom'], minzoom, 0, minzoom + 0.6, 1],
            },
        });
        texts.push({
            id: `contour_label_${unit}`, type: 'symbol', source, 'source-layer': 'contours', minzoom: minzoom + 1,
            // (Not the line of sea level, which follows the coast and the rivers of a city by the sea.)
            filter: ['all', major, ['!=', ['get', 'ele'], 0]],
            layout: {
                'symbol-placement': 'line', 'symbol-spacing': 360, 'text-max-angle': 25, 'text-padding': 4, 'text-pitch-alignment': 'viewport',
                'text-field': ['number-format', ['get', 'ele'], {}], 'text-size': 10,
                'text-font': ['system-ui Regular', 'Segoe UI Regular', 'Roboto Regular', 'sans-serif'], visibility,
            },
            paint: {'text-color': label, 'text-halo-color': halo, 'text-halo-width': 1.2},
        });
    }
    style.layers.splice(at(style, below), 0, ...lines);
    style.layers.splice(at(style, labels), 0, ...texts);
}

/** The physical geography of Natural Earth (scripts/physical-pmtiles.mjs), at styles.map-jr.org/data/. */
export const PHYSICAL = 'https://styles.map-jr.org/data/natural-earth-physical-5.1.2.pmtiles';
const physical = (style, url) => style.sources.natural_earth_physical ??= {type: 'vector', url: `pmtiles://${url}`, attribution: '<a href="https://www.naturalearthdata.com/">Natural Earth</a>'};

/**
 * The depth of the sea at low zooms, as darker bands of blue above `above` (the water): a fill with the color of the
 * deepest band at each place, from the bands of 200 m to 10,000 m of Natural Earth. It fades out by zoom 9, where the
 * coast of OpenMapTiles is finer than the bands. `light` and `dark` are [depth, color] stops.
 */
export function bathymetry(style, {above, light, dark, url = PHYSICAL}) {
    physical(style, url);
    const stops = list => ['interpolate', ['linear'], ['get', 'depth'], ...list.flat()];
    style.layers.splice(at(style, above) + 1, 0, {
        id: 'water_depth', type: 'fill', source: 'natural_earth_physical', 'source-layer': 'bathymetry', maxzoom: 9,
        layout: {'fill-sort-key': ['get', 'depth']},
        paint: {'fill-color': scheme(stops(dark), stops(light)), 'fill-antialias': false, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 6, 1, 9, 0]},
    });
}

/**
 * The names of mountain ranges, deserts, plateaus, plains and basins, as the printed atlas has them: in spaced
 * capitals, in `font` (italics) and `color` (that of the land), from the zoom where Natural Earth labels each, to
 * zoom 9. They are the lowest labels, so that the names of places win.
 */
export function regions(style, {before, color, halo, font, url = PHYSICAL}) {
    physical(style, url);
    const big = ['<=', ['get', 'rank'], 2];
    style.layers.splice(at(style, before), 0, {
        id: 'region_label', type: 'symbol', source: 'natural_earth_physical', 'source-layer': 'regions', minzoom: 2, maxzoom: 10,
        // (From a zoom before the one of Natural Earth, which is for its own printed scales.)
        filter: ['<=', ['get', 'min_label'], ['+', ['zoom'], 1]],
        layout: {
            'text-field': ['coalesce', ['get', ['concat', 'name:', ['global-state', 'language']]], ['get', 'name']],
            'text-font': font, 'text-transform': 'uppercase', 'text-max-width': 7, 'text-padding': 8,
            'text-letter-spacing': ['interpolate', ['linear'], ['zoom'], 2, 0.14, 8, 0.24],
            'text-size': ['interpolate', ['linear'], ['zoom'], 2, ['case', big, 10, 9], 6, ['case', big, 12, 10.5], 9, ['case', big, 13, 11]],
            'symbol-sort-key': ['get', 'rank'],
        },
        // (A soft halo that sets each name apart from the relief and the borders under it.)
        paint: {'text-color': color, 'text-halo-color': halo, 'text-halo-width': 1.6, 'text-halo-blur': 0.6, 'text-opacity': ['interpolate', ['linear'], ['zoom'], 8, 1, 9.8, 0]},
    });
}
