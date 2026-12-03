import { type LngLatLike } from './geo.ts';
import { LngLat } from './lnglat.ts';
import type { Map, PointLike } from './map.ts';
import { Evented } from './evented.ts';
import type { Anchor } from './markers.ts';
declare const part: (a: string) => (0 | 50 | 100)[];
/** Keeps an element positioned over a map location. */
declare abstract class Overlay extends Evented {
    protected map?: Map;
    protected lngLat?: [number, number];
    protected abstract el: HTMLElement;
    protected abstract anchor: Anchor;
    protected offset: [number, number];
    protected update: () => void;
    protected rotation: number;
    /** The main API places at subpixel positions; the compat entry rounds to whole pixels by default, as MapLibre GL JS. */
    protected round: (v: number) => number;
    protected rotationAlignment: string;
    protected pitchAlignment: string;
    setLngLat(lngLat: LngLatLike): this;
    /** The map position. Before `setLngLat`, it is `undefined`, although the type says `LngLat`, as in MapLibre GL JS. */
    getLngLat(): LngLat;
    getElement(): HTMLElement;
    addClassName(name: string): void;
    removeClassName(name: string): void;
    toggleClassName(name: string): boolean;
    /** Applies the map's `locale` to the labels that the overlay made itself (the elements exist before the map does). */
    protected localize(_map: Map): void;
    abstract remove(): this;
    /** Ends the closing animation that runs, if one runs (only a popup has one). */
    protected closing?: () => void;
    /** The map is removed: the overlay leaves the page with it, and a popup does not wait for its closing animation. */
    private left;
    protected attach(map: Map): void;
    /** The host fires `_locale` when `locale` of the description changes (#748). */
    private relocalize;
    protected detach(): void;
}
export type PopupOffset = number | PointLike | Partial<Record<Anchor, PointLike>>;
export interface PopupOptions {
    closeButton?: boolean;
    closeOnClick?: boolean;
    maxWidth?: string;
    className?: string;
    /**
     * Which part of the popup sits at the map position. Leave it out and the popup picks for itself, as MapLibre's
     * does: above the point by default, below when there is no room above, shifted sideways near the left and right edges.
     */
    anchor?: Anchor;
    /** Distance from the map position: one number, a point (`[x, y]`, `{x, y}` or a `Point`), or a point per anchor (so it can clear a marker on any side). */
    offset?: PopupOffset;
    /** Set false to show and hide without the short fade. */
    animate?: boolean;
    /**
     * maplibre-compat only: moves the keyboard focus to the first element in the popup that can take it (a link, a field,
     * a button, else the close button) when the popup opens and when its content changes while it is open (default `true`).
     */
    focusAfterOpen?: boolean;
    /** maplibre-compat only: closes the popup when the map moves (default `false`). */
    closeOnMove?: boolean;
    /** maplibre-compat only: puts the popup at the mouse pointer instead of a map position (default `false`). See `trackPointer()`. */
    trackPointer?: boolean;
    /** maplibre-compat only: places the popup on fractions of a pixel instead of whole pixels (default `false`). */
    subpixelPositioning?: boolean;
    /**
     * maplibre-compat only: the distance in pixels from the edges of the map inside which the popup changes its anchor
     * so that it stays in view (default 0 on each side), as in MapLibre GL JS.
     */
    padding?: {
        top?: number;
        right?: number;
        bottom?: number;
        left?: number;
    };
    /**
     * Accepted for MapLibre GL JS, with no effect: the popup keeps its full opacity when the globe or terrain hides its
     * map position, where MapLibre GL JS dims it to this value. The compat entry writes one warning per page when it is
     * given.
     */
    locationOccludedOpacity?: number | string;
}
export { part };
export declare class Popup extends Overlay {
    readonly options: PopupOptions;
    protected el: HTMLDivElement;
    protected anchor: Anchor;
    protected box: HTMLDivElement;
    /** The pointer-events of the box while it is open: `none` while a popup of maplibre-compat follows the pointer. */
    protected clicks: string;
    private tip;
    private content;
    private closeOnMapClick;
    private closeButton?;
    /** The main API: the layer of the shadow behind the box, in the shape of the box and its tip (see `outline`). */
    protected shade?: HTMLElement;
    protected localize(map: Map): void;
    /** The marker of this popup. The keyboard focus returns to it when the popup closes with the focus inside. */
    opener?: HTMLElement;
    constructor(options?: PopupOptions);
    /** The pointer goes on the side facing the map position, and the offset for that side takes effect. */
    private applyAnchor;
    /**
     * As in MapLibre GL JS: `top` near the padded top edge, `bottom` near the padded bottom edge, and `left` or `right`
     * near a padded side; the parts combine (`top-left`), and a popup that is near no edge takes `bottom`.
     */
    private chooseAnchor;
    getAnchor(): Anchor;
    /** Moves the focus to the first element that takes it. A candidate can refuse it (a disabled button, a hidden link). */
    focusFirst(): void;
    setOffset(offset?: PopupOffset): this;
    setMaxWidth(maxWidth: string): this;
    getMaxWidth(): string | undefined;
    setText(text: string): this;
    /** Sets HTML content. As in MapLibre, the caller is responsible for it being safe. */
    setHTML(html: string): this;
    setDOMContent(node: Node): this;
    isOpen(): boolean;
    /** The popup's box relative to the map position it points at, in pixels: [left, top, right, bottom]. */
    getBox(): [number, number, number, number] | null;
    addTo(map: Map): this;
    /** (`closing` ends the closing animation that runs: the popup is removed. It fired `close` when the animation started.) */
    remove(): this;
    /**
     * Fades in and grows from 92% from its tip, and the reverse when it closes. The opacity is on the box and the shadow,
     * and the scale on the outer element: an opacity on an element above the box would stop the blur of its background.
     */
    private transition;
    /** The main API draws the box and its tip as one shape (`GlassPopup` in host.ts). */
    protected outline(): void;
}
export interface MarkerOptions {
    element?: HTMLElement;
    color?: string;
    anchor?: Anchor;
    offset?: PointLike;
    draggable?: boolean;
    scale?: number;
    className?: string;
    rotation?: number;
    rotationAlignment?: string;
    pitchAlignment?: string;
    /** The opacity of the marker (default `'1'`), and its opacity while the far side of the globe hides its position (default `'0.2'`), as in MapLibre GL JS. */
    opacity?: string | number;
    opacityWhenCovered?: string | number;
    /** maplibre-compat only: places the marker on fractions of a pixel in every frame (default `false`: on fractions of a pixel during a move and on a whole pixel after it, as in MapLibre GL JS). */
    subpixelPositioning?: boolean;
}
/**
 * A pin for `overlay`, the default pin of `Marker` in the compat entry: a `div` with an SVG drop, 27 by 41 pixels at `scale` 1, filled with `color` (default
 * `'#3fb1ce'`). Each call makes a new element. Its anchor is `'bottom'`.
 * @param options `color` is a CSS color, and `scale` multiplies the size (default 1).
 * @returns A new element.
 */
export declare function defaultPin(options?: {
    color?: string;
    scale?: number;
}): HTMLElement;
export declare class Marker extends Overlay {
    protected el: HTMLElement;
    protected anchor: Anchor;
    private popup?;
    private draggable;
    private ownPin;
    protected localize(map: Map): void;
    constructor(options?: MarkerOptions);
    addTo(map: Map): this;
    remove(): this;
    setPopup(popup?: Popup | null): this;
    getPopup(): Popup | null | undefined;
    togglePopup(): this;
    setDraggable(on: boolean): this;
    isDraggable(): boolean;
    getOffset(): {
        x: number;
        y: number;
    };
    setOffset(offset: PointLike): this;
    getRotation(): number;
    setRotation(degrees?: number): this;
    private opacityShown;
    private opacityCovered;
    private opacityGiven;
    private isCovered;
    /** Sets the opacity of the marker and its opacity on the far side of the globe; with no arguments, the defaults `'1'` and `'0.2'`, as in MapLibre GL JS. */
    setOpacity(opacity?: string | number, opacityWhenCovered?: string | number): this;
    getRotationAlignment(): string;
    setRotationAlignment(alignment?: string): this;
    /** With `map`, the marker lies on the ground of a map with pitch. `auto` takes the value of `rotationAlignment`, and `getPitchAlignment` returns that value. */
    getPitchAlignment(): string;
    setPitchAlignment(alignment?: string): this;
    setLngLat(lngLat: LngLatLike): this;
    private startDrag;
}
