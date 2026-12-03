import type { Map } from './map.ts';
import type { MapInstance } from './host.ts';
import { type Control } from './controls.ts';
/**
 * A button that switches the color scheme of a map of the main API between light and dark (#541). It
 * shows the scheme that the map has: a sun for light and a moon for dark. A click changes `colorScheme` of the
 * description with `patch` and calls `onColorSchemeChange` of the description, so that an application with a
 * framework can keep the value. When the description follows the system (`'auto'`), a click sets the opposite of
 * the system, and a later click that lands on the scheme of the system sets `'auto'` again. Otherwise a click
 * flips between `'light'` and `'dark'`.
 */
export declare class ColorSchemeControl implements Control {
    private instance?;
    private el?;
    private stop?;
    /** The description has had `'auto'`: a click that lands on the scheme of the system goes back to `'auto'`. */
    private followed;
    constructor(instance?: (() => MapInstance) | undefined);
    onAdd(map: Map): HTMLElement;
    onRemove(): void;
}
