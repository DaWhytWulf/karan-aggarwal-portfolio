import {asset} from '../lib/asset';
import type {Figure} from './types';
import {loadImage} from './types';

/**
 * The flat sticker with live eyes. The sticker never moves: its irises were lifted out and the eyes underneath repainted
 * white, so the irises can slide inside the eye openings toward the cursor (yaw, pitch from the hero). A mask keeps them
 * under the lids, a soft shadow sits on top, and every few seconds the lids close for a blink.
 */
type EyeMeta = {cx: number; cy: number; r: number; sr: number; rx: number};
type Meta = {w: number; h: number; strip: [number, number, number, number]; atlas: number; eyes: EyeMeta[]};

export const EYES_ASPECT = 962 / 1400;

export function eyesFigure(): Figure {
  let base: HTMLImageElement;
  let mask: HTMLImageElement;
  let shade: HTMLImageElement;
  let iris: HTMLImageElement;
  let meta: Meta;
  let eyeCv: HTMLCanvasElement | null = null;
  let blinkAt = 2.5;
  let blinkT0 = -10;
  return {
    load: async () => {
      [base, mask, shade, iris] = await Promise.all(['sticker-base.webp', 'eye-mask.png', 'eye-shade.png', 'eye-iris.png'].map((f) => loadImage(asset(`sticker/${f}`))));
      meta = await (await fetch(asset('sticker/sticker-eyes.json'))).json();
      eyeCv = document.createElement('canvas');
      eyeCv.width = meta.strip[2];
      eyeCv.height = meta.strip[3];
    },
    draw: (ctx, bw, bh, {s, yaw, pitch, t}) => {
      if (!eyeCv) return;
      const [sx, sy, sw, sh] = meta.strip;
      const ec = eyeCv.getContext('2d')!;
      if (t > blinkAt) {
        blinkT0 = t;
        blinkAt = t + 2.6 + Math.random() * 3.8;
      }
      const bt = (t - blinkT0) / 0.16;
      ec.clearRect(0, 0, sw, sh);
      meta.eyes.forEach((e, i) => {
        const a = meta.atlas;
        ec.drawImage(iris, i * a, 0, a, a, e.cx + yaw * e.rx * 0.92 - a / 2 - sx, e.cy - pitch * 5.2 - a / 2 - sy, a, a);
      });
      ec.globalCompositeOperation = 'destination-in';
      ec.drawImage(mask, 0, 0);
      ec.globalCompositeOperation = 'source-over';
      ec.drawImage(shade, 0, 0);
      if (bt >= 0 && bt < 1) {
        const lid = Math.sin(bt * Math.PI);
        ec.save();
        ec.globalCompositeOperation = 'source-atop';
        meta.eyes.forEach((e) => {
          const top = e.cy - 30 - sy;
          const h = 52 * lid;
          ec.fillStyle = 'rgb(214,150,104)';
          ec.fillRect(e.cx - 60 - sx, top, 120, h);
          ec.fillStyle = 'rgba(50,26,18,0.9)';
          ec.fillRect(e.cx - 60 - sx, top + h - 1.5, 120, 2.5);
        });
        ec.restore();
      }
      const k = Math.min(bw / meta.w, bh / meta.h);
      const ox = (bw - meta.w * k) / 2;
      const oy = bh - meta.h * k;
      ctx.globalAlpha = s;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(base, ox, oy, meta.w * k, meta.h * k);
      ctx.drawImage(eyeCv, ox + sx * k, oy + sy * k, sw * k, sh * k);
      ctx.globalAlpha = 1;
    },
  };
}
