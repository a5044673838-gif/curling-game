// Stone motion: ice friction, rotational curl, sweeping, elastic collisions.
import { SHEET, STONE_R, HOG_FAR, BACK_LINE, clamp, speedOf } from './config.js';

export const BASE_FRICTION = 95; // px/s^2 on pebbled ice: power ~53 draws hack-to-button
export function powerToSpeed(power) { return 150 + power * 4.9; } // 20..100 -> 248..640

export function makeStone(team, x, y, vx = 0, vy = 0, spin = 1) {
  return { team, x, y, vx, vy, spin, angle: Math.random() * 6.28, alive: true, moving: speedOf({ vx, vy }) > 1, crossedHog: x > HOG_FAR, touched: false };
}

// Advance one stone. sweeping: 0..1 brush effort in front of the stone.
export function stepStone(s, dt, sweeping = 0) {
  const sp = speedOf(s);
  if (sp <= 0.001) { s.vx = 0; s.vy = 0; s.moving = false; return; }
  const ux = s.vx / sp, uy = s.vy / sp;
  // Curl grows as the stone slows: the classic late break.
  const curlAmt = s.spin * 16 * clamp(1.15 - sp / 430, 0.12, 1) * (1 - 0.62 * sweeping);
  const friction = BASE_FRICTION * (1 - 0.38 * sweeping);
  // Perpendicular (left of travel for positive spin when heading +x is -y... use rotate velocity dir)
  const px = -uy, py = ux;
  s.vx += (px * curlAmt - ux * friction) * dt;
  s.vy += (py * curlAmt - uy * friction) * dt;
  const nsp = speedOf(s);
  if (nsp < friction * dt * 1.4 && sp < 14) { s.vx = 0; s.vy = 0; s.moving = false; return; }
  s.x += s.vx * dt;
  s.y += s.vy * dt;
  s.angle += s.spin * dt * (0.6 + sp / 260);
  s.moving = speedOf(s) > 2;
  if (s.x > HOG_FAR) s.crossedHog = true;
}

// Equal-mass elastic collision with slight energy loss; returns impact speed or 0.
export function collide(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  const min = STONE_R * 2;
  if (d === 0 || d >= min) return 0;
  const nx = dx / d, ny = dy / d;
  const overlap = (min - d) / 2;
  a.x -= nx * overlap; a.y -= ny * overlap;
  b.x += nx * overlap; b.y += ny * overlap;
  const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
  const rel = rvx * nx + rvy * ny;
  if (rel >= 0) return 0;
  const restitution = 0.94;
  const impulse = -(1 + restitution) * rel / 2;
  a.vx -= impulse * nx; a.vy -= impulse * ny;
  b.vx += impulse * nx; b.vy += impulse * ny;
  a.touched = true; b.touched = true;
  a.moving = true; b.moving = true;
  // A struck stone picks up a little rotation from the contact.
  b.spin = clamp(b.spin + (Math.random() - 0.5) * 0.5, -1.4, 1.4) || 0.4;
  return Math.abs(rel);
}

export function stepWorld(stones, dt, sweeping, active) {
  let impact = 0;
  const sub = Math.max(1, Math.ceil(dt / (1 / 240)));
  const h = dt / sub;
  for (let i = 0; i < sub; i++) {
    for (const s of stones) if (s.alive) stepStone(s, h, s === active ? sweeping : 0);
    for (let i2 = 0; i2 < stones.length; i2++) {
      for (let j = i2 + 1; j < stones.length; j++) {
        const a = stones[i2], b = stones[j];
        if (a.alive && b.alive) impact = Math.max(impact, collide(a, b));
      }
    }
  }
  return impact;
}

export function anyMoving(stones) { return stones.some((s) => s.alive && speedOf(s) > 3); }

// Remove stones that left the sheet, crossed the back line, or (delivered stone only,
// untouched) failed to cross the far hog line.
export function pruneStones(stones, delivered) {
  const removed = [];
  for (const s of stones) {
    if (!s.alive) continue;
    const outSide = s.y < SHEET.y - 6 || s.y > SHEET.y + SHEET.h + 6;
    const outBack = s.x - STONE_R > BACK_LINE;
    const hogged = s === delivered && !s.touched && !s.crossedHog && speedOf(s) <= 3;
    if (outSide || outBack || hogged) { s.alive = false; s.vx = 0; s.vy = 0; removed.push({ stone: s, reason: hogged ? 'hogged' : 'out' }); }
  }
  return removed;
}

// Dotted aim preview: simulate the delivered stone alone (no collisions).
export function previewPath(angle, power, spin, sweeping = 0) {
  const sp = powerToSpeed(power);
  const ghost = { x: 158, y: 354, vx: Math.cos(angle) * sp, vy: Math.sin(angle) * sp, spin, angle: 0, alive: true, crossedHog: false, touched: false };
  const pts = [];
  for (let i = 0; i < 900; i++) {
    stepStone(ghost, 1 / 60, sweeping);
    if (i % 7 === 0) pts.push({ x: ghost.x, y: ghost.y });
    if (speedOf(ghost) <= 3 || ghost.x > BACK_LINE + 40 || ghost.y < SHEET.y || ghost.y > SHEET.y + SHEET.h) break;
  }
  pts.push({ x: ghost.x, y: ghost.y, end: true });
  return pts;
}
