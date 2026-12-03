import type { Map } from './map.ts';
import type { AttributionOptions } from './host.ts';
/**
 * Controls use MapLibre's `IControl` contract (`onAdd` returns an element, `onRemove` cleans up) and its class names,
 * so controls written for MapLibre can be passed to `map.addControl` unchanged. Styling is injected once and themed
 * with CSS custom properties (`--map-control-*`); there is no separate stylesheet to load.
 */
export interface Control {
    onAdd(map: Map): HTMLElement;
    onRemove(map: Map): void;
    getDefaultPosition?(): ControlPosition;
}
export type ControlPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
/**
 * Class names. The library styles and finds its elements by `map-jr-*` names. Each element also gets the matching
 * `maplibregl-*` name, so stylesheets and plugins written for MapLibre GL JS continue to work.
 */
/**
 * The text of a UI string. A map of the compat entry has `_getUIString` (the `locale` option, with the keys of
 * MapLibre GL JS); a map of the core uses the English text `text`.
 */
export declare const ui: (map: unknown, key: string, text: string) => string;
export declare const cls: (...names: string[]) => string;
/** Adds or removes a class under both names (see `cls`). */
export declare function toggleClass(el: Element, name: string, on?: boolean): boolean;
/** Gives elements that only have MapLibre's class names (a control from a plugin) this library's names too, so its styles apply. */
export declare function adoptClasses(root: Element): void;
export declare const CONTROL_CSS: string;
export declare const LAST_CSS = "@media (pointer:coarse){.map-jr-ctrl-group :where(button){width:var(--map-control-size,44px);height:var(--map-control-size,44px)}}\n@media (forced-colors:active){:where(.map-jr-ctrl-group,.map-jr-ctrl-attrib,.map-jr-ctrl-scale,.map-jr-popup-content){border:1px solid CanvasText}.map-jr-ctrl :where(button:focus-visible){outline:2px solid Highlight}}\n@media (prefers-contrast:more){:where(.map-jr-ctrl-attrib){background:var(--map-attribution-background,#fff);color:var(--map-control-color,#000)}:where(.map-jr-ctrl-group,.map-jr-ctrl-attrib.map-jr-compact){box-shadow:0 0 0 2px #000}}\n";
/** Copies provider attribution HTML into an element, keeping only its text and http(s) links. */
export declare function sanitizeAttribution(html: string, into: HTMLElement): void;
/**
 * Credits for the map's data. On narrow maps (phones) it collapses to a small "i" button that expands on tap, so the
 * credits stay available without covering the map; `compact` forces either form.
 */
export declare class AttributionControl implements Control {
    private options;
    private el?;
    private update;
    constructor(options?: AttributionOptions);
    getDefaultPosition(): ControlPosition;
    onAdd(map: Map): HTMLDivElement;
    private cleanup;
    onRemove(): void;
}
