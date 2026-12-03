export type LngLatInput = LngLat | [number, number] | {
    lng: number;
    lat: number;
} | {
    lon: number;
    lat: number;
};
export type LngLatBoundsInput = LngLatBounds | [LngLatInput, LngLatInput] | [number, number, number, number];
export declare class LngLat {
    lng: number;
    lat: number;
    constructor(lng: number, lat: number);
    /** The same position with the longitude between -180 and 180. */
    wrap(): LngLat;
    toArray(): [number, number];
    toString(): string;
    /** The distance to another position in meters, on a sphere. */
    distanceTo(other: LngLatInput): number;
    static convert(v: LngLatInput): LngLat;
}
export declare class LngLatBounds {
    private sw?;
    private ne?;
    constructor(sw?: LngLatInput | LngLatBoundsInput, ne?: LngLatInput);
    setSouthWest(sw: LngLatInput): this;
    setNorthEast(ne: LngLatInput): this;
    /** Makes the bounds larger so that they contain a position or other bounds. */
    extend(v: LngLatInput | LngLatBoundsInput): this;
    getSouthWest(): LngLat;
    getNorthEast(): LngLat;
    getNorthWest(): LngLat;
    getSouthEast(): LngLat;
    getWest(): number;
    getSouth(): number;
    getEast(): number;
    getNorth(): number;
    getCenter(): LngLat;
    isEmpty(): boolean;
    contains(v: LngLatInput): boolean;
    toArray(): [[number, number], [number, number]];
    toString(): string;
    static convert(v: LngLatBoundsInput): LngLatBounds;
    get west(): number;
    get south(): number;
    get east(): number;
    get north(): number;
}
