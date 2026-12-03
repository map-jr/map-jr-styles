import type { AttributionOptions, ColorScheme, ControlSpec } from './host.ts';
/** What the markup of the first view needs to know about the map. `lat`, `zoom` and `bearing` are those of the view that the SVG shows. */
export interface FirstViewControls {
    controls: readonly ControlSpec[];
    lat: number;
    zoom: number;
    bearing: number;
    width: number;
    colorScheme: ColorScheme;
    locale?: Record<string, string> | null;
    nonce?: string | null;
    minZoom?: number | null;
    maxZoom?: number | null;
    projection?: {
        type?: unknown;
    } | null;
    terrain?: boolean;
    /** The credits as HTML, from the sources or from the options. `false` leaves out the attribution. */
    credits: string[] | false;
    attribution?: AttributionOptions | null;
}
/** The style sheet and the layer of controls for the first view: both carry `data-map-jr-ssr`, so the map removes them when it takes over. */
export declare function controlsMarkup(o: FirstViewControls): string;
