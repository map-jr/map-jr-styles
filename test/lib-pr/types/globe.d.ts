/**
 * The globe projection (#463): the maths that puts the map on a sphere. `Transform` (geo.ts) uses it when its field
 * `globe` holds this module and the projection draws a globe at the zoom of the map (`Transform.globeness`). The
 * engine imports it with the rest of the engine; the page loads it on demand, only for a map with a globe.
 *
 * The method follows the globe of MapLibre GL JS 6.17 (BSD-3-Clause): the radius of the sphere makes the scale at the
 * center that of Mercator at the same zoom, one matrix per frame takes the unit sphere to clip space, a plane through
 * the horizon hides the far side, and between zoom 11 and 12 the position mixes with the Mercator position in clip
 * space. The code is new.
 */
import { Transform, type TileID } from './geo.ts';
import { type Scene } from './gl.ts';
type V3 = [number, number, number];
/** A Mercator position (0..1) on the unit sphere: x to the east at longitude 90°, y to the north, z out at longitude 0. */
export declare function sphere(mx: number, my: number): V3;
/** What one frame needs: the matrix from the unit sphere to clip space, the camera (in radii), and the plane of the horizon. */
export interface GlobeFrame {
    m: number[];
    cam: V3;
    horizon: [number, number, number, number];
    radius: number;
}
/** The globe of a transform as it is now (kept until the camera or the size changes). */
export declare function frame(tr: Transform): GlobeFrame;
/**
 * A Mercator position to screen pixels and the distance along the view, mixed with the Mercator position `flat`
 * ([x, y, depth] in pixels) by `globeness` in clip space, as the shader does.
 */
export declare function toScreen(tr: Transform, mx: number, my: number, metres: number, flat: [number, number, number]): [number, number, number];
/** The side of the horizon of a Mercator position, in radii: negative where the horizon hides it. */
export declare function side(tr: Transform, mx: number, my: number, h?: [number, number, number, number]): number;
/** Whether the horizon hides a Mercator position (with a margin of `slack` radii). */
export declare const hidden: (tr: Transform, mx: number, my: number, slack?: number) => boolean;
/**
 * The bounds of what the globe shows [west, south, east, north], as MapLibre GL JS gives them: points along the
 * edges of the screen (a point off the globe gives the nearest point of the horizon, so the visible edge of the globe
 * is in), measured from the center; a pole in view makes the bounds reach it, with all longitudes. With `box` (left,
 * top, right, bottom in pixels) the bounds are those of that rectangle of the screen, for the tiles of a query (#2446).
 */
export declare function bounds(tr: Transform, [x0, y0, x1, y1]?: [number, number, number, number]): [number, number, number, number];
/** The rays of the screen as a 3×3 matrix (columns): the ray through screen pixels x, y is `rays · (x, y, 1)`, not of unit length. */
export declare function rays(tr: Transform): number[];
/** Screen pixels to the Mercator position of the globe there; off the globe, the nearest point of the horizon (as in MapLibre). */
export declare function toMerc(tr: Transform, px: number, py: number, metres?: number): [number, number];
/** Screen pixels to the position on the globe there, with the latitude up to ±90° (as MapLibre's unprojectScreenPoint). */
export declare function toLngLat(tr: Transform, px: number, py: number, metres?: number): [number, number];
/**
 * Turns the globe so that the place lng, lat comes under the screen point (a drag, or a zoom around the pointer).
 * A few steps of a fixed-point iteration: each step moves the center by the angle between where the place is and
 * where it should be. A change of latitude changes the zoom so that the planet keeps its size (MapLibre's
 * `getZoomAdjustment`), when `keepSize` is set.
 */
export declare function turnTo(tr: Transform, lng: number, lat: number, px: number, py: number, keepSize?: boolean): void;
/**
 * One step of a drag on the globe, from the pointer at (x0, y0) to (x1, y1), as MapLibre GL JS 6.17 does it
 * (`versorSetLocationAtPoint`): the globe turns by the shortest rotation that takes the place aimed at under the old
 * pointer to the new pointer, and the bearing stays. Near a pole the pointer turns the globe like a dial around the
 * pole, so the drag stays smooth there. The zoom changes with the latitude, so that the planet keeps its size.
 */
export declare function drag(tr: Transform, x0: number, y0: number, x1: number, y1: number): void;
/**
 * The fit `fit` of `fitBox` of geo.ts (the center and zoom of the box in Mercator) on the globe, as MapLibre GL JS 6.17
 * fits it (`GlobeCameraHelper.cameraForBoxAndBearing`, #2776): the center stays, and the zoom changes so that the
 * corners and the middles of the sides of the box on the sphere, at a pitch of 0, come inside the padding `shift` of
 * the fit, each by the scale of `solveVectorScale`. A map that draws Mercator now keeps the fit in Mercator, as in
 * MapLibre GL JS. (`pad` and `offset` are those of `fitBox`, which the globe does not read.)
 */
export declare function fit(tr: Transform, [w, s, e, n]: number[], fit: {
    center: {
        lng: number;
        lat: number;
    };
    zoom: number;
}, _pad: number[], shift: number[], maxZoom: number, bearing?: number, _offset?: number[]): {
    center: {
        lng: number;
        lat: number;
    };
    zoom: number;
};
export declare function covering(tr: Transform, minzoom: number, maxzoom: number, tileSize: number, round: boolean, cap?: number): TileID[];
/** The position of a tile in Mercator units, for the shader: x and y of its corner and the size of a tile unit. */
export declare const tileMerc: (id: TileID) => [number, number, number, number];
/**
 * The globe (#463): the variant of a map-space program that is compiled with `#define GLOBE` puts tile units on the
 * unit sphere (u_tileMerc: the corner of the tile in Mercator units and the size of a tile unit), takes them to clip
 * space with u_globe, and mixes that with the Mercator position of u_matrix by u_globeness (between zoom 11 and 12).
 * z becomes the side of the plane of the horizon (u_horizon), so that the GPU clips away the far side of the globe.
 * The y values -32768 and 32767 are the poles (see subdivide.ts). The method follows MapLibre GL JS (BSD-3-Clause).
 * Without `GLOBE` the programs are exactly those of a Mercator map. The text is here, in the part of the globe that
 * loads on demand, and the renderer puts it in the place of `GLOBE_GLSL` in `VS_COMMON` (gl.ts) when it links a program
 * for the globe.
 */
export declare const GLOBE_GLSL: string;
export declare const HALO: [string, string];
/**
 * The direction to the sun for `HALO`, in the space of the unit sphere with the rays of the screen (`rays`; the ray
 * through x, y is A x + B y + C). `az` and `polar` are those of the light in degrees, and `onMap` is true for a light
 * with the anchor `map`.
 */
export declare function haloSun(tr: Transform, rays: number[], az: number, polar: number, onMap: boolean): number[];
/**
 * The grid that raster, hillshade and background tiles are drawn on with the globe, in tile units: 32 cells a side,
 * and a row of triangles to each pole (y -32768 and 32767). The indices of the inner cells come first (`main`). Then
 * come the triangles at the border, `side` indices for each side (north, east, south, west) and each `SEAM` (0 to 5),
 * all four sides of seam 0 first. The triangles of the rows to the poles come last, `pole` indices each.
 *
 * A tile next to a tile of a lower zoom takes the triangles of that side with the seam d: its points on the border
 * move to every 2^d-th point, so that they are the points of the larger tile. Without that, the edge of the larger tile
 * passes between the points of the smaller one, a little away from them on the sphere, and the page shows through
 * the gap (T-junctions, #2558).
 */
export declare function globeMesh(gl: WebGL2RenderingContext): {
    vao: WebGLVertexArrayObject;
    main: number;
    side: number;
    pole: number;
};
/** The highest seam of `globeMesh`: the grid has 32 = 2^5 cells a side. A neighbor more levels lower is rare. */
export declare const SEAM = 5;
/**
 * The seam of each side of a tile (north, east, south, west) for `globeMesh`: the number of levels by which the tile
 * across that side is lower, when one of `keys` (`z/x/y`) is that tile, and 0 otherwise. A tile that also contains
 * this one (a parent that stands in below it) is not a neighbor.
 */
export declare function seams({ z, x, y }: TileID, keys: Set<string>): number[];
/**
 * While a switch to the globe waits: asks for the tiles that the globe will draw, with the cut, and switches when
 * they are there (or after a second, so that a slow or failed tile does not keep the map flat). Returns whether the
 * map has switched. It runs as a method of the engine (src/engine.ts), as the functions of the queries do
 * (src/engine-query.ts): the engine calls it once this part has loaded (#2596).
 */
export declare function holdGlobe(this: any, wanted: Set<string>, frameNo: number): boolean;
/**
 * The atmosphere around the globe, over the layers, as MapLibre GL JS's drawAtmosphere does: only for a style with a
 * `sky`. The blend is atmosphere-blend times the change to the globe, and it fades out as the camera comes within ten
 * heights of the atmosphere (100 km) of the ground. The sun comes from the position of `light`: with the anchor
 * `map` it stays over one place of the globe, with `viewport` (the default) it turns with the view.
 */
export declare function drawHalo(this: any, s: Scene): void;
/**
 * Draws a tile on the grid of the globe, with the rows to the poles for a tile at the edge of the world. An image
 * source (`poles` false) ends at its corners, as in MapLibre GL JS: a row to the pole would stretch its edge there.
 * `keys` (`z/x/y`) are the tiles of the layer: a side next to a lower one of them meets its points (`seams` in globe.ts).
 * `overlap` draws the triangles of the rows to the poles past the sides of the tile too (see globeMesh), only for an
 * opaque layer: a semi-transparent one would be drawn twice there.
 */
export declare function drawGrid(this: any, id: TileID, keys: Set<string>, poles?: boolean, overlap?: boolean): void;
export {};
