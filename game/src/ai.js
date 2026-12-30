// AI skip: reads the house, picks draw / guard / takeout / freeze, adds skill noise.
import { HOUSE, HACK, STONE_R, clamp, dist } from './config.js';
import { previewPath } from './physics.js';

function inHouse(s) { return dist(s, HOUSE) <= 112 + STONE_R; }
function shotStone(stones) {
  const live = stones.filter((s) => s.alive && inHouse(s)).sort((a, b) => dist(a, HOUSE) - dist(b, HOUSE));
  return live[0] || null;
}

// Search power/angle/spin whose simulated rest point lands nearest the target.
// This makes the AI honest: it plans with the same physics the player sees.
function solveFor(target, wantSpeedAtTarget = 0) {
  let best = null;
  for (const spin of [1, -1]) {
    for (let power = 30; power <= 100; power += 2.5) {
      for (let da = -0.09; da <= 0.0901; da += 0.012) {
        const angle = Math.atan2(target.y - HACK.y, target.x - HACK.x) + da;
        const pts = previewPath(angle, power, spin);
        const end = pts[pts.length - 1];
        let err = Math.hypot(end.x - target.x, end.y - target.y);
        if (wantSpeedAtTarget > 0) {
          // For a takeout we want the stone still travelling when it reaches the target:
          // approximate by preferring endpoints well past the target.
          err = Math.abs(end.x - (target.x + wantSpeedAtTarget)) + Math.abs(end.y - target.y) * 1.6;
        }
        if (!best || err < best.err) best = { angle, power, spin, err };
      }
    }
  }
  return best;
}

export function planShot(state, rng) {
  const me = state.turnTeam;
  const opp = 1 - me;
  const stones = state.stones;
  const shot = shotStone(stones);
  const myInHouse = stones.filter((s) => s.alive && s.team === me && inHouse(s)).length;
  const oppInHouse = stones.filter((s) => s.alive && s.team === opp && inHouse(s)).length;
  const stonesLeft = state.stonesLeft[me];
  const diff = DIFF(state);
  let call, target, want = 0;

  if (shot && shot.team === opp && dist(shot, HOUSE) < 78) {
    // Opponent sits shot: hit and roll / plain takeout.
    call = stonesLeft === 1 ? 'Takeout for the end' : 'Takeout';
    target = { x: shot.x, y: shot.y };
    want = 150;
  } else if (shot && shot.team === me && stonesLeft > 1 && rng() < 0.55) {
    // We are shot: throw a guard in front of the house.
    call = 'Guard';
    target = { x: HOUSE.x - 205 - rng() * 40, y: HOUSE.y + (shot.y - HOUSE.y) * 0.55 + (rng() - 0.5) * 30 };
  } else if (oppInHouse > 0 && myInHouse === 0 && stonesLeft <= 2) {
    call = 'Draw to the button';
    target = { x: HOUSE.x + (rng() - 0.5) * 24, y: HOUSE.y + (rng() - 0.5) * 36 };
  } else if (shot && shot.team === opp) {
    call = 'Freeze / draw around';
    target = { x: shot.x - STONE_R * 1.7, y: shot.y + (rng() - 0.5) * 14 };
  } else {
    call = rng() < 0.3 ? 'Draw top of the four-foot' : 'Draw to the button';
    target = { x: HOUSE.x - 18 + rng() * 40, y: HOUSE.y + (rng() - 0.5) * 54 };
  }
  const solved = solveFor(target, want);
  const angle = solved.angle + gauss(rng) * diff.noise;
  const power = clamp(solved.power * (1 + gauss(rng) * diff.powerNoise), 22, 100);
  return { angle, power, spin: solved.spin, call };
}
function DIFF(state) { return state.difficultyDef; }
function gauss(rng) { return (rng() + rng() + rng() - 1.5) / 1.5; }
