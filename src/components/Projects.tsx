import {useEffect, useRef} from 'react';
import {work} from '../content';
import {asset} from '../lib/asset';
import {clamp, easeOutCubic, lerp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {useReveals} from '../hooks/useReveals';
import {Eyebrow, Split} from './fx';

/**
 * The work, as a reel. The section pins and the reel slides sideways with
 * the scroll; the frame nearest the focus line is in full colour, the rest
 * dim back, and each picture drifts against its frame.
 */

const SECTION_VH = 340;

export function Projects() {
  const rootRef = useRef<HTMLElement>(null);
  const revealRef = useReveals<HTMLDivElement>();
  const trackRef = useRef<HTMLOListElement>(null);
  const cardRefs = useRef<HTMLLIElement[]>([]);
  const imgRefs = useRef<HTMLImageElement[]>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let lastP = -1;
    let prevK = 0;
    let skew = 0;
    return onFrame(() => {
      const root = rootRef.current;
      const track = trackRef.current;
      if (!root || !track) return;
      const {p, rect, vh} = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      const key = p + rect.top / vh;
      if (Math.abs(key - lastP) < 0.00005 && Math.abs(skew) < 0.01) return;
      lastP = key;

      const vw = window.innerWidth;
      const k = range(p, 0.16, 0.94); // Razorpay holds in focus for the first stretch of the pin
      // The belt starts moving while the section is still arriving: it slides in
      // from the right so Razorpay lands in place just as the section pins.
      const arrive = easeOutCubic(clamp(1 - rect.top / (vh * 0.6)));
      const enterX = (1 - arrive) * vw * 0.85;
      // offsetLeft is the untransformed layout position, so this is stable
      // while the track itself is being translated.
      const travel = Math.max(0, track.offsetLeft + track.scrollWidth - vw * 0.94);
      const move = k * travel - enterX;
      skew += ((move - prevK) * -0.02 - skew) * 0.2;
      prevK = move;
      track.style.transform = `translate3d(${enterX - k * travel}px, 0, 0) skewX(${Math.max(-6, Math.min(6, skew))}deg)`;

      let nearest = 0;
      let best = Infinity;
      const first = cardRefs.current[0].getBoundingClientRect();
      const restX = first.left + first.width / 2 - (enterX - k * travel);
      const focus = lerp(restX, vw * 0.62, range(p, 0.1, 0.45));
      cardRefs.current.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const off = (r.left + r.width / 2 - focus) / vw;
        const a = clamp(Math.abs(off) * 1.6);
        card.style.opacity = String(1 - a * 0.55);
        card.style.transform = `scale(${1 - a * 0.07})`;
        imgRefs.current[i].style.transform = `translate3d(${off * -60}px, 0, 0) scale(1.15)`;
        if (Math.abs(off) < best) {
          best = Math.abs(off);
          nearest = i;
        }
      });
      shadeRef.current!.style.opacity = String(range(p, 0.14, 0.3));
      barRef.current!.style.transform = `scaleX(${k})`;
      countRef.current!.textContent = `0${nearest + 1}`;
    });
  }, []);

  return (
    <section ref={rootRef} id="projects" aria-labelledby="projects-title" className="relative bg-ink" style={{height: `${SECTION_VH}svh`}}>
      <div className="sticky top-0 flex h-screen-s flex-col justify-center overflow-hidden pt-16 md:flex-row md:items-center md:justify-start md:pt-0">
        <div ref={revealRef} className="relative z-10 shrink-0 px-4 sm:px-6 md:w-[32vw] md:pl-[6vw] md:pr-10">
          {/* Cards slide behind the heading: this shade keeps it readable. */}
          <div ref={shadeRef} aria-hidden="true" style={{opacity: 0}} className="pointer-events-none absolute -inset-y-[60vh] left-0 -z-10 w-[calc(100%+7vw)] [background:linear-gradient(90deg,var(--color-ink)_55%,rgb(7_11_20/0.85)_78%,transparent)] max-md:hidden" />
          <Eyebrow text={work.eyebrow} />
          <h2 id="projects-title" className="head mt-6 text-display text-paper md:text-[length:clamp(2rem,calc((26vw_-_2.5rem)/5.4),4.5rem)]">
            <Split text={work.heading} />
          </h2>
          <p className="mt-5 max-w-[26rem] text-body text-text/70 max-md:hidden">{work.body}</p>
          <div className="mt-8 flex items-center gap-4 text-[0.8125rem] text-mute max-md:hidden" aria-hidden="true">
            <span>
              <span ref={countRef} className="text-paper">
                01
              </span>{' '}
              / 0{work.items.length}
            </span>
            <span className="relative h-px w-32 bg-white/15">
              <span ref={barRef} className="absolute inset-0 origin-left bg-accent" style={{transform: 'scaleX(0)'}} />
            </span>
          </div>
          <a href={work.all.href} className="mt-6 inline-flex items-center gap-2 rounded-full bg-paper px-5 py-3 text-[0.9375rem] font-medium text-ink transition-colors hover:bg-accent">
            {work.all.label} <span aria-hidden="true">→</span>
          </a>
        </div>

        <ol ref={trackRef} className="mt-8 flex gap-5 pl-4 will-change-transform sm:pl-6 md:mt-0 md:gap-7 md:pl-0">
          {work.items.map((item, i) => (
            <li
              key={item.title}
              ref={(el) => {
                if (el) cardRefs.current[i] = el;
              }}
              className="w-[70vw] shrink-0 origin-bottom sm:w-[44vw] md:w-[clamp(16rem,24vw,23rem)]"
            >
              <figure className="group relative aspect-[3/4] overflow-hidden rounded-[20px] bg-ink-2 outline-none transition-shadow duration-500 hover:shadow-[0_0_0_1px_rgb(242_178_107/0.3),0_28px_60px_-30px_rgb(242_178_107/0.4)] focus-visible:ring-2 focus-visible:ring-paper" tabIndex={0}>
                <img
                  ref={(el) => {
                    if (el) imgRefs.current[i] = el;
                  }}
                  src={asset(item.image)}
                  alt={`${item.title}: ${item.body}`}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover saturate-[0.9] will-change-transform"
                />
                {/* One dusk grade over every photo so mixed sources read as a set; hover lifts it. */}
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-dusk/45 mix-blend-soft-light transition-opacity duration-500 group-hover:opacity-0 group-focus-visible:opacity-0" />
                <span className="absolute top-3 left-3 rounded-full bg-ink/70 px-3 py-1.5 text-[0.75rem] text-paper backdrop-blur">{item.tag}</span>
                <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-black/90 via-black/55 to-transparent transition-opacity duration-500 group-hover:from-black/95 group-focus-visible:from-black/95" />
                <figcaption className="absolute inset-x-0 bottom-0 p-5">
                  <span className="text-[0.8125rem] tabular-nums text-accent">0{i + 1}</span>
                  <span className="head mt-1 block text-[1.25rem] text-paper">{item.title}</span>
                  <span className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-500 ease-out group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100 [@media(hover:none)]:grid-rows-[1fr] [@media(hover:none)]:opacity-100">
                    <span className="overflow-hidden">
                      <span className="block pt-2 text-[1rem] leading-relaxed text-paper/90">{item.body}</span>
                    </span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
          <li className="flex w-[70vw] shrink-0 items-center pr-[8vw] sm:w-[44vw] md:w-[clamp(16rem,24vw,23rem)]">
            <a href={work.all.href} className="group flex aspect-[3/4] w-full flex-col justify-between rounded-[20px] p-6 ring-1 ring-white/15 transition-colors hover:bg-paper hover:text-ink">
              <span className="text-[0.9375rem] text-text/70 group-hover:text-ink/70">There is more</span>
              <span className="head text-[clamp(1.75rem,2.6vw,2.5rem)] text-paper group-hover:text-ink">
                {work.all.label}
                <span aria-hidden="true" className="ml-2 inline-block transition-transform group-hover:translate-x-2">→</span>
              </span>
            </a>
          </li>
        </ol>
      </div>
    </section>
  );
}
