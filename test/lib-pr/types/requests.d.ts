/** What a thread knows about the page's request functions: if there is a transform, and which protocols are registered. */
export interface RequestRules {
    transform: boolean;
    protocols: string[];
}
/** The page's answer for one request: where and how to fetch it, or the data itself (from a protocol). */
export interface RequestAnswer {
    url?: string;
    headers?: Record<string, string>;
    credentials?: RequestCredentials;
    referrerPolicy?: ReferrerPolicy;
    data?: ArrayBuffer | ImageBitmap;
    error?: string;
}
/** The options of a request for an image tile (`raster`, `raster-dem`). */
export type ImageInit = RequestInit & {
    image?: boolean;
};
export type Ask = (url: string, kind: string, signal?: AbortSignal | null) => Promise<RequestAnswer>;
/** A `fetch` that follows the rules: it asks first when the page has something to say about the request. */
export declare function fetchWith(rules: () => RequestRules | undefined, ask: Ask, kind?: string): typeof fetch;
/** The error of a request that failed: it names the resource, the URL (cut, because it comes from a style) and the reason. With a `status` (0 for a request that got no response), it has the fields `status` and `url` (whole). */
export declare const requestError: (what: string, url: string, reason: unknown, cause?: unknown, status?: number) => Error & ({
    status?: undefined;
    url?: undefined;
} | {
    status: number;
    url: string;
});
/** The error of a response with an HTTP error status. */
export declare const httpError: (what: string, url: string, status: number) => Error & ({
    status?: undefined;
    url?: undefined;
} | {
    status: number;
    url: string;
});
/**
 * Whether a failed request would fail again: an HTTP status 4xx, or a rejection by a custom protocol or by
 * `transformRequest`. A network error and an HTTP status 5xx are worth another request (#652). Such an error has
 * `final: true`, also after it crossed from a tile worker. The message is read for an error that comes from elsewhere.
 */
export declare const finalFailure: (err: {
    final?: boolean;
    message?: unknown;
}) => boolean;
/**
 * A `fetch` that fails when the response, its body included, has not arrived after `ms` milliseconds. The request is
 * aborted, and the promise rejects as a failed request does, so the map goes on without the file.
 */
export declare function withTimeout(f: typeof fetch, ms?: number): typeof fetch;
/**
 * How a message of the production files prints a value: a string in quotes, and a number or another value as it is. The
 * build calls it (scripts/message-codes.mjs); src/ does not.
 */
export declare const messageValue: (v: unknown) => unknown;
/** The code and the link of a message of the production files (`E63 https://map-jr.org/e/63`), for the build as above. */
export declare const messageHead: (code: number) => string;
/**
 * Puts the code of the message in the field `code` of the error (`error.code === 'E63'`, #2148). `name` stays `Error`. An
 * error with no code in its message is not changed. The build wraps each `new Error(text)` of src/ whose text has a code
 * (scripts/message-codes.mjs, `errorCodes`), and `fire('error')` of the map does the same for the errors that it passes on.
 */
export declare function withCode<T extends Error>(error: T): T;
