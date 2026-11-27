import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import gsap from 'gsap';
import { services } from './content';
import './flashlight.css';

// Flashlight section after the user's reference component (work/flashlight-user-reference.txt), rebuilt for React/Vite + GSAP:
// a dark curtain, a light that follows the pointer or finger, the nine DDO service names hidden in the dark instead of icons,
// and a CTA that opens the light into the contact form's analysis request. Nothing claims an automatic analysis.
// Word placement is measured, not fixed: each name is placed at the first free spot in a fixed (seeded) order of
// candidate points, never overlapping another name or a padded safe zone around the headline and the button.
// It runs again on resize and after fonts load, so long names never collide at any width.
const TIER = [2, 1, 3, 1, 2, 3, 2, 1, 1];
const TARGET = '/iletisim?konu=analiz';
type Box = { l: number; t: number; r: number; b: number };
const hit = (a: Box, b: Box) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
function candidates(w: number, h: number) {
  const points: [number, number][] = [];
  for (let y = .05; y <= .955; y += .045) for (let x = .08; x <= .925; x += .06) points.push([x * w, y * h]);
  // Deterministic shuffle (fixed seed) so the names scatter evenly instead of filling rows.
  let seed = 7;
  for (let i = points.length - 1; i > 0; i--) { seed = (seed * 16807) % 2147483647; const j = seed % (i + 1); [points[i], points[j]] = [points[j], points[i]]; }
  return points;
}
function layout(root: HTMLElement) {
  const list = root.querySelector<HTMLElement>('.flash-words'), copy = root.querySelector<HTMLElement>('.flash-copy');
  if (!list || !copy) return;
  const W = root.clientWidth, H = root.clientHeight, phone = W < 720;
  const pad = phone ? 14 : 34, gap = phone ? 10 : 22, edge = phone ? 8 : 24;
  const c = copy.getBoundingClientRect(), o = root.getBoundingClientRect();
  const taken: Box[] = [{ l: c.left - o.left - pad, t: c.top - o.top - pad, r: c.right - o.left + pad, b: c.bottom - o.top + pad }];
  const points = candidates(W, H);
  for (const li of Array.from(list.children) as HTMLElement[]) {
    li.hidden = false;
    let placed = false;
    // Try the word's own size first, then the smallest size, before giving up on it.
    for (const tier of [li.dataset.tier, '1']) {
      li.dataset.size = tier;
      const w = li.offsetWidth, h = li.offsetHeight;
      for (const [x, y] of points) {
        const box = { l: x - w / 2 - gap, t: y - h / 2 - gap, r: x + w / 2 + gap, b: y + h / 2 + gap };
        if (box.l + gap < edge || box.r - gap > W - edge || box.t + gap < edge || box.b - gap > H - edge) continue;
        if (taken.some(t => hit(t, box))) continue;
        taken.push(box); li.style.left = x + 'px'; li.style.top = y + 'px'; placed = true; break;
      }
      if (placed) break;
    }
    li.hidden = !placed;
  }
}

export function BlindSpot() {
  const root = useRef<HTMLElement>(null), raf = useRef(0), timer = useRef(0);
  const [lit, setLit] = useState(false), [leaving, setLeaving] = useState(false);

  useEffect(() => () => { cancelAnimationFrame(raf.current); window.clearTimeout(timer.current); gsap.killTweensOf(root.current); }, []);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    let frame = 0;
    const run = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => layout(el)); };
    layout(el);
    const observer = new ResizeObserver(run);
    observer.observe(el);
    document.fonts?.ready.then(run).catch(() => {});
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  // One position write per frame; the light is a CSS radial gradient driven by --x/--y.
  function follow(x: number, y: number) {
    const el = root.current;
    if (!el) return;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const box = el.getBoundingClientRect();
      el.style.setProperty('--x', `${x - box.left}px`);
      el.style.setProperty('--y', `${y - box.top}px`);
    });
    window.clearTimeout(timer.current);
    if (!lit) setLit(true);
  }
  // After a finger lifts the light stays a moment so the found names can be read, then the dark returns.
  const release = (delay: number) => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setLit(false), delay); };

  function start(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    const el = root.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    setLeaving(true);
    // The light widens from the button until the whole section is open, then the copy settles away: no white flash.
    const button = event.currentTarget.getBoundingClientRect(), box = el.getBoundingClientRect();
    el.style.setProperty('--x', `${button.left + button.width / 2 - box.left}px`);
    el.style.setProperty('--y', `${button.top + button.height / 2 - box.top}px`);
    gsap.timeline({ onComplete: () => location.assign(TARGET) })
      .fromTo(el, { '--r': '0px' }, { '--r': `${Math.hypot(box.width, box.height) * 1.1}px`, duration: .85, ease: 'power2.inOut' }, 0)
      .fromTo(el.querySelector('.flash-ring'), { scale: .2, opacity: .9 }, { scale: 26, opacity: 0, duration: .9, ease: 'power2.out' }, 0)
      .to(el.querySelector('.flash-copy'), { opacity: 0, y: -18, filter: 'blur(10px)', duration: .5, ease: 'power2.in' }, .3)
      .to(el, { '--veil': 1, duration: .35, ease: 'none' }, .7);
  }

  return <section ref={root} className="flash" data-lit={lit} data-leaving={leaving} aria-labelledby="flash-title"
    onMouseMove={e => follow(e.clientX, e.clientY)} onMouseLeave={() => release(0)}
    onTouchStart={e => follow(e.touches[0].clientX, e.touches[0].clientY)} onTouchMove={e => follow(e.touches[0].clientX, e.touches[0].clientY)}
    onTouchEnd={() => release(1600)}>
    <ul className="flash-words" aria-hidden="true">{services.map((s, i) => <li key={s.id} data-tier={TIER[i]} data-size={TIER[i]}><span>{s.name}</span></li>)}</ul>
    <div className="flash-curtain" aria-hidden="true"/>
    <span className="flash-cursor" aria-hidden="true"/>
    <span className="flash-ring" aria-hidden="true"/>
    <div className="flash-copy">
      <h2 id="flash-title">Nerede kaybediyorsun?</h2>
      <p className="flash-sub">KÖR NOKTAYI GÖR!</p>
      <a className="flash-cta" href={TARGET} onClick={start}><span>ANALİZİ BAŞLAT</span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M13 3L5 13.5h6L10 21l8-10.5h-6Z"/></svg></i></a>
      <p className="flash-note">Analiz talebiniz iletişim formuna gider; inceleme DDO ekibi tarafından yapılır.</p>
    </div>
    <p className="flash-hint" aria-hidden="true"><span className="fine">Işığı açmak için gezin</span><span className="coarse">Işığı açmak için dokunun</span></p>
  </section>;
}
