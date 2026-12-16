import {createElement, useEffect, useRef, type CSSProperties, type ElementType} from 'react';
import {easeOutCubic} from '../lib/math';

/** Words that rise out of a mask when their block scrolls in. Needs a `useReveals` ancestor or sets its own. */
export function Split({text, as = 'span', className = '', delay = 0}: {text: string; as?: ElementType; className?: string; delay?: number}) {
  return createElement(
    as,
    {className: `split ${className}`, 'data-reveal': 'split', style: {'--d': `${delay}ms`} as CSSProperties},
    <span className="sr-only">{text}</span>,
    text.split(' ').map((w, i) => (
      <span key={i} aria-hidden="true">
        <span className="w">
          <span className="wi" style={{'--i': i} as CSSProperties}>
            {w}
          </span>
        </span>{' '}
      </span>
    )),
  );
}

/** Small section label with a hairline that draws. */
export function Eyebrow({text}: {text: string}) {
  return (
    <p className="flex items-center gap-4 text-[clamp(1.0625rem,1.45vw,1.5rem)] font-medium tracking-[0.01em] text-paper/75" data-reveal="split">
      <span className="draw block h-px w-12 shrink-0 md:w-16 bg-accent" />
      {text}
    </p>
  );
}

/** A number that counts up once it is seen. */
export function Count({to, suffix = '', className = ''}: {to: number; suffix?: string; className?: string}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.textContent = reduced ? `${to}${suffix}` : `0${suffix}`;
    if (reduced) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / 1800);
        el.textContent = `${Math.round(to * easeOutCubic(k))}${suffix}`;
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, suffix]);
  return <span ref={ref} className={`tabular-nums ${className}`} />;
}

/** Like Split, but one character at a time, for a single long word. */
export function Chars({text, className = ''}: {text: string; className?: string}) {
  return (
    <span className={`split ${className}`} data-reveal="split">
      <span className="sr-only">{text}</span>
      {[...text].map((c, i) => (
        <span key={i} aria-hidden="true" className="w">
          <span className="wi" style={{'--i': i} as CSSProperties}>
            {c}
          </span>
        </span>
      ))}
    </span>
  );
}
