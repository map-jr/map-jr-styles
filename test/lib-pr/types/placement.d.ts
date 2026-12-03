import { type Mat, type Transform, type TileID } from './geo.ts';
import { type CompiledLayer, type SpriteIcon } from './style.ts';
import { type LabelSrc } from './tile.ts';
import { type Shaped, type Shaper } from './text.ts';
import { CollisionGrid } from './collision.ts';
/** One tile (or part of one) scheduled for drawing this frame. */
export interface RenderItem<T> {
    id: TileID;
    /** Image sources: the picture's corners in this tile's units (x, y pairs, clockwise from top left). */
    corners?: number[];
    matrix: Mat;
    /** The same mapping with perspective, for the GPU. */
    matrix4: Float32Array;
    /** Pixels per tile unit. */
    scale: number;
    /** Visible sub-rectangle in tile units; smaller than the full tile when a parent stands in for a missing child. */
    clip: [number, number, number, number];
    tile: T;
    /** A raster tile that fades in (`raster-fade-duration`): when it arrived (`performance.now()`). */
    born?: number;
    /** A tile that stands in below a raster tile that fades in: drawn only by a raster layer whose fade is not 0. */
    under?: boolean;
}
export interface PlacedIcon {
    /** Center, size and rotation on screen. */
    x: number;
    y: number;
    w: number;
    h: number;
    angle: number;
    /** Source rectangle in the sprite sheet, in its pixels. */
    rect: [number, number, number, number];
    /** For stretchable icons: (source pixel, screen pixel) pairs along each axis, measured from the icon's left/top edge. */
    gx?: number[];
    gy?: number[];
    /** The `icon-opacity` of the feature (1 when it is the same for the layer: the page draws that one at the zoom of the map). */
    opacity: number;
    /** The size of one pixel of the image on the screen, in pixels of the screen, for the halo of a distance-field icon. */
    k: number;
    /** An icon that lies on the ground of a tilted map: see `Placed.frame`. Its angle is then the angle of the first pair. */
    frame?: number[];
    /**
     * An icon on the ground of the globe: the Mercator position of its center and the Mercator steps of one pixel of the
     * icon across and down (x, y pairs), from which the engine projects its corners (`corners`).
     */
    merc?: number[];
    /** An icon on the ground of the globe in this frame: see `groundCorners`. It takes the place of `frame` in drawing. */
    corners?: number[];
    /** Drawn without the perspective ratio (see `CompiledLayer.fixedSize`). */
    fixedSize?: boolean;
    /** The `icon-translate` and `icon-translate-anchor` of the placement (see `moveLabel`). */
    tt?: unknown[];
    /** Set for distance-field icons, which are drawn in this color. */
    color?: number[];
    /** True for images added at runtime (drawn from the dynamic atlas) rather than the style's sprite sheet. */
    custom?: boolean;
    name: string;
}
export interface Placed {
    /** Center of the text block in screen pixels. */
    x: number;
    y: number;
    angle: number;
    size: number;
    shaped: Shaped | null;
    src: LabelSrc;
    icon?: PlacedIcon;
    /** Line alignment chosen at placement (`text-justify: auto` with a list of anchors); otherwise the label's own. */
    justify?: number;
    /** The anchor of `text-variable-anchor` (or `text-variable-anchor-offset`) that the placement chose. */
    anchor?: string;
    /** The `text-opacity` of the layer at the zoom of the map (1 when it is a value for each feature, which is in the colors). */
    alpha?: number;
    /** Text following a line: for each glyph, where its baseline starts relative to the label's anchor, and its rotation (x, y, angle triples). */
    curve?: number[];
    /** The glyphs of `curve` stay upright on the screen (`text-rotation-alignment: viewport-glyph`): their angle, and on the ground their axes of `ground`, stay as placed when the map turns. */
    glyphsUp?: boolean;
    /**
     * Text following a line on a tilted map lies on the ground. For each glyph: the length on the screen of one pixel of
     * text along the line, and the direction on the screen of one pixel of text across it (scale, x, y triples). The
     * scale is 0 for a glyph behind the horizon of the globe, which is not drawn.
     */
    ground?: number[];
    /** Text on the ground along a line whose anchor was behind the horizon of the globe at placement (#2686). */
    behind?: boolean;
    /**
     * Text at a point that lies on the ground of a tilted map (`text-pitch-alignment`): where one pixel along the text
     * and one pixel down the text go on the screen (two x, y pairs). It takes the place of `angle`.
     */
    frame?: number[];
    /**
     * Text of a layer with `icon-offset`: drawn without the perspective ratio, as in MapLibre GL JS, while its collision
     * box and the box that queries find keep the ratio (see `CompiledLayer.fixedSize`). Along a line (`curve`) the glyphs
     * keep their places on the line, which have the ratio, and only each glyph drops it.
     */
    fixedSize?: boolean;
    /** The `text-translate` and `text-translate-anchor` of the placement, for text that it moved (see `moveLabel`). */
    tt?: unknown[];
    /** Identity that survives between placements (and between a tile and its parent), for fading. */
    key: string;
    /** The id of the symbol layer of the label, so that its text is drawn in the place of that layer. */
    layer: string;
    tile: TileID;
    /** Where the label's map anchor was on screen when placed, so it can be moved with the map between placements. */
    ax: number;
    ay: number;
    /** The distance of the anchor from the camera when placed (see `moveLabel`). */
    depth: number;
    opacity: number;
    /**
     * The collision boxes of the text in pixels of the screen at the placement (one box, or the box of each circle of text
     * along a line), and the collision box of the icon, also when the layer ignores placement. A query tests these boxes,
     * moved with the anchor, as MapLibre GL JS tests its collision boxes (see `textBoxes` in engine-query.ts, #2586).
     */
    boxes?: number[][];
    iconBox?: number[];
}
/**
 * Whether a label whose anchor is at the distance `depth` from the camera is too far away to be drawn. On a tilted map
 * a far label is hidden, as with perspectiveRatioCutoff of MapLibre GL JS, and so is one behind the camera or beyond the
 * far plane (`far`, from `depthRange`). The ground ends at the far plane, where the horizon is drawn: at a pitch of 85
 * degrees that is at about 1.2 times the camera distance, so without the far plane labels showed in the sky (#924).
 */
export declare const tooFar: (tr: Transform, depth: number, far: number) => boolean;
/**
 * The factor of the perspective for the size of labels at a distance `depth` from the camera, as in `placeLabels`. On the
 * globe it applies also at pitch 0, because the sphere away from the center is farther from the camera (#2201).
 */
export declare const perspective: (tr: Transform, depth: number) => number;
/**
 * The size of a symbol that lies on the ground, at the distance `depth`, in pixels of the ground for each pixel of its
 * size. As in MapLibre GL JS a far symbol is larger on the ground, by half of what the perspective takes away. On the
 * globe this is so also at pitch 0, because the sphere away from the center is farther from the camera (#2012).
 */
export declare const flatSize: (tr: Transform, depth: number) => number;
/**
 * In a flat projection of reproject.ts, which is not conformal, the shape of the plane at the Mercator position
 * (mx, my), mixed with Mercator by the globeness, as [a, b, c, d] by rows (see `stretch` of reproject.ts). Undefined in
 * Mercator and on the globe.
 */
export declare const stretchAt: (tr: Transform, mx: number, my: number) => number[] | undefined;
/**
 * The steps in the tile for one pixel of a symbol on the ground, along the unit direction (c, s) of the tile and across
 * it: [ux, uy, vx, vy]. They are (c, s) and (-s, c), or with the shape `m` of `stretchAt`, steps whose images on the
 * plane are as long as (c, s) is on the sphere and at a right angle, so that the symbol keeps its shape and its size on
 * the sphere, as on the globe (#2775). The step along keeps its direction.
 */
export declare const groundSteps: (m: number[] | undefined, c: number, s: number) => number[];
/**
 * The bound on the screen of a symbol on the ground of `w` by `h` pixels that is centered at (x, y) with the frame `f`
 * there, as in MapLibre GL JS's `_projectCollisionBox`. The padding `pad` is in pixels of the ground and is added to the
 * box before it goes through the frame, as MapLibre GL JS adds it in tile units (#2592). With a second order (on the
 * globe) the bound has the corners and the middles of the sides where they are drawn.
 */
export declare function quadBox(f: number[], x: number, y: number, w: number, h: number, pad: number | readonly number[]): Box;
/**
 * The padding `pad` (one number or [top, right, bottom, left]) times `k`. As in MapLibre GL JS, `text-padding` and
 * `icon-padding` grow with the symbol: on the screen by the perspective ratio, and on the ground by `flatSize` (#2592).
 */
export declare const padBy: (pad: number | readonly number[], k: number) => number | readonly number[];
/**
 * Moves the drawn copy `d` of the placed label `p` with the camera between placements: its anchor is now at (ax, ay)
 * and at the distance `depth` from the camera, and the map has turned by `turn` radians since the placement.
 * On a tilted map a label that comes nearer to the camera grows and one that goes away shrinks, in each frame, as at
 * its next placement (#914): without that its size changed in a step at each placement while the map panned. A
 * glyph that lies on the ground takes the whole perspective of the ground and its size on the ground (`flatSize`).
 * `now` has the `text-translate` and the `icon-translate` of the layer in this frame, each with its anchor (see `moved`).
 * Returns whether the copy is turned.
 */
export declare function moveLabel(tr: Transform, p: Placed, d: Placed, ax: number, ay: number, depth: number, turn: number, turned: boolean, now?: (unknown[] | undefined)[]): boolean;
/**
 * The corners of the icon of the placed label `p` on the ground of the globe, whose anchor is now at the distance
 * `depth`: x, y on the screen and the side of the horizon (`side` of globe.ts) for the top left, top right, bottom left
 * and bottom right corner. As in MapLibre GL JS each corner goes through the sphere on its own, and the horizon cuts
 * the icon where the side is negative (#2297). Between placements the icon keeps its size on the ground (`flatSize`).
 */
export declare function groundCorners(tr: Transform, p: Placed, depth: number): number[];
export type IconLookup = (name: string) => (SpriteIcon & {
    custom?: boolean;
}) | undefined;
export { CollisionGrid };
type Box = [number, number, number, number];
/** A circle of the grid: its bound and its radius (see `CollisionGrid`). */
type Circle = [number, number, number, number, number];
/**
 * `pad` is one number for every side, or [top, right, bottom, left] (`icon-padding`). As in MapLibre GL JS, the padding
 * is added before the box is turned by `angle`.
 */
export declare function boxAround(x: number, y: number, w: number, h: number, angle: number, pad: number | readonly number[], turn?: number): Box;
/** The most labels that the anchors along the lines of one tile layer make. Tiles come from other parties, and a line of many short turns with a small `symbol-spacing` could otherwise make millions. */
export declare const MAX_LINE_ANCHORS = 20000;
/**
 * The labels of a tile with each line label (`LabelSrc.line`) made into one label at each of its anchors. The anchors
 * need the width of the label, which is known only here: a label whose glyph file is on its way has none yet, and is
 * placed when the file has arrived (the engine places the labels again then). The result is kept until the shaper has
 * new glyphs or images. (The cache holds no state of a map: its key is the label array of a tile, which belongs to one
 * map, and the entry names its shaper.) `maxZoom` is the `maxZoom` of the map, which decides into which squares
 * MapLibre GL JS cuts an over-zoomed tile (see `squaresInView`). On the globe, `level` is the level of the tiles that
 * MapLibre GL JS shows at the zoom of the map: a tile of a lower level is cut into squares of that level, each with the
 * spacing of a tile of its own, so that `symbol-spacing` is as wide on the screen as in MapLibre GL JS. `row` is the y
 * of the tile, on the globe only (see the path of each anchor below). `unit` is the pixels on the screen of a unit of
 * the tile at the zoom of the map (`it.scale`).
 */
export declare function lineLabels(labels: LabelSrc[], shaper: Shaper, icons?: IconLookup, maxZoom?: number, view?: (k: number) => number[], level?: number, row?: number, unit?: number): LabelSrc[];
export declare function placeLabels(tr: Transform, items: RenderItem<{
    labels: Record<string, LabelSrc[]>;
    z?: number;
}>[], layers: CompiledLayer[], shaper: Shaper, shared: CollisionGrid, icons?: IconLookup, 
/** Called when the placement comes to a symbol layer, before its labels: for what takes space with that layer and is not placed here, in `grid`. */
before?: (layer: CompiledLayer, grid: CollisionGrid) => void, 
/** The anchor of `text-variable-anchor` that a label (by its key) had in the previous placement, if it was shown. */
prev?: (key: string) => string | undefined, 
/** The labels of each source collide only with labels of the same source (`crossSourceCollisions: false` of the compat entry): `shared` is not used. */
bySource?: boolean): Placed[];
/**
 * As in MapLibre GL JS (`placeCollisionCircles`), text along a line takes space as circles of the height of the text and
 * `text-padding` (the radius `r`), on the line through the centers of its glyphs (`mids`, x and y pairs), from the center of the
 * first glyph to that of the last (inset by a quarter of the radius at each end), with their centers 2.5 radii apart. (The
 * glyph centers stand for the line between them; the text has two glyphs or more.) Each circle is its box and its radius.
 */
export declare function lineCircles(mids: number[], r: number): Circle[];
export declare const FULL_CLIP: [number, number, number, number];
/**
 * Picks what to draw for the ideal tile set: the tile itself when loaded, otherwise the matching part of a loaded
 * ancestor, otherwise any loaded children. Both the live map and server rendering use this.
 */
export declare function renderItems<T>(tr: Transform, ideal: TileID[], get: (key: string) => T | undefined): RenderItem<T>[];
