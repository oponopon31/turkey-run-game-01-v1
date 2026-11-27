// Hazards: what they are, how big they are, and whether jumping or sliding
// beats them. Spawn patterns are picked per stage in world.js.
export const KIND_FENCE = 'fence';
export const KIND_PUDDLE = 'puddle';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_BALE = 'bale';
export const KIND_HAYSTACK = 'haystack';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_CORN = 'corn';
export const KIND_FEATHER = 'feather';

// w/h in logical px; y is the top edge (ground-anchored hazards sit on groundY).
export function hazardSize(kind, groundY) {
  switch (kind) {
    case KIND_FENCE: return { w: 34, h: 72, y: groundY - 72 };
    case KIND_PUDDLE: return { w: 110, h: 14, y: groundY - 8 };
    case KIND_PUMPKIN: return { w: 52, h: 52, y: groundY - 52 };
    case KIND_BALE: return { w: 64, h: 58, y: groundY - 58 };
    case KIND_HAYSTACK: return { w: 96, h: 96, y: groundY - 96 };
    case KIND_OVEN: return { w: 90, h: 110, y: groundY - 110 };
    case KIND_KNIFE: return { w: 54, h: 16, y: groundY - 96 };
    case KIND_CORN: return { w: 30, h: 30, y: groundY - 120 };
    case KIND_FEATHER: return { w: 36, h: 36, y: groundY - 150 };
    default: return { w: 40, h: 40, y: groundY - 40 };
  }
}

// Sliding beats it (low clearance) — knives fly low and haystacks hide you.
export function beatenBySlide(kind) { return kind === KIND_KNIFE || kind === KIND_HAYSTACK; }
// Jumping beats it — fences, bales, pumpkins, ovens and puddles.
export function beatenByJump(kind) {
  return kind === KIND_FENCE || kind === KIND_BALE || kind === KIND_PUMPKIN || kind === KIND_OVEN || kind === KIND_PUDDLE;
}
// A hit that costs a heart (puddles only slow you and let the farmer close in).
export function hurtsOnTouch(kind) { return kind !== KIND_PUDDLE && kind !== KIND_CORN && kind !== KIND_FEATHER; }
