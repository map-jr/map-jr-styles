// Uploads the styles to the R2 bucket behind https://styles.map-jr.org:
//   node scripts/publish.mjs           a release: /<major>/, for the version of package.json (major.minor.patch)
//   node scripts/publish.mjs --main    the main branch: /@main/
//   add --dry-run to list the files without uploading them
// Each folder has, from dist/:
//   <name>.json            the style without white space (dist/styles/<name>.min.json), with its images inside it
//   maplibre/<name>.json   the style for MapLibre GL JS (dist/maplibre/<name>.min.json), whose sprite is in the folder
//   maplibre/sprite*       the sprite of the MapLibre styles: .json and .png, and @2x of each
//   shields/<name>.svg     the artwork of the road shields (shields/artwork/), which the elevation styles load from here
//   version.json           {version, commit} of what the folder has
// Both also upload data/ to /data/, outside the version folders: files that examples and the styles read, such as
// natural-earth-5.1.2.pmtiles (a PMTiles archive, read with HTTP range requests) and ne-regions-1.2.0.pmtiles, which
// scripts/data.mjs copies from a release of map-jr/natural-earth-tiles first, and the folders of tiles that it unpacks
// from such an archive (ne-regions-1.2.0/{z}/{x}/{y}.pbf, sent with Content-Encoding: gzip), which the styles read. A
// file there is live at the merge: a new build gets a new name, with the version of its data. A folder of tiles is
// uploaded once: its .sha256, uploaded last, says that /data/ has all of it.
// A major version moves with each release of it. A new major version is a breaking change: a layer id renamed or
// removed, a global state property changed, or a newer map-jr-gl needed. Every other change is a new minor or patch
// version. A release that is not newer than the one in its folder stops the script.
// Needs the AWS CLI, CLOUDFLARE_ACCOUNT_ID, R2_BUCKET, and R2_API_TOKEN: an R2 API token with Object Read & Write on the
// bucket. The S3 keys of R2 come from the token: the key ID is the id of the token, and the secret is the SHA-256 of its
// value.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {data} from './data.mjs';

const HOST = 'https://styles.map-jr.org';
const dry = process.argv.includes('--dry-run'), main = process.argv.includes('--main');
const {version} = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
if (!m || m[1] === '0') throw new Error(`package.json: the version "${version}" is not major.minor.patch with a major version of 1 or more.`);
const folder = main ? '@main' : m[1], release = version;
const commit = process.env.GITHUB_SHA ?? execFileSync('git', ['rev-parse', 'HEAD'], {encoding: 'utf8'}).trim();

// A major version: a day in the browser, then up to a week more while the browser fetches it again in the
// background; 5 minutes at the edge (s-maxage), which then also fetches it again in the background. So a release
// reaches the edge in minutes with no purge, and a reader never waits on R2 for a cached file. A style holds its
// images, so an old copy of one file is the previous release and still works.
// The main branch: a minute, so that a change can be seen at once.
const CACHE = main ? 'public, max-age=60, s-maxage=60' : 'public, max-age=86400, stale-while-revalidate=604800, s-maxage=300';

const need = ['CLOUDFLARE_ACCOUNT_ID', 'R2_BUCKET', 'R2_API_TOKEN'].filter(k => !process.env[k]);
if (!dry && need.length) throw new Error(`Set ${need.join(', ')}.`);
const {CLOUDFLARE_ACCOUNT_ID: account = '<account>', R2_BUCKET: bucket = '<bucket>', R2_API_TOKEN: token} = process.env;
const endpoint = `https://${account}.r2.cloudflarestorage.com`;

// The id of the token: an account token is verified on the account, a user token on the user.
let keyId = '<token id>';
if (!dry) {
    const verify = path => fetch(`https://api.cloudflare.com/client/v4${path}`, {headers: {authorization: `Bearer ${token}`}}).then(r => r.json());
    const verified = [await verify(`/accounts/${account}/tokens/verify`), await verify('/user/tokens/verify')].find(r => r.success);
    if (!verified) throw new Error('R2_API_TOKEN: Cloudflare does not accept the token.');
    keyId = verified.result.id;
}
// (R2 does not take the checksums that recent versions of the AWS CLI send by default.)
const env = {...process.env, AWS_REGION: 'auto', AWS_REQUEST_CHECKSUM_CALCULATION: 'when_required', AWS_RESPONSE_CHECKSUM_VALIDATION: 'when_required',
    AWS_ACCESS_KEY_ID: keyId, AWS_SECRET_ACCESS_KEY: token ? createHash('sha256').update(token).digest('hex') : ''};
const aws = (args, opts = {}) => execFileSync('aws', [...args, '--endpoint-url', endpoint], {env, ...opts});

// A release replaces only an older release of its major version. The same release from the same commit is there
// already (a run of the workflow that stopped after the upload): nothing is uploaded again.
if (!dry && !main) {
    let had = {};
    try { had = JSON.parse(aws(['s3', 'cp', `s3://${bucket}/${folder}/version.json`, '-'], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']})); } catch {}
    // (Releases before 1.2.1 wrote major.minor: the patch is 0.)
    const [, hadMinor = 0, hadPatch = 0] = String(had.version ?? '').split('.').map(Number);
    if (+m[2] === hadMinor && +m[3] === hadPatch && had.commit === commit) {
        console.log(`/${folder}/ has ${release} from ${commit.slice(0, 7)} already: nothing to upload.`);
        process.exit(0);
    }
    if (had.version !== undefined && !(+m[2] > hadMinor || (+m[2] === hadMinor && +m[3] > hadPatch))) throw new Error(`/${folder}/ has ${had.version} (${String(had.commit).slice(0, 7)}) already: raise the version in package.json above it.`);
}

// The files of data/ that come from other releases (scripts/data.mjs), each checked by its SHA-256, before anything is
// uploaded. (A dry run only lists them.)
if ((await data()) && !dry) throw new Error('data/: a file from another release is missing or differs (above).');

// The folder as it is served, made in a temporary directory.
const out = mkdtempSync(join(tmpdir(), 'map-jr-styles-'));
// (The styles name the artwork of the road shields in /<major>/shields/: the main branch gives them its own.)
for (const f of readdirSync('dist/styles').filter(f => f.endsWith('.min.json'))) writeFileSync(join(out, f.replace(/\.min\.json$/, '.json')), readFileSync(join('dist/styles', f), 'utf8').replaceAll(`"${HOST}/${m[1]}/shields/`, `"${HOST}/${folder}/shields/`));
mkdirSync(join(out, 'shields'));
for (const f of readdirSync('shields/artwork').filter(f => f.endsWith('.svg'))) copyFileSync(join('shields/artwork', f), join(out, 'shields', f));
// (The MapLibre styles name the sprite of /<major>/: the main branch gives them its own.)
mkdirSync(join(out, 'maplibre'));
for (const f of readdirSync('dist/maplibre')) {
    const to = join(out, 'maplibre', f.replace(/\.min\.json$/, '.json'));
    if (f.startsWith('sprite')) copyFileSync(join('dist/maplibre', f), to);
    else if (f.endsWith('.min.json')) writeFileSync(to, readFileSync(join('dist/maplibre', f), 'utf8').replace(`"sprite":"${HOST}/${m[1]}/`, `"sprite":"${HOST}/${folder}/`));
}
writeFileSync(join(out, 'version.json'), JSON.stringify({version: main ? 'main' : release, commit}));
const files = readdirSync(out, {recursive: true}).filter(f => /\.(json|png)$/.test(f)).sort();
for (const f of files) console.log(`${HOST}/${folder}/${f}`);
console.log(`${HOST}/${folder}/shields/*.svg  (${readdirSync(join(out, 'shields')).length} files)`);

// (The images first, so that a style is never served before its sprite or the artwork of its shields.)
for (const [type, filter] of [['image/svg+xml', ['--exclude', '*', '--include', '*.svg']], ['image/png', ['--exclude', '*', '--include', '*.png']], ['application/json', ['--exclude', '*.png', '--exclude', '*.svg']]]) {
    const args = ['s3', 'cp', out, `s3://${bucket}/${folder}/`, '--recursive', ...filter, '--content-type', type, '--cache-control', CACHE];
    console.log(`\naws ${args.join(' ')}`);
    if (!dry) aws(args, {stdio: 'inherit'});
}
rmSync(out, {recursive: true});

// data/ goes to /data/, with the cache of a release, from main and from each release alike: its files, then each folder
// of tiles that /data/ does not have yet.
const DATA_CACHE = 'public, max-age=86400, stale-while-revalidate=604800, s-maxage=300';
const entries = readdirSync('data', {withFileTypes: true}).sort((a, b) => a.name.localeCompare(b.name));
for (const e of entries.filter(e => e.isFile())) console.log(`${HOST}/data/${e.name}`);
const dataArgs = ['s3', 'cp', 'data', `s3://${bucket}/data/`, '--recursive', '--exclude', '*/*', '--content-type', 'application/octet-stream', '--cache-control', DATA_CACHE];
console.log(`\naws ${dataArgs.join(' ')}`);
if (!dry) aws(dataArgs, {stdio: 'inherit'});
for (const {name} of entries.filter(e => e.isDirectory())) {
    const mark = readFileSync(join('data', name, '.sha256'), 'utf8');
    let had = '';
    if (!dry) try { had = aws(['s3', 'cp', `s3://${bucket}/data/${name}/.sha256`, '-'], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}); } catch {}
    if (had === mark) { console.log(`${HOST}/data/${name}/: has its tiles already.`); continue; }
    // (Vector tiles are .pbf, compressed with gzip; the pictures of Elevation Satellite are .webp, as they are.)
    const files = readdirSync(join('data', name), {recursive: true});
    const ext = files.some(f => f.endsWith('.webp')) ? 'webp' : 'pbf', n = files.filter(f => f.endsWith(`.${ext}`)).length;
    console.log(`${HOST}/data/${name}/{z}/{x}/{y}.${ext}  (${n.toLocaleString('en')} tiles)`);
    const type = ext === 'webp' ? ['--content-type', 'image/webp'] : ['--content-type', 'application/x-protobuf', '--content-encoding', 'gzip'];
    const tiles = ['s3', 'cp', join('data', name), `s3://${bucket}/data/${name}/`, '--recursive', '--exclude', '.sha256', '--only-show-errors',
        ...type, '--cache-control', DATA_CACHE];
    const marker = ['s3', 'cp', join('data', name, '.sha256'), `s3://${bucket}/data/${name}/.sha256`, '--content-type', 'text/plain', '--cache-control', 'no-cache'];
    for (const args of [tiles, marker]) {
        console.log(`aws ${args.join(' ')}`);
        if (!dry) aws(args, {stdio: 'inherit'});
    }
}

// The style is served, as JSON, from the domain. (At the edge, a major version can still be the previous release for
// a few minutes.)
if (!dry) {
    const url = `${HOST}/${folder}/elevation.json`, res = await fetch(url);
    const ok = res.ok && res.headers.get('content-type')?.startsWith('application/json') && (await res.json()).metadata?.['map-jr:images'];
    if (!ok) throw new Error(`${url}: ${res.status} ${res.headers.get('content-type')}`);
    console.log(`${url}: ${res.status}, cf-cache-status ${res.headers.get('cf-cache-status')}`);
}
console.log(dry ? '(dry run: nothing uploaded)' : `/${folder}/ is ${main ? `main at ${commit.slice(0, 7)}` : release}.`);
