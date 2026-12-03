import { type Proj, type ProjectionCRS } from './geo.ts';
/**
 * The projection of a CRS. World x and y are the coordinates of the CRS from the origin of the tile grid, in widths of
 * tile 0/0/0, with y down; the world does not repeat. As `CRSWorldCoordinateHelper` of MapLibre GL JS 6: a world
 * position where the converter has no inverse (past the edge of the CRS) gives the nearest position inside the world
 * square that has one, or the last one on the line to the center of the square.
 */
export declare function crsProj({ name, projection: f, tileMatrixSet: t, definition }: ProjectionCRS): Proj;
