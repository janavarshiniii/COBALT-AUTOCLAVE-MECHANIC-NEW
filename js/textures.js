// Procedural offscreen canvas texture generator for atmospheric deep-crust cobalt mine visuals
window.CobaltGame = window.CobaltGame || {};

window.CobaltGame.Textures = (function () {
  let cache = null;

  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function createRockFloorPattern(ctx) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    const rand = seededRandom(101);

    // Rich dark slate-basalt base
    g.fillStyle = "#111924";
    g.fillRect(0, 0, 256, 256);

    // Layered mineral patches
    for (let i = 0; i < 42; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const r = 18 + rand() * 48;
      const grad = g.createRadialGradient(x, y, 2, x, y, r);
      const tone = rand() > 0.5 ? "rgba(30, 44, 62, 0.36)" : "rgba(8, 12, 20, 0.42)";
      grad.addColorStop(0, tone);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      g.fillStyle = grad;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }

    // Subtle stratified stone fractures
    g.strokeStyle = "rgba(4, 8, 14, 0.55)";
    g.lineWidth = 1.4;
    for (let i = 0; i < 18; i++) {
      let x = rand() * 256;
      let y = rand() * 256;
      g.beginPath();
      g.moveTo(x, y);
      const steps = 3 + Math.floor(rand() * 4);
      for (let s = 0; s < steps; s++) {
        x += (rand() - 0.3) * 32;
        y += (rand() - 0.5) * 18;
        g.lineTo(x, y);
      }
      g.stroke();
    }

    // Micro cobalt mineral flecks embedded in dark rock
    for (let i = 0; i < 55; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const s = 1 + rand() * 2.3;
      g.fillStyle =
        rand() > 0.72
          ? `rgba(56, 189, 248, ${0.14 + rand() * 0.24})`
          : `rgba(110, 130, 155, ${0.1 + rand() * 0.16})`;
      g.fillRect(x, y, s, s);
    }

    // Thin cobalt vein lines
    g.strokeStyle = "rgba(14, 165, 233, 0.16)";
    g.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      let x = rand() * 256;
      let y = rand() * 256;
      g.beginPath();
      g.moveTo(x, y);
      for (let s = 0; s < 4; s++) {
        x += (rand() - 0.4) * 28;
        y += (rand() - 0.5) * 24;
        g.lineTo(x, y);
      }
      g.stroke();
    }

    return ctx.createPattern(c, "repeat");
  }

  function createRockWallPattern(ctx) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    const rand = seededRandom(209);

    g.fillStyle = "#0a0f18";
    g.fillRect(0, 0, 256, 256);

    // Chiseled sedimentary strata polygons
    for (let y = 0; y < 256; y += 22) {
      const shade = 14 + Math.floor(rand() * 14);
      g.fillStyle = `rgb(${shade}, ${shade + 7}, ${shade + 18})`;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= 256; x += 32) {
        g.lineTo(x, y + (rand() - 0.5) * 10);
      }
      g.lineTo(256, y + 26);
      g.lineTo(0, y + 26);
      g.closePath();
      g.fill();

      g.strokeStyle = "rgba(120, 165, 210, 0.08)";
      g.lineWidth = 1;
      g.stroke();
    }

    // Angular dark crevices
    for (let i = 0; i < 24; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const w = 14 + rand() * 34;
      const h = 10 + rand() * 24;
      g.fillStyle = `rgba(3, 6, 12, ${0.3 + rand() * 0.35})`;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + w, y + (rand() - 0.5) * 8);
      g.lineTo(x + w * 0.8, y + h);
      g.lineTo(x - w * 0.15, y + h * 0.85);
      g.closePath();
      g.fill();
    }

    // Tiny cobalt crystal veins in wall rock
    for (let i = 0; i < 12; i++) {
      const x = rand() * 240;
      const y = rand() * 240;
      g.fillStyle = `rgba(56, 189, 248, ${0.15 + rand() * 0.2})`;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 8, y - 4);
      g.lineTo(x + 12, y + 4);
      g.lineTo(x + 3, y + 6);
      g.closePath();
      g.fill();
    }

    return ctx.createPattern(c, "repeat");
  }

  function createGratingPattern(ctx) {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const g = c.getContext("2d");

    // Dark recessed steel tray
    g.fillStyle = "#16202e";
    g.fillRect(0, 0, 64, 64);

    // Subtle brushed steel gradient
    const bg = g.createLinearGradient(0, 0, 64, 64);
    bg.addColorStop(0, "rgba(70, 95, 125, 0.18)");
    bg.addColorStop(0.5, "rgba(18, 28, 40, 0.08)");
    bg.addColorStop(1, "rgba(70, 95, 125, 0.2)");
    g.fillStyle = bg;
    g.fillRect(0, 0, 64, 64);

    // Diamond-plate ridges
    g.strokeStyle = "rgba(130, 165, 200, 0.22)";
    g.lineWidth = 2;
    for (let y = 8; y < 64; y += 16) {
      for (let x = 8; x < 64; x += 16) {
        g.beginPath();
        if (((x + y) / 16) % 2 === 0) {
          g.moveTo(x - 4, y - 2);
          g.lineTo(x + 4, y + 2);
        } else {
          g.moveTo(x - 4, y + 2);
          g.lineTo(x + 4, y - 2);
        }
        g.stroke();
      }
    }

    // Tile seam & rivets
    g.strokeStyle = "rgba(5, 10, 18, 0.72)";
    g.lineWidth = 1.5;
    g.strokeRect(0.5, 0.5, 63, 63);
    g.strokeStyle = "rgba(120, 155, 195, 0.18)";
    g.lineWidth = 1;
    g.strokeRect(2.5, 2.5, 59, 59);

    const rivets = [
      [6, 6],
      [58, 6],
      [6, 58],
      [58, 58]
    ];
    rivets.forEach(([rx, ry]) => {
      g.fillStyle = "#334863";
      g.beginPath();
      g.arc(rx, ry, 1.8, 0, Math.PI * 2);
      g.fill();
    });

    return ctx.createPattern(c, "repeat");
  }

  function createHazardPattern(ctx) {
    const c = document.createElement("canvas");
    c.width = 32;
    c.height = 32;
    const g = c.getContext("2d");

    g.fillStyle = "#191c22";
    g.fillRect(0, 0, 32, 32);

    g.fillStyle = "#b87a14";
    g.beginPath();
    g.moveTo(-8, 32);
    g.lineTo(8, 32);
    g.lineTo(40, 0);
    g.lineTo(24, 0);
    g.closePath();
    g.fill();

    g.beginPath();
    g.moveTo(-24, 16);
    g.lineTo(-8, 16);
    g.lineTo(16, -8);
    g.lineTo(0, -8);
    g.closePath();
    g.fill();

    g.beginPath();
    g.moveTo(24, 32);
    g.lineTo(40, 32);
    g.lineTo(48, 24);
    g.lineTo(32, 24);
    g.closePath();
    g.fill();

    // Subtle grit
    g.fillStyle = "rgba(0,0,0,0.2)";
    for (let i = 0; i < 14; i++) {
      g.fillRect((i * 17) % 32, (i * 23) % 32, 2, 2);
    }

    return ctx.createPattern(c, "repeat");
  }

  function createSteelFloorPattern(ctx) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d");
    const rand = seededRandom(404);

    g.fillStyle = "#172233";
    g.fillRect(0, 0, 128, 128);

    // Panel grid
    g.fillStyle = "#1b283b";
    g.fillRect(2, 2, 60, 60);
    g.fillRect(66, 2, 60, 60);
    g.fillRect(2, 66, 60, 60);
    g.fillRect(66, 66, 60, 60);

    // Scuffs and subtle metallic wear
    for (let i = 0; i < 35; i++) {
      const x = rand() * 128;
      const y = rand() * 128;
      g.fillStyle = rand() > 0.5 ? "rgba(120, 160, 200, 0.08)" : "rgba(4, 8, 14, 0.16)";
      g.fillRect(x, y, 2 + rand() * 10, 1 + rand() * 2);
    }

    // Center grate slots
    g.fillStyle = "#0a1019";
    for (let i = 0; i < 3; i++) {
      g.fillRect(14, 18 + i * 10, 36, 4);
      g.fillRect(78, 82 + i * 10, 36, 4);
    }

    // Corner rivets
    g.fillStyle = "#3c5473";
    [
      [8, 8], [56, 8], [8, 56], [56, 56],
      [72, 8], [120, 8], [72, 56], [120, 56],
      [8, 72], [56, 72], [8, 120], [56, 120],
      [72, 72], [120, 72], [72, 120], [120, 120]
    ].forEach(([x, y]) => {
      g.beginPath();
      g.arc(x, y, 1.5, 0, Math.PI * 2);
      g.fill();
    });

    return ctx.createPattern(c, "repeat");
  }

  function get(ctx) {
    if (!cache) {
      cache = {
        rockFloor: createRockFloorPattern(ctx),
        rockWall: createRockWallPattern(ctx),
        grating: createGratingPattern(ctx),
        hazard: createHazardPattern(ctx),
        steelFloor: createSteelFloorPattern(ctx)
      };
    }
    return cache;
  }

  return { get };
})();

