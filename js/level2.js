// Level 2: MAGNETIC CHAOS — Large Underground Cobalt Excavation Chamber
window.CobaltGame = window.CobaltGame || {};
window.CobaltGame.Levels = window.CobaltGame.Levels || {};

window.CobaltGame.Levels[2] = function createLevel2() {
  const WORLD_W = 2240;
  const WORLD_H = 1260;

  // Outer cavern walls + multi-route excavation pillars
  const walls = [
    { x: 0, y: 0, w: WORLD_W, h: 96, kind: "rock" },
    { x: 0, y: WORLD_H - 96, w: WORLD_W, h: 96, kind: "rock" },
    { x: 0, y: 0, w: 86, h: WORLD_H, kind: "rock" },
    { x: WORLD_W - 86, y: 0, w: 86, h: WORLD_H, kind: "rock" },

    // West excavation divider (creates North & South routes)
    { x: 540, y: 96, w: 72, h: 160, kind: "rock" },
    { x: 540, y: 450, w: 72, h: 310, kind: "rock" },
    { x: 540, y: 960, w: 72, h: 204, kind: "rock" },

    // East excavation divider
    { x: 1520, y: 96, w: 72, h: 180, kind: "rock" },
    { x: 1520, y: 480, w: 72, h: 290, kind: "rock" },
    { x: 1520, y: 960, w: 72, h: 204, kind: "rock" },

    // Exit Airlock framing walls
    { x: 1960, y: 96, w: 194, h: 374, kind: "bulkhead" },
    { x: 1960, y: 790, w: 194, h: 374, kind: "bulkhead" }
  ];

  // Three interconnected cobalt-alloy autoclave nodes!
  const machines = [
    { id: "nodeA", name: "NODE A", subtitle: "PRIMARY STERILIZER", x: 760, y: 390, w: 164, h: 240, color: "#38bdf8" },
    { id: "nodeB", name: "NODE B", subtitle: "CONDENSER CORE", x: 1030, y: 390, w: 164, h: 240, color: "#a78bfa" },
    { id: "nodeC", name: "NODE C", subtitle: "MAG-STABILIZER", x: 1300, y: 390, w: 164, h: 240, color: "#2dd4bf" }
  ];

  const floors = [
    { x: 118, y: 500, w: 380, h: 280, type: "grating", label: "EXCAVATION ENTRY" },
    { x: 660, y: 260, w: 830, h: 520, type: "steel", label: "TRI-NODE AUTOCLAVE BAY" },
    { x: 160, y: 150, w: 340, h: 260, type: "grating", label: "NORTH ORE ROUTE" },
    { x: 160, y: 830, w: 340, h: 260, type: "grating", label: "SOUTH CONVEYOR" },
    { x: 1630, y: 160, w: 290, h: 280, type: "grating", label: "EAST HIGH MANIFOLD" },
    { x: 1630, y: 810, w: 290, h: 280, type: "grating", label: "EAST LOW MANIFOLD" },
    { x: 1940, y: 470, w: 160, h: 320, type: "steel", label: "SECTOR 03 LIFT" }
  ];

  const zones = [
    { name: "EXCAVATION ENTRY", x: 0, y: 400, w: 560, h: 460 },
    { name: "NORTH ORE ROUTE", x: 0, y: 0, w: 620, h: 400 },
    { name: "SOUTH CONVEYOR", x: 0, y: 860, w: 620, h: 400 },
    { name: "TRI-NODE BAY", x: 620, y: 0, w: 920, h: 1260 },
    { name: "EAST MANIFOLD", x: 1540, y: 0, w: 420, h: 1260 },
    { name: "EXIT AIRLOCK", x: 1960, y: 0, w: 280, h: 1260 }
  ];

  // Animated steam pipelines
  const pipes = [
    { id: "p_v1", valveId: "valve_v1", color: "#38bdf8", thickness: 18, points: [[340, 230], [700, 230], [700, 430], [768, 430]] },
    { id: "p_v2", valveId: "valve_v2", color: "#f59e0b", thickness: 16, points: [[350, 960], [720, 960], [720, 680], [1112, 680], [1112, 625]] },
    { id: "p_bridge_ab", bridge: true, color: "#38bdf8", thickness: 22, points: [[920, 450], [1034, 450]] },
    { id: "p_bridge_bc", bridge: true, color: "#2dd4bf", thickness: 22, points: [[1190, 450], [1304, 450]] },
    { id: "p_v3", valveId: "valve_v3", color: "#a78bfa", thickness: 18, points: [[1460, 430], [1740, 430], [1740, 270]] },
    { id: "p_v4", valveId: "valve_v4", color: "#2dd4bf", thickness: 16, points: [[1460, 560], [1760, 560], [1760, 930]] },
    { id: "p_exit", exitLink: true, color: "#10b981", thickness: 9, points: [[1464, 600], [1980, 600]] }
  ];

  // Three Node Activation Switches
  const switches = [
    { id: "switch_s1", code: "S1", label: "NODE A BREAKER", desc: "Energizes Node A & North Steam Line", x: 200, y: 580, color: "#38bdf8", on: false, anim: 0, radius: 44 },
    { id: "switch_s2", code: "S2", label: "TRI-NODE EQUALIZER", desc: "Links Node A, B & C steam bridges", x: 1112, y: 300, color: "#fbbf24", on: false, anim: 0, radius: 48 },
    { id: "switch_s3", code: "S3", label: "MAG-STABILIZER LOCK", desc: "Arms Node C for Trays 03 & 04", x: 1760, y: 630, color: "#2dd4bf", on: false, anim: 0, radius: 46 }
  ];

  // Four Steam Valves
  const valves = [
    { id: "valve_v1", code: "V1", label: "NORTH INTAKE", deltaPsi: 28, color: "#38bdf8", x: 340, y: 230, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "A" },
    { id: "valve_v2", code: "V2", label: "SOUTH BYPASS", deltaPsi: 22, color: "#f59e0b", x: 350, y: 960, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "B" },
    { id: "valve_v3", code: "V3", label: "HIGH CROSS-FEED", deltaPsi: 14, color: "#a78bfa", x: 1740, y: 270, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "C" },
    { id: "valve_v4", code: "V4", label: "MAG BLEED VENT", deltaPsi: -20, color: "#2dd4bf", x: 1760, y: 930, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "VENT" }
  ];

  // Four Sealed Trays
  const trays = [
    { id: "tray_1", code: "TRAY 01", name: "Mag-Core A-1", node: "A", requiresSwitch: ["switch_s1", "switch_s2"], sequence: ["valve_v1", "valve_v3"], postCooldownPsi: 36, duration: 2.8, progress: 0, status: "ready", seqIndex: 0 },
    { id: "tray_2", code: "TRAY 02", name: "Cobalt Coil B-2", node: "B", requiresSwitch: [], sequence: ["valve_v2", "valve_v3", "valve_v4"], postCooldownPsi: 34, duration: 3.0, progress: 0, status: "locked", seqIndex: 0 },
    { id: "tray_3", code: "TRAY 03", name: "Flux Valve C-3", node: "C", requiresSwitch: ["switch_s3"], sequence: ["valve_v1", "valve_v2", "valve_v4"], postCooldownPsi: 32, duration: 3.2, progress: 0, status: "locked", seqIndex: 0 },
    { id: "tray_4", code: "TRAY 04", name: "Deep Geode D-4", node: "ALL", requiresSwitch: [], sequence: ["valve_v1", "valve_v2", "valve_v4", "valve_v3"], postCooldownPsi: 40, duration: 3.4, progress: 0, status: "locked", seqIndex: 0 }
  ];

  // Color-coded cycling industrial barriers (RED -> AMBER -> CYAN -> AMBER -> RED)
  const barriers = [
    { id: "bar_n1", x: 552, y: 276, w: 48, h: 154, cycleOffset: 0, period: 9.0, label: "NORTH GATE" },
    { id: "bar_s1", x: 552, y: 780, w: 48, h: 160, cycleOffset: 4.5, period: 9.0, label: "SOUTH GATE" },
    { id: "bar_e1", x: 1532, y: 296, w: 48, h: 164, cycleOffset: 2.5, period: 8.5, label: "EAST HIGH" },
    { id: "bar_e2", x: 1532, y: 790, w: 48, h: 150, cycleOffset: 6.5, period: 8.5, label: "EAST LOW" }
  ];

  // Moving Industrial Platforms (carry player & shift speed during magnetic tremors!)
  const platforms = [
    { id: "plat_1", x: 640, y: 840, w: 130, h: 74, startX: 640, endX: 980, startY: 840, endY: 840, speed: 0.45, phase: 0, metallic: true },
    { id: "plat_2", x: 1120, y: 175, w: 130, h: 74, startX: 1020, endX: 1380, startY: 175, endY: 175, speed: 0.52, phase: 1.5, metallic: true }
  ];

  // Moving Magnetic Ore Formations (oscillate & surge during magnetic tremors)
  const magneticOres = [
    { id: "ore_1", x: 960, y: 210, r: 28, baseX: 960, baseY: 210, ampX: 0, ampY: 55, speed: 1.2, phase: 0 },
    { id: "ore_2", x: 1240, y: 880, r: 30, baseX: 1240, baseY: 880, ampX: 85, ampY: 0, speed: 1.1, phase: 1.8 },
    { id: "ore_3", x: 1700, y: 500, r: 26, baseX: 1700, baseY: 500, ampX: 0, ampY: 75, speed: 1.35, phase: 0.7 }
  ];

  const exitDoor = {
    id: "exit_door",
    label: "SECTOR 03 BLAST DOOR",
    x: 2060,
    y: 470,
    w: 56,
    h: 320,
    openProgress: 0,
    unlocked: false,
    interactX: 2015,
    interactY: 630,
    radius: 76
  };

  // Interactive Environmental Objects + Energy Recharge Pylons!
  const objects = [
    { id: "obj_charger_1", type: "charger", code: "CELL-W", label: "ENERGY PYLON WEST", x: 240, y: 710, repeatable: true, cooldown: 0, interacted: false, radius: 54, toastTag: "SUIT RECHARGED", toastMsg: "Magnetic induction pylon restored +45% Suit Energy." },
    { id: "obj_charger_2", type: "charger", code: "CELL-E", label: "ENERGY PYLON EAST", x: 1680, y: 720, repeatable: true, cooldown: 0, interacted: false, radius: 54, toastTag: "SUIT RECHARGED", toastMsg: "East induction pylon restored +45% Suit Energy." },
    { id: "obj_relief", type: "relief", code: "VENT", label: "EMERGENCY RELIEF LEVER", x: 1112, y: 720, repeatable: true, cooldown: 0, interacted: false, radius: 52, toastTag: "EMERGENCY VENT", toastMsg: "Manual blow-off opened! Dumped −20 PSI from all three nodes." },
    { id: "obj_crystal_1", type: "crystal", code: "MAG-A", label: "MAGNETIC COBALT VEIN", x: 220, y: 200, interacted: false, radius: 54, toastTag: "MAG-SCAN • HIGH FLUX", toastMsg: "Ferromagnetic cobaltite pulsing with deep-crust eddy currents." },
    { id: "obj_crate", type: "crate", code: "SUPPLY", label: "SHIELDED TOOL LOCKER", x: 220, y: 1020, interacted: false, healAmount: 25, radius: 52, toastTag: "SUIT PATCHED", toastMsg: "Recovered magnetic-shielded seals! +25% Suit Integrity." }
  ];

  const decorCrystals = [
    { x: 130, y: 140, scale: 1.1, rot: 0.2 },
    { x: 880, y: 140, scale: 1.0, rot: -0.2 },
    { x: 1420, y: 140, scale: 1.15, rot: 0.3 },
    { x: 1860, y: 150, scale: 1.05, rot: -0.3 },
    { x: 1860, y: 1060, scale: 1.1, rot: 0.25 },
    { x: 840, y: 1060, scale: 1.0, rot: -0.15 }
  ];

  const lamps = [
    { x: 260, y: 600, r: 240, color: "56, 189, 248", intensity: 0.32, flicker: 0.08 },
    { x: 840, y: 340, r: 260, color: "56, 189, 248", intensity: 0.3, flicker: 0.05 },
    { x: 1112, y: 340, r: 260, color: "167, 139, 250", intensity: 0.3, flicker: 0.05 },
    { x: 1380, y: 340, r: 260, color: "45, 212, 191", intensity: 0.3, flicker: 0.05 },
    { x: 1750, y: 630, r: 250, color: "245, 158, 11", intensity: 0.28, flicker: 0.08 }
  ];

  const fans = [
    { x: 700, y: 720, r: 30, speed: 3.2 },
    { x: 1420, y: 720, r: 30, speed: -3.2 }
  ];

  const rails = { x1: 120, x2: 460, y: 1060 };
  const rocks = [{ x: 420, y: 680, r: 16 }, { x: 1660, y: 420, r: 18 }];
  const steamVents = [
    { x: 975, y: 450, dir: -Math.PI / 2, rate: 0.28 },
    { x: 1245, y: 450, dir: -Math.PI / 2, rate: 0.28 },
    { x: 1740, y: 270, dir: -Math.PI / 2, rate: 0.22 }
  ];
  const puddles = [{ x: 420, y: 540, rx: 38, ry: 18 }, { x: 1660, y: 880, rx: 42, ry: 20 }];
  const decals = [{ x: 280, y: 620, text: "SECTOR 02" }, { x: 1840, y: 630, text: "EXIT →" }];

  return {
    id: 2,
    name: "MAGNETIC CHAOS",
    worldW: WORLD_W,
    worldH: WORLD_H,
    spawn: { x: 260, y: 640 },
    safeMin: 45,
    safeMax: 75,
    warnMax: 92,
    critMax: 98,
    maxPsi: 120,
    hasEnergy: true,
    hasTremors: true,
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

