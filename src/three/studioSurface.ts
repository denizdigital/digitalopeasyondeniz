import * as T from 'three';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';

export type Surface = ReturnType<typeof studioSurface>;

// One scheduler per visible scene. A settled off-screen studio costs no frames.
export function studioSurface(host: HTMLElement, frame: (dt: number) => boolean, lost: () => void, options: { environment?: number; maxDpr?: number } = {}) {
  const renderer = new T.WebGLRenderer({antialias:true, alpha:true, powerPreference:'low-power'});
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(36,1,.08,75);
  renderer.setPixelRatio(Math.min(devicePixelRatio,options.maxDpr ?? 1.65));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const canvas = renderer.domElement;
  host.append(canvas);
  let raf = 0, visible = false, disposed = false, last = 0;
  let reflection: T.DataTexture | undefined;
  new HDRLoader().load('/brand/studio-light.hdr', texture => {
    if (disposed) { texture.dispose(); return; }
    texture.mapping = T.EquirectangularReflectionMapping;
    reflection = texture;
    scene.environment = texture;
    scene.environmentIntensity = options.environment ?? .48;
    scene.environmentRotation.y = -.7;
    invalidate();
  }, undefined, () => { /* Direct lighting remains available during a failed fetch. */ });
  function tick(now: number) {
    raf=0;
    if (!visible || document.hidden || disposed) return;
    const moving=frame(Math.min((now-last)/1000,.05)); last=now;
    renderer.render(scene,camera);
    if(moving) invalidate();
  }
  function invalidate() {if(!raf && visible && !disposed && !document.hidden) raf=requestAnimationFrame(tick);}
  function resize() {
    const w=host.clientWidth,h=host.clientHeight;
    if(w && h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();invalidate();}
  }
  function contextLost(e:Event){e.preventDefault(); lost();}
  const ro=new ResizeObserver(resize), io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;invalidate();});
  resize();ro.observe(host);io.observe(host);
  document.addEventListener('visibilitychange',invalidate);canvas.addEventListener('webglcontextlost',contextLost);
  function dispose(){
    disposed=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();
    document.removeEventListener('visibilitychange',invalidate);canvas.removeEventListener('webglcontextlost',contextLost);
    const resources=new Set<{dispose:()=>void}>();
    scene.traverse(obj=>{
      if(obj instanceof T.Mesh || obj instanceof T.Line){
        resources.add(obj.geometry);
        for(const m of ([] as T.Material[]).concat(obj.material)){
          resources.add(m);
          for(const val of Object.values(m)) if(val instanceof T.Texture) resources.add(val);
        }
      }else if(obj instanceof T.DirectionalLight) obj.shadow.dispose();
    });
    scene.environment = null; reflection?.dispose(); resources.forEach(r=>r.dispose()); renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
  }
  return {renderer,camera,scene,invalidate,dispose};
}
export function graphic(w:number,h:number, paint:(ctx:CanvasRenderingContext2D)=>void){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  paint(canvas.getContext('2d')!);const t=new T.CanvasTexture(canvas);
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
export function ease(p:number,a:number,b:number){const t=T.MathUtils.clamp((p-a)/(b-a),0,1);return t*t*(3-2*t);}

