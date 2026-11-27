import { MetaAdsPage } from '../services/MetaAds';
import { GoogleAdsPage } from '../services/GoogleAds';
import { SeoPage } from '../services/Seo';
import { CommercePage } from '../services/Commerce';
import { CreativePage } from '../services/Creative';
import { BrandPage } from '../services/Brand';
import { SoftwarePage } from '../services/Software';
import { ReferencesListPage, ReferenceDetailRoute } from '../services/ReferencesPages';
import { NotFound } from './NotFound';
import { bootWhenPainted } from '../boot';
import { SocialManagementPage } from '../services/SocialManagement';
import { AboutPage, ContactPage } from '../services/Interim';
import { DronePage } from '../services/Drone';
import { AutomationPage } from '../services/Automation';
import './corporate.css';
import { useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Footer } from './Footer';
import { OperatorClosing } from '../components/OperatorClosing';
import { openServicesMenu } from '../components/SiteMenu';

import { originals, services, type Story } from './content';
import { BlogList, BlogPostRoute } from './Blog';
import { HomeSections } from './HomeSections';


gsap.registerPlugin(ScrollTrigger);

const collections = {'ddo-originals':originals};
const names:Record<string,string> = {anasayfa:'Ana sayfa',hizmetler:'Hizmetler',referanslar:'Referanslar','ddo-originals':'DDO Originals',blog:'Blog',hakkimizda:'Hakkımızda',iletisim:'İletişim'};

function useEditorialMotion(root:RefObject<HTMLElement|null>) {
  useEffect(()=>{
    if(!root.current)return;
    const match=gsap.matchMedia();
    match.add('(prefers-reduced-motion: no-preference)',()=>{
      const section=root.current!;
      section.querySelectorAll('.co-hero h1, .co-page-head h1').forEach(title=>{
        const lines=title.children.length?Array.from(title.children):[title];
        gsap.from(lines,{clipPath:'inset(100% 0 0 0)',y:14,duration:.56,stagger:.07,ease:'power3.out',
          scrollTrigger:{trigger:title,start:'top 98%',once:true}});
      });
      section.querySelectorAll<HTMLElement>('[data-reveal]').forEach(el=>{
        gsap.from(el,{y:14,opacity:.28,duration:.46,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 96%',once:true}});
      });
      section.querySelectorAll<HTMLElement>('[data-fill]').forEach(el=>{
        gsap.fromTo(el,{backgroundSize:'0% 100%'},{backgroundSize:'100% 100%',ease:'none',scrollTrigger:{trigger:el,start:'top 85%',end:'bottom 45%',scrub:.6}});
      });
      section.querySelectorAll<HTMLElement>('[data-pan]').forEach(el=>{
        gsap.fromTo(el,{yPercent:-3},{yPercent:3,ease:'none',scrollTrigger:{trigger:el.parentElement,start:'top bottom',end:'bottom top',scrub:.5}});
      });
    },root);
    return ()=>match.revert();
  },[root]);
}
function Picture({image,alt='',pan=false}:{image:Story['image'];alt?:string;pan?:boolean}){
  const source=image==='sphere'?'/brand/ddo-shell.webp':'/worlds/'+image+'.webp';
  return <div className={'co-picture co-picture-'+image}><img data-pan={pan?'':undefined} src={source} alt={alt} loading="lazy" decoding="async"/></div>;
}
function StoryGrid({items,section}:{items:Story[];section:string}){
  return <div className={'co-story-grid co-grid-'+section}>{items.map(s=><a className="co-story" key={s.slug} href={`/${section}/${s.slug}`}>{s.cover?<div className="co-picture"><img data-pan="" src={s.cover} alt="" loading="lazy" decoding="async"/></div>:<Picture image={s.image} pan/>}<div className="co-story-info"><small>{s.kind}</small><h3>{s.title}<span aria-hidden="true">↗</span></h3></div></a>)}</div>;
}
export function CorporateHome({entryRef}:{entryRef?:RefObject<HTMLElement|null>}){
  const own=useRef<HTMLElement>(null),root=entryRef??own;
  useEditorialMotion(root);
  return <section className="co-root company-home" ref={root} id="ddo" tabIndex={-1} aria-label="Deniz Digital Operate kurumsal ana sayfa"><HomeSections/>
    <OperatorClosing quote="Büyüme tesadüf değildir; her adımı ölçülebilir bir plana bağlarız." back="Reklamdan web sitesine, tek ekip ve tek takvimle çalışırız." cta={{ href: '/iletisim', label: 'Projenizi konuşalım' }}/><Footer/></section>;
}
function PageHead({title,subtitle,parent}:{title:string;subtitle?:string;parent?:string}){
  const [,route,slug] = location.pathname.split('/');
  const covers:Record<string,string> = {
    ads:'services/ads', drone:'worlds/drone', creative:'services/lens', seo:'services/seo',
    commerce:'worlds/product', automation:'services/circuit', blog:'services/type',
    'ddo-originals':'worlds/camera', hakkimizda:'services/workspace', iletisim:'brand/identity-table'
  };
  const cover = covers[slug] ?? covers[route];
  return <div className={'co-page-head co-wrap'+(cover?' editorial-head':'')}>{cover&&<img className="editorial-head-photo" src={'/'+cover+'.webp'} fetchPriority="high" alt=""/>}<nav aria-label="Sayfa yolu"><a href="/anasayfa">Ana sayfa</a>{parent&&<> / {parent === 'hizmetler' ? <button onClick={openServicesMenu}>Hizmetler</button> : <a href={'/'+parent}>{names[parent]}</a>}</>}</nav><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>;
}
function Reading({story,section}:{story:Story;section:keyof typeof collections}){
  const items: readonly Story[] = collections[section];
  const next = items[(items.indexOf(story) + 1) % items.length];
  return <><PageHead title={story.title} subtitle={story.intro} parent={section}/><div className="co-wrap"><div className="co-cover">{story.cover?<div className="co-picture"><img data-pan="" src={story.cover} alt="" fetchPriority="high"/></div>:<Picture image={story.image} pan/>}</div><div className="co-reading"><aside>{story.kind}{story.date&&<time dateTime={story.date}>{new Date(story.date).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'})}</time>}</aside><article>{story.sections.map(([h,p])=><section key={h}><h2>{h}</h2><p>{p}</p></section>)}
    <a className="co-text-link" href={`/${section}/${next.slug}`}>Sıradaki · {next.title} →</a></article></div></div></>;
}
export function CorporatePage(){
  const root=useRef<HTMLElement>(null);useEditorialMotion(root);
  useEffect(()=>{if(root.current)bootWhenPainted(root.current);},[]);
  const parts=location.pathname.split('/').filter(Boolean);
  const [path,slug]=parts;
  const section=path;
  const collection=Object.hasOwn(collections,section)?collections[section as keyof typeof collections]:undefined;
  const story=collection?.find(s=>s.slug===slug);
  const reference=section==='referanslar'&&slug&&/^[a-z0-9-]{1,80}$/.test(slug)?slug:undefined;
  const post=section==='blog'&&slug&&/^[a-z0-9-]{1,80}$/.test(slug)?slug:undefined;
  const service=section==='hizmetler'?services.find(s=>s.slug===slug):undefined;
  const social=section==='hizmetler' && slug==='sosyal-medya-yonetimi';
  const title=(social?'Sosyal medya yönetimi':undefined)??story?.title??service?.name??(Object.hasOwn(names,section)&&section!=='hizmetler'?names[section]:undefined);
  const valid=parts.length<=2&&(Boolean(reference||post)||(Boolean(title)&&(!slug||Boolean(story||service||social))));
  useEffect(()=>{if(!valid||reference||post)return;document.title=title+' · DDO';const description=story?.intro??service?.intro;if(description)document.querySelector('meta[name="description"]')?.setAttribute('content',description);},[title,story,service,valid,reference,post]);
  let body;
  if(!valid)body=<NotFound/>;
  else if(reference)body=<ReferenceDetailRoute slug={reference}/>;
  else if(post)body=<BlogPostRoute slug={post} head={(t,sub)=><PageHead title={t} subtitle={sub} parent="blog"/>}/>;
  else if(story)body=<Reading story={story} section={section as keyof typeof collections}/>;
  else if(service?.id==='brand')body=<BrandPage/>;
  else if(service?.id==='meta')body=<MetaAdsPage/>;
  else if(service?.id==='ads')body=<GoogleAdsPage/>;
  else if(service?.id==='seo')body=<SeoPage/>;
  else if(service?.id==='commerce')body=<CommercePage/>;
  else if(service?.id==='creative')body=<CreativePage/>;
  else if(social)body=<SocialManagementPage/>;
  else if(service?.id==='software')body=<SoftwarePage/>;
  else if(service?.id==='drone')body=<DronePage/>;
  else if(service?.id==='automation')body=<AutomationPage/>;
  else if(section==='referanslar')body=<ReferencesListPage/>;
  else if(section==='blog')body=<><PageHead title="Blog" subtitle="Reklamdan üretime, dijital bir operasyonun gündelik kararları."/><BlogList/>
    <OperatorClosing quote="İyi bir yazı, bir sonraki kararı kolaylaştırır." back="Sorunuz yazılarda yoksa bize doğrudan sorun." cta={{ href: '/iletisim', label: 'Soru sorun' }}/></>;
  else if(collection)body=<><PageHead title={names[section]} subtitle={({'ddo-originals':'Işık, mekân ve kurgu üzerine görsel çalışmalar. Çalışmalarda örnek olarak üretilmiş görüntüler kullanılır.'} as Record<string,string>)[section]}/><div className="co-wrap co-block"><StoryGrid items={collection} section={section}/></div></>;
  else if(section==='hakkimizda')body=<AboutPage/>;
  else body=<ContactPage/>;
  return <main ref={root} className="co-root">{body}<Footer/></main>;
}



