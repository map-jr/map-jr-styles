// Tests of Elevation · atlas (styles/elevation-atlas.mjs): a map made only from data in the public domain, which needs
// no credit.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DATA} from '../scripts/data.mjs';

const read = f => JSON.parse(readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8'));
const atlas = read('styles/elevation-atlas.json'), maplibre = read('maplibre/elevation-atlas.json');

test('Elevation · atlas reads only Natural Earth, and names no credit', () => {
    for (const style of [atlas, maplibre]) {
        const sources = Object.values(style.sources);
        // (The base map and the names of regions are archives of map-jr/natural-earth-tiles on styles.map-jr.org; the
        // relief is the shaded relief of Natural Earth that OpenFreeMap serves.)
        for (const s of sources) {
            const urls = [s.url, ...(s.tiles ?? [])].filter(Boolean);
            assert.ok(urls.every(u => /^pmtiles:\/\/https:\/\/styles\.map-jr\.org\/data\/ne-|^https:\/\/tiles\.openfreemap\.org\/natural_earth\//.test(u)), urls.join());
            // (An empty attribution also replaces any that an archive names.)
            assert.equal(s.attribution ?? '', '');
        }
        assert.doesNotMatch(JSON.stringify(style), /openmaptiles|openstreetmap|mapterhorn|tiles\.openfreemap\.org\/planet/i);
    }
});

test('the archives that Elevation · atlas reads are in DATA, which a release uploads', () => {
    const archives = Object.values(atlas.sources).map(s => /\/data\/(.+)$/.exec(s.url ?? '')?.[1]).filter(Boolean);
    assert.deepEqual(archives.sort(), ['ne-basemap-1.2.0.pmtiles', 'ne-regions-1.1.0.pmtiles']);
    for (const name of archives) assert.ok(DATA[name], name);
});

test('each layer of Elevation · atlas has a dark value for each color', () => {
    const DARK = JSON.stringify(['==', ['global-state', 'color-scheme'], 'dark']);
    for (const l of atlas.layers) for (const [k, v] of Object.entries(l.paint ?? {})) {
        if (!/color$/.test(k)) continue;
        assert.ok(JSON.stringify(v).includes(DARK), `${l.id} ${k}`);
    }
});
