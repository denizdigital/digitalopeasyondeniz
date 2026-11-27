import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {studioSurface,ease,graphic} from './studioSurface';
import type {SERVICES} from '../config/experience';

export type BenchId=Exclude<typeof SERVICES[number]['id'],'brand'>;
export function mountBench(host:HTMLElement,id:BenchId,lost:()=>void){
  let p=0,angle=-.17,target=-.17;
  const surf=studioSurface(host,dt=>{angle+=(target-angle)*(1-Math.exp(-14*dt));model.rotation.y=angle;pose(p);
    const dist=Math.max(5.25,5.2/surf.camera.aspect);surf.camera.position.set(0,dist*.35,dist);surf.camera.lookAt(0,.15,0);return Math.abs(angle-target)>.0002;},lost,{environment:.75});
  const {scene,invalidate}=surf,model=new T.Group();scene.add(model);
  const key=new T.DirectionalLight(0xfff3dc,3.4);key.position.set(-3,5,4);
  const rim=new T.DirectionalLight(0x8cd8cb,2);rim.position.set(3,2,-3);// One key light carries the form; the fill stays low so surfaces keep their shading instead of reading as flat plastic.
  key.castShadow=false;scene.add(key,rim,new T.HemisphereLight(0xe8eeec,0x1c2224,.4));
  // Satin injection-moulded parts with a thin clear coat, anodised metal for the bright parts.
  function material(color:string,metalness=.2){return new T.MeshPhysicalMaterial({color,metalness,roughness:metalness>.5?.32:.58,clearcoat:metalness>.5?.15:.35,clearcoatRoughness:.4});}
  const dark=material('#2c3336'),edge=material('#9aa3a5',.85),accent=material('#1b7f7a'),light=material('#d9dcd4');
  const group=(parent:T.Object3D=model)=>{const g=new T.Group();parent.add(g);return g;};
  function mesh(g:T.BufferGeometry,m:T.Material,parent:T.Object3D,x:number,y:number,z:number){const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;}
  function block(x:number,y:number,z:number,w:number,h:number,d:number,m=dark,parent:T.Object3D=model){
    return mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(.047,w/6,h/6,d/6)),m,parent,x,y,z);}
  function disc(x:number,y:number,z:number,r:number,h:number,m=dark,parent:T.Object3D=model){
    return mesh(new T.CylinderGeometry(r,r,h,42),m,parent,x,y,z);}
  const shadow=graphic(128,128,ctx=>{
    const falloff=ctx.createRadialGradient(64,64,3,64,64,62);
    falloff.addColorStop(0,'rgba(0,0,0,.65)');
    falloff.addColorStop(.44,'rgba(0,0,0,.32)');
    falloff.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=falloff;ctx.fillRect(0,0,128,128);
  });
  const contact=mesh(new T.PlaneGeometry(4.5,2.8),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),scene,0,-.71,0);
  contact.rotation.x=-Math.PI/2;
  let disposed=false;
  const screenPhotos:Partial<Record<BenchId,string[]>>={
    meta:['meta','type','ads'], software:['print','software','editor'], ads:['desktop','ads','workspace'],
    seo:['editor','print','seo'], automation:['circuit','automation','desktop']
  };
  function label(parent:T.Object3D,title:string,n:number,w:number,h:number,x:number,y:number,z:number){
    const tex=graphic(512,256,c=>{c.fillStyle=n===1?'#155855':'#182326';c.fillRect(0,0,512,256);c.fillStyle='#80c6be';c.font='20px monospace';c.fillText('DDO   /   0'+(n+1),27,43);c.fillStyle='#eeeae1';c.font='bold 59px Arial';c.fillText(title,25,151,462);c.fillStyle='#52a69d';c.fillRect(28,207,126+n*50,4);});
    const imageName=screenPhotos[id]?.[n];
    if(imageName){
      const artwork=new Image();
      artwork.onload=()=>{
        if(disposed)return;
        const canvas=tex.image as HTMLCanvasElement;
        const ctx=canvas.getContext('2d')!;
        ctx.drawImage(artwork,0,0,canvas.width,canvas.height);
        const shade=ctx.createLinearGradient(0,0,canvas.width,80);
        shade.addColorStop(0,'rgba(7,14,16,.92)');shade.addColorStop(1,'rgba(7,14,16,.12)');
        ctx.fillStyle=shade;ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.fillStyle='#add5d0';ctx.font='18px monospace';ctx.fillText('DDO',26,42);
        ctx.fillStyle='#f1f3ed';ctx.font='bold 54px Arial';ctx.fillText(title,24,197,455);
        tex.needsUpdate=true;invalidate();
      };
      artwork.src='/services/'+imageName+'.webp';
    }
    return mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,toneMapped:false}),parent,x,y,z);
  }
  let pose:(progress:number)=>void;
  if(id==='drone'){
    block(0,.35,0,.92,.33,.59);const rotors:T.Group[]=[];
    for(const x of [-1,1])for(const z of [-1,1]){
      const arm=block(x*.63,.37,z*.37,.95,.11,.13,edge);arm.rotation.y=-x*z*.47;
      const g=group();g.position.set(x*1.08,.49,z*.58);disc(0,0,0,.13,.2,dark,g);block(0,.12,0,1.01,.036,.112,accent,g);rotors.push(g);
    }
    for(const side of [-1,1]){
      block(side*.35,-.03,0,.045,.49,.065,edge);
      block(side*.35,-.27,0,.07,.05,.53,dark);
    }
    const gimbal=group();gimbal.position.y=.11;block(0,-.11,.17,.37,.32,.34,dark,gimbal);const lens=disc(0,-.11,.36,.12,.07,accent,gimbal);lens.rotation.x=Math.PI/2;
    pose=v=>{model.position.y=.32*ease(v,0,.5);model.rotation.z=.13*Math.sin(Math.PI*v);rotors.forEach((g,i)=>g.rotation.y=(i%2?-1:1)*v*24+i);gimbal.rotation.x=-.55*ease(v,.45,1);};
  }else if(id==='creative'){
    block(0,.14,-.38,1.75,1.03,.84);block(.68,.21,.10,.38,.96,.29);block(-.38,.78,-.38,.62,.25,.52,edge);
    const barrel=[.5,.465,.43,.39].map((r,i)=>{const o=disc(-.14,.17,.08+i*.12,r,.16,i%2?edge:dark);o.rotation.x=Math.PI/2;return o;});
    const opticalGlass=new T.MeshPhysicalMaterial({color:'#284548',roughness:.09,metalness:.36,clearcoat:1,iridescence:.38});
    const glass=disc(-.14,.17,.55,.344,.035,opticalGlass);
    for(let i=0;i<2;i++){
      const dial=disc(.29+i*.29,.723,-.28,.115,.075,dark);
      for(let j=0;j<14;j++){const a=j*2*Math.PI/14;block(.105*Math.sin(a),.015,.105*Math.cos(a),.018,.07,.018,edge,dial);}
    }
    block(-.05,.73,-.35,.28,.055,.21,edge);
    glass.rotation.x=Math.PI/2;
    const blades=Array.from({length:7},(_,i)=>{const g=group();g.position.set(-.14,.17,.58);g.rotation.z=i*2*Math.PI/7;block(.14,.04,0,.19,.055,.019,dark,g);return g;});
    pose=v=>{barrel.forEach((o,i)=>o.position.z=.08+i*(.12+.10*v));glass.position.z=.55+.3*v;blades.forEach((o,i)=>{o.position.z=glass.position.z+.024;o.rotation.z=i*2*Math.PI/7+v*1.6;});model.rotation.x=-.13*v;};
  }else if(id==='commerce'){
    block(0,-.47,0,2.9,.12,1.3,dark);block(0,-.15,0,1.12,.59,.8,accent);
    const lid=block(0,.18,0,1.18,.16,.86,light), product=group();disc(0,0,0,.20,.46,edge,product);disc(0,.26,0,.16,.12,dark,product);product.position.y=-.14;
    pose=v=>{const a=ease(v,0,.42),b=ease(v,.35,.76);lid.position.set(-a*.83,.18+a*.80,-a*.27);lid.rotation.z=a*.47;product.position.set(b*.54,-.14+b*.87,.09);product.rotation.y=v*Math.PI;model.rotation.y+=.14*v;};
  }else if(id==='automation'){
    const nodes=['TALEP','KARAR','ÇIKTI'];const pts=nodes.map((_,i)=>new T.Vector3((i-1)*1.04,i===1?.48:0,0));
    for(let i=0;i<3;i++){const q=pts[i];block(q.x,q.y,0,.85,.58,.38,i===1?accent:dark);label(model,nodes[i],i,.77,.43,q.x,q.y,.196);}
    const path=new T.CatmullRomCurve3(pts.map(q=>q.clone().add(new T.Vector3(0,-.46,.12))));
    mesh(new T.TubeGeometry(path,42,.021,8,false),edge,model,0,0,0);const token=mesh(new T.SphereGeometry(.085,16,14),light,model,0,0,0);
    pose=v=>{token.position.copy(path.getPointAt(v));token.scale.setScalar(1+.32*Math.sin(v*Math.PI*2)**2);};
  }else{
    const titles={meta:['Kreatif','Yerleşim','Yayın'],ads:['Arama','Teklif','Sonuç'],seo:['Tarama','İçerik','Dizin'],software:['İskelet','Arayüz','Akış']}[id];
    const panels=titles.map((s,i)=>{const g=group();block(0,0,0,1.38,.88,.10,i===1?accent:edge,g);label(g,s,i,1.29,.79,0,0,.054);return g;});
    pose=v=>panels.forEach((g,i)=>{
      const t=ease(v,i*.1,.75+i*.1),k=i-1;
      if(id==='software'){g.position.set(k*.82*t,.1+k*.20*t,k*.18+t*.18);g.rotation.y=k*.35*t;}
      else if(id==='seo'){g.position.set(k*.58*t,.64*k*(1-.52*t),k*.16);g.rotation.z=.09*k*(1-t);}
      else if(id==='ads'){g.position.set(k*.83,.46*Math.sin(Math.PI*t+i*.7),k*.15*(1-t));g.rotation.y=k*.34*(1-t);}
      else{g.position.set(k*(.16+t*.83),.15*Math.cos(i+t*3),k*.28);g.rotation.z=k*.17*t;g.rotation.y=k*.4*(1-t);}
    });
  }
  let start:number|null=null,a=0;
  const down=(e:PointerEvent)=>{start=e.clientX;a=target;host.setPointerCapture(e.pointerId);};
  const move=(e:PointerEvent)=>{if(start!==null){target=a+(e.clientX-start)*.009;invalidate();}};
  const end=()=>{start=null;};
  host.addEventListener('pointerdown',down);host.addEventListener('pointermove',move);host.addEventListener('lostpointercapture',end);
  return {update(v:number){p=v;invalidate();},turn(n:number){target+=n;invalidate();},dispose(){disposed=true;host.removeEventListener('pointerdown',down);host.removeEventListener('pointermove',move);host.removeEventListener('lostpointercapture',end);surf.dispose();}};
}
