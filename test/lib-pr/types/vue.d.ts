/**
 * The adapter for Vue 3 (and Nuxt): `import {MapJr, useMapJr} from '@map-jr/map-jr-gl/vue'`.
 *
 * It is a thin layer over `createMap` (host.ts). The component gives its props to the map as one description, and
 * the map does the rest. On a server the component can render the first view as SVG; in the browser the map takes
 * over that SVG, so a page from Nuxt shows a map before any script has run.
 */
import { type AllowedComponentProps, type ComponentCustomProps, type VNode, type VNodeProps, type MaybeRefOrGetter, type PropType, type ShallowRef } from 'vue';
import type { AttributionOptions, ColorScheme, Renderer, ControlSpec, FeatureOptions, FeaturePlace, SourceOptions, MapInstance, OverlayOptions, MapPointer, MapDescription, Gestures, MapErrorInfo, MapState, View, ViewInput, InitialView } from './host.ts';
import type { SSROverrides } from './style.ts';
import type { RenderedFeature } from './map.ts';
import type { QueriedFeature } from './query.ts';
/**
 * A map in an element, from a description that can be a ref or a function: the map follows each change.
 * `state` has the state of the map as a ref (`state.value.view`, `state.value.hover`), and `map` the map itself
 * when it is there (for `queryFeatures`, `moveTo`, `fitBounds`).
 */
export declare function useMapJr(container: MaybeRefOrGetter<HTMLElement | null | undefined>, spec: MaybeRefOrGetter<MapDescription>): {
    map: ShallowRef<MapInstance | null>;
    state: ShallowRef<MapState | null>;
};
/** The map of the `MapJr` component that this component is in (a ref; it has the map when the map has started). */
export declare const useMapInstance: () => ShallowRef<MapInstance | null>;
/**
 * The features at a place of the map, kept up to date (see `watchFeatures` of the map). For a component inside
 * `<MapJr>`. The place and the options can be refs or getters.
 */
export declare function useMapFeatures(at: MaybeRefOrGetter<FeaturePlace | undefined>, options?: MaybeRefOrGetter<FeatureOptions>): ShallowRef<RenderedFeature[]>;
/**
 * The features of the tile data of the source `sourceId` at a place, kept up to date (see `watchSource` of the map).
 * For a component inside `<MapJr>`. The id, the place and the options can be refs or getters.
 */
export declare function useMapSource(sourceId: MaybeRefOrGetter<string>, at?: MaybeRefOrGetter<FeaturePlace | undefined>, options?: MaybeRefOrGetter<SourceOptions>): ShallowRef<QueriedFeature[]>;
/**
 * An element of the page at a position of the map, for the inside of `MapJr`: a marker with your own content, or a
 * popup.
 *
 * ```vue
 * <MapJr :map-style="style">
 *   <MapOverlay :lng-lat="[-74.0, 40.71]" anchor="bottom"><img src="/pin.svg" alt="Office"></MapOverlay>
 *   <MapOverlay :lng-lat="home" draggable @dragend="home = $event"><img src="/pin.svg" alt="Home"></MapOverlay>
 *   <MapOverlay v-if="selected" :lng-lat="selected.lngLat" popup @close="selected = null">{{ selected.name }}</MapOverlay>
 * </MapJr>
 * ```
 * For many points, use a symbol layer in the `layers` prop of `MapJr`, with the points in `data`: those are drawn on the canvas.
 */
export declare const MapOverlay: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    /** The position of the content, `[lng, lat]`. */
    lngLat: {
        type: PropType<[number, number]>;
        required: true;
    };
    /**
     * The part of the content that is at the position: `'center'`, `'bottom'`, `'top-left'` and the other sides and corners.
     * Without `anchor`, a marker takes `'center'`, and a popup chooses its anchor each time it moves: `'top'` near the top
     * edge, `'bottom'` near the bottom edge or near no edge, and `'left'` or `'right'` near a side, joined into a corner.
     * @default `'center'` for a marker; for a popup, chosen by the position
     */
    anchor: PropType<OverlayOptions['anchor']>;
    /**
     * A distance in CSS pixels from the position, to the right and down. A marker takes a pair, `[x, y]`. A popup also takes one
     * number, which moves it away from the position on the side that it has, and an object that has a pair for each anchor
     * (`{bottom: [0, -16], top: [0, 16]}`), so that a popup that chooses its own anchor keeps its distance on every side.
     */
    offset: PropType<OverlayOptions['offset']>;
    /**
     * Whether the content is shown in a box with a tip that points to the position (a popup).
     * @default false
     */
    popup: BooleanConstructor;
    /** Called when the user closes the popup, as the listener `@close`. With it, and without `closeButton`, the popup has a button to close it. */
    onClose: PropType<() => void>;
    /**
     * Whether the popup has a button to close it. The button closes the popup, so `@close` is not needed for that.
     * @default true when `onClose` is set, else false
     */
    closeButton: {
        type: BooleanConstructor;
        default: undefined;
    };
    /**
     * Whether a click on the map closes the popup. The click that opens the popup does not close it.
     * @default false
     */
    closeOnClick: BooleanConstructor;
    /**
     * Whether the user can drag the content. A popup cannot be dragged. The events `dragstart`, `drag` and `dragend` receive `[lng, lat]`.
     * @default false
     */
    draggable: BooleanConstructor;
    /**
     * The color of the default pin, a CSS color. A `MapOverlay` with no content shows the default pin (`defaultPin` of the main API), and `color` has an effect only then.
     * @default `'#3fb1ce'`
     */
    color: StringConstructor;
}>, () => VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}>, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, ("close" | "drag" | "dragend" | "dragstart")[], "close" | "drag" | "dragend" | "dragstart", import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    /** The position of the content, `[lng, lat]`. */
    lngLat: {
        type: PropType<[number, number]>;
        required: true;
    };
    /**
     * The part of the content that is at the position: `'center'`, `'bottom'`, `'top-left'` and the other sides and corners.
     * Without `anchor`, a marker takes `'center'`, and a popup chooses its anchor each time it moves: `'top'` near the top
     * edge, `'bottom'` near the bottom edge or near no edge, and `'left'` or `'right'` near a side, joined into a corner.
     * @default `'center'` for a marker; for a popup, chosen by the position
     */
    anchor: PropType<OverlayOptions['anchor']>;
    /**
     * A distance in CSS pixels from the position, to the right and down. A marker takes a pair, `[x, y]`. A popup also takes one
     * number, which moves it away from the position on the side that it has, and an object that has a pair for each anchor
     * (`{bottom: [0, -16], top: [0, 16]}`), so that a popup that chooses its own anchor keeps its distance on every side.
     */
    offset: PropType<OverlayOptions['offset']>;
    /**
     * Whether the content is shown in a box with a tip that points to the position (a popup).
     * @default false
     */
    popup: BooleanConstructor;
    /** Called when the user closes the popup, as the listener `@close`. With it, and without `closeButton`, the popup has a button to close it. */
    onClose: PropType<() => void>;
    /**
     * Whether the popup has a button to close it. The button closes the popup, so `@close` is not needed for that.
     * @default true when `onClose` is set, else false
     */
    closeButton: {
        type: BooleanConstructor;
        default: undefined;
    };
    /**
     * Whether a click on the map closes the popup. The click that opens the popup does not close it.
     * @default false
     */
    closeOnClick: BooleanConstructor;
    /**
     * Whether the user can drag the content. A popup cannot be dragged. The events `dragstart`, `drag` and `dragend` receive `[lng, lat]`.
     * @default false
     */
    draggable: BooleanConstructor;
    /**
     * The color of the default pin, a CSS color. A `MapOverlay` with no content shows the default pin (`defaultPin` of the main API), and `color` has an effect only then.
     * @default `'#3fb1ce'`
     */
    color: StringConstructor;
}>> & Readonly<{
    onClose?: ((...args: any[]) => any) | undefined;
    onDrag?: ((...args: any[]) => any) | undefined;
    onDragend?: ((...args: any[]) => any) | undefined;
    onDragstart?: ((...args: any[]) => any) | undefined;
}>, {
    popup: boolean;
    closeButton: boolean;
    closeOnClick: boolean;
    draggable: boolean;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
/** The props of `MapImage`. `P` has the names of the parameters. */
export interface MapImageProps<P extends string = never> {
    /** The name of the image, for `icon-image` of a style layer. */
    name: string;
    /** The names of the parameters of the image, as an array of strings. The slot gets a prop for each one. */
    params?: readonly P[];
    /** The URL of an image, in place of an SVG in the slot. */
    src?: string;
    /** The width in CSS pixels. Without it, an SVG has the width of its `viewBox` or else of its `width` attribute, and another image has its own width. */
    width?: number;
    /** The height in CSS pixels. Without it, an SVG has the height of its `viewBox` or else of its `height` attribute, and another image has its own height. */
    height?: number;
    /**
     * The number of image pixels for one CSS pixel, for example 2 for an image "@2x".
     * @default 1
     */
    pixelRatio?: number;
}
/**
 * An image for the style layers of the map, for the inside of `MapJr`. Write the SVG in the slot:
 *
 * ```vue
 * <MapJr :map-style="style" :sources="sources" :layers="layers">
 *   <MapImage name="pin" :params="['color']" v-slot="{color}">
 *     <svg viewBox="0 0 24 31"><path :fill="color" d="M12 30C12 30 2 17 2 11a10 10 0 0 1 20 0c0 6-10 19-10 19z"/></svg>
 *   </MapImage>
 * </MapJr>
 * ```
 * A layer uses the image with `'icon-image': 'pin'`. A parameter gets its value for each feature of the layer: from the
 * property of the feature with that name, or from `params` of the `image` expression of the layer. Vue renders the SVG
 * one time, not one time for each feature. `<MapImage name="photo" src="/photo.png" />` is an image from a URL.
 */
export declare const MapImage: new <const P extends string = never>(props: MapImageProps<P> & VNodeProps & AllowedComponentProps & ComponentCustomProps) => {
    $props: MapImageProps<P>;
    $slots: {
        default?: (params: Record<P, string>) => VNode[];
    };
};
/**
 * The map as a component. It fills its parent element, so give the parent a height.
 *
 * ```vue
 * <MapJr :map-style="style" v-model:view="view" :data="{places}" :layers="[placesLayer]" :interactive-layers="['places']" @click="onClick" />
 * ```
 * The style is the prop `map-style` (`style` is the CSS style of an element in Vue).
 */
/** The options of the prop `ssr` of `MapJr`: how the server renders the first view as SVG. */
export interface MapJrSSROptions {
    /** The width in CSS pixels that the map has on most screens. @default 800 */
    width?: number;
    /** The height in CSS pixels that the map has on most screens. @default 500 */
    height?: number;
    /** Changes for the server render, for each id of a style layer, as `overrides` of `renderToSVG`. */
    overrides?: false | Record<string, SSROverrides>;
    /** The attribution to show, as HTML. The prop `:attribution="false"` overrides it and shows none. @default the attribution of the sources */
    attribution?: string | string[];
    /** The time in milliseconds that all requests of the render can take together, as `timeout` of `renderToSVG`. `0` sets no limit. @default 30000 */
    timeout?: number;
    /** The time in milliseconds that one request can take, as `requestTimeout` of `renderToSVG`. `0` sets no limit. @default 10000 */
    requestTimeout?: number;
    /** The largest body of one response in bytes, after decompression, as `maxBytes` of `renderToSVG`. `0` sets no limit. @default 0 */
    maxBytes?: number;
    /** The host names that the render can request, as `allowHosts` of `renderToSVG`. Without it, all hosts are allowed. */
    allowHosts?: string[];
    /** The number of zoom levels below the zoom of the render at which the server loads vector tiles, as `tileZoomOffset` of `renderToSVG`. @default 0 */
    tileZoomOffset?: number;
    /**
     * The `aria-label` of the SVG, as `label` of `renderToSVG`. Say what the map shows, for example "Map of the hotels in Bern".
     * @default the text `Map.Title` of the prop `locale`, as the canvas of the map has it, else `'Map'`
     */
    label?: string;
}
/**
 * What a template ref on `MapJr` holds: the members of the map (`MapInstance`), as the ref of the React component
 * holds them. Call them as `mapRef.value.queryFeatures(…)`, and read the state as `mapRef.value.state.get()`.
 *
 * The code of the map loads after the component is mounted, and the members cannot be used until then. Call the
 * members from `@load` or later, or use `useMapInstance()` in a component inside `MapJr`.
 */
export type MapJrExposed = MapInstance;
declare const MapJrComponent: import("vue").DefineComponent<import("vue").ExtractPropTypes<{
    /** The style: a style object, the URL of a style, or `{light, dark}`, of which the map draws the style that matches `colorScheme`. */
    mapStyle: {
        type: PropType<MapDescription['style']>;
        required: true;
    };
    /** The view that the application controls, for `v-model:view`. Without it, the map starts at `initialView` and the user moves it. */
    view: PropType<ViewInput | null>;
    /** The view when the map is created: a center, zoom, bearing, pitch and roll, or `bounds` to fit. */
    initialView: PropType<InitialView | null>;
    /** Sources to add to the style, by id. A source here overrides the source of the style that has the same id. */
    sources: PropType<MapDescription['sources']>;
    /** Layers to add to the style. A layer with `before` is inserted below the style layer with that id, and a layer without it is drawn on top. */
    layers: PropType<MapDescription['layers']>;
    /** 3D terrain from a raster-dem source. It overrides the `terrain` of the style, and `null` turns 3D terrain off. */
    terrain: {
        type: PropType<MapDescription['terrain']>;
        default: undefined;
    };
    /** Images for `icon-image` of style layers, by name: an SVG document as a string, the URL of an image, or `{image, width, height}`. */
    images: PropType<MapDescription['images']>;
    /** Sprites to add to the sprite of the style, as `[{id: 'pins', url}]`. A layer names an image of such a sprite as `id:name`. */
    sprite: PropType<MapDescription['sprite']>;
    /** GeoJSON data or the URL of GeoJSON, by the id of a GeoJSON source of the style or of `sources`. To change the data of a source, pass a new object. */
    data: PropType<MapDescription['data']>;
    /** The ids of the style layers that respond to the pointer: their features are in the events `click` and `hover`. */
    interactiveLayers: PropType<string[] | null>;
    /**
     * Whether the top feature of `interactive-layers` under the pointer has the feature state `hover: true`.
     * @default false
     */
    hoverState: {
        type: PropType<boolean | null>;
        default: undefined;
    };
    /**
     * The smallest zoom level of the map.
     * @default -2
     */
    minZoom: PropType<number | null>;
    /**
     * The largest zoom level of the map.
     * @default 22
     */
    maxZoom: PropType<number | null>;
    /**
     * The largest pitch of the map in degrees, at most 180, where a pitch above 90 looks up. The camera stays at or above sea level (above the ground with 3D terrain): a pitch that would put it lower is reduced, and the zoom changes with it, as in MapLibre GL JS. Give the map center a height with `centerElevation` to look up from higher. A larger value is limited to 180 and warns once. It limits gestures, `view` and `moveTo`.
     * @default 60
     */
    maxPitch: PropType<number | null>;
    /**
     * Whether copies of the world are drawn beside it. With `false`, the view stays inside -180 to 180 degrees of longitude, and markers and popups are not wrapped.
     * @default true
     */
    renderWorldCopies: {
        type: PropType<boolean | null>;
        default: undefined;
    };
    /** The height of the map center in meters above sea level, which keeps the camera above the ground at a pitch above 90 when it is high enough. Without it, the center is on the ground and follows it. */
    centerElevation: PropType<number | null>;
    /** A box that the view cannot leave, as `[[west, south], [east, north]]` or `[west, south, east, north]`. */
    maxBounds: PropType<MapDescription['maxBounds']>;
    /** The CSS cursor over the map. Without it, the cursor is `pointer` over a feature of `interactive-layers`. */
    cursor: PropType<string | null>;
    /**
     * Whether the wheel zooms only with Ctrl (⌘ on a Mac) and a touch pans only with two fingers, for a map in a page that scrolls.
     * @default false
     */
    cooperativeGestures: {
        type: PropType<boolean | null>;
        default: undefined;
    };
    /**
     * The color scheme of the controls, the popup and the attribution, for `v-model:color-scheme`. `'auto'` follows the browser.
     * @default 'light'
     */
    colorScheme: PropType<MapDescription['colorScheme']>;
    /** The texts of the controls by the keys of MapLibre GL JS, for example `{'NavigationControl.ZoomIn': 'Zoom avant'}`. */
    locale: PropType<MapDescription['locale']>;
    /**
     * Space in CSS pixels at the sides of the map that the view keeps free: one number, or `{top, right, bottom, left}`.
     * @default 0
     */
    padding: PropType<MapDescription['padding']>;
    /** Controls from `@map-jr/map-jr-gl/controls`, for example `[navigation(), scale()]`. */
    controls: PropType<ControlSpec[] | null>;
    /** The projection, `{type: 'globe'}`, `{type: 'mercator'}`, `{type: 'equal-earth'}`, `{type: 'equirectangular'}`, `{type: 'identity'}` or the name of a projection of `addProjection`. It overrides the `projection` of the style. */
    projection: PropType<MapDescription['projection']>;
    /** Values for the `global-state` expressions of the style, by name, for example `{season: 'winter'}`. */
    globalState: PropType<MapDescription['globalState']>;
    /** A function that changes a request before the map sends it, as `transformRequest` of MapLibre GL JS. */
    transformRequest: PropType<MapDescription['transformRequest']>;
    /**
     * The thread that renders the map. Read only when the map is created.
     * @default 'auto'
     */
    renderer: PropType<Renderer | null>;
    /** Web fonts for labels, by `text-font` name: a URL, or a list of `{url, 'unicode-range'}` as in `font-faces` of the style specification. */
    fonts: PropType<MapDescription['fonts']>;
    /**
     * The CSS font family for labels whose `text-font` names no loaded font. Read only when the map is created.
     * @default the `@default` of {@link MapSetup.fontFamily} in the main API
     */
    fontFamily: PropType<string | null>;
    /**
     * Whether the user can move the map. An object turns single gestures off: `{scrollZoom: false}`.
     * @default true
     */
    interactive: {
        type: PropType<boolean | Gestures | null>;
        default: undefined;
    };
    /**
     * Whether the canvas uses multisample antialiasing. Read only when the map is created.
     * @default false
     */
    antialias: {
        type: PropType<boolean | null>;
        default: undefined;
    };
    /** The nonce of a Content Security Policy with `style-src 'nonce-…'`, for the style sheet of the map. */
    nonce: PropType<string | null>;
    /** The options of the built-in attribution, or `false` to hide it. Read only when the map is created. */
    attribution: {
        type: PropType<false | AttributionOptions | null>;
        default: undefined;
    };
    /**
     * Whether the view is kept in the hash of the URL; a string is the name of the parameter. Read only when the map is created.
     * @default false
     */
    hash: {
        type: PropType<boolean | string | null>;
        default: undefined;
    };
    /**
     * Whether a server renders the first view as SVG into the page: `true`, or options. `width` and `height` are the
     * size in CSS pixels on most screens (default 800 by 500). `attribution` sets the credits. The other options are
     * those of `RenderOptions` of `@map-jr/map-jr-gl/server` with the same names.
     * @default false
     */
    ssr: {
        type: PropType<boolean | MapJrSSROptions>;
        default: boolean;
    };
}>, () => VNode<import("vue").RendererNode, import("vue").RendererElement, {
    [key: string]: any;
}>, {}, {}, {}, import("vue").ComponentOptionsMixin, import("vue").ComponentOptionsMixin, {
    'update:view': (_view: View) => true;
    'update:colorScheme': (_scheme: ColorScheme) => true;
    click: (_event: MapPointer) => true;
    hover: (_event: MapPointer) => true;
    /** Emitted with the map when the style and the first tiles have loaded. */
    load: (_map: MapInstance) => true;
    idle: () => true;
    error: (_error: Error, _info: MapErrorInfo) => true;
    boxzoomcancel: (event: import("./host.ts").MapEventBase<"boxzoomcancel"> & {
        originalEvent: Event;
    }) => true;
    boxzoomend: (event: import("./host.ts").MapEventBase<"boxzoomend"> & {
        originalEvent: Event;
        boxZoomBounds: [[number, number], [number, number]];
    }) => true;
    boxzoomstart: (event: import("./host.ts").MapEventBase<"boxzoomstart"> & {
        originalEvent: PointerEvent;
    }) => true;
    contextmenu: (event: import("./host.ts").MapPointerEvent<"contextmenu", MouseEvent>) => true;
    data: (event: import("./host.ts").MapDataEvent<"data">) => true;
    dataloading: (event: import("./host.ts").MapDataEvent<"dataloading">) => true;
    dblclick: (event: import("./host.ts").MapPointerEvent<"dblclick", MouseEvent>) => true;
    drag: (event: import("./host.ts").MapDragEvent) => true;
    dragend: (event: import("./host.ts").MapDragEvent) => true;
    dragstart: (event: import("./host.ts").MapDragEvent) => true;
    geolocate: (event: import("./host.ts").MapEventBase<"geolocate"> & {
        coords: GeolocationCoordinates;
    }) => true;
    mousedown: (event: import("./host.ts").MapPointerEvent<"mousedown", MouseEvent>) => true;
    mousemove: (event: import("./host.ts").MapPointerEvent<"mousemove", MouseEvent>) => true;
    mouseout: (event: import("./host.ts").MapPointerEvent<"mouseout", MouseEvent>) => true;
    mouseover: (event: import("./host.ts").MapPointerEvent<"mouseover", MouseEvent>) => true;
    mouseup: (event: import("./host.ts").MapPointerEvent<"mouseup", MouseEvent>) => true;
    move: (event: import("./host.ts").MapEventBase<"move">) => true;
    moveend: (event: import("./host.ts").MapEventBase<"moveend">) => true;
    movestart: (event: import("./host.ts").MapEventBase<"movestart">) => true;
    pitch: (event: import("./host.ts").MapEventBase<"pitch">) => true;
    pitchend: (event: import("./host.ts").MapEventBase<"pitchend">) => true;
    pitchstart: (event: import("./host.ts").MapEventBase<"pitchstart">) => true;
    projectiontransition: (event: import("./host.ts").MapEventBase<"projectiontransition"> & {
        newProjection: string;
    }) => true;
    remove: (event: import("./host.ts").MapEventBase<"remove">) => true;
    render: (event: import("./host.ts").MapEventBase<"render">) => true;
    resize: (event: import("./host.ts").MapEventBase<"resize">) => true;
    roll: (event: import("./host.ts").MapEventBase<"roll">) => true;
    rollend: (event: import("./host.ts").MapEventBase<"rollend">) => true;
    rollstart: (event: import("./host.ts").MapEventBase<"rollstart">) => true;
    rotate: (event: import("./host.ts").MapEventBase<"rotate">) => true;
    rotateend: (event: import("./host.ts").MapEventBase<"rotateend">) => true;
    rotatestart: (event: import("./host.ts").MapEventBase<"rotatestart">) => true;
    sourcedata: (event: import("./host.ts").MapDataEvent<"sourcedata">) => true;
    sourcedataloading: (event: import("./host.ts").MapDataEvent<"sourcedataloading">) => true;
    stats: (event: import("./host.ts").MapEventBase<"stats"> & {
        fps: number;
        frameMs: number;
        labels: number;
    }) => true;
    styledata: (event: import("./host.ts").MapDataEvent<"styledata">) => true;
    styledataloading: (event: import("./host.ts").MapDataEvent<"styledataloading">) => true;
    styleimagemissing: (event: import("./host.ts").MapEventBase<"styleimagemissing"> & {
        id: string;
    }) => true;
    styleload: (event: import("./host.ts").MapEventBase<"style.load">) => true;
    terrain: (event: import("./host.ts").MapEventBase<"terrain"> & {
        terrain: {
            source: string;
            exaggeration?: number;
        } | null;
    }) => true;
    touchcancel: (event: import("./host.ts").MapTouchEvent<"touchcancel">) => true;
    touchend: (event: import("./host.ts").MapTouchEvent<"touchend">) => true;
    touchmove: (event: import("./host.ts").MapTouchEvent<"touchmove">) => true;
    touchstart: (event: import("./host.ts").MapTouchEvent<"touchstart">) => true;
    webglcontextlost: (event: import("./host.ts").MapEventBase<"webglcontextlost">) => true;
    webglcontextrestored: (event: import("./host.ts").MapEventBase<"webglcontextrestored">) => true;
    wheel: (event: import("./host.ts").MapPointerEvent<"wheel", WheelEvent>) => true;
    zoom: (event: import("./host.ts").MapEventBase<"zoom">) => true;
    zoomend: (event: import("./host.ts").MapEventBase<"zoomend">) => true;
    zoomstart: (event: import("./host.ts").MapEventBase<"zoomstart">) => true;
}, string, import("vue").PublicProps, Readonly<import("vue").ExtractPropTypes<{
    /** The style: a style object, the URL of a style, or `{light, dark}`, of which the map draws the style that matches `colorScheme`. */
    mapStyle: {
        type: PropType<MapDescription['style']>;
        required: true;
    };
    /** The view that the application controls, for `v-model:view`. Without it, the map starts at `initialView` and the user moves it. */
    view: PropType<ViewInput | null>;
    /** The view when the map is created: a center, zoom, bearing, pitch and roll, or `bounds` to fit. */
    initialView: PropType<InitialView | null>;
    /** Sources to add to the style, by id. A source here overrides the source of the style that has the same id. */
    sources: PropType<MapDescription['sources']>;
    /** Layers to add to the style. A layer with `before` is inserted below the style layer with that id, and a layer without it is drawn on top. */
    layers: PropType<MapDescription['layers']>;
    /** 3D terrain from a raster-dem source. It overrides the `terrain` of the style, and `null` turns 3D terrain off. */
    terrain: {
        type: PropType<MapDescription['terrain']>;
        default: undefined;
    };
    /** Images for `icon-image` of style layers, by name: an SVG document as a string, the URL of an image, or `{image, width, height}`. */
    images: PropType<MapDescription['images']>;
    /** Sprites to add to the sprite of the style, as `[{id: 'pins', url}]`. A layer names an image of such a sprite as `id:name`. */
    sprite: PropType<MapDescription['sprite']>;
    /** GeoJSON data or the URL of GeoJSON, by the id of a GeoJSON source of the style or of `sources`. To change the data of a source, pass a new object. */
    data: PropType<MapDescription['data']>;
    /** The ids of the style layers that respond to the pointer: their features are in the events `click` and `hover`. */
    interactiveLayers: PropType<string[] | null>;
    /**
     * Whether the top feature of `interactive-layers` under the pointer has the feature state `hover: true`.
     * @default false
     */
    hoverState: {
        type: PropType<boolean | null>;
        default: undefined;
    };
    /**
     * The smallest zoom level of the map.
     * @default -2
     */
    minZoom: PropType<number | null>;
    /**
     * The largest zoom level of the map.
     * @default 22
     */
    maxZoom: PropType<number | null>;
    /**
     * The largest pitch of the map in degrees, at most 180, where a pitch above 90 looks up. The camera stays at or above sea level (above the ground with 3D terrain): a pitch that would put it lower is reduced, and the zoom changes with it, as in MapLibre GL JS. Give the map center a height with `centerElevation` to look up from higher. A larger value is limited to 180 and warns once. It limits gestures, `view` and `moveTo`.
     * @default 60
     */
    maxPitch: PropType<number | null>;
    /**
     * Whether copies of the world are drawn beside it. With `false`, the view stays inside -180 to 180 degrees of longitude, and markers and popups are not wrapped.
     * @default true
     */
    renderWorldCopies: {
        type: PropType<boolean | null>;
        default: undefined;
    };
    /** The height of the map center in meters above sea level, which keeps the camera above the ground at a pitch above 90 when it is high enough. Without it, the center is on the ground and follows it. */
    centerElevation: PropType<number | null>;
    /** A box that the view cannot leave, as `[[west, south], [east, north]]` or `[west, south, east, north]`. */
    maxBounds: PropType<MapDescription['maxBounds']>;
    /** The CSS cursor over the map. Without it, the cursor is `pointer` over a feature of `interactive-layers`. */
    cursor: PropType<string | null>;
    /**
     * Whether the wheel zooms only with Ctrl (⌘ on a Mac) and a touch pans only with two fingers, for a map in a page that scrolls.
     * @default false
     */
    cooperativeGestures: {
        type: PropType<boolean | null>;
        default: undefined;
    };
    /**
     * The color scheme of the controls, the popup and the attribution, for `v-model:color-scheme`. `'auto'` follows the browser.
     * @default 'light'
     */
    colorScheme: PropType<MapDescription['colorScheme']>;
    /** The texts of the controls by the keys of MapLibre GL JS, for example `{'NavigationControl.ZoomIn': 'Zoom avant'}`. */
    locale: PropType<MapDescription['locale']>;
    /**
     * Space in CSS pixels at the sides of the map that the view keeps free: one number, or `{top, right, bottom, left}`.
     * @default 0
     */
    padding: PropType<MapDescription['padding']>;
    /** Controls from `@map-jr/map-jr-gl/controls`, for example `[navigation(), scale()]`. */
    controls: PropType<ControlSpec[] | null>;
    /** The projection, `{type: 'globe'}`, `{type: 'mercator'}`, `{type: 'equal-earth'}`, `{type: 'equirectangular'}`, `{type: 'identity'}` or the name of a projection of `addProjection`. It overrides the `projection` of the style. */
    projection: PropType<MapDescription['projection']>;
    /** Values for the `global-state` expressions of the style, by name, for example `{season: 'winter'}`. */
    globalState: PropType<MapDescription['globalState']>;
    /** A function that changes a request before the map sends it, as `transformRequest` of MapLibre GL JS. */
    transformRequest: PropType<MapDescription['transformRequest']>;
    /**
     * The thread that renders the map. Read only when the map is created.
     * @default 'auto'
     */
    renderer: PropType<Renderer | null>;
    /** Web fonts for labels, by `text-font` name: a URL, or a list of `{url, 'unicode-range'}` as in `font-faces` of the style specification. */
    fonts: PropType<MapDescription['fonts']>;
    /**
     * The CSS font family for labels whose `text-font` names no loaded font. Read only when the map is created.
     * @default the `@default` of {@link MapSetup.fontFamily} in the main API
     */
    fontFamily: PropType<string | null>;
    /**
     * Whether the user can move the map. An object turns single gestures off: `{scrollZoom: false}`.
     * @default true
     */
    interactive: {
        type: PropType<boolean | Gestures | null>;
        default: undefined;
    };
    /**
     * Whether the canvas uses multisample antialiasing. Read only when the map is created.
     * @default false
     */
    antialias: {
        type: PropType<boolean | null>;
        default: undefined;
    };
    /** The nonce of a Content Security Policy with `style-src 'nonce-…'`, for the style sheet of the map. */
    nonce: PropType<string | null>;
    /** The options of the built-in attribution, or `false` to hide it. Read only when the map is created. */
    attribution: {
        type: PropType<false | AttributionOptions | null>;
        default: undefined;
    };
    /**
     * Whether the view is kept in the hash of the URL; a string is the name of the parameter. Read only when the map is created.
     * @default false
     */
    hash: {
        type: PropType<boolean | string | null>;
        default: undefined;
    };
    /**
     * Whether a server renders the first view as SVG into the page: `true`, or options. `width` and `height` are the
     * size in CSS pixels on most screens (default 800 by 500). `attribution` sets the credits. The other options are
     * those of `RenderOptions` of `@map-jr/map-jr-gl/server` with the same names.
     * @default false
     */
    ssr: {
        type: PropType<boolean | MapJrSSROptions>;
        default: boolean;
    };
}>> & Readonly<{
    onBoxzoomcancel?: ((event: import("./host.ts").MapEventBase<"boxzoomcancel"> & {
        originalEvent: Event;
    }) => any) | undefined;
    onBoxzoomend?: ((event: import("./host.ts").MapEventBase<"boxzoomend"> & {
        originalEvent: Event;
        boxZoomBounds: [[number, number], [number, number]];
    }) => any) | undefined;
    onBoxzoomstart?: ((event: import("./host.ts").MapEventBase<"boxzoomstart"> & {
        originalEvent: PointerEvent;
    }) => any) | undefined;
    onClick?: ((_event: MapPointer) => any) | undefined;
    onContextmenu?: ((event: import("./host.ts").MapPointerEvent<"contextmenu", MouseEvent>) => any) | undefined;
    onData?: ((event: import("./host.ts").MapDataEvent<"data">) => any) | undefined;
    onDataloading?: ((event: import("./host.ts").MapDataEvent<"dataloading">) => any) | undefined;
    onDblclick?: ((event: import("./host.ts").MapPointerEvent<"dblclick", MouseEvent>) => any) | undefined;
    onDrag?: ((event: import("./host.ts").MapDragEvent) => any) | undefined;
    onDragend?: ((event: import("./host.ts").MapDragEvent) => any) | undefined;
    onDragstart?: ((event: import("./host.ts").MapDragEvent) => any) | undefined;
    onError?: ((_error: Error, _info: MapErrorInfo) => any) | undefined;
    onGeolocate?: ((event: import("./host.ts").MapEventBase<"geolocate"> & {
        coords: GeolocationCoordinates;
    }) => any) | undefined;
    onHover?: ((_event: MapPointer) => any) | undefined;
    onIdle?: (() => any) | undefined;
    onLoad?: ((_map: MapInstance) => any) | undefined;
    onMousedown?: ((event: import("./host.ts").MapPointerEvent<"mousedown", MouseEvent>) => any) | undefined;
    onMousemove?: ((event: import("./host.ts").MapPointerEvent<"mousemove", MouseEvent>) => any) | undefined;
    onMouseout?: ((event: import("./host.ts").MapPointerEvent<"mouseout", MouseEvent>) => any) | undefined;
    onMouseover?: ((event: import("./host.ts").MapPointerEvent<"mouseover", MouseEvent>) => any) | undefined;
    onMouseup?: ((event: import("./host.ts").MapPointerEvent<"mouseup", MouseEvent>) => any) | undefined;
    onMove?: ((event: import("./host.ts").MapEventBase<"move">) => any) | undefined;
    onMoveend?: ((event: import("./host.ts").MapEventBase<"moveend">) => any) | undefined;
    onMovestart?: ((event: import("./host.ts").MapEventBase<"movestart">) => any) | undefined;
    onPitch?: ((event: import("./host.ts").MapEventBase<"pitch">) => any) | undefined;
    onPitchend?: ((event: import("./host.ts").MapEventBase<"pitchend">) => any) | undefined;
    onPitchstart?: ((event: import("./host.ts").MapEventBase<"pitchstart">) => any) | undefined;
    onProjectiontransition?: ((event: import("./host.ts").MapEventBase<"projectiontransition"> & {
        newProjection: string;
    }) => any) | undefined;
    onRemove?: ((event: import("./host.ts").MapEventBase<"remove">) => any) | undefined;
    onRender?: ((event: import("./host.ts").MapEventBase<"render">) => any) | undefined;
    onResize?: ((event: import("./host.ts").MapEventBase<"resize">) => any) | undefined;
    onRoll?: ((event: import("./host.ts").MapEventBase<"roll">) => any) | undefined;
    onRollend?: ((event: import("./host.ts").MapEventBase<"rollend">) => any) | undefined;
    onRollstart?: ((event: import("./host.ts").MapEventBase<"rollstart">) => any) | undefined;
    onRotate?: ((event: import("./host.ts").MapEventBase<"rotate">) => any) | undefined;
    onRotateend?: ((event: import("./host.ts").MapEventBase<"rotateend">) => any) | undefined;
    onRotatestart?: ((event: import("./host.ts").MapEventBase<"rotatestart">) => any) | undefined;
    onSourcedata?: ((event: import("./host.ts").MapDataEvent<"sourcedata">) => any) | undefined;
    onSourcedataloading?: ((event: import("./host.ts").MapDataEvent<"sourcedataloading">) => any) | undefined;
    onStats?: ((event: import("./host.ts").MapEventBase<"stats"> & {
        fps: number;
        frameMs: number;
        labels: number;
    }) => any) | undefined;
    onStyledata?: ((event: import("./host.ts").MapDataEvent<"styledata">) => any) | undefined;
    onStyledataloading?: ((event: import("./host.ts").MapDataEvent<"styledataloading">) => any) | undefined;
    onStyleimagemissing?: ((event: import("./host.ts").MapEventBase<"styleimagemissing"> & {
        id: string;
    }) => any) | undefined;
    onStyleload?: ((event: import("./host.ts").MapEventBase<"style.load">) => any) | undefined;
    onTerrain?: ((event: import("./host.ts").MapEventBase<"terrain"> & {
        terrain: {
            source: string;
            exaggeration?: number;
        } | null;
    }) => any) | undefined;
    onTouchcancel?: ((event: import("./host.ts").MapTouchEvent<"touchcancel">) => any) | undefined;
    onTouchend?: ((event: import("./host.ts").MapTouchEvent<"touchend">) => any) | undefined;
    onTouchmove?: ((event: import("./host.ts").MapTouchEvent<"touchmove">) => any) | undefined;
    onTouchstart?: ((event: import("./host.ts").MapTouchEvent<"touchstart">) => any) | undefined;
    "onUpdate:colorScheme"?: ((_scheme: ColorScheme) => any) | undefined;
    "onUpdate:view"?: ((_view: View) => any) | undefined;
    onWebglcontextlost?: ((event: import("./host.ts").MapEventBase<"webglcontextlost">) => any) | undefined;
    onWebglcontextrestored?: ((event: import("./host.ts").MapEventBase<"webglcontextrestored">) => any) | undefined;
    onWheel?: ((event: import("./host.ts").MapPointerEvent<"wheel", WheelEvent>) => any) | undefined;
    onZoom?: ((event: import("./host.ts").MapEventBase<"zoom">) => any) | undefined;
    onZoomend?: ((event: import("./host.ts").MapEventBase<"zoomend">) => any) | undefined;
    onZoomstart?: ((event: import("./host.ts").MapEventBase<"zoomstart">) => any) | undefined;
}>, {
    terrain: import("./compat-types.ts").TerrainSpecification | null | undefined;
    hoverState: boolean | null;
    renderWorldCopies: boolean | null;
    cooperativeGestures: boolean | null;
    interactive: boolean | Gestures | null;
    antialias: boolean | null;
    attribution: false | AttributionOptions | null;
    hash: string | boolean | null;
    ssr: boolean | MapJrSSROptions;
}, {}, {}, {}, string, import("vue").ComponentProvideOptions, true, {}, any>;
export declare const MapJr: typeof MapJrComponent & (new (...args: any[]) => InstanceType<typeof MapJrComponent> & MapJrExposed);
export {};
