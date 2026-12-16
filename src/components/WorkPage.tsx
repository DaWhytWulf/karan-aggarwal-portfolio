import {useEffect, useRef, useState} from 'react';
import {brand, freelance, kinds, type Engagement, type Kind, type Shot} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {useReveals} from '../hooks/useReveals';
import {asset} from '../lib/asset';
import {startScroll} from '../lib/scroll';
import {Footer} from './Chrome';
import {Eyebrow, Split} from './fx';

const block = (e: React.SyntheticEvent) => e.preventDefault();
const home = import.meta.env.BASE_URL;

type Open = {e: Engagement; i: number} | null;

/** One full-size image at a time, with arrow keys and Escape. A native dialog gives focus handling for free. */
function Lightbox({open, setOpen}: {open: Open; setOpen: (o: Open) => void}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const step = (by: number) => {
    if (!open) return;
    const n = open.e.shots.length;
    setOpen({e: open.e, i: (open.i + by + n) % n});
  };
  const shot = open?.e.shots[open.i];
  return (
    <dialog
      ref={ref}
      aria-label={shot ? shot.alt : 'Image viewer'}
      onClose={() => setOpen(null)}
      onClick={(ev) => ev.target === ev.currentTarget && setOpen(null)}
      onKeyDown={(ev) => {
        if (ev.key === 'ArrowRight') step(1);
        if (ev.key === 'ArrowLeft') step(-1);
      }}
      className="m-auto max-h-[92svh] max-w-[min(94vw,1400px)] bg-transparent p-0 text-paper backdrop:bg-ink/90 backdrop:backdrop-blur-sm"
    >
      {shot && open && (
        <div className="relative">
          <img
            src={asset(shot.src)}
            alt={shot.alt}
            draggable={false}
            onContextMenu={open.e.protect ? block : undefined}
            className="mx-auto max-h-[82svh] max-w-full rounded-[12px] object-contain"
          />
          <div className="mt-4 flex items-center justify-between gap-4 px-1 text-[0.9375rem]">
            <p className="text-text/75">
              {open.e.client}
              <span className="text-mute">
                {' '}
                {open.i + 1} / {open.e.shots.length}
              </span>
            </p>
            <div className="flex gap-2">
              {open.e.shots.length > 1 && (
                <>
                  <button type="button" onClick={() => step(-1)} className="rounded-full px-4 py-2 ring-1 ring-white/25 transition-colors hover:bg-white/10" aria-label="Previous image">
                    Previous
                  </button>
                  <button type="button" onClick={() => step(1)} className="rounded-full px-4 py-2 ring-1 ring-white/25 transition-colors hover:bg-white/10" aria-label="Next image">
                    Next
                  </button>
                </>
              )}
              <button type="button" onClick={() => setOpen(null)} className="rounded-full bg-paper px-4 py-2 text-ink transition-colors hover:bg-accent">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

function Picture({shot, e, i, onOpen}: {shot: Shot; e: Engagement; i: number; onOpen: (o: Open) => void}) {
  const frame = (
    <div className="overflow-hidden rounded-[10px] bg-ink-2 ring-1 ring-white/10" style={{aspectRatio: shot.ratio ?? '1/1'}}>
      <img
        src={asset(shot.src)}
        alt={shot.alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        onContextMenu={e.protect ? block : undefined}
        className={`size-full object-cover transition-transform duration-500 group-hover/pic:scale-[1.03] ${e.protect ? 'select-none' : ''}`}
      />
    </div>
  );
  return shot.link ? (
    <a href={shot.link} target="_blank" rel="noreferrer" className="group/pic block">
      {frame}
    </a>
  ) : (
    <button type="button" onClick={() => onOpen({e, i})} aria-label={`View larger: ${shot.alt}`} className="group/pic block w-full text-left">
      {frame}
    </button>
  );
}

function Item({e, onOpen}: {e: Engagement; onOpen: (o: Open) => void}) {
  const n = e.shots.length;
  const cols = n === 1 ? 'grid-cols-1' : e.wide ? 'grid-cols-2' : n === 3 ? 'grid-cols-3' : 'grid-cols-2 lg:grid-cols-3';
  return (
    <article className="work-in grid gap-8 border-t border-white/10 py-12 md:grid-cols-[minmax(0,3fr)_minmax(0,8fr)] md:gap-12 md:py-16">
      <div className="md:sticky md:top-40 md:self-start">
        <p className="text-[0.9375rem] font-medium text-accent">{e.tag}</p>
        <h2 className="head mt-2 text-[clamp(1.5rem,2.4vw,2.25rem)] leading-[1.05] text-paper">{e.client}</h2>
        <p className="mt-3 text-[0.9375rem] text-mute">{e.role}</p>
        <p className="mt-4 text-body text-text/70">{e.body}</p>
        {e.link && (
          <a href={e.link.href} target="_blank" rel="noreferrer" className="mt-5 inline-block text-paper underline decoration-accent underline-offset-4 transition-colors hover:text-accent">
            {e.link.label}
          </a>
        )}
      </div>
      <div>
        {e.video && (
          <video
            className="mb-4 aspect-video w-full rounded-[10px] bg-ink-2 ring-1 ring-white/10"
            src={asset(e.video.src)}
            poster={asset(e.video.poster)}
            controls
            playsInline
            preload="none"
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            onContextMenu={block}
          />
        )}
        <div className={`grid gap-3 ${cols}`}>
          {e.shots.map((s, i) => (
            <Picture key={s.src} shot={s} e={e} i={i} onOpen={onOpen} />
          ))}
        </div>
      </div>
    </article>
  );
}

/** The full body of work, filterable by discipline. */
export function WorkPage() {
  const reduced = useReducedMotion();
  useEffect(() => startScroll(reduced), [reduced]);
  const ref = useReveals<HTMLElement>();
  const [filter, setFilter] = useState<Kind | 'all'>('all');
  const [open, setOpen] = useState<Open>(null);

  const shown = freelance.items.filter((e) => filter === 'all' || e.kinds.includes(filter));
  const visual = shown.filter((e) => e.shots.length > 0);
  const textOnly = shown.filter((e) => e.shots.length === 0);
  const count = (k: Kind | 'all') => freelance.items.filter((e) => k === 'all' || e.kinds.includes(k)).length;
  const chips: {id: Kind | 'all'; label: string}[] = [{id: 'all', label: 'All'}, ...kinds];

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 text-paper">
        <div className="flex items-center justify-between bg-ink/70 px-4 py-4 backdrop-blur-md sm:px-6 sm:py-5 md:px-[6vw]">
          <a href={home} className="wide text-[0.8125rem] tracking-[0.06em]" aria-label={`${brand.name}, home`}>
            {brand.wordmark}
          </a>
          <nav aria-label="Primary" className="flex items-center gap-6">
            <a href={home} className="text-[0.9375rem] text-paper/75 transition-colors hover:text-paper">
              Home
            </a>
            <a href={`mailto:${brand.email}`} className="rounded-full bg-paper px-5 py-2.5 text-[0.875rem] text-ink transition-colors hover:bg-accent max-sm:hidden">
              Say hi
            </a>
          </nav>
        </div>
      </header>
      <main>
        <section ref={ref} id="top" aria-labelledby="work-title" className="relative bg-ink px-4 pt-36 pb-24 sm:px-6 md:px-[6vw] md:pt-48 md:pb-32">
          <Eyebrow text={freelance.eyebrow} />
          <h1 id="work-title" className="head mt-6 text-display text-paper">
            <Split text={freelance.heading} />
          </h1>
          <p className="mt-5 max-w-[34rem] text-body text-text/70" data-reveal="rise" style={{['--d' as string]: '200ms'}}>
            {freelance.body}
          </p>

          <div role="group" aria-label="Filter by discipline" className="sticky top-[4.25rem] z-40 -mx-4 mt-12 flex gap-2 overflow-x-auto bg-ink/85 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 md:top-[5rem] md:-mx-[6vw] md:mt-16 md:px-[6vw]">
            {chips.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={filter === c.id}
                onClick={() => setFilter(c.id)}
                className={`shrink-0 rounded-full px-5 py-2.5 text-[0.9375rem] transition-colors ${filter === c.id ? 'bg-paper text-ink' : 'text-paper ring-1 ring-white/25 hover:bg-white/10'}`}
              >
                {c.label} <span className={filter === c.id ? 'text-ink/60' : 'text-mute'}>{count(c.id)}</span>
              </button>
            ))}
          </div>

          <div key={filter} className="mt-6 md:mt-10">
            {visual.map((e) => (
              <Item key={e.client} e={e} onOpen={setOpen} />
            ))}

            {textOnly.length > 0 && (
              <div className="work-in border-t border-white/10 pt-12 md:pt-16">
                <h2 className="head text-[clamp(1.5rem,2.4vw,2.25rem)] text-paper">More work</h2>
                <ul className="mt-8 grid gap-4 md:grid-cols-2">
                  {textOnly.map((e) => (
                    <li key={e.client} className="rounded-[20px] bg-ink-2 p-6 ring-1 ring-white/10 md:p-8">
                      <p className="text-[0.9375rem] font-medium text-accent">{e.tag}</p>
                      <h3 className="head mt-2 text-[1.25rem] text-paper md:text-[1.5rem]">{e.client}</h3>
                      <p className="mt-2 text-[0.9375rem] text-mute">{e.role}</p>
                      <p className="mt-4 text-body text-text/70">{e.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <Lightbox open={open} setOpen={setOpen} />
    </>
  );
}
