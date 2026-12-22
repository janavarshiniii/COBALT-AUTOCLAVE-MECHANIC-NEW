// Cobalt Autoclave Mechanic — Main Game Controller (Level 1: The Forgotten Mine)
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

  // Cached DOM references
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
    trayCard3: document.getElementById("tray-card-3"),
    trayCard4: document.getElementById("tray-card-4"),
    gaugeBlockC: document.getElementById("gauge-block-c"),
    gaugeBlockD: document.getElementById("gauge-block-d"),
    psiC: document.getElementById("psi-value-c"),
    psiD: document.getElementById("psi-value-d"),
    trays: document.getElementById("hud-trays"),
    right: document.getElementById("hud-right"),
    pressure: document.getElementById("hud-pressure"),
    keyhint: document.getElementById("hud-keyhint"),
    zone: document.getElementById("minimap-zone"),
    psiA: document.getElementById("psi-value-a"),
    psiB: document.getElementById("psi-value-b"),
    statePill: document.getElementById("pressure-state-pill"),
    markerA: document.getElementById("meter-marker-a"),
    markerB: document.getElementById("meter-marker-b"),
    toast: document.getElementById("hud-toast"),
    toastTag: document.getElementById("toast-tag"),
    toastBody: document.getElementById("toast-body"),
    titleOverlay: document.getElementById("overlay-title"),
    guideOverlay: document.getElementById("overlay-guide"),
    victoryOverlay: document.getElementById("overlay-victory"),
    failOverlay: document.getElementById("overlay-fail"),
    btnStart: document.getElementById("btn-start"),
    btnStartL2: document.getElementById("btn-start-l2"),
    btnStartL3: document.getElementById("btn-start-l3"),
    btnAudio: document.getElementById("btn-audio"),
    btnHint: document.getElementById("btn-hint"),
    btnRestart: document.getElementById("btn-restart"),
    btnCloseGuide: document.getElementById("btn-close-guide"),
    btnReplay: document.getElementById("btn-replay"),
    btnNextInfo: document.getElementById("btn-next-info"),
    btnFailRestart: document.getElementById("btn-fail-restart"),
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

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Keep crisp generous landscape framing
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
        if(state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
};

// Toggle Level 2 specific HUD elements cleanly
const isL2 = levelNum === 2;
document.querySelector(".level-badge").textContent = isL2 ? "SECTOR 02" : "SECTOR 01";
document.querySelector(".level-title").textContent = level.name;
ui.trayCard3.classList.toggle("hidden", !isL2);
ui.gaugeBlockC.classList.toggle("hidden", !isL2);
ui.energy.classList.toggle("hidden", !isL2);
ui.combo.classList.toggle("hidden", !isL2);
ui.tremorBanner.classList.add("hidden");

camera.x = state.player.x + 140;
camera.y = state.player.y - 120;
lastSeqKey = "";
particles.reset();
particles.seedAmbientMotes(level.worldW, level.worldH, 80);

ui.victoryOverlay.classList.add("hidden");
ui.failOverlay.classList.add("hidden");
ui.guideOverlay.classList.add("hidden");

setHudVisible(startImmediately);
if (startImmediately) {
  ui.titleOverlay.classList.add("hidden");
  showToast(
    "SECTOR 01 ONLINE",
    "Flip Power Relay S1 & Node Interconnect S2 to energize the twin cobalt-alloy autoclave system.",
    "info",
    5.5
  );
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
} else {
  ui.titleOverlay.classList.remove("hidden");
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}

syncHud();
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

function startGame() {
  Audio.ensureContext();
  Audio.playSwitch(true);
  state.mode = "playing";
  ui.titleOverlay.classList.add("hidden");
  setHudVisible(true);
  showToast(
    "MISSION INITIATED",
    "Explore the mine: flip S1 (West Relay) & S2 (Autoclave Interconnect), then run the valve sequences.",
    "info",
    5.5
  );
  syncHud();
}

function restartGame() {
  Audio.ensureContext();
  Audio.playSwitch(false);
  initLevel(1, true);
  initLevel(currentLevelId, true);
}

// Geometry collision helper: circle vs array of AABBs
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
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    } else {
      // Fallback push out toward nearest edge
      const left = Math.abs(p.x - rect.x);
      const right = Math.abs(rect.x + rect.w - p.x);
      const top = Math.abs(p.y - rect.y);
      const bottom = Math.abs(rect.y + rect.h - p.y);
      const m = Math.min(left, right, top, bottom);
      if (m === left) p.x = rect.x - p.r;
      else if (m === right) p.x = rect.x + rect.w + p.r;
      else if (m === top) p.y = rect.y - p.r;
      else p.y = rect.y + rect.h + p.r;
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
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
          if (state.machines.length === 3) {
            Renderer.renderGauge(
              gaugeCtxC,
              gaugeCanvasC.width,
              gaugeCanvasC.height,
              state.pressureC,
              level.safeMin,
              level.safeMax,
              level.warnMax,
              level.maxPsi,
              "#2dd4bf"
            );
          }
        }
        if (state.machines.length === 3) {
          Renderer.renderGauge(
            gaugeCtxC,
            gaugeCanvasC.width,
            gaugeCanvasC.height,
            state.pressureC,
            level.safeMin,
            level.safeMax,
            level.warnMax,
            level.maxPsi,
            "#2dd4bf"
          );
        }
      }
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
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
        if (state.machines.length === 3) {
          Renderer.renderGauge(
            gaugeCtxC,
            gaugeCanvasC.width,
            gaugeCanvasC.height,
            state.pressureC,
            level.safeMin,
            level.safeMax,
            level.warnMax,
            level.maxPsi,
            "#2dd4bf"
          );
        }
      }
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  if (!state.exitDoor.unlocked || state.exitDoor.openProgress < 0.72) {
    resolveCircleRect(p, state.exitDoor);
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  p.x = Math.max(96, Math.min(level.worldW - 24, p.x));
  p.y = Math.max(106, Math.min(level.worldH - 106, p.y));
}

function getInteractables() {
  return [...state.switches, ...state.valves, ...state.objects, state.exitDoor];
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
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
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
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  return null;
}

// Compute exact next required entity ID for dynamic guidance
function getNextObjectiveInfo() {
  if (state.exitDoor.unlocked) {
    return { targetId: "exit_door", text: "All trays sterilized! Exit through the East Blast Door", tray: null };
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  const tray = state.trays[state.activeTrayIndex];
  if (!tray) {
    return { targetId: "exit_door", text: "Proceed to the Sector 02 Blast Door", tray: null };
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }

  // Check required switches first
  for (let i = 0; i < tray.requiresSwitch.length; i++) {
    const sid = tray.requiresSwitch[i];
    const sw = state.switches.find((s) => s.id === sid);
    if (sw && !sw.on) {
      return {
        targetId: sw.id,
        text: `Flip ${sw.code} (${sw.label}) to prepare ${tray.code}`,
        tray
      };
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    };
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}

if (tray.status === "sterilizing") {
  return {
    targetId: null,
    text: `Sterilizing ${tray.code} (${Math.round(tray.progress * 100)}%) — Hold pressure in 45–75 PSI`,
    tray
  };
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
};
if (state.machines.length === 3) {
  Renderer.renderGauge(
    gaugeCtxC,
    gaugeCanvasC.width,
    gaugeCanvasC.height,
    state.pressureC,
    level.safeMin,
    level.safeMax,
    level.warnMax,
    level.maxPsi,
    "#2dd4bf"
  );
}
    }

if (tray.seqIndex < tray.sequence.length) {
  const vid = tray.sequence[tray.seqIndex];
  const v = state.valves.find((vl) => vl.id === vid);
  return {
    targetId: vid,
    text: `${tray.code}: Activate ${v.code} (${v.label})`,
    tray
  };
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
};
if (state.machines.length === 3) {
  Renderer.renderGauge(
    gaugeCtxC,
    gaugeCanvasC.width,
    gaugeCanvasC.height,
    state.pressureC,
    level.safeMin,
    level.safeMax,
    level.warnMax,
    level.maxPsi,
    "#2dd4bf"
  );
}
    }

// Sequence done, check safe band
const avg = (state.targetA + state.targetB) / 2;
if (avg > level.safeMax) {
  return {
    targetId: "valve_v4",
    text: `Pressure too high! Bleed steam with V4 (−18 PSI) into Safe Band`,
    tray
  };
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
};
if (state.machines.length === 3) {
  Renderer.renderGauge(
    gaugeCtxC,
    gaugeCanvasC.width,
    gaugeCanvasC.height,
    state.pressureC,
    level.safeMin,
    level.safeMax,
    level.warnMax,
    level.maxPsi,
    "#2dd4bf"
  );
}
    }
return {
  targetId: "valve_v1",
  text: `Pressure too low! Boost with V1 (+28 PSI) into Safe Band`,
  tray
      if(state.machines.length === 3) {
  Renderer.renderGauge(
    gaugeCtxC,
    gaugeCanvasC.width,
    gaugeCanvasC.height,
    state.pressureC,
    level.safeMin,
    level.safeMax,
    level.warnMax,
    level.maxPsi,
    "#2dd4bf"
  );
}
    };
  }

function toggleSwitch(sw) {
  if (sw.on) {
    showToast(`${sw.code} ACTIVE`, `${sw.label} is already locked ON.`, "info", 2.4);
    Audio.playSwitch(true);
    return;
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  sw.on = true;
  state.player.interactAnim = 1;
  state.shake = Math.max(state.shake, 0.25);
  Audio.playSwitch(true);
  particles.spawnSparks(sw.x, sw.y, 16, sw.color === "#38bdf8" ? "125, 211, 252" : "251, 191, 36");
  particles.spawnRing(sw.x, sw.y, sw.color, 72, 0.55);
  particles.spawnText(sw.x, sw.y - 34, `${sw.code} ONLINE`, "#6ee7b7", 13);
  showToast(`${sw.code} ENGAGED`, sw.desc, "good", 4);

  // Update Tray status if all its switches are now on
  const tray = state.trays[state.activeTrayIndex];
  if (tray && tray.status === "ready") {
    const ready = tray.requiresSwitch.every((id) => state.switches.find((s) => s.id === id).on);
    if (ready) {
      tray.status = "active";
      showToast(`${tray.code} ARMED`, `Sequence ready: ${tray.sequence.map((id) => id.slice(-2).toUpperCase()).join(" → ")}.`, "info", 4.6);
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  syncHud();
}

function activateValve(v) {
  const tray = state.trays[state.activeTrayIndex];
  const switchesReady =
    tray &&
    tray.requiresSwitch.every((id) => state.switches.find((s) => s.id === id).on);

  v.spinVel = v.deltaPsi >= 0 ? 11 : -11;
  v.lastUsed = elapsed;
  state.player.interactAnim = 1;

  // Warn gently if power relays aren't flipped yet
  if (!state.switches.find((s) => s.id === "switch_s1").on) {
    Audio.playLocked();
    particles.spawnSteamBurst(v.x, v.y, 8, -Math.PI / 2, 1.2, 60);
    particles.spawnText(v.x, v.y - 34, "POWER OFF — FLIP S1", "#fbbf24", 12);
    showToast("LOW POWER", "Main intake offline. Flip West Power Relay S1 & Interconnect S2 first.", "warn", 3.8);
    return;
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }

  if (level.hasEnergy && state.energy < 8) {
    Audio.playLocked();
    particles.spawnText(v.x, v.y - 34, "LOW ENERGY — RECHARGE!", "#f87171", 12);
    showToast("ENERGY DEPLETED", "Visit an Energy Pylon (CELL-W / CELL-E) to recharge your suit!", "crit", 3.8);
    return;
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  if (level.hasEnergy) state.energy = Math.max(0, state.energy - 8);

  // Apply physical pressure change to autoclave nodes!
  const s2On = state.switches.find((s) => s.id === "switch_s2").on;
  const d = v.deltaPsi;
  if (v.targetNode === "A") {
    state.targetA += d;
    state.targetB += s2On ? d : d * 0.4;
    state.targetC += s2On ? d : d * 0.3;
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else if (v.targetNode === "B") {
    state.targetB += d;
    state.targetA += s2On ? d : d * 0.4;
    state.targetC += s2On ? d : d * 0.4;
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else if (v.targetNode === "C") {
    state.targetC += d;
    state.targetA += s2On ? d : d * 0.5;
    state.targetB += s2On ? d : d * 0.5;
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else {
    state.targetA += d;
    state.targetB += d;
    state.targetC += d;
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }

  state.targetA = Math.max(12, Math.min(118, state.targetA));
  state.targetB = Math.max(12, Math.min(118, state.targetB));
  state.targetC = Math.max(12, Math.min(118, state.targetC));

  // Check sequence match for active tray
  let matched = false;
  if (tray && switchesReady && tray.status !== "sterilizing" && tray.status !== "done") {
    const expected = tray.sequence[tray.seqIndex];
    if (v.id === expected) {
      matched = true;
      tray.seqIndex += 1;
      tray.status = "active";
      particles.spawnRing(v.x, v.y, "#34d399", 78, 0.55);
      particles.spawnText(v.x, v.y - 36, `${v.code} OK (${d > 0 ? "+" : ""}${d} PSI)`, "#34d399", 13);

      // If full sequence matched, trigger sterilization once inside safe band!
      if (tray.seqIndex >= tray.sequence.length) {
        showToast(`${tray.code} LOCKED`, "Sequence verified! Holding pressure inside 45–75 PSI safe band to sterilize.", "good", 4.2);
      }
    } else {
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else {
    const expV = state.valves.find((vl) => vl.id === expected);
    particles.spawnText(v.x, v.y - 36, `TRY ${expV ? expV.code : "?"} (${d > 0 ? "+" : ""}${d})`, "#fbbf24", 12);
    showToast(
      "SEQUENCE MISMATCH",
      `Pressure shifted ${d > 0 ? "+" : ""}${d} PSI. Next required valve for ${tray.code}: ${expV ? `${expV.code} (${expV.label})` : "Balance PSI"}.`,
      "warn",
      4.2
    );
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
} else {
  particles.spawnText(v.x, v.y - 34, `${d > 0 ? "+" : ""}${d} PSI`, d > 0 ? "#7dd3fc" : "#5eead4", 12);
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}

Audio.playValve(matched || !tray || tray.status === "done", d < 0);
state.shake = Math.max(state.shake, d < 0 ? 0.28 : 0.22);
particles.spawnSteamBurst(v.x, v.y, d < 0 ? 22 : 14, -Math.PI / 2, 1.35, d < 0 ? 115 : 88);
syncHud();
  }

function interactObject(obj) {
  state.player.interactAnim = 1;

  if (obj.type === "charger") {
    if (obj.cooldown > 0) {
      showToast("RECHARGING", "Induction pylon recharging...", "info", 2);
      return;
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    obj.cooldown = 6.0;
    state.energy = Math.min(100, state.energy + 45);
    Audio.playCrystal();
    particles.spawnRing(obj.x, obj.y, "#38bdf8", 76, 0.55);
    particles.spawnText(obj.x, obj.y - 36, "+45% ENERGY", "#7dd3fc", 13);
    showToast(obj.toastTag, obj.toastMsg, "good", 3.2);
    return;
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }

  if (obj.type === "relief") {
    if (obj.cooldown > 0) {
      showToast("COOLING", "Emergency relief valve recharging...", "info", 2);
      return;
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    obj.cooldown = 3.0;
    state.targetA = Math.max(20, state.targetA - 20);
    state.targetB = Math.max(20, state.targetB - 20);
    state.targetC = Math.max(20, state.targetC - 20);
    Audio.playSteam(0.95, 0.3);
    particles.spawnSteamBurst(obj.x, obj.y, 26, -Math.PI / 2, 1.6, 130);
    particles.spawnText(obj.x, obj.y - 36, "−20 PSI VENTED", "#5eead4", 13);
    state.shake = Math.max(state.shake, 0.32);
    showToast(obj.toastTag, obj.toastMsg, "good", 3.5);
    return;
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }

  const firstTime = !obj.interacted;
  obj.interacted = true;

  if (obj.type === "crystal") {
    Audio.playCrystal();
    particles.spawnCrystalGlint(obj.x, obj.y, 18);
    particles.spawnRing(obj.x, obj.y, "#34d399", 80, 0.7);
    particles.spawnText(obj.x, obj.y - 38, firstTime ? "CRYSTAL SCANNED!" : "RESONATING", "#7dd3fc", 12);
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else if (obj.type === "crate") {
    Audio.playSwitch(true);
    if (firstTime && obj.healAmount) {
      state.player.integrity = Math.min(100, state.player.integrity + obj.healAmount);
      particles.spawnText(obj.x, obj.y - 38, `+${obj.healAmount}% SUIT`, "#34d399", 13);
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    particles.spawnSparks(obj.x, obj.y, 14, "52, 211, 153");
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else if (obj.type === "minecart") {
    Audio.playLocked();
    obj.offsetX = Math.min(68, (obj.offsetX || 0) + 22);
    particles.spawnSteamBurst(obj.x + obj.offsetX, obj.y + 8, 8, Math.PI, 0.9, 45, "148, 163, 184");
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else if (obj.type === "beacon") {
    obj.lit = !obj.lit;
    Audio.playSwitch(obj.lit);
    particles.spawnSparks(obj.x, obj.y, 10, "253, 224, 71");
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else {
    Audio.playCrystal();
    particles.spawnRing(obj.x, obj.y, "#38bdf8", 68, 0.55);
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }

  showToast(obj.toastTag, obj.toastMsg, firstTime ? "good" : "info", 5.2);
  syncHud();
}

function tryInteract(ent) {
  if (!ent || state.mode !== "playing") return;
  if (ent.id === "exit_door") {
    if (state.exitDoor.unlocked) {
      completeLevel();
    } else {
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    } else {
      Audio.playLocked();
      const done = state.trays.filter((t) => t.status === "done").length;
      particles.spawnText(ent.interactX, ent.interactY - 34, `LOCKED (${done}/3)`, "#f87171", 13);
      showToast("BLAST DOOR LOCKED", `Complete all 3 sterilization trays (${done}/3 done) to unseal Sector 02.`, "warn", 4);
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    return;
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  if (ent.deltaPsi !== undefined) activateValve(ent);
  else if (ent.on !== undefined) toggleSwitch(ent);
  else interactObject(ent);
}

function completeLevel() {
  if (state.mode === "victory") return;
  state.mode = "victory";
  Audio.playVictory();
  const scanned = state.objects.filter((o) => o.type !== "relief" && o.interacted).length;
  const totalObjs = state.objects.filter((o) => o.type !== "relief").length;
  ui.vicTime.textContent = formatTime(state.time);
  ui.vicScans.textContent = `${scanned} / ${totalObjs}`;
  ui.vicSuit.textContent = `${Math.round(state.player.integrity)}%`;
  ui.victoryOverlay.classList.remove("hidden");
}

function triggerBlowout() {
  state.blowoutCooldown = 2.6;
  state.shake = 0.95;
  state.player.integrity = Math.max(0, state.player.integrity - 28);
  state.targetA = 54;
  state.targetB = 54;
  state.pressureA = 62;
  state.pressureB = 62;
  Audio.playBlowout();
  particles.spawnSteamBurst(838, 370, 28, -Math.PI / 2, 2.0, 150);
  particles.spawnSteamBurst(1142, 370, 28, -Math.PI / 2, 2.0, 150);
  particles.spawnRing(990, 480, "#ef4444", 190, 0.75, 5);
  particles.spawnText(990, 340, "OVERPRESSURE BLOWOUT! −28% SUIT", "#f87171", 15);
  showToast("EMERGENCY BLOWOUT", "Pressure exceeded 98 PSI! Auto-relief triggered, damaging suit integrity (−28%).", "crit", 5);

  if (state.player.integrity <= 0) {
    state.mode = "fail";
    ui.failOverlay.classList.remove("hidden");
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  syncHud();
}

function syncHud() {
  // Objectives & sequence chips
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
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  });
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}
if (state.machines.length === 3) {
  Renderer.renderGauge(
    gaugeCtxC,
    gaugeCanvasC.width,
    gaugeCanvasC.height,
    state.pressureC,
    level.safeMin,
    level.safeMax,
    level.warnMax,
    level.maxPsi,
    "#2dd4bf"
  );
}
    } else {
  lastSeqKey = "";
  ui.seqStrip.classList.add("hidden");
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}

// Trays progress strip
state.trays.forEach((t, i) => {
  const card = document.getElementById(`tray-card-${i}`);
  const statusEl = document.getElementById(`tray-status-${i}`);
  const fillEl = document.getElementById(`tray-fill-${i}`);
  card.className = "tray-slot";
  if (t.status === "done") {
    card.classList.add("done");
    statusEl.textContent = "STERILE ✓";
    fillEl.style.width = "100%";
  } else if (t.status === "sterilizing") {
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else if (t.status === "sterilizing") {
    card.classList.add("sterilizing");
    statusEl.textContent = `${Math.round(t.progress * 100)}%`;
    fillEl.style.width = `${Math.round(t.progress * 100)}%`;
  } else if (i === state.activeTrayIndex) {
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else if (i === state.activeTrayIndex) {
    card.classList.add("active");
    statusEl.textContent = `${t.seqIndex}/${t.sequence.length} VALVES`;
    fillEl.style.width = `${Math.round((t.seqIndex / t.sequence.length) * 25)}%`;
  } else {
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else {
    statusEl.textContent = "LOCKED";
    fillEl.style.width = "0%";
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
});

// Meta pills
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
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}

ui.timer.textContent = formatTime(state.time);

// Zone indicator on mini-map
const z = level.zones.find(
  (zn) =>
    state.player.x >= zn.x &&
    state.player.x <= zn.x + zn.w &&
    state.player.y >= zn.y &&
    state.player.y <= zn.y + zn.h
);
ui.zone.textContent = z ? z.name : "CAVERN";
  }

function updatePressureHud() {
  const pA = Math.round(state.pressureA);
  const pB = Math.round(state.pressureB);
  const peak = Math.max(state.pressureA, state.pressureB);
  const avg = (state.pressureA + state.pressureB) / 2;

  ui.psiA.textContent = String(pA);
  ui.psiB.textContent = String(pB);

  const setValClass = (el, val) => {
    el.className = "gauge-value";
    if (val > level.warnMax) el.classList.add("crit");
    else if (val > level.safeMax) el.classList.add("warn");
    else if (val >= level.safeMin) el.classList.add("safe");
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  };
  setValClass(ui.psiA, state.pressureA);
  setValClass(ui.psiB, state.pressureB);

  ui.markerA.style.left = `${Math.max(0, Math.min(100, (state.pressureA / level.maxPsi) * 100))}%`;
  ui.markerB.style.left = `${Math.max(0, Math.min(100, (state.pressureB / level.maxPsi) * 100))}%`;

  ui.statePill.className = "band-pill";
  if (peak > level.warnMax) {
    ui.statePill.classList.add("crit");
    ui.statePill.textContent = "CRITICAL • VENT!";
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else if (peak > level.safeMax) {
    ui.statePill.classList.add("warn");
    ui.statePill.textContent = "HIGH CAUTION";
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else if (avg >= level.safeMin && avg <= level.safeMax) {
    ui.statePill.classList.add("safe");
    ui.statePill.textContent = "OPTIMAL SAFE BAND";
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else {
    ui.statePill.textContent = avg < 30 ? "LOW PRESSURE" : "BUILDING STEAM";
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
}

function update(dt) {
  elapsed += dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
  if (state.blowoutCooldown > 0) state.blowoutCooldown = Math.max(0, state.blowoutCooldown - dt);
  if (state.player.interactAnim > 0) state.player.interactAnim = Math.max(0, state.player.interactAnim - dt * 3.8);

  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) ui.toast.classList.add("hidden");
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }

  // Animate switches & valve wheel spin decay
  state.switches.forEach((s) => {
    const target = s.on ? 1 : 0;
    s.anim += (target - s.anim) * Math.min(1, dt * 10);
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  });
  state.valves.forEach((v) => {
    v.angle += v.spinVel * dt;
    v.spinVel *= Math.pow(0.06, dt);
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  });
  state.objects.forEach((o) => {
    if (o.cooldown > 0) o.cooldown = Math.max(0, o.cooldown - dt);
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  });

  // Animate ambient steam vents
  steamTimer -= dt;
  if (steamTimer <= 0) {
    steamTimer = 0.14;
    level.steamVents.forEach((sv) => {
      if (Math.random() < sv.rate) {
        particles.spawnAmbientSteam(sv.x, sv.y, Math.cos(sv.dir) * 20, Math.sin(sv.dir) * 28, 9);
      }
    });
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
});
if (state.machines.length === 3) {
  Renderer.renderGauge(
    gaugeCtxC,
    gaugeCanvasC.width,
    gaugeCanvasC.height,
    state.pressureC,
    level.safeMin,
    level.safeMax,
    level.warnMax,
    level.maxPsi,
    "#2dd4bf"
  );
}
    }

if (state.mode === "playing") {
  state.time += dt;

  // Combo timer decay
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) state.combo = 1;
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }

  // Level 2: Magnetic Ore Tremor Cycle
  if (level.hasTremors) {
    state.tremorCycle = (state.tremorCycle + dt) % 16.0;
    state.tremorWarning = state.tremorCycle >= 8.0 && state.tremorCycle < 11.5;
    state.tremorActive = state.tremorCycle >= 11.5;
    if (state.tremorActive) {
      state.shake = Math.max(state.shake, 0.22);
      ui.tremorBanner.classList.remove("hidden");
      ui.tremorBanner.classList.add("active");
      ui.tremorBanner.textContent = "⚡ MAGNETIC TREMOR ACTIVE!";
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    } else if (state.tremorWarning) {
      ui.tremorBanner.classList.remove("hidden", "active");
      ui.tremorBanner.textContent = "⚠ MAGNETIC TREMOR INBOUND";
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    } else {
      ui.tremorBanner.classList.add("hidden");
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }

  // Level 2: Barrier Phase Cycling (RED -> AMBER -> CYAN -> AMBER)
  if (state.barriers) {
    state.barriers.forEach((b) => {
      const t = ((state.time + b.cycleOffset) % b.period) / b.period;
      if (t < 0.34) b.phase = "RED";
      else if (t < 0.48 || t >= 0.86) b.phase = "AMBER";
      else b.phase = "CYAN";
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    });
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }

  // Level 2: Moving Platforms & Magnetic Ores (disturbed during tremors!)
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
      // Carry player smoothly if standing on platform
      if (state.player.x >= pl.x && state.player.x <= pl.x + pl.w && state.player.y >= pl.y && state.player.y <= pl.y + pl.h) {
        state.player.x += pl.dx;
        state.player.y += pl.dy;
        if (state.machines.length === 3) {
          Renderer.renderGauge(
            gaugeCtxC,
            gaugeCanvasC.width,
            gaugeCanvasC.height,
            state.pressureC,
            level.safeMin,
            level.safeMax,
            level.warnMax,
            level.maxPsi,
            "#2dd4bf"
          );
        }
      }
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    });
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  if (state.magneticOres) {
    state.magneticOres.forEach((ore) => {
      ore.phase += dt * ore.speed * magMult;
      ore.x = ore.baseX + Math.sin(ore.phase) * ore.ampX;
      ore.y = ore.baseY + Math.cos(ore.phase) * ore.ampY;
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    });
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }

  // Movement vector from keyboard
  let ix = 0;
  let iy = 0;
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
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else if (state.moveTarget) {
    const dx = state.moveTarget.x - state.player.x;
    const dy = state.moveTarget.y - state.player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 14) {
      state.player.vx = (dx / dist) * moveSpeed;
      state.player.vy = (dy / dist) * moveSpeed;
    } else {
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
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
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}
if (state.machines.length === 3) {
  Renderer.renderGauge(
    gaugeCtxC,
    gaugeCanvasC.width,
    gaugeCanvasC.height,
    state.pressureC,
    level.safeMin,
    level.safeMax,
    level.warnMax,
    level.maxPsi,
    "#2dd4bf"
  );
}
    } else {
  state.player.vx *= Math.pow(0.001, dt);
  state.player.vy *= Math.pow(0.001, dt);
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}

// Check auto-interact when walking toward clicked entity
if (state.pendingInteract) {
  const pos = getEntityPos(state.pendingInteract);
  const reach = (state.pendingInteract.radius || 50) + 18;
  if (Math.hypot(state.player.x - pos.x, state.player.y - pos.y) <= reach) {
    const target = state.pendingInteract;
    state.pendingInteract = null;
    state.moveTarget = null;
    tryInteract(target);
  }
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}
if (state.machines.length === 3) {
  Renderer.renderGauge(
    gaugeCtxC,
    gaugeCanvasC.width,
    gaugeCanvasC.height,
    state.pressureC,
    level.safeMin,
    level.safeMax,
    level.warnMax,
    level.maxPsi,
    "#2dd4bf"
  );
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
    const onMetal = level.floors.some(
      (f) => state.player.x >= f.x && state.player.x <= f.x + f.w && state.player.y >= f.y && state.player.y <= f.y + f.h
    );
    Audio.playStep(onMetal);
    particles.spawnDust(state.player.x, state.player.y);
  }
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}
if (state.machines.length === 3) {
  Renderer.renderGauge(
    gaugeCtxC,
    gaugeCanvasC.width,
    gaugeCanvasC.height,
    state.pressureC,
    level.safeMin,
    level.safeMax,
    level.warnMax,
    level.maxPsi,
    "#2dd4bf"
  );
}
    }

// Smooth dual-node pressure equalization & spring interpolation
const s2On = state.switches.find((s) => s.id === "switch_s2").on;
if (s2On) {
  const avg = (state.targetA + state.targetB) / 2;
  const avg = state.machines.length === 3 ? (state.targetA + state.targetB + state.targetC) / 3 : (state.targetA + state.targetB) / 2;
  state.targetA += (avg - state.targetA) * dt * 0.65;
  state.targetB += (avg - state.targetB) * dt * 0.65;
  state.targetC += (avg - state.targetC) * dt * 0.65;
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}

state.pressureA += (state.targetA - state.pressureA) * Math.min(1, dt * 3.8);
state.pressureB += (state.targetB - state.pressureB) * Math.min(1, dt * 3.8);
state.pressureC += (state.targetC - state.pressureC) * Math.min(1, dt * 3.8);
if (state.machines.length === 3) ui.psiC.textContent = String(Math.round(state.pressureC));

// Overpressure warning & emergency blowout check
const peak = Math.max(state.pressureA, state.pressureB);
if (peak > level.safeMax) {
  warnBeepTimer -= dt;
  if (warnBeepTimer <= 0) {
    warnBeepTimer = peak > level.warnMax ? 0.55 : 1.25;
    Audio.playWarning(peak > level.warnMax);
  }
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}
if (state.machines.length === 3) {
  Renderer.renderGauge(
    gaugeCtxC,
    gaugeCanvasC.width,
    gaugeCanvasC.height,
    state.pressureC,
    level.safeMin,
    level.safeMax,
    level.warnMax,
    level.maxPsi,
    "#2dd4bf"
  );
}
    }
if (peak >= level.critMax && state.blowoutCooldown <= 0) {
  triggerBlowout();
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}

// Active Tray Sterilization Logic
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
      particles.spawnAmbientSteam(838, 360, 0, -45, 14, "167, 243, 208");
      particles.spawnAmbientSteam(1142, 360, 0, -45, 14, "167, 243, 208");
    }
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  if (tray.progress >= 1) {
    tray.status = "done";
    Audio.playSterilizeComplete(state.activeTrayIndex);
    state.shake = Math.max(state.shake, 0.48);
    particles.spawnRing(838, 480, "#10b981", 155, 0.85, 4);
    particles.spawnRing(1142, 480, "#10b981", 155, 0.85, 4);
    particles.spawnSteamBurst(990, 390, 24, -Math.PI / 2, 1.5, 120, "167, 243, 208");
    particles.spawnText(990, 325, `${tray.code} STERILIZED!`, "#34d399", 16);

    // Controlled bleed down between trays
    // Controlled bleed down between trays + Combo Bonus!
    state.targetA = tray.postCooldownPsi;
    state.targetB = tray.postCooldownPsi;
    state.targetC = tray.postCooldownPsi;
    if (level.hasEnergy) {
      if (state.comboTimer > 0) state.combo = Math.min(4, state.combo + 1);
      state.comboTimer = 24;
      state.energy = Math.min(100, state.energy + 15);
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    state.activeTrayIndex += 1;

    if (state.activeTrayIndex >= state.trays.length) {
      state.exitDoor.unlocked = true;
      Audio.playDoorOpen();
      particles.spawnSteamBurst(state.exitDoor.x - 10, 580, 30, Math.PI, 1.4, 140, "167, 243, 208");
      showToast(
        "EXIT UNSEALED!",
        "All 3 trays sterilized! The Eastern Blast Door is sliding open — proceed to extraction!",
        "good",
        6.5
      );
    } else {
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    } else {
      const nextTray = state.trays[state.activeTrayIndex];
      nextTray.status = "ready";
      const swReq = nextTray.requiresSwitch.length ? "Flip S3 first, then " : "";
      showToast(
        `${tray.code} COMPLETE`,
        `Depressurized to ${tray.postCooldownPsi} PSI. Next: ${swReq}activate ${nextTray.code} sequence.`,
        "good",
        5.5
      );
    }
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  syncHud();
}
        }
if (state.machines.length === 3) {
  Renderer.renderGauge(
    gaugeCtxC,
    gaugeCanvasC.width,
    gaugeCanvasC.height,
    state.pressureC,
    level.safeMin,
    level.safeMax,
    level.warnMax,
    level.maxPsi,
    "#2dd4bf"
  );
}
    }
if (state.machines.length === 3) {
  Renderer.renderGauge(
    gaugeCtxC,
    gaugeCanvasC.width,
    gaugeCanvasC.height,
    state.pressureC,
    level.safeMin,
    level.safeMax,
    level.warnMax,
    level.maxPsi,
    "#2dd4bf"
  );
}
    }
if (state.machines.length === 3) {
  Renderer.renderGauge(
    gaugeCtxC,
    gaugeCanvasC.width,
    gaugeCanvasC.height,
    state.pressureC,
    level.safeMin,
    level.safeMax,
    level.warnMax,
    level.maxPsi,
    "#2dd4bf"
  );
}
    }

// Slide exit door smoothly open once unlocked
if (state.exitDoor.unlocked && state.exitDoor.openProgress < 1) {
  state.exitDoor.openProgress = Math.min(1, state.exitDoor.openProgress + dt * 0.65);
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}

// Stepping into open blast doorway completes level automatically!
if (
  state.exitDoor.unlocked &&
  state.exitDoor.openProgress > 0.6 &&
  state.player.x > state.exitDoor.x - 12 &&
  state.player.y > state.exitDoor.y + 10 &&
  state.player.y < state.exitDoor.y + state.exitDoor.h - 10
) {
  completeLevel();
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}
if (state.machines.length === 3) {
  Renderer.renderGauge(
    gaugeCtxC,
    gaugeCanvasC.width,
    gaugeCanvasC.height,
    state.pressureC,
    level.safeMin,
    level.safeMax,
    level.warnMax,
    level.maxPsi,
    "#2dd4bf"
  );
}
    }

// Smooth camera tracking clamped neatly inside world boundaries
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

// Convert mouse cursor to world coordinates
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

  Renderer.renderWorld(
    ctx,
    viewW,
    viewH,
    state,
    level,
    textures,
    particles,
    camera,
    elapsed,
    hintInfo.targetId,
    hovered,
    nearest
  );

  if (state.mode === "playing") {
    Renderer.renderMinimap(
      minimapCtx,
      minimapCanvas.width,
      minimapCanvas.height,
      state,
      level,
      hintInfo.targetId,
      elapsed,
      camera,
      viewW,
      viewH
    );
    Renderer.renderGauge(
      gaugeCtxA,
      gaugeCanvasA.width,
      gaugeCanvasA.height,
      state.pressureA,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#38bdf8"
    );
    Renderer.renderGauge(
      gaugeCtxB,
      gaugeCanvasB.width,
      gaugeCanvasB.height,
      state.pressureB,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#a78bfa"
    );
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }

  requestAnimationFrame(frame);
}

// Event bindings
window.addEventListener("resize", resize);

window.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
    e.preventDefault();
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  keys[e.code] = true;

  if (e.code === "KeyM") {
    const m = Audio.toggleMute();
    ui.btnAudio.textContent = m ? "SFX OFF" : "SFX ON";
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  if (e.code === "KeyR" && state && state.mode !== "title") {
    restartGame();
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  if (e.code === "KeyH" || e.code === "Tab") {
    e.preventDefault();
    if (state && state.mode === "playing") {
      ui.guideOverlay.classList.toggle("hidden");
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  if (e.code === "Escape") {
    ui.guideOverlay.classList.add("hidden");
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
  if ((e.code === "KeyE" || e.code === "Space" || e.code === "Enter") && state && state.mode === "playing") {
    if (!ui.guideOverlay.classList.contains("hidden")) return;
    const near = findNearestInteractable();
    if (near) tryInteract(near);
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  pointer.screenX = e.clientX - rect.left;
  pointer.screenY = e.clientY - rect.top;
  pointer.active = true;
});

canvas.addEventListener("mouseleave", () => {
  pointer.active = false;
});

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
    if (dist <= reach) {
      tryInteract(hit);
    } else {
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    } else {
      state.moveTarget = { x: pos.x, y: pos.y };
      state.pendingInteract = hit;
      if (state.machines.length >= 3) {
        Renderer.renderGauge(
          gaugeCtxC,
          gaugeCanvasC.width,
          gaugeCanvasC.height,
          state.pressureC,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#2dd4bf"
        );
      }
      if (state.machines.length === 4) {
        Renderer.renderGauge(
          gaugeCtxD,
          gaugeCanvasD.width,
          gaugeCanvasD.height,
          state.pressureD,
          level.safeMin,
          level.safeMax,
          level.warnMax,
          level.maxPsi,
          "#f59e0b"
        );
      }
    }
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  } else {
    state.pendingInteract = null;
    state.moveTarget = {
      x: Math.max(96, Math.min(level.worldW - 96, pointer.worldX)),
      y: Math.max(106, Math.min(level.worldH - 106, pointer.worldY))
    };
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  };
  if (state.machines.length === 3) {
    Renderer.renderGauge(
      gaugeCtxC,
      gaugeCanvasC.width,
      gaugeCanvasC.height,
      state.pressureC,
      level.safeMin,
      level.safeMax,
      level.warnMax,
      level.maxPsi,
      "#2dd4bf"
    );
  }
}
  });

ui.btnStart.addEventListener("click", startGame);
if (ui.btnStartL2) {
  ui.btnStartL2.addEventListener("click", () => {
    Audio.ensureContext();
    Audio.playSwitch(true);
    initLevel(2, true);
  });
}
ui.btnRestart.addEventListener("click", restartGame);
ui.btnReplay.addEventListener("click", restartGame);
ui.btnFailRestart.addEventListener("click", restartGame);
ui.btnAudio.addEventListener("click", () => {
  const m = Audio.toggleMute();
  ui.btnAudio.textContent = m ? "SFX OFF" : "SFX ON";
});
ui.btnHint.addEventListener("click", () => {
  ui.guideOverlay.classList.toggle("hidden");
});
ui.btnCloseGuide.addEventListener("click", () => {
  ui.guideOverlay.classList.add("hidden");
});
ui.btnNextInfo.addEventListener("click", () => {
  showToast("ROADMAP • PHASE 2", "Level 2: Faultline Shaft will be unlocked in Phase 2!", "info", 4.5);
  if (currentLevelId === 1) {
    initLevel(2, true);
  } else {
    showToast("ROADMAP • PHASE 3", "Level 3: Cryo Condenser will be unlocked in Phase 3!", "info", 4.5);
  }
});

// Expose light debug handle for automated verification checks
window.__COBALT_DEBUG__ = {
  getState: () => state,
  getLevel: () => level,
  teleport: (x, y) => {
    if (state) { state.player.x = x; state.player.y = y; state.moveTarget = null; }
    if (state.machines.length === 3) {
      Renderer.renderGauge(
        gaugeCtxC,
        gaugeCanvasC.width,
        gaugeCanvasC.height,
        state.pressureC,
        level.safeMin,
        level.safeMax,
        level.warnMax,
        level.maxPsi,
        "#2dd4bf"
      );
    }
  }
};

// Boot!
resize();
initLevel(1, false);
requestAnimationFrame(frame);
}) ();
