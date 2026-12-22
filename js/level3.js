// Level 3: The Pressure Labyrinth — Massive Underground Industrial Laboratory
window.CobaltGame = window.CobaltGame || {};
window.CobaltGame.Levels = window.CobaltGame.Levels || {};

window.CobaltGame.Levels[3] = function createLevel3() {
  const WORLD_W = 2520;
  const WORLD_H = 1380;

  const walls = [
    // Outer laboratory perimeter
    { x: 0, y: 0, w: WORLD_W, h: 96, kind: "bulkhead" },
    { x: 0, y: WORLD_H - 96, w: WORLD_W, h: 96, kind: "bulkhead" },
    { x: 0, y: 0, w: 86, h: WORLD_H, kind: "bulkhead" },
    { x: WORLD_W - 86, y: 0, w: 86, h: WORLD_H, kind: "bulkhead" },

    // Room dividers creating interconnected lab rooms + North Hidden Maintenance Passage
    { x: 560, y: 220, w: 68, h: 280, kind: "bulkhead" },
    { x: 560, y: 660, w: 68, h: 320, kind: "bulkhead" },

    { x: 1620, y: 220, w: 68, h: 280, kind: "bulkhead" },
    { x: 1620, y: 660, w: 68, h: 320, kind: "bulkhead" },

    // Hidden North Maintenance Duct wall (passage at y: 96..220)
    { x: 628, y: 220, w: 992, h: 48, kind: "rock" },

    // Exit Airlock framing
    { x: 2240, y: 96, w: 194, h: 434, kind: "bulkhead" },
    { x: 2240, y: 850, w: 194, h: 434, kind: "bulkhead" }
  ];

  // Four interconnected cobalt-alloy autoclave nodes
  const machines = [
    { id: "nodeA", name: "NODE A", subtitle: "WEST INTAKE", x: 760, y: 420, w: 150, h: 220, color: "#38bdf8" },
    { id: "nodeB", name: "NODE B", subtitle: "CORE MIXER", x: 980, y: 420, w: 150, h: 220, color: "#a78bfa" },
    { id: "nodeC", name: "NODE C", subtitle: "FLUX CHAMBER", x: 1200, y: 420, w: 150, h: 220, color: "#2dd4bf" },
    { id: "nodeD", name: "NODE D", subtitle: "LAB CONDENSER", x: 1420, y: 420, w: 150, h: 220, color: "#f59e0b" }
  ];

  const floors = [
    { x: 118, y: 480, w: 410, h: 420, type: "steel", label: "ENTRY LAB • 01" },
    { x: 650, y: 110, w: 940, h: 98, type: "grating", label: "HIDDEN MAINTENANCE DUCT" },
    { x: 660, y: 310, w: 930, h: 520, type: "steel", label: "QUAD-NODE REACTOR LAB" },
    { x: 1710, y: 240, w: 490, h: 880, type: "grating", label: "EAST PRESSURE WING" },
    { x: 2210, y: 530, w: 180, h: 320, type: "steel", label: "SECTOR 04 LIFT" }
  ];

  const zones = [
    { name: "ENTRY LAB", x: 0, y: 0, w: 580, h: 1380 },
    { name: "MAINTENANCE DUCT", x: 580, y: 96, w: 1040, h: 140 },
    { name: "QUAD-NODE LAB", x: 580, y: 240, w: 1040, h: 1140 },
    { name: "EAST PRESSURE WING", x: 1620, y: 0, w: 620, h: 1380 },
    { name: "EXIT AIRLOCK", x: 2240, y: 0, w: 280, h: 1380 }
  ];

  const pipes = [
    { id: "p3_v1", valveId: "valve_v1", color: "#38bdf8", thickness: 18, points: [[320, 260], [700, 260], [700, 460], [765, 460]] },
    { id: "p3_v2", valveId: "valve_v2", color: "#f59e0b", thickness: 16, points: [[340, 1080], [1055, 1080], [1055, 640]] },
    { id: "p3_ab", bridge: true, color: "#38bdf8", thickness: 20, points: [[906, 480], [984, 480]] },
    { id: "p3_bc", bridge: true, color: "#a78bfa", thickness: 20, points: [[1126, 480], [1204, 480]] },
    { id: "p3_cd", bridge: true, color: "#2dd4bf", thickness: 20, points: [[1346, 480], [1424, 480]] },
    { id: "p3_v3", valveId: "valve_v3", color: "#a78bfa", thickness: 18, points: [[1568, 460], [1880, 460], [1880, 310]] },
    { id: "p3_v4", valveId: "valve_v4", color: "#2dd4bf", thickness: 16, points: [[1568, 560], [1900, 560], [1900, 1020]] },
    { id: "p3_exit", exitLink: true, color: "#10b981", thickness: 9, points: [[1570, 610], [2280, 610]] }
  ];

  const switches = [
    { id: "switch_s1", code: "S1", label: "LAB MAIN BREAKER", desc: "Energizes Nodes A & B", x: 200, y: 580, color: "#38bdf8", on: false, anim: 0, radius: 44 },
    { id: "switch_s2", code: "S2", label: "QUAD-NODE EQUALIZER", desc: "Links all 4 autoclave nodes", x: 1165, y: 340, color: "#fbbf24", on: false, anim: 0, radius: 48 },
    { id: "switch_s3", code: "S3", label: "EAST REACTOR LOCK", desc: "Arms Nodes C & D for Trays 03–05", x: 1880, y: 680, color: "#2dd4bf", on: false, anim: 0, radius: 46 }
  ];

  const valves = [
    { id: "valve_v1", code: "V1", label: "LAB INTAKE", deltaPsi: 26, color: "#38bdf8", x: 320, y: 260, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "A" },
    { id: "valve_v2", code: "V2", label: "SOUTH SURGE", deltaPsi: 22, color: "#f59e0b", x: 340, y: 1080, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "B" },
    { id: "valve_v3", code: "V3", label: "HIGH EQUALIZER", deltaPsi: 14, color: "#a78bfa", x: 1880, y: 310, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "C" },
    { id: "valve_v4", code: "V4", label: "LAB BLEED VENT", deltaPsi: -20, color: "#2dd4bf", x: 1900, y: 1020, angle: 0, spinVel: 0, lastUsed: -10, radius: 48, targetNode: "VENT" }
  ];

  // Five Sealed Trays
  const trays = [
    { id: "tray_1", code: "TRAY 01", name: "Lab Core A-1", node: "A", requiresSwitch: ["switch_s1", "switch_s2"], sequence: ["valve_v1", "valve_v3"], postCooldownPsi: 36, duration: 2.6, progress: 0, status: "ready", seqIndex: 0 },
    { id: "tray_2", code: "TRAY 02", name: "Mixer Coil B-2", node: "B", requiresSwitch: [], sequence: ["valve_v2", "valve_v3", "valve_v4"], postCooldownPsi: 34, duration: 2.8, progress: 0, status: "locked", seqIndex: 0 },
    { id: "tray_3", code: "TRAY 03", name: "Flux Seal C-3", node: "C", requiresSwitch: ["switch_s3"], sequence: ["valve_v1", "valve_v2", "valve_v4"], postCooldownPsi: 32, duration: 3.0, progress: 0, status: "locked", seqIndex: 0 },
    { id: "tray_4", code: "TRAY 04", name: "Condenser D-4", node: "D", requiresSwitch: [], sequence: ["valve_v1", "valve_v2", "valve_v4", "valve_v3"], postCooldownPsi: 38, duration: 3.2, progress: 0, status: "locked", seqIndex: 0 },
    { id: "tray_5", code: "TRAY 05", name: "Master Matrix E-5", node: "ALL", requiresSwitch: [], sequence: ["valve_v2", "valve_v1", "valve_v4", "valve_v3"], postCooldownPsi: 42, duration: 3.4, progress: 0, status: "locked", seqIndex: 0 }
  ];

  // Interactive Pipeline Diverter Junctions
  const diverters = [
    { id: "div_1", code: "J1", label: "WEST DIVERTER", x: 480, y: 580, active: false, radius: 46, desc: "Routes steam into Central Lab" },
    { id: "div_2", code: "J2", label: "EAST DIVERTER", x: 1750, y: 520, active: false, radius: 46, desc: "Routes steam into East Wing" }
  ];

  // Timed Pressure Locks & Pressure-Conditioned Doors
  const securityDoors = [
    { id: "sdoor_1", label: "WEST LAB DOOR", x: 572, y: 500, w: 44, h: 160, open: false, timer: 0, condition: "pressure_or_timer" },
    { id: "sdoor_2", label: "EAST WING DOOR", x: 1632, y: 500, w: 44, h: 160, open: false, timer: 0, condition: "pressure_or_timer" }
  ];

  // Steam Leakage Zones that temporarily block paths
  const steamLeaks = [
    { id: "leak_1", x: 860, y: 860, w: 120, h: 120, period: 8.0, offset: 0, active: false },
    { id: "leak_2", x: 1320, y: 860, w: 120, h: 120, period: 8.0, offset: 4.0, active: false }
  ];

  // Moving Mechanical Platforms
  const platforms = [
    { id: "plat3_1", x: 700, y: 950, w: 130, h: 70, startX: 680, endX: 1020, startY: 950, endY: 950, speed: 0.5, phase: 0 }
  ];

  const exitDoor = {
    id: "exit_door",
    label: "SECTOR 04 BLAST DOOR",
    x: 2340,
    y: 530,
    w: 56,
    h: 320,
    openProgress: 0,
    unlocked: false,
    interactX: 2295,
    interactY: 690,
    radius: 76
  };

  // Checkpoints, Timed Lock Triggers, Relief & Hidden Collectible Cobalt Crystals
  const objects = [
    { id: "obj_cp_1", type: "checkpoint", code: "CP-1", label: "CHECKPOINT ALPHA", x: 700, y: 740, interacted: false, radius: 52, toastTag: "CHECKPOINT SAVED", toastMsg: "Lab Checkpoint Alpha recorded. Suit integrity restored (+25%)." },
    { id: "obj_cp_2", type: "checkpoint", code: "CP-2", label: "CHECKPOINT BETA", x: 1760, y: 820, interacted: false, radius: 52, toastTag: "CHECKPOINT SAVED", toastMsg: "East Wing Checkpoint Beta recorded. Suit integrity restored (+25%)." },
    { id: "obj_lock_w", type: "timelock", code: "LOCK-W", label: "WEST TIMED LOCK", targetDoor: "sdoor_1", x: 510, y: 450, repeatable: true, cooldown: 0, interacted: false, radius: 50, toastTag: "TIMED LOCK OPEN", toastMsg: "West Lab Door unsealed for 12 seconds!" },
    { id: "obj_lock_e", type: "timelock", code: "LOCK-E", label: "EAST TIMED LOCK", targetDoor: "sdoor_2", x: 1570, y: 450, repeatable: true, cooldown: 0, interacted: false, radius: 50, toastTag: "TIMED LOCK OPEN", toastMsg: "East Wing Door unsealed for 12 seconds!" },
    { id: "obj_relief", type: "relief", code: "VENT", label: "EMERGENCY RELIEF LEVER", x: 1165, y: 740, repeatable: true, cooldown: 0, interacted: false, radius: 52, toastTag: "EMERGENCY VENT", toastMsg: "Manual blow-off opened! Dumped −20 PSI from all four nodes." },
    { id: "obj_hcrys_1", type: "crystal", code: "HID-1", label: "HIDDEN COBALT CRYSTAL", x: 1100, y: 155, interacted: false, radius: 54, toastTag: "SECRET CRYSTAL (1/3)", toastMsg: "Found a hidden cobalt crystal inside the North Maintenance Duct!" },
    { id: "obj_hcrys_2", type: "crystal", code: "HID-2", label: "HIDDEN COBALT CRYSTAL", x: 180, y: 1180, interacted: false, radius: 54, toastTag: "SECRET CRYSTAL (2/3)", toastMsg: "Found a hidden cobalt crystal in the South Lab corner!" },
    { id: "obj_hcrys_3", type: "crystal", code: "HID-3", label: "HIDDEN COBALT CRYSTAL", x: 2100, y: 180, interacted: false, radius: 54, toastTag: "SECRET CRYSTAL (3/3)", toastMsg: "Found a hidden cobalt crystal in the East Reactor alcove!" }
  ];

  const decorCrystals = [
    { x: 140, y: 150, scale: 1.0, rot: 0.2 },
    { x: 960, y: 150, scale: 0.9, rot: -0.2 },
    { x: 1520, y: 150, scale: 1.0, rot: 0.25 },
    { x: 2120, y: 1140, scale: 1.1, rot: -0.2 }
  ];

  const lamps = [
    { x: 300, y: 600, r: 250, color: "56, 189, 248", intensity: 0.32, flicker: 0.06 },
    { x: 1165, y: 480, r: 340, color: "167, 139, 250", intensity: 0.32, flicker: 0.04 },
    { x: 1880, y: 600, r: 260, color: "45, 212, 191", intensity: 0.3, flicker: 0.06 }
  ];

  const fans = [{ x: 840, y: 740, r: 30, speed: 3.4 }, { x: 1490, y: 740, r: 30, speed: -3.4 }];
  const rails = { x1: 120, x2: 460, y: 1180 };
  const rocks = [{ x: 420, y: 700, r: 16 }];
  const steamVents = [{ x: 945, y: 480, dir: -Math.PI / 2, rate: 0.25 }, { x: 1385, y: 480, dir: -Math.PI / 2, rate: 0.25 }];
  const puddles = [{ x: 420, y: 560, rx: 38, ry: 18 }];
  const decals = [{ x: 280, y: 620, text: "SECTOR 03" }, { x: 2100, y: 690, text: "EXIT →" }];

  return {
    id: 3,
    name: "THE PRESSURE LABYRINTH",
    worldW: WORLD_W,
    worldH: WORLD_H,
    spawn: { x: 260, y: 660 },
    safeMin: 45,
    safeMax: 75,
    warnMax: 92,
    critMax: 98,
    maxPsi: 120,
    hasEnergy: true,
    hasTremors: false,
    walls,
    machines,
    floors,
    zones,
    pipes,
    switches,
    valves,
    trays,
    diverters,
    securityDoors,
    steamLeaks,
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

