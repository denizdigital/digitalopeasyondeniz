import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, Vector3, type Texture } from 'three';
import { growthPhases } from '../config/growth';
import type { MotionState } from '../config/experience';
import { SEEDS } from '../three/segmentGeometry';
import { growthLayout, systemFrame, PANEL_HEIGHT, PANEL_WIDTH } from '../three/systemLayout';
import { smooth } from './serviceWorlds';

// This surface is a child of its original Voronoi shell, with a permanent local mount.
// No selected service, alternate mesh or camera-facing spotlight exists.
export function ServicePresentation({index,motion,texture}:{index:number;motion:MutableRefObject<MotionState>;texture:Texture}){
  const display=useRef<Group>(null),material=useRef<MeshBasicMaterial>(null);
  const backing = useRef<Mesh>(null);
  const metal = useRef<MeshStandardMaterial>(null);
  const ringsFromCenter = Math.abs(index % 3 - 1) + Math.abs(Math.floor(index / 3) - 1);
  const mount=useMemo(()=>new Quaternion().setFromUnitVectors(new Vector3(0,0,1),SEEDS[index]),[index]);
  const geometry=useMemo(()=>{
    const geo=new PlaneGeometry(PANEL_WIDTH,PANEL_HEIGHT,1,1),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(index%3+(uv.getX(i)*.994+.003))/3,(2-Math.floor(index/3)+(uv.getY(i)*.994+.003))/3);
    return geo;
  },[index]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  useFrame(({size})=>{
    if (backing.current) {
      const frame = systemFrame(size.width, size.height);
      const layout = growthLayout(frame, motion.current.growth);
      backing.current.scale.x = layout.backingWidth / (frame.tile * (1 + .055 / PANEL_WIDTH));
    }
    const emergence = smooth(motion.current.presentation / .93);
    const {design, signal, develop} = growthPhases(motion.current.growth);
    const activation = smooth((signal - ringsFromCenter * .26) / .47);
    if (metal.current) metal.current.emissiveIntensity = activation * (.28 - .16 * develop);
    if (display.current) {
      display.current.visible = emergence > .0001;
      display.current.position.copy(SEEDS[index]).multiplyScalar(-.16 + .34 * emergence);
      display.current.scale.set(.55 + .45 * emergence, emergence, .7 + .3 * emergence);
    }
    if(material.current) {
      material.current.opacity = emergence;
      material.current.color.setScalar(1 - .27 * design * (1 - activation));
    }
  });
  return <group ref={display} quaternion={mount} position={SEEDS[index].clone().multiplyScalar(.18)} name={`integrated-display-${index}`}>
    <mesh ref={backing} position={[0,0,-.055]}><boxGeometry args={[PANEL_WIDTH+.055,PANEL_HEIGHT+.055,.09]}/><meshStandardMaterial ref={metal} color="#222e2e" emissive="#1fa5a0" emissiveIntensity={0} metalness={.25} roughness={.8}/></mesh>
    <mesh geometry={geometry}><meshBasicMaterial ref={material} map={texture} transparent toneMapped={false}/></mesh>

  </group>;
}

