// Rich atmospheric 2.5D industrial HTML5 Canvas renderer, mini-map & animated pressure gauges
window.CobaltGame = window.CobaltGame || {};

window.CobaltGame.Renderer = (function () {
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawCrystalCluster(ctx, x, y, scale, rot, time, bright = 1, scanned = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    const pulse = 0.78 + 0.22 * Math.sin(time * 2.8 + x * 0.05 + y * 0.03);
    const glowR = (scanned ? 68 : 54) * pulse;
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, glowR);
    glow.addColorStop(0, `rgba(${scanned ? "52, 211, 153" : "56, 189, 248"}, ${(0.42 * bright * pulse).toFixed(3)})`);
    glow.addColorStop(0.5, `rgba(14, 165, 233, ${(0.18 * bright * pulse).toFixed(3)})`);
    glow.addColorStop(1, "rgba(14, 165, 233, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Basalt anchor socket
    ctx.fillStyle = "#16202e";
    ctx.beginPath();
    ctx.ellipse(0, 6, 20, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    const shards = [
      { ang: -0.58, h: 24, w: 7, ox: -8, oy: 2 },
      { ang: 0.45, h: 22, w: 7, ox: 9, oy: 3 },
      { ang: -0.15, h: 32, w: 9, ox: -2, oy: 1 },
      { ang: 0.14, h: 27, w: 8, ox: 4, oy: 4 }
    ];

    shards.forEach((s) => {
      ctx.save();
      ctx.translate(s.ox, s.oy);
      ctx.rotate(s.ang);
      const grad = ctx.createLinearGradient(-s.w, -s.h, s.w, 4);
      if (scanned) {
        grad.addColorStop(0, "#a7f3d0");
        grad.addColorStop(0.45, "#10b981");
        grad.addColorStop(1, "#064e3b");
      } else {
        grad.addColorStop(0, "#e0f2fe");
        grad.addColorStop(0.42, "#38bdf8");
        grad.addColorStop(1, "#0c4a6e");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, -s.h);
      ctx.lineTo(s.w, -s.h * 0.32);
      ctx.lineTo(s.w * 0.72, 4);
      ctx.lineTo(-s.w * 0.72, 4);
      ctx.lineTo(-s.w, -s.h * 0.36);
      ctx.closePath();
      ctx.fill();

      // Specular facet highlight
      ctx.fillStyle = "rgba(255, 255, 255, 0.36)";
      ctx.beginPath();
      ctx.moveTo(0, -s.h);
      ctx.lineTo(s.w * 0.28, -s.h * 0.35);
      ctx.lineTo(0, 2);
      ctx.lineTo(-s.w * 0.52, -s.h * 0.36);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(186, 230, 253, 0.65)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  }

  function drawPipePath(ctx, pipe, time, activeFlow, pressurized) {
    const pts = pipe.points;
    if (!pts || pts.length < 2) return;

    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i][0], pts[i][1]);
      }
    };

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Ground drop shadow
    ctx.save();
    ctx.translate(0, 7);
    trace();
    ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
    ctx.lineWidth = pipe.thickness + 4;
    ctx.stroke();
    ctx.restore();

    if (pipe.power || pipe.exitLink) {
      // Heavy industrial cable / floor conduit
      trace();
      ctx.strokeStyle = "#0b121c";
      ctx.lineWidth = pipe.thickness + 4;
      ctx.stroke();

      trace();
      ctx.strokeStyle = activeFlow ? pipe.color : "#334155";
      ctx.lineWidth = pipe.thickness - 2;
      ctx.globalAlpha = activeFlow ? 0.9 : 0.65;
      ctx.stroke();

      if (activeFlow) {
        trace();
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 2.6;
        ctx.setLineDash([12, 18]);
        ctx.lineDashOffset = -time * 58;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
      return;
    }

    // Outer dark iron pipe silhouette
    trace();
    ctx.strokeStyle = "#0e1724";
    ctx.lineWidth = pipe.thickness + 5;
    ctx.stroke();

    // Pipe metallic body
    trace();
    ctx.strokeStyle = pressurized ? "#3a506b" : "#253447";
    ctx.lineWidth = pipe.thickness;
    ctx.stroke();

    // Specular cylinder top sheen
    ctx.save();
    ctx.translate(-1, -pipe.thickness * 0.22);
    trace();
    ctx.strokeStyle = "rgba(186, 215, 242, 0.26)";
    ctx.lineWidth = Math.max(2, pipe.thickness * 0.28);
    ctx.stroke();
    ctx.restore();

    // Inner glowing steam flow core when energized/active
    if (activeFlow || pressurized) {
      trace();
      ctx.strokeStyle = pipe.color;
      ctx.globalAlpha = activeFlow ? 0.68 : 0.22;
      ctx.lineWidth = Math.max(3, pipe.thickness * 0.36);
      ctx.setLineDash(activeFlow ? [16, 16] : [10, 22]);
      ctx.lineDashOffset = -time * (activeFlow ? 78 : 26);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }

    // Bolted steel flange collars at bends & segments
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const segLen = Math.hypot(x2 - x1, y2 - y1);
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const count = Math.max(1, Math.floor(segLen / 95));
      for (let k = 1; k < count; k++) {
        const t = k / count;
        const fx = x1 + (x2 - x1) * t;
        const fy = y1 + (y2 - y1) * t;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(ang);
        ctx.fillStyle = "#182436";
        ctx.fillRect(-5, -pipe.thickness * 0.68, 10, pipe.thickness * 1.36);
        ctx.fillStyle = "#5c7696";
        ctx.fillRect(-2, -pipe.thickness * 0.62, 4, pipe.thickness * 1.24);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  function drawAutoclaveNode(ctx, machine, state, time, nodePsi, safeMin, safeMax, warnMax) {
    const isA = machine.id === "nodeA";
    const powered = isA ? state.switches.find((s) => s.id === "switch_s1").on : state.switches.find((s) => s.id === "switch_s3").on || state.switches.find((s) => s.id === "switch_s2").on;
    const isWarn = nodePsi > safeMax && nodePsi <= warnMax;
    const isCrit = nodePsi > warnMax;
    const isSafe = nodePsi >= safeMin && nodePsi <= safeMax;

    const jitterX = isCrit ? Math.sin(time * 54) * 2.6 : isWarn ? Math.sin(time * 32) * 1.1 : 0;
    const jitterY = isCrit ? Math.cos(time * 48) * 1.8 : 0;

    ctx.save();
    ctx.translate(jitterX, jitterY);
    const { x, y, w, h } = machine;
    const cx = x + w / 2;

    // Ground contact shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.56)";
    roundRect(ctx, x - 8, y + 14, w + 16, h + 10, 22);
    ctx.fill();

    // Base plinth anchor plate
    ctx.fillStyle = "#1c2838";
    roundRect(ctx, x - 10, y + h - 22, w + 20, 32, 8);
    ctx.fill();
    ctx.strokeStyle = "#486382";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Main cobalt-alloy pressure cylinder body
    const bodyGrad = ctx.createLinearGradient(x, y, x + w, y);
    bodyGrad.addColorStop(0, "#101a28");
    bodyGrad.addColorStop(0.18, "#293d56");
    bodyGrad.addColorStop(0.42, "#3f5d7e");
    bodyGrad.addColorStop(0.68, "#263a52");
    bodyGrad.addColorStop(1, "#0d1521");
    ctx.fillStyle = bodyGrad;
    roundRect(ctx, x, y, w, h, 26);
    ctx.fill();
    ctx.strokeStyle = powered ? (isCrit ? "#ef4444" : isSafe ? "#34d399" : machine.color) : "#334862";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Top pressure dome cap
    const domeGrad = ctx.createRadialGradient(cx - 22, y + 18, 6, cx, y + 32, w * 0.58);
    domeGrad.addColorStop(0, "#6c8db0");
    domeGrad.addColorStop(0.55, "#2b415c");
    domeGrad.addColorStop(1, "#0e1724");
    ctx.fillStyle = domeGrad;
    roundRect(ctx, x + 8, y - 16, w - 16, 56, 26);
    ctx.fill();
    ctx.strokeStyle = "#5b799c";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Horizontal reinforced flange ribs & rivets
    [y + 42, y + 124, y + 206].forEach((ry) => {
      ctx.fillStyle = "#162130";
      ctx.fillRect(x - 4, ry, w + 8, 12);
      ctx.fillStyle = "#527091";
      ctx.fillRect(x - 2, ry + 2, w + 4, 4);
      for (let rx = x + 12; rx < x + w - 8; rx += 22) {
        ctx.fillStyle = "#94b4d4";
        ctx.beginPath();
        ctx.arc(rx, ry + 6, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Illuminated vertical sight-glass plasma core
    const gx = cx - 22;
    const gy = y + 66;
    const gw = 44;
    const gh = 128;
    ctx.fillStyle = "#060c14";
    roundRect(ctx, gx, gy, gw, gh, 10);
    ctx.fill();
    ctx.strokeStyle = "#4c698a";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const fillPct = Math.max(0.08, Math.min(1, nodePsi / 110));
    const coreColor = !powered
      ? "#1e293b"
      : isCrit
        ? "#ef4444"
        : isWarn
          ? "#f59e0b"
          : isSafe
            ? "#10b981"
            : machine.color;

    if (powered) {
      const aura = ctx.createRadialGradient(cx, gy + gh * 0.55, 4, cx, gy + gh * 0.55, 86);
      aura.addColorStop(0, isCrit ? "rgba(239,68,68,0.42)" : isSafe ? "rgba(16,185,129,0.34)" : "rgba(56,189,248,0.32)");
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, gy + gh * 0.55, 86, 0, Math.PI * 2);
      ctx.fill();
    }

    // Inner animated fluid column
    ctx.save();
    roundRect(ctx, gx + 4, gy + 4, gw - 8, gh - 8, 7);
    ctx.clip();
    const fh = (gh - 8) * fillPct;
    const fy = gy + gh - 4 - fh;
    const fg = ctx.createLinearGradient(0, fy, 0, gy + gh);
    fg.addColorStop(0, "#e0f2fe");
    fg.addColorStop(0.28, coreColor);
    fg.addColorStop(1, "#0b1e2e");
    ctx.fillStyle = fg;
    ctx.fillRect(gx + 4, fy, gw - 8, fh);

    // Rising bubbles inside pressurized chamber
    if (powered) {
      ctx.fillStyle = "rgba(255,255,255,0.48)";
      for (let i = 0; i < 6; i++) {
        const bx = gx + 10 + ((i * 11) % (gw - 18));
        const by = gy + gh - ((time * (28 + i * 7) + i * 23) % Math.max(20, fh));
        ctx.beginPath();
        ctx.arc(bx, by, 2 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Specular glass highlight
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillRect(gx + 7, gy + 8, 6, gh - 16);

    // World-space analog pressure dial perched on dome crown
    const dialX = cx;
    const dialY = y + 12;
    ctx.fillStyle = "#08101c";
    ctx.beginPath();
    ctx.arc(dialX, dialY, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8aa5c4";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Safe band mini-arc
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 3.5;
    const startA = Math.PI * 0.78;
    const endA = Math.PI * 2.22;
    const span = endA - startA;
    ctx.beginPath();
    ctx.arc(dialX, dialY, 14, startA + span * (safeMin / 120), startA + span * (safeMax / 120));
    ctx.stroke();

    // Needle
    const nAng = startA + span * Math.max(0, Math.min(1, nodePsi / 120));
    ctx.strokeStyle = isCrit ? "#f87171" : "#fbbf24";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(dialX, dialY);
    ctx.lineTo(dialX + Math.cos(nAng) * 14, dialY + Math.sin(nAng) * 14);
    ctx.stroke();
    ctx.fillStyle = "#e2ecf8";
    ctx.beginPath();
    ctx.arc(dialX, dialY, 3, 0, Math.PI * 2);
    ctx.fill();

    // Nameplate stencil & live tray bar directly on autoclave shell
    ctx.fillStyle = "rgba(4, 10, 18, 0.88)";
    roundRect(ctx, x + 22, y + 220, w - 44, 24, 5);
    ctx.fill();
    ctx.fillStyle = powered ? machine.color : "#7e95b0";
    ctx.font = '800 12px "Cascadia Code", Consolas, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${machine.name} • ${Math.round(nodePsi)} PSI`, cx, y + 232);

    // Embedded Tray indicator pills on side of each node
    let nodeTrays = [];
    if (isA) nodeTrays = [state.trays[0]].filter(Boolean);
    else if (machine.id === "nodeB") nodeTrays = state.trays.length >= 4 ? [state.trays[1]].filter(Boolean) : [state.trays[1], state.trays[2]].filter(Boolean);
    else if (machine.id === "nodeC") nodeTrays = state.trays.length >= 5 ? [state.trays[2]].filter(Boolean) : [state.trays[2], state.trays[3]].filter(Boolean);
    else if (machine.id === "nodeD") nodeTrays = [state.trays[3], state.trays[4]].filter(Boolean);
    nodeTrays.forEach((tray, idx) => {
      const ty = y + 76 + idx * 52;
      const tx = isA ? x - 6 : x + w - 4;
      const alignX = isA ? tx - 86 : tx + 8;
      ctx.fillStyle = "rgba(7, 14, 25, 0.9)";
      roundRect(ctx, alignX, ty, 82, 34, 6);
      ctx.fill();
      ctx.strokeStyle =
        tray.status === "done"
          ? "#10b981"
          : tray.status === "sterilizing"
            ? "#fbbf24"
            : tray.status === "active"
              ? "#38bdf8"
              : "#334155";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = tray.status === "done" ? "#34d399" : "#e2ecf8";
      ctx.font = '700 9.5px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "left";
      ctx.fillText(tray.code, alignX + 7, ty + 11);

      // Bar
      ctx.fillStyle = "#04080f";
      ctx.fillRect(alignX + 7, ty + 20, 68, 7);
      ctx.fillStyle = tray.status === "done" ? "#10b981" : tray.status === "sterilizing" ? "#fbbf24" : "#38bdf8";
      ctx.fillRect(alignX + 7, ty + 20, 68 * Math.min(1, tray.progress), 7);
    });

    ctx.restore();
  }

  function drawValve(ctx, v, time, isNext, isHover, isNear) {
    ctx.save();
    ctx.translate(v.x, v.y);

    // Highlight halo if next objective valve or hovered
    if (isNext || isHover || isNear) {
      const pulse = 0.55 + 0.45 * Math.sin(time * 5.2);
      const r = 34 + pulse * 8;
      ctx.strokeStyle = isNext ? "#fbbf24" : v.color;
      ctx.lineWidth = isNext ? 3 : 2;
      ctx.globalAlpha = isNext ? 0.55 + 0.35 * pulse : 0.72;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Cast shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.beginPath();
    ctx.arc(0, 6, 26, 0, Math.PI * 2);
    ctx.fill();

    // Brass/steel valve housing flange
    ctx.fillStyle = "#162130";
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#5d7796";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Rotating spoked wheel
    ctx.save();
    ctx.rotate(v.angle);
    ctx.strokeStyle = v.color;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18);
      ctx.stroke();
    }

    // Specular rim highlight
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 18, -2.4, -0.7);
    ctx.stroke();

    // Center lock nut
    ctx.fillStyle = "#e2ecf8";
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Diegetic plaque under valve
    ctx.fillStyle = "rgba(5, 11, 20, 0.9)";
    roundRect(ctx, -38, 28, 76, 21, 5);
    ctx.fill();
    ctx.strokeStyle = isNext ? "#fbbf24" : v.color;
    ctx.lineWidth = isNext ? 2 : 1.2;
    ctx.stroke();

    const sign = v.deltaPsi > 0 ? `+${v.deltaPsi}` : `${v.deltaPsi}`;
    ctx.font = '800 10.5px "Cascadia Code", Consolas, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f1f7ff";
    ctx.fillText(`${v.code} ${sign}`, 0, 38.5);

    ctx.restore();
  }

  function drawSwitch(ctx, sw, time, isNext, isHover, isNear) {
    ctx.save();
    ctx.translate(sw.x, sw.y);

    if (isNext || isHover || isNear) {
      const pulse = 0.55 + 0.45 * Math.sin(time * 5.2);
      ctx.strokeStyle = isNext ? "#fbbf24" : sw.color;
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = 0.5 + 0.45 * pulse;
      roundRect(ctx, -28, -32, 56, 64, 12);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Drop shadow
    ctx.fillStyle = "rgba(0,0,0,0.52)";
    roundRect(ctx, -21, -20, 42, 48, 8);
    ctx.fill();

    // Armored breaker box
    ctx.fillStyle = "#1a2638";
    roundRect(ctx, -21, -24, 42, 48, 7);
    ctx.fill();
    ctx.strokeStyle = sw.on ? "#10b981" : "#64748b";
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Status LED
    ctx.fillStyle = sw.on ? "#34d399" : "#ef4444";
    ctx.shadowColor = sw.on ? "#10b981" : "#ef4444";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, -14, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Lever slot & throw arm
    ctx.fillStyle = "#080e17";
    roundRect(ctx, -6, -4, 12, 22, 4);
    ctx.fill();

    const leverY = -2 + (1 - sw.anim) * 18;
    ctx.fillStyle = sw.on ? "#34d399" : "#fbbf24";
    roundRect(ctx, -14, leverY - 4, 28, 8, 3);
    ctx.fill();

    // Label plaque
    ctx.fillStyle = "rgba(5, 11, 20, 0.9)";
    roundRect(ctx, -30, 28, 60, 18, 4);
    ctx.fill();
    ctx.strokeStyle = sw.on ? "#10b981" : sw.color;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.font = '800 10px "Cascadia Code", Consolas, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = sw.on ? "#6ee7b7" : "#f1f7ff";
    ctx.fillText(`${sw.code} ${sw.on ? "ON" : "OFF"}`, 0, 37);

    ctx.restore();
  }

  function drawEnvObject(ctx, obj, time, isHover, isNear) {
    ctx.save();
    ctx.translate(obj.x + (obj.offsetX || 0), obj.y);

    if (isHover || isNear) {
      ctx.strokeStyle = obj.interacted && !obj.repeatable ? "#34d399" : "#38bdf8";
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.65 + 0.3 * Math.sin(time * 5);
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    if (obj.type === "terminal") {
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      roundRect(ctx, -22, -16, 44, 42, 6);
      ctx.fill();
      ctx.fillStyle = "#1c2a3d";
      roundRect(ctx, -22, -22, 44, 42, 6);
      ctx.fill();
      ctx.strokeStyle = "#4d6e91";
      ctx.lineWidth = 2;
      ctx.stroke();
      // Glowing CRT screen
      const flick = 0.8 + 0.2 * Math.sin(time * 12);
      ctx.fillStyle = obj.interacted ? `rgba(16,185,129,${flick})` : `rgba(56,189,248,${flick})`;
      ctx.fillRect(-15, -15, 30, 18);
      ctx.fillStyle = "#08121f";
      for (let i = 0; i < 3; i++) ctx.fillRect(-12, -12 + i * 5, 18 + (i % 2) * 5, 2);
    } else if (obj.type === "crate") {
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      roundRect(ctx, -22, -14, 44, 34, 5);
      ctx.fill();
      ctx.fillStyle = obj.interacted ? "#283548" : "#8a5a18";
      roundRect(ctx, -22, -18, 44, 32, 5);
      ctx.fill();
      ctx.strokeStyle = obj.interacted ? "#475569" : "#f59e0b";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = obj.interacted ? "#10b981" : "#fef08a";
      ctx.fillRect(-6, -6, 12, 8);
    } else if (obj.type === "minecart") {
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      roundRect(ctx, -30, -14, 60, 32, 6);
      ctx.fill();
      ctx.fillStyle = "#334155";
      roundRect(ctx, -28, -18, 56, 28, 5);
      ctx.fill();
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 2;
      ctx.stroke();
      // Raw cobalt ore inside cart
      for (let i = -1; i <= 1; i++) {
        ctx.fillStyle = i === 0 ? "#7dd3fc" : "#0ea5e9";
        ctx.beginPath();
        ctx.arc(i * 12, -4, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (obj.type === "beacon") {
      ctx.fillStyle = "#1f2d40";
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = obj.lit ? "#fbbf24" : "#64748b";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = obj.lit ? "#fef08a" : "#334155";
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      if (obj.lit) {
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 190);
        g.addColorStop(0, "rgba(253, 224, 71, 0.34)");
        g.addColorStop(1, "rgba(253, 224, 71, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 190, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (obj.type === "relief") {
      ctx.fillStyle = "#1b2636";
      roundRect(ctx, -22, -16, 44, 32, 7);
      ctx.fill();
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(0, -2, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef2f2";
      ctx.font = '800 8px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("VENT", 0, -2);
    } else if (obj.type === "crystal") {
      drawCrystalCluster(ctx, 0, 0, 1.25, 0.15, time, 1.25, obj.interacted);
    } else if (obj.type === "charger") {
      const ready = (obj.cooldown || 0) <= 0;
      ctx.fillStyle = "#162233";
      roundRect(ctx, -20, -20, 40, 40, 8);
      ctx.fill();
      ctx.strokeStyle = ready ? "#38bdf8" : "#475569";
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = ready ? "#7dd3fc" : "#334155";
      ctx.beginPath();
      ctx.moveTo(2, -13);
      ctx.lineTo(-7, 2);
      ctx.lineTo(0, 2);
      ctx.lineTo(-2, 13);
      ctx.lineTo(7, -2);
      ctx.lineTo(0, -2);
      ctx.closePath();
      ctx.fill();
    } else if (obj.type === "checkpoint") {
      ctx.fillStyle = "#162233";
      roundRect(ctx, -20, -20, 40, 40, 8);
      ctx.fill();
      ctx.strokeStyle = obj.interacted ? "#10b981" : "#38bdf8";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = obj.interacted ? "#34d399" : "#7dd3fc";
      ctx.font = '800 10px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("CP", 0, 0);
    } else if (obj.type === "timelock") {
      ctx.fillStyle = "#1e293b";
      roundRect(ctx, -18, -18, 36, 36, 6);
      ctx.fill();
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawExitDoor(ctx, door, traysDoneCount, time, isHover, isNear) {
    ctx.save();

    // Doorway recess floor glow
    const open = door.openProgress;
    const midY = door.y + door.h / 2;
    if (door.unlocked) {
      const g = ctx.createRadialGradient(door.x + 28, midY, 8, door.x + 28, midY, 170);
      g.addColorStop(0, "rgba(52, 211, 153, 0.45)");
      g.addColorStop(0.55, "rgba(16, 185, 129, 0.16)");
      g.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(door.x + 28, midY, 170, 0, Math.PI * 2);
      ctx.fill();
    }

    // Exterior elevator shaft beyond door
    ctx.fillStyle = door.unlocked ? "#06251f" : "#060a10";
    ctx.fillRect(door.x, door.y, door.w + 26, door.h);

    if (door.unlocked) {
      // Glowing Sector 02 lift threshold stripes
      ctx.strokeStyle = "rgba(52, 211, 153, 0.55)";
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = -time * 40;
      ctx.beginPath();
      ctx.moveTo(door.x + 30, door.y + 18);
      ctx.lineTo(door.x + 30, door.y + door.h - 18);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Sliding heavy blast door leaves (top & bottom retracting!)
    const halfH = door.h / 2;
    const slide = open * (halfH - 12);

    const drawLeaf = (ly, lh) => {
      const grad = ctx.createLinearGradient(door.x, ly, door.x + door.w, ly);
      grad.addColorStop(0, "#1c2a3c");
      grad.addColorStop(0.5, "#364f6d");
      grad.addColorStop(1, "#141f2e");
      ctx.fillStyle = grad;
      ctx.fillRect(door.x, ly, door.w, lh);
      ctx.strokeStyle = door.unlocked ? "#10b981" : "#64748b";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(door.x + 1, ly + 1, door.w - 2, lh - 2);
    };

    drawLeaf(door.y - slide, halfH);
    drawLeaf(midY + slide, halfH);

    // 3 Glowing Lock Clamps mapped directly to Trays 1, 2, 3!
    for (let i = 0; i < 3; i++) {
      const unlockedClamp = i < traysDoneCount;
      const ly = door.y + 72 + i * 88;
      ctx.fillStyle = unlockedClamp ? "#10b981" : "#ef4444";
      ctx.shadowColor = unlockedClamp ? "#34d399" : "#ef4444";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(door.x - 14, ly, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = "#e2ecf8";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Door beacon sign
    ctx.fillStyle = "rgba(5, 11, 20, 0.9)";
    roundRect(ctx, door.x - 86, midY - 22, 68, 44, 7);
    ctx.fill();
    ctx.strokeStyle = door.unlocked ? "#10b981" : "#f59e0b";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = '800 10px "Cascadia Code", Consolas, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = door.unlocked ? "#34d399" : "#fbbf24";
    ctx.fillText(door.unlocked ? "OPEN" : "LOCKED", door.x - 52, midY - 6);
    ctx.fillStyle = "#e2ecf8";
    ctx.fillText(`${traysDoneCount}/3`, door.x - 52, midY + 9);

    if (door.unlocked && (isHover || isNear)) {
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.65 + 0.35 * Math.sin(time * 6);
      ctx.strokeRect(door.x - 18, door.y + 20, door.w + 26, door.h - 40);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  function drawPlayer(ctx, player, time) {
    ctx.save();
    ctx.translate(player.x, player.y);

    // Subtle idle breathing / stride bob
    const moving = player.speed > 12;
    const bob = moving ? Math.abs(Math.sin(player.walkPhase * 2)) * 3.5 : Math.sin(time * 2.8) * 1.1;

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.56)";
    ctx.beginPath();
    ctx.ellipse(0, 14, 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft rotating suit headlamp cone
    ctx.save();
    ctx.rotate(player.facing);
    const beam = ctx.createRadialGradient(12, 0, 8, 12, 0, 210);
    beam.addColorStop(0, "rgba(186, 230, 253, 0.34)");
    beam.addColorStop(0.45, "rgba(56, 189, 248, 0.12)");
    beam.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.arc(8, 0, 210, -0.46, 0.46);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Rotate character body toward facing direction
    ctx.save();
    ctx.translate(0, -bob);
    ctx.rotate(player.facing);

    // Animated boots / stride
    const stride = moving ? Math.sin(player.walkPhase * 2) * 7 : 0;
    ctx.fillStyle = "#1b2636";
    roundRect(ctx, -6 + stride, -12, 13, 8, 3);
    ctx.fill();
    roundRect(ctx, -6 - stride, 4, 13, 8, 3);
    ctx.fill();

    // Oxygen / steam backpack tank with pulsing LED
    ctx.fillStyle = "#1f2e42";
    roundRect(ctx, -18, -10, 10, 20, 4);
    ctx.fill();
    ctx.strokeStyle = "#527091";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = player.integrity > 50 ? "#38bdf8" : "#f59e0b";
    ctx.beginPath();
    ctx.arc(-13, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    // Industrial exo-suit torso & armored cobalt shoulder pads
    ctx.fillStyle = "#2b425e";
    roundRect(ctx, -10, -14, 20, 28, 8);
    ctx.fill();
    ctx.strokeStyle = "#7dd3fc";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Wrench arm (swings forward when interacting!)
    const swing = player.interactAnim > 0 ? Math.sin(player.interactAnim * Math.PI) * 1.1 : 0;
    ctx.save();
    ctx.translate(4, 13);
    ctx.rotate(0.25 - swing);
    ctx.fillStyle = "#334d6e";
    roundRect(ctx, -2, -4, 16, 7, 3);
    ctx.fill();
    // Cobalt wrench tool
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(11, -3, 12, 4);
    ctx.beginPath();
    ctx.arc(24, -1, 4.5, 0.5, Math.PI * 1.75);
    ctx.fill();
    ctx.restore();

    // Helmet dome
    ctx.fillStyle = "#dce8f5";
    ctx.beginPath();
    ctx.arc(1, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Glowing cyan visor
    ctx.fillStyle = "#0ea5e9";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.ellipse(6, 0, 6, 7.5, 0, -Math.PI * 0.48, Math.PI * 0.48);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Visor glint
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.ellipse(7, -2.5, 2.2, 3, -0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  function renderWorld(ctx, canvasW, canvasH, state, level, textures, particles, camera, time, hintTarget, hovered, nearest) {
    ctx.save();
    ctx.clearRect(0, 0, canvasW, canvasH);

    // Base deep abyssal background outside walls
    ctx.fillStyle = "#050910";
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Camera transform with subtle, smooth tremor-only shake
    const shakeX = state.shake > 0 ? Math.sin(time * 42) * state.shake * 3.5 : 0;
    const shakeY = state.shake > 0 ? Math.cos(time * 38) * state.shake * 3.5 : 0;
    ctx.translate(Math.round(canvasW / 2 - camera.x * camera.zoom + shakeX), Math.round(canvasH / 2 - camera.y * camera.zoom + shakeY));
    ctx.scale(camera.zoom, camera.zoom);

    // 1. Dark rocky cavern floor base
    ctx.fillStyle = textures.rockFloor;
    ctx.fillRect(0, 0, level.worldW, level.worldH);

    // Subtle mineral puddle reflections
    level.puddles.forEach((pd) => {
      const g = ctx.createRadialGradient(pd.x, pd.y, 2, pd.x, pd.y, pd.rx);
      g.addColorStop(0, "rgba(14, 165, 233, 0.22)");
      g.addColorStop(0.7, "rgba(10, 32, 54, 0.45)");
      g.addColorStop(1, "rgba(10, 20, 32, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(pd.x, pd.y, pd.rx, pd.ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Animated ceiling drip ripple
      const rPhase = (time * 0.75 + pd.x * 0.01) % 1;
      ctx.strokeStyle = `rgba(125, 211, 252, ${((1 - rPhase) * 0.38).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(pd.x, pd.y, rPhase * pd.rx * 0.65, rPhase * pd.ry * 0.65, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    // 2. Raised industrial steel decks & diamond-plate catwalks
    level.floors.forEach((fl) => {
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.fillRect(fl.x - 4, fl.y + 6, fl.w + 8, fl.h + 4);

      ctx.fillStyle = fl.type === "steel" ? textures.steelFloor : textures.grating;
      ctx.fillRect(fl.x, fl.y, fl.w, fl.h);

      // Caution hazard strip frame around main autoclave deck
      if (fl.type === "steel" && fl.w > 400) {
        ctx.strokeStyle = textures.hazard;
        ctx.lineWidth = 12;
        ctx.strokeRect(fl.x + 6, fl.y + 6, fl.w - 12, fl.h - 12);
      }

      ctx.strokeStyle = "rgba(92, 132, 172, 0.45)";
      ctx.lineWidth = 2;
      ctx.strokeRect(fl.x, fl.y, fl.w, fl.h);

      if (fl.label) {
        ctx.fillStyle = "rgba(125, 211, 252, 0.25)";
        ctx.font = '800 13px "Cascadia Code", Consolas, monospace';
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText(fl.label, fl.x + 18, fl.y + 18);
      }
    });

    // Painted directional floor decals
    level.decals.forEach((d) => {
      ctx.fillStyle = "rgba(251, 191, 36, 0.28)";
      ctx.font = '800 15px "Cascadia Code", Consolas, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(d.text, d.x, d.y);
    });

    // Minecart tracks in Entry Bay
    const r = level.rails;
    ctx.strokeStyle = "#4b382a";
    ctx.lineWidth = 5;
    for (let rx = r.x1; rx <= r.x2; rx += 22) {
      ctx.beginPath();
      ctx.moveTo(rx, r.y - 16);
      ctx.lineTo(rx, r.y + 16);
      ctx.stroke();
    }
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(r.x1, r.y - 11);
    ctx.lineTo(r.x2, r.y - 11);
    ctx.moveTo(r.x1, r.y + 11);
    ctx.lineTo(r.x2, r.y + 11);
    ctx.stroke();

    // Spinning floor ventilation fans
    level.fans.forEach((fan) => {
      ctx.save();
      ctx.translate(fan.x, fan.y);
      ctx.fillStyle = "#060b12";
      ctx.beginPath();
      ctx.arc(0, 0, fan.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.rotate(time * fan.speed);
      ctx.fillStyle = "#2b3e56";
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.ellipse(fan.r * 0.42, 0, fan.r * 0.42, fan.r * 0.16, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = "#4f6a89";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, fan.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(100,130,165,0.4)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-fan.r, 0);
      ctx.lineTo(fan.r, 0);
      ctx.moveTo(0, -fan.r);
      ctx.lineTo(0, fan.r);
      ctx.stroke();
      ctx.restore();
    });

    // Scattered basalt boulders
    level.rocks.forEach((rk) => {
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.beginPath();
      ctx.ellipse(rk.x + 2, rk.y + 6, rk.r * 1.1, rk.r * 0.72, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#233040";
      ctx.beginPath();
      ctx.ellipse(rk.x, rk.y, rk.r, rk.r * 0.78, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#35475e";
      ctx.beginPath();
      ctx.ellipse(rk.x - rk.r * 0.25, rk.y - rk.r * 0.2, rk.r * 0.45, rk.r * 0.28, -0.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Click-to-walk waypoint marker
    if (state.moveTarget) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 8);
      ctx.save();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.45 + 0.35 * pulse;
      ctx.beginPath();
      ctx.arc(state.moveTarget.x, state.moveTarget.y, 12 + pulse * 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Pipe Network & Power Conduits
    const s1On = state.switches.find((s) => s.id === "switch_s1").on;
    const s2On = state.switches.find((s) => s.id === "switch_s2").on;
    const s3On = state.switches.find((s) => s.id === "switch_s3").on;

    state.pipes.forEach((p) => {
      let active = false;
      let pressurized = false;
      if (p.exitLink) active = state.exitDoor.unlocked;
      else if (p.switchId) active = state.switches.find((s) => s.id === p.switchId).on;
      else if (p.bridge) {
        active = s1On && s2On && state.pressureA > 35;
        pressurized = s1On;
      } else if (p.valveId) {
        const v = state.valves.find((vl) => vl.id === p.valveId);
        active = time - v.lastUsed < 3.2 || (s1On && state.pressureA >= level.safeMin);
        pressurized = s1On || s3On;
      }
      drawPipePath(ctx, p, time, active, pressurized);
    });

    // 5. Decorative Glowing Cobalt Crystal Clusters
    level.decorCrystals.forEach((c) => {
      drawCrystalCluster(ctx, c.x, c.y, c.scale, c.rot, time, 0.95, false);
    });

    // 6. Sculpted Cavern Walls & Bulkheads (2.5D top cap + south beveled cliff face)
    level.walls.forEach((w) => {
      ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
      ctx.fillRect(w.x - 4, w.y + 12, w.w + 8, w.h + 4);

      if (w.kind === "bulkhead") {
        ctx.fillStyle = textures.steelFloor;
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = "#486485";
        ctx.lineWidth = 3;
        ctx.strokeRect(w.x + 1, w.y + 1, w.w - 2, w.h - 2);
      } else {
        ctx.fillStyle = textures.rockWall;
        ctx.fillRect(w.x, w.y, w.w, w.h);
        // Dark sculpted edge lip
        ctx.strokeStyle = "#2b3e55";
        ctx.lineWidth = 3;
        ctx.strokeRect(w.x + 1, w.y + 1, w.w - 2, w.h - 2);
        // Subtle south bevel face
        ctx.fillStyle = "rgba(5, 9, 16, 0.55)";
        ctx.fillRect(w.x, w.y + w.h - 14, w.w, 14);
      }
    });

    // 7. Moving Industrial Platforms (Level 2)
    if (state.platforms) {
      state.platforms.forEach((pl) => {
        ctx.save();
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        roundRect(ctx, pl.x - 4, pl.y + 8, pl.w + 8, pl.h + 4, 8);
        ctx.fill();
        ctx.fillStyle = textures.grating;
        roundRect(ctx, pl.x, pl.y, pl.w, pl.h, 8);
        ctx.fill();
        ctx.strokeStyle = state.tremorActive ? "#f59e0b" : "#38bdf8";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      });
    }

    // 7b. Interactive Environmental Objects
    state.objects.forEach((obj) => {
      drawEnvObject(ctx, obj, time, hovered === obj, nearest === obj);
    });

    // 8. Interconnected Autoclave System (2, 3, or 4 Nodes)
    state.machines.forEach((m) => {
      const psi = m.id === "nodeA" ? state.pressureA : m.id === "nodeB" ? state.pressureB : m.id === "nodeC" ? state.pressureC : state.pressureD;
      drawAutoclaveNode(ctx, m, state, time, psi, level.safeMin, level.safeMax, level.warnMax);
    });

    // 8a. Interactive Pipeline Diverters & Security Doors (Level 3)
    if (state.diverters) {
      state.diverters.forEach((dv) => {
        ctx.save();
        ctx.translate(dv.x, dv.y);
        ctx.fillStyle = "#162233";
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = dv.active ? "#10b981" : "#f59e0b";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = dv.active ? "#34d399" : "#fbbf24";
        ctx.font = '800 10px "Cascadia Code", Consolas, monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(dv.code, 0, 0);
        ctx.restore();
      });
    }
    if (state.securityDoors) {
      state.securityDoors.forEach((sd) => {
        ctx.save();
        ctx.fillStyle = sd.open ? "rgba(16, 185, 129, 0.16)" : "rgba(239, 68, 68, 0.65)";
        roundRect(ctx, sd.x, sd.y, sd.w, sd.h, 5);
        ctx.fill();
        ctx.strokeStyle = sd.open ? "#34d399" : "#f87171";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      });
    }
    if (state.steamLeaks) {
      state.steamLeaks.forEach((lk) => {
        if (!lk.active) return;
        ctx.save();
        ctx.fillStyle = "rgba(226, 232, 240, 0.24)";
        roundRect(ctx, lk.x, lk.y, lk.w, lk.h, 12);
        ctx.fill();
        ctx.strokeStyle = "rgba(248, 113, 113, 0.7)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      });
    }

    // 8b. Color-Coded Cycling Industrial Barriers (Level 2)
    if (state.barriers) {
      state.barriers.forEach((b) => {
        const col = b.phase === "RED" ? "#ef4444" : b.phase === "AMBER" ? "#f59e0b" : "#22d3ee";
        const alpha = b.phase === "CYAN" ? 0.2 : b.phase === "AMBER" ? 0.48 + 0.2 * Math.sin(time * 14) : 0.72;
        ctx.save();
        ctx.fillStyle = col;
        ctx.globalAlpha = alpha;
        roundRect(ctx, b.x, b.y, b.w, b.h, 6);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = col;
        ctx.lineWidth = b.phase === "CYAN" ? 1.5 : 3;
        ctx.stroke();
        ctx.fillStyle = "#f8fafc";
        ctx.font = '800 10px "Cascadia Code", Consolas, monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(b.phase, b.x + b.w / 2, b.y + b.h / 2);
        ctx.restore();
      });
    }

    // 8d. Central Glowing Reactor Core (Level 4)
    if (level.reactorCore) {
      const rc = level.reactorCore;
      const pulse = 0.75 + 0.25 * Math.sin(time * 6);
      const grad = ctx.createRadialGradient(rc.x, rc.y, 12, rc.x, rc.y, rc.r * 1.65);
      grad.addColorStop(0, "rgba(224, 242, 254, 0.95)");
      grad.addColorStop(0.45, `rgba(56, 189, 248, ${(0.65 * pulse).toFixed(2)})`);
      grad.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(rc.x, rc.y, rc.r * 1.65, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#7dd3fc";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(rc.x, rc.y, rc.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (state.magneticOres) {
      state.magneticOres.forEach((ore) => {
        ctx.save();
        ctx.translate(ore.x, ore.y);
        const pulse = 0.6 + 0.4 * Math.sin(time * 5 + ore.phase);
        ctx.strokeStyle = state.tremorActive ? `rgba(245, 158, 11, ${pulse})` : `rgba(56, 189, 248, ${pulse * 0.6})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, ore.r + 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.arc(0, 0, ore.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = state.tremorActive ? "#fbbf24" : "#38bdf8";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      });
    }

    // 9. Switches & Steam Valves
    state.switches.forEach((sw) => {
      drawSwitch(ctx, sw, time, hintTarget === sw.id, hovered === sw, nearest === sw);
    });

    state.valves.forEach((v) => {
      drawValve(ctx, v, time, hintTarget === v.id, hovered === v, nearest === v);
    });

    // 10. Exit Blast Door
    const doneCount = state.trays.filter((t) => t.status === "done").length;
    drawExitDoor(ctx, state.exitDoor, doneCount, time, hovered === state.exitDoor, nearest === state.exitDoor);

    // 11. Floating ambient cobalt dust motes & Player Character
    particles.drawAmbientMotes(ctx);
    drawPlayer(ctx, state.player, time);

    // 12. Steam clouds, sparks, glints & energy rings
    particles.draw(ctx);

    // 13. Warm & Cobalt Overhead Lamp Glow Pools (additive screen atmosphere!)
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    level.lamps.forEach((lamp) => {
      const f = 1 - lamp.flicker * 0.5 + lamp.flicker * Math.sin(time * 9 + lamp.x * 0.1);
      const grad = ctx.createRadialGradient(lamp.x, lamp.y, 4, lamp.x, lamp.y, lamp.r);
      grad.addColorStop(0, `rgba(${lamp.color}, ${(lamp.intensity * f).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${lamp.color}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, lamp.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 14. Dynamic floating arrow beacon & glowing pathway guide to next mission target
    if (hintTarget) {
      let tx = 0;
      let ty = 0;
      let found = false;
      const foundSw = state.switches.find((s) => s.id === hintTarget);
      const foundVl = state.valves.find((v) => v.id === hintTarget);
      if (foundSw) { tx = foundSw.x; ty = foundSw.y - 52; found = true; }
      else if (foundVl) { tx = foundVl.x; ty = foundVl.y - 52; found = true; }
      else if (hintTarget === "exit_door") {
        tx = state.exitDoor.x - 48;
        ty = state.exitDoor.y + state.exitDoor.h / 2 - 48;
        found = true;
      }
      if (found) {
        // Glowing blue pathway indicator line from player toward target
        const dist = Math.hypot(tx - state.player.x, (ty + 52) - state.player.y);
        if (dist > 70) {
          ctx.save();
          ctx.strokeStyle = hintTarget === "exit_door" ? "rgba(52, 211, 153, 0.35)" : "rgba(56, 189, 248, 0.35)";
          ctx.lineWidth = 3;
          ctx.setLineDash([10, 14]);
          ctx.lineDashOffset = -time * 48;
          ctx.beginPath();
          ctx.moveTo(state.player.x, state.player.y);
          ctx.lineTo(tx, ty + 52);
          ctx.stroke();
          ctx.setLineDash([]);

          // Directional compass arrow near player
          const ang = Math.atan2((ty + 52) - state.player.y, tx - state.player.x);
          const ax = state.player.x + Math.cos(ang) * 44;
          const ay = state.player.y + Math.sin(ang) * 44;
          ctx.translate(ax, ay);
          ctx.rotate(ang);
          ctx.fillStyle = hintTarget === "exit_door" ? "#34d399" : "#38bdf8";
          ctx.beginPath();
          ctx.moveTo(10, 0);
          ctx.lineTo(-5, -6);
          ctx.lineTo(-2, 0);
          ctx.lineTo(-5, 6);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        const bounce = Math.sin(time * 5.8) * 7;
        ctx.save();
        ctx.translate(tx, ty + bounce);
        ctx.fillStyle = hintTarget === "exit_door" ? "#34d399" : "#fbbf24";
        ctx.shadowColor = hintTarget === "exit_door" ? "#10b981" : "#f59e0b";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.lineTo(-9, -4);
        ctx.lineTo(9, -4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // 15. Diegetic Floating Interaction Prompt for Nearest/Hovered Object
    const activeTarget = hovered || nearest;
    if (activeTarget && state.mode === "playing") {
      const px = activeTarget.interactX !== undefined ? activeTarget.interactX : activeTarget.x + (activeTarget.offsetX || 0);
      const py = activeTarget.interactY !== undefined ? activeTarget.interactY : activeTarget.y - 46;
      let text = activeTarget.label || "INTERACT";
      if (activeTarget.deltaPsi !== undefined) {
        const sign = activeTarget.deltaPsi > 0 ? `+${activeTarget.deltaPsi}` : `${activeTarget.deltaPsi}`;
        text = `[E] ${activeTarget.code} • ${activeTarget.label} (${sign} PSI)`;
      } else if (activeTarget.on !== undefined) {
        text = `[E] ${activeTarget.code} • ${activeTarget.label}`;
      } else if (activeTarget.id === "exit_door") {
        text = activeTarget.unlocked ? "[E] EXIT TO SECTOR 02" : "LOCKED — STERILIZE 3/3 TRAYS";
      } else {
        text = `[E] ${activeTarget.label}`;
      }

      ctx.save();
      ctx.font = '700 12px "Cascadia Code", Consolas, monospace';
      const tw = ctx.measureText(text).width + 20;
      ctx.fillStyle = "rgba(5, 11, 20, 0.92)";
      roundRect(ctx, px - tw / 2, py - 24, tw, 24, 6);
      ctx.fill();
      ctx.strokeStyle = activeTarget.id === "exit_door" && activeTarget.unlocked ? "#34d399" : "#38bdf8";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = "#f1f7ff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, px, py - 12);
      ctx.restore();
    }

    // 16. Floating combat/valve status texts
    particles.drawTexts(ctx);

    ctx.restore();

    // 17. Magnetic Tremor Screen Distortion Overlay (Level 2)
    if (state.tremorActive) {
      ctx.save();
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.12 + 0.08 * Math.sin(time * 22)).toFixed(2)})`;
      ctx.lineWidth = 2;
      for (let y = (time * 180) % 48; y < canvasH; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvasW, y + Math.sin(time * 18 + y * 0.05) * 6);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function renderMinimap(ctx, mw, mh, state, level, hintTarget, time, camera, viewW, viewH) {
    ctx.clearRect(0, 0, mw, mh);
    ctx.fillStyle = "#060d18";
    ctx.fillRect(0, 0, mw, mh);

    const sx = mw / level.worldW;
    const sy = mh / level.worldH;

    // Floors
    ctx.fillStyle = "#162436";
    level.floors.forEach((f) => {
      ctx.fillRect(f.x * sx, f.y * sy, f.w * sx, f.h * sy);
    });

    // Walls
    ctx.fillStyle = "#09101a";
    ctx.strokeStyle = "#2b425c";
    ctx.lineWidth = 0.8;
    level.walls.forEach((w) => {
      ctx.fillRect(w.x * sx, w.y * sy, w.w * sx, w.h * sy);
      ctx.strokeRect(w.x * sx, w.y * sy, w.w * sx, w.h * sy);
    });

    // Autoclave nodes
    state.machines.forEach((m) => {
      ctx.fillStyle = m.id === "nodeA" ? "#0ea5e9" : "#8b5cf6";
      ctx.fillRect(m.x * sx, m.y * sy, m.w * sx, m.h * sy);
    });

    // Switches
    state.switches.forEach((sw) => {
      const pulse = hintTarget === sw.id ? 1.5 + Math.sin(time * 7) * 0.6 : 1;
      ctx.fillStyle = sw.on ? "#34d399" : hintTarget === sw.id ? "#fbbf24" : "#a78bfa";
      ctx.beginPath();
      ctx.arc(sw.x * sx, sw.y * sy, 3.2 * pulse, 0, Math.PI * 2);
      ctx.fill();
    });

    // Valves
    state.valves.forEach((v) => {
      const pulse = hintTarget === v.id ? 1.5 + Math.sin(time * 7) * 0.6 : 1;
      ctx.fillStyle = hintTarget === v.id ? "#fbbf24" : v.color;
      ctx.beginPath();
      ctx.arc(v.x * sx, v.y * sy, 3.2 * pulse, 0, Math.PI * 2);
      ctx.fill();
    });

    // Unscanned environmental objects
    state.objects.forEach((obj) => {
      if (!obj.interacted && obj.type !== "relief") {
        ctx.fillStyle = "rgba(125, 211, 252, 0.55)";
        ctx.fillRect(obj.x * sx - 1.5, obj.y * sy - 1.5, 3, 3);
      }
    });

    // Dangerous zones on mini-map (barriers, steam leaks, magnetic ores)
    if (state.barriers) {
      state.barriers.forEach((b) => {
        ctx.fillStyle = b.phase === "RED" ? "#ef4444" : b.phase === "AMBER" ? "#f59e0b" : "#22d3ee";
        ctx.fillRect(b.x * sx, b.y * sy, Math.max(2, b.w * sx), Math.max(2, b.h * sy));
      });
    }
    if (state.steamLeaks) {
      state.steamLeaks.forEach((lk) => {
        if (!lk.active) return;
        ctx.fillStyle = "rgba(239, 68, 68, 0.55)";
        ctx.fillRect(lk.x * sx, lk.y * sy, lk.w * sx, lk.h * sy);
      });
    }
    if (state.magneticOres) {
      state.magneticOres.forEach((ore) => {
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(ore.x * sx, ore.y * sy, 2.6, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Exit door
    const d = state.exitDoor;
    ctx.fillStyle = d.unlocked ? "#34d399" : "#ef4444";
    ctx.fillRect(d.x * sx - 1, d.y * sy, Math.max(4, d.w * sx), d.h * sy);

    // Live camera viewport frame
    if (camera && viewW && viewH) {
      const vw = (viewW / camera.zoom) * sx;
      const vh = (viewH / camera.zoom) * sy;
      const vx = camera.x * sx - vw / 2;
      const vy = camera.y * sy - vh / 2;
      ctx.strokeStyle = "rgba(125, 211, 252, 0.34)";
      ctx.lineWidth = 1;
      ctx.strokeRect(vx, vy, vw, vh);
    }

    // Player marker & facing cone
    const px = state.player.x * sx;
    const py = state.player.y * sy;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(state.player.facing);
    ctx.fillStyle = "rgba(56, 189, 248, 0.3)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 14, -0.5, 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#e0f2fe";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function renderGauge(ctx, w, h, psi, safeMin, safeMax, warnMax, maxPsi, accentColor) {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h - 8;
    const r = 48;
    const startA = Math.PI;
    const endA = Math.PI * 2;
    const span = endA - startA;

    // Background track
    ctx.lineCap = "butt";
    ctx.strokeStyle = "rgba(30, 41, 59, 0.85)";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(cx, cy, r, startA, endA);
    ctx.stroke();

    // Colored zones
    const arcSeg = (v1, v2, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 8.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, startA + span * (v1 / maxPsi), startA + span * (v2 / maxPsi));
      ctx.stroke();
    };
    arcSeg(0, safeMin, "rgba(56, 189, 248, 0.55)");
    arcSeg(safeMin, safeMax, "#10b981");
    arcSeg(safeMax, warnMax, "#f59e0b");
    arcSeg(warnMax, maxPsi, "#ef4444");

    // Tick marks
    ctx.strokeStyle = "rgba(226, 236, 248, 0.55)";
    ctx.lineWidth = 1.2;
    for (let v = 0; v <= maxPsi; v += 15) {
      const a = startA + span * (v / maxPsi);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r - 9), cy + Math.sin(a) * (r - 9));
      ctx.lineTo(cx + Math.cos(a) * (r - 15), cy + Math.sin(a) * (r - 15));
      ctx.stroke();
    }

    // Animated needle
    const clamped = Math.max(0, Math.min(maxPsi, psi));
    const nAng = startA + span * (clamped / maxPsi);
    ctx.save();
    ctx.shadowColor = psi > warnMax ? "#ef4444" : accentColor;
    ctx.shadowBlur = 8;
    ctx.strokeStyle = psi > warnMax ? "#fca5a5" : "#f8fafc";
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(nAng) * (r - 8), cy + Math.sin(nAng) * (r - 8));
    ctx.stroke();
    ctx.restore();

    // Hub cap
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#08101c";
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  return { renderWorld, renderMinimap, renderGauge };
})();
