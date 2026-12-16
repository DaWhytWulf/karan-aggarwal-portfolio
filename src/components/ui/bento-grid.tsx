import {useRef, type CSSProperties, type MouseEvent, type ReactNode} from 'react';
import {cn} from '@/lib/utils';

/** Aceternity bento grid, restyled to this site's ink palette. */
export const BentoGrid = ({className, children}: {className?: string; children?: ReactNode}) => (
  <div className={cn('mx-auto grid max-w-[1600px] grid-cols-1 gap-3 sm:grid-cols-2 md:auto-rows-[17rem] md:gap-4 lg:grid-cols-4', className)}>{children}</div>
);

export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  index,
  reveal,
  delay = 0,
}: {
  className?: string;
  title?: ReactNode;
  description?: ReactNode;
  header?: ReactNode;
  index?: string;
  reveal?: string;
  delay?: number;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: MouseEvent) => {
    const r = ref.current!.getBoundingClientRect();
    ref.current!.style.setProperty('--mx', `${e.clientX - r.left}px`);
    ref.current!.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <div
      ref={ref}
      onMouseMove={move}
      data-reveal={reveal}
      style={{'--d': `${delay}ms`} as CSSProperties}
      className={cn(
        'group/bento relative isolate flex flex-col justify-between overflow-hidden rounded-[20px] bg-ink-2 p-5 ring-1 ring-white/10 transition-[box-shadow,background-color] duration-500 hover:bg-[#121b2d] hover:ring-white/25 md:p-6',
        className,
      )}
    >
      {/* Cursor spotlight: a neutral lift, no colour. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/bento:opacity-100"
        style={{background: 'radial-gradient(260px circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,0.07), transparent 70%)'}}
      />
      <div className="relative min-h-0 flex-1">{header}</div>
      <div className="mt-4 transition-transform duration-500 ease-out group-hover/bento:-translate-y-1">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="head text-[1.25rem] text-paper md:text-[1.375rem]">{title}</h3>
          {index && <span className="text-[0.75rem] tabular-nums text-mute">{index}</span>}
        </div>
        <p className="mt-2 max-w-[34ch] text-[0.9375rem] leading-relaxed text-text/65">{description}</p>
      </div>
    </div>
  );
};
