type Source = CanvasImageSource & TexImageSource;
/** Whether `getImageData` returns other pixels than the ones drawn. Checked once per JavaScript context. */
export declare function canvasDistorted(): boolean;
/**
 * The RGBA pixels (not premultiplied) of `source`, which is `w` × `h` pixels in size. Uses a 2D canvas, or WebGL
 * when the 2D canvas is distorted.
 */
export declare function imagePixels(source: Source, w: number, h: number): Uint8ClampedArray;
/** Decoded image pixels, four bytes (red, green, blue, alpha) each. */
export interface Pixels {
    width: number;
    height: number;
    data: Uint8Array | Uint8ClampedArray;
}
/** Turns an encoded image into pixels. Needed where there is no browser to do it, e.g. for WebP tiles on a server. */
export type ImageDecoder = (bytes: Uint8Array) => Promise<Pixels> | Pixels;
/** The pixels of an elevation tile image, from `decode` if given and otherwise from the browser. */
export declare function decodePixels(bytes: Uint8Array | ImageBitmap, decode?: ImageDecoder): Promise<Pixels>;
export {};
