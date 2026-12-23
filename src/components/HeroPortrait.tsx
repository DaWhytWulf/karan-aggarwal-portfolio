import {useEffect, useRef, useState} from 'react';
import {portrait} from '../content';
import {PuppetScene} from './ui/puppet';

/**
 * Second hero: the name on the left and the 2.5D sticker puppet on the right, which turns to follow the cursor. On a narrow screen the
 * name sits on top and the puppet fills the space under it. The puppet loads its textures when the section is two screens away.
 */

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
  const rootRef = useRef<HTMLDivElement>(null);
  const time = useClock();

  // Wide screens: the name on the left, sized to the room the robot leaves. Narrow: stacked.
  useEffect(() => {
    const root = rootRef.current!;
    const size = () => {
      const W = root.clientWidth;
      const H = root.clientHeight;
      const wide = W / H >= 1.25;
      root.dataset.wide = String(wide);
      if (wide) {
        const room = W * 0.5 - W * 0.06 - W * 0.02;
        root.style.setProperty('--name-fs', `${Math.max(40, Math.min(room / 6.4, 272))}px`);
      } else root.style.removeProperty('--name-fs');
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  return (
    <section id="me" aria-labelledby="portrait-title" className="relative z-10 bg-ink" style={{height: '150svh', marginTop: '-70svh'}}>
      <div ref={rootRef} className="group sticky top-0 h-screen-s min-h-[34rem] overflow-hidden">
        <h2 id="portrait-title" className="sr-only">
          Karan Aggarwal
        </h2>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[15%] z-10 text-center group-data-[wide=true]:inset-x-auto group-data-[wide=true]:top-1/2 group-data-[wide=true]:left-[6vw] group-data-[wide=true]:-translate-y-1/2 group-data-[wide=true]:text-left">
          <p className="leading-[0.9] tracking-[-0.02em] whitespace-nowrap text-paper uppercase" style={{fontFamily: "'Bodoni Moda', 'Didot', serif", fontWeight: 800, fontSize: 'var(--name-fs, clamp(1.25rem, 6.8vw, 17rem))'}}>
            <span className="group-data-[wide=true]:block">{portrait.first}</span>{' '}
            <span className="group-data-[wide=true]:block">{portrait.last}</span>
          </p>
        </div>

        <div
          role="img"
          aria-label="Karan, a cartoon sticker portrait that turns to follow your cursor"
          className="absolute inset-x-0 top-[30%] bottom-14 touch-pan-y group-data-[wide=true]:inset-x-auto group-data-[wide=true]:top-[12%] group-data-[wide=true]:right-[2vw] group-data-[wide=true]:bottom-[9%] group-data-[wide=true]:w-[52%]"
        >
          <PuppetScene className="size-full" />
        </div>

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
