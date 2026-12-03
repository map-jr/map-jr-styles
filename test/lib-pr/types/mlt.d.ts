import type { TileLayers } from './tile.ts';
/**
 * Decodes an MLT tile into the layers of a vector tile (see `decodeVectorTile` in mvt.ts, which reads `promoteId` in
 * the same way). A layer with no features is left out.
 */
export declare function decodeMLT(bytes: Uint8Array, promoteId?: string | Record<string, string>): TileLayers;
