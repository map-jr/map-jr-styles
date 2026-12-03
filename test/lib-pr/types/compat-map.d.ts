import { Map as CoreMap, type CameraInput, type PointLike, type RenderedQueryOptions, type PaddingInput, type FlyOptions } from './map.ts';
import type { Command, EngineEvent } from './engine.ts';
import type { SpriteInput } from './host.ts';
import { type LngLatLike } from './geo.ts';
import { LngLat } from './lnglat.ts';
import type { AddLayerObject, StyleImageInterface, GeoJSONFeature, MapGeoJSONFeature, MapEventType, MapLayerEventType, Source, MapOptions, EaseToOptions, StyleSwapOptions, FitBoundsOptions, QuerySourceFeatureOptions, FeatureIdentifier, StyleSpecification, Subscription } from './compat-types.ts';
/**
 * The error class of MapLibre GL JS for a failed request, for `new` and `instanceof`. The `error` event, and the promise
 * of `loadImage`, give an `AJAXError` for a request that failed with an HTTP status (0 when there was no response). Its
 * `statusText` is empty and its `body` is an empty `Blob`, because this library does not keep them.
 */
export declare class AJAXError extends Error {
    status: number;
    statusText: string;
    url: string;
    body: Blob;
    constructor(status: number, statusText: string, url: string, body: Blob);
}
/**
 * The types of `on`, `once`, `off` and `getSource` as in MapLibre GL JS: the event of a listener follows from the name
 * of the event, and a name that is not in the list gets an event of the type `any`. (Types only: the methods are those
 * of the core map.)
 */
export interface Map {
    /**
     * Adds a listener and returns a `Subscription`, as in MapLibre GL JS: `unsubscribe()` removes that listener, as
     * `off` with the same arguments does. With `layerId`, the event is one of a layer. `on` does not return the map, so
     * calls of `on` cannot be chained.
     */
    on<T extends keyof MapLayerEventType>(type: T, layerId: string | string[], listener: (e: MapLayerEventType[T]) => void): Subscription;
    on<T extends keyof MapEventType>(type: T, listener: (e: MapEventType[T]) => void): Subscription;
    on(type: string, listener: (e: any) => void): Subscription;
    on(type: string, layerId: string | string[], listener: (e: any) => void): Subscription;
    /**
     * Calls `listener` one time, for the next event of `type`, as in MapLibre GL JS. With `layerId`, the event is one of a
     * layer (`click` on that layer, for example). Without `listener`, `once` returns a promise of the event.
     */
    once<T extends keyof MapEventType>(type: T, listener: (e: MapEventType[T]) => void): this;
    once(type: string, listener: (e: any) => void): this;
    once<T extends keyof MapLayerEventType>(type: T, layerId: string | string[], listener: (e: MapLayerEventType[T]) => void): this;
    once<T extends keyof MapEventType>(type: T, layerId?: string | string[]): Promise<MapEventType[T]>;
    once(type: string, layerId?: string | string[]): Promise<any>;
    /** Removes a listener that `on` added, as in MapLibre GL JS. Pass the same type, layer id and function as to `on`. */
    off<T extends keyof MapLayerEventType>(type: T, layerId: string | string[], listener: (e: MapLayerEventType[T]) => void): this;
    off<T extends keyof MapEventType>(type: T, listener: (e: MapEventType[T]) => void): this;
    off(type: string, listener: (e: any) => void): this;
    off(type: string, layerId: string | string[], listener: (e: any) => void): this;
    /**
     * Returns the specification of the source with this id and the methods of its type, or `undefined` when the style has
     * no such source. MapLibre GL JS returns an object of a source class; see "Source methods" in docs/reference/maplibre-differences.md for the methods.
     */
    getSource<T extends Source = Source>(id: string): T | undefined;
    /** Moves the camera to a view with an animation of 500 ms unless `o` sets `duration`, as in MapLibre GL JS. */
    easeTo(o: EaseToOptions, eventData?: EventData): this;
    /**
     * Replaces the style with a style URL or a style object, and returns a promise that settles when the new style has
     * loaded. MapLibre GL JS returns the map.
     */
    setStyle(style: unknown, options?: StyleSwapOptions): Promise<void>;
    /** The style, as in MapLibre GL JS. It is `undefined` before the map has a style. */
    getStyle(): StyleSpecification;
}
/** The fields that a camera method copies onto the events of its move, as `eventData` in MapLibre GL JS. */
type EventData = Record<string, unknown>;
type XY = {
    x: number;
    y: number;
};
/**
 * A point in pixels, as `Point` of `@mapbox/point-geometry`, which MapLibre GL JS exports, with all of its methods.
 * A method whose name starts with `_` changes the point and returns it; the others return a new point.
 */
export declare class Point {
    x: number;
    y: number;
    constructor(x: number, y: number);
    static convert(p: Point | [number, number] | XY): Point;
    clone(): Point;
    add(p: XY): Point;
    sub(p: XY): Point;
    multByPoint(p: XY): Point;
    divByPoint(p: XY): Point;
    mult(k: number): Point;
    div(k: number): Point;
    rotate(a: number): Point;
    rotateAround(a: number, p: XY): Point;
    matMult(m: number[]): Point;
    unit(): Point;
    perp(): Point;
    round(): Point;
    mag(): number;
    equals(p: XY): boolean;
    dist(p: XY): number;
    distSqr(p: XY): number;
    angle(): number;
    angleTo(b: XY): number;
    angleWith(b: XY): number;
    angleWithSep(x: number, y: number): number;
    private set;
    _matMult(m: number[]): this;
    _add(p: XY): this;
    _sub(p: XY): this;
    _mult(k: number): this;
    _div(k: number): this;
    _multByPoint(p: XY): this;
    _divByPoint(p: XY): this;
    _unit(): this;
    _perp(): this;
    _rotate(a: number): this;
    _rotateAround(a: number, p: XY): this;
    _round(): this;
}
export declare class Map extends CoreMap {
    /** As in MapLibre GL JS, a query answers with the old `visibility` and filter of a layer until `idle` (#2364). */
    protected keepsOldQuery: boolean;
    /** The answers that were asked with the old values are dropped, so the next call asks the engine again. */
    protected staleCleared(): void;
    /** As in MapLibre GL JS: with it on, the wheel zooms only with Ctrl (⌘ on a Mac), and one finger scrolls the page. */
    readonly cooperativeGestures: {
        enable(): void;
        disable: () => void;
        isEnabled: () => boolean;
        isActive: () => boolean;
        isBypassed: (event: MouseEvent | WheelEvent | PointerEvent) => boolean;
    };
    /**
     * The text of a UI string from the option `locale`, with the keys of MapLibre GL JS. For a key that the option does
     * not have it returns undefined, and the control uses its own English text.
     * The controls and the hint of `cooperativeGestures` call it.
     */
    _getUIString(key: string): string | undefined;
    private uiLocale?;
    /** As in MapLibre, a `Point` with methods (`dist`, `sub`, …), not a plain object. */
    project(lngLat: LngLatLike): Point;
    protected tileLoaded(sourceId: string, z: number, x: number, y: number): void;
    /** The last tile that loaded, for each source (see `querySourceFeatures`). */
    private lastTile;
    /** The version of this library, as the member `version` of a map of MapLibre GL JS. */
    get version(): string;
    /** The controls on the map, in the order they were added. vue-maplibre-gl reads this private member of MapLibre GL JS. */
    get _controls(): import("./controls.ts").Control[];
    private added?;
    /** The request manager of MapLibre GL JS, with the one member that wrappers read: `@watergis/maplibre-gl-export` passes `_transformRequestFn` to the map that it draws. */
    get _requestManager(): {
        _transformRequestFn: import("./map.ts").RequestTransform | null;
    };
    /** The function that `setTransformRequest` or the option `transformRequest` set, or null, as in MapLibre GL JS 6.19. */
    getTransformRequest(): import("./map.ts").RequestTransform | null;
    private unsupported;
    /**
     * A mistake or an option with no effect (#2133). With `strict: true` it throws in both builds; production throws the
     * code E90, its link and `key` (#2148). The warning, once per map and key, is in the development build only. Callers
     * pass `__DEV__ ? text : ''`, so that the production build has no text.
     */
    private mistake;
    private warned;
    /** `strict: true`: what gives a warning or an `error` event for code written for MapLibre GL JS throws an error. */
    private strict;
    /** The map draws on the main thread, which custom layers need: it was made with `renderer: 'main'`, or a custom layer moved it there. */
    private mainThread;
    /** The custom layers of the map start when their file has loaded. */
    private custom?;
    private customLayers?;
    /**
     * As in MapLibre GL JS, `idle` comes after a frame that drew the custom layers: while the first one waits for the move
     * to this thread and for its file, the map is not idle. Starting the layers sends a numbered command, so the next
     * `idle` follows a frame that drew them (#2134).
     */
    protected holdIdle(): boolean;
    /** A glyph file that did not load is a warning, as in MapLibre GL JS, and not an `error` (the owner's decision on #2951). */
    protected glyphsFailed(error: Error): void;
    private customStarting;
    /** The custom layers by id. A copy of the style (made when the map restores a lost WebGL context) gets them back from here. */
    private customs?;
    /** One warning for code that used the array of a query without `await`, when the array was not complete. */
    private incomplete;
    /**
     * Returns the tiles that cover the view as plain objects `{canonical: {z, x, y, key}, wrap, overscaledZ, key}`; MapLibre GL JS
     * returns `OverscaledTileID` objects. `minzoom` is 0 and `maxzoom` 30 when they are left out.
     */
    coveringTiles(o: {
        tileSize: number;
        minzoom?: number;
        maxzoom?: number;
        roundZoom?: boolean;
    }): {
        canonical: {
            z: number;
            x: number;
            y: number;
            key: string;
        };
        wrap: number;
        overscaledZ: number;
        key: string;
    }[];
    /** The camera options that look from `from` at `altitudeFrom` meters to `to` at `altitudeTo` meters, as in MapLibre GL JS. */
    calculateCameraOptionsFromTo(from: LngLatLike, altitudeFrom: number, to: LngLatLike, altitudeTo?: number): {
        center: LngLat;
        elevation: number;
        zoom: number;
        pitch: number;
        bearing: number;
    };
    /** The camera options that put the camera at `cameraLngLat` and `cameraAlt` meters with this rotation, as in MapLibre GL JS. */
    calculateCameraOptionsFromCameraLngLatAltRotation(cameraLngLat: LngLatLike, cameraAlt: number, bearing: number, pitch: number, roll?: number): {
        center: LngLat;
        elevation: number;
        zoom: number;
        bearing: number;
        pitch: number;
        roll: number | undefined;
    };
    /** The center and zoom that put `anchorLocation` at `anchorScreenPoint`, at `zoom` (default: the zoom of the map), as in MapLibre GL JS. */
    calculateAnchoredCameraOptions(o: {
        anchorLocation: LngLatLike;
        anchorScreenPoint: PointLike;
        zoom?: number;
    }): {
        center: LngLat;
        zoom: number;
    };
    private unclamped?;
    /**
     * With `false`, the map center keeps its height (`setCenterElevation`) instead of following the ground, as in MapLibre
     * GL JS. With `true` (the default), the center goes back onto the ground.
     */
    setCenterClampedToGround(clamped: boolean): void;
    /** Returns whether the map center follows the ground, `true` unless `setCenterClampedToGround(false)` was called. */
    getCenterClampedToGround(): boolean;
    /**
     * Sets the vertical field of view of the camera in degrees, as in MapLibre GL JS: the value is clamped to 0.1 to 150,
     * the zoom stays, and the map fires `movestart`, `move` and `moveend`. The default is 36.87.
     */
    setVerticalFieldOfView(fov: number, eventData?: EventData): this;
    /** Returns the vertical field of view of the camera in degrees (36.87 by default). */
    getVerticalFieldOfView(): number;
    /**
     * Sets the height of the map center in meters, as in MapLibre GL JS. It lasts only after `setCenterClampedToGround(false)`:
     * while the center is clamped to the ground, the ground height replaces it in the next frame, and the call warns once.
     */
    setCenterElevation(elevation: number, eventData?: EventData): this;
    /**
     * Has no effect: the map does not draw tile borders. Reading it returns the value that was set.
     * @default false
     */
    get showTileBoundaries(): boolean;
    set showTileBoundaries(v: boolean);
    /**
     * Has no effect: the map does not draw the padding. Reading it returns the value that was set.
     * @default false
     */
    get showPadding(): boolean;
    set showPadding(v: boolean);
    /**
     * Has no effect: the map does not draw collision boxes. Reading it returns the value that was set.
     * @default false
     */
    get showCollisionBoxes(): boolean;
    set showCollisionBoxes(v: boolean);
    /**
     * Has no effect: the map has no overdraw view. Reading it returns the value that was set.
     * @default false
     */
    get showOverdrawInspector(): boolean;
    set showOverdrawInspector(v: boolean);
    private debugDraw;
    private setDebug;
    /**
     * As in MapLibre GL JS, the map calls the function before a frame in which the camera changed and draws the camera
     * that it returns, when the map draws on the main thread (`renderer: 'main'`). With the worker renderer the map does
     * not apply what the function returns, and it warns once when the function changes the camera.
     */
    setTransformCameraUpdate(fn?: ((tr: CameraLike) => CameraChanges | undefined) | null): this;
    /** The function that the engine calls before each frame: it applies the camera that the function of `setTransformCameraUpdate` returns. */
    private cameraFrame;
    /** The camera that the last frame drew after the function of `setTransformCameraUpdate` changed it. */
    private drawn?;
    private cameraUpdate?;
    /** The last cameras of the map: a controlled map's state can be a few `move` events behind, and that is no change. */
    private recent?;
    private checkCameraUpdate;
    /**
     * Sets the pitch in degrees above which raster tiles are filtered anisotropically, as in MapLibre GL JS: the far part
     * of a pitched raster map is then sharper. `null` or `undefined` sets the default, 20. A value outside 0 to 180 throws.
     */
    setAnisotropicFilterPitch(pitch?: number | null): this;
    /** Returns the pitch in degrees above which raster tiles are filtered anisotropically (20 by default). */
    getAnisotropicFilterPitch(): number;
    /**
     * Changes the level of detail of the tile cover of a pitched view for one source, or for all sources, as in MapLibre GL JS.
     * A value below 1 counts as 1.
     */
    setSourceTileLodParams(maxZoomLevelsOnScreen: number, tileCountMaxMinRatio: number, sourceId?: string): this;
    /** The parameters of `setSourceTileLodParams` by source: a new engine gets them again (#1050). */
    private lods;
    /** A new engine (after a lost context or a fall back) gets what the calls of this entry set: the constraint and the parameters of the tile cover; #1050. */
    protected resend(): void;
    /** As in MapLibre GL JS, `fn(lngLat, zoom)` returns `{center, zoom}` and replaces the constraint of the camera; null restores it. */
    setTransformConstrain(fn?: ((lngLat: LngLat, zoom: number) => {
        center: LngLatLike;
        zoom: number;
    }) | null): this;
    /**
     * Sets the step of the zoom, as in MapLibre GL JS: above 0, a camera method ends at the nearest multiple of it.
     * `cameraForBounds` and `fitBounds` end at the multiple below.
     */
    setZoomSnap(snap: number): this;
    /** Returns the step of the zoom that the option `zoomSnap` or `setZoomSnap` set, or 0 when the zoom does not snap. */
    getZoomSnap(): number;
    private zoomSnap;
    private snapped;
    cameraForBounds(...args: Parameters<CoreMap['cameraForBounds']>): {
        center: {
            lng: number;
            lat: number;
        };
        zoom: number;
        bearing: number;
    };
    /** @internal (A turn of a mouse wheel ends at a multiple of zoomSnap, as in MapLibre GL JS.) */
    /** @internal As in MapLibre GL JS, the inertia of a rotate drag that ends closer to north than bearingSnap ends at bearing 0 (#1834). */
    protected spinBearing(bearing: number): number;
    protected post(c: Command, transfer?: Transferable[]): void;
    /**
     * As in MapLibre GL JS: each event of the map also goes to `parent.fire`, as one object with the fields of `data`
     * (or of what the function `data` returns), while `parent.listens(type)` is true.
     */
    setEventedParent(parent?: {
        fire(e: object): unknown;
        listens?(type: string): boolean;
    } | null, data?: object | (() => object)): this;
    private parent?;
    fire(type: string | {
        type: string;
    }, data?: Record<string, unknown>): void | PromiseLike<unknown>;
    /**
     * Creates a map with the options of MapLibre GL JS, and the options `renderer`, `strict`, `fonts`, `fontFamily` and
     * `nonce` of this library.
     */
    constructor(options: MapOptions & {
        strict?: boolean;
    });
    constructor(options: MapOptions & {
        strict?: boolean;
        [option: string]: unknown;
    });
    private imagesSeen;
    private imagesTurn;
    private imagesFor?;
    private styleImageNames;
    private resolver;
    setMissingStyleImageResolver(resolver: ((id: string) => void | Promise<void>) | null): this;
    /** Makes an image available to `icon-image` under `name`, and returns a promise of the map; MapLibre GL JS returns the map. The image can be a `StyleImageInterface` whose `data` is a `StyleImageWebGLData`, as in MapLibre GL JS. */
    addImage(name: string, image: Parameters<CoreMap['addImage']>[1] | StyleImageInterface, options?: Parameters<CoreMap['addImage']>[2]): Promise<this>;
    private webglImages?;
    private drawImages?;
    /** Replaces the pixels of an image added earlier and keeps its options. An image of another size, or a name that has no image, fires an `error` event and changes nothing, as in MapLibre GL JS. Returns a promise of the map; MapLibre GL JS returns the map. */
    updateImage(name: string, image: Parameters<CoreMap['addImage']>[1] | StyleImageInterface): Promise<this>;
    removeImage(name: string): this;
    private animated;
    private dropAnimated;
    private renderImages;
    private sentPixels;
    private styleImage;
    private styleImages;
    private refused;
    /**
     * Adds a control to a corner of the map, as in MapLibre GL JS.
     * @param position `'top-left'`, `'top-right'`, `'bottom-left'` or `'bottom-right'`. When it is left out, the corner that `getDefaultPosition()` of the control returns, or else `'top-right'`.
     */
    addControl(control: Parameters<CoreMap['addControl']>[0], position?: Parameters<CoreMap['addControl']>[1]): this;
    private warnedTypes?;
    /**
     * Adds a style layer below the layer `beforeId`, or on top when `beforeId` is left out, as in MapLibre GL JS.
     * A custom layer needs the map to draw on the main thread. A map that draws in a worker starts again on the main thread at its first custom layer, with its camera, style, sources, images and state. The map draws a custom layer only while the projection is Mercator.
     * A layer type that the library does not draw writes the warning of a loaded style, once for each type added with `addLayer`, for each map.
     */
    addLayer(layer: AddLayerObject, beforeId?: string): this;
    /** As in MapLibre GL JS, a GeoJSON source without `buffer` keeps 128 pixels around each tile (the main entry keeps 16). */
    protected geojsonBuffer(): number;
    /** As in MapLibre GL JS, a raster layer without `raster-fade-duration` fades a tile in over 300 ms (the main entry shows it at once). */
    protected rasterFade(): number;
    private keepExpired;
    /** As in MapLibre GL JS, `refreshExpiredTiles: false` keeps a tile when it expires. */
    protected noExpiry(): boolean;
    /** Removes a style layer, as in MapLibre GL JS. */
    removeLayer(id: string): this;
    private styleUrl;
    /** The URL given as the option `style` or to the latest call of `setStyle`, as it was written; `null` when that was an object or nothing. */
    getStyleUrl(): string | null;
    /** Whether the map has a listener for the event `type`, a listener for a layer included. */
    listens(type: string): boolean;
    /** Adds a source to the style, as in MapLibre GL JS. */
    addSource(id: string, source: object): this;
    /** Removes a source from the style, as in MapLibre GL JS. */
    removeSource(id: string): this;
    /**
     * Moves the camera to a view without an animation, as in MapLibre GL JS.
     * As in MapLibre GL JS, the events of the move fire before the call returns: `movestart`, `move`, the zoom, rotate and
     * pitch events of what changed, and `moveend`. A movement that runs, other than a gesture, ends first with its end events.
     * As in MapLibre GL JS, `eventData` goes onto the events of this move (`movestart` to `moveend`, and the zoom,
     * rotate and pitch events). A later camera call or user input replaces it; a nested call (fitBounds calls flyTo) keeps it.
     */
    jumpTo(o: CameraInput, eventData?: EventData): this;
    /**
     * As in MapLibre GL JS, a movement that runs ends during the call, with its end events and no `move`, and a gesture
     * ends too: an ease during it fires its end events, then `dragend` fires. The reports of the engine up to
     * this command fire no events.
     */
    stop(): this;
    /** The command of the last jump and its camera: the engine's reports up to that command, or with that camera after
     * other commands, fire no events, because the jump fired them during the call (#2340). (After a restart of the engine,
     * whose commands count from 0 again, only the camera counts.) */
    private hushed;
    private hushedAt?;
    protected loud(e: Extract<EngineEvent, {
        type: 'camera';
    }>): boolean;
    /** The events of jumps that wait: a jump from a listener of these events fires its own after them, as in MapLibre GL JS. */
    private waiting?;
    private moved;
    /** As in MapLibre GL JS, `around` is a position: the core takes the screen point of it (`aroundPoint`), computed at the start. */
    private anchored;
    /**
     * As `scheduleSegment` of MapLibre GL JS, an animation that starts while another runs ends the old movement during
     * the call, with its end events, and fires `movestart` for the new one. A gesture is not stopped, and a nested call
     * (`fitBounds` calls `flyTo`) leaves this to the outer call.
     */
    private interrupting;
    protected easeStarted(c: Extract<Command, {
        type: 'ease';
    }>): void;
    /**
     * Moves the camera to fit a box, as in MapLibre GL JS: it flies there as `flyTo` does, or eases there as `easeTo` does when `o` sets `linear`.
     * The zoom fits the box as seen from above, turned by `bearing`. As in MapLibre GL JS, `offset` moves the fitted view and then the move, so it counts twice. The other options of `o` (`pitch`, `duration`, `speed`, `curve`, `essential` and the rest) go to that move.
     * @param eventData Fields that the events of this move carry.
     */
    fitBounds(bounds: Parameters<CoreMap['fitBounds']>[0], o?: FitBoundsOptions, eventData?: EventData): this;
    /**
     * Moves the map so that the box between the screen points `p0` and `p1` (CSS pixels) fills the view at `bearing`. The method
     * is that of MapLibre GL JS 6.17, and the options are those of `fitBounds`.
     */
    fitScreenCoordinates(p0: PointLike, p1: PointLike, bearing: number, o?: FitBoundsOptions, eventData?: EventData): this;
    /** As `_fitInternal` of MapLibre GL JS 6.17: the options of the call go onto the move, and the fit flies unless `linear` is set. */
    private fit;
    private camera;
    private moveData?;
    /** True from a gesture until its snap to north (see the constructor). */
    private byHand;
    private gesturing?;
    private nested;
    protected fireResize: boolean;
    flyTo(o: EaseToOptions & FlyOptions, eventData?: EventData): this;
    protected observed(first: boolean): void;
    /**
     * Reads the size of the container again and resizes the map to it. As in MapLibre GL JS, it fires `movestart`, `move`,
     * `resize` and `moveend` during the call, also when the size has not changed, and only `resize` while the map moves.
     * The observer of the container calls it, so a change of the size fires them once more.
     * @param eventData Fields that the events carry.
     */
    resize(eventData?: EventData): this;
    /** Sets the padding in CSS pixels: the space at the edges that other things cover, such as a side panel. The map center moves to the middle of the rest. */
    setPadding(padding: PaddingInput, eventData?: EventData): this;
    /** Returns the padding of the map in CSS pixels, as `{top, right, bottom, left}`. */
    getPadding(): {
        top: number;
        right: number;
        bottom: number;
        left: number;
    };
    /** Moves the map center to a position without an animation, as in MapLibre GL JS. */
    setCenter(center: LngLatLike, eventData?: EventData): this;
    /** Sets the zoom level without an animation, as in MapLibre GL JS. */
    setZoom(zoom: number, eventData?: EventData): this;
    /** Sets the bearing in degrees without an animation, as in MapLibre GL JS. */
    setBearing(bearing: number, eventData?: EventData): this;
    /** Sets the pitch in degrees without an animation, as in MapLibre GL JS. */
    setPitch(pitch: number, eventData?: EventData): this;
    /** Sets the roll in degrees (the turn of the camera about its line of sight) without an animation, as in MapLibre GL JS. */
    setRoll(roll: number, eventData?: EventData): this;
    /** Turns the map to bearing 0 with an animation of 1000 ms unless `o` sets `duration`, as in MapLibre GL JS. */
    resetNorth(o?: {
        duration?: number;
    }, eventData?: EventData): this;
    /** Turns the map to bearing 0 and pitch 0 with an animation of 1000 ms unless `o` sets `duration`, as in MapLibre GL JS. */
    resetNorthPitch(o?: {
        duration?: number;
    }, eventData?: EventData): this;
    /** Moves the map center to a position with an animation of 500 ms unless `o` sets `duration`, as in MapLibre GL JS. */
    panTo(center: LngLatLike, o?: {
        duration?: number;
    }, eventData?: EventData): this;
    /** Moves the map by `offset` in CSS pixels with an animation of 500 ms unless `o` sets `duration`, as in MapLibre GL JS. */
    panBy(offset: [number, number], o?: {
        duration?: number;
    }, eventData?: EventData): this;
    /** Changes the zoom level with an animation of 500 ms unless `o` sets `duration`, as in MapLibre GL JS. */
    zoomTo(zoom: number, o?: {
        duration?: number;
    }, eventData?: EventData): this;
    /** Increases the zoom level by 1 with an animation of 500 ms unless `o` sets `duration`, as in MapLibre GL JS. */
    zoomIn(o?: {
        duration?: number;
    }, eventData?: EventData): this;
    /** Decreases the zoom level by 1 with an animation of 500 ms unless `o` sets `duration`, as in MapLibre GL JS. */
    zoomOut(o?: {
        duration?: number;
    }, eventData?: EventData): this;
    /** Changes the bearing in degrees with an animation of 500 ms unless `o` sets `duration`, as in MapLibre GL JS. */
    rotateTo(bearing: number, o?: {
        duration?: number;
    }, eventData?: EventData): this;
    /** The option `bearingSnap` in degrees: a gesture that ends closer to north than this turns the map north. */
    private bearingSnap;
    /**
     * Turns the map to bearing 0 when the bearing is less than the option `bearingSnap` (7 degrees by default) from
     * north, as in MapLibre GL JS.
     */
    snapToNorth(o?: {
        duration?: number;
    }, eventData?: EventData): this;
    /** Returns the elevation of the ground at the map center in meters, as `getCenterElevation` does. */
    getCameraTargetElevation(): number;
    /** Whether the zoom level changes now, by the user or by a camera method. */
    isZooming(): boolean;
    /** Whether the bearing changes now, by the user or by a camera method. */
    isRotating(): boolean;
    /** Whether the roll changes now, by a camera method. */
    isRolling(): boolean;
    /** Whether the pitch changes now, by the user or by a camera method. */
    isPitching(): boolean;
    /** Returns the container of the map. MapLibre GL JS returns an element inside the container, which this library does not have. */
    getCanvasContainer(): HTMLElement;
    /** Removes the map and its controls from the page, as in MapLibre GL JS. */
    remove(): void;
    /** Draws the map again in the next frame. */
    redraw(): this;
    /**
     * For wrappers that read the private `style` of MapLibre GL JS: `_loaded`, `updateImage`, and `tileManagers` (also
     * `sourceCaches`) with the id, type and `vectorLayerIds` of each source. Before the style has resolved, `_loaded` is
     * `false` and there are no sources, as in MapLibre GL JS. `projection.subdivisionGranularity` has the values of
     * MapLibre GL JS 6.17 for the projection of the style (#1453).
     */
    get style(): {
        _loaded: boolean;
        projection: {
            subdivisionGranularity: {
                fill: {
                    getGranularityForZoomLevel: (z: number) => number;
                };
                line: {
                    getGranularityForZoomLevel: (z: number) => number;
                };
                tile: {
                    getGranularityForZoomLevel: (z: number) => number;
                };
                stencil: {
                    getGranularityForZoomLevel: (z: number) => number;
                };
                circle: number;
            };
        };
        tileManagers: Record<string, {
            _source: {
                id: string;
                type: string;
                vectorLayerIds?: string[];
            };
        }>;
        sourceCaches: Record<string, {
            _source: {
                id: string;
                type: string;
                vectorLayerIds?: string[];
            };
        }>;
        updateImage: (name: string, image: Parameters<CoreMap['addImage']>[1]) => void;
    };
    /** For wrappers that read the private `transform` of MapLibre GL JS: `center`, `zoom`, `bearing`, `pitch`, `roll`, `elevation` and `isPaddingEqual`, as a copy of the camera. */
    get transform(): {
        center: LngLat;
        zoom: number;
        bearing: number;
        pitch: number;
        roll: number;
        elevation: number;
        padding: {
            top: number;
            right: number;
            bottom: number;
            left: number;
        };
        isPaddingEqual: (p: PaddingInput) => boolean;
    };
    /** The camera that wrappers compare their state with (`transform`); MapLibre GL JS 6 has this name, and 5 has `_getTransformForUpdate`. */
    getTransformForUpdate(): {
        center: LngLat;
        zoom: number;
        bearing: number;
        pitch: number;
        roll: number;
        elevation: number;
        padding: {
            top: number;
            right: number;
            bottom: number;
            left: number;
        };
        isPaddingEqual: (p: PaddingInput) => boolean;
    };
    _getTransformForUpdate(): {
        center: LngLat;
        zoom: number;
        bearing: number;
        pitch: number;
        roll: number;
        elevation: number;
        padding: {
            top: number;
            right: number;
            bottom: number;
            left: number;
        };
        isPaddingEqual: (p: PaddingInput) => boolean;
    };
    /** `_stop(true)` is how wrappers stop the camera while they keep gestures; here it is `stop()`. */
    _stop(_allowGestures?: boolean): this;
    _render(): void;
    _update(): void;
    /** Returns the fields of the light that the style sets, or `{}` when the style has no light. */
    getLight(): {
        anchor?: string;
        position?: number[];
        color?: string;
        intensity?: number;
    };
    /** Returns the ids of the style layers, from the bottom layer up. */
    getLayersOrder(): string[];
    /** Returns the value of a paint property as the style sets it, or `undefined` when the style does not set it. */
    getPaintProperty(layerId: string, name: string): unknown;
    /** Returns the value of a layout property as the style sets it, or `undefined` when the style does not set it. */
    getLayoutProperty(layerId: string, name: string): unknown;
    /** Returns the filter of a style layer, or `undefined` when it has none. */
    getFilter(layerId: string): unknown;
    /** Moves a style layer below the layer `beforeId`, or to the top when `beforeId` is left out. */
    moveLayer(id: string, beforeId?: string): this;
    /** Returns the sprites of the style as `{id, url}` objects. A sprite that the style gives as one URL has the id `'default'`. */
    getSprite(): SpriteInput[];
    /** Adds a sprite sheet with an id and a URL to the style, as in MapLibre GL JS. Its images have the names `id:name`. */
    addSprite(id: string, url: string): this;
    /** Removes the sprite sheet with this id from the style. */
    removeSprite(id: string): this;
    /** Returns the URL of the glyph files of the style, or `null` when the style has none. */
    getGlyphs(): string | null;
    /** Sets the URL of the glyph files of the style. The map loads them from this URL. */
    setGlyphs(url: string | null): this;
    /** Returns the `font-faces` of the style, or `null` when the style has none. */
    getFontFaces(): Record<string, unknown> | null;
    /** Replaces the `font-faces` of the style, or removes them with `null`. */
    setFontFaces(faces: Record<string, unknown> | null): this;
    /** Merges `state` into the feature state of one feature. A feature without an `id` changes nothing. */
    setFeatureState(feature: FeatureIdentifier, state: Record<string, unknown>): this;
    /** Returns the feature state of one feature. A feature without an `id` returns `{}`. */
    getFeatureState(feature: FeatureIdentifier): Record<string, unknown>;
    private hasId;
    /**
     * Returns `{data, pixelRatio, sdf}` and the other options of an image that `addImage` added, or `undefined`. Raw pixels and drawable sources (canvas, image,
     * bitmap) come back as `{width, height, data}` with RGBA pixels, as in MapLibre; a URL or SVG text comes back as given.
     */
    getImage(name: string): {
        pixelRatio: number;
        sdf: boolean;
        data: unknown;
        width?: number;
        height?: number;
        stretchX?: [number, number][];
        stretchY?: [number, number][];
        content?: [number, number, number, number];
        textFitWidth?: 'stretchOrShrink' | 'stretchOnly' | 'proportional';
        textFitHeight?: 'stretchOrShrink' | 'stretchOnly' | 'proportional';
    } | undefined;
    /** Returns the names of the images that the map has: the icons of the sprites of the style (`<id>:name` for a sprite that is not `default`) and the images that `addImage` added. */
    listImages(): string[];
    /** Fetches and decodes the image at a URL, and returns a promise of `{data}` with an `ImageBitmap`, as in MapLibre GL JS. */
    loadImage(url: string): Promise<{
        data: ImageBitmap;
    }>;
    /** The code for queries on the page, loaded when the style has a GeoJSON source with its data in the style. */
    private syncQuery?;
    /**
     * The data of a GeoJSON source, when the page has it: the data is in the style, or the page has fetched it for a
     * query before. If not, the page fetches it now (the browser has it in its cache already) and then fires the data
     * events of the source, so that code that listens for them asks again.
     */
    private geoData;
    private geoKept;
    /**
     * Returns the features of a source in the tiles of the present view, as an array that is also a promise; MapLibre GL JS
     * returns only the array. The features are all the features of those tiles, as in MapLibre GL JS, and
     * also
     * those that no layer draws and those outside the view. As with `queryRenderedFeatures`, the result is an array
     * that can also be awaited: at once it has the features of a GeoJSON source whose data the page has (clusters too),
     * and for other sources the last answer of the engine for the same source and options; awaited, it has the
     * features of each kind of source in the present view.
     */
    querySourceFeatures(sourceId: string, options?: QuerySourceFeatureOptions): GeoJSONFeature[] & PromiseLike<GeoJSONFeature[]>;
    protected styleChanged(): void;
    /**
     * Returns the features that the style layers draw at a point or in a box of the screen, the top layer first, as an
     * array that is also a promise; MapLibre GL JS returns only the array. With no geometry, the box is the whole map.
     * The arguments and the features are those of MapLibre GL JS.
     *
     * The tile data is in a worker, so the complete result is a promise: `await map.queryRenderedFeatures(...)`.
     * The value is also an array, for code that uses the result at once as MapLibre permits. As an array it has the
     * answer of the engine to the same question before, if there is one. The features of the GeoJSON sources whose data
     * the page has are read from that data, except those of symbol layers: placement decides which labels are shown,
     * and only the engine has it. Plugins that draw and edit on the map query their own GeoJSON sources in this way.
     */
    queryRenderedFeatures(geometry?: PointLike | [PointLike, PointLike] | RenderedQueryOptions, options?: RenderedQueryOptions): MapGeoJSONFeature[] & PromiseLike<MapGeoJSONFeature[]>;
    /**
     * The last answers of the engine to `queryRenderedFeatures`, by question (the view, the place on the screen, the
     * layers). MapLibre code reads the result of a query at once, but the tile data is in a worker. So the array has
     * the answer to the same question before. Two things make that answer present when the code asks:
     * the map asks the engine where the pointer rests and when `click`, `dblclick` or `contextmenu` fires; and after a first answer that the
     * caller did not get, the map fires `idle` again.
     */
    private answers;
    private again;
    private refired;
    private sourceEvents;
    private questionKey;
    /** (`turn` counts the changes of data by the page. An answer to a question from before such a change is not kept.) */
    private turn;
    private forget;
    /**
     * The last answer of the engine to `querySourceFeatures`, by source and options. A change of the style keeps it (the
     * tile data stays the same); new data of the source (`setData`, `refreshTiles`, a new source) drops it.
     */
    private sourceAnswers;
    /** (A count of the changes of data of each source: an answer to a question from before such a change is not kept.) */
    private sourceTurn;
    private forgetSource;
    refreshTiles(sourceId: string): this;
    private keep;
    private summary;
    /**
     * (`click`, `dblclick` and `contextmenu` must have the features at their place when a listener reads
     * `queryRenderedFeatures(e.point)` at once. The map asks the engine at `mousedown` and `touchstart`, which come
     * before these events, and where a pointer rests. An event fires at once when the answer is there, and else waits
     * for it for at most 300 ms. Listeners for a layer get their features from the core map.)
     */
    private zoomErrors?;
    /** The sources whose new data (`setData`, `updateData`) has not loaded yet. */
    private dataPending;
    /**
     * After new data of a source, MapLibre GL JS 6.17 fires `sourcedata` and `data` with `sourceDataType: 'metadata'`
     * (`isSourceLoaded: true`) and then with `sourceDataType: 'content'` (`isSourceLoaded: false`), before its tiles load.
     */
    protected loadedEvents(id: string): void;
    private noValidate;
    private noValidateMap;
    private dispatch;
    private asking;
    private resting?;
    /** The last `mousemove`, and the one whose listeners run now (see `queryRenderedFeatures`). */
    private lastMove?;
    private inMove?;
}
/** What `setTransformCameraUpdate` gives its function, as in MapLibre GL JS (a part of the transform). */
type CameraLike = {
    center: {
        lng: number;
        lat: number;
    };
    zoom: number;
    bearing: number;
    pitch: number;
    roll: number;
    padding: unknown;
    elevation: number;
};
/** What the function of `setTransformCameraUpdate` returns: the parts of the camera to change. */
type CameraChanges = {
    center?: unknown;
    zoom?: number;
    bearing?: number;
    pitch?: number;
    roll?: number;
    elevation?: number;
};
export {};
