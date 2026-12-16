import {useRef, type MouseEvent} from 'react';
import {brand, contact} from '../content';
import {useReveals} from '../hooks/useReveals';
import {ContainerScroll} from './ContainerScroll';
import {Chars, Eyebrow, Split} from './fx';

/** A button that leans toward the cursor. */
function Magnet({href, children, primary, external}: {href: string; children: string; primary?: boolean; external?: boolean}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const move = (e: MouseEvent) => {
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * 0.28;
    const y = (e.clientY - (r.top + r.height / 2)) * 0.4;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };
  const leave = () => {
    ref.current!.style.transform = '';
  };
  return (
    <a
      ref={ref}
      href={href}
      {...(external ? {target: '_blank', rel: 'noreferrer'} : {})}
      onMouseMove={move}
      onMouseLeave={leave}
      className={`inline-flex items-center rounded-full px-7 py-4 text-[0.9375rem] transition-[transform,background-color,color] duration-300 ease-out ${primary ? 'bg-paper text-ink hover:bg-accent' : 'text-paper ring-1 ring-white/25 hover:bg-white/10'}`}
    >
      {children}
    </a>
  );
}

/** Contact: no form, no backend. The address is the page. */
export function Contact() {
  const ref = useReveals<HTMLElement>();
  return (
    <section ref={ref} id="contact" aria-labelledby="contact-title" className="relative overflow-hidden bg-ink px-4 pt-20 pb-28 sm:px-6 md:px-[6vw] md:pt-28 md:pb-40">
      <Eyebrow text={contact.eyebrow} />
      <h2 id="contact-title" className="head mt-6 text-display text-paper">
        <Split text="Have a brand to build?" />
      </h2>
      <p className="mt-5 max-w-[34rem] text-body text-text/70" data-reveal="rise" style={{['--d' as string]: '200ms'}}>
        {contact.body}
      </p>

      <ContainerScroll className="mt-14 md:mt-20">
        <a href={`mailto:${brand.email}`} className="group relative block w-fit max-w-full" aria-label={`Email ${brand.email}`}>
          <span className="head block text-[clamp(1rem,4.4vw,3.5rem)] leading-[1.1] text-paper md:text-[clamp(2rem,5.2vw,6.5rem)]" style={{letterSpacing: '-0.045em'}}>
            <Chars text={brand.email} />
          </span>
          <span className="mt-3 block h-[3px] origin-left scale-x-0 bg-accent transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
        </a>

        <div className="mt-12 flex flex-wrap gap-3" data-reveal="rise" style={{['--d' as string]: '350ms'}}>
          <Magnet href={`mailto:${brand.email}`} primary>
            Write to me
          </Magnet>
          <Magnet href={brand.linkedin} external>
            LinkedIn
          </Magnet>
        </div>
      </ContainerScroll>
    </section>
  );
}
