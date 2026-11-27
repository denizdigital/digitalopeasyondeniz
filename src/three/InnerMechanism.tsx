import { useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Mesh, MeshStandardMaterial, PointLight, Quaternion, Vector3 } from 'three';
import type { MotionState } from '../config/experience';
import { systemPose } from './systemLayout';
import { smooth } from '../worlds/serviceWorlds';
import { SEEDS } from './segmentGeometry';

export function InnerMechanism({ motion }: { motion: MutableRefObject<MotionState> }) {
  const root = useRef<Group>(null);
  const light = useRef<PointLight>(null);
  const struts = useRef<(Mesh | null)[]>([]);
  const sockets = useRef<(Group | null)[]>([]);
  const basis = useMemo(() => new Vector3(0, 1, 0), []);
  const bases = useMemo(() => SEEDS.map(v => v.clone().multiplyScalar(0.62)), []);
  useFrame(({ size }) => {
    const opening = motion.current.opening;
    // The mechanism dissolves into the core light as the camera enters it.
    const fade = 1 - smooth(Math.max(motion.current.integration, motion.current.presentation / .45, motion.current.finale / .3));
    if(root.current){root.current.visible=fade>.001;root.current.traverse(object=>{if(object instanceof Mesh && object.material instanceof MeshStandardMaterial){object.material.transparent=true;object.material.opacity=fade;}});}
    if (light.current) light.current.intensity = (0.25 + opening * 3.2) * fade;
    struts.current.forEach((rod, i) => {
      if (!rod) return;
      const end = systemPose(i, motion.current, size.width, size.height).position.addScaledVector(SEEDS[i], -0.12);
      const delta = end.clone().sub(bases[i]);
      rod.position.copy(bases[i]).addScaledVector(delta, 0.5);
      rod.quaternion.setFromUnitVectors(basis, delta.clone().normalize());
      rod.scale.y = delta.length();
      sockets.current[i]?.position.copy(end);
    });
  });
  return <group ref={root} name="internal-mechanism">
    <pointLight ref={light} position={[0, -0.12, 0.24]} color="#1FA5A0" intensity={0.35} distance={4.4} decay={2} />
    <mesh><sphereGeometry args={[0.52, 32, 24]}/><meshStandardMaterial color="#181f21" metalness={0.45} roughness={0.68}/></mesh>
    {[[-0.15,0.25,0.08],[1.4,0.4,0.2],[0.2,1.5,-0.2]].map((rotation, i) => <group key={i} rotation={rotation as [number,number,number]}>
      <mesh><torusGeometry args={[0.6,0.045,8,64]}/><meshStandardMaterial color="#263436" metalness={0.55} roughness={0.55}/></mesh>
      <mesh position={[0,0,0.043]}><torusGeometry args={[0.6,0.012,6,64]}/><meshStandardMaterial color="#1FA5A0" emissive="#1FA5A0" emissiveIntensity={0.65} metalness={0.15} roughness={0.75}/></mesh>
    </group>)}
    {SEEDS.map((normal,i) => <group key={i} name={`mechanical-rail-${i}`}>
      <mesh ref={node => {struts.current[i]=node;}}>
        <cylinderGeometry args={[0.028,0.028,1,8]}/><meshStandardMaterial color="#354244" metalness={0.6} roughness={0.58}/>
      </mesh>
      <mesh position={bases[i]} quaternion={new Quaternion().setFromUnitVectors(basis,normal)}>
        <cylinderGeometry args={[0.065,0.075,0.22,10]}/><meshStandardMaterial color="#202a2b" metalness={0.4} roughness={0.66}/>
      </mesh>
      <group ref={node=>{sockets.current[i]=node;}}>
        <mesh><sphereGeometry args={[0.063,10,8]}/><meshStandardMaterial color="#263b3b" metalness={0.3} roughness={0.6}/></mesh>
      </group>
    </group>)}
  </group>;
}

