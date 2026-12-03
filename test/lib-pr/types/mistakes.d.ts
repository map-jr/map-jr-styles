/**
 * The checks for mistakes in a description (`MapDescription`) or in a query of the main API, and the texts of their warnings.
 * `src/host.ts` loads this file on demand after the map has started, so the page script does not carry it.
 */
import type { Map } from './map.ts';
import type { Given } from './unset.ts';
/** What a check reads of one map. `warned` has the warnings that the map gave: each mistake gives one warning for each map. */
export interface Checked {
    map: Map;
    warned: Set<string>; /** The name that made the map, such as `createMap()` or `<MapJr>`. */
    name: string;
    spec(): Given; /** The map exists and has loaded the style of the description. */
    ready(): boolean;
}
export declare const earlyMethod: (k: PropertyKey) => boolean;
/** For `fonts` of the description, of `new Map()` and `addFonts()` (#2265): what the user wrote, as text, when `faces` is not an object of font faces (a URL, or a list of `{url}`, by name), else ''. */
export declare const fontsMistake: (faces: unknown) => string;
/** The message with the number `code` for the names `a` and `b`. */
export declare const mistake: (code: number, a?: string, b?: string) => string;
export declare const warnOnce: (code: number, a?: string) => void;
/** The warning for the option `name` of `new Map()` when it is not a known option but differs by few letters from one, or ''. Other names give no warning (react-map-gl and other wrappers pass their own props). */
export declare const unknownMapOption: (name: string) => string;
/** The messages for a key of `styles()` that the user probably meant as `colorSchemes` of an entry: "colorScheme" or "colorSchemes" on the options, "colorScheme" on an entry. */
export declare const stylesOptionMistakes: (options: {
    entries?: object[];
}) => string[];
/** MapLibre GL JS's error for the expression `e` of a property when `e` uses ["zoom"] where MapLibre does not accept it,
 * or ''. ["zoom"] may only be the input of one zoom-based `step` or `interpolate`, which stands at the top, as the
 * result of a top-level `let` or as an argument of a top-level `coalesce`. This follows `findZoomCurve` of MapLibre's
 * style specification on the JSON of the expression, with the same texts (#1057, #1087). */
export declare const zoomCurveError: (e: unknown) => string;
/** For the compat entry (src/compat-map.ts): calls `report` with an `error` for each property of `style` whose
 * expression MapLibre GL JS rejects for its ["zoom"] (see `zoomCurveError`), once for each layer, property and value on
 * the map (`reported`). The property is named as in MapLibre's error of `setPaintProperty` (#1087). It does the same,
 * once for each layer and property, for a property that the style specification does not have for the type of the layer (#1139).
 * Unless `noValidate` (the map option `validateStyle: false`), it does the same for a required field that is missing (`validateStyle`, #1748). */
export declare function zoomCurveErrors(style: {
    sources?: Record<string, any>;
    layers?: any[];
} | undefined, reported: Set<string>, report: (error: Error) => void, noValidate?: boolean): void;
/**
 * Calls `found` with the place and MapLibre's text (GL JS 6.17, style specification 26) for each required field that a
 * layer or a source of `style` lacks: the `id`, `type` and `source` of a layer (no source for `background`), the
 * `source-layer` of a layer of a vector source, the `type` of a source, `data` of a GeoJSON source, and `urls` and
 * `coordinates` of an image or video source (#1748). It also checks the types of the values: a layer `type` that the
 * specification does not have, `minzoom` and `maxzoom`, the type of the source of a layer (`layer "a" requires a
 * raster-dem source`), and each paint and layout value that is not an expression or a function (an enum, a color, a
 * number and its minimum and maximum, a boolean, an array and its length; see scripts/style-spec-values.mjs), and
 * the types of each expression of a paint or layout property (`expressionErrors` of src/expr-check.ts). The values of each
 * source are checked by `sourceValues` of src/style-spec-values.ts (its `type`, the type of each property, an unknown
 * property and the coordinates of an image or video), and a source of type `canvas` is an error, as in MapLibre. The values of
 * `icon-image`, `text-field` and `text-variable-anchor-offset` are checked whether or not they are expressions.
 */
export declare function validateStyle(style: {
    sources?: Record<string, any>;
    layers?: any[];
} | undefined, found: (where: string, why: string, warning?: boolean) => void): void;
/** The paint and layout properties of the style specification for the layer type `type`, or undefined for a type that the map does not know or that has none. */
export declare const layerProperties: (type: string) => string[] | undefined;
/**
 * Calls `found` for each key of `paint` and `layout` of the layers that the style specification does not have for the
 * type of the layer, with the group, the key and the nearest property of that type ('' when none is near). A key of
 * `paint` that is a property and `-transition` is known. (#1139)
 */
export declare function unknownProperties(layers: unknown, found: (layer: {
    id: string;
    type: string;
}, group: string, key: string, near: string, right: string) => void): void;
/**
 * One check of a map. The kinds: 0, the container (`a` is the name that the user wrote), a second after the map is made; 1, the ids of the description and the
 * properties of the layers of the map, when the map is idle; 2, a description (`a`) after the description before it (`b`, none for the first); 3, a query for
 * features at `a` with the options `b`; 6, a query of `querySource` at `a` with the options and the `id` of the source in `b`; 4, the style `a` and the `sources` and `layers` of the description (`b`) to it (also their ids, images, zoom curves and properties), or with no `b`, the style of an update() that went to the map as edits (#1765); `a` can also be the style that the map has, without the layers of `b` (#1684, #1766); 9, a feature with no id under the pointer in the layer `a` of the source `b`
 * with `hoverState`; 1189, a GeoJSON source of `sources` with no `data` and no key in `data`; 7, `moveTo` with `fitPadding` or `fitMaxZoom` and no `bounds`; 1148 is the first description (kind 2) with `view` and `initialView.bounds`; 1144, `update` with the description object that the map has; 1190, `update` with a `view` that the map reported earlier and ignores; 1147, `padding` or `maxZoom` (the old names) in the options `b` of `a` (`initialView`, `moveTo()` or `fitBounds()`); 1647, the options `b` of an overlay in the call `a` (`overlay()`, `update()` or `patch()`). Kind 2 also warns 1195 for a control that `controls` has twice.
 */
export declare function check(c: Checked, kind: number, a?: any, b?: any): void;
/**
 * The development build of the entry maplibre-compat calls this with its classes by the names of MapLibre GL JS. Reading
 * a public member of the MapLibre class that the class here does not have warns once for each name. A proxy goes at the
 * end of the prototype chain of each class, so it sees only the names that the instance, its classes and `Object` do
 * not have: a member that exists costs nothing, and the instances stay the same objects.
 */
export declare function watchMembers(classes: Record<string, {
    prototype: object;
}>, members?: Record<string, string[]>): void;
