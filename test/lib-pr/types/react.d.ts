/**
 * The adapter for React 18 and 19: `import {MapJr, MapOverlay, useMapState} from '@map-jr/map-jr-gl/react'`.
 *
 * It is a thin layer over `createMap` (host.ts). The component gives its props to the map as one description after
 * each render, and the map finds what is different. Props that are made again with the same content do no work.
 * The data of a source (`data`) is compared by identity: keep the object (`useMemo`, state) until the data changes.
 */
import { type CSSProperties, type ReactNode } from 'react';
import { type MapEvents, type MapInstance, type MapPointer, type MapDescription, type MapErrorInfo, type MapState, type OverlayOptions, type View } from './host.ts';
type Undotted<K extends string> = K extends `${infer A}.${infer B}` ? `${A}${B}` : K;
/**
 * A prop for each event of the map: `onMoveend`, `onStyleimagemissing` and the others (`on`, and the name of the event
 * with a capital first letter; `onStyleload` for `style.load`). The value is the event of `listen` of the main API.
 * (`onClick`, `onLoad`, `onIdle` and `onError` are props of the component with a value of their own.)
 */
export type MapEventProps = {
    [K in Exclude<keyof MapEvents, 'click' | 'load' | 'idle' | 'error'> as `on${Capitalize<Undotted<K>>}`]?: (event: MapEvents[K]) => void;
};
export interface MapJrProps extends Omit<MapDescription, 'style' | 'onViewChange'>, MapEventProps {
    /** The style: a style object, the URL of a style, or `{light, dark}`. The prop `style` is the CSS style of the element. */
    mapStyle: MapDescription['style'];
    /** Called with the first view once, before `load`, and then with the new view at each change of the view. To control the view, pass the value back to `view`. */
    onViewChange?: (view: View) => void;
    /** Called when the features of `interactiveLayers` under the pointer change, with `{point, lngLat, features}` (the top feature first). The position is that of the pointer. After the pointer leaves the map, `features` is `[]` and the position is the last one over the map. */
    onHover?: (event: MapPointer) => void;
    /** Called when the style and the first tiles have loaded. */
    onLoad?: () => void;
    /** Called each time the camera is still and nothing loads. */
    onIdle?: () => void;
    /** Called with each error of the map. Without it, the map writes each error to the console. */
    onError?: (error: Error, info: MapErrorInfo) => void;
    /**
     * The first view rendered on a server, as HTML: `html` of the result of `renderFirstView` from `@map-jr/map-jr-gl/server`. The
     * page shows it until the map has rendered. Read only on the first render.
     */
    firstView?: string;
    /** A CSS class to add to the element, after the class `map-jr-react`. */
    className?: string;
    /** The CSS style of the element, merged over `{position: 'relative', width: '100%', height: '100%'}`. */
    style?: CSSProperties;
    /** Content over the map, and `MapOverlay` elements. */
    children?: ReactNode;
}
/**
 * Returns the map of the `MapJr` that the component is in.
 * @returns The map, or `null` until the map has started.
 */
export declare const useMap: () => MapInstance | null;
/**
 * Returns a part of the state of the map, and renders the component again when that part changes:
 * `const zoom = useMapState(s => s.view.zoom)`.
 * @param select A function that returns a part of the state. It can return a new plain object or array, such as `s => ({zoom: s.view.zoom, pitch: s.view.pitch})`: the hook compares the result with the last one, one level deep, and keeps the last one when each member is identical.
 * @param map The map to read. Without it, the map of the `MapJr` that the component is in.
 * @returns The part of the state, or `undefined` until the map has started.
 */
export declare function useMapState<T>(select: (state: MapState) => T, map?: MapInstance | null): T | undefined;
/** The map as a component. It fills its parent element, so give the parent a height. A ref receives the map (`MapInstance`). */
export declare const MapJr: import("react").ForwardRefExoticComponent<MapJrProps & import("react").RefAttributes<MapInstance | null>>;
/**
 * Places its React content at a position of the map, as a marker or a popup, inside `MapJr`. The props are the
 * options of `overlay` (`OverlayOptions`). For many points, a symbol layer in the prop `layers` renders much faster.
 */
export declare function MapOverlay({ children, color, ...options }: OverlayOptions & {
    children?: ReactNode; /** The color of the default pin, a CSS color. A `MapOverlay` with no children shows the default pin (`defaultPin` of the main API), and `color` has an effect only then. @default `'#3fb1ce'` */
    color?: string;
}): import("react").ReactPortal | null;
/** The props of `MapImage`. `P` has the names of the parameters. */
export interface MapImageProps<P extends string = never> {
    /** The name of the image, for `icon-image` of a style layer. */
    name: string;
    /** The names of the parameters of the image. The function in `children` receives a value for each one. */
    params?: readonly P[];
    /** The URL of an image, in place of an SVG in `children`. */
    src?: string;
    /** The width in CSS pixels. Without it, an SVG has the width of its `viewBox`, or else of its `width` attribute, and another image has its own width. */
    width?: number;
    /** The height in CSS pixels. Without it, an SVG has the height of its `viewBox`, or else of its `height` attribute, and another image has its own height. */
    height?: number;
    /**
     * The number of image pixels for one CSS pixel, for example 2 for an image "@2x".
     * @default 1
     */
    pixelRatio?: number;
    /** An `<svg>` element, or a function that receives the parameters and returns one. */
    children?: ReactNode | ((params: Record<P, string>) => ReactNode);
}
/**
 * An image for the style layers of the map, for the inside of `MapJr`. The SVG is the content:
 * `<MapImage name="pin" params={['color']}>{({color}) => <svg viewBox="0 0 24 31"><path fill={color} d="..."/></svg>}</MapImage>`.
 * A layer uses the image with `'icon-image': 'pin'`. A parameter gets its value for each feature of the layer: from the
 * property of the feature with that name, or from `params` of the `image` expression of the layer. React renders the SVG
 * one time, not one time for each feature. `<MapImage name="photo" src="/photo.png" />` is an image from a URL.
 */
export declare function MapImage<const P extends string = never>({ name, params, src, width, height, pixelRatio, children }: MapImageProps<P>): import("react").ReactPortal | null;
export type { MapInstance, MapPointer, MapDescription, MapState, OverlayOptions, View };
