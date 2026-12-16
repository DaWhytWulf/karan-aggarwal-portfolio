import {useEffect, useRef} from 'react';

/**
 * Watches every `[data-reveal]` element inside the returned ref's element and
 * adds `.is-in` the first time each one is seen.
 *
 * Each section owns its own observer (rather than one page-level query at
 * mount) so elements that mount later — or re-mount on hot reload — are
 * never left stuck in their hidden state.
 */
export function useReveals<T extends HTMLElement>(replay = false) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    // Illustrations replay every LOOP ms (a round takes ~3s, then a pause of about 5s).
    const LOOP = 8000;
    const timers = new Map<Element, number>();
    const stop = (el: Element) => {
      window.clearTimeout(timers.get(el));
      timers.delete(el);
    };
    const loop = (el: Element) => {
      stop(el);
      timers.set(
        el,
        window.setTimeout(() => {
          el.classList.add('viz-reset');
          requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('viz-reset')));
          loop(el);
        }, LOOP),
      );
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            if (replay) {
              entry.target.classList.remove('is-in'); // out of view: arm it to play again
              stop(entry.target);
            }
            return;
          }
          entry.target.classList.add('is-in');
          if (!replay) io.unobserve(entry.target);
          else if (entry.target.querySelector('[class*="viz-"]')) loop(entry.target);
        });
      },
      {rootMargin: '0px 0px -10% 0px'},
    );

    const watch = () =>
      root.querySelectorAll(replay ? '[data-reveal]' : '[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));
    watch();

    // Pick up anything React adds later.
    const mo = new MutationObserver(watch);
    mo.observe(root, {childList: true, subtree: true});

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      mo.disconnect();
      io.disconnect();
    };
  }, [replay]);

  return ref;
}
