type Fetch = typeof fetch;
export interface TileFetchState {
    missing?: boolean;
    expires?: number;
    etag?: string;
}
export declare const PM_PREFIX = "pmtiles://";
/** The first bytes of PMTiles archives (header and root directory) that another thread has read already, by URL. */
export declare const heads: Map<string, Uint8Array<ArrayBufferLike>>;
/**
 * Fetches a tile by URL, wherever it lives: an ordinary tile URL, or `pmtiles://<archive>/{z}/{x}/{y}` for a tile
 * inside an archive (the PMTiles reader is a part, see parts.ts). Returns null for tiles that do not exist. `accept` is the
 * `Accept` header of the request (the tiles of an MLT source ask for `application/vnd.maplibre-tile`, as MapLibre GL JS does).
 */
export declare function fetchTile(url: string, fetchFn?: Fetch, signal?: AbortSignal, state?: TileFetchState, image?: false, accept?: string): Promise<Uint8Array | null>;
/** With `image`, the tile is an image (`raster`, `raster-dem`): a custom protocol can return it decoded, as an `ImageBitmap`. */
export declare function fetchTile(url: string, fetchFn: Fetch | undefined, signal: AbortSignal | undefined, state: TileFetchState | undefined, image: true): Promise<Uint8Array | ImageBitmap | null>;
export {};
