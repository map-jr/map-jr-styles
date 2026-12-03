import { type Proj, type TileID, type Transform } from './geo.ts';
import { type CompiledLayer, type Light } from './style.ts';
import type { Sky } from './resolve.ts';
import { type GLBatch, type IconBatch, type LabelSrc, type TileGL } from './tile.ts';
import type { Placed, RenderItem } from './placement.ts';
import { type DemEncoding } from './elevation.ts';
import { type GlyphAtlas } from './text.ts';
/** Shared by the map-space programs: u_matrix takes tile units (and meters of height) to clip space. */
export declare const VS_COMMON = "uniform mat4 u_matrix; uniform vec2 u_view;\n#ifdef GLOBE\nGLOBE_GLSL\n#else\nvec4 toClip(vec2 t) { return u_matrix * vec4(t, 0.0, 1.0); }\n#define toClip3(t, h) (u_matrix * vec4(t, h, 1.0))\n#define toClip3D(t, h) (u_matrix * vec4(t, h, 1.0))\n#define toClipTurn(t, o, h) (u_matrix * vec4((t) + (o), h, 1.0))\n#define horizonSide(t) 1.0\n#define lineScale(t, e) 1.0\n#define unpole(t) (t)\n#define shown(c) true\n#endif\n";
export declare const FS_CLIP = "if (v_tile.x < u_clip.x || v_tile.y < u_clip.y || v_tile.x > u_clip.z || v_tile.y > u_clip.w) discard;";
export declare const TERRAIN_GLSL = "uniform highp sampler2D u_dem; uniform vec4 u_demRect; uniform vec4 u_unpack; uniform float u_exag; uniform float u_level;\nfloat demAt(ivec2 p) { vec4 c = texelFetch(u_dem, clamp(p, ivec2(0), ivec2(int(u_demRect.w) + 3)), 0) * 255.0; return dot(c.rgb, u_unpack.rgb) - u_unpack.a; }\nfloat ground(vec2 uv) {\n  if (u_exag == 0.0) return u_level;\n  vec2 p = (u_demRect.xy + uv * u_demRect.z) * u_demRect.w + 1.5, f = fract(p); ivec2 i = ivec2(floor(p));\n  return mix(mix(demAt(i), demAt(i + ivec2(1, 0)), f.x), mix(demAt(i + ivec2(0, 1)), demAt(i + ivec2(1, 1)), f.x), f.y) * u_exag;\n}\n";
/**
 * The column-major 3x3 matrix that takes a pixel of the target (`gl_FragCoord`) to the flat ground, in the units of the
 * tile whose matrix is `m`: the inverse of the tile matrix at height 0, followed by the viewport.
 */
export declare function screenToTile(m: ArrayLike<number>, [w, h]: number[]): number[];
/** The rectangle `clip` of the tile `id` in the units of the tile `ref` (exact, so that neighbor tiles share their edges). */
export declare function clipIn(ref: TileID, id: TileID, clip: number[]): number[];
/**
 * Perspective weights for a quadrilateral's corners, from where its diagonals cross (all equal for a parallelogram).
 * A quadrilateral that is not convex (concave, or crossing itself) has none, because no perspective view gives it.
 * The fifth number is how far the picture is blended toward the bilinear stretch, as in MapLibre GL JS
 * (`calculateImageWarp`): 0 up to a foreshortening (the largest weight over the smallest) of 4, rising to 1 at 512.
 */
export declare function cornerWeights(c: number[]): number[] | undefined;
declare const BUILTIN: {
    composite: string[];
    sky: string[];
    fill: string[];
    pattern: string[];
    edge: string[];
    line: string[];
    circle: string[];
    text: string[];
    glyphSdf: string[];
    extrusion: string[];
    raster: string[];
    demPrepare: string[];
    icon: string[];
    sprite: string[];
};
/**
 * The name of a program: a built-in one, `terrain`, which the part for elevation data adds (see terrain.ts), `halo`,
 * the atmosphere of the globe, which the renderer adds from the part of the globe (see `render`), or one of the
 * layer types that the part `layers` adds (see layers-more.ts).
 */
type ProgramName = keyof typeof BUILTIN | 'lineStep' | 'linePattern' | 'terrain' | 'halo' | 'heat' | 'heatColor' | 'hillshade' | 'color-relief';
/** The shaders of each program. The part for elevation data adds the program `terrain` when it loads (#1849), the globe adds `halo`, and the part `layers` adds the programs of its layer types (#2215). */
export declare const SHADERS: Partial<Record<ProgramName, string[]>> & typeof BUILTIN;
/** `u` is empty until the program is first used: see `link`. */
/**
 * The five sides of the view for `hidden`, from the matrix `m` that takes tile units to clip space: for each side, the
 * numbers a, b, c, d of a function a x + b y + c z + d that is negative where a point is past that side (left, right,
 * below, above, and behind the camera). `gx` and `gy` widen the view by a few pixels, for the rounding of the numbers.
 */
export declare function sidesOf(m: ArrayLike<number>, gx: number, gy: number, out: Float64Array): void;
/**
 * Whether a box in tile units (x0, y0 to x1, y1 on the ground, and up to the height `top`) is outside the view: all of
 * the box is past one of the `sides`. (The largest value of a side's function on the box is at one of its corners.)
 */
export declare function hidden(sides: Float64Array, x0: number, y0: number, x1: number, y1: number, top: number): boolean;
/**
 * The ranges of the indices of a batch that are in the view, from its cells (`cellsOf` in tile.ts): the first index and
 * the end of each range. `sides` is the view in the units of the tile (`sidesOf`); `reach` is how far the program moves
 * a vertex on the ground, in tile units (the width of a line); `top` is the height of the batch when the layer gives
 * it (`Batch.lift`), and else each cell has its own.
 */
export declare function cellRanges(cells: Float32Array, sides: Float64Array, reach?: number, top?: number): number[];
/**
 * How far the line program moves a vertex from its place on the line, in pixels, at most: half the width (with the
 * gap, and the soft edge) along the longest direction of a vertex (the first number of `cells`), and three times the
 * offset along it. (`line-blur` fades the line inside this width.)
 */
export declare const lineReach: (cells: Float32Array, width: number, gap: number, offset: number) => number;
interface IconBuffers {
    src: IconBatch;
    vao: WebGLVertexArrayObject;
    vertices: WebGLBuffer;
    index: WebGLBuffer;
    bufs: WebGLBuffer[];
    /** How many indices are for images that were added at runtime, and how many for images of the sprite of the style. They are in that order. */
    counts: [number, number];
    /** An image of an icon was not there when the vertices were made. */
    waits?: boolean;
    /** For each icon: 1 for an image added at runtime, 2 for an image of the sprite, 0 for none. */
    group?: Uint8Array;
    /** The angle of the map for which the indices are sorted from the top of the screen down (`symbol-z-order`), or NaN for the order of the source. */
    angle: number;
    /** The angle of the map in the last frame that drew these icons, and whether no frame has drawn them yet. */
    seen?: number;
    fresh?: boolean;
}
interface GLBuffers {
    type: GLBatch['type'];
    vao: WebGLVertexArrayObject;
    count: number; /** UNSIGNED_SHORT or UNSIGNED_INT. */
    indexType: number;
    color: boolean; /** A fill with a buffer of `Batch.opacity`. */
    opacity?: boolean;
    scalar: boolean; /** A circle with a buffer of the stroke color (1) or of the stroke width and blur (2) for each feature. */
    stroke?: number;
    bufs: WebGLBuffer[];
    edgeVao?: WebGLVertexArrayObject;
    edgeCount?: number; /** The edges have the outline color of each feature (`Batch.edge`). */
    edge?: boolean;
    pat?: string; /** See `Batch.dash`. */
    dash?: number[]; /** See `Batch.lift`. */
    lift?: boolean;
    /** A heatmap on a globe below zoom 6: each point is a grid of corners in sevenths (see `tessellate`). */ grid?: boolean;
    /** See `cellsOf` in tile.ts. */ cells?: Float32Array;
}
export interface GLTile {
    /** Distinguishes this tile's contents from any other's, including an earlier build of the same tile. */
    uid?: number;
    labels: Record<string, LabelSrc[]>;
    batches: Record<string, GLBuffers>;
    /** The icons that are drawn from buffers of the tile, by layer (see `IconBatch`). */
    icons?: Record<string, IconBuffers>;
    /** The zoom that the sizes of the tile were found at (see `TileIR`). */
    z?: number;
    /** Raster tiles: the image. Elevation tiles: slopes derived from it. */
    tex?: WebGLTexture;
    /** Raster tiles of a tile source: `tex` has mipmaps, and is filtered anisotropically on a pitched map (see `Transform.aniso`). */
    mip?: boolean;
    /** Latitude of the tile's top and bottom edges, for hillshade. */
    lat?: [number, number];
    /** Elevation tiles: the encoded heights as downloaded, their size in pixels and how to decode them. */
    raw?: WebGLTexture;
    rawSize?: number;
    unpack?: number[]; /** The elevation image is square, so neighbor tiles can fill its border (see `backfillDem`). */
    square?: boolean;
}
/** The part of an elevation tile that lies under some other tile. */
export interface DemRef {
    tex: WebGLTexture;
    rect: [number, number, number, number];
    unpack: number[];
}
/** One tile of the 3D ground: where it is, the flat map view drawn onto it, and the heights that shape it. */
export interface TerrainTile {
    id: TileID;
    key: string;
    matrix: Float32Array;
    /** A straight-down view of exactly this tile, and what each source contributes to it. */
    view: Transform;
    items: Map<string, RenderItem<GLTile>[]>;
    /** The size of the picture in pixels of the page (the texture has this size times the pixel ratio, at most 1024). */
    px: number;
    /** Changes whenever the picture on this tile would. */
    signature: string;
    /** The direction of the light in the picture (a step of the map's bearing), for relief that is lit from the viewer's side. */
    light: number;
    /** For each source with a layer that fill-translate or line-translate moves: this tile and its neighbors. */
    around: Map<string, RenderItem<GLTile>[]>;
    /** The zoom (and the bearing, with the anchor viewport) that the translation in the picture depends on; empty without one. */
    shift: string;
    /** Whether everything the picture needs has loaded; a finished picture is not replaced by a partial one. */
    complete: boolean;
    /**
     * Ground heights in meters at the corners of a 128 x 128 grid over the tile (129 x 129 values, row by row), and a
     * number that changes when they do. They come from data shared between tiles, so neighbors agree along their edges.
     */
    heights: Float32Array;
    heightsVersion: number;
    dem: DemRef | null;
}
export interface Scene {
    tr: Transform;
    layers: CompiledLayer[];
    items: Map<string, RenderItem<GLTile>[]>;
    labels: Placed[];
    atlas: GlyphAtlas;
    /** The code of the layer types heatmap, hillshade and color-relief, which loads on demand (layers-more.ts). */
    layerCode?: typeof import('./layers-more.ts');
    /** 3D terrain: the ground tiles to draw, and a lookup of the heights under any tile (for buildings). */
    terrain?: {
        exaggeration: number;
        tiles: TerrainTile[];
        dem(id: TileID): DemRef | null; /** The code of 3D terrain, which loads on demand (terrain.ts). */
        code: typeof import('./terrain.ts');
    };
    /** The light on buildings. */
    light?: Light;
    /** The sky above the horizon, and the fog on 3D terrain. */
    sky?: Sky;
    /** True while the camera moves. */
    moving?: boolean;
    /** Looks up a sprite or runtime image by name, for patterns. */
    icon?: IconOf;
    /**
     * The globe (#463), when the projection draws one at this zoom: the matrix from the unit sphere to clip space, the
     * plane of the horizon, how much of a globe (1) or of Mercator (0) is drawn, the cosine of the latitude of the
     * center, and the tiles of the background.
     */
    globe?: {
        m: Float32Array;
        horizon: number[];
        cam: number[];
        rays: number[];
        t: number;
        cosLat: number;
        tiles: TileID[];
    };
}
/**
 * The values of the `sky` of a style at a zoom, with the defaults of the specification: the colors (premultiplied
 * RGBA) and the blends. Fog has an opacity of 0 below a pitch of 60 that rises to 1 at 70, as in MapLibre GL JS.
 */
/** Whether the light of the style turns with the map (`anchor` is `map`) at a zoom. `anchor` can be a zoom expression (#1699). */
export declare const lightOnMap: (light: {
    anchor?: unknown;
}, zoom: number) => boolean;
export declare function skyValues(sky: Sky, zoom: number, pitch: number): {
    sky: number[];
    horizon: number[];
    fog: number[];
    skyBlend: number;
    horizonFog: number;
    ground: number;
    atmosphere: number;
    opacity: number;
};
/** A color without its alpha. */
export declare const opaque: (c: number[]) => number[];
export declare const SPRITE_ATLAS = 2048;
type IconOf = (name: string) => {
    x: number;
    y: number;
    width: number;
    height: number;
    pixelRatio: number;
    custom?: boolean;
    sdf?: boolean;
} | undefined;
export declare class GLRenderer {
    private canvas;
    gl: WebGL2RenderingContext;
    /** The projection of the map, which the slopes of the elevation tiles take (the engine sets it). */
    proj: Proj;
    /** Empty until the first program is used: see `ready`. */
    private programs;
    /** The globe variants of the programs, linked at their first use (a Mercator map never links them). */
    private globePrograms;
    /** The globe of the frame that is being drawn, if any (see `Scene.globe`). */
    private globe?;
    /** While the picture of a ground tile is drawn: its `around` (see TerrainTile), and its tile. */
    private around?;
    private groundTile?;
    /** The part of the globe (globe.ts), once a frame has shown the globe: the renderer takes the code of its shaders from it. */
    private globeCode?;
    /** The grid that raster, hillshade and background tiles are drawn on with the globe, in tile units: see `globeGrid`. */
    private globeMesh?;
    private quad;
    /** The grid of an image source that is not convex, in Mercator: see `drawSheet`. */
    private sheet?;
    private textVao;
    private textBuf;
    private spriteVao;
    private spriteBuf;
    private sdfTex;
    private sdfVersion;
    /** The resets and the height of the glyph atlas that the texture has (see `glyphs`). */
    private sdfResets;
    private sdfHeight;
    /** The canvas of the glyph atlas as a texture, and the quads that take its glyphs into the atlas. */
    private coverageTex?;
    private coverageSize;
    private sdfVao?;
    private sdfBuf?;
    private spriteTex;
    private spriteSized;
    /** The width and height of the texture of the images that are added at runtime. */
    private spriteSize;
    private iconTex;
    private iconSize;
    private newTexture;
    private fbo;
    private dpr;
    /** The largest anisotropy of a texture filter (EXT_texture_filter_anisotropic), or 0 without the extension. */
    private aniso;
    constructor(canvas: HTMLCanvasElement | OffscreenCanvas, antialias?: boolean);
    /** Starts the compile and the link of a program. Nothing reads its state here, because that would wait for the compile: `ready` does that at the first use of the program. */
    /** `globe`: the code of the globe (`GLOBE_GLSL` of globe.ts), for the variant of a program for the globe. */
    private link;
    /** The program `name`, linked, with the locations of its uniforms. */
    private ready;
    resize(width: number, height: number, dpr: number): void;
    createTile(t: TileGL): GLTile;
    /** Finds an image by name when the icons of a tile are made. The engine sets it. */
    iconOf?: IconOf;
    /** Icons of a buffer kept their old order in the last frame, because the map turned: the next frame sorts them (see `drawIcons`). */
    iconsBehind: boolean;
    /** A raster tile was drawn while it fades in (`raster-fade-duration`): the frame after it is wanted. */
    private fading;
    /** The icons of a tile again, after the images of the map changed: an image came, went or has another place in its texture. */
    refreshIcons(t: GLTile, all: boolean): void;
    /** Writes the corners of each icon for the images that the map has now. An icon whose image is not there is not drawn. */
    private fillIcons;
    /**
     * Writes the indices of the icons: in the order of the source, or (for a number `angle`, the angle of the map in
     * radians) from the top of the screen down, so that a lower icon covers a higher one, as `symbol-z-order` asks
     * (as in MapLibre GL JS, by the turned y in the tile; equal ones with the later feature first).
     */
    private indexIcons;
    /**
     * Draws the icons of the layers `from` to `to` (not `to` itself) that the tiles have in buffers. With 3D terrain an
     * icon stands on the ground, and ground in front of it does not hide it. Returns true if it drew some.
     */
    private drawIcons;
    /**
     * Whether the plain icons of a layer read single texels (NEAREST) instead of filtering: the icons are not scaled or
     * turned (`icon-size` 1 and `icon-rotate` 0 for the layer, with no zoom function or expression) and the map is still,
     * flat and not tilted. MapLibre GL JS decides this per draw call in the same way (`atlasInterpolation`). A distance
     * field is always filtered, and an image whose pixel ratio is not the map's is too (see `fillIcons`).
     */
    /** Whether `icon-pitch-alignment` or `text-pitch-alignment` is `map` once `auto` is resolved: it follows the rotation alignment, which is `map` along a line. */
    private pitchesWithMap;
    private iconNearest;
    /** The style's sprite sheet (icons for symbol layers). `scale` is its pixel density. */
    setIcons(image: TexImageSource, width: number, height: number): void;
    /**
     * Wraps a decoded raster or elevation tile image as a drawable tile. With `into` (a tile of a video or canvas source),
     * the image is a new frame that replaces the picture of that tile in its own texture. With `mip` (the tiles of a raster
     * source, as in MapLibre GL JS) the texture gets mipmaps.
     */
    createImageTile(image: ImageBitmap | {
        width: number;
        height: number;
        data: Uint8Array;
    }, encoding: DemEncoding | undefined, id: TileID, into?: GLTile, mip?: boolean): GLTile;
    /**
     * Copies the edge of the elevation tile `from`, the neighbor at (dx, dy) of `to` (each -1, 0 or 1), into the border
     * of `to`, as MapLibre GL JS does (`backfillBorder`). The heights of `to` then go on past its edge.
     */
    backfillDem(to: GLTile, from: GLTile, dx: number, dy: number): void;
    /** Frees the buffers of a batch. */
    private freeBatch;
    /**
     * Puts the batches of `tile`, a build of the layers `ids` alone, in place of those that the tile `t` has for these
     * layers (a layer can have several: see `patternKey`). The other batches, the labels and the icons of `t` stay.
     */
    replaceBatches(t: GLTile, ids: string[], tile: TileGL): void;
    destroyTile(t: GLTile): void;
    /** Copies premultiplied RGBA pixels for one image into the texture of the images that are added at runtime. */
    uploadSprite(x: number, y: number, w: number, h: number, pixels: Uint8Array, edges?: boolean): void;
    /** The texture of the images that are added at runtime, for the images of the compat entry that draw with WebGL (#2784). */
    spriteTexture(): WebGLTexture;
    /** Moves images to new places in a new texture of the runtime images, each move [x, y, new x, new y, w, h], on the GPU. */
    moveSprites(moves: number[][], size: number): void;
    /**
     * Draws the style's layers (not labels) for one view: the whole map, or with 3D terrain either the flat layers
     * of one ground tile ('ground') or the layers that are drawn on the screen over the terrain: buildings, circles and
     * heatmaps ('buildings').
     */
    private layerTarget?;
    private belowTex?;
    /**
     * Draws a layer of the type "custom" of the compat entry, and restores the GL state after it (custom-layers.ts sets
     * it). With `tile`, it draws into the picture of that ground tile, which is bound with the size `size`. `revision`
     * changes when the pictures of the ground tiles must be drawn again for the custom layers.
     */
    custom?: ((id: string, s: Scene, tile?: TileID, size?: number) => void) & {
        revision?: () => string;
    };
    /** Draws the layers other than symbol layers, or only `only`, or the layers `from` to `to` (not `to` itself). */
    private drawLayers;
    /** True once a fill-extrusion layer of this frame has cleared the depth buffer. */
    private extrusionDepth;
    private uids;
    /** The sides of the view for the tile in work (see `sidesOf`). */
    private sides;
    /** The clip of the tile in work, for `u_clip`. */
    private clip;
    private current;
    /** Selects a program, telling it the size of the view being drawn (the screen, or a terrain tile's texture). */
    private use;
    /** The matrix of a tile, and with the globe the place of the tile on the sphere, moved by `shift` tile units (`*-translate`). */
    private placeTile;
    /** The grid of the globe (`globeMesh` in globe.ts), made at its first use. */
    private globeGrid;
    /** Draws a picture that is not convex, or is blended toward bilinear, in Mercator on a grid of 16 x 16 cells (see foldOf), made at its first use. */
    private drawSheet;
    private compositeLayer;
    /** The density picture of a heatmap (see `drawHeatmap` in layers-more.ts). */
    private heatTarget?;
    private ramps;
    private rampLayers?;
    /**
     * The texture of a color ramp (heatmap colors, line gradients, the colors of a `color-relief` layer), made on
     * first use. A `Float32Array` gives a texture of one number for each pixel (the elevations of a `color-relief` layer).
     * When the list of layers changes, `dropRamps` deletes the textures of ramps that no layer has any more (#591).
     */
    private rampTexture;
    private dropRamps;
    private floatTargets?;
    /** Points a terrain-aware program at the heights under the tile about to be drawn. */
    private bindDem;
    private drapes;
    private frame;
    private grid?;
    private meshHeights;
    /** Ground textures that are not in use, by size, to be used again. */
    private sparePictures;
    /** Gives the memory of the GPU back at once. Without this, a map that was removed keeps it until the browser collects the context. */
    destroy(): void;
    private drapeWaits;
    private gap;
    private drapedAt;
    private depthTex?;
    private depthFbo?;
    private depthSize;
    /** The sky of the style above the horizon, in Mercator and, on the globe, blended into the space around it. */
    private drawSky;
    /** Draws a frame. Returns true if some terrain pictures are still out of date or a raster tile fades in, so another frame is wanted. */
    render(s: Scene): boolean;
    /**
     * Draws placed labels layer by layer, as MapLibre GL JS does: the icons of a layer, then its text in one pass for the
     * halos and one for the fill, so that an icon of a later layer is drawn over the text of an earlier one (#2750). The
     * labels come sorted by layer (`Engine`), the icons and the text each go to the GPU in one upload, and each layer
     * draws its range of them. A program switch happens only where a layer has both kinds or the kind changes. The
     * icons that the tiles of the layers `start` to `end` (not `end` itself) have in buffers are drawn in the same order,
     * before the labels of their layer, so that they too cover the labels of earlier layers (#2754).
     */
    private drawLabels;
    /**
     * Brings the texture of the glyph atlas up to date: the glyphs from glyph files from `data`, and those that the
     * canvas drew as distance fields that the GPU computes from the canvas (#1841). Nothing is read back to the CPU.
     * It runs during a frame (`drawLabels`) and between frames (`GlyphAtlas.flush`), and leaves the screen as the
     * framebuffer, with BLEND on.
     */
    glyphs(a: GlyphAtlas): void;
    /** See `drawLabels`. */
    private paint;
    /** Kept between frames and grown when necessary, as `textData` is: icons are built again on each frame. */
    private iconData;
    private zoomBearing;
    private turnedAt;
    /** Whether the zoom or the bearing changed in the last 200 ms of a moving map: icons are filtered then. */
    private turning;
    /**
     * Writes the icons of `labels` from float `from` of `iconData` on. `cuts` has the first label of each layer and the end
     * (see `drawLabels`), and `starts` receives the float where each of those layers begins, and the end.
     */
    private iconQuads;
    /** Kept between frames and grown when necessary: text is rebuilt on each frame, and must not make garbage. */
    private textData;
    /** Writes the glyphs of `labels`. `starts` receives the vertex where each layer of `cuts` begins, and the end (see `iconQuads`). */
    private textQuads;
}
export {};
