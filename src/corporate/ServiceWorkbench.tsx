import {useEffect,useRef,useState} from 'react';
import type {BenchId,mountBench} from '../three/ServiceBench';
import './workbench.css';

const legend:Record<BenchId,string>={
  meta:'Bir kreatifin farklı yerleşimlere dağılımı',ads:'Aramadan sonuca reklam akışı',software:'Bir arayüzün üst üste gelen katmanları',
  drone:'Pervaneler, gövde ve kamera askısı',creative:'Objektifin odak mekanizması',seo:'Taramadan dizine içerik katmanları',
  commerce:'Ambalajdan çıkan ürün',automation:'Talepten çıktıya veri akışı',
};

export function ServiceWorkbench({id}:{id:BenchId}){
  const box=useRef<HTMLDivElement>(null),engine=useRef<ReturnType<typeof mountBench>|null>(null),range=useRef<HTMLInputElement>(null);
  const [live,setLive]=useState(false),[fallback,setFallback]=useState(false);
  useEffect(()=>{
    const el=box.current!,motion=matchMedia('(prefers-reduced-motion: reduce)');
    let ticket=0,loading=false,visible=false,manual=false,lastY=window.scrollY;
    function clear(){ticket++;loading=false;manual=false;engine.current?.dispose();engine.current=null;setLive(false);setFallback(true);}
    function sync(){
      if(!visible||!engine.current || !range.current)return;
      if(lastY!==window.scrollY){manual=false;lastY=window.scrollY;}
      if(manual)return;
      const bounds=el.getBoundingClientRect();
      const p=Math.max(0,Math.min(1,(innerHeight*.83-bounds.top)/(innerHeight*.60+bounds.height*.53)));
      engine.current.update(p);range.current.value=String(Math.round(p*100));
    }
    const input=()=>{manual=true;engine.current?.update(Number(range.current?.value??0)/100);};
    const slider=range.current!;slider.addEventListener('input',input);
    async function load(){
      if(motion.matches){clear();return;}
      if(!visible||engine.current||loading)return;
      loading=true;const n=++ticket;
      try{const {mountBench}=await import('../three/ServiceBench');if(ticket===n){engine.current=mountBench(el,id,clear);setLive(true);setFallback(false);sync();}}
      catch{if(ticket===n)clear();}finally{if(ticket===n)loading=false;}
    }
    const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;void load();sync();},{rootMargin:'80px'});io.observe(el);
    window.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);motion.addEventListener('change',load);
    return ()=>{ticket++;io.disconnect();slider.removeEventListener('input',input);window.removeEventListener('scroll',sync);window.removeEventListener('resize',sync);motion.removeEventListener('change',load);engine.current?.dispose();engine.current=null;};
  },[id]);
  return <figure className="service-workbench"><div ref={box} className="service-workbench-stage" role="img" aria-label={legend[id]}/>
    <figcaption><h2>{legend[id]}</h2>
    <div className="service-workbench-controls" hidden={!live}>
      <button aria-label="Nesneyi sola döndür" onClick={()=>engine.current?.turn(-.44)}>↶</button>
      <label>Hareketi incele<input ref={range} type="range" min="0" max="100" defaultValue="0"/></label>
      <button aria-label="Nesneyi sağa döndür" onClick={()=>engine.current?.turn(.44)}>↷</button>
    </div></figcaption>{fallback&&<div className="bench-still" aria-hidden="true" style={{backgroundImage:`url(${({
    meta:'/services/meta.webp',ads:'/services/ads.webp',software:'/services/software.webp',drone:'/worlds/drone.webp',creative:'/worlds/camera.webp',seo:'/services/seo.webp',commerce:'/worlds/product.webp',automation:'/services/automation.webp'})[id]})`}}/>}
  </figure>;
}
