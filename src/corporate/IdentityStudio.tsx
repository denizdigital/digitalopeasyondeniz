import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import './identityStudio.css';

gsap.registerPlugin(ScrollTrigger);
// Scroll stops of the three stations (print, packaging, digital) in IdentityTable; tapping a station on the desk scrolls to it.
const STOPS = [.34, .6, .86] as const;

export function IdentityStudio() {
  const section=useRef<HTMLElement>(null), viewport=useRef<HTMLDivElement>(null);
  const jump=useRef<((i:number)=>void)|null>(null), turn=useRef<((d:number)=>void)|null>(null);
  const [live,setLive]=useState(false);
  useEffect(()=>{
    let ended=false, release:(()=>void)|undefined;
    const el=section.current!,host=viewport.current!, motion=matchMedia('(prefers-reduced-motion: reduce)');
    let serial=0;
    async function start(){
      const token=++serial;release?.();release=undefined;setLive(false);
      if(motion.matches)return;
      try{
        const {mountTable}=await import('../three/IdentityTable');
        if(ended || token!==serial)return;
        const stop=()=>{release?.();release=undefined;el.classList.remove('is-interactive');setLive(false);};
        const table=mountTable(host,i=>jump.current?.(i),stop);
        el.classList.add('is-interactive');
        const aperture=el.querySelector<SVGSVGElement>(".atelier-door")!;
        // The D opens while the camera is already travelling down onto the desk, so the entry reads as depth, not a picture.
        const render=(p:number)=>{const entry=Math.min(1,p/.12);aperture.style.transform="scale("+Math.pow(50,entry)+")";aperture.style.visibility=entry===1?"hidden":"visible";el.style.setProperty('--title-fade',String(1-.82*Math.min(1,Math.max(0,(p-.15)/.08))));table.update(p);};
        const trigger=ScrollTrigger.create({trigger:el,start:'top top',end:'bottom bottom',onUpdate:t=>render(t.progress),onRefresh:t=>render(t.progress)});
        jump.current=i=>window.scrollTo({top:trigger.start+(trigger.end-trigger.start)*STOPS[i],behavior:'smooth'});
        turn.current=table.turn;
        render(trigger.progress);setLive(true);
        release=()=>{jump.current=null;trigger.kill();table.dispose();el.classList.remove('is-interactive');};
        ScrollTrigger.refresh();
      }catch{if(!ended && serial===token){el.classList.remove('is-interactive');setLive(false);}}
    }
    void start();motion.addEventListener('change',start);
    return ()=>{ended=true;motion.removeEventListener('change',start);release?.();};
  },[]);
  return <section className="identity-scene" ref={section} aria-labelledby="identity-title"><div className="identity-stage">
    <img className="atelier-poster" src="/brand/identity-table.webp" width="1536" height="1024" alt="DDO basılı evrakları, taşıma çantası ve dijital tasarımları bir stüdyo masasında."/>
    <div ref={viewport} className="atelier-viewport" tabIndex={live?0:-1} role="group" aria-roledescription="3D sahne" aria-label="Kimlik masası. Sola ve sağa ok tuşlarıyla çevirin; kaydırarak nesneleri açın."
      onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn.current?.(e.key==='ArrowLeft'?-.12:.12);}}}/>
    <svg className="atelier-door" aria-hidden="true" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid meet"><path fill="#0b0b0b" fillRule="evenodd" d="M-5000 -5000H6000V6000H-5000Z M378 414H511C648 414 648 586 511 586H378Z"/><image href="/brand/ddo-d.webp" x="327" y="361" width="346" height="278"/></svg><header className="atelier-heading co-wrap"><small>DDO STÜDYO &nbsp; / &nbsp; KİMLİK ATÖLYESİ</small><h1 id="identity-title">Marka &amp; Kurumsal Kimlik</h1></header>
  </div></section>;
}


