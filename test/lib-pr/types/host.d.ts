/**
 * The main API of the library: a map is made from one description (`MapDescription`), and is changed by giving a new
 * description. The library finds what is different. The state of the map (the view, loaded, idle, the features under
 * the pointer) is in a store that code can watch.
 *
 * The adapters for the frameworks (`@map-jr/map-jr-gl/vue` and others) are thin layers over `createMap`.
 * (For the API of MapLibre GL JS, see `@map-jr/map-jr-gl/maplibre-compat`.)
 */
import { Map, type FeatureOptions, type FeaturePlace, type SourceOptions, type ImageOptions, type FlyOptions, type RenderedFeature, type RequestTransform } from './map.ts';
export type { PaddingInput };
export type { FeatureOptions, FeaturePlace, SourceOptions };
import { type Readable } from './store.ts';
import { type PopupOffset } from './overlays.ts';
export { defaultPin } from './overlays.ts';
import { type Anchor } from './markers.ts';
import type { QueriedFeature } from './query.ts';
import { type Control, type ControlPosition } from './controls.ts';
import { type FontFaces } from './resolve.ts';
import type { PaddingInput } from './geo.ts';
import type { BackgroundLayerSpecification, CircleLayerSpecification, ColorReliefLayerSpecification, FillExtrusionLayerSpecification, FillLayerSpecification, HeatmapLayerSpecification, HillshadeLayerSpecification, LineLayerSpecification, ProjectionSpecification, RasterLayerSpecification, SourceSpecification, StyleSpecification, SymbolLayerSpecification, TerrainSpecification } from './compat-types.ts';
/** The gestures that `interactive` can turn off one by one. A gesture that is missing is on. */
export interface Gestures {
    /** Drag with the mouse or one finger to move the map. */
    dragPan?: boolean;
    /** Wheel or trackpad scroll to zoom. */
    scrollZoom?: boolean;
    /** Drag with the right button or Ctrl held to rotate and pitch. */
    dragRotate?: boolean;
    /** Double click or double tap to zoom in. */
    doubleClickZoom?: boolean;
    /** Pinch with two fingers to zoom and rotate. */
    touchZoomRotate?: boolean;
    /** Drag two fingers up or down to pitch. */
    touchPitch?: boolean;
    /** Arrow keys, plus and minus to move and zoom. */
    keyboard?: boolean;
    /** Shift and drag to draw a box and zoom to it. */
    boxZoom?: boolean;
}
/** A control for `controls` of the description, as the functions of `@map-jr/map-jr-gl/controls` return it. */
export interface ControlSpec {
    /** The identity of the control. A new description with a control of the same `key` keeps the control on the map. */
    key: string;
    /** The corner of the map that holds the control. */
    position?: ControlPosition;
    /**
     * Returns the control as MapLibre GL JS controls are, with `onAdd` and `onRemove`. The map calls it when it adds the control.
     * @param instance A function that returns the map.
     */
    create(instance?: () => MapInstance): Control;
    /** @internal The options, which a kept control takes from the latest description, so that a new callback reaches it. */
    options?: object;
}
/**
 * A position as `[lng, lat]` in degrees, for example `[-74, 40.7]`. A plain `number[]` is accepted. A position that the
 * map returns, such as `state.view.center`, has the type `[number, number]`.
 */
export type Position = readonly number[];
/** A box in degrees, as `[[west, south], [east, north]]` or `[west, south, east, north]`. */
export type Bounds = readonly [Position, Position] | readonly [number, number, number, number];
/** A GeoJSON geometry (RFC 7946). */
export type GeoJSONGeometry = {
    type: 'Point';
    coordinates: Position;
} | {
    type: 'MultiPoint';
    coordinates: readonly Position[];
} | {
    type: 'LineString';
    coordinates: readonly Position[];
} | {
    type: 'MultiLineString';
    coordinates: readonly (readonly Position[])[];
} | {
    type: 'Polygon';
    coordinates: readonly (readonly Position[])[];
} | {
    type: 'MultiPolygon';
    coordinates: readonly (readonly (readonly Position[])[])[];
} | {
    type: 'GeometryCollection';
    geometries: readonly GeoJSONGeometry[];
};
/** A GeoJSON feature (RFC 7946). `properties` is any object, so an interface of the application fits. */
export interface GeoJSONFeature {
    type: 'Feature';
    id?: string | number;
    geometry: GeoJSONGeometry | null;
    properties: object | null;
}
/** GeoJSON (RFC 7946): a feature collection, a feature or a geometry. */
export type GeoJSON = {
    type: 'FeatureCollection';
    features: readonly GeoJSONFeature[];
} | GeoJSONFeature | GeoJSONGeometry;
/**
 * A source of the field `sources` of `MapDescription`: a source of the style specification, except that a GeoJSON source
 * needs no `data` when its id is a key of `data` of the description.
 */
export type SourceInput = SourceSpecification | (Omit<Extract<SourceSpecification, {
    type: 'geojson';
}>, 'data'> & {
    data?: Extract<SourceSpecification, {
        type: 'geojson';
    }>['data'];
});
/**
 * A layer of the field `layers` of `MapDescription`: a style layer of one of the types that the library draws, with
 * `before`. TypeScript checks `type` and the prefix of each name in `paint` and `layout`.
 */
export type LayerInput = (BackgroundLayerSpecification | FillLayerSpecification | FillExtrusionLayerSpecification | LineLayerSpecification | CircleLayerSpecification | HeatmapLayerSpecification | RasterLayerSpecification | HillshadeLayerSpecification | ColorReliefLayerSpecification | SymbolLayerSpecification) & {
    before?: string;
};
/** A cluster or a point that the cluster methods of `MapInstance` return, as GeoJSON in longitude and latitude. */
export interface ClusterFeature {
    /** Always `'Feature'`. */
    type: 'Feature';
    /** The id of a point, from the data or from `generateId` of the source. */
    id?: string | number;
    /** The properties of a point. A cluster has `cluster: true`, `cluster_id`, `point_count` and `point_count_abbreviated`. */
    properties: Record<string, unknown>;
    /** The position of the point or of the cluster. */
    geometry: {
        type: 'Point';
        coordinates: [number, number];
    };
}
/**
 * Where the camera is. `bounds` is `[[west, south], [east, north]]`: the smallest box that contains the visible map,
 * as `getBounds()` gives it in MapLibre GL JS.
 */
export interface View {
    /** The center of the view, `[lng, lat]`. */
    center: [number, number];
    /** The zoom level. */
    zoom: number;
    /** The bearing in degrees clockwise from north. */
    bearing: number;
    /** The pitch in degrees from straight down. */
    pitch: number;
    /** The roll in degrees, the turn of the camera about its line of sight; a positive roll turns the picture counterclockwise on the screen. */
    roll: number;
    /** The smallest box that contains the visible map, `[[west, south], [east, north]]`. */
    bounds: [[number, number], [number, number]];
}
/** A view that the application gives: each field is optional. */
export interface ViewInput {
    /** The center of the view, `[lng, lat]`. */
    center?: Position;
    /** The zoom level. */
    zoom?: number;
    /** The bearing in degrees clockwise from north. */
    bearing?: number;
    /** The pitch in degrees from straight down. */
    pitch?: number;
    /**
     * The roll in degrees, the turn of the camera about its line of sight; a positive roll turns the picture counterclockwise on the screen, as in MapLibre GL JS.
     * @default 0
     */
    roll?: number;
}
/** A view to go to, for `initialView` and `moveTo`: a center, zoom, bearing, pitch and roll, or a box to fit. */
export interface InitialView extends ViewInput {
    /** A box to fit into the map. It overrides `center` and `zoom`. */
    bounds?: Bounds;
    /**
     * Space in CSS pixels around `bounds` for this fit, which `moveTo` adds to `padding` of the description and the first fit of `initialView` does not. It has no effect without `bounds`.
     * @default 0
     */
    fitPadding?: PaddingInput;
    /** The largest zoom level of the fit of `bounds`, for a small box. It has no effect without `bounds`, and it does not change `maxZoom` of the description. */
    fitMaxZoom?: number;
}
/** The argument of `moveTo`: a view or `bounds` as in `InitialView`, and how the camera moves there. */
export interface MoveToOptions extends InitialView {
    /**
     * The duration of the animation in milliseconds. `0` moves the camera at once. With `fly`, a missing `duration` follows from the distance.
     * @default 0
     */
    duration?: number;
    /**
     * Whether the camera zooms out and back in on the way. An object sets the options `curve`, `speed`, `screenSpeed`,
     * `minZoom` and `maxDuration` of `flyTo` of MapLibre GL JS.
     * @default false
     */
    fly?: boolean | FlyOptions;
}
/** Where the pointer is over the map: `point` in CSS pixels from the top left corner of the map, `lngLat` as `[lng, lat]`. */
export interface PointerPosition {
    /** The point in CSS pixels from the top left corner of the map. */
    point: {
        x: number;
        y: number;
    };
    /** The position under the pointer, `[lng, lat]`. */
    lngLat: [number, number];
}
/** The argument of `onClick`, and of `onHover` (React), the event `hover` (Vue) and the event `map-hover` (`<map-jr>`): a position on the map, and the features there. */
export interface MapPointer {
    /** The point in CSS pixels from the top left corner of the map. */
    point: {
        x: number;
        y: number;
    };
    /** The position, `[lng, lat]`. */
    lngLat: [number, number];
    /** The features of `interactiveLayers` at the point, the top one first. */
    features: RenderedFeature[];
}
/**
 * Calls `fn` with a `MapPointer` each time the features under the pointer change. The position is the one in `state.pointer`,
 * and when the pointer has left the map it is the last position over the map.
 */
export declare const watchHover: (state: Readable<MapState>, fn: (event: MapPointer) => void) => () => void;
/** What an image is made from: an SVG document, the URL of an image, or an object that a canvas can draw (an `ImageBitmap`, a canvas, `ImageData`). */
export type ImageSource = Parameters<Map['addImage']>[1];
/**
 * An image of the field `images` of `MapDescription`: an `ImageSource`, or an object with the source as `image` and the
 * options of the image (`width` and `height` in CSS pixels, `pixelRatio`, and the options for an icon that fits text).
 */
export type ImageInput = ImageSource | ({
    image: ImageSource;
} & ImageOptions);
/** The color scheme of the field `colorScheme` of `MapDescription`. `'auto'` follows `prefers-color-scheme` of the browser. */
export type ColorScheme = 'auto' | 'light' | 'dark';
/** The thread that renders the map, the field `renderer` of `MapSetup`. `'auto'` uses the worker where the browser supports it. */
export type Renderer = 'auto' | 'worker' | 'main';
/** One style for the light color scheme and one for the dark, the pair form of `style` in `MapDescription`. Each is a style object or the URL of a style. */
export interface StylePair {
    /** The style for the light color scheme: a style object or the URL of a style. */
    light: string | StyleSpecification;
    /** The style for the dark color scheme: a style object or the URL of a style. */
    dark: string | StyleSpecification;
}
/** A sprite of the field `sprite` of `MapDescription`: its `id`, which a layer writes before the image name (`id:name`), and the URL of the sprite without its extension. */
export interface SpriteInput {
    /** The prefix of the images of this sprite: a layer writes `id:name`. */
    id: string;
    /** The URL of the sprite without a file extension. The map requests `url.json` and `url.png`, or `url@2x.json` and `url@2x.png` on a screen with a pixel ratio above 1. */
    url: string;
}
/**
 * The description of a map: one object that states the style, the data, the view and the controls. To change the map, pass a new description to `update`.
 * Every optional field accepts `null` as "not set", the same as leaving the field out, except `terrain`.
 */
export interface MapDescription extends MapSetup {
    /**
     * The style: a style object, the URL of a style, or `{light, dark}` with one style for the light and one for the dark color scheme.
     * With `{light, dark}`, the map uses the style of the resolved `colorScheme`, and loads the other style when the scheme changes.
     */
    style: string | StyleSpecification | StylePair;
    /**
     * Sources to add to the style, by id. A source here overrides the source of the style that has the same id. A GeoJSON source
     * whose id is a key of `data` needs no `data` of its own: it sets the options of the source, and `data` sets the features.
     */
    sources?: Record<string, SourceInput> | null;
    /**
     * Layers to add to the style, in order. A layer with `before` is inserted below the style layer with that id, and a
     * layer without `before` is drawn on top.
     */
    layers?: LayerInput[] | null;
    /**
     * 3D terrain from a raster-dem source, for example `{source: 'dem', exaggeration: 1.5}`, in place of the `terrain`
     * of the style. Without this field, the map uses the `terrain` of the style. Unlike the other fields, `null` is not the
     * same as leaving the field out: `null` turns off the `terrain` of the style.
     */
    terrain?: TerrainSpecification | null;
    /**
     * Web fonts for labels, by `text-font` name: a URL, or a list of `{url, 'unicode-range'}` as in `font-faces` of the
     * style specification. A name here overrides the same name in the `font-faces` of the style.
     */
    fonts?: FontFaces | null;
    /** The view when the map is created: a center, zoom, bearing, pitch and roll, or `bounds` to fit. `view` overrides it, and with `hash` a view in the URL of the page overrides both. */
    initialView?: InitialView | null;
    /**
     * A view that the application controls. Set it together with `onViewChange`, and pass each view that `onViewChange`
     * receives back to `view`. The map applies a new `view` with no animation; to animate the camera, call `moveTo`.
     */
    view?: ViewInput | null;
    /**
     * Called with the first view once, right after `createMap` returns, and then with the new view at each change of the
     * view. The first call comes before `load`. The map also calls it during a movement, and when the change comes from
     * `view` or `moveTo`.
     */
    onViewChange?: ((view: View) => void) | null;
    /**
     * GeoJSON data or the URL of GeoJSON, by the id of a GeoJSON source of the style or of `sources`. To change the data
     * of a source, pass a new object; the same object again changes nothing. `patch` merges `data` by key: it changes only
     * the keys that it passes, and a key that is `null` removes the data of that source.
     */
    data?: Record<string, GeoJSON | string> | null;
    /**
     * Images for `icon-image` and the pattern properties of style layers, by name: an SVG document as a string, the URL of an image, or `{image, width, height}`.
     * An image here overrides the image of the sprite that has the same name.
     */
    images?: Record<string, ImageInput> | null;
    /**
     * Sprites to add to the sprite of the style, as `[{id: 'pins', url: 'https://example.com/sprites/pins'}]`. A layer
     * names an image of such a sprite as `id:name` (`pins:hotel`). A change of this field loads the new sprite only.
     */
    sprite?: SpriteInput[] | null;
    /** Controls from `@map-jr/map-jr-gl/controls`, for example `[navigation(), scale()]`. */
    controls?: ControlSpec[] | null;
    /**
     * The projection in place of the `projection` of the style, as `{type: 'globe'}`: `type` is `mercator`, `globe`,
     * `equal-earth`, `equirectangular`, `identity` or a name of `addProjection` (`EPSG:3413`). Without this field, the map uses the projection of the style. A globe changes to
     * Mercator between zoom 11 and 12, and `equal-earth` and `equirectangular` between zoom 4 and 8. `identity` is the
     * built-in projection of MapLibre GL JS 6 for image-space maps: x is the longitude and y the latitude, tile 0/0/0
     * spans -90..90 on both axes, and the world has no copies.
     */
    projection?: ProjectionSpecification | null;
    /**
     * Values for the `global-state` expressions of the style, by name, for example `{season: 'winter'}`. A value here overrides the default
     * in `state` of the style. A name that is left out or set to `null` uses the default of the style.
     */
    globalState?: Record<string, unknown> | null;
    /** The ids of the style layers that respond to the pointer: their features appear in [`state.hover`](docs/reference/state.md#mapstate) and in `onClick`. */
    interactiveLayers?: string[] | null;
    /**
     * Whether the top feature of `interactiveLayers` under the pointer has the feature state `hover: true`, for
     * `feature-state` expressions. A feature with no id gets no state.
     * @default false
     */
    hoverState?: boolean | null;
    /** Called for each click on the map, with the point, the position and the features of `interactiveLayers` at the point. */
    onClick?: ((event: MapPointer) => void) | null;
    /**
     * Called with each error of the map, such as a style or a tile that does not load, and without it the map writes each error to the console.
     * The second argument is an object: its `sourceId` names the source when the error belongs to a source (a tile, TileJSON,
     * GeoJSON URL, PMTiles archive or image that failed to load), and it has no `sourceId` otherwise.
     */
    onError?: ((error: Error, info: MapErrorInfo) => void) | null;
    /**
     * The smallest zoom level of the map. It limits gestures, `view` and `moveTo`.
     * @default -2
     */
    minZoom?: number | null;
    /**
     * The largest zoom level of the map. It limits gestures, `view` and `moveTo`.
     * @default 22
     */
    maxZoom?: number | null;
    /**
     * The largest pitch of the map in degrees, at most 180, where a pitch above 90 looks up. The camera stays at or above sea level (above the ground with 3D terrain): a pitch that would put it lower is reduced, and the zoom changes with it, as in MapLibre GL JS. Give the map center a height with `centerElevation` to look up from higher. A larger value is limited to 180 and warns once. It limits gestures, `view` and `moveTo`.
     * @default 60
     */
    maxPitch?: number | null;
    /**
     * The height of the map center in meters above sea level, which keeps the camera above the ground at a pitch above 90
     * when it is high enough. The camera keeps its distance and pitch from that point. Without this field, the center is on
     * the ground (3D terrain, or sea level) and follows it. While it is set, the center does not follow 3D terrain.
     */
    centerElevation?: number | null;
    /**
     * Whether copies of the world are drawn beside it, as in MapLibre GL JS. With `false`, the view stays inside -180 to
     * 180 degrees of longitude, no tiles of other copies load, and markers and popups stay at the longitude that they were given.
     * A change to `false` in `update` moves the view inside at once.
     * @default true
     */
    renderWorldCopies?: boolean | null;
    /** A box that the view cannot leave, as `[[west, south], [east, north]]` or `[west, south, east, north]`. Without this field, the view has no limit. */
    maxBounds?: Bounds | null;
    /**
     * The CSS cursor over the map in place of the default, which is `pointer` over a feature of `interactiveLayers`.
     * Elsewhere the default is `grab` on an interactive map, and the cursor of the page on a map with `interactive: false`.
     */
    cursor?: string | null;
    /**
     * Whether the wheel zooms only with Ctrl (⌘ on a Mac) and a touch pans only with two fingers, for a map in a page
     * that scrolls. A blocked gesture shows a hint over the map.
     * @default false
     */
    cooperativeGestures?: boolean | null;
    /**
     * Whether the user can move the map with the mouse, touch and keyboard, while `onClick` and `state.hover` work either way.
     * An object turns single gestures off: a key that is missing is on, and `false` turns that gesture off, as in `{scrollZoom: false}`.
     * A change in `update` turns the gestures on or off: `false` also turns off a gesture that a plugin had enabled alone, and `true` turns on every gesture.
     * @default true
     */
    interactive?: boolean | Gestures | null;
    /**
     * The color scheme of the controls, the popup and the attribution. `'auto'` follows `prefers-color-scheme` of the
     * browser. The resolved scheme is also the global state `color-scheme` of the style, unless `globalState` sets it.
     * @default 'light'
     */
    colorScheme?: ColorScheme | null;
    /**
     * Called with the new value when the control `colorScheme()` changes `colorScheme`. The map has applied the value
     * already; an application that keeps the description in its state stores it.
     */
    onColorSchemeChange?: ((colorScheme: ColorScheme) => void) | null;
    /**
     * The texts of the controls, the popup, the marker and the hint of `cooperativeGestures`, by the keys of MapLibre GL
     * JS, for example `{'NavigationControl.ZoomIn': 'Zoom avant'}`. A key that is left out keeps the English text.
     */
    locale?: Record<string, string> | null;
    /**
     * Space in CSS pixels at the sides of the map that the view keeps free, for example under a side panel: one number
     * for all sides, or `{top, right, bottom, left}` with 0 for a side that is left out.
     * @default 0
     */
    padding?: PaddingInput | null;
    /**
     * A function that changes a request before the map sends it, as `transformRequest` of MapLibre GL JS. It receives the
     * URL and the resource type, and returns `{url, headers, credentials, referrerPolicy}`, or `undefined` to send the request unchanged.
     * Without this field, the map sends every request unchanged.
     */
    transformRequest?: RequestTransform | null;
}
/** The options of the built-in attribution (`attribution` of the description). */
export interface AttributionOptions {
    /**
     * Whether the attribution is a button that opens the credits.
     * @default true when the map is 640 CSS pixels wide or narrower, else false
     */
    compact?: boolean;
    /** Credits that the attribution shows after the credits of the sources of the style. */
    customAttribution?: string | string[];
}
/** The fields of the description that the map reads only when it is created. To change one, destroy the map and create a new one. */
export interface MapSetup {
    /**
     * The thread that renders the map. `'worker'` keeps the map smooth while the page is busy, and `'auto'` uses it where the browser supports it.
     * @default 'auto'
     */
    renderer?: Renderer | null;
    /**
     * The CSS font family for labels that have no glyph file and no web font, after the names of `text-font`.
     * @default '"Noto Sans", "Helvetica Neue", Arial, sans-serif'
     */
    fontFamily?: string | null;
    /**
     * Whether the canvas uses multisample antialiasing. It smooths the edges of polygons at a cost in frame time.
     * @default false
     */
    antialias?: boolean | null;
    /** The options of the built-in attribution (`{compact, customAttribution}`), or `false` to hide it when the page shows the credits itself. */
    attribution?: false | AttributionOptions | null;
    /**
     * `true` keeps the view in the hash of the URL (`#zoom/lat/lng/bearing/pitch`), and a string keeps it in the parameter of that name.
     * A link to the page then shows the same view.
     * @default false
     */
    hash?: boolean | string | null;
    /** The nonce of a [Content Security Policy](docs/guide/loading.md#content-security-policy) with `style-src 'nonce-…'`, for the style sheet of the map. */
    nonce?: string | null;
}
/** The state of a map, which `state` of `MapInstance` holds. */
export interface MapState {
    /** Whether the style and the tiles of the view have loaded for the first time. It stays `true` afterwards. */
    loaded: boolean;
    /** Whether the camera is still and nothing loads. It becomes `false` again when the camera moves or the map loads. */
    idle: boolean;
    /** Whether the camera moves. */
    moving: boolean;
    /** The current view. */
    view: View;
    /** The features of `interactiveLayers` under the pointer, the top one first. */
    hover: RenderedFeature[];
    /** Where the pointer is over the map, or `null` when it is not over the map. It can be one frame late. */
    pointer: PointerPosition | null;
    /** The thread that renders the map, or `undefined` until `loaded` is `true`. It changes from `'worker'` to `'main'` at the next `idle` when the map moves to the main thread after `load` (after a lost WebGL context, or when the worker stops drawing). */
    renderer: 'worker' | 'main' | undefined;
    /** The color scheme of the controls: `colorScheme` of the description, with `'auto'` resolved. */
    colorScheme: 'light' | 'dark';
}
/** Where an element of the page is on the map, for `overlay`. */
export interface OverlayOptions {
    /** The position of the element, `[lng, lat]`. */
    lngLat: Position;
    /**
     * The part of the element that is at the position: `'center'`, `'bottom'`, `'top-left'` and the other sides and corners.
     * Without `anchor`, a marker takes `'center'`, and a popup chooses its anchor each time it moves: `'top'` near the top
     * edge, `'bottom'` near the bottom edge or near no edge, and `'left'` or `'right'` near a side, joined into a corner.
     * @default `'center'` for a marker; for a popup, chosen by the position
     */
    anchor?: Anchor;
    /**
     * A distance in CSS pixels from the position, to the right and down. A marker takes a pair, `[x, y]`. A popup also takes one
     * number, which moves it away from the position on the side that it has, and an object that has a pair for each anchor
     * (`{bottom: [0, -16], top: [0, 16]}`), so that a popup that chooses its own anchor keeps its distance on every side.
     */
    offset?: PopupOffset;
    /**
     * Whether the element is shown in a box with a tip that points to the position (a popup).
     * @default false
     */
    popup?: boolean;
    /** Called when the user closes the popup. With it, and without `closeButton`, the popup has a button to close it. */
    onClose?: () => void;
    /**
     * Whether the popup has a button to close it. The button closes the popup, so `onClose` is not needed for that.
     * @default true when `onClose` is set, else false
     */
    closeButton?: boolean;
    /**
     * Whether a click on the map closes the popup. The click that opens the popup does not close it.
     * @default false
     */
    closeOnClick?: boolean;
    /**
     * Whether the user can drag the element. A popup cannot be dragged. To keep a dropped element in place across updates, pass its
     * new position to `lngLat` in `onDragEnd`.
     * @default false
     */
    draggable?: boolean;
    /** Called with the position of the element, `[lng, lat]`, when a drag starts. */
    onDragStart?: (lngLat: Position) => void;
    /** Called with the position of the element, `[lng, lat]`, at each move of a drag. */
    onDrag?: (lngLat: Position) => void;
    /** Called with the position where the element was dropped, `[lng, lat]`. */
    onDragEnd?: (lngLat: Position) => void;
}
/** An element that `overlay` placed on the map. */
export interface MapOverlay {
    /** Replaces all options of the overlay with `options`. The element moves only when `lngLat` changes, so a dragged element stays where it was dropped. */
    update(options: OverlayOptions): void;
    /**
     * Changes only the options that `options` has, for example `patch({lngLat: [2.35, 48.86]})` to move a popup and keep its
     * other options. `anchor`, `popup` or `draggable` set to `undefined` returns to its default. Another option set to
     * `undefined` is removed, except `lngLat`, which keeps the position. After `remove`, `patch` has no effect.
     */
    patch(options: Partial<Omit<OverlayOptions, 'lngLat'>> & {
        lngLat?: Position;
    }): void;
    /** Removes the element from the map. */
    remove(): void;
}
/** What each event of `listen` has: its type, and the `MapInstance` that fired it. */
export interface MapEventBase<T extends string = string> {
    /** The name of the event. */
    type: T;
    /** The map that fired the event, as `createMap` returned it. */
    target: MapInstance;
}
/** An event of a drag of the map by the user (`dragstart`, `drag`, `dragend`). */
export interface MapDragEvent extends MapEventBase<'dragstart' | 'drag' | 'dragend'> {
    /** The mouse or touch event that moved the map. */
    originalEvent: MouseEvent | TouchEvent;
}
/** An event of the pointer. A listener that calls `preventDefault()` stops what the map does for the event (a drag, a zoom). */
export interface MapPointerEvent<T extends string = string, E extends MouseEvent = MouseEvent> extends MapEventBase<T> {
    /** The point in CSS pixels from the top left corner of the map. */
    point: {
        x: number;
        y: number;
    };
    /** The position under the pointer, `[lng, lat]`. */
    lngLat: [number, number];
    /** The DOM event. */
    originalEvent: E;
    /** Stops what the map does for this event. */
    preventDefault(): void;
    /** Whether a listener called `preventDefault()`. */
    readonly defaultPrevented: boolean;
}
/** An event of a touch: `points` and `lngLats` have one entry for each finger on the map. */
export interface MapTouchEvent<T extends string = string> extends MapPointerEvent<T, PointerEvent> {
    /** The point of each finger on the map, in CSS pixels from the top left corner of the map. */
    points: {
        x: number;
        y: number;
    }[];
    /** The position of each finger on the map, `[lng, lat]`. */
    lngLats: [number, number][];
}
/** The second argument of `onError`: `sourceId` names the source when the error belongs to a source, and is absent otherwise. */
export interface MapErrorInfo {
    sourceId?: string;
}
/** An event of the data of the map: `dataType` says whether the style or one source (`sourceId`) changed. */
export interface MapDataEvent<T extends string = string> extends MapEventBase<T> {
    /** Whether the event concerns the style or one source. */
    dataType: 'source' | 'style';
    /** The id of the source, for `dataType: 'source'`. */
    sourceId?: string;
    /** Whether the tiles of the source for the view have loaded, for `dataType: 'source'`. */
    isSourceLoaded?: boolean;
    /** The source as the style specifies it, for `dataType: 'source'`. */
    source?: unknown;
}
/**
 * The events of `listen`, by type. A position is `[lng, lat]` and a box is `[[west, south], [east, north]]`. For the
 * common needs, read `state` or set `onClick`, `onViewChange` and `onError` in the description.
 */
export interface MapEvents {
    /** The style and the first tiles have loaded. It comes once, before the first `idle`. */
    load: MapEventBase<'load'>;
    /** Nothing moves and nothing loads. */
    idle: MapEventBase<'idle'>;
    /** The map has drawn a frame. */
    render: MapEventBase<'render'>;
    /** The size of the map has changed. */
    resize: MapEventBase<'resize'>;
    /** The map is removed. */
    remove: MapEventBase<'remove'>;
    /** A complete style has loaded. */
    'style.load': MapEventBase<'style.load'>;
    /** The browser has taken the WebGL context away. The map starts again on a new canvas with the same view and data. */
    webglcontextlost: MapEventBase<'webglcontextlost'>;
    /** The map has a WebGL context again after `webglcontextlost`. */
    webglcontextrestored: MapEventBase<'webglcontextrestored'>;
    /** The view starts to change. */
    movestart: MapEventBase<'movestart'>;
    /** The view changes. */
    move: MapEventBase<'move'>;
    /** The view has stopped changing. */
    moveend: MapEventBase<'moveend'>;
    /** The zoom starts to change. */
    zoomstart: MapEventBase<'zoomstart'>;
    /** The zoom changes. */
    zoom: MapEventBase<'zoom'>;
    /** The zoom has stopped changing. */
    zoomend: MapEventBase<'zoomend'>;
    /** The bearing starts to change. */
    rotatestart: MapEventBase<'rotatestart'>;
    /** The bearing changes. */
    rotate: MapEventBase<'rotate'>;
    /** The bearing has stopped changing. */
    rotateend: MapEventBase<'rotateend'>;
    /** The pitch starts to change. */
    pitchstart: MapEventBase<'pitchstart'>;
    /** The pitch changes. */
    pitch: MapEventBase<'pitch'>;
    /** The pitch has stopped changing. */
    pitchend: MapEventBase<'pitchend'>;
    /** The roll starts to change. */
    rollstart: MapEventBase<'rollstart'>;
    /** The roll changes. */
    roll: MapEventBase<'roll'>;
    /** The roll has stopped changing. */
    rollend: MapEventBase<'rollend'>;
    /** The user starts to drag the map. A pinch fires it once the center of its fingers moves, as in MapLibre GL JS. */
    dragstart: MapDragEvent;
    /** The user drags the map. */
    drag: MapDragEvent;
    /** The user stops dragging the map. */
    dragend: MapDragEvent;
    /** A double click on the map. */
    dblclick: MapPointerEvent<'dblclick'>;
    /** The browser asks for a context menu over the map, usually after a click with the right mouse button. */
    contextmenu: MapPointerEvent<'contextmenu'>;
    /** A mouse button is pressed over the map. */
    mousedown: MapPointerEvent<'mousedown'>;
    /** The mouse moves over the map. */
    mousemove: MapPointerEvent<'mousemove'>;
    /** A mouse button is released over the map. */
    mouseup: MapPointerEvent<'mouseup'>;
    /** The mouse enters the map. */
    mouseover: MapPointerEvent<'mouseover'>;
    /** The mouse leaves the map. */
    mouseout: MapPointerEvent<'mouseout'>;
    /** A finger touches the map. */
    touchstart: MapTouchEvent<'touchstart'>;
    /** A finger moves on the map. */
    touchmove: MapTouchEvent<'touchmove'>;
    /** A finger leaves the map. */
    touchend: MapTouchEvent<'touchend'>;
    /** The browser cancels a touch on the map. */
    touchcancel: MapTouchEvent<'touchcancel'>;
    /** The style has changed. */
    styledata: MapDataEvent<'styledata'>;
    /** A source has new data. */
    sourcedata: MapDataEvent<'sourcedata'>;
    /** Each time that `styledata` or `sourcedata` fires. */
    data: MapDataEvent<'data'>;
    /** The style starts to load. */
    styledataloading: MapDataEvent<'styledataloading'>;
    /** A source starts to load. */
    sourcedataloading: MapDataEvent<'sourcedataloading'>;
    /** Each time that `styledataloading` or `sourcedataloading` fires. */
    dataloading: MapDataEvent<'dataloading'>;
    /** A click on the map. */
    click: MapPointerEvent<'click'>;
    /** A turn of the mouse wheel over the map. */
    wheel: MapPointerEvent<'wheel', WheelEvent>;
    /** A zoom to a box drawn with the Shift key and a drag starts. `boxzoomend` has the bounds of the box. */
    boxzoomstart: MapEventBase<'boxzoomstart'> & {
        originalEvent: PointerEvent;
    };
    /** A zoom to a box is canceled. */
    boxzoomcancel: MapEventBase<'boxzoomcancel'> & {
        originalEvent: Event;
    };
    /** A zoom to a box ends, with the bounds of the box as `boxZoomBounds`. */
    boxzoomend: MapEventBase<'boxzoomend'> & {
        originalEvent: Event;
        boxZoomBounds: [[number, number], [number, number]];
    };
    /** About once a second while the map renders: the frames per second, the CPU time of a frame in milliseconds on the thread that renders, and the number of labels placed. */
    stats: MapEventBase<'stats'> & {
        fps: number;
        frameMs: number;
        labels: number;
    };
    /** The style names an image (`id`) that the map does not have. */
    styleimagemissing: MapEventBase<'styleimagemissing'> & {
        id: string;
    };
    /** The terrain changed. */
    terrain: MapEventBase<'terrain'> & {
        terrain: {
            source: string;
            exaggeration?: number;
        } | null;
    };
    /**
     * The projection was applied, by a new style or a change of the projection type. `newProjection` is `mercator`, `globe`,
     * `vertical-perspective` or `identity`.
     */
    projectiontransition: MapEventBase<'projectiontransition'> & {
        newProjection: string;
    };
    /** The geolocate control of `@map-jr/map-jr-gl/controls` received a position. */
    geolocate: MapEventBase<'geolocate'> & {
        coords: GeolocationCoordinates;
    };
    /** An error of the map. `error` is the value that failed, which can be other than an `Error`; `onError` of the description receives it as an `Error`. `sourceId` names the source of a tile, TileJSON, GeoJSON URL, PMTiles archive or image that failed to load. The `error` of a request that failed with an HTTP status (0 for no response) has the fields `status` and `url`. */
    error: MapEventBase<'error'> & {
        error: unknown;
        sourceId?: string;
    };
}
/** A map that `createMap` returns. */
export interface MapInstance {
    /**
     * Applies a new description to the map. Pass the complete description each time.
     * @param spec The new description.
     */
    update(spec: MapDescription): void;
    /**
     * Applies the fields of `part` and keeps the other fields of the current description. A field of `part` that is `undefined` is removed.
     * `data` and `images` are merged by key: `patch({data: {a: x}})` changes only the source `a`, `patch({images: {pin}})`
     * changes only the image `pin`, and a key that is `null` removes that source data or that image. Every other field,
     * `layers` included, is replaced whole. `patch({images: null})` removes all images.
     * @param part The fields to change.
     */
    patch(part: Partial<Omit<MapDescription, 'data' | 'images'>> & {
        data?: Record<string, GeoJSON | string | null>;
        images?: Record<string, ImageInput | null> | null;
    }): void;
    /** The description of the last `createMap`, `update` or `patch`. To change the map, call `update` or `patch`. */
    readonly description: Readonly<MapDescription>;
    /**
     * Returns the description with `style` as a copy of the style that the map loaded and `globalState` as the global state in effect.
     * Do not pass the result to `update`.
     * @returns A new object for reading.
     */
    getResolvedDescription(): MapDescription;
    /** Removes the map, its controls and its overlays from the page. A pending `toBlob` or `once` rejects. */
    destroy(): void;
    /** A store of the state of the map (`MapState`): `state.get()` returns it, and `state.subscribe(fn)` calls `fn` at each change. */
    readonly state: Readable<MapState>;
    /**
     * Returns the features that the style layers render at a place, the top one first.
     * @param at A point of the screen (`{x, y}`), a position (`[lng, lat]`), a box of the screen (two points), or nothing for the whole map. The options can be passed here instead, and `options` is then ignored.
     * @param options `layers` (the ids of style layers), `filter` (a filter expression) and `radius` (in CSS pixels around a point).
     * @returns A promise of the features.
     */
    queryFeatures(at?: FeaturePlace | FeatureOptions, options?: FeatureOptions): Promise<RenderedFeature[]>;
    /**
     * Returns the features of the tile data of a source, with no need of a style layer. A position need not be in the view.
     * @param sourceId The id of a source of the style or of `sources`.
     * @param at A point of the screen or a position, or nothing for the tiles of the view. The options can be passed here instead, and `options` is then ignored.
     * @param options `sourceLayers`, `filter`, `radius` (CSS pixels), `geometry` and `zoom`.
     * @returns A promise of the features.
     */
    querySource(sourceId: string, at?: FeaturePlace | SourceOptions, options?: SourceOptions): Promise<QueriedFeature[]>;
    /**
     * Calls `listener` with the result of `queryFeatures` now and again each time that the result changes.
     * @param at A place as for `queryFeatures`, or `undefined` for the whole map.
     * @param options The options of `queryFeatures`.
     * @param listener Called with the features at the start and after each change of the result.
     * @returns A function that stops the calls.
     */
    watchFeatures(at: FeaturePlace | undefined, options: FeatureOptions, listener: (features: RenderedFeature[]) => void): () => void;
    /**
     * Calls `listener` with the result of `querySource` now and again each time that the result changes.
     * @param sourceId The id of a source of the style or of `sources`.
     * @param at A place as for `querySource`, or `undefined` for the tiles of the view.
     * @param options The options of `querySource`.
     * @param listener Called with the features at the start and after each change of the result.
     * @returns A function that stops the calls.
     */
    watchSource(sourceId: string, at: FeaturePlace | undefined, options: SourceOptions, listener: (features: QueriedFeature[]) => void): () => void;
    /**
     * Merges `state` into the feature state of one feature, which `feature-state` expressions read. The map keeps the state,
     * also after a new `style`, until it is removed.
     * @param target `id` is the `id` of the feature; `sourceLayer` is required for a vector source.
     * @param state The keys and values to set.
     */
    setFeatureState(target: {
        source: string;
        sourceLayer?: string;
        id: number | string;
    }, state: Record<string, unknown>): void;
    /**
     * Removes one key of the feature state of a feature, or its whole state when `key` is left out.
     * @param target Without `id`, the state of all features of the source is removed.
     * @param key The key to remove. Without it, the whole state is removed.
     */
    removeFeatureState(target: {
        source: string;
        sourceLayer?: string;
        id?: number | string;
    }, key?: string): void;
    /**
     * Returns the height of the ground at a position (`[lng, lat]`) or a point of the screen, read from the elevation tiles
     * of a `raster-dem` source of the style. The `exaggeration` of the terrain does not change it.
     * @param at A position, `[lng, lat]`, or a point of the screen, `{x, y}` in CSS pixels.
     * @param options `source` is the ID of the `raster-dem` source (default the first one of the style), and `zoom` is the zoom level of its tile (default its `maxzoom`).
     * @returns A promise of the height in meters, or of `null` when the tile has no data. It rejects when the style has no `raster-dem` source, or none with the ID of `options.source`.
     */
    queryElevation(at: Position | {
        x: number;
        y: number;
    }, options?: {
        source?: string;
        zoom?: number;
    }): Promise<number | null>;
    /**
     * Returns the map as an image once the map is idle, in the size of the canvas in device pixels. Markers, popups and controls are not in the image.
     * @param type The MIME type of the image. Default `'image/png'`.
     * @param quality From 0 to 1, for `'image/jpeg'` and `'image/webp'`.
     * @returns A promise of the image. It rejects when the map is destroyed first.
     */
    toBlob(type?: string, quality?: number): Promise<Blob>;
    /**
     * Returns the zoom level at which a cluster of a GeoJSON source with `cluster: true` divides.
     * @param sourceId The id of a GeoJSON source with `cluster: true`.
     * @param clusterId `properties.cluster_id` of the cluster feature.
     * @returns A promise that rejects when the source has no cluster with this id.
     */
    clusterExpansionZoom(sourceId: string, clusterId: number): Promise<number>;
    /**
     * Returns the clusters and points that a cluster divides into at the next zoom level.
     * @param sourceId The id of a GeoJSON source with `cluster: true`.
     * @param clusterId `properties.cluster_id` of the cluster feature.
     * @returns A promise that rejects when the source has no cluster with this id.
     */
    clusterChildren(sourceId: string, clusterId: number): Promise<ClusterFeature[]>;
    /**
     * Returns the points of a cluster.
     * @param sourceId The id of a GeoJSON source with `cluster: true`.
     * @param clusterId `properties.cluster_id` of the cluster feature.
     * @param options `limit` is the largest number of points (default 10), and `offset` the number to skip (default 0).
     * @returns A promise that rejects when the source has no cluster with this id.
     */
    clusterLeaves(sourceId: string, clusterId: number, options?: {
        limit?: number;
        offset?: number;
    }): Promise<ClusterFeature[]>;
    /**
     * Moves the camera to a view or to `bounds`, with an animation when `duration` is more than 0 or `fly` is set. The
     * padding of the map stays that of the description.
     * @param view Where the camera goes, and how it moves.
     */
    moveTo(view: MoveToOptions): void;
    /**
     * Moves the camera to fit a box, as `moveTo({bounds, ...options})`. The camera jumps unless `options` sets `duration`
     * or `fly`, as with `moveTo`.
     * @param bounds The box to fit.
     * @param options The options of `moveTo` other than `bounds`, `center` and `zoom`.
     */
    fitBounds(bounds: Bounds, options?: Omit<MoveToOptions, 'bounds' | 'center' | 'zoom'>): void;
    /**
     * Converts a position to a point of the screen.
     * @param lngLat The position, `[lng, lat]`.
     * @returns The point in CSS pixels from the top left corner of the map.
     */
    project(lngLat: Position): {
        x: number;
        y: number;
    };
    /**
     * Converts a point of the screen, in CSS pixels from the top left corner of the map, to a position. The position is
     * where the line of sight through the point meets the ground (with 3D terrain, the nearest ground). Above the
     * horizon, the line of sight meets the plane of the map center behind the camera, and the result is that point, as
     * in MapLibre GL JS. With 3D terrain and a pitch above 90, a point above the horizon gives a position on the ground
     * in view instead.
     * @param point The point, `{x, y}`.
     * @returns The position as `[lng, lat]`.
     */
    unproject(point: {
        x: number;
        y: number;
    }): [number, number];
    /**
     * Places an element of the page at a position of the map, as a marker, a label or a popup; the element moves with
     * the map. For many points, a symbol layer in `layers` renders much faster.
     * @param element The element to place.
     * @param options The position of the element, and whether it is a popup or can be dragged.
     * @returns An overlay with `update`, `patch` and `remove`.
     */
    overlay(element: HTMLElement, options: OverlayOptions): MapOverlay;
    /**
     * Calls `fn` for each event of a type of `MapEvents`.
     * @param type The name of the event.
     * @param fn Called with the event.
     * @returns A function that stops the calls.
     */
    listen<K extends keyof MapEvents>(type: K, fn: (event: MapEvents[K]) => void): () => void;
    /**
     * Waits for the next event of a type of `MapEvents`. On a map that has loaded, `once('load')` resolves at once.
     * @param type The name of the event.
     * @returns A promise of the event. It rejects when the map is destroyed first.
     */
    once<K extends keyof MapEvents>(type: K): Promise<MapEvents[K]>;
    /** The element that holds the map. */
    readonly container: HTMLElement;
}
/**
 * Creates a map in an element of the page from a description.
 * @param container The element, or the `id` of an element. The map fills it, so the element needs a height.
 * @param spec The description of the map.
 * @returns The map.
 */
export declare function createMap(container: HTMLElement | string, spec: MapDescription): MapInstance;
/** @internal `createMap` for the adapters of this package. */
export declare function makeMap(container: HTMLElement | string, given: MapDescription, name: string): MapInstance;
