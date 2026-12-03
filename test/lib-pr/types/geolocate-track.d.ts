import type { Map } from './map.ts';
/** What the tracker needs from the control. */
export interface TrackHost {
    fire(type: string): unknown;
    /** Checks `maxBounds` and fires `outofmaxbounds`, or `geolocate`. Returns false when the position is outside `maxBounds`. */
    found(p: GeolocationPosition): boolean;
    failed(err: {
        code: number;
        message: string;
    }): void;
    follow(p: GeolocationPosition): void;
}
/** Returns `click()` (one step of the button) and `remove()`. */
export declare function tracker(host: TrackHost, map: Map, b: HTMLButtonElement, positionOptions: PositionOptions | undefined, showDot: boolean, showCircle: boolean): {
    click(): void;
    remove(): void;
};
