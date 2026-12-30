import type {CSSProperties, ReactNode} from 'react';
import {TiltCard} from './tilt-card';
import {cn} from '@/lib/utils';
import {asset} from '@/lib/asset';

/** Aceternity bento grid, restyled to this site's ink palette. */
export const BentoGrid = ({className, children}: {className?: string; children?: ReactNode}) => (
  <div className={cn('mx-auto grid max-w-[1600px] grid-cols-1 gap-3 sm:grid-cols-2 md:auto-rows-[20rem] md:gap-4 lg:grid-cols-4', className)}>{children}</div>
);

export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  index,
  tags,
  img,
  pos,
  reveal,
  delay = 0,
}: {
  className?: string;
  title?: ReactNode;
  description?: ReactNode;
  header?: ReactNode;
  index?: string;
  tags?: string[];
  img?: string;
  pos?: string;
  reveal?: string;
  delay?: number;
}) => (
  <div data-reveal={reveal} style={{'--d': `${delay}ms`} as CSSProperties} className={className}>
    <TiltCard className="group/bento flex flex-col justify-between overflow-hidden rounded-[20px] bg-ink-2 p-5 ring-1 ring-white/10 transition-shadow duration-500 hover:bg-[#111a2b] hover:shadow-[0_26px_60px_-30px_rgb(242_178_107/0.35)] hover:ring-amber/35 md:p-6">
      {/* Accent hairline that draws across the top edge on hover. */}
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-500 ease-out group-hover/bento:scale-x-100" />
      {img && (
        <img
          src={asset(`cards/${img}.webp`)}
          alt=""
          loading="lazy"
          decoding="async"
          style={{objectPosition: pos}}
          className="pointer-events-none absolute inset-x-0 top-0 h-3/5 w-full object-cover opacity-45 transition-[opacity,transform] duration-700 ease-out [mask-image:linear-gradient(to_bottom,black_30%,transparent)] group-hover/bento:scale-105 group-hover/bento:opacity-70"
        />
      )}
      <div className="relative min-h-0 flex-1">
        <span aria-hidden="true" className="absolute inset-0 [background-image:radial-gradient(rgba(233,228,216,0.12)_1px,transparent_1px)] [background-size:14px_14px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <div className="relative h-full">{header}</div>
      </div>
      <div className="relative mt-4 transition-transform duration-500 ease-out group-hover/bento:-translate-y-1">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="head text-[1.25rem] text-paper md:text-[1.375rem]">{title}</h3>
          {index && <span className="text-[0.75rem] tabular-nums text-accent">{index}</span>}
        </div>
        <p className="mt-2 max-w-[34ch] text-[0.9375rem] leading-relaxed text-text/65">{description}</p>
        {tags && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <li key={t} className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[0.6875rem] text-text/75 ring-1 ring-white/8">
                {t}
              </li>
            ))}
          </ul>
        )}
      </div>
    </TiltCard>
  </div>
);
