import type {ReactNode} from 'react';
import {skills} from '../content';
import {useReveals} from '../hooks/useReveals';
import {BentoGrid, BentoGridItem} from './ui/bento-grid';
import {ContainerScroll} from './ContainerScroll';
import {Eyebrow, Split} from './fx';

/**
 * Small drawn illustrations, one per skill. Every one runs off the card's
 * `.is-in` class (see index.css) so each plays when its card arrives.
 */
const stroke = 'rgba(233,228,216,0.55)';
const Svg = ({children, className = ''}: {children: ReactNode; className?: string}) => (
  <svg viewBox="0 0 200 110" className={`h-full w-full ${className}`} fill="none" aria-hidden="true">
    {children}
  </svg>
);

const visuals: ReactNode[] = [
  // Brand strategy: rings widening from one point.
  <Svg key="0">
    {[14, 30, 48, 68].map((r, i) => (
      <circle key={r} cx="100" cy="55" r={r} stroke={i === 0 ? '#ff5b2e' : stroke} strokeOpacity={i === 0 ? 1 : 0.6 - i * 0.12} className="viz-ring" style={{transitionDelay: `${i * 140}ms`}} />
    ))}
    <circle cx="100" cy="55" r="3.5" fill="#ff5b2e" />
  </Svg>,
  // Performance: bars rising, the last one the accent.
  <Svg key="1">
    <path d="M10 100H190" stroke={stroke} strokeOpacity="0.3" />
    {[28, 44, 36, 60, 52, 82].map((h, i) => (
      <rect key={i} x={20 + i * 28} y={100 - h} width="16" height={h} rx="3" fill={i === 5 ? '#ff5b2e' : stroke} fillOpacity={i === 5 ? 1 : 0.35} className="viz-bar" style={{transitionDelay: `${i * 90}ms`}} />
    ))}
  </Svg>,
  // Launches: a trajectory that draws, then lands on a point.
  <Svg key="2">
    <path d="M10 98 C 50 96, 70 20, 120 28 S 175 60, 188 16" stroke={stroke} strokeOpacity="0.8" strokeWidth="1.5" strokeDasharray="2 5" />
    <path d="M10 98 C 50 96, 70 20, 120 28 S 175 60, 188 16" stroke="#ff5b2e" strokeWidth="2" pathLength={1} className="viz-draw" />
    <circle cx="188" cy="16" r="4" fill="#ff5b2e" className="viz-pop" />
  </Svg>,
  // Label and packaging: a label sheet with its fold lines.
  <Svg key="3">
    <rect x="52" y="12" width="96" height="86" rx="6" stroke={stroke} strokeOpacity="0.7" className="viz-fade" />
    <rect x="62" y="22" width="76" height="22" rx="3" fill="#ff5b2e" className="viz-slide" />
    {[54, 64, 74, 84].map((y, i) => (
      <rect key={y} x="62" y={y} width={[76, 58, 66, 40][i]} height="4" rx="2" fill={stroke} fillOpacity="0.45" className="viz-slide" style={{transitionDelay: `${(i + 1) * 110}ms`}} />
    ))}
  </Svg>,
  // Vendors: nodes linking to one centre.
  <Svg key="4">
    {[[24, 24], [24, 86], [176, 24], [176, 86], [100, 10]].map(([x, y], i) => (
      <g key={i}>
        <path d={`M100 58 L${x} ${y}`} stroke={stroke} strokeOpacity="0.5" pathLength={1} className="viz-draw" style={{transitionDelay: `${i * 120}ms`}} />
        <circle cx={x} cy={y} r="5" fill="#0e1523" stroke={stroke} className="viz-pop" style={{transitionDelay: `${i * 120 + 400}ms`}} />
      </g>
    ))}
    <circle cx="100" cy="58" r="9" fill="#ff5b2e" />
  </Svg>,
  // Influencer: signal waves leaving a point.
  <Svg key="5">
    <circle cx="40" cy="55" r="5" fill="#ff5b2e" />
    {[18, 36, 54, 72, 90].map((r, i) => (
      <path key={r} d={`M${40 + r * 0.55} ${55 - r * 0.8} A ${r} ${r} 0 0 1 ${40 + r * 0.55} ${55 + r * 0.8}`} stroke={stroke} strokeOpacity={0.9 - i * 0.15} strokeWidth="1.5" className="viz-fade" style={{transitionDelay: `${i * 130}ms`}} />
    ))}
  </Svg>,
  // E-commerce: a grid of storefront tiles filling in.
  <Svg key="6">
    {Array.from({length: 18}, (_, i) => (
      <rect key={i} x={14 + (i % 6) * 30} y={14 + Math.floor(i / 6) * 30} width="24" height="24" rx="5" fill={i === 8 ? '#ff5b2e' : stroke} fillOpacity={i === 8 ? 1 : 0.14 + ((i * 7) % 5) * 0.06} className="viz-pop" style={{transitionDelay: `${(i * 53) % 700}ms`}} />
    ))}
  </Svg>,
  // Video: a timeline with clips and a playhead.
  <Svg key="7">
    <rect x="10" y="30" width="64" height="18" rx="4" fill={stroke} fillOpacity="0.3" className="viz-slide" />
    <rect x="78" y="30" width="48" height="18" rx="4" fill="#ff5b2e" className="viz-slide" style={{transitionDelay: '120ms'}} />
    <rect x="130" y="30" width="60" height="18" rx="4" fill={stroke} fillOpacity="0.3" className="viz-slide" style={{transitionDelay: '240ms'}} />
    <rect x="10" y="56" width="96" height="14" rx="4" fill={stroke} fillOpacity="0.22" className="viz-slide" style={{transitionDelay: '180ms'}} />
    <rect x="110" y="56" width="80" height="14" rx="4" fill={stroke} fillOpacity="0.22" className="viz-slide" style={{transitionDelay: '300ms'}} />
    <path d="M102 16V92" stroke="#fff" strokeWidth="1.5" className="viz-playhead" />
  </Svg>,
  // Graphic design: an artboard with shapes dropping in.
  <Svg key="8">
    <rect x="46" y="10" width="108" height="90" rx="6" stroke={stroke} strokeOpacity="0.7" className="viz-fade" />
    <circle cx="82" cy="46" r="20" fill="#ff5b2e" className="viz-pop" />
    <rect x="96" y="40" width="42" height="42" rx="5" fill={stroke} fillOpacity="0.3" className="viz-pop" style={{transitionDelay: '160ms'}} />
    <path d="M58 88H130" stroke={stroke} strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" className="viz-slide" style={{transitionDelay: '300ms'}} />
  </Svg>,
  // Websites: a browser window with a page building in.
  <Svg key="9">
    <rect x="22" y="10" width="156" height="92" rx="7" stroke={stroke} strokeOpacity="0.7" className="viz-fade" />
    <path d="M22 28H178" stroke={stroke} strokeOpacity="0.4" />
    <circle cx="34" cy="19" r="2.5" fill="#ff5b2e" className="viz-pop" />
    <rect x="34" y="40" width="70" height="10" rx="3" fill={stroke} fillOpacity="0.5" className="viz-slide" style={{transitionDelay: '120ms'}} />
    <rect x="34" y="56" width="46" height="6" rx="3" fill={stroke} fillOpacity="0.3" className="viz-slide" style={{transitionDelay: '220ms'}} />
    <rect x="116" y="40" width="50" height="50" rx="5" fill="#ff5b2e" className="viz-pop" style={{transitionDelay: '300ms'}} />
  </Svg>,
];

// Four columns: 2+1+1 / 1+1+2 / 2+2 / 2+2. Each card enters a different way.
const layout = [
  {span: 'lg:col-span-2', reveal: 'left'},
  {span: '', reveal: 'rise'},
  {span: '', reveal: 'scale'},
  {span: '', reveal: 'rise'},
  {span: '', reveal: 'scale'},
  {span: 'lg:col-span-2', reveal: 'right'},
  {span: 'lg:col-span-2', reveal: 'left'},
  {span: 'lg:col-span-2', reveal: 'right'},
  {span: 'lg:col-span-2', reveal: 'left'},
  {span: 'lg:col-span-2', reveal: 'right'},
];

export function Skills() {
  const ref = useReveals<HTMLElement>(true);
  return (
    <section ref={ref} id="skills" aria-labelledby="skills-title" className="relative bg-ink px-4 py-28 sm:px-6 md:px-[6vw] md:py-40">
      <div className="max-w-3xl">
        <Eyebrow text={skills.eyebrow} />
        <h2 id="skills-title" className="head mt-6 text-display text-paper">
          <Split text="Strategy to finished creative, under one roof." />
        </h2>
      </div>

      <ContainerScroll className="mt-14 md:mt-20">
        <BentoGrid>
          {skills.items.map((s, i) => (
            <BentoGridItem
              key={s.title}
              title={s.title}
              description={s.body}
              index={String(i + 1).padStart(2, "0")}
              tags={'tags' in s ? s.tags : undefined}
              img={s.img}
              pos={s.pos}
              header={<div className="viz mx-auto h-full max-h-[8.5rem] w-full max-w-[17rem] md:max-h-[11rem]">{visuals[i]}</div>}
              className={layout[i].span}
              reveal={layout[i].reveal}
              delay={(i % 4) * 80}
            />
          ))}
        </BentoGrid>
      </ContainerScroll>
    </section>
  );
}
