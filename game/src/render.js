// Canvas rendering: sheet, house, stones, brush trails, HUD, overlays.
import { W, H, SHEET, CENTER_Y, HACK, HOUSE, HOG_NEAR, HOG_FAR, BACK_LINE, STONE_R, TEAMS, mulberry32, clamp } from './config.js';

let pebble = null;
function makePebble() {
  const rng = mulberry32(20261228);
  pebble = [];
  for (let i = 0; i < 2600; i++) pebble.push({ x: SHEET.x + rng() * SHEET.w, y: SHEET.y + rng() * SHEET.h, r: 0.7 + rng() * 1.7, a: 0.05 + rng() * 0.13 });
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

export function drawSheet(ctx, state) {
  // Arena surround: dark pine boards.
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#17262e'); bg.addColorStop(1, '#0d171d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // Wooden side boards.
  ctx.fillStyle = '#5d4037'; rr(ctx, SHEET.x - 16, SHEET.y - 16, SHEET.w + 32, SHEET.h + 32, 14); ctx.fill();
  ctx.fillStyle = '#795548'; rr(ctx, SHEET.x - 10, SHEET.y - 10, SHEET.w + 20, SHEET.h + 20, 10); ctx.fill();
  // Ice.
  const ice = ctx.createLinearGradient(SHEET.x, SHEET.y, SHEET.x + SHEET.w, SHEET.y + SHEET.h);
  ice.addColorStop(0, '#eef7fb'); ice.addColorStop(0.45, '#dceef6'); ice.addColorStop(1, '#e9f4fa');
  ctx.fillStyle = ice; ctx.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  if (!pebble) makePebble();
  for (const p of pebble) { ctx.fillStyle = `rgba(120,165,190,${p.a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill(); }
  // Sheen sweep.
  const sheen = ctx.createLinearGradient(SHEET.x, SHEET.y, SHEET.x + 700, SHEET.y + SHEET.h);
  sheen.addColorStop(0, 'rgba(255,255,255,0)'); sheen.addColorStop(0.5, 'rgba(255,255,255,0.20)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen; ctx.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  // Faint skate / brush scuffs.
  ctx.strokeStyle = 'rgba(150,190,210,0.16)'; ctx.lineWidth = 5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(SHEET.x + 120 + i * 60, CENTER_Y - 120 + i * 48);
    ctx.bezierCurveTo(520, CENTER_Y - 90 + i * 40, 760, CENTER_Y + 70 - i * 30, 1000, CENTER_Y - 40 + i * 22); ctx.stroke();
  }
  // House rings.
  const ring = (r, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, 6.29); ctx.fill(); };
  ring(HOUSE.r12, '#2e6fb7'); ring(HOUSE.r8, '#f4fafe'); ring(HOUSE.r4, '#c62828'); ring(HOUSE.button, '#f4fafe');
  ctx.strokeStyle = 'rgba(20,50,80,0.35)'; ctx.lineWidth = 1.5;
  for (const r of [HOUSE.r12, HOUSE.r8, HOUSE.r4, HOUSE.button]) { ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, 6.29); ctx.stroke(); }
  // Lines.
  ctx.strokeStyle = 'rgba(21,101,192,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(SHEET.x, CENTER_Y); ctx.lineTo(SHEET.x + SHEET.w, CENTER_Y); ctx.stroke(); // centre line
  ctx.beginPath(); ctx.moveTo(HOUSE.x, SHEET.y); ctx.lineTo(HOUSE.x, SHEET.y + SHEET.h); ctx.stroke(); // tee line
  ctx.strokeStyle = 'rgba(198,40,40,0.8)'; ctx.lineWidth = 7;
  for (const x of [HOG_NEAR, HOG_FAR]) { ctx.beginPath(); ctx.moveTo(x, SHEET.y); ctx.lineTo(x, SHEET.y + SHEET.h); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(40,40,40,0.55)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(BACK_LINE, SHEET.y); ctx.lineTo(BACK_LINE, SHEET.y + SHEET.h); ctx.stroke();
  // Hack.
  ctx.fillStyle = '#263238'; rr(ctx, HACK.x - 26, HACK.y - 17, 12, 34, 4); ctx.fill();
  ctx.fillStyle = '#455a64'; rr(ctx, HACK.x - 23, HACK.y - 13, 5, 26, 2); ctx.fill();
  // Line labels.
  text(ctx, 'HOG', HOG_NEAR, SHEET.y + 16, 13, 'rgba(140,20,20,0.75)', 'center', 800);
  text(ctx, 'HOG', HOG_FAR, SHEET.y + 16, 13, 'rgba(140,20,20,0.75)', 'center', 800);
  text(ctx, 'TEE', HOUSE.x, SHEET.y + SHEET.h - 15, 13, 'rgba(21,80,140,0.8)', 'center', 800);
  text(ctx, 'BACK', BACK_LINE, SHEET.y + 16, 12, 'rgba(40,40,40,0.65)', 'center', 800);
  text(ctx, 'HACK', HACK.x - 4, HACK.y + 34, 12, 'rgba(40,70,90,0.75)', 'center', 800);
  // Brush trails (polished ice in front of swept stones).
  for (const trail of state.trails) {
    if (trail.length < 2) continue;
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 21; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(trail[0].x, trail[0].y);
    for (const p of trail) ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(170,215,240,0.5)'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(trail[0].x, trail[0].y);
    for (const p of trail) ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
}

export function drawStone(ctx, s, highlight = false) {
  const team = TEAMS[s.team];
  ctx.save();
  ctx.translate(s.x, s.y);
  // Shadow.
  ctx.fillStyle = 'rgba(20,45,65,0.28)';
  ctx.beginPath(); ctx.ellipse(3, 6, STONE_R + 1, STONE_R - 3, 0, 0, 6.29); ctx.fill();
  if (highlight) {
    ctx.strokeStyle = 'rgba(255,193,7,0.95)'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(0, 0, STONE_R + 7, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
  }
  // Granite body.
  const g = ctx.createRadialGradient(-5, -6, 3, 0, 0, STONE_R);
  g.addColorStop(0, '#8d9aa5'); g.addColorStop(0.55, '#5b6873'); g.addColorStop(1, '#39434c');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, STONE_R, 0, 6.29); ctx.fill();
  ctx.strokeStyle = 'rgba(15,25,35,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();
  // Running band.
  ctx.strokeStyle = 'rgba(230,240,248,0.5)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(0, 0, STONE_R - 3.4, 0, 6.29); ctx.stroke();
  // Coloured handle, rotating with the stone.
  ctx.rotate(s.angle);
  ctx.fillStyle = team.color; rr(ctx, -11, -4.6, 22, 9.2, 4.6); ctx.fill();
  ctx.fillStyle = team.dark; rr(ctx, -11, 1.6, 22, 3, 1.5); ctx.fill();
  ctx.fillStyle = team.light; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, 6.29); ctx.fill();
  ctx.restore();
}

export function drawSweeper(ctx, x, y, team, phase, flip = 1) {
  // Simple top-down sweeper: body, head, broom sweeping side to side.
  ctx.save(); ctx.translate(x, y); ctx.scale(1, flip);
  const swing = Math.sin(phase) * 15;
  ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(2, 6); ctx.lineTo(30, 16 + swing * 0.4); ctx.stroke();
  ctx.fillStyle = '#ffb300'; rr(ctx, 27, 11 + swing * 0.4, 15, 8, 3); ctx.fill();
  ctx.fillStyle = TEAMS[team].color; ctx.beginPath(); ctx.ellipse(0, 0, 11, 14, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(3, -2, 6.4, 0, 6.29); ctx.fill();
  ctx.fillStyle = TEAMS[team].dark; ctx.beginPath(); ctx.arc(3, -3.4, 6.4, Math.PI, 6.29); ctx.fill();
  ctx.restore();
}

export function drawAim(ctx, state, previewPts) {
  if (state.phase !== 'aim') return;
  const team = TEAMS[state.turnTeam];
  // Ready stone at the hack.
  drawStone(ctx, { team: state.turnTeam, x: HACK.x, y: HACK.y, angle: state.spin > 0 ? 0.5 : -0.5 }, true);
  // Aim line.
  const ax = HACK.x + Math.cos(state.aimAngle) * 300, ay = HACK.y + Math.sin(state.aimAngle) * 300;
  ctx.strokeStyle = 'rgba(255,143,0,0.85)'; ctx.lineWidth = 2.4; ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.moveTo(HACK.x, HACK.y); ctx.lineTo(ax, ay); ctx.stroke(); ctx.setLineDash([]);
  // Trajectory preview dots.
  if (state.showPreview && previewPts) {
    previewPts.forEach((p, i) => {
      ctx.fillStyle = p.end ? 'rgba(255,143,0,0.95)' : `rgba(255,143,0,${0.75 - i * 0.012})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.end ? 7 : 3.6, 0, 6.29); ctx.fill();
      if (p.end) { ctx.strokeStyle = '#e65100'; ctx.lineWidth = 2; ctx.stroke(); }
    });
  }
  text(ctx, state.spin > 0 ? 'CURL ↷ clockwise (A/D)' : 'CURL ↶ counter-clockwise (A/D)', HACK.x + 66, HACK.y - 46, 15, '#e65100', 'left', 800);
  void team;
}

export function drawHUD(ctx, state) {
  // Top bar.
  ctx.fillStyle = 'rgba(10,22,30,0.92)'; ctx.fillRect(0, 0, W, 88);
  text(ctx, 'HAMMERSTONE CURLING', 24, 30, 27, '#eceff1', 'left', 900);
  text(ctx, `End ${Math.min(state.end, state.totalEnds)} of ${state.totalEnds}   ·   ${state.difficultyDef.name}   ·   ${state.stonesPerEnd} stones each`, 24, 62, 16, '#90caf9', 'left', 600);
  // Scoreboard table (ends + total) top centre-right.
  const x0 = 560, colW = 34;
  text(ctx, '', x0, 20, 14, '#fff');
  for (let e = 0; e < state.totalEnds; e++) text(ctx, String(e + 1), x0 + 132 + e * colW, 22, 14, e + 1 === state.end ? '#ffca28' : '#b0bec5', 'center', 800);
  text(ctx, 'TOT', x0 + 132 + state.totalEnds * colW + 8, 22, 14, '#ffca28', 'center', 900);
  TEAMS.forEach((team, ti) => {
    const y = 46 + ti * 28;
    ctx.fillStyle = team.color; ctx.beginPath(); ctx.arc(x0 + 12, y, 9, 0, 6.29); ctx.fill();
    text(ctx, team.name + (state.hammer === ti ? '  🔨' : ''), x0 + 28, y, 16, '#eceff1', 'left', 800);
    for (let e = 0; e < state.totalEnds; e++) {
      const v = state.scores[e] ? state.scores[e][ti] : null;
      text(ctx, v === null || v === undefined ? '·' : String(v), x0 + 132 + e * colW, y, 16, '#eceff1', 'center', 700);
    }
    text(ctx, String(state.totals[ti]), x0 + 132 + state.totalEnds * colW + 8, y, 19, '#ffca28', 'center', 900);
  });
  // Stones remaining pips.
  TEAMS.forEach((team, ti) => {
    const y = 46 + ti * 28;
    for (let i = 0; i < state.stonesPerEnd; i++) {
      ctx.fillStyle = i < state.stonesLeft[ti] ? team.color : 'rgba(255,255,255,0.16)';
      ctx.beginPath(); ctx.arc(1052 + i * 22, y, 7.5, 0, 6.29); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    }
  });
  text(ctx, 'STONES LEFT', 1052, 22, 12, '#b0bec5', 'left', 800);
  // Bottom bar: commentary + controls + meters.
  ctx.fillStyle = 'rgba(10,22,30,0.92)'; ctx.fillRect(0, H - 96, W, 96);
  text(ctx, state.commentary, 24, H - 68, 19, '#fff8e1', 'left', 700);
  text(ctx, state.helpLine, 24, H - 34, 14.5, '#90a4ae', 'left', 600);
  // Power meter.
  const px = 880, pw = 210;
  text(ctx, 'POWER', px, H - 72, 13, '#b0bec5', 'left', 800);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(ctx, px, H - 58, pw, 15, 7); ctx.fill();
  const pg = ctx.createLinearGradient(px, 0, px + pw, 0);
  pg.addColorStop(0, '#66bb6a'); pg.addColorStop(0.65, '#ffca28'); pg.addColorStop(1, '#e53935');
  ctx.fillStyle = pg; rr(ctx, px, H - 58, pw * clamp(state.power / 100, 0, 1), 15, 7); ctx.fill();
  text(ctx, `${Math.round(state.power)}`, px + pw + 12, H - 50, 17, '#eceff1', 'left', 900);
  // Sweep meter.
  text(ctx, state.sweeping ? 'SWEEPING! HARD!' : 'SWEEP (hold Space)', px, H - 30, 13, state.sweeping ? '#ffca28' : '#b0bec5', 'left', 800);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(ctx, px + 168, H - 38, 120, 12, 6); ctx.fill();
  ctx.fillStyle = '#29b6f6'; rr(ctx, px + 168, H - 38, 120 * clamp(state.sweepMeter, 0, 1), 12, 6); ctx.fill();
  if (state.speedReadout > 0) text(ctx, `${state.speedReadout.toFixed(1)} m/s`, 1150, H - 72, 16, '#80d8ff', 'left', 800);
}

export function drawOverlay(ctx, state) {
  if (state.phase === 'endSummary' || state.phase === 'matchOver') {
    ctx.fillStyle = 'rgba(6,16,24,0.72)'; ctx.fillRect(0, 88, W, H - 184);
    const cx = W / 2;
    ctx.fillStyle = 'rgba(13,33,46,0.96)'; rr(ctx, cx - 330, 168, 660, 360, 18); ctx.fill();
    ctx.strokeStyle = '#ffca28'; ctx.lineWidth = 2.5; rr(ctx, cx - 330, 168, 660, 360, 18); ctx.stroke();
    if (state.phase === 'matchOver') {
      const winner = state.totals[0] === state.totals[1] ? null : (state.totals[0] > state.totals[1] ? 0 : 1);
      text(ctx, winner === null ? 'MATCH DRAWN' : `${TEAMS[winner].name.toUpperCase()} WIN THE MATCH`, cx, 222, 36, '#ffca28', 'center', 900);
      text(ctx, `Final score  ${state.totals[0]} — ${state.totals[1]}`, cx, 272, 26, '#eceff1', 'center', 800);
    } else {
      text(ctx, `END ${state.end} COMPLETE`, cx, 222, 36, '#ffca28', 'center', 900);
      const last = state.scores[state.end - 1] || [0, 0];
      const msg = last[0] === 0 && last[1] === 0 ? 'Blank end — hammer stays put.'
        : `${TEAMS[last[0] > 0 ? 0 : 1].name} score ${Math.max(last[0], last[1])}. Hammer to ${TEAMS[state.hammer].name}.`;
      text(ctx, msg, cx, 272, 22, '#eceff1', 'center', 700);
      text(ctx, `Match score  Crimson ${state.totals[0]} — ${state.totals[1]} Azure`, cx, 310, 20, '#90caf9', 'center', 700);
    }
    // Per-end table inside overlay.
    const x0 = cx - 200, colW = 44;
    for (let e = 0; e < state.totalEnds; e++) text(ctx, `E${e + 1}`, x0 + 120 + e * colW, 356, 15, '#b0bec5', 'center', 800);
    text(ctx, 'TOT', x0 + 120 + state.totalEnds * colW + 14, 356, 15, '#ffca28', 'center', 900);
    TEAMS.forEach((team, ti) => {
      const y = 392 + ti * 40;
      ctx.fillStyle = team.color; ctx.beginPath(); ctx.arc(x0 + 14, y, 10, 0, 6.29); ctx.fill();
      text(ctx, team.name, x0 + 32, y, 19, '#eceff1', 'left', 800);
      for (let e = 0; e < state.totalEnds; e++) {
        const v = state.scores[e] ? state.scores[e][ti] : null;
        text(ctx, v === null || v === undefined ? '·' : String(v), x0 + 120 + e * colW, y, 19, '#eceff1', 'center', 700);
      }
      text(ctx, String(state.totals[ti]), x0 + 120 + state.totalEnds * colW + 14, y, 22, '#ffca28', 'center', 900);
    });
    text(ctx, state.phase === 'matchOver' ? 'Press R or click to play again' : 'Press Enter or click for the next end', cx, 492, 17, '#fff8e1', 'center', 700);
  }
  if (state.paused) {
    ctx.fillStyle = 'rgba(6,16,24,0.6)'; ctx.fillRect(0, 88, W, H - 184);
    text(ctx, 'PAUSED — press P to resume', W / 2, H / 2, 34, '#eceff1', 'center', 900);
  }
  if (state.phase === 'menu') {
    ctx.fillStyle = 'rgba(6,16,24,0.55)'; ctx.fillRect(0, 88, W, H - 184);
    const cx = W / 2;
    ctx.fillStyle = 'rgba(13,33,46,0.96)'; rr(ctx, cx - 360, 150, 720, 400, 18); ctx.fill();
    ctx.strokeStyle = '#ffca28'; ctx.lineWidth = 2.5; rr(ctx, cx - 360, 150, 720, 400, 18); ctx.stroke();
    text(ctx, 'HAMMERSTONE CURLING', cx, 205, 40, '#ffca28', 'center', 900);
    text(ctx, 'You skip Crimson. Azure is the AI. Closest stones score.', cx, 248, 19, '#eceff1', 'center', 600);
    text(ctx, 'Mouse aims · wheel / ↑↓ power · A/D curl · Enter or click Deliver', cx, 292, 17, '#90caf9', 'center', 600);
    text(ctx, 'Hold Space (or mouse) to sweep: farther and straighter', cx, 322, 17, '#90caf9', 'center', 600);
    text(ctx, `Difficulty: ${state.difficultyDef.name}  (1/2/3)      Ends: ${state.totalEnds}  (E)`, cx, 368, 19, '#fff8e1', 'center', 800);
    text(ctx, 'Press Enter or click to throw the first stone', cx, 428, 21, '#a5d6a7', 'center', 900);
    text(ctx, 'T preview · P pause · M mute · R restart', cx, 472, 15, '#90a4ae', 'center', 600);
  }
}
