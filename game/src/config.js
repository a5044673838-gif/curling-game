// Hammerstone Curling - shared constants and seeded randomness.
export const W = 1280;
export const H = 720;
export const SHEET = { x: 56, y: 104, w: 1168, h: 500 };
export const CENTER_Y = 354;
export const HACK = { x: 158, y: CENTER_Y };
export const HOUSE = { x: 1046, y: CENTER_Y, r12: 112, r8: 76, r4: 40, button: 13 };
export const HOG_NEAR = 430;
export const HOG_FAR = 884;
export const BACK_LINE = 1188;
export const TEE_LINE = HOUSE.x;
export const STONE_R = 16;
export const STONES_PER_END = 6;
export const DEFAULT_ENDS = 4;
export const TEAMS = [
  { id: 0, name: 'Crimson', short: 'CRI', color: '#c62828', dark: '#7f1414', light: '#ff8a80' },
  { id: 1, name: 'Azure', short: 'AZU', color: '#1565c0', dark: '#0a3670', light: '#82b1ff' },
];
export const DIFFICULTIES = [
  { name: 'Club', noise: 0.055, powerNoise: 0.06 },
  { name: 'Bonspiel', noise: 0.03, powerNoise: 0.035 },
  { name: 'Olympic', noise: 0.014, powerNoise: 0.018 },
];
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const speedOf = (s) => Math.hypot(s.vx, s.vy);
export const HOUSE_OUTER = HOUSE.r12 + STONE_R; // a stone biting the 12-foot still counts
