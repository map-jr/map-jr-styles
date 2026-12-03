import { type Transform } from './geo.ts';
import type { CompiledLayer } from './style.ts';
import { type TileImage, type TileIR } from './tile.ts';
import type { Sprite } from './style.ts';
import type { Placed, RenderItem } from './placement.ts';
export interface SVGScene {
    tr: Transform;
    layers: CompiledLayer[];
    items: Map<string, RenderItem<TileIR | TileImage>[]>;
    labels: Placed[];
    /** Sprite sheet for icons; `image` may be a URL or a data URI. */
    sprite?: Sprite | null;
    /** Icons supplied as SVG by name (e.g. generated highway shields); emitted as vector symbols. */
    images?: Map<string, {
        svg: string;
        width: number;
        height: number;
    }>;
    fontFamily: string;
    /** Extra attributes for the root element, e.g. a data attribute the client looks for when hydrating. */
    rootAttrs?: string;
    /** The name of the image for assistive technology (`aria-label`). The default is "Map". */
    label?: string;
    /** Called once for each layer that the SVG leaves out although it is visible at this zoom, with what the SVG does not draw. */
    skipped?: (layerId: string, kind: string) => void;
}
export declare function renderSVG(s: SVGScene): string;
/**
 * Returns HTML of credits that is safe to put into a page: the text, escaped, and links to http and https URLs. Every other tag is removed.
 * @returns The cleaned HTML.
 * @internal Used by `renderToHTML` of `@map-jr/map-jr-gl/server`; not exported from any entry.
 */
export declare function cleanCredits(html: string): string;
