// What the scripts that draw a style in a browser share: a server for the checkout, Chromium, and one view of a map.
// test/preview.mjs, test/shoot.mjs and test/compare.mjs use it. It needs Playwright with Chromium, and the dist/ folder
// of a build of map-jr-gl in test/lib/ (see "Preview" in the README).
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import {existsSync, readFileSync} from 'node:fs';
import {extname, join, normalize} from 'node:path';

export const root = new URL('..', import.meta.url).pathname;
const TYPES = {'.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.pmtiles': 'application/octet-stream', '.pbf': 'application/x-protobuf'};

/** Fails with a message when test/lib/ has no build of map-jr-gl. */
export function needLibrary() {
    if (existsSync(join(root, 'test/lib/map-jr-gl.dev.js'))) return;
    console.error('Put the dist/ folder of a map-jr-gl build in test/lib/ first:\n' +
        '  npm pack @map-jr/map-jr-gl && tar xzf map-jr-map-jr-gl-*.tgz && cp -r package/dist/* test/lib/');
    process.exit(1);
}

/**
 * A server for the files of the checkout, on a free port of localhost. It answers HTTP range requests, which a
 * PMTiles archive of data/ needs, and sends a tile of data/ (`.pbf`, compressed with gzip by scripts/data.mjs) with
 * Content-Encoding: gzip, as styles.map-jr.org does. Returns {port, close}.
 */
export async function serve(port = 0) {
    const server = createServer(async (req, res) => {
        const path = normalize(join(root, decodeURIComponent(req.url.split('?')[0])));
        try {
            if (!path.startsWith(root)) throw 0;
            const {size} = await stat(path), range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
            const headers = {'content-type': TYPES[extname(path)] ?? 'application/octet-stream', 'access-control-allow-origin': '*', 'accept-ranges': 'bytes',
                ...(extname(path) === '.pbf' && {'content-encoding': 'gzip'})};
            const body = await readFile(path);
            if (!range) { res.writeHead(200, {...headers, 'content-length': size}); res.end(body); return; }
            const start = +range[1], end = Math.min(range[2] ? +range[2] : size - 1, size - 1);
            res.writeHead(206, {...headers, 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1});
            res.end(body.subarray(start, end + 1));
        } catch { res.writeHead(404); res.end(); }
    });
    await new Promise(r => server.listen(port, '127.0.0.1', r));
    return {port: server.address().port, close: () => server.close()};
}

/** Chromium with WebGL in software, through the proxy of the environment when it has one. */
export async function browser() {
    // (require, not import: it also finds a Playwright that is installed globally, through NODE_PATH.)
    const {chromium} = createRequire(import.meta.url)('playwright');
    const proxy = process.env.HTTPS_PROXY;
    return chromium.launch({proxy: proxy ? {server: proxy, bypass: 'localhost,127.0.0.1'} : undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
}

/**
 * The places of test/catalog.json, as views: [{id, lng, lat, zoom, pitch, bearing, tags, note}], one for each zoom
 * of a place. `only` keeps the views whose id, `id@zoom` or a tag is in it (all of them when it is empty).
 */
export function catalog(only = []) {
    const places = JSON.parse(readFileSync(join(root, 'test/catalog.json'), 'utf8')).places;
    const views = places.flatMap(p => p.zooms.map(z => ({id: p.id, lng: p.center[0], lat: p.center[1], zoom: z, pitch: p.pitch ?? 0, bearing: p.bearing ?? 0, tags: p.tags, note: p.note})));
    return only.length ? views.filter(v => only.some(o => o === v.id || o === `${v.id}@${v.zoom}` || v.tags.includes(o))) : views;
}

/**
 * Draws one view of a style into a PNG file, with test/frame.html: waits for the map to be idle, and then a moment
 * for the labels to fade in. `style` is a path of the checkout ("/dist/styles/elevation.json") or a URL. Returns the
 * errors of the map. Options: `scheme` ('light' or 'dark'), `state` (the global state), `width`, `height`, `terrain`
 * (false for no 3D terrain), `projection`, `local` (load what the style names at https://styles.map-jr.org/<x>/shields/
 * and /data/ from the checkout: the default for a style of the checkout).
 */
export async function shoot(page, port, {style, view, out, scheme = 'light', state, width = 800, height = 560, terrain, projection, local = !/^https?:/.test(style)}) {
    await page.setViewportSize({width, height});
    const q = new URLSearchParams({s: style, scheme, lng: view.lng, lat: view.lat, z: view.zoom, pitch: view.pitch ?? 0, bearing: view.bearing ?? 0});
    if (state) q.set('g', JSON.stringify(state));
    if (terrain === false) q.set('terrain', 'off');
    if (projection) q.set('projection', projection);
    if (local) q.set('local', '1');
    await page.goto(`http://localhost:${port}/test/frame.html?${q}`);
    // (The map is idle when the tiles of the view have loaded; a cap for a tile that never answers.)
    await page.waitForFunction(() => window.idle || window.failed, null, {timeout: +(process.env.TIMEOUT ?? 45000)}).catch(() => {});
    await page.waitForTimeout(+(process.env.SETTLE ?? 1200));
    await page.screenshot({path: out});
    return page.evaluate(() => window.errors);
}

/** Runs `work(item)` for each item, `n` at a time. */
export async function pool(items, n, work) {
    let next = 0;
    await Promise.all(Array.from({length: Math.min(n, items.length)}, async () => { while (next < items.length) await work(items[next++]); }));
}
