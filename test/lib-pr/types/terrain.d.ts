import { Transform, type TileID } from './geo.ts';
import { type GLTile, type Scene, type TerrainTile } from './gl.ts';
import { type RenderItem } from './placement.ts';
/** The shaders of the mesh of 3D terrain (the program `terrain`). */
export declare const TERRAIN_SHADERS: [string, string];
/** True if elevation data that touches a ground tile arrived after `version`. */
export declare function groundChanged(this: any, id: TileID, version: number): boolean;
/**
 * The level of the elevation tiles that shape a ground tile, as the TerrainTileManager of MapLibre GL JS chooses it: one
 * level above the ground tile (its `deltaZoom`), within the zoom range of the source. A ground tile of 512 pixels then
 * gets as many heights across as MapLibre GL JS gives it, which is half the width of the image of an elevation tile.
 * A source whose images have more pixels than its `tileSize` (`width`, once a tile has loaded) gets the level of the
 * ground tile, because the grid of heights has at most 256 cells across (HEIGHT_GRID). Where the source has no tile at
 * the level, a level above stands in. (#2725: one level deeper drew a spiky surface where MapLibre GL JS is smooth.)
 */
export declare function demLevel(id: TileID, src: {
    minzoom: number;
    maxzoom: number;
    tileSize: number;
}, width?: number): number;
/**
 * Heights at the 129 x 129 corners of a ground tile's mesh. Nearly all of them lie inside one elevation tile's grid
 * and are read straight from it; only points on the far edges (which belong to the neighboring tiles) and tiles
 * with no single grid under them go through the general lookup, which reads no level deeper than `demLevel`.
 */
export declare function fillMesh(this: any, data: Float32Array, id: TileID): void;
/** 3D terrain: the straight-down view of one ground tile, and the source tiles that are drawn into its picture. */
export declare function groundSources(this: any, id: TileID, zt: number, stamp: string): {
    stamp: string;
    view: Transform;
    px: number;
    items: Map<string, RenderItem<GLTile>[]>;
    around: Map<string, RenderItem<GLTile>[]>;
    signature: string;
    complete: boolean;
    keys: string[];
    revs: number;
    version: any;
};
/** 3D terrain: the ground tiles in view, each with a straight-down view of itself for drawing its picture. */
export declare function terrainTiles(this: any, wanted: Set<string>): TerrainTile[];
/** A 128 x 128 grid over a tile plus a skirt hanging from its edges, which hides the cracks between neighboring tiles. */
export declare function terrainGrid(this: any): any;
export declare function freeDrape(this: any, d: {
    tex: WebGLTexture;
    size: number;
}): void;
/** How many levels up the nearest coarser tile with a picture is (0: there is none). */
export declare function coarserDrape(this: any, id: TileID): number;
/**
 * 3D terrain, step one: bring each ground tile's picture up to date. The flat layers are drawn straight down into
 * a texture per tile, which is kept until what it shows changes; panning and tilting then cost almost nothing.
 */
export declare function updateDrapes(this: any, s: Scene): boolean;
/** 3D terrain, step two: draw the ground tiles as raised meshes, with depth so near slopes hide far ones. */
export declare function drawTerrain(this: any, s: Scene): void;
/**
 * 3D terrain with circle layers: the depth of the terrain on the screen, in a texture that the circles read (a pass of
 * the mesh into a framebuffer with only a depth texture; the depth of the canvas cannot be read).
 */
export declare function terrainDepth(this: any, s: Scene): void;
