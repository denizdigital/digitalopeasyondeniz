import { Glyph } from './Glyph';

// Previous/next arrows and a position readout for a useCarousel track.
export function CarouselControls({ label, controls, first, last, index, count, step, className = '' }: {
  label: string; controls: string; first: boolean; last: boolean; index: number; count: number; step: (d: number) => void; className?: string;
}) {
  return <div className={'carousel-controls ' + className}>
    <span className="carousel-count" aria-live="polite" aria-atomic="true"><span className="sr-only">{label}: </span>{Math.min(index + 1, count)} / {count}</span>
    <button type="button" className="mx-nav prev" aria-label={label + ' — önceki kart'} aria-controls={controls} disabled={first} onClick={() => step(-1)}><Glyph name="arrow"/></button>
    <button type="button" className="mx-nav next" aria-label={label + ' — sonraki kart'} aria-controls={controls} disabled={last} onClick={() => step(1)}><Glyph name="arrow"/></button>
  </div>;
}
