import { Transform, type LngLatLike } from './geo.ts';
import { type FontSource, type ResolvedStyle } from './style.ts';
import { GLRenderer } from './gl.ts';
import { type RequestAnswer, type RequestRules } from './requests.ts';
import type { QuerySet } from './query.ts';
import type { FeatureStates, TileBackend } from './tiles.ts';
export interface CameraOptions {
    center?: LngLatLike;
    zoom?: number;
    bearing?: number;
    pitch?: number; /** The roll in degrees. */
    roll?: number; /** Space at the edges covered by other things: top, right, bottom, left. */
    padding?: [number, number, number, number];
    /** The height of the map center in meters, kept until it is set again (`setCenterElevation`); `null` puts the center on the ground. */
    elevation?: number | null;
}
export type { FontSource } from './style.ts';
export interface EngineOptions extends CameraOptions {
    style: ResolvedStyle;
    width: number;
    height: number;
    dpr: number;
    fontFamily: string;
    fonts?: FontSource[];
    minZoom?: number;
    maxZoom?: number;
    maxPitch?: number;
    worldCopies?: boolean;
    antialias?: boolean;
    /** The page's rules for requests at the start, so that the first tiles follow them too (#355). */
    requests?: RequestRules;
    /** Answers that the page requested before the engine started, by URL (only for an engine on the page's thread). */
    early?: Map<string, Promise<Response>>;
    /** Tiles are not requested again when they expire (`refreshExpiredTiles: false` of the compat entry). */
    noExpiry?: boolean;
    /** The labels of each source collide only with labels of the same source (`crossSourceCollisions: false` of the compat entry). */
    bySource?: boolean;
}
export interface FeatureQuery {
    radius: number;
    zoom?: number;
    sources?: string[];
    sourceLayers?: string[];
    filter?: unknown;
    geometry?: boolean;
}
export type Command = {
    type: 'resize';
    width: number;
    height: number;
    dpr: number;
} | ({
    type: 'jump'; /** The vertical field of view in radians. */
    fov?: number; /** The jump is a step of a gesture, which keeps the pitch and the zoom that it edits over 3D terrain. */
    gesture?: boolean;
} & CameraOptions) | ({
    type: 'ease';
    duration: number;
    around?: [number, number];
    easing?: number[];
    fly?: number[]; /** The zoom to add to the zoom that the engine has when it starts the ease (the inertia of a pinch, #2812). It replaces `zoom`. */
    zoomBy?: number;
} & CameraOptions)
/** Moves the map by a screen distance. With `x`, `y` (where the pointer now is) the ground first grabbed stays under the pointer, tilt, terrain and all. */
 | {
    type: 'pan';
    dx: number;
    dy: number;
    x?: number;
    y?: number;
} | {
    type: 'zoom';
    delta: number;
    x: number;
    y: number;
} | {
    type: 'wheel';
    delta: number;
    x: number;
    y: number;
    kind: 'wheel' | 'trackpad';
    snap?: number;
} | {
    type: 'rotate';
    delta: number;
    pitch?: number;
    x?: number;
    y?: number;
} | {
    type: 'fling';
    dx: number;
    dy: number;
    ms: number;
    bearing?: number;
} | {
    type: 'stop';
} | {
    type: 'limits';
    minZoom: number;
    maxZoom: number;
    maxPitch: number;
    minPitch?: number;
    maxBounds?: [number, number, number, number] | null;
    worldCopies?: boolean;
    keep?: boolean; /** See `Transform.aniso`. */
    aniso: number;
}
/** Throws away a source's tiles (all sources if none is named) and loads them again. */
 | {
    type: 'refresh';
    source?: string;
}
/** The parameters of `setSourceTileLodParams` (maximum zoom levels on screen, tile count ratio) for these sources; an empty `lod` drops them (removeSource). */
 | {
    type: 'lod';
    sources: string[];
    lod: number[];
} | {
    type: 'style';
    style: ResolvedStyle;
    reload: boolean; /** A number for each source that changes when the page changes what its tiles are built from. */
    versions?: Record<string, number>;
    /** The data of the GeoJSON sources that are new or changed since the last style (the sources in `style` carry no data). */ data?: Record<string, unknown>;
    /** A whole new style (`setStyle` without `diff`): its paint values do not transition from the style before. */ instant?: boolean;
}
/**
 * The images that are SVG templates: the slots of each one by name. `changed` has the names whose template is new,
 * other or gone: their variants are dropped and asked for again. `rebuild`: the slots are different, so tiles are built again.
 */
 | {
    type: 'templates';
    slots: Record<string, string[]>;
    changed: string[];
    rebuild: boolean;
} | {
    type: 'fonts';
    fonts: FontSource[];
} | {
    type: 'image';
    name: string;
    w: number;
    h: number;
    width: number;
    height: number;
    data: Uint8Array;
    stretchX?: [number, number][];
    stretchY?: [number, number][];
    content?: [number, number, number, number];
    textFitWidth?: 'stretchOrShrink' | 'stretchOnly' | 'proportional';
    textFitHeight?: 'stretchOrShrink' | 'stretchOnly' | 'proportional';
    sdf?: boolean;
    update?: boolean;
    fromRender?: boolean;
} | {
    type: 'removeImage';
    name: string;
}
/** A new frame of a video or canvas source (the page makes it). The engine closes the bitmap. */
 | {
    type: 'frame';
    source: string;
    image: ImageBitmap;
} | {
    type: 'geojson';
    source: string;
    data: unknown;
}
/** Replaces the feature state of one source ("sourceLayer|id" -> state); its tiles are rebuilt in place. */
/** The states of the features that changed (`null`: no state), or all states of the source with `replace`. */
 | {
    type: 'featureState';
    source: string;
    states: FeatureStates;
    replace?: boolean;
} | ({
    type: 'query';
    id: number;
    lng: number;
    lat: number;
} & FeatureQuery)
/** Features that style layers draw, in a rectangle of the screen. Each set is one style layer (its radius is in pixels). */
 | {
    type: 'queryRendered';
    id: number;
    box: [number, number, number, number];
    sets: (QuerySet & {
        source: string;
    })[];
    geometry?: boolean;
} | {
    type: 'elevation';
    id: number;
    lng: number;
    lat: number;
    source?: string;
    zoom?: number;
} | {
    type: 'repaint';
}
/** The map was removed: free the memory of the GPU. */
 | {
    type: 'destroy';
}
/** Which requests the page wants to change (see requests.ts), and the page's answer to one question. */
 | {
    type: 'requests';
    rules: RequestRules;
} | ({
    type: 'resourceResult';
    id: number;
} & RequestAnswer)
/** Asks for a `frame` event after each frame that is drawn (for the `render` event of the map). */
 | {
    type: 'frames';
    on: boolean;
}
/** Asks for a `beforeFrame` event before each frame (images with `render()`, #2128). The frame does not wait for the page. */
 | {
    type: 'beforeFrames';
    on: boolean;
}
/** Asks for a `pong` event with the same number: in the next animation frame when the engine has drawn and has no frame planned, otherwise after the next frame that it has drawn to its end. */
 | {
    type: 'ping';
    n: number;
}
/** In a worker: answers with the next frame that is drawn, encoded as an image (a Blob), taken in the same task as the frame (#965). */
 | {
    type: 'snapshot';
    id: number;
    mime: string;
    quality?: number;
}
/** For the benchmark page (#360): report the steps of each tile and the tiles of the view of each frame with `tile` events. */
 | {
    type: 'tileReport';
    on: boolean;
}
/** The compat entry, when a listener wants `data` or `sourcedata`: report each tile that has loaded with a `tileLoaded` event. */
 | {
    type: 'tileLoads';
    on: boolean;
}
/** The compat entry, with the engine on the main thread: draws its custom layers (custom-layers.ts). The answer is the WebGL context. */
 | {
    type: 'custom';
    id: number;
    draw: GLRenderer['custom'];
}
/** The compat entry, with the engine on the main thread: the answer gives the context, the texture and the place of a runtime image (#2784). */
 | {
    type: 'glImages';
    id: number;
} | {
    type: 'bound';
    id: number;
    fn: ((tr: Transform) => void) | null;
}
/** A function that changes the camera before each frame (`setTransformCameraUpdate` of the compat entry; main thread only). */
 | {
    type: 'cameraUpdate';
    fn: ((tr: Transform) => void) | null;
};
export type EngineEvent = {
    type: 'camera';
    lng: number;
    lat: number;
    zoom: number;
    bearing: number;
    pitch: number;
    roll: number; /** Ground height at the center with 3D terrain, else 0. */
    elevation: number;
    exaggeration: number;
    groundRange?: [number, number];
    padding: [number, number, number, number];
    moving: boolean;
    /** During a drag: the ground that it grabbed, and the number of the command that grabbed it (#38). */
    grab?: [number, number, number];
    /** The number of the last command that the engine has applied (see `seq` in map.ts). */
    seq?: number;
} | {
    type: 'idle';
    seq: number;
}
/** The names of the icons of the style's sprites, with the prefix `<id>:` for a sheet that is not `default`. */
 | {
    type: 'icons';
    names: string[];
}
/** The tiles of a source for the view are all loaded, or are no longer all loaded. */
 | {
    type: 'source';
    source: string;
    loaded: boolean; /** The version of the source that the page gave (see the `style` command). */
    v: number;
}
/** 3D terrain: the height grid of an elevation tile that has loaded (or, without `grid`, been dropped). */
 | {
    type: 'heights';
    key: string;
    grid?: Float32Array;
}
/** About once a second while drawing: frames drawn per second and the engine's average CPU time per frame. */
/** `labels`: how many labels and icons of the last frame were placed among the labels (the icons that the tiles have in buffers are not counted). */
 | {
    type: 'stats';
    fps: number;
    frameMs: number;
    labels: number;
}
/** The layers that the last style hides, also by a `visibility` expression of the global state. */
 | {
    type: 'hidden';
    layers: string[];
} | {
    type: 'frame';
}
/** `images`: the images that the tiles of the last frame and the patterns of its layers use (an image with `render()` that no layer uses is not rendered, as in MapLibre GL JS; #2236). */
 | {
    type: 'beforeFrame';
    images: string[];
}
/** The tile workers have indexed the data of the last `geojson` command for this source. The page sends the next data then. */
 | {
    type: 'geojsonDone';
    source: string;
}
/** The engine still takes commands and runs its animation frames, and has its context, after the `ping` command with this number. */
 | {
    type: 'pong';
    n: number;
}
/** The browser took the WebGL context away (for example, a phone that needs the memory). The page starts the map again. */
 | {
    type: 'contextlost';
}
/** A question to the page about one request. */
 | {
    type: 'resource';
    id: number;
    url: string;
    kind: string;
}
/** A frame at a new canvas size has been drawn. */
 | {
    type: 'resized';
    width: number;
    height: number;
    dpr: number; /** The size of the drawing buffer, which the browser can clamp (#950). */
    buffer: [number, number];
} | {
    type: 'result';
    id: number;
    value?: unknown;
    error?: string;
}
/** `later`: a name after the first of a `coalesce` of images, which the page gives when it is an image of the style (#2827). */
 | {
    type: 'imagemissing';
    name: string;
    later?: boolean;
} | {
    type: 'error';
    message: string;
    source?: string; /** The projection of `addProjection` whose GLSL does not compile: the page forgets it too. */
    flat?: string; /** For a failed request: its HTTP status (0 when it got no response) and URL. */
    status?: number;
    url?: string; /** A glyph file that failed: the compat entry warns instead of firing `error` (#2951). */
    glyphs?: boolean;
}
/** After `tileReport`: a step of a tile (`req`, `ans`, `up`, `miss`, `fail`, `drop`, `rebuild`), or, with `kind` `frame`, the tile slots of the view in a frame. `t`: the engine's clock, in ms. */
 | {
    type: 'tile';
    key: string | string[];
    kind: string;
    t: number;
    error?: string;
}
/** After `tileLoads`: the tile `key` (`source|z/x/y`) has loaded. */
 | {
    type: 'tileLoaded';
    key: string;
};
/**
 * Says whether the labels are placed again in this frame. `now` and `last` are the times of this frame and of the last
 * placement, and `cost` is how long the last placement took, all in milliseconds. While the camera moves, the time
 * between two placements is at least three times the cost: with many labels a placement can take longer than the
 * interval, and the map would place the labels again in every frame (#122). When the camera has stopped, the usual
 * interval applies, so that the labels settle soon. With `rest` (the map is at rest, or has not been idle yet) the labels
 * are placed in the next frame, as in MapLibre GL JS, so that the labels of a tile that has just arrived do not hold
 * up `idle` (#371); the time between two placements is still at least the cost of one.
 */
/**
 * Says whether the camera has stopped, for the placement of the labels: no animation runs, the camera did not change in
 * this frame, no drag holds the map, and the camera has been still for `still` ms, at least STOP_WAIT. The wait keeps a
 * gesture whose events come less often than the frames (a pinch or a trackpad on a busy page, a page that moves the
 * camera in every other frame) from placing the labels in each frame between two events (#122).
 */
export declare const cameraStopped: (animating: boolean, cameraChanged: boolean, held: boolean, still: number) => boolean;
export declare const placeDue: (now: number, last: number, cost: number, zooming: boolean, moving: boolean, rest?: boolean) => boolean;
/**
 * The opacity of a label after `dt` ms of a fade of `fade` ms toward `target` (0 or 1). Before the first `idle` of the
 * map (`instant`), a label shows or hides at once, as MapLibre GL JS 6.17 does with a fade duration of 0 until its first
 * `idle` (#371): a label pushed out by the labels of a later tile must not hold `idle` back for a fade.
 */
export declare const fadeStep: (opacity: number, target: number, dt: number, fade: number, instant: boolean) => number;
export declare class Engine {
    private canvas;
    private backends;
    private emit;
    tr: Transform;
    private renderer;
    private atlas;
    private style;
    private layers;
    private tiles;
    private frameNo;
    /** The layers whose fonts the glyph atlas has looked up (see `GlyphAtlas.warm`). */
    private warmed?;
    private scheduled;
    private nextReq;
    private nextBackend;
    private lastCamera;
    /** `lastCamera` without the height of the ground and the exaggeration of the terrain. */
    private lastView;
    private wasIdle;
    private inResize;
    /** The map has been idle once: the overview tiles wait for that (#326). */
    private wentIdle;
    /** When the previous frame began (performance.now()). */
    private lastFrameAt;
    /** The view at the end of the movement under way, its tiles are requested early (#361). */
    private target;
    /** Tiles requested for a target that are on their way: they finish when a newer movement replaces it (#361). */
    private early;
    /** When the engine started. A map that never becomes idle (a long animation, a style that keeps repainting) requests
     * its overview this long after the start instead: 3 s is past the first idle of a usual map here, and short enough
     * that a fast pan still lands on blurry map (#326). */
    private readonly born;
    private seq;
    private moving;
    private ease;
    private wheel;
    private prevWheelEase;
    private fling;
    private lastTime;
    private labels;
    private placeDirty;
    /** For the delay of contour tiles while the zoom changes: the time of this frame, when the zoom last changed, and if a tile waits. */
    private frameTime;
    private zoomMovedAt;
    private zoomSeen;
    /** 3D terrain: the zoom of the style in the pictures of the ground (see terrainTiles). */
    private pictureZoom;
    private contourWait;
    private reportFrames;
    private preFrames;
    /** The images that the last `beforeFrame` event named. */
    private preImages;
    /** Whether the page runs `render()` of its images now (main renderer), and whether the next frame skips it (#2279). */
    private inPreFrame;
    private skipPreFrame;
    private drew;
    private pinged;
    /** The `snapshot` commands that wait for the next frame. */
    private shots;
    /** The WebGL context is gone: nothing more is drawn. */
    private lost;
    private rules?;
    private asked;
    private nextAsk;
    private ask;
    private fetchAs;
    /** When the camera last changed. A short time after that still counts as movement, so that a pause in a gesture does not start costly work. */
    private cameraMovedAt;
    /** How many sprite and font downloads are in progress. */
    private spritePending;
    /** When the last paint transition ends (#960): the map draws until then and is not idle. */
    private transitionEnd;
    /** The answers that the page requested before the engine started, while the first style is set. */
    private answered?;
    private lastPlace;
    /** How long the last placement took, in milliseconds. */
    private placeCost;
    private placeAngle;
    private placeZoom;
    private fade;
    /** The tiles (`TileID.key`) that arrived in the last half second, with the time: at rest, their new labels show without a fade. */
    private freshTiles;
    private sprite;
    private spriteUrl;
    private styleFonts;
    /** The web fonts that were given to the browser, as text (see `loadFonts`). */
    private fontsLoaded;
    /** The end of the last call of `loadFonts`: the next call adds its faces after it. */
    private fontsAdding;
    private images;
    private missing;
    /** The images of the map changed (`iconsRev` counts the changes): the icons that the tiles have in buffers are made again. */
    private iconsRev;
    private iconsDone;
    /** The last change that a frame saw, when it saw it, and when the first change since the last refresh was. */
    private iconsSeen;
    private iconsLast;
    private iconsSince;
    /** An image that the map had is gone or has another place: each buffer is made again, not only those that wait for an image. */
    private iconsAll;
    private dem;
    private dpr;
    constructor(canvas: HTMLCanvasElement | OffscreenCanvas, o: EngineOptions, backends: TileBackend[], emit: (e: EngineEvent) => void);
    /**
     * A glyph file has arrived: the labels that waited for it can be placed now. The labels on the map keep their
     * state (they did not use the file: a label waits for all its glyphs), so they do not vanish and fade in again.
     * (Clearing them here made all labels blink after a change of the view that needed a new glyph file, such as the
     * switch from the globe to the flat map: #463.)
     */
    private glyphsArrived;
    /** Throws away placed labels (their shaped text is stale) and places again from scratch. */
    private relabel;
    /** Counts elevation tiles arriving, so heights derived from them (under markers) are refreshed. */
    private demVersion;
    /** The elevation tiles that arrived last, with the version that each one made and its extent (mercator, 0 to 1). */
    private demArrivals;
    /** `version` is the elevation data that the heights were made from; `checked` is the newest data that is known not to change them. */
    private meshHeights;
    private meshBehind;
    /** 3D terrain: a ground picture still waits for tiles of its sources, and `idle` waits for them too (#1493). */
    private groundWaits;
    /** 3D terrain: an elevation tile that the ground needs is still loading in this frame. */
    private demLoading;
    private grab;
    /** 3D terrain: the center was set by the API rather than reached by a gesture, so it keeps its position. */
    private centreGiven;
    private unplacedSince;
    private easeHeights;
    /** 3D terrain: height of the ground at the map center in real (unexaggerated) meters. */
    private rawElevation;
    /** The height of the map center in meters that the page set (`setCenterElevation`), or null: the center is on the ground. */
    private heldElevation;
    private lastPose;
    private movedAt;
    /** When the center last took the height of the ground (a center set outright is not moved along the line of sight before the map moves, as in MapLibre GL JS, #1480). */
    private placedAt;
    private lastTilt;
    private tiltedAt;
    /** 3D terrain: the exaggeration in force this frame (zero with no terrain). */
    private exaggeration;
    /** Counts changes to the style and its images, so cached terrain pictures know when they are out of date. */
    private styleVersion;
    /** The parameters of `setSourceTileLodParams` by source. */
    private lod;
    private invalidate;
    /** The deepest loaded elevation tile at or above a position, and its zoom. */
    /** Meters by which the ground reaches above the camera or above 9 points of the near clipping plane (MapLibre's 1/50 of the height); 0 or less while clear. */
    private terrainAboveCamera;
    private demTile;
    /**
     * Whether the source of 3D terrain has no elevation data at a mercator position for now: its tile of the lowest level
     * there came back empty, or failed (a 404, a 5xx, a network error), or is being requested again after a failure. The
     * ground there is at sea level, as in MapLibre GL JS, and the camera does not wait for its height (#1820, #2589).
     */
    private demNone;
    /** Ground height at a mercator position in meters (exaggerated), from the best elevation tile loaded so far. */
    private heightAt;
    /** Height grids of the loaded elevation tiles, keyed "z/x/y"; mirrored to the page so it can project onto the ground too. */
    private heights;
    /** The width in pixels of the images of each elevation source, from its last tile that loaded (see demLevel in terrain.ts). */
    private demWidths;
    /** (`from`: the deepest level to read, which the mesh of a ground tile limits, see demLevel in terrain.ts; `unknown`: the result where no tile has heights.) */
    private rawHeightAt;
    /**
     * Tiles built by the workers and decoded raster tiles, waiting to be sent to the GPU. Sending is the most expensive
     * thing the drawing thread does when tiles arrive, and several often arrive together, so each frame sends only a limited amount.
     */
    /** The map was removed (`destroy`): nothing more is sent to the GPU. */
    private removed;
    private uploads;
    /**
     * For each tile on the GPU, the largest sizes of each circle or line layer whose size depends on the feature (see
     * `QuerySet.most`). A query takes the largest over the tiles held now, as MapLibre GL JS takes them from its buckets,
     * so the reach follows the current paint and data (#2269).
     */
    private most;
    private sized;
    private upload;
    /**
     * Does a piece of GPU upload work in its turn, so that one frame never has too much of it. `drop` frees what the
     * work holds when it never comes (the map was removed).
     */
    private paced;
    private flushUploads;
    private pictures;
    /** The picture of an image, video or canvas source, made again when its URL changes. */
    private picture;
    /**
     * An image source is one picture stretched between four corners. It is drawn like a tile: positioned relative to
     * a tile near the view's center (which keeps the numbers small and exact), reaching outside it as far as it needs.
     * A video or canvas source has no URL: its pictures are the frames that the page sends (`frame`).
     */
    private pictureItems;
    /** The heights under a tile, for the GPU. */
    private demRef;
    /** (From the level that the mesh of the ground reads, see demLevel in terrain.ts, so that circles, symbols and extrusions stand on the drawn surface.) */
    private demUnder;
    /** Counts each change to the set of tiles and their state, so that work that depends on the tiles can be kept until it changes. */
    private tilesVersion;
    /** 3D terrain: the tiles of an image source that the view selects, found one time for each frame. */
    private viewCovers;
    private viewCover;
    /** The raster and elevation sources that a layer on the ground draws from. */
    private imageSources;
    private groundCache;
    /**
     * The code of 3D terrain (terrain.ts), which loads on demand with the part for elevation data (#1849). Until it is
     * there, the map requests the elevation tiles of the view (`demFirst`) and holds its frame as it does for the
     * height of the center. When it fails to load, the map is drawn flat.
     */
    private terrainCode?;
    private terrainLoad?;
    private terrainFailed;
    /**
     * The code of the layer types heatmap, hillshade and color-relief (layers-more.ts), which loads on demand with the
     * first style that has such a layer (#2215). Until it is there, these layers are not drawn and the map is not idle.
     */
    private layerCode?;
    private layerLoad?;
    /**
     * 3D terrain while its code loads: the elevation tiles of the view are requested now, in parallel with the code. The
     * frame asks for the nearest one (it places the camera) before the tiles of the flat layers, and for the others after
     * them, so that neither waits behind the other for a connection (#1849).
     */
    private demFirst;
    /** Per source: what its tiles were fetched from, and what they were built with. */
    private sourceLoaded;
    private versions;
    private sourceSigs;
    /**
     * A switch from Mercator to the globe that waits for the cut tiles: until then the map is drawn in Mercator. (A
     * tile without the cut has long triangles, which cut through the sphere near its edge, so that the background
     * showed through in wedges until the cut tiles arrived: #463.)
     */
    private globeWait;
    /** The code that `tr.globe` has or waits for: `globe`, or the name of a flat projection (reproject.ts). */
    private globeName?;
    /** The parts of the tile code (see parts.ts) that the tile workers were told to load. */
    private partsSent;
    /**
     * Starts to load the code of the queries (the part `query`, engine-query.ts) on this thread and in each tile worker
     * at once, after the first `idle` or at the first query (#2342).
     */
    private needQueries;
    /** What the tile workers last got from `setStyle` and `setContours`: they get it again only when it changes. */
    private sentRules?;
    private sentContours?;
    /** The states of this map (see `MapStates`). The tile builders have the feature state too; the engine reads it for the size of a circle in a query. */
    private states;
    /**
     * `data`: the data of the GeoJSON sources that are new or changed. Without it (at the start), the sources of `style`
     * carry their data. The engine does not keep the data: the tile workers have it.
     */
    /** The sources with `encoding: 'custom'` whose factors got the message of `setStyle`. */
    private toldEncoding;
    private setStyle;
    /** New data for one source: keep drawing its current tiles and rebuild them in place, so nothing blinks. */
    private newData;
    /**
     * Loads the sprite of the style: one sheet (a URL), or several sheets with ids (a list, as text). The icons of a
     * sheet with an id other than `default` have the names `id:name`. Several sheets are put into one image.
     */
    private loadIcons;
    /** Loads web fonts into whichever thread the engine runs on, then redraws all text with them. */
    private loadFonts;
    /** The slots of each SVG template (see the command `templates`). */
    private slots;
    /** An image for a pattern: the name of a template with `params` names one of its variants (see `variantName`). */
    private pattern;
    /**
     * Asks the page for the images of a tile that the map does not have, when the tile arrives. The page then makes them
     * while the tile goes to the GPU, and the first picture of the tile has its icons. Without this, the map asks when
     * it first draws the tile, and an image that the page draws on demand (a variant of an SVG template, an image of a
     * style) comes one round later than the tile (#628). A tile that the view does not use yet (`used` below 0: an
     * overview, a tile of the end of a movement) asks when it is drawn, so that it does not end `idle`.
     */
    private askImages;
    /** The names of the images that the tiles drawn in the frame `frameNo` and the patterns of the visible layers use (#2236). */
    private usedImages;
    private icon;
    command(c: Command): void;
    private stop;
    /** Sets the view whose tiles are requested early. A newer movement replaces the view of an older one. */
    private aim;
    private zoomAround;
    /** The places in the texture of images: the place of an image that the map has no more goes to later images (#27). */
    private space;
    private atlasFull;
    /** Takes an image from the map, and frees its place in the texture. */
    private dropImage;
    /** Copies an image into the dynamic atlas shared by markers and runtime-added icons. */
    private addSprite;
    /**
     * Places all images again in an empty texture, moving their pixels on the GPU, then takes a place for an image of `w` by `h`.
     * Free places that share only part of an edge do not join, so a texture that is mostly free can have no place.
     * The texture starts at 256² (256 KB) and doubles here up to SPRITE_ATLAS² (16 MB) when the images do not fit (#27).
     */
    private repack;
    private tileAt;
    private queryElevation;
    /**
     * A frame that runs no `render()` of images (#2279): it shows pixels that came after a frame, or repeats a frame for
     * WebKit. Otherwise, with slow frames, each such frame would call `render()` again and the map would not go idle.
     * A repaint for any other reason (a command, a tile that arrives, a timer) makes the planned frame a usual one, which
     * calls `render()`, as MapLibre GL JS does in every frame (#2315).
     */
    /** Answers the last `ping` while the context is there. */
    private pong;
    private extraFrame;
    /** The count of the calls of `repaint`, and its value when the last frame started: a frame that a resize draws at once also serves the calls before it. */
    private wants;
    private served;
    repaint(): void;
    /** Advances camera animations; returns true while any is still running. */
    private animate;
    /** The tile of a key, requested again first when its request failed and the time to try again has come. */
    private retried;
    /** The benchmark page asks for `tile` events (#360). The report itself is made on the page (demo/tile-report.mjs). */
    private tap;
    private tellLoads;
    private tapTile;
    private dropTile;
    /**
     * Makes a loaded elevation tile a part of the ground of 3D terrain, or takes it out. The tile keeps its heights in
     * each case: when terrain is switched on or off, the tiles that are there are used, and the relief does not go away.
     */
    private ground;
    private request;
    /** Builds a tile again from changed data and swaps it in when ready; the old one stays on screen meanwhile. */
    /**
     * The zoom that a tile is built for: its own level. A tile of the deepest level of its source also serves each
     * zoom past that level. The standard 3D buildings layer gives a height that depends on the zoom and on the feature
     * (it grows from 0 between zoom 15 and 15.05), so such a tile is built for the zoom of the map, and built again when
     * the zoom has changed and is still.
     */
    private buildZoom;
    /**
     * The request to build a tile. A tile of the deepest level of its source is shown at each higher zoom also. It has
     * the labels of the layers that show near the zoom of the map only (as in MapLibre GL JS), and is built again when
     * the map comes to another whole zoom. (A city has thousands of labels that show only from zoom 17.)
     */
    private build;
    private zoomBuilt;
    /**
     * A vector tile of a `sparse` source that the server does not have is built from its nearest ancestor that the server
     * has, cut to the area of the tile, at the zoom of the tile, as MapLibre GL JS cuts it (`_loadFromNearestAncestor`).
     * Its filters, lines, labels and queries are then those of its own zoom. The ancestor is drawn in its place meanwhile.
     */
    private standIn;
    /** Builds a tile again when its data is out of date, or when it was built for another zoom than it is now for. */
    private refresh;
    /**
     * The layers of a source that read feature state, when each of them is drawn from buffers of its own (a fill, a line,
     * a circle, a heatmap or a fill extrusion), so that they can be built again alone. With a symbol layer among them
     * (its labels are placed with those of the other layers) the answer is null, and the tiles are built in full.
     */
    private stateLayers;
    private stateParts;
    /** For each source, how many keys of feature state have changed, and the last of them (see `STATE_LOG`). */
    private stateLog;
    /** The rules of the layers of the last styles, by the text that a tile keeps as its rules (see `sourceSignature`). */
    private ruleSets;
    private keepRules;
    /**
     * The layers whose rules differ between two texts of rules of one source, when a tile that was built for `was` gets
     * the rules `now` with a build of these layers alone: the two have the same layers, each changed layer is a fill, a
     * line, a circle, a heatmap or a fill extrusion before and after, and they are at most half of the layers. Null
     * otherwise: the tile is then built in full.
     */
    private changedLayers;
    /**
     * Builds the layers of a tile that read feature state again, in place of all its layers, and puts their buffers in
     * place of the old ones. The tile worker gets the keys that changed since the tile had them, when the log still has
     * them, and builds nothing for a tile with none of these features.
     */
    private rebuildState;
    /** With `fresh`, the tile is fetched again (it has expired); an image tile is only ever fetched again. */
    private rebuild;
    /**
     * Sets when a tile is out of date. A response that is out of date when it arrives (or a failed request) is requested
     * again after 1 s, 2 s, 4 s and so on, as in MapLibre GL JS.
     */
    private expire;
    /** One timer for the next tile to expire: a frame then requests it again (see `refresh`). */
    private wakeAt;
    private wakeTimer?;
    private noExpiry?;
    private bySource?;
    private wake;
    /**
     * The GPU tile of an elevation tile, in its turn (see `paced`). It also gives the tile its heights, which shape 3D
     * terrain; a tile that is loaded again because it expired replaces the heights of the old one at the same moment.
     */
    /**
     * An elevation tile whose reload answered 404: it becomes a tile that the server does not have, as a vector tile in the
     * same case, and the terrain leaves its heights. (MapLibre GL JS marks the tile `errored`, which has no data, #2055.)
     */
    private demGone;
    /**
     * The border of the texture of a new elevation tile takes the edges of the loaded tiles around it, and their borders
     * take its edges, as in MapLibre GL JS (#2319). (This runs when the tile is stored, so two tiles that arrive in the
     * same frame each find the other.)
     */
    private backfill;
    private elevationTile;
    /**
     * A raster tile from the image that a tile worker decoded (see `loadImage`; none for a tile that does not exist or is empty), in its turn (see `paced`),
     * unless `wanted` says no more. (WebKit takes 1.4 to 5 ms to send one image to the GPU, and a fast zoom brought
     * dozens of them in one frame, #2068. A tile that leaves the view while it waits is dropped, and its turn sends nothing.)
     */
    private imageTile;
    private stats;
    private cameraUpdate;
    /** The camera after the last call of `cameraUpdate`: as in MapLibre GL JS, the function runs only when the camera changed, so that a map whose function always changes the camera still goes idle (#1970). */
    private cameraUpdated?;
    private frame;
    /**
     * The box of an icon of a symbol layer around the point of its feature, in pixels: left, top, right and bottom.
     * `w` and `h` are the size of the image, `turn` is `icon-rotate` in radians, and `pad` is `icon-padding`, which is
     * added before the box is turned. (The same rules as for an icon that is placed with the labels: see `placeLabels`.)
     */
    private iconBox;
    /**
     * `icon-translate` as an offset on the screen from the point (ax, ay) at Mercator x, y (0 to 1). The point is moved
     * in tile units and projected again, as the GPU draws it (see `drawIcons`).
     */
    private iconMove;
    /** The reach of the icons of each symbol layer, which a query keeps while the view and the tiles stay (see `iconReach` in engine-query.ts). */
    private reaches;
    /**
     * Gives the icons of a symbol layer that the tiles have in buffers, and that labels avoid (see `IconBatch`), their
     * space among the labels. They are always shown, so each one gets its space when the placement comes to its layer:
     * before the labels of that layer and of the layers below it, and after the labels of the layers above it, as for
     * an icon that is placed.
     */
    /**
     * Marks the raster tiles of the view that arrived less than `fade` ms ago, as MapLibre GL JS 6.17 does with
     * `raster-fade-duration`: a tile with a loaded parent or loaded children fades in over them (they are drawn below it
     * with `under`), and a tile at the edge of the view with none fades in over nothing. Another tile shows at once.
     */
    private fadeIn;
    private reserve;
}
