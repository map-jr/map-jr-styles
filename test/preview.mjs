// Draws each style in light and dark, side by side, at the views of test/views.json, into test/shots/.
//   node test/preview.mjs [style] [view]
// Needs Playwright with Chromium, and a build of map-jr-gl that reads metadata["map-jr:images"] in test/lib/
// (the dist/ folder of the library). The script reports each error of the map.
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {existsSync, mkdirSync, readFileSync} from 'node:fs';
import {extname, join, normalize} from 'node:path';
import {gunzipSync} from 'node:zlib';

// (require, not import: it also finds a Playwright that is installed globally, through NODE_PATH.)
const {chromium} = createRequire(import.meta.url)('playwright');
const root = new URL('..', import.meta.url).pathname;
if (!existsSync(join(root, 'test/lib/map-jr-gl.dev.js'))) { console.error('Put the dist/ folder of a map-jr-gl build in test/lib/ first.'); process.exit(1); }
const types = {'.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json'};
const server = createServer(async (req, res) => {
    const path = normalize(join(root, decodeURIComponent(req.url.split('?')[0])));
    try { if (!path.startsWith(root)) throw 0; const body = await readFile(path); res.writeHead(200, {'content-type': types[extname(path)] ?? 'application/octet-stream'}); res.end(body); }
    catch { res.writeHead(404); res.end(); }
}).listen(0);
const port = server.address().port, [onlyStyle, onlyView] = process.argv.slice(2);
const views = JSON.parse(readFileSync(join(root, 'test/views.json'), 'utf8'));
const jobs = Object.entries(views).filter(([s]) => !onlyStyle || s === onlyStyle).flatMap(([s, list]) => list.filter(v => !onlyView || v[0] === onlyView).map(v => [s, ...v]));
mkdirSync(join(root, 'test/shots'), {recursive: true});
const proxy = process.env.HTTPS_PROXY;
const browser = await chromium.launch({proxy: proxy ? {server: proxy, bypass: 'localhost,127.0.0.1'} : undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
let next = 0, failed = 0;
await Promise.all([0, 1, 2].map(async () => {
    while (next < jobs.length) {
        const [style, view, lng, lat, z] = jobs[next++], page = await browser.newPage({viewport: {width: 1400, height: 520}, deviceScaleFactor: +(process.env.DPR ?? 1)});
        // (The artwork of the road shields, from the checkout in place of its URL, where a release puts it.)
        await page.route('https://styles.map-jr.org/*/shields/*', async route => {
            try { await route.fulfill({status: 200, contentType: 'image/svg+xml', headers: {'access-control-allow-origin': '*'}, body: await readFile(join(root, 'shields/artwork', route.request().url().split('/').pop()))}); }
            catch { await route.fulfill({status: 404}); }
        });
        // (And data/, which a release uploads to /data/: a PMTiles archive is read in ranges of bytes, and a tile of a
        // folder is sent as it is served, compressed with gzip.)
        await page.route('https://styles.map-jr.org/data/**', async route => {
            try {
                const path = new URL(route.request().url()).pathname.slice('/data/'.length), file = await readFile(join(root, 'data', path));
                if (path.endsWith('.pbf')) return await route.fulfill({status: 200, headers: {'access-control-allow-origin': '*', 'content-type': 'application/x-protobuf'}, body: gunzipSync(file)});
                if (path.endsWith('.webp')) return await route.fulfill({status: 200, headers: {'access-control-allow-origin': '*', 'content-type': 'image/webp'}, body: file});
                const body = file, range = /^bytes=(\d+)-(\d*)$/.exec(route.request().headers().range ?? '');
                const start = range ? +range[1] : 0, end = range?.[2] ? Math.min(+range[2], body.length - 1) : body.length - 1;
                await route.fulfill({status: range ? 206 : 200, headers: {'access-control-allow-origin': '*', 'accept-ranges': 'bytes', ...(range && {'content-range': `bytes ${start}-${end}/${body.length}`})}, body: body.subarray(start, end + 1)});
            } catch { await route.fulfill({status: 404}); }
        });
        await page.goto(`http://localhost:${port}/test/preview.html?s=/dist/styles/${style}.json&lng=${lng}&lat=${lat}&z=${z}${process.env.STATE ? `&g=${encodeURIComponent(process.env.STATE)}` : ""}`);
        await page.waitForTimeout(+(process.env.WAIT ?? 14000));
        await page.screenshot({path: join(root, `test/shots/${style}-${view}.png`)});
        const errors = await page.evaluate(() => window.errors);
        if (errors.length) { failed++; console.error(`${style} ${view}:`, errors); }
        await page.close();
    }
}));
await browser.close(); server.close();
console.log(`${jobs.length} views in test/shots/${failed ? `, ${failed} with errors` : ''}`);
process.exit(failed ? 1 : 0);
