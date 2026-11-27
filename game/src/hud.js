// The HUD and the screens: score, distance, hearts, stamina, stage name,
// the farmer danger meter, and the title / how-to / pause / end screens.
import { FIELD, STAGES, GOAL_METRES, LIVES } from './config.js';

export function drawHud(ctx, state) {
  // Top bar
  ctx.fillStyle = 'rgba(46,26,16,0.85)'; ctx.fillRect(0, 0, FIELD.width, 64);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 26px sans-serif';
  ctx.fillText('SCORE ' + Math.floor(state.score), 20, 42);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif';
  ctx.fillText(Math.floor(state.distance) + ' m', 260, 40);
  ctx.fillText('of ' + GOAL_METRES + ' m', 380, 40);
  // Hearts
  for (let i = 0; i < LIVES; i += 1) {
    const hx = 560 + i * 40, hy = 30;
    ctx.fillStyle = i < state.lives ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 10); ctx.bezierCurveTo(hx - 14, hy - 6, hx - 2, hy - 14, hx, hy - 4);
    ctx.bezierCurveTo(hx + 2, hy - 14, hx + 14, hy - 6, hx, hy + 10); ctx.fill();
  }
  // Stamina bar
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.fillText('DASH', 700, 26);
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(700, 32, 130, 12);
  ctx.fillStyle = state.stamina > 25 ? '#8fd14f' : '#ff5a3c';
  ctx.fillRect(700, 32, 130 * (state.stamina / 100), 12);
  // Stage name
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(STAGES[state.stage].name, FIELD.width - 20, 30);
  ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
  ctx.fillText(STAGES[state.stage].sub, FIELD.width - 20, 52);
  ctx.textAlign = 'left';
  // Farmer danger meter (bottom left)
  ctx.fillStyle = 'rgba(46,26,16,0.85)'; ctx.fillRect(16, FIELD.height - 52, 330, 36);
  ctx.fillStyle = '#ff5a3c'; ctx.font = 'bold 16px sans-serif';
  ctx.fillText('FARMER', 28, FIELD.height - 27);
  const danger = 1 - (state.farmer.gap - 22) / 300;
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(110, FIELD.height - 40, 200, 14);
  ctx.fillStyle = danger > 0.7 ? '#ff2e1e' : danger > 0.4 ? '#ff9f1c' : '#8fd14f';
  ctx.fillRect(110, FIELD.height - 40, 200 * Math.max(0, Math.min(1, danger)), 14);
  // Progress bar to the forest gate
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(360, FIELD.height - 40, 560, 12);
  ctx.fillStyle = '#8fd14f'; ctx.fillRect(360, FIELD.height - 40, 560 * Math.min(1, state.distance / GOAL_METRES), 12);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif';
  ctx.fillText('FOREST GATE', 930, FIELD.height - 27);
  // Stage flash banner
  if (state.stageFlash > 0) {
    ctx.globalAlpha = Math.min(1, state.stageFlash);
    ctx.fillStyle = 'rgba(46,26,16,0.8)'; ctx.fillRect(340, 200, 600, 90);
    ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(state.flashText, FIELD.width / 2, 258);
    ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  }
  // Feather power-up timer
  if (state.turkey.feather > 0) {
    ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('GOLDEN FEATHER ' + Math.ceil(state.turkey.feather) + 's — INVINCIBLE!', FIELD.width / 2, 100);
    ctx.textAlign = 'left';
  }
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(46,26,16,0.88)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 4; ctx.strokeRect(x, y, w, h);
}
export function button(ctx, label, x, y, w, h) {
  ctx.fillStyle = '#e8722a'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 8);
  ctx.textAlign = 'left';
  return { x, y, w, h };
}
export function inside(b, px, py) { return px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h; }

export function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(46,26,16,0.45)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 290, 90, 700, 480);
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 64px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('GOBBLE RUN', FIELD.width / 2, 180);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 28px sans-serif';
  ctx.fillText('The Great Turkey Escape', FIELD.width / 2, 222);
  ctx.font = '20px sans-serif'; ctx.fillStyle = '#ffcf9e';
  ctx.fillText('Thanksgiving dinner is tonight. The farmer is coming.', FIELD.width / 2, 258);
  ctx.fillText('Run 2,200 m through farm, cornfield and kitchen —', FIELD.width / 2, 288);
  ctx.fillText('and slip through the Forest Gate to freedom!', FIELD.width / 2, 316);
  ctx.fillStyle = '#fff'; ctx.font = '18px sans-serif';
  ctx.fillText('Jump: Up / W / Space (double-jump)   Slide: Down / S', FIELD.width / 2, 360);
  ctx.fillText('Dash: Shift   Pause: P   Mute: M   Restart: R', FIELD.width / 2, 388);
  if (best > 0) { ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('BEST SCORE: ' + best, FIELD.width / 2, 424); }
  ctx.textAlign = 'left';
  const start = button(ctx, 'START RUN', 440, 440, 200, 56);
  const how = button(ctx, 'HOW TO PLAY', 660, 440, 200, 56);
  ctx.fillStyle = '#ffcf9e'; ctx.font = '16px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Click a button or press Enter to start', FIELD.width / 2, 530);
  ctx.textAlign = 'left';
  return { start, how };
}

export function drawHowTo(ctx) {
  ctx.fillStyle = 'rgba(46,26,16,0.55)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 240, 70, 800, 560);
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 40px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('HOW TO PLAY', FIELD.width / 2, 130);
  ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif'; ctx.textAlign = 'left';
  const lines = [
    'You are the turkey. Dinner is tonight — run!',
    '• JUMP (Up / W / Space) over fences, puddles, pumpkins,',
    '  hay bales and the oven. Press twice for a double-jump.',
    '• SLIDE (Down / S) under the farmer\'s carving knives and',
    '  into haystacks to hide — hiding loses the farmer.',
    '• DASH (Shift) for a burst of speed. Watch the stamina bar.',
    '• Grab corn (+25) and the golden feather (speed + no harm).',
    '• Every stumble lets the farmer close in. Watch the',
    '  FARMER meter — if he reaches you, you are CAUGHT.',
    '• Survive 3 stages and 2,200 m to reach the Forest Gate.',
    '• P pauses, M mutes, R restarts. Click the buttons, too.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 290, 180 + i * 34));
  ctx.textAlign = 'left';
  return { back: button(ctx, 'BACK', 540, 560, 200, 56) };
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(46,26,16,0.6)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 440, 250, 400, 200);
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('PAUSED', FIELD.width / 2, 320);
  ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif';
  ctx.fillText('P to resume — R to restart', FIELD.width / 2, 360);
  ctx.textAlign = 'left';
  return { resume: button(ctx, 'RESUME', 490, 385, 140, 48), restart: button(ctx, 'RESTART', 650, 385, 140, 48) };
}

export function drawEnd(ctx, state, best, escaped) {
  ctx.fillStyle = escaped ? 'rgba(30,90,40,0.55)' : 'rgba(90,20,10,0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 290, 130, 700, 430);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#8fd14f' : '#ff5a3c';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', FIELD.width / 2, 220);
  ctx.fillStyle = '#fff'; ctx.font = '24px sans-serif';
  ctx.fillText(escaped
    ? 'You slipped through the Forest Gate — free at last!'
    : 'The farmer caught you… Thanksgiving dinner it is.', FIELD.width / 2, 268);
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 28px sans-serif';
  ctx.fillText('SCORE ' + Math.floor(state.score) + '   •   ' + Math.floor(state.distance) + ' m', FIELD.width / 2, 330);
  ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif';
  ctx.fillText('BEST SCORE: ' + Math.max(best, Math.floor(state.score)), FIELD.width / 2, 368);
  ctx.fillText(escaped ? 'Gobble gobble — freedom tastes better than gravy.' : 'Tip: slide into haystacks to lose the farmer.', FIELD.width / 2, 404);
  ctx.textAlign = 'left';
  return { restart: button(ctx, 'RUN AGAIN', 490, 450, 300, 56) };
}
