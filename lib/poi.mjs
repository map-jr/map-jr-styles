// The POI icons of a style from a set of icons (styles/poi.mjs): the icon of a POI by its class and its subclass.
import {readFileSync} from 'node:fs';
import {badge, glyph, spriteGlyph} from './badges.mjs';
import {imageValue} from './icons.mjs';

const PINHEAD = new URL('../icons/pinhead/', import.meta.url);
/** The path of a Pinhead icon of icons/pinhead/ (scripts/update-pinhead.mjs). */
const pinhead = id => {
    let svg;
    try { svg = readFileSync(new URL(`${id}.svg`, PINHEAD), 'utf8'); } catch { throw new Error(`poi: no Pinhead icon "${id}" in icons/pinhead/. Run "npm run update-pinhead".`); }
    return /<path d="([^"]+)"\/>/.exec(svg)[1];
};

/** The glyph of an icon of the set: a Pinhead id, or `sprite:<name>` for the glyph of the sprite icon `<name>_11`. */
function glyphOf(spec, icons) {
    if (!spec.startsWith('sprite:')) return glyph(`<path d="${pinhead(spec)}"/>`, 15);
    const name = spec.slice('sprite:'.length) + '_11', template = icons.template[icons.aliasOf?.[name] ?? name];
    if (!template) throw new Error(`poi: the sprite has no icon "${name}".`);
    return spriteGlyph(template);
}

/** Where each POI goes: the icon of a class (`byClass`), and the icon of a class and a subclass (`bySubclass`). */
function lookup(set) {
    const byClass = new Map(), bySubclass = new Map();
    for (const [key, {tags}] of Object.entries(set.icons)) for (const tag of tags) {
        const [c, s] = tag.split('/'), map = s === undefined ? byClass : (bySubclass.has(c) || bySubclass.set(c, new Map()), bySubclass.get(c));
        const k = s ?? c;
        if (map.has(k)) throw new Error(`poi: "${tag}" is in the icons "${map.get(k)}" and "${key}".`);
        map.set(k, key);
    }
    return {byClass, bySubclass};
}

/** A `match` on a property, with the labels that have the same output in one arm (sorted), and a default. */
function match(property, pairs, fallback) {
    const groups = new Map();
    for (const [label, out] of pairs) {
        const j = JSON.stringify(out);
        if (j === JSON.stringify(fallback)) continue;
        if (!groups.has(j)) groups.set(j, {out, labels: []});
        groups.get(j).labels.push(label);
    }
    if (!groups.size) return fallback;
    return ['match', ['get', property], ...[...groups.values()].flatMap(g => [g.labels.length > 1 ? g.labels.sort() : g.labels[0], g.out]), fallback];
}

/**
 * The classes that the filter of a layer lets through, as far as its plain comparisons on the class say (in the legacy
 * form, or as an expression with `["get", "class"]`).
 */
function classFilter(filter) {
    let only;
    const not = new Set();
    const walk = f => {
        if (!Array.isArray(f)) return;
        if (f[0] === 'any') return;
        const onClass = f[1] === 'class' || JSON.stringify(f[1]) === '["get","class"]';
        if (onClass && (f[0] === 'in' || f[0] === '==')) only ??= f.slice(2);
        if (onClass && (f[0] === '!in' || f[0] === '!=')) f.slice(2).forEach(c => not.add(c));
        f.forEach(walk);
    };
    walk(filter);
    return c => (!only || only.includes(c)) && !not.has(c);
}

/**
 * Gives the POI layers the icons of `set` ({icons, categories, shapes, named}): each `icon-image` of `{class}_11` becomes
 * a `match` on the class, and in a class with icons by subclass a `match` on the subclass, whose output is the name of
 * a badge; a class that the set does not list gets no icon. An `icon-image` that `named` lists gets the badge of its
 * icon. The badges go into `metadata["map-jr:images"]` as `poi-<icon>` (two icons with the same glyph and color share
 * one image). Runs before useIcons, which leaves these layers as they are.
 */
export function usePoi(style, icons, set) {
    const {byClass, bySubclass} = lookup(set), images = (style.metadata ??= {})['map-jr:images'] ??= {};
    const made = new Map(), used = new Set();
    // The image of an icon: its badge, once for each glyph, color and shape.
    const nameOf = new Map();
    for (const [key, {glyph: spec, category, scale = 1}] of Object.entries(set.icons)) {
        const color = set.categories[category];
        if (!color) throw new Error(`poi: the icon "${key}" has the category "${category}", which has no color.`);
        const shape = set.shapes[key] ?? 'disc', id = `${spec}|${color}|${shape}|${scale}`;
        // (`scale` draws a glyph that fills its box smaller than the others, as the laptop of electronics.)
        const sized = g => ({...g, size: g.size / scale});
        if (!made.has(id)) made.set(id, {name: `poi-${key}`, make: () => badge(sized(glyphOf(spec, icons)), color, shape)});
        nameOf.set(key, made.get(id));
    }
    const image = key => { const m = nameOf.get(key); used.add(m); return m.name; };
    const classes = [...new Set([...byClass.keys(), ...bySubclass.keys()])].sort();
    const expression = layer => {
        const passes = classFilter(layer.filter);
        const arm = c => {
            const fallback = byClass.has(c) ? image(byClass.get(c)) : '';
            const subs = bySubclass.get(c);
            return subs ? match('subclass', [...subs].sort().map(([s, key]) => [s, image(key)]), fallback) : fallback;
        };
        const name = match('class', classes.filter(passes).map(c => [c, arm(c)]), '');
        return ['image', name];
    };
    for (const layer of style.layers) {
        const v = layer.layout?.['icon-image'];
        if (v === '{class}_11') layer.layout['icon-image'] = expression(layer);
        else if (typeof v === 'string' && set.named?.[v]) layer.layout['icon-image'] = ['image', image(set.named[v])];
    }
    for (const m of [...used].sort((a, b) => a.name.localeCompare(b.name))) images[m.name] = m.make();
}

/**
 * The icons of the peaks by their class (`peaks`: {class: glyph}, as PEAKS of styles/poi.mjs), each a plain glyph of 11
 * in a box of 17 with the slot {{color}}, as the sprite icon of a peak. A class whose glyph is of the sprite keeps the
 * icon that each layer of peaks has. Runs after `peaks` of lib/style.mjs, which gives the icon the color of the label.
 */
export function usePeakIcons(style, icons, peaks) {
    const images = style.metadata['map-jr:images'], names = [];
    for (const [c, spec] of Object.entries(peaks)) {
        if (spec.startsWith('sprite:')) continue;
        let name = `peak-${c}`;
        if (spec.startsWith('custom:')) {
            name = spec.slice('custom:'.length);
            if (!icons.template[name]) throw new Error(`poi: no icon "${name}" in icons/custom/.`);
            images[name] = imageValue(icons.template[name]);
        } else images[name] = imageValue(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 17 17" width="17" height="17"><path fill="{{color}}" transform="translate(3 3) scale(.7333)" d="${pinhead(spec)}"/></svg>`);
        names.push([c, name]);
    }
    for (const l of style.layers) if (l.id.startsWith('poi_peak_')) {
        const v = l.layout['icon-image'];
        if (!Array.isArray(v) || v[0] !== 'image' || typeof v[1] !== 'string') throw new Error(`poi: the icon of "${l.id}" is not one image.`);
        // (Only the classes that the layer draws: a layer of passes draws the pass alone.)
        const passes = classFilter(l.filter), drawn = names.filter(([c]) => passes(c));
        v[1] = drawn.length === 1 && JSON.stringify(l.filter).includes(JSON.stringify(['==', 'class', drawn[0][0]])) ? drawn[0][1] : match('class', drawn, v[1]);
    }
}
