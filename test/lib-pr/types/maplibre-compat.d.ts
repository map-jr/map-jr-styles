export { Map, Map as MapLibreMap } from './compat-map.ts';
export { InteractionHandler, type RenderedFeature, type PointLike, type FeatureOptions, type FeaturePlace } from './map.ts';
export { addProtocol, removeProtocol, type ProtocolFunction } from './protocols.ts';
export { LngLat, LngLatBounds, type LngLatInput, type LngLatBoundsInput } from './lnglat.ts';
export type { Anchor } from './markers.ts';
export type { FeatureQuery } from './engine.ts';
export type { FontFaces } from './resolve.ts';
export type { QueriedFeature } from './query.ts';
export type { LngLatLike } from './geo.ts';
export { AttributionControl, type Control, type ControlPosition } from './controls.ts';
export { NavigationControl, ScaleControl, GeolocateControl, TerrainControl, LogoControl } from './controls-more.ts';
export type { MarkerOptions, PopupOptions } from './overlays.ts';
import { Marker as CoreMarker, Popup as CorePopup, type MarkerOptions, type PopupOptions } from './overlays.ts';
import { type LngLatLike as Where } from './geo.ts';
import type { Map as CoreMap } from './map.ts';
/**
 * The popup of the core with the options `focusAfterOpen`, `closeOnMove`, `trackPointer` and `subpixelPositioning` of
 * MapLibre GL JS. `locationOccludedOpacity` has no effect.
 */
export declare class Popup extends CorePopup {
    /** The pointer position while the popup follows the pointer, `null` before the first mouse move, `undefined` otherwise. */
    private pointer?;
    /** The camera when the popup opened. A move closes it only when the camera differs (the engine reports a jumpTo later). */
    private camera;
    private view;
    private moved;
    private follow;
    private hide;
    constructor(options?: PopupOptions);
    setSubpixelPositioning(value: boolean): void;
    /** Sets the distance in pixels from the edges of the map inside which the popup changes its anchor to stay in view. */
    setPadding(padding?: PopupOptions['padding']): void;
    /**
     * Puts the popup at the mouse pointer and moves it with the pointer, until `setLngLat` is called. The popup is hidden
     * until the first mouse move and while the pointer is outside the map. It does not catch clicks, and a touch does not move it.
     */
    trackPointer(): this;
    setLngLat(lngLat: Where): this;
    /** Starts (`null`) or ends (`undefined`) following the pointer. */
    private track;
    /** Listens to the pointer while the popup follows it. */
    private listen;
    private focused;
    setText(text: string): this;
    setHTML(html: string): this;
    setDOMContent(node: Node): this;
    addTo(map: CoreMap): this;
    remove(): this;
}
import { FullscreenControl as CoreFullscreen } from './controls-more.ts';
import { Evented } from './evented.ts';
export { Evented };
/**
 * The marker of the core with the private members `_map` and `_lngLat` that wrappers for MapLibre GL JS read, and the
 * option `subpixelPositioning` of MapLibre GL JS.
 */
export declare class Marker extends CoreMarker {
    constructor(options?: MarkerOptions);
    /**
     * Places the marker on fractions of a pixel (`true`) or on whole pixels (`false`, the default). As in MapLibre GL JS,
     * a marker without it is on fractions of a pixel while the map moves and on a whole pixel after `moveend` (#2160), and `setLngLat` rounds even while the map moves (#2226).
     */
    setSubpixelPositioning(value: boolean): this;
    /** True while `setLngLat` updates the position: MapLibre GL JS rounds that update even while the map moves (#2226). */
    private rounding;
    setLngLat(lngLat: Where): this;
    protected attach(map: CoreMap): void;
    protected detach(): void;
    get _map(): CoreMap | undefined;
    get _lngLat(): Position;
    /** The offset as a `Point`, as in MapLibre GL JS. */
    getOffset(): Point;
}
/** The control of the core with `on`, `off` and `once`. It fires `fullscreenstart` and `fullscreenend` on itself, as in MapLibre GL JS. */
export declare class FullscreenControl extends CoreFullscreen {
    private events;
    on(type: string, fn: (e: any) => void): {
        unsubscribe(): void;
    };
    off(type: string, fn: (e: any) => void): this;
    once(type: string, fn: (e: any) => void): this;
    protected changed(on: boolean): void;
}
export { Point, AJAXError } from './compat-map.ts';
import { Point, AJAXError } from './compat-map.ts';
import { LogoControl as Empty, GlobeControl } from './controls-more.ts';
export { GlobeControl };
export { GPUInitializationError } from './gpu-error.ts';
import { LngLat as Position } from './lnglat.ts';
/**
 * A position in the coordinates of Web Mercator, as in MapLibre GL JS: x and y run from 0 to 1 from the north-west
 * corner of the world to the south-east corner, and z is a height in the same units. Custom layers use it.
 */
export declare class MercatorCoordinate {
    x: number;
    y: number;
    z: number;
    constructor(x: number, y: number, z?: number);
    /** The position of a longitude and latitude at a height in meters (default 0). */
    static fromLngLat(lngLat: Where, altitude?: number): MercatorCoordinate;
    toLngLat(): Position;
    /** The height in meters. */
    toAltitude(): number;
    /** The length of one meter at this position, in the units of x, y and z. */
    meterInMercatorCoordinateUnits(): number;
}
import { Map as CompatMap } from './compat-map.ts';
import { AttributionControl as Attribution } from './controls.ts';
import { NavigationControl as Navigation, ScaleControl as Scale, GeolocateControl as Geolocate, TerrainControl as Terrain } from './controls-more.ts';
export { configure, supported, type LoadOptions } from './loader.ts';
export { addProjection, importScriptInWorkers, removeProjection } from './projection-stubs.ts';
export type { FlatProjection, ProjectionCRS, ProjectionConverter, TileMatrixSet } from './geo.ts';
export type * from './compat-types.ts';
import { configure as set, supported } from './loader.ts';
import { addProjection, importScriptInWorkers, removeProjection } from './projection-stubs.ts';
/** The version of this library. */
export declare const getVersion: () => string;
export declare const setWorkerUrl: (url: string) => void;
export declare const getWorkerUrl: () => string;
export declare const setWorkerCount: (count: number) => void;
export declare const getWorkerCount: () => number;
/** Accepted for compatibility. The browser limits the number of requests. */
export declare const setMaxParallelImageRequests: (count: number) => void;
export declare const getMaxParallelImageRequests: () => number;
/** Accepted for compatibility. The browser draws right-to-left text; no plugin is loaded. */
export declare const setRTLTextPlugin: (_url: string, _lazy?: boolean) => Promise<void>;
export declare const getRTLTextPluginStatus: () => string;
/**
 * Sets the Trusted Types policy that the library uses on a page with `require-trusted-types-for 'script'`, or removes
 * it with `undefined`. `Popup.setHTML` passes its HTML through the policy's `createHTML`, and the library's icons, the
 * attribution and the worker files go through it in place of the library's own policy `map-jr-gl`.
 */
export { setPagePolicy as setTrustedTypesPolicy, type TrustedTypesPolicy } from './trusted.ts';
/**
 * The settings object of MapLibre GL JS. `REGISTERED_PROTOCOLS` lists the protocols of `addProtocol` (a copy: write
 * with `addProtocol`). The other two are read and written like `getMaxParallelImageRequests` and `getWorkerUrl`.
 */
export declare const config: {
    readonly REGISTERED_PROTOCOLS: {
        [k: string]: import("./protocols.ts").ProtocolFunction;
    };
    MAX_PARALLEL_IMAGE_REQUESTS: number;
    WORKER_URL: string;
};
import type * as T from './compat-types.ts';
export type GeoJSONSource = T.GeoJSONSource;
export type VectorTileSource = T.VectorTileSource;
export type RasterTileSource = T.RasterTileSource;
export type RasterDEMTileSource = T.RasterDEMTileSource;
export type ImageSource = T.ImageSource;
export type VideoSource = T.VideoSource;
export type CanvasSource = T.CanvasSource;
/** `map.getSource(id) instanceof GeoJSONSource` is true for a source of type `geojson`, and likewise for the other names. */
export declare const GeoJSONSource: abstract new () => T.GeoJSONSource;
export declare const VectorTileSource: abstract new () => T.Source;
export declare const RasterTileSource: abstract new () => T.Source;
export declare const RasterDEMTileSource: abstract new () => T.Source;
export declare const ImageSource: abstract new () => T.ImageSource;
export declare const VideoSource: abstract new () => T.VideoSource;
export declare const CanvasSource: abstract new () => T.CanvasSource;
export type Event = T.Event;
/**
 * `new Event(type, data)` makes an event to pass to `fire`, as in MapLibre GL JS: an object with the members of
 * `data` and `type`. The events that the map fires are plain objects, not instances of this class.
 */
export declare const Event: new (type: string, data?: object) => Event;
/**
 * The event of `GeolocateControl` for `trackuserlocationstart`, `trackuserlocationend`, `userlocationfocus` and
 * `userlocationlostfocus`. `new GeolocateEvent(type)` makes one to pass to `fire`, and `e instanceof GeolocateEvent` is
 * true for an event of one of these four types, also for the plain objects that the control fires.
 */
export declare class GeolocateEvent extends Event {
    static [Symbol.hasInstance](x: any): boolean;
}
/** Padding in pixels on each side, as the class of MapLibre GL JS, with its fields only: wrappers re-export it and call no method. */
export declare class EdgeInsets {
    top: number;
    bottom: number;
    left: number;
    right: number;
    constructor(top?: number, bottom?: number, left?: number, right?: number);
}
/** MapLibre GL JS starts its workers ahead of the first map. This library starts them with the first map, so this does nothing. */
export declare const prewarm: () => void;
/** Does nothing, as `prewarm` does nothing. */
export declare const clearPrewarmedResources: () => void;
/** The size of a tile in tile units, as in MapLibre GL JS. */
export declare const EXTENT = 8192;
/**
 * The control of MapLibre GL JS that keeps the camera in the fragment of the URL (`#zoom/lat/lng/bearing/pitch`, or
 * `#name=zoom/lat/lng` with a name). Wrappers use it as `new Hash().addTo(map)`. The map loads the code that reads and
 * writes the fragment on demand, so the fragment moves the map a moment after `addTo`. `getHashString` is not provided.
 */
export declare class Hash {
    private hashName?;
    private map?;
    private token?;
    private stop?;
    constructor(hashName?: string | undefined);
    addTo(map: CoreMap): this;
    remove(): this;
    /** Wrappers call this. It tells whether the fragment has a camera, which the map takes when the hash code has loaded. */
    _onHashChange(): boolean;
    /** Wrappers call this. The code that loads in `addTo` writes the camera into a fragment that has none, so this does nothing. */
    _updateHash(): void;
}
import { InteractionHandler } from './map.ts';
import { LngLatBounds } from './lnglat.ts';
import { addProtocol, removeProtocol } from './protocols.ts';
import { GPUInitializationError } from './gpu-error.ts';
declare const _default: {
    GPUInitializationError: typeof GPUInitializationError;
    Map: typeof CompatMap;
    MapLibreMap: typeof CompatMap;
    Point: typeof Point;
    MercatorCoordinate: typeof MercatorCoordinate;
    InteractionHandler: typeof InteractionHandler;
    LngLat: typeof Position;
    LngLatBounds: typeof LngLatBounds;
    addProtocol: typeof addProtocol;
    removeProtocol: typeof removeProtocol;
    Marker: typeof Marker;
    Popup: typeof Popup;
    configure: typeof set;
    Hash: typeof Hash;
    config: {
        readonly REGISTERED_PROTOCOLS: {
            [k: string]: import("./protocols.ts").ProtocolFunction;
        };
        MAX_PARALLEL_IMAGE_REQUESTS: number;
        WORKER_URL: string;
    };
    Evented: typeof Evented;
    EXTENT: number;
    GeoJSONSource: abstract new () => T.GeoJSONSource;
    VectorTileSource: abstract new () => T.Source;
    RasterTileSource: abstract new () => T.Source;
    RasterDEMTileSource: abstract new () => T.Source;
    ImageSource: abstract new () => T.ImageSource;
    VideoSource: abstract new () => T.VideoSource;
    CanvasSource: abstract new () => T.CanvasSource;
    Event: new (type: string, data?: object) => Event;
    GeolocateEvent: typeof GeolocateEvent;
    AJAXError: typeof AJAXError;
    EdgeInsets: typeof EdgeInsets;
    prewarm: typeof prewarm;
    clearPrewarmedResources: typeof clearPrewarmedResources;
    AttributionControl: typeof Attribution;
    NavigationControl: typeof Navigation;
    ScaleControl: typeof Scale;
    FullscreenControl: typeof FullscreenControl;
    GeolocateControl: typeof Geolocate;
    TerrainControl: typeof Terrain;
    LogoControl: typeof Empty;
    GlobeControl: typeof GlobeControl;
    addProjection: typeof addProjection;
    removeProjection: typeof removeProjection;
    importScriptInWorkers: typeof importScriptInWorkers;
    supported: typeof supported;
    getVersion: typeof getVersion;
    setWorkerUrl: typeof setWorkerUrl;
    getWorkerUrl: typeof getWorkerUrl;
    setWorkerCount: typeof setWorkerCount;
    getWorkerCount: typeof getWorkerCount;
    setMaxParallelImageRequests: typeof setMaxParallelImageRequests;
    getMaxParallelImageRequests: typeof getMaxParallelImageRequests;
    setRTLTextPlugin: typeof setRTLTextPlugin;
    getRTLTextPluginStatus: typeof getRTLTextPluginStatus;
};
export default _default;
export { createTileMesh, type CreateTileMeshOptions, type TileMesh, type IndicesType } from './tile-mesh.ts';
