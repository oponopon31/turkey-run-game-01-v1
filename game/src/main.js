// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. Screens:
// title, how-to, play, paused, caught / escaped end.
//
// ?seed=N fixes the run's randomness. ?shot=title|farm|kitchen|escaped
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_HIT, EVENT_PICKUP, EVENT_OVER, EVENT_ESCAPED, EVENT_SLIP } from './world.js';
import { ACTION_JUMP, ACTION_SLIDE, ACTION_DASH, ACTION_PAUSE, ACTION_MUTE, ACTION_RESTART, ACTION_CONFIRM, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_TITLE, SCREEN_HOWTO, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_OVER } from './render.js';
import { drawHud, drawTitle, drawHowTo, drawPaused, drawEnd, inside } from './hud.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* storage off: best lasts this visit */ }
}

// Debug / test hooks: the play-test drives the game through these.
window.__game = {
  get state() { return world.state; },
  start() { startRun(); },
  forceCaught() { world.state.lives = 1; world.state.farmer.gap = 20; world.step(STEP, [], false); },
  forceEscaped() { world.state.distance = 2199.9; world.step(STEP, [], false); },
  jump() { world.doJump(); },
  dash() { world.doDash(); },
};

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.drawWorld(world.state);
    if (scene.screen === SCREEN_TITLE) drawTitle(ctx, scene.best);
    else if (scene.screen === SCREEN_PLAY) drawHud(ctx, world.state);
    else if (scene.screen === SCREEN_OVER) drawEnd(ctx, world.state, scene.best, !!scene.escaped);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let buttons = null;

  function startRun() {
    world.reset();
    screen = SCREEN_PLAY;
    status.textContent = 'Run! Jump the fences, slide under the knives, reach the Forest Gate.';
    audio.gobble();
  }
  window.__game.start = startRun;

  function endRun() {
    screen = SCREEN_OVER;
    best = Math.max(best, world.state.score);
    saveBest(best);
    status.textContent = world.state.escaped ? 'Escaped! You reached the Forest Gate.' : 'Caught! The farmer got you.';
    if (world.state.escaped) audio.escaped(); else audio.caught();
  }

  function handleClicks() {
    for (const click of input.takeClicks()) {
      if (!buttons) continue;
      if (screen === SCREEN_TITLE) {
        if (buttons.start && inside(buttons.start, click.x, click.y)) startRun();
        else if (buttons.how && inside(buttons.how, click.x, click.y)) screen = SCREEN_HOWTO;
      } else if (screen === SCREEN_HOWTO) {
        if (buttons.back && inside(buttons.back, click.x, click.y)) screen = SCREEN_TITLE;
      } else if (screen === SCREEN_PAUSED) {
        if (buttons.resume && inside(buttons.resume, click.x, click.y)) screen = SCREEN_PLAY;
        else if (buttons.restart && inside(buttons.restart, click.x, click.y)) startRun();
      } else if (screen === SCREEN_OVER) {
        if (buttons.restart && inside(buttons.restart, click.x, click.y)) startRun();
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    const pressed = input.takePressed();
    handleClicks();
    if (pressed.includes(ACTION_MUTE)) { const m = audio.toggleMute(); status.textContent = m ? 'Sound off.' : 'Sound on.'; }
    if (screen === SCREEN_TITLE) {
      if (pressed.includes(ACTION_CONFIRM) || pressed.includes(ACTION_JUMP)) startRun();
      else if (pressed.includes(ACTION_RESTART)) screen = SCREEN_HOWTO;
    } else if (screen === SCREEN_HOWTO) {
      if (pressed.includes(ACTION_CONFIRM) || pressed.includes(ACTION_RESTART)) screen = SCREEN_TITLE;
    } else if (screen === SCREEN_PLAY) {
      if (pressed.includes(ACTION_PAUSE)) { screen = SCREEN_PAUSED; status.textContent = 'Paused.'; }
      else if (pressed.includes(ACTION_RESTART)) startRun();
      else {
        accumulator += elapsed;
        while (accumulator >= STEP) {
          accumulator -= STEP;
          const events = world.step(STEP, pressed, input.isHeld(ACTION_SLIDE));
          if (pressed.includes(ACTION_JUMP)) audio.jump();
          if (pressed.includes(ACTION_DASH)) audio.dash();
          if (events & EVENT_PICKUP) audio.pickup();
          if (events & EVENT_HIT) audio.hit();
          if (events & EVENT_SLIP) audio.slip();
          if (events & EVENT_OVER) { endRun(); break; }
          pressed.length = 0;
        }
      }
    } else if (screen === SCREEN_PAUSED) {
      if (pressed.includes(ACTION_PAUSE) || pressed.includes(ACTION_CONFIRM)) screen = SCREEN_PLAY;
      else if (pressed.includes(ACTION_RESTART)) startRun();
    } else if (screen === SCREEN_OVER) {
      if (pressed.includes(ACTION_RESTART) || pressed.includes(ACTION_CONFIRM)) startRun();
    }

    // Paint
    renderer.drawWorld(world.state);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(ctx, world.state);
    if (screen === SCREEN_TITLE) buttons = drawTitle(ctx, best);
    else if (screen === SCREEN_HOWTO) buttons = drawHowTo(ctx);
    else if (screen === SCREEN_PAUSED) buttons = drawPaused(ctx);
    else if (screen === SCREEN_OVER) buttons = drawEnd(ctx, world.state, best, world.state.escaped);
    else buttons = null;
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
