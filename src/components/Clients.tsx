import {useEffect, useRef} from 'react';
import {clients} from '../content';
import {useReveals} from '../hooks/useReveals';
import {asset} from '../lib/asset';
import {clamp, easeOutCubic} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {ContainerScroll} from './ContainerScroll';
import {Eyebrow, Split} from './fx';

/**
 * The logos as a wall of tiles. Scrolling sweeps a diagonal wave across it:
 * each tile flips up from below in turn, and flips back down the way you
 * came. Hovering tilts a tile toward the cursor.
 */

const COLS = {base: 3, md: 4, lg: 6};

function cols() {
  const w = window.innerWidth;
  return w >= 1024 ? COLS.lg : w >= 768 ? COLS.md : COLS.base;
}

export function Clients() {
  const ref = useReveals<HTMLElement>();
  const gridRef = useRef<HTMLUListElement>(null);
  const tiles = useRef<HTMLLIElement[]>([]);
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (reduced) return;
    return onFrame(() => {
      const grid = gridRef.current;
      if (!grid) return;
      const r = grid.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < -100 || r.top > vh + 100) return;
      const c = cols();
      const rows = Math.ceil(tiles.current.length / c);
      // 0 when the wall's top meets the bottom edge, 1 when its top is a third of the way up.
      const prog = clamp((vh - r.top) / (vh * 0.9 + r.height * 0.3));
      const reach = prog * (c + rows + 2) * 1.0;
      tiles.current.forEach((el, i) => {
        const d = (i % c) + Math.floor(i / c) * 1.25; // diagonal distance from the top-left corner
        const t = easeOutCubic(clamp((reach - d) / 2.6));
        el.style.opacity = String(t);
        el.style.transform = `perspective(900px) translate3d(0, ${(1 - t) * 70}px, ${(1 - t) * -120}px) rotateX(${(1 - t) * -65}deg) scale(${0.88 + t * 0.12})`;
      });
    });
  }, [reduced]);

  const tilt = (e: React.PointerEvent<HTMLLIElement>) => {
    const el = e.currentTarget.firstElementChild as HTMLElement;
    const b = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5;
    const y = (e.clientY - b.top) / b.height - 0.5;
    el.style.transform = `perspective(600px) rotateY(${x * 18}deg) rotateX(${-y * 18}deg) translateZ(14px)`;
    el.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
    el.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
  };
  const untilt = (e: React.PointerEvent<HTMLLIElement>) => {
    (e.currentTarget.firstElementChild as HTMLElement).style.transform = '';
  };

  return (
    <section ref={ref} id="clients" aria-labelledby="clients-title" className="relative overflow-hidden bg-ink-2 py-28 md:py-40">
      <div className="px-4 sm:px-6 md:px-[6vw]">
        <Eyebrow text={clients.eyebrow} />
        <h2 id="clients-title" className="head mt-6 max-w-[24ch] text-display text-paper">
          <Split text={clients.heading} />
        </h2>

        <ContainerScroll className="mt-14 md:mt-20">
        <ul ref={gridRef} className="grid grid-cols-3 gap-3 md:grid-cols-4 md:gap-4 lg:grid-cols-6">
          {clients.logos.map((l, i) => (
            <li
              key={l.name}
              ref={(el) => {
                if (el) tiles.current[i] = el;
              }}
              onPointerMove={tilt}
              onPointerLeave={untilt}
              className="will-change-transform"
              style={{transformStyle: 'preserve-3d'}}
            >
              <div className="group/tile relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[16px] bg-paper p-4 transition-transform duration-300 ease-out">
                <img src={asset(l.src)} alt={l.name} loading="lazy" decoding="async" draggable={false} className="max-h-full max-w-full object-contain mix-blend-multiply transition-[filter,opacity] duration-300 [@media(hover:hover)]:opacity-75 [@media(hover:hover)]:grayscale group-hover/tile:!opacity-100 group-hover/tile:!grayscale-0" />
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 [background:radial-gradient(circle_at_var(--gx,50%)_var(--gy,50%),rgb(255_255_255/0.55),transparent_55%)] [li:hover_&]:opacity-100" />
              </div>
            </li>
          ))}
        </ul>
        </ContainerScroll>
      </div>
    </section>
  );
}
