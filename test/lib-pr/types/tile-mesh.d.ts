/** The options of `createTileMesh`, as in MapLibre GL JS 6.17. */
export type CreateTileMeshOptions = {
    /** How many quads each axis has (default 1). */
    granularity?: number;
    /** Adds a ring of quads 64 units outside the tile. */
    generateBorders?: boolean;
    /** Connects the north edge to the vertex of the north pole (y -32768), in place of the border there. */
    extendToNorthPole?: boolean;
    /** Connects the south edge to the vertex of the south pole (y 32767), in place of the border there. */
    extendToSouthPole?: boolean;
};
/** The vertices (pairs of `Int16`) and the indices (`Uint16` or `Uint32`, three for each triangle) of a mesh. */
export type TileMesh = {
    vertices: ArrayBuffer;
    indices: ArrayBuffer;
    uses32bitIndices: boolean;
};
/** `'16bit'` or `'32bit'` forces the size of the indices; `undefined` takes 16 bits when the mesh fits. */
export type IndicesType = '32bit' | '16bit' | undefined;
/**
 * The mesh of a quad that covers a tile (0 to 8192 on each axis), as `createTileMesh` of MapLibre GL JS 6.17 makes it,
 * with the same vertices and indices in the same order. Custom layers on the globe use it.
 * It throws when `forceIndicesSize` is `'16bit'` and the mesh has more than 65,536 vertices.
 */
export declare function createTileMesh(options: CreateTileMeshOptions, forceIndicesSize?: IndicesType): TileMesh;
