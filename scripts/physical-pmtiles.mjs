// Builds data/natural-earth-physical-<version>.pmtiles: the physical geography of Natural Earth (1:10m, public domain)
// that the elevation styles draw at low zooms, as vector tiles, zoom 0 to 5:
//   node scripts/physical-pmtiles.mjs
// Needs tippecanoe 2.17 or later (which reads and writes PMTiles) and its tile-join on the PATH: `apt-get install
// tippecanoe` on Ubuntu 24.04.
//
// Two layers:
//   bathymetry  the depth of the sea. Natural Earth gives one file for each depth (0, 200, 1000, 2000 ... 10000 m),
//               and each polygon of a file is the sea that is deeper than its depth, so the polygons of the deeper
//               files lie inside those of the shallower ones. The file of 0 m is left out: it is the whole sea, which
//               the water of OpenMapTiles already draws. Each polygon has `depth` in metres, from the shallowest to
//               the deepest, so that a style that draws them in order (with `fill-sort-key` on `depth`) shows the
//               deepest band at each place.
//   regions     the names of mountain ranges, deserts, plateaus, plains, basins and other regions, as one point
//               inside each region (`inside`, below): `name` (English), `name:<language>` (the names of Natural Earth in 25 languages,
//               the keys of OpenMapTiles), `class` (range, desert, plateau, plain, basin, ...), `rank` (the scalerank
//               of Natural Earth, 0 the largest) and `min_label` (the zoom from which Natural Earth labels it).
// The file is uploaded to https://styles.map-jr.org/data/ with data/ at each release and each push to main
// (scripts/publish.mjs). A file there is live at once, so a build of other data gets a new name.
import {execFileSync} from 'node:child_process';
import {mkdtempSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const VERSION = '5.1.2', BASE = `https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v${VERSION}/geojson/`;
const DEPTHS = ['K_200', 'J_1000', 'I_2000', 'H_3000', 'G_4000', 'F_5000', 'E_6000', 'D_7000', 'C_8000', 'B_9000', 'A_10000'];
// The kinds of region that are named, by the FEATURECLA of Natural Earth. (Not islands, coasts and continents, which
// OpenMapTiles names, nor capes and subcontinents, whose names are those of countries.)
const CLASSES = {'Range/mtn': 'range', Desert: 'desert', Plateau: 'plateau', Plain: 'plain', Basin: 'basin', Delta: 'delta', Valley: 'valley',
    Lowland: 'lowland', Tundra: 'tundra', Depression: 'depression', Peninsula: 'peninsula', Wetlands: 'wetland', Gorge: 'gorge', Foothills: 'foothills', Isthmus: 'isthmus', Geoarea: 'region'};
const LANGUAGES = ['ar', 'bn', 'de', 'el', 'en', 'es', 'fa', 'fr', 'he', 'hi', 'hu', 'id', 'it', 'ja', 'ko', 'nl', 'pl', 'pt', 'ru', 'sv', 'tr', 'uk', 'ur', 'vi', 'zh'];
const out = `data/natural-earth-physical-${VERSION}.pmtiles`;
const dir = mkdtempSync(join(tmpdir(), 'physical-'));
const get = async name => { const res = await fetch(BASE + name + '.geojson'); if (!res.ok) throw new Error(`${name}: ${res.status}`); return res.json(); };
// (A name in capitals, as Natural Earth writes the largest regions, in the case of the others: "ROCKY MOUNTAINS".)
const cased = s => s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(Of|The|And|De|Du|La)\b/g, w => w.toLowerCase()).replace(/^./, c => c.toUpperCase()) : s;
/** The area of a ring, in square degrees (its sign is its direction). */
const area = ring => ring.reduce((a, [x, y], i) => { const [u, v] = ring[(i + 1) % ring.length]; return a + x * v - u * y; }, 0) / 2;
/**
 * The point of a polygon where its name goes: the point inside its largest part that is farthest from its edges, on a
 * grid of the part's box, then on a finer grid around the best point. (tippecanoe's label points are made from the
 * polygon as it is simplified for each zoom, and a long, thin region such as the Rocky Mountains has none at low
 * zooms.) In degrees, with the longitude scaled by the cosine of the latitude.
 */
function inside(geometry) {
    const parts = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
    const part = parts.reduce((a, b) => Math.abs(area(b[0])) > Math.abs(area(a[0])) ? b : a);
    const xs = part[0].map(p => p[0]), ys = part[0].map(p => p[1]), k = Math.cos((Math.min(...ys) + Math.max(...ys)) / 2 * Math.PI / 180);
    const into = (x, y) => { let c = false; for (const ring of part) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [u, v] = ring[j]; if ((b > y) !== (v > y) && x < (u - a) * (y - b) / (v - b) + a) c = !c; } return c; };
    const edge = (x, y) => { let d = Infinity; for (const ring of part) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [ax, ay] = ring[j], [bx, by] = ring[i], dx = (bx - ax) * k, dy = by - ay, px = (x - ax) * k, py = y - ay, t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1)));
        d = Math.min(d, Math.hypot(px - t * dx, py - t * dy)); } return d; };
    const search = (x0, x1, y0, y1, n) => { let best = null;
        for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * j / n; if (!into(x, y)) continue; const d = edge(x, y); if (!best || d > best[2]) best = [x, y, d]; }
        return best; };
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const coarse = search(x0, x1, y0, y1, 40);
    if (!coarse) return part[0][0];
    const [cx, cy] = coarse, w = (x1 - x0) / 40, h = (y1 - y0) / 40, fine = search(cx - w, cx + w, cy - h, cy + h, 10) ?? coarse;
    return [+fine[0].toFixed(4), +fine[1].toFixed(4)];
}
const tippecanoe = args => execFileSync('tippecanoe', ['--force', '--quiet', '-Z0', '-z5', '--attribution=Natural Earth', ...args], {stdio: 'inherit'});
try {
    const files = [];
    for (const d of DEPTHS) {
        const fc = await get(`ne_10m_bathymetry_${d}`), depth = +d.split('_')[1];
        // (Only the depth: `scalerank` and `featurecla` are the same for every polygon.)
        for (const f of fc.features) { f.properties = {depth}; delete f.bbox; }
        const file = join(dir, `${String(depth).padStart(5, '0')}.geojson`);
        writeFileSync(file, JSON.stringify(fc));
        files.push(file);
        console.log(`bathymetry ${d}: ${fc.features.length} polygons`);
    }
    // One layer for all the files, in the order of the files. Polygons that share borders keep them when simplified
    // (no slivers between two bands), and a tile keeps each polygon: a dropped one would leave a hole of lighter sea.
    tippecanoe(['-o', join(dir, 'bathymetry.pmtiles'), '-l', 'bathymetry', '--detect-shared-borders', '--simplification=6',
        '--no-tiny-polygon-reduction', '--no-feature-limit', '--no-tile-size-limit', '--preserve-input-order', ...files]);

    const regions = await get('ne_10m_geography_regions_polys');
    // (A name once: the largest of the regions of a name, as Natural Earth has two Brazilian Highlands.)
    const size = g => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).reduce((a, p) => a + Math.abs(area(p[0])), 0), seen = new Set();
    regions.features = regions.features.filter(f => CLASSES[f.properties.FEATURECLA] && f.properties.SCALERANK <= 7)
        .sort((a, b) => size(b.geometry) - size(a.geometry)).filter(f => !seen.has(f.properties.NAME) && seen.add(f.properties.NAME)).map(f => {
        const p = f.properties, name = cased(p.NAME_EN ?? p.NAME);
        const names = Object.fromEntries(LANGUAGES.map(l => [`name:${l}`, p[`NAME_${l.toUpperCase()}`]]).filter(([, v]) => v));
        // (Each name is in every zoom: a style filters on `min_label`. A `minzoom` of tippecanoe on the features makes
        // tippecanoe 2.49 leave out most of the points of a layer.)
        return {type: 'Feature', geometry: {type: 'Point', coordinates: inside(f.geometry)},
            properties: {name, ...names, class: CLASSES[p.FEATURECLA], rank: p.SCALERANK, min_label: p.MIN_LABEL}};
    });
    writeFileSync(join(dir, 'regions.geojson'), JSON.stringify(regions));
    console.log(`regions: ${regions.features.length} names`);
    // (`-r1`: each point in each zoom from its own, as tippecanoe thins points at low zooms by default.)
    tippecanoe(['-o', join(dir, 'regions.pmtiles'), '-l', 'regions', '-r1', '--no-feature-limit', '--no-tile-size-limit', join(dir, 'regions.geojson')]);

    execFileSync('tile-join', ['--force', '--quiet', '--no-tile-size-limit', '-n', `Natural Earth physical ${VERSION}`, '-A', 'Natural Earth', '-o', out, join(dir, 'bathymetry.pmtiles'), join(dir, 'regions.pmtiles')], {stdio: 'inherit'});
    console.log(`${out}  ${statSync(out).size.toLocaleString('en')} bytes`);
} finally { if (!process.env.KEEP) rmSync(dir, {recursive: true, force: true}); else console.log(dir); }
