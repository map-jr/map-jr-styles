/**
 * Style expressions compiled once into plain closures (no interpreter objects, no `new Function`, so CSP-safe).
 * Covers the commonly used subset of the MapLibre expression language plus legacy filters and legacy `stops` functions.
 */
export interface Feature {
    type: number;
    id?: number | string;
    properties: Record<string, any>; /** Set while a tile is built: the feature's state, for `feature-state`. */
    state?: Record<string, unknown>;
}
export interface Ctx {
    zoom: number;
    f: Feature | null; /** The value so far, when a cluster property is combined from its points. */
    accumulated?: unknown; /** Heatmap color ramps are evaluated over this, from 0 to 1. */
    density?: number;
}
export type Fn = (c: Ctx) => any;
/** `list`: a value of a `raw` property; when its first item is no operator, it is a list of values (fonts, anchors). */
export interface Flags {
    dd: boolean;
    zoom: boolean;
    list?: unknown;
}
export type RGBA = [number, number, number, number];
export declare const useColorNames: (names: Record<string, string>) => void;
/** Whether this thread can ask the browser for a color name: a worker without it loads the table first (worker.ts). */
export declare const browserColors: () => boolean;
export declare function parseColor(input: string): RGBA | null;
export declare const relayWarnings: (to: (msg: string) => void) => void;
export declare function warnOnce(msg: string): void;
/** Interpolation outputs written as color strings are converted once, at compile time or first use. */
/**
 * The state of one map on this thread: an engine or a tile builder has one. Two maps on a page (or in one tile
 * worker) each have their own, so that they do not read the state of the other.
 */
export interface MapStates {
    /** The style's global state (`state` in the style, changed with `setGlobalStateProperty`), read by `global-state`. */
    g: Record<string, unknown>;
    /** Feature state by source, then by "sourceLayer|id" (`setFeatureState`). Tiles are rebuilt when it changes. */
    f: Record<string, Record<string, Record<string, unknown>>>;
}
/** Applies a change of the feature state of one source ("sourceLayer|id" -> state, `null` removes it); `replace` drops the other states. */
export declare function mergeFeatureState(f: MapStates['f'], source: string, states: Record<string, Record<string, unknown> | null>, replace?: boolean): void;
/** Sets the map that the expressions compiled from now on (in this turn of the thread) belong to. */
export declare function compileFor(states: MapStates): void;
/**
 * `within` and `distance` (#1707): their code is a part that loads on demand (src/within.ts). An expression that uses
 * one sets `geo.wanted`; the tile builder then loads the part and sets `geo.code`, and sets `geo.tile` to the tile that
 * it builds or queries. Without the code (the part failed to load), `within` gives false and `distance` NaN.
 */
export declare const geo: {
    wanted?: boolean;
    code?: typeof import('./within.ts');
    tile?: [number, number, number];
};
/** An image inside label text (`format` with `image`) travels through the text as its name between these two characters. */
/** Rich text (`format` with options): the size, font and color of the text that follows, between these two characters. */
export declare const STYLE_OPEN = "\uE002", STYLE_CLOSE = "\uE003";
export declare const IMAGE_OPEN = "\uE000", IMAGE_CLOSE = "\uE001", IMAGE_IN_TEXT: RegExp;
/**
 * `coalesce` with `image`: an expression does not know which images the map has, so it gives the names of all its
 * images in their order with this character between them. `pickImage` takes one of them where the images are known.
 */
export declare const IMAGE_OR = "\uE004";
/** The first name of a value with IMAGE_OR that `has` accepts, or else the first name, as in MapLibre GL JS. */
export declare const pickImage: (name: string, has: (name: string) => unknown) => string;
/**
 * A heatmap's color for each density from 0 to 1, as 256 premultiplied RGBA pixels: the `heatmap-color` expression
 * evaluated once, so the GPU only has to look colors up. With `at`, the result has one pixel for each of these
 * inputs instead (the elevations of the stops of a `color-relief` layer).
 */
export declare function colorRamp(expression: unknown, at?: ArrayLike<number>): Uint8Array;
export declare function compileExpr(e: any, flags: Flags): Fn;
export declare function isExpressionFilter(f: any): boolean;
export declare function compileFilter(f: any): Fn | null;
export interface Prop {
    dd: boolean;
    zoom: boolean;
    /**
     * The value is a constant or a zoom function (a function with no `property`), and not an expression. Only in such
     * a value of `text-field` or `icon-image` does a `{name}` token stand for a property of the feature.
     */
    tokens?: boolean;
    /**
     * For a number that reads the zoom and the feature from an expression: the position of a zoom along the top-level
     * zoom curve, so that the value of each feature changes linearly with it within one pair of stops (see `sizeT`).
     */
    ease?: (zoom: number) => number;
    /**
     * For a value that reads the zoom and the feature from an expression: the factor of its top-level zoom curve from
     * the zoom of a tile (0) to the next zoom (1), for a part of a zoom between them (see `paintT`).
     */
    curve?: (t: number) => number;
    eval(zoom: number, f?: Feature | null): any;
}
/**
 * How far a size for each feature is at `zoom` from its value at the zoom `z` of the tile (0) to its value at `z` + 1
 * (1), along the zoom curve of `p`, as `evaluateCompositeInterpolationFactor` of MapLibre GL JS (#2697). It is linear
 * when `p` has no `ease`.
 */
export declare function sizeT(p: Prop, z: number, zoom: number): number;
/**
 * How far a paint value for each feature is at `zoom` from its value at the zoom `z` of the tile (0) to its value at
 * `z` + 1 (1), as the `CompositeExpressionBinder` of MapLibre GL JS finds it (#2738): along the zoom curve of `p`
 * between `z` and `z` + 1, 0 for a `step`, and linear for a legacy function.
 */
export declare function paintT(p: Prop, z: number, zoom: number): number;
/**
 * The factors of a color for each feature at its value at the next zoom (`Batch.color1`) for a tile of zoom `z`: the first
 * mixes the color, the second the alpha (the opacity is in it), each along its own zoom curve as in MapLibre GL JS. A
 * property that does not move with the zoom takes the other's factor.
 */
export declare function colorT(color: Prop, opacity: Prop, z: number, zoom: number): [number, number];
/** 'discrete' values (e.g. dash arrays) step between stops instead of interpolating. */
export type PropKind = 'color' | 'number' | 'string' | 'discrete' | 'raw' | 'padding' | 'colorArray' | 'numberArray';
/**
 * A value of the type colorArray or numberArray as a list (a single value is a list of one; a color is [r, g, b, a]),
 * or null when it is not one.
 */
export declare function toList(x: any, kind: PropKind): any[] | null;
/** A value of the padding type (one to four numbers, as in CSS) as [top, right, bottom, left], or null when it is not one. */
export declare function toPadding(x: any): [number, number, number, number] | null;
/**
 * `values` are the values of an enum property: a value of a function or an expression that is not one of them gives
 * the default, as in MapLibre GL JS.
 */
export declare function compileProp(v: any, kind: PropKind, def: any, values?: readonly string[]): Prop;
