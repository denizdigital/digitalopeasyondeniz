import { smooth } from '../worlds/serviceWorlds';

export const GROWTH_SECONDS = 2.8;
export const PAGE_GRID = { maxWidth: 1200, mobileInset: 24, desktopInset: 52 };

export function growthPhases(progress: number) {
  const seconds = progress * GROWTH_SECONDS;
  return {
    design: smooth(seconds / .8),
    signal: Math.max(0, Math.min(1, (seconds - .8) / .9)),
    develop: smooth((seconds - 1.7) / 1.1),
    title: smooth(seconds / .52),
    label: seconds < .8 ? 'design' : seconds < 1.7 ? 'manage' : 'develop',
  };
}
