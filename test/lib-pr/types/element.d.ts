/**
 * The custom element `<map-jr>`: `import '@map-jr/map-jr-gl/element'` defines it, and the entry exports its class
 * `MapJrElement` to define it under another name.
 *
 * ```html
 * <script type="module" src="https://unpkg.com/@map-jr/map-jr-gl/dist/element.js"></script>
 * <map-jr map-style="https://styles.map-jr.org/1/elevation-zero.json" center="13.4,52.52" zoom="11" style="height:400px"></map-jr>
 * ```
 * A boolean attribute is on when it is there, whatever its value, as in HTML; a field that is on by default has an
 * attribute named `no-` and the field (`no-interactive`). The attributes and the properties of the element form one description. The element is the container of the map,
 * and the map applies changes before the next frame. The events are `CustomEvent`s named `map-` and the name of the
 * event of the Vue component, for example `map-click`. Each one bubbles, and the element dispatches it whenever the
 * map fires it, so a listener on the document receives it too, whenever it was added.
 */
import { type MapDescription, type MapInstance } from './host.ts';
type Field = Exclude<keyof MapDescription, 'style' | 'nonce' | 'onViewChange' | 'onClick' | 'onError' | 'onColorSchemeChange'> | 'mapStyle';
type Properties = {
    -readonly [K in keyof Pick<MapDescription, Exclude<Field, 'mapStyle'>>]?: MapDescription[K];
} & StyleProperty;
interface StyleProperty {
    /**
     * The `style` of the description: the URL of a style, a style object, or `{light, dark}`. The attribute `map-style` takes a URL.
     * A new value after the map exists changes the style of the map, as `update` does.
     */
    mapStyle?: MapDescription['style'];
}
declare const Base: typeof HTMLElement;
export declare class MapJrElement extends Base {
    static observedAttributes: string[];
    private props;
    private made;
    private stops;
    private moved;
    private queued;
    private firstProp;
    private first;
    private warned;
    constructor();
    /** The map (`MapInstance`), from the microtask after the element is in the page with a style until it is removed, or else `null`. */
    get map(): MapInstance | null;
    /** The state of the map as a store (`map.state`), or `null` while there is no map. */
    get state(): MapInstance['state'] | null;
    connectedCallback(): void;
    disconnectedCallback(): void;
    connectedMoveCallback(): void;
    attributeChangedCallback(name: string, before: string | null, after: string | null): void;
    /** One `update` for the changes of this task, one microtask later. */
    private changed;
    private flush;
    private start;
    private end;
    /** Dispatches `map-` and the name. Returns `false` when a listener called `preventDefault()` (only `map-error` can be canceled). */
    private emit;
    /** The fields of the view attributes that can be read. */
    private viewOfAttributes;
    /** The value of the attribute of a field, or `undefined` when the element has none or it cannot be read. */
    private attribute;
    /** The description from the attributes and the properties. A property wins over its attribute. */
    private description;
    /** (Development build) a warning of src/mistakes.ts, once for each element and text. */
    private warn;
}
export interface MapJrElement extends Properties {
}
declare global {
    interface HTMLElementTagNameMap {
        'map-jr': MapJrElement;
    }
}
export type { MapDescription, MapInstance };
