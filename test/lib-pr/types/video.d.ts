/** Sends the frames of a drawable to the engine, one at a time: a frame waits while the one before is still being copied. */
export declare function framePump(from: () => CanvasImageSource | undefined, send: (frame: ImageBitmap) => void): {
    frame: () => void;
    stop(): void;
};
/**
 * Plays a video source as MapLibre GL JS does: muted, in a loop, from the first of `urls` that the browser can play.
 * Each new frame of the video goes to `send`. `fail` gets an error when none of the URLs loads.
 */
export declare function playVideo(id: string, urls: string[], send: (frame: ImageBitmap) => void, fail: (error: Error) => void): {
    el: HTMLVideoElement;
    /** Sends the frame that the video shows now: a new engine has no picture yet. */
    frame: () => void;
    playing: () => boolean;
    play(): void;
    pause(): void;
    stop(): void;
};
/**
 * Copies a canvas source as MapLibre GL JS does: once at the start, and in each frame of the page while it plays.
 * With `animate` (the default) it plays from the start. A pause copies the canvas one more time.
 */
export declare function playCanvas(id: string, canvas: HTMLCanvasElement, animate: boolean, send: (frame: ImageBitmap) => void, fail: (error: Error) => void): {
    el: HTMLCanvasElement;
    frame: () => void;
    playing: () => boolean;
    play: () => void;
    pause(): void;
    stop(): void;
};
/** The players of the video and canvas sources of one map, by source id. */
export declare class Videos {
    private sources;
    private base;
    private send;
    private fail;
    private edit;
    private players;
    constructor(sources: () => Record<string, any>, base: () => string, send: (source: string, frame: ImageBitmap) => void, fail: (error: Error) => void, edit: (fn: () => void) => unknown);
    /**
     * Starts a player for each new video or canvas source, and stops the players of the sources that are gone, or that
     * have other URLs or another canvas.
     */
    sync(): void;
    /** Sends the frame of each source again: a new engine has no picture yet. */
    frame(): void;
    /** A video plays, or a canvas is copied in each frame: as in MapLibre GL JS, the map is not `loaded()` and does not fire `idle`. */
    playing(): boolean;
    /** `getSource(id)` of a video or canvas source, with the methods of MapLibre GL JS. */
    source(id: string, spec: any): any;
}
