import {useEffect, useRef, type ReactNode} from 'react';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {clamp, easeOutCubic} from '../lib/math';
import {onFrame} from '../lib/scroll';

/**
 * Container scroll (after Aceternity's Container Scroll Animation): the block
 * arrives tipped back in 3D and settles flat as its top climbs the screen.
 * Pure function of scroll, so it tips back again on the way up. Once flat the
 * transform is removed, so hover effects inside are never in a 3D context.
 */
export function ContainerScroll({children, className = '', tilt = 16}: {children: ReactNode; className?: string; tilt?: number}) {
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const phone = () => window.innerWidth < 768;
    let last = -1;
    return onFrame(() => {
      const w = wrap.current;
      const el = inner.current;
      if (!w || !el) return;
      const vh = window.innerHeight;
      const top = w.getBoundingClientRect().top;
      // Near the page end the block can never climb the full distance, so shorten the run to what is left.
      const run = Math.min(vh * 0.8, document.documentElement.scrollHeight - (window.scrollY + top) - 8);
      const p = easeOutCubic(clamp((vh - top) / Math.max(run, 1)));
      if (p === last) return;
      last = p;
      if (p >= 1) {
        el.style.transform = '';
        el.style.opacity = '';
        return;
      }
      const k = 1 - p;
      const t = phone() ? tilt * 0.6 : tilt;
      el.style.transform = `rotateX(${k * t}deg) translate3d(0, ${k * 40}px, 0) scale(${1 - k * 0.05})`;
      el.style.opacity = String(0.35 + p * 0.65);
    });
  }, [reduced, tilt]);

  return (
    <div ref={wrap} className={className} style={{perspective: '1200px'}}>
      <div ref={inner} style={{transformOrigin: '50% 0%', willChange: 'transform, opacity'}}>
        {children}
      </div>
    </div>
  );
}
