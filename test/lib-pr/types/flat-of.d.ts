import { type Flat, type FlatProjection } from './geo.ts';
/**
 * The flat projection of a projection of `addProjection` without a tile grid (see `Flat` of geo.ts), on the page
 * (crs-page.ts) and in an engine worker (`flatIn`). A point where `inverse` has no answer (null, a value that is not finite or past the world, one that
 * `forward` does not take back to the point, or an error) gives the last point that has one on the line to the image of
 * 0, 0, as for a CRS: outside the outline of the world, a point of its edge. The GLSL of `glsl` (degrees to meters) is
 * the function `mjProject` before `flatOf`.
 */
export declare function flatOf({ projection: f, glsl, definition }: FlatProjection): Flat;
