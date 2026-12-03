import { type Proj, type Transform } from './geo.ts';
import { type MapStates } from './expr.ts';
import type { TileLayers } from './tile.ts';
import type { GeoJSONGeometry } from './host.ts';
/** A feature found by a query. It comes straight from the tile data, whether or not any style layer draws it. */
export interface QueriedFeature {
    /** The id of the source. */
    source: string;
    /** The layer of the vector tile. */
    sourceLayer: string;
    /** The id of the feature in its source, if it has one. */
    id?: number | string;
    /** The type of the geometry. */
    type: 'Point' | 'LineString' | 'Polygon';
    /** Not set by `querySource`. */
    layer?: string;
    /** The properties of the feature. */
    properties: Record<string, unknown>;
    /** The geometry as GeoJSON, in longitude and latitude. `querySource` sets it only with `geometry: true`. */
    geometry?: Exclude<GeoJSONGeometry, {
        type: 'GeometryCollection';
    }>;
}
export interface TileQuery {
    source: string;
    z: number;
    x: number;
    y: number;
    /** The URL is that of this ancestor (zoom, x and y), whose features are cut to the tile (see `standIn` in engine.ts). */
    cut?: [number, number, number];
    /**
     * The name of the projection of the map, in which the geometry of a feature is given back (Mercator without it).
     * `world` gives world positions, which the engine turns into lng/lat (a projection of `addProjection`, see `fromWorld`).
     */
    proj?: string;
    /** The zoom that the filters of `sets` see, when it is not `z`: the over-zoomed zoom of a tile past the source's `maxzoom`, as in MapLibre GL JS. */
    zoom?: number;
    /** Query position and tolerance in tile units (0..EXTENT). */
    px: number;
    py: number;
    radius: number;
    sourceLayers?: string[];
    filter?: unknown;
    geometry?: boolean;
    /** A rectangle in tile units to search, in place of the position. */
    box?: [number, number, number, number];
    /** Several questions in one pass: for each, a style layer's name, source layer, filters and tolerance in tile units. */
    sets?: QuerySet[];
}
/** A feature of a GeoJSON source as a tile gives it for a rectangle: `index` is its place in the data of the source. The engine removes it. */
export type FoundFeature = QueriedFeature & {
    index?: number;
    at?: string;
};
/**
 * A key for a feature that several tiles hold, so that a query gives the feature one time: for a GeoJSON feature its
 * place in the data, and for another feature its id. Two GeoJSON features with the same id are two results, as in
 * MapLibre GL JS. It is empty for a feature that has neither. It removes `index`.
 */
export declare function featureKey(f: FoundFeature): string;
export interface QuerySet {
    /**
     * A symbol layer: each feature gets `at`, the tile and the place of the feature in it, which the labels of the tile carry too
     * (`LabelSrc.at`). The places listed here are found without the test of their geometry: the label of a feature can lie far
     * from its line when it belongs to a road that comes in parts.
     */
    at?: number[];
    layer: string;
    sourceLayer?: string;
    filter?: unknown;
    also?: unknown;
    radius: number;
    /** A line layer: the rings of a polygon are drawn as lines, so a feature of a polygon is found near its rings only. */
    ring?: boolean;
    /** A circle layer: the first value is true when `circle-pitch-alignment` is `map`, the second when `circle-pitch-scale` is `map`. */
    pitch?: [boolean, boolean];
    /**
     * A circle or line layer whose size depends on the feature, which each feature is tested with at the zoom of the
     * map, as in MapLibre GL JS: for a circle `a` is `circle-radius` and `b` is `circle-stroke-width`; for a line (`line`)
     * `a` is `line-width` and `b` is `line-gap-width`, all in pixels. `scale` is the tile units of one pixel; without
     * it the set's `radius` is used. For a line `o` is `line-offset` in pixels: the line is tested where it is drawn,
     * moved to the right of its direction, as MapLibre GL JS does (`offsetLine`).
     */
    size?: {
        line?: boolean;
        a: unknown;
        b: unknown;
        o?: unknown;
        zoom: number;
        scale?: number;
    };
    /**
     * A circle or line layer whose size depends on the feature: the largest `circle-radius` and `circle-stroke-width`, or
     * `line-width`, `line-gap-width` and `line-offset` (without its sign), in pixels of its features in the data that the
     * map has, as MapLibre GL JS takes from each bucket (`getMaximumPaintValue`).
     */
    most?: number[];
    /**
     * A circle, fill, line or fill-extrusion layer with `*-translate`: how far it is drawn from its features, in pixels
     * of the screen at a pitch of 0 (`tileShift` turns it along the axes of the map, where the shaders and MapLibre GL JS
     * move the feature).
     */
    translate?: [number, number];
}
/**
 * How far a set is drawn from its features along the axes of the map, in pixels at the zoom of the map: `translate`
 * turned back by the bearing. MapLibre GL JS moves the query by this distance in tile units (`translatePosition`), so
 * on a pitched map the screen distance depends on the place.
 */
export declare const tileShift: (tr: Transform, s: QuerySet) => [number, number] | undefined;
/** The rectangle of a tile (in tile units) that a set is tested with: moved back by its shift in pixels, as MapLibre GL JS does. */
export declare const shiftBox: (box: number[], move: number[] | undefined, scale: number) => [number, number, number, number];
/**
 * How many pixels of the screen the tiles under a rectangle grow by for a set that is drawn moved: its shift, which on a
 * tilted map is longer near the bottom of the screen (as `pitchedCircles` grows a circle).
 */
export declare function moveReach(tr: Transform, box: number[], s: QuerySet): number;
/**
 * How far from its features a set draws in pixels of the screen, which the choice of tiles of a query grows by: its
 * `radius`, or for a size that depends only on the zoom its largest value. A size of a circle that depends on the
 * feature, or a width, gap or offset of a line that does, takes the largest value in `most`. Any other size keeps its `radius`.
 */
export declare function setReach(s: QuerySet): number;
/** The features of a query with `proj: 'world'`, with their geometry in lng/lat of the projection `P`. */
export declare function fromWorld(P: Proj, found: QueriedFeature[]): QueriedFeature[];
/**
 * How far from its geometry a feature is found, in pixels: for a circle the radius `a` and the stroke `b`; for a line
 * half of the width `a`, or of the gap `b` and two widths when there is a gap, as MapLibre GL JS draws it (with no
 * minimum, as in MapLibre GL JS).
 */
export declare const sizeOf: (line: boolean | undefined, a: number, b: number) => number;
/**
 * The boxes of the features of one source layer of a decoded tile: x0, y0, x1, y1 of each feature, in tile units. A
 * feature with no point has a box that nothing touches.
 */
export type TileBoxes = Record<string, {
    box: Float32Array; /** The geometry of the features that a question has read, by their place. */
    read: ({
        c: number[];
        ends: number[];
    } | undefined)[]; /** How many numbers `read` holds. */
    kept: number;
}>;
/**
 * Finds every feature in a vector tile at (or within `radius` of) a position, or in a box. With `boxes` (kept by the
 * caller with the decoded tile, and filled here at the first question for a source layer), a later question reads
 * only the features near it: the result is the same.
 */
/** `states` is the feature state of the source (by "sourceLayer|id"), which a size that uses `feature-state` reads. */
export declare function queryTile(data: Uint8Array | TileLayers, q: TileQuery, states?: MapStates['f'][string], boxes?: TileBoxes): FoundFeature[];
/**
 * True if a circle of a circle layer at the mercator position (mx, my) touches the rectangle of the screen, as MapLibre
 * GL JS tests it (`circleIntersection`), and as the circle shader draws it. `r` is the radius with the stroke in pixels.
 * With `circle-pitch-alignment: map` the circle lies on the ground, and the rectangle is taken onto the ground. With
 * `circle-pitch-scale: map` a circle far from the camera is smaller.
 */
export declare function circleTouches(tr: Transform, mx: number, my: number, box: number[], r: number, [onMap, scaled]: [boolean, boolean]): boolean;
/**
 * For a query on a tilted map: the rectangle grown by the farthest reach of the circles of the sets, and the sets
 * whose features `circleTouches` tests afterwards. Without pitch a circle is the same everywhere, and the tiles test
 * it with its radius.
 */
export declare function pitchedCircles(tr: Transform, box: number[], sets: QuerySet[]): {
    box: number[];
    circles: Set<QuerySet>;
    k: number;
} | null;
/**
 * The Mercator point (0 to 1) that a circle of the set `s` is drawn at on a tilted map: `circle-translate` moves its
 * center (mx, my) along the map before the projection, as the shader and MapLibre GL JS do.
 */
export declare function movedCenter(tr: Transform, s: QuerySet, mx: number, my: number): [number, number];
/**
 * The radius with the stroke in pixels that a circle layer draws a found feature with: the set's `radius`, or for a
 * size that depends on the feature, its size at the zoom of the map with its state in `states` (as `queryTile` evaluates it).
 */
export declare function circleRadius(s: QuerySet, f: QueriedFeature, states?: MapStates['f'][string]): number;
/** The positions of a geometry (in longitude and latitude) where a circle layer draws a circle. */
export declare function circleCenters(g: GeoJSONGeometry): number[][];
/**
 * The tiles of one source under a rectangle of the screen, each with the rectangle in its own units and the number of
 * tile units for one screen pixel. When the map is turned or tilted, the rectangle is the one around the four corners.
 */
export declare function tilesUnderBox(tr: Transform, box: number[], minzoom: number, maxzoom: number, /** The tiles are chosen under the rectangle grown by this many pixels. */ pad?: number): {
    z: number;
    x: number;
    y: number;
    box: [number, number, number, number];
    scale: number;
}[];
