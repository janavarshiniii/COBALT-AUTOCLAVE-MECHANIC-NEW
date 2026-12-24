// 5 Story-Driven 2D Side-Scrolling Adventure Puzzle Levels
window.CobaltGame = window.CobaltGame || {};

window.CobaltGame.Levels = {
  1: function () {
    return {
      id: 1,
      name: "ABANDONED MINE",
      subtitle: "Explore the mine, solve the lever puzzle, find Key 1, and unlock Valve 1.",
      worldW: 2200,
      worldH: 720,
      spawn: { x: 100, y: 540 },
      keyName: "MINE KEY",
      keyColor: "#FFC857",
      achievement: "MINE EXPLORER",
      platforms: [
        { x: 0, y: 600, w: 2200, h: 120, kind: "rock" },
        { x: 280, y: 490, w: 180, h: 24, kind: "metal" },
        { x: 520, y: 390, w: 200, h: 24, kind: "metal" },
        { x: 820, y: 470, w: 180, h: 24, kind: "metal" },
        { x: 1120, y: 360, w: 240, h: 24, kind: "metal" },
        { x: 1460, y: 480, w: 200, h: 24, kind: "metal" }
      ],
      ladders: [{ x: 420, y: 390, w: 36, h: 210 }],
      hazards: [{ x: 740, y: 584, w: 120, h: 16, type: "steam", label: "STEAM VENT" }],
      scanners: [],
      checkpoints: [{ x: 900, y: 470, active: false }],
      crystals: [
        { x: 340, y: 450, collected: false },
        { x: 1220, y: 320, collected: false }
      ],
      interactables: [
        { id: "clue1", type: "clue", x: 200, y: 560, label: "MINER LOG", msg: "Clue: Pull the Quarry Lever on the upper deck to unseal the Key Container.", done: false },
        { id: "lever1", type: "switch", x: 600, y: 350, label: "QUARRY LEVER", target: "box1", done: false },
        { id: "box1", type: "container", x: 1240, y: 320, label: "LOCKED CONTAINER", locked: true, givesKey: "MINE KEY", done: false },
        { id: "valve1", type: "valve", x: 1880, y: 560, label: "AUTOCLAVE VALVE 01", requiresKey: "MINE KEY", unlocked: false, done: false }
      ]
    };
  },
  2: function () {
    return {
      id: 2,
      name: "POWER STATION",
      subtitle: "Collect 3 Energy Cells, solve the wiring puzzle, get Key 2, and unlock Power Valve.",
      worldW: 2400,
      worldH: 720,
      spawn: { x: 100, y: 540 },
      keyName: "POWER KEY",
      keyColor: "#00D9FF",
      achievement: "GRID ENGINEER",
      platforms: [
        { x: 0, y: 600, w: 2400, h: 120, kind: "rock" },
        { x: 260, y: 480, w: 180, h: 24, kind: "metal" },
        { x: 520, y: 370, w: 220, h: 24, kind: "metal" },
        { x: 860, y: 450, w: 220, h: 24, kind: "metal" },
        { x: 1220, y: 350, w: 240, h: 24, kind: "metal" },
        { x: 1620, y: 470, w: 220, h: 24, kind: "metal" }
      ],
      ladders: [{ x: 680, y: 370, w: 36, h: 230 }],
      hazards: [{ x: 1080, y: 584, w: 140, h: 16, type: "steam", label: "ARC HAZARD" }],
      scanners: [],
      checkpoints: [{ x: 960, y: 450, active: false }],
      crystals: [
        { x: 340, y: 440, collected: false },
        { x: 1320, y: 310, collected: false }
      ],
      interactables: [
        { id: "cell1", type: "cell", x: 580, y: 330, label: "ENERGY CELL 1", done: false },
        { id: "cell2", type: "cell", x: 960, y: 410, label: "ENERGY CELL 2", done: false },
        { id: "cell3", type: "cell", x: 1720, y: 430, label: "ENERGY CELL 3", done: false },
        { id: "gen2", type: "puzzle_wire", x: 1360, y: 310, label: "GENERATOR PANEL", requiresCells: 3, givesKey: "POWER KEY", done: false },
        { id: "valve2", type: "valve", x: 2100, y: 560, label: "POWER VALVE 02", requiresKey: "POWER KEY", unlocked: false, done: false }
      ]
    };
  },
  3: function () {
    return {
      id: 3,
      name: "SECURITY ZONE",
      subtitle: "Find the Access Card, dodge scanners, decode the keypad, and unlock Valve 3.",
      worldW: 2500,
      worldH: 720,
      spawn: { x: 100, y: 540 },
      keyName: "SECURITY KEY",
      keyColor: "#A855F7",
      achievement: "INFILTRATOR",
      platforms: [
        { x: 0, y: 600, w: 2500, h: 120, kind: "rock" },
        { x: 300, y: 480, w: 200, h: 24, kind: "metal" },
        { x: 640, y: 380, w: 220, h: 24, kind: "metal" },
        { x: 1020, y: 470, w: 240, h: 24, kind: "metal" },
        { x: 1420, y: 370, w: 240, h: 24, kind: "metal" },
        { x: 1820, y: 480, w: 200, h: 24, kind: "metal" }
      ],
      ladders: [{ x: 1060, y: 470, w: 36, h: 130 }],
      hazards: [],
      scanners: [
        { x: 600, y: 520, w: 28, h: 80, minX: 520, maxX: 880, speed: 130, dir: 1 },
        { x: 1460, y: 520, w: 28, h: 80, minX: 1320, maxX: 1720, speed: 155, dir: -1 }
      ],
      checkpoints: [{ x: 1120, y: 470, active: false }],
      crystals: [{ x: 740, y: 340, collected: false }],
      interactables: [
        { id: "card3", type: "clue", x: 380, y: 440, label: "ACCESS CARD & CODE: 4-2-7", msg: "Security Code discovered: 4 - 2 - 7", done: false },
        { id: "pad3", type: "puzzle_keypad", x: 1540, y: 330, label: "SECURITY KEYPAD", code: "427", givesKey: "SECURITY KEY", done: false },
        { id: "valve3", type: "valve", x: 2200, y: 560, label: "SECURITY VALVE 03", requiresKey: "SECURITY KEY", unlocked: false, done: false }
      ]
    };
  },
  4: function () {
    return {
      id: 4,
      name: "PRESSURE CHAMBER",
      subtitle: "Find the Regulator Part, repair & balance the pressure system, and unlock Valve 4.",
      worldW: 2500,
      worldH: 720,
      spawn: { x: 100, y: 540 },
      keyName: "CHAMBER KEY",
      keyColor: "#28C76F",
      achievement: "PRESSURE MASTER",
      platforms: [
        { x: 0, y: 600, w: 2500, h: 120, kind: "rock" },
        { x: 280, y: 480, w: 200, h: 24, kind: "metal" },
        { x: 600, y: 370, w: 220, h: 24, kind: "metal" },
        { x: 980, y: 460, w: 240, h: 24, kind: "metal" },
        { x: 1400, y: 360, w: 240, h: 24, kind: "metal", moving: true, minX: 1280, maxX: 1580, speed: 95, dir: 1 },
        { x: 1800, y: 470, w: 200, h: 24, kind: "metal" }
      ],
      ladders: [{ x: 640, y: 370, w: 36, h: 230 }],
      hazards: [
        { x: 820, y: 584, w: 130, h: 16, type: "steam", label: "HIGH PRESSURE LEAK" },
        { x: 1620, y: 584, w: 130, h: 16, type: "steam", label: "HIGH PRESSURE LEAK" }
      ],
      scanners: [],
      checkpoints: [{ x: 1080, y: 460, active: false }],
      crystals: [{ x: 1900, y: 430, collected: false }],
      interactables: [
        { id: "part4", type: "cell", x: 700, y: 330, label: "REGULATOR COMPONENT", done: false },
        { id: "reg4", type: "puzzle_pressure", x: 1520, y: 320, label: "PRESSURE REGULATOR", requiresPart: "part4", givesKey: "CHAMBER KEY", done: false },
        { id: "valve4", type: "valve", x: 2220, y: 560, label: "CHAMBER VALVE 04", requiresKey: "CHAMBER KEY", unlocked: false, done: false }
      ]
    };
  },
  5: function () {
    return {
      id: 5,
      name: "CORE REACTOR",
      subtitle: "Find the Master Key, solve the Core Reactor puzzle, and restart the facility!",
      worldW: 2700,
      worldH: 720,
      spawn: { x: 100, y: 540 },
      keyName: "MASTER KEY",
      keyColor: "#FF9F43",
      achievement: "FACILITY SAVIOR",
      platforms: [
        { x: 0, y: 600, w: 2700, h: 120, kind: "rock" },
        { x: 280, y: 480, w: 200, h: 24, kind: "metal" },
        { x: 600, y: 370, w: 240, h: 24, kind: "metal" },
        { x: 1020, y: 460, w: 240, h: 24, kind: "metal" },
        { x: 1440, y: 360, w: 240, h: 24, kind: "metal" },
        { x: 1860, y: 460, w: 220, h: 24, kind: "metal" }
      ],
      ladders: [{ x: 1060, y: 460, w: 36, h: 140 }],
      hazards: [{ x: 860, y: 584, w: 120, h: 16, type: "steam", label: "CORE VENT" }],
      scanners: [{ x: 1600, y: 520, w: 28, h: 80, minX: 1400, maxX: 1850, speed: 160, dir: 1 }],
      checkpoints: [{ x: 1120, y: 460, active: false }],
      crystals: [{ x: 720, y: 330, collected: false }, { x: 1960, y: 420, collected: false }],
      interactables: [
        { id: "cell5", type: "cell", x: 360, y: 440, label: "REACTOR FUSE", done: false },
        { id: "core_pad", type: "puzzle_wire", x: 1560, y: 320, label: "CORE OVERRIDE", requiresCells: 1, givesKey: "MASTER KEY", done: false },
        { id: "valve5", type: "valve", x: 2400, y: 560, label: "MAIN AUTOCLAVE VALVE", requiresKey: "MASTER KEY", unlocked: false, done: false }
      ]
    };
  }
};
