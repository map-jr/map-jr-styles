import { type Proj, type TileMatrixSet } from './geo.ts';
/**
 * GeoJSON as a tile source. The data is projected once, then cut into tiles on demand with the same feature
 * interface the vector-tile decoder exposes, so everything downstream (styling, labels, queries) is shared.
 */
export declare const GEOJSON_PREFIX = "geojson://";
export declare const GEOJSON_LAYER = "_geojson";
interface Prepared {
    type: 1 | 2 | 3;
    id?: number | string;
    properties: Record<string, unknown>;
    /** Rings or lines as flat mercator coordinates in 0..1. */
    rings: Float64Array[];
    bbox: [number, number, number, number];
    /**
     * With `tolerance`: for each vertex of each ring, the squared distance that simplification needs to remove it, and
     * after the last vertex the length of the line or the area of the ring.
     */
    keep?: Float64Array[];
    /** For a line, made when a tile first needs `line-progress`: the distance along the full line at each vertex, as geojson-vt measures it. */
    dist?: Float64Array[];
    /** Made when a ring is first sliced: the bounding box of each run of `RUN` vertices, so a tile skips the runs outside it. */
    runs?: Float64Array[];
}
export interface SlicedFeature {
    type: number;
    id?: number | string;
    properties: Record<string, any>;
    /** The place of the feature in the data of the source at this zoom level. It is the same in every tile, so a query can tell that two tiles hold one feature. */
    index?: number;
    geometry(extent: number, coords: number[], ringEnds: number[]): number;
}
/** The options of a GeoJSON source that change its features: clusters of points, and which property is the id. */
export interface GeoJSONOptions {
    cluster?: boolean;
    clusterRadius?: number;
    clusterMaxZoom?: number;
    clusterMinPoints?: number;
    /** For each name: how to combine values (an operator or an expression with `accumulated`), and the value of one point. */
    clusterProperties?: Record<string, [unknown, unknown]>;
    /** The property that is the id. In the object form, MapLibre reads the name of the one layer of a GeoJSON source, `_geojsonTileLayer`. */
    promoteId?: string | Record<string, string>;
    /** Each feature's id is its index in the data, replacing any id (as in MapLibre). */
    generateId?: boolean;
    /** Only features that pass this filter are in the source. */
    filter?: unknown;
    /** How far past its edges a tile keeps the features, in pixels of a tile 512 pixels wide (MapLibre's `buffer`). */
    buffer?: number;
    /** How far a simplified line may stray from the data, in pixels of a tile 512 pixels wide (MapLibre's `tolerance`). */
    tolerance?: number;
    /** The name of the projection of the map (`projection.type`), in which the features are cut: Mercator without it. */
    projection?: string;
    /** For a projection of `addProjection`: its `definition` and tile grid, from which a tile worker makes it (projection-handler.ts). */
    crs?: {
        definition?: string;
        tileMatrixSet: TileMatrixSet;
    };
}
/**
 * Clusters of the points of a GeoJSON source, for each zoom level. The method is the one of the supercluster
 * library: from the largest zoom down, each point takes its neighbors within the radius into one cluster at their
 * weighted center. A cluster's id is the same wherever the index is made from the same data.
 */
export declare class ClusterIndex {
    /** levels[z] holds what a tile of zoom z shows; zooms above `maxZoom` show the points themselves. */
    private levels;
    private byId;
    readonly maxZoom: number;
    private total;
    private P;
    constructor(points: Prepared[], o: GeoJSONOptions, sourceMaxZoom: number);
    private feature;
    /** The clusters and single points for a zoom level, or null where the points themselves show. */
    at(z: number): Prepared[] | null;
    /** The zoom level at which a cluster divides. */
    expansionZoom(id: number): number;
    private toGeoJSON;
    /** The clusters and points that a cluster divides into. */
    children(id: number): {
        type: string;
        id: string | number | undefined;
        properties: Record<string, unknown>;
        geometry: {
            type: string;
            coordinates: number[];
        };
    }[];
    /** The points of a cluster. As in supercluster, the walk stops only when the result has exactly `limit` points, so -1, 0 and Infinity return all of them. */
    leaves(id: number, limit?: number, offset?: number): {
        type: string;
        id: string | number | undefined;
        properties: Record<string, unknown>;
        geometry: {
            type: string;
            coordinates: number[];
        };
    }[];
}
/** Features and, with `cluster`, the cluster index of a GeoJSON source. */
export interface PreparedSource {
    wraps?: boolean;
    features: Prepared[];
    clusters?: ClusterIndex;
    points?: Prepared[]; /** In tile units. */
    buffer?: number; /** In pixels of a tile 512 pixels wide. */
    tolerance?: number; /** No simplification at and above this zoom. */
    maxzoom?: number;
}
export declare function prepareSource(data: unknown, o?: GeoJSONOptions, sourceMaxZoom?: number): PreparedSource;
export declare function prepareGeoJSON(data: any, promoteId?: string, generateId?: boolean, P?: Proj): Prepared[];
/**
 * The features of the tile `to` (zoom, x and y), cut from those of its ancestor `from`, as MapLibre GL JS cuts the
 * nearest ancestor of a tile of a `sparse` source that the server does not have (`sliceVectorTileLayer`): scaled, moved
 * and clipped to the tile with a buffer of 128 tile units.
 */
export declare function cutLayers(layers: Record<string, {
    features: SlicedFeature[];
}>, from: number[], to: number[]): Record<string, {
    features: SlicedFeature[];
}>;
/** The features of one tile, clipped and in tile units. */
export declare function sliceGeoJSON(source: Prepared[] | PreparedSource, z: number, x: number, y: number, metrics?: boolean): Record<string, {
    features: SlicedFeature[];
}>;
export {};
