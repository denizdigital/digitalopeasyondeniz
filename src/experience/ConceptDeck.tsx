import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GROWTH_CARDS, GROWTH_STUDIO } from '../corporate/assets';
import './conceptDeck.css';

gsap.registerPlugin(ScrollTrigger);

const concepts = [
  { id: 'character', art: 'design', title: 'Tasarlanır.', summary: 'Strateji, tasarım ve dijital altyapı.', body: 'İnsanların markanızla ilk karşılaşmasından başvuruya kadar izleyeceği yolu tasarlarız. Reklam, ürün görseli ve web sayfası aynı vaadi taşır.' },
  { id: 'intelligence', art: 'manage', title: 'Yönetilir.', summary: 'Tüm dijital operasyonlar tek merkezde.', body: 'Kampanya takvimini, içerik üretimini ve sitenizdeki işleri birlikte yürütürüz. Ekibiniz hangi işin kimde olduğunu ve sırada ne bulunduğunu görür.' },
  { id: 'freedom', art: 'develop', title: 'Geliştirilir.', summary: 'Ölçülür, iyileştirilir ve büyütülür.', body: 'Bir ziyaretin nerede talebe ya da siparişe dönüştüğünü izleriz. Sonraki denemeyi, müşterilerinizin gerçekten attığı adımlara göre seçeriz.' },
] as const;

// One pinned screen, driven by the scroll in both directions (27.11.2026: the black folder is gone):
// 1. the headline comes out of the dark with a light pass and depth, then rises to the top band;
// 2. each card arrives from the right into the reading position and holds there long enough to read;
// 3. it then settles onto a pile on the left (at the foot on phones); the next card arrives above the pile, never under it.
// The backdrop is a dark studio (option A): a graphite floor, a paper sweep and a soft light that drifts with the scroll.
export function ConceptDeck({ heading: Heading = 'h2' }: { heading?: 'h1' | 'h2' }) {
  const section = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = section.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const stage = root.querySelector<HTMLElement>('.growth-title-stage')!;
      const title = root.querySelector<HTMLElement>('.concept-heading')!;
      const pile = root.querySelector<HTMLElement>('.growth-pile')!;
      const cards = Array.from(root.querySelectorAll<HTMLElement>('.concept-card'));
      root.dataset.layout = 'measure';
      let animation: gsap.Context | undefined;
      function fit() {
        if (!root) return;
        // Pin only when a reading card fits under the raised headline; enlarged type falls back to document flow.
        const tallest = Math.max(...cards.map(card => card.offsetHeight));
        const phone = innerWidth < 740;
        const room = phone ? pile.offsetTop - cards[0].offsetTop - 8 : stage.clientHeight - cards[0].offsetTop - 16;
        const fits = tallest <= room;
        if (fits === Boolean(animation) && root.dataset.layout !== 'measure') return;
        animation?.revert();
        animation = undefined;
        root.dataset.layout = fits ? 'stack' : 'flow';
        if (fits) animation = gsap.context(() => build(phone), root);
        ScrollTrigger.refresh();
      }
      function build(phone: boolean) {
        const raise = () => -(title.offsetTop + title.offsetHeight / 2 - cards[0].offsetTop / 2);
        // Where a card rests on the pile: scaled into the pile area, each one a little lower and further right.
        const rest = (card: HTMLElement, i: number) => {
          const s = Math.min(pile.offsetWidth * .9 / card.offsetWidth, pile.offsetHeight * (phone ? .8 : .74) / card.offsetHeight);
          return { s, x: pile.offsetLeft + pile.offsetWidth * (.02 + i * .04) - card.offsetLeft, y: pile.offsetTop + pile.offsetHeight * (i * (phone ? .13 : .09)) - card.offsetTop };
        };
        const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: phone ? .5 : .8, invalidateOnRefresh: true } });
        // 1 — out of the dark: the veil lifts, the words come forward from depth while a light passes across them.
        tl.fromTo(stage, { '--veil': 1 }, { '--veil': 0, duration: .9 }, 0)
          .fromTo(title.querySelectorAll('span'), { opacity: 0, scale: 1.16, filter: 'blur(14px)', y: 30 }, { opacity: 1, scale: 1, filter: 'blur(0px)', y: 0, duration: .8, stagger: .18, ease: 'power2.out' }, .35)
          .fromTo(title, { '--sweep': '-30%' }, { '--sweep': '130%', duration: 1.1, ease: 'power1.inOut' }, .6)
          .to(title, { y: raise, scale: phone ? .62 : .5, duration: .8, ease: 'power2.inOut' }, 2)
          .fromTo(stage, { '--light-x': '18%', '--light-y': '30%' }, { '--light-x': '82%', '--light-y': '22%', duration: 10.5 }, 0)
          .fromTo(stage.querySelector('.growth-studio'), { scale: 1.06 }, { scale: 1, duration: 10.5 }, 0);
        // 2/3 — cards: arrive, hold for reading, settle onto the pile. Each new card sits above everything before it.
        cards.forEach((card, i) => {
          const at = 2.7 + i * 2.6;
          gsap.set(card, { zIndex: 10 + i, transformOrigin: 'top left' });
          tl.fromTo(card, { x: () => innerWidth - card.offsetLeft + 40, y: 0, scale: 1, rotate: 4, opacity: 1 }, { x: 0, rotate: 0, duration: .75, ease: 'power3.out' }, at)
            .to(card, { x: () => rest(card, i).x, y: () => rest(card, i).y, scale: () => rest(card, i).s, rotate: -2.5 + i * 2.2, duration: .85, ease: 'power2.inOut' }, at + 1.75)
            .fromTo(card.querySelector('.concept-tab'), { opacity: 0 }, { opacity: 1, duration: .3 }, at + 2.2);
        });
        tl.to({}, { duration: .7 });
      }
      fit();
      const observer = new ResizeObserver(fit);
      cards.forEach(card => observer.observe(card));
      window.addEventListener('resize', fit);
      return () => {
        observer.disconnect();
        window.removeEventListener('resize', fit);
        animation?.revert();
        delete root.dataset.layout;
      };
    }, root);
    return () => media.revert();
  }, []);

  const studio = { '--studio-desktop': GROWTH_STUDIO.desktop ? `url(${GROWTH_STUDIO.desktop})` : undefined, '--studio-mobile': GROWTH_STUDIO.mobile ? `url(${GROWTH_STUDIO.mobile})` : undefined } as CSSProperties;
  return <section ref={section} className="growth-screen" id="marka-yaklasimi" tabIndex={-1} aria-labelledby="growth-headline">
    <div className="growth-title-stage">
      <div className="growth-studio" aria-hidden="true" style={studio}><i className="growth-light"/><i className="growth-floor"/></div>
      <Heading id="growth-headline" className="concept-heading"><span>Büyüme</span>{' '}<span className="growth-emphasis">tesadüf değildir.</span></Heading>
      <div className="growth-pile" aria-hidden="true"/>
      <div className="concept-stack">
        {concepts.map((card, i) => <article key={card.id} className={'concept-card concept-' + card.id}>
          <span className="concept-tab" aria-hidden="true">0{i + 1} · {card.title}</span>
          <div className="concept-art"><img src={GROWTH_CARDS[i]} alt="" decoding="async" loading="lazy"/></div>
          <div className="concept-copy">
            <p className="concept-name"><span>0{i+1}</span> {card.summary}</p>
            <h3>{card.title}</h3>
            <p>{card.body}</p>
          </div>
        </article>)}
      </div>
    </div>
  </section>;
}
