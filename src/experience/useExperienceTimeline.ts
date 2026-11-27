import { useEffect, type RefObject, type MutableRefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initialMotion, REVEAL, type MotionState } from '../config/experience';
import { OPENING_TIMING, SEPARATION_START, TILES_START, FINALE_START, STORY_DISTANCE } from '../config/timing';
import { smooth } from '../worlds/serviceWorlds';
gsap.registerPlugin(ScrollTrigger);
interface Options {
  disabled: boolean; ready: boolean; replay: number;
  motion: MutableRefObject<MotionState>; render: MutableRefObject<(() => void) | null>;
  experience: RefObject<HTMLElement | null>; stage: RefObject<HTMLDivElement | null>;
  setActive: (value: number) => void;
}
export function useExperienceTimeline({ disabled, ready, replay, motion, render, experience, stage, setActive }: Options) {
  useEffect(() => {
    if (disabled || !ready) return;
    const m = motion.current;
    Object.assign(m, initialMotion());
    let visible = true;
    const page = experience.current?.parentElement;
    const stageStyle = stage.current?.style;
    const update = () => {
      // The camera enters the core first; the frame then closes to black before the title surfaces.
      const blackout = smooth((m.finale - .38) / .34);
      const titleReveal = smooth((m.finale - .74) / .26);
      const boundaries = [smooth((m.turn - .04) / .08), smooth((m.turn - .5) / .08),
        smooth((m.opening - .1) / .16), smooth((m.presentation - .3) / .2), smooth(m.finale / .26)];
      const weights = boundaries.map((end, index) => (index === 0 ? 1 : boundaries[index - 1]) * (1 - end));
      const chapters = [...weights, boundaries[boundaries.length - 1]];
      setActive(chapters.indexOf(Math.max(...chapters)));
      if (stage.current) {
        const style = stage.current.style;
        style.setProperty('--intro-opacity', String(m.logoOpacity));
        style.setProperty('--logo-travel', String(1 - m.logoOpacity));
        style.setProperty('--sphere-opacity', String(m.arrival > 0 ? 1 : 0));
        style.setProperty('--progress', `${m.progress * 100}%`);
        weights.forEach((weight, index) => style.setProperty(`--caption-${index}`, String(weight)));
        style.setProperty('--scene-blackout', String(blackout));
        style.setProperty('--core-light', String(smooth(m.opening / .5) * (1 - blackout)));
        page?.style.setProperty('--handoff-opacity', String(titleReveal));
        page?.style.setProperty('--title-defocus', (3 * (1 - titleReveal)) + 'px');
        page?.style.setProperty('--handoff-hit', titleReveal > .4 ? 'auto' : 'none');
        stage.current.dataset.phase = m.arrival >= .9999 ? 'settled' : m.arrival > 0 ? 'arriving' : 'logo';
      }
      if (visible && !document.hidden) render.current?.();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) render.current?.();
    });
    if (experience.current) observer.observe(experience.current);
    const ctx = gsap.context(() => {
      // Time-based arrival: the original logo holds, steps aside to the header, then the sphere lands.
      const reveal = gsap.timeline({ onUpdate: update })
        .to(m, { logoOpacity: 0, duration: REVEAL.logoFade, ease: 'power2.inOut' }, REVEAL.logoHold)
        .to(m, { arrival: 1, duration: REVEAL.descent, ease: 'power4.out' }, REVEAL.logoHold + REVEAL.logoFade * .6);
      // Scroll-owned story. Linear eases keep the rotation proportional to the scroll distance;
      // the physical easing lives in the poses, so reversing retraces the same path.
      const sequence = gsap.timeline({ paused: true, onUpdate: update, defaults: { ease: 'none' } })
        .to(m, { progress: 1, duration: STORY_DISTANCE }, 0)
        .to(m, { turn: 1, duration: OPENING_TIMING.turn }, 0)
        .to(m, { opening: 1, duration: OPENING_TIMING.separation }, SEPARATION_START)
        .to(m, { presentation: 1, duration: OPENING_TIMING.tiles }, TILES_START)
        .to(m, { finale: 1, duration: OPENING_TIMING.finale }, FINALE_START);
      ScrollTrigger.create({ trigger: experience.current, start: 'top top', end: 'bottom bottom', animation: sequence,
        scrub: REVEAL.scrub, invalidateOnRefresh: true,
        onUpdate: self => { if (self.progress > 0 && reveal.progress() < 1) reveal.timeScale(2.4); },
      });
      if (window.scrollY > 0) reveal.progress(1);
      update();
    }, experience);
    const refresh = () => { if (!document.hidden) render.current?.(); };
    document.addEventListener('visibilitychange', refresh);
    return () => {
      ctx.revert();
      page?.style.removeProperty('--handoff-opacity');
      page?.style.removeProperty('--title-defocus');
      page?.style.removeProperty('--handoff-hit');
      stageStyle?.removeProperty('--scene-blackout');
      observer.disconnect();
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [disabled, ready, replay, motion, render, experience, stage, setActive]);
}
