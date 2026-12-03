// Copies the files of data/ that come from the releases of other repositories, and checks each by its SHA-256:
//   node scripts/data.mjs            download what data/ does not have, or has with another SHA-256
//   node scripts/data.mjs --check    only check: fail when a file is missing or differs
// scripts/publish.mjs runs it before it uploads data/ to https://styles.map-jr.org/data/, and the preview, the demo
// and test/compare.mjs read data/ from the checkout, so run it once after a clone (`pnpm run data`).
//
// A file keeps the version of its release in its name, because a file of /data/ is live at once: a new release of
// it is a new name, and the style names the new file in the same change (see REGIONS in lib/terrain.mjs).
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';

/**
 * The files, by their name in data/: where each comes from and its SHA-256. A GitHub release asset is the same file
 * for as long as the release exists, and its SHA-256 is in the SHA256SUMS of the release.
 */
export const DATA = {
    'ne-regions-1.1.0.pmtiles': {
        url: 'https://github.com/map-jr/natural-earth-tiles/releases/download/v1.1.0/ne-regions.pmtiles',
        // (From the SHA256SUMS of v1.1.0 of map-jr/natural-earth-tiles.)
        sha256: '42adbce54e9b1726a3a2ac1c336139cd903d5a40df6a77c66429c5868b5028dc',
    },
    // The base map of Elevation · atlas (BASEMAP in styles/elevation-atlas.mjs). The release that first has it is not
    // made yet: its SHA-256 goes here from the SHA256SUMS of that release, and until then this file stops a release.
    'ne-basemap-1.2.0.pmtiles': {
        url: 'https://github.com/map-jr/natural-earth-tiles/releases/download/v1.2.0/ne-basemap.pmtiles',
        sha256: '',
    },
};

const root = new URL('../data/', import.meta.url);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

export async function data({check = false} = {}) {
    let failed = 0;
    for (const [name, {url, sha256: want}] of Object.entries(DATA)) {
        const path = new URL(name, root);
        if (!want) { console.error(`${name}: DATA in scripts/data.mjs has no SHA-256 for it. Copy it from the SHA256SUMS of the release of ${url}.`); failed++; continue; }
        if (existsSync(path) && sha256(readFileSync(path)) === want) { console.log(`${name}: ok`); continue; }
        if (check) { console.error(`${name}: ${existsSync(path) ? 'differs from its SHA-256' : 'missing'}; run node scripts/data.mjs.`); failed++; continue; }
        const res = await fetch(url);
        if (!res.ok) { console.error(`${name}: ${url} answered ${res.status}.`); failed++; continue; }
        const bytes = Buffer.from(await res.arrayBuffer()), got = sha256(bytes);
        if (got !== want) { console.error(`${name}: ${url} has the SHA-256 ${got}, not ${want}.`); failed++; continue; }
        writeFileSync(path, bytes);
        console.log(`${name}: downloaded, ${bytes.length.toLocaleString('en')} bytes`);
    }
    return failed;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(await data({check: process.argv.includes('--check')}) ? 1 : 0);
