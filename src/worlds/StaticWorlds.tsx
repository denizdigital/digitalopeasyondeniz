import { useEffect, useRef } from 'react';
import { SERVICES } from '../config/experience';

import { paintTile, TILE_W, TILE_H } from './paintTiles';
function Poster({index}:{index:number}){
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (canvas.current) paintTile(canvas.current.getContext('2d')!, index); }, [index]);
  return <canvas ref={canvas} width={TILE_W} height={TILE_H} role="img" aria-label={SERVICES[index].name}/>;
}
export function StaticWorlds(){return <div className="static-worlds" aria-label="Dokuz hizmet, tek sistem">{SERVICES.map((service,index)=><div key={service.id}><Poster index={index}/></div>)}</div>;}

