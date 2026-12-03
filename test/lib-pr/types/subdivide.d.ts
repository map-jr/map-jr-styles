import { type Batch, type GLBatch, type Geom, type GlobeBuild, type GlobeCut } from './tile.ts';
/** The y values that stand for the poles. No other vertex of a cut fill has them: the cut keeps fills inside the tile. */
export declare const NORTH_POLE = -32768, SOUTH_POLE = 32767;
/**
 * Appends the points of a line to `out`, with a point added where it crosses a line of the grid. `closed`: the line is
 * a ring, and the last point connects to the first, which is repeated at the end.
 */
export declare function cutLine(c: ArrayLike<number>, start: number, end: number, grid: number, out: number[], closed?: boolean): void;
/**
 * Cuts the polygons of a fill for the globe. `features` has for each feature its polygons as earcut takes them (the flat
 * coordinates of the rings, and the offsets of the holes). Returns the vertices and triangles of all features, with the
 * first vertex of each feature, and for a tile at a pole the triangles from the border of the tile to the pole. The
 * parts of a polygon outside the tile are left out: on a globe the buffer of a tile would lie over the next tile.
 */
export declare function cutFill(features: {
    coords: ArrayLike<number>;
    holes: number[];
}[][], build: GlobeBuild): {
    pos: number[];
    idx: number[];
    featStarts: number[];
};
/** The rings of a geometry with a point added where they cross a line of the grid. `closed`: each ring is a polygon ring. */
export declare function cutRings(g: Geom, { grid, cutLine }: GlobeCut, closed: boolean): Geom;
/**
 * A fill for the globe: the triangles of the cut, and the edges for smoothing and outlines from the rings with the
 * points of the grid added (they keep the edges of the polygon, not those of the cut). (It is in this part, and not in
 * tile.ts, because only a map that can show the globe needs it; #2596.)
 */
export declare function globeFill(b: Batch, globe: GlobeCut): GLBatch | null;
