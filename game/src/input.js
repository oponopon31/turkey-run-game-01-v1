// Keyboard + mouse input. Keys are edge-triggered actions (jump, dash, pause,
// mute, restart, confirm); held keys are polled for sliding. Clicks are
// reported as canvas coordinates so screens can offer real buttons.
export const ACTION_JUMP = 'jump';
export const ACTION_SLIDE = 'slide';
export const ACTION_DASH = 'dash';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';
export const ACTION_RESTART = 'restart';
export const ACTION_CONFIRM = 'confirm';

const KEY_ACTIONS = {
  ArrowUp: ACTION_JUMP, KeyW: ACTION_JUMP, Space: ACTION_JUMP,
  ArrowDown: ACTION_SLIDE, KeyS: ACTION_SLIDE,
  ShiftLeft: ACTION_DASH, ShiftRight: ACTION_DASH,
  KeyP: ACTION_PAUSE, KeyM: ACTION_MUTE, KeyR: ACTION_RESTART,
  Enter: ACTION_CONFIRM,
};

export function createInput(canvas) {
  const pressed = new Set();
  const held = new Set();
  const clicks = [];
  function onKeyDown(event) {
    if (event.repeat) return;
    const action = KEY_ACTIONS[event.code];
    if (!action) return;
    event.preventDefault();
    pressed.add(action);
    held.add(action);
  }
  function onKeyUp(event) {
    const action = KEY_ACTIONS[event.code];
    if (action) held.delete(action);
  }
  function onClick(event) {
    const rect = canvas.getBoundingClientRect();
    clicks.push({
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    });
  }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('click', onClick);
  return {
    takePressed() { const out = [...pressed]; pressed.clear(); return out; },
    isHeld(action) { return held.has(action); },
    takeClicks() { const out = clicks.splice(0); return out; },
  };
}
