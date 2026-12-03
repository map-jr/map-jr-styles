// Serves the checkout for the demo (demo/index.html) and test/compare.mjs reports, with HTTP range requests:
//   node test/serve.mjs [port]
import {serve} from './render.mjs';
const {port} = await serve(+(process.argv[2] ?? 8123));
console.log(`http://localhost:${port}/demo/   the demo (add ?gl=local to use test/lib/)\nhttp://localhost:${port}/test/shots/compare/   the last report of test/compare.mjs`);
