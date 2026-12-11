// Copies the files of data/ that come from the releases of other repositories, and checks each by its SHA-256:
//   node scripts/data.mjs            download what data/ does not have, or has with another SHA-256
//   node scripts/data.mjs --check    only check: fail when a file is missing or differs
// scripts/publish.mjs runs it before it uploads data/ to https://styles.map-jr.org/data/, and the preview, the demo
// and test/compare.mjs read data/ from the checkout, so run it once after a clone (`pnpm run data`).
//
// A file keeps the version of its release in its name, because a file of /data/ is live at once: a new release of
// it is a new name, and the style names the new file in the same change (see REGIONS in lib/terrain.mjs).
//
// An archive of vector tiles (`tiles: true`) is also unpacked, once it is checked, into a folder of the same name:
// data/<name>/{z}/{x}/{y}.pbf, each tile compressed with gzip, as a server sends it (with Content-Encoding: gzip). A
// style reads the tiles from the folder with a plain `tiles` URL, so that Map Jr. GL and MapLibre GL JS read it
// without the protocol of PMTiles, and a map loads one small file for each tile, which the edge caches. Only the tiles
// that the archive has are written: where it has none (no feature there), the server answers 404, and the source is
// `sparse`, so a map draws the nearest ancestor that it has (Map Jr. GL, MapLibre GL JS from 6.18) or an empty tile
// (older MapLibre GL JS). The folder has the SHA-256 of its archive in `.sha256`, and is made again when that differs.
// An archive of WebP tiles (the pictures of NASA of Elevation Satellite) is unpacked the same way, as
// data/<name>/{z}/{x}/{y}.webp, each tile as it is: WebP is compressed already.
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {PMTiles, TileType} from 'pmtiles';

/**
 * The files, by their name in data/: where each comes from and its SHA-256. A GitHub release asset is the same file
 * for as long as the release exists, and its SHA-256 is in the SHA256SUMS of the release.
 */
// (/data/ keeps the files that it had: ne-regions-1.1.0.pmtiles, which the styles of 1.5.0 read, stays there.)
export const DATA = {
    // The names of regions (REGIONS in lib/terrain.mjs).
    'ne-regions-1.2.0.pmtiles': {
        url: 'https://github.com/map-jr/natural-earth-tiles/releases/download/v1.2.0/ne-regions.pmtiles',
        // (From the SHA256SUMS of v1.2.0 of map-jr/natural-earth-tiles.)
        sha256: '75567749e1a176485ee5927a4c76bfb72069a1673881f4891965442ee56fddcd',
        tiles: true,
    },
    // The base map of Elevation Atlas and Elevation Radar Atlas (BASEMAP in styles/elevation-atlas.mjs), and the United
    // States in detail (USDETAIL), which they draw in its place from zoom 7.
    'ne-basemap-1.3.0.pmtiles': {
        url: 'https://github.com/map-jr/natural-earth-tiles/releases/download/v1.3.0/ne-basemap.pmtiles',
        sha256: '4c85e74724d630b5332750169aa30e8ff61e1f91750a3c50352cff6e018bc805',
        tiles: true,
    },
    'us-detail-1.3.0.pmtiles': {
        url: 'https://github.com/map-jr/natural-earth-tiles/releases/download/v1.3.0/us-detail.pmtiles',
        sha256: '8e041c05259289ce183a2412c657fe2cf8fe717febf433d2e076e6dd86883f7e',
        tiles: true,
    },
    // The pictures of NASA of Elevation Satellite (BLUE_MARBLE and BLACK_MARBLE in styles/elevation-satellite.mjs).
    // (v1.5.0 blends the rows past 84 degrees into one color, so a globe draws no spokes at the poles. Black Marble is
    // the same file in v1.4.0 and v1.5.0, so its folder of 1.4.0 stays.)
    'blue-marble-1.5.0.pmtiles': {
        url: 'https://github.com/map-jr/natural-earth-tiles/releases/download/v1.5.0/blue-marble.pmtiles',
        // (From the SHA256SUMS of v1.5.0 of map-jr/natural-earth-tiles.)
        sha256: '7eb937ec2d6f3366bc4c44485b78af6ba43cbbb08a2a5e0b69e6a87635caf1cc',
        tiles: true,
    },
    'black-marble-1.4.0.pmtiles': {
        url: 'https://github.com/map-jr/natural-earth-tiles/releases/download/v1.4.0/black-marble.pmtiles',
        // (From the SHA256SUMS of v1.4.0 of map-jr/natural-earth-tiles.)
        sha256: '634aff6c47c5f41e16654abba4cf14414cad657052f4ddc8f45ee2137da5dedc',
        tiles: true,
    },
};

const root = new URL('../data/', import.meta.url);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

/** The folder of the tiles of an archive of data/: its name without `.pmtiles`. */
export const folderOf = name => name.replace(/\.pmtiles$/, '');

/**
 * Unpacks the archive `name` of data/ into data/<folder>/{z}/{x}/{y}.pbf, unless the folder has it already (by
 * `digest`, the SHA-256 of the archive). Returns the number of tiles.
 */
export async function unpack(name, digest) {
    const folder = new URL(`${folderOf(name)}/`, root), mark = new URL('.sha256', folder);
    if (existsSync(mark) && readFileSync(mark, 'utf8') === digest) return 0;
    const bytes = readFileSync(new URL(name, root));
    const archive = new PMTiles({getKey: () => name, getBytes: async (offset, length) => ({data: bytes.buffer.slice(bytes.byteOffset + offset, bytes.byteOffset + offset + length)})});
    const {minZoom, maxZoom, tileType} = await archive.getHeader();
    // (A vector tile is compressed with gzip, as a server sends it; a WebP tile is written as it is.)
    const webp = tileType === TileType.Webp;
    rmSync(folder, {recursive: true, force: true});
    // (gzip with no name or time in its header: the same tile is the same bytes.)
    let n = 0;
    for (let z = minZoom; z <= maxZoom; z++) for (let x = 0; x < 2 ** z; x++) for (let y = 0; y < 2 ** z; y++) {
        const tile = await archive.getZxy(z, x, y);
        if (!tile) continue;
        mkdirSync(new URL(`${z}/${x}/`, folder), {recursive: true});
        const bytes = new Uint8Array(tile.data);
        writeFileSync(new URL(`${z}/${x}/${y}.${webp ? 'webp' : 'pbf'}`, folder), webp ? bytes : gzipSync(bytes, {level: 9}));
        n++;
    }
    writeFileSync(mark, digest);
    return n;
}

export async function data({check = false} = {}) {
    let failed = 0;
    for (const [name, {url, sha256: want, tiles}] of Object.entries(DATA)) {
        const path = new URL(name, root);
        if (!want) {
            console.error(`${name}: DATA in scripts/data.mjs has no SHA-256 for it. Copy it from the SHA256SUMS of the release of ${url}.`);
            failed++;
            // (A copy of a build that is not released yet, for the preview: its tiles are unpacked, and a release stops.)
            if (tiles && !check && existsSync(path)) console.error(`${name}: unpacked the copy in data/ for the preview: ${(await unpack(name, sha256(readFileSync(path)))).toLocaleString('en')} tiles.`);
            continue;
        }
        if (existsSync(path) && sha256(readFileSync(path)) === want) {
            if (tiles && check && !existsSync(new URL(`${folderOf(name)}/.sha256`, root))) { console.error(`${name}: its tiles are not unpacked; run node scripts/data.mjs.`); failed++; continue; }
            const n = tiles && !check ? await unpack(name, want) : 0;
            console.log(`${name}: ok${n ? `, ${n.toLocaleString('en')} tiles unpacked` : ''}`);
            continue;
        }
        if (check) { console.error(`${name}: ${existsSync(path) ? 'differs from its SHA-256' : 'missing'}; run node scripts/data.mjs.`); failed++; continue; }
        const res = await fetch(url);
        if (!res.ok) { console.error(`${name}: ${url} answered ${res.status}.`); failed++; continue; }
        const bytes = Buffer.from(await res.arrayBuffer()), got = sha256(bytes);
        if (got !== want) { console.error(`${name}: ${url} has the SHA-256 ${got}, not ${want}.`); failed++; continue; }
        writeFileSync(path, bytes);
        const n = tiles ? await unpack(name, want) : 0;
        console.log(`${name}: downloaded, ${bytes.length.toLocaleString('en')} bytes${n ? `, ${n.toLocaleString('en')} tiles unpacked` : ''}`);
    }
    return failed;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(await data({check: process.argv.includes('--check')}) ? 1 : 0);
