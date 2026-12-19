import {useEffect, useRef} from 'react';
import {about} from '../content';
import {useReveals} from '../hooks/useReveals';
import {range} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {ContainerScroll} from './ContainerScroll';
import {Count, Eyebrow, Split} from './fx';

const statement =
  'Most brands need two people: one who knows what to say, and one who can make it look and sound right. I try to be both, so an idea can travel from a rough note to a finished film, label or website without losing anything on the way.';

const stats = [
  {to: 14, suffix: '+', label: 'years in brand and marketing'},
  {to: 10, suffix: '+', label: 'marketplaces scaled'},
  {to: 4, suffix: '', label: 'spirits and beer brands today'},
];

export function About() {
  const reveal = useReveals<HTMLElement>();
  const wrap = useRef<HTMLParagraphElement>(null);
  const words = statement.split(' ');

  // Each word lights up in turn as the paragraph crosses the screen.
  useEffect(() => {
    return onFrame(() => {
      const el = wrap.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = range(vh * 0.85 - r.top, 0, r.height + vh * 0.25);
      const lit = p * (words.length + 3);
      for (let i = 0; i < el.children.length; i++) {
        (el.children[i] as HTMLElement).style.opacity = String(0.4 + 0.6 * range(lit - i, 0, 1.4));
      }
    });
  }, [words.length]);

  return (
    <section ref={reveal} id="about" aria-labelledby="about-title" className="relative bg-ink px-4 py-28 sm:px-6 md:px-[6vw] md:py-40">
      <Eyebrow text={about.eyebrow} />
      <h2 id="about-title" className="sr-only">
        {about.heading}
      </h2>

      <p ref={wrap} className="head mt-8 max-w-[26ch] text-[clamp(1.75rem,4.6vw,4.25rem)] leading-[1.08] text-paper md:max-w-[30ch]" style={{letterSpacing: '-0.04em'}}>
        {words.map((w, i) => (
          <span key={i} className="inline-block pr-[0.28em]" style={{opacity: 0.4}}>
            {w}
          </span>
        ))}
      </p>

      <dl className="mt-20 grid gap-10 border-t border-white/10 pt-12 md:mt-28 md:grid-cols-3 md:gap-8">
        {stats.map((s, i) => (
          <div key={s.label} className="flex flex-col-reverse justify-end" data-reveal={['left', 'rise', 'right'][i]} style={{['--d' as string]: `${i * 120}ms`}}>
            <dt className="mt-3 max-w-[22ch] text-body text-text/65">{s.label}</dt>
            <dd className="head text-[clamp(3.5rem,8vw,7rem)] leading-none text-paper">
              <Count to={s.to} suffix={s.suffix} />
            </dd>
          </div>
        ))}
      </dl>

      <ContainerScroll className="mt-20 md:mt-28">
        <div className="grid gap-4 md:grid-cols-3">
          {about.blocks.map((b, i) => (
            <article key={b.title} data-reveal="clip" style={{['--d' as string]: `${i * 140}ms`}} className="rounded-[20px] bg-ink-2 p-6 ring-1 ring-white/10 md:p-8">
              <h3 className="head text-[1.25rem] text-paper md:text-[1.5rem]">
                <Split text={b.title} delay={i * 140} />
              </h3>
              <p className="mt-4 text-body text-text/70">{b.body}</p>
            </article>
          ))}
        </div>
      </ContainerScroll>
    </section>
  );
}
