// Tests of the elevation styles: Elevation · zero has no hillshade, no peaks and no elevation tiles, the relief and the
// peaks of Elevation and of Elevation · radar follow the global state `relief` and are drawn for each rank, and the
// road shields and the POI icons of Elevation.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {SHAPES} from '../shields/shapes.mjs';

const read = name => JSON.parse(readFileSync(new URL(`../dist/styles/${name}.min.json`, import.meta.url), 'utf8'));
const elevation = read('elevation'), zero = read('elevation-zero'), radar = read('elevation-radar');

test('Elevation · zero is Elevation without the elevation tiles, the 3D terrain and the peaks', () => {
    assert.ok(elevation.terrain && elevation.sources.terrarium && elevation.sources.natural_earth_shaded_relief);
    assert.equal(zero.terrain, undefined);
    // (The shaded relief of Natural Earth is an image source, and stays, as do the names of regions; the contour
    // lines go with the elevation tiles that they are made from.)
    assert.deepEqual(Object.keys(zero.sources), ['openmaptiles', 'natural_earth_shaded_relief', 'natural_earth_regions']);
    assert.equal(zero.state.contours, undefined);
    assert.ok(zero.layers.some(l => l.source === 'natural_earth_shaded_relief'));
    assert.ok(!zero.layers.some(l => l.type === 'hillshade' || l.id.startsWith('poi_peak_')));
    assert.ok(!JSON.stringify(zero).includes('elevation-unit'));
    // (Nor the global state that switches them.)
    assert.equal(zero.state.relief, undefined);
    assert.ok(!JSON.stringify(zero.layers).includes('"relief"'));
    // (The other layers are those of Elevation, in the same order.)
    const kept = elevation.layers.filter(l => l.source !== 'terrarium' && !l.source?.startsWith('contours_') && !l.id.startsWith('poi_peak_'));
    assert.ok(kept.length < elevation.layers.length - 1);
    assert.deepEqual(zero.layers, kept);
});

test('the relief and the peaks of Elevation and of Elevation · radar follow the global state relief', () => {
    for (const style of [elevation, radar]) {
        assert.deepEqual(style.state.relief, {default: true});
        assert.equal(style.state.peaks, undefined);
        const switched = style.layers.filter(l => Array.isArray(l.layout?.visibility)).map(l => l.id).sort();
        const contours = style === elevation ? ['contour_ft', 'contour_label_ft', 'contour_label_m', 'contour_m'] : [];
        assert.deepEqual(switched, [...contours, 'poi_peak_1', 'poi_peak_2', 'poi_peak_3', 'poi_peak_pass', 'terrain-rgb-terrarium']);
        for (const id of switched) {
            const unit = /^contour_(?:label_)?(ft|m)$/.exec(id)?.[1];
            // (A contour line also follows the global state contours, and is drawn in the unit of elevation-unit.)
            const own = unit ? ['case', ['all', ['global-state', 'contours'], ['==', ['global-state', 'elevation-unit'], unit]], 'visible', 'none'] : 'visible';
            assert.deepEqual(style.layers.find(l => l.id === id).layout.visibility, ['case', ['global-state', 'relief'], own, 'none']);
        }
        // (The relief is the only layer of the elevation tiles, with the contour lines that are made from them: with it
        // off, no layer uses them.)
        assert.deepEqual(style.layers.filter(l => l.source === 'terrarium').map(l => l.id), ['terrain-rgb-terrarium']);
        for (const [id, source] of Object.entries(style.sources)) if (source.type === 'contour') assert.equal(source.source, 'terrarium', id);
    }
    // (With the relief off, Elevation has the layers that draw of Elevation · zero.)
    const on = l => !Array.isArray(l.layout?.visibility);
    assert.deepEqual(elevation.layers.filter(on).map(l => l.id), zero.layers.map(l => l.id));
});

// The value of an expression for one network, as far as these tests need it: a `match` on the network, or a plain value.
const DARK = ['==', ['global-state', 'color-scheme'], 'dark'];
const forNetwork = (v, network) => { if (!Array.isArray(v) || v[0] !== 'match') return v; const at = v.findIndex((x, i) => i > 1 && i % 2 === 0 && i < v.length - 1 && [x].flat().includes(network)); return at < 0 ? v.at(-1) : v[at + 1]; };

// The input of each `match` of the shield layer: the network, or `<network>|<ref>` where the number has a look of its own.
const ROUTE = ['coalesce', ['get', 'route_1_network'], ''], NUMBERED = ['concat', ROUTE, '|', ['coalesce', ['get', 'route_1_ref'], ['get', 'ref'], '']];
const isKey = v => v[0] === 'match' && JSON.stringify(v[1]) === JSON.stringify(NUMBERED) && v[2].includes('CA:ON:primary|QEW') && JSON.stringify(v.slice(3)) === JSON.stringify([NUMBERED, ROUTE]);
// The length of the number of a shield, which the image has as the variable `n`.
const LENGTH = ['length', ['coalesce', ['get', 'route_1_ref'], ['get', 'ref'], '']];
/** The image of the shield layer for a network: `{art, plate, prefix, most, ...params}`. */
function shield(style, network) {
    const image = style.layers.find(l => l.id === 'road_shield').layout['icon-image'];
    assert.deepEqual(image.slice(0, 3), ['let', 'n', LENGTH]);
    assert.ok(image[3][0] === 'match' && isKey(image[3][1]));
    const arm = forNetwork(image[3], network), [art, plate] = arm[0] === 'coalesce' ? arm.slice(1) : arm[1]?.[0] === 'concat' ? [undefined, arm] : [arm];
    const [, [, prefix, size], {params} = {}] = plate ?? [0, []];
    return {art: art?.[1], prefix, most: size?.[1][2], ...params};
}

test('a road shield is an image of its shape for the number of characters, and does not stretch', () => {
    const images = elevation.metadata['map-jr:images'], {layout, paint} = elevation.layers.find(l => l.id === 'road_shield'), look = network => shield(elevation, network);
    assert.equal(layout['icon-text-fit'], undefined);
    // (Each shape is in the style for each size that a number can ask for.)
    const prefixes = [...new Set(JSON.stringify(layout['icon-image']).match(/shield_[a-z_]+_(?=")/g))];
    // (And the shapes of Americana's shield generator, for the networks that it draws so.)
    assert.deepEqual([...prefixes].sort(), ['diamond', 'escutcheon', 'fishhead', 'hex', 'hex_upright', 'octagon', 'pentagon', 'pill', 'rect', 'trapezoid', 'us_highway', 'us_interstate'].map(s => `shield_${s}_`));
    for (const p of prefixes) for (const n of SHAPES[p.slice('shield_'.length, -1)].sizes) assert.match(images[p + n], /^<svg [^>]*viewBox='0 0 [\d.]+ [\d.]+'/, p + n);
    assert.deepEqual(Object.keys(images).filter(k => k.startsWith('shield_')).length, Object.values(SHAPES).reduce((a, s) => a + s.sizes.length, 0));
    for (const [network, shape] of [['IT:A-road', 'octagon'], ['NZ:SH', 'fishhead'], ['AU:NSW:S', 'fishhead'], ['RS:motorway', 'hex_upright'], ['US:VA', 'escutcheon'], ['AR:national', 'pentagon'], ['CA:ON:Peel', 'trapezoid']])
        assert.equal(look(network).prefix, `shield_${shape}_`, network);
    assert.deepEqual([look('US:I').prefix, look('US:I').most], ['shield_us_interstate_', 4]);
    assert.deepEqual([look('no such network').prefix, look('no such network').most], ['shield_rect_', 6]);
    // (Michigan and North Carolina are a diamond, as Americana draws them, with a number a pixel smaller from 3 characters.)
    for (const network of ['US:MI', 'US:NC']) assert.deepEqual([look(network).prefix, look(network).background, look(network).border], ['shield_diamond_', '#ffffff', '#000000'], network);
    assert.deepEqual(forNetwork(layout['text-size'], 'US:MI'), ['step', LENGTH, 10, 3, 9, 4, 8]);
    // (An expression names a network once.)
    for (const v of [layout['icon-image'], paint['text-color']]) assert.equal(JSON.stringify(v).split('"US:CA"').length, 2);
    // A sign has its colors in both color schemes: a US Highway shield is white in the dark scheme too.
    for (const network of ['US:US', 'AR:national']) {
        assert.equal(look(network).background, '#ffffff', network);
        assert.equal(forNetwork(paint['text-color'], network), '#000000', network);
    }
    // A network with no artwork has a plate in the colors of its sign, also below a country or a state.
    for (const [network, prefix, background, text] of [['FR:75:D-road', 'shield_rect_', '#ffcd00', '#000000'], ['JP:prefectural:tokyo', 'shield_hex_', '#003f87', '#ffffff'], ['US:TX:Toll', 'shield_rect_', '#003f87', '#ffffff']]) {
        assert.deepEqual([look(network).art, look(network).prefix, look(network).background], [undefined, prefix, background], network);
        assert.equal(forNetwork(paint['text-color'], network), text, network);
    }
    // A variant of a network has the shield of its network.
    assert.equal(look('US:US:Truck').prefix, 'shield_us_highway_');
    assert.equal(look('US:I:Express').prefix, 'shield_us_interstate_');
    // Only a network that is not listed has the plate of the color scheme: a county road.
    for (const network of ['no such network', 'US:NJ:CR']) assert.deepEqual(look(network).background.slice(0, 2), ['case', DARK], network);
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

test('a network with artwork is drawn with it, from a URL, with its plate after it', () => {
    const images = elevation.metadata['map-jr:images'], {layout, paint} = elevation.layers.find(l => l.id === 'road_shield'), look = network => shield(elevation, network);
    // The artwork for the number of characters, or else the plate of the network in the colors of the artwork.
    assert.deepEqual(look('US:CA'), {art: ['step', ['var', 'n'], 'artwork_us_ca_2.o0_1', 3, 'artwork_us_ca_3.o0_1'], prefix: 'shield_pill_', most: 6, background: '#006747', border: '#ffffff', shade: 'rgba(0,0,0,0.3)'});
    assert.deepEqual([look('US:KS').art[2], look('US:KS').background], ['artwork_us_ks_2', '#ffcd00']);
    assert.equal(forNetwork(paint['text-color'], 'US:CA'), '#ffffff');
    assert.equal(forNetwork(paint['text-color'], 'US:KS'), '#000000');
    // A route number that Americana draws in another way has a look of its own, as `<network>|<ref>`: the QEW is
    // blue on yellow, Michigan 185 a brown diamond, and each lake of the Great Lakes Circle Tour has its logo.
    assert.equal(look('CA:ON:primary|QEW').art, 'artwork_ca_on_primary-003f87-ffcd00.o0_2');
    assert.equal(forNetwork(paint['text-color'], 'CA:ON:primary|QEW'), '#003f87');
    assert.deepEqual([look('US:MI|185').prefix, look('US:MI|185').background], ['shield_diamond_', '#693f23']);
    assert.equal(look('GLCT|LMCT').art, 'artwork_glct_lmct-006747-ffffff');
    // A route with no number has the logo of its network where Americana has one (`<network>|`), and the layer lets
    // such a road through: the Natchez Trace and the Blue Ridge Parkway.
    assert.equal(look('US:NPS:Natchez_Trace|').art, 'artwork_us_nps_ntp');
    assert.equal(forNetwork(layout['text-field'], 'US:NPS:Natchez_Trace|'), '');
    const {filter} = elevation.layers.find(l => l.id === 'road_shield'), logos = filter.find(f => f[0] === 'any');
    assert.deepEqual(logos.slice(0, 2), ['any', ['<=', 'ref_length', 6]]);
    assert.deepEqual(logos[2].slice(0, 2), ['all', ['!has', 'ref']]);
    for (const network of ['US:NPS:Natchez_Trace', 'US:NPS:Blue_Ridge', 'US:FL:Turnpike']) assert.ok(logos[2][2].includes(network), network);
    // A network that is not listed with a plate of its own has a white sign after its artwork.
    assert.deepEqual(look('CA:ON:primary'), {art: 'artwork_ca_on_primary.o0_2', prefix: 'shield_rect_', most: 6, background: '#ffffff', border: '#000000', shade: 'rgba(0,0,0,0)'});
    // (The states of Mexico and the departments of Peru have their shield with a crossbar. The plain white shapes
    // of the cities and regions of other countries are left out: such a network has its plate.)
    for (const network of ['MX:JAL', 'PE:departmental:AM']) assert.deepEqual(look(network).art, ['step', ['var', 'n'], 'artwork_escutcheon_crossbar_2', 3, 'artwork_escutcheon_crossbar_3'], network);
    for (const network of ['KR:41:Ansan', 'VE:T:AM', 'NL:S:Amsterdam']) assert.equal(look(network).art, undefined, network);
    // (Artwork that Americana draws in other colors is a file of its own. A variant of a network has its artwork.)
    assert.equal(look('US:PA:Turnpike').art[2], 'artwork_us_pa_2-ffffff-006747');
    assert.deepEqual(look('US:CA:Business'), look('US:CA'));
    // The number is in the middle of the image: a file has the box of its number there, with empty space on one side
    // where the box is not in the middle of the artwork (the spade of California is 20 high, with its box 1 below).
    assert.deepEqual(forNetwork(layout['text-offset'], 'US:CA'), ['literal', [0, 0]]);
    assert.match(readFileSync(new URL('../shields/artwork/us_ca_2.o0_1.svg', import.meta.url), 'utf8'), /^<svg viewBox="0 0 20 22" width="20" height="22"/);
    assert.match(readFileSync(new URL('../shields/artwork/us_id_2.o2_-4.svg', import.meta.url), 'utf8'), /^<svg viewBox="0 0 24 28" width="24" height="28"[^>]*><g transform="matrix\(1 0 0 1 0 8\)">/);
    // Where Americana sets the number across the lines of the artwork with a halo, the file has a white cutout behind
    // the number: the box of the number, in the middle of the file (the map of DC, the outline of Oklahoma).
    for (const [file, cutout] of [['us_dc.o0_3', '<rect x="2" y="10" width="16" height="8" rx="1.5" fill="#ffffff"/></svg>'], ['us_ok_3.o0_2', ' fill="#ffffff"/></svg>']])
        assert.ok(readFileSync(new URL(`../shields/artwork/${file}.svg`, import.meta.url), 'utf8').trimEnd().endsWith(cutout), file);
    // Each file is in the units of its pixels (a drawing in millimetres was a speck in map-jr-gl: the national
    // highways of India, the Trans-Canada), names no shape that it does not have, and is an <svg> of the SVG namespace.
    for (const file of readdirSync(new URL('../shields/artwork/', import.meta.url))) {
        const svg = readFileSync(new URL(`../shields/artwork/${file}`, import.meta.url), 'utf8');
        const [, w, h, W, H] = /^<svg viewBox="0 0 ([\d.]+) ([\d.]+)" width="([\d.]+)" height="([\d.]+)" xmlns="http:\/\/www.w3.org\/2000\/svg"/.exec(svg) ?? [];
        assert.ok(w === W && h === H, file);
        for (const [, id] of svg.matchAll(/href="#([^"]+)"/g)) assert.ok(svg.includes(` id="${id}"`), `${file}: #${id}`);
    }
    // The number on artwork is as large as fits in its room in the file for that many characters (`box`, from the
    // padding of Americana): smaller from 3 characters where one file is for each number, and on a narrow file.
    // (And in the ellipse that Americana gives the outline of Washington, inside its box.)
    assert.deepEqual(forNetwork(layout['text-size'], 'US:WA'), ['step', LENGTH, 9, 3, 7, 4, 6]);
    assert.deepEqual(forNetwork(layout['text-size'], 'US:CA'), ['step', LENGTH, 9, 3, 8.5, 4, 6.5, 5, 6]);
    assert.deepEqual(forNetwork(layout['text-size'], 'IN:NH'), ['step', LENGTH, 9, 5, 7.5, 6, 6]);
    assert.deepEqual(forNetwork(layout['text-size'], 'no such network'), ['case', ['>=', LENGTH, 4], 9, 10]);
    // A logo has no number and no plate.
    assert.deepEqual(look('US:NJ:NJTP'), {art: 'artwork_us_nj_njtp_noref', prefix: undefined, most: undefined});
    assert.equal(forNetwork(layout['text-field'], 'US:NJ:NJTP'), '');
    assert.deepEqual(forNetwork(layout['text-field'], 'US:CA'), ['coalesce', ['get', 'route_1_ref'], ['get', 'ref']]);
    // The Interstate and the US Highway shield are drawn here, and have no artwork.
    for (const network of ['US:I', 'US:US', 'US:US:Truck']) assert.equal(look(network).art, undefined, network);
    // Each image of artwork is a URL in the folder of the major version, and its file is in shields/artwork/.
    const art = Object.entries(images).filter(([k]) => k.startsWith('artwork_'));
    assert.ok(art.length > 150 && Object.keys(images).length <= 500);
    for (const [name, url] of art) {
        assert.equal(url, `https://styles.map-jr.org/1/shields/${name.slice(8)}.svg`);
        // (With a size, which an SVG from a URL needs, and a viewBox.)
        const root = /^<svg[^>]*>/.exec(readFileSync(new URL(`../shields/artwork/${name.slice(8)}.svg`, import.meta.url), 'utf8'))[0];
        for (const attribute of [/ viewBox="[-\d. ]+"/, / width="[\d.]+"/, / height="[\d.]+"/]) assert.match(root, attribute, name);
    }
    for (const name of JSON.stringify(layout['icon-image']).match(/artwork_[\w.-]+/g)) assert.ok(images[name], name);
    // Elevation · zero has the same shields.
    assert.deepEqual(zero.layers.find(l => l.id === 'road_shield'), elevation.layers.find(l => l.id === 'road_shield'));
});

// The value of an expression of `match` and `get` for the properties of a feature.
const evaluate = (v, props) => {
    if (!Array.isArray(v)) return v;
    if (v[0] === 'get') return props[v[1]];
    if (v[0] === 'image') return evaluate(v[1], props);
    if (v[0] !== 'match') throw new Error(`no ${v[0]} in this test`);
    const x = evaluate(v[1], props);
    for (let i = 2; i < v.length - 1; i += 2) if ([v[i]].flat().includes(x)) return evaluate(v[i + 1], props);
    return evaluate(v.at(-1), props);
};
const poiLayer = id => elevation.layers.find(l => l.id === id);
const iconOf = (layer, c, subclass = c) => evaluate(poiLayer(layer).layout['icon-image'], {class: c, subclass});

test('a POI icon is chosen by its class and its subclass, as styles/poi.mjs says', () => {
    const icon = (c, s) => iconOf('poi_z16', c, s);
    // (By the subclass, in a class that has icons by subclass; else the icon of the class.)
    assert.equal(icon('shop', 'convenience'), 'poi-convenience');
    assert.equal(icon('shop', 'kiosk'), 'poi-convenience');
    assert.equal(icon('shop', 'travel_agency'), 'poi-shop');
    assert.equal(icon('hospital', 'clinic'), 'poi-doctors');
    assert.equal(icon('hospital', 'hospital'), 'poi-hospital');
    assert.equal(icon('library', 'books'), 'poi-books');
    assert.equal(icon('library', 'library'), 'poi-library');
    assert.equal(icon('fuel', 'charging_station'), 'poi-charging');
    assert.equal(icon('place_of_worship', 'christian'), 'poi-christian');
    assert.equal(icon('place_of_worship', 'buddhist'), 'poi-place_of_worship');
    assert.equal(icon('attraction', 'viewpoint'), 'poi-viewpoint');
    // (A class of its own folds into another icon, and a sport into Sports.)
    assert.equal(icon('butcher'), 'poi-shop');
    assert.equal(icon('tennis'), 'poi-sports');
    assert.equal(icon('pitch', 'soccer'), 'poi-sports');
    // (A class that the set does not list has no icon.)
    assert.equal(icon('no_such_class'), '');
    // Stations and stops by their subclass, with a layer of their own.
    assert.equal(iconOf('poi_transit', 'railway', 'subway'), 'poi-metro');
    assert.equal(iconOf('poi_transit', 'railway', 'station'), 'poi-rail');
    assert.equal(iconOf('poi_transit_local', 'railway', 'tram_stop'), 'poi-tram');
    assert.deepEqual(poiLayer('aerodrome_label').layout['icon-image'], ['image', 'poi-airport']);
});

test('a POI icon is a badge in the color of its category, with nothing to fill in', () => {
    const images = elevation.metadata['map-jr:images'], badges = Object.keys(images).filter(k => k.startsWith('poi-'));
    for (const k of badges) {
        assert.match(images[k], /^<svg [^>]*viewBox='0 0 19 19'><linearGradient/, k);
        assert.doesNotMatch(images[k], /\{\{/, k);
    }
    const color = k => /fill='(#[0-9a-f]{6})'/.exec(images[k])[1];
    assert.equal(color('poi-restaurant'), color('poi-cafe'));
    assert.equal(color('poi-sweets'), color('poi-restaurant'));
    assert.equal(new Set(['poi-restaurant', 'poi-shop', 'poi-museum', 'poi-lodging', 'poi-park', 'poi-hospital', 'poi-school', 'poi-place_of_worship', 'poi-post', 'poi-fuel'].map(color)).size, 10);
    // Public transport has a rounded square, the others a disc.
    assert.match(images['poi-rail'], /<rect /);
    assert.doesNotMatch(images['poi-restaurant'], /<rect /);
    // The metro has a white disc cut in its square, and the glyph in the color of the plate.
    assert.match(images['poi-metro'], /<rect [^>]*fill='#2f7de8'.*<circle [^>]*fill='#fff'.*<g fill='#2f7de8'/);
    // (The paths of a glyph have one decimal.)
    for (const k of badges) assert.doesNotMatch(images[k].match(/ d='[^']*'/g).join(''), /\.\d\d/, k);
    // (Each image that a layer names is in the style, and no badge that none names.)
    const named = JSON.stringify(elevation.layers);
    for (const k of badges) assert.ok(named.includes(`"${k}"`), k);
    for (const k of new Set(named.match(/"poi-[\w-]+"/g))) assert.ok(images[JSON.parse(k)], k);
    // (In the JSON of a style a double quote is two characters: the images have single quotes.)
    for (const style of [elevation, zero, radar]) for (const v of Object.values(style.metadata['map-jr:images'])) assert.ok(!(v.image ?? v).includes('"'));
});

test('the POI layers leave out street furniture, generic offices, and stops that have layers of their own', () => {
    for (const id of ['poi_z14', 'poi_z15', 'poi_z16']) {
        const f = JSON.stringify(poiLayer(id).filter);
        for (const c of ['"bus"', '"railway"', '"gate"', '"telephone"', '"post_box"']) assert.ok(f.includes(c), `${id} ${c}`);
        assert.ok(f.includes('["any",["!=","class","office"],["in","subclass","diplomatic","government"]]'), id);
    }
});

test('the peaks of each rank are drawn, and a volcano and a pass have icons of their own', () => {
    for (const style of [elevation, radar]) {
        const layer = id => style.layers.find(l => l.id === id);
        assert.ok(JSON.stringify(layer('poi_peak_2').filter).includes('["==","rank",2]'));
        assert.ok(JSON.stringify(layer('poi_peak_3').filter).includes('[">=","rank",3]'));
        for (const id of ['poi_peak_1', 'poi_peak_2', 'poi_peak_3']) {
            const image = layer(id).layout['icon-image'], of = c => evaluate(image, {class: c});
            assert.equal(of('volcano'), 'peak-volcano', id);
            assert.equal(of('peak'), 'triangle_11', id);
            // (A pass is no peak: it has a layer of its own.)
            assert.match(JSON.stringify(layer(id).filter.at(-1)), /^\["!=",(\["get",)?"class"\]?,"saddle"\]$/, id);
            // (Elevation · radar draws the peaks as Elevation does, from the same zooms.)
            assert.equal(layer(id).minzoom, elevation.layers.find(l => l.id === id).minzoom, id);
            // (Each name is 0.6 em below its icon, the minor peaks as the major ones.)
            assert.deepEqual(layer(id).layout['text-offset'], [0, 0.6], id);
            for (const c of ['volcano', 'peak']) assert.ok(style.metadata['map-jr:images'][of(c)], `${id} ${c}`);
        }
        // A pass has the sign of a pass and the plain look of a minor peak, below the peaks.
        const pass = layer('poi_peak_pass'), minor = layer('poi_peak_3');
        assert.deepEqual(pass.filter, ['all', ['==', '$type', 'Point'], ['==', 'class', 'saddle']]);
        assert.equal(pass.layout['icon-image'][1], 'mountain_pass');
        assert.ok(style.metadata['map-jr:images'].mountain_pass);
        assert.deepEqual(pass.paint, minor.paint);
        assert.deepEqual(pass.layout['text-font'], minor.layout['text-font']);
        assert.equal(pass.minzoom, layer('poi_peak_2').minzoom);
        assert.ok(style.layers.indexOf(pass) < style.layers.indexOf(minor));
    }
    // (Elevation · zero has no peaks, nor their images.)
    assert.equal(zero.metadata['map-jr:images']['mountain_pass'], undefined);
});

test('the buildings of Elevation have a tone for each polygon where the library gives a seed, else by id', () => {
    for (const style of [elevation, zero]) {
        assert.equal(style.sources.openmaptiles.geometrySeed, true);
        for (const id of ['building', 'building-3d']) {
            const paint = JSON.stringify(style.layers.find(l => l.id === id).paint);
            assert.ok(paint.includes('["coalesce",["get","$seed"],["to-number",["id"]],0]'), id);
        }
        // (No other layer reads the seed: a layer that reads it is built for each polygon.)
        assert.deepEqual(style.layers.filter(l => JSON.stringify(l).includes('$seed')).map(l => l.id), ['building', 'building-3d']);
    }
});
