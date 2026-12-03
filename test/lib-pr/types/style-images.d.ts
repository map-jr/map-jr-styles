/** The key of the metadata of a style that carries images (see "images" in docs/reference/description.md). */
export declare const STYLE_IMAGES = "map-jr:images";
/**
 * The images in `metadata['map-jr:images']` of a style: an SVG document or the URL of an image, as text, or an object
 * with such a text as `image`. An image that breaks a bound, or an SVG that refers to another file, is left out, and
 * `fault` gets a message for it. The page draws an image when a layer asks for it. `now` gets the names of the images
 * that the map must have at once: the SVG templates (an SVG with a `{{slot}}`). The URL of an image is resolved against `base`, the URL of the style (#2830).
 */
export declare function styleImages(style: any, fault: (message: string) => void, now?: Set<string>, base?: string): Record<string, string | {
    image: string;
    width?: number;
    height?: number;
}>;
