import type { GeoJSONOptions } from './geojson.ts';
import { type TileMatrixSet } from './geo.ts';
/**
 * `url` as a complete URL: a relative URL is joined to `base`. A URL of a custom protocol stays as it is written,
 * because the URL parser removes the colon of the URL inside it (`cog://https//example.com/a.tif`).
 */
export declare const absolute: (url: string, base?: string) => string;
import type { ContourConfig } from './contour.ts';
/** The fonts for labels when the style and the page name none that is available. */
export declare const DEFAULT_FONT = "\"Noto Sans\", \"Helvetica Neue\", Arial, sans-serif";
/** The layer types that the library draws. (style.ts has the properties of each.) */
export declare const LAYER_TYPES: Set<string>;
export interface LayerJSON {
    /** The page changes the visibility of this layer: its tiles are built also while it is hidden (see `layerRules`). */
    keep?: boolean;
    id: string;
    type: string;
    source?: string;
    'source-layer'?: string;
    minzoom?: number;
    maxzoom?: number;
    filter?: any;
    paint?: Record<string, any>;
    layout?: Record<string, any>;
    metadata?: Record<string, any>;
    /** A layer of the type "custom" of the compat entry: the object of the user (see `addLayer` in compat-map.ts). */
    implementation?: object;
}
/** The light on buildings, as in the style specification. The position is a distance, an azimuth and a polar angle. */
/** The root property `sky` of a style. Each value can be a zoom function or an expression. */
export interface Sky {
    'sky-color'?: unknown;
    'horizon-color'?: unknown;
    'fog-color'?: unknown;
    'sky-horizon-blend'?: unknown;
    'horizon-fog-blend'?: unknown;
    'fog-ground-blend'?: unknown;
    'atmosphere-blend'?: unknown;
}
export interface Light {
    anchor?: 'map' | 'viewport';
    position?: unknown;
    color?: unknown;
    intensity?: unknown;
}
export interface SourceInfo {
    type: 'vector' | 'raster' | 'raster-dem' | 'geojson' | 'contour' | 'image' | 'video' | 'canvas';
    /**
     * Image, video and canvas sources: the picture's address (none for a video or a canvas, whose frames the page sends)
     * and where its corners go (top left, top right, bottom right, bottom left; longitude, latitude).
     */
    url?: string;
    coordinates?: [number, number][];
    /** Contour sources: how to derive lines from their elevation source. */
    contour?: ContourConfig;
    /** GeoJSON sources carry their data; it is handed to the tile workers, which cut tiles from it. */
    data?: unknown; /** GeoJSON sources: clusters and the id property. */
    options?: GeoJSONOptions;
    tiles: string[];
    minzoom: number;
    maxzoom: number;
    tileSize: number;
    attribution?: string; /** A PMTiles archive: its URL and its first bytes (header and root directory). */
    head?: {
        url: string;
        bytes: Uint8Array;
    }; /** The rows of tiles are counted from the south (`scheme: 'tms'`). */
    tms?: boolean; /** Vector sources: the ids of `vector_layers` of the TileJSON (for the compat entry). */
    layerIds?: string[];
    encoding?: 'terrarium' | 'mapbox' | number[]; /** A vector source of MapLibre Tiles (`encoding: 'mlt'`). */
    mlt?: true; /** A vector source with `sparse: true`: a tile that the server does not have (404, or none in a PMTiles archive) is drawn from its nearest ancestor (#2761). */
    sparse?: true;
    /** Vector sources: the property that gives the id of a feature, or such a property for each source layer. */
    promoteId?: string | Record<string, string>;
    /** Vector sources with `geometrySeed`: the name of the property that each polygon gets (see `seedParts` in tile.ts). */
    seed?: string;
    /** The area that has tiles: west, south, east, north. A tile outside it is not requested. */
    bounds?: number[];
}
/** A style with everything network-dependent already resolved, so it can be posted to a worker as plain JSON. */
export interface FontSource {
    family: string;
    src: string;
    weight?: string | number;
    style?: string;
    unicodeRange?: string; /** The `text-font` name that the face is for, for messages. */
    name?: string;
}
/** The web fonts of `font-faces` of the style specification: a URL or a list of `{url, 'unicode-range'}`, by `text-font` name. */
export type FontFaces = Record<string, string | {
    url: string;
    'unicode-range'?: string[];
}[]>;
/** The font files of `font-faces`, one for each URL, with relative URLs joined to `base`. */
export declare function fontFaces(faces: FontFaces | undefined, base?: string): FontSource[];
export interface ResolvedStyle {
    layers: LayerJSON[]; /** The `raster-fade-duration` of a raster layer that gives none, in ms (set by the map, see `rasterFade` of map.ts). */
    rasterFade?: number;
    sources: Record<string, SourceInfo>;
    unsupported: string[]; /** The URL of the glyph files of the style, with `{fontstack}` and `{range}`. */
    glyphs?: string; /** A source is still on its way (see `Partial`): the map is not idle. */
    waiting?: boolean;
    sprite?: string;
    fonts?: FontSource[];
    /** The names of the images in `metadata["map-jr:images"]` of the style: they win over the sprite images of the same name (#1199). */
    own?: string[];
    /** 3D terrain: the raster-dem source that shapes the ground, and how much to exaggerate it. */
    terrain?: {
        source: string;
        exaggeration: number;
    };
    /** The root property `projection` of the style, as it is (see `globeStops` in geo.ts). */
    projection?: {
        type?: unknown;
    };
    /** For an engine in a worker: the GLSL and the `definition` of the projection of `addProjection` that reprojects Mercator tiles (see `flatOf` of reproject.ts). */
    flat?: {
        name: string;
        pre?: string;
        glsl: string;
        d?: string;
    };
    /** The light on buildings (the `light` of the style). */
    light?: Light;
    /** The sky above the horizon and the fog on 3D terrain (the `sky` of the style). */
    sky?: Sky;
    /** The root property `transition` of the style (#960). */
    transition?: {
        duration?: number;
        delay?: number;
    };
    /** Global state: the values `global-state` expressions read. */
    state?: Record<string, unknown>;
}
/**
 * Splits a style font name such as "Open Sans Semibold Italic" into a CSS family, weight and style, so text can be drawn
 * with ordinary web fonts. The same split is applied to `text-font` values and to the names in a style's `font-faces`.
 */
export declare function parseFontName(name: string): {
    family: string;
    weight: number;
    style: 'normal' | 'italic';
};
/** The fields of a font key (see `fontKey`): a name of the stack can contain "|", so only the first two separate fields. */
export declare function splitFontKey(key: string): [variant: string, family: string, stack: string | undefined];
/**
 * The CSS family list of a font stack ("Segoe UI Semibold,system-ui" -> `"Segoe UI", system-ui`): each name without its
 * weight and style words, in order, once each, quoted unless it is a generic family keyword.
 */
export declare function cssFamilies(stack: string): string;
/** "Open Sans Semibold Italic" -> "italic 600|Open Sans|Open Sans Semibold Italic": CSS style and weight of the first name, its family, and the font stack (for the CSS family list and the glyph files of the style). */
export declare function fontKey(names: unknown): string;
/**
 * A layer with `ref` (a legacy form) takes `type`, `source`, `source-layer`, `minzoom`, `maxzoom`, `filter` and
 * `layout` from the layer that it names, and loses `ref`, as in MapLibre GL JS (`derefLayers`, #1814). The layer gets
 * its own copy of `layout`, so that `setLayoutProperty` of one layer does not change the other. A layer whose `ref`
 * names no layer, or a layer that has `ref` itself (a chain or a cycle, which MapLibre GL JS rejects), keeps `ref`.
 * The input is not changed.
 */
export declare function derefLayers(layers: any[]): any[];
/** Puts data that the map fetched itself (`setData` with a URL) in the place of the kept result of a source. */
export declare function keep(raw: object, url: string, v: unknown): void;
/** The kept result of a source for this URL, or undefined when the map has none (yet) or has it for another URL. */
export declare function kept(raw: object, url: string): unknown;
/** For a change of a style that is in use: a source whose data is not there yet is left out, and `late` is called when it is. */
export interface Partial {
    late(): void;
    fail(error: unknown): void;
}
/**
 * With `fail`, a source that cannot be used (its request failed, or it has no tiles) is reported to that function and
 * left out: the other sources and their layers are drawn. Without it, such a source makes the whole style fail.
 */
export declare function resolveStyle(style: any, fetchFn?: typeof fetch, base?: string, partial?: Partial, fail?: ((error: unknown) => void) | undefined, geojsonBuffer?: number): Promise<ResolvedStyle>;
/** The URL of a tile. `grid` is the tile grid of a projection of `addProjection`, in which `{bbox}` is given. */
export declare function tileURL(src: SourceInfo, z: number, x: number, y: number, ratio?: number, grid?: TileMatrixSet): string;
export interface SpriteIcon {
    x: number;
    y: number;
    width: number;
    height: number;
    pixelRatio: number;
    /** Ranges of the image (in its pixels) that may stretch when the icon is fitted around text; the rest keeps its size. */
    stretchX?: [number, number][];
    stretchY?: [number, number][];
    /** The part of the image the text should sit inside: left, top, right, bottom. */
    content?: [number, number, number, number];
    /** How each axis follows the text when the icon is fitted around it. `proportional` keeps the shape of the content box. */
    textFitWidth?: 'stretchOrShrink' | 'stretchOnly' | 'proportional';
    textFitHeight?: 'stretchOrShrink' | 'stretchOnly' | 'proportional';
    /** A single-channel distance field rather than a picture: drawn in `icon-color`, and sharp at any size. */
    sdf?: boolean;
    /** The sheet of the icon in `sheets` of the sprite, for a sprite of several sheets (the server renderer). */
    sheet?: number;
}
export interface Sprite {
    icons: Record<string, SpriteIcon>;
    image: string;
    width: number;
    height: number;
    sheets?: {
        image: string;
        width: number;
        height: number;
    }[];
}
/** Loads a sprite sheet's index. `image` is the URL of its PNG; the caller decides how to load pixels. */
export declare function loadSprite(url: string, highDensity: boolean, fetchFn?: typeof fetch): Promise<Sprite>;
/** The name of the property of `geometrySeed` of each vector source that has one, for the tile builders. */
export declare function geometrySeeds(style: ResolvedStyle): Record<string, string>;
/** The `promoteId` of each vector source that has one, for the tile builders. */
export declare function promoteIds(style: ResolvedStyle): Record<string, string | Record<string, string>>;
/** The vector sources with `encoding: 'mlt'`, whose tiles are MapLibre Tiles (#1436). */
export declare const mltSources: (style: ResolvedStyle) => string[];
