// Oscillator-only sounds: no audio files, no network. A tiny synth that
// plays short blips for jump, pickup, hit, gobble, dash and fanfares.
export function createAudio() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  return {
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    jump() { tone(320, 0.16, 'square', 0.08, 640); },
    dash() { tone(220, 0.2, 'sawtooth', 0.07, 520); },
    pickup() { tone(880, 0.09, 'sine', 0.12); setTimeout(() => tone(1320, 0.12, 'sine', 0.12), 70); },
    feather() { [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => tone(f, 0.14, 'triangle', 0.12), i * 80)); },
    hit() { tone(160, 0.25, 'sawtooth', 0.16, 60); },
    slip() { tone(500, 0.3, 'sine', 0.1, 180); },
    gobble() { [420, 380, 460, 360].forEach((f, i) => setTimeout(() => tone(f, 0.09, 'square', 0.09), i * 90)); },
    caught() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.13), i * 160)); },
    escaped() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.13), i * 130)); },
  };
}
