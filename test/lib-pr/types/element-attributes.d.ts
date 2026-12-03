/**
 * The attributes of the element `<map-jr>` (src/element.ts), which `renderElement` of the server entry (src/server.ts)
 * writes too, so that the two cannot disagree. Each field of the description (`MapDescription`) with a string, number
 * or boolean value has an attribute: the name of the field in kebab case, and `map-style` for `style` (`style` is the
 * CSS attribute of every element). `center`, `zoom`, `bearing` and `pitch` are the fields of `initialView`.
 *
 * How the value is read: `s` a string, `n` a number, `b` a boolean attribute (present is `true`, whatever its value, as
 * in HTML), `o` a boolean attribute named `no-` and the field, for a field that is on by default (present is `false`),
 * `c` a position `lng,lat`, `l` ids separated by spaces, `p` a projection (`mercator`, `globe`, `equal-earth`,
 * `equirectangular`, `identity`, or a name of `addProjection`, which has a colon), `h` the hash (present
 * with no value is `true`, a value is the name of the parameter). `attributionCompact` is no field: it is
 * `attribution: {compact: true}` (#1258).
 */
export declare const ATTRIBUTES: {
    readonly style: 's';
    readonly center: 'c';
    readonly zoom: 'n';
    readonly bearing: 'n';
    readonly pitch: 'n';
    readonly colorScheme: 's';
    readonly cursor: 's';
    readonly renderer: 's';
    readonly fontFamily: 's';
    readonly minZoom: 'n';
    readonly maxZoom: 'n';
    readonly maxPitch: 'n';
    readonly centerElevation: 'n';
    readonly padding: 'n';
    readonly interactiveLayers: 'l';
    readonly projection: 'p';
    readonly hoverState: 'b';
    readonly cooperativeGestures: 'b';
    readonly hash: 'h';
    readonly interactive: 'o';
    readonly antialias: 'b';
    readonly attribution: 'o';
    readonly renderWorldCopies: 'o';
    readonly attributionCompact: 'b';
};
export type AttributeKind = typeof ATTRIBUTES[keyof typeof ATTRIBUTES];
/** The fields of `initialView` among the attributes. */
export declare const VIEW_FIELDS: string[];
/** The name of the attribute of a field. */
export declare const attributeOf: (field: string) => string;
/** The value of an attribute, or `undefined` when it cannot be read. */
export declare function readAttribute(kind: AttributeKind, text: string): unknown;
