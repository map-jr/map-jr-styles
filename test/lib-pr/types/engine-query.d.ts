import { type CompiledLayer } from './style.ts';
import { type QueriedFeature } from './query.ts';
import type { Command } from './engine.ts';
export * from './query.ts';
/** The features that the given style layers draw in a rectangle of the screen, from the tiles of the present zoom. */
export declare function queryRendered(this: any, c: Extract<Command, {
    type: 'queryRendered';
}>): Promise<QueriedFeature[]>;
export declare function queryFeatures(this: any, c: Extract<Command, {
    type: 'query';
}>): Promise<QueriedFeature[]>;
/**
 * How far from the point of a feature the icons of a symbol layer can reach on the screen: to the left, up, to the
 * right and down, in pixels (left and up are negative). It is found from the images that the tiles of the layer use
 * now, and it is the reach of the largest one in each direction: a question asks the tiles with it, and tests each
 * feature that comes back with its own icon. Null: the tiles have no icon of the layer.
 */
export declare function iconReach(this: any, L: CompiledLayer): [number, number, number, number] | null;
