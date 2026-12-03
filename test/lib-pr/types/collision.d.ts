/**
 * Screen-space boxes and circles in a coarse grid, for asking "does this overlap anything placed so far?". The circles
 * are those of text along a line, as in MapLibre GL JS's `GridIndex`.
 */
export declare class CollisionGrid {
    private cell;
    private cells;
    /** Five numbers for each entry: its bound, and the radius of a circle (0 for a box). */
    private boxes;
    constructor(cell?: number);
    private visit;
    /** Whether the box, or the circle at (`cx`, `cy`) with the radius `r` in that box, overlaps an entry. */
    hits(x0: number, y0: number, x1: number, y1: number, r?: number): boolean;
    /** Adds a box, or with `r` the circle of that radius in the box. */
    insert(x0: number, y0: number, x1: number, y1: number, r?: number): void;
}
