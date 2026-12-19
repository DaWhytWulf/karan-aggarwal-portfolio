import {useRef, type PointerEvent, type ReactNode} from 'react';
import {cn} from '@/lib/utils';

/**
 * Aceternity comet card, without the motion dependency: a mouse-only tilt toward
 * the cursor with a soft glare that follows it. Touch and reduced motion get a flat card.
 */
export const TiltCard = ({className, children, depth = 7}: {className?: string; children: ReactNode; depth?: number}) => {
  const ref = useRef<HTMLDivElement>(null);
  const set = (rx: number, ry: number, mx: number, my: number) => {
    const s = ref.current!.style;
    s.setProperty('--rx', `${rx}deg`);
    s.setProperty('--ry', `${ry}deg`);
    s.setProperty('--mx', `${mx}%`);
    s.setProperty('--my', `${my}%`);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = ref.current!.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    set((0.5 - py) * depth, (px - 0.5) * depth, px * 100, py * 100);
  };
  return (
    <div className="h-full [perspective:1100px]">
      <div
        ref={ref}
        onPointerMove={move}
        onPointerLeave={() => set(0, 0, 50, 50)}
        className={cn('group/tilt relative h-full transition-[transform,background-color,box-shadow] duration-300 ease-out [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] motion-reduce:transform-none', className)}
      >
        {children}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
          style={{background: 'radial-gradient(circle at var(--mx,50%) var(--my,50%), rgba(233,228,216,0.10), transparent 55%)'}}
        />
      </div>
    </div>
  );
};
