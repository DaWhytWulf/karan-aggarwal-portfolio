import {useEffect, useRef, useState, type MouseEvent} from 'react';
import {brand, nav} from '../content';
import {clamp} from '../lib/math';
import {onFrame, scrollToHash} from '../lib/scroll';

function go(e: MouseEvent<HTMLAnchorElement>, then?: () => void) {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  then?.();
  scrollToHash(hash);
}

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 text-paper">
      <div className="flex items-center justify-between bg-ink/70 px-4 py-4 backdrop-blur-md sm:px-6 sm:py-5 md:px-[6vw]">
        <a href="#top" onClick={(e) => go(e)} className="flex items-center gap-2.5" aria-label={`${brand.name}, back to top`}>
          <span className="wide text-[0.8125rem] tracking-[0.06em]">{brand.wordmark}</span>
        </a>
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {nav.map((item) => (
            <a key={item.href} href={item.href} onClick={(e) => go(e)} className="font-mono text-label text-paper/75 uppercase transition-colors hover:text-paper">
              {item.label}
            </a>
          ))}
          <a href="#contact" onClick={(e) => go(e)} className="rounded-full bg-paper px-5 py-2.5 font-mono text-label text-ink uppercase transition-colors hover:bg-accent">
            Say hi
          </a>
        </nav>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="menu" className="font-mono text-label uppercase md:hidden">
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <div id="menu" inert={!open} className={`fixed inset-0 -z-10 flex flex-col justify-center gap-6 bg-ink/95 px-6 backdrop-blur-xl transition-opacity md:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        {nav.map((item, i) => (
          <a key={item.href} href={item.href} onClick={(e) => go(e, () => setOpen(false))} className="wide flex items-baseline gap-4 text-[1.75rem] uppercase">
            <span className="font-mono text-label text-accent">0{i + 1}</span>
            {item.label}
          </a>
        ))}
      </div>
    </header>
  );
}

export function Footer() {
  const big = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  useEffect(
    () =>
      onFrame(() => {
        const el = root.current;
        if (!el || !big.current) return;
        const r = el.getBoundingClientRect();
        const p = clamp((window.innerHeight - r.top) / r.height);
        big.current.style.transform = `translate3d(0, ${(1 - p) * 55}%, 0)`;
        big.current.style.opacity = String(0.25 + p * 0.75);
      }),
    [],
  );
  return (
    <footer ref={root} className="overflow-hidden border-t border-white/10 bg-ink px-4 pt-8 sm:px-6 md:px-[6vw]">
      <div className="flex flex-col gap-4 text-[0.8125rem] text-mute md:flex-row md:items-center md:justify-between">
        <span className="text-paper/80">
          © {new Date().getFullYear()} {brand.name}. {brand.place}.
        </span>
        <span className="flex gap-6">
          <a href={brand.linkedin} target="_blank" rel="noreferrer" className="hover:text-paper">
            LinkedIn
          </a>
          <a href={`mailto:${brand.email}`} className="hover:text-paper">
            Email
          </a>
          <a href="#top" onClick={(e) => go(e)} className="hover:text-paper">
            Back to top
          </a>
        </span>
      </div>
      <div ref={big} aria-hidden="true" className="head mt-10 pb-[1.6vw] text-center leading-[0.95] whitespace-nowrap text-paper select-none will-change-transform" style={{fontSize: 'clamp(1.5rem, 8.6vw, 14rem)', letterSpacing: '-0.015em'}}>
        Karan Aggarwal
      </div>
    </footer>
  );
}
