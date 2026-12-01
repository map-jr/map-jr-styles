// Copies the Pinhead glyphs that the POI icons (styles/poi.mjs) name into icons/pinhead/, from the npm package
// @waysidemapping/pinhead (https://pinhead.ink, CC0), at the version of package.json. Removes the glyphs no icon names.
//   node scripts/update-pinhead.mjs
import {readFileSync, writeFileSync, readdirSync, unlinkSync, existsSync} from 'node:fs';
import {ICONS, PEAKS} from '../styles/poi.mjs';

const from = new URL('../node_modules/@waysidemapping/pinhead/', import.meta.url), to = new URL('../icons/pinhead/', import.meta.url);
const {version} = JSON.parse(readFileSync(new URL('package.json', from), 'utf8'));
const ids = new Set([...Object.values(ICONS).map(i => i.glyph), ...Object.values(PEAKS)].filter(g => !g.includes(':')));
for (const id of [...ids].sort()) {
    const file = new URL(`dist/icons/${id}.svg`, from);
    if (!existsSync(file)) throw new Error(`Pinhead ${version} has no icon "${id}". Its dist/id_upgrades.json may name the new id.`);
    const svg = readFileSync(file, 'utf8').trim();
    // (A Pinhead icon is one path, with no fill, in a box of 15: lib/poi.mjs reads it as such.)
    if (!/^<svg [^>]*viewBox="0 0 15 15">\s*<path d="[^"]+"\/>\s*<\/svg>$/.test(svg)) throw new Error(`Pinhead "${id}" is not one path in a box of 15.`);
    writeFileSync(new URL(`${id}.svg`, to), svg + '\n');
}
for (const f of readdirSync(to)) if (f.endsWith('.svg') && !ids.has(f.slice(0, -4))) unlinkSync(new URL(f, to));
writeFileSync(new URL('LICENSE', to), readFileSync(new URL('LICENSE', from), 'utf8'));
writeFileSync(new URL('VERSION', to), version + '\n');
console.log(`${ids.size} Pinhead ${version} icons in icons/pinhead/`);
