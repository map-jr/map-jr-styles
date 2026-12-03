import type { Map } from './map.ts';
/**
 * The `hash` option of the map, as in MapLibre: a movement of the map writes the camera into the fragment of the URL,
 * and a change of the fragment moves the map. Returns a function that stops it.
 * (The map loads this file only when the option is used.)
 */
export declare function watchHash(map: Map, key: true | string, early?: boolean, apply?: boolean): () => void;
