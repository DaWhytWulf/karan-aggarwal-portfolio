import {useEffect, useRef, useState, type MouseEvent} from 'react';
import {brand, contact} from '../content';
import {useReveals} from '../hooks/useReveals';
import {ContainerScroll} from './ContainerScroll';
import {Chars, Eyebrow, Split} from './fx';

/** Makes an element lean toward the cursor. */
function useMagnet<T extends HTMLElement>() {
  const ref = useRef<T>(null);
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
  return {ref, onMouseMove: move, onMouseLeave: leave};
}

const PILL = 'inline-flex items-center rounded-full px-7 py-4 text-[0.9375rem] transition-[transform,background-color,color] duration-300 ease-out';

/** A button that leans toward the cursor. */
function Magnet({href, children, primary, external}: {href: string; children: string; primary?: boolean; external?: boolean}) {
  const magnet = useMagnet<HTMLAnchorElement>();
  return (
    <a
      {...magnet}
      href={href}
      {...(external ? {target: '_blank', rel: 'noreferrer'} : {})}
      className={`${PILL} ${primary ? 'bg-paper text-ink hover:bg-accent' : 'text-paper ring-1 ring-white/25 hover:bg-white/10'}`}
    >
      {children}
    </a>
  );
}

/** Copies the address; the label confirms it for two seconds. */
function CopyEmail({email}: {email: string}) {
  const [done, setDone] = useState(false);
  const timer = useRef<number>(0);
  const magnet = useMagnet<HTMLButtonElement>();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const t = document.createElement('textarea');
      t.value = email;
      t.setAttribute('readonly', '');
      t.style.position = 'fixed';
      t.style.opacity = '0';
      document.body.appendChild(t);
      t.select();
      document.execCommand('copy');
      t.remove();
    }
    setDone(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(false), 2000);
  };
  return (
    <button
      {...magnet}
      type="button"
      onClick={copy}
      className={`${PILL} text-paper ring-1 ring-white/25 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper`}
    >
      <span aria-live="polite">{done ? 'Copied' : 'Copy email'}</span>
    </button>
  );
}

/** Contact: no form, no backend. The address is the page. */
export function Contact() {
  const ref = useReveals<HTMLElement>();
  const [name, domain] = brand.email.split('@');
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
          <span className="head block text-[clamp(1.75rem,9.5vw,3.5rem)] leading-[1.05] text-paper md:text-[clamp(2rem,6.2vw,7rem)]" style={{letterSpacing: '-0.045em'}}>
            <span className="sr-only">{brand.email}</span>
            <span aria-hidden="true" className="block md:inline">
              <Chars text={name} />
            </span>
            <span aria-hidden="true" className="block md:inline">
              <Chars text={`@${domain}`} />
            </span>
          </span>
          <span className="mt-3 block h-[3px] origin-left scale-x-0 bg-accent transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
        </a>

        <div className="mt-12 flex flex-wrap gap-3" data-reveal="rise" style={{['--d' as string]: '350ms'}}>
          <Magnet href={`mailto:${brand.email}`} primary>
            Write to me
          </Magnet>
          <CopyEmail email={brand.email} />
          <Magnet href={brand.linkedin} external>
            LinkedIn
          </Magnet>
        </div>
      </ContainerScroll>
    </section>
  );
}
