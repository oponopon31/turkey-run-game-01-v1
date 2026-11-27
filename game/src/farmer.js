// The farmer: how far behind the turkey he is, when he throws a knife,
// and when he finally catches up. He never teleports — the gap shrinks on
// every stumble and grows when the turkey dashes, hides or grabs corn.
export const FARMER_START_GAP = 170;
export const FARMER_CATCH_GAP = 26;

export function createFarmer() {
  return {
    gap: FARMER_START_GAP,
    throwTimer: 5,
    mood: 'chasing', // chasing | searching | caught
    anim: 0,
  };
}

// Called every step: the farmer slowly gains when the turkey dawdles, and
// loses ground when the turkey sprints. Returns 'throw' when a knife flies.
export function updateFarmer(farmer, dt, speed, dashing, hiding, stageIndex) {
  farmer.anim += dt * (dashing ? 16 : 11);
  if (hiding) { farmer.gap += 26 * dt; farmer.mood = 'searching'; }
  else { farmer.mood = 'chasing'; farmer.gap -= 3.5 * dt; }
  if (dashing) farmer.gap += 30 * dt;
  farmer.gap = Math.max(FARMER_CATCH_GAP - 4, Math.min(320, farmer.gap));
  farmer.throwTimer -= dt;
  const interval = Math.max(4.5, 9 - stageIndex * 1.6);
  if (farmer.throwTimer <= 0) { farmer.throwTimer = interval; return 'throw'; }
  return null;
}

export function farmerStumble(farmer, kind) {
  // A hard hit lets him close in a lot; a slip a little.
  farmer.gap -= kind === 'puddle' ? 42 : 62;
}
export function farmerReward(farmer, amount) { farmer.gap = Math.min(320, farmer.gap + amount); }
export function farmerCaught(farmer) { return farmer.gap <= FARMER_CATCH_GAP; }
