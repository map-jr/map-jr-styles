/** A property and the values of it that a filter wants (see `filterOnly`). */
export interface Only {
    key: string;
    values: (string | number | boolean)[];
}
/** The places of the features of a source layer, by the layer, a property and its value (see `places`). */
export type ValueIndex = Map<object, Map<string, Map<unknown, number[]>>>;
/**
 * A property of which a feature must have one of a few values to pass the filter, when the filter says so plainly:
 * `["==", key, value]` or `["in", key, ...values]`, the same of an expression with `["get", key]`, a `match` on
 * `["get", key]` that gives `true` for some values and `false` for the others, or an `all` with one of these. The
 * tile builder then runs the filter only for the features with these values (see `buildTile`): the layers of the
 * roads of a street map each want one or two classes of thousands of features. Null for any other filter.
 */
export declare function filterOnly(filter: any): Only | null;
/**
 * The places of the features of a source layer that have one of the values of `only`, in the order of the tile. A
 * layer whose filter wants some values of a property runs its filter for these features only. (Each of about 25
 * layers of roads ran its filter for every road of the tile.) `byValue` is of one build of a tile.
 */
export declare function places(byValue: ValueIndex, vl: {
    features: {
        properties: Record<string, unknown>;
    }[];
}, only: Only): number[];
