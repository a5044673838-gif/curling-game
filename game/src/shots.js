// Deterministic staged scenes for screenshots: ?shot=cover|delivery|house|score&seed=1
import { HOUSE, CENTER_Y, mulberry32 } from './config.js';
import { makeStone } from './physics.js';

function stone(team, x, y, angle) { const s = makeStone(team, x, y); s.angle = angle; s.crossedHog = true; s.touched = true; return s; }
function trail(points) { return points; }

export function stageShot(state, name, seed = 1) {
  const rng = mulberry32(seed * 7919 + 13);
  void rng;
  state.end = 3; state.totalEnds = 4; state.hammer = 0;
  state.scores = [[2, 0], [0, 1], null, null];
  state.totals = [2, 1];
  state.stonesLeft = [2, 2];
  state.phase = 'aim'; state.turnTeam = 0;
  state.power = 58; state.spin = 1; state.aimAngle = -0.012;
  state.sweepMeter = 0.72; state.speedReadout = 0; state.sweeping = false;
  state.showPreview = true;

  const crowdedHouse = [
    stone(0, HOUSE.x - 8, HOUSE.y + 6, 0.6),
    stone(1, HOUSE.x + 34, HOUSE.y - 22, 2.4),
    stone(0, HOUSE.x - 52, HOUSE.y - 34, 1.2),
    stone(1, HOUSE.x + 12, HOUSE.y + 58, 5.1),
    stone(0, HOUSE.x - 88, HOUSE.y + 40, 3.3),
    stone(1, HOUSE.x + 78, HOUSE.y + 30, 0.2),
    stone(0, HOUSE.x - 210, CENTER_Y - 18, 4.0), // guard
    stone(1, HOUSE.x - 268, CENTER_Y + 52, 1.8), // guard
  ];
  const brushTrail = trail([
    { x: 470, y: CENTER_Y + 26 }, { x: 590, y: CENTER_Y + 18 }, { x: 710, y: CENTER_Y + 8 },
    { x: 820, y: CENTER_Y - 2 }, { x: 920, y: CENTER_Y - 8 }, { x: 1006, y: CENTER_Y - 4 },
  ]);

  if (name === 'cover') {
    state.stones = crowdedHouse;
    state.trails = [brushTrail];
    state.commentary = 'End 3: Crimson sit shot on the button — Azure must answer.';
    state.helpLine = 'Mouse aims · wheel power · A/D curl · Enter deliver · hold Space to sweep';
  } else if (name === 'delivery') {
    const sliding = stone(0, 688, CENTER_Y - 6, 1.1);
    sliding.vx = 240; sliding.vy = -6; sliding.moving = true;
    state.stones = [...crowdedHouse.slice(0, 6), sliding];
    state.activeStone = sliding;
    state.phase = 'sliding'; state.sweeping = true; state.speedReadout = 3.4;
    state.trails = [trail([{ x: 430, y: CENTER_Y + 20 }, { x: 520, y: CENTER_Y + 12 }, { x: 600, y: CENTER_Y + 4 }, { x: 668, y: CENTER_Y - 4 }])];
    state.commentary = 'Sweep! Hard! Crimson drawing around the guard toward the button…';
    state.helpLine = 'Hold Space to sweep: the stone runs farther and straighter';
    state.stonesLeft = [2, 3];
  } else if (name === 'house') {
    state.stones = [
      stone(1, HOUSE.x + 4, HOUSE.y - 10, 2.2),
      stone(0, HOUSE.x - 30, HOUSE.y + 20, 0.9),
      stone(0, HOUSE.x + 46, HOUSE.y + 34, 4.4),
      stone(1, HOUSE.x - 64, HOUSE.y - 30, 5.6),
      stone(1, HOUSE.x + 70, HOUSE.y - 52, 1.5),
      stone(0, HOUSE.x - 96, HOUSE.y + 58, 3.0),
      stone(0, HOUSE.x - 196, CENTER_Y + 8, 2.8),
      stone(1, HOUSE.x - 250, CENTER_Y - 44, 0.4),
    ];
    state.trails = [brushTrail];
    state.commentary = 'Four stones in the four-foot — this end is on a knife edge.';
    state.helpLine = 'Closest stone scores; count every stone closer than the best opponent stone';
    state.stonesLeft = [1, 1];
  } else if (name === 'score') {
    state.stones = crowdedHouse;
    state.trails = [brushTrail, trail([{ x: 320, y: CENTER_Y + 178 }, { x: 560, y: CENTER_Y + 168 }, { x: 800, y: CENTER_Y + 158 }, { x: 990, y: CENTER_Y + 140 }])];
    state.end = 3;
    state.scores = [[2, 0], [0, 1], [3, 0], null];
    state.totals = [5, 1];
    state.hammer = 1;
    state.phase = 'endSummary';
    state.stonesLeft = [0, 0];
    state.commentary = 'Crimson count three in the third end.';
    state.helpLine = 'Press Enter for the next end';
  }
  return state;
}
