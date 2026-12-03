/**
 * Text shaping and the glyph atlas.
 *
 * Glyphs are rasterized from local fonts with Canvas2D and converted to signed distance fields, one grapheme at a
 * time, so layout (advances, wrapping, collision boxes) is computed by our own code and behaves the same in every
 * browser. Scripts that need contextual shaping or bidi reordering (Arabic, Hebrew, Indic, Thai, ...) are rasterized
 * a whole line at a time instead, letting the browser's own shaper do the work.
 */
/** How far below the middle of a line the baseline is, in ems. The value puts text where MapLibre draws it. */
export declare const BASELINE = 0.38;
export declare const EM = 24;
export { DEFAULT_FONT } from './resolve.ts';
export declare const SDF_BUFFER = 4;
export declare const SDF_RADIUS = 8;
export interface Glyph {
    x: number;
    y: number;
    w: number;
    h: number;
    left: number;
    top: number;
    advance: number;
    /** An image in the text rather than a character: its name and height (in the same units as `advance`, which is its width). */
    image?: string;
    imageHeight?: number;
    /** Rich text: the size of this glyph relative to the text size, and its own color. */
    scale?: number;
    color?: number[];
    /** Rich text: "vertical-align" as in MapLibre (top 0, center 0.5, bottom 1), and the shift down that it gives in the line. */
    align?: number;
    dy?: number;
}
/** Images that can appear inside text: their size in pixels, or undefined while one is not available yet. */
export type ImageSizes = (name: string) => {
    width: number;
    height: number;
    pixelRatio: number;
} | undefined;
interface TextStyle {
    scale: number;
    font?: string;
    color?: number[];
    align?: number;
}
export interface ShapedLine {
    text: string;
    width: number;
    glyphs?: Glyph[];
    /** The line split into the units that are positioned individually, with each one's advance. */
    chars: string[];
    advances: number[];
    /** Rich text: the largest glyph scale in the line. The line is that much taller. Absent for plain text. */
    scale?: number;
    /** The distance from the top of the text to the top of the text of this line (below the excess of a tall image). Absent for plain text, where lines are equal. */
    top?: number;
}
/** All measurements are in pixels at a font size of EM. */
export interface Shaped {
    lines: ShapedLine[];
    width: number;
    height: number;
    lineHeight: number; /** A glyph file of the text is on its way: the text is not drawn yet. */
    wait?: boolean; /** The names of the images inside the text, by placeholder character from U+E100. */
    images?: string[];
    /**
     * Vertical text (`text-writing-mode`): each line is a column, and the columns go from right to left. For each glyph
     * of a line: where it starts down the column, from the top of the text, and whether it stands upright (an ideograph)
     * or lies on its side (whitespace, Arabic). `width` and `height` are those of the columns on the screen.
     */
    columns?: {
        at: number[];
        up: boolean[];
    }[];
}
/** The middle of line `i`, from the middle of the text. Lines of rich text can have different heights. */
export declare function lineMiddle(shaped: Shaped, i: number): number;
export interface Shaper {
    /** A number that changes when the shaper has new glyphs or images, so that text shaped before can come out different. */
    generation?: number;
    shape(text: string, font: string, maxWidthEm: number, spacingEm: number, lineHeightEm?: number, sizePx?: number): Shaped;
    /** The text in vertical writing (see `Shaped.columns`), or null when it has no character that stands upright in a column. */
    vertical?(text: string, font: string, maxWidthEm: number, spacingEm: number, lineHeightEm?: number, sizePx?: number): Shaped | null;
}
export declare function graphemes(s: string): string[];
/** Whether text can be written vertically: it has a character that stands upright in a column (`allowsVerticalWritingMode`). */
export declare const verticalText: (text: string) => boolean;
/**
 * The most characters of a label (#2732). Breaking a paragraph into lines takes time that grows with the square of its
 * words, and a word of CJK text is one character, so a text of 10,000 characters takes about 240 ms. No real label
 * comes near 1000 characters: the longest place name (the full name of Bangkok) has 168.
 */
export declare const MAX_TEXT = 1000;
/**
 * The first `MAX_TEXT` characters of the text. An image in the text (`\uE000name\uE001`) counts as one character and the
 * mark of a style section (`\uE002...\uE003`) as none; neither is cut, and neither is the pair of a surrogate.
 */
export declare function capText(text: string): string;
declare abstract class BaseShaper implements Shaper {
    private cache;
    generation: number;
    protected abstract line(text: string, font: string, spacing: number): ShapedLine;
    /** Set by whoever can supply images, to allow them inside text. */
    images?: ImageSizes;
    /** Images in the text being shaped, by placeholder character, and how many text units one image pixel is. */
    protected inline: string[];
    protected imageScale: number;
    protected missingImage: boolean;
    /** A glyph of the text in work waits for its glyph file (see `GlyphAtlas`). */
    protected waiting: boolean;
    /** Rich text: the styles in the text being shaped, by style character. */
    protected styles: TextStyle[];
    shape(text: string, font: string, maxWidthEm: number, spacingEm: number, lineHeightEm?: number, sizePx?: number): Shaped;
    private columns;
    /** Vertical text is being shaped, and its first letter is of a script that is written from right to left. */
    protected upright: boolean;
    protected rtl: boolean;
    vertical(text: string, font: string, maxWidthEm: number, spacingEm: number, lineHeightEm?: number, sizePx?: number): Shaped | null;
    /** Puts a style character before each character of the styled sections, so that a part of the text keeps its styles. */
    private markStyles;
    /** The style named by a style character, or undefined for another character. */
    protected styleOf(part: string): TextStyle | undefined;
    /** Makes the glyphs of a line from its characters: the shared code of the shapers for rich text. */
    protected styled(parts: string[], glyph: (part: string, font?: string) => Glyph): {
        glyphs: Glyph[];
        chars: string[];
    };
    /** The stand-in glyph for an image placeholder character, or null for an ordinary character. */
    protected imageGlyph(part: string): Glyph | null;
    reset(): void;
}
/** Server-side shaper: no font access, so widths are estimated. Good enough for collision; the browser draws the actual text. */
export declare class EstimateShaper extends BaseShaper {
    protected line(text: string, font: string, spacing: number): ShapedLine;
}
/** Single-channel SDF atlas with shelf packing. Works on the main thread and in workers (OffscreenCanvas). */
export declare class GlyphAtlas extends BaseShaper {
    private family;
    readonly width = 2048;
    /** Starts at 128 rows (256 KB) and doubles up to 2048 rows (4 MB) as glyphs arrive (#27). */
    height: number;
    data: Uint8Array<ArrayBuffer>;
    /** Bumped whenever glyphs are added, so the renderer knows to bring its texture up to date. */
    version: number;
    /**
     * The places of the glyphs from glyph files that the renderer has not sent yet, as [x, y, w, h] in `data`
     * (neighbors on one shelf share one). `data` has only these glyphs: the renderer computes the distance fields of
     * glyphs drawn with the canvas itself, into its texture (see `drawn`). After a reset, it sends all of `data`.
     */
    dirty: number[][];
    /**
     * Glyphs drawn on the canvas (`canvas`) that wait for the renderer, each [x, y] on the canvas then [x, y, w, h] in
     * the atlas. Nothing reads the pixels of the canvas back: in Firefox, `getImageData` in a worker waits until the
     * page thread is free (#1841). The renderer uploads the canvas into a texture and computes the distance field
     * of each glyph on the GPU, then calls `drawnSent`.
     */
    drawn: number[][];
    /** Called when the canvas is full: the renderer takes the glyphs that wait (`drawn`) so that the canvas can be used again. */
    flush?: () => void;
    /** How many times the atlas has been emptied. Shaped text from before a reset points at stale positions. */
    resets: number;
    private glyphs;
    /** Called when the atlas had to be emptied, invalidating any shaped text held elsewhere. */
    onReset?: () => void;
    private ctx;
    private penX;
    private penY;
    private shelf;
    /** The shelf packing of the canvas, as of the atlas: the glyphs that wait for the renderer. */
    private canvasX;
    private canvasY;
    private canvasShelf;
    /** The canvas that glyphs are drawn on, and the number of its rows that glyphs use. */
    get canvas(): HTMLCanvasElement | OffscreenCanvas;
    get canvasRows(): number;
    constructor(family: string);
    /** The canvas is as wide as the atlas, so that any glyph fits, and 128 rows high (1 MB), or as high as the highest glyph. */
    private newContext;
    /** The renderer has taken the glyphs that waited: the canvas is free again. */
    drawnSent(): void;
    protected line(text: string, font: string, spacing: number): ShapedLine;
    /** Label fonts arrive as "style weight|family|font stack" (see `fontKey`); each family of the stack is tried in order before the map default. */
    private css;
    /**
     * Looks up the fonts of the style (values of `text-font`) before the first labels need them. The first use of a
     * font family can take half a second, while the browser looks for the font and its fallback, and the first label
     * placement would wait for it. One font is looked up in each task, so that the messages of the tiles go between.
     * Nothing is drawn: what the labels look like does not change. A style with glyph files needs no lookup; its first
     * glyph files are requested here instead.
     */
    warm(fonts: unknown[]): void;
    private warmed;
    /** The number of times that web fonts were loaded (see `css`). */
    private fontsRev;
    /** Forgets every glyph, e.g. after a web font finishes loading and text must be redrawn with it. */
    clear(fontsChanged?: boolean): void;
    /**
     * The glyphs of the style (`glyphs`: a URL with `{fontstack}` and `{range}`), as MapLibre uses them. A file has the
     * glyphs of 256 characters of one font stack, each as a distance field of the same kind as this atlas has, with
     * its measures. Text is then the same on each device, and its widths are those of MapLibre. A character that the
     * files do not have (most ideographs, emoji) and text that the browser must shape are drawn with the canvas.
     */
    glyphsURL?: string;
    /** Gives the atlas another URL for the glyph files: the files of the URL before are forgotten. */
    setGlyphs(url?: string): void;
    fetchGlyphs?: (url: string) => Promise<Response>;
    /** Called when a glyph file has arrived: text that waited for it can be shaped now. */
    onGlyphs?: () => void;
    /** Called when the request of a glyph file fails: once for each file, at its first failure. */
    onGlyphsError?: (err: Error) => void;
    /** How many glyph files are on their way. */
    loading: number;
    /** By font stack and range: the glyphs of a file by character, 0 while it is on its way, null when there is none. */
    private ranges;
    /** The glyph file of a font stack and range: requested when it is not known yet (0 while it is on its way). */
    private file;
    /**
     * Requests a glyph file. A file that is not a glyph file, or that does not arrive, is the same as no file: the text
     * then uses the canvas, and the count of files on their way goes down in each case, or the map is never idle. A
     * failed request is reported once, and a request that can succeed later (no network, an HTTP status 5xx) is made
     * again after 0.5 s, 1 s and 2 s, and then every 15 s, up to GLYPH_RETRIES times, in the background: the map stays
     * idle, and the text keeps the canvas until a request brings the file (#2951).
     */
    private load;
    private fromFile;
    /** Finds the place of a glyph in the atlas. With `sdf` (a glyph from a file), its distance field goes into `data`. */
    private pack;
    /** Finds a place on the canvas for a glyph of w × h pixels; the renderer takes the glyphs on it first when it is full. */
    private place;
    private glyph;
}
/** Reads a glyph file: for each glyph a record of its fields by number (1 id, 3 width, 4 height, 5 left, 6 top, 7 advance) and its bitmap. */
export declare function readGlyphs(bytes: Uint8Array): Map<number, {
    [field: number]: number;
    bitmap?: Uint8Array;
}>;
