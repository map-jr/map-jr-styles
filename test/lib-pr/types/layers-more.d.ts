/**
 * The layer types that only some maps have (#2215): `heatmap`, `hillshade` and `color-relief`. Their shaders and the
 * code that draws them are a part of the library that loads on demand (see parts.ts): the engine loads it when the
 * style has a layer of one of these types, and the renderer draws such a layer once it is there. The functions run as
 * methods of the renderer: each is called with `fn.call(this, ...)` and reads the members of the renderer (see
 * terrain.ts).
 */
import { type Transform } from './geo.ts';
import { type GLTile, type Scene } from './gl.ts';
import { type CompiledLayer } from './style.ts';
import { type Prop } from './expr.ts';
import type { RenderItem } from './placement.ts';
/** The most lights that a `hillshade` layer with the method `multidirectional` draws. */
export declare const LIGHTS = 8;
/**
 * The lights of a `hillshade` layer at a zoom, as the `hillshade` program takes them. `method` is 0 for `standard`,
 * 1 for `combined`, 2 for `igor` and 3 for `basic` and `multidirectional`. `sun` has the direction (with `bearing`
 * added) and the altitude of each light in radians, and `shadow` and `highlight` have a premultiplied color for each.
 * As in MapLibre GL JS, only `multidirectional` has more than one light, and a list that is shorter than the longest
 * list repeats its last value.
 */
export declare function hillshadeLights(p: Record<string, Prop>, zoom: number, bearing: number): {
    method: number;
    n: number;
    sun: number[];
    shadow: number[];
    highlight: number[];
};
/** Sets the uniforms of a `hillshade` or a `color-relief` layer (`u`: the uniforms of its program) before its tiles are drawn. */
export declare function demUniforms(this: any, L: CompiledLayer, u: Record<string, WebGLUniformLocation>, zoom: number, bearing: number): void;
/**
 * Draws a heatmap layer. Without 3D terrain, the densities of all its tiles add up in one picture at a quarter of the
 * resolution of the screen, which is then colored through the ramp. With 3D terrain, as in MapLibre GL JS
 * (prepareHeatmapTerrain and renderHeatmapTerrain), each tile has a picture of its own of 512 pixels a side that covers
 * the screen, and each picture is colored and put onto the map on its own; each bump lies at the height of the ground
 * under its point. On the globe the bumps lie on the sphere, as MapLibre GL JS draws them there.
 */
export declare function drawHeatmap(this: any, L: CompiledLayer, tr: Transform, items: RenderItem<GLTile>[], target: [number, number], s?: Scene): void;
