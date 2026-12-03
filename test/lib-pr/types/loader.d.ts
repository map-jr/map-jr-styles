/**
 * How the library finds and starts its workers. The default needs no configuration: the worker file is looked for
 * next to this module. Everything can be overridden per map or globally with `configure()`.
 */
import type { Renderer } from './host.ts';
/**
 * Whether this browser can show a map: it needs WebGL2. Call it before you make a map, to show other content instead.
 * (The first call makes a WebGL2 context on a canvas that is not in the page and releases it at once. Later calls
 * return the same answer.)
 */
export declare function supported(): boolean;
/** How the library loads its workers, for `configure`. */
export interface LoadOptions {
    /**
     * The URL of the worker file, `map-jr-gl-worker.js`. The parts of the worker (`map-jr-gl-worker-*.js`) must be in
     * the same folder.
     * @default the file next to the module of the library
     */
    workerUrl?: string | URL;
    /**
     * A function that creates the worker, for a bundler that imports workers its own way (`new Worker(new URL(...))`,
     * `?worker` of Vite). It overrides `workerUrl`.
     */
    createWorker?: () => Worker;
    /**
     * The number of workers that parse tiles, shared by all maps of the page. A change has no effect while a map of the
     * page uses workers of the same `workerUrl` or `createWorker`.
     * @default the number of CPU cores less 2, from 1 to 4
     */
    tileWorkers?: number;
    /**
     * The thread that renders a map whose description has no `renderer`.
     * @default 'auto'
     */
    renderer?: Renderer;
}
export declare const defaults: LoadOptions;
/**
 * Sets how the library loads its workers, for the maps that are created after the call.
 * @param options The options to set. An option that is left out keeps its value.
 */
export declare function configure(options: LoadOptions): void;
/**
 * The URLs of the parts of the worker that load on demand (src/parts.ts), for the worker to load when a map needs one.
 * They are next to `workerUrl` when it is given, and otherwise next to this module, where a bundler that copies the
 * worker file copies them too. The standalone build has them inside its worker.
 */
export declare function partUrls(o: LoadOptions): Record<string, string> | undefined;
/**
 * Starts to fetch the parts that a style (as written) needs: see `partsFor` in engine.ts. 3D terrain needs the part
 * `dem` too, and a globe the part `globe`, in the engine worker (`engineWorker`; #1849, #2006). An engine on the page loads the chunk of that part instead.
 * A globe also needs the part `subdivide` in the tile workers (#2075), and a layer of the type heatmap, hillshade or
 * color-relief the part `layers` in the engine worker (#2215).
 */
export declare function prefetchParts(o: LoadOptions, style: {
    sources?: Record<string, {
        type?: string;
        url?: unknown;
        tiles?: unknown;
        encoding?: unknown;
    }>;
    terrain?: unknown;
    projection?: {
        type?: unknown;
    };
    layers?: unknown;
}, engineWorker: boolean): void;
/**
 * The parts that the page fetches (`prefetchParts`), for workers that start: their names, which go with the first message
 * to each worker, and then their code to each worker when it arrives.
 */
export declare function partsComing(o: LoadOptions, workers: {
    postMessage(m: unknown): void;
}[]): string[];
/**
 * The page's URL and its referrer policy, for the requests of the workers (#2347). A worker from a `blob:` URL sends no
 * Referer, and Chromium does not give it the policy of a `<meta name="referrer">`. The policy is that of the last such
 * element with a valid value (of the old values, only `never` is read). A `Referrer-Policy` header of the page cannot be
 * read here: Chromium then sends the requests of the workers under the default policy, and Firefox and WebKit apply the
 * header (docs/guide/loading.md).
 */
export declare function pageReferrer(): [string, string] | undefined;
/**
 * Starts a worker and resolves once it runs. The tile workers and the engine worker start in parallel from one fetch
 * of the worker file. If that fetch or the worker from the blob fails (CORS, a `worker-src` policy without `blob:`),
 * the worker starts from its URL as before, and later workers of that URL start from it directly.
 */
export declare function startWorker(o?: LoadOptions): Promise<Worker>;
export declare function createWorker(o?: LoadOptions): Worker;
/** Resolves once the worker's script has loaded and run; rejects if it fails to (missing file, blocked by policy). */
export declare function workerReady(w: Worker, timeout?: number): Promise<Worker>;
/** What crs-page.ts does with the tile workers of a new pool: it runs the scripts of `importScriptInWorkers` there. */
export declare const poolStarts: {
    f?: (workers: Worker[], parts?: Record<string, string>) => void;
};
/** The tile workers of the page, while a pool exists. */
export declare const poolWorkers: () => Promise<Worker[]> | undefined;
export declare function acquireTileWorkers(o: LoadOptions): Promise<{
    connect(): MessagePort[];
    wake(): void;
    parts(): void;
    release(): void;
}>;
