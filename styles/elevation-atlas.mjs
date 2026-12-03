// "Elevation Atlas": the look of Elevation Zero, made only from data in the public domain, so that a map needs no
// credit. The base map is Natural Earth at 1:10m (`ne-basemap.pmtiles` of map-jr/natural-earth-tiles, read as a folder of tiles), the relief the
// shaded relief of Natural Earth from OpenFreeMap, and the names of regions Natural Earth too. It is a map of the world
// and of countries, as an atlas is, to about zoom 9: it has no streets, buildings or POIs.
//
// The source style is written for this repository, on the layers of the Natural Earth base map, with the colors, the
// fonts and the label rules of Elevation (docs/cartography.md). It is not made from OSM Liberty, whose design asks for
// a credit, and its dark colors are in the source, so PAIRS is empty.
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
export const BASEMAP = 'https://styles.map-jr.org/data/ne-basemap-1.2.0';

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
    ssr(style);
    delete style.name;
}
