/**
 * Flat projections that the map draws from Mercator tiles on the client (a prototype): Equal Earth and equirectangular.
 * A map with such a projection uses the path of the globe (#463). `Transform.globe` holds the result of `of`, which has
 * the functions of globe.ts that differ on a plane, and the renderer compiles the map-space programs with the GLSL of
 * `of` in the place of `GLOBE_GLSL`. The tiles are cut along a grid as the tiles of a globe are (subdivide.ts), and the
 * grid of the image tiles, its seams and the rows to the poles are those of globe.ts. The code loads on demand as the
 * part `reproject`, only for a map with one of these projections.
 *
 * The central meridian is the longitude of the center of the view, so north is up at the center and a pan to the east
 * or west turns the world inside its outline, as a globe turns. The scale is that of the globe: a radius of the
 * sphere is as many pixels as at the center of a Mercator map of the same zoom. Between zoom 4 and 8 (by default) the position
 * mixes with the Mercator position in clip space, as on the globe. The plane has x to the east and y to the north, in
 * radii of the sphere.
 *
 * A tile that the meridian opposite the center crosses is drawn twice, a world apart (`TileID.w`), and the GPU clips
 * each copy at that meridian: clip-space z is the longitude from the central meridian in half turns.
 *
 * The formulas of Equal Earth are those of Šavrič, Patterson and Jenny (2018). The code is new.
 */
import { type Flat, type ProjectionConverter, type TileID, type Transform } from './geo.ts';
export * from './flat-of.ts';
import type { ResolvedStyle } from './resolve.ts';
type V2 = [number, number];
export declare const PROJECTIONS: Record<string, Flat>;
/**
 * Makes in an engine worker the projection `flat` of the style that the page sent (see `flatOf`) with the projection
 * handler of the workers (projection-handler.ts). It throws when it cannot: the engine then moves to the main thread
 * (worker.ts).
 */
export declare function flatIn({ name, pre, glsl, d }: NonNullable<ResolvedStyle['flat']>, handler: ((definition: string) => ProjectionConverter) | null): void;
/**
 * The longitude and latitude in radians of the point x, y of the plane: outside the outline of the world, a point of its
 * edge. A projection of `addProjection` has its own inverse (`i`), and the built-in ones use Newton's method on `P.f`.
 */
export declare function inverse(P: Flat, x: number, y: number): V2;
/**
 * Whether the GLSL of the projection `P` of `addProjection` (named `projection`) does not compile in `gl`, the context
 * of the map, as the renderer would compile it: then it gives `emit` the error, with the log of the compiler. A lost
 * context compiles nothing, and counts as a success.
 */
export declare function glslError(gl: WebGL2RenderingContext, P: Flat, projection: string, emit: (e: {
    type: 'error';
    flat: string;
    message: string;
}) => void): boolean;
/** What one frame needs: see `GlobeFrame` of globe.ts. `horizon` has the central meridian in radians and the near plane of buildings in pixels. */
interface Frame {
    m: number[];
    cam: [number, number, number];
    horizon: [number, number, number, number];
    radius: number;
}
/** A camera of a fit: the center and the zoom. */
type Fit = {
    center: {
        lng: number;
        lat: number;
    };
    zoom: number;
};
/**
 * The fit `fit` of `fitBox` of geo.ts (with the same arguments) in a flat projection, where the box is not a rectangle
 * of Mercator (#2776): the zoom and the center move until points along the edges of the box, as the map draws them at
 * a pitch of 0, fill the area inside `pad`, with their middle where the fit in Mercator puts the middle of the box.
 */
declare function fit(tr: Transform, [w, s, e, n]: number[], fit: Fit, pad: number[], shift: number[], maxZoom: number, bearing?: number, [ox, oy]?: number[]): Fit;
/**
 * The functions of globe.ts for the flat projection of the name `name` (a key of `PROJECTIONS`), for one map. A
 * projection of `addProjection` without a tile grid comes as `P` (`flats` of geo.ts, which the caller reads).
 */
export declare function of(name: string, P?: Flat): {
    frame: (tr: Transform) => Frame;
    toScreen: (tr: Transform, mx: number, my: number, meters: number, flat: [number, number, number]) => [number, number, number];
    toLngLat: (tr: Transform, px: number, py: number, meters?: number) => V2;
    toMerc: (tr: Transform, px: number, py: number, meters?: number) => V2;
    turnTo: (tr: Transform, lng: number, lat: number, px: number, py: number, keep?: boolean) => void;
    drag: (tr: Transform, x0: number, y0: number, x1: number, y1: number) => void;
    bounds: (tr: Transform, [x0, y0, x1, y1]?: [number, number, number, number]) => [number, number, number, number];
    covering: (tr: Transform, minzoom: number, maxzoom: number, tileSize: number, round: boolean, cap?: number) => TileID[];
    stretch: (tr: Transform, mx: number, my: number) => number[];
    fit: typeof fit;
    GLOBE_GLSL: string;
    /** A plane has no far side. */
    side: () => number;
    hidden: () => boolean;
    /** A plane has no atmosphere: the rays of the screen are not used. */
    rays: () => number[];
};
