import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three';
import { SERVICES, servicePath } from '../config/experience';

// Tile captions sized for a 3×3 grid on a 390px phone; the full names stay in the link text.
export const TILE_LABELS = ['Sosyal Medya Reklamları', 'Google Ads', 'UI/UX & Yazılım', 'Drone Çekimi', 'Kreatif Prodüksiyon', 'SEO & GEO', 'E-Ticaret', 'AI Otomasyon', 'Marka & Kimlik'] as const;
export const serviceHref = (index: number) => servicePath(SERVICES[index].id);
const SIZE = 512;

function caption(c: CanvasRenderingContext2D, text: string) {
  const maxWidth = SIZE - 70;
  let size = 50, lines = [text];
  c.font = `500 ${size}px Inter, Arial, sans-serif`;
  if (c.measureText(text).width > maxWidth) {
    const words = text.split(' ');
    let best = Infinity;
    // Balance two lines instead of leaving one trailing word.
    for (let i = 1; i < words.length; i++) {
      const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
      const widest = Math.max(...pair.map(line => c.measureText(line).width));
      if (widest < best) { best = widest; lines = pair; }
    }
    size = Math.min(size, Math.floor(size * maxWidth / best));
    c.font = `500 ${size}px Inter, Arial, sans-serif`;
  }
  c.fillStyle = '#eef4f3'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  lines.forEach((line, i) => c.fillText(line, SIZE / 2, SIZE - 44 - (lines.length - 1 - i) * size * 1.08));
}

// One texture per tile: the Higgsfield icon render, a graphite fade and the service caption.
export function createTileTexture(index: number, onLoad: () => void) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace; texture.minFilter = LinearFilter; texture.generateMipmaps = false;
  const c = canvas.getContext('2d')!;
  const paint = (icon?: HTMLImageElement) => {
    c.clearRect(0, 0, SIZE, SIZE);
    c.save();
    c.beginPath(); c.roundRect(0, 0, SIZE, SIZE, 34); c.clip();
    c.fillStyle = '#0d1112'; c.fillRect(0, 0, SIZE, SIZE);
    if (icon) c.drawImage(icon, 46, 0, SIZE - 92, SIZE - 92);
    const fade = c.createLinearGradient(0, SIZE * .5, 0, SIZE);
    fade.addColorStop(0, 'rgba(13,17,18,0)'); fade.addColorStop(.55, 'rgba(13,17,18,.92)'); fade.addColorStop(1, '#0d1112');
    c.fillStyle = fade; c.fillRect(0, 0, SIZE, SIZE);
    caption(c, TILE_LABELS[index]);
    c.restore();
    c.strokeStyle = 'rgba(82,197,190,.32)'; c.lineWidth = 3;
    c.beginPath(); c.roundRect(1.5, 1.5, SIZE - 3, SIZE - 3, 33); c.stroke();
    texture.needsUpdate = true;
  };
  paint();
  const icon = new Image();
  icon.onload = () => { void document.fonts.ready.then(() => { paint(icon); onLoad(); }); };
  icon.src = `/brand/tiles/${SERVICES[index].id}.webp`;
  return texture;
}
