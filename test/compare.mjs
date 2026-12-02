// Draws a style before and after a change at the places of test/catalog.json, and writes a report that shows each view
// side by side, with a slider between the two, a picture of what changed, and the share of pixels that changed:
//   node test/compare.mjs [options] [place or tag ...]
//   open test/shots/compare/index.html (serve the repository root: python3 -m http.server 8123)
// Options:
//   --style <name>       the style of dist/styles/ (elevation)
//   --before <style>     what to compare with: git:<ref> (the built style of that commit, git:HEAD by default), a path
//                        of the checkout, a URL (https://styles.map-jr.org/1/elevation.json), or none (draw only the
//                        style after, as a contact sheet)
//   --after <style>      the style after: a path or a URL (dist/styles/<style>.json)
//   --scheme <list>      light, dark, or light,dark (the default)
//   --state <json>       a global state for both: '{"elevation-unit":"m"}'
//   --size <w>x<h>       the size of each view (640x440)
//   --jobs <n>           views drawn at once (3)
//   --out <folder>       where the report goes (test/shots/compare)
// A place is an id of test/catalog.json, id@zoom for one zoom, or a tag (glacier, city, ocean ...): see the file.
// Needs what test/render.mjs needs.
import {execFileSync} from 'node:child_process';
import {mkdirSync, writeFileSync, readFileSync, rmSync, existsSync} from 'node:fs';
import {join, relative} from 'node:path';
import {root, needLibrary, serve, browser, catalog, shoot, pool} from './render.mjs';

const args = process.argv.slice(2), opt = {}, only = [];
for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? opt[args[i].slice(2)] = args[++i] : only.push(args[i]);
const name = opt.style ?? 'elevation', schemes = (opt.scheme ?? 'light,dark').split(','), out = join(root, opt.out ?? 'test/shots/compare');
const [width, height] = (opt.size ?? '640x440').split('x').map(Number), state = opt.state ? JSON.parse(opt.state) : undefined;
needLibrary();
rmSync(out, {recursive: true, force: true});
mkdirSync(out, {recursive: true});

/** A style as the page loads it: a path of the server, or a URL. A git ref is written into the report folder. */
const resolve = (spec, tag) => {
    if (spec === 'none') return null;
    if (/^https?:/.test(spec)) return spec;
    if (spec.startsWith('git:')) {
        const ref = spec.slice(4), file = join(out, `${tag}.json`);
        writeFileSync(file, execFileSync('git', ['show', `${ref}:dist/styles/${name}.json`], {cwd: root, maxBuffer: 1 << 28}));
        return '/' + relative(root, file);
    }
    if (!existsSync(join(root, spec))) throw new Error(`${spec}: no such file`);
    return '/' + relative(root, join(root, spec));
};
const before = resolve(opt.before ?? 'git:HEAD', 'before'), after = resolve(opt.after ?? `dist/styles/${name}.json`, 'after');
const views = catalog(only);
if (!views.length) { console.error(`No place of test/catalog.json matches ${only.join(' ')}.`); process.exit(1); }

const {port, close} = await serve(), b = await browser();
const jobs = views.flatMap(view => schemes.map(scheme => ({view, scheme, key: `${view.id}@${view.zoom}-${scheme}`})));
const rows = [];
let errors = 0;
await pool(jobs, +(opt.jobs ?? 3), async job => {
    const page = await b.newPage();
    for (const [tag, style] of [['before', before], ['after', after]]) {
        if (!style) continue;
        const e = await shoot(page, port, {style, view: job.view, scheme: job.scheme, state, width, height, out: join(out, `${job.key}-${tag}.png`)});
        if (e.length) { errors++; console.error(`${job.key} ${tag}:`, e.slice(0, 3)); }
    }
    await page.close();
    console.log(job.key);
    rows.push(job);
});

// What changed: the share of pixels whose color moved by more than a little, and a picture of them (in magenta, over
// a faint copy of the view after).
if (before) {
    const page = await b.newPage();
    for (const job of rows) {
        const img = tag => 'data:image/png;base64,' + readFileSync(join(out, `${job.key}-${tag}.png`)).toString('base64');
        const {share, png} = await page.evaluate(async ([a, c]) => {
            const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
            const [x, y] = await Promise.all([load(a), load(c)]), w = x.width, h = x.height;
            const read = i => { const cv = new OffscreenCanvas(w, h), g = cv.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, w, h); };
            const p = read(x).data, q = read(y), d = q.data;
            let n = 0;
            for (let i = 0; i < p.length; i += 4) {
                const delta = Math.abs(p[i] - d[i]) + Math.abs(p[i + 1] - d[i + 1]) + Math.abs(p[i + 2] - d[i + 2]);
                if (delta > 24) { n++; d[i] = 255; d[i + 1] = 0; d[i + 2] = 200; }
                else { const v = 255 - (255 - (d[i] + d[i + 1] + d[i + 2]) / 3) * 0.25; d[i] = d[i + 1] = d[i + 2] = v; }
            }
            const cv = new OffscreenCanvas(w, h); cv.getContext('2d').putImageData(q, 0, 0);
            const blob = await cv.convertToBlob({type: 'image/png'}), bytes = new Uint8Array(await blob.arrayBuffer());
            let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
            return {share: n / (w * h), png: btoa(s)};
        }, [img('before'), img('after')]);
        job.share = share;
        writeFileSync(join(out, `${job.key}-diff.png`), Buffer.from(png, 'base64'));
    }
    await page.close();
}
await b.close(); close();

const order = jobs.filter(j => rows.includes(j));
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const html = `<!doctype html><meta charset="utf-8"><title>${esc(name)}: ${before ? 'before and after' : 'contact sheet'}</title>
<style>
body{margin:0;font:14px/1.45 system-ui,sans-serif;background:#f4f4f2;color:#222}header{padding:16px 24px;background:#fff;border-bottom:1px solid #ddd;position:sticky;top:0;z-index:2}
h1{font-size:18px;margin:0 0 4px}code{font-size:12px}.row{display:grid;grid-template-columns:260px 1fr;gap:16px;padding:16px 24px;border-bottom:1px solid #e2e2e0}
.row.dark{background:#20262b;color:#e6e6e6}.meta b{font-size:15px}.meta p{margin:6px 0;color:inherit;opacity:.8}.tags span{display:inline-block;font-size:11px;padding:1px 6px;margin:2px;border-radius:9px;background:rgba(127,127,127,.2)}
.pair{display:flex;gap:8px;flex-wrap:wrap}.swipe{position:relative;width:${width}px;height:${height}px;overflow:hidden;cursor:ew-resize;flex:none}
.swipe img{position:absolute;inset:0;width:100%;height:100%}.swipe .top{clip-path:inset(0 0 0 var(--x,50%))}.swipe:after{content:'';position:absolute;top:0;bottom:0;left:var(--x,50%);border-left:2px solid #ff00c8}
.lbl{position:absolute;top:6px;padding:1px 6px;font-size:11px;background:rgba(0,0,0,.6);color:#fff;border-radius:3px;z-index:1}.diff{width:${width / 2}px;height:${height / 2}px}
.share{font-variant-numeric:tabular-nums;font-weight:600}nav label{margin-right:12px}
</style>
<header><h1>${esc(name)}: ${before ? `${esc(opt.before ?? 'git:HEAD')} → ${esc(opt.after ?? `dist/styles/${name}.json`)}` : esc(opt.after ?? `dist/styles/${name}.json`)}</h1>
<nav>${before ? '<label><input type="checkbox" id="sort"> most changed first</label><label><input type="checkbox" id="changed"> changed views only</label>' : ''}
${order.length} views. ${before ? 'Move the pointer over a view to slide between before (left) and after (right).' : ''}${state ? ` Global state <code>${esc(JSON.stringify(state))}</code>.` : ''}</nav></header>
<main id="rows">${order.map(j => `<section class="row ${j.scheme}" data-share="${j.share ?? 0}">
<div class="meta"><b>${esc(j.view.id)}</b> z${j.view.zoom}${j.view.pitch ? `, pitch ${j.view.pitch}` : ''} · ${j.scheme}${before ? `<br><span class="share">${(100 * j.share).toFixed(1)}%</span> of pixels changed` : ''}
<p>${esc(j.view.note ?? '')}</p><div class="tags">${j.view.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
<p><code>#${j.view.zoom}/${j.view.lat}/${j.view.lng}</code></p></div>
<div class="pair">${before ? `<div class="swipe"><span class="lbl" style="left:6px">before</span><span class="lbl" style="right:6px">after</span><img src="${esc(j.key)}-before.png" loading="lazy"><img class="top" src="${esc(j.key)}-after.png" loading="lazy"></div>
<img class="diff" src="${esc(j.key)}-diff.png" loading="lazy" title="what changed">` : `<img src="${esc(j.key)}-after.png" loading="lazy" width="${width}" height="${height}">`}</div></section>`).join('\n')}</main>
<script>
for (const s of document.querySelectorAll('.swipe')) s.addEventListener('pointermove', e => { const r = s.getBoundingClientRect(); s.style.setProperty('--x', (100 * (e.clientX - r.left) / r.width) + '%'); });
const rowsEl = document.getElementById('rows'), all = [...rowsEl.children];
const apply = () => { const sort = document.getElementById('sort')?.checked, changed = document.getElementById('changed')?.checked;
  const list = sort ? [...all].sort((a, b) => b.dataset.share - a.dataset.share) : all;
  for (const r of list) { r.hidden = changed && +r.dataset.share < 0.001; rowsEl.append(r); } };
for (const id of ['sort', 'changed']) document.getElementById(id)?.addEventListener('change', apply);
</script>`;
writeFileSync(join(out, 'index.html'), html);
console.log(`${order.length} views in ${relative(root, out)}/index.html${errors ? `, ${errors} with errors` : ''}`);
if (before) for (const j of [...order].sort((a, c) => c.share - a.share).slice(0, 12)) console.log(`  ${(100 * j.share).toFixed(1).padStart(5)}%  ${j.key}`);
process.exit(errors ? 1 : 0);
