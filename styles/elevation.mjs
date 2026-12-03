// "Elevation": a full-color terrain map. Dark is the same map under bright moonlight. "Elevation · zero" is the same
// map without the elevation tiles: no hillshade, no 3D terrain and no labels of peaks. It keeps the shaded relief of
// Natural Earth at low zooms, which is an image source.
import {useIcons, useShields, retune, scheme, peaks, relief, layer, names, ssr} from '../lib/style.mjs';
import {usePoi, usePeakIcons} from '../lib/poi.mjs';
import {contours, regions} from '../lib/terrain.mjs';
import {ICON_DARK, PLATE, SHIELDS} from './shared.mjs';
import {ICONS, CATEGORIES, SHAPES, NAMED, HIDDEN, PEAKS} from './poi.mjs';

export const source = 'styles/src/elevation.json';

// New dark values, by "dark|light" of the source style.
export const PAIRS = {
    
    '#18252d|rgba(255, 250, 248, 1)':'#3b5247',
    '#0b2638|rgba(153, 213, 255, 1)':'#3d74a3',
    '#203b35|rgba(206, 235, 173, 1)':'#4f9068',
    '#413e32|rgba(239, 230, 179, 0.4)':'rgba(226, 208, 132, 0.16)',
    '#46323e|rgba(246, 197, 227, 0.2)':'rgba(234, 150, 200, 0.13)',
    '#494338|rgba(247, 239, 195, 0.3)':'rgba(232, 214, 150, 0.18)',
    '#536570|rgba(229, 228, 224, 1)':'#3e4d57','#536570|#f0ede9':'#5a6a74',
    '#657783|rgba(153, 153, 153, 1)':'#909ea7','#657783|rgba(209, 209, 210, 1)':'#84949d','#657783|#fea':'#909ea7',
    '#657783|#fff':'#66767f','#657783|hsl(0, 0%, 100%)':'#72818b',
    '#617c87|#fff':'#5c6b75','#617c87|#cfcdca':'#27343c',
    '#657783|#bbb':'#7c8b95',
    '#c0cdd0|rgba(161, 114, 114, 1)':'#e0b9b9',
    '#e4e9e9|rgba(144, 96, 96, 1)':'#dbb0b0','#e4e9e9|rgba(165, 121, 121, 1)':'#e0b9b9',
    '#e4e9e9|#633':'#e6c8c8',
    '#c0cdd0|#666':'#bcc7cb','#c0cdd0|#765':'#d0c6bb',
    '#dfbe92|#666':'#c3ccd0','#dfbe92|rgba(165, 71, 8, 1)':'#f6b071',
    '#c0cdd0|#333':'#e1e8ea','#c0cdd0|#444':'#e1e8ea',
    '#070f19|hsl(39, 21%, 33%)':'#15231d',
    '#80b7d1|#2f6ea6':'#b9dcf5',
    '#17232c|rgba(222, 241, 255, 0.7)':'rgba(29, 58, 86, 0.6)',
    '#c0cdd0|#2b72d4':'#8fc0ff',
    '#203b35|rgba(212, 240, 183, 1)':'#4fa468',
    '#203b35|rgba(148, 228, 93, 1)':'#4fb35a',
    '#203b35|rgba(143, 221, 90, 1)':'#5cbd66',
    'rgb(132, 146, 140)|rgb(214, 214, 214)':'rgb(112, 114, 102)',
};
// Dark values that have no pair above.
const OLD = {'#152029': '#27343c', '#17232c': '#22303a', '#82929c': '#9eabb3', '#e4e9e9': '#eef2f2'};

const FURNITURE = ['bollard', 'gate', 'lift_gate', 'cycle_barrier', 'stile', 'sally_port', 'toll_booth', 'border_control', 'bicycle_parking', 'motorcycle_parking'];

/**
 * `artwork: false` leaves out the artwork of the road shields, which a style loads from URLs, and `maplibre: true`
 * what MapLibre GL JS cannot read without a plugin (the contour lines, and Natural Earth in a PMTiles archive).
 */
function build(style, icons, {artwork = true, maplibre = false} = {}) {
    // The POI class of a station is `railway`: the source style asks for `rail`, which the tiles never have.
    const transit = layer(style, 'poi_transit');
    transit.filter = ['all', ['in', 'class', 'bus', 'railway', 'airport']];
    // Street furniture and parking for two wheels are not worth a label, nor what styles/poi.mjs hides. Stations and
    // stops have layers of their own (below).
    for (const id of ['poi_z16', 'poi_z15', 'poi_z14']) layer(style, id).filter.push(['!in', 'class', ...FURNITURE, 'bus', 'railway', ...HIDDEN.classes],
        ['!in', 'subclass', ...HIDDEN.subclasses], ['any', ['!=', 'class', 'office'], ['in', 'subclass', ...HIDDEN.offices]]);
    // (The label below the badge, which is 19 pixels: 17 in the sprite.)
    for (const id of ['poi_z18', 'poi_z16', 'poi_z15', 'poi_z14']) {
        const {layout} = layer(style, id);
        if (JSON.stringify(layout['text-offset']) !== '[0,0.7]') throw new Error(`the text of "${id}" is not where it was.`);
        layout['text-offset'] = [0, 0.8];
    }
    if (JSON.stringify(transit.layout['text-offset']) !== '[0.9,0]') throw new Error('the text of "poi_transit" is not where it was.');
    transit.layout['text-offset'] = [1, 0];
    // The capital of a country: a layer above the other cities, with a ringed dot in place of the dot.
    const city = layer(style, 'place_city_rank_0_3'), capital = structuredClone(city);
    Object.assign(capital, {id: 'place_capital', filter: ['all', ['==', 'class', 'city'], ['==', 'capital', 2]]});
    capital.layout['icon-image'] = {stops: [[0, 'dot_capital'], [8, '']]};
    for (const id of ['place_city_rank_0_3', 'place_city_rank_4+']) layer(style, id).filter.push(['!=', 'capital', 2]);
    style.layers.splice(style.layers.indexOf(city) + 1, 0, capital);

    usePoi(style, icons, {icons: ICONS, categories: CATEGORIES, shapes: SHAPES, named: NAMED});
    useIcons(style, icons, ICON_DARK, PLATE.dark);
    names(style);

    // Aerodromes that are not airports (no IATA code, or a private or other field): a name from zoom 11, smaller and
    // in a grey blue, below the airports, which win a place over it, and with a smaller badge.
    const airport = layer(style, 'aerodrome_label'), field = structuredClone(airport);
    Object.assign(field, {id: 'aerodrome_label_minor', minzoom: 11, filter: ['any', ['match', ['get', 'class'], ['other', 'private'], true, false], ['!', ['has', 'iata']]]});
    Object.assign(field.layout, {'text-field': structuredClone(layer(style, 'place_village').layout['text-field']), 'text-size': 11, 'icon-size': 0.75, 'text-offset': [0, 0.85],
        'text-font': ['system-ui Regular', 'Segoe UI Regular', 'Roboto Regular', 'sans-serif']});
    Object.assign(field.paint, {'text-color': scheme('#a9c3dd', '#5b7896'), 'text-halo-width': 1.2});
    style.layers.splice(style.layers.indexOf(airport), 0, field);

    // Stations from zoom 12; bus and tram stops only when close in.
    const local = structuredClone(transit);
    Object.assign(local, {id: 'poi_transit_local', minzoom: 15, filter: ['all', ['any', ['==', 'class', 'bus'], ['all', ['==', 'class', 'railway'], ['==', 'subclass', 'tram_stop']]]]});
    Object.assign(transit, {minzoom: 12, filter: ['all', ['==', 'class', 'railway'], ['!=', 'subclass', 'tram_stop']]});
    style.layers.splice(style.layers.indexOf(transit), 0, local);
    // A hidden layer whose zoom range ends before its own color stops begin.
    style.layers = style.layers.filter(l => l.id !== 'landuse_residential');
    peaks(style);
    usePeakIcons(style, icons, PEAKS);

    // As OpenFreeMap did in its version of OSM Liberty: no boundary lines across the sea, and a disputed border
    // of a country as a line of its own, with short dashes. (Before `retune`, so that the new layer gets its dark color.)
    const border = layer(style, 'boundary_2_z5-'), disputed = structuredClone(border);
    Object.assign(disputed, {id: 'boundary_disputed', minzoom: layer(style, 'boundary_2_z0-4').minzoom, filter: ['all', ['==', 'admin_level', 2], ['==', 'disputed', 1], ['!=', 'maritime', 1]]});
    disputed.paint['line-dasharray'] = [1, 2];
    for (const id of ['boundary_3', 'boundary_2_z0-4', 'boundary_2_z5-']) layer(style, id).filter.push(['!=', 'maritime', 1]);
    for (const id of ['boundary_2_z0-4', 'boundary_2_z5-']) layer(style, id).filter.push(['!=', 'disputed', 1]);
    style.layers.splice(style.layers.indexOf(border) + 1, 0, disputed);

    retune(style, PAIRS, OLD);

    // The default highlight is white, which embosses every ridge on a dark map; and shadows have less room there,
    // so the dark branch leans harder on the relief.
    Object.assign(layer(style, 'terrain-rgb-terrarium').paint, {
        'hillshade-highlight-color': scheme('#9cb5a6', '#FFFFFF'), 'hillshade-accent-color': scheme('#10191f', '#000000'),
        'hillshade-exaggeration': ['interpolate', ['linear'], ['zoom'], 10, scheme(0.4, 0.25), 12, scheme(0.22, 0.1), 16, scheme(0.16, 0.08)],
    });
    // Light: airports were the same tone as the ground.
    layer(style, 'aeroway_fill').paint['fill-color'][3] = 'rgba(222, 220, 213, 1)';
    for (const id of ['aeroway_runway', 'aeroway_taxiway']) layer(style, id).paint['line-color'][3] = '#d3d0c9';

    terrain(style, {maplibre});
    useShields(style, 'road_shield', PLATE, {artwork: artwork ? SHIELDS : undefined});
    relief(style);
    ssr(style);
    delete style.name;
}

/**
 * The relief that the source style cannot have, as it needs sources of its own: the names of mountain ranges and
 * deserts, and contour lines. (The depth of the sea was tried and left out.) Not for MapLibre GL JS, which reads PMTiles and makes contour lines
 * only with plugins.
 */
function terrain(style, {maplibre}) {
    if (maplibre) return;
    // The names of ranges, deserts and other regions, in a light italic and a soft brown, as an atlas has them (and
    // unlike the names of states), as the lowest labels: they tell what the land is, and give way to the names of places.
    regions(style, {before: 'road_one_way_arrow', font: ['system-ui Italic', 'Segoe UI Italic', 'Roboto Italic', 'sans-serif'],
        color: scheme('rgba(232, 218, 198, 0.88)', 'rgba(108, 80, 52, 0.9)'), halo: scheme('rgba(30, 44, 52, 0.62)', 'rgba(255, 251, 248, 0.92)')});
    // Contour lines, below the water and the roads, in the brown of the peaks; their labels below every other label.
    contours(style, {dem: 'terrarium', below: 'waterway_tunnel', labels: 'road_one_way_arrow',
        color: {minor: scheme('rgba(206, 228, 214, 0.16)', 'rgba(140, 104, 66, 0.2)'), major: scheme('rgba(206, 228, 214, 0.3)', 'rgba(140, 104, 66, 0.36)')},
        label: scheme('rgba(214, 232, 220, 0.75)', 'rgba(128, 92, 58, 0.85)'), halo: scheme('rgba(59, 82, 71, 0.7)', 'rgba(255, 250, 248, 0.7)')});
}

/** "Elevation · zero": the elevation tiles are removed, with their layers, `terrain` and the peaks. */
function zero(style, icons, options) {
    build(style, icons, options);
    // (And the contour sources, which read the elevation tiles.)
    const dem = Object.keys(style.sources).filter(k => style.sources[k].type === 'raster-dem' || style.sources[k].type === 'contour');
    const gone = JSON.stringify(style.layers.filter(l => l.id.startsWith('poi_peak_')));
    style.layers = style.layers.filter(l => !dem.includes(l.source) && !l.id.startsWith('poi_peak_'));
    for (const k of dem) delete style.sources[k];
    delete style.terrain;
    // (`elevation-unit` was for the labels of peaks only, and `relief` switches what this style does not have.)
    delete style.state['elevation-unit'];
    delete style.state.relief;
    delete style.state.contours;
    // (Nor the images that only the peaks named.)
    const kept = JSON.stringify(style.layers), images = style.metadata['map-jr:images'];
    for (const k of Object.keys(images)) if (gone.includes(JSON.stringify(k)) && !kept.includes(JSON.stringify(k))) delete images[k];
}

export const styles = [{name: 'elevation', source, build}, {name: 'elevation-zero', source, build: zero}];
