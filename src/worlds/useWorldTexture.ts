import { useEffect, useMemo } from 'react';
import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three';
import { paintAtlas, TILE_H, TILE_W } from './paintTiles';

export function useWorldTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = TILE_W * 3;
    canvas.height = TILE_H * 3;
    paintAtlas(canvas);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.generateMipmaps = false;
    map.minFilter = map.magFilter = LinearFilter;
    return map;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return { texture };
}
