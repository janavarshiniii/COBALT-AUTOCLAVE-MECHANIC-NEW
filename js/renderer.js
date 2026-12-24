// 2D Side-Scrolling Illustrated Sci-Fi Renderer
window.CobaltGame = window.CobaltGame || {};

window.CobaltGame.Renderer = (function () {
  function drawBackground(ctx, w, h, camX, time) {
    // Deep Navy cavern sky
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#0b1322");
    grad.addColorStop(0.6, "#101B2D");
    grad.addColorStop(1, "#182336");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Parallax underground pillars & cobalt crystal veins
    ctx.fillStyle = "#162235";
    for (let i = 0; i < 10; i++) {
      const px = ((i * 340 - camX * 0.25) % (w + 340)) - 120;
      ctx.fillRect(px, 0, 64, h);
      // Glowing cobalt crystal accents
      ctx.fillStyle = "rgba(0, 217, 255, 0.22)";
      ctx.beginPath();
      ctx.moveTo(px + 18, 180 + (i % 3) * 40);
      ctx.lineTo(px + 32, 130 + (i % 3) * 40);
      ctx.lineTo(px + 46, 180 + (i % 3) * 40);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#162235";
    }

    // Subtle floating dust motes
    ctx.fillStyle = "rgba(0, 217, 255, 0.35)";
    for (let i = 0; i < 24; i++) {
      const mx = ((i * 173 + time * 18) % w);
      const my = ((i * 97 + Math.sin(time + i) * 20) % h);
      ctx.beginPath();
      ctx.arc(mx, my, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function render(ctx, w, h, state, level, camX, time, nearest) {
    drawBackground(ctx, w, h, camX, time);

    ctx.save();
    ctx.translate(-camX, 0);

    // Platforms
    level.platforms.forEach((p) => {
      if (p.kind === "rock") {
        ctx.fillStyle = "#252B35";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = "#00D9FF";
        ctx.fillRect(p.x, p.y, p.w, 4);
      } else {
        ctx.fillStyle = "#252B35";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = "#00D9FF";
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
      }
    });

    // Ladders
    level.ladders.forEach((l) => {
      ctx.strokeStyle = "#FFC857";
      ctx.lineWidth = 3;
      ctx.strokeRect(l.x, l.y, l.w, l.h);
      for (let ry = l.y + 18; ry < l.y + l.h; ry += 22) {
        ctx.beginPath();
        ctx.moveTo(l.x, ry);
        ctx.lineTo(l.x + l.w, ry);
        ctx.stroke();
      }
    });

    // Hazards
    level.hazards.forEach((hz) => {
      ctx.fillStyle = "rgba(255, 159, 67, 0.75)";
      ctx.fillRect(hz.x, hz.y, hz.w, hz.h);
      const pulse = 0.5 + 0.5 * Math.sin(time * 8);
      ctx.fillStyle = `rgba(239, 68, 68, ${pulse * 0.45})`;
      ctx.fillRect(hz.x, hz.y - 26, hz.w, 26);
    });

    // Moving Security Scanners
    level.scanners.forEach((sc) => {
      ctx.fillStyle = "rgba(239, 68, 68, 0.35)";
      ctx.fillRect(sc.x, sc.y, sc.w, sc.h);
      ctx.strokeStyle = "#EF4444";
      ctx.lineWidth = 2;
      ctx.strokeRect(sc.x, sc.y, sc.w, sc.h);
    });

    // Checkpoints
    level.checkpoints.forEach((cp) => {
      ctx.fillStyle = cp.active ? "#28C76F" : "#252B35";
      ctx.fillRect(cp.x - 10, cp.y - 44, 20, 44);
      ctx.strokeStyle = cp.active ? "#28C76F" : "#00D9FF";
      ctx.lineWidth = 2;
      ctx.strokeRect(cp.x - 10, cp.y - 44, 20, 44);
    });

    // Collectible Cobalt Crystals
    level.crystals.forEach((cr) => {
      if (cr.collected) return;
      const bob = Math.sin(time * 3 + cr.x) * 4;
      ctx.fillStyle = "#00D9FF";
      ctx.beginPath();
      ctx.moveTo(cr.x, cr.y - 16 + bob);
      ctx.lineTo(cr.x + 12, cr.y + bob);
      ctx.lineTo(cr.x, cr.y + 16 + bob);
      ctx.lineTo(cr.x - 12, cr.y + bob);
      ctx.closePath();
      ctx.fill();
    });

    // Interactive Objects (Distinct colors!)
    level.interactables.forEach((obj) => {
      let color = "#00D9FF";
      if (obj.type === "valve") color = obj.unlocked ? "#28C76F" : "#EF4444";
      else if (obj.type === "container") color = obj.done ? "#28C76F" : "#FFC857";
      else if (obj.type === "cell") color = obj.done ? "#252B35" : "#00D9FF";
      else if (obj.type.startsWith("puzzle")) color = obj.done ? "#28C76F" : "#A855F7";
      else if (obj.type === "clue") color = "#FFC857";
      else if (obj.type === "switch") color = obj.done ? "#28C76F" : "#FF9F43";

      ctx.save();
      ctx.translate(obj.x, obj.y);
      ctx.fillStyle = color;
      ctx.fillRect(-18, -22, 36, 44);
      ctx.strokeStyle = "#EAF4FF";
      ctx.lineWidth = nearest === obj ? 3 : 1.5;
      ctx.strokeRect(-18, -22, 36, 44);

      if (nearest === obj) {
        ctx.fillStyle = "#101B2D";
        ctx.fillRect(-75, -52, 150, 22);
        ctx.strokeStyle = "#00D9FF";
        ctx.strokeRect(-75, -52, 150, 22);
        ctx.fillStyle = "#EAF4FF";
        ctx.font = "bold 11px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText(`[E] ${obj.label}`, 0, -37);
      }
      ctx.restore();
    });

    // Player Character (2D Illustrated Engineer)
    const p = state.player;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(p.facing, 1);
    // Exo-suit body
    ctx.fillStyle = "#252B35";
    ctx.fillRect(-14, -22, 28, 36);
    ctx.strokeStyle = "#00D9FF";
    ctx.lineWidth = 2;
    ctx.strokeRect(-14, -22, 28, 36);
    // Helmet & Glowing Visor
    ctx.fillStyle = "#EAF4FF";
    ctx.beginPath();
    ctx.arc(0, -28, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#00D9FF";
    ctx.fillRect(2, -32, 9, 7);
    ctx.restore();

    ctx.restore();
  }

  function renderMinimap(ctx, mw, mh, state, level) {
    ctx.clearRect(0, 0, mw, mh);
    ctx.fillStyle = "#101B2D";
    ctx.fillRect(0, 0, mw, mh);
    const sx = mw / level.worldW;
    const sy = mh / level.worldH;

    ctx.fillStyle = "#252B35";
    level.platforms.forEach((p) => ctx.fillRect(p.x * sx, p.y * sy, p.w * sx, Math.max(2, p.h * sy)));

    level.interactables.forEach((o) => {
      ctx.fillStyle = o.done ? "#28C76F" : o.type === "valve" ? "#EF4444" : "#FFC857";
      ctx.beginPath();
      ctx.arc(o.x * sx, o.y * sy, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = "#00D9FF";
    ctx.beginPath();
    ctx.arc(state.player.x * sx, state.player.y * sy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  return { render, renderMinimap };
})();
