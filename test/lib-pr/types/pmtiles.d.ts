type Fetch = typeof fetch;
export interface PMHeader {
    rootOffset: number;
    rootLength: number;
    metaOffset: number;
    metaLength: number;
    leafOffset: number;
    dataOffset: number;
    internalCompression: number;
    tileCompression: number;
    tileType: number;
    minZoom: number;
    maxZoom: number;
}
/** Tile z/x/y to its position along the archive's Hilbert curve. */
export declare function tileId(z: number, x: number, y: number): number;
export declare class PMTiles {
    readonly url: string;
    private header?;
    private leaves;
    private fetchFn;
    /** The whole file, when the server answered a range request with 200. */
    private whole?;
    constructor(url: string, fetchFn?: Fetch);
    /** `fetchFn`: the requests of one map follow the rules of that map, also for an archive that another map opened. */
    private range;
    private open;
    info(): Promise<{
        type: string;
        minzoom: number;
        maxzoom: number;
        bounds: number[] | undefined;
        attribution: string | undefined;
        metadata: any;
        /** The header and the root directory, for the threads that read the tiles (see `heads`). */
        head: Uint8Array<ArrayBuffer> | undefined;
    }>;
    /** One tile's bytes (decompressed), or null when the archive has no such tile. */
    tile(z: number, x: number, y: number, signal?: AbortSignal, fetchFn?: Fetch): Promise<Uint8Array | null>;
}
export declare function archive(url: string, fetchFn?: Fetch): PMTiles;
export {};
