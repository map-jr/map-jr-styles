import type { Control, ControlPosition } from './controls.ts';
import type { ControlSpec, MapDescription, Position } from './host.ts';
import type { StyleSpecification, TerrainSpecification } from './compat-types.ts';
/**
 * Creates buttons to zoom in and out, and a compass that turns the map to the north. The control is placed at `'top-right'` unless `position` sets it.
 * @param options The options of `NavigationOptions`, and `position`.
 * @returns A control for `controls` of the description.
 */
export declare const navigation: (options?: NavigationOptions & {
    position?: ControlPosition;
}) => ControlSpec;
/**
 * Creates a scale bar. The control is placed at `'bottom-left'` unless `position` sets it.
 * @param options The options of `ScaleOptions`, and `position`.
 * @returns A control for `controls` of the description.
 */
export declare const scale: (options?: ScaleOptions & {
    position?: ControlPosition;
}) => ControlSpec;
/**
 * Creates a button that shows the map on the full screen. The control is placed at `'top-right'` unless `position` sets it.
 * @returns A control for `controls` of the description.
 */
export declare const fullscreen: (options?: {
    position?: ControlPosition;
}) => ControlSpec;
/**
 * Creates a button that moves the map to the position of the user. The control is placed at `'top-right'` unless `position` sets it.
 * @param options The options of `GeolocateOptions`, and `position`.
 * @returns A control for `controls` of the description.
 */
export declare const geolocate: (options?: GeolocateOptions & {
    position?: ControlPosition;
}) => ControlSpec;
/**
 * Creates a button that turns 3D terrain on and off. The control is placed at `'top-right'` unless `position` sets it.
 * @param options The options of `TerrainOptions`, and `position`.
 * @returns A control for `controls` of the description.
 */
export declare const terrain: (options: TerrainOptions & {
    position?: ControlPosition;
}) => ControlSpec;
/**
 * Creates a button that switches the projection between the globe and Mercator. The control is placed at `'top-right'` unless `position` sets it.
 * @returns A control for `controls` of the description.
 */
export declare const globe: (options?: {
    position?: ControlPosition;
}) => ControlSpec;
/**
 * Creates a button that switches `colorScheme` of the map between light and dark, and calls `onColorSchemeChange` of
 * the description with the new value. The control is placed at `'top-right'` unless `position` sets it.
 * @returns A control for `controls` of the description.
 */
export declare const colorScheme: (options?: {
    position?: ControlPosition;
}) => ControlSpec;
/**
 * Creates a button that opens a list of styles, each with its label and a picture of the style. A choice sets `style`
 * of the description, keeps the camera and calls `onStyleChange` with the entry. A small second map draws the pictures
 * after the map is first idle. The control is placed at `'top-right'` unless `position` sets it.
 * @param options The options of `StylesOptions`, and `position`.
 * @returns A control for `controls` of the description.
 */
export declare const styles: (options?: StylesOptions & {
    position?: ControlPosition;
}) => ControlSpec;
/**
 * Creates a control from your own element, or from `onAdd` and `onRemove` as a MapLibre GL JS control has them.
 * @param options `key` identifies the control: a new description with the same `key` keeps the control on the map,
 * and a new `position` with the same `key` moves it: the map calls `onRemove`, then `onAdd` again.
 * `element` is the element to place in the corner; `onAdd` receives the map and returns the element instead.
 * @returns A control for `controls` of the description.
 */
export declare const custom: (options: {
    key: string;
    position?: ControlPosition;
} & ({
    element: HTMLElement;
} | Control)) => ControlSpec;
/** The options of `navigation()`. */
export interface NavigationOptions {
    /**
     * Whether the control shows the buttons to zoom in and out.
     * @default true
     */
    showZoom?: boolean;
    /**
     * Whether the control shows the compass.
     * @default true
     */
    showCompass?: boolean;
    /**
     * Whether the compass shows and changes the pitch as well as the bearing.
     * @default false
     */
    visualizePitch?: boolean;
}
/** The options of `scale()`. */
export interface ScaleOptions {
    /**
     * The largest width of the scale bar, in CSS pixels.
     * @default 100
     */
    maxWidth?: number;
    /**
     * The unit of the distances that the scale bar shows.
     * @default 'metric'
     */
    unit?: 'metric' | 'imperial' | 'nautical';
}
/** The options of `geolocate()`. */
export interface GeolocateOptions {
    /**
     * The zoom level that the map moves to when it finds the position. A map that is zoomed in further keeps its zoom.
     * @default 14
     */
    zoom?: number;
    /** The options that the control passes to `navigator.geolocation`. */
    positionOptions?: PositionOptions;
    /**
     * Whether the button turns tracking of the position on and off, instead of moving the map once.
     * @default false
     */
    trackUserLocation?: boolean;
    /**
     * Whether the map shows a dot at the position of the user while it tracks the position.
     * @default true
     */
    showUserLocation?: boolean;
}
/** The options of `terrain()`. */
export interface TerrainOptions {
    /** The id of the `raster-dem` source of the style that provides the heights. */
    source: string;
    /**
     * The factor by which the heights of the terrain are multiplied.
     * @default 1
     */
    exaggeration?: number;
    /**
     * Called with the new value of `terrain` of the description after a click has set it: `{source, exaggeration}` or
     * `null`. An application that passes its description again, as a component of Vue, React or Svelte does, keeps the
     * value here and passes it as `terrain`, or its next description replaces the terrain of the click.
     */
    onTerrainChange?: (terrain: TerrainSpecification | null) => void;
}
/** An entry of `styles()`. */
export interface StyleEntry {
    /** The text of the entry in the list. */
    label: string;
    /** The style that a choice of the entry sets: a value of `style` of the description. */
    style: MapDescription['style'];
    /**
     * The terrain that a choice of the entry sets: a value of `terrain` of the description. `null` turns off the
     * terrain of the style. Without this field, a choice leaves `terrain` as it is, unless the entry before set it.
     */
    terrain?: MapDescription['terrain'];
    /**
     * Values of global state that a choice of the entry sets, by name, for example `{relief: false}`. A choice keeps
     * the other names of `globalState` of the description, and gives the names that the entry before set back the
     * values of the application.
     */
    globalState?: Record<string, unknown>;
    /**
     * The style reads the global state `color-scheme`, as the official styles do: the entry then has a light and a dark
     * form, as an entry whose `style` is `{light, dark}` has. Default `false`.
     */
    colorSchemes?: boolean;
}
/** The options of the pictures of `styles()`. */
export interface StylesPreview {
    /** The center of the pictures, with `zoom`. Without the two, the pictures show the area of the shorter side of the map around its center, at a lower zoom, and they follow the map after it has been idle for 2 seconds. */
    center?: Position;
    /** The zoom of the pictures, with `center`. */
    zoom?: number;
    /**
     * Whether a picture applies the overrides that each layer of the style has for the server renderer, in
     * `metadata["map-jr:ssr"]`: `hidden`, `filter`, `minzoom`, `maxzoom`, `paint` and `layout`. The pictures never
     * apply `simplify` or `minSize`. Default `true`. A style without these overrides is drawn as it is.
     */
    ssr?: boolean;
    /**
     * Changes the style of a picture only, for example to hide the labels. It gets a copy of the style of the entry
     * (after `ssr`), which it can change, and returns the style to draw or nothing. The map of the control keeps
     * the style of the entry as it is. A style of a URL is fetched once more for this.
     */
    style?: (style: StyleSpecification, entry: StyleEntry) => StyleSpecification | void;
}
/** The options of `styles()`. */
export interface StylesOptions {
    /** The styles of the list, in their order. */
    entries: StyleEntry[];
    /** How the pictures are drawn. */
    preview?: StylesPreview;
    /**
     * Called with the entry after a choice has set `style`, `terrain` and `globalState`. An application that passes these
     * fields itself keeps their values here, or its next description sets the old style again.
     */
    onStyleChange?: (entry: StyleEntry) => void;
}
export type { ControlSpec, ControlPosition };
