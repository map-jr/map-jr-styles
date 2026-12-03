/**
 * What of a style layer the tiles of its source are built from. A change to another part (a paint value that is the
 * same for the whole layer) needs no new tiles: it is applied when the map is drawn.
 */
export declare function layerRules(l: any, keep?: boolean): unknown[];
