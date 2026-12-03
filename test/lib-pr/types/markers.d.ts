import type { SpriteInput } from './host.ts';
/**
 * SVG templates, and the `data`, `sources` and `layers` of the description in a style.
 *
 * An image can be an SVG template: a plain SVG string with `{{name}}` slots, which each feature fills (see `templateSlots`).
 */
export type Anchor = 'center' | 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export declare const escapeXML: (v: unknown) => string;
export declare function fillTemplate(svg: string, props: Record<string, unknown> | undefined): string;
/** The names of the slots of a template, each one time, in the order of the template. */
export declare const templateSlots: (svg: string) => string[];
/**
 * Between the parts of the name of a variant of a template image. The tile worker makes the name: the name of the
 * template, then the value of each slot in the order of `templateSlots`. The page splits it to draw the variant.
 */
export declare const VARIANT = "\u001F";
/**
 * The name of the variant for a name that an `image` expression gives (the template, then `slot=value` parts from
 * `params`): the value of each slot in the order of `slots`, from `params` or else from the property of the feature
 * with the name of the slot. A name that is not of a template loses its `params`.
 */
export declare const variantName: (name: string, templates: Record<string, string[]> | undefined, properties?: Record<string, unknown>) => string;
export declare function parseSVG(svg: string): {
    viewBox: string | null;
    inner: string;
};
/**
 * The display size of an SVG document in CSS pixels: the size of its `viewBox`, or else its `width` and `height`
 * attributes, each 24 when it is missing, is not a positive number of pixels (no unit or `px`), or is a percentage.
 */
export declare function svgSize(svg: string): [number, number];
/** Rewrites the root element with explicit pixel dimensions, which every browser needs to rasterize an SVG image reliably. */
export declare function sizedSVG(svg: string, w: number, h: number): string;
/**
 * A style with a GeoJSON source for each key of `data` that is not the id of a source of the style (#487), and an empty `data` for a GeoJSON source of the style that has none (#1189). The source has
 * the default options, and no features unless `full` (for a renderer that gets the data with the style). `other` gets
 * each key that is the id of a source of another type.
 */
export declare function withData(style: any, data: Record<string, unknown> | undefined, full?: boolean, other?: (id: string, type: string) => void): any;
/** The error of a key of `data` that is the id of a source of another type. */
/** A pair of styles `{light, dark}` in `style`: an object with `light` or `dark` and no `layers` (a style has `layers`). */
export declare const isStylePair: (s: unknown) => s is {
    light?: unknown;
    dark?: unknown;
};
/** The style for the color scheme: of a pair the value of the scheme (or the other one when it is missing), else `style` itself. */
export declare const styleFor: (s: unknown, dark: boolean) => unknown;
export declare const dataTypeError: (id: string, type: string) => Error;
/**
 * A style with the `sources`, `layers`, `terrain` and `sprite` of the description. A `terrain` of `null` removes that of
 * the style (a flat map), and no `terrain` keeps it. Each sprite of the description is added to the sprites of the style, in place of a sprite with the same id (#495).
 */
export declare function extended(style: any, extend?: {
    sources?: Record<string, object>;
    layers?: ({
        id: string;
        before?: string;
    } & Record<string, unknown>)[];
    terrain?: object | null;
    sprite?: SpriteInput[] | null;
}): any;
