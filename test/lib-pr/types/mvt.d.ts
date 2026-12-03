/** Minimal protobuf reader and Mapbox Vector Tile decoder. */
export declare class Pbf {
    buf: Uint8Array;
    end: number;
    pos: number;
    constructor(buf: Uint8Array, end?: number);
    varint(): number;
    svarint(): number;
    skip(wire: number): void;
    /** Returns a reader scoped to a length-delimited field and advances past it. */
    sub(): Pbf;
}
export declare class VTFeature {
    private layer;
    /** The `id` of the feature in the tile, or the property that `promoteId` of the source names (see `decodeVectorTile`). */
    id: number | string | undefined;
    /** 1 point, 2 line, 3 polygon */
    type: number;
    private tagPos;
    private tagEnd;
    private geomPos;
    private geomEnd;
    private props;
    constructor(p: Pbf, layer: VTLayer);
    get properties(): Record<string, any>;
    /** Appends rings to `coords` (scaled to `extent`) and their cumulative end offsets (in points) to `ringEnds`. */
    geometry(extent: number, coords: number[], ringEnds: number[]): number;
}
export declare class VTLayer {
    name: string;
    extent: number;
    keys: string[];
    values: any[];
    features: VTFeature[];
    buf: Uint8Array;
    constructor(p: Pbf);
}
/**
 * `promoteId`: the property that gives the id of each feature, or such a property for each source layer. As in MapLibre
 * GL JS, a boolean becomes 0 or 1, and a feature without the property (or a layer that the object does not name) has
 * no id.
 */
export declare function decodeVectorTile(bytes: Uint8Array, promoteId?: string | Record<string, string>): Record<string, VTLayer>;
