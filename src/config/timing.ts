// Relative timeline distances. VIEWPORT maps the complete sequence to scroll height.
// One full turn (material, then seam light), the controlled separation, the nine service tiles, then the blackout.
export const OPENING_TIMING = { turn: 2.2, separation: 1.7, tiles: 1.5, hold: .7, finale: 1.1 } as const;
export const SEPARATION_START = OPENING_TIMING.turn;
// The tiles begin to form while the last shells are still finishing their slide.
export const TILES_START = SEPARATION_START + OPENING_TIMING.separation - .2;
export const FINALE_START = TILES_START + OPENING_TIMING.tiles + OPENING_TIMING.hold;
export const STORY_DISTANCE = FINALE_START + OPENING_TIMING.finale;

// The service-world sequence (worlds, workbench) keeps its own distances.
export const WORLD_TIMING = { turn: 1.12, mechanical: 1.4, bridge: .92, presentation: 1.32, detail: .22, integration: 1.18, finale: .7 } as const;
