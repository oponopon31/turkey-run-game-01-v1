// Painting the world: parallax sky, hills, farm and kitchen scenery, the
// turkey, the farmer and every hazard. All art is drawn shapes, no images.
import { FIELD, STAGES, TURKEY, TURKEY_X, GOAL_METRES } from './config.js';
import { KIND_FENCE, KIND_PUDDLE, KIND_PUMPKIN, KIND_BALE, KIND_HAYSTACK, KIND_OVEN, KIND_KNIFE, KIND_CORN, KIND_FEATHER } from './hazards.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const SKIES = [
  ['#ffe3b3', '#ffb36b', '#ff8f5e'],
  ['#bfe3ff', '#8ec8f2', '#f7c873'],
  ['#4a2b52', '#c96f4a', '#f2a65a'],
];
const GROUNDS = ['#a9713d', '#8a5a2e', '#6b4a3a'];

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function fit() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = FIELD.width * dpr;
    canvas.height = FIELD.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fit();
  window.addEventListener('resize', fit);

  function sky(stage, scroll) {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    const c = SKIES[stage];
    g.addColorStop(0, c[0]); g.addColorStop(0.6, c[1]); g.addColorStop(1, c[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Sun / moon
    ctx.fillStyle = stage === 2 ? '#f7e8c9' : '#fff3c4';
    ctx.beginPath(); ctx.arc(stage === 2 ? 1080 : 150, stage === 2 ? 120 : 110, 46, 0, Math.PI * 2); ctx.fill();
    // Clouds
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 5; i += 1) {
      const cx = ((i * 340 - scroll * 0.15) % 1500 + 1500) % 1500 - 100;
      const cy = 60 + (i % 3) * 55;
      ctx.beginPath(); ctx.ellipse(cx, cy, 70, 22, 0, 0, Math.PI * 2); ctx.ellipse(cx + 40, cy + 6, 50, 18, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Hills
    ctx.fillStyle = stage === 2 ? '#3d2b3d' : '#7a9a4e';
    for (let i = 0; i < 4; i += 1) {
      const hx = ((i * 420 - scroll * 0.3) % 1700 + 1700) % 1700 - 200;
      ctx.beginPath(); ctx.ellipse(hx, FIELD.groundY + 10, 320, 90, 0, Math.PI, 0); ctx.fill();
    }
  }

  function scenery(stage, scroll, distance) {
    // Fence posts scrolling by
    ctx.fillStyle = '#6b4423';
    for (let x = -((scroll * 1) % 120); x < FIELD.width; x += 120) {
      ctx.fillRect(x, FIELD.groundY - 46, 8, 46);
      ctx.fillRect(x + 8, FIELD.groundY - 38, 112, 6);
      ctx.fillRect(x + 8, FIELD.groundY - 22, 112, 6);
    }
    if (stage === 0) {
      // Barn silhouette on the left horizon
      const bx = 900 - ((scroll * 0.5) % 1600);
      if (bx > -200 && bx < FIELD.width) {
        ctx.fillStyle = '#a33327'; ctx.fillRect(bx, FIELD.groundY - 150, 170, 150);
        ctx.fillStyle = '#7c241c'; ctx.beginPath(); ctx.moveTo(bx - 12, FIELD.groundY - 150); ctx.lineTo(bx + 85, FIELD.groundY - 215); ctx.lineTo(bx + 182, FIELD.groundY - 150); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillRect(bx + 65, FIELD.groundY - 90, 40, 60);
      }
    }
    if (stage === 1) {
      // Corn stalks
      ctx.strokeStyle = '#4e7a2e'; ctx.lineWidth = 5;
      for (let x = -((scroll) % 90); x < FIELD.width; x += 90) {
        ctx.beginPath(); ctx.moveTo(x, FIELD.groundY); ctx.lineTo(x + 8, FIELD.groundY - 110); ctx.stroke();
        ctx.fillStyle = '#e8b93c'; ctx.beginPath(); ctx.ellipse(x + 12, FIELD.groundY - 70, 10, 22, 0.4, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (stage === 2) {
      // Kitchen window + table edge behind the run
      ctx.fillStyle = '#2e1f2e'; ctx.fillRect(60, 90, 220, 160);
      ctx.fillStyle = '#f7c873'; ctx.fillRect(72, 102, 196, 136);
      ctx.strokeStyle = '#2e1f2e'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(170, 102); ctx.lineTo(170, 238); ctx.moveTo(72, 170); ctx.lineTo(268, 170); ctx.stroke();
    }
    // Forest gate near the goal
    if (distance > GOAL_METRES - 260) {
      const gx = FIELD.width - 120 + (GOAL_METRES - distance) * 50 * 0.02;
      ctx.fillStyle = '#2e5d2a';
      ctx.fillRect(gx - 90, FIELD.groundY - 260, 26, 260);
      ctx.fillRect(gx + 64, FIELD.groundY - 260, 26, 260);
      ctx.fillStyle = '#3f7a35'; ctx.fillRect(gx - 100, FIELD.groundY - 290, 216, 40);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('FOREST GATE', gx, FIELD.groundY - 300);
    }
    // Ground
    ctx.fillStyle = GROUNDS[stage]; ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(0, FIELD.groundY, FIELD.width, 8);
  }

  function drawTurkey(t, time) {
    const bob = Math.sin(t.runPhase * 2) * 4;
    const sliding = t.sliding > 0;
    const blink = t.invuln > 0 && Math.floor(time * 12) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.45;
    const x = t.x, y = t.y + (sliding ? 0 : bob * 0.4);
    ctx.save();
    ctx.translate(x, y);
    if (t.feather > 0) { ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(39, 32, 52, 0, Math.PI * 2); ctx.stroke(); }
    // Fanned tail
    ctx.fillStyle = '#8a4b1f';
    for (let i = -2; i <= 2; i += 1) {
      ctx.save(); ctx.translate(14, 34); ctx.rotate(i * 0.5 - 0.4);
      ctx.beginPath(); ctx.ellipse(-16, 0, 26, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = '#c98a3d'; ctx.beginPath(); ctx.ellipse(10, 0, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
    // Body
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath(); ctx.ellipse(39, 36, 30, sliding ? 16 : 26, 0, 0, Math.PI * 2); ctx.fill();
    // Wing flapping
    const flap = Math.sin(t.runPhase * 2.4) * 0.5;
    ctx.fillStyle = '#5e3617';
    ctx.save(); ctx.translate(39, 34); ctx.rotate(flap);
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    // Head + beak + wattle
    ctx.fillStyle = '#7a4a21'; ctx.beginPath(); ctx.arc(62, 14, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff9f1c'; ctx.beginPath(); ctx.moveTo(74, 12); ctx.lineTo(90, 17); ctx.lineTo(74, 21); ctx.fill();
    ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.ellipse(66, 26, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(66, 10, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(67, 10, 2, 0, Math.PI * 2); ctx.fill();
    // Legs running
    ctx.strokeStyle = '#ff9f1c'; ctx.lineWidth = 5;
    const leg = Math.sin(t.runPhase * 2) * 10;
    ctx.beginPath(); ctx.moveTo(30, 58); ctx.lineTo(30 + leg, 64 + (sliding ? -8 : 0)); ctx.moveTo(48, 58); ctx.lineTo(48 - leg, 64); ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawFarmer(farmer, time) {
    const x = TURKEY_X - farmer.gap;
    const y = FIELD.groundY - 108;
    const bob = Math.sin(farmer.anim) * 4;
    ctx.save(); ctx.translate(x, y + bob);
    // Legs
    ctx.strokeStyle = '#2e2e4e'; ctx.lineWidth = 8;
    const leg = Math.sin(farmer.anim) * 12;
    ctx.beginPath(); ctx.moveTo(20, 70); ctx.lineTo(20 + leg, 108); ctx.moveTo(38, 70); ctx.lineTo(38 - leg, 108); ctx.stroke();
    // Body + apron
    ctx.fillStyle = '#3b6ea5'; ctx.fillRect(8, 34, 50, 42);
    ctx.fillStyle = '#f2ead8'; ctx.fillRect(14, 44, 38, 32);
    // Arms pumping
    ctx.strokeStyle = '#3b6ea5'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(14, 40); ctx.lineTo(0 - leg * 0.4, 58); ctx.moveTo(52, 40); ctx.lineTo(66 + leg * 0.4, 58); ctx.stroke();
    // Head, hat, moustache
    ctx.fillStyle = '#f2c89b'; ctx.beginPath(); ctx.arc(33, 20, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5e3617'; ctx.beginPath(); ctx.ellipse(33, 8, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(18, -12, 30, 16);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(33, 30, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(28, 18, 2, 0, Math.PI * 2); ctx.arc(40, 18, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Name tag
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('FARMER', x + 33, y - 18);
  }

  function drawItem(item, time) {
    ctx.save();
    if (item.kind === KIND_FENCE) {
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(item.x, item.y, 8, item.h); ctx.fillRect(item.x + item.w - 8, item.y, 8, item.h);
      ctx.fillRect(item.x, item.y + 12, item.w, 8); ctx.fillRect(item.x, item.y + 40, item.w, 8);
    } else if (item.kind === KIND_PUDDLE) {
      ctx.fillStyle = '#5aa9e6'; ctx.beginPath(); ctx.ellipse(item.x + item.w / 2, item.y + 6, item.w / 2, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(item.x + 30, item.y + 4, 18, 3, 0, 0, Math.PI * 2); ctx.fill();
    } else if (item.kind === KIND_PUMPKIN) {
      ctx.save(); ctx.translate(item.x + 26, item.y + 26); ctx.rotate(item.spin || 0);
      ctx.fillStyle = '#e8722a'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b3541e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 14, 24, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#3f7a35'; ctx.fillRect(-3, -30, 6, 10); ctx.restore();
    } else if (item.kind === KIND_BALE) {
      ctx.fillStyle = '#d9a441'; ctx.beginPath(); ctx.ellipse(item.x + 32, item.y + 29, 32, 29, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#a97b1e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(item.x + 32, item.y + 29, 22, 20, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(item.x + 32, item.y + 29, 10, 9, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (item.kind === KIND_HAYSTACK) {
      ctx.fillStyle = '#e8b93c';
      ctx.beginPath(); ctx.moveTo(item.x, item.y + item.h); ctx.quadraticCurveTo(item.x + 48, item.y - 30, item.x + 96, item.y + item.h); ctx.fill();
      ctx.strokeStyle = '#a97b1e'; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i += 1) { ctx.beginPath(); ctx.moveTo(item.x + 18 + i * 20, item.y + 84); ctx.lineTo(item.x + 28 + i * 18, item.y + 30); ctx.stroke(); }
      ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('HIDE!', item.x + 48, item.y - 8);
    } else if (item.kind === KIND_OVEN) {
      ctx.fillStyle = '#3a3a44'; ctx.fillRect(item.x, item.y, item.w, item.h);
      ctx.fillStyle = '#ff7b2f';
      const flame = 14 + Math.sin(time * 9 + item.x) * 8;
      ctx.beginPath(); ctx.moveTo(item.x + 10, item.y); ctx.quadraticCurveTo(item.x + 22, item.y - flame - 14, item.x + 34, item.y); ctx.quadraticCurveTo(item.x + 48, item.y - flame, item.x + 62, item.y); ctx.quadraticCurveTo(item.x + 76, item.y - flame - 10, item.x + 84, item.y); ctx.fill();
      ctx.fillStyle = '#222'; ctx.fillRect(item.x + 14, item.y + 34, 62, 46);
      ctx.fillStyle = '#ff9f1c'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('OVEN', item.x + 45, item.y + 62);
    } else if (item.kind === KIND_KNIFE) {
      ctx.save(); ctx.translate(item.x + 27, item.y + 8); ctx.rotate(0.5);
      ctx.fillStyle = '#c0c8d0'; ctx.fillRect(-26, -4, 36, 8);
      ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(28, 0); ctx.lineTo(10, 6); ctx.fill();
      ctx.fillStyle = '#5e3617'; ctx.fillRect(-34, -5, 12, 10); ctx.restore();
    } else if (item.kind === KIND_CORN) {
      const bob = Math.sin(time * 4 + item.bob) * 4;
      ctx.fillStyle = '#ffd23e'; ctx.beginPath(); ctx.ellipse(item.x + 15, item.y + 15 + bob, 11, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3f7a35'; ctx.fillRect(item.x + 11, item.y + 28 + bob, 8, 8);
    } else if (item.kind === KIND_FEATHER) {
      const bob = Math.sin(time * 4 + item.bob) * 5;
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath(); ctx.ellipse(item.x + 18, item.y + 18 + bob, 8, 18, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(item.x + 18, item.y + bob); ctx.lineTo(item.x + 18, item.y + 36 + bob); ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.colour;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size, p.size * 0.6, p.vx * 0.01, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
    for (const f of state.floaters) {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = f.colour; ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawWorld(state) {
    sky(state.stage, state.scroll);
    scenery(state.stage, state.scroll, state.distance);
    for (const item of state.items) if (item.active) drawItem(item, state.time);
    drawFarmer(state.farmer, state.time);
    drawTurkey(state.turkey, state.time);
    drawParticles(state);
  }

  return { drawWorld, drawTurkey, drawFarmer, fit };
}
