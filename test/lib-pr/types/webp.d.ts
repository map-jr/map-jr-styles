/**
 * Image decoders for the server renderer, where there is no browser to decode elevation tiles: PNG, and lossless
 * WebP (VP8L), the usual format of WebP elevation tiles. Lossy WebP is not handled.
 */
import type { Pixels } from './exact-pixels.ts';
/** Decodes a lossless WebP image into RGBA pixels. */
export declare function decodeWebPLossless(bytes: Uint8Array): Pixels;
/** Decodes an 8-bit RGB or RGBA PNG without a browser (enough for elevation tiles). */
export declare function decodePNG(bytes: Uint8Array): Promise<Pixels>;
/** Decodes a PNG or lossless WebP image by looking at its first bytes. */
export declare function decodeImage(bytes: Uint8Array): Promise<Pixels> | Pixels;
