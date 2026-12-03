/** The two methods of a Trusted Types policy that the library calls. */
export interface TrustedTypesPolicy {
    createHTML(input: string): unknown;
    createScriptURL(input: string): unknown;
}
/** Sets the policy of the page (`setTrustedTypesPolicy` of the compat entry), or removes it with `undefined`. */
export declare const setPagePolicy: (policy?: TrustedTypesPolicy) => void;
/** The library's own HTML (an icon), or the untrusted HTML that the attribution sanitizer parses, for a sink of HTML. */
export declare const trustedHTML: (html: string) => string;
/** A URL of the library's own worker code, for `new Worker` and `importScripts`. */
export declare const trustedScriptURL: (url: string) => string;
/**
 * Sets HTML of the page (`Popup.setHTML`) as the content of `el`: only the page's policy makes it trusted. A `TrustedHTML`
 * passes as it is. A string without a policy on a page that requires Trusted Types fails with a message that says what to do.
 */
export declare const setPageHTML: (el: Element, html: string) => void;
