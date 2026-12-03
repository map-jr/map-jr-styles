/**
 * The places in the texture of images that are added at runtime (#27). Images go in rows. The place of an image that
 * the map no longer has goes to a free list, and later images of any size that fits take it. Free places that touch
 * along a whole edge become one, so cycles of images of different sizes do not cut the texture into small pieces.
 * Free places that share only part of an edge do not join, so after many replacements the texture can be mostly free
 * and still have no place for an image: the map then places its images again in a new `AtlasSpace` (`repack`).
 * Each place keeps one empty pixel to its right and below it, so that a filtered image does not read its neighbor.
 */
export declare class AtlasSpace {
    readonly size: number;
    private pen;
    /** Free places as [x, y, width, height], with the empty pixel included. */
    free: number[][];
    constructor(size: number);
    /** The corner of a place for an image of `w` by `h` pixels, or null when the texture has no place for it. */
    take(w: number, h: number): [number, number] | null;
    /** Gives back the place of an image of `w` by `h` pixels at `x`, `y`. */
    give(x: number, y: number, w: number, h: number): void;
    /**
     * Places images of the given sizes in this empty space, the tallest first. Returns the corner of each, in the
     * order given, or null when they do not all fit.
     */
    repack(sizes: [number, number][]): [number, number][] | null;
}
