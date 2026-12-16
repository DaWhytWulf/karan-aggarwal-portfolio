import {useEffect, useRef} from 'react';
import {hero} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {clamp, easeOutCubic, lerp, pinProgress, range} from '../lib/math';
import {asset} from '../lib/asset';
import {onFrame} from '../lib/scroll';

/**
 * Skyline hero. Six layers cut from one render, stacked and pinned; one scroll range moves each:
 *
 *   0.00 – 0.18  a light veil of dust drifts off the lens; the headline is readable from frame one
 *   0.04 – 0.50  the far skyline climbs into place
 *   0.28 – 0.62  the foreground frame closes in, the figure and rooftop rise
 *   0.40 – 0.70  three career beats (2012, 2024, 2026) land one after another
 *   0.70 – 1.00  everything tilts away upward and the rooftop hands over to the page
 */

const STAGE_VH = 840;

/** Where the figure's head sits in the frame: the camera pushes in on this point. */
const HEAD = '49% 29%';

/** Three beats, one after another. The head dissolves in the same range as the last beat's fade-out. */
const BEAT_START = 0.26;
const BEAT_SPAN = 0.2;
const BEAT_OUT: [number, number] = [BEAT_START + BEAT_SPAN * 3 - 0.08, BEAT_START + BEAT_SPAN * 3];

type LayerName = 'sky' | 'earth' | 'moonscape' | 'frame' | 'astronaut' | 'ground';
const ORDER: LayerName[] = ['sky', 'earth', 'moonscape', 'frame', 'astronaut', 'ground'];

/** All layers share one crop, so they stay registered at every viewport. */
const FIT = 'absolute inset-0 size-full object-cover object-center';

type Mote = {x: number; y: number; r: number; s: number; a: number};

export function HeroSkyline() {
  const rootRef = useRef<HTMLElement>(null);
  const layerRefs = useRef<Partial<Record<LayerName, HTMLDivElement>>>({});
  const veilRef = useRef<HTMLDivElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;

  // Dust canvas size.
  useEffect(() => {
    const c = dustRef.current!;
    const sync = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(c);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = dustRef.current!;
    const ctx = canvas.getContext('2d')!;
    let seed = 11;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const motes: Mote[] = Array.from({length: 140}, () => ({x: rand(), y: rand(), r: 0.4 + rand() * 1.6, s: 0.3 + rand(), a: 0.2 + rand() * 0.6}));
    let lastP = -1;
    let lastTime = 0;

    const set = (name: LayerName, y: number, scale = 1, opacity = 1) => {
      const el = layerRefs.current[name];
      if (!el) return;
      el.style.transform = `translate3d(0, ${y}vh, 0) scale(${scale})`;
      el.style.opacity = String(opacity);
    };

    return onFrame((time) => {
      const dt = lastTime ? Math.min(0.1, (time - lastTime) / 1000) : 1 / 60;
      lastTime = time;
      const root = rootRef.current;
      if (!root) return;
      const {p, rect} = pinProgress(root);
      if (rect.bottom < 0) return;

      // Dust drifts every frame while it's visible.
      const veil = 1 - range(p, 0, 0.18);
      if (veil > 0.001) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const dpr = canvas.width / Math.max(1, w);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#dfe6f2';
        for (const m of motes) {
          if (!reducedRef.current) {
            m.x += 0.006 * m.s * dt;
            m.y -= 0.004 * m.s * dt;
            if (m.x > 1) m.x -= 1;
            if (m.y < 0) m.y += 1;
          }
          ctx.globalAlpha = m.a * veil;
          ctx.beginPath();
          ctx.arc(m.x * w, (m.y - p * 0.6) * h, m.r * (1 + p * 4), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const settle = easeOutCubic(range(p, 0, 0.3));
      // The push-in: every layer scales about the head, the near ones faster, so the skyline
      // opens up in depth. The figure dissolves as the camera passes through him.
      const z = range(p, 0.18, 0.95);
      const zoom = z * z * (3 - 2 * z);
      const push = (depth: number) => 1 + zoom * depth;

      veilRef.current!.style.opacity = String(veil * 0.55);
      veilRef.current!.style.transform = `translate3d(0, ${-range(p, 0, 0.18) * 24}vh, 0) scale(${1 + range(p, 0, 0.18) * 0.25})`;
      canvas.style.opacity = String(veil);

      set('sky', lerp(0, -6, p), lerp(1.14, 1, settle) * push(0.35));
      const rise = easeOutCubic(range(p, 0.04, 0.3));
      set('earth', lerp(34, 0, rise), lerp(0.92, 1, rise) * push(1));
      set('moonscape', lerp(9, 0, settle), push(2));
      const rim = easeOutCubic(range(p, 0.1, 0.3));
      set('frame', 0, lerp(1.6, 1, rim) * push(3.4), rim);
      const up = easeOutCubic(range(p, 0.14, 0.32));
      set('astronaut', lerp(28, 0, up), push(4.5), clamp(up * 2) * (1 - range(p, BEAT_OUT[0], BEAT_OUT[1])));
      const ground = easeOutCubic(range(p, 0.12, 0.3));
      set('ground', lerp(36, 0, ground), push(4.5));
      fadeRef.current!.style.opacity = String(range(p, 0.93, 1));

      // Title is on screen from the start, then yields to the figure.
      const tOut = range(p, 0.14, 0.24);
      const title = titleRef.current!;
      title.style.opacity = String(1 - tOut);
      title.style.transform = `translate3d(0, ${-p * 10}vh, 0)`;
      hintRef.current!.style.opacity = String(1 - range(p, 0.1, 0.2));

      // Career beats: each fades in, holds, fades out inside its own slice of the scroll.
      beatRefs.current.forEach((el, i) => {
        if (!el) return;
        const t0 = BEAT_START + i * BEAT_SPAN;
        const inn = easeOutCubic(range(p, t0, t0 + 0.075));
        el.style.setProperty('--k', String(inn));
        const out = range(p, t0 + BEAT_SPAN - 0.08, t0 + BEAT_SPAN);
        el.style.opacity = String(inn * (1 - out));
        el.style.transform = `translate3d(0, ${lerp(3, 0, inn) - out * 2}vh, 0)`;
      });
    });
  }, []);

  const layer = (name: LayerName, extra = '') => (
    <div
      key={name}
      ref={(el) => {
        if (el) layerRefs.current[name] = el;
      }}
      className={`absolute inset-0 will-change-transform ${extra}`}
      style={{transformOrigin: HEAD}}
    >
      <picture>
        <source media="(max-width: 767px)" srcSet={asset(`layers/m/${name}.webp`)} />
        <img src={asset(`layers/d/${name}.webp`)} alt="" aria-hidden="true" className={FIT} decoding="async" fetchPriority={name === 'sky' ? 'high' : 'auto'} />
      </picture>
      {/* The ground carries a black apron below it, so when it climbs it
          fills the screen and hands straight over to the page below. */}
      {name === 'ground' && <div className="absolute inset-x-0 top-full h-[110vh] bg-ink" />}
    </div>
  );

  return (
    <section id="top" ref={rootRef} aria-labelledby="hero-title" className="relative" style={{height: `${STAGE_VH}svh`}}>
      <div className="sticky top-0 h-screen-s overflow-hidden bg-ink">
        {ORDER.slice(0, 3).map((n) => layer(n))}

        {ORDER.slice(3).map((n) => layer(n))}

        {/* Cosmic dust on the lens. */}
        <div
          ref={veilRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 50% at 30% 40%, rgba(170,184,210,0.55), transparent 70%), radial-gradient(50% 60% at 75% 60%, rgba(120,140,180,0.5), transparent 70%), radial-gradient(80% 80% at 50% 50%, rgba(20,26,40,0.85), rgba(5,7,12,0.95))',
          }}
        >
                </div>
        <canvas ref={dustRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />

        <div ref={titleRef} className="pointer-events-none absolute inset-x-0 top-[17%] px-5 text-center md:top-1/2 md:right-auto md:left-[6vw] md:w-[min(46rem,52vw)] md:-translate-y-[58%] md:px-0 md:text-left">
          {/* A soft scrim keeps the words readable over any part of the sky. */}
          <div aria-hidden="true" className="absolute -inset-x-[12%] -inset-y-[22%] -z-10 [background:radial-gradient(closest-side,rgb(4_6_12/0.72),rgb(4_6_12/0.4)_55%,transparent)]" />
          <p className="hero-in mb-5 inline-flex items-center gap-3 text-[clamp(0.9375rem,1.2vw,1.125rem)] font-medium text-paper [--d:0.1s]">
            <span aria-hidden="true" className="hero-dot size-2 rounded-full bg-accent" />
            {hero.eyebrow}
          </p>
          <h1 id="hero-title" className="head text-[clamp(2.5rem,6.4vw,6.25rem)] leading-[0.95] text-paper [text-shadow:0_2px_30px_rgb(0_0_0/0.6)]">
            <span className="hero-line"><span className="hero-in [--d:0.25s]">{hero.lineA}</span></span>
            <span className="hero-line"><span className="hero-in [--d:0.4s]">{hero.lineB}</span></span>
            <span className="hero-line"><span className="hero-in hero-sheen text-accent [--d:0.55s]">{hero.word}</span></span>
          </h1>
          <p className="hero-in mt-6 max-w-[34rem] text-[clamp(1rem,1.25vw,1.1875rem)] leading-relaxed text-paper/90 [--d:0.95s] max-md:mx-auto">{hero.sub}</p>
          <a href="#projects" className="hero-in pointer-events-auto mt-8 inline-flex items-center gap-2 rounded-full bg-paper px-6 py-3.5 text-[0.9375rem] font-medium text-ink transition-colors hover:bg-accent [--d:1.15s]">
            {hero.cta} <span aria-hidden="true">↓</span>
          </a>
        </div>

        {hero.beats.map((b, i) => (
          <div
            key={b.year}
            ref={(el) => {
              beatRefs.current[i] = el;
            }}
            className="pointer-events-none absolute inset-x-4 top-[16%] md:inset-x-auto md:top-1/2 md:left-[6vw] md:w-[min(30rem,40vw)] md:-translate-y-1/2"
            style={{opacity: 0}}
          >
            <div className="rounded-[24px] bg-ink/60 p-6 ring-1 ring-white/15 backdrop-blur-md md:p-8">
              <div className="flex gap-1.5" aria-hidden="true">
                {hero.beats.map((_, j) => (
                  <span key={j} className={`h-[3px] flex-1 rounded-full ${j <= i ? 'bg-accent' : 'bg-white/20'}`} />
                ))}
              </div>
              <p className="head mt-5 overflow-hidden pb-[0.08em] text-[clamp(3.25rem,7.5vw,6.5rem)] leading-[0.9] text-paper">
                <span className="block text-accent" style={{transform: 'translate3d(0, calc((1 - clamp(0, var(--k, 0) * 1.7, 1)) * 105%), 0)'}}>
                  {b.year}
                </span>
              </p>
              <span className="mt-4 block h-px origin-left bg-accent/80" style={{transform: 'scaleX(clamp(0, calc(var(--k, 0) * 2 - 0.4), 1))'}} />
              <p
                className="mt-4 text-[clamp(1.0625rem,1.45vw,1.3125rem)] leading-snug text-paper"
                style={{opacity: 'clamp(0, calc(var(--k, 0) * 2.4 - 1.2), 1)', transform: 'translate3d(0, calc((1 - clamp(0, calc(var(--k, 0) * 2.4 - 1.2), 1)) * 16px), 0)'}}
              >
                {b.text}
              </p>
            </div>
          </div>
        ))}

        <div ref={fadeRef} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink" style={{opacity: 0}} />

        <p ref={hintRef} className="pointer-events-none absolute right-4 bottom-4 flex items-center gap-2 font-mono text-label text-paper/70 uppercase sm:right-6 md:right-[6vw] md:bottom-8">
          Scroll <span aria-hidden="true" className="inline-block animate-bounce motion-reduce:animate-none">↓</span>
        </p>
      </div>
    </section>
  );
}
