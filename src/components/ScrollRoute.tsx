import { useLayoutEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './scrollRoute.css';

gsap.registerPlugin(ScrollTrigger);

// A pinned scene whose camera route is owned by the scroll, forwards and backwards.
// - With footage (`video`), the scroll scrubs the clip's time: one continuous camera move through one real space.
//   Clips must be encoded with dense keyframes (GOP ≤ 6) so seeking stays smooth; see work/visual-requests.json.
// - Without footage, `layers` stand in: each chapter frames a focus point of its picture and the pictures cross-fade.
//   This is a temporary stand-in until the produced footage arrives, and the page says nothing more than that.
// Every chapter title has an entry, a readable hold and an exit; `overlay(i)` can draw chapter-bound graphics on top.
export type RouteChapter = { title: string; text?: string; layer?: number; focus: [number, number, number]; mobileFocus?: [number, number, number] };
type Props = {
  id: string; label: string; chapters: RouteChapter[]; className?: string;
  video?: { desktop: string; mobile?: string; poster: string } | null;
  // A layer is a still or a clip (`video`, with `src` as its poster); a clip is scrubbed across the chapters that use it.
  layers: { src: string; mobile?: string; alt: string; video?: string }[];
  heading?: ReactNode; overlay?: (index: number) => ReactNode; children?: ReactNode;
};

export function ScrollRoute({ id, label, chapters, className = '', video, layers, heading, overlay, children }: Props) {
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const media = gsap.matchMedia();
    media.add({ any: '(min-width: 0px)', reduce: '(prefers-reduced-motion: reduce)', phone: '(max-width: 767px)' }, context => {
      const { reduce, phone } = context.conditions as { reduce: boolean; phone: boolean };
      if (reduce) return;
      el.dataset.live = '';
      const stage = el.querySelector<HTMLElement>('.route-stage')!;
      const titles = Array.from(el.querySelectorAll<HTMLElement>('.route-chapter'));
      const overlays = Array.from(el.querySelectorAll<HTMLElement>('.route-overlay'));
      const clip = el.querySelector<HTMLVideoElement>('.route-media > video');
      const pictures = Array.from(el.querySelectorAll<HTMLElement>('.route-layer'));
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: phone ? .4 : .6, invalidateOnRefresh: true } });
      const SPAN = 1;
      chapters.forEach((c, i) => {
        const at = i * SPAN, [x, y, s] = (phone && c.mobileFocus) || c.focus;
        // Camera: travel to this chapter's framing during the first 45 % of its span, then hold while the title reads.
        if (!clip) {
          const layer = pictures[c.layer ?? 0];
          if (layer) {
            const img = layer.querySelector('img, video')!;
            // Bring the focus point to the centre at scale s, never past the picture's edge.
            const shift = (f: number) => gsap.utils.clamp(-(s - 1) * 50, (s - 1) * 50, (50 - f) * s);
            tl.to(img, { xPercent: shift(x), yPercent: shift(y), scale: s, duration: SPAN * .45, ease: 'power1.inOut' }, at);
            pictures.forEach((p, k) => tl.to(p, { opacity: k === (c.layer ?? 0) ? 1 : 0, duration: SPAN * .3 }, at));
          }
        }
        // Title: in, readable hold, out (the last one stays).
        const t = titles[i];
        tl.fromTo(t, { opacity: 0, y: 26, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: SPAN * .2 }, at + SPAN * .25);
        if (i < chapters.length - 1) tl.to(t, { opacity: 0, y: -22, filter: 'blur(6px)', duration: SPAN * .15 }, at + SPAN * .82);
        const o = overlays[i];
        if (o) { tl.fromTo(o, { opacity: 0 }, { opacity: 1, duration: SPAN * .25 }, at + SPAN * .15); if (i < chapters.length - 1) tl.to(o, { opacity: 0, duration: SPAN * .15 }, at + SPAN * .85); }
      });
      // The page title reads over the first chapter, then makes room for the chapter titles (and returns on the way back).
      const head = el.querySelector('.route-heading');
      if (head && chapters.length > 1) tl.to(head, { opacity: 0, y: -24, duration: SPAN * .25 }, SPAN * .72);
      tl.to({}, { duration: SPAN * .2 });
      // Layer clips: each one's time follows the scroll through the chapters that show it.
      const layerClips = pictures.map(p => p.querySelector('video'));
      if (!clip && layerClips.some(Boolean)) {
        const spans = layers.map((_, k) => chapters.map((c, i) => (c.layer ?? 0) === k ? i : -1).filter(i => i >= 0));
        const scrub = () => {
          const at = tl.time() / SPAN;
          layerClips.forEach((v, k) => {
            if (!v || !v.duration || !spans[k].length) return;
            const first = spans[k][0], count = spans[k].length;
            const local = gsap.utils.clamp(0, 1, (at - first) / count);
            const target = local * (v.duration - .1);
            if (Math.abs(v.currentTime - target) > .03) v.currentTime = target;
          });
        };
        tl.eventCallback('onUpdate', scrub);
        layerClips.forEach(v => v?.addEventListener('loadedmetadata', scrub));
      }
      if (clip) {
        // Scrub the clip: one shared progress → currentTime. The clip never plays on its own.
        const sync = () => { if (clip.duration) clip.currentTime = Math.min(clip.duration - .05, tl.progress() * clip.duration); };
        tl.eventCallback('onUpdate', sync);
        clip.addEventListener('loadedmetadata', sync);
      }
      stage.style.setProperty('--route-count', String(chapters.length));
      return () => { delete el.dataset.live; };
    });
    return () => media.revert();
  }, [chapters, layers]);

  return <section ref={root} id={id} className={'route ' + className} aria-label={label} style={{ '--chapters': chapters.length } as React.CSSProperties}>
    <div className="route-stage">
      <div className="route-media" aria-hidden="true">
        {video ? <video muted playsInline preload="auto" poster={video.poster} disablePictureInPicture>
          {video.mobile && <source media="(max-width: 767px)" src={video.mobile} type="video/mp4"/>}<source src={video.desktop} type="video/mp4"/></video>
          : layers.map((l, i) => l.video
            ? <div key={l.src} className="route-layer" style={{ opacity: i ? 0 : 1 }}><video muted playsInline preload={i ? 'metadata' : 'auto'} poster={l.src} src={l.video} disablePictureInPicture/></div>
            : <picture key={l.src} className="route-layer" style={{ opacity: i ? 0 : 1 }}>
            {l.mobile && <source media="(max-width: 767px)" srcSet={l.mobile}/>}<img src={l.src} alt="" decoding="async" fetchPriority={i ? undefined : 'high'}/></picture>)}
      </div>
      <div className="route-shade" aria-hidden="true"/>
      {overlay && chapters.map((_, i) => <div key={i} className="route-overlay" aria-hidden="true">{overlay(i)}</div>)}
      {heading && <div className="route-heading">{heading}</div>}
      <ol className="route-chapters">{chapters.map((c, i) => <li key={c.title} className="route-chapter"><span>{String(i + 1).padStart(2, '0')}</span><h2>{c.title}</h2>{c.text && <p>{c.text}</p>}</li>)}</ol>
      {children}
    </div>
  </section>;
}
