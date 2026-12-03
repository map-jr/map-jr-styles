import type { LngLatBoundsInput } from './lnglat.ts';
import { type LngLatLike, type PaddingInput } from './geo.ts';
import { type SSROverrides } from './style.ts';
import type { AttributionOptions, ColorScheme, ControlSpec, MapDescription, SpriteInput } from './host.ts';
import type { ImageDecoder } from './exact-pixels.ts';
import { decodePNG, decodeWebPLossless } from './webp.ts';
export { decodePNG, decodeWebPLossless, type ImageDecoder };
/**
 * The view of `renderToSVG`, `renderFirstView` and `renderToImage`: `center` and `zoom`, or `bounds` to fit. With
 * `bounds`, `center` and `zoom` can be left out, and they have no effect.
 */
export type RenderView = {
    center: LngLatLike;
    zoom: number;
} | {
    bounds: LngLatBoundsInput;
};
/**
 * The options of `renderToSVG`: the members of `RenderOptionsBase` and a view (`RenderView`), which is `center` and
 * `zoom`, or `bounds`.
 */
export type RenderOptions = RenderOptionsBase & RenderView;
/** The members of `RenderOptions`, with `center` and `zoom` optional. `RenderOptions` adds that a view is required. */
export interface RenderOptionsBase {
    /**
     * The style: a style object, the URL of a style, or `{light, dark}` with one style or URL for each scheme, as
     * `style` of `MapDescription`. Of `{light, dark}`, the server renders `dark` when `colorScheme` is `'dark'`, and `light` otherwise.
     */
    style: unknown;
    /** The color scheme that selects the style of `{light, dark}` in `style`, and the colors of the credits of `renderFirstView`. */
    colorScheme?: ColorScheme;
    /**
     * Values for the `global-state` expressions of the style, by name, as `globalState` of `MapDescription`. A value here
     * overrides the default in `state` of the style; a name that is left out or set to `null` uses the default. Unless
     * `globalState` sets it, the global state `color-scheme` is the scheme, as in the map. The server has no browser, so
     * `'auto'` and no value are `'light'` here, while the map follows `prefers-color-scheme` for `'auto'`.
     */
    globalState?: Record<string, unknown> | null;
    /** The center of the view, `[lng, lat]`. Required without `bounds`; `bounds` overrides it. */
    center?: LngLatLike;
    /** The zoom level of the view. Required without `bounds`; `bounds` overrides it. */
    zoom?: number;
    /**
     * The bearing of the view in degrees.
     * @default 0
     */
    bearing?: number;
    /**
     * The pitch of the view in degrees, from 0 to `maxPitch`. A larger value is drawn at `maxPitch`.
     * @default 0
     */
    pitch?: number;
    /**
     * The largest pitch in degrees, as `maxPitch` of the description. A `pitch` above it is drawn at it, and the limit is at most 180.
     * @default 60
     */
    maxPitch?: number | null;
    /**
     * The roll of the view in degrees: the turn of the camera about its line of sight.
     * @default 0
     */
    roll?: number;
    /** A box `[west, south, east, north]` to fit into the view. It overrides `center` and `zoom`. */
    bounds?: LngLatBoundsInput;
    /**
     * Space in CSS pixels around `bounds` for the fit: one number, or `{top, right, bottom, left}`.
     * @default 0
     */
    padding?: PaddingInput;
    /**
     * The highest zoom of the fit to `bounds`, as `initialView.fitMaxZoom` of the description.
     * @default `maxZoom` of `renderFirstView`, else 22
     */
    fitMaxZoom?: number | null;
    /** The width of the render in CSS pixels. */
    width: number;
    /** The height of the render in CSS pixels. */
    height: number;
    /**
     * Images for the style layers, by name: an SVG document as a string, or `{image, width, height}` with the size in CSS pixels.
     * An SVG with slots (`{{name}}`) is a template. An image that is not an SVG document is not rendered.
     */
    images?: Record<string, string | {
        image: string;
        width?: number;
        height?: number;
    }>;
    /**
     * The CSS font family of labels.
     * @default the `@default` of {@link MapSetup.fontFamily} in the main API
     */
    fontFamily?: string;
    /**
     * The `aria-label` of the SVG, which has `role="img"`. Say what the map shows, for example "Map of the hotels in Bern".
     * The image of `renderToImage` has no label.
     * @default 'Map'
     */
    label?: string;
    /** A function that returns `false` for the ids of style layers to leave out of the render, for example dense building footprints. */
    layerFilter?: (layerId: string) => boolean;
    /**
     * Whether raster tiles and the icon sheet are embedded as data URIs instead of linked. A rasterized SVG needs it.
     * `renderToImage` always embeds them and does not take this option.
     * @default false
     */
    inlineImages?: boolean;
    /**
     * Whether the render uses the high-density (@2x) icon sheet and requests raster tiles at @2x.
     * @default false in `renderToSVG`; in `renderToImage`, true when `pixelRatio` is above 1
     */
    highDensity?: boolean;
    /**
     * A function that returns an SVG icon for an image name that the sprite does not have, or `undefined` for a name that
     * it does not handle. It is the server counterpart of `map.setMissingStyleImageResolver`.
     */
    resolveImage?: (name: string) => {
        svg: string;
        width: number;
        height: number;
    } | undefined;
    /**
     * Changes for the server render, for each id of a style layer: the same values as `map-jr:ssr` in the metadata of a
     * layer, for example `{building: {hidden: true}, 'road-minor': {minzoom: 15}}`. A value here overrides the value in
     * the style, and `false` ignores every `map-jr:ssr` of the style.
     */
    overrides?: false | Record<string, SSROverrides>;
    /** Sources to add to the style, by id, as `sources` in the description of a map (`MapDescription`). */
    sources?: Record<string, object>;
    /** Layers to add to the layers of the style, as `layers` in the description of a map (`MapDescription`). */
    layers?: ({
        id: string;
        before?: string;
    } & Record<string, unknown>)[];
    /**
     * Sprites to add to the sprite of the style, as `sprite` in the description of a map (`MapDescription`):
     * `[{id: 'pins', url: 'https://example.com/sprites/pins'}]`. An `icon-image` names an image of such a sprite as `id:name`.
     * A relative URL is relative to the URL of the style.
     */
    sprite?: SpriteInput[];
    /** 3D terrain, as `terrain` in the description of a map (`MapDescription`). It overrides the `terrain` of the style, and `null` renders none. */
    terrain?: object | null;
    /** GeoJSON data for GeoJSON sources of the style, by the id of the source, as `data` in the description of a map. */
    data?: Record<string, unknown>;
    /**
     * The function that the render uses for its requests.
     * @default globalThis.fetch
     */
    fetch?: typeof fetch;
    /**
     * The time in milliseconds that all requests of one render can take together. The render rejects when the time is over, and `0` sets no limit.
     * @default 30000
     */
    timeout?: number;
    /**
     * The time in milliseconds that one request can take, with its redirects and its body. The render rejects when a request takes longer, and `0` sets no limit.
     * @default 10000
     */
    requestTimeout?: number;
    /**
     * The largest body of one response in bytes, after decompression. The render rejects for a larger body, and `0` sets no limit.
     * @default 0
     */
    maxBytes?: number;
    /**
     * The host names that the render can request, for example `['tiles.openfreemap.org']`, compared with the host of the
     * URL without the port. The render rejects for a request or a redirect to another host. Without it, all hosts are allowed.
     */
    allowHosts?: string[];
    /**
     * A function that decodes elevation tile images of another format than PNG and lossless WebP, such as lossy WebP.
     * It returns `{width, height, data}` with RGBA bytes.
     */
    decodeImage?: ImageDecoder;
    /**
     * The number of zoom levels below the zoom of the render at which the server loads vector tiles, as a whole number.
     * With 2, a render at zoom 12 uses tiles of zoom 10, which makes the SVG smaller and coarser; a negative value loads more detailed tiles.
     * @default 0
     */
    tileZoomOffset?: number;
}
/** The result of `renderToSVG`. */
export interface RenderResult {
    /** The SVG document of the render. */
    svg: string;
    /** The URLs of the tiles of the view. Write them as `<link rel="preload" as="fetch" crossorigin>` so that the browser loads them early. */
    tiles: string[];
    /** The credits of the sources that a visible layer uses at the zoom of the view, as HTML. Show them with the render. */
    attribution: string[];
}
/**
 * Renders the first frame of a map as SVG without a browser, for server-side rendering, a static export or a social image.
 * @returns A promise of the SVG, the URLs of the tiles and the credits. It rejects when the style or a limit of the options fails.
 */
export declare function renderToSVG(o: RenderOptions): Promise<RenderResult>;
/** The options of `renderFirstView`: those of `renderToSVG`, and the credits and the controls of the first view. */
export type FirstViewOptions = FirstViewOptionsBase & RenderView;
/** The members of `FirstViewOptions`, with `center` and `zoom` optional. `FirstViewOptions` adds that a view is required. */
export interface FirstViewOptionsBase extends RenderOptionsBase {
    /** The credits to show instead of those of the sources, as HTML. `false` shows none, and leaves out the attribution of the controls as well. */
    attribution?: string | string[] | false;
    /**
     * The controls of the description, for example `[navigation(), scale()]`. With this option (also `[]`), the first view has the
     * attribution and these controls as static markup, with the style sheet of the controls, as the map has them at its first frame.
     * A control from `custom()` is left out. Without the option, the first view has a plain element for the credits and no controls.
     */
    controls?: ControlSpec[];
    /** The texts of the controls, as `locale` of the description. It has an effect with `controls`. */
    locale?: Record<string, string> | null;
    /** The nonce of a Content Security Policy with `style-src 'nonce-…'`, for the style sheet of the first view, as `nonce` of the description. Without it, the first view has `style` attributes. */
    nonce?: string | null;
    /** The limits of the zoom of the description, which disable a zoom button with `controls`. Without `fitMaxZoom`, `maxZoom` is the highest zoom of the fit to `bounds`. */
    minZoom?: number | null;
    maxZoom?: number | null;
    /** The projection of the description, which sets the state of the globe control. It has an effect with `controls`. */
    projection?: {
        type?: unknown;
    } | null;
    /** The options of the attribution, as `attribution` of the description. They have an effect with `controls`. */
    attributionOptions?: AttributionOptions | null;
}
/** The result of `renderFirstView`. */
export interface FirstViewResult {
    /** The HTML of the first view: put it into the element of the map. */
    html: string;
    /** The URLs of the tiles of the view, as `tiles` of `RenderResult`. Write them as `<link rel="preload" as="fetch" crossorigin>` so that the browser loads them early. */
    tiles: string[];
}
/**
 * Renders the first view of a map as HTML for a page from a server: the SVG, with the credits over it. Put the HTML into
 * the element of the map; the map removes it when it has loaded the tiles of its first view, just before `load`.
 * With `controls`, the HTML also has the attribution and the controls of the map as static markup, with their style
 * sheet, in the positions and the look that the map gives them, so that the map takes over with no visible change.
 * @param o The options of `renderToSVG`. `attribution` sets the credits instead of those of the sources, and `false` shows none.
 * `colorScheme` sets the colors of the credits and the controls; `'auto'` follows the browser.
 * @returns A promise of the HTML and the URLs of the tiles. It rejects as `renderToSVG` does.
 */
export declare function renderFirstView(o: FirstViewOptions): Promise<FirstViewResult>;
/** The options of `renderElement`: those of `renderToSVG` that the description does not give, and the attributes of the element. */
export interface ElementRenderOptions extends Omit<RenderOptionsBase, 'style' | 'colorScheme' | 'globalState' | 'center' | 'zoom' | 'bearing' | 'pitch' | 'roll' | 'bounds' | 'padding' | 'fitMaxZoom' | 'width' | 'height' | 'images' | 'fontFamily' | 'sources' | 'layers' | 'sprite' | 'terrain' | 'data'> {
    /**
     * The width in CSS pixels that the element has on most screens.
     * @default 800
     */
    width?: number;
    /**
     * The height in CSS pixels that the element has on most screens.
     * @default 500
     */
    height?: number;
    /** The credits to show, when the server must not take them from the sources of the style. */
    attribution?: string | string[];
    /**
     * More attributes of the element, by name, for example `{id: 'map', class: 'map', style: 'height:400px'}`. The text of
     * `style` is appended to `display:block;position:relative;overflow:hidden`. A name that starts with `on` throws.
     * An entry whose name the element already has, from the description or from an earlier entry, is left out. Names are compared without letter case.
     */
    attributes?: Record<string, string>;
}
/**
 * Turns a description into the options of `renderFirstView`, so that a page passes its description once:
 * `renderFirstView(firstViewOptions(description))`. The view, the style, the images, the sources, the layers, the data,
 * the controls and the other fields that the first view reads come from the description. The result is a plain object, so
 * a page can add or replace an option: `{...firstViewOptions(description), timeout: 3000}`.
 * @param description The description of the map, as for `createMap`. A field that is `null` counts as not set.
 * @param options What the description does not give: the size of the element (800 by 500 pixels when not set), the credits
 * to show, and the options of the render, such as `timeout` or `overrides`.
 */
export declare function firstViewOptions(description: MapDescription, options?: DescriptionRenderOptions): FirstViewOptions;
/** The options of `firstViewOptions`: those of `renderFirstView` that the description does not give. */
export type DescriptionRenderOptions = Omit<ElementRenderOptions, 'attributes'>;
/**
 * Renders the element `<map-jr>` of `@map-jr/map-jr-gl/element` for a description, with the first view as its content.
 * A field that has an attribute of `<map-jr>` and a value that is not an object, such as `zoom` or the URL of a style,
 * becomes that attribute. Set the other fields, such as `layers`, `data` or a style object, as properties of the element in the page, with the same values.
 * @returns A promise of the HTML. When the render fails, the element has no first view and the error is written to the console.
 */
export declare function renderElement(description: MapDescription, options?: ElementRenderOptions): Promise<string>;
/**
 * The part of the `Renderer` of takumi that `renderToImage` uses: an instance from `@takumi-rs/core` (Node.js, Bun) or
 * `@takumi-rs/wasm` (Cloudflare Workers and other edge runtimes).
 */
export interface Rasteriser {
    /** Renders HTML to an image. */
    render(source: string, options: Record<string, unknown>): Promise<Uint8Array>;
}
/**
 * The options of `renderToImage`: those of `renderToSVG` except `inlineImages`, and the options of the image.
 * `renderToImage` always embeds images, because the rasterizer cannot load linked ones.
 */
export type ImageOptions = ImageOptionsBase & RenderView;
/** The members of `ImageOptions`, with `center` and `zoom` optional. `ImageOptions` adds that a view is required. */
export interface ImageOptionsBase extends Omit<RenderOptionsBase, 'inlineImages'> {
    /** The renderer that converts the SVG to an image. */
    rasteriser: Rasteriser;
    /**
     * The format of the image. Lossy `'webp'` works only with `@takumi-rs/core`.
     * @default 'jpeg'
     */
    format?: 'jpeg' | 'webp' | 'png';
    /**
     * The quality of a `'jpeg'` or `'webp'` image, as the rasterizer reads it.
     * @default 75
     */
    quality?: number;
    /**
     * The number of image pixels for one CSS pixel. Above 1, the render uses `highDensity` unless the options set it to `false`.
     * @default 1
     */
    pixelRatio?: number;
}
/** The result of `renderToImage`: the bytes of the image, its MIME type (`image/jpeg` and others), and the URLs of the tiles. */
export interface ImageResult {
    /** The bytes of the image, in the format of `format`. */
    image: Uint8Array;
    /** The media type of the image, for example `image/jpeg`, for the `Content-Type` header. */
    contentType: string;
    /** The URLs of the tiles that the render used, as in `RenderResult`. */
    tiles: string[];
}
/**
 * Renders the first frame of a map as a raster image, whose size does not depend on how dense the data is.
 * @returns A promise of the image. It rejects as `renderToSVG` does.
 */
export declare function renderToImage(o: ImageOptions): Promise<ImageResult>;
