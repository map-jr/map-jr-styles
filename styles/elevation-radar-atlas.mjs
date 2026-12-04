// "Elevation Radar Atlas": Elevation Radar made only from data in the public domain, as Elevation Atlas is: a quiet
// neutral base for an overlay, on the base map of Natural Earth, with its shaded relief in grey and its peaks, which
// the global state `relief` switches off. No hue except the peaks, and labels that survive a tint on top.
//
// The source style is made from the layers of the source of Elevation Atlas, in the colors of Elevation Radar, with no
// names of waters or regions and no road shields, as Radar has none. Its dark colors are in the source, so PAIRS is
// empty.
import {useIcons, retune, names, ssr} from '../lib/style.mjs';
import {usePeakIcons} from '../lib/poi.mjs';
import {ICON_DARK, PLATE} from './shared.mjs';
import {BASEMAP, useDetail} from './elevation-atlas.mjs';

export const source = 'styles/src/elevation-radar-atlas.json';

// New dark values, by "dark|light" of the source style.
export const PAIRS = {};

/** Each source is a plain URL of tiles, so the MapLibre version is the whole map, and needs no plugin. */
export function build(style, icons) {
    style.sources.natural_earth = {type: 'vector', tiles: [`${BASEMAP}/{z}/{x}/{y}.pbf`], maxzoom: 7, sparse: true};
    useIcons(style, icons, ICON_DARK, PLATE.dark);
    names(style);
    // The name of a peak and its height, in the unit of the global state `elevation-unit` ('ft' by default, or 'm'), as
    // in Elevation Radar; the name in the language of the global state `language`, as the other labels.
    style.state['elevation-unit'] = {default: 'ft'};
    const name = ['coalesce', ['get', ['concat', 'name:', ['global-state', 'language']]], ['get', 'name_en'], ['get', 'name']];
    const text = (property, suffix) => ['case', ['>', ['to-number', ['get', property], 0], 0], ['concat', name, ' (', ['number-format', ['get', property], {}], suffix], name];
    const peaks = style.layers.filter(l => l.id.startsWith('poi_peak_'));
    for (const l of peaks) {
        l.layout['text-field'] = ['case', ['==', ['global-state', 'elevation-unit'], 'm'], text('ele', ' m)'), text('ele_ft', ' ft)')];
        // (The icon in the color of the name.)
        l.layout['icon-image'][2].params.color = structuredClone(l.paint['text-color']);
    }
    usePeakIcons(style, icons, {peak: 'sprite:triangle', pass: 'custom:mountain_pass'});
    // The relief and the peaks can be switched off with the global state `relief` (`true` by default).
    style.state.relief = {default: true};
    for (const l of [style.layers.find(l => l.id === 'natural_earth'), ...peaks]) (l.layout ??= {}).visibility = ['case', ['global-state', 'relief'], 'visible', 'none'];
    retune(style, PAIRS);
    useDetail(style);
    ssr(style);
    delete style.name;
}
