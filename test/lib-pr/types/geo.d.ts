export declare const EXTENT = 4096;
export declare const TILE_SIZE = 512;
/** The circumference of the earth in meters, from the mean radius that MapLibre GL JS uses (6,371,008.8 m) for camera
 * heights, terrain and the scale bar. Tile coordinates use the EPSG:3857 radius instead (`src/resolve.ts`). */
export declare const EARTH_CIRCUMFERENCE: number;
/** The highest pitch that the camera takes (degrees), as in MapLibre GL JS. Above 90 the camera looks up. */
export declare const MAX_PITCH = 180;
/**
 * The change of zoom that keeps the size of the globe on the screen when the center moves from one latitude to
 * another (MapLibre's `getZoomAdjustment`). Past 85.05° the size of the globe stays that of 85.05°.
 */
export declare const keepSize: (from: number, to: number) => number;
/** 2D affine matrix in CSS `matrix(a b c d e f)` order: x' = a*x + c*y + e, y' = b*x + d*y + f. */
export type Mat = [number, number, number, number, number, number];
/**
 * A position: `[lng, lat]` or an object. The array is `readonly number[]` and not a pair, because TypeScript gives an
 * array that is declared apart from its use (`const NYC = [-74, 40.7]`) the type `number[]`.
 */
export type LngLatLike = readonly number[] | {
    lng: number;
    lat: number;
} | {
    lon: number;
    lat: number;
};
export interface TileID {
    z: number;
    x: number;
    y: number;
    w: number;
    key: string;
}
/** The order of MapLibre GL JS for the tiles of a source in which symbols are placed and drawn: the deepest level first, then world copy, x and y (#2511). */
export declare const tileOrder: (a: {
    id: TileID;
    tile: {
        z?: number;
    };
}, b: typeof a) => number;
/** With 3D terrain, heights are kept on the CPU as one grid of this many samples a side per elevation tile. */
export declare const HEIGHT_GRID = 256;
/**
 * Ground height in meters at a mercator position, from height grids keyed "z/x/y": the deepest one at or above
 * zoom `from` that covers the point, or `unknown` if there is none.
 */
export declare function groundHeight(grids: Map<string, Float32Array>, mx: number, my: number, from: number, to?: number, unknown?: number): number;
/** Call this after a grid is added to or removed from `grids`: what groundHeight remembers about them is then out of date. */
export declare function heightsChanged(grids: Map<string, Float32Array>): void;
export declare const mercX: (lng: number) => number;
export declare const mercY: (lat: number) => number;
export declare const lngFromMerc: (x: number) => number;
/** The default vertical field of view in radians (36.87 degrees, as in MapLibre GL JS). */
export declare const FOV = 0.6435011087932844;
export declare const latFromMerc: (y: number) => number;
/**
 * The projection of a map: how a position turns into world coordinates, in which tile 0/0/0 is the square 0..1 with y
 * down, and back. Each map has its own (`Transform.proj`), and the tile workers take it by `name` with the options of a
 * GeoJSON source. A projection that a page registers (`addProjection` of MapLibre GL JS) can be one more of these.
 */
export interface Proj {
    /** The name, as in `projection.type` of the style. */
    name: string;
    x(lng: number, lat: number): number;
    y(lng: number, lat: number): number;
    lng(x: number, y: number): number;
    lat(x: number, y: number): number;
    /** Meters in one world unit at the latitude `lat`. */
    m(lat: number): number;
    /** The latitude of the top edge of the world square. */
    maxLat: number;
    /** Whether the world repeats east and west, so that copies of the world are drawn beside it. */
    wraps: boolean;
    /** For a projection of `addProjection`: its `definition` and its tile grid, which the tile workers and `{bbox}` take. */
    c?: {
        definition?: string;
        tileMatrixSet: TileMatrixSet;
    };
}
export declare const MERCATOR: Proj;
/**
 * The built-in projection `identity` of MapLibre GL JS 6: x is the longitude and y the latitude, tile 0/0/0 spans
 * -90..90 on both axes, its units count as meters, and the world does not repeat.
 */
export declare const IDENTITY: Proj;
/**
 * The projections by name: `identity`, and those that the page registers with `addProjection` (in a tile worker, those
 * that it built with the projection handler; see projection-handler.ts). The registry is the same for every map of the
 * page, as in MapLibre GL JS.
 */
export declare const projections: Map<unknown, Proj>;
/** The projection of the name `type` of a style (Mercator for every other name, and for the globe, which draws Mercator past zoom 12). */
export declare const projectionOf: (type: unknown) => Proj;
/** A converter of a coordinate reference system, as proj4 makes one: `forward([lng, lat])` gives [x, y] in the units of the CRS, and `inverse` goes back. */
export interface ProjectionConverter {
    forward(position: number[]): number[];
    inverse(position: number[]): number[];
}
/** The square tile grid of a CRS: the top-left corner of tile 0/0/0 (`origin`, in the units of the CRS) and its width (`extentAtZoom0`). */
export interface TileMatrixSet {
    /** The top-left corner of tile 0/0/0, [x, y] in the units of the CRS. */
    origin: number[];
    /** The width of tile 0/0/0 in the units of the CRS. Each zoom level splits each tile in four. */
    extentAtZoom0: number;
}
/** A coordinate reference system for `addProjection`, as in MapLibre GL JS 6. */
export interface ProjectionCRS {
    /** The name, with a colon (`EPSG:3413`), as `projection.type` of the style gives it. */
    name: string;
    /** The converter between lng/lat and the coordinates of the CRS. */
    projection: ProjectionConverter;
    /** The tile grid of the tiles of the map, in the coordinates of the CRS. */
    tileMatrixSet: TileMatrixSet;
    /** The text that the projection handler of the tile workers turns into a converter, for GeoJSON sources (`importScriptInWorkers`). */
    definition?: string;
}
/**
 * A projection of the world for `addProjection` that has no tile grid: the map draws Mercator tiles in it, as it draws
 * `equal-earth`. MapLibre GL JS does not have this form.
 */
export interface FlatProjection {
    /** The name, with a colon (`ESRI:54009`, `custom:mollweide`), as `projection.type` of the style gives it. */
    name: string;
    /**
     * The converter between lng/lat (degrees) and x, y in meters on a sphere of radius 6,371,008.8 m, y to the north, as
     * proj4('EPSG:4326', definition) gives. The map calls `forward` with the longitude from its central meridian, from
     * -180 to 180, so the projection is centered on longitude 0. `inverse` gives null past the edge of the world.
     */
    projection: ProjectionConverter;
    /**
     * The body of `forward` in GLSL ES 3.00: it reads the floats `lng` and `lat` (degrees) and returns a `vec2` with the
     * same x and y as `forward`.
     */
    glsl: string;
    /**
     * The text from which the projection handler of the workers makes the same converter
     * (`self.setProjectionHandler()` in a script of `importScriptInWorkers`). With it, the map can render in a worker;
     * without it, the map renders on the main thread.
     */
    definition?: string;
}
/** Padding in CSS pixels: one number for all sides, or some of the sides. */
export type PaddingInput = number | Partial<Record<'top' | 'right' | 'bottom' | 'left', number>>;
/**
 * The center and zoom that fit the box [west, south, east, north] into a view of `width` by `height` pixels, less
 * `pad` ([top, right, bottom, left]) on each side, as `cameraForBoxAndBearing` of MapLibre GL JS 6.17 does in Mercator.
 * The box is turned by `bearing` (degrees) before it is fitted. `shift` is the part of the padding that moves the
 * center, and `offset` ([x, y] in CSS pixels at the end) moves it further.
 */
export declare function fitBox([w, s, e, n]: number[], width: number, height: number, pad: number[], shift: number[], maxZoom: number, bearing?: number, [ox, oy]?: [number, number], P?: Proj): {
    center: {
        lng: number;
        lat: number;
    };
    zoom: number;
};
/** `PaddingInput` as [top, right, bottom, left]. */
export declare const sides: (p?: PaddingInput) => number[];
export declare function toLngLat(v: LngLatLike): [number, number];
export declare const clamp: (v: number, a: number, b: number) => number;
/** Whether two tiles cover some of the same ground: one is the other, or contains it. */
export declare const touches: (a: TileID, b: TileID) => boolean;
/**
 * The name of the projection `type` of a style when it is a flat projection that the map draws from Mercator tiles
 * (reproject.ts), which uses the path of the globe. An `interpolate` on `zoom` between such a name and `mercator` has
 * that name, and its stops say where the map turns into Mercator (see `globeStops`).
 */
export declare const flatName: (type: unknown) => string | undefined;
/**
 * A flat projection. `f` takes the longitude from the central meridian `l` and the latitude `p`, in radians, to x and
 * y on the plane in radii. `glsl` is the body of the same function in GLSL: it reads the floats `l` and `p` and returns
 * a vec2. A projection of `addProjection` that reprojects Mercator tiles (see `flatOf` of reproject.ts) also has the inverse
 * `i` (x and y in radii to `l` and `p`), the GLSL `pre` that comes before that body, and its `definition` `d`.
 */
export interface Flat {
    f(l: number, p: number): number[];
    glsl: string;
    i?(x: number, y: number): [number, number];
    pre?: string;
    d?: string;
}
/**
 * The projections of `addProjection` without a `tileMatrixSet`, which the map draws from Mercator tiles, by name: on the
 * page those that crs-page.ts has checked, and in an engine worker those that it made from their `definition` with the
 * projection handler (`flatIn` of reproject.ts). The built-in ones are `PROJECTIONS` of reproject.ts.
 */
export declare const flats: Map<unknown, Flat>;
/**
 * The y of the latitude `lat` (degrees) on the plane of the flat projection `name` (see `flatName`), in radii of the
 * sphere: the formula of `PROJECTIONS` of reproject.ts at the central meridian, here so that `constrain` has it before
 * that part has loaded.
 */
export declare const flatY: (name: string, lat: number) => number;
/**
 * How much of a globe the projection `type` of a style draws, as stops [zoom, globeness, ...] (1 is the globe, 0 is
 * Mercator), or null for Mercator. `globe` turns into Mercator between zoom 11 and 12, as in MapLibre GL JS. The flat
 * projections `equal-earth` and `equirectangular` turn into Mercator between zoom 4 and 8, as
 * `['interpolate', ['linear'], ['zoom'], 4, name, 8, 'mercator']` does, because their shape differs more from
 * Mercator than the globe's does at zoom 11 (#2771). An `interpolate` on `zoom` between the names gives its stops;
 * another expression gives the stops of `globe`.
 */
export declare function globeStops(type: unknown): number[] | null;
/**
 * Camera state plus the pure maths that turns it into screen positions.
 * No DOM access: the same class runs in the browser, a worker and on the server.
 */
export declare class Transform {
    width: number;
    height: number;
    lng: number;
    lat: number;
    zoom: number;
    bearing: number;
    /** Camera tilt in degrees: 0 looks straight down. */
    pitch: number;
    /** The turn of the camera about its line of sight in degrees (`roll`, as in MapLibre GL JS): the picture turns the other way about the map center on the screen. */
    roll: number;
    minZoom: number;
    maxZoom: number;
    maxPitch: number;
    minPitch: number;
    /**
     * Space at the edges (top, right, bottom, left, in pixels) covered by other things, such as a side panel. The map
     * center, and the point the camera looks at, sit in the middle of what is left.
     */
    padding: [number, number, number, number];
    /** Where on screen the map center is drawn. */
    get cx(): number;
    get cy(): number;
    /** If set, the view is kept inside this box: west, south, east, north. */
    maxBounds: [number, number, number, number] | null;
    /**
     * Whether copies of the world are drawn beside it (`renderWorldCopies`). Without them, as in MapLibre GL JS, the view
     * stays inside -180..180 as if that were `maxBounds`, tiles of other copies are left out, and `project` does not wrap.
     */
    worldCopies: boolean;
    /** Whether copies of the world are drawn: `worldCopies`, in a projection whose world repeats. */
    get copies(): boolean;
    /** The projection (see `Proj`). */
    proj: Proj;
    /** The world position of the map center (see `Proj`). */
    get mx(): number;
    get my(): number;
    /** Raster tiles are filtered anisotropically when the pitch is above this many degrees (`setAnisotropicFilterPitch`). */
    aniso: number;
    /**
     * With 3D terrain: the height of the ground at the map center, in (exaggerated) meters. The camera looks at that
     * point rather than at sea level, so it rides over mountains instead of ending up inside them.
     */
    elevation: number;
    /**
     * The height of the ground above the map center in pixels without 3D terrain: 0, or below the center when the
     * center has a height of its own (`setCenterElevation`), since the ground is then at sea level.
     */
    get flatZ(): number;
    /**
     * A plane `z` pixels above the map center, kept at least 1% of the camera distance above or below the camera. A camera
     * in the plane (at a pitch of 90 on the ground) sees it as a line, and every pixel would map to one point.
     */
    private apart;
    /** With 3D terrain: (exaggerated) ground height in meters at a mercator position, used to lift labels onto the surface. */
    heightAt?: (mx: number, my: number) => number;
    /** With 3D terrain: the lowest and highest ground in view, in the same meters. Tile selection covers both extremes. */
    groundRange?: [number, number];
    /** With 3D terrain: the lowest ground of the elevation tile under the center, in the same meters (see `farZ`). */
    lowUnder?: number;
    /** The globe (globe.ts) once it has loaded, and the stops of the projection (see `globeStops`). */
    globe?: typeof import('./globe.ts') & {
        /** In a flat projection (reproject.ts): the shape of the plane at a Mercator position, for symbols on the ground (`groundSteps` of placement.ts). */
        stretch?(tr: Transform, mx: number, my: number): number[];
    };
    globeStops: number[] | null;
    /** The name of the flat projection of the style (`flatName`), which `constrain` keeps in view. */
    flat?: string;
    /** How much of a globe is drawn at this zoom: 1 is the globe, 0 is Mercator (and always 0 until globe.ts has loaded). */
    get globeness(): number;
    get worldSize(): number;
    private get angle();
    /** The angle on the screen, in degrees, by which the map is turned with the bearing and the roll at a pitch of 0. */
    get turn(): number;
    /** Screen pixels from the map center turned by the roll (`back` turns them back): the roll turns the picture about the map center. */
    rolled(x: number, y: number, back?: boolean): [number, number];
    set(center: LngLatLike | undefined, zoom?: number, bearing?: number, pitch?: number, roll?: number): void;
    /** The lowest zoom: `minZoom`, or the zoom at which the world is as tall as the view (not on a globe, which can be smaller than the view). */
    get zoomFloor(): number;
    /** Keeps the view on the map, and inside `maxBounds` if there are any (as MapLibre GL JS does). */
    /** A function that replaces this constraint (`setTransformConstrain` of the compat entry). */
    customConstrain?: ((tr: Transform) => void) | null;
    constrain(keepZoom?: boolean): void;
    /** The vertical field of view in radians: 36.87 degrees by default, as in MapLibre GL JS (`setVerticalFieldOfView` of the compat entry). */
    fov: number;
    /** Distance from the camera to the map center in pixels, from the vertical field of view. */
    get cameraDistance(): number;
    /** Pixels per meter of height at the map center. */
    get pixelsPerMetre(): number;
    /**
     * The camera model, shared by every projection below. A point (dx, dy) pixels from the center on the map plane
     * (and z pixels above the height of the ground at the center) is rotated by the bearing, tilted by the pitch, seen in perspective from
     * `cameraDistance` away, then turned by the roll about the map center on the screen. With no pitch this reduces to the plain 2D rotation.
     */
    private view;
    /**
     * The pixels from the map center up to the horizon on the screen, as MapLibre GL JS draws it (`getMercatorHorizon`):
     * a little below the true horizon, so that the ground ends at a finite distance.
     */
    horizon(): number;
    /**
     * Above a pitch of 90, when the camera is below the plane `z` pixels above the map center: the pixels from the map
     * center down to the screen line above which the camera sees that plane from below. It mirrors `horizon` at 180 less
     * the pitch, so that the ground ends a little before the line where the view rays turn upward. Otherwise null: the
     * camera is above the plane and sees it below `horizon`.
     */
    underside(z?: number): number | null;
    /**
     * How much larger a thing at the mercator position is drawn than the same thing at the map center: the camera
     * distance over the depth of the point (MapLibre's `cameraToCenterDistance / signedDistanceFromCamera`).
     */
    perspectiveAt(mx: number, my: number): number;
    /** Mercator [0..1] coordinates to screen pixels (on the ground surface, with 3D terrain). */
    mercToScreen(mx: number, my: number): [number, number];
    /**
     * Screen pixels to the mercator position on the ground under them (`z` pixels above the height of the map center).
     * With `exact`, the point is where the view ray meets that plane, as in MapLibre GL JS: above the horizon it is
     * behind the camera. Without it, the point is kept on the ground in view (see below), for the tile cover and the bounds.
     */
    screenToMerc(px: number, py: number, z?: number, exact?: boolean): [number, number];
    /**
     * Screen pixels to the mercator position of the ground actually seen there: with 3D terrain, the nearest point
     * of the surface along the view ray.
     */
    screenToGround(px: number, py: number): [number, number];
    /** The height in metres of the ground seen at screen pixels, with 3D terrain (see `screenToGround`). */
    private groundHeight;
    /** With 3D terrain: whether the ground hides a point on the surface (a label behind a ridge, say) from the camera. */
    occluded(mx: number, my: number): boolean;
    /** The screen's corners on the ground: one quad on flat ground, two (lowest and highest ground in view) with 3D terrain. */
    private footprints;
    /**
     * The corners of the screen. With a roll, the horizon (or the line of `underside` for the plane `z`) crosses the
     * screen at a slant: the area is then the screen less the part beyond that line, with up to five corners.
     */
    private screenArea;
    /** A point in a tile (tile units, optional height in meters) to screen pixels. */
    /**
     * Tile units to screen pixels. The third value is the distance from the camera, in pixels along the view direction.
     * With `out`, the result is written into it and it is returned (on the globe, a new array is still made).
     */
    projectTile(id: TileID, x: number, y: number, metres?: number, out?: [number, number, number]): [number, number, number];
    /** The distances of the near and the far plane from the camera, in pixels (the w of a point in clip space). */
    depthRange(): [number, number];
    /** The pixels from the map center up to the farthest corner of the screen, along the up of the camera (`cy` without a roll). */
    private get up();
    /**
     * The near and far distances of MapLibre GL JS's fog (its fog matrix): the near one is the camera's distance to sea
     * level along the view, and the far one is its far plane (`farZ`).
     */
    fogRange(): [number, number];
    /**
     * MapLibre GL JS's far plane (_calculateNearFarZ). It is worked out for the lowest of the ground under the center, the
     * lowest ground of the elevation tile there (`lowUnder`) and a plane 100 m below the camera, so at a high pitch the
     * ground reaches a little above the horizon line.
     */
    farZ(): number;
    /**
     * The pixels from the map center up to where flat ground at the center's height meets MapLibre GL JS's far plane
     * (`farZ`), which is where it stops drawing the ground; at least `horizon`.
     */
    groundTop(): number;
    /** Tile units (x, y) and meters (z) to clip space, as a column-major 4x4 matrix for the GPU. */
    tileMatrix4(id: TileID): Float32Array;
    /** A world position (see `Proj`) as [lng, lat]. */
    toLngLat(x: number, y: number): [number, number];
    project(lng: number, lat: number): [number, number];
    /**
     * Screen pixels to a position. With `exact` (the public `unproject`), a point on flat ground, or above the ground
     * in view with 3D terrain, is where the view ray meets the plane of the map center, as in MapLibre GL JS: above the
     * horizon it is behind the camera. Without it, the point is kept on the ground in view.
     */
    unproject(px: number, py: number, exact?: boolean): [number, number];
    /**
     * The center after the view moves by (sx, sy) screen pixels: a pan with the keys, a fling. On the globe the center
     * moves along the latitude and the meridian (as MapLibre's computeGlobePanCenter does), so that a horizontal fling
     * does not drift north or south.
     */
    panned(sx: number, sy: number): [number, number];
    /** Screen pixels to the position under them on the level plane through the map center (ignoring 3D terrain). */
    unprojectFlat(px: number, py: number): [number, number];
    /** With 3D terrain: where the camera itself is (mercator), and its height in the same meters as the terrain. */
    cameraPosition(): [number, number, number];
    /**
     * With 3D terrain: makes the map center the point of ground the camera is actually looking at, without moving
     * the camera. The center slides along the line of sight to the surface, and the zoom changes to match the new
     * distance, so the picture stays exactly as it was. (This is what MapLibre does when a movement ends.)
     * Returns whether anything changed.
     */
    recenterOnGround(): boolean;
    /** Move the camera so that `lngLat` sits under screen point (px, py). Used for zoom-around-cursor. */
    setLocationAt(lng: number, lat: number, px: number, py: number, height?: number): void;
    /** Pixels per tile unit for a tile at zoom z. */
    tileScale(z: number): number;
    /** Tile units (0..EXTENT) to screen pixels. The one matrix both the WebGL and SVG backends consume. */
    tileMatrix(id: TileID): Mat;
    /** `tileSize` shifts the zoom level chosen: 256px tiles are fetched one level deeper than 512px ones. */
    tileCover(minzoom: number, maxzoom: number, tileSize?: number, round?: boolean, lod?: number[]): TileID[];
    private cover;
    /** Whether the tile cover of a tilted camera takes the rule of MapLibre GL JS (see `coveringPitched`). */
    private mlRule;
    /**
     * Tile cover for a tilted camera. The view is a trapezoid on the ground whose far edge covers much more area,
     * drawn much smaller, so tiles are chosen by descending a quadtree and stopping earlier the farther away a tile is.
     */
    private coveringPitched;
}
/** The globeness at a zoom from stops [zoom, value, ...]: linear between stops, and the nearest stop outside them. */
export declare function globenessAt(stops: number[] | null, zoom: number): number;
export declare function apply(m: Mat, x: number, y: number): [number, number];
/** CSS-style cubic bezier easing: returns y for a given x on the curve (0,0) (x1,y1) (x2,y2) (1,1). */
export declare function bezier(x1: number, y1: number, x2: number, y2: number): (x: number) => number;
/**
 * Records a sample of a rotate drag: the samples of one 16 ms window (one frame, as `HandlerInertia` of MapLibre GL JS
 * has one entry for each frame) merge into one with the latest time and value, and samples older than 160 ms go.
 * `w` is the time at which the window of a sample begins, so that moves that are always less than 16 ms apart still
 * leave one sample for each window (#939).
 */
export declare function addTurnSample(samples: {
    t: number;
    x: number;
    y: number;
    w?: number;
}[], s: {
    t: number;
    x: number;
    y: number;
}): void;
/**
 * The samples that the inertia of a drag is measured between, as `HandlerInertia` of MapLibre GL JS takes them: the
 * first sample of the last 60 ms before the release (or the last but one) and the last sample. Samples older than
 * 160 ms do not count. Returns nothing when fewer than two samples are left.
 */
export declare function inertiaSpan<S extends {
    t: number;
}>(samples: S[], now: number): [S, S] | [];
/**
 * The inertia after a pinch, as `HandlerInertia` of MapLibre GL JS computes it for the zoom: the samples hold the zoom of
 * the pinch (`x`, in zoom levels) once per frame. The change from the first sample of the last 60 ms (or the last but one)
 * to the last sample, over the time up to the release, gives a speed (at most 1400 levels per second) that decelerates by
 * 20 levels per second. Returns the zoom still to come and the duration in ms, or nothing.
 */
export declare function zoomInertia(samples: {
    t: number;
    x: number;
}[], now: number): {
    zoom: number;
    duration: number;
} | undefined;
/**
 * The inertia after a pinch, as `HandlerInertia` of MapLibre GL JS computes it: the samples hold the zoom (`x`) and the
 * bearing (`y`) of the pinch once per frame, and `pan` the center of the fingers. The zoom (see `zoomInertia`) and the
 * rotation (see `turnInertia`) go on in one ease around the center of the fingers, which leaves out the movement of the
 * center, and the ease lasts as long as the longest of the three would (the pan at most 1400 px per second, decelerating
 * by 2500 px per second). Returns the zoom and the bearing still to come (0 for an axis without inertia) and the duration
 * in ms, or nothing when neither the zoom nor the bearing goes on.
 */
export declare function pinchInertia(samples: {
    t: number;
    x: number;
    y: number;
}[], pan: {
    t: number;
    x: number;
    y: number;
}[], now: number): {
    zoom: number;
    bearing: number;
    duration: number;
} | undefined;
/**
 * The inertia after a rotate drag, as `HandlerInertia` of MapLibre GL JS computes it: the change of the bearing (`x`)
 * and the pitch (`y`) from the first sample of the last 60 ms (or the last but one) to the last sample, over the time
 * up to the release, gives a speed (at most 360 degrees per second for the bearing, 90 for the pitch) that decelerates
 * by 1000 degrees per second. Samples older than 160 ms count as in MapLibre GL JS: not at all. Returns the turn and the tilt still to come and the duration in ms, or nothing.
 */
export declare function turnInertia(samples: {
    t: number;
    x: number;
    y: number;
}[], now: number): {
    bearing: number;
    pitch: number;
    duration: number;
} | undefined;
