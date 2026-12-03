import type { Map } from './map.ts';
import { Evented } from './evented.ts';
import { type Control, type ControlPosition } from './controls.ts';
export declare const svg: (path: string, extra?: string) => string;
/**
 * `name` gives the button the class name that MapLibre GL JS gives it (`maplibregl-ctrl-zoom-in`), for stylesheets and tests written for that library.
 * The icon is in a span `maplibregl-ctrl-icon`, as in that library. A page that sets a `background-image` on that span sees its image in
 * place of the library's icon, also when that CSS loads after the control.
 */
export declare function button(group: HTMLElement, name: string, label: string, icon: string, onClick: () => void): HTMLButtonElement;
export declare function group(extraClass?: string): HTMLElement;
/** Zoom buttons and a compass that shows the map's rotation and resets it when clicked. Dragging the compass rotates the map. */
export declare class NavigationControl implements Control {
    private options;
    private el?;
    private update;
    private pitch;
    /** With `visualizePitch: true`, the compass shows the pitch, dragging it also pitches the map, and a click resets the pitch, as in MapLibre GL JS (default false). */
    constructor(options?: {
        showZoom?: boolean;
        showCompass?: boolean;
        visualizePitch?: boolean;
    });
    onAdd(map: Map): HTMLElement;
    onRemove(map: Map): void;
}
export type ScaleUnit = 'metric' | 'imperial' | 'nautical';
/** A bar showing a round distance at the map's current scale, in `'metric'` (m, km), `'imperial'` (ft, mi) or `'nautical'` (nm) units. */
export declare class ScaleControl implements Control {
    private options;
    private el?;
    private update;
    private unit;
    constructor(options?: {
        maxWidth?: number;
        unit?: ScaleUnit;
    });
    getDefaultPosition(): ControlPosition;
    /** Changes the unit of the bar, as `setUnit` of MapLibre GL JS does. */
    setUnit(unit: ScaleUnit): void;
    onAdd(map: Map): HTMLDivElement;
    onRemove(map: Map): void;
}
/**
 * Toggles the map's container, or the element of the option `container`, in and out of fullscreen. Where the browser has no Fullscreen API (Safari on iPhone),
 * or with `pseudo: true`, the control gives the container the class `map-jr-pseudo-fullscreen`, which makes it fill
 * the window, as the "pseudo fullscreen" of MapLibre GL JS does.
 */
export declare class FullscreenControl implements Control {
    private el?;
    private pseudo;
    private full;
    private restoreGestures;
    private container?;
    /** `container` is the element that goes fullscreen (default: the map's container), as in MapLibre GL JS. */
    constructor(options?: {
        container?: HTMLElement;
        pseudo?: boolean;
    });
    /** Called when the container enters or leaves fullscreen (the compat entry fires its events here). */
    protected changed(_on: boolean): void;
    onAdd(map: Map): HTMLElement;
    private change;
    private cleanup;
    onRemove(): void;
}
/** A button that turns 3D terrain on and off. The options are those of `setTerrain`, as in MapLibre. */
export declare class TerrainControl implements Control {
    options: {
        source: string;
        exaggeration?: number;
    };
    private el?;
    constructor(options: {
        source: string;
        exaggeration?: number;
    });
    onAdd(map: Map): HTMLElement;
    private off;
    onRemove(): void;
}
/**
 * A button that switches the projection between the globe and Mercator, as `GlobeControl` of MapLibre GL JS does
 * (`setProjection({type: 'globe'})` and back). The button has the class `ctrl-globe-enabled` while the projection is
 * `globe`.
 */
export declare class GlobeControl implements Control {
    private el?;
    private map?;
    private b?;
    onAdd(map: Map): HTMLElement;
    onRemove(): void;
    getDefaultPosition(): ControlPosition;
    private show;
}
/**
 * MapLibre shows its logo with this control. This library has no logo, so the control adds an empty element. The option
 * `compact` has no effect and writes one warning.
 */
export declare class LogoControl implements Control {
    options: {
        compact?: boolean;
    };
    private el?;
    constructor(options?: {
        compact?: boolean;
    });
    onAdd(): HTMLDivElement;
    onRemove(): void;
    getDefaultPosition(): ControlPosition;
}
/**
 * Moves the map to the user's position (after the browser's permission prompt). It fires `geolocate`, `error` or
 * `outofmaxbounds` on itself, as MapLibre GL JS does, and `geolocate` and `error` also on the map.
 *
 * With `trackUserLocation`, the button turns tracking on and off, as in MapLibre GL JS 6.17. The control follows the
 * position (`watchPosition`) and keeps the map on it until the map moves for another reason, which fires
 * `trackuserlocationend` and `userlocationlostfocus`. A click then returns to the position and fires
 * `trackuserlocationstart` and `userlocationfocus`. `showUserLocation` (default `true`) shows a dot at the position while
 * tracking is on, and `showAccuracyCircle` (default `true`) a circle around it whose radius is `coords.accuracy` in meters at
 * the current zoom and latitude, as MapLibre GL JS draws it (the element has the class
 * `map-jr-user-location-accuracy-circle`). As in MapLibre GL JS, the circle is never shown when `showUserLocation` is
 * `false`. With `zoom`, the map zooms in to it. Without it, the map fits the accuracy circle with `fitBounds`
 * and `fitBoundsOptions` (default `{maxZoom: 15}`, replaced as a whole when given), as MapLibre GL JS does. With `zoomToUserAccuracy: false` (default `true`), the map keeps its zoom and moves to the position with `flyTo`, or with `easeTo` when `fitBoundsOptions.linear` is set, and the other `fitBoundsOptions` such as `duration` and `padding`. The code of tracking (geolocate-track.ts) loads on demand at the first click, so the first step of tracking happens once that file has loaded.
 */
export declare class GeolocateControl extends Evented implements Control {
    private options;
    private el?;
    private map?;
    private b?;
    private t?;
    constructor(options?: {
        zoom?: number;
        positionOptions?: PositionOptions;
        trackUserLocation?: boolean;
        showUserLocation?: boolean;
        showAccuracyCircle?: boolean;
        zoomToUserAccuracy?: boolean;
        fitBoundsOptions?: Parameters<Map['fitBounds']>[1] & Record<string, unknown>;
    });
    onAdd(map: Map): HTMLElement;
    /**
     * Without `trackUserLocation`, asks for the position once. With it, turns tracking on or off as a click does.
     * Returns `false` when the control is not on a map or the browser has no geolocation.
     */
    trigger(): boolean;
    private found;
    private failed;
    private follow;
    onRemove(): void;
}
