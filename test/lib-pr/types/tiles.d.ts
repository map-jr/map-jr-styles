import { type LayerJSON } from './style.ts';
import { type GlobeBuild, type TileGL, type TileIR } from './tile.ts';
import { type DemEncoding } from './elevation.ts';
import type { QueriedFeature, TileQuery } from './query.ts';
import { type Ask, type RequestRules } from './requests.ts';
import { type TileFetchState } from './tile-fetch.ts';
import { type GeoJSONOptions } from './geojson.ts';
import type { ContourConfig } from './contour.ts';
import { type ImageDecoder } from './exact-pixels.ts';
import { type PartName } from './parts.ts';
export interface ElevationRequest {
    id: number;
    url: string;
    encoding: DemEncoding;
}
export interface ElevationTile {
    width: number;
    height: number;
    pixels: Uint8Array;
    grid: Float32Array;
    lo: number;
    hi: number; /** When the tile is out of date (see `TileFetchState`). */
    expires?: number;
}
/** A raster tile to fetch, and what comes back: its decoded image (none for a tile that does not exist or is empty) and the state of the fetch. */
export interface ImageRequest {
    id: number;
    url: string;
}
export interface ImageTile extends TileFetchState {
    image: ImageBitmap | null;
}
/** `overscaled`: for a tile of the deepest level of its source, the zoom of the map that the tile is built for. */
export interface TileRequest {
    id: number;
    source: string;
    url: string;
    z: number;
    overscaled: number | false; /** The tile: zoom, x and y, for `within` and `distance`. */
    at?: [number, number, number]; /** `url` is that of this ancestor (zoom, x and y) of the tile `at`, whose features are cut to the tile (see `standIn` in engine.ts). */
    cut?: [number, number, number]; /** Built again after a change of the style: the bytes that the builder has are good. */
    again?: boolean; /** The map draws icons from buffers of the tile (see `IconBatch`). */
    direct?: boolean; /** For a vector source, the `maxZoom` of the map: an over-zoomed tile cuts its lines where MapLibre GL JS cuts the tile (see `slices` in tile.ts). */
    maxZoom?: number;
    /** The map can show the globe: fills and lines are cut along a grid (see subdivide.ts). */ globe?: GlobeBuild;
    /**
     * After a change of feature state: only these layers, which read it, are built (see `rebuildState` in engine.ts). With
     * `changed` (the keys "sourceLayer|id" whose state changed since the tile was built), a tile that has none of these
     * features in the source layers of these layers is not built: its answer is `same`.
     */
    state?: {
        layers: string[];
        changed?: string[];
    };
}
/** Fetches and parses tiles. The same class backs tile workers, the main-thread fallback and server rendering. */
export declare class TileBuilder {
    private bySource;
    private aborts;
    /** Recently fetched tiles, kept so feature queries on visible tiles need no second download. */
    private recent;
    /** Downloads of tiles that are loading, by the same key, so a query about such a tile waits for it instead of fetching it again. */
    private loading;
    /** Counts the calls of `forget`: bytes that were asked for before a call are not kept after it. */
    private forgotten;
    private geojson;
    private contours;
    /** Decoded elevation tiles, by URL, with the time at which the response expires (see `TileFetchState`). */
    private dems;
    /** Image decoder for elevation tiles where there is no browser (server rendering). */
    decodeImage?: ImageDecoder;
    /** Tells the builder how each contour source derives its lines. */
    /** `ids`: the `promoteId` of each vector source that has one. `mlt`: the vector sources of MapLibre Tiles (`encoding: 'mlt'`). `seeds`: the property of `geometrySeed` of each vector source that has one. */
    setContours(sources: Record<string, ContourConfig>, ids?: Record<string, string | Record<string, string>>, mlt?: string[], seeds?: Record<string, string>): void;
    private seeds;
    private ids;
    private mlt;
    /**
     * Elevation tiles are shared between neighboring contour tiles, so decoded ones are kept for a while. An expired one
     * is fetched again, and `seen` gets the time at which each tile that it gives expires (#2053).
     */
    private loadDEM;
    /** A contour tile expires when the first of its elevation tiles does. */
    private contour;
    /**
     * An elevation tile, ready for the GPU. The costly parts (decoding the image, reading its pixels back, and sampling
     * the heights that 3D terrain needs on the CPU) are done here, away from the thread that draws.
     */
    loadElevation(req: ElevationRequest): Promise<ElevationTile | null>;
    /**
     * A raster tile, decoded. A custom protocol can answer with an image that is decoded already. (In WebKit an image is
     * decoded on the thread that asks for it, and decodes on the thread that draws held its frames for up to 230 ms in a
     * fast zoom, #2068.)
     */
    loadImage(req: ImageRequest): Promise<ImageTile>;
    /** Replaces a GeoJSON source's data. Its tiles are cut from this on demand. */
    /** (The part of the GeoJSON code loads first: a tile of the source that is asked for later waits for this data, see `part`.) */
    /** (In a projection of `addProjection`, the worker first makes the projection, see projection-handler.ts. A tile waits for that too.) */
    setGeoJSON(source: string, data: unknown, options?: GeoJSONOptions, maxzoom?: number): Promise<void>;
    private crsWaits;
    /** Starts to load the parts that the style of the map needs (see `partsFor` in engine.ts), before a tile needs one. */
    need(names: PartName[]): void;
    /** GeoJSON tiles are addressed as geojson://source/z/x/y and built from memory, not fetched. */
    private slice;
    private fetchFn;
    constructor(fetchFn?: typeof fetch);
    /** Replaces how this builder makes its requests (see requests.ts). Every request has the timeout of `withTimeout`. */
    setFetch(fetchFn: typeof fetch): void;
    /** The global state and the feature state of the map of this builder. */
    private states;
    setFeatureState(source: string, states: FeatureStates, replace?: boolean): void;
    /** The slots of each image that is an SVG template, by the name of the image. */
    private templates;
    setTemplates(templates: Record<string, string[]>): void;
    setStyle(layers: LayerJSON[], state?: Record<string, unknown>): void;
    private loadGeo;
    /** The load of the code of `within` and `distance`, when the style of this map uses one of them. */
    private geo?;
    /** Builds a tile. (`within` and `distance` see the tile through `geo.tile`, which is set right before.) */
    private build;
    loadIR(req: TileRequest): Promise<TileIR>;
    cancel(id: number): void;
    /**
     * Drops the kept tiles of one source, or of every source: the next load or query fetches them again.
     * (The elevation tiles of contour sources are dropped with any source.)
     */
    forget(source?: string): void;
    /** `key` is the name of the source, "|" and the URL of the tile. */
    private remember;
    /** Queries a tile's raw features. The tile is fetched if it is not already at hand; it need not be on screen. */
    /** (The filters of a question are compiled when it is answered: for the states of this map.) */
    private find;
    /**
     * The tiles that were asked last, decoded, with the boxes of their features (see `queryTile`): a pointer that moves
     * over the map asks the same tile again and again, and reading the whole tile for each question took tens of
     * milliseconds. A build for feature state reads them too. An entry is that of the bytes that the worker has for the tile and of the ids of the source, so a
     * tile that was loaded again, or a source with another `promoteId`, is decoded again.
     */
    private asked;
    query(url: string, q: TileQuery): Promise<QueriedFeature[]>;
    /**
     * The decoder of a source: MapLibre Tiles (`encoding: 'mlt'`) are decoded by the part `mlt`, which loads when a tile of
     * such a source needs it (#1436), and other tiles are Mapbox Vector Tiles. A tile that is not valid MapLibre Tiles fails
     * alone, with a message that names the source.
     */
    private decoderFor;
    /** The decoded tile of `decoded` with the features cut from `cut` (the ancestor whose bytes these are) to the tile `at`. */
    private cutEntry;
    /**
     * The decoded tile of `asked` for these bytes, which becomes the entry that was asked last. `decode` is that of the
     * source (`decoderFor`).
     */
    private decoded;
}
/** What the engine needs from wherever tiles are built. */
/** Feature states by "sourceLayer|id"; `null` means that the feature has no state any more. */
export type FeatureStates = Record<string, Record<string, unknown> | null>;
export interface TileBackend {
    setStyle(layers: LayerJSON[], state?: Record<string, unknown>): void;
    /** Tells the builder which requests the page wants to change, and how to ask the page. */
    setRequests(rules: RequestRules, ask: Ask): void;
    /** Fetches and decodes an elevation tile for the GPU and for 3D terrain. */
    loadElevation(req: ElevationRequest): Promise<ElevationTile | null>;
    /** Fetches and decodes a raster tile. */
    loadImage(req: ImageRequest): Promise<ImageTile>;
    /** Sets the data of a GeoJSON source. A worker answers once it has indexed the data (see `geojsonDone` of the engine). */
    setGeoJSON(source: string, data: unknown, options?: GeoJSONOptions, maxzoom?: number, packed?: () => Uint8Array | null): Promise<unknown> | void;
    /** Changes the feature state of one source ("sourceLayer|id" -> state, `null` removes it); `replace` drops the other states. */
    setFeatureState(source: string, states: FeatureStates, replace?: boolean): void;
    /** The slots of each image that is an SVG template. Tiles that are built later give each icon the name of its variant. */
    setTemplates(templates: Record<string, string[]>): void;
    /** The sources of contour lines, the `promoteId` of each vector source that has one, the vector sources of MapLibre Tiles, and the property of `geometrySeed` of each vector source that has one. */
    setContours(sources: Record<string, ContourConfig>, ids?: Record<string, string | Record<string, string>>, mlt?: string[], seeds?: Record<string, string>): void;
    /** The first bytes of a PMTiles archive, which the page has read already. */
    setHead(url: string, bytes: Uint8Array): void;
    /** The parts of the tile code that the style needs (see parts.ts): the builder starts to load them. */
    need(names: PartName[]): void;
    load(req: TileRequest): Promise<TileGL>;
    cancel(id: number): void;
    /** Drops the tile bytes that the builder keeps for one source, or for every source (see `refreshTiles`). */
    forget(source?: string): void;
    query(url: string, q: TileQuery): Promise<QueriedFeature[]>;
}
export declare class LocalBackend implements TileBackend {
    private builder;
    loadElevation(req: ElevationRequest): Promise<ElevationTile | null>;
    loadImage(req: ImageRequest): Promise<ImageTile>;
    setRequests(rules: RequestRules, ask: Ask): void;
    setStyle(layers: LayerJSON[], state?: Record<string, unknown>): void;
    setGeoJSON(source: string, data: unknown, options?: GeoJSONOptions, maxzoom?: number): Promise<void>;
    setFeatureState(source: string, states: FeatureStates, replace?: boolean): void;
    setTemplates(templates: Record<string, string[]>): void;
    setContours(sources: Record<string, ContourConfig>, ids?: Record<string, string | Record<string, string>>, mlt?: string[], seeds?: Record<string, string>): void;
    setHead(url: string, bytes: Uint8Array): void;
    need(names: PartName[]): void;
    load(req: TileRequest): Promise<TileGL>;
    cancel(id: number): void;
    forget(source?: string): void;
    query(url: string, q: TileQuery): Promise<QueriedFeature[]>;
}
type Port = {
    postMessage(msg: any, transfer?: Transferable[]): void;
    onmessage: ((e: MessageEvent) => void) | null;
};
/** Talks to a tile worker over a MessagePort, so the engine can sit on the main thread or in its own worker. */
export declare class PortBackend implements TileBackend {
    private pending;
    private nextQuery;
    private port;
    constructor(port: Port);
    setStyle(layers: LayerJSON[], state?: Record<string, unknown>): void;
    private ask?;
    setRequests(rules: RequestRules, ask: Ask): void;
    loadElevation(req: ElevationRequest): Promise<ElevationTile | null>;
    loadImage(req: ImageRequest): Promise<ImageTile>;
    setGeoJSON(source: string, data: unknown, options?: GeoJSONOptions, maxzoom?: number, packed?: () => Uint8Array | null): Promise<unknown>;
    setFeatureState(source: string, states: FeatureStates, replace?: boolean): void;
    setTemplates(templates: Record<string, string[]>): void;
    setContours(sources: Record<string, ContourConfig>, ids?: Record<string, string | Record<string, string>>, mlt?: string[], seeds?: Record<string, string>): void;
    setHead(url: string, bytes: Uint8Array): void;
    need(names: PartName[]): void;
    load(req: TileRequest): Promise<TileGL>;
    cancel(id: number): void;
    forget(source?: string): void;
    query(url: string, q: TileQuery): Promise<QueriedFeature[]>;
}
/** Worker side of PortBackend. */
export declare function serveTiles(port: Port): void;
export {};
