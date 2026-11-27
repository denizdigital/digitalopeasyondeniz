import { SERVICES } from '../config/experience';

export const TILE_W = 320, TILE_H = 382;
type ServiceId = (typeof SERVICES)[number]['id'];

// All marks share a 64-unit grid and remain readable at the final 3×3 size.
const marks: Record<ServiceId, readonly [string, string]> = {
  meta: ['M4 41C4 29 12 14 20 14C29 14 37 34 45 45C51 54 60 50 60 41C60 28 52 14 45 14C37 14 30 31 22 44C15 55 4 53 4 41Z',''],
  ads: ['M28 12Q32 5 37 13L57 46Q60 53 53 56Q47 59 43 52L24 20Q22 16 28 12Z','M24 22L8 47M16 50A5 5 0 1 1 6 50A5 5 0 1 1 16 50Z'],
  software: ['M9 11H55Q58 11 58 15V49Q58 53 54 53H10Q6 53 6 49V15Q6 11 9 11ZM7 21H57','M24 29L16 36L24 43M40 29L48 36L40 43M35 28L29 44'],
  drone: ['M25 26H39L42 36L34 42H30L22 36ZM24 27L14 16M40 27L50 16M24 37L14 48M40 37L50 48M3 15Q13 6 23 15Q13 23 3 15ZM41 15Q51 6 61 15Q51 23 41 15ZM3 49Q13 40 23 49Q13 57 3 49ZM41 49Q51 40 61 49Q51 57 41 49Z','M29 32H35'],
  creative: ['M8 22H20L24 15H39L43 22H56V51H8ZM42 36A10 10 0 1 1 22 36A10 10 0 1 1 42 36Z','M47 28H51'],
  seo: ['M47 28A18 18 0 1 1 11 28A18 18 0 1 1 47 28ZM42 42L56 56','M19 34L26 27L31 30L39 21'],
  commerce: ['M5 11H13L20 40H48L56 20H16M20 41L18 46H48M26 53A3 3 0 1 1 20 53A3 3 0 1 1 26 53ZM49 53A3 3 0 1 1 43 53A3 3 0 1 1 49 53Z','M26 27H43'],
  automation: ['M6 25H19V38H6ZM45 9H58V22H45ZM45 42H58V55H45Z','M19 32H28Q32 32 32 28V19Q32 16 36 16H45M28 32Q32 32 32 36V46Q32 49 36 49H45'],
  brand: ['M10 54L17 32L38 11L53 26L32 47ZM17 32L32 47M38 11L43 6L58 21L53 26','M8 58H53M21 39L41 19'],
};

function paintServiceName(c: CanvasRenderingContext2D, name: string) {
  const maxWidth = TILE_W - 30;
  c.font = '500 34px Inter, Arial, sans-serif';
  let lines = [name];
  if (c.measureText(name).width > maxWidth) {
    const words = name.split(' ');
    let best = Infinity;
    // Balance the two lines instead of leaving one trailing word by itself.
    for (let i = 1; i < words.length; i++) {
      const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
      const widest = Math.max(...pair.map(line => c.measureText(line).width));
      if (widest < best) { best = widest; lines = pair; }
    }
    c.font = `500 ${Math.min(34, Math.floor(34 * maxWidth / best))}px Inter, Arial, sans-serif`;
  }
  c.fillStyle = '#e7edeb';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  lines.forEach((line, i) => c.fillText(line, TILE_W / 2, 298 + (i - (lines.length - 1) / 2) * 38));
}

export function paintTile(c: CanvasRenderingContext2D, index: number) {
  c.save();
  c.clearRect(0, 0, TILE_W, TILE_H);
  const surface = c.createLinearGradient(0, 0, TILE_W, TILE_H);
  surface.addColorStop(0, '#2a3233');
  surface.addColorStop(.65, '#151b1d');
  surface.addColorStop(1, '#101718');
  c.fillStyle = surface;
  c.beginPath(); c.roundRect(0, 0, TILE_W, TILE_H, 16); c.fill();
  c.strokeStyle = '#5d727066'; c.lineWidth = 2;
  c.beginPath(); c.roundRect(2, 2, TILE_W - 4, TILE_H - 4, 14); c.stroke();

  c.save();
  const scale = 2.55;
  c.translate((TILE_W - 64 * scale) / 2, 142 - 32 * scale);
  c.scale(scale, scale);
  c.lineWidth = 2.4; c.lineJoin = 'round'; c.lineCap = 'round';
  const [outline, detail] = marks[SERVICES[index].id];
  c.strokeStyle = '#d6dfdc'; c.stroke(new Path2D(outline));
  if (detail) { c.strokeStyle = '#58a5a0'; c.stroke(new Path2D(detail)); }
  c.restore();
  c.fillStyle = '#51666366';
  c.fillRect(26, 242, TILE_W - 52, 1);
  paintServiceName(c, SERVICES[index].name);
  c.restore();
}

export function paintAtlas(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')!;
  SERVICES.forEach((_, index) => {
    c.save();
    c.translate(index % 3 * TILE_W, Math.floor(index / 3) * TILE_H);
    paintTile(c, index);
    c.restore();
  });
}
