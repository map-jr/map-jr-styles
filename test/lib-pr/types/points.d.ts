export interface PointsOptions<R> {
    /** The position of a record: `[lng, lat]`. Required. */
    lngLat: (record: R, index: number) => readonly number[] | null | undefined;
    /** The id of the feature of a record. Without it, the features have no id. */
    id?: (record: R, index: number) => string | number | undefined;
    /** The properties of the feature of a record. Without it, the properties are the record itself. */
    properties?: (record: R, index: number) => Record<string, unknown>;
}
export interface PointFeature<P = Record<string, unknown>> {
    type: 'Feature';
    id?: string | number;
    properties: P;
    geometry: {
        type: 'Point';
        coordinates: [number, number];
    };
}
export interface PointCollection<P = Record<string, unknown>> {
    type: 'FeatureCollection';
    features: PointFeature<P>[];
}
/**
 * A `FeatureCollection` with a point for each record. A record whose position is not two finite numbers is left out.
 * @param records The records of the application, such as rows of a table.
 * @param options How each record becomes a feature.
 * @returns A `FeatureCollection` of points.
 */
export declare function points<R>(records: readonly R[], options: PointsOptions<R>): PointCollection;
