// Tests of Elevation Atlas and Elevation Radar Atlas (styles/elevation-atlas.mjs, styles/elevation-radar-atlas.mjs): maps
// made only from data in the public domain, which need no credit.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DATA} from '../scripts/data.mjs';

const read = f => JSON.parse(readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8'));
const NAMES = ['elevation-atlas', 'elevation-radar-atlas'];
const atlas = read('styles/elevation-atlas.json'), radar = read('styles/elevation-radar-atlas.json');

test('the atlas styles read only Natural Earth and the Census Bureau, and name no credit', () => {
    for (const style of NAMES.flatMap(n => [read(`styles/${n}.json`), read(`maplibre/${n}.json`)])) {
        const sources = Object.values(style.sources);
        // (The base map, the United States in detail and the names of regions are the tiles of archives of
        // map-jr/natural-earth-tiles on styles.map-jr.org; the relief is the shaded relief of Natural Earth that
        // OpenFreeMap serves.)
        for (const s of sources) {
            const urls = [s.url, ...(s.tiles ?? [])].filter(Boolean);
            assert.ok(urls.every(u => /^https:\/\/styles\.map-jr\.org\/data\/(ne|us)-[a-z]+-[0-9.]+\/\{z\}\/\{x\}\/\{y\}\.pbf$|^https:\/\/tiles\.openfreemap\.org\/natural_earth\//.test(u)), urls.join());
            assert.equal(s.attribution, undefined);
            // (A folder of tiles has no tile where its archive has none: the source is sparse.)
            if (s.type === 'vector') assert.equal(s.sparse, true);
        }
        assert.doesNotMatch(JSON.stringify(style), /openmaptiles|openstreetmap|mapterhorn|tiles\.openfreemap\.org\/planet/i);
    }
});

test('the tiles that the atlas styles read are of archives in DATA, which a release unpacks and uploads', () => {
    const folders = style => Object.values(style.sources).map(s => /\/data\/([^/]+)\//.exec(s.tiles?.[0] ?? '')?.[1]).filter(Boolean).sort();
    // (Radar has no names of regions.)
    assert.deepEqual(folders(atlas), ['ne-basemap-1.3.0', 'ne-regions-1.2.0', 'us-detail-1.3.0']);
    assert.deepEqual(folders(radar), ['ne-basemap-1.3.0', 'us-detail-1.3.0']);
    for (const folder of folders(atlas)) assert.equal(DATA[`${folder}.pmtiles`]?.tiles, true, folder);
});

test('the atlas styles draw the water, borders, roads and urban areas of the United States from us-detail from zoom 7, and not twice', () => {
    for (const style of [atlas, radar]) {
        const ids = style.layers.map(l => l.id), copies = style.layers.filter(l => l.source === 'us_detail');
        assert.ok(copies.length >= 5, copies.map(l => l.id).join());
        for (const copy of copies) {
            // (Just above the layer of the base map that it copies, from zoom 7 at the earliest.)
            const of = copy.id.replace(/_us$/, ''), base = style.layers[ids.indexOf(copy.id) - 1];
            assert.equal(base.id, of, copy.id);
            assert.ok(copy.minzoom >= 7, copy.id);
            assert.deepEqual(base.filter.at(-1), ['any', ['<', ['zoom'], 7], ['!=', ['get', 'country'], 'USA']], of);
        }
        // (The borders of countries stay those of the base map; the water has a copy; the small islands only give way,
        // as us-detail has them in the shape of its water.)
        assert.ok(!ids.includes('boundary_country_us'));
        assert.ok(ids.includes('water_us'));
        assert.ok(!ids.includes('land_us'));
        assert.deepEqual(style.layers[ids.indexOf('land')].filter.at(-1), ['any', ['<', ['zoom'], 7], ['!=', ['get', 'country'], 'USA']]);
    }
});

test('each layer of the atlas styles has a dark value for each color', () => {
    const DARK = JSON.stringify(['==', ['global-state', 'color-scheme'], 'dark']);
    for (const style of [atlas, radar]) for (const l of style.layers) for (const [k, v] of Object.entries(l.paint ?? {})) {
        if (!/color$/.test(k)) continue;
        assert.ok(JSON.stringify(v).includes(DARK), `${l.id} ${k}`);
    }
});

test('the relief and the peaks of Elevation Radar Atlas follow the global state relief, and show the unit of elevation-unit', () => {
    assert.deepEqual(radar.state.relief, {default: true});
    assert.deepEqual(radar.state['elevation-unit'], {default: 'ft'});
    const switched = radar.layers.filter(l => JSON.stringify(l.layout?.visibility ?? '').includes('relief')).map(l => l.id);
    assert.deepEqual(switched, ['natural_earth', 'poi_peak_pass', 'poi_peak_3', 'poi_peak_2', 'poi_peak_1']);
    for (const id of switched.slice(1)) assert.match(JSON.stringify(radar.layers.find(l => l.id === id).layout['text-field']), /"elevation-unit"\],"m"\].*" m\)".*" ft\)"/, id);
    // (A pass has its own icon; Radar's grey, no hue but the highest peaks.)
    assert.equal(radar.layers.find(l => l.id === 'poi_peak_pass').layout['icon-image'][1], 'mountain_pass');
    const raster = radar.layers.find(l => l.id === 'natural_earth').paint;
    assert.equal(raster['raster-saturation'], -1);
});
