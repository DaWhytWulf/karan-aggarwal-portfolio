import {useEffect, useRef, useState} from 'react';
import {portrait} from '../content';
import {loopFigure} from '../figures/loop';
import type {Figure} from '../figures/types';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {asset} from '../lib/asset';

/**
 * Second hero: ~100k light points (raw WebGL2) gather into the shape of a 3D sticker portrait, then the dots
 * fade and the sticker itself takes over: a 192-frame look-around loop (public/sticker/look) played by the cursor, see
 * figures/loop.ts. A click makes him glance down. Without a pointer he looks around on his own. Depth for the dots is a blurred
 * copy of the sticker's alpha.
 */

const ASPECT = 1100 / 1080;

const VERT = `#version 300 es
in vec4 aData;   // u, v, depth, lum
in float aRnd;
uniform vec2 uRes;
uniform vec4 uRect;     // x, y, w, h in css px
uniform float uDpr, uTime, uAssemble, uHole, uRelR, uFade;
uniform vec2 uMouse, uLook, uRip;
uniform float uRipAge;
out float vA;
float h(float n){return fract(sin(n*91.345)*43758.5453);}
void main(){
  float depth = aData.z, lum = aData.w;
  vec2 target = uRect.xy + aData.xy * uRect.zw;
  target += vec2(uLook.x * depth * uRect.z * 0.045, uLook.y * depth * uRect.w * 0.03);
  // assemble from a scattered cloud
  float a = h(aRnd) * 6.2831;
  float far = 160.0 + h(aRnd + 3.0) * 520.0;
  vec2 start = target + vec2(cos(a), sin(a)) * far + vec2(0.0, 120.0);
  float p = clamp(uAssemble * 1.7 - h(aRnd + 7.0) * 0.7, 0.0, 1.0);
  p = p * p * (3.0 - 2.0 * p);
  vec2 pos = mix(start, target, p);
  pos += vec2(sin(uTime * 0.9 + aRnd * 40.0), cos(uTime * 0.8 + aRnd * 30.0)) * 0.7 * p;
  // hole around the cursor
  vec2 dv = pos - uMouse;
  float d = length(dv) + 0.001;
  float r = uHole * (1.0 + 0.1 * sin(atan(dv.y, dv.x) * 5.0 + uTime * 7.0));
  if (d < r) pos += dv / d * (r - d) * 1.15;
  // click ripple
  if (uRipAge < 2.2) {
    vec2 rv = pos - uRip; float rd = length(rv) + 0.001;
    float w = sin(rd * 0.05 - uRipAge * 13.0) * exp(-uRipAge * 2.4) * exp(-rd * 0.0035) * 16.0;
    pos += rv / rd * w;
  }
  float boost = smoothstep(uRelR, 0.0, d);
  vA = (0.28 + 0.72 * lum) * (1.0 + boost * 0.9) * smoothstep(0.0, 0.4, p) * uFade;
  gl_PointSize = (1.0 + lum * 1.1 + boost * 1.3) * uDpr;
  gl_Position = vec4(pos.x / uRes.x * 2.0 - 1.0, 1.0 - pos.y / uRes.y * 2.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision mediump float;
in float vA;
out vec4 o;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  if (dot(c, c) > 0.25) discard;
  float a = clamp(vA, 0.0, 1.0);
  o = vec4(vec3(0.91, 0.89, 0.85) * a, a);
}`;


function load(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });
}

const pixels = (im: HTMLImageElement) => {
  const c = document.createElement('canvas');
  c.width = im.naturalWidth;
  c.height = im.naturalHeight;
  const x = c.getContext('2d', {willReadFrequently: true})!;
  x.drawImage(im, 0, 0);
  return x.getImageData(0, 0, c.width, c.height);
};

function useClock() {
  const fmt = () => new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit'}).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 30000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export function HeroPortrait() {
  const [figure] = useState<Figure>(loopFigure);
  const sectionRef = useRef<HTMLElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stickerRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [fallback, setFallback] = useState(false);
  const time = useClock();

  useEffect(() => {
    const section = sectionRef.current!;
    const root = rootRef.current!;
    const canvas = canvasRef.current!;
    const sticker = stickerRef.current!;
    let dead = false;
    let raf = 0;
    let visible = false;
    let cleanup = () => {};

    // The GL context is made only when the portrait starts, so no idle context sits open from page load.
    const boot = () => {
      const gl = canvas.getContext('webgl2', {alpha: true, premultipliedAlpha: true, antialias: false});
      if (!gl) {
        setFallback(true);
        return;
      }
      const compile = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      return Promise.all([load(asset('sticker/dots.webp')), load(asset('sticker/depth.png')), figure.load()])
      .then(([pim, dim]) => {
        if (dead) return;
        const pd = pixels(pim);
        const dd = pixels(dim);
        const w = pd.width;
        const h = pd.height;

        // Stipple the portrait: brighter texels are likelier to become a point.
        const pts: number[] = [];
        let seed = 7;
        const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            const al = pd.data[i + 3];
            if (al < 40) continue;
            const lum = Math.pow((0.2126 * pd.data[i] + 0.7152 * pd.data[i + 1] + 0.0722 * pd.data[i + 2]) / 255, 0.85);
            const prob = (0.04 + 0.62 * Math.pow(lum, 1.4)) * (al / 255);
            if (rand() > prob) continue;
            pts.push((x + rand()) / w, (y + rand()) / h, dd.data[i] / 255, lum, rand() * 1000);
          }
        }
        const n = pts.length / 5;
        const buf = new Float32Array(pts);

        const prog = gl.createProgram()!;
        gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
        gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          setFallback(true);
          return;
        }
        gl.useProgram(prog);
        const vb = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vb);
        gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
        const aData = gl.getAttribLocation(prog, 'aData');
        const aRnd = gl.getAttribLocation(prog, 'aRnd');
        gl.enableVertexAttribArray(aData);
        gl.vertexAttribPointer(aData, 4, gl.FLOAT, false, 20, 0);
        gl.enableVertexAttribArray(aRnd);
        gl.vertexAttribPointer(aRnd, 1, gl.FLOAT, false, 20, 16);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        const U = (k: string) => gl.getUniformLocation(prog, k);
        const u = {res: U('uRes'), rect: U('uRect'), dpr: U('uDpr'), time: U('uTime'), asm: U('uAssemble'), fade: U('uFade'), hole: U('uHole'), relR: U('uRelR'), mouse: U('uMouse'), look: U('uLook'), rip: U('uRip'), ripAge: U('uRipAge')};

        let W = 1;
        let H = 1;
        let dpr = 1;
        let rect = [0, 0, 1, 1];
        const sctx = sticker.getContext('2d')!;
        const place = () => {
          const st = sticker.style;
          st.left = `${rect[0]}px`;
          st.top = `${rect[1]}px`;
          st.width = `${rect[2]}px`;
          st.height = `${rect[3]}px`;
          const bw = Math.round(rect[2] * dpr);
          const bh = Math.round(rect[3] * dpr);
          if (sticker.width !== bw || sticker.height !== bh) {
            sticker.width = bw;
            sticker.height = bh;
          }
        };
        const size = () => {
          dpr = Math.min(window.devicePixelRatio || 1, 2);
          W = root.clientWidth;
          H = root.clientHeight;
          canvas.width = Math.round(W * dpr);
          canvas.height = Math.round(H * dpr);
          gl.viewport(0, 0, canvas.width, canvas.height);
          // Wide screens: the name sits on the left, the face on the right, and
          // the name is sized to the space the portrait leaves, so they never meet.
          const wide = W / H >= 1.25;
          root.dataset.wide = String(wide);
          if (wide) {
            const ph = Math.min(H * 0.74, (W * 0.5) / ASPECT);
            const pw = ph * ASPECT;
            const x = W - pw - W * 0.05;
            rect = [x, H - ph - H * 0.1, pw, ph]; // top stays below the nav bar on any screen
            const room = x - W * 0.06 - W * 0.025;
            root.style.setProperty('--name-fs', `${Math.max(40, Math.min(room / 6.4, 272))}px`);
            place();
            return;
          }
          root.style.removeProperty('--name-fs');
          let ph = H * 0.72;
          let pw = ph * ASPECT;
          if (pw > W * 1.02) {
            pw = W * 1.02;
            ph = pw / ASPECT;
          }
          rect = [(W - pw) / 2, Math.min(H - ph - 56, (H * 0.22 + H - 56 - ph) / 2), pw, ph];
          place();
        };
        size();
        const ro = new ResizeObserver(() => {
          size();
          if (reduced) draw(performance.now());
        });
        ro.observe(root);

        // interaction state
        const mouse = {x: -9999, y: -9999, hover: false};
        const look = {x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0};
        let holeR = 0;
        let holeV = 0;
        const rip = {x: 0, y: 0, t0: -10};
        let last = 0;
        let s = reduced ? 1 : 0; // 0: dots only, 1: sticker only
        let lastMove = -1e9;
        let backT0 = -10;
        let glClear = false;

        const drawSticker = (t: number) => {
          const bw = sticker.width;
          const bh = sticker.height;
          sctx.setTransform(1, 0, 0, 1, 0, 0);
          sctx.clearRect(0, 0, bw, bh);
          if (s < 0.003) return;
          const bt = t - backT0;
          const back = bt < 1.8 ? Math.min(1, Math.sin((Math.PI * bt) / 1.8) * 1.6) : 0;
          const k = 0.94 + 0.06 * s;
          sctx.translate(bw / 2, bh);
          sctx.scale(k, k);
          sctx.translate(-bw / 2, -bh);
          figure.draw(sctx, bw, bh, {s, yaw: look.x, pitch: Math.max(-1, Math.min(1, -look.y)), back, t});
          sctx.globalAlpha = 1;
        };

        const draw = (now: number) => {
          const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
          last = now;
          // Assembly is a pure function of scroll, so it runs backwards on the way out and again on re-entry.
          const sr = section.getBoundingClientRect();
          const q = -sr.top / H; // -1: section entering, 0..PIN: pinned, beyond: leaving
          const pin = sr.height / H - 1;
          const aIn = Math.min(1, Math.max(0, (q + 1) / 0.95)); // forms while the section slides up, whole as it fills the screen
          const aOut = Math.min(1, Math.max(0, (pin + 1.0 - q) / 0.55)); // holds until the next section is about half in frame, then blows apart as this one leaves
          const asm = reduced ? 1 : Math.min(aIn, aOut);
          const goal = asm > 0.97 ? 1 : 0;
          s = reduced ? 1 : Math.abs(goal - s) < 0.003 ? goal : s + (goal - s) * Math.min(1, dt * (goal ? 3.2 : 8));
          if (!reduced && !mouse.hover && now - lastMove > 2200) {
            look.tx = Math.sin((now / 1000) * 0.55) * 0.6;
            look.ty = Math.sin((now / 1000) * 0.37) * 0.3;
          }
          // spring for the hole: gentle push while hovering, big rip on click, wobble on release
          const target = mouse.hover ? 30 : 0;
          holeV += (target - holeR) * 90 * dt;
          holeV *= Math.pow(0.012, dt);
          holeR = Math.max(0, holeR + holeV * dt);
          // damped spring instead of a flat ease: the head accelerates, settles with a hint of overshoot, and keeps momentum
          const k = 150;
          const c = 15;
          look.vx += ((look.tx - look.x) * k - look.vx * c) * dt;
          look.vy += ((look.ty - look.y) * k - look.vy * c) * dt;
          look.x += look.vx * dt;
          look.y += look.vy * dt;

          drawSticker(now / 1000);
          if (s >= 1 && glClear) return; // dots fully gone: leave the cleared canvas alone
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          glClear = s >= 1;
          if (glClear) return;
          gl.uniform1f(u.fade, 1 - s);
          gl.uniform2f(u.res, W, H);
          gl.uniform4f(u.rect, rect[0], rect[1], rect[2], rect[3]);
          gl.uniform1f(u.dpr, dpr);
          gl.uniform1f(u.time, reduced ? 0 : now / 1000);
          gl.uniform1f(u.asm, asm);
          gl.uniform1f(u.hole, holeR);
          gl.uniform1f(u.relR, mouse.hover ? 230 : 0.001);
          gl.uniform2f(u.mouse, mouse.x, mouse.y);
          gl.uniform2f(u.look, look.x, look.y);
          gl.uniform2f(u.rip, rip.x, rip.y);
          gl.uniform1f(u.ripAge, (now / 1000) - rip.t0);
          gl.drawArrays(gl.POINTS, 0, n);
        };

        const loop = (now: number) => {
          if (dead || !visible) return;
          draw(now);
          raf = requestAnimationFrame(loop);
        };

        const rel = (e: PointerEvent) => {
          const r = root.getBoundingClientRect();
          return [e.clientX - r.left, e.clientY - r.top];
        };
        const onMove = (e: PointerEvent) => {
          const [x, y] = rel(e);
          mouse.x = x;
          mouse.y = y;
          mouse.hover = true;
          lastMove = performance.now();
          const cx = rect[0] + rect[2] / 2;
          const cy = rect[1] + rect[3] * 0.32;
          look.tx = Math.max(-1, Math.min(1, (x - cx) / (W * 0.4)));
          look.ty = Math.max(-1, Math.min(1, (y - cy) / (H * 0.4)));
        };
        const onLeave = () => {
          mouse.hover = false;
          look.tx = 0;
          look.ty = 0;
        };
        const onDown = (e: PointerEvent) => {
          onMove(e);
          holeV += 1100;
          backT0 = performance.now() / 1000;
          rip.x = mouse.x;
          rip.y = mouse.y;
          rip.t0 = performance.now() / 1000;
        };
        if (!reduced) {
          root.addEventListener('pointermove', onMove);
          root.addEventListener('pointerleave', onLeave);
          root.addEventListener('pointerdown', onDown);
        }

        const io = new IntersectionObserver(([en]) => {
          visible = en.isIntersecting;
          if (visible) {
            last = 0;
            if (reduced) draw(performance.now());
            else raf = requestAnimationFrame(loop);
          } else cancelAnimationFrame(raf);
        });
        io.observe(section);

        cleanup = () => {
          io.disconnect();
          ro.disconnect();
          cancelAnimationFrame(raf);
          root.removeEventListener('pointermove', onMove);
          root.removeEventListener('pointerleave', onLeave);
          root.removeEventListener('pointerdown', onDown);
        };
      })
      .catch(() => setFallback(true));
    };

    // The stipple and WebGL setup are heavy: start only once the section is two screens away.
    const gate = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      gate.disconnect();
      boot();
    }, {rootMargin: '200% 0px'});
    gate.observe(section);

    return () => {
      dead = true;
      gate.disconnect();
      cleanup();
    };
  }, [reduced]);

  return (
    <section ref={sectionRef} id="me" aria-labelledby="portrait-title" className="relative z-10 bg-ink" style={{height: '215svh', marginTop: '-70svh'}}>
      <div ref={rootRef} className="group sticky top-0 h-screen-s min-h-[34rem] overflow-hidden select-none">
      <h2 id="portrait-title" className="sr-only">
        Karan Aggarwal
      </h2>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[15%] text-center group-data-[wide=true]:inset-x-auto group-data-[wide=true]:top-1/2 group-data-[wide=true]:left-[6vw] group-data-[wide=true]:-translate-y-1/2 group-data-[wide=true]:text-left">
        <p className="leading-[0.9] tracking-[-0.02em] whitespace-nowrap text-paper uppercase" style={{fontFamily: "'Bodoni Moda', 'Didot', serif", fontWeight: 800, fontSize: 'var(--name-fs, clamp(1.25rem, 6.8vw, 17rem))'}}>
          <span className="group-data-[wide=true]:block">{portrait.first}</span>{' '}
          <span className="group-data-[wide=true]:block">{portrait.last}</span>
        </p>
      </div>

      {fallback ? (
        <img src={asset('sticker/front.webp')} alt="" className="absolute bottom-14 left-1/2 h-[72%] max-w-none -translate-x-1/2" />
      ) : (
        <>
          <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
          <canvas ref={stickerRef} aria-hidden="true" className="pointer-events-none absolute drop-shadow-[0_24px_40px_rgba(0,0,0,0.55)]" />
        </>
      )}

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ink via-ink/80 to-transparent" />

      <div className="pointer-events-none absolute inset-x-4 bottom-5 flex items-end justify-between gap-4 font-mono text-label text-paper/70 uppercase sm:inset-x-6 md:inset-x-[6vw] md:bottom-8">
        <p>
          Delhi 28.61°N 77.21°E <span className="text-paper/40">/</span> {time} IST
        </p>
        <p className="text-right max-sm:hidden">{portrait.role}</p>
      </div>
      <p className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 font-mono text-label text-paper/45 uppercase max-md:hidden">{portrait.hint}</p>
      </div>
    </section>
  );
}
