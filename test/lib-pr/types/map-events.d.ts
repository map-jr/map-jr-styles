/**
 * The events of `listen` that the Vue component (src/vue.ts) and the element `<map-jr>` (src/element.ts) pass on as
 * they are. `click`, `load`, `idle` and `error` are not in the list: the component and the element give them a value
 * of their own.
 */
import type { MapEvents } from './host.ts';
export type Forwarded = Exclude<keyof MapEvents, 'click' | 'load' | 'idle' | 'error'>;
export declare const FORWARDED: readonly ["render", "resize", "remove", "style.load", "webglcontextlost", "webglcontextrestored", "movestart", "move", "moveend", "zoomstart", "zoom", "zoomend", "rotatestart", "rotate", "rotateend", "pitchstart", "pitch", "pitchend", "rollstart", "roll", "rollend", "dragstart", "drag", "dragend", "dblclick", "contextmenu", "mousedown", "mousemove", "mouseup", "mouseover", "mouseout", "touchstart", "touchmove", "touchend", "touchcancel", "styledata", "sourcedata", "data", "styledataloading", "sourcedataloading", "dataloading", "wheel", "boxzoomstart", "boxzoomcancel", "boxzoomend", "stats", "styleimagemissing", "terrain", "projectiontransition", "geolocate"];
