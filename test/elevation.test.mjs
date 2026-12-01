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
    // One `match` on the network, with the whole image of a look in each arm: the shape and its colors.
    assert.deepEqual(layout['icon-image'].slice(0, 2), ['match', ['coalesce', ['get', 'route_1_network'], '']]);
    const look = network => { const [op, [concat, prefix, size], {params}] = forNetwork(layout['icon-image'], network); assert.deepEqual([op, concat, size[0]], ['image', 'concat', 'to-string']); return {prefix, most: size[1][2], ...params}; };
    // (Each shape is in the style for each size that a number can ask for.)
    const prefixes = [...new Set(JSON.stringify(layout['icon-image']).match(/shield_[a-z_]+_(?=")/g))];
    assert.deepEqual([...prefixes].sort(), ['shield_hex_', 'shield_pill_', 'shield_rect_', 'shield_us_highway_', 'shield_us_interstate_']);
    for (const p of prefixes) for (let n = 2; n <= (p.includes('_us_') ? 4 : 6); n++) assert.match(images[p + n], /^<svg [^>]*viewBox='0 0 [\d.]+ [\d.]+'/, p + n);
    assert.deepEqual(Object.keys(images).filter(k => k.startsWith('shield_')).length, 3 * 5 + 2 * 3);
    assert.deepEqual([look('US:I').prefix, look('US:I').most], ['shield_us_interstate_', 4]);
    assert.deepEqual([look('no such network').prefix, look('no such network').most], ['shield_rect_', 6]);
    // (An expression names a network once.)
    for (const v of [layout['icon-image'], paint['text-color']]) assert.equal(JSON.stringify(v).split('"US:NJ:NJTP"').length, 2);
    // A sign has its colors in both color schemes: a US Highway shield is white in the dark scheme too.
    for (const network of ['US:US', 'US:MO', 'AR:national']) {
        assert.equal(look(network).background, '#ffffff', network);
        assert.equal(forNetwork(paint['text-color'], network), '#000000', network);
    }
    // A network that Americana draws from artwork has the colors of the artwork, also below a state or a country.
    for (const [network, background, text] of [['US:NJ:NJTP', '#006747', '#ffffff'], ['US:NJ:GSP', '#006747', '#ffcd00'], ['US:CA', '#006747', '#ffffff'], ['US:KS', '#ffcd00', '#000000'], ['FR:75:D-road', '#ffcd00', '#000000'], ['JP:prefectural:tokyo', '#003f87', '#ffffff']]) {
        assert.equal(look(network).background, background, network);
        assert.equal(forNetwork(paint['text-color'], network), text, network);
    }
    assert.equal(look('US:CA').prefix, 'shield_pill_');
    assert.equal(look('JP:prefectural:tokyo').prefix, 'shield_hex_');
    // A variant of a network has the shield of its network.
    assert.equal(look('US:US:Truck').prefix, 'shield_us_highway_');
    assert.equal(look('US:I:Express').prefix, 'shield_us_interstate_');
    assert.equal(look('US:CA:Business').background, '#006747');
    // Only a network that is not listed has the plate of the color scheme: a county road, a white plate below a state.
    for (const network of ['no such network', 'US:NJ:CR', 'CA:ON:primary']) assert.deepEqual(look(network).background.slice(0, 2), ['case', DARK], network);
    assert.ok(JSON.stringify(layout['icon-image']).split('color-scheme').length <= 3);
    // The crown of an Interstate shield is its second color; a shape with one color has no such slot.
    assert.deepEqual([look('US:I').background, look('US:I').color], ['#003f87', '#bf2033']);
    assert.equal(look('US:US').color, undefined);
    // (A white outline gets a shade around it, a dark one none.)
    assert.equal(look('US:I').shade, 'rgba(0,0,0,0.3)');
    assert.equal(look('US:US').shade, 'rgba(0,0,0,0)');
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
        assert.match(images[icon], /^<svg [^>]*viewBox='0 0 17 17'><linearGradient/, icon);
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
    // (In the JSON of a style a double quote is two characters: the images have single quotes.)
    for (const style of [elevation, zero, radar]) for (const v of Object.values(style.metadata['map-jr:images'])) assert.ok(!(v.image ?? v).includes('"'));
});
