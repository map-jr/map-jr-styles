/**
 * Every CSS color name, as "name:hex" pairs in one string (much smaller in the bundle than an object literal), for a
 * thread that cannot ask the browser for the value of a name (`byName` in expr.ts): Node and the server renderer, and a
 * tile worker without `OffscreenCanvas` (Safari before 16.4, WebKit on Windows). In the worker file it is the part
 * `colors`, which such a worker loads before it builds a tile (#72). `useColorNames` of expr.ts gives it to the thread.
 */
export declare const NAMED: Record<string, string>;
