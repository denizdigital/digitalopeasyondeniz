import { useEffect, useRef, useState } from 'react';
import './operatorClosing.css';

type Props = { quote: string; back: string; cta: { href: string; label: string } };
const MOBILE_DELAY = 5000;

// The Operator: one shared closing for every page (white-haired v2 character). Two messages share one bubble, stacked in
// the same grid cell so the bubble never changes height. Desktop: pointer hover or keyboard focus on the bubble turns to
// the second message (with a short settle delay so a pass of the pointer does not flicker it). Touch screens: once the
// bubble has been really visible for 5 s it turns once per visit; the timer pauses off screen and in a hidden tab, and
// a tap switches by hand at any time. Every timer and observer is cleared on unmount.
export function OperatorClosing({ quote, back, cta }: Props) {
  const root = useRef<HTMLElement>(null), bubble = useRef<HTMLButtonElement>(null);
  const [flipped, setFlipped] = useState(false);
  const hoverTimer = useRef(0), manual = useRef(false);

  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let visible = false, left = MOBILE_DELAY, started = 0, timer = 0, done = false;
    const pause = () => { if (timer) { window.clearTimeout(timer); timer = 0; left -= performance.now() - started; } };
    const run = () => {
      if (done || manual.current || timer || !visible || document.hidden) return;
      started = performance.now();
      timer = window.setTimeout(() => { timer = 0; done = true; setFlipped(true); }, Math.max(0, left));
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.intersectionRatio >= .6;
      if (visible) run(); else pause();
      // Leaving the screen entirely ends the visit: the next visit starts again from the first message.
      if (!e.isIntersecting) { done = false; manual.current = false; left = MOBILE_DELAY; setFlipped(false); }
    }, { threshold: [0, .6] });
    const onVisibility = () => { if (document.hidden) pause(); else run(); };
    io.observe(bubble.current ?? el);
    document.addEventListener('visibilitychange', onVisibility);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', onVisibility); window.clearTimeout(timer); };
  }, []);
  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  const hover = (on: boolean) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setFlipped(on), on ? 90 : 220);
  };
  return <section ref={root} className="operator-closing" aria-label="The Operator">
    <div className="operator-panel">
      <div className="operator-surface" aria-hidden="true"/>
      <img className="operator-portrait" src="/brand/operator/the-operator-v2.webp" alt="" width="1100" height="983" loading="lazy" decoding="async"/>
      <div className="operator-talk">
        <button ref={bubble} type="button" className="operator-quote" data-flipped={flipped} aria-pressed={flipped}
          aria-label={(flipped ? back : quote) + (flipped ? ' — ilk mesaja dön' : ' — ikinci mesajı göster')}
          onPointerEnter={e => { if (e.pointerType === 'mouse') hover(true); }} onPointerLeave={e => { if (e.pointerType === 'mouse') hover(false); }}
          onFocus={e => { if (e.currentTarget.matches(':focus-visible')) hover(true); }} onBlur={() => hover(false)}
          onClick={() => { manual.current = true; window.clearTimeout(hoverTimer.current); setFlipped(f => !f); }}>
          <span className="operator-quote-text" aria-hidden={flipped}>{quote}</span>
          <span className="operator-quote-text operator-quote-back" aria-hidden={!flipped}>{back}</span>
          <span className="operator-dots" aria-hidden="true"><i data-on={!flipped}/><i data-on={flipped}/></span>
        </button>
        <div className="operator-sign">
          <h3 className="operator-signature"><span>The</span>{' '}<em>Operator</em></h3>
          <a className="operator-cta" href={cta.href}>{cta.label}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg></a>
        </div>
      </div>
    </div>
  </section>;
}
