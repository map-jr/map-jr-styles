import earcut from 'earcut';
export { earcut };
import { type CompiledLayer } from './style.ts';
import { type Feature, type MapStates, type RGBA } from './expr.ts';
/**
 * Renderer-neutral tile geometry: flat rings in tile units plus per-feature paint values.
 * The SVG backend turns this straight into paths; `tessellate` turns it into GPU buffers.
 */
export interface Geom {
    /** In tile units, or in halves of a tile unit when `half` is set (lines and buildings, see `tessellateLine` and `tessellateExtrusion`). */
    coords: Int16Array | Float32Array;
    /** The coordinates are halves of a tile unit (the batches of lines and of buildings), clamped to int16. */
    half?: boolean;
    /** Cumulative point count at the end of each ring. */
    ringEnds: Uint32Array;
    /** Cumulative ring count at the end of each feature. */
    featEnds: Uint32Array;
}
export interface Batch {
    type: 'fill' | 'line' | 'circle';
    geom: Geom;
    /** Per-feature straight-alpha RGBA, present only when color or opacity is data-driven. */
    color?: Uint8Array;
    /**
     * `color` at the next zoom, present only when it changes (a color or opacity that reads the zoom and the feature):
     * the shader mixes the two by `u_ct`, as the `CompositeExpressionBinder` of MapLibre GL JS does.
     */
    color1?: Uint8Array;
    /**
     * Fills: `fill-opacity` of each feature, one byte (0 to 255), present only when the layer has a `fill-pattern` and
     * `fill-color` or `fill-opacity` is data-driven. `color` carries the alpha of the color times the opacity, which an
     * image that is a distance field needs; any other image takes the opacity alone, as in MapLibre GL JS.
     */
    opacity?: Uint8Array;
    width?: Float32Array;
    radius?: Float32Array;
    /** The width or radius one zoom level further in, present when it is different: the size then changes smoothly with zoom. */
    width1?: Float32Array;
    radius1?: Float32Array;
    /** `line-offset` for each feature (pixels), present only when it is data-driven. */
    offset?: Float32Array;
    /** Circles: straight-alpha RGBA of `circle-stroke-color` times `circle-stroke-opacity` for each feature, present only when one of them is data-driven. */
    stroke?: Uint8Array;
    /**
     * Circles: `circle-stroke-width` and `circle-blur` for each feature, present only when one of them is data-driven (0 for
     * the one that is not). Heatmaps: `heatmap-radius` and its change to the next zoom, present only when it is data-driven.
     */
    sb?: Float32Array;
    /**
     * Numbers of each feature that only some layers need, present when one of them is not 0 for some feature. For a line:
     * `line-blur` and `line-gap-width` in pixels (bits 1 and 2 of `featMask`), and how much `line-offset`, `line-blur`
     * and `line-gap-width` change from the zoom of the tile to the next (bits 4, 8 and 16). For a circle: how much
     * `circle-stroke-width` and `circle-blur` change to the next zoom (bits 1 and 2). Each feature has one number for
     * each bit of `featMask`, in the order of the bits, so that a property that is not needed takes no memory. The
     * shader adds `u_zt` times a change, as `width1` does for `line-width`, and a number that is not here reads 0.
     */
    feat?: Float32Array;
    /** See `feat`. */
    featMask?: number;
    /** Circles: `stroke` at the next zoom, present only when it changes; the shader mixes the two by `u_zt`. */
    stroke1?: Uint8Array;
    /** Lines whose `line-width`, `line-gap-width` or `line-offset` depends on the feature: the largest of each in pixels (the offset without its sign), for the choice of tiles of a query (`QuerySet.most`). */
    most?: number[];
    /** Lines with a gradient: for each feature, how far along the whole line it starts and ends (0 to 1). */
    progress?: Float32Array;
    /** Lines: 1 for each feature that is a polygon, whose rings are closed (see `tessellateLine`); present when one is. */
    closed?: Uint8Array;
    cap?: string;
    /** Lines whose `line-cap` depends on the feature: the cap of each feature, as its index in `LINE_CAPS`. */
    caps?: Uint8Array;
    join?: string;
    /** `line-miter-limit` and `line-round-limit`: the longest miter (in line widths) drawn as a miter or kept sharp instead of rounded. */
    miterLimit?: number;
    roundLimit?: number;
    /** Lines: how far from a sharp corner (tile units) each segment gets one more pair of vertices (see `tessellateLine`). */
    sharp?: number;
    /** Lines of a tile that is shown deeper than its zoom: into how many tiles a side MapLibre GL JS cuts it (see `slices`). */
    slices?: number;
    /** Fill layers with an explicit outline color. */
    outline?: boolean;
    /** Fill layers whose outline color depends on the feature (`fill-outline-color`, or `fill-opacity` with an outline color): the outline color of each feature, with its opacity. */
    edge?: Uint8Array;
    /** `edge` at the next zoom, present only when it changes (an outline color or opacity that reads the zoom and the feature): see `color1`. */
    edge1?: Uint8Array;
    /** False when the style turns edge smoothing off for a fill layer. */
    antialias?: boolean;
    /** Building extrusions: per-feature top and bottom heights in meters. */
    height?: Float32Array;
    base?: Float32Array;
    /** The height and the base are the same for the whole layer: the page draws them at the zoom of the map, so that they transition (#972). The batch has height 1 and base 0. */
    lift?: boolean;
    /** The order of the triangles shows in the picture (a sort key, or an image along a line), so `cellsOf` keeps it. */
    ordered?: boolean;
    /** Building extrusions with fill-extrusion-pattern: the walls carry the distance along their ring, for the image. */
    ed?: boolean;
    /** A pattern with a value for each feature: the image of the features of this batch (see `patternKey`). */
    pat?: string;
    /** A `line-dasharray` with a value for each feature: the dasharray of the features of this batch (see `patternKey`; empty for a solid line). */
    dash?: number[];
    /** The points of a heatmap layer. */
    heat?: boolean;
}
/** The key of the batch of a layer for its `k`th image, when its pattern has a value for each feature: one batch for each image. */
export declare const patternKey: (id: string, k: number) => string;
/** The most batches of one image after another that a layer with a sort key and a pattern for each feature has in a tile (#1445). */
export declare const MAX_RUNS = 64;
export interface LabelSrc {
    x: number;
    y: number;
    text: string;
    /** The place of the feature in the layer of its tile, as `queryTile` counts it: a query finds the label's feature by it. A line made of several lines that meet (a road that comes in parts) belongs to the first of them that the tile has. */
    at: number;
    /** `symbol-sort-key`, when the layer has one. */
    key?: number;
    /** Set by the placement of a point label whose anchor is outside the view: how far its text can reach from the anchor
     * across and down, in ems of the text size, and the `generation` of the shaper that shaped it (see `placeLabels`). */
    reach?: [number, number, number | undefined];
    /** Direction of the line at the anchor in tile space (radians), or null for point labels. */
    angle: number | null;
    /** Length of the line the label sits on, in tile units. */
    len: number;
    /** For text that follows a line: the nearby stretch of line as flat tile coordinates, and which of its points is the anchor. */
    path?: number[];
    pathIndex?: number;
    /** `symbol-placement: line`, and `line-center` with text: the whole line in tile units. The map finds the anchors
     * along it when it places the labels (see `lineLabels`), where the width of the text and of the icon is known; `x`
     * and `y` are its first point. */
    line?: number[];
    /** With `line`: the label is `line-center`, with one anchor at the middle of the line where the label fits. */
    center?: boolean;
    /** With `line`: `symbol-spacing` in tile units, tile units per pixel, the over-scaling of the tile, the stretch of line kept for curved text, and the zoom of the tile. */
    lineSpacing?: number;
    tpr?: number;
    ov?: number;
    window?: number;
    tz?: number;
    size0: number;
    size1: number;
    color: RGBA;
    halo: RGBA;
    haloWidth: number;
    haloBlur: number;
    /** `text-opacity` when it has a value for each feature, else 1. It is in `color` and `halo` too; the page multiplies a color of the layer by it. */
    op: number;
    /** How the lines of a multi-line label align with each other: -1 left, 0 center, 1 right. */
    justify: number;
    /** `text-rotate`, in radians clockwise. */
    rotate: number;
    /** Line height in ems, and a fixed shift on screen in pixels. */
    lineHeight: number;
    font: string;
    maxWidth: number;
    spacing: number;
    offset: [number, number];
    anchor: string;
    padding: number;
    overlap: boolean;
    /** Text stays upright instead of following the line it is placed on (e.g. road shields). */
    upright: boolean;
    /** The text lies flat on the ground of a tilted map (`text-pitch-alignment`). */
    flat: boolean;
    /** `text-keep-upright`: text along a line turns over when it would read upside down. */
    keepUpright: boolean;
    textOptional: boolean;
    ignore: boolean;
    varAnchor: string[] | null;
    radial: number;
    /** `text-writing-mode` at a point, when it has `vertical`: the writing modes to try in turn, 1 for vertical and 0 for horizontal. */
    writing?: number[];
    /** `text-variable-anchor-offset`: anchors to try in turn, each with its own offset in ems. */
    varOffset: (string | [number, number])[] | null;
    /** Text along a line: the largest turn between two characters, in degrees (`text-max-angle`). */
    maxAngle: number;
    /** `text-justify: auto`: lines align towards whichever anchor the label ends up with. */
    justifyAuto: boolean;
    icon?: {
        name: string;
        size: number; /** Size at the next zoom level, to interpolate towards. */
        size1: number;
        offset: [number, number];
        rotate: number;
        fit: string;
        fitPad: [number, number, number, number];
        opacity: number;
        anchor: string;
        color: RGBA; /** Distance-field icons: an outline in this color, this many pixels wide, blurred over this many pixels. */
        halo: RGBA;
        haloWidth: number;
        haloBlur: number;
        ignore: boolean; /** `icon-padding`: top, right, bottom, left. */
        padding: [number, number, number, number];
        overlap: boolean;
        optional: boolean;
        upright: boolean; /** `icon-pitch-alignment` */
        flat: boolean; /** `icon-keep-upright` */
        keepUpright: boolean;
    };
}
/**
 * The icons of a symbol layer that are always shown: no text, at a point, with `icon-allow-overlap`. They need no
 * place among the labels, so the GPU has them in a buffer of the tile, and a frame costs the same for ten of them and
 * for 100,000.
 */
export interface IconBatch {
    /** The names of the images, each one time. */
    names: string[];
    /** For each icon: the index of its image in `names`. */
    name: Uint32Array;
    /** For each icon: x and y in tile units. */
    pos: Float32Array;
    /** Present when the property has a value for each feature: `icon-rotate` in radians; `icon-size` at the zoom of the tile and at the next; `icon-opacity`. */
    rotate?: Float32Array;
    size?: Float32Array;
    alpha?: Float32Array;
    /** Labels keep away from these icons (`icon-ignore-placement` is not set): the map gives each one its space when it places the labels. */
    avoid?: boolean;
}
/** `z`: the zoom that the sizes of the tile were found at, when it is not the zoom of the tile (see `buildTile`). */
export interface TileIR {
    layers: Record<string, Batch>;
    labels: Record<string, LabelSrc[]>;
    icons?: Record<string, IconBatch>;
    z?: number; /** A build of the layers that read feature state (`TileRequest.state`) for a tile that has none of the changed features: nothing was built. */
    same?: boolean; /** When the fetched tile is out of date, and its `ETag` (see `TileFetchState`). */
    expires?: number;
    etag?: string; /** The server has no tile (404, or none in a PMTiles archive): a `sparse` source shows an ancestor in its place (#2761). */
    empty?: true;
}
export type GLBatch = {
    pat?: string;
    dash?: number[]; /** See `cellsOf`. */
    cells?: Float32Array; /** See `Batch.color1`, for each vertex. */
    color1?: Uint8Array;
} & ({
    type: 'fill'; /** Whole tile units, or floats where a GeoJSON polygon has halves of a unit. */
    pos: Int16Array | Float32Array;
    idx: Uint32Array;
    color?: Uint8Array; /** See `Batch.opacity`, for each vertex. */
    opacity?: Uint8Array; /** Polygon edges as vertex index pairs, drawn as one-pixel antialiased lines. */
    edges?: Uint32Array; /** See `Batch.edge` and `Batch.edge1`: for each vertex. */
    edge?: Uint8Array;
    edge1?: Uint8Array;
} | {
    type: 'extrusion';
    v: Float32Array;
    idx: Uint32Array;
    color?: Uint8Array; /** Distance along the ring per vertex, for a pattern. */
    ed?: Float32Array; /** See `Batch.lift`. */
    lift?: boolean; /** The centroid of each vertex's polygon, in tile units: on 3D terrain the ground under it lifts the polygon. */
    c: Int16Array;
} | {
    type: 'line'; /** Packed vertices, LINE_VERTEX bytes each: see tessellateLine. */
    v: Uint8Array;
    idx: Uint32Array;
    color?: Uint8Array;
    width?: Float32Array;
    width1?: Float32Array; /** See `Batch.feat`, for each vertex. */
    feat?: Float32Array;
    featMask?: number; /** See `Batch.most`. */
    most?: number[];
} | {
    type: 'circle'; /** x, y, cornerX, cornerY per vertex */
    pos: Int16Array;
    idx: Uint32Array;
    color?: Uint8Array;
    radius?: Float32Array;
    radius1?: Float32Array; /** Each point is a grid of 4 × 4 corners, in sevenths (see `tessellate`). */
    grid?: boolean; /** See `Batch.stroke`, `Batch.sb`, `Batch.feat` and `Batch.stroke1`, for each vertex. */
    stroke?: Uint8Array;
    sb?: Float32Array;
    feat?: Float32Array;
    featMask?: number;
    stroke1?: Uint8Array;
});
export interface TileGL {
    layers: Record<string, GLBatch>;
    labels: Record<string, LabelSrc[]>;
    icons?: Record<string, IconBatch>;
    z?: number;
    expires?: number;
    etag?: string; /** See `TileIR.empty`. */
    empty?: true; /** See `TileIR.same`. */
    same?: boolean;
    /** A part that the tile could not use (the cut for the globe): the message of its failure. */ fault?: string;
}
/** A raster tile as the SVG backend sees it: just somewhere to load the image from. */
export interface TileImage {
    href: string;
}
/** A decoded tile: named layers of features. Vector tiles and sliced GeoJSON both take this shape. */
export type TileLayers = Record<string, {
    features: TileFeature[];
}>;
export interface TileFeature extends Feature {
    index?: number;
    geometry(extent: number, coords: number[], ringEnds: number[]): number; /** A polygon of a feature of a source with `geometrySeed`: the feature, and the seed of the polygon (see `seedParts` in `buildTile`). */
    whole?: TileFeature;
    seed?: number;
}
export declare function buildTile(data: Uint8Array | TileLayers, tz: number, layers: CompiledLayer[], overscaled: number | false, states?: MapStates['f'], templates?: Record<string, string[]>, /** Icons that need no place among the labels go to `icons` (see `IconBatch`). */ direct?: boolean, /** For a vector source, the `maxZoom` of the map (see `slices`). */ maxZoom?: number, /** For a vector source with `geometrySeed`: the name of the property, and the tile (zoom, x and y). See `seedParts`. */ seed?: {
    name: string;
    at: number[];
}): TileIR;
/**
 * Yields [x, y, angle, length, (anchor index in path, ...path)] label anchors for one ring. `ds` has the distances along
 * a line of its anchors: empty for the middle of the line, and null for a label that is not along the line. The points
 * of the path are rounded to `1 / grid` of a tile unit: an over-zoomed tile keeps the precision of the deeper tile that
 * MapLibre GL JS makes of it, or a gentle slope becomes flat steps.
 */
export declare function anchors(c: number[], start: number, end: number, type: number, along: boolean, window: number, ds: number[] | null, grid?: number): number[][];
/**
 * The seed of a polygon, for `geometrySeed` of a vector source (#2967): a whole number from 0 to 2^32 - 1 that is the
 * same for the polygon in each tile that shows it, and at each zoom that shows the same tile. `c` has the points of
 * the outer ring from `start` to `end`, in tile units, and `at` is the tile (zoom, x and y).
 *
 * The seed is made from the place in the world of the smallest point of the ring (by x, then y). A polygon that lies
 * within the tile is whole in the tile, and its largest point goes into the seed too, so that two polygons that share
 * a corner differ. A polygon that reaches past an edge of the tile can be clipped at the buffer of the tile, and the
 * next tile has another piece of it. Both tiles have the points that are closer to that edge than 1/64 of the tile
 * when the buffer of the tiles is at least that wide (64 of 4096 units, as in OpenMapTiles), so only those points
 * count. Without such a point (a long wall crosses the edge), all points count, and the pieces can differ. They can
 * also differ with a narrower buffer, and for a polygon that reaches past two opposite edges of a tile. The place is
 * taken modulo the width of the world, so the tiles on both sides of the antimeridian agree.
 */
export declare function ringSeed(c: ArrayLike<number>, start: number, end: number, at: number[]): number;
/** Labels as sent between threads: the shared part of each feature's labels once, then each label's own values. */
export type PackedLabels = Record<string, {
    shared: object[];
    own: [number, object][];
}>;
/** Prepares labels for posting to another thread (which copies only an object's own values, not what is behind it). */
export declare function packLabels(labels: Record<string, LabelSrc[]>): PackedLabels;
/** Rebuilds each label as one plain object, because engines read an object whose prototype was set afterwards many times slower (#332). */
export declare function unpackLabels(packed: PackedLabels): Record<string, LabelSrc[]>;
/** `text-overlap` / `icon-overlap` ('never', 'always', 'cooperative') take precedence over the older allow-overlap flags. */
export declare const overlaps: (mode: string, allow: unknown) => boolean;
/** `text-justify` as a number; `auto` follows the side the text is anchored on. */
export declare function justification(justify: string, anchor: string): number;
/**
 * How a tile is built for the globe: cells a side, whether the tile touches the north or south edge of the world, and
 * whether a point of a heatmap is a grid of corners (see `tessellate`).
 */
export interface GlobeBuild {
    grid: number;
    north?: boolean;
    south?: boolean;
    heat?: boolean;
}
/** A `GlobeBuild` with the code of the cut, the part `subdivide` of the worker (see `toGL`). */
export type GlobeCut = GlobeBuild & Pick<typeof import('./subdivide.ts'), 'cutFill' | 'cutLine' | 'cutRings' | 'globeFill'>;
/**
 * Cells a side for a tile of zoom `tileZ` that is built for the zoom `zoom` (higher for an overzoomed tile), and 0 from
 * zoom 12, where the globe has turned into Mercator. One cell then spans 360° / (40 · √2^zoom), so its chord lies about
 * half a pixel under the sphere one zoom level past `zoom`: 40, 20, 10, 5, 3 and 1 cells at zoom 0, 2, 4, 6, 8 and 10.
 */
export declare function globeGrid(tileZ: number, zoom?: number): number;
/**
 * The field `globe` of the request for a tile (`id`, built for `zoom`), or undefined when the tile needs no cut. A point
 * of a heatmap is a grid of corners below zoom 6 only: from there, the chord of one quad of the default radius (30
 * pixels) lies less than 0.15 pixel under the sphere, and the grid would cost 6 times the buffers for nothing (#1824).
 */
export declare function globeBuild(id: {
    z: number;
    y: number;
}, zoom?: number): GlobeBuild | undefined;
/**
 * Expands a neutral batch into vertex and index buffers for the GPU. With `globe` (a map that can show the globe),
 * fills and lines are cut along a grid first (see subdivide.ts); without it the result is what it always was.
 */
export declare function tessellate(b: Batch, globe?: GlobeCut, /** Gets the groups of the triangles, for `cellsOf` (not for a tile that is cut for the globe). */ groups?: number[]): GLBatch | null;
/**
 * Splits a feature's rings into polygons (an outer ring followed by its holes) and reports each as a point range
 * plus hole offsets, the form earcut wants. Ring direction relative to the first ring tells outers from holes.
 */
export declare function eachPolygon(g: Geom, f: number, cb: (p0: number, p1: number, holes: number[]) => void): void;
/**
 * The fourth value of a building vertex says which face it is on. A roof is ROOF. A wall is the angle of its normal
 * (0 to 2 pi), plus WALL_TOP at the top edge, plus WALL_OTHER times the height of the other end of the wall in whole
 * meters: the light on a wall depends on the base and the height together.
 */
export declare const ROOF = -1, WALL_TOP = 8, WALL_OTHER = 16;
/**
 * Lines: each vertex becomes a pair extruded along its normal in the vertex shader. Vertex layout is
 * x, y, normalX, normalY, side (-1..1 across the line, for edge antialiasing), distance along the line (for dashes).
 */
/**
 * A line vertex is 16 bytes: position x, y (int16, halves of a tile unit, so that a vertex is as exact as in MapLibre GL
 * JS, whose tiles are 8192 units wide); the direction to push it sideways (int16, times
 * LINE_NORMAL; it is longer than 1 at a mitred corner); which side of the line it is on (int16: its sign;
 * 0 at the middle of a fan; see `pair` for the outer vertex of a bevel and `fan` for the outer vertices of a fan); the `line-offset` of the feature when it is data-driven (int16, eighths of a pixel; else 0); and the distance along the line (float32, for dashes).
 */
export declare const LINE_VERTEX = 16, LINE_NORMAL = 8192;
/** The values of `line-cap`, in the order of `Batch.caps`. */
export declare const LINE_CAPS: string[];
/** The floats of one cell of `GLBatch.cells`, and the floats before the first cell. */
export declare const CELL = 7, CELL_HEAD = 2;
/**
 * Divides the triangles of a fill, a line or an extrusion among the cells of a grid over the tile, so that the renderer
 * can leave out the cells that are not in the view (`inView` in gl.ts): a tile of the view is often mostly off the
 * screen, above all a tile of the deepest level of its source on a map that is zoomed in further.
 *
 * `groups` comes from `tessellate`: for each polygon, and for each few segments of a line, the index where its
 * triangles start, a box in tile units that has all their vertices (x0, y0, x1, y1), and their height. The groups go
 * to the cell of the middle of their box, and the indices are sorted by cell, in the order of a Z curve, so that the
 * cells of a part of the tile are ranges that lie together; within a cell the groups keep their order. `cells` then has
 * the longest direction of a line vertex (in line widths) and the largest `line-width` of a feature, and for each cell
 * that is not empty its first index, its count of indices, the box of its groups and its largest height.
 *
 * Sorting changes the order in which the triangles of a batch are drawn. Where two triangles of one color overlap, the
 * result is the same in either order (to the rounding of a color channel). A batch whose triangles differ in color, or
 * whose order shows in another way (`ordered`), is not sorted: its cells are runs of groups in their order. The
 * buildings of a fill-extrusion layer are never sorted: each pixel takes the wall that is drawn first, and the shade of
 * a wall depends on the height of its building, so where the walls of a building and of its part lie in one plane, the
 * order shows.
 */
export declare function cellsOf(g: GLBatch, groups: number[], ordered?: boolean): void;
/** `globe`: the tile is built for a map that can show the globe (see `tessellate`), with the code of the cut. */
export declare function toGL(ir: TileIR, globe?: GlobeCut): {
    tile: TileGL;
    transfer: ArrayBuffer[];
};
