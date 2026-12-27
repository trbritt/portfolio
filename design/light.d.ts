/** Types for design/light.js, for the sites that import it from TypeScript. */

/** A ramp of colours in linear Display P3, from no light to the heart of it. */
export type Ramp = number[][];

export type LightData = {
  lattice: {
    cell: { wide: number; narrow: number };
    [key: string]: unknown;
  };
  light: { line: Record<string, Record<string, Ramp>> };
};

export type DisplayState = { room: boolean; lit: boolean; gamut: 'P3' | 'sRGB'; mode: 'hdr' | 'p3' | 'srgb' | 'paper' };

export type Surface = {
  canvas: HTMLCanvasElement;
  backend: 'pending' | 'gpu' | '2d';
  ready: Promise<Surface>;
  draw(): void;
  destroy(): void;
};

export type LatticeOptions = {
  /** The element whose pointer events move the light. Defaults to the host. */
  zone?: HTMLElement;
  /** A cell's width in CSS pixels. */
  cell: () => number;
  /** Position of one cell's centre, as a fraction of the host's size. */
  anchor?: [number, number] | (() => [number, number]);
  /** Drop cells that the host's left edge would cut. */
  ragged?: boolean | (() => boolean);
  /** Play idle waves. Defaults to true. */
  waves?: boolean;
};

export type Light = {
  kit: LightData;
  hasHeadroom(): boolean;
  announce(): void;
  lattice(host: HTMLElement, options: LatticeOptions): Surface;
  /** The hero lattice, lit by the pointer anywhere over the enclosing `.hero-stage`. */
  opening(host: HTMLElement): Surface;
  onChange(listener: (state: DisplayState) => void): () => void;
  setExposure(stops: number): void;
  setLightOff(off: boolean): void;
};

export function createLight(kit: LightData, options?: { root?: HTMLElement; query?: URLSearchParams }): Light;
/** The page's light instance, created once from design/light-data.json. */
export function getLight(): Promise<Light>;
