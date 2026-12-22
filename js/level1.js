// Level 1: The Forgotten Mine — Complete World, Puzzle, Pipe Network & Environmental Storytelling
window.CobaltGame = window.CobaltGame || {};

window.CobaltGame.Levels = window.CobaltGame.Levels || {};

window.CobaltGame.Levels[1] = function createLevel1() {
  const WORLD_W = 2040;
  const WORLD_H = 1140;

  // Solid basalt cavern walls (outer perimeter + sculpted rock pillars/dividers with wide corridors)
  const walls = [
    // Outer cavern boundary walls
    { x: 0, y: 0, w: WORLD_W, h: 96, kind: "rock" },
    { x: 0, y: WORLD_H - 96, w: WORLD_W, h: 96, kind: "rock" },
    { x: 0, y: 0, w: 86, h: WORLD_H, kind: "rock" },
    { x: WORLD_W - 86, y: 0, w: 86, h: WORLD_H, kind: "rock" },

    // Rock outcrop separating Entry Bay (bottom-left) and West Relay (top-left)
    { x: 86, y: 505, w: 120, h: 72, kind: "rock" },
    { x: 430, y: 505, w: 165, h: 72, kind: "rock" },

    // Rock buttress between West Relay and Central Autoclave Chamber (generous top & bottom arches)
    { x: 585, y: 96, w: 68, h: 92, kind: "rock" },
    { x: 585, y: 505, w: 68, h: 240, kind: "rock" },
    { x: 585, y: 910, w: 68, h: 134, kind: "rock" },

    // Eastern rock buttress separating Autoclave Chamber & East Control Wing
    { x: 1320, y: 96, w: 70, h: 120, kind: "rock" },
    { x: 1320, y: 690, w: 70, h: 155, kind: "rock" },

    // Exit Airlock framing walls (north & south of blast door bay)
    { x: 1755, y: 96, w: 205, h: 324, kind: "bulkhead" },
    { x: 1755, y: 740, w: 205, h: 304, kind: "bulkhead" }
  ];

  // Solid industrial machine colliders (two interconnected cobalt-alloy autoclave nodes!)
  const machines = [
    {
      id: "nodeA",
      name: "NODE A",
      subtitle: "PRIMARY STERILIZER",
      x: 752,
      y: 356,
      w: 172,
      h: 256,
      color: "#38bdf8"
    },
    {
      id: "nodeB",
      name: "NODE B",
      subtitle: "SECONDARY CONDENSER",
      x: 1056,
      y: 356,
      w: 172,
      h: 256,
      color: "#a78bfa"
    }
  ];

  // Decorative & structural floor zones (steel deck, diamond-plate catwalks, hazard borders)
  const floors = [
    // Main autoclave steel deck
    { x: 678, y: 242, w: 626, h: 486, type: "steel", label: "AUTOCLAVE DECK • 01" },
    // Entry airlock plating
    { x: 118, y: 635, w: 345, h: 250, type: "grating", label: "ENTRY AIRLOCK" },
    // West relay catwalk
    { x: 130, y: 152, w: 405, h: 315, type: "grating", label: "WEST RELAY" },
    // East steam routing deck
    { x: 1412, y: 172, w: 295, h: 410, type: "grating", label: "STEAM MANIFOLD" },
    // Connecting steel walkways
    { x: 520, y: 270, w: 168, h: 125, type: "grating" },
    { x: 460, y: 720, w: 228, h: 128, type: "grating" },
    { x: 1295, y: 310, w: 128, h: 155, type: "grating" },
    { x: 1295, y: 505, w: 470, h: 150, type: "steel" },
    // Exit airlock approach deck
    { x: 1742, y: 428, w: 176, h: 304, type: "steel", label: "EXIT LIFT" }
  ];

  // Zone names displayed on mini-map
  const zones = [
    { name: "ENTRY BAY", x: 0, y: 520, w: 620, h: 620 },
    { name: "WEST RELAY", x: 0, y: 0, w: 620, h: 520 },
    { name: "AUTOCLAVE BAY", x: 620, y: 0, w: 740, h: 1140 },
    { name: "STEAM MANIFOLD", x: 1360, y: 0, w: 400, h: 1140 },
    { name: "EXIT AIRLOCK", x: 1760, y: 0, w: 280, h: 1140 }
  ];

  // Animated pressurized steam pipes (visual routing connecting valves, nodes & condenser)
  const pipes = [
    // V1 Intake -> Node A top
    {
      id: "pipe_v1",
      valveId: "valve_v1",
      color: "#38bdf8",
      thickness: 20,
      points: [
        [425, 195],
        [700, 195],
        [700, 392],
        [765, 392]
      ]
    },
    // V2 Bypass -> lower run -> Node B
    {
      id: "pipe_v2",
      valveId: "valve_v2",
      color: "#f59e0b",
      thickness: 16,
      points: [
        [455, 425],
        [668, 425],
        [668, 678],
        [1142, 678],
        [1142, 608]
      ]
    },
    // Overhead bridge connecting Node A <-> Node B (upper steam crossover)
    {
      id: "pipe_bridge_top",
      bridge: true,
      color: "#38bdf8",
      thickness: 24,
      points: [
        [916, 412],
        [1064, 412]
      ]
    },
    // Lower bridge connecting Node A <-> Node B (condenser return)
    {
      id: "pipe_bridge_bot",
      bridge: true,
      color: "#a78bfa",
      thickness: 18,
      points: [
        [916, 546],
        [1064, 546]
      ]
    },
    // Node B -> V3 Cross-Feed
    {
      id: "pipe_v3",
      valveId: "valve_v3",
      color: "#a78bfa",
      thickness: 18,
      points: [
        [1218, 392],
        [1485, 392],
        [1485, 255]
      ]
    },
    // Node B -> V4 Bleed Vent
    {
      id: "pipe_v4",
      valveId: "valve_v4",
      color: "#2dd4bf",
      thickness: 16,
      points: [
        [1218, 520],
        [1505, 520]
      ]
    },
    // Exhaust pipe from V4 into cavern vent grate
    {
      id: "pipe_v4_out",
      valveId: "valve_v4",
      color: "#2dd4bf",
      thickness: 14,
      points: [
        [1505, 520],
        [1650, 520],
        [1650, 628]
      ]
    },
    // Floor power conduit S1 -> Node A
    {
      id: "conduit_s1",
      switchId: "switch_s1",
      power: true,
      color: "#38bdf8",
      thickness: 8,
      points: [
        [205, 250],
        [205, 325],
        [755, 325],
        [755, 360]
      ]
    },
    // Floor power conduit S3 -> Node B
    {
      id: "conduit_s3",
      switchId: "switch_s3",
      power: true,
      color: "#a78bfa",
      thickness: 8,
      points: [
        [1625, 375],
        [1625, 456],
        [1224, 456]
      ]
    },
    // Status signal strip from Autoclaves -> Exit Blast Door
    {
      id: "conduit_exit",
      exitLink: true,
      color: "#10b981",
      thickness: 9,
      points: [
        [1228, 584],
        [1878, 584]
      ]
    }
  ];

  // Interactive Power & Interconnect Switches
  const switches = [
    {
      id: "switch_s1",
      code: "S1",
      label: "WEST POWER RELAY",
      desc: "Energizes Node A & primary intake manifold",
      x: 205,
      y: 250,
      color: "#38bdf8",
      on: false,
      anim: 0,
      radius: 42
    },
    {
      id: "switch_s2",
      code: "S2",
      label: "NODE INTERCONNECT",
      desc: "Links Node A & Node B steam bridge equalizer",
      x: 990,
      y: 288,
      color: "#fbbf24",
      on: false,
      anim: 0,
      radius: 48
    },
    {
      id: "switch_s3",
      code: "S3",
      label: "CONDENSER LOCK",
      desc: "Arms Node B for Tray 02 & Tray 03 sterilization",
      x: 1625,
      y: 375,
      color: "#a78bfa",
      on: false,
      anim: 0,
      radius: 44
    }
  ];

  // Interactive Steam Valves (with exact pressure deltas & colors)
  const valves = [
    {
      id: "valve_v1",
      code: "V1",
      label: "INTAKE FEED",
      deltaPsi: 28,
      color: "#38bdf8",
      x: 425,
      y: 195,
      angle: 0,
      spinVel: 0,
      pulse: 0,
      lastUsed: -10,
      radius: 48,
      targetNode: "A"
    },
    {
      id: "valve_v2",
      code: "V2",
      label: "BYPASS FEED",
      deltaPsi: 22,
      color: "#f59e0b",
      x: 455,
      y: 425,
      angle: 0,
      spinVel: 0,
      pulse: 0,
      lastUsed: -10,
      radius: 48,
      targetNode: "B"
    },
    {
      id: "valve_v3",
      code: "V3",
      label: "CROSS-FEED",
      deltaPsi: 12,
      color: "#a78bfa",
      x: 1485,
      y: 255,
      angle: 0,
      spinVel: 0,
      pulse: 0,
      lastUsed: -10,
      radius: 48,
      targetNode: "BOTH"
    },
    {
      id: "valve_v4",
      code: "V4",
      label: "BLEED VENT",
      deltaPsi: -18,
      color: "#2dd4bf",
      x: 1505,
      y: 520,
      angle: 0,
      spinVel: 0,
      pulse: 0,
      lastUsed: -10,
      radius: 48,
      targetNode: "VENT"
    }
  ];

  // Three Sterilization Trays (Exit Door unlocks ONLY after all 3 reach 100%!)
  const trays = [
    {
      id: "tray_1",
      code: "TRAY 01",
      name: "Core Sample A-1",
      node: "A",
      requiresSwitch: ["switch_s1", "switch_s2"],
      sequence: ["valve_v1", "valve_v3"],
      postCooldownPsi: 38,
      duration: 3.1,
      progress: 0,
      status: "ready", // ready | active | sterilizing | done
      seqIndex: 0
    },
    {
      id: "tray_2",
      code: "TRAY 02",
      name: "Drill Head B-2",
      node: "B",
      requiresSwitch: ["switch_s3"],
      sequence: ["valve_v2", "valve_v3", "valve_v4"],
      postCooldownPsi: 30,
      duration: 3.4,
      progress: 0,
      status: "locked",
      seqIndex: 0
    },
    {
      id: "tray_3",
      code: "TRAY 03",
      name: "Bio-Sensor C-3",
      node: "BOTH",
      requiresSwitch: [],
      sequence: ["valve_v1", "valve_v2", "valve_v4", "valve_v3"],
      postCooldownPsi: 42,
      duration: 3.8,
      progress: 0,
      status: "locked",
      seqIndex: 0
    }
  ];

  // Locked Blast Exit Door
  const exitDoor = {
    id: "exit_door",
    label: "SECTOR 02 BLAST DOOR",
    x: 1882,
    y: 420,
    w: 56,
    h: 320,
    openProgress: 0, // 0 = sealed, 1 = fully open
    unlocked: false,
    interactX: 1838,
    interactY: 580,
    radius: 76
  };

  // Interactive Environmental Objects (lore, repairs, lights, tactile mine props!)
  const objects = [
    {
      id: "obj_terminal",
      type: "terminal",
      code: "LOG-01",
      label: "SURVEY TERMINAL",
      x: 178,
      y: 668,
      interacted: false,
      radius: 52,
      toastTag: "ARCHIVE • ENTRY LOG #14",
      toastMsg:
        "Shift 09 abandoned Sector 01 after a crust tremor jammed the autoclave vents. Flip S1 & S2 to restore power, then run the valve sequences."
    },
    {
      id: "obj_crystal_1",
      type: "crystal",
      code: "CRYS-A",
      label: "COBALT CLUSTER ALPHA",
      x: 162,
      y: 942,
      interacted: false,
      radius: 54,
      toastTag: "MINERAL SCAN • 94% PURITY",
      toastMsg: "Raw deep-crust cobaltite emitting cold Cherenkov-blue luminescence. Safe to sample near ambient pressure."
    },
    {
      id: "obj_crate",
      type: "crate",
      code: "SUPPLY",
      label: "ENGINEER TOOL CRATE",
      x: 188,
      y: 425,
      interacted: false,
      healAmount: 20,
      radius: 52,
      toastTag: "SUPPLY RECOVERED",
      toastMsg: "Found insulated valve seals and coolant tape! Suit pressure integrity reinforced (+20%)."
    },
    {
      id: "obj_cart",
      type: "minecart",
      code: "ORE-07",
      label: "DERAILED MINECART",
      x: 346,
      y: 938,
      offsetX: 0,
      interacted: false,
      radius: 56,
      toastTag: "ORE CART #07",
      toastMsg: "Loaded with heavy cobalt nodules. Wheels groan along the rusted track—must have been abandoned mid-haul."
    },
    {
      id: "obj_crystal_2",
      type: "crystal",
      code: "CRYS-B",
      label: "GEOTHERMAL CRYSTAL VEIN",
      x: 990,
      y: 952,
      interacted: false,
      radius: 56,
      toastTag: "MINERAL SCAN • THERMAL LINK",
      toastMsg: "Sub-floor faultline heat supercharges these cobalt crystals directly beneath the twin autoclave foundation."
    },
    {
      id: "obj_beacon",
      type: "beacon",
      code: "LAMP",
      label: "BACKUP FLOODLIGHT",
      x: 1455,
      y: 830,
      interacted: false,
      lit: false,
      radius: 54,
      toastTag: "FLOODLIGHT ENGAGED",
      toastMsg: "Auxiliary tungsten halogen online! Illuminates the eastern cavern seam and hidden geode cluster."
    },
    {
      id: "obj_relief",
      type: "relief",
      code: "VENT",
      label: "EMERGENCY RELIEF LEVER",
      x: 990,
      y: 690,
      repeatable: true,
      interacted: false,
      cooldown: 0,
      radius: 52,
      toastTag: "EMERGENCY VENT",
      toastMsg: "Manual blow-off valve opened! Dumped −20 PSI from both autoclave nodes."
    },
    {
      id: "obj_crystal_3",
      type: "crystal",
      code: "CRYS-C",
      label: "DEEP COBALT GEODE",
      x: 1648,
      y: 878,
      interacted: false,
      radius: 56,
      toastTag: "MINERAL SCAN • RARE GEODE",
      toastMsg: "A pristine crystalline cobalt pocket tucked inside the basalt wall. Its harmonic resonance stabilizes steam sensors."
    }
  ];

  // Decorative glowing cobalt crystal clusters (purely atmospheric, scattered around walls & corners)
  const decorCrystals = [
    { x: 118, y: 122, scale: 1.05, rot: 0.3 },
    { x: 528, y: 120, scale: 0.85, rot: -0.25 },
    { x: 840, y: 122, scale: 1.15, rot: 0.1 },
    { x: 1175, y: 122, scale: 0.95, rot: -0.3 },
    { x: 1690, y: 132, scale: 1.1, rot: 0.4 },
    { x: 488, y: 586, scale: 0.78, rot: 0.2 },
    { x: 660, y: 992, scale: 1.05, rot: -0.2 },
    { x: 1265, y: 988, scale: 0.95, rot: 0.35 },
    { x: 1358, y: 785, scale: 0.88, rot: 0.1 },
    { x: 1712, y: 985, scale: 1.2, rot: -0.2 },
    { x: 118, y: 785, scale: 0.8, rot: 0.5 },
    { x: 702, y: 142, scale: 0.72, rot: -0.45 }
  ];

  // Overhead industrial cage lamps (dynamic warm light pools!)
  const lamps = [
    { x: 245, y: 690, r: 220, color: "251, 191, 36", intensity: 0.32, flicker: 0.1 },
    { x: 310, y: 270, r: 240, color: "245, 158, 11", intensity: 0.28, flicker: 0.08 },
    { x: 838, y: 280, r: 260, color: "56, 189, 248", intensity: 0.34, flicker: 0.05 },
    { x: 1142, y: 280, r: 260, color: "167, 139, 250", intensity: 0.3, flicker: 0.05 },
    { x: 990, y: 520, r: 270, color: "56, 189, 248", intensity: 0.32, flicker: 0.04 },
    { x: 1525, y: 390, r: 255, color: "245, 158, 11", intensity: 0.3, flicker: 0.08 },
    { x: 1810, y: 580, r: 210, color: "56, 189, 248", intensity: 0.26, flicker: 0.12 }
  ];

  // Spinning industrial floor ventilation fans
  const fans = [
    { x: 718, y: 665, r: 30, speed: 2.8 },
    { x: 1262, y: 665, r: 30, speed: -3.1 },
    { x: 1650, y: 628, r: 34, speed: 3.6 }
  ];

  // Mine rails in Entry Bay
  const rails = { x1: 118, x2: 560, y: 938 };

  // Scattered basalt boulders / pebbles (visual depth)
  const rocks = [
    { x: 286, y: 598, r: 16 },
    { x: 525, y: 998, r: 22 },
    { x: 778, y: 985, r: 18 },
    { x: 1140, y: 865, r: 15 },
    { x: 1525, y: 965, r: 20 },
    { x: 1412, y: 150, r: 14 },
    { x: 472, y: 642, r: 12 }
  ];

  // Ambient steam leak vents along pipes & rock cracks
  const steamVents = [
    { x: 698, y: 212, dir: -Math.PI / 2, rate: 0.22 },
    { x: 990, y: 405, dir: -Math.PI / 2, rate: 0.3 },
    { x: 1226, y: 525, dir: 0, rate: 0.26 },
    { x: 1650, y: 622, dir: -Math.PI / 2, rate: 0.2 },
    { x: 668, y: 678, dir: Math.PI, rate: 0.38 }
  ];

  // Ceiling water drip locations
  const puddles = [
    { x: 295, y: 785, rx: 34, ry: 18 },
    { x: 842, y: 838, rx: 46, ry: 22 },
    { x: 1485, y: 735, rx: 38, ry: 19 }
  ];

  // Floor painted directional stencils
  const decals = [
    { x: 255, y: 745, text: "BAY 01" },
    { x: 615, y: 332, text: "MANIFOLD →" },
    { x: 1365, y: 580, text: "EXIT →" }
  ];

  return {
    id: 1,
    name: "THE FORGOTTEN MINE",
    worldW: WORLD_W,
    worldH: WORLD_H,
    spawn: { x: 262, y: 808 },
    safeMin: 45,
    safeMax: 75,
    warnMax: 92,
    critMax: 98,
    maxPsi: 120,
    walls,
    machines,
    floors,
    zones,
    pipes,
    switches,
    valves,
    trays,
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

