import type { CSSProperties } from 'react';
import './growthCards.css';

const stages = [
  { title: 'TASARLANIR.', description: 'Strateji, tasarım ve dijital altyapı.' },
  { title: 'YÖNETİLİR.', description: 'Tüm dijital operasyonlar tek merkezde.' },
  { title: 'GELİŞTİRİLİR.', description: 'Ölçülür, iyileştirilir ve büyütülür.' },
] as const;

function Strategy() {
  return <div className="photo-story strategy-story" aria-hidden="true">
    <div className="layout-sheet">
      <img src="/worlds/product.webp" alt="" decoding="async"/>
      <div className="layout-specimen"><b>Aa</b><i/><i/><i/></div>
    </div>
    <svg viewBox="0 0 300 240" preserveAspectRatio="none" className="draft-overlay">
      <path d="M17 34H270 M46 12V215 M271 15V201 M33 197H287" fill="none" stroke="#93a6a0" strokeDasharray="3 6" opacity=".58"/>
      <path className="draft-stroke" d="M30 34H46V18 M271 182V197H286" fill="none" stroke="#75b7ac" pathLength="1"/>
    </svg>
  </div>;
}

function Operations() {
  return <div className="photo-story production-story" aria-hidden="true">
    <img className="production-image" src="/worlds/camera.webp" alt="" decoding="async"/>
    <div className="focus-marks"/>
    <div className="production-strip">
      {['drone','product','camera'].map((name,index)=><div key={name} style={{'--delay':`${index*.08}s`} as CSSProperties}>
        <img src={`/worlds/${name}.webp`} alt="" decoding="async"/>
      </div>)}
    </div>
  </div>;
}

function Expansion() {
  return <div className="photo-story panorama-story" aria-hidden="true">
    <div className="panorama-print"/>
    <div className="panorama-matte"/>
  </div>;
}

const illustrations = [Strategy, Operations, Expansion];

export function GrowthCards({staticMode=false}:{staticMode?:boolean}) {
  return <section className={staticMode?'final-deck final-static':'final-deck'} aria-label="Büyüme adımları" hidden={!staticMode}>
    <div className="final-track">
      {stages.map(({title,description},i)=>{
        const Illustration=illustrations[i];
        return <div className="final-slot" key={title}>
          <article className="final-card" data-card={i} aria-hidden={staticMode?undefined:true}>
            <div className="final-art"><Illustration/></div>
            <div className="final-caption"><h3>{title}</h3><p>{description}</p></div>
          </article>
        </div>;
      })}
    </div>
  </section>;
}

