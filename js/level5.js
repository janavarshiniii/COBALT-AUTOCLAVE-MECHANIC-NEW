// Level 5 (FINAL LEVEL): THE COBALT CORE — Climax of Cobalt Autoclave Mechanic
window.CobaltGame = window.CobaltGame || {};
window.CobaltGame.Levels = window.CobaltGame.Levels || {};

window.CobaltGame.Levels[5] = function createLevel5() {
  const WORLD_W = 2800;
  const WORLD_H = 1500;

  const walls = [
    { x: 0, y: 0, w: WORLD_W, h: 96, kind: "bulkhead" },
    { x: 0, y: WORLD_H - 96, w: WORLD_W, h: 96, kind: "bulkhead" },
    { x: 0, y: 0, w: 86, h: WORLD_H, kind: "bulkhead" },
    { x: WORLD_W - 86, y: 0, w: 86, h: WORLD_H, kind: "bulkhead" },

    { x: 620, y: 96, w: 68, h: 310, kind: "rock" },
    { x: 620, y: 1094, w: 68, h: 310, kind: "rock" },
    { x: 2040, y: 96, w: 68, h: 310, kind: "rock" },
    { x: 2040, y: 1094, w: 68, h: 310, kind: "rock" },

    { x: 2520, y: 96, w: 194, h: 494, kind: "bulkhead" },
    { x: 2520, y: 910, w: 194, h: 494, kind: "bulkhead" }
  ];

  // Five interconnected autoclave nodes surrounding the Giant Cobalt Core
  const machines = [
    { id: "nodeA", name: "NODE A", subtitle: "CORE INTAKE", x: 920, y: 360, w: 150, h: 200, color: "#38bdf8" },
    { id: "nodeB", name: "NODE B", subtitle: "FLUX MIXER", x: 1260, y: 260, w: 150, h: 200, color: "#a78bfa" },
    { id: "nodeC", name: "NODE C", subtitle: "MAG-CHAMBER", x: 1600, y: 360, w: 150, h: 200, color: "#2dd4bf" },
    { id: "nodeD", name: "NODE D", subtitle: "CRYO DAMPER", x: 1040, y: 940, w: 150, h: 200, color: "#f59e0b" },
    { id: "nodeE", name: "NODE E", subtitle: "CORE LOCK", x: 1480, y: 940, w: 150, h: 200, color: "#10b981" }
  ];

  const reactorCore = { x: 1335, y: 750, r: 112 };

  const floors = [
    { x: 118, y: 520, w: 460, h: 460, type: "steel", label: "CORE ENTRY" },
    { x: 720, y: 200, w: 1260, h: 1100, type: "steel", label: "THE COBALT CORE CHAMBER" },
    { x: 2140, y: 420, w: 340, h: 660, type: "grating", label: "ESCAPE CONDUIT" },
    { x: 2490, y: 590, w: 180, h: 320, type: "steel", label: "SURFACE LIFT" }
  ];

  const zones = [
    { name: "CORE ENTRY", x: 0, y: 0, w: 620, h: 1500 },
    { name: "COBALT CORE", x: 620, y: 0, w: 1420, h: 1500 },
    { name: "ESCAPE CONDUIT", x: 2040, y: 0, w: 480, h: 1500 },
    { name: "SURFACE LIFT", x: 2520, y: 0, w: 280, h: 1500 }
  ];

  const pipes = [
    { id: "p5_a", valveId: "valve_v1", color: "#38bdf8", thickness: 18, points: [[780, 460], [920, 460]] },
    { id: "p5_b", valveId: "valve_v2", color: "#a78bfa", thickness: 18, points: [[1335, 170], [1335, 260]] },
    { id: "p5_c", valveId: "valve_v3", color: "#2dd4bf", thickness: 18, points: [[1750, 460], [1890, 460]] },
    { id: "p5_d", valveId: "valve_v4", color: "#f59e0b", thickness: 18, points: [[1335, 1140], [1335, 1280]] },
    { id: "p5_exit", exitLink: true, color: "#10b981", thickness: 10, points: [[1750, 750], [2540, 750]] }
  ];

  const switches = [
    { id: "switch_s1", code: "S1", label: "CORE BREAKER", desc: "Energizes Stage 1–2 Autoclave Grid", x: 260, y: 600, color: "#38bdf8", on: false, anim: 0, radius: 46 },
    { id: "switch_s2", code: "S2", label: "PENTA-NODE LINK", desc: "Equalizes all 5 Cobalt Nodes", x: 1335, y: 580, color: "#fbbf24", on: false, anim: 0, radius: 48 },
    { id: "switch_s3", code: "S3", label: "COBALT CORE IGNITION", desc: "Final Stabilization Override", x: 2260, y: 750, color: "#10b981", on: false, anim: 0, radius: 50 }
  ];

  const valves = [
    { id: "valve_v1", code: "V1", label: "CORE INTAKE", deltaPsi: 26, color: "#38bdf8", x: 780, y: 460, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "A" },
    { id: "valve_v2", code: "V2", label: "FLUX SURGE", deltaPsi: 22, color: "#a78bfa", x: 1335, y: 170, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "B" },
    { id: "valve_v3", code: "V3", label: "MAG EQUALIZER", deltaPsi: 14, color: "#2dd4bf", x: 1890, y: 460, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "C" },
    { id: "valve_v4", code: "V4", label: "CORE BLEED VENT", deltaPsi: -20, color: "#f59e0b", x: 1335, y: 1280, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "VENT" }
  ];

  // 5-Stage Final Reactor Challenge
  const trays = [
    { id: "tray_1", code: "STAGE 01", name: "Penta-Node Sync", node: "A", requiresSwitch: ["switch_s1", "switch_s2"], sequence: ["valve_v1", "valve_v3"], postCooldownPsi: 38, duration: 2.6, progress: 0, status: "ready", seqIndex: 0 },
    { id: "tray_2", code: "STAGE 02", name: "Barrier Balance", node: "B", requiresSwitch: [], sequence: ["valve_v2", "valve_v3", "valve_v4"], postCooldownPsi: 36, duration: 2.8, progress: 0, status: "locked", seqIndex: 0 },
    { id: "tray_3", code: "STAGE 03", name: "Mag Distribution", node: "C", requiresSwitch: [], sequence: ["valve_v1", "valve_v2", "valve_v4"], postCooldownPsi: 34, duration: 3.0, progress: 0, status: "locked", seqIndex: 0 },
    { id: "tray_4", code: "STAGE 04", name: "Emergency Control", node: "D", requiresSwitch: [], sequence: ["valve_v2", "valve_v1", "valve_v4", "valve_v3"], postCooldownPsi: 38, duration: 3.2, progress: 0, status: "locked", seqIndex: 0 },
    { id: "tray_5", code: "STAGE 05", name: "Cobalt Core Lock", node: "ALL", requiresSwitch: ["switch_s3"], sequence: ["valve_v1", "valve_v2", "valve_v4", "valve_v3"], postCooldownPsi: 55, duration: 3.5, progress: 0, status: "locked", seqIndex: 0 }
  ];

  const barriers = [
    { id: "bar5_w", x: 632, y: 420, w: 48, h: 180, cycleOffset: 0, period: 9.0, label: "WEST GATE" },
    { id: "bar5_e", x: 2052, y: 420, w: 48, h: 180, cycleOffset: 4.5, period: 9.0, label: "EAST GATE" }
  ];

  const platforms = [
    { id: "plat5_1", x: 980, y: 720, w: 130, h: 70, startX: 900, endX: 1120, startY: 720, endY: 720, speed: 0.55, phase: 0 },
    { id: "plat5_2", x: 1580, y: 720, w: 130, h: 70, startX: 1520, endX: 1760, startY: 720, endY: 720, speed: 0.55, phase: 1.5 }
  ];

  const magneticOres = [
    { id: "ore5_1", x: 1150, y: 420, r: 26, baseX: 1150, baseY: 420, ampX: 0, ampY: 60, speed: 1.2, phase: 0 },
    { id: "ore5_2", x: 1520, y: 420, r: 26, baseX: 1520, baseY: 420, ampX: 0, ampY: 60, speed: 1.2, phase: 1.6 }
  ];

  const exitDoor = {
    id: "exit_door",
    label: "SURFACE ESCAPE LIFT",
    x: 2620,
    y: 590,
    w: 56,
    h: 320,
    openProgress: 0,
    unlocked: false,
    interactX: 2575,
    interactY: 750,
    radius: 76
  };

  const objects = [
    { id: "obj_charger_5a", type: "charger", code: "CELL-W", label: "CORE PYLON WEST", x: 320, y: 840, repeatable: true, cooldown: 0, interacted: false, radius: 54, toastTag: "SUIT RECHARGED", toastMsg: "Restored +45% Suit Energy." },
    { id: "obj_charger_5b", type: "charger", code: "CELL-E", label: "CORE PYLON EAST", x: 2220, y: 540, repeatable: true, cooldown: 0, interacted: false, radius: 54, toastTag: "SUIT RECHARGED", toastMsg: "Restored +45% Suit Energy." },
    { id: "obj_relief_5", type: "relief", code: "VENT", label: "CORE RELIEF LEVER", x: 1335, y: 920, repeatable: true, cooldown: 0, interacted: false, radius: 54, toastTag: "CORE VENTED", toastMsg: "Dumped −20 PSI from all five nodes." },
    { id: "obj_crys_5a", type: "crystal", code: "CORE-1", label: "FLOATING COBALT CRYSTAL", x: 240, y: 240, interacted: false, radius: 54, toastTag: "CRYSTAL COLLECTED", toastMsg: "Harvested pure Cobalt Core Crystal (1/2)!" },
    { id: "obj_crys_5b", type: "crystal", code: "CORE-2", label: "FLOATING COBALT CRYSTAL", x: 2340, y: 1180, interacted: false, radius: 54, toastTag: "CRYSTAL COLLECTED", toastMsg: "Harvested pure Cobalt Core Crystal (2/2)!" }
  ];

  const decorCrystals = [
    { x: 140, y: 160, scale: 1.2, rot: 0.2 },
    { x: 2360, y: 160, scale: 1.2, rot: -0.2 },
    { x: 1335, y: 1380, scale: 1.25, rot: 0.1 }
  ];

  const lamps = [
    { x: 1335, y: 750, r: 480, color: "56, 189, 248", intensity: 0.4, flicker: 0.08 },
    { x: 300, y: 750, r: 260, color: "56, 189, 248", intensity: 0.3, flicker: 0.06 },
    { x: 2260, y: 750, r: 260, color: "16, 185, 129", intensity: 0.32, flicker: 0.06 }
  ];

  const fans = [{ x: 1120, y: 750, r: 34, speed: 4.2 }, { x: 1550, y: 750, r: 34, speed: -4.2 }];
  const rails = { x1: 120, x2: 520, y: 1340 };
  const rocks = [{ x: 460, y: 700, r: 16 }];
  const steamVents = [{ x: 1160, y: 620, dir: -Math.PI / 2, rate: 0.35 }, { x: 1510, y: 620, dir: -Math.PI / 2, rate: 0.35 }];
  const puddles = [{ x: 460, y: 580, rx: 38, ry: 18 }];
  const decals = [{ x: 300, y: 720, text: "COBALT CORE" }, { x: 2380, y: 750, text: "ESCAPE →" }];

  return {
    id: 5,
    name: "THE COBALT CORE",
    worldW: WORLD_W,
    worldH: WORLD_H,
    spawn: { x: 260, y: 740 },
    safeMin: 45,
    safeMax: 75,
    warnMax: 92,
    critMax: 98,
    maxPsi: 120,
    hasEnergy: true,
    hasTremors: true,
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
    barriers,
    platforms,
    magneticOres,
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
