import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';

// One mechanism for every horizontal card track on the site. The track is a native scroll-snap scroller, so touch
// swipes and trackpads scroll it directly and vertical page scroll is never captured. On top of that:
// - arrows step to the next or previous card's snap position (measured from the cards, not a fixed width),
// - a mouse can drag the track (touch and pen keep the native gesture), and a drag does not count as a click,
// - arrow keys, Home and End work while the track has focus,
// - edges and the active card are re-measured on scroll, resize, image load, font load and orientation change.
const lastIndex = (list: number[], test: (x: number) => boolean) => { for (let i = list.length - 1; i >= 0; i--) if (test(list[i])) return i; return -1; };
export function useCarousel(track: RefObject<HTMLElement | null>) {
  const [state, setState] = useState({ first: true, last: false, index: 0, count: 0 });
  const drag = useRef<{ x: number; left: number; moved: boolean; id: number } | null>(null);
  const suppress = useRef(false);

  const positions = useCallback(() => {
    const el = track.current;
    if (!el) return [];
    const max = el.scrollWidth - el.clientWidth;
    const start = parseFloat(getComputedStyle(el).scrollPaddingInlineStart) || 0;
    const base = el.getBoundingClientRect().left - el.scrollLeft;
    return Array.from(el.children as HTMLCollectionOf<HTMLElement>).map(card => Math.max(0, Math.min(max, card.getBoundingClientRect().left - base - start)));
  }, [track]);

  const sync = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const list = positions();
    const max = el.scrollWidth - el.clientWidth;
    const first = el.scrollLeft <= 2, last = el.scrollLeft >= max - 2;
    let index = 0;
    list.forEach((x, i) => { if (Math.abs(x - el.scrollLeft) < Math.abs(list[index] - el.scrollLeft)) index = i; });
    if (last) index = list.length - 1;
    setState(old => old.first === first && old.last === last && old.index === index && old.count === list.length ? old : { first, last, index, count: list.length });
  }, [positions, track]);

  const goTo = useCallback((index: number) => {
    const el = track.current;
    if (!el) return;
    const list = positions();
    const target = list[Math.max(0, Math.min(list.length - 1, index))] ?? 0;
    el.scrollTo({ left: target, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }, [positions, track]);

  const step = useCallback((direction: number) => {
    const el = track.current;
    if (!el) return;
    const list = positions();
    // The next card to the right (or left) of where the track is now, so every press moves by exactly one card.
    const target = direction > 0 ? list.findIndex(x => x > el.scrollLeft + 4) : lastIndex(list, x => x < el.scrollLeft - 4);
    if (target >= 0) goTo(target);
  }, [goTo, positions, track]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    Array.from(el.children).forEach(child => observer.observe(child));
    el.addEventListener('scroll', sync, { passive: true });
    el.addEventListener('load', sync, true);
    addEventListener('orientationchange', sync);
    document.fonts?.ready.then(sync).catch(() => {});
    return () => { observer.disconnect(); el.removeEventListener('scroll', sync); el.removeEventListener('load', sync, true); removeEventListener('orientationchange', sync); };
  }, [sync, track]);

  const handlers = {
    onKeyDown(event: KeyboardEvent) {
      const keys: Record<string, () => void> = { ArrowRight: () => step(1), ArrowLeft: () => step(-1), Home: () => goTo(0), End: () => goTo(state.count - 1) };
      if (keys[event.key] && !(event.target as HTMLElement).matches('input, textarea, select')) { event.preventDefault(); keys[event.key](); }
    },
    onPointerDown(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || event.button !== 0 || !track.current) return;
      drag.current = { x: event.clientX, left: track.current.scrollLeft, moved: false, id: event.pointerId };
    },
    onPointerMove(event: PointerEvent) {
      const d = drag.current, el = track.current;
      if (!d || !el || event.pointerId !== d.id) return;
      const dx = event.clientX - d.x;
      if (!d.moved && Math.abs(dx) < 6) return;
      if (!d.moved) { d.moved = true; el.setPointerCapture(d.id); el.dataset.dragging = ''; }
      el.scrollLeft = d.left - dx;
    },
    onPointerUp(event: PointerEvent) {
      const d = drag.current, el = track.current;
      drag.current = null;
      if (!d || !el || !d.moved) return;
      delete el.dataset.dragging;
      if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId);
      suppress.current = true;
      // Settle on the nearest card in the drag direction.
      const list = positions();
      const dir = Math.sign(d.left - el.scrollLeft);
      const target = dir > 0 ? list.findIndex(x => x >= el.scrollLeft - 4) : lastIndex(list, x => x <= el.scrollLeft + 4);
      goTo(target < 0 ? (dir > 0 ? list.length - 1 : 0) : target);
    },
    onClickCapture(event: React.MouseEvent) { if (suppress.current) { suppress.current = false; event.preventDefault(); event.stopPropagation(); } },
  };
  return { ...state, step, goTo, handlers, sync };
}
