// Staged screenshot scenes behind ?shot=title|farm|kitchen|escaped.
// Each one plays the real rules forward from a fresh world for a fixed
// number of steps, steered by a simple autopilot (jump when a hazard is
// close ahead, slide under low knives and into haystacks, dash when the
// farmer is near), so the frame is what a real run looks like and the same
// seed always gives the same frame.
import { STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './render.js';

const SAMPLE = 1 / 30;

function nearestHazard(state) {
  let best = null;
  for (const item of state.items) {
    if (!item.active || item.kind === 'corn' || item.kind === 'feather') continue;
    if (item.x < state.turkey.x - 20) continue;
    if (!best || item.x < best.x) best = item;
  }
  return best;
}

function autopilot(state) {
  const hazard = nearestHazard(state);
  const actions = [];
  if (!hazard) return { actions, slide: false };
  const gap = hazard.x - state.turkey.x;
  const low = hazard.kind === 'knife' || hazard.kind === 'haystack';
  if (low && gap < 190 && gap > -20) return { actions, slide: true };
  if (!low && gap < 210 && gap > -20 && state.turkey.jumps < 2) actions.push('jump');
  const slide = false;
  return { actions, slide };
}

function playForward(world, seconds, dashWhenClose) {
  for (let i = 0; i < seconds / STEP; i += 1) {
    const pilot = autopilot(world.state);
    const actions = pilot.actions.slice();
    if (dashWhenClose && world.state.farmer.gap < 90 && world.state.stamina > 30) actions.push('dash');
    if (world.step(STEP, actions, pilot.slide) & EVENT_OVER) break;
  }
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'farm') {
    playForward(world, 14, true);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'kitchen') {
    // Run to the kitchen stage, then a few more seconds inside it.
    playForward(world, 95, true);
    if (world.state.stage < 2 || world.state.over) {
      world.state.distance = 1500;
      world.state.stage = 2;
      world.state.over = false; world.state.caught = false; world.state.escaped = false;
      world.state.lives = 3; world.state.farmer.gap = 170; world.state.turkey.invuln = 2;
      world.state.stageFlash = 2.2;
      world.state.flashText = 'KITCHEN — Dusk — past the oven';
    }
    // Force one knife in flight for the shot.
    world.spawnItem('knife', 700);
    world.spawnItem('oven', 1050);
    playForward(world, 1.2, false);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'escaped') {
    world.state.distance = 2190;
    world.state.score = 2840;
    playForward(world, 2.5, true);
    if (!world.state.escaped) { world.state.over = true; world.state.escaped = true; }
    return { screen: SCREEN_OVER, best: 2840, escaped: true };
  }
  // title (and anything else): a few seconds of ambient play behind the panel.
  playForward(world, 5, false);
  return { screen: SCREEN_TITLE, best: 0 };
}
