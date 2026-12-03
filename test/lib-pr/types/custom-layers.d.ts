import type { GLRenderer } from './gl.ts';
import type { Map } from './compat-map.ts';
import type { StyleImageInterface } from './compat-types.ts';
/**
 * Starts the custom layers of one map. `connect` gives the engine the function that draws them and answers with the
 * WebGL context; it is called again after the map has restored a lost context.
 */
export declare function customLayers(map: Map, connect: (draw: NonNullable<GLRenderer['custom']>) => Promise<WebGL2RenderingContext>): {
    forget(): void;
};
/** The context, the texture of the images, and the place of the image in it: x, y, width, height, and the entry of the engine (a new one for each `addImage`). */
type Slot = [WebGL2RenderingContext, WebGLTexture, number, number, number, number, object];
/**
 * Draws the images whose `data` has `renderWithWebGL` (#2784). `images` has the images with `render` or WebGL data of the
 * map, by name; `connect` answers with the function that gives the place of an image, again after a restored context.
 * The function that this returns runs before each frame with the names of the images in use. As in MapLibre GL JS
 * (`patchUpdatedImage`), an image draws when it has a new place, and when it is in use and `render()` returns true.
 */
export declare function webglImages(map: Map, images: globalThis.Map<string, StyleImageInterface>, connect: () => Promise<(name: string) => Slot | undefined>): (used: string[]) => void;
export {};
