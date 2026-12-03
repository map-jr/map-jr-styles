/** A type: its kind, or for an array, the type of its items and its length. */
type T = string | {
    i: T;
    n?: number;
};
export interface ExprError {
    key: string;
    error: string;
}
export declare const typeName: (t: T) => string;
/**
 * MapLibre's errors for the expression `e` of a property whose type and flags are `code` (see `expressionCode` in
 * scripts/style-spec-values.mjs), as `createPropertyExpression` and `validateExpression` give them, each with the key
 * of its place in `e` ('' for the whole expression). `layout` marks a layout property (or 'filter', a filter, whose code has no type: MapLibre expects none; 'cluster', the expressions of `clusterProperties`, which take no zoom and no feature state), where "feature-state" is not
 * supported. The errors of ["zoom"] in the wrong place are not here: `zoomCurveError` of src/mistakes.ts has them.
 */
export declare function expressionErrors(e: unknown, code: string, layout?: boolean | 'filter' | 'cluster'): ExprError[];
export {};
