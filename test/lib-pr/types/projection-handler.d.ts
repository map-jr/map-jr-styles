import { type ProjectionConverter, type TileMatrixSet } from './geo.ts';
export * from './crs.ts';
/**
 * Runs a script of `importScriptInWorkers` once, as MapLibre GL JS 6 does: a module (a file `.mjs`, or one with a line
 * that starts with `import` or `export`) with `import()`, and a classic script with `importScripts`.
 */
export declare function run(url: string): Promise<unknown>;
/**
 * Makes the projection `projection` of the page in this thread from its definition, unless the registry has it already
 * (on the page, or from an earlier source). Without a handler the projection stays unknown, and the source is cut in Mercator.
 */
export declare function crsReady(projection: string, { definition, tileMatrixSet }: {
    definition?: string;
    tileMatrixSet: TileMatrixSet;
}): Promise<void>;
/** The projection handler once the scripts of `importScriptInWorkers` that this worker loads have run (for `flatIn` of reproject.ts). */
export declare const handlerNow: () => Promise<((definition: string) => ProjectionConverter) | null>;
