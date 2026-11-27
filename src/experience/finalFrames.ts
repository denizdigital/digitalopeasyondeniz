import { smooth } from '../worlds/serviceWorlds';

import { FINAL_STOPS, TITLE_STOP } from '../config/finalStops';
export function finalFrame(progress: number) {
  const entry = smooth(progress / TITLE_STOP);
  const step = Math.max(0, Math.min(4, (progress - TITLE_STOP) / .22));
  const index = Math.floor(step);
  const fraction = step - index;
  // Keep a little easing around the center while responding to the first scroll pixel.
  const travel = index + .4 * fraction + .6 * smooth(fraction);
  return {
    entry, travel, title: entry * (1 - smooth(travel)),
    focused: Math.round(travel) - 1,
    handoff: smooth(travel - 3),
  };
}

export function snapFinal(progress: number, direction: number) {
  const nearest = FINAL_STOPS.reduce<number>((a, b) =>
    Math.abs(progress - a) < Math.abs(progress - b) ? a : b, 0);
  if (Math.abs(progress - nearest) < .001) return nearest;
  return direction < 0
    ? [...FINAL_STOPS].reverse().find(stop => stop <= progress) ?? 0
    : FINAL_STOPS.find(stop => stop >= progress) ?? 1;
}

