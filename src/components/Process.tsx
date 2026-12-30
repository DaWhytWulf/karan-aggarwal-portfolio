import {useEffect, useRef} from 'react';
import {process} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {useReveals} from '../hooks/useReveals';
import {clamp, lerp, range, smoothstep} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {asset} from '../lib/asset';
import {Eyebrow, Split} from './fx';
import {TiltCard} from './ui/tilt-card';

/**
 * The career as a deck of cards. The section pins; each chapter slides in from
 * the right, turning flat as it arrives, holds, then folds back from its top
 * edge to make room for the next. Scroll drives all of it, so it runs backwards
 * on the way up.
 */

const OVER = 0.9; // how far ahead of its turn a card starts to arrive

export function Process() {
  const reduced = useReducedMotion();
  const reveal = useReveals<HTMLElement>();
  const rootRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<HTMLLIElement[]>([]);
  const rollRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLSpanElement>(null);
  const n = process.steps.length;

  useEffect(() => {
    if (reduced) return;
    let pos = 0;
    return onFrame(() => {
      const root = rootRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > vh) return;
      const p = clamp(-rect.top / Math.max(1, rect.height - vh));
      const u = -OVER + p * (n - 1 + OVER + 0.55); // card i is centred when u === i
      const w = window.innerWidth;

      cardRefs.current.forEach((card, i) => {
        const f = u - i;
        const enter = smoothstep(range(f, -OVER, -0.04));
        const last = i === n - 1;
        const leave = last ? 0 : smoothstep(range(f, 0.42, 1));
        const x = (1 - enter) * Math.min(w * 0.45, 560);
        const ry = (1 - enter) * -38;
        const rx = leave * 78;
        card.style.opacity = String(clamp(enter * 1.4) * (1 - clamp(leave * 1.25)));
        card.style.transform = `perspective(1500px) translate3d(${x}px, ${leave * -7}vh, ${(1 - enter) * -160}px) rotateY(${ry}deg) rotateX(${rx}deg)`;
        card.style.zIndex = String(i + 1);
        card.style.pointerEvents = f > -0.2 && f < 0.6 ? 'auto' : 'none';
      });

      pos = lerp(pos, clamp(u, 0, n - 1), 0.18);
      if (rollRef.current) rollRef.current.style.transform = `translate3d(0, ${-pos * 7}rem, 0)`;
      if (ruleRef.current) ruleRef.current.style.transform = `scaleY(${clamp(u / (n - 1))})`;
    });
  }, [n, reduced]);

  return (
    <section
      ref={(el) => {
        rootRef.current = el;
        (reveal as {current: HTMLElement | null}).current = el;
      }}
      id="our-process"
      aria-labelledby="process-title"
      className="relative bg-ink"
      style={reduced ? undefined : {height: `${n * 90 + 80}svh`}}
    >
      <div className={`flex flex-col px-4 sm:px-6 md:px-[6vw] ${reduced ? 'py-28' : 'sticky top-0 h-screen-s overflow-hidden pt-[4.5rem] pb-6 md:pt-24 md:pb-10'}`}>
        <div className="grid min-h-0 flex-1 grid-cols-1 items-center gap-6 md:grid-cols-[5fr_7fr] md:gap-16">
          <div>
            <Eyebrow text={process.eyebrow} />
            <h2 id="process-title" className="head mt-4 max-w-[20ch] text-[clamp(1.75rem,4vw,3.5rem)] text-paper md:mt-6">
              <Split text={process.heading} />
            </h2>
            <div className="mt-10 hidden items-end gap-6 md:flex" aria-hidden="true">
              <div className="h-[7rem] overflow-hidden text-[7rem] leading-none text-paper" style={{fontFamily: 'var(--font-display)', fontStretch: '112%', fontWeight: 600, letterSpacing: '-0.06em'}}>
                <div ref={rollRef} className="will-change-transform">
                  {process.steps.map((_, i) => (
                    <div key={i} className="h-[7rem] tabular-nums">
                      0{i + 1}
                    </div>
                  ))}
                </div>
              </div>
              <div className="mb-3 flex items-center gap-3 text-[0.8125rem] text-mute">
                <span className="relative h-20 w-px bg-white/15">
                  <span ref={ruleRef} className="absolute inset-0 origin-top bg-accent" style={{transform: 'scaleY(0)'}} />
                </span>
                of 0{n}
              </div>
            </div>
          </div>

          <ol className={reduced ? 'grid gap-4' : 'grid [clip-path:inset(-60%_-40%_-60%_0)]'} style={reduced ? undefined : {perspective: '1500px'}}>
            {process.steps.map((s, i) => (
              <li
                key={s.title}
                ref={(el) => {
                  if (el) cardRefs.current[i] = el;
                }}
                className={reduced ? '' : '[grid-area:1/1] will-change-[transform,opacity] [transform-origin:50%_0%]'}
                style={reduced ? undefined : {opacity: 0}}
              >
                <TiltCard className="flex flex-col gap-6 overflow-hidden rounded-[24px] bg-ink-2 p-6 ring-1 ring-white/12 transition-shadow duration-500 hover:shadow-[0_30px_70px_-34px_rgb(242_178_107/0.32)] hover:ring-amber/35 md:gap-9 md:p-9">
                  <img
                    src={asset(`cards/${s.img}.webp`)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    style={{objectPosition: s.pos}}
                    className="pointer-events-none absolute inset-0 -z-0 h-full w-full object-cover opacity-55 transition-opacity duration-500 [mask-image:linear-gradient(to_bottom,black_0%,transparent_60%)] group-hover/tilt:opacity-75 md:[mask-image:linear-gradient(to_left,black_0%,transparent_72%)]"
                  />
                  <div className="relative flex gap-1.5" role="img" aria-label={`Chapter ${i + 1} of ${n}`}>
                    {process.steps.map((_, j) => (
                      <span key={j} className={`h-[3px] flex-1 rounded-full ${j === i ? 'bg-accent' : j < i ? 'bg-paper/45' : 'bg-white/12'}`} />
                    ))}
                  </div>
                  <div className="relative flex items-center justify-between gap-4 text-[0.8125rem]">
                    <span className="rounded-full bg-white/[0.06] px-3 py-1 text-paper ring-1 ring-white/10">{s.place}</span>
                    <span className="tabular-nums text-accent">{s.when}</span>
                  </div>
                  <div className="relative">
                    <h3 className="head max-w-[16ch] text-[clamp(1.75rem,3.4vw,3.25rem)] leading-[1.02] text-paper">{s.title}</h3>
                    <p className="mt-4 max-w-[46ch] text-[0.9375rem] leading-relaxed text-text/70 md:mt-5 md:text-body">{s.body}</p>
                  </div>
                  <ul className="relative flex flex-wrap gap-1.5 border-t border-white/10 pt-5">
                    {s.tags.map((t) => (
                      <li key={t} className="rounded-md bg-white/[0.04] px-2.5 py-1 text-[0.75rem] text-text/75 ring-1 ring-white/8">
                        {t}
                      </li>
                    ))}
                  </ul>
                </TiltCard>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
