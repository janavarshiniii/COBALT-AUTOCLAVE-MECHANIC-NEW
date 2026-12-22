// Cobalt Autoclave Mechanic — Main Game Controller (Levels 1–5)
window.CobaltGame = window.CobaltGame || {};

(function () {
  const { Audio, Textures, Particles, Renderer, Levels } = window.CobaltGame;

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const minimapCanvas = document.getElementById("minimapCanvas");
  const minimapCtx = minimapCanvas.getContext("2d");
  const gaugeCanvasA = document.getElementById("gaugeCanvasA");
  const gaugeCtxA = gaugeCanvasA.getContext("2d");
  const gaugeCanvasB = document.getElementById("gaugeCanvasB");
  const gaugeCtxB = gaugeCanvasB.getContext("2d");
  const gaugeCanvasC = document.getElementById("gaugeCanvasC");
  const gaugeCtxC = gaugeCanvasC.getContext("2d");
  const gaugeCanvasD = document.getElementById("gaugeCanvasD");
  const gaugeCtxD = gaugeCanvasD.getContext("2d");

  const ui = {
    objectives: document.getElementById("hud-objectives"),
    objectiveText: document.getElementById("objective-text"),
    seqStrip: document.getElementById("sequence-strip"),
    seqChips: document.getElementById("sequence-chips"),
    scans: document.getElementById("hud-scans"),
    integrity: document.getElementById("hud-integrity"),
    energy: document.getElementById("hud-energy"),
    combo: document.getElementById("hud-combo"),
    tremorBanner: document.getElementById("tremor-banner"),
    timer: document.getElementById("hud-timer"),
    trays: document.getElementById("hud-trays"),
    trayCard3: document.getElementById("tray-card-3"),
    trayCard4: document.getElementById("tray-card-4"),
    right: document.getElementById("hud-right"),
    pressure: document.getElementById("hud-pressure"),
    gaugeBlockC: document.getElementById("gauge-block-c"),
    gaugeBlockD: document.getElementById("gauge-block-d"),
    keyhint: document.getElementById("hud-keyhint"),
    zone: document.getElementById("minimap-zone"),
    psiA: document.getElementById("psi-value-a"),
    psiB: document.getElementById("psi-value-b"),
    psiC: document.getElementById("psi-value-c"),
    psiD: document.getElementById("psi-value-d"),
    statePill: document.getElementById("pressure-state-pill"),
    markerA: document.getElementById("meter-marker-a"),
    markerB: document.getElementById("meter-marker-b"),
    toast: document.getElementById("hud-toast"),
    toastTag: document.getElementById("toast-tag"),
    toastBody: document.getElementById("toast-body"),
    homeOverlay: document.getElementById("overlay-home"),
    btnHomeNext: document.getElementById("btn-home-next"),
    titleOverlay: document.getElementById("overlay-title"),
    levelsOverlay: document.getElementById("overlay-levels"),
    levelsGrid: document.getElementById("levels-grid"),
    howtoOverlay: document.getElementById("overlay-howto"),
    settingsOverlay: document.getElementById("overlay-settings"),
    tutorialOverlay: document.getElementById("overlay-tutorial"),
    guideOverlay: document.getElementById("overlay-guide"),
    pauseOverlay: document.getElementById("overlay-pause"),
    victoryOverlay: document.getElementById("overlay-victory"),
    failOverlay: document.getElementById("overlay-fail"),
    btnStart: document.getElementById("btn-start"),
    btnSelectLevel: document.getElementById("btn-select-level"),
    btnHowto: document.getElementById("btn-howto"),
    btnSettings: document.getElementById("btn-settings"),
    btnExitGame: document.getElementById("btn-exit-game"),
    btnLevelsBack: document.getElementById("btn-levels-back"),
    btnHowtoBack: document.getElementById("btn-howto-back"),
    btnHowtoTutorial: document.getElementById("btn-howto-tutorial"),
    btnSettingsBack: document.getElementById("btn-settings-back"),
    setSfx: document.getElementById("set-sfx"),
    setShake: document.getElementById("set-shake"),
    setVolume: document.getElementById("set-volume"),
    setFullscreen: document.getElementById("set-fullscreen"),
    btnPause: document.getElementById("btn-pause"),
    btnHudHome: document.getElementById("btn-hud-home"),
    btnPauseHome: document.getElementById("btn-pause-home"),
    btnPauseHowto: document.getElementById("btn-pause-howto"),
    btnPauseSettings: document.getElementById("btn-pause-settings"),
    btnShake: document.getElementById("btn-shake"),
    btnCloseTutorial: document.getElementById("btn-close-tutorial"),
    btnResume: document.getElementById("btn-resume"),
    btnPauseRestart: document.getElementById("btn-pause-restart"),
    btnPauseMenu: document.getElementById("btn-pause-menu"),
    btnAudio: document.getElementById("btn-audio"),
    btnHint: document.getElementById("btn-hint"),
    btnRestart: document.getElementById("btn-restart"),
    btnCloseGuide: document.getElementById("btn-close-guide"),
    btnReplay: document.getElementById("btn-replay"),
    btnNextInfo: document.getElementById("btn-next-info"),
    btnVicMenu: document.getElementById("btn-vic-menu"),
    btnFailRestart: document.getElementById("btn-fail-restart"),
    btnFailMenu: document.getElementById("btn-fail-menu"),
    vicTime: document.getElementById("vic-time"),
    vicScans: document.getElementById("vic-scans"),
    vicSuit: document.getElementById("vic-suit")
  };

  let textures = null;
  let level = null;
  let state = null;
  const particles = new Particles.ParticleSystem();

  const keys = Object.create(null);
  const pointer = { screenX: 0, screenY: 0, worldX: 0, worldY: 0, active: false };
  const camera = { x: 400, y: 760, zoom: 1 };
  let viewW = 1280;
  let viewH = 720;
  let lastTime = 0;
  let elapsed = 0;
  let toastTimer = 0;
  let warnBeepTimer = 0;
  let stepTimer = 0;
  let tickTimer = 0;
  let steamTimer = 0;
  let lastSeqKey = "";
  let currentLevelId = 1;
  let screenShakeEnabled = true;
  let tutorialShown = false;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const idealZoom = Math.min(viewW / 1280, viewH / 740);
    camera.zoom = Math.max(0.68, Math.min(1.06, idealZoom));
  }

  function showToast(tag, message, tone = "info", duration = 4.5) {
    ui.toastTag.textContent = tag;
    ui.toastBody.textContent = message;
    ui.toast.className = `hud-panel toast-panel ${tone}`;
    ui.toast.classList.remove("hidden");
    toastTimer = duration;
  }

  function formatTime(sec) {
    const total = Math.max(0, Math.floor(sec));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function setHudVisible(show) {
    const method = show ? "remove" : "add";
    ui.objectives.classList[method]("hidden");
    ui.trays.classList[method]("hidden");
    ui.right.classList[method]("hidden");
    ui.pressure.classList[method]("hidden");
    ui.keyhint.classList[method]("hidden");
    if (!show) ui.toast.classList.add("hidden");
  }

  function initLevel(levelNum = 1, startImmediately = false) {
    currentLevelId = levelNum;
    level = Levels[levelNum]();
    state = {
      mode: startImmediately ? "playing" : "title",
      levelId: level.id,
      time: 0,
      pressureA: 20,
      pressureB: 20,
      pressureC: 20,
      pressureD: 20,
      targetA: 20,
      targetB: 20,
      targetC: 20,
      targetD: 20,
      energy: 100,
      combo: 1,
      comboTimer: 0,
      tremorCycle: 0,
      tremorActive: false,
      tremorWarning: false,
      activeTrayIndex: 0,
      shake: 0,
      blowoutCooldown: 0,
      moveTarget: null,
      pendingInteract: null,
      switches: level.switches.map((s) => ({ ...s })),
      valves: level.valves.map((v) => ({ ...v })),
      trays: level.trays.map((t) => ({ ...t, sequence: [...t.sequence], requiresSwitch: [...t.requiresSwitch] })),
      machines: level.machines.map((m) => ({ ...m })),
      pipes: level.pipes,
      barriers: level.barriers ? level.barriers.map((b) => ({ ...b, phase: "CYAN" })) : null,
      platforms: level.platforms ? level.platforms.map((p) => ({ ...p, dx: 0, dy: 0 })) : null,
      magneticOres: level.magneticOres ? level.magneticOres.map((o) => ({ ...o })) : null,
      diverters: level.diverters ? level.diverters.map((d) => ({ ...d })) : null,
      securityDoors: level.securityDoors ? level.securityDoors.map((sd) => ({ ...sd })) : null,
      steamLeaks: level.steamLeaks ? level.steamLeaks.map((lk) => ({ ...lk })) : null,
      objects: level.objects.map((o) => ({ ...o })),
      exitDoor: { ...level.exitDoor },
      player: {
        x: level.spawn.x,
        y: level.spawn.y,
        r: 18,
        vx: 0,
        vy: 0,
        speed: 0,
        facing: -0.25,
        walkPhase: 0,
        interactAnim: 0,
        integrity: 100
      }
    };

    document.querySelector(".level-badge").textContent = `SECTOR 0${levelNum}`;
    document.querySelector(".level-title").textContent = level.name;
    ui.trayCard3.classList.toggle("hidden", levelNum < 2);
    ui.trayCard4.classList.toggle("hidden", levelNum !== 3 && levelNum !== 5);
    ui.gaugeBlockC.classList.toggle("hidden", levelNum < 2);
    ui.gaugeBlockD.classList.toggle("hidden", levelNum < 3);
    ui.energy.classList.toggle("hidden", !level.hasEnergy);
    ui.combo.classList.toggle("hidden", !level.hasEnergy);
    ui.tremorBanner.classList.add("hidden");

    camera.x = state.player.x + 140;
    camera.y = state.player.y - 120;
    lastSeqKey = "";
    particles.reset();
    particles.seedAmbientMotes(level.worldW, level.worldH, 80);

    ui.victoryOverlay.classList.add("hidden");
    ui.failOverlay.classList.add("hidden");
    ui.guideOverlay.classList.add("hidden");
    ui.pauseOverlay.classList.add("hidden");

    setHudVisible(startImmediately);
    if (startImmediately) {
      if (ui.homeOverlay) ui.homeOverlay.classList.add("hidden");
      ui.titleOverlay.classList.add("hidden");
      if (!tutorialShown && ui.tutorialOverlay) {
        tutorialShown = true;
        ui.tutorialOverlay.classList.remove("hidden");
      }
      showToast(`SECTOR 0${levelNum}: ${level.name}`, "Follow the glowing yellow arrow to your first objective.", "info", 5.0);
    } else {
      if (ui.homeOverlay && !ui.homeOverlay.classList.contains("dismissed")) {
        ui.homeOverlay.classList.remove("hidden");
        ui.titleOverlay.classList.add("hidden");
      } else {
        ui.titleOverlay.classList.remove("hidden");
      }
    }
    syncHud();
  }

  function startLevel(num) {
    Audio.ensureContext();
    Audio.playSwitch(true);
    initLevel(num, true);
  }

  function goToMainMenu() {
    initLevel(1, false);
  }

  function goToHomepage() {
    if (ui.homeOverlay) ui.homeOverlay.classList.remove("dismissed", "hidden");
    initLevel(1, false);
  }

  function togglePause() {
    if (!state || (state.mode !== "playing" && state.mode !== "paused")) return;
    if (state.mode === "playing") {
      state.mode = "paused";
      ui.pauseOverlay.classList.remove("hidden");
    } else {
      state.mode = "playing";
      ui.pauseOverlay.classList.add("hidden");
    }
  }

  function restartGame() {
    Audio.ensureContext();
    Audio.playSwitch(false);
    initLevel(currentLevelId, true);
  }

  function resolveCircleRect(p, rect) {
    const nearestX = Math.max(rect.x, Math.min(p.x, rect.x + rect.w));
    const nearestY = Math.max(rect.y, Math.min(p.y, rect.y + rect.h));
    const dx = p.x - nearestX;
    const dy = p.y - nearestY;
    const distSq = dx * dx + dy * dy;
    if (distSq < p.r * p.r) {
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const push = p.r - dist;
        p.x += (dx / dist) * push;
        p.y += (dy / dist) * push;
      } else {
        const left = Math.abs(p.x - rect.x);
        const right = Math.abs(rect.x + rect.w - p.x);
        const top = Math.abs(p.y - rect.y);
        const bottom = Math.abs(rect.y + rect.h - p.y);
        const m = Math.min(left, right, top, bottom);
        if (m === left) p.x = rect.x - p.r;
        else if (m === right) p.x = rect.x + rect.w + p.r;
        else if (m === top) p.y = rect.y - p.r;
        else p.y = rect.y + rect.h + p.r;
      }
    }
  }

  function resolveCollisions(p) {
    for (let i = 0; i < level.walls.length; i++) resolveCircleRect(p, level.walls[i]);
    for (let i = 0; i < state.machines.length; i++) resolveCircleRect(p, state.machines[i]);
    if (state.barriers) {
      for (let i = 0; i < state.barriers.length; i++) {
        const b = state.barriers[i];
        if (b.phase === "RED") {
          const prevX = p.x, prevY = p.y;
          resolveCircleRect(p, b);
          if ((p.x !== prevX || p.y !== prevY) && state.blowoutCooldown <= 0) {
            state.blowoutCooldown = 0.8;
            p.integrity = Math.max(0, p.integrity - 10);
            Audio.playWarning(true);
            particles.spawnText(p.x, p.y - 28, "RED BARRIER! −10%", "#ef4444", 12);
          }
        }
      }
    }
    if (state.magneticOres) {
      for (let i = 0; i < state.magneticOres.length; i++) {
        const ore = state.magneticOres[i];
        const dx = p.x - ore.x;
        const dy = p.y - ore.y;
        const d = Math.hypot(dx, dy);
        const minD = p.r + ore.r;
        if (d < minD && d > 0.001) {
          p.x += (dx / d) * (minD - d);
          p.y += (dy / d) * (minD - d);
        }
      }
    }
    if (state.securityDoors) {
      for (let i = 0; i < state.securityDoors.length; i++) {
        if (!state.securityDoors[i].open) resolveCircleRect(p, state.securityDoors[i]);
      }
    }
    if (state.steamLeaks) {
      for (let i = 0; i < state.steamLeaks.length; i++) {
        const lk = state.steamLeaks[i];
        if (lk.active) {
          const prevX = p.x, prevY = p.y;
          resolveCircleRect(p, lk);
          if ((p.x !== prevX || p.y !== prevY) && state.blowoutCooldown <= 0) {
            state.blowoutCooldown = 0.8;
            p.integrity = Math.max(0, p.integrity - 8);
            Audio.playSteam(0.4, 0.2);
            particles.spawnText(p.x, p.y - 28, "STEAM LEAK! −8%", "#f87171", 12);
          }
        }
      }
    }
    if (!state.exitDoor.unlocked || state.exitDoor.openProgress < 0.72) {
      resolveCircleRect(p, state.exitDoor);
    }
    p.x = Math.max(96, Math.min(level.worldW - 24, p.x));
    p.y = Math.max(106, Math.min(level.worldH - 106, p.y));
  }

  function getInteractables() {
    return [...state.switches, ...state.valves, ...(state.diverters || []), ...state.objects, state.exitDoor];
  }

  function getEntityPos(ent) {
    if (ent.interactX !== undefined) return { x: ent.interactX, y: ent.interactY };
    return { x: ent.x + (ent.offsetX || 0), y: ent.y };
  }

  function findNearestInteractable() {
    let best = null;
    let bestDist = Infinity;
    const list = getInteractables();
    for (let i = 0; i < list.length; i++) {
      const ent = list[i];
      const pos = getEntityPos(ent);
      const d = Math.hypot(state.player.x - pos.x, state.player.y - pos.y);
      const reach = (ent.radius || 52) + 28;
      if (d <= reach && d < bestDist) {
        best = ent;
        bestDist = d;
      }
    }
    return best;
  }

  function findHoveredInteractable() {
    if (!pointer.active) return null;
    const list = getInteractables();
    for (let i = 0; i < list.length; i++) {
      const ent = list[i];
      const pos = getEntityPos(ent);
      const r = ent.id === "exit_door" ? 96 : 44;
      if (Math.hypot(pointer.worldX - pos.x, pointer.worldY - pos.y) <= r) {
        return ent;
      }
    }
    return null;
  }

  function getNextObjectiveInfo() {
    if (state.exitDoor.unlocked) {
      return { targetId: "exit_door", text: "All objectives complete! Exit through the East Blast Door", tray: null };
    }
    const tray = state.trays[state.activeTrayIndex];
    if (!tray) {
      return { targetId: "exit_door", text: "Proceed to the Blast Door", tray: null };
    }
    for (let i = 0; i < tray.requiresSwitch.length; i++) {
      const sid = tray.requiresSwitch[i];
      const sw = state.switches.find((s) => s.id === sid);
      if (sw && !sw.on) {
        return { targetId: sw.id, text: `Flip ${sw.code} (${sw.label}) to prepare ${tray.code}`, tray };
      }
    }
    if (tray.status === "sterilizing") {
      return { targetId: null, text: `Sterilizing ${tray.code} (${Math.round(tray.progress * 100)}%) — Hold 45–75 PSI`, tray };
    }
    if (tray.seqIndex < tray.sequence.length) {
      const vid = tray.sequence[tray.seqIndex];
      const v = state.valves.find((vl) => vl.id === vid);
      return { targetId: vid, text: `${tray.code}: Activate ${v.code} (${v.label})`, tray };
    }
    const avg = (state.targetA + state.targetB) / 2;
    if (avg > level.safeMax) {
      return { targetId: "valve_v4", text: `Pressure too high! Bleed steam with V4 into Safe Band`, tray };
    }
    return { targetId: "valve_v1", text: `Pressure too low! Boost with V1 into Safe Band`, tray };
  }

  function toggleSwitch(sw) {
    if (sw.on) {
      showToast(`${sw.code} ACTIVE`, `${sw.label} is already locked ON.`, "info", 2.4);
      Audio.playSwitch(true);
      return;
    }
    sw.on = true;
    state.player.interactAnim = 1;
    state.shake = Math.max(state.shake, 0.25);
    Audio.playSwitch(true);
    particles.spawnSparks(sw.x, sw.y, 16, "125, 211, 252");
    particles.spawnRing(sw.x, sw.y, sw.color, 72, 0.55);
    particles.spawnText(sw.x, sw.y - 34, `${sw.code} ONLINE`, "#6ee7b7", 13);
    showToast(`${sw.code} ENGAGED`, sw.desc, "good", 4);

    const tray = state.trays[state.activeTrayIndex];
    if (tray && tray.status === "ready") {
      const ready = tray.requiresSwitch.every((id) => state.switches.find((s) => s.id === id).on);
      if (ready) tray.status = "active";
    }
    syncHud();
  }

  function activateValve(v) {
    const tray = state.trays[state.activeTrayIndex];
    const switchesReady = tray && tray.requiresSwitch.every((id) => state.switches.find((s) => s.id === id).on);

    v.spinVel = v.deltaPsi >= 0 ? 11 : -11;
    v.lastUsed = elapsed;
    state.player.interactAnim = 1;

    if (!state.switches.find((s) => s.id === "switch_s1").on) {
      Audio.playLocked();
      particles.spawnSteamBurst(v.x, v.y, 8, -Math.PI / 2, 1.2, 60);
      particles.spawnText(v.x, v.y - 34, "POWER OFF — FLIP S1/G1", "#fbbf24", 12);
      showToast("LOW POWER", "Main intake offline. Flip the primary power relay first.", "warn", 3.8);
      return;
    }

    if (level.hasEnergy && state.energy < 8) {
      Audio.playLocked();
      particles.spawnText(v.x, v.y - 34, "LOW ENERGY — RECHARGE!", "#f87171", 12);
      showToast("ENERGY DEPLETED", "Visit an Energy Pylon to recharge your suit!", "crit", 3.8);
      return;
    }
    if (level.hasEnergy) state.energy = Math.max(0, state.energy - 8);

    const s2On = state.switches.find((s) => s.id === "switch_s2").on;
    const d = v.deltaPsi;
    if (v.targetNode === "A") {
      state.targetA += d;
      state.targetB += s2On ? d : d * 0.4;
      state.targetC += s2On ? d : d * 0.3;
      state.targetD += s2On ? d : d * 0.3;
    } else if (v.targetNode === "B") {
      state.targetB += d;
      state.targetA += s2On ? d : d * 0.4;
      state.targetC += s2On ? d : d * 0.4;
      state.targetD += s2On ? d : d * 0.4;
    } else if (v.targetNode === "C") {
      state.targetC += d;
      state.targetA += s2On ? d : d * 0.5;
      state.targetB += s2On ? d : d * 0.5;
      state.targetD += s2On ? d : d * 0.5;
    } else {
      state.targetA += d;
      state.targetB += d;
      state.targetC += d;
      state.targetD += d;
    }

    state.targetA = Math.max(12, Math.min(118, state.targetA));
    state.targetB = Math.max(12, Math.min(118, state.targetB));
    state.targetC = Math.max(12, Math.min(118, state.targetC));
    state.targetD = Math.max(12, Math.min(118, state.targetD));

    let matched = false;
    if (tray && switchesReady && tray.status !== "sterilizing" && tray.status !== "done") {
      const expected = tray.sequence[tray.seqIndex];
      if (v.id === expected) {
        matched = true;
        tray.seqIndex += 1;
        tray.status = "active";
        particles.spawnRing(v.x, v.y, "#34d399", 78, 0.55);
        particles.spawnText(v.x, v.y - 36, `${v.code} OK (${d > 0 ? "+" : ""}${d} PSI)`, "#34d399", 13);
      } else {
        const expV = state.valves.find((vl) => vl.id === expected);
        particles.spawnText(v.x, v.y - 36, `TRY ${expV ? expV.code : "?"}`, "#fbbf24", 12);
        showToast("SEQUENCE MISMATCH", `Next required valve for ${tray.code}: ${expV ? expV.code : "Balance PSI"}.`, "warn", 4.0);
      }
    } else {
      particles.spawnText(v.x, v.y - 34, `${d > 0 ? "+" : ""}${d} PSI`, d > 0 ? "#7dd3fc" : "#5eead4", 12);
    }

    Audio.playValve(matched || !tray || tray.status === "done", d < 0);
    state.shake = Math.max(state.shake, 0.22);
    particles.spawnSteamBurst(v.x, v.y, d < 0 ? 22 : 14, -Math.PI / 2, 1.35, d < 0 ? 115 : 88);
    syncHud();
  }

  function interactObject(obj) {
    state.player.interactAnim = 1;

    if (obj.type === "checkpoint") {
      if (!obj.interacted) {
        obj.interacted = true;
        state.player.integrity = Math.min(100, state.player.integrity + 25);
        Audio.playCrystal();
        particles.spawnRing(obj.x, obj.y, "#10b981", 72, 0.55);
        particles.spawnText(obj.x, obj.y - 36, "CHECKPOINT SAVED", "#34d399", 13);
      }
      showToast(obj.toastTag, obj.toastMsg, "good", 3.5);
      syncHud();
      return;
    }

    if (obj.type === "timelock") {
      const sd = state.securityDoors && state.securityDoors.find((d) => d.id === obj.targetDoor);
      if (sd) {
        sd.timer = 12.0;
        sd.open = true;
        Audio.playDoorOpen();
        particles.spawnRing(obj.x, obj.y, "#fbbf24", 72, 0.5);
        showToast(obj.toastTag, obj.toastMsg, "good", 3.5);
      }
      return;
    }

    if (obj.type === "charger") {
      if (obj.cooldown > 0) {
        showToast("RECHARGING", "Induction pylon recharging...", "info", 2);
        return;
      }
      obj.cooldown = 6.0;
      state.energy = Math.min(100, state.energy + 45);
      Audio.playCrystal();
      particles.spawnRing(obj.x, obj.y, "#38bdf8", 76, 0.55);
      particles.spawnText(obj.x, obj.y - 36, "+45% ENERGY", "#7dd3fc", 13);
      showToast(obj.toastTag, obj.toastMsg, "good", 3.2);
      return;
    }

    if (obj.type === "relief") {
      if (obj.cooldown > 0) {
        showToast("COOLING", "Emergency relief valve recharging...", "info", 2);
        return;
      }
      obj.cooldown = 3.0;
      state.targetA = Math.max(20, state.targetA - 20);
      state.targetB = Math.max(20, state.targetB - 20);
      state.targetC = Math.max(20, state.targetC - 20);
      state.targetD = Math.max(20, state.targetD - 20);
      Audio.playSteam(0.95, 0.3);
      particles.spawnSteamBurst(obj.x, obj.y, 26, -Math.PI / 2, 1.6, 130);
      particles.spawnText(obj.x, obj.y - 36, "−20 PSI VENTED", "#5eead4", 13);
      state.shake = Math.max(state.shake, 0.32);
      showToast(obj.toastTag, obj.toastMsg, "good", 3.5);
      return;
    }

    const firstTime = !obj.interacted;
    obj.interacted = true;
    if (obj.type === "crystal") {
      Audio.playCrystal();
      particles.spawnCrystalGlint(obj.x, obj.y, 18);
      particles.spawnRing(obj.x, obj.y, "#34d399", 80, 0.7);
      particles.spawnText(obj.x, obj.y - 38, firstTime ? "CRYSTAL SCANNED!" : "RESONATING", "#7dd3fc", 12);
    } else if (obj.type === "crate") {
      Audio.playSwitch(true);
      if (firstTime && obj.healAmount) {
        state.player.integrity = Math.min(100, state.player.integrity + obj.healAmount);
        particles.spawnText(obj.x, obj.y - 38, `+${obj.healAmount}% SUIT`, "#34d399", 13);
      }
      particles.spawnSparks(obj.x, obj.y, 14, "52, 211, 153");
    } else {
      Audio.playCrystal();
      particles.spawnRing(obj.x, obj.y, "#38bdf8", 68, 0.55);
    }
    showToast(obj.toastTag, obj.toastMsg, firstTime ? "good" : "info", 5.0);
    syncHud();
  }

  function tryInteract(ent) {
    if (!ent || state.mode !== "playing") return;
    if (ent.id === "exit_door") {
      if (state.exitDoor.unlocked) {
        completeLevel();
      } else {
        Audio.playLocked();
        const done = state.trays.filter((t) => t.status === "done").length;
        particles.spawnText(ent.interactX, ent.interactY - 34, `LOCKED (${done}/${state.trays.length})`, "#f87171", 13);
        showToast("BLAST DOOR LOCKED", `Complete all ${state.trays.length} objectives to unseal.`, "warn", 4);
      }
      return;
    }
    if (ent.deltaPsi !== undefined) activateValve(ent);
    else if (ent.on !== undefined) toggleSwitch(ent);
    else if (ent.id && ent.id.startsWith("div_")) {
      ent.active = !ent.active;
      Audio.playSwitch(ent.active);
      particles.spawnRing(ent.x, ent.y, ent.active ? "#10b981" : "#f59e0b", 68, 0.5);
      particles.spawnText(ent.x, ent.y - 34, `${ent.code} ${ent.active ? "ROUTED" : "BYPASS"}`, "#34d399", 12);
      showToast(ent.label, ent.desc, "good", 3.2);
    } else {
      interactObject(ent);
    }
  }

  function completeLevel() {
    if (state.mode === "victory") return;
    state.mode = "victory";
    Audio.playVictory();
    const maxUnlocked = Math.max(Number(localStorage.getItem("cobalt_unlocked") || "1"), Math.min(5, currentLevelId + 1));
    localStorage.setItem("cobalt_unlocked", String(maxUnlocked));
    localStorage.setItem(`cobalt_done_${currentLevelId}`, "1");
    const scanned = state.objects.filter((o) => o.type !== "relief" && o.interacted).length;
    const totalObjs = state.objects.filter((o) => o.type !== "relief").length;
    ui.vicTime.textContent = formatTime(state.time);
    ui.vicScans.textContent = `${scanned} / ${totalObjs}`;
    ui.vicSuit.textContent = `${Math.round(state.player.integrity)}%`;
    const titleEl = ui.victoryOverlay.querySelector("h2");
    if (titleEl) {
      titleEl.textContent = currentLevelId === 5 ? "MISSION COMPLETED" : `LEVEL ${currentLevelId} COMPLETE`;
    }
    const pillEl = ui.victoryOverlay.querySelector(".sector-pill");
    if (pillEl) {
      pillEl.textContent = currentLevelId === 5 ? "THE COBALT CORE IS STABLE." : `${level.name} SECURED`;
    }
    ui.victoryOverlay.classList.remove("hidden");
  }

  function triggerBlowout() {
    state.blowoutCooldown = 2.6;
    state.shake = 0.95;
    state.player.integrity = Math.max(0, state.player.integrity - 28);
    state.targetA = 54;
    state.targetB = 54;
    state.targetC = 54;
    state.targetD = 54;
    state.pressureA = 62;
    state.pressureB = 62;
    state.pressureC = 62;
    state.pressureD = 62;
    Audio.playBlowout();
    particles.spawnText(state.player.x, state.player.y - 40, "OVERPRESSURE BLOWOUT! −28%", "#f87171", 15);
    showToast("EMERGENCY BLOWOUT", "Pressure exceeded 98 PSI! Auto-relief triggered (−28% Suit).", "crit", 5);
    if (state.player.integrity <= 0) {
      state.mode = "fail";
      ui.failOverlay.classList.remove("hidden");
    }
    syncHud();
  }

  function syncHud() {
    const info = getNextObjectiveInfo();
    ui.objectiveText.textContent = info.text;

    if (info.tray && info.tray.sequence.length > 0 && info.tray.status !== "done") {
      ui.seqStrip.classList.remove("hidden");
      const seqKey = `${info.tray.id}:${info.tray.seqIndex}:${info.tray.status}`;
      if (seqKey !== lastSeqKey) {
        lastSeqKey = seqKey;
        ui.seqChips.innerHTML = "";
        info.tray.sequence.forEach((vid, idx) => {
          const chip = document.createElement("span");
          chip.className = "seq-chip";
          if (idx < info.tray.seqIndex) chip.classList.add("done");
          else if (idx === info.tray.seqIndex) chip.classList.add("next");
          const v = state.valves.find((vl) => vl.id === vid);
          chip.textContent = v ? v.code : vid;
          ui.seqChips.appendChild(chip);
          if (idx < info.tray.sequence.length - 1) {
            const arrow = document.createElement("span");
            arrow.className = "seq-arrow";
            arrow.textContent = "→";
            ui.seqChips.appendChild(arrow);
          }
        });
      }
    } else {
      lastSeqKey = "";
      ui.seqStrip.classList.add("hidden");
    }

    state.trays.forEach((t, i) => {
      const card = document.getElementById(`tray-card-${i}`);
      const statusEl = document.getElementById(`tray-status-${i}`);
      const fillEl = document.getElementById(`tray-fill-${i}`);
      if (!card || !statusEl || !fillEl) return;
      card.className = "tray-slot";
      if (t.status === "done") {
        card.classList.add("done");
        statusEl.textContent = "STERILE ✓";
        fillEl.style.width = "100%";
      } else if (t.status === "sterilizing") {
        card.classList.add("sterilizing");
        statusEl.textContent = `${Math.round(t.progress * 100)}%`;
        fillEl.style.width = `${Math.round(t.progress * 100)}%`;
      } else if (i === state.activeTrayIndex) {
        card.classList.add("active");
        statusEl.textContent = `${t.seqIndex}/${t.sequence.length} VALVES`;
        fillEl.style.width = `${Math.round((t.seqIndex / t.sequence.length) * 25)}%`;
      } else {
        statusEl.textContent = "LOCKED";
        fillEl.style.width = "0%";
      }
    });

    const scannable = state.objects.filter((o) => o.type !== "relief");
    const scanned = scannable.filter((o) => o.interacted).length;
    ui.scans.textContent = `LOGS ${scanned}/${scannable.length}`;

    const suit = Math.round(state.player.integrity);
    ui.integrity.textContent = `SUIT ${suit}%`;
    ui.integrity.className = "meta-pill integrity-pill";
    if (suit <= 35) ui.integrity.classList.add("crit");
    else if (suit <= 65) ui.integrity.classList.add("warn");

    if (level.hasEnergy) {
      ui.energy.textContent = `ENERGY ${Math.round(state.energy)}%`;
      ui.energy.className = state.energy < 25 ? "meta-pill energy-pill low" : "meta-pill energy-pill";
      ui.combo.textContent = `COMBO x${state.combo}`;
    }

    ui.timer.textContent = formatTime(state.time);

    const z = level.zones.find(
      (zn) => state.player.x >= zn.x && state.player.x <= zn.x + zn.w && state.player.y >= zn.y && state.player.y <= zn.y + zn.h
    );
    ui.zone.textContent = z ? z.name : "CAVERN";
  }

  function updatePressureHud() {
    ui.psiA.textContent = String(Math.round(state.pressureA));
    ui.psiB.textContent = String(Math.round(state.pressureB));
    if (state.machines.length >= 3) ui.psiC.textContent = String(Math.round(state.pressureC));
    if (state.machines.length >= 4) ui.psiD.textContent = String(Math.round(state.pressureD));

    const peak = Math.max(state.pressureA, state.pressureB);
    const avg = (state.pressureA + state.pressureB) / 2;
    ui.markerA.style.left = `${Math.max(0, Math.min(100, (state.pressureA / level.maxPsi) * 100))}%`;
    ui.markerB.style.left = `${Math.max(0, Math.min(100, (state.pressureB / level.maxPsi) * 100))}%`;

    ui.statePill.className = "band-pill";
    if (peak > level.warnMax) {
      ui.statePill.classList.add("crit");
      ui.statePill.textContent = "CRITICAL • VENT!";
    } else if (peak > level.safeMax) {
      ui.statePill.classList.add("warn");
      ui.statePill.textContent = "HIGH CAUTION";
    } else if (avg >= level.safeMin && avg <= level.safeMax) {
      ui.statePill.classList.add("safe");
      ui.statePill.textContent = "OPTIMAL SAFE BAND";
    } else {
      ui.statePill.textContent = avg < 30 ? "LOW PRESSURE" : "BUILDING STEAM";
    }
  }

  function update(dt) {
    elapsed += dt;
    if (state.mode === "paused") return;

    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
    if (state.blowoutCooldown > 0) state.blowoutCooldown = Math.max(0, state.blowoutCooldown - dt);
    if (state.player.interactAnim > 0) state.player.interactAnim = Math.max(0, state.player.interactAnim - dt * 3.8);

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) ui.toast.classList.add("hidden");
    }

    state.switches.forEach((s) => {
      const target = s.on ? 1 : 0;
      s.anim += (target - s.anim) * Math.min(1, dt * 10);
    });
    state.valves.forEach((v) => {
      v.angle += v.spinVel * dt;
      v.spinVel *= Math.pow(0.06, dt);
    });
    state.objects.forEach((o) => {
      if (o.cooldown > 0) o.cooldown = Math.max(0, o.cooldown - dt);
    });

    steamTimer -= dt;
    if (steamTimer <= 0) {
      steamTimer = 0.14;
      level.steamVents.forEach((sv) => {
        if (Math.random() < sv.rate) {
          particles.spawnAmbientSteam(sv.x, sv.y, Math.cos(sv.dir) * 20, Math.sin(sv.dir) * 28, 9);
        }
      });
    }

    if (state.mode === "playing") {
      state.time += dt;

      if (state.comboTimer > 0) {
        state.comboTimer -= dt;
        if (state.comboTimer <= 0) state.combo = 1;
      }

      if (state.securityDoors) {
        const avgP = (state.pressureA + state.pressureB + state.pressureC + state.pressureD) / 4;
        const inSafe = avgP >= level.safeMin && avgP <= level.safeMax;
        state.securityDoors.forEach((sd) => {
          if (sd.timer > 0) sd.timer = Math.max(0, sd.timer - dt);
          sd.open = sd.timer > 0 || inSafe;
        });
      }

      if (state.steamLeaks) {
        state.steamLeaks.forEach((lk) => {
          const t = ((state.time + lk.offset) % lk.period) / lk.period;
          lk.active = t < 0.42;
        });
      }

      if (level.hasTremors) {
        const prevActive = state.tremorActive;
        state.tremorCycle = (state.tremorCycle + dt) % 16.0;
        state.tremorWarning = state.tremorCycle >= 8.0 && state.tremorCycle < 11.5;
        state.tremorActive = state.tremorCycle >= 11.5;
        if (state.tremorActive) {
          if (!prevActive && screenShakeEnabled) state.shake = 0.75;
          ui.tremorBanner.classList.remove("hidden");
          ui.tremorBanner.classList.add("active");
          ui.tremorBanner.textContent = "⚡ MAGNETIC TREMOR ACTIVE!";
        } else if (state.tremorWarning) {
          ui.tremorBanner.classList.remove("hidden", "active");
          ui.tremorBanner.textContent = "⚠ MAGNETIC TREMOR INBOUND";
        } else {
          ui.tremorBanner.classList.add("hidden");
        }
      }

      if (state.barriers) {
        state.barriers.forEach((b) => {
          const t = ((state.time + b.cycleOffset) % b.period) / b.period;
          if (t < 0.34) b.phase = "RED";
          else if (t < 0.48 || t >= 0.86) b.phase = "AMBER";
          else b.phase = "CYAN";
        });
      }

      const magMult = state.tremorActive ? 2.15 : 1.0;
      if (state.platforms) {
        state.platforms.forEach((pl) => {
          const prevX = pl.x, prevY = pl.y;
          pl.phase += dt * pl.speed * magMult;
          const s = 0.5 + 0.5 * Math.sin(pl.phase);
          pl.x = pl.startX + (pl.endX - pl.startX) * s;
          pl.y = pl.startY + (pl.endY - pl.startY) * s;
          pl.dx = pl.x - prevX;
          pl.dy = pl.y - prevY;
          if (state.player.x >= pl.x && state.player.x <= pl.x + pl.w && state.player.y >= pl.y && state.player.y <= pl.y + pl.h) {
            state.player.x += pl.dx;
            state.player.y += pl.dy;
          }
        });
      }

      if (state.magneticOres) {
        state.magneticOres.forEach((ore) => {
          ore.phase += dt * ore.speed * magMult;
          ore.x = ore.baseX + Math.sin(ore.phase) * ore.ampX;
          ore.y = ore.baseY + Math.cos(ore.phase) * ore.ampY;
        });
      }

      let ix = 0, iy = 0;
      if (keys["KeyW"] || keys["ArrowUp"]) iy -= 1;
      if (keys["KeyS"] || keys["ArrowDown"]) iy += 1;
      if (keys["KeyA"] || keys["ArrowLeft"]) ix -= 1;
      if (keys["KeyD"] || keys["ArrowRight"]) ix += 1;

      const moveSpeed = 265;
      if (ix !== 0 || iy !== 0) {
        state.moveTarget = null;
        state.pendingInteract = null;
        const len = Math.hypot(ix, iy);
        state.player.vx = (ix / len) * moveSpeed;
        state.player.vy = (iy / len) * moveSpeed;
      } else if (state.moveTarget) {
        const dx = state.moveTarget.x - state.player.x;
        const dy = state.moveTarget.y - state.player.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          state.player.vx = (dx / dist) * moveSpeed;
          state.player.vy = (dy / dist) * moveSpeed;
        } else {
          state.player.vx = 0;
          state.player.vy = 0;
          state.moveTarget = null;
          if (state.pendingInteract) {
            const target = state.pendingInteract;
            state.pendingInteract = null;
            tryInteract(target);
          }
        }
      } else {
        state.player.vx *= Math.pow(0.001, dt);
        state.player.vy *= Math.pow(0.001, dt);
      }

      if (state.pendingInteract) {
        const pos = getEntityPos(state.pendingInteract);
        const reach = (state.pendingInteract.radius || 50) + 18;
        if (Math.hypot(state.player.x - pos.x, state.player.y - pos.y) <= reach) {
          const target = state.pendingInteract;
          state.pendingInteract = null;
          state.moveTarget = null;
          tryInteract(target);
        }
      }

      state.player.x += state.player.vx * dt;
      state.player.y += state.player.vy * dt;
      resolveCollisions(state.player);

      state.player.speed = Math.hypot(state.player.vx, state.player.vy);
      if (state.player.speed > 12) {
        const targetFacing = Math.atan2(state.player.vy, state.player.vx);
        let diff = targetFacing - state.player.facing;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        state.player.facing += diff * Math.min(1, dt * 12);
        state.player.walkPhase += dt * 4.8;
        stepTimer -= dt;
        if (stepTimer <= 0) {
          stepTimer = 0.28;
          Audio.playStep(false);
          particles.spawnDust(state.player.x, state.player.y);
        }
      }

      const s2On = state.switches.find((s) => s.id === "switch_s2").on;
      if (s2On) {
        const n = state.machines.length;
        const avg = n >= 4 ? (state.targetA + state.targetB + state.targetC + state.targetD) / 4 : n === 3 ? (state.targetA + state.targetB + state.targetC) / 3 : (state.targetA + state.targetB) / 2;
        state.targetA += (avg - state.targetA) * dt * 0.65;
        state.targetB += (avg - state.targetB) * dt * 0.65;
        state.targetC += (avg - state.targetC) * dt * 0.65;
        state.targetD += (avg - state.targetD) * dt * 0.65;
      }

      state.pressureA += (state.targetA - state.pressureA) * Math.min(1, dt * 3.8);
      state.pressureB += (state.targetB - state.pressureB) * Math.min(1, dt * 3.8);
      state.pressureC += (state.targetC - state.pressureC) * Math.min(1, dt * 3.8);
      state.pressureD += (state.targetD - state.pressureD) * Math.min(1, dt * 3.8);

      const peak = Math.max(state.pressureA, state.pressureB);
      if (peak > level.safeMax) {
        warnBeepTimer -= dt;
        if (warnBeepTimer <= 0) {
          warnBeepTimer = peak > level.warnMax ? 0.55 : 1.25;
          Audio.playWarning(peak > level.warnMax);
        }
      }
      if (peak >= level.critMax && state.blowoutCooldown <= 0) {
        triggerBlowout();
      }

      const tray = state.trays[state.activeTrayIndex];
      if (tray && tray.status !== "done") {
        const switchesOk = tray.requiresSwitch.every((id) => state.switches.find((s) => s.id === id).on);
        const avg = (state.pressureA + state.pressureB) / 2;
        const inSafe = avg >= level.safeMin && avg <= level.safeMax;

        if (switchesOk && tray.seqIndex >= tray.sequence.length && inSafe) {
          tray.status = "sterilizing";
          tray.progress = Math.min(1, tray.progress + dt / tray.duration);
          tickTimer -= dt;
          if (tickTimer <= 0) {
            tickTimer = 0.28;
            Audio.playSterilizeTick(tray.progress);
          }
          if (tray.progress >= 1) {
            tray.status = "done";
            Audio.playSterilizeComplete(state.activeTrayIndex);
            state.shake = Math.max(state.shake, 0.48);
            state.targetA = tray.postCooldownPsi;
            state.targetB = tray.postCooldownPsi;
            state.targetC = tray.postCooldownPsi;
            state.targetD = tray.postCooldownPsi;
            if (level.hasEnergy) {
              if (state.comboTimer > 0) state.combo = Math.min(4, state.combo + 1);
              state.comboTimer = 24;
              state.energy = Math.min(100, state.energy + 15);
            }
            state.activeTrayIndex += 1;

            if (state.activeTrayIndex >= state.trays.length) {
              state.exitDoor.unlocked = true;
              Audio.playDoorOpen();
              showToast("EXIT UNSEALED!", "All objectives complete! Proceed to the Blast Door.", "good", 6.5);
            } else {
              state.trays[state.activeTrayIndex].status = "ready";
              showToast(`${tray.code} COMPLETE`, `Proceed to ${state.trays[state.activeTrayIndex].code}.`, "good", 5.0);
            }
            syncHud();
          }
        }
      }

      if (state.exitDoor.unlocked && state.exitDoor.openProgress < 1) {
        state.exitDoor.openProgress = Math.min(1, state.exitDoor.openProgress + dt * 0.65);
      }

      if (
        state.exitDoor.unlocked &&
        state.exitDoor.openProgress > 0.6 &&
        state.player.x > state.exitDoor.x - 12 &&
        state.player.y > state.exitDoor.y + 10 &&
        state.player.y < state.exitDoor.y + state.exitDoor.h - 10
      ) {
        completeLevel();
      }
    }

    const halfViewW = viewW / (2 * camera.zoom);
    const halfViewH = viewH / (2 * camera.zoom);
    let desiredX = state.mode === "title" ? 990 + Math.sin(elapsed * 0.25) * 180 : state.player.x;
    let desiredY = state.mode === "title" ? 515 + Math.cos(elapsed * 0.2) * 55 : state.player.y;
    desiredX = Math.max(halfViewW, Math.min(level.worldW - halfViewW, desiredX));
    desiredY = Math.max(halfViewH, Math.min(level.worldH - halfViewH, desiredY));
    if (halfViewW * 2 >= level.worldW) desiredX = level.worldW / 2;
    if (halfViewH * 2 >= level.worldH) desiredY = level.worldH / 2;

    camera.x += (desiredX - camera.x) * Math.min(1, dt * (state.mode === "title" ? 1.5 : 5.5));
    camera.y += (desiredY - camera.y) * Math.min(1, dt * (state.mode === "title" ? 1.5 : 5.5));

    pointer.worldX = (pointer.screenX - viewW / 2) / camera.zoom + camera.x;
    pointer.worldY = (pointer.screenY - viewH / 2) / camera.zoom + camera.y;

    particles.update(dt, level.worldW, level.worldH);
    updatePressureHud();
    syncHud();
  }

  function frame(now) {
    if (!lastTime) lastTime = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    if (!textures) textures = Textures.get(ctx);
    update(dt);

    const hintInfo = getNextObjectiveInfo();
    const hovered = state.mode === "playing" ? findHoveredInteractable() : null;
    const nearest = state.mode === "playing" ? findNearestInteractable() : null;
    canvas.style.cursor = hovered ? "pointer" : "crosshair";

    Renderer.renderWorld(ctx, viewW, viewH, state, level, textures, particles, camera, elapsed, hintInfo.targetId, hovered, nearest);

    if (state.mode === "playing" || state.mode === "paused") {
      Renderer.renderMinimap(minimapCtx, minimapCanvas.width, minimapCanvas.height, state, level, hintInfo.targetId, elapsed, camera, viewW, viewH);
      Renderer.renderGauge(gaugeCtxA, gaugeCanvasA.width, gaugeCanvasA.height, state.pressureA, level.safeMin, level.safeMax, level.warnMax, level.maxPsi, "#38bdf8");
      Renderer.renderGauge(gaugeCtxB, gaugeCanvasB.width, gaugeCanvasB.height, state.pressureB, level.safeMin, level.safeMax, level.warnMax, level.maxPsi, "#a78bfa");
      if (state.machines.length >= 3) {
        Renderer.renderGauge(gaugeCtxC, gaugeCanvasC.width, gaugeCanvasC.height, state.pressureC, level.safeMin, level.safeMax, level.warnMax, level.maxPsi, "#2dd4bf");
      }
      if (state.machines.length >= 4) {
        Renderer.renderGauge(gaugeCtxD, gaugeCanvasD.width, gaugeCanvasD.height, state.pressureD, level.safeMin, level.safeMax, level.warnMax, level.maxPsi, "#f59e0b");
      }
    }

    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
    if (e.code === "KeyM") {
      const m = Audio.toggleMute();
      ui.btnAudio.textContent = m ? "SFX OFF" : "SFX ON";
    }
    if (e.code === "KeyP" || e.code === "Escape") {
      if (!ui.guideOverlay.classList.contains("hidden")) {
        ui.guideOverlay.classList.add("hidden");
      } else {
        togglePause();
      }
    }
    if (e.code === "KeyR" && state && state.mode !== "title") restartGame();
    if ((e.code === "KeyH" || e.code === "Tab") && state && state.mode === "playing") {
      e.preventDefault();
      ui.guideOverlay.classList.toggle("hidden");
    }
    if ((e.code === "KeyE" || e.code === "Space" || e.code === "Enter") && state && state.mode === "playing") {
      if (!ui.guideOverlay.classList.contains("hidden")) return;
      const near = findNearestInteractable();
      if (near) tryInteract(near);
    }
  });
  window.addEventListener("keyup", (e) => { keys[e.code] = false; });

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.screenX = e.clientX - rect.left;
    pointer.screenY = e.clientY - rect.top;
    pointer.active = true;
  });
  canvas.addEventListener("mouseleave", () => { pointer.active = false; });
  canvas.addEventListener("click", (e) => {
    if (!state || state.mode !== "playing") return;
    if (!ui.guideOverlay.classList.contains("hidden")) return;
    Audio.ensureContext();
    const rect = canvas.getBoundingClientRect();
    pointer.screenX = e.clientX - rect.left;
    pointer.screenY = e.clientY - rect.top;
    pointer.worldX = (pointer.screenX - viewW / 2) / camera.zoom + camera.x;
    pointer.worldY = (pointer.screenY - viewH / 2) / camera.zoom + camera.y;
    pointer.active = true;

    const hit = findHoveredInteractable();
    if (hit) {
      const pos = getEntityPos(hit);
      const dist = Math.hypot(state.player.x - pos.x, state.player.y - pos.y);
      const reach = (hit.radius || 52) + 28;
      if (dist <= reach) tryInteract(hit);
      else { state.moveTarget = { x: pos.x, y: pos.y }; state.pendingInteract = hit; }
    } else {
      state.pendingInteract = null;
      state.moveTarget = { x: Math.max(96, Math.min(level.worldW - 96, pointer.worldX)), y: Math.max(106, Math.min(level.worldH - 106, pointer.worldY)) };
    }
  });

  const LEVEL_META = [
    { id: 1, name: "LEVEL 01 – THE FORGOTTEN MINE", desc: "Learn steam control and basic autoclave operations.", diff: "Easy" },
    { id: 2, name: "LEVEL 02 – MAGNETIC CHAOS", desc: "Navigate magnetic disturbances and color-changing barriers.", diff: "Easy–Medium" },
    { id: 3, name: "LEVEL 03 – THE PRESSURE LABYRINTH", desc: "Solve interconnected pipeline and pressure puzzles.", diff: "Medium" },
    { id: 4, name: "LEVEL 04 – REACTOR MELTDOWN", desc: "Stabilize an unstable reactor and manage emergency systems.", diff: "Hard" },
    { id: 5, name: "LEVEL 05 – THE COBALT CORE", desc: "Complete the ultimate multi-stage reactor challenge.", diff: "Very Hard" }
  ];

  function renderLevelSelect() {
    if (!ui.levelsGrid) return;
    const unlocked = Number(localStorage.getItem("cobalt_unlocked") || "1");
    ui.levelsGrid.innerHTML = "";
    LEVEL_META.forEach((m) => {
      const isUnlocked = m.id <= unlocked;
      const isDone = localStorage.getItem(`cobalt_done_${m.id}`) === "1";
      const card = document.createElement("div");
      card.className = `level-card ${isUnlocked ? "" : "locked"}`;
      card.innerHTML = `
        <div>
          <div class="eyebrow" style="margin-bottom:4px;">${m.diff.toUpperCase()} • ${isDone ? "COMPLETED ✓" : isUnlocked ? "UNLOCKED" : "LOCKED"}</div>
          <h3>${m.name}</h3>
          <p>${m.desc}</p>
        </div>
        <button class="${isUnlocked ? "primary-btn" : "secondary-btn"}" ${isUnlocked ? "" : "disabled"}>${isUnlocked ? "PLAY" : "LOCKED"}</button>
      `;
      if (isUnlocked) {
        card.querySelector("button").addEventListener("click", () => {
          ui.levelsOverlay.classList.add("hidden");
          startLevel(m.id);
        });
      }
      ui.levelsGrid.appendChild(card);
    });
  }

  if (ui.btnHomeNext) ui.btnHomeNext.addEventListener("click", () => {
    Audio.ensureContext();
    Audio.playSwitch(true);
    ui.homeOverlay.classList.add("hidden", "dismissed");
    ui.titleOverlay.classList.remove("hidden");
  });
  if (ui.btnStart) ui.btnStart.addEventListener("click", () => startLevel(1));
  if (ui.btnSelectLevel) ui.btnSelectLevel.addEventListener("click", () => { renderLevelSelect(); ui.levelsOverlay.classList.remove("hidden"); });
  if (ui.btnLevelsBack) ui.btnLevelsBack.addEventListener("click", () => ui.levelsOverlay.classList.add("hidden"));
  if (ui.btnHowto) ui.btnHowto.addEventListener("click", () => ui.howtoOverlay.classList.remove("hidden"));
  if (ui.btnHowtoBack) ui.btnHowtoBack.addEventListener("click", () => ui.howtoOverlay.classList.add("hidden"));
  if (ui.btnHowtoTutorial) ui.btnHowtoTutorial.addEventListener("click", () => {
    ui.howtoOverlay.classList.add("hidden");
    tutorialShown = false;
    startLevel(1);
  });
  if (ui.btnSettings) ui.btnSettings.addEventListener("click", () => ui.settingsOverlay.classList.remove("hidden"));
  if (ui.btnSettingsBack) ui.btnSettingsBack.addEventListener("click", () => ui.settingsOverlay.classList.add("hidden"));
  if (ui.btnExitGame) ui.btnExitGame.addEventListener("click", () => { window.close(); showToast("STANDBY", "You may close this browser tab safely.", "info", 3); });
  if (ui.setSfx) ui.setSfx.addEventListener("click", () => {
    const m = Audio.toggleMute();
    ui.setSfx.textContent = m ? "OFF" : "ON";
    ui.btnAudio.textContent = m ? "SFX OFF" : "SFX ON";
  });
  if (ui.setShake) ui.setShake.addEventListener("click", () => {
    screenShakeEnabled = !screenShakeEnabled;
    if (!screenShakeEnabled && state) state.shake = 0;
    ui.setShake.textContent = screenShakeEnabled ? "ON" : "OFF";
    if (ui.btnShake) ui.btnShake.textContent = screenShakeEnabled ? "SHAKE ON" : "SHAKE OFF";
  });
  if (ui.setFullscreen) ui.setFullscreen.addEventListener("click", () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  });
  if (ui.btnPauseHowto) ui.btnPauseHowto.addEventListener("click", () => ui.howtoOverlay.classList.remove("hidden"));
  if (ui.btnPauseSettings) ui.btnPauseSettings.addEventListener("click", () => ui.settingsOverlay.classList.remove("hidden"));
  if (ui.btnPause) ui.btnPause.addEventListener("click", togglePause);
  if (ui.btnHudHome) ui.btnHudHome.addEventListener("click", goToHomepage);
  if (ui.btnPauseHome) ui.btnPauseHome.addEventListener("click", goToHomepage);
  if (ui.btnShake) ui.btnShake.addEventListener("click", () => {
    screenShakeEnabled = !screenShakeEnabled;
    if (!screenShakeEnabled && state) state.shake = 0;
    ui.btnShake.textContent = screenShakeEnabled ? "SHAKE ON" : "SHAKE OFF";
  });
  if (ui.btnCloseTutorial) ui.btnCloseTutorial.addEventListener("click", () => {
    ui.tutorialOverlay.classList.add("hidden");
  });
  if (ui.btnResume) ui.btnResume.addEventListener("click", togglePause);
  if (ui.btnPauseRestart) ui.btnPauseRestart.addEventListener("click", restartGame);
  if (ui.btnPauseMenu) ui.btnPauseMenu.addEventListener("click", goToMainMenu);
  if (ui.btnRestart) ui.btnRestart.addEventListener("click", restartGame);
  if (ui.btnReplay) ui.btnReplay.addEventListener("click", restartGame);
  if (ui.btnVicMenu) ui.btnVicMenu.addEventListener("click", goToMainMenu);
  if (ui.btnFailRestart) ui.btnFailRestart.addEventListener("click", restartGame);
  if (ui.btnFailMenu) ui.btnFailMenu.addEventListener("click", goToMainMenu);
  if (ui.btnAudio) ui.btnAudio.addEventListener("click", () => {
    const m = Audio.toggleMute();
    ui.btnAudio.textContent = m ? "SFX OFF" : "SFX ON";
  });
  if (ui.btnHint) ui.btnHint.addEventListener("click", () => ui.guideOverlay.classList.toggle("hidden"));
  if (ui.btnCloseGuide) ui.btnCloseGuide.addEventListener("click", () => ui.guideOverlay.classList.add("hidden"));
  if (ui.btnNextInfo) ui.btnNextInfo.addEventListener("click", () => {
    if (currentLevelId < 5) startLevel(currentLevelId + 1);
    else goToMainMenu();
  });

  window.__COBALT_DEBUG__ = {
    getState: () => state,
    getLevel: () => level,
    teleport: (x, y) => { if (state) { state.player.x = x; state.player.y = y; state.moveTarget = null; } }
  };

  resize();
  initLevel(1, false);
  requestAnimationFrame(frame);
})();
