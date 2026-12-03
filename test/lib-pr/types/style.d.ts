export * from './resolve.ts';
import type { LayerJSON } from './resolve.ts';
import { type Fn, type Prop, type PropKind } from './expr.ts';
/** Sources whose tiles are built into geometry by the tile workers (as opposed to images the engine draws directly). */
export declare const isGeometrySource: (s: {
    type: string;
}) => boolean;
export declare const SPEC: Record<string, Record<string, [string, PropKind, any, string[]?]>>;
/**
 * Per-layer adjustments for server-rendered output, read from `metadata["map-jr:ssr"]` in the style. `metadata` is the
 * style specification's extension point, so a style carrying these stays valid for MapLibre, which ignores them.
 */
export interface SSROverrides {
    /** Leave the layer out of server output. */
    hidden?: boolean;
    /**
     * An extra filter that features must also pass, e.g. to keep only major roads. It can read `["zoom"]`, which is the
     * whole zoom of the render (of an over-zoomed tile too), as in a layer filter of MapLibre: a render at zoom 13.5 uses tiles of zoom 13,
     * so `["step", ["zoom"], false, 13, true]` keeps the features there and `[">=", ["zoom"], 13.5]` keeps none.
     */
    filter?: unknown;
    /** Replaces the `minzoom` of the layer in server output. */
    minzoom?: number;
    /** Replaces the `maxzoom` of the layer in server output. */
    maxzoom?: number;
    /** Paint properties for server output; each replaces the property of the same name of the layer, and the others stay. */
    paint?: Record<string, unknown>;
    /** Layout properties for server output; each replaces the property of the same name of the layer, and the others stay. */
    layout?: Record<string, unknown>;
    /** Drop vertices closer together than this many pixels (default 0.6). */
    simplify?: number;
    /**
     * Drop features smaller than this many pixels (default 0.8). The tiles cut a road into many short pieces, and each
     * piece is tested on its own, so a large value on a line layer leaves gaps in the roads; keep it to a few pixels there.
     */
    minSize?: number;
}
export declare const SSR_KEY = "map-jr:ssr";
/** Applies each layer's server overrides, returning the style layers to render on the server. */
export declare function applySSROverrides(layers: LayerJSON[]): LayerJSON[];
export interface CompiledLayer {
    id: string;
    type: string;
    source?: string;
    sourceLayer?: string;
    minzoom: number;
    maxzoom: number;
    visible: boolean; /** Built also while it is not visible. */
    keep?: boolean;
    filter: Fn | null; /** A property and the values of it that a feature must have to pass the filter (see `filterOnly`). */
    only?: {
        key: string;
        values: (string | number | boolean)[];
    };
    p: Record<string, Prop>;
    /** The paint values as JSON, as they were when the layer was compiled (the page can change the style object in place). */
    paint: Record<string, string>;
    /** Fill layers: the style sets `fill-outline-color` (also to a transparent color, which draws no edges). Unset, the edges take the fill color. */
    outlined?: boolean;
    ssr?: SSROverrides;
    /** Heatmap layers: the color for each density (see colorRamp). Line layers: the colors of `line-gradient` along the line. */
    ramp?: Uint8Array;
    /**
     * `color-relief` layers: the elevations in meters of the stops of `color-relief-color`, in rising order. `ramp` has
     * the color at each. As in MapLibre GL JS, only an `interpolate` expression gives stops, and the color between two
     * stops is a linear mix. Any other value gives one transparent stop, so that the layer draws nothing.
     */
    relief?: Float32Array;
    /**
     * Line layers whose `line-gradient` is a `step` expression: -1, then the stops of the steps, in rising order. `ramp`
     * has the color from each, and the shader takes the color of the last stop at or below the place along the line.
     * As in MapLibre GL JS, the steps stay hard however long the line is (a ramp of 256 pixels would blend them).
     */
    steps?: Float32Array;
    /** Symbol layers: the same for layers that have the same data and layout. As in MapLibre, such layers share their labels. */
    group?: string;
    /**
     * Symbol layers whose layout has `icon-offset` (any value, also `[0, 0]`): as in MapLibre GL JS (`u_is_offset` of its
     * symbol shaders), their icons are drawn without the perspective ratio of a tilted map. The collision box of such an
     * icon keeps the ratio, as in MapLibre GL JS (#2058). Their text at a point,
     * and an icon fitted to it, is drawn without the ratio too, and its collision box keeps it (#2057). Text along a line
     * keeps the ratio here.
     */
    fixedSize?: boolean;
}
/** The properties of a `hillshade` layer that take one value or a list of values, one for each light. */
export declare const LIGHT_PROPS: string[];
/**
 * A `*-translate` in pixels along the axes of the map (x east, y south), as MapLibre GL JS's translatePosition has it
 * before it divides by the size of a tile unit. With the anchor `viewport` the direction turns against the bearing, so
 * that it stays fixed on the screen. The globe moves the point by this many tile units before it projects it.
 */
export declare function mapTranslate(t: unknown, anchor: unknown, bearing: number): [number, number];
/**
 * A `*-translate` in pixels of the screen. With the anchor `map` (the default) the direction turns with the bearing of
 * the map, and with `viewport` it stays fixed on the screen. A pitch does not change the result.
 */
export declare function screenTranslate(t: unknown, anchor: unknown, bearing: number): [number, number];
/**
 * Draws with the filter `filter` on the bound texture, and gives the texture back its usual filter after (linear, and
 * `min` when the texture is made smaller): the textures of tiles are shared with other layers and with 3D terrain,
 * which must not see `nearest` (#1013).
 */
export declare function withFilter(gl: Pick<WebGL2RenderingContext, 'texParameteri' | 'TEXTURE_2D' | 'TEXTURE_MIN_FILTER' | 'TEXTURE_MAG_FILTER' | 'LINEAR'>, filter: number, draw: () => void, min?: number): void;
export declare function compileLayer(l: LayerJSON): CompiledLayer | null;
/**
 * Paint transitions (#960), as in MapLibre GL JS: a paint value of `l` (compiled from `json`) that differs from the one
 * of the same layer before (`was`, compiled from `old`) goes from the old value to the new one, eased, over the
 * `duration` after the `delay` (ms) of its `*-transition`, or else of the style's `transition`, or else 300 and 0.
 * Values that a feature decides, texts, and lists of another length change at once. Gives the end of the last one (0 for none).
 */
export declare function transition(l: CompiledLayer, json: LayerJSON, was: CompiledLayer, root: {
    duration?: number;
    delay?: number;
} | undefined, now: number): number;
