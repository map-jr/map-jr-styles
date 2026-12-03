type Add = (name: string, source: any, options: object) => Promise<unknown>;
/**
 * Adds the templates of the style at once, and gives a function that adds another image of the style when a layer asks
 * for it. That function returns `false` for a name that the style does not have. `names` gets the names of the images
 * that came from the style; an image that the page added (not in `names`) wins. `map.hasImage` must not count the icons of the sprites: an image of the style wins over a sprite icon (#1199). `live` is false once a newer style came. `base` is the URL of the style.
 */
export declare function compatImages(map: {
    hasImage(name: string): boolean;
    fire: Function;
}, style: any, names: Set<string>, live: () => boolean, add: Add, base?: string): (name: string) => boolean | Promise<unknown>;
export {};
