// Helpers that turn a sprite style into a map-jr-gl style with SVG template images.
import {imageValue} from './icons.mjs';
import {NETWORKS, ARTWORK} from '../shields/shields.mjs';
import {SHAPES} from '../shields/shapes.mjs';

export const DARK = ['==', ['global-state', 'color-scheme'], 'dark'];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** A value for each color scheme, in the form the source styles use. */
export const scheme = (dark, light) => same(dark, light) ? light : ['case', DARK, dark, light];
const ROLES = ['color', 'background', 'border'];

/**
 * Replaces the sprite of a style by template images in `metadata["map-jr:images"]`. Each `icon-image` becomes an
 * `image` expression whose `params` give the slots the colors of the sprite icon, and `iconDark` gives the dark ones.
 * An `icon-image` that is an `image` expression already (as usePoi of lib/poi.mjs makes them) stays as it is.
 */
export function useIcons(style, icons, iconDark, plate) {
    const {template: T, defaults: D, aliasOf = {}} = icons, used = new Set();
    const dark = (role, light) => {
        const v = iconDark[role]?.[light];
        if (v === undefined) throw new Error(`icons: no dark ${role} for ${light}. Add it to the palette of the style.`);
        return v;
    };
    const params = name => Object.fromEntries(ROLES.filter(r => r in D[name]).map(r => [r, scheme(name.startsWith('default_') ? plate[r] : dark(r, D[name][r]), D[name][r])]));
    // (An alias is drawn from the image of its target.)
    const use = name => used.add(aliasOf[name] ?? name);
    // `{class}_11`: one `match` on the class for each slot, so that each icon keeps its own colors.
    const byClass = classes => {
        const P = {};
        // (The classes with the same value share one arm of the `match`; the most common value is the default.)
        const match = (classes, of) => {
            const groups = new Map();
            for (const c of classes) { const v = of(c); if (v !== undefined) groups.set(v, [...(groups.get(v) ?? []), c]); }
            const values = [...groups.keys()].sort((a, b) => groups.get(b).length - groups.get(a).length);
            return !values.length ? undefined : values.length === 1 ? values[0] : ['match', ['get', 'class'], ...values.slice(1).flatMap(v => [groups.get(v).length > 1 ? [...groups.get(v)].sort() : groups.get(v)[0], v]), values[0]];
        };
        for (const r of ROLES) {
            const light = match(classes, c => D[c + '_11'][r]);
            if (light !== undefined) P[r] = scheme(match(classes, c => D[c + '_11'][r] && dark(r, D[c + '_11'][r])), light);
        }
        // A class that is an alias is drawn from the image of its target, so that no image is in the style two times.
        const targets = new Map();
        for (const c of classes) { const t = aliasOf[c + '_11']?.slice(0, -3); if (t) targets.set(t, [...(targets.get(t) ?? []), c]); }
        const name = targets.size ? ['match', ['get', 'class'], ...[...targets].flatMap(([t, cs]) => [cs.length > 1 ? cs : cs[0], t]), ['get', 'class']] : ['get', 'class'];
        return ['image', ['concat', name, '_11'], {params: P}];
    };
    const all11 = Object.keys(T).filter(k => k.endsWith('_11')).map(k => k.slice(0, -3)).sort();
    const classesOf = layer => {
        let found;
        const not = new Set();
        const walk = f => {
            if (!Array.isArray(f)) return;
            if (f[1] === 'class' && (f[0] === 'in' || f[0] === '==')) found ??= f.slice(2);
            if (f[1] === 'class' && (f[0] === '!in' || f[0] === '!=')) f.slice(2).forEach(c => not.add(c));
            f.forEach(walk);
        };
        walk(layer.filter);
        return (found ? found.filter(c => T[c + '_11']) : all11).filter(c => !not.has(c));
    };
    const convert = (v, layer) => {
        if (v && typeof v === 'object' && !Array.isArray(v) && v.stops) return ['step', ['zoom'], convert(v.stops[0][1], layer), ...v.stops.slice(1).flatMap(([z, x]) => [z, convert(x, layer)])];
        if (v === '') return '';
        if (Array.isArray(v) && v[0] === 'image') return v;
        if (v === '{class}_11') { const cs = classesOf(layer); cs.forEach(c => use(c + '_11')); return byClass(cs); }
        if (v === 'default_{ref_length}') { for (let i = 1; i <= 6; i++) used.add('default_' + i); return ['image', ['concat', 'default_', ['to-string', ['get', 'ref_length']]], {params: params('default_1')}]; }
        if (typeof v !== 'string' || v.includes('{') || !T[v]) throw new Error(`icons: the layer "${layer.id}" uses the image ${JSON.stringify(v)}, which the build cannot convert.`);
        use(v);
        return ['image', v, {params: params(v)}];
    };
    for (const layer of style.layers) if (layer.layout?.['icon-image'] !== undefined) layer.layout['icon-image'] = convert(layer.layout['icon-image'], layer);
    const images = (style.metadata ??= {})['map-jr:images'] ??= {};
    for (const name of [...used].sort()) images[name] = imageValue(T[name]);
    delete style.sprite;
}

/**
 * Gives the dark branch of each `['case', DARK, dark, light]` a new value. `pairs` has `"dark|light"` of the source
 * style as key; `olds` is used for a dark value that has no pair. A pair that the style does not have is an error.
 */
export function retune(style, pairs, olds = {}) {
    const seen = new Set();
    const walk = o => {
        if (Array.isArray(o)) {
            if (o[0] === 'case' && o.length === 4 && same(o[1], DARK) && (typeof o[2] !== 'object' || o[2] === null)) {
                const key = `${o[2]}|${o[3]}`; seen.add(key);
                const v = pairs[key] ?? olds[o[2]];
                if (v !== undefined) o[2] = v;
                return;
            }
            o.forEach(walk);
        } else if (o && typeof o === 'object') Object.values(o).forEach(walk);
    };
    for (const l of style.layers) { walk(l.paint); walk(l.layout); }
    const missing = Object.keys(pairs).filter(k => !seen.has(k));
    if (missing.length) throw new Error(`palette: the style has no color pair ${missing.join('; ')}`);
}

/** Whether a color is light (a hex color of three or six digits): such an outline gets a shade around it. */
const isLight = c => { const h = c.slice(1), [r, g, b] = (h.length === 3 ? [...h].map(x => x + x) : h.match(/../g)).map(x => parseInt(x, 16)); return .299 * r + .587 * g + .114 * b > 150; };
const SHADE = {true: 'rgba(0,0,0,0.3)', false: 'rgba(0,0,0,0)'};

/**
 * Road shields: the shield layer gets an image with the shape and the colors of the network of the route, drawn for
 * the number of characters of the route number, and the number in the middle of it (see shields/shapes.mjs).
 * `plate` is the neutral plate of the style, for a network that is not listed:
 * `{light: {background, border, text}, dark: {...}}`. With `color: false` each network gets it, in its own shape.
 *
 * `artwork` is the URL of the folder with the files of shields/artwork/. With it, a network that has artwork is drawn
 * with it, which the map loads from that folder when a road in view has the network: the image is the artwork, or
 * else the plate of the network (`coalesce`), which stands in while the artwork loads and when it does not load.
 * This needs a map-jr-gl that asks for the first image of a `coalesce` (map-jr/map-jr-gl#2827): a map-jr-gl to 0.11.0
 * draws the plate of such a network and does not load its artwork.
 *
 * `network` is the property of the network of the route: `route_1_network` in the OpenMapTiles schema, `network` in the
 * Natural Earth base map.
 */
export function useShields(style, layerId, plate, {color = true, artwork, network: property = 'route_1_network'} = {}) {
    const layer = style.layers.find(l => l.id === layerId);
    if (!layer) throw new Error(`shields: the style has no layer "${layerId}".`);
    // What each network has: the look of its plate, and its artwork.
    const looks = new Map(NETWORKS.flatMap(({networks, ...look}) => networks.map(n => [n, look])));
    const arts = new Map(artwork ? ARTWORK : []);
    const names = [...new Set([...looks.keys(), ...arts.keys()])], of = n => ({look: looks.get(n), art: arts.get(n)});
    // The network, or `<network>|<ref>` for a route number that its network draws in another way (the QEW of
    // CA:ON:primary): each `match` below is on it. (The number is that of the text: the route's, or the road's.)
    const route = ['coalesce', ['get', property], ''], numbered = ['concat', route, '|', ['coalesce', ['get', 'route_1_ref'], ['get', 'ref'], '']];
    const pairs = names.filter(n => n.includes('|')).sort();
    const network = pairs.length ? ['match', numbered, pairs, numbered, route] : route;
    // A road with no number has a shield where its network has a logo for that (`<network>|`, with artwork only).
    const logos = pairs.filter(n => n.endsWith('|') && arts.has(n)).map(n => n.slice(0, -1));
    if (logos.length) {
        const at = layer.filter?.findIndex?.(f => JSON.stringify(f) === '["<=","ref_length",6]') ?? -1;
        if (at < 1) throw new Error(`shields: the filter of "${layerId}" has no ["<=","ref_length",6].`);
        layer.filter[at] = ['any', layer.filter[at], ['all', ['!has', 'ref'], ['in', property, ...logos]]];
    }
    // A `match` on the network. The networks that have the same look and artwork share one arm, with the same list
    // in each expression and the longest lists last: a list that is written a second time near the first is nearly
    // free with gzip, and one expression names a network once.
    const groups = new Map();
    for (const n of names) { const k = JSON.stringify(of(n)); groups.set(k, {...of(n), list: [...(groups.get(k)?.list ?? []), n]}); }
    const arms = [...groups.values()].sort((a, b) => a.list.length - b.list.length || (a.list[0] < b.list[0] ? -1 : 1));
    const pick = (value, fallback) => {
        let some = arms.map(g => [g.list, value(g)]).filter(([, v]) => v !== undefined && !same(v, fallback));
        // (Without artwork an expression has few values: the arms with the same value are one, which is shorter.)
        if (!artwork) some = [...Map.groupBy(some, ([, v]) => JSON.stringify(v)).values()].map(g => [g.flatMap(([list]) => list), g[0][1]]);
        return some.length ? ['match', network, ...some.flatMap(([list, v]) => [list.length > 1 ? list : list[0], v]), fallback] : fallback;
    };
    const shapes = [...new Set([...NETWORKS.map(n => n.shape), 'rect'])], least = SHAPES.rect.sizes[0];
    if (shapes.some(s => SHAPES[s].sizes[0] !== least)) throw new Error('shields: the shapes do not start at the same size.');
    const images = (style.metadata ??= {})['map-jr:images'] ??= {};
    for (const s of shapes) for (const size of SHAPES[s].sizes) images[`shield_${s}_${size}`] = SHAPES[s].svg(size);
    for (const name of Object.keys(images)) if (/^default_\d$/.test(name)) delete images[name];
    for (const file of [...new Set([...arts.values()].flatMap(a => a.images))].sort()) images[ART + file] = `${artwork}${file}.svg`;
    // The number of the route the shield stands for, when the road has one; else the reference of the road.
    const text = ['coalesce', ['get', 'route_1_ref'], ['get', 'ref']], length = ['length', [...text, '']];
    // (In the image, the length is the variable `n`: an arm is short, and the lists of two expressions are near.)
    const N = ['var', 'n'];
    // The image of a plate: its shape for the number of characters, between the least and the most that the shape is
    // drawn for, in its colors. (`color` is the second color of a shape that has one, and `shade` the line around a
    // light outline.) The whole image is in the arm of the network, so that the colors need no `match` of their own.
    const shade = c => SHADE[isLight(c)], plateOf = (shape, colors) => ['image', ['concat', `shield_${shape}_`, ['to-string', ['min', ['max', N, least], SHAPES[shape].sizes.at(-1)]]], {params: colors}];
    const neutral = {background: scheme(plate.dark.background, plate.light.background), border: scheme(plate.dark.border, plate.light.border), shade: scheme(shade(plate.dark.border), shade(plate.light.border))};
    const second = shape => SHAPES[shape].svg(least).includes('{{color}}');
    const drawn = look => plateOf(look.shape, !color || look.background === undefined ? {...neutral, ...(second(look.shape) && {color: neutral.background})}
        : {background: look.background, border: look.border, ...(second(look.shape) && {color: look.color ?? look.background}), shade: shade(look.border)});
    // The image of artwork: one file, or the file for the number of characters (2 and fewer, 3, 4 and more).
    const artOf = art => ['image', art.images.length > 1 ? ['step', N, ...art.images.flatMap((file, i) => i ? [i + 2, ART + file] : [ART + file])] : ART + art.images[0]];
    // The plate that stands in for artwork: the plate of the network, when the number has the same color on both.
    // A network with no plate of its own has a white sign, when its number is dark. Else the artwork has no plate.
    const SIGN = {background: '#ffffff', border: '#000000', shade: shade('#000000')};
    const stand = ({look, art}) => look ? look.text === art.text && drawn(look) : !isLight(art.text) && plateOf('rect', SIGN);
    const image = ['let', 'n', length, pick(({look, art}) => !art ? look && drawn(look) : art.notext || !stand({look, art}) ? artOf(art) : ['coalesce', artOf(art), stand({look, art})], plateOf('rect', neutral))];
    delete layer.layout['icon-text-fit'];
    delete layer.layout['icon-image'];
    // (A logo has no number: the artwork is all of it.)
    Object.assign(layer.layout, {'icon-size': 1, 'text-field': pick(({art}) => art?.notext ? '' : undefined, text), 'text-letter-spacing': 0});
    // A number of four characters and more is set smaller, so that its shield does not get much wider than the others.
    // On artwork, the number is as large as fits in the room that the artwork has for it (`box`, for each file).
    const size = layer.layout['text-size'];
    if (typeof size !== 'number') throw new Error(`shields: the text size of "${layerId}" is not one number.`);
    const plain = ['case', ['>=', length, 4], size - 1, size];
    const smaller = ({text: [a, b, c]}) => ['step', length, size + a, 3, size + b, 4, size - 1 + c];
    layer.layout['text-size'] = pick(({look, art}) => art && !art.notext ? fitted(art, size) : !art && look && SHAPES[look.shape].text ? smaller(SHAPES[look.shape]) : undefined, plain);
    // (The number of an Interstate shield sits below its crown. A file of artwork has the box of its number in its middle.)
    layer.layout['text-offset'] = pick(({look, art}) => !art && look && SHAPES[look.shape].offset ? ['literal', SHAPES[look.shape].offset] : undefined, ['literal', [0, 0]]);
    // (The image is the last of the layout, next to the color of the number, which has the same lists.)
    layer.layout['icon-image'] = image;
    (layer.paint ??= {})['text-color'] = pick(({look, art}) => !color ? undefined : art && !art.notext ? art.text : look?.text, scheme(plate.dark.text, plate.light.text));
}
/**
 * The size of a number on artwork, by its number of characters: as large as fits in the room of the file for that
 * number (`art.box`, [width, height] in pixels, with the shape `art.fit`), and no larger than `size`, the size on a
 * plate, nor than it is on a plate for that many characters. A character is taken as `ADVANCE` ems wide (the figures
 * and capitals of the system fonts, Semibold, are 0.55 to 0.65) and its figures as `CAP` ems high, in the middle of
 * the box. In half pixels, and at least `LEAST`.
 */
const ADVANCE = 0.64, CAP = 0.74, LEAST = 6, MOST = 6;
/**
 * Whether a number of `w` by `h` in the middle of a box of `W` by `H` is inside the shape of the box: a rectangle, or
 * an ellipse in it (an arrowhead, a state outline). (Americana sets a number at the top of a box that is the lower
 * half of an ellipse or a triangle with its point down; in the middle of the box it fits as in a rectangle.)
 */
const RECT = (w, h, W, H) => w <= W && h <= H;
const FITS = {rect: RECT, ellipse: (w, h, W, H) => (w / W) ** 2 + (h / H) ** 2 <= 1, southHalfEllipse: RECT, triangleDown: RECT};
export function fitted(art, size) {
    if (!art.box || art.box.length !== art.images.length) throw new Error(`shields: the artwork "${art.images[0]}" has no box for each file.`);
    const fits = FITS[art.fit ?? 'rect'];
    if (!fits) throw new Error(`shields: the artwork "${art.images[0]}" has a box of the shape "${art.fit}", which is not known.`);
    const at = n => {
        const [W, H] = art.box[Math.min(Math.max(n, 2), art.images.length + 1) - 2];
        let s = n >= 4 ? size - 1 : size;
        while (s > LEAST && !fits(Math.max(n, 2) * ADVANCE * s, CAP * s, W, H)) s -= 0.5;
        return s;
    };
    const steps = [at(1)];
    for (let n = 2; n <= MOST; n++) if (at(n) !== steps.at(-1)) steps.push(n, at(n));
    return steps.length === 1 ? steps[0] : ['step', ['length', ['coalesce', ['get', 'route_1_ref'], ['get', 'ref'], '']], ...steps];
}

/** The name of an image of artwork in a style: this and the name of its file. */
const ART = 'artwork_';


/**
 * Peak labels. The elevation is in feet or metres by the global state property `elevation-unit` (`'ft'` or `'m'`),
 * a peak with no elevation has no "(0 ft)", the icon has the color of the text, and the layers of the peaks of rank 2
 * and 3 filter on the rank. Mountain passes have a layer of their own, `poi_peak_pass`.
 */
export function peaks(style, unit = 'ft') {
    (style.state ??= {})['elevation-unit'] = {default: unit};
    const text = (property, suffix) => ['case', ['>', ['to-number', ['get', property], 0], 0], ['concat', ['get', 'name_int'], ' (', ['number-format', ['get', property], {}], suffix], ['get', 'name_int']];
    // The layers of the peaks of rank 2 and of rank 3 and more. (The sources compare the class, which is the kind of
    // peak, as text: "peak", "volcano" or "saddle". Those layers drew nothing.)
    const RANK = {poi_peak_2: [['==', 'class', 2], ['==', 'rank', 2]], poi_peak_3: [['>=', 'class', 3], ['>=', 'rank', 3]]};
    // A mountain pass is no peak: a layer of its own in the plain look of the minor peaks, from the zoom of the peaks
    // of rank 2, below the peaks, which win a place over it.
    const minor = layer(style, 'poi_peak_3'), pass = structuredClone(minor);
    Object.assign(pass, {id: 'poi_peak_pass', minzoom: layer(style, 'poi_peak_2').minzoom, filter: ['all', ['==', '$type', 'Point'], ['==', 'class', 'saddle']]});
    style.layers.splice(style.layers.indexOf(minor), 0, pass);
    // (In the syntax of each filter: an expression, or the legacy form.)
    for (const id of ['poi_peak_1', 'poi_peak_2', 'poi_peak_3']) {
        const {filter} = layer(style, id), expression = filter.slice(1).some(f => Array.isArray(f) && Array.isArray(f[1]));
        filter.push(expression ? ['!=', ['get', 'class'], 'saddle'] : ['!=', 'class', 'saddle']);
    }
    for (const l of style.layers) if (l.id.startsWith('poi_peak_')) {
        if (RANK[l.id]) {
            const at = l.filter.findIndex(f => JSON.stringify(f) === JSON.stringify(RANK[l.id][0]));
            if (at < 0) throw new Error(`peaks: the filter of "${l.id}" has no ${JSON.stringify(RANK[l.id][0])}.`);
            l.filter[at] = RANK[l.id][1];
        }
        if (l.layout['text-field']?.[0] !== 'concat') throw new Error(`peaks: the text of "${l.id}" is not the expected concat.`);
        l.layout['text-field'] = ['case', ['==', ['global-state', 'elevation-unit'], 'm'], text('ele', ' m)'), text('ele_ft', ' ft)')];
        // (The name of a minor peak was a whole em below its icon, which is as small as that of a major peak: it
        // gets the gap of the major peaks, 0.6 em.)
        if (JSON.stringify(l.layout['text-offset']) === '[0,1]') l.layout['text-offset'] = [0, 0.6];
        const params = l.layout['icon-image']?.[2]?.params;
        if (!params?.color || !l.paint?.['text-color']) throw new Error(`peaks: "${l.id}" has no icon color or no text color.`);
        params.color = structuredClone(l.paint['text-color']);
    }
}

/**
 * The relief and the peaks can be switched off, with the global state `relief` (`true` by default): the hillshade
 * layers and the labels of peaks get it in `visibility`. A layer that is switched off loads no tiles, so with the
 * relief off and no 3D terrain a map loads no elevation tiles.
 */
export function relief(style) {
    (style.state ??= {}).relief = {default: true};
    // (And the contour lines, which have a visibility of their own: it applies when the relief is on.)
    const contour = l => style.sources[l.source]?.type === 'contour';
    const switched = style.layers.filter(l => l.type === 'hillshade' || l.type === 'color-relief' || l.id.startsWith('poi_peak_') || contour(l));
    if (!switched.some(l => l.type === 'hillshade')) throw new Error('relief: the style has no hillshade layer.');
    for (const l of switched) {
        const own = l.layout?.visibility;
        (l.layout ??= {}).visibility = ['case', ['global-state', 'relief'], Array.isArray(own) ? own : 'visible', 'none'];
    }
}

/**
 * A style of another party, as it is: the images its layers can ask for go into `metadata["map-jr:images"]` as plain
 * SVG, with the colors of the sprite, and `sprite` is removed. Returns the image names the sprite does not have.
 */
export function inlineSprite(style, icons) {
    // The values a property can have, as far as image names go: a number, a network ("us-interstate"), or a class.
    const VALUES = {ref_length: '\\d+', network: '[a-z]+-[a-z-]+'}, WILD = '[a-z][a-z_]*';
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const patterns = e => {
        if (typeof e === 'string') return [e.replace(/[^{}]+(?=\{|$)|\{([^}]+)\}/g, (text, token) => token ? VALUES[token] ?? WILD : esc(text))];
        if (!Array.isArray(e)) return e && typeof e === 'object' && e.stops ? e.stops.flatMap(s => patterns(s[1])) : [];
        const [op, ...a] = e;
        if (op === 'concat') return a.map(patterns).reduce((all, part) => all.flatMap(x => part.map(y => x + y)), ['']);
        if (op === 'match') return [...a.slice(1, -1).filter((_, i) => i % 2), a.at(-1)].flatMap(patterns);
        if (op === 'case') return [...a.slice(0, -1).filter((_, i) => i % 2), a.at(-1)].flatMap(patterns);
        if (op === 'step') return a.slice(1).filter((_, i) => i % 2 === 0).flatMap(patterns);
        if (op === 'coalesce') return a.flatMap(patterns);
        if (op === 'image' || op === 'to-string') return patterns(a[0]);
        return [op === 'get' ? VALUES[a[0]] ?? WILD : WILD];
    };
    const all = new Set(), missing = new Set();
    const walk = o => {
        if (Array.isArray(o)) o.forEach(walk);
        else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) {
            if (k === 'icon-image' || k.endsWith('-pattern')) for (const p of patterns(v)) { if (p) all.add(p); if (p && !/[\\[]/.test(p) && !icons.min[p]) missing.add(p); }
            else walk(v);
        }
    };
    walk(style.layers);
    const names = new RegExp(`^(?:${[...all].join('|')})$`), images = (style.metadata ??= {})['map-jr:images'] ??= {};
    // (Not the icons drawn for the styles of this repository, which no layer of another style asks for.)
    for (const name of Object.keys(icons.min).sort()) if (names.test(name) && icons.folder?.[name] !== 'icons/custom') images[name] = imageValue(icons.min[name]);
    delete style.sprite;
    return [...missing];
}
/**
 * The names of the labels. Without a language, a feature with a name in a script other than Latin has its Latin name
 * and that name (as the OpenFreeMap styles), and another feature its English name; the names of countries, states
 * and continents are English. The global state property `language` (a code of the tiles, as `de` or `ja`; the
 * default is none) asks for the names in that language, for each feature that has one.
 */
export function names(style) {
    (style.state ??= {}).language = {default: ''};
    const inLanguage = rest => ['coalesce', ['get', ['concat', 'name:', ['global-state', 'language']]], rest];
    const plain = ['coalesce', ['get', 'name_en'], ['get', 'name:latin'], ['get', 'name']];
    const twoScripts = between => ['case', ['all', ['has', 'name:nonlatin'], ['has', 'name:latin']], ['concat', ['get', 'name:latin'], between, ['get', 'name:nonlatin']], plain];
    for (const l of style.layers) {
        const field = l.layout?.['text-field'], between = l.layout?.['symbol-placement'] === 'line' ? ' ' : '\n';
        if (l.type !== 'symbol' || typeof field !== 'string') continue;
        if (field === '{name:latin}' || /^(country|state|continent)/.test(l.id) && field === '{name_en}') l.layout['text-field'] = inLanguage(plain);
        else if (field === '{name}' || field === '{name_en}' || /^\{name:latin\}\s\{name:nonlatin\}$/.test(field)) l.layout['text-field'] = inLanguage(twoScripts(between));
    }
}

/**
 * The style as the build writes it: in JSON a double quote is two characters, so the attributes of its SVG images
 * have single quotes. (Not an image that has a single quote in it.)
 */
export function quoted(style) {
    const images = style.metadata?.['map-jr:images'], single = svg => svg.includes("'") ? svg : svg.replaceAll('"', "'");
    return !images ? style : {...style, metadata: {...style.metadata, 'map-jr:images': Object.fromEntries(Object.entries(images).map(([k, v]) => [k, typeof v === 'string' ? single(v) : {...v, image: single(v.image)}]))}};
}

export const layer = (style, id) => { const l = style.layers.find(l => l.id === id); if (!l) throw new Error(`the style has no layer "${id}".`); return l; };

const SSR = 'map-jr:first-view', AREAS = ['landcover', 'landuse', 'park'];
/** The properties that make a layer draw nothing while one of them is below its limit (a width in pixels, an opacity). */
const NOTHING = {line: {'line-width': 0.1, 'line-opacity': 0.05}, fill: {'fill-opacity': 0.05}, 'fill-extrusion': {'fill-extrusion-opacity': 0.05}, raster: {'raster-opacity': 0.05}};

/**
 * The zoom from which a value that depends on the zoom reaches `limit`, or 0 when it does from the start; undefined
 * when the build cannot tell (a value of the data, or a curve that falls again). It reads `interpolate` and `step` on
 * `["zoom"]`, the `stops` of the older functions, and a `case` on the color scheme (the lower of its branches).
 */
export function reaches(v, limit) {
    if (typeof v === 'number') return v >= limit ? 0 : Infinity;
    let stops, base = 1, step = false;
    if (v && typeof v === 'object' && !Array.isArray(v) && Array.isArray(v.stops) && v.stops.every(s => typeof s[0] === 'number')) ({stops} = v, base = v.base ?? 1);
    else if (Array.isArray(v) && v[0] === 'case' && v.length === 4) { const a = reaches(v[2], limit), b = reaches(v[3], limit); return a === undefined || b === undefined ? undefined : Math.min(a, b); }
    else if (Array.isArray(v) && v[0] === 'interpolate' && v[2]?.[0] === 'zoom' && ['linear', 'exponential'].includes(v[1][0])) { base = v[1][0] === 'linear' ? 1 : v[1][1]; stops = []; for (let i = 3; i < v.length; i += 2) stops.push([v[i], v[i + 1]]); }
    else if (Array.isArray(v) && v[0] === 'step' && v[1]?.[0] === 'zoom') { step = true; stops = [[-Infinity, v[2]]]; for (let i = 3; i < v.length; i += 2) stops.push([v[i], v[i + 1]]); }
    else return;
    if (!stops.every(([z, x]) => typeof z === 'number' && typeof x === 'number')) return;
    // (Only a curve that does not fall below the limit again, once it reaches it.)
    const first = stops.findIndex(([, x]) => x >= limit);
    if (first === -1) return Infinity;
    if (stops.slice(first).some(([, x]) => x < limit)) return;
    if (first === 0) return 0;
    if (step) return stops[first][0];
    const [[z0, a], [z1, b]] = [stops[first - 1], stops[first]], f = (limit - a) / (b - a);
    // (The zoom where the curve between the two stops reaches the limit: for `exponential`, t = (base^(z-z0) - 1) / (base^(z1-z0) - 1).)
    return base === 1 ? z0 + f * (z1 - z0) : z0 + Math.log(1 + f * (base ** (z1 - z0) - 1)) / Math.log(base);
}

/**
 * Changes for the server render of map-jr-gl, in `metadata["map-jr:first-view"]` of the layers: the SVG of the first view
 * that a page shows until the map draws (see "Server render" in the README). A layer that has `map-jr:first-view` in its
 * source keeps it. The root of the style gets `precision` 2, as the first view of the home page of map-jr-gl: points on
 * a grid of 2 pixels give a smaller SVG, and a placeholder needs no finer step. A source style that sets it keeps its own.
 */
export function ssr(style) {
    style.metadata ??= {};
    style.metadata[SSR] = {precision: 2, ...style.metadata[SSR]};
    for (const l of style.layers) {
        if (l.metadata?.[SSR]) continue;
        const v = ssrOf(l);
        if (v?.hidden) { (l.metadata ??= {})[SSR] = {hidden: true}; continue; }
        // The zoom below which the layer draws nothing: the server leaves out its features there.
        const limits = Object.entries(NOTHING[l.type] ?? {}).map(([k, limit]) => reaches(l.paint?.[k] ?? 1, limit));
        const from = Math.ceil(Math.max(0, ...limits.filter(z => z !== undefined)) * 100) / 100;
        if (from === Infinity) { (l.metadata ??= {})[SSR] = {hidden: true}; continue; }
        const {minzoom, ...o} = v ?? {}, z = Math.max(from, minzoom ?? 0);
        if (z > (l.minzoom ?? 0)) o.minzoom = z;
        if (Object.keys(o).length) (l.metadata ??= {})[SSR] = o;
    }
}
/**
 * Road classes by the zoom of the render from which the server draws them: major roads at each zoom, then the others.
 * (In a filter, `["zoom"]` is the zoom of the render as a whole number, also with `tileZoomOffset` and past the last
 * zoom of the tiles.) A road keeps its short pieces (`minSize` 1), or it shows gaps; leaving out classes is what makes
 * the SVG small.
 */
const ROADS = {motorway: 0, trunk: 0, primary: 0, secondary: 14, tertiary: 14, minor: 15, service: 15, minor_road: 15, street: 15};
/** The names that the server writes: those of countries, states, cities and towns. */
const PLACES = ['match', ['get', 'class'], ['continent', 'country', 'state', 'city', 'town'], true, false];
/**
 * The server filter of a road layer: each class from its zoom. A class that is not in `ROADS`, such as a path in a
 * layer of many classes, is left out.
 */
const byClass = ['any', ...Object.entries(Object.groupBy(Object.keys(ROADS), c => ROADS[c])).map(([z, classes]) => {
    const match = ['match', ['get', 'class'], classes, true, false];
    return +z ? ['all', ['>=', ['zoom'], +z], match] : match;
})];
const strings = v => Array.isArray(v) ? v.flatMap(strings) : typeof v === 'string' ? [v] : [];

/**
 * The changes of one layer, apart from the zoom where it draws nothing. The server render is a placeholder, like a
 * blurred image while the full one loads: it has to be small, and it only gives the colors and the large shapes of the
 * place. It keeps the background, the large areas, the water, the main roads (the others from a closer zoom), the
 * borders, and the names of countries, states, cities and towns. It leaves out everything else: buildings, casings,
 * tunnels, railways, rivers drawn as lines, and the other labels. Its shapes lose their small pieces and vertices.
 */
function ssrOf(l) {
    const sl = l['source-layer'], id = l.id, t = l.type;
    if (t === 'background' || t === 'raster' || t === 'hillshade') return;
    // (Image patterns: the server does not draw them.)
    if (l.paint?.['fill-pattern'] !== undefined || l.paint?.['background-pattern'] !== undefined) return {hidden: true};
    if (t === 'symbol') return sl === 'place' ? {filter: PLACES} : {hidden: true};
    if (t === 'fill' && AREAS.includes(sl)) return {simplify: 10, minSize: 48};
    if (t === 'fill' && sl === 'water') return {simplify: 8, minSize: 24};
    if (t === 'line' && sl === 'boundary') return {simplify: 8, minSize: 32};
    if (t !== 'line' || sl !== 'transportation' || /casing|tunnel/.test(id)) return {hidden: true};
    // (The classes of roads that the filter of the layer names, and the zoom of the most important of them.)
    const words = strings(l.filter), zooms = words.filter(w => w in ROADS).map(w => ROADS[w]);
    if (!zooms.length || words.includes('rail') || words.includes('transit')) return {hidden: true};
    return {simplify: 8, minSize: 1, minzoom: Math.min(...zooms), filter: byClass};
}
