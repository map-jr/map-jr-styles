import { LngLat, LngLatBounds, type LngLatBoundsInput } from './lnglat.ts';
import type { FilterSpecification } from './compat-types.ts';
import { Transform, type LngLatLike } from './geo.ts';
import { type FontFaces, type ResolvedStyle } from './resolve.ts';
import type { CameraOptions, Command, EngineEvent } from './engine.ts';
import type { QueriedFeature } from './query.ts';
import type { ProjectionSpecification, ResourceType } from './compat-types.ts';
import type { AttributionOptions, GeoJSONGeometry, Renderer, SpriteInput } from './host.ts';
import { type LoadOptions } from './loader.ts';
import { type Control, type ControlPosition } from './controls.ts';
/** Logs an error with the prefix `[map-jr-gl]`, unless its message already starts with it. */
export declare const logError: (error: unknown) => void;
export interface MapOptions extends CameraOptions, LoadOptions {
    container: HTMLElement | string;
    /** The style: an object or a URL. Leave it out to give the style later with `setStyle`. */
    style?: unknown;
    /** The area that the map shows at the start (it comes before `center` and `zoom`), and options for the fit, such as `padding`. */
    bounds?: LngLatBoundsInput;
    /** The padding of the map at the start, in place for the first fit of `bounds`. Only the main API sets it. */
    startPadding?: PaddingInput;
    /** A second style sheet after that of the controls: the look of the main API (src/glass-css.ts). Only the main API sets it. */
    css?: string;
    fitBoundsOptions?: {
        padding?: number | Partial<Record<'top' | 'right' | 'bottom' | 'left', number>>;
        maxZoom?: number;
    };
    /** Keeps the camera in the fragment of the URL (`#zoom/lat/lng`), so that a link shows the same view. A string gives the camera a name in the fragment. */
    hash?: boolean | string;
    /** The number of canvas pixels for each CSS pixel, as in MapLibre GL JS. By default the map follows `devicePixelRatio`, up to 3. */
    pixelRatio?: number;
    /**
     * Where the engine (camera, placement, drawing) runs. 'worker' keeps the map smooth while the page is busy;
     * 'main' renders on the page's own thread. 'auto' picks 'worker' when the browser supports it.
     */
    renderer?: Renderer;
    /** Fallback CSS font-family for labels, used when the family a style names is not available. */
    fontFamily?: string;
    /**
     * Web fonts to load for labels, by `text-font` name, e.g. `{'Open Sans': '/fonts/open-sans.woff2'}`: the shape of
     * `font-faces` of the style and of `fonts` of the description. A style's `text-font` of "Open Sans Semibold" then
     * renders in that family at weight 600. Fonts are loaded on
     * the rendering thread, so they work with worker rendering, which cannot see fonts loaded by the page's CSS.
     * A relative URL is read against the page.
     */
    fonts?: FontFaces;
    interactive?: boolean;
    /** Changes a request before the library makes it, as in MapLibre: a new URL, headers, credentials or a referrer policy. */
    transformRequest?: RequestTransform | null;
    /** Each kind of interaction can be off from the start, as in MapLibre. */
    dragPan?: boolean;
    scrollZoom?: boolean;
    doubleClickZoom?: boolean;
    dragRotate?: boolean;
    touchZoomRotate?: boolean;
    touchPitch?: boolean;
    keyboard?: boolean;
    boxZoom?: boolean;
    minZoom?: number;
    maxZoom?: number;
    /** Largest camera tilt allowed, in degrees. The default is 60, and the limit is 180. Above 90 the camera looks up, and it sees the sky only when the map center has a height (`setCenterElevation`) that puts the camera above the ground. */
    maxPitch?: number;
    /** Whether copies of the world are drawn beside it, as in MapLibre GL JS (see `setRenderWorldCopies`). The default is `true`. */
    renderWorldCopies?: boolean;
    /** Data credits are shown by default; pass false to add your own, or options for the built-in control. */
    attributionControl?: false | AttributionOptions;
    /** Multisample antialiasing for the whole canvas. Smoother polygon edges, at a real cost in fill rate. */
    antialias?: boolean;
    /**
     * The nonce of a Content Security Policy with `style-src 'nonce-…'`. The map sets it on the `<style>` element of
     * its style sheet, which it uses where the browser cannot adopt a constructed style sheet.
     */
    nonce?: string;
}
/**
 * One kind of interaction with the map, as in MapLibre: `map.dragPan.disable()`, `map.scrollZoom.isEnabled()`.
 * A plugin that draws or edits on the map uses these to stop the map from moving.
 */
export declare class InteractionHandler {
    private on;
    constructor(on?: boolean);
    /** @internal Called by `enable()`: a map made with `interactive: false` takes touch gestures from the page then. */
    wake?: () => void;
    enable(_options?: unknown): void;
    disable(): void;
    isEnabled(): boolean;
    /** @internal Set by the map while the gesture of this handler is in progress. */
    active: boolean;
    /**
     * Whether the gesture of this handler is in progress, as in MapLibre: a drag (`dragPan`, from the press of the mouse
     * button or the first movement of a finger), a rotate drag (`dragRotate`),
     * a pinch (`touchZoomRotate`), a tilt with two fingers (`touchPitch`) or the box of a box zoom (`boxZoom`). The other
     * handlers always return false.
     */
    isActive(): boolean;
}
/** Pinch gestures. The rotation part can be turned off alone. */
export declare class TouchZoomRotateHandler extends InteractionHandler {
    rotation: boolean;
    disableRotation(): void;
    enableRotation(): void;
}
/** The `transformRequest` function of MapLibre. `resourceType` is `Tile`, `Style`, `Source`, `SpriteJSON`, `SpriteImage`, `Image`, `Glyphs` or `Font`. */
export type RequestTransform = (url: string, resourceType?: ResourceType) => {
    url: string;
    headers?: Record<string, string>;
    credentials?: RequestCredentials;
    referrerPolicy?: ReferrerPolicy;
} | undefined;
/** The changes that `updateData` of a GeoJSON source takes, as in MapLibre. */
export interface GeoJSONDiff {
    removeAll?: boolean;
    remove?: (string | number)[];
    add?: unknown[];
    update?: {
        id: string | number;
        newGeometry?: unknown;
        removeAllProperties?: boolean;
        removeProperties?: string[];
        addOrUpdateProperties?: {
            key: string;
            value: unknown;
        }[];
    }[];
}
type StyleChange = (previous: any, next: any) => any;
export type PointLike = {
    x: number;
    y: number;
} | [number, number];
/** Where `queryFeatures` looks: a point of the screen, a position (`[lng, lat]`), or the two corners of a rectangle of the screen. */
export type FeaturePlace = {
    x: number;
    y: number;
} | readonly number[] | readonly {
    x: number;
    y: number;
}[];
/** The options of `queryFeatures`. */
export interface FeatureOptions {
    /** The ids of the style layers to look in. Without it, the query looks in all style layers. */
    layers?: string[];
    /** A filter expression of the MapLibre style specification: the query returns only the features that pass it. */
    filter?: FilterSpecification;
    /**
     * At a point or a position, the distance in CSS pixels around the place within which a feature is found. It has no effect for a box or the whole map.
     * @default 3
     */
    radius?: number;
}
/** The options of `querySource`. */
export interface SourceOptions {
    /** The names of the layers of a vector tile source to look in. Without it, the query looks in all of them. */
    sourceLayers?: string[];
    /** A filter expression of the MapLibre style specification: the query returns only the features that pass it. */
    filter?: FilterSpecification;
    /**
     * At a point or a position, the distance in CSS pixels around the place within which a feature is found.
     * @default 3
     */
    radius?: number;
    /**
     * Whether each feature has `geometry`, at a point, at a position and in a query of the view.
     * @default false
     */
    geometry?: boolean;
    /**
     * At a point or a position, the zoom level of the tiles to read, rounded down and kept between `minzoom` and `maxzoom` of the source.
     * @default the zoom of the map
     */
    zoom?: number;
}
/** True for the options of a query given in the place of `at`: an object that is not a point, a position or a list. */
export declare const isOptions: (v: unknown) => v is Record<string, unknown>;
export interface RenderedQueryOptions {
    layers?: string[];
    filter?: unknown;
    validate?: boolean;
}
/** A feature from `queryRenderedFeatures` or `querySourceFeatures`: GeoJSON, with its source, its style layer and its state. */
export interface RenderedFeature {
    /** Always `'Feature'`. */
    type: 'Feature';
    /** The id of the feature in its source, if it has one. */
    id?: number | string;
    /** The geometry as GeoJSON, in longitude and latitude. Narrow it by `type` before you read `coordinates`. It is never a `GeometryCollection`. */
    geometry: Exclude<GeoJSONGeometry, {
        type: 'GeometryCollection';
    }>;
    /** The properties of the feature. */
    properties: Record<string, unknown>;
    /** The id of the source. */
    source: string;
    /** The layer of the vector tile, for a vector source. */
    sourceLayer?: string;
    /** The style layer that draws the feature. */
    layer: StyleLayer;
    /** The feature state, as `setFeatureState` set it. */
    state: Record<string, unknown>;
}
/** A layer of the style, as the style has it (the MapLibre style specification). */
export interface StyleLayer {
    /** The id of the layer. */
    id: string;
    /** The type of the layer, such as `'fill'` or `'symbol'`. */
    type: string;
    /** The id of the source of the layer. */
    source?: string;
    /** The layer of the vector tile that the layer draws. */
    'source-layer'?: string;
    /** The smallest zoom level at which the layer is drawn. */
    minzoom?: number;
    /** The zoom level from which the layer is no longer drawn. */
    maxzoom?: number;
    /** The filter of the layer. */
    filter?: unknown;
    /** The layout properties of the layer. */
    layout?: Record<string, unknown>;
    /** The paint properties of the layer. */
    paint?: Record<string, unknown>;
    /** The `metadata` of the layer. */
    metadata?: unknown;
}
export interface MapEvent {
    type: string;
    target: Map;
    point?: {
        x: number;
        y: number;
    };
    lngLat?: {
        lng: number;
        lat: number;
    };
    [key: string]: unknown;
}
type Listener = (e: MapEvent) => void;
export declare class Map {
    private options;
    protected container: HTMLElement;
    private canvas;
    protected tr: Transform;
    protected listeners: Record<string, Listener[]>;
    private send;
    private queue;
    private workers;
    protected resolved: ResolvedStyle;
    protected rawStyle: any;
    private dpr;
    private isLoaded;
    private moving;
    protected ready: boolean;
    /** The URL that the relative URLs of the style are joined to: the URL of the style, or of the page (read by `host.ts`).
     * @internal
     */
    styleBase: string;
    /** A drag with the mouse or one finger moves the map. */
    readonly dragPan: InteractionHandler;
    /** The scroll wheel and the trackpad zoom the map. */
    readonly scrollZoom: InteractionHandler;
    /** A double click or a double tap zooms in by one level. */
    readonly doubleClickZoom: InteractionHandler;
    /** A drag with the right mouse button, or with Ctrl and the left one, turns and tilts the map. */
    readonly dragRotate: InteractionHandler;
    /** A pinch with two fingers zooms and turns the map; `disableRotation()` keeps the zoom only. */
    readonly touchZoomRotate: TouchZoomRotateHandler;
    /** A drag up or down with two fingers tilts the map. */
    readonly touchPitch: InteractionHandler;
    /** The arrow keys, `+` and `-` move, turn and zoom the map while it has the focus. */
    readonly keyboard: InteractionHandler;
    /** Shift and drag draws a box, and the map zooms to it. */
    readonly boxZoom: InteractionHandler;
    private observer?;
    private cleanup;
    private inputCleanup;
    /** The last `easeTo` (or `flyTo`) and when it was sent, for a fall back from the worker before it drew (#777). */
    private eased?;
    private tilePool?;
    private removed;
    private beforeStyle;
    protected imageNames: Set<string>;
    /** The icons of the sprites of the style (`hasImage` and `listImages` count them, as MapLibre GL JS does; #2381). */
    protected spriteNames: string[];
    /** A count for each image name. It goes up when the image is added or removed, so that an image that was still loading knows that it is too late. */
    private imageTurns;
    /** The images that are SVG templates, by name. `count` is the number of variants that the engine asked for. */
    private templates;
    private sendTemplates;
    /** Draws one variant of a template: the SVG with the value of each slot, made safe for XML. */
    private addVariant;
    private imageTurn;
    private imageResolver;
    private tilesLoaded;
    /** The number of the last command to the engine that can change what is loaded. */
    private seq;
    /** The `seq` of the last jumpTo, which wrote `this.tr` in advance: an older camera report does not overwrite it (#548). */
    protected jumped: number;
    /** Whether a report of the camera fires the events of a move. The compat entry fires those of its jumps during the call instead (#2340). */
    protected loud(e: Extract<EngineEvent, {
        type: 'camera';
    }>): boolean;
    /** The reports of the engine up to this command fire no events: the release of a pinch ended the ease that they belong to (#2605). */
    private silenced;
    /**
     * True from that release until the engine reports that it is at rest. The report can come after a later `stop` (a
     * pointer that goes down stops the map), with the `seq` of that one, and it is not a movement either.
     */
    private awaitingRest;
    /** The sources whose tiles for the view are all loaded, as the engine tells it. */
    private loadedSources;
    private sourceRules;
    private sourceVersion;
    /** Global state values set at runtime, on top of the style's defaults. */
    private globalState;
    protected zooming: boolean;
    protected rotating: boolean;
    protected pitching: boolean;
    protected rolling: boolean;
    /** Height grids of loaded elevation tiles (3D terrain), mirrored from the engine. */
    private heights;
    private pending;
    private nextQuery;
    /** Only in this library: the thread that draws the map, `'worker'` or `'main'`. */
    renderer: 'worker' | 'main';
    /** The page asked for `renderer: 'worker'` by name. Only then does a fall back to the main thread warn (#792). */
    private askedWorker;
    constructor(options: MapOptions);
    private pixelRatio?;
    /** Sets the number of canvas pixels for each CSS pixel. Without a value, the map follows the screen again. */
    setPixelRatio(ratio?: number | null): this;
    private measure;
    /** A number for each style that the map was given. After an `await`, a style that is not the last one is dropped. */
    private styleTurn;
    /** The first style is on its way (see `start`). */
    private starting;
    private firstChange?;
    private start;
    private restarted;
    /** A restart for a lost context ran: the next loss before a first frame is an error. A move for a custom layer does not count (#1993). */
    private retried;
    private restarting;
    /** The restart moves the engine to this thread for a custom layer (see `toMainThread`). */
    private movingToMain;
    /** What addImage was given, by name: a restart sends the images again. */
    protected imageInputs: globalThis.Map<string, [string | ImageData | {
        width: number;
        height: number;
        data: Uint8Array | Uint8ClampedArray;
    } | CanvasImageSource, ImageOptions]>;
    /**
     * Starts the engine again on a new canvas, with the camera, style, images, markers and state that the map has now.
     * This is how the map recovers when the browser takes the WebGL context away, which phones do to save memory.
     */
    private restart;
    /**
     * @internal Moves the engine of a map that draws in a worker to this thread, as `restart` does after a lost context
     * but without the events of a lost context. The compat entry calls it for its first custom layer (#1730). It
     * waits for the start or a restart that runs, and does nothing when the engine is on this thread already.
     */
    protected toMainThread(): Promise<void>;
    /**
     * A new engine (after a fall back or a restart) runs the last `easeTo` for the time that is left; #777, #807. An
     * `easeTo` that has not ended (`settle` forgets it) and whose time ran out ends at its target at once, and not where
     * the old engine stopped: the time can run out during a slow start, or before the loss is seen, while the page is
     * blocked (#1757).
     */
    private resumeEase;
    /** The engine of the last start has drawn a frame. */
    private drew;
    /** The number of the last `ping` that the engine has answered. */
    private pong;
    private lostAt;
    private watchTurn;
    /**
     * Watches a new engine. With `limit`, the engine must show for that many seconds that it draws: it reports its first
     * frame, and it answers the question of each second (`ping`) in an animation frame, which draws nothing when the
     * map is at rest (#2562). An engine that has no first frame at the end, or has not answered the question that it got
     * 3 seconds before the end, counts as an engine without a WebGL context. (Safari on a machine without a GPU: a worker draws one frame and then takes no messages and draws
     * nothing, and no event says so.)
     *
     * A second counts only while the page is visible and the map has a size, because an engine draws no frame without
     * them. The clock is a timer and not the frames of the page.
     */
    private watch;
    /**
     * The development build only: when the page has set `__mapJrDebug` to an array, the map writes there what it does
     * about a lost WebGL context, each entry as [milliseconds since the page started, what, data]. The array holds at
     * most 400 entries. Each call is behind `__DEV__`, so the production build has none of this.
     */
    private note;
    /**
     * The engine has no WebGL context: the browser says so, or (`silent`) the engine did not draw in the time that
     * `watch` gave it. An engine that drew before starts again in the same way. An engine in a worker that loses the
     * context before its first frame, or within 10 seconds of the loss before, or that did not draw in its time, would
     * fail again: the engine then starts on the main thread. An engine on the main thread that was started again
     * already and fails before its first frame, or does not draw in its time, is an error.
     */
    private contextLost;
    /** Says that the engine goes to the main thread: a warning for `renderer: 'worker'`, and with `'auto'` only a note of the development build. */
    private fellBack;
    /** Sends again what an engine gets through commands, and not through the style. A new engine needs it. */
    protected resend(): void;
    /** Requests the JSON and the image of each sheet of a sprite, by URL, as the engine asks for them (see `loadIcons`). */
    private spriteFiles;
    /** Runs the engine on this thread. Its code is a separate chunk, fetched only when this path is taken. */
    private startMainEngine;
    private unavailable?;
    /**
     * No engine could start, usually because the browser has no WebGL2. The container gets a message in place of an
     * empty canvas, and the caller reports the error that this returns. An application changes the message with CSS
     * (`.map-jr-unavailable`), or avoids it with `supported()`. When the container holds a first view from the server, the
     * message is a bar at the top and the first view stays.
     */
    private cannotShow;
    /** @internal Runs before each frame while it is set: on the main renderer inside the frame, and with a worker after it (#2128). */
    protected setBeforeFrame(fn: ((images: string[]) => void) | null): void;
    private beforeFrame?;
    /** Set while the pixels of `render()` are sent: they do not repaint (#2279). */
    private fromRender;
    /** @internal Sends a command to the engine. */
    protected post(c: Command, transfer?: Transferable[]): void;
    /** Sends a command. A value that structured clone refuses (a Vue reactive proxy, #242) is sent as a JSON copy. */
    private deliver;
    protected seen?: {
        zoom: number;
        bearing: number;
        pitch: number;
        roll: number;
    };
    /**
     * The last pointer move of a drag pan whose `drag` event has not fired. As in MapLibre GL JS, `drag` fires after the
     * `move` of the frame that applies the move, once for the moves of one frame (or at the release).
     */
    private dragMove?;
    /** The `seq` of the `pan` of `dragMove`: an older camera report fires `move` without it (#2157). */
    private dragSeq;
    /**
     * A drag with one pointer and the worker renderer (#38): the number of its first `pan`, the ground that the engine
     * grabbed (known from its first report), and the pointer positions that the page has placed (`x`, `y`, at the time
     * `t`), will place in the next frame (`next`) and has just received (`pend`). The page moves its own camera as the
     * engine does and places the HTML markers from it in the frame in which the worker draws the move. Placed from the
     * camera that the engine reports, they trailed the map by a frame. (The page does not grab the ground itself: its
     * camera can be behind the engine's, for example when a drag stops an `easeTo`.)
     */
    private held;
    /** @internal What places the HTML markers and popups of this map (see `held`). */
    readonly overlays: Set<() => void>;
    /** The `idle` report of the worker that waited for the page to show its frame (see `onEngineEvent`). */
    private shown?;
    /** The size of the drawing buffer after the last resize, as the engine reports it, and the time until which an `idle` waits for the canvas to have it (see `onEngineEvent`). */
    private buffer?;
    /**
     * In WebKit the first task that reads the canvas of a worker after a frame came, with `drawImage`, `toDataURL` or
     * `createImageBitmap`, reads blank pixels, and each later task reads the frame (#965). This read is that first one.
     * The page makes it at the engine's first frame and when an `idle` report comes, in tasks before the page fires `idle`.
     */
    private firstRead;
    /** The compat entry holds `idle` while a custom layer has not started: its first frame is not drawn yet (#2134). */
    protected holdIdle(): boolean;
    private onEngineEvent;
    /** A glyph file did not load (once for each file): the main entry fires `error`, and the compat entry warns (#2951). */
    protected glyphsFailed(error: Error): void;
    /**
     * Adds a listener for an event; `on(type, layerId, listener)` hears `click`, `mousemove`, `mouseenter` and
     * `mouseleave` over the features of a style layer. The event then has the features as `e.features`.
     * (The type of the result is `unknown`: the compat entry returns a `Subscription` instead of the map, #675.)
     */
    on(type: string, a: string | string[] | Listener, b?: Listener): unknown;
    off(type: string, a: string | string[] | Listener, b?: Listener): this;
    /** The layer ids of `on(type, layerIds, listener)` (one id or an array, as in MapLibre GL JS), or null for `on(type, listener)`. */
    private layerArg;
    private wantsFrames;
    protected transformRequest: RequestTransform | null;
    /** Sets or removes the function that changes each request (for example, to add a header). */
    setTransformRequest(fn: RequestTransform | null): this;
    /** Tells the engine which requests need a question to this thread. */
    private sendRequestRules;
    private rulesSent;
    private requestRules;
    /** What to do with one request: the transform first, then a custom protocol if the URL has one. */
    private answer;
    /** The controllers of the protocol requests that run: `remove()` aborts them. */
    private protocolAborts;
    /** A `fetch` for requests that this thread makes itself (the style, its sources, GeoJSON data), with the timeout of `withTimeout`. */
    protected fetchAs: (kind: string) => typeof fetch;
    /** (For the control `styles()`, which loads the styles of its pictures as the map loads its style.) @internal */
    _fetch: (kind: string) => typeof fetch;
    protected layerListeners: {
        type: string;
        layers: string[];
        fn: Listener;
    }[];
    /** The `mouseenter` and `mouseleave` listeners whose layers are under the pointer. */
    private hovered;
    private hoverBusy;
    private dispatchLayerEvents;
    once(type: string, fn: Listener): this;
    /** Only in this library: sets the CSS cursor over the map, such as `'pointer'` over something that the user can click. `''` restores the default. */
    setCursor(cursor: string): this;
    /**
     * Calls the listeners of the event `type` with `data` as the event, as in MapLibre GL JS. Controls and plugins use it for their own events.
     * (A subclass that sends an event later returns a promise for that moment: the default action of the map waits for it.)
     */
    fire(type: string, data?: Record<string, unknown>): void | PromiseLike<unknown>;
    /** Returns the map center. */
    getCenter(): LngLat;
    /** Returns the zoom level. */
    getZoom(): number;
    /** Returns the bearing in degrees clockwise from north. */
    getBearing(): number;
    /** Returns the pitch in degrees from straight down. */
    getPitch(): number;
    /** Returns the roll in degrees: the turn of the camera about its line of sight. */
    getRoll(): number;
    /** Returns the smallest zoom level that the user can reach. */
    getMinZoom(): number;
    /** Returns the largest zoom level that the user can reach. */
    getMaxZoom(): number;
    /** Returns the element that holds the map. */
    getContainer(): HTMLElement;
    /** Returns the canvas that the map draws on. */
    getCanvas(): HTMLCanvasElement;
    /**
     * Only in this library: returns a promise of the map as an image. It waits until the map is idle, draws one frame and gives the canvas of that frame as a Blob
     * (`type` and `quality` as in `HTMLCanvasElement.toBlob`; the default is PNG). It works with both renderers: the
     * drawing buffer of the main renderer can be cleared after each frame, so the image is taken in the same task as the frame.
     */
    toBlob(type?: string, quality?: number): Promise<Blob>;
    /**
     * As in MapLibre: `false` from a call of `setStyle`, a style edit, a source change or a camera move until the next
     * complete frame (the frame that fires `idle`).
     */
    loaded(): boolean;
    /** A `setStyle` whose style has not come yet. */
    private styleLoading;
    /** Whether the camera moves now, by the user or by a camera method. */
    isMoving(): boolean;
    project(lngLat: LngLatLike): {
        x: number;
        y: number;
    };
    /** Converts a point of the screen, in CSS pixels from the top left corner of the map, to a position. */
    unproject(point: {
        x: number;
        y: number;
    } | [number, number]): LngLat;
    /** Only in this library: whether the far side of the globe hides a position from the camera. It is always `false` for Mercator. */
    isLocationOccluded(lngLat: LngLatLike): boolean;
    /** Returns the smallest box that contains the visible map. */
    getBounds(): LngLatBounds;
    jumpTo(o: CameraInput): this;
    /**
     * `aroundPoint` ([x, y], CSS pixels) keeps the place under that point where it is (the compat entry turns its option `around`, a position, into it). `offset` ([x, y] or {x, y}, CSS pixels) puts `center` at that distance from the center of the view, as in
     * MapLibre GL JS. `easing` maps the time (0 to 1) to the progress (0 to 1); it is sampled into a table of 65
     * values, because a function cannot be sent to the engine's worker.
     */
    easeTo(o: CameraInput & {
        duration?: number;
        aroundPoint?: [number, number];
        offset?: PointLike;
        easing?: (t: number) => number; /** @internal The zoom to add to the zoom that the engine has when the ease starts (`zoom` is then the page's estimate). */
        zoomBy?: number;
    }): this;
    /** @internal Called when `easeTo` has sent an animation (not a jump). The compat entry starts the movement here. */
    protected easeStarted(_c: Extract<Command, {
        type: 'ease';
    }>): void;
    /**
     * @internal Fires `zoomstart`, `rotatestart` and `pitchstart` in the call of an animation for the axes that it changes,
     * after `movestart`, as MapLibre GL JS does (#2474). The reports of the engine then fire no second start.
     */
    protected startAxes(c: {
        zoom?: number;
        bearing?: number;
        pitch?: number;
        roll?: number;
        fly?: unknown;
    }): void;
    /** @internal Starts a movement now, with `movestart`, instead of at the first report of the engine. */
    protected begin(): void;
    /**
     * @internal An `easeTo` or `flyTo` during a drag, as in MapLibre GL JS: the drag goes on, `movestart` fires in the call
     * for the ease, and the end of the ease fires `moveend` while the pointer is still down. The release then fires
     * `dragend` and a second `moveend` (#2469).
     */
    protected beginDuringDrag(): void;
    /** @internal Ends an ease that runs during a gesture, with its end events: the gesture goes on (#2591). */
    protected endEase(): void;
    /** The zoom, rotate and pitch of the gesture while an ease runs during it. */
    private gestureAxes;
    private easedDuringDrag;
    /** The command that began the movement: a report of the engine from before it does not end the movement. */
    private beganAt;
    /**
     * Moves the camera along a curve that zooms out and back in, with the options of `flyTo` of MapLibre GL JS 6.17.
     * The defaults are `curve` 1.42 and `speed` 1.2, and without `duration` the duration follows from the distance.
     * The engine computes the curve, also in a worker, from these options.
     */
    flyTo(o: Parameters<Map['easeTo']>[0] & FlyOptions): this;
    private flight?;
    /** Stops the animation of the camera, where it is. */
    stop(): this;
    /**
     * The center and zoom that fit `bounds` ([west, south, east, north] or [[west, south], [east, north]]) in view at
     * `bearing` (degrees, default 0), as in MapLibre GL JS. `offset` ([x, y] or {x, y}, CSS pixels) moves the box by that much from the middle of the view.
     */
    cameraForBounds(bounds: LngLatBoundsInput, o?: {
        padding?: PaddingInput;
        maxZoom?: number;
        bearing?: number;
        offset?: PointLike;
    }): {
        center: {
            lng: number;
            lat: number;
        };
        zoom: number;
        bearing: number;
    };
    fitBounds(bounds: Parameters<Map['cameraForBounds']>[0], o?: Parameters<Map['cameraForBounds']>[1] & {
        duration?: number;
    }): this;
    private limits;
    /**
     * Sets whether copies of the world are drawn beside it, as in MapLibre GL JS. With `false`, the view stays inside
     * -180 to 180 degrees of longitude, no tiles of other copies are loaded or drawn, and markers and popups stay at the
     * longitude that they were given. As in MapLibre GL JS, the view does not move now: the next camera change keeps it inside.
     * @param copies `undefined` is `true` and `null` is `false`, as in MapLibre GL JS.
     */
    setRenderWorldCopies(copies?: boolean | null): this;
    /** Returns whether copies of the world are drawn beside it. */
    getRenderWorldCopies(): boolean;
    /**
     * Sets the smallest zoom level that the user can reach.
     * @param z The zoom level. `undefined` or `null` restores the default, -2.
     */
    setMinZoom(z?: number | null): this;
    /**
     * Sets the largest zoom level that the user can reach.
     * @param z The zoom level. `undefined` or `null` restores the default, 22.
     */
    setMaxZoom(z?: number | null): this;
    private pitchWarned?;
    /**
     * Sets the largest pitch that the user can reach, in degrees. A value above 180 is limited to 180 and warns once.
     * Above 90 the camera looks up. The camera stays at or above sea level (above the ground with 3D terrain): a pitch
     * that would put it lower is reduced, and the zoom changes with it, as in MapLibre GL JS. Give the center a height
     * with `setCenterElevation` to look up from higher.
     * @param p The pitch. `undefined` or `null` restores the default, 60.
     */
    setMaxPitch(p?: number | null): this;
    private pitchCap;
    private centreHeld?;
    /** The height that a camera option `elevation` gives the center (see `setCenterElevation`); `undefined` keeps it. */
    private heldFrom;
    /**
     * Gives the map center a height of its own, in meters above sea level, or puts it back on the ground with `null` (the
     * default). The camera keeps its distance and its pitch from the center, so with a center high above the ground a
     * pitch above 90 looks up at the sky from above the ground. While the center has a height, it does not follow 3D terrain.
     * @param meters The height in meters, or `null` for the ground (3D terrain, or sea level without it).
     */
    setCenterElevation(meters: number | null): this;
    /** Returns the height of the map center in meters: the height that `setCenterElevation` gave, or else the height of the ground there, multiplied by the exaggeration of 3D terrain (0 without 3D terrain). */
    getCenterElevation(): number;
    /** Returns the largest pitch that the user can reach, in degrees. */
    getMaxPitch(): number;
    /** Returns the smallest pitch that the user can reach, in degrees. */
    getMinPitch(): number;
    /**
     * Sets the smallest pitch that the user can reach, in degrees, from 0 to the largest pitch.
     * @param p The pitch. `undefined` or `null` restores the default, 0.
     */
    setMinPitch(p?: number | null): this;
    /** Keeps the map center inside a box (`[[west, south], [east, north]]`), or lifts the restriction with `null`. */
    setMaxBounds(bounds?: LngLatBoundsInput | null): this;
    /** Returns the box that the map center stays in, or `null` when there is none. */
    getMaxBounds(): {
        getWest: () => number;
        getSouth: () => number;
        getEast: () => number;
        getNorth: () => number;
        toArray: () => number[][];
    } | null;
    /** Returns the ratio of device pixels to CSS pixels that the canvas uses. */
    getPixelRatio(): number;
    /** Returns the elevation of the ground at a position in meters, multiplied by the exaggeration as in MapLibre GL JS, or `null` without 3D terrain. */
    queryTerrainElevation(lngLat: LngLatLike): number | null;
    /**
     * Whether the data of one source is loaded for the current view. As in MapLibre, an id that the style does not have
     * fires `error`, and the result is `undefined` then.
     */
    isSourceLoaded(id: string): boolean;
    /** Loads the tiles of a source again, for example after the data behind its URL changed. */
    refreshTiles(sourceId: string): this;
    /** The data of a source changed: the source is not loaded until the engine says so. */
    private unloaded;
    /** Whether the style has loaded. (A move to this thread for a custom layer keeps the style: no `style.load` follows it; #1992.) */
    isStyleLoaded(): boolean;
    /** Whether the tiles of the current view have loaded. */
    areTilesLoaded(): boolean;
    zoomIn(): this;
    zoomOut(): this;
    /** Draws the map again in the next frame. */
    triggerRepaint(): void;
    /** @internal The container observer calls this; `first` is true for the first call of each observer. The compat entry skips it when the size has not changed, as MapLibre GL JS does. */
    protected observed(_first: boolean): void;
    /** @internal Whether an animation that `easeTo` sent runs now, also before the engine reports its first frame. */
    protected easing(): boolean;
    /** @internal The compat entry fires `resize` in `resize()`, so the report of the engine fires nothing. */
    protected fireResize: boolean;
    /** Reads the size of the container again and resizes the map to it. Call it after a change of the size that the map does not see. */
    resize(): this;
    private restyles;
    /** The last change of the style that the engine has got (`restyles`: the last that the page asked for). */
    private restyled;
    private newStyle;
    /** The new style came from `setStyle` without `diff`: its paint values do not transition (#960). */
    private instant;
    /** The events after the style changed. `style.load` is only for a whole new style (the first one, or `setStyle`). */
    /** The video and canvas sources (video.ts): loaded with the first style that has one, `0` while it loads. */
    private videos?;
    private syncVideos;
    private styleEvents;
    /** After `reportTiles()`: a tile of the source has loaded (for a class that extends this one). */
    protected tileLoaded(_source: string, _z: number, _x: number, _y: number): void;
    /** @internal The bearing at which the inertia of a rotate drag ends (the compat entry snaps it north, #1834). */
    protected spinBearing(bearing: number): number;
    private wantsTiles;
    /** Asks the engine to report each tile that loads (one message for each tile), for `tileLoaded`. */
    protected reportTiles(): void;
    /** Called when the style has changed, before it is resolved (for a class that extends this one). */
    protected styleChanged(): void;
    /** The buffer of a GeoJSON source that gives none, in pixels; `undefined` keeps the default of the tiles (16). */
    protected geojsonBuffer(): number | undefined;
    /** The `raster-fade-duration` of a raster layer that gives none, in ms: 0 here, so that a tile shows at once. */
    protected rasterFade(): number;
    /** Whether tiles stay when they expire (see `refreshExpiredTiles` of the compat entry). */
    protected noExpiry(): boolean;
    /** The labels of each source collide only with labels of the same source (`crossSourceCollisions: false` of the compat entry). */
    protected bySource?: boolean;
    private reloadPending;
    /** The next resolve of the style uses `resolved` as it is, without requests (see `restyle`). */
    private reuse;
    /** The layer types of the style that were last reported as unsupported, joined, so that each new set warns one time (#1594). */
    private unsupportedTold;
    private warnUnsupported;
    /**
     * `reuse`: the style has not changed, and the engine needs it again (a new engine after a fall back). It is used only
     * when no other change waits or is being resolved.
     */
    private restyle;
    private restyleQueued;
    private resolveRestyle;
    /** The style resolved for the engine. A projection of `addProjection` comes first: its code loads on demand (projection-stubs.ts). */
    private resolveNow;
    /**
     * The globe (globe.ts) for `project`, `unproject` and the overlays on this thread, loaded with the first style that
     * draws a globe (#463). A map without a globe never loads it. (The engine has the same code built in.)
     */
    private globeReady;
    /** The code that `tr.globe` has or waits for (`globe`, or the name of a flat projection), and its load. */
    private globeName?;
    private globeLoad;
    /**
     * Sets the projection of the camera on this thread (and keeps the camera in its world with `fit`), and moves the
     * markers and popups when it changes.
     */
    private setProj;
    private projectionWarned;
    /**
     * Why the map must render on this thread for its projection: a CRS of `addProjection`, or a projection of it that
     * reprojects Mercator tiles and has no `definition` (see `flats` of geo.ts).
     */
    private mainOnly;
    /** Warns once per map for a projection that the library does not draw (it draws Mercator). */
    private checkProjection;
    /**
     * Sets the projection of the style to `'mercator'`, `'globe'`, `'identity'`, `'equal-earth'`, `'equirectangular'`
     * or the name of a projection of `addProjection`. As in MapLibre GL JS, `null` is the default (Mercator), and the
     * call fires `projectiontransition` when the name of the projection changes. MapLibre GL JS does not have
     * `equal-earth` and `equirectangular`.
     */
    setProjection(projection?: ProjectionSpecification | null): this;
    /** The projection of the style as it was given (`undefined` when the style has none), as in MapLibre GL JS. */
    getProjection(): ProjectionSpecification | undefined;
    /** Runs a change to the style JSON now, or as soon as the style has been fetched. */
    protected editStyle(fn: (style: any) => void): this;
    protected layerIndex(style: any, id: string): any;
    getStyle(): any;
    protected featureStates: Record<string, Record<string, Record<string, unknown>>>;
    private warnedTextId;
    /** Sends the states of the features in `keys` that changed; `null` for a feature that has no state any more. */
    private sendFeatureState;
    /**
     * Merges `state` into a feature's state, which `feature-state` expressions in paint properties read (hover and
     * selection highlights). The feature needs an `id`. Tiles showing the source are rebuilt in the background.
     */
    setFeatureState(feature: {
        source: string;
        sourceLayer?: string;
        id: number | string;
    }, state: Record<string, unknown>): this;
    getFeatureState(feature: {
        source: string;
        sourceLayer?: string;
        id: number | string;
    }): Record<string, unknown>;
    /** Removes one key of a feature's state, a feature's whole state (no `key`), or all state of a source (no `id`). */
    removeFeatureState(target: {
        source: string;
        sourceLayer?: string;
        id?: number | string;
    }, key?: string): this;
    /** The values `global-state` expressions read: the style's `state` defaults with anything set since. */
    getGlobalState(): Record<string, unknown>;
    /** Sets one global state value (`null` or `undefined` returns it to the style's default); layers that read it update. */
    setGlobalStateProperty(name: string, value: unknown): this;
    /** Turns 3D terrain on (`{source, exaggeration}`, naming a raster-dem source) or off (`null`). */
    setTerrain(terrain: {
        source: string;
        exaggeration?: number;
    } | null): this;
    /** Replaces the sprites of the style, or removes them with `null`. */
    setSprite(url: string | SpriteInput[] | null): this;
    /** Returns the `terrain` of the style, or `null` when the map has no 3D terrain. */
    getTerrain(): {
        source: string;
        exaggeration?: number;
    } | null;
    /** Sets the light on buildings: its anchor, position (distance, azimuth, polar angle), color and intensity. */
    setLight(light: {
        anchor?: 'map' | 'viewport';
        position?: [number, number, number];
        color?: string;
        intensity?: number;
    }): this;
    /** Sets the sky above the horizon and the fog on 3D terrain (the `sky` of the style); `null` removes them. */
    setSky(sky?: Record<string, unknown> | null): this;
    /** The `sky` of the style: `undefined` when the style has none, and `null` after `setSky(null)` removed it. */
    getSky(): Record<string, unknown> | null | undefined;
    /** A source or a style that cannot be used: the map reports it, and draws the rest of the style or keeps its style. */
    private sourceFailed;
    /**
     * The JSON of a style: a copy of an object, or the answer of a URL. A style comes from another party: one without a
     * list of layers is an error here, before the map and the engine read the layers (#539).
     */
    private loadStyle;
    /** `transformStyle` gets the style before and the new style, and returns the style to use (as in MapLibre). */
    setStyle(style: unknown, options?: {
        transformStyle?: StyleChange;
        diff?: boolean;
    }): Promise<void>;
    /** Returns the style layer with this id as an object of the style specification (`id`, `type`, `paint`, `layout` and the others), or `undefined`. */
    getLayer(id: string): any;
    /** The source's specification. GeoJSON sources also get MapLibre's `setData(data)` to replace their contents. */
    getSource(id: string): any;
    private clusterIndexes;
    private clusterIndex;
    /**
     * MapLibre's `updateData`: adds, removes and changes features of a GeoJSON source by their id (the `id` of the
     * feature, or the property that `promoteId` names). The new data replaces the old in one step.
     */
    private updateGeoJSON;
    /** The diffs of `updateData` that wait for the URL of a GeoJSON source, with the call number they started from. */
    private diffQueues;
    /** The number of the newest call that set the data of each GeoJSON source: an answer for an older call is dropped. */
    private dataCalls;
    /** The request of the newest `setData` with a URL of each GeoJSON source, while it loads. */
    private dataAborts;
    /** The source objects that the map copied from the description and may change (#857). */
    private ownSources;
    /** Fires `sourcedata` and `data` when a source has loaded. (The compat entry fires MapLibre's `sourceDataType` events before them.) */
    protected loadedEvents(id: string): void;
    private setGeoJSON;
    private sendGeo;
    /**
     * The data of each GeoJSON source that the engine has, and its options as text. `undefined`: as in `resolved` (the
     * style that a new engine starts with; `resend` sets it so).
     */
    private geoSent?;
    /** The newest data of each GeoJSON source that waits to be sent to the engine at the end of the task. */
    private geoPending;
    /** The GeoJSON sources whose last data the engine has not yet indexed (see `geojsonDone`). */
    private geoBusy;
    private geoQueued;
    /** The change of the style (`restyles`) at the time of the `setData` that waits in `geoPending`, for each source. */
    private geoTurns;
    addSource(id: string, source: object): this;
    removeSource(id: string): this;
    addLayer(layer: {
        id: string;
    }, beforeId?: string): this;
    removeLayer(id: string): this;
    /** Changes the zooms at which a layer is drawn, without a new style. `undefined` or `null` removes the bound. */
    setLayerZoomRange(id: string, minzoom?: number | null, maxzoom?: number | null): this;
    private setProp;
    /** Sets the value of a paint property of a style layer. */
    setPaintProperty(layerId: string, name: string, value: unknown): this;
    /** Sets the value of a layout property of a style layer. */
    setLayoutProperty(layerId: string, name: string, value: unknown): this;
    /**
     * The visibility and the filter that a layer had before the last `setLayoutProperty` of `visibility` or `setFilter`, until the next
     * `idle`. MapLibre GL JS answers `queryRenderedFeatures` from the tiles that are drawn, which are built with the old
     * values until the source reloads, so the query keeps using them until then (#2364).
     */
    private queryStale;
    /** @internal Only the compat entry keeps the old values (MapLibre GL JS behavior); the main API answers with the current ones. */
    protected keepsOldQuery: boolean;
    /** @internal Called when the old values of the queries are dropped at `idle`. */
    protected staleCleared(): void;
    private keepForQuery;
    /** The layers that the page has hidden or shown. Their tiles are built also while they are hidden: the next change is at once. */
    private toggled;
    /** The layers that the engine hides after the last style, as it reported them (#1032). */
    private hidden;
    /** Sets the filter of a style layer. */
    setFilter(layerId: string, filter: unknown): this;
    /**
     * Adds the style sheet of the container, the controls and the message of `cannotShow` to the root node of the
     * container, once for each root: the document, or the shadow root of a map inside one (#47). A container that is
     * not in a document yet gets it in the page, and again in its root when it is attached (the resize observer).
     */
    private styles;
    private corners;
    private controls;
    addControl(control: Control, position?: ControlPosition): this;
    /** Removes a control that `addControl` added. */
    removeControl(control: Control): this;
    /** Whether the map has this control. */
    hasControl(control: Control): boolean;
    /** Only in this library: loads more web fonts for labels after the map is created. See the option `fonts`. */
    addFonts(faces: FontFaces): this;
    /** What `addFonts` was given: a new engine gets it again. */
    private fontsAdded;
    /**
     * Makes an image available to `icon-image` under `name`, and returns a promise of the map; MapLibre GL JS returns the map. `source` may be an SVG document (rasterized at the
     * screen's pixel density, so it stays sharp), an image URL, or anything drawable such as an ImageBitmap or canvas.
     * `width`/`height` are the display size in CSS pixels; they default to the image's natural size.
     *
     * An SVG document with slots (`{{name}}`) is a template. It is drawn one time for each different set of values that
     * the features of a layer give its slots: see "images" in docs/reference/description.md.
     */
    addImage(name: string, source: string | CanvasImageSource | ImageData | {
        width: number;
        height: number;
        data: Uint8Array | Uint8ClampedArray;
    }, options?: ImageOptions): Promise<this>;
    /** Throws when raw pixels do not have width × height × 4 values. Both entries call it before anything else, so that the compat entry throws as MapLibre GL JS does (#2233). */
    protected checkPixels(name: string, source: Parameters<Map['addImage']>[1], method?: string): void;
    /** `variant`: the image is one variant of a template. It is not an image that the page added, and it is not looked at for slots. */
    private putImage;
    /** Removes an image that `addImage` added. */
    removeImage(name: string): this;
    /**
     * Replaces the pixels of an image added earlier, keeps its options (stretch, content, sdf) and returns a promise of the map; MapLibre GL JS returns the map. As MapLibre GL JS
     * does. When the new pixels have the size of the old ones, they are copied into the texture in place and the map
     * redraws without placing its icons again. Another size replaces the image as `addImage` would. (#949)
     * Pixels and drawables go to the map at the end of the task: of several calls in one task, only the last is sent (#979).
     */
    updateImage(name: string, source: Parameters<Map['addImage']>[1]): Promise<this>;
    /** The sources that `updateImage` got in this task, by image name (see `updateImage`). */
    private updates;
    /** Two canvases that scale images: one holds raw pixels, and the other draws at the stored size. */
    private scratch;
    private sendUpdates;
    /** Whether the map has an image with this name: an image that `addImage` added or an icon of a sprite of the style (`<id>:name` for a sprite that is not `default`). */
    hasImage(name: string): boolean;
    /**
     * Sets a function that supplies images on demand, as in MapLibre GL JS. When a style asks for an `icon-image` nothing provides, the resolver is called with
     * its name and may call `addImage` (it can be async). This is how generated icons such as highway shields work:
     * encode what to draw in the name, and build the SVG for it here. `later` is true for a name after the first of a
     * `coalesce` of images that the map has none of (#2827).
     */
    setMissingStyleImageResolver(resolver: ((id: string, later?: boolean) => void | Promise<void>) | null): this;
    /** (`then` makes the result from the answer. The promise that the caller gets is kept, so that `drop` can find it.) */
    protected ask<T, R = T>(command: (id: number) => Command, then?: (answer: T) => R): Promise<R>;
    /** @internal For the benchmark page (#360): the engine fires a `tile` event for each step of a tile and for each frame. */
    _tileReport(on: boolean): void;
    private tapped;
    /** Rejects the queries that have no answer yet. The engine that had them is gone, so no answer can come. */
    private drop;
    /**
     * Only in this library: returns a promise of the features that the style layers draw, the top one first. `MapInstance.queryFeatures` of the main API is this method.
     * `at` is a point of the screen (`{x, y}`), a position (`[lng, lat]`), a rectangle of the screen (two points), or
     * nothing for the whole map; the options can come in its place (`queryFeatures({layers})`).
     */
    queryFeatures(at?: FeaturePlace | LngLatLike | FeatureOptions, o?: FeatureOptions): Promise<RenderedFeature[]>;
    /**
     * Only in this library: returns a promise of the features of the tile data of the source `sourceId`. They need no style layer, and at a position they need not
     * be on the screen (the tile is fetched if necessary). `at` is a point of the screen or a position, or nothing for the
     * tiles of the view; the options can come in its place. `MapInstance.querySource` of the main API is this method.
     */
    querySource(sourceId: string, at?: FeaturePlace | LngLatLike | SourceOptions, o?: SourceOptions): Promise<QueriedFeature[]>;
    /**
     * The features that the style layers draw at a point or in a rectangle of the screen (the whole map when no
     * geometry is given), from the top layer down. The arguments and the features are those of MapLibre GL JS.
     *
     * The tile data is in a worker, so the complete result is a promise: `await map.queryRenderedFeatures(...)`.
     * The value is also an array, for code that uses the result at once as MapLibre permits. As an array it has the
     * features of the GeoJSON sources whose data is in the style (which the page can read itself), and not those of
     * tile sources. Plugins that draw and edit on the map query their own GeoJSON sources in this way.
     */
    /** What a query for drawn features needs: the rectangle of the screen, the layers to ask, and how to make the result. */
    protected rendered(geometry?: PointLike | [PointLike, PointLike] | RenderedQueryOptions, options?: RenderedQueryOptions): {
        box: [number, number, number, number];
        sets: {
            layer: string;
            source: string;
            sourceLayer: string | undefined;
            filter: any;
            also: unknown;
            radius: number;
            size: {
                line?: boolean;
                a: unknown;
                b: unknown;
                o?: unknown;
                zoom: number;
                scale?: number;
            } | undefined;
            ring: boolean;
            pitch: [boolean, boolean] | undefined;
            translate: [number, number] | undefined;
        }[];
        features: (found: QueriedFeature[]) => RenderedFeature[];
    };
    /** The features that the style layers draw in the geometry that `rendered` takes, from the top layer down. */
    private queryLayers;
    /** Only in this library: returns a promise of the elevation of the ground in meters at a position, from the raster-dem source of the style, or `null` where it has no data. */
    queryElevation(at: LngLatLike | {
        x: number;
        y: number;
    }, options?: {
        source?: string;
        zoom?: number;
    }): Promise<number | null>;
    private embedded;
    /** Replaces `<image href="https://...">` inside an SVG with the picture's data, fetched once per URL. */
    private embedImages;
    private dragging;
    /** True from `dragstart` to `dragend`: a pinch whose center does not move has no drag events, as in MapLibre GL JS (#2530). */
    private dragged;
    /** @internal Set by the input: ends the gesture of the pointers that are down, as `stop()` of MapLibre GL JS does. */
    protected dropGesture?: () => void;
    /**
     * @internal Ends the gesture that runs, as `stop()` of MapLibre GL JS does (#2529): an ease during it ends with its end
     * events, then `dragend` and the end events of the zoom, rotate and pitch of the gesture fire, and the pointers that stay
     * down move nothing. The gesture has no `moveend`, as there.
     */
    protected endGesture(): void;
    /**
     * Ends the movement of a gesture at its release: the end events of its zoom, rotate and pitch, then `moveend`. An
     * ease that runs on keeps its own (#2530).
     */
    private released;
    /** Ends the zoom, rotate and pitch of a gesture whose drag goes on, with their end events (#2651). */
    private endAxes;
    /** The command at which `endAxes` ran: an older report of the engine starts no zoom, rotate or pitch again. */
    private axesEnded;
    /** The release of a pinch that waits for the next report of the engine to end the ease that runs (see `released`). */
    private pendingRelease?;
    private flushRelease;
    /** @internal True while the inertia of a gesture starts its ease: the movement goes on, and the ease does not end it. */
    protected inertial: boolean;
    private awaitingInertia;
    private engineMoving;
    /** The `seq` of the last turn of a rotate drag, and of the last command whose camera the engine has reported. */
    private turned;
    private reported;
    /** @internal True while the engine has not reported the camera of the last turn of a rotate drag: the worker renderer
     * reports it in a later frame, which can come after the release (#2152). */
    turnPending(): boolean;
    /** @internal Ends the movement that runs now, with its end events (the compat entry's `jumpTo` stops it so, #2340). */
    protected halt(): void;
    /** Ends a movement: the end events of zoom, rotate, pitch and roll, then `moveend`. */
    private settle;
    private gated?;
    private holdTouch?;
    /** @internal Set by `cooperativeGestures`: returns true when the gesture is blocked (the page scrolls). */
    get gate(): ((gestureType: 'wheel_zoom' | 'touch_pan', e: Event) => boolean) | undefined;
    /** Called when the movement of the map ends: ends the activity of `scrollZoom` 200 ms later. */
    private wheelDone?;
    set gate(fn: ((gestureType: 'wheel_zoom' | 'touch_pan', e: Event) => boolean) | undefined);
    private bindInput;
    /** Only in this library: returns the attribution texts of the sources of the style as they are written, which can be HTML that the attribution control shows. */
    getAttributions(): string[];
    remove(): void;
}
/** Padding as MapLibre takes it: one number for all sides, or any of the four sides. */
export type { PaddingInput } from './geo.ts';
import type { PaddingInput } from './geo.ts';
/** The options of `flyTo` that `easeTo` does not have, as in MapLibre GL JS. */
export interface FlyOptions {
    /**
     * How far the camera zooms out on the way: a larger value zooms out further.
     * @default 1.42
     */
    curve?: number;
    /**
     * The average speed of the flight, relative to `curve`.
     * @default 1.2
     */
    speed?: number;
    /** The average speed of the flight in screens per second. It overrides `speed`. */
    screenSpeed?: number;
    /** The zoom level at the top of the flight. It overrides `curve`. */
    minZoom?: number;
    /** The longest duration of the flight in milliseconds, without `duration`: a longer flight jumps to the target instead. */
    maxDuration?: number;
}
export type CameraInput = Omit<CameraOptions, 'padding'> & {
    padding?: PaddingInput;
};
export declare const projectionName: (type: unknown) => string;
/** Options for `addImage`, as in MapLibre, plus an explicit size in CSS pixels. */
export interface ImageOptions {
    width?: number;
    height?: number;
    /** How many image pixels make one CSS pixel (2 for a "@2x" image). */
    pixelRatio?: number;
    /** For icons fitted around text: the ranges that may stretch and the box the text sits in, in image pixels. */
    stretchX?: [number, number][];
    stretchY?: [number, number][];
    content?: [number, number, number, number];
    textFitWidth?: 'stretchOrShrink' | 'stretchOnly' | 'proportional';
    textFitHeight?: 'stretchOrShrink' | 'stretchOnly' | 'proportional';
    /** The image is a signed distance field in its alpha channel: `icon-color` and `icon-halo-*` recolor it. Default false. */
    sdf?: boolean;
}
