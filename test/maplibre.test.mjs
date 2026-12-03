// Tests of the MapLibre styles (lib/maplibre.mjs): valid for MapLibre GL JS, with nothing of map-jr-gl, and each image
// that a layer can ask for in the sprite, in its colors for the light and the dark branch.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {validateStyleMin} from '@maplibre/maplibre-gl-style-spec';
import {maplibre, sheet} from '../lib/maplibre.mjs';
import {decode, encode, encodeIndexed} from '../lib/png.mjs';

const dir = new URL('../dist/', import.meta.url).pathname, read = f => JSON.parse(readFileSync(join(dir, f), 'utf8'));
const names = readdirSync(join(dir, 'maplibre')).filter(f => f.endsWith('.min.json') && !f.startsWith('sprite')).map(f => f.slice(0, -'.min.json'.length));
const sprite = read('maplibre/sprite.json'), sprite2x = read('maplibre/sprite@2x.json');
// The image names in an expression: the strings that are not a property, an operator or a label of a match.
const ids = v => typeof v === 'string' ? [v] : !Array.isArray(v) ? [] : v[0] === 'match' ? [...v.slice(3).filter((_, i) => i % 2 === 0), v.at(-1)].flatMap(ids)
    : v[0] === 'case' ? v.slice(2).flatMap(ids) : v[0] === 'step' ? v.slice(2).filter((_, i) => i % 2 === 0).flatMap(ids) : [];

test('each style with a light and a dark branch has a MapLibre style', () => {
    assert.deepEqual(names.sort(), ['elevation', 'elevation-atlas', 'elevation-radar', 'elevation-zero']);
});

test('a MapLibre style is valid, and has nothing of map-jr-gl', () => {
    for (const n of names) {
        const style = read(`maplibre/${n}.min.json`), text = JSON.stringify(style);
        assert.deepEqual(validateStyleMin(style), [], n);
        assert.equal(style.sprite, 'https://styles.map-jr.org/1/maplibre/sprite', n);
        assert.match(style.glyphs, /^https:\/\/tiles\.openfreemap\.org\/fonts\//, n);
        assert.doesNotMatch(text, /map-jr:|"params"|system-ui/, n);
        // (The rest is the style of map-jr-gl: the same layers, sources and state, but for what MapLibre GL JS reads
        // only with a plugin: the contour lines, and the names of regions, which are a PMTiles archive. A style whose
        // base map is a PMTiles archive (Elevation · atlas) keeps its archives, which are the whole map.)
        const own = read(`styles/${n}.min.json`), archives = Object.values(own.sources).filter(v => v.type === 'vector').every(v => /^pmtiles:/.test(v.url ?? ''));
        const plugin = k => own.sources[k].type === 'contour' || !archives && /^pmtiles:/.test(own.sources[k].url ?? '');
        assert.deepEqual(style.layers.map(l => l.id), own.layers.filter(l => !l.source || !plugin(l.source)).map(l => l.id), n);
        const {contours, ...state} = own.state;
        assert.deepEqual(style.state, state, n);
        assert.deepEqual(style.sources, Object.fromEntries(Object.entries(own.sources).filter(([k]) => !plugin(k))), n);
    }
});

test('each image that a layer can ask for is in the sprite, at 1x and 2x', () => {
    let used = 0;
    for (const n of names) for (const l of read(`maplibre/${n}.min.json`).layers) {
        for (const v of [l.layout?.['icon-image'], l.paint?.['fill-pattern']].filter(v => v !== undefined)) for (const id of ids(v)) {
            if (id === '') continue;
            used++;
            assert.ok(sprite[id], `${n} ${l.id}: ${id} is not in the sprite`);
            assert.deepEqual(sprite2x[id] && [sprite2x[id].width, sprite2x[id].pixelRatio], [sprite[id].width * 2, 2], id);
        }
    }
    assert.ok(used > 100);
});

test('an image has one name for each set of colors, and a dark one for the dark branch', () => {
    const style = read('maplibre/elevation.min.json'), image = id => style.layers.find(l => l.id === id).layout['icon-image'];
    const arrow = image('road_one_way_arrow');
    assert.deepEqual(arrow.slice(0, 2), ['case', ['==', ['global-state', 'color-scheme'], 'dark']]);
    assert.notEqual(arrow[2], arrow[3]);
    assert.match(arrow[2], /^arrow-[0-9a-f]{6}$/);
});

test('a shield is one image for each shape, number of characters and set of colors, chosen by a step on the length', () => {
    const style = read('maplibre/elevation.min.json'), image = style.layers.find(l => l.id === 'road_shield').layout['icon-image'];
    // A match on the network, which names a network once, with a step on the length of the number for each look.
    // (On the network, or on `<network>|<ref>` where a route number has a look of its own.)
    const route = ['coalesce', ['get', 'route_1_network'], ''], numbered = ['concat', route, '|', ['coalesce', ['get', 'route_1_ref'], ['get', 'ref'], '']];
    assert.deepEqual([image[0], image[1][0], image[1][1], image[1][3], image[1][4]], ['match', 'match', numbered, numbered, route]);
    assert.equal(JSON.stringify(image).split('"US:NJ:NJTP"').length, 2);
    const arm = network => { const at = image.findIndex((x, i) => i > 1 && i % 2 === 0 && i < image.length - 1 && [x].flat().includes(network)); return at < 0 ? image.at(-1) : image[at + 1]; };
    const of = (network, length) => { const step = arm(network); let v = step[2]; for (let i = 3; i < step.length; i += 2) if (length >= step[i]) v = step[i + 1]; return v; };
    assert.deepEqual(arm('US:I').slice(0, 2), ['step', ['length', ['coalesce', ['get', 'route_1_ref'], ['get', 'ref'], '']]]);
    assert.match(of('US:I', 2), /^shield_us_interstate_2-[0-9a-f]{6}$/);
    assert.match(of('US:I', 3), /^shield_us_interstate_3-[0-9a-f]{6}$/);
    // (An Interstate shield is drawn for 4 characters at most, a plate for 6: 2 and fewer, then 3, 4, 5, and 6 and more.)
    assert.deepEqual(arm('US:I').slice(3).filter((_, i) => i % 2 === 0), [3, 4]);
    assert.deepEqual(arm('FR:A-road').slice(3).filter((_, i) => i % 2 === 0), [3, 4, 5, 6]);
    assert.match(of('FR:A-road', 6), /^shield_rect_6-/);
    assert.equal(of('US:US:Truck', 2), of('US:US', 2));
    // A sign keeps its colors in the dark branch: one image. A network that is not listed has the plate of each branch.
    assert.equal(typeof of('US:US', 2), 'string');
    assert.deepEqual(arm('no such network').slice(0, 2), ['case', ['==', ['global-state', 'color-scheme'], 'dark']]);
    // (A shield does not stretch.)
    for (const [id, v] of Object.entries(sprite)) if (id.startsWith('shield_')) assert.ok(!v.stretchX && !v.content, id);
    // A sprite cannot have an image from a URL: the MapLibre styles have the plates, and none of the artwork.
    assert.match(of('US:CA', 2), /^shield_pill_2-/);
    assert.match(of('US:NJ:NJTP', 4), /^shield_rect_4-/);
    assert.ok(!/artwork_|\/shields\//.test(JSON.stringify(style)));
    assert.ok(!Object.keys(sprite).some(k => k.startsWith('artwork_')));
    assert.deepEqual(style.layers.find(l => l.id === 'road_shield').layout['text-field'], ['coalesce', ['get', 'route_1_ref'], ['get', 'ref']]);
});

test('maplibre turns params into names, reads the filter, and keeps a step on the zoom', () => {
    const images = {dot: '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4"><circle r="2" cx="2" cy="2" fill="{{color}}"/></svg>'};
    for (const c of ['a', 'b', 'c']) images[`${c}_11`] = images.dot;
    const dark = (d, l) => ['case', ['==', ['global-state', 'color-scheme'], 'dark'], d, l];
    const style = {version: 8, state: {'color-scheme': {default: 'light'}}, metadata: {'map-jr:images': images}, sources: {s: {type: 'vector', url: 'https://example.com/t.json'}}, layers: [
        {id: 'p', type: 'symbol', source: 's', 'source-layer': 'poi', filter: ['in', 'class', 'a', 'b'], metadata: {'map-jr:ssr': {hidden: true}},
            layout: {'icon-image': ['image', ['concat', ['get', 'class'], '_11'], {params: {color: dark('#fff', ['match', ['get', 'class'], 'a', '#f00', '#00f'])}}]}},
        {id: 'd', type: 'symbol', source: 's', 'source-layer': 'place', layout: {'icon-image': ['step', ['zoom'], ['image', 'dot', {params: {color: '#000'}}], 8, '']}},
    ]};
    const entries = new Map(), out = maplibre(style, 'https://example.com/sprite', entries);
    const [p, d] = out.layers;
    // (Only the classes of the filter: c is not drawn.)
    assert.equal(p.layout['icon-image'][0], 'case');
    const light = p.layout['icon-image'][3];
    assert.deepEqual(light.slice(0, 2), ['match', ['get', 'class']]);
    assert.deepEqual(light.filter(x => typeof x === 'string' && /^[abc]$/.test(x)), ['a', 'b']);
    assert.equal(light.at(-1), '');
    assert.equal(p.metadata, undefined);
    assert.deepEqual(d.layout['icon-image'].slice(0, 2), ['step', ['zoom']]);
    assert.match(d.layout['icon-image'][2], /^dot-[0-9a-f]{6}$/);
    assert.equal(out.metadata, undefined);
    // (a and b in each branch, and the dot.)
    assert.equal(entries.size, 5);
    for (const {svg} of entries.values()) assert.doesNotMatch(svg, /\{\{/);
    const files = sheet(entries);
    assert.deepEqual(Object.keys(files).sort(), ['.json', '.png', '@2x.json', '@2x.png']);
    assert.equal(Object.keys(JSON.parse(files['.json'])).length, 5);
});

test('a PNG with all its colors decodes to the pixels it was made from', () => {
    // (Each filter type: rows of a gradient, of noise, of one color, and of a pattern that repeats every pixel.)
    const width = 9, height = 6, data = Buffer.from(Array.from({length: width * height * 4}, (_, i) => [i, i * 37 + (i >> 3) * 11, 200, (i >> 2) % 2 * 255, i * i][(i / (width * 4) | 0) % 5] & 255));
    const file = encode({width, height, data}), back = decode(file);
    assert.deepEqual([back.width, back.height], [width, height]);
    assert.ok(back.data.equals(data));
    assert.deepEqual([...file.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
});

test('a PNG with a palette has the pixels as they are with 256 colors, and near them with more', () => {
    const type = file => file[25], rgba = (r, g, b, a = 255) => [r, g, b, a];
    // Few colors: the same pixels. (A transparent pixel has no color.)
    const few = {width: 4, height: 2, data: Buffer.from([rgba(255, 0, 0), rgba(0, 255, 0, 128), rgba(9, 9, 9, 0), rgba(0, 0, 255), rgba(255, 0, 0), rgba(255, 255, 255), rgba(1, 2, 3), rgba(0, 0, 0, 0)].flat())};
    const small = encodeIndexed(few), back = decode(small);
    assert.equal(type(small), 3);
    assert.deepEqual([...back.data], [...few.data].map((v, i) => few.data[(i >> 2) * 4 + 3] ? v : 0));
    // Many colors: a gradient of 64 x 64 with 4096 colors, and a square of one color in it that is like no other.
    const width = 64, height = 64, data = Buffer.alloc(width * height * 4);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.set(x >= 8 && x < 16 && y >= 8 && y < 16 ? rgba(250, 40, 200) : rgba(x * 3, y * 3, 90, 255 - x), (y * width + x) * 4);
    const file = encodeIndexed({width, height, data}), out = decode(file).data;
    assert.equal(type(file), 3);
    assert.ok(new Set(Array.from({length: width * height}, (_, i) => out.readUInt32BE(i * 4))).size <= 256);
    // (The color that fills an area is exact, and the others are near: as they draw on white.)
    assert.deepEqual([...out.subarray((10 * width + 10) * 4, (10 * width + 10) * 4 + 4)], rgba(250, 40, 200));
    const on = (d, i, j) => d[i + j] * d[i + 3] / 255 + 255 - d[i + 3];
    let worst = 0, sum = 0;
    for (let i = 0; i < data.length; i += 4) for (let j = 0; j < 3; j++) { const e = Math.abs(on(data, i, j) - on(out, i, j)); worst = Math.max(worst, e); sum += e; }
    assert.ok(worst < 24 && sum / (width * height * 3) < 5, `worst ${worst}, mean ${sum / (width * height * 3)}`);
    // (The same file each time.)
    assert.ok(encodeIndexed({width, height, data}).equals(file));
});

test('the sprite is a PNG with a palette, of the size of its index', () => {
    for (const [suffix, index] of [['', sprite], ['@2x', sprite2x]]) {
        const file = readFileSync(join(dir, `maplibre/sprite${suffix}.png`)), png = decode(file);
        assert.equal(file[25], 3, 'color type 3: a palette');
        assert.equal(png.width, 256 * (suffix ? 2 : 1));
        assert.ok(Math.max(...Object.values(index).map(e => e.y + e.height)) <= png.height);
    }
});
