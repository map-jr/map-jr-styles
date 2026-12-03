/**
 * The parts of the worker code that only some maps need (#79; the globe, #2006; the cut of tiles for the globe, #2075; the layer types heatmap, hillshade and color-relief, #2215; the queries of features, #2342; the table of color names, #72; the decoder of MapLibre Tiles, #1436; the projections of `addProjection`, #1729). In the worker file they are files of their own
 * (`map-jr-gl-worker-<name>.js`), which the worker loads when a map needs one (see `fromUrl` in worker.ts). On the
 * page they are chunks that load on demand, and the built files that contain everything (the server renderer, the
 * worker inside the standalone build) import them (the plugin `all-in-one` of build.mjs).
 *
 * To add a part: a line in `Parts` and in `loaders`, a line in `partUrls` of loader.ts, and the names that the part
 * imports from other modules in the exports of worker.ts. build.mjs builds a file for each line of `loaders`.
 */
export interface Parts {
    geojson: typeof import('./geojson.ts');
    dem: typeof import('./dem.ts');
    pmtiles: typeof import('./pmtiles.ts');
    within: typeof import('./within.ts');
    globe: typeof import('./globe.ts');
    reproject: typeof import('./reproject.ts');
    subdivide: typeof import('./subdivide.ts');
    layers: typeof import('./layers-more.ts');
    query: typeof import('./engine-query.ts');
    colors: typeof import('./color-names.ts');
    mlt: typeof import('./mlt.ts');
    crs: typeof import('./projection-handler.ts');
}
export type PartName = keyof Parts;
export declare function setPartLoader(f: (name: PartName) => Promise<unknown>): void;
export declare function part<K extends PartName>(name: K): Promise<Parts[K]>;
/** Whether an error message is the failure of a part (see `fromUrl` in worker.ts): its code, which the production files keep (#2148). */
/** Drops a part that failed, so that the next call of `part` loads it again (the table of color names, #2449). */
export declare const retryPart: (name: PartName) => void;
export declare const isPartFailure: (message: string) => boolean;
/** Wraps the events of one map so that the failure of each part is reported once, and not by each tile and query (#79). */
export declare function oncePerPart<E extends {
    type: string;
    message?: string;
}>(emit: (e: E) => void): (e: E) => void;
