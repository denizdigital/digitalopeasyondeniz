import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { studioSurface, graphic } from './studioSurface';

// UI/UX hero laptop: an aluminium body and lid on a real hinge axis, a key bed with instanced keys, a glass display.
// `open` (0 closed … 1 open) is driven from outside (intro tween + scroll). Once open, the display scrolls down a real
// site capture and cross-fades to the next one. Frames are drawn only while the canvas is on screen and the tab visible.
export type LaptopSite = { src: string; label: string };
const W = 3.1, D = 2.12, BASE_H = .085, LID_H = .05, OPEN = T.MathUtils.degToRad(108);
const SCREEN_W = W - .2, SCREEN_H = D - .22; // 16:10 panel inside the bezel

export function mountLaptop(host: HTMLElement, lost: () => void, o: { sites: LaptopSite[]; still: boolean; mobile: boolean; onSite?: (i: number) => void }) {
  const state = { open: 0, scroll: 0, site: 0, fade: 0, hold: 0, yaw: 0 };
  let running = !o.still;
  const surface = studioSurface(host, dt => {
    if (running && state.open > .98) advance(dt);
    pose();
    return running && state.open > .98;
  }, lost, { environment: .62, maxDpr: o.mobile ? 1.5 : 1.8 });
  const { scene, camera, renderer, invalidate } = surface;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  camera.fov = o.mobile ? 30 : 26; camera.near = .1; camera.far = 60; camera.updateProjectionMatrix();

  // Light: one large soft key from the upper left (the site's studio direction), a cool fill, and a teal rim far behind.
  const key = new T.DirectionalLight(0xf4f1ea, 2.4); key.position.set(-4, 7, 5);
  key.castShadow = true; key.shadow.mapSize.set(1536, 1536); key.shadow.radius = 5; key.shadow.bias = -.0003; key.shadow.normalBias = .02;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 20 });
  const fill = new T.DirectionalLight(0xc9d6da, .45); fill.position.set(5, 3, 4);
  const rim = new T.DirectionalLight(0x52c5be, .35); rim.position.set(1, 3.5, -6);
  scene.add(key, fill, rim, new T.HemisphereLight(0xbfcbcd, 0x0b0d0e, .25));

  // Anodised aluminium: a fine brushed roughness map so reflections stretch along the body instead of reading as plastic.
  const brushed = graphic(512, 512, c => {
    c.fillStyle = '#707070'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},.05)`; c.fillRect(0, Math.random() * 512, 512, Math.random() * 1.4); }
  });
  brushed.colorSpace = T.NoColorSpace; brushed.wrapS = brushed.wrapT = T.RepeatWrapping;
  const alu = new T.MeshPhysicalMaterial({ color: 0x5d6366, metalness: 1, roughness: .42, roughnessMap: brushed, clearcoat: .15, clearcoatRoughness: .5 });
  const deck = new T.MeshStandardMaterial({ color: 0x24292b, metalness: .7, roughness: .62, roughnessMap: brushed });
  const keyCap = new T.MeshStandardMaterial({ color: 0x101314, metalness: 0, roughness: .7 });
  const pad = new T.MeshPhysicalMaterial({ color: 0x4b5154, metalness: .8, roughness: .26, clearcoat: .6 });
  const bezel = new T.MeshPhysicalMaterial({ color: 0x050607, metalness: 0, roughness: .12, clearcoat: 1 });

  const laptop = new T.Group(); scene.add(laptop);
  const base = new T.Mesh(new RoundedBoxGeometry(W, BASE_H, D, 4, .05), alu);
  base.position.y = BASE_H / 2; base.castShadow = base.receiveShadow = true; laptop.add(base);
  const bed = new T.Mesh(new RoundedBoxGeometry(W - .34, .012, D * .42, 2, .006), deck);
  bed.position.set(0, BASE_H - .004, -D * .14); laptop.add(bed);
  // Keys: one instanced mesh, six rows; the last row has a long space bar.
  const keyGeo = new RoundedBoxGeometry(.168, .022, .158, 2, .012);
  const keys = new T.InstancedMesh(keyGeo, keyCap, 6 * 14);
  const m = new T.Matrix4(); let n = 0;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 14; c++) {
    if (r === 5 && c > 3 && c < 10) { if (c === 4) { m.compose(new T.Vector3(-.01, 0, 0), new T.Quaternion(), new T.Vector3(6.2, 1, 1)); m.setPosition(-W * .43 + 6.9 * .2, BASE_H + .01, -D * .32 + r * .182); keys.setMatrixAt(n++, m); } continue; }
    m.makeTranslation(-W * .43 + c * .2 + (r % 2) * .03, BASE_H + .01, -D * .32 + r * .182); keys.setMatrixAt(n++, m);
  }
  keys.count = n; keys.castShadow = true; laptop.add(keys);
  const trackpad = new T.Mesh(new RoundedBoxGeometry(1.15, .006, .68, 2, .004), pad);
  trackpad.position.set(0, BASE_H + .001, D * .3); laptop.add(trackpad);
  const hinge = new T.Mesh(new T.CylinderGeometry(.045, .045, W * .76, 24), deck);
  hinge.rotation.z = Math.PI / 2; hinge.position.set(0, BASE_H + .02, -D / 2 + .03); laptop.add(hinge);

  // Lid on the hinge axis. Closed it lies on the base, screen facing down; opening turns it up and slightly back.
  const lid = new T.Group(); lid.position.set(0, BASE_H + .02, -D / 2 + .03); laptop.add(lid);
  const shell = new T.Mesh(new RoundedBoxGeometry(W, LID_H, D, 4, .04), alu);
  shell.position.set(0, LID_H / 2, D / 2 - .03); shell.castShadow = true; lid.add(shell);
  const glass = new T.Mesh(new T.PlaneGeometry(W - .05, D - .06), bezel);
  glass.rotation.x = Math.PI / 2; glass.position.set(0, -.001, D / 2 - .03); lid.add(glass);

  // Two display layers cross-fade between sites; each samples a vertical window of a tall page capture.
  const loader = new T.TextureLoader();
  const layers = [0, 1].map(i => {
    const mat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: i ? 0 : 1, toneMapped: false });
    const mesh = new T.Mesh(new T.PlaneGeometry(SCREEN_W, SCREEN_H), mat);
    mesh.rotation.x = Math.PI / 2; mesh.position.set(0, -.002 - i * .0005, D / 2 - .03 + .02); mesh.renderOrder = i + 1;
    lid.add(mesh);
    return mat;
  });
  // Faint reflection of the room on the glass, above the display.
  const sheen = new T.Mesh(new T.PlaneGeometry(SCREEN_W, SCREEN_H), new T.MeshPhysicalMaterial({ color: 0x000000, metalness: 0, roughness: .04, transparent: true, opacity: .08, clearcoat: 1 }));
  sheen.rotation.x = Math.PI / 2; sheen.position.set(0, -.004, D / 2 - .01); sheen.renderOrder = 3; lid.add(sheen);

  const textures: (T.Texture | null)[] = o.sites.map(() => null);
  const ratio = SCREEN_H / SCREEN_W;
  function texture(i: number) {
    const k = ((i % o.sites.length) + o.sites.length) % o.sites.length;
    if (!textures[k]) {
      textures[k] = loader.load(o.sites[k].src, t => { t.userData.ready = true; frameTexture(t, 0); invalidate(); });
      textures[k]!.colorSpace = T.SRGBColorSpace; textures[k]!.anisotropy = 8;
      textures[k]!.generateMipmaps = true; textures[k]!.minFilter = T.LinearMipmapLinearFilter;
    }
    return textures[k]!;
  }
  // Show a window as tall as the screen's aspect, `p` = 0 at the top of the page and 1 at the bottom.
  function frameTexture(t: T.Texture, p: number) {
    const img = t.image as { width: number; height: number } | undefined;
    if (!img?.width) return;
    const visible = Math.min(1, img.width * ratio / img.height);
    t.repeat.set(1, visible); t.offset.set(0, (1 - visible) * (1 - p));
  }
  layers[0].map = texture(0); layers[1].map = texture(1); layers.forEach(l => l.needsUpdate = true);

  // Scroll a page from top to bottom, hold, cross-fade to the next site, repeat.
  const SCROLL_S = 9, HOLD_S = 1.2, FADE_S = 1.1;
  function advance(dt: number) {
    const current = layers[0].map!;
    if (state.fade > 0) {
      state.fade = Math.min(1, state.fade + dt / FADE_S);
      layers[1].opacity = state.fade; layers[0].opacity = 1;
      if (state.fade >= 1) {
        state.site++; o.onSite?.(state.site % o.sites.length);
        layers[0].map = layers[1].map; layers[1].map = texture(state.site + 1); layers[1].opacity = 0;
        layers.forEach(l => l.needsUpdate = true); state.fade = 0; state.scroll = 0; state.hold = 0;
        frameTexture(layers[0].map!, 0); frameTexture(layers[1].map!, 0);
      }
      return;
    }
    if (!current.userData.ready) return;
    if (state.scroll < 1) { state.scroll = Math.min(1, state.scroll + dt / SCROLL_S); frameTexture(current, smooth(state.scroll)); return; }
    state.hold += dt;
    if (state.hold > HOLD_S && layers[1].map?.userData.ready) state.fade = .0001;
  }
  const smooth = (t: number) => t * t * (3 - 2 * t);

  // Soft contact shadow under the body (cheap, no extra shadow map pass on phones).
  const blob = graphic(256, 256, c => { const g = c.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const ground = new T.Mesh(new T.PlaneGeometry(W * 1.9, D * 1.9), new T.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.001; laptop.add(ground);
  const floor = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: .35 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  function pose() {
    const e = smooth(state.open);
    lid.rotation.x = -OPEN * e;
    // The camera starts above the closed lid and settles in front of the open screen.
    const dist = o.mobile ? 6.4 : 6.6;
    camera.position.set(Math.sin(state.yaw) * dist * .35, T.MathUtils.lerp(4.6, 2.25, e), T.MathUtils.lerp(dist * .72, dist, e));
    camera.lookAt(0, T.MathUtils.lerp(.1, .95, e), 0);
    laptop.rotation.y = T.MathUtils.lerp(-.32, -.06, e) + state.yaw * .3;
  }
  pose(); invalidate();
  return {
    setOpen(v: number) { state.open = T.MathUtils.clamp(v, 0, 1); pose(); invalidate(); },
    setYaw(v: number) { state.yaw = v; pose(); invalidate(); },
    setRunning(v: boolean) { running = v; invalidate(); },
    dispose() { surface.dispose(); textures.forEach(t => t?.dispose()); },
  };
}
