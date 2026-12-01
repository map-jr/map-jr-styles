// Tests of the elevation styles: Elevation · zero has no hillshade, no peaks and no elevation tiles, the relief and the
// peaks of Elevation and of Elevation · radar follow the global state `relief`, and the road shields and the POI
// badges of Elevation.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = name => JSON.parse(readFileSync(new URL(`../dist/styles/${name}.min.json`, import.meta.url), 'utf8'));
const elevation = read('elevation'), zero = read('elevation-zero'), radar = read('elevation-radar');

test('Elevation · zero is Elevation without the elevation tiles, the 3D terrain and the peaks', () => {
    assert.ok(elevation.terrain && elevation.sources.terrarium && elevation.sources.natural_earth_shaded_relief);
    assert.equal(zero.terrain, undefined);
    // (The shaded relief of Natural Earth is an image source, and stays.)
    assert.deepEqual(Object.keys(zero.sources), ['openmaptiles', 'natural_earth_shaded_relief']);
    assert.ok(zero.layers.some(l => l.source === 'natural_earth_shaded_relief'));
    assert.ok(!zero.layers.some(l => l.type === 'hillshade' || l.id.startsWith('poi_peak_')));
    assert.ok(!JSON.stringify(zero).includes('elevation-unit'));
    // (Nor the global state that switches them.)
    assert.equal(zero.state.relief, undefined);
    assert.ok(!JSON.stringify(zero.layers).includes('"relief"'));
    // (The other layers are those of Elevation, in the same order.)
    const kept = elevation.layers.filter(l => l.source !== 'terrarium' && !l.id.startsWith('poi_peak_'));
    assert.ok(kept.length < elevation.layers.length - 1);
    assert.deepEqual(zero.layers, kept);
});

test('the relief and the peaks of Elevation and of Elevation · radar follow the global state relief', () => {
    for (const style of [elevation, radar]) {
        assert.deepEqual(style.state.relief, {default: true});
        assert.equal(style.state.peaks, undefined);
        const switched = style.layers.filter(l => Array.isArray(l.layout?.visibility)).map(l => l.id).sort();
        assert.deepEqual(switched, ['poi_peak_1', 'poi_peak_2', 'poi_peak_3', 'terrain-rgb-terrarium']);
        for (const id of switched) assert.deepEqual(style.layers.find(l => l.id === id).layout.visibility, ['case', ['global-state', 'relief'], 'visible', 'none']);
        // (The relief is the only layer of the elevation tiles: with it off, no layer uses them.)
        assert.deepEqual(style.layers.filter(l => l.source === 'terrarium').map(l => l.id), ['terrain-rgb-terrarium']);
    }
    // (With the relief off, Elevation has the layers that draw of Elevation · zero.)
    const on = l => !Array.isArray(l.layout?.visibility);
    assert.deepEqual(elevation.layers.filter(on).map(l => l.id), zero.layers.map(l => l.id));
});

// The value of an expression for one network, as far as these tests need it: a `match` on the network, or a plain value.
const DARK = ['==', ['global-state', 'color-scheme'], 'dark'];
const forNetwork = (v, network) => { if (!Array.isArray(v) || v[0] !== 'match') return v; const at = v.findIndex((x, i) => i > 1 && i % 2 === 0 && i < v.length - 1 && [x].flat().includes(network)); return at < 0 ? v.at(-1) : v[at + 1]; };

test('a road shield is an image of its shape for the number of characters, and does not stretch', () => {
    const images = elevation.metadata['map-jr:images'], {layout, paint} = elevation.layers.find(l => l.id === 'road_shield');
    assert.equal(layout['icon-text-fit'], undefined);
    const [, name, {params}] = layout['icon-image'];
    assert.equal(name[0], 'concat');
    // (Each shape is in the style for each size that a number can ask for.)
    const prefixes = name[1].filter((x, i) => i > 2 && typeof x === 'string' && x.startsWith('shield_'));
    assert.deepEqual([...prefixes].sort(), ['shield_hex_', 'shield_pill_', 'shield_rect_', 'shield_us_highway_', 'shield_us_interstate_']);
    for (const p of prefixes) for (let n = 2; n <= (p.includes('_us_') ? 4 : 6); n++) assert.match(images[p + n], /^<svg [^>]*viewBox="0 0 [\d.]+ [\d.]+"/, p + n);
    assert.deepEqual(Object.keys(images).filter(k => k.startsWith('shield_')).length, 3 * 5 + 2 * 3);
    assert.equal(forNetwork(name[1], 'US:I'), 'shield_us_interstate_');
    assert.equal(forNetwork(name[1], 'no such network'), 'shield_rect_');
    // A sign has its colors in both color schemes: a US Highway shield is white in the dark scheme too.
    for (const network of ['US:US', 'US:MO', 'AR:national']) {
        assert.equal(forNetwork(params.background, network), '#ffffff', network);
        assert.equal(forNetwork(paint['text-color'], network), '#000000', network);
    }
    // A network that Americana draws from artwork has the colors of the artwork, also below a state.
    for (const [network, background, text] of [['US:NJ:NJTP', '#006747', '#ffffff'], ['US:NJ:GSP', '#006747', '#ffcd00'], ['US:CA', '#006747', '#ffffff'], ['US:KS', '#ffcd00', '#000000']]) {
        assert.equal(forNetwork(params.background, network), background, network);
        assert.equal(forNetwork(paint['text-color'], network), text, network);
    }
    assert.equal(forNetwork(name[1], 'US:CA'), 'shield_pill_');
    // A variant of a network has the shield of its network.
    assert.equal(forNetwork(name[1], 'US:US:Truck'), 'shield_us_highway_');
    assert.equal(forNetwork(name[1], 'US:I:Express'), 'shield_us_interstate_');
    assert.equal(forNetwork(params.background, 'US:CA:Business'), '#006747');
    // (A county road is not listed.)
    assert.deepEqual(forNetwork(params.background, 'US:NJ:CR').slice(0, 2), ['case', DARK]);
    assert.equal(forNetwork(params.background, 'US:I'), '#003f87');
    assert.equal(forNetwork(params.color, 'US:I'), '#bf2033');
    // Only a network that is not listed has the plate of the color scheme.
    assert.deepEqual(forNetwork(params.background, 'no such network').slice(0, 2), ['case', DARK]);
    for (const v of Object.values(params)) assert.ok(JSON.stringify(v).split('color-scheme').length <= 2);
    // (A white outline gets a shade around it, a dark one none.)
    assert.equal(forNetwork(params.shade, 'US:I'), 'rgba(0,0,0,0.3)');
    assert.equal(forNetwork(params.shade, 'US:US'), 'rgba(0,0,0,0)');
    // The number of an Interstate shield sits below the crown.
    assert.deepEqual(forNetwork(layout['text-offset'], 'US:I'), ['literal', [0, 0.16]]);
    assert.deepEqual(forNetwork(layout['text-offset'], 'US:US'), ['literal', [0, 0]]);
});

test('a POI icon is a badge in the color of its category, the same in both color schemes', () => {
    const images = elevation.metadata['map-jr:images'], [, name, {params}] = elevation.layers.find(l => l.id === 'poi_z16').layout['icon-image'];
    assert.deepEqual(Object.keys(params), ['background']);
    assert.ok(!JSON.stringify(params).includes('color-scheme'));
    const of = c => { const v = params.background, at = v.findIndex((x, i) => i > 1 && i % 2 === 0 && i < v.length - 1 && [x].flat().includes(c)); return at < 0 ? v.at(-1) : v[at + 1]; };
    assert.equal(of('restaurant'), of('cafe'));
    assert.equal(of('museum'), of('cinema'));
    assert.equal(new Set(['restaurant', 'shop', 'museum', 'lodging', 'park', 'hospital', 'school', 'place_of_worship', 'post', 'fuel'].map(of)).size, 10);
    // (The badge: a white glyph on a plate with a gradient, and no slot but the color of the plate.)
    for (const icon of ['restaurant_11', 'railway_11', 'airport_11', 'parking_11']) {
        assert.match(images[icon], /^<svg [^>]*viewBox="0 0 17 17"><defs><linearGradient/, icon);
        assert.deepEqual([...new Set(images[icon].match(/\{\{\w+\}\}/g))], ['{{background}}'], icon);
    }
    // Public transport has a rounded square, the others a disc.
    assert.match(images.railway_11, /<rect /);
    assert.doesNotMatch(images.restaurant_11, /<rect /);
    // (An alias is drawn from the image of its target, and the plain shapes of the sprite are no POI icons.)
    assert.equal(images.atm_11, undefined);
    assert.ok(JSON.stringify(name).includes('"atm","bank"'));
    assert.equal(images.star_11, undefined);
    // The icon of an airport label is the badge of the class.
    assert.deepEqual(elevation.layers.find(l => l.id === 'aerodrome_label').layout['icon-image'], ['image', 'airport_11', {params: {background: of('airport')}}]);
});
