import {asset} from '../lib/asset';
import type {Figure} from './types';

/**
 * One continuous look-around take (192 frames, body still, head sweeping a full circle and back to the front) cut into
 * public/sticker/look/l_000..l_191.webp. Every frame has a known gaze direction (labels.json). The cursor is turned into a gaze
 * direction, the frame whose gaze matches best is found, and playback travels to it the short way round the loop, so the head
 * moves like one real motion instead of jumping between separate poses.
 */
const N = 192;

export function loopFigure(): Figure {
  const imgs: HTMLImageElement[] = [];
  let gaze: number[][] = [];
  let aspect = 0.76;
  let pos = 0; // float frame position on the loop
  let target = 0;
  let lastT = -1;
  const ok = (i: number) => imgs[i] && imgs[i].complete && imgs[i].naturalWidth > 0;
  return {
    load: async () => {
      const lab = await (await fetch(asset('sticker/look/labels.json'))).json();
      gaze = lab.gaze;
      aspect = lab.w / lab.h;
      for (let i = 0; i < N; i++) {
        const im = new Image();
        im.decoding = 'async';
        im.src = asset(`sticker/look/l_${String(i).padStart(3, '0')}.webp`);
        imgs.push(im);
      }
      await imgs[0].decode(); // the rest stream in behind it
    },
    draw: (ctx, bw, bh, {s, yaw, pitch, back, t}) => {
      if (!gaze.length) return;
      const dt = lastT < 0 ? 0 : Math.min(0.05, Math.max(0, t - lastT));
      lastT = t;
      // cursor to gaze: a unit-length vector, so the screen edge looks as far as the loop goes
      let gx = yaw, gy = pitch;
      if (back > 0 && back < 0.5) { gx = 0; gy = -0.9; } // a click makes him glance down
      const len = Math.hypot(gx, gy);
      if (len > 1) { gx /= len; gy /= len; }
      const cost = (i: number) => (gaze[i][0] - gx) ** 2 + (gaze[i][1] - gy) ** 2;
      let best = target, bc = cost(target) - 0.002; // hysteresis: only switch for a clearly better frame
      for (let i = 0; i < N; i++) if (ok(i) || i === 0) { const c = cost(i); if (c < bc) { bc = c; best = i; } }
      target = best;
      // travel the shorter way round the loop, fast when far, easing in near the target
      let d = target - pos;
      d -= Math.round(d / N) * N;
      const step = Math.min(Math.abs(d), Math.max(Math.abs(d) * 9, 12) * dt);
      pos = (pos + Math.sign(d) * step + N) % N;
      let f = Math.round(pos) % N;
      if (!ok(f)) { // frame not downloaded yet: use the nearest one that is
        for (let k = 1; k < N && !ok(f); k++) { const a = (f + k) % N, b = (f - k + N) % N; if (ok(a)) f = a; else if (ok(b)) f = b; }
      }
      if (!ok(f)) return;
      const dh = bh, dw = dh * aspect;
      ctx.globalAlpha = s;
      ctx.drawImage(imgs[f], (bw - dw) / 2, 0, dw, dh);
    },
  };
}
