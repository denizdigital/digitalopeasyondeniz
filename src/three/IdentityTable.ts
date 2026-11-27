import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { studioSurface, graphic, ease } from './studioSurface';

// Identity studio: a composed graphite desk in a print studio, lit by one soft key from the upper left.
// Scale: 1 unit = 10 cm, so a business card is 0.85 × 0.55 and the laptop 3.04 wide.
// Scroll progress (0–1) drives physical state only: cards fan on the desk, the envelope flap opens, a cotton proof lifts at one corner,
// the bag unfolds, the box lid lifts and lands beside it, the laptop opens and the phone tilts onto its stand. Every state reverses with the scroll.
export const STOPS = { print: .32, pack: .58, digital: .84 };
const STATIONS = [-3.5, .9, 5.1];

export function mountTable(host:HTMLElement, select:(index:number)=>void, lost:()=>void){
  let progress=0, yaw=0, pitch=0, actualYaw=0, actualPitch=0;
  const surface=studioSurface(host,draw,lost,{environment:.55});
  const {renderer,scene,camera,invalidate}=surface;
  renderer.setClearColor(0x141819,1);
  renderer.toneMappingExposure=1.02;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  camera.fov=30;camera.near=.2;camera.far=90;camera.updateProjectionMatrix();

  // One key light (softbox, upper left), a low hemisphere fill so shadows keep detail, the studio HDR for reflections.
  scene.add(new T.HemisphereLight(0xdfe8e6,0x1a1d1e,.32));
  const key=new T.DirectionalLight(0xfff3e4,2.7);
  key.position.set(-6,9,5);key.target.position.set(.8,0,0);scene.add(key,key.target);
  key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=4;
  Object.assign(key.shadow.camera,{left:-9,right:9,top:6,bottom:-6,near:2,far:30});
  key.shadow.bias=-.0004;key.shadow.normalBias=.02;key.shadow.intensity=.82;

  const loader=new T.TextureLoader(), maxAniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  function relief(file:string,h:number,v:number){
    const t=loader.load('/brand/'+file+'.webp',invalidate);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(h,v);t.anisotropy=maxAniso;t.colorSpace=T.NoColorSpace;return t;
  }
  const fiber=relief('paper-relief',2.2,1.8), edgeGrain=relief('paper-edge',2,1), worktop=relief('worktop-relief',34,24);

  // Materials: cotton paper with a soft sheen, coated board, foil, anodised aluminium, glass.
  const cotton=(color:string)=>new T.MeshPhysicalMaterial({color,roughness:.93,bumpMap:fiber,bumpScale:.6,sheen:.35,sheenRoughness:.85,sheenColor:new T.Color('#ffffff')});
  const paperWhite=cotton('#ece8de'), paperEdge=new T.MeshStandardMaterial({color:'#d8d2c4',roughness:.96,bumpMap:edgeGrain,bumpScale:.4});
  const tealBoard=new T.MeshPhysicalMaterial({color:'#1b8f8a',roughness:.78,bumpMap:fiber,bumpScale:.4,sheen:.2,sheenRoughness:.9});
  const coated=new T.MeshPhysicalMaterial({color:'#20282a',roughness:.62,bumpMap:fiber,bumpScale:.25,clearcoat:.25,clearcoatRoughness:.5});
  const coatedInside=new T.MeshStandardMaterial({color:'#2a3133',roughness:.9,side:T.BackSide});
  const aluminium=new T.MeshPhysicalMaterial({color:'#9aa2a4',metalness:1,roughness:.38,clearcoat:.1});
  const darkAlu=new T.MeshPhysicalMaterial({color:'#3a4244',metalness:1,roughness:.42});
  const glass=new T.MeshPhysicalMaterial({color:'#050707',roughness:.08,metalness:0,clearcoat:1,clearcoatRoughness:.03});
  const desk=new T.MeshPhysicalMaterial({color:'#2a2f31',roughness:.8,bumpMap:worktop,bumpScale:.22,clearcoat:.05,clearcoatRoughness:.6});

  const mesh=(g:T.BufferGeometry,m:T.Material|T.Material[],parent:T.Object3D,x=0,y=0,z=0,cast=true)=>{
    const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o;
  };
  const slab=(w:number,h:number,d:number,m:T.Material|T.Material[],parent:T.Object3D,x=0,y=0,z=0,r=0)=>mesh(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,parent,x,y,z);
  // A printed face lying on a surface; polygon offset keeps it above without a visible gap.
  const decal=(w:number,h:number,m:T.Material,parent:T.Object3D,x:number,y:number,z:number)=>{
    const o=mesh(new T.PlaneGeometry(w,h),m,parent,x,y,z,false);o.rotation.x=-Math.PI/2;return o;
  };
  const printMat=(map:T.Texture,extra:T.MeshPhysicalMaterialParameters={})=>new T.MeshPhysicalMaterial({map,transparent:true,roughness:.9,bumpMap:fiber,bumpScale:.4,polygonOffset:true,polygonOffsetFactor:-2,...extra});

  // The DDO mark, cut from the original brand file; used as an alpha mask so it can be printed in foil, ink or white.
  const logo=graphic(768,276,()=>{});logo.colorSpace=T.NoColorSpace;
  const mark=new Image();
  mark.onload=()=>{const c=(logo.image as HTMLCanvasElement).getContext('2d')!;
    c.drawImage(mark,mark.width*.138,mark.height*.391,mark.width*.725,mark.height*.261,0,0,768,276);
    const px=c.getImageData(0,0,768,276);for(let i=0;i<px.data.length;i+=4){const v=Math.min(255,Math.max(px.data[i],px.data[i+1],px.data[i+2])*6);px.data[i]=px.data[i+1]=px.data[i+2]=v;px.data[i+3]=255;}
    c.putImageData(px,0,0);logo.needsUpdate=true;invalidate();};
  mark.src='/brand/ddo-original.jpg';
  const foil=new T.MeshPhysicalMaterial({color:'#1fa5a0',metalness:.85,roughness:.26,alphaMap:logo,transparent:true,polygonOffset:true,polygonOffsetFactor:-3});
  const ink=new T.MeshStandardMaterial({color:'#1d2527',roughness:.85,alphaMap:logo,transparent:true,polygonOffset:true,polygonOffsetFactor:-3});
  const whitePrint=new T.MeshStandardMaterial({color:'#eeebe3',roughness:.7,alphaMap:logo,transparent:true,polygonOffset:true,polygonOffsetFactor:-3});
  const stamp=(w:number,m:T.Material,parent:T.Object3D,x:number,y:number,z:number)=>decal(w,w*276/768,m,parent,x,y,z);

  // Soft contact shadows under every object, so nothing reads as floating.
  const blob=graphic(128,128,c=>{const g=c.createRadialGradient(64,64,6,64,64,64);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,128,128);});
  const contactMat=new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,opacity:.75});
  const contact=(w:number,d:number,parent:T.Object3D,x=0,z=0)=>{const o=new T.Mesh(new T.PlaneGeometry(w,d),contactMat);o.rotation.x=-Math.PI/2;o.position.set(x,.002,z);parent.add(o);return o;};

  // Desk.
  slab(60,.2,40,desk,scene,0,-.1,0);

  const stations=STATIONS.map((x,i)=>{const g=new T.Group();g.position.x=x;g.userData.station=i;scene.add(g);return g;});
  const [print,pack,digital]=stations;

  // ── Print: letterhead, envelope, a stack of cards, the cotton proof and a pen. ──
  const letterTex=graphic(724,1024,c=>{
    c.fillStyle='#ffffff';c.fillRect(0,0,724,1024);c.fillStyle='#1fa5a0';c.fillRect(60,176,604,3);
    c.fillStyle='#c4bfb3';for(let i=0;i<14;i++)c.fillRect(60,250+i*30,i%5===4?300:560-(i*37%90),9);
    c.fillStyle='#8f998f';c.font='16px monospace';c.fillText('DENİZ DIGITAL OPERATE  ·  KURUMSAL YAZIŞMA',60,952);
  });
  const letter=new T.Group();letter.position.set(-1.05,0,-.35);letter.rotation.y=.1;print.add(letter);
  slab(2.1,.006,2.97,paperWhite,letter,0,.003,0);
  decal(2.1,2.97,printMat(letterTex),letter,0,.0065,0);
  stamp(.62,ink,letter,-.62,.0068,-1.18);
  contact(2.5,3.3,letter);

  const envelope=new T.Group();envelope.position.set(.95,0,1.05);envelope.rotation.y=-.12;print.add(envelope);
  slab(2.2,.02,1.1,paperWhite,envelope,0,.01,0);
  stamp(.42,foil,envelope,-.78,.0205,.32);
  const flap=new T.Group();flap.position.set(0,.021,-.55);envelope.add(flap);
  const flapShape=new T.Shape();flapShape.moveTo(-1.1,0);flapShape.lineTo(1.1,0);flapShape.lineTo(.12,.62);flapShape.quadraticCurveTo(0,.68,-.12,.62);flapShape.lineTo(-1.1,0);
  const flapGeo=new T.ShapeGeometry(flapShape,6);flapGeo.rotateX(Math.PI/2);
  const flapMesh=mesh(flapGeo,new T.MeshPhysicalMaterial({color:'#e6e1d4',roughness:.93,bumpMap:fiber,bumpScale:.6,sheen:.3,side:T.DoubleSide}),flap);
  flapMesh.position.y=.001;
  contact(2.6,1.5,envelope);

  // Business cards: 0.85 × 0.55, 0.45 mm board. The front carries the foil mark, the back is solid teal with a white mark.
  const cardFace=graphic(850,550,c=>{c.fillStyle='#ffffff';c.fillRect(0,0,850,550);c.fillStyle='#22292b';c.font='500 30px Inter, Arial';c.fillText('Deniz Digital Operate',64,452);
    c.fillStyle='#7d8786';c.font='22px Inter, Arial';c.fillText('Kreatif direktör',64,490);c.fillStyle='#1fa5a0';c.fillRect(64,410,48,3);});
  const cardPrint=printMat(cardFace);
  const cards=Array.from({length:10},(_,i)=>{
    const pivot=new T.Group();pivot.position.set(-.55,.0045*i,1.0);print.add(pivot);
    const card=new T.Group();card.position.set(.36,0,-.2);pivot.add(card);
    slab(.85,.0045,.55,i===9?tealBoard:[paperEdge,paperEdge,paperWhite,tealBoard,paperEdge,paperEdge],card,0,.00225,0);
    if(i===9)stamp(.46,whitePrint,card,0,.0047,-.03);
    else if(i===8){decal(.85,.55,cardPrint,card,0,.0047,0);stamp(.36,foil,card,-.14,.0049,-.1);}
    return pivot;
  });
  contact(1.4,1.1,print,-.2,.8);

  // Cotton proof: an A5 sheet with the palette printed; one corner lifts as the sheet bends.
  const proofTex=graphic(624,880,c=>{
    c.fillStyle='#ffffff';c.fillRect(0,0,624,880);c.fillStyle='#26302f';c.font='18px monospace';c.fillText('BASKI PROVASI  /  PAMUK 300 g',40,58);
    ['#0b0b0b','#1e1e1e','#1fa5a0','#f5f5f5'].forEach((col,i)=>{c.fillStyle=col;c.fillRect(40+i*137,120,125,260);c.strokeStyle='#cfc9bb';c.strokeRect(40+i*137,120,125,260);});
    c.fillStyle='#4a5352';c.font='17px monospace';['#0B0B0B','#1E1E1E','#1FA5A0','#F5F5F5'].forEach((t,i)=>c.fillText(t,44+i*137,410));
    for(let i=0;i<40;i++){c.fillStyle=`rgba(31,165,160,${(i+1)/40})`;c.fillRect(40+i*13.7,470,13,40);}
    c.fillStyle='#1d2527';for(let i=0;i<6;i++)c.fillRect(40,580+i*30,i%2?380:520,8);
  });
  const sheetGeo=new T.PlaneGeometry(1.48,2.1,16,24);sheetGeo.rotateX(-Math.PI/2);
  const sheet=mesh(sheetGeo,new T.MeshPhysicalMaterial({map:proofTex,roughness:.94,bumpMap:fiber,bumpScale:.6,sheen:.35,sheenRoughness:.85,side:T.DoubleSide}),print,-2.6,.012,.35);
  sheet.rotation.y=-.16;
  const sheetPos=sheetGeo.getAttribute('position'),sheetRest=sheetPos.array.slice();let lastLift=-1;
  contact(1.8,2.4,print,-2.6,.35);

  const pen=new T.Group();pen.position.set(.35,.04,-.2);pen.rotation.set(0,-.5,Math.PI/2);print.add(pen);
  mesh(new T.CylinderGeometry(.04,.04,1.38,24),darkAlu,pen);
  mesh(new T.CylinderGeometry(.041,.041,.42,24),aluminium,pen,0,.5,0);
  mesh(new T.ConeGeometry(.04,.12,24),aluminium,pen,0,-.75,0);
  contact(1.6,.25,print,.35,-.2).rotation.z=.5;

  // ── Packaging: a boutique bag (24 × 30 × 10 cm) that unfolds, and a rigid box whose lid lifts off. ──
  const bag=new T.Group();bag.position.set(-.85,0,-.35);bag.rotation.y=.18;pack.add(bag);
  const body=new T.Group();bag.add(body);
  const W=1.2,H=3.0,D=.5;
  const panel=(w:number,x:number,z:number,ry:number)=>{const o=mesh(new T.PlaneGeometry(w,H),coated,body,x,H/2,z);o.rotation.y=ry;return o;};
  const front=panel(W*2,0,D,0), back=panel(W*2,0,-D,Math.PI);
  const sideL=new T.Group(), sideR=new T.Group();body.add(sideL,sideR);
  // Gussets fold inward along their centre line while the bag is flat.
  const gusset=(g:T.Group,sign:number)=>{g.position.x=sign*W;for(const half of [-1,1]){const h=new T.Group();h.position.z=half*D;g.add(h);
    const p=mesh(new T.PlaneGeometry(D,H),coated,h,0,H/2,-half*D/2);p.rotation.y=Math.PI/2;h.userData.half=half;}};
  gusset(sideL,-1);gusset(sideR,1);
  const insideLining=mesh(new T.BoxGeometry(W*2-.01,H-.02,D*2-.01),coatedInside,body,0,H/2,0,false);
  slab(W*2,.012,D*2,coated,body,0,.006,0);
  { const m=mesh(new T.PlaneGeometry(1.2,1.2*276/768),foil,front,0,.25,.004,false); m.castShadow=false; }
  const ropes:T.Mesh[]=[];
  for(const z of [D-.04,-D+.04]){
    const pts=[[-.38,0],[-.34,.34],[-.18,.52],[.18,.52],[.34,.34],[.38,0]].map(([x,y])=>new T.Vector3(x,y,0));
    const rope=mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,.022,8,false),new T.MeshStandardMaterial({color:'#1a2022',roughness:.95}),body,0,H-.08,z);ropes.push(rope);
  }
  const bagShadow=contact(3.2,1.8,bag);

  const box=new T.Group();box.position.set(1.55,0,.6);box.rotation.y=-.22;pack.add(box);
  const BW=1.6,BH=.55,BD=1.6;
  // Open tray: four walls and a floor, graphite outside, teal board inside.
  slab(BW,.03,BD,coated,box,0,.015,0);
  for(const [w,d,x,z] of [[BW,.03,0,BD/2-.015],[BW,.03,0,-BD/2+.015],[.03,BD,BW/2-.015,0],[.03,BD,-BW/2+.015,0]] as const)slab(w,BH,d,[coated,coated,coated,tealBoard,coated,coated],box,x,BH/2,z);
  slab(BW-.08,.02,BD-.08,tealBoard,box,0,.04,0);
  const tissue=new T.Mesh(new T.PlaneGeometry(BW-.1,BD-.1,8,8),new T.MeshPhysicalMaterial({color:'#e7efed',roughness:.95,sheen:.6,sheenRoughness:.7,side:T.DoubleSide}));
  tissue.rotation.x=-Math.PI/2;tissue.position.y=BH*.72;tissue.receiveShadow=true;box.add(tissue);
  const tp=tissue.geometry.getAttribute('position');for(let i=0;i<tp.count;i++)tp.setZ(i,Math.sin(tp.getX(i)*5)*Math.cos(tp.getY(i)*4)*.03);tissue.geometry.computeVertexNormals();
  const lid=new T.Group();box.add(lid);
  const LH=.18;
  slab(BW+.04,LH,BD+.04,coated,lid,0,LH/2,0,.012);
  stamp(.9,foil,lid,0,LH+.001,0);
  contact(2.2,2.2,box);const lidShadow=contact(2.1,2.1,box);lidShadow.visible=false;

  // ── Digital: a laptop whose lid opens, and a phone that tilts up onto an aluminium stand. ──
  const laptop=new T.Group();laptop.position.set(-.55,0,-.1);laptop.rotation.y=.14;digital.add(laptop);
  const LW=3.04,LD=2.12;
  slab(LW,.07,LD,aluminium,laptop,0,.035,0,.03);
  const deckTex=graphic(1024,714,c=>{c.fillStyle='#9aa2a4';c.fillRect(0,0,1024,714);
    c.fillStyle='#2b3133';for(let r=0;r<6;r++)for(let k=0;k<14;k++){c.beginPath();c.roundRect(86+k*62,74+r*56,54,46,7);c.fill();}
    c.fillStyle='#8f9799';c.beginPath();c.roundRect(332,440,360,230,18);c.fill();c.strokeStyle='#7f8789';c.lineWidth=2;c.stroke();});
  decal(LW-.06,LD-.06,new T.MeshPhysicalMaterial({map:deckTex,metalness:.6,roughness:.45,polygonOffset:true,polygonOffsetFactor:-2}),laptop,0,.0705,0);
  const hinge=new T.Group();hinge.position.set(0,.07,-LD/2+.02);laptop.add(hinge);
  slab(LW,.05,LD,aluminium,hinge,0,.025,LD/2,.03);
  const screen=graphic(1280,860,c=>{c.fillStyle='#0b0b0b';c.fillRect(0,0,1280,860);
    c.fillStyle='#1fa5a0';c.font='22px monospace';c.fillText('DDO / KİMLİK SİSTEMİ',72,92);
    c.fillStyle='#f5f5f5';c.font='500 96px Inter, Arial';c.fillText('Ortak bir dil.',72,260);
    ['#0b0b0b','#1e1e1e','#1fa5a0','#f5f5f5'].forEach((col,i)=>{c.fillStyle=col;c.fillRect(72+i*170,380,150,150);c.strokeStyle='#2c3436';c.strokeRect(72+i*170,380,150,150);});
    c.fillStyle='#a8b4b5';c.font='26px Inter, Arial';c.fillText('Renk · Tipografi · Uygulama',72,620);
    for(let i=0;i<12;i++){c.strokeStyle=`rgba(82,197,190,${.2+i*.05})`;c.lineWidth=2;c.beginPath();c.ellipse(1010,430,70+i*9,190-i*6,i*.08,0,Math.PI*2);c.stroke();}});
  const display=mesh(new T.PlaneGeometry(LW-.16,LD-.2),new T.MeshStandardMaterial({map:screen,emissive:'#ffffff',emissiveMap:screen,emissiveIntensity:.85,roughness:.15}),hinge,0,-.001,LD/2,false);
  display.rotation.x=Math.PI/2;
  const bezel=mesh(new T.PlaneGeometry(LW-.04,LD-.04),glass,hinge,0,-.0005,LD/2,false);bezel.rotation.x=Math.PI/2;
  display.position.y=-.0012;
  contact(3.8,2.8,laptop);

  const phoneGroup=new T.Group();phoneGroup.position.set(1.65,0,.75);phoneGroup.rotation.y=-.35;digital.add(phoneGroup);
  // Stand: a bent aluminium plate the phone leans back on.
  const stand=new T.Group();phoneGroup.add(stand);
  slab(.86,.025,.7,darkAlu,stand,0,.0125,-.1,.01);
  const standBack=slab(.86,.62,.025,darkAlu,stand,0,.3,-.38,.01);standBack.rotation.x=-.42;
  const phone=new T.Group();phone.position.set(0,.0,.28);phoneGroup.add(phone);
  const phoneBody=new T.Group();phoneBody.position.set(0,.04,-.75);phone.add(phoneBody);
  slab(.72,.08,1.5,darkAlu,phoneBody,0,0,0,.035);
  const post=graphic(360,750,c=>{c.fillStyle='#1fa5a0';c.fillRect(0,0,360,750);c.fillStyle='#0b0b0b';c.fillRect(0,520,360,230);
    c.fillStyle='#f5f5f5';c.font='500 58px Inter, Arial';c.fillText('Aynı',30,130);c.fillText('imza.',30,196);
    for(let i=0;i<8;i++){c.strokeStyle='rgba(245,245,245,.5)';c.lineWidth=2;c.beginPath();c.arc(250,380,30+i*16,0,Math.PI*2);c.stroke();}
    c.fillStyle='#a8b4b5';c.font='22px Inter, Arial';c.fillText('@denizdigitaloperate',30,600);});
  const phoneScreen=decal(.66,1.42,new T.MeshStandardMaterial({map:post,emissive:'#ffffff',emissiveMap:post,emissiveIntensity:.8,roughness:.12,polygonOffset:true,polygonOffsetFactor:-2}),phoneBody,0,.041,0);
  phoneScreen.castShadow=false;
  const phoneShadow=contact(1.1,1.9,phoneGroup,0,-.45);

  const aim=new T.Vector3(), eye=new T.Vector3();
  function draw(dt:number){
    const p=progress, k=1-Math.exp(-10*dt);
    actualYaw+=(yaw-actualYaw)*k;actualPitch+=(pitch-actualPitch)*k;

    // Print.
    const fan=ease(p,.2,.34), flapOpen=ease(p,.24,.38), lift=ease(p,.28,.42);
    cards.forEach((c,i)=>{const f=(i-9)/9;c.rotation.y=fan*f*-1.05;c.position.y=.0045*i;});
    flap.rotation.x=-Math.PI*.94*flapOpen;
    if(lift!==lastLift){
      for(let j=0;j<sheetPos.count;j++){const x=sheetRest[3*j],z=sheetRest[3*j+2];const u=Math.max(0,(x+.74)/1.48*.5+(1.05-z)/2.1*.5-.35)/.65;
        const y=lift*.42*u*u;sheetPos.setXYZ(j,x-y*.18,y,z-y*.12);}
      sheetPos.needsUpdate=true;sheetGeo.computeVertexNormals();lastLift=lift;
    }
    // Packaging: the bag unfolds from flat (gussets folded in) to open; the lid rises, travels aside and lands on the desk.
    const unfold=ease(p,.44,.56), lidT=ease(p,.5,.64);
    const depth=.08+.92*unfold;
    front.position.z=D*depth;back.position.z=-D*depth;insideLining.scale.z=depth;
    [sideL,sideR].forEach(g=>g.children.forEach(h=>{const half=h.userData.half as number;h.position.z=half*D*depth;h.rotation.y=-half*(1-unfold)*Math.PI*.46*(g===sideL?-1:1);}));
    ropes.forEach((r,i)=>{r.position.z=(i?-1:1)*(D*depth-.04);r.rotation.x=(i?1:-1)*(1-unfold)*1.25;});
    bagShadow.scale.set(1,.45+.55*unfold,1);
    lid.position.set(lidT*.35,(1-lidT)*(BH-LH*.6)+Math.sin(lidT*Math.PI)*.75,lidT*1.95);
    lid.rotation.x=Math.sin(lidT*Math.PI)*.22;lid.rotation.y=lidT*.18;
    lidShadow.visible=lidT>.02;lidShadow.position.x=lidT*.35;lidShadow.position.z=lidT*1.95;lidShadow.scale.setScalar(.55+.45*lidT);
    // Digital.
    const open=ease(p,.7,.82), rise=ease(p,.78,.9);
    hinge.rotation.x=-1.92*open;
    phone.rotation.x=rise*1.12;phone.position.y=rise*.02;phoneShadow.scale.set(1,1-.45*rise,1);

    // Camera: enter through the D, hold the composed overview, visit the three stations, then step back.
    const entry=ease(p,0,.12), end=ease(p,.9,1);
    const toPack=ease(p,.42,.5), toDigital=ease(p,.66,.74), toPrint=ease(p,.13,.2);
    let x=STATIONS[0]+(STATIONS[1]-STATIONS[0])*toPack+(STATIONS[2]-STATIONS[1])*toDigital;
    const tanH=Math.tan(T.MathUtils.degToRad(camera.fov/2));
    const fit=(width:number,height:number)=>Math.max(width/2/(tanH*camera.aspect),height/2/tanH);
    const station=fit(camera.aspect<1?4.4:5.6,3.8)*1.05*(1+.22*toPack*(1-toDigital)), overview=fit(14,6)*1.02;
    const near=T.MathUtils.lerp(overview,station,toPrint);
    let dist=T.MathUtils.lerp(near,overview,end)*(1+(1-entry)*.9);
    dist=Math.min(dist,36);
    const xCenter=T.MathUtils.lerp(T.MathUtils.lerp(STATIONS[1],x,toPrint),STATIONS[1],end);
    x=xCenter;
    const lookY=.35+.7*toPack*(1-toDigital);
    aim.set(x,lookY,0);
    const elev=T.MathUtils.lerp(.98,.78,toPrint)+.18*end+(1-entry)*.25+actualPitch;
    const az=actualYaw+.1;
    eye.set(aim.x+dist*Math.cos(elev)*Math.sin(az),aim.y+dist*Math.sin(elev),aim.z+dist*Math.cos(elev)*Math.cos(az));
    camera.position.copy(eye);camera.lookAt(aim);
    host.dataset.progress=p.toFixed(3);
    return Math.abs(actualYaw-yaw)+Math.abs(actualPitch-pitch)>.0003;
  }

  // Drag (touch or mouse) turns the view around the desk; a short tap on an object chooses its station.
  const ray=new T.Raycaster(), point=new T.Vector2();let start:{x:number;y:number;angle:number}|null=null;
  const down=(e:PointerEvent)=>{start={x:e.clientX,y:e.clientY,angle:yaw};};
  const move=(e:PointerEvent)=>{if(start){yaw=T.MathUtils.clamp(start.angle+(start.x-e.clientX)*.005,-.7,.7);}
    else if(e.pointerType==='mouse'){const r=host.getBoundingClientRect();yaw=((e.clientX-r.left)/r.width-.5)*.2;pitch=((e.clientY-r.top)/r.height-.5)*.06;}invalidate();};
  const up=(e:PointerEvent)=>{if(!start)return;const tap=Math.hypot(e.clientX-start.x,e.clientY-start.y)<8;start=null;if(!tap)return;
    const r=host.getBoundingClientRect();point.set(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);ray.setFromCamera(point,camera);
    let o:T.Object3D|null=ray.intersectObjects(stations,true)[0]?.object??null;while(o){if(typeof o.userData.station==='number'){select(o.userData.station);break;}o=o.parent;}};
  const cancel=()=>{start=null;};
  host.addEventListener('pointerdown',down);host.addEventListener('pointermove',move);host.addEventListener('pointerup',up);host.addEventListener('pointercancel',cancel);host.addEventListener('pointerleave',cancel);
  return {
    // Keyboard turn of the same view, for the focusable scene.
    turn(delta:number){yaw=T.MathUtils.clamp(yaw+delta,-.7,.7);invalidate();},
    update(p:number){progress=p;invalidate();},
    dispose(){mark.onload=null;host.removeEventListener('pointerdown',down);host.removeEventListener('pointermove',move);host.removeEventListener('pointerup',up);host.removeEventListener('pointercancel',cancel);host.removeEventListener('pointerleave',cancel);logo.dispose();blob.dispose();surface.dispose();},
  };
}
