/** What the hero hands a figure every frame. yaw: -1 (cursor far left) to 1; pitch: -1 (down) to 1 (up); back: 0..1 turn-around pulse; s: 0..1 visibility. */
export type FigureState = {s: number; yaw: number; pitch: number; back: number; t: number};

/** A figure draws itself into the hero's 2D canvas (bw x bh, aspect 1100:1080, feet on the bottom edge). */
export type Figure = {
  load: () => Promise<void>;
  draw: (ctx: CanvasRenderingContext2D, bw: number, bh: number, st: FigureState) => void;
};

export const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
