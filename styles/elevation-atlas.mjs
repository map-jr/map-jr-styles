// "Elevation Atlas": the look of Elevation Zero, made only from data in the public domain, so that a map needs no
// credit. The base map is Natural Earth at 1:10m (`ne-basemap.pmtiles` of map-jr/natural-earth-tiles, read as a folder of tiles), the relief the
// shaded relief of Natural Earth from OpenFreeMap, and the names of regions Natural Earth too. It is a map of the world
// and of countries, as an atlas is, to about zoom 9: it has no streets, buildings or POIs.
//
// The source style is written for this repository, on the layers of the Natural Earth base map, with the colors, the
// fonts and the label rules of Elevation (docs/cartography.md). It is not made from OSM Liberty, whose design asks for
// a credit, and its dark colors are in the source, so PAIRS is empty.
import {convertFilter, featureFilter} from '@maplibre/maplibre-gl-style-spec';
import {useIcons, useShields, retune, scheme, names, ssr} from '../lib/style.mjs';
import {usePoi} from '../lib/poi.mjs';
import {regions} from '../lib/terrain.mjs';
import {ICON_DARK, PLATE, SHIELDS} from './shared.mjs';
import {ICONS, CATEGORIES, SHAPES, NAMED} from './poi.mjs';

export const source = 'styles/src/elevation-atlas.json';

// New dark values, by "dark|light" of the source style.
export const PAIRS = {};

/**
 * The base map of Natural Earth, `ne-basemap.pmtiles` of a release of map-jr/natural-earth-tiles, which
 * scripts/data.mjs copies to data/ and unpacks into a folder of tiles, and a release uploads to
 * styles.map-jr.org/data/ (see DATA in that script). The style reads the tiles of the folder, zooms 0 to 7, as a sparse
 * source.
 */
export const BASEMAP = 'https://styles.map-jr.org/data/ne-basemap-1.3.0';

/**
 * The United States in detail, `us-detail.pmtiles` of the same release of map-jr/natural-earth-tiles: the borders of
 * states and counties and the urban areas of the Census at 1:500,000, and the roads of TIGER/Line, all in the public
 * domain, in the layers of the base map, zooms 7 to 10. From DETAIL the styles take these features of the United
 * States from it, and the others from the base map (useDetail).
 */
export const USDETAIL = 'https://styles.map-jr.org/data/us-detail-1.3.0';
export const DETAIL = 7;

// A feature of each kind that us-detail.pmtiles has, by its layer: a layer of the base map that draws one of them has
// a copy that draws it from us-detail.
const SAMPLES = {
    boundary: [{admin_level: 4, min_zoom: 2}, {admin_level: 6, min_zoom: 6.5}],
    landcover: [{class: 'urban'}],
    water: [{class: 'ocean'}, {class: 'lake'}, {class: 'salt'}],
    land: [{class: 'island'}],
    transportation: ['motorway', 'primary', 'secondary', 'minor'].map(c => ({class: c, min_zoom: 5, network: 'US:I', ref: '95', ref_length: 2})),
};
const LEGACY = ['==', '!=', '<', '<=', '>', '>=', 'in', '!in', 'has', '!has'];
/** Whether a filter is in the legacy syntax (`["==", "class", "rail"]`), which cannot be put in an expression. */
const legacy = f => Array.isArray(f) && (['all', 'any', 'none'].includes(f[0]) ? f[0] === 'none' || f.slice(1).some(legacy) : LEGACY.includes(f[0]) && typeof f[1] === 'string');

/** The layers of the base map that only give way: us-detail has its small islands in the shape of its water. */
const NO_COPY = new Set(['land']);

/**
 * Each layer of the base map that draws the water, a border of states or counties, a road or an urban area has a copy
 * just above it, of the same look, on the source `us_detail` from zoom DETAIL; the layer of the base map then leaves
 * out the features of the United States and of the water around it (`country` "USA") from that zoom, so that no
 * feature is drawn twice.
 */
export function useDetail(style) {
    style.sources.us_detail = {type: 'vector', tiles: [`${USDETAIL}/{z}/{x}/{y}.pbf`], minzoom: DETAIL, maxzoom: 10, sparse: true};
    const elsewhere = ['any', ['<', ['zoom'], DETAIL], ['!=', ['get', 'country'], 'USA']];
    for (let i = style.layers.length - 1; i >= 0; i--) {
        const l = style.layers[i], samples = SAMPLES[l['source-layer']];
        if (l.source !== 'natural_earth' || !samples) continue;
        const {filter} = featureFilter(l.filter, `layers[${i}].filter`);
        if (!samples.some(properties => filter({zoom: 12}, {type: 2, properties}))) continue;
        const copy = {...structuredClone(l), id: `${l.id}_us`, source: 'us_detail', minzoom: Math.max(l.minzoom ?? 0, DETAIL)};
        if (copy.maxzoom !== undefined && copy.maxzoom <= copy.minzoom) continue;
        const own = l.filter === undefined ? [] : [legacy(l.filter) ? convertFilter(l.filter) : l.filter];
        l.filter = ['all', ...own, elsewhere];
        if (!NO_COPY.has(l['source-layer'])) style.layers.splice(i + 1, 0, copy);
    }
}

/**
 * `artwork: false` leaves out the artwork of the road shields, which a style loads from URLs. Each source is a plain
 * URL of tiles, so the MapLibre version is the whole map, and needs no plugin.
 */
export function build(style, icons, {artwork = true} = {}) {
    style.sources.natural_earth = {type: 'vector', tiles: [`${BASEMAP}/{z}/{x}/{y}.pbf`], maxzoom: 7, sparse: true};
    // The airport has the badge of Elevation; the dots of places are the sprite icons (Maki, CC0).
    usePoi(style, icons, {icons: ICONS, categories: CATEGORIES, shapes: SHAPES, named: NAMED});
    useIcons(style, icons, ICON_DARK, PLATE.dark);
    names(style);
    retune(style, PAIRS);
    // The names of ranges, deserts and other regions, as in Elevation: the lowest labels.
    regions(style, {before: 'water_name_line', font: ['system-ui Italic', 'Segoe UI Italic', 'Roboto Italic', 'sans-serif'],
        color: scheme('rgba(232, 218, 198, 0.88)', 'rgba(108, 80, 52, 0.9)'), halo: scheme('rgba(30, 44, 52, 0.62)', 'rgba(255, 251, 248, 0.92)')});
    useShields(style, 'road_shield', PLATE, {artwork: artwork ? SHIELDS : undefined, network: 'network'});
    useDetail(style);
    ssr(style);
    delete style.name;
}
