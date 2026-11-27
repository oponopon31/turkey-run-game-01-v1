// The world: the turkey, the scrolling ground, spawning, collisions,
// scoring, stamina, feathers and the forest gate. One fixed step at a time.
import { FIELD, STEP, TURKEY, TURKEY_X, LIVES, GOAL_METRES, STAGES, CORN_POINTS, FEATHER_POINTS } from './config.js';
import { createFarmer, updateFarmer, farmerStumble, farmerReward, farmerCaught, FARMER_START_GAP } from './farmer.js';
import { hazardSize, beatenBySlide, beatenByJump, hurtsOnTouch, KIND_FENCE, KIND_PUDDLE, KIND_PUMPKIN, KIND_BALE, KIND_HAYSTACK, KIND_OVEN, KIND_KNIFE, KIND_CORN, KIND_FEATHER } from './hazards.js';

export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_OVER = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_SLIP = 16;
export const EVENT_HIDE = 32;

export function stageIndexFor(distance) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) if (distance >= STAGES[i].from) return i;
  return 0;
}

export function createWorld(random) {
  const state = freshState();
  function freshState() {
    return {
      turkey: { x: TURKEY_X, y: FIELD.groundY - TURKEY.h, vy: 0, jumps: 0, sliding: 0, slidingHeld: false, runPhase: 0, invuln: 0, feather: 0, dashing: false },
      farmer: createFarmer(),
      items: [], particles: [], floaters: [],
      distance: 0, score: 0, lives: LIVES, stamina: 100,
      speed: STAGES[0].speed, scroll: 0, time: 0,
      spawnTimer: 1.2, cornTimer: 0.7, featherTimer: 14,
      over: false, escaped: false, caught: false, stage: 0,
      stageFlash: 0, flashText: '', slowTimer: 0, hideTimer: 0,
    };
  }
  function reset() {
    const s = freshState();
    Object.keys(state).forEach((k) => { state[k] = s[k]; });
  }
  function stageTable() { return STAGES[state.stage]; }

  function spawnItem(kind, x) {
    const size = hazardSize(kind, FIELD.groundY);
    const item = { kind, x: x ?? FIELD.width + 40, y: size.y, w: size.w, h: size.h, active: true, spin: 0, bob: random.range(0, 6) };
    if (kind === KIND_CORN) item.y = FIELD.groundY - random.range(70, 170);
    if (kind === KIND_FEATHER) item.y = FIELD.groundY - 160;
    if (kind === KIND_KNIFE) { item.y = FIELD.groundY - random.range(50, 110); item.vx = -520; }
    state.items.push(item);
    return item;
  }

  function pickHazard() {
    const r = random.next();
    if (state.stage === 2) {
      if (r < 0.22) return KIND_OVEN;
      if (r < 0.42) return KIND_FENCE;
      if (r < 0.62) return KIND_PUMPKIN;
      if (r < 0.8) return KIND_BALE;
      return KIND_HAYSTACK;
    }
    if (state.stage === 1) {
      if (r < 0.25) return KIND_FENCE;
      if (r < 0.45) return KIND_BALE;
      if (r < 0.62) return KIND_PUMPKIN;
      if (r < 0.78) return KIND_PUDDLE;
      return KIND_HAYSTACK;
    }
    if (r < 0.3) return KIND_FENCE;
    if (r < 0.52) return KIND_PUDDLE;
    if (r < 0.72) return KIND_PUMPKIN;
    if (r < 0.88) return KIND_BALE;
    return KIND_HAYSTACK;
  }

  function burst(x, y, colour, n) {
    for (let i = 0; i < n; i += 1) {
      state.particles.push({ x, y, vx: random.range(-220, 220), vy: random.range(-320, -40), life: random.range(0.4, 0.9), max: 0.9, colour, size: random.range(4, 10) });
    }
  }
  function floater(x, y, text, colour) { state.floaters.push({ x, y, text, colour, life: 1.1 }); }

  function doJump() {
    const t = state.turkey;
    if (state.over) return false;
    if (t.jumps < 2) { t.vy = -TURKEY.jumpV; t.jumps += 1; t.sliding = 0; return true; }
    return false;
  }
  function doDash() {
    const t = state.turkey;
    if (state.stamina < 25 || state.over) return false;
    t.dashing = true;
    return true;
  }

  function hitTurkey(item) {
    const t = state.turkey;
    if (t.invuln > 0 || t.feather > 0 || state.over) return 0;
    if (item.kind === KIND_PUDDLE) {
      state.slowTimer = 0.9;
      farmerStumble(state.farmer, 'puddle');
      floater(t.x + 40, t.y - 10, 'SLIP!', '#7ec8f2');
      burst(t.x + 40, FIELD.groundY - 6, '#7ec8f2', 10);
      return EVENT_SLIP;
    }
    state.lives -= 1;
    t.invuln = 1.6;
    farmerStumble(state.farmer, item.kind);
    burst(t.x + 40, t.y + 30, '#fff', 16);
    burst(t.x + 40, t.y + 30, '#b5651d', 10);
    floater(t.x + 40, t.y - 10, 'OUCH!', '#ff5a3c');
    if (state.lives <= 0) { state.over = true; state.caught = true; return EVENT_HIT | EVENT_OVER; }
    return EVENT_HIT;
  }

  function step(dt, actions, slideHeld) {
    if (state.over) return EVENT_OVER;
    const t = state.turkey;
    const st = stageTable();
    state.time += dt;
    if (t.invuln > 0) t.invuln -= dt;
    if (t.feather > 0) t.feather -= dt;
    if (state.slowTimer > 0) state.slowTimer -= dt;
    if (state.hideTimer > 0) state.hideTimer -= dt;
    if (state.stageFlash > 0) state.stageFlash -= dt;
    let events = 0;

    // Actions
    if (actions.includes('jump') && doJump()) events |= 0;
    if (actions.includes('dash')) doDash();
    const wantSlide = slideHeld && t.jumps === 0;
    t.sliding = wantSlide ? 0.6 : Math.max(0, t.sliding - dt);
    const sliding = t.sliding > 0 || wantSlide;

    // Speed, stamina, distance
    let speed = st.speed * (state.slowTimer > 0 ? 0.55 : 1);
    if (t.dashing) {
      speed *= 1.6;
      state.stamina -= 55 * dt;
      if (state.stamina <= 0) { state.stamina = 0; t.dashing = false; }
    } else {
      state.stamina = Math.min(100, state.stamina + 24 * dt);
    }
    if (t.feather > 0) speed *= 1.15;
    state.speed = speed;
    state.distance += (speed * dt) / 25;
    state.scroll += speed * dt;
    state.score += speed * dt * 0.5;

    // Stage changes
    const ni = stageIndexFor(state.distance);
    if (ni !== state.stage) {
      state.stage = ni;
      state.stageFlash = 2.2;
      state.flashText = STAGES[ni].name + ' — ' + STAGES[ni].sub;
    }

    // Gravity + ground
    t.vy = Math.min(TURKEY.maxFall, t.vy + TURKEY.gravity * dt);
    t.y += t.vy * dt;
    if (t.y >= FIELD.groundY - TURKEY.h) { t.y = FIELD.groundY - TURKEY.h; t.vy = 0; t.jumps = 0; }
    t.runPhase += dt * (speed / 28);
    t.dashing = t.dashing && state.stamina > 0;

    // Farmer
    const hiding = sliding && state.items.some((it) => it.active && it.kind === KIND_HAYSTACK && Math.abs(it.x - t.x) < 110);
    if (hiding && state.hideTimer <= 0) { state.hideTimer = 1.2; farmerReward(state.farmer, 55); floater(t.x + 40, t.y - 10, 'HIDDEN!', '#8fd14f'); events |= EVENT_HIDE; }
    const throwEvent = updateFarmer(state.farmer, dt, speed, t.dashing, hiding, state.stage);
    if (throwEvent === 'throw') spawnItem(KIND_KNIFE, state.farmer ? TURKEY_X - state.farmer.gap + 30 : TURKEY_X - 120);
    if (farmerCaught(state.farmer)) { state.over = true; state.caught = true; return EVENT_OVER; }

    // Spawning
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnItem(pickHazard());
      state.spawnTimer = st.spawn * random.range(0.85, 1.25);
      if (random.next() < 0.3) spawnItem(KIND_CORN, FIELD.width + random.range(120, 260));
    }
    state.cornTimer -= dt;
    if (state.cornTimer <= 0) { spawnItem(KIND_CORN); state.cornTimer = random.range(1.6, 3.2); }
    state.featherTimer -= dt;
    if (state.featherTimer <= 0) { spawnItem(KIND_FEATHER); state.featherTimer = random.range(16, 24); }

    // Move + collide
    const turkeyBox = { x: t.x, y: t.y + (sliding ? TURKEY.h - TURKEY.slideH : 0), w: TURKEY.w, h: sliding ? TURKEY.slideH : TURKEY.h };
    for (const item of state.items) {
      if (!item.active) continue;
      if (item.kind === KIND_KNIFE) item.x += (700 - speed) * dt;
      else item.x -= speed * dt;
      if (item.kind === KIND_PUMPKIN) item.spin += dt * 6;
      if (item.x < -160) { item.active = false; continue; }
      const overlap = item.x < turkeyBox.x + turkeyBox.w - 8 && item.x + item.w > turkeyBox.x + 8
        && item.y < turkeyBox.y + turkeyBox.h - 6 && item.y + item.h > turkeyBox.y + 6;
      if (!overlap) continue;
      if (item.kind === KIND_CORN) {
        item.active = false; state.score += CORN_POINTS; farmerReward(state.farmer, 6);
        floater(item.x, item.y - 14, '+25', '#ffd23e'); events |= EVENT_PICKUP; continue;
      }
      if (item.kind === KIND_FEATHER) {
        item.active = false; state.score += FEATHER_POINTS; t.feather = 6; t.invuln = Math.max(t.invuln, 1);
        floater(item.x, item.y - 14, 'GOLDEN FEATHER!', '#ffd23e'); events |= EVENT_PICKUP; continue;
      }
      if (item.kind === KIND_HAYSTACK && sliding) { item.active = false; continue; }
      if (item.kind === KIND_KNIFE && sliding) { item.active = false; floater(item.x, item.y - 14, 'DUCKED!', '#8fd14f'); continue; }
      if (beatenByJump(item.kind) && t.y < FIELD.groundY - TURKEY.h - 30) continue; // cleared it in the air
      const ev = hitTurkey(item);
      events |= ev;
      if (ev & EVENT_OVER) return events;
      item.active = false;
    }
    state.items = state.items.filter((it) => it.active);

    // Particles + floaters
    for (const p of state.particles) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; }
    state.particles = state.particles.filter((p) => p.life > 0);
    for (const f of state.floaters) { f.life -= dt; f.y -= 40 * dt; }
    state.floaters = state.floaters.filter((f) => f.life > 0);

    // The forest gate: escape!
    if (state.distance >= GOAL_METRES) {
      state.over = true; state.escaped = true;
      state.score += 500;
      return events | EVENT_ESCAPED | EVENT_OVER;
    }
    return events;
  }

  return { state, reset, step, doJump, doDash, stageIndexFor, spawnItem };
}
