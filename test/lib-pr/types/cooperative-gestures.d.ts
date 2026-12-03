import type { Map } from './map.ts';
/**
 * The option `cooperativeGestures` of the compat entry, as in MapLibre GL JS 6.17: the wheel zooms only with Ctrl
 * (⌘ on a Mac), one finger scrolls the page and two fingers move the map. A blocked gesture fires
 * `cooperativegestureprevented` and shows a hint over the map. Returns a function that removes the hint. (The compat entry sets `touch-action`, and it sets and clears `map.gate`.)
 * (The compat entry loads this file only when the option is on.)
 */
export declare function cooperate(map: Map): () => void;
