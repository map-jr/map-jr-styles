/**
 * The expressions `within` and `distance`: a part of the worker that loads on demand (parts.ts, #1707). It follows
 * MapLibre GL JS so that its results agree: it is a close translation, changed, of `within.ts`, `distance.ts` and
 * `geometry_util.ts` of maplibre-style-spec and of cheap-ruler for the distances (see ACKNOWLEDGEMENTS.md). Like the search by boxes of
 * MapLibre GL JS, `distance` skips the pieces of two geometries whose boxes are farther apart than the nearest distance
 * so far, which gives the same nearest distance.
 */
import type { Feature } from './expr.ts';
/** The feature as the expression sees it: a TileFeature, whose geometry the part reads. */
type GeoFeature = Feature & {
    geometry?(extent: number, coords: number[], ringEnds: number[]): number;
};
/** The tile of the feature: zoom, x, y. */
export type TileId = [number, number, number];
/** `["within", geojson]`: whether each point or line of the feature is inside the polygons. */
export declare function within(g: unknown, f: GeoFeature | null, tile: TileId | undefined): boolean;
/** `["distance", geojson]`: the shortest distance in meters between the feature and the geometry, or NaN. */
export declare function distance(g: unknown, f: GeoFeature | null, tile: TileId | undefined): number;
export {};
