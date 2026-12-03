/**
 * The encoding of the elevation of a `raster-dem` source: `'terrarium'`, `'mapbox'`, or for `encoding: 'custom'` the
 * factors of red, green and blue and the shift (`redFactor`, `greenFactor`, `blueFactor`, `baseShift`).
 */
export type DemEncoding = string | number[];
/** The factors of red, green and blue (0 to 255) and the shift that give the elevation in meters, for the shaders. */
export declare const demUnpack: (encoding: DemEncoding) => number[];
/** Decodes one elevation sample from RGBA pixels. */
export declare function decodeElevation(d: ArrayLike<number>, i: number, encoding: DemEncoding): number;
/** Bilinear elevation lookup at fractional tile position (u, v in 0..1) in decoded elevation-tile pixels. */
export declare function sampleElevation(pixels: ArrayLike<number>, width: number, height: number, u: number, v: number, encoding: DemEncoding): number;
