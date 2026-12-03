/**
 * A protocol function, with the arguments of MapLibre GL JS. It returns the data of the request. The `type` is `image`
 * for a tile of a `raster` or `raster-dem` source, whose data can also be an `ImageBitmap` or an `HTMLImageElement`.
 */
export type ProtocolFunction = (request: {
    url: string;
    type?: string;
    headers?: Record<string, string>;
}, abort: AbortController) => Promise<{
    data: unknown;
}>;
export declare const protocols: Map<string, ProtocolFunction>;
/** Called when the registry changes, so that each map can tell its threads. */
export declare const protocolListeners: Set<() => void>;
/**
 * Loads each URL that starts with `name://` through `fn`, for every map of the page.
 * @param name The scheme of the URLs, without `://`.
 * @param fn The function that returns the data of a request.
 */
export declare function addProtocol(name: string, fn: ProtocolFunction): void;
/**
 * Removes a protocol that `addProtocol` added.
 * @param name The scheme of the URLs, without `://`.
 */
export declare function removeProtocol(name: string): void;
/** The data that a protocol returned, as bytes: tiles come as buffers, and JSON as objects or text. */
export declare function toBytes(data: unknown): ArrayBuffer;
