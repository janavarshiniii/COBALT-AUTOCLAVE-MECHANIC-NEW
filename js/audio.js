// Procedural Web Audio API synthesizer for industrial cobalt mine SFX & ambience
window.CobaltGame = window.CobaltGame || {};

window.CobaltGame.Audio = (function () {
  let ctx = null;
  let noiseBuffer = null;
  let masterGain = null;
  let ambientGain = null;
  let muted = false;
  let initialized = false;

  function ensureContext() {
    if (initialized && ctx) {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.7;
      masterGain.connect(ctx.destination);

      // Build reusable white noise buffer for steam hisses & impacts
      const sampleRate = ctx.sampleRate;
      const length = sampleRate * 2;
      noiseBuffer = ctx.createBuffer(1, length, sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      startAmbience();
      initialized = true;
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function startAmbience() {
    if (!ctx || ambientGain) return;
    ambientGain = ctx.createGain();
    ambientGain.gain.value = 0.08;
    ambientGain.connect(masterGain);

    // Deep cavern low drone
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 115;

    osc1.type = "sawtooth";
    osc1.frequency.value = 41.2;
    osc2.type = "triangle";
    osc2.frequency.value = 55.0;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.16;
    lfoGain.gain.value = 18;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(ambientGain);

    osc1.start();
    osc2.start();
    lfo.start();
  }

  function setMuted(state) {
    muted = !!state;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.7, ctx.currentTime, 0.04);
    }
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  function isMuted() {
    return muted;
  }

  // Heavy metallic wheel crank for steam valve activation
  function playValve(isCorrect = true, isVent = false) {
    const c = ensureContext();
    if (!c || muted) return;
    const t = c.currentTime;

    // Two-stage ratcheting crank clicks
    for (let i = 0; i < 3; i++) {
      const st = t + i * 0.055;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = isCorrect ? "triangle" : "sawtooth";
      const base = isVent ? 190 : 140;
      osc.frequency.setValueAtTime(base + i * 28, st);
      osc.frequency.exponentialRampToValueAtTime(isCorrect ? 95 : 65, st + 0.05);
      gain.gain.setValueAtTime(0.18, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.065);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(st);
      osc.stop(st + 0.07);
    }

    // Confirmation or mismatch ping
    const ping = c.createOscillator();
    const pg = c.createGain();
    ping.type = "sine";
    if (isCorrect) {
      ping.frequency.setValueAtTime(isVent ? 440 : 520, t + 0.14);
      ping.frequency.exponentialRampToValueAtTime(isVent ? 310 : 740, t + 0.28);
    } else {
      ping.frequency.setValueAtTime(220, t + 0.12);
      ping.frequency.linearRampToValueAtTime(145, t + 0.34);
    }
    pg.gain.setValueAtTime(0.12, t + 0.12);
    pg.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    ping.connect(pg);
    pg.connect(masterGain);
    ping.start(t + 0.12);
    ping.stop(t + 0.38);

    // Follow with pressurized steam release
    playSteam(isVent ? 0.85 : 0.45, isVent ? 0.28 : 0.18);
  }

  // Filtered white-noise pressurized steam hiss
  function playSteam(duration = 0.65, volume = 0.2) {
    const c = ensureContext();
    if (!c || muted || !noiseBuffer) return;
    const t = c.currentTime;

    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.setValueAtTime(1900, t);
    band.frequency.exponentialRampToValueAtTime(850, t + duration);
    band.Q.value = 1.6;

    const high = c.createBiquadFilter();
    high.type = "highpass";
    high.frequency.value = 500;

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    src.connect(band);
    band.connect(high);
    high.connect(gain);
    gain.connect(masterGain);

    src.start(t);
    src.stop(t + duration + 0.05);
  }

  // Industrial breaker switch clank
  function playSwitch(on = true) {
    const c = ensureContext();
    if (!c || muted) return;
    const t = c.currentTime;

    const thud = c.createOscillator();
    const tg = c.createGain();
    thud.type = "square";
    thud.frequency.setValueAtTime(on ? 160 : 120, t);
    thud.frequency.exponentialRampToValueAtTime(48, t + 0.09);
    tg.gain.setValueAtTime(0.2, t);
    tg.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    thud.connect(tg);
    tg.connect(masterGain);
    thud.start(t);
    thud.stop(t + 0.12);

    // Power-up harmonic hum
    const hum = c.createOscillator();
    const hg = c.createGain();
    hum.type = "sawtooth";
    const filt = c.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.value = 900;
    hum.frequency.setValueAtTime(on ? 110 : 280, t + 0.04);
    hum.frequency.exponentialRampToValueAtTime(on ? 440 : 90, t + 0.38);
    hg.gain.setValueAtTime(0.09, t + 0.04);
    hg.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    hum.connect(filt);
    filt.connect(hg);
    hg.connect(masterGain);
    hum.start(t + 0.04);
    hum.stop(t + 0.45);
  }

  // Rising harmonic chord when a sterilization tray completes
  function playSterilizeComplete(trayIndex = 0) {
    const c = ensureContext();
    if (!c || muted) return;
    const t = c.currentTime;
    const root = 330 * Math.pow(1.12, trayIndex);
    const notes = [root, root * 1.25, root * 1.5, root * 2];

    notes.forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = idx === 3 ? "triangle" : "sine";
      const st = t + idx * 0.075;
      osc.frequency.setValueAtTime(freq, st);
      gain.gain.setValueAtTime(0.001, st);
      gain.gain.linearRampToValueAtTime(0.14, st + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.78);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(st);
      osc.stop(st + 0.82);
    });

    playSteam(0.75, 0.14);
  }

  // Subtle tick during sterilization progress
  function playSterilizeTick(progress) {
    const c = ensureContext();
    if (!c || muted) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sine";
    osc.frequency.value = 320 + progress * 480;
    gain.gain.setValueAtTime(0.04, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  // Overpressure warning beep
  function playWarning(critical = false) {
    const c = ensureContext();
    if (!c || muted) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = critical ? "sawtooth" : "triangle";
    osc.frequency.setValueAtTime(critical ? 780 : 540, t);
    osc.frequency.setValueAtTime(critical ? 620 : 480, t + 0.09);
    gain.gain.setValueAtTime(critical ? 0.12 : 0.07, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  // Heavy emergency steam blowout
  function playBlowout() {
    const c = ensureContext();
    if (!c || muted) return;
    const t = c.currentTime;

    const boom = c.createOscillator();
    const bg = c.createGain();
    boom.type = "sine";
    boom.frequency.setValueAtTime(140, t);
    boom.frequency.exponentialRampToValueAtTime(28, t + 0.42);
    bg.gain.setValueAtTime(0.38, t);
    bg.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
    boom.connect(bg);
    bg.connect(masterGain);
    boom.start(t);
    boom.stop(t + 0.48);

    playSteam(1.15, 0.36);
  }

  // Heavy pneumatic blast exit door unlocking & sliding open
  function playDoorOpen() {
    const c = ensureContext();
    if (!c || muted) return;
    const t = c.currentTime;

    // Clamps releasing
    for (let i = 0; i < 3; i++) {
      const st = t + i * 0.18;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(220 + i * 80, st);
      osc.frequency.exponentialRampToValueAtTime(90, st + 0.12);
      g.gain.setValueAtTime(0.14, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.15);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(st);
      osc.stop(st + 0.16);
    }

    // Deep rumble slide
    const r = c.createOscillator();
    const rg = c.createGain();
    r.type = "sawtooth";
    const rf = c.createBiquadFilter();
    rf.type = "lowpass";
    rf.frequency.value = 140;
    r.frequency.setValueAtTime(58, t + 0.45);
    r.frequency.linearRampToValueAtTime(42, t + 1.55);
    rg.gain.setValueAtTime(0.001, t + 0.45);
    rg.gain.linearRampToValueAtTime(0.24, t + 0.65);
    rg.gain.exponentialRampToValueAtTime(0.001, t + 1.65);
    r.connect(rf);
    rf.connect(rg);
    rg.connect(masterGain);
    r.start(t + 0.45);
    r.stop(t + 1.7);

    playSteam(1.2, 0.24);
  }

  // Resonant crystalline chime for cobalt crystal & environmental scans
  function playCrystal() {
    const c = ensureContext();
    if (!c || muted) return;
    const t = c.currentTime;
    [880, 1318.5, 1760].forEach((freq, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t + i * 0.045);
      g.gain.setValueAtTime(0.08, t + i * 0.045);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.65 + i * 0.12);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t + i * 0.045);
      osc.stop(t + 0.8 + i * 0.12);
    });
  }

  // Soft muffled industrial bootstep
  function playStep(onMetal = false) {
    const c = ensureContext();
    if (!c || muted) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = onMetal ? "triangle" : "sine";
    const f = onMetal ? 125 + Math.random() * 25 : 72 + Math.random() * 14;
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 0.055);
    g.gain.setValueAtTime(onMetal ? 0.05 : 0.038, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  function playLocked() {
    const c = ensureContext();
    if (!c || muted) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(115, t);
    osc.frequency.setValueAtTime(92, t + 0.08);
    g.gain.setValueAtTime(0.11, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(t);
    osc.stop(t + 0.22);
  }

  function playVictory() {
    const c = ensureContext();
    if (!c || muted) return;
    const t = c.currentTime;
    const chord = [261.6, 329.6, 392.0, 523.3, 659.3];
    chord.forEach((freq, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "triangle";
      const st = t + i * 0.09;
      osc.frequency.setValueAtTime(freq, st);
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.14, st + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, st + 1.3);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(st);
      osc.stop(st + 1.35);
    });
  }

  return {
    ensureContext,
    setMuted,
    toggleMute,
    isMuted,
    playValve,
    playSteam,
    playSwitch,
    playSterilizeComplete,
    playSterilizeTick,
    playWarning,
    playBlowout,
    playDoorOpen,
    playCrystal,
    playStep,
    playLocked,
    playVictory
  };
})();

