/** The event methods of MapLibre's `Marker`, `Popup` and `GeolocateControl`: listeners on the object itself, not on the map. */
type Listener = (e: any) => void;
export declare class Evented {
    private listeners;
    /** Adds a listener and returns a `Subscription`, as in MapLibre GL JS: `unsubscribe()` removes that listener. */
    on(type: string, fn: Listener): {
        unsubscribe(): void;
    };
    off(type: string, fn: Listener): this;
    once(type: string, fn: Listener): this;
    fire(type: string, data?: Record<string, unknown>): this;
}
export {};
