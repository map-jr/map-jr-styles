import { type ImageDecoder } from './exact-pixels.ts';
import { type DemEncoding } from './elevation.ts';
import type { TileLayers } from './tile.ts';
/**
 * Contour lines computed from elevation tiles, in the tile workers. A `contour` source names a `raster-dem` source
 * and says which intervals to draw at which zooms; its tiles then behave like any vector tiles, with one line
 * layer whose features carry the elevation and how "major" the line is. Modeled on maplibre-contour.
 */
export interface ContourConfig {
    /** Tile URL template, encoding, size and deepest zoom of the elevation source the contours are derived from. */
    tiles: string[];
    encoding: DemEncoding;
    demMaxzoom: number;
    demMinzoom: number;
    /** Intervals by zoom: `{9: [200, 1000], 12: [50, 200]}` draws 200 (minor) and 1000 (major) from zoom 9, and so on. */
    thresholds: Record<string, number[]>;
    /** Elevation is multiplied by this first; 3.28084 turns meters into feet. */
    multiplier: number;
    /** Use elevation tiles this many levels shallower than the contour tile: fewer downloads, smoother lines. */
    overzoom: number;
    contourLayer: string;
    elevationKey: string;
    levelKey: string;
}
export interface DEM {
    width: number;
    height: number;
    data: Float32Array;
}
export type DEMLoader = (url: string) => Promise<DEM | null>;
/**
 * Decodes an elevation tile image into meters, with `decode` if given (the server renderer passes its own decoders)
 * and otherwise the browser's.
 */
export declare function decodeDEM(bytes: Uint8Array | ImageBitmap, encoding: DemEncoding, decode?: ImageDecoder): Promise<DEM>;
/** The intervals in force at a zoom: those of the nearest zoom at or below it. */
export declare function thresholdsAt(thresholds: Record<string, number[]>, z: number): number[] | null;
/**
 * Marching squares over a grid of `n` x `n` heights. Returns, per contour value, the polylines it forms in grid
 * coordinates (flat x, y pairs). Crossing points are identified by the grid edge they lie on, so the pieces from
 * neighboring cells join exactly.
 */
export declare function isolines(v: Float32Array, n: number, interval: number): Map<number, number[][]>;
/**
 * The most times that the levels of one tile may cross the cells of its grid (#2047), which bounds the time and the memory
 * of `isolines` (about 100 MB at the limit). A synthetic z12 tile of mountains with a mean slope of 35° and lines every
 * 10 m crosses about 160,000 times; each lower zoom doubles that. The synthetic tile of test/unit/contour-bounds.test.ts,
 * read with the wrong `encoding` (terrarium as mapbox), crosses about 8.8 million times at 10 m, and its lines filled the memory.
 */
export declare const MAX_CROSSINGS = 1000000;
/** How many times the levels cross the cells of a grid of `n` x `n` heights: the work and memory of `isolines`. */
export declare function crossings(v: Float32Array, n: number, interval: number): number;
/**
 * Builds one contour tile of the source named `source`. `loadDEM` fetches and decodes (and should cache) elevation tiles
 * by URL.
 */
export declare function contourTile(cfg: ContourConfig, z: number, x: number, y: number, loadDEM: DEMLoader, source?: string): Promise<TileLayers>;
