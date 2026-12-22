// Level 4: REACTOR MELTDOWN — Enormous Unstable Cobalt Reactor Facility
window.CobaltGame = window.CobaltGame || {};
window.CobaltGame.Levels = window.CobaltGame.Levels || {};

window.CobaltGame.Levels[4] = function createLevel4() {
  const WORLD_W = 2640;
  const WORLD_H = 1440;

  const walls = [
    { x: 0, y: 0, w: WORLD_W, h: 96, kind: "bulkhead" },
    { x: 0, y: WORLD_H - 96, w: WORLD_W, h: 96, kind: "bulkhead" },
    { x: 0, y: 0, w: 86, h: WORLD_H, kind: "bulkhead" },
    { x: WORLD_W - 86, y: 0, w: 86, h: WORLD_H, kind: "bulkhead" },

    // Reactor containment bulkheads
    { x: 640, y: 96, w: 64, h: 320, kind: "bulkhead" },
    { x: 640, y: 1024, w: 64, h: 320, kind: "bulkhead" },
    { x: 1920, y: 96, w: 64, h: 320, kind: "bulkhead" },
    { x: 1920, y: 1024, w: 64, h: 320, kind: "bulkhead" },

    // Exit Airlock framing
    { x: 2360, y: 96, w: 194, h: 464, kind: "bulkhead" },
    { x: 2360, y: 880, w: 194, h: 464, kind: "bulkhead" }
  ];

  // Central Glowing Reactor Core + 4 Reactor Section Nodes
  const machines = [
    { id: "nodeA", name: "SEC-NORTH", subtitle: "COOLANT MATRIX", x: 1200, y: 260, w: 160, h: 190, color: "#38bdf8" },
    { id: "nodeB", name: "SEC-WEST", subtitle: "TURBINE COIL", x: 860, y: 620, w: 160, h: 190, color: "#a78bfa" },
    { id: "nodeC", name: "SEC-EAST", subtitle: "FLUX INJECTOR", x: 1540, y: 620, w: 160, h: 190, color: "#2dd4bf" },
    { id: "nodeD", name: "SEC-SOUTH", subtitle: "CORE DAMPER", x: 1200, y: 980, w: 160, h: 190, color: "#f59e0b" }
  ];

  const reactorCore = { x: 1280, y: 720, r: 92 };

  const floors = [
    { x: 118, y: 500, w: 460, h: 440, type: "steel", label: "REACTOR ENTRY" },
    { x: 740, y: 200, w: 1140, h: 1040, type: "steel", label: "CENTRAL COBALT REACTOR" },
    { x: 2010, y: 340, w: 320, h: 760, type: "grating", label: "MAIN CONTROL DECK" },
    { x: 2330, y: 560, w: 180, h: 320, type: "steel", label: "SECTOR 05 LIFT" }
  ];

  const zones = [
    { name: "REACTOR ENTRY", x: 0, y: 0, w: 640, h: 1440 },
    { name: "REACTOR CORE", x: 640, y: 0, w: 1280, h: 1440 },
    { name: "MAIN CONTROL", x: 1920, y: 0, w: 440, h: 1440 },
    { name: "EXIT AIRLOCK", x: 2360, y: 0, w: 280, h: 1440 }
  ];

  const pipes = [
    { id: "p4_n", valveId: "valve_v1", color: "#38bdf8", thickness: 18, points: [[1280, 170], [1280, 260]] },
    { id: "p4_w", valveId: "valve_v2", color: "#a78bfa", thickness: 18, points: [[760, 715], [860, 715]] },
    { id: "p4_e", valveId: "valve_v3", color: "#2dd4bf", thickness: 18, points: [[1700, 715], [1820, 715]] },
    { id: "p4_s", valveId: "valve_v4", color: "#f59e0b", thickness: 18, points: [[1280, 1170], [1280, 1270]] },
    { id: "p4_exit", exitLink: true, color: "#10b981", thickness: 10, points: [[1700, 720], [2380, 720]] }
  ];

  const switches = [
    { id: "switch_s1", code: "G1", label: "BACKUP GENERATOR W", desc: "Restores West Power Grid", x: 260, y: 580, color: "#38bdf8", on: false, anim: 0, radius: 46 },
    { id: "switch_s2", code: "G2", label: "CORE STABILIZER", desc: "Links all 4 reactor sections", x: 1280, y: 530, color: "#fbbf24", on: false, anim: 0, radius: 48 },
    { id: "switch_s3", code: "G3", label: "MAIN CONTROL", desc: "Final Reactor Override", x: 2140, y: 720, color: "#10b981", on: false, anim: 0, radius: 50 }
  ];

  const valves = [
    { id: "valve_v1", code: "V1", label: "NORTH COOLANT", deltaPsi: 24, color: "#38bdf8", x: 1280, y: 170, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "A" },
    { id: "valve_v2", code: "V2", label: "WEST TURBINE", deltaPsi: 22, color: "#a78bfa", x: 760, y: 715, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "B" },
    { id: "valve_v3", code: "V3", label: "EAST INJECTOR", deltaPsi: 16, color: "#2dd4bf", x: 1820, y: 715, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "C" },
    { id: "valve_v4", code: "V4", label: "CORE BLEED VENT", deltaPsi: -22, color: "#f59e0b", x: 1280, y: 1270, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "VENT" }
  ];

  const trays = [
    { id: "tray_1", code: "SEC 01", name: "North Coolant", node: "A", requiresSwitch: ["switch_s1", "switch_s2"], sequence: ["valve_v1", "valve_v3"], postCooldownPsi: 38, duration: 2.5, progress: 0, status: "ready", seqIndex: 0 },
    { id: "tray_2", code: "SEC 02", name: "West Turbine", node: "B", requiresSwitch: [], sequence: ["valve_v2", "valve_v3", "valve_v4"], postCooldownPsi: 36, duration: 2.6, progress: 0, status: "locked", seqIndex: 0 },
    { id: "tray_3", code: "SEC 03", name: "East Injector", node: "C", requiresSwitch: [], sequence: ["valve_v1", "valve_v2", "valve_v4"], postCooldownPsi: 34, duration: 2.8, progress: 0, status: "locked", seqIndex: 0 },
    { id: "tray_4", code: "SEC 04", name: "Main Override", node: "D", requiresSwitch: ["switch_s3"], sequence: ["valve_v1", "valve_v2", "valve_v4", "valve_v3"], postCooldownPsi: 42, duration: 3.0, progress: 0, status: "locked", seqIndex: 0 }
  ];

  const platforms = [
    { id: "plat4_1", x: 960, y: 420, w: 130, h: 70, startX: 920, endX: 1120, startY: 420, endY: 420, speed: 0.55, phase: 0 },
    { id: "plat4_2", x: 1460, y: 950, w: 130, h: 70, startX: 1400, endX: 1620, startY: 950, endY: 950, speed: 0.6, phase: 1.4 }
  ];

  const exitDoor = {
    id: "exit_door",
    label: "SECTOR 05 BLAST DOOR",
    x: 2460,
    y: 560,
    w: 56,
    h: 320,
    openProgress: 0,
    unlocked: false,
    interactX: 2415,
    interactY: 720,
    radius: 76
  };

  const objects = [
    { id: "obj_charger_4a", type: "charger", code: "CELL-1", label: "REACTOR PYLON W", x: 320, y: 780, repeatable: true, cooldown: 0, interacted: false, radius: 54, toastTag: "SUIT RECHARGED", toastMsg: "Restored +45% Suit Energy." },
    { id: "obj_charger_4b", type: "charger", code: "CELL-2", label: "REACTOR PYLON E", x: 2080, y: 500, repeatable: true, cooldown: 0, interacted: false, radius: 54, toastTag: "SUIT RECHARGED", toastMsg: "Restored +45% Suit Energy." },
    { id: "obj_relief_4", type: "relief", code: "VENT", label: "EMERGENCY CORE VENT", x: 1280, y: 880, repeatable: true, cooldown: 0, interacted: false, radius: 54, toastTag: "CORE VENTED", toastMsg: "Dumped −20 PSI & boosted Reactor Stability (+12%)." }
  ];

  const decorCrystals = [
    { x: 140, y: 150, scale: 1.1, rot: 0.2 },
    { x: 2220, y: 160, scale: 1.1, rot: -0.2 },
    { x: 2220, y: 1280, scale: 1.15, rot: 0.3 }
  ];

  const lamps = [
    { x: 1280, y: 720, r: 420, color: "239, 68, 68", intensity: 0.35, flicker: 0.14 },
    { x: 300, y: 700, r: 260, color: "56, 189, 248", intensity: 0.3, flicker: 0.08 },
    { x: 2140, y: 720, r: 260, color: "16, 185, 129", intensity: 0.3, flicker: 0.06 }
  ];

  const fans = [{ x: 1020, y: 720, r: 32, speed: 4.0 }, { x: 1540, y: 720, r: 32, speed: -4.0 }];
  const rails = { x1: 120, x2: 520, y: 1280 };
  const rocks = [{ x: 460, y: 660, r: 16 }];
  const steamVents = [
    { x: 1120, y: 600, dir: -Math.PI / 2, rate: 0.35 },
    { x: 1440, y: 600, dir: -Math.PI / 2, rate: 0.35 }
  ];
  const puddles = [{ x: 460, y: 540, rx: 38, ry: 18 }];
  const decals = [{ x: 300, y: 680, text: "REACTOR 04" }, { x: 2240, y: 720, text: "EXIT →" }];

  return {
    id: 4,
    name: "REACTOR MELTDOWN",
    worldW: WORLD_W,
    worldH: WORLD_H,
    spawn: { x: 260, y: 700 },
    safeMin: 45,
    safeMax: 75,
    warnMax: 92,
    critMax: 98,
    maxPsi: 120,
    hasEnergy: true,
    hasReactor: true,
    reactorCore,
    walls,
    machines,
    floors,
    zones,
    pipes,
    switches,
    valves,
    trays,
    platforms,
    exitDoor,
    objects,
    decorCrystals,
    lamps,
    fans,
    rails,
    rocks,
    steamVents,
    puddles,
    decals
  };
};
