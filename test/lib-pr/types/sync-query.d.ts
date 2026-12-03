import type { Transform } from './geo.ts';
import { type GeoJSONOptions } from './geojson.ts';
import { type QueriedFeature, type QuerySet } from './query.ts';
/** The features of one GeoJSON source that the given style layers draw in a rectangle of the screen. */
export declare function queryGeoJSON(source: string, spec: GeoJSONOptions & {
    data: object;
    maxzoom?: number;
}, tr: Transform, box: number[], sets: QuerySet[], /** The feature state of the source, by "sourceLayer|id". */ states?: Record<string, Record<string, unknown>>): QueriedFeature[];
