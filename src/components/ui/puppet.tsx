import {useEffect, useRef, useState} from 'react';
import {asset} from '../../lib/asset';
import {useReducedMotion} from '../../hooks/useReducedMotion';

/**
 * The flat sticker with live eyes. The sticker itself never moves: its irises were lifted out into small sprites and the eyes
 * underneath repainted as plain white, so the sprites can slide inside the eye openings toward the cursor. A mask keeps them
 * under the lids and a soft shadow sits on top, so they read as part of the drawing. A quick spring gives the glance a snap,
 * and the eyes wander on their own and blink when nobody is moving the cursor.
 */

type EyeMeta = {cx: number; cy: number; r: number; sr: number; rx: number};
type Meta = {w: number; h: number; strip: [number, number, number, number]; atlas: number; eyes: EyeMeta[]};

function load(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });
}

const SKIN = 'rgb(214,150,104)';

export function PuppetScene({className}: {className?: string}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const el = wrap.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext('2d');
    if (!ctx) {
      setFallback(true);
      return;
    }
    let dead = false;
    let raf = 0;
    let visible = false;
    let cleanup = () => {};

    const gate = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return;
        gate.disconnect();
        Promise.all([
          load(asset('sticker/sticker-base.webp')),
          load(asset('sticker/eye-mask.png')),
          load(asset('sticker/eye-shade.png')),
          load(asset('sticker/eye-iris.png')),
          fetch(asset('sticker/sticker-eyes.json')).then((r) => r.json() as Promise<Meta>),
        ])
          .then(([base, mask, shade, iris, meta]) => {
            if (dead) return;
            const [sx, sy, sw, sh] = meta.strip;
            const eyeCv = document.createElement('canvas');
            eyeCv.width = sw;
            eyeCv.height = sh;
            const ec = eyeCv.getContext('2d')!;

            // geometry of the box: fit the sticker, centred
            let W = 1;
            let H = 1;
            let k = 1;
            let ox = 0;
            let oy = 0;
            let dpr = 1;
            const size = () => {
              dpr = Math.min(window.devicePixelRatio || 1, 2);
              W = el.clientWidth;
              H = el.clientHeight;
              cv.width = Math.max(1, Math.round(W * dpr));
              cv.height = Math.max(1, Math.round(H * dpr));
              k = Math.min(W / meta.w, H / meta.h) * 0.98;
              ox = (W - meta.w * k) / 2;
              oy = (H - meta.h * k) / 2;
            };
            size();
            const ro = new ResizeObserver(() => {
              size();
              draw(performance.now());
            });
            ro.observe(el);

            const gaze = {x: 0, y: 0, vx: 0, vy: 0};
            const tgt = {x: 0, y: 0};
            let hover = false;
            let lastMove = -1e9;
            let last = 0;
            let blinkAt = performance.now() + 2500;
            let blinkT = -1;
            let wander = 0;
            let wx = 0;
            let wy = 0;

            // the cursor's direction from the face, as eye travel (-1..1)
            const aim = (cx: number, cy: number) => {
              const r = el.getBoundingClientRect();
              const fx = r.left + ox + ((meta.eyes[0].cx + meta.eyes[1].cx) / 2) * k;
              const fy = r.top + oy + meta.eyes[0].cy * k;
              let gx = (cx - fx) / (Math.max(r.width, 320) * 0.5);
              let gy = (cy - fy) / (Math.max(r.height, 320) * 0.45);
              const len = Math.hypot(gx, gy);
              if (len > 1) {
                gx /= len;
                gy /= len;
              }
              tgt.x = gx;
              tgt.y = gy;
            };
            const onMove = (e: PointerEvent) => {
              hover = true;
              lastMove = performance.now();
              aim(e.clientX, e.clientY);
            };
            const onLeave = () => {
              hover = false;
              lastMove = performance.now();
            };
            if (!reduced) {
              window.addEventListener('pointermove', onMove, {passive: true});
              window.addEventListener('pointerdown', onMove, {passive: true});
              document.documentElement.addEventListener('pointerleave', onLeave);
            }

            const draw = (now: number) => {
              const dt = last ? Math.min(0.033, (now - last) / 1000) : 0.016;
              last = now;

              if (!reduced) {
                // idle: glance about now and then
                if (!hover || now - lastMove > 2400) {
                  if (now > wander) {
                    wx = (Math.random() * 2 - 1) * 0.8;
                    wy = (Math.random() * 2 - 1) * 0.45;
                    wander = now + 900 + Math.random() * 2000;
                  }
                  tgt.x = wx;
                  tgt.y = wy;
                }
                // a fast, lightly damped spring: the eyes snap to a target and settle
                gaze.vx += ((tgt.x - gaze.x) * 420 - gaze.vx * 30) * dt;
                gaze.vy += ((tgt.y - gaze.y) * 420 - gaze.vy * 30) * dt;
                gaze.x += gaze.vx * dt;
                gaze.y += gaze.vy * dt;
                if (blinkT < 0 && now > blinkAt) blinkT = 0;
                if (blinkT >= 0) {
                  blinkT += dt / 0.16;
                  if (blinkT >= 1) {
                    blinkT = -1;
                    blinkAt = now + 2600 + Math.random() * 3800;
                  }
                }
              }

              // eyes layer, in the sticker's own pixels
              ec.clearRect(0, 0, sw, sh);
              meta.eyes.forEach((e, i) => {
                const a = meta.atlas;
                const dx = gaze.x * e.rx * 0.92;
                const dy = gaze.y * 5.2;
                ec.drawImage(iris, i * a, 0, a, a, e.cx + dx - a / 2 - sx, e.cy + dy - a / 2 - sy, a, a);
              });
              ec.globalCompositeOperation = 'destination-in';
              ec.drawImage(mask, 0, 0);
              ec.globalCompositeOperation = 'source-over';
              ec.drawImage(shade, 0, 0);
              if (blinkT >= 0) {
                // a lid dropping over the opening, painted only where the eye shows
                const lid = Math.sin(blinkT * Math.PI);
                ec.save();
                ec.globalCompositeOperation = 'source-atop';
                meta.eyes.forEach((e) => {
                  const top = e.cy - 30 - sy;
                  const h = 52 * lid;
                  ec.fillStyle = SKIN;
                  ec.fillRect(e.cx - 60 - sx, top, 120, h);
                  ec.fillStyle = 'rgba(50,26,18,0.9)';
                  ec.fillRect(e.cx - 60 - sx, top + h - 1.5, 120, 2.5);
                });
                ec.restore();
              }

              ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
              ctx.clearRect(0, 0, W, H);
              ctx.imageSmoothingQuality = 'high';
              ctx.drawImage(base, ox, oy, meta.w * k, meta.h * k);
              ctx.drawImage(eyeCv, ox + sx * k, oy + sy * k, sw * k, sh * k);
            };

            const loop = (now: number) => {
              if (dead || !visible) return;
              draw(now);
              raf = requestAnimationFrame(loop);
            };
            const io = new IntersectionObserver(([en]) => {
              visible = en.isIntersecting;
              if (visible) {
                last = 0;
                if (reduced) draw(performance.now());
                else raf = requestAnimationFrame(loop);
              } else cancelAnimationFrame(raf);
            });
            io.observe(el);
            draw(performance.now());

            cleanup = () => {
              io.disconnect();
              ro.disconnect();
              cancelAnimationFrame(raf);
              window.removeEventListener('pointermove', onMove);
              window.removeEventListener('pointerdown', onMove);
              document.documentElement.removeEventListener('pointerleave', onLeave);
            };
          })
          .catch(() => setFallback(true));
      },
      {rootMargin: '200% 0px'},
    );
    gate.observe(el);

    return () => {
      dead = true;
      gate.disconnect();
      cleanup();
    };
  }, [reduced]);

  return (
    <div ref={wrap} className={className}>
      {fallback ? (
        <img src={asset('sticker/puppet.webp')} alt="" className="mx-auto h-full max-w-full object-contain" />
      ) : (
        <canvas ref={canvas} aria-hidden="true" className="size-full" />
      )}
    </div>
  );
}
