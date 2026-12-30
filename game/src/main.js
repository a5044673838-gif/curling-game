// Hammerstone Curling: you skip Crimson against the Azure AI.
// Aim, choose curl, set power, deliver, sweep hard, out-score the house.
import { W, H, HACK, HOUSE, STONE_R, STONES_PER_END, DEFAULT_ENDS, TEAMS, DIFFICULTIES, clamp, dist, speedOf, mulberry32 } from './config.js';
import { makeStone, stepWorld, anyMoving, pruneStones, previewPath, powerToSpeed } from './physics.js';
import { planShot } from './ai.js';
import { drawSheet, drawStone, drawSweeper, drawAim, drawHUD, drawOverlay } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import * as audio from './audio.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 1) || 1;
const rng = mulberry32(seed * 104729 + 7);

const state = {
  phase: 'menu', // menu | aim | sliding | aiWait | endSummary | matchOver
  stones: [], trails: [], activeStone: null, activeTrail: null,
  end: 1, totalEnds: DEFAULT_ENDS, hammer: 0, turnTeam: 1,
  stonesPerEnd: STONES_PER_END, stonesLeft: [STONES_PER_END, STONES_PER_END],
  scores: [], totals: [0, 0],
  aimAngle: 0, power: 56, spin: 1, showPreview: true,
  sweeping: false, sweepHeld: false, sweepMeter: 1, speedReadout: 0,
  commentary: 'Welcome to Hammerstone Curling.', helpLine: '',
  difficulty: 1, difficultyDef: DIFFICULTIES[1], paused: false,
  aiTimer: 0, settleTimer: 0, sweepPhase: 0, mouse: { x: 800, y: 354 }, charging: false,
};
const HELP_AIM = 'Mouse aims · wheel / ↑↓ power · A/D curl · Enter or click Deliver · T preview';
const HELP_SLIDE = 'Hold Space or mouse to sweep — farther and straighter · P pause · M mute · R restart';

function say(msg) { state.commentary = msg; if (statusEl) statusEl.textContent = msg; }
function resetMatch() {
  state.end = 1; state.totals = [0, 0]; state.scores = Array.from({ length: state.totalEnds }, () => null);
  state.hammer = 0; // Crimson (you) start with hammer; Azure throws first.
  startEnd();
}
function startEnd() {
  state.stones = []; state.trails = []; state.activeStone = null;
  state.stonesLeft = [state.stonesPerEnd, state.stonesPerEnd];
  state.turnTeam = 1 - state.hammer;
  state.phase = state.turnTeam === 0 ? 'aim' : 'aiWait';
  state.aiTimer = 1.1; state.power = 56; state.spin = 1; state.aimAngle = 0; state.sweepMeter = 1;
  say(`End ${state.end}: ${TEAMS[state.hammer].name} hold the hammer 🔨. ${TEAMS[state.turnTeam].name} to throw.`);
  state.helpLine = state.turnTeam === 0 ? HELP_AIM : 'Azure skip is reading the ice…';
}
function deliver(team, angle, power, spin, call = '') {
  const sp = powerToSpeed(power);
  const s = makeStone(team, HACK.x, HACK.y, Math.cos(angle) * sp, Math.sin(angle) * sp, spin);
  s.angle = spin > 0 ? 0.5 : -0.5;
  state.stones.push(s);
  state.activeStone = s;
  state.activeTrail = [];
  state.trails.push(state.activeTrail);
  if (state.trails.length > 6) state.trails.shift();
  state.stonesLeft[team]--;
  state.phase = 'sliding'; state.settleTimer = 0; state.sweepMeter = Math.max(state.sweepMeter, 0.55);
  state.helpLine = team === 0 ? HELP_SLIDE : 'Azure stone away — watch the line…';
  say(call ? `Azure call: ${call}.` : `${TEAMS[team].name} deliver ${power >= 82 ? 'with weight!' : power <= 42 ? 'a soft draw…' : 'on the broom…'}`);
  audio.releaseWhoosh(); audio.startRumble();
}
function playerDeliver() {
  if (state.phase !== 'aim' || state.turnTeam !== 0) return;
  deliver(0, state.aimAngle, state.power, state.spin);
}
function aiDeliver() {
  const plan = planShot(state, rng);
  deliver(1, plan.angle, plan.power, plan.spin, plan.call);
}
function houseStones() {
  return state.stones.filter((s) => s.alive && dist(s, HOUSE) <= HOUSE.r12 + STONE_R)
    .sort((a, b) => dist(a, HOUSE) - dist(b, HOUSE));
}
function countScore() {
  const hs = houseStones();
  if (!hs.length) return [0, 0];
  const winner = hs[0].team;
  let n = 0;
  for (const s of hs) { if (s.team === winner) n++; else break; }
  return winner === 0 ? [n, 0] : [0, n];
}
function finishDelivery() {
  audio.stopRumble(); audio.stopSweep(); state.sweeping = false; state.speedReadout = 0;
  const removed = pruneStones(state.stones, state.activeStone);
  for (const r of removed) {
    if (r.reason === 'hogged') say('Hogged! The stone never crossed the far hog line — removed.');
    else if (r.stone === state.activeStone) say('Through the house and out the back.');
  }
  state.activeStone = null;
  if (state.stonesLeft[0] === 0 && state.stonesLeft[1] === 0) { finishEnd(); return; }
  state.turnTeam = 1 - state.turnTeam;
  // If a team somehow has none left, the other keeps throwing.
  if (state.stonesLeft[state.turnTeam] === 0) state.turnTeam = 1 - state.turnTeam;
  if (state.turnTeam === 0) {
    state.phase = 'aim'; state.aimAngle = 0; state.helpLine = HELP_AIM;
    const hs = houseStones();
    say(hs.length ? `${TEAMS[hs[0].team].name} sit shot. Your stone, skip.` : 'House is empty. Your stone, skip.');
  } else {
    state.phase = 'aiWait'; state.aiTimer = 1.0; state.helpLine = 'Azure skip is reading the ice…';
  }
}
function finishEnd() {
  const score = countScore();
  state.scores[state.end - 1] = score;
  state.totals[0] += score[0]; state.totals[1] += score[1];
  if (score[0] > 0) state.hammer = 1;
  else if (score[1] > 0) state.hammer = 0;
  // Blank end: hammer stays.
  audio.chime(score[0] >= score[1]);
  if (state.end >= state.totalEnds) {
    state.phase = 'matchOver';
    say(state.totals[0] === state.totals[1] ? 'Match drawn. Honours even on the sheet.'
      : state.totals[0] > state.totals[1] ? 'Crimson win! The hammerstone is yours. 🏆' : 'Azure take the match. Shake hands, run it back.');
  } else {
    state.phase = 'endSummary';
    say(score[0] === 0 && score[1] === 0 ? 'Blank end.' : `${TEAMS[score[0] > 0 ? 0 : 1].name} score ${Math.max(score[0], score[1])}.`);
  }
  state.helpLine = state.phase === 'matchOver' ? 'Press R to play again' : 'Press Enter for the next end';
}
function nextAfterSummary() {
  if (state.phase === 'endSummary') { state.end++; startEnd(); }
  else if (state.phase === 'matchOver') { state.phase = 'menu'; say('Welcome to Hammerstone Curling.'); }
}

const game = {
  onMouseMove(p) {
    state.mouse = p;
    if (state.phase === 'aim' && state.turnTeam === 0 && !state.charging) {
      state.aimAngle = clamp(Math.atan2(p.y - HACK.y, Math.max(60, p.x - HACK.x)), -0.16, 0.16);
    }
  },
  onMouseDown(p) {
    state.mouse = p;
    if (state.phase === 'menu') { resetMatch(); return; }
    if (state.phase === 'endSummary' || state.phase === 'matchOver') { nextAfterSummary(); return; }
    if (state.phase === 'aim' && state.turnTeam === 0) {
      // Click near the hack / bottom-right Deliver zone throws; elsewhere starts a power charge.
      if (p.x > 1080 && p.y > H - 96) { playerDeliver(); return; }
      state.charging = true; state.chargeDir = 1;
    } else if (state.phase === 'sliding') state.sweepHeld = true;
  },
  onMouseUp() {
    if (state.charging && state.phase === 'aim') { state.charging = false; playerDeliver(); return; }
    state.sweepHeld = false;
  },
  onWheel(dy) { if (state.phase === 'aim') state.power = clamp(state.power - Math.sign(dy) * 2, 20, 100); },
  onKeyDown(k) {
    const key = k.length === 1 ? k.toLowerCase() : k;
    if (key === 'm') { audio.setMuted(!audio.isMuted()); say(audio.isMuted() ? 'Sound off.' : 'Sound on.'); return; }
    if (key === 'p') { state.paused = !state.paused; return; }
    if (key === 'r') { state.phase = 'menu'; state.paused = false; say('Back to the clubhouse. Press Enter to start.'); return; }
    if (state.phase === 'menu') {
      if (key === '1' || key === '2' || key === '3') { state.difficulty = Number(key) - 1; state.difficultyDef = DIFFICULTIES[state.difficulty]; say(`Difficulty: ${state.difficultyDef.name}.`); }
      else if (key === 'e') { state.totalEnds = state.totalEnds >= 8 ? 2 : state.totalEnds + 2; say(`${state.totalEnds} ends.`); }
      else if (key === 'Enter' || key === ' ') resetMatch();
      return;
    }
    if (key === ' ') state.sweepHeld = true;
    else if (key === 'a') state.spin = -1;
    else if (key === 'd') state.spin = 1;
    else if (key === 't') state.showPreview = !state.showPreview;
    else if (key === 'Enter') {
      if (state.phase === 'aim') playerDeliver();
      else if (state.phase === 'endSummary' || state.phase === 'matchOver') nextAfterSummary();
    }
    else if (key === 'ArrowLeft') state.aimAngle = clamp(state.aimAngle - 0.004, -0.16, 0.16);
    else if (key === 'ArrowRight') state.aimAngle = clamp(state.aimAngle + 0.004, -0.16, 0.16);
    else if (key === 'ArrowUp') state.power = clamp(state.power + 1.5, 20, 100);
    else if (key === 'ArrowDown') state.power = clamp(state.power - 1.5, 20, 100);
  },
  onKeyRepeat(k) { this.onKeyDown(k); },
  onKeyUp(k) { if (k === ' ') state.sweepHeld = false; },
};
attachInput(canvas, game);

if (shotName) {
  stageShot(state, shotName, seed);
} else {
  say('Welcome to Hammerstone Curling.');
  state.helpLine = 'Press Enter to start';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.paused && !shotName) update(dt);
  if (shotName) state.sweepPhase += dt * 9;
  draw();
  requestAnimationFrame(frame);
}
function update(dt) {
  if (state.charging && state.phase === 'aim') {
    state.power += state.chargeDir * dt * 55;
    if (state.power >= 100) { state.power = 100; state.chargeDir = -1; }
    if (state.power <= 20) { state.power = 20; state.chargeDir = 1; }
  }
  if (state.phase === 'aiWait') {
    state.aiTimer -= dt;
    if (state.aiTimer <= 0) aiDeliver();
  }
  if (state.phase === 'sliding') {
    const active = state.activeStone;
    const canSweep = active && active.team === 0 && speedOf(active) > 25;
    state.sweeping = !!(canSweep && state.sweepHeld && state.sweepMeter > 0.02);
    if (state.sweeping) {
      state.sweepMeter = clamp(state.sweepMeter - dt * 0.34, 0, 1);
      state.sweepPhase += dt * 11;
      audio.startSweep();
      if (active && state.activeTrail) {
        const lastPt = state.activeTrail[state.activeTrail.length - 1];
        if (!lastPt || Math.hypot(active.x - lastPt.x, active.y - lastPt.y) > 14) state.activeTrail.push({ x: active.x + 26, y: active.y });
      }
    } else {
      state.sweepMeter = clamp(state.sweepMeter + dt * 0.22, 0, 1);
      audio.stopSweep();
    }
    const impact = stepWorld(state.stones, dt, state.sweeping ? 1 : 0, active);
    if (impact > 24) audio.click(clamp(impact / 420, 0.1, 1));
    if (active) {
      state.speedReadout = speedOf(active) / 90; // px -> nominal m/s for the readout
      audio.setRumbleLevel(speedOf(active));
      // Early prune of stones knocked clean off the sheet.
      pruneStones(state.stones.filter((s) => s !== active), null);
    }
    if (!anyMoving(state.stones)) {
      state.settleTimer += dt;
      if (state.settleTimer > 0.45) finishDelivery();
    } else state.settleTimer = 0;
  }
}
function draw() {
  drawSheet(ctx, state);
  const preview = state.phase === 'aim' && state.turnTeam === 0 && state.showPreview
    ? previewPath(state.aimAngle, state.power, state.spin) : null;
  drawAim(ctx, state, preview);
  const hs = houseStones();
  for (const s of state.stones) if (s.alive) drawStone(ctx, s, hs[0] === s && state.phase !== 'sliding');
  // Sweepers flank a sliding Crimson stone (and in the delivery screenshot).
  const active = state.activeStone;
  if (active && (state.phase === 'sliding') && (state.sweeping || shotName === 'delivery')) {
    drawSweeper(ctx, active.x + 8, active.y - 44, active.team, state.sweepPhase, 1);
    drawSweeper(ctx, active.x + 8, active.y + 44, active.team, state.sweepPhase + 2.4, -1);
  }
  drawHUD(ctx, state);
  // Deliver button hint in the bottom-right during aim.
  if (state.phase === 'aim' && state.turnTeam === 0) {
    ctx.fillStyle = '#c62828';
    ctx.beginPath(); ctx.roundRect(1120, H - 62, 136, 40, 10); ctx.fill();
    ctx.font = '900 18px "Segoe UI", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff'; ctx.fillText('DELIVER ⏎', 1188, H - 41);
  }
  drawOverlay(ctx, state);
}
requestAnimationFrame(frame);
