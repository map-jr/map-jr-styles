import type { Map } from './map.ts';
import type { MapInstance } from './host.ts';
import { type Control } from './controls.ts';
import type { StylesOptions } from './control-specs.ts';
/**
 * A button that opens a list of styles with a picture of each. A choice applies the style, the terrain and the global
 * state of the entry with one `patch`, so the camera stays, and calls `onStyleChange` with the entry. The pictures are made once the map is first idle, or at the first
 * click if that comes earlier; without `preview`, they show the view of the map and are made again when the map has
 * been idle for a while on a view that differs visibly, and when the list opens on such a view. Each picture is a square with the label below it; an entry without a picture, or whose
 * picture failed, shows a placeholder. The entries form one column, or one row when the column does not fit.
 */
export declare class StylesControl implements Control {
    private options;
    private instance?;
    private el?;
    private trigger?;
    private list?;
    private items;
    /** The entry and the scheme of each button: an entry with two forms has a button for each scheme. */
    private slots;
    private urls;
    private drawing?;
    /** The view of the pictures that were drawn or are being drawn; none after a drawing that stopped early. */
    private drawn?;
    /** The timer of the drawing that follows a new view of the map once the map is quiet. */
    private quiet?;
    /** The index of the entry of the last choice. */
    private chosen?;
    /** The values that the application had for the terrain and the names of global state that the entry of the last choice set. */
    private saved;
    private removed;
    /** The description has had `'auto'`: a form of the scheme of the system sets `'auto'` again, as in `colorScheme()`. */
    private followed;
    /** The hidden map of the picture that is being drawn, and the function that ends the wait for it. */
    private small?;
    private wake;
    private stops;
    /** The entries whose picture failed with a warning: each warns once. */
    private warned;
    /** Aborts the request of the style of the picture that is being drawn. */
    private abort?;
    /** Warns once for the entry that its picture was not drawn, with the reason and what to do. */
    private fail;
    constructor(options: StylesOptions, instance?: (() => MapInstance) | undefined);
    onAdd(map: Map): HTMLDivElement;
    /** Marks the button of the current style and the current scheme. */
    private pressed;
    private toggle;
    private open;
    private close;
    /** The entry that the description shows and that sets the most fields; a tie goes to the last choice. */
    private current;
    /**
     * The terrain and the global state of the application: the description without what the entry of the last choice
     * set, with the values that the application had before. When the description no longer shows that entry, the
     * application has set these fields since, and they are its own.
     */
    private own;
    /**
     * Sets the style, the terrain and the global state of the entry in one `patch`, so the camera stays. What the entry
     * before set goes back to the value of the application; the other names of `globalState` stay. `scheme`: the form
     * of an entry with two forms, which sets `colorScheme` too.
     */
    private choose;
    /** Whether `preview` gives the view of the pictures. */
    private fixed;
    /**
     * The view of the pictures: `preview`, or the view of the map with the zoom lowered so that a picture shows the area
     * of the shorter side of the map (#2822), but not below the minimum zoom of the map. The check for a new drawing
     * compares views of this kind, so the picture zoom is compared with the picture zoom.
     */
    private view;
    /**
     * Draws the pictures one after the other with one hidden map, unless they show the view already. `quiet`: the
     * drawing follows a new view while the map is idle, and it stops when the map moves.
     */
    private draw;
    /** `stop`: whether the drawing stops before the next picture. */
    private paint;
    private show;
    onRemove(): void;
}
