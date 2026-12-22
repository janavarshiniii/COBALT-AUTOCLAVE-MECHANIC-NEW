// Atmospheric particle effects, steam plumes, sparks, crystal glints, ripples & diegetic floating text
window.CobaltGame = window.CobaltGame || {};

window.CobaltGame.Particles = (function () {
  class ParticleSystem {
    constructor() {
      this.items = [];
      this.texts = [];
      this.rings = [];
      this.motes = [];
    }

    reset() {
      this.items = [];
      this.texts = [];
      this.rings = [];
      this.motes = [];
    }

    seedAmbientMotes(worldW, worldH, count = 75) {
      this.motes = [];
      for (let i = 0; i < count; i++) {
        this.motes.push({
          x: Math.random() * worldW,
          y: Math.random() * worldH,
          vx: (Math.random() - 0.5) * 14,
          vy: -4 - Math.random() * 10,
          r: 1.2 + Math.random() * 2.2,
          phase: Math.random() * Math.PI * 2,
          hue: Math.random() > 0.25 ? "56, 189, 248" : "251, 191, 36"
        });
      }
    }

    spawnSteamBurst(x, y, count = 14, dirAngle = -Math.PI / 2, spread = 0.85, speed = 95, tint = "210, 232, 248") {
      for (let i = 0; i < count; i++) {
        const a = dirAngle + (Math.random() - 0.5) * spread;
        const spd = speed * (0.45 + Math.random() * 0.85);
        this.items.push({
          type: "steam",
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 8 + Math.random() * 14,
          grow: 22 + Math.random() * 20,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.75,
          alpha: 0.34 + Math.random() * 0.24,
          rgb: tint
        });
      }
    }

    spawnAmbientSteam(x, y, vx = 8, vy = -26, size = 10, rgb = "198, 224, 245") {
      if (this.items.length > 340) return;
      this.items.push({
        type: "steam",
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: vx + (Math.random() - 0.5) * 12,
        vy: vy - Math.random() * 14,
        size,
        grow: 16 + Math.random() * 12,
        life: 0,
        maxLife: 1.0 + Math.random() * 0.7,
        alpha: 0.22,
        rgb
      });
    }

    spawnSparks(x, y, count = 10, rgb = "251, 191, 36") {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 65 + Math.random() * 145;
        this.items.push({
          type: "spark",
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 1.8 + Math.random() * 2.2,
          life: 0,
          maxLife: 0.28 + Math.random() * 0.32,
          alpha: 0.95,
          rgb
        });
      }
    }

    spawnCrystalGlint(x, y, count = 12) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 30 + Math.random() * 80;
        this.items.push({
          type: "glint",
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 16,
          size: 2 + Math.random() * 3.2,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.45,
          alpha: 0.95,
          rgb: Math.random() > 0.35 ? "56, 189, 248" : "186, 230, 253"
        });
      }
    }

    spawnDust(x, y) {
      if (this.items.length > 340) return;
      this.items.push({
        type: "steam",
        x: x + (Math.random() - 0.5) * 8,
        y: y + 10,
        vx: (Math.random() - 0.5) * 18,
        vy: -6 - Math.random() * 10,
        size: 3.5 + Math.random() * 3,
        grow: 10,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.2,
        alpha: 0.24,
        rgb: "148, 174, 200"
      });
    }

    spawnRing(x, y, color = "#38bdf8", maxRadius = 64, duration = 0.65, lineWidth = 3) {
      this.rings.push({ x, y, color, radius: 10, maxRadius, life: 0, duration, lineWidth });
    }

    spawnText(x, y, text, color = "#e0f2fe", size = 13) {
      this.texts.push({ x, y, text, color, size, life: 0, maxLife: 1.55, vy: -34 });
    }

    update(dt, worldW, worldH) {
      for (let i = this.items.length - 1; i >= 0; i--) {
        const p = this.items[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.items.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.type === "steam") {
          p.vx *= Math.pow(0.28, dt);
          p.vy *= Math.pow(0.45, dt);
          p.size += p.grow * dt;
        } else if (p.type === "spark") {
          p.vy += 180 * dt;
          p.vx *= Math.pow(0.4, dt);
        } else if (p.type === "glint") {
          p.vx *= Math.pow(0.35, dt);
          p.vy *= Math.pow(0.55, dt);
        }
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life += dt;
        if (r.life >= r.duration) {
          this.rings.splice(i, 1);
          continue;
        }
        const t = r.life / r.duration;
        r.radius = 10 + (r.maxRadius - 10) * (1 - Math.pow(1 - t, 3));
      }

      for (let i = this.texts.length - 1; i >= 0; i--) {
        const txt = this.texts[i];
        txt.life += dt;
        if (txt.life >= txt.maxLife) {
          this.texts.splice(i, 1);
          continue;
        }
        txt.y += txt.vy * dt;
        txt.vy *= Math.pow(0.42, dt);
      }

      for (let i = 0; i < this.motes.length; i++) {
        const m = this.motes[i];
        m.phase += dt * 1.8;
        m.x += (m.vx + Math.sin(m.phase) * 9) * dt;
        m.y += m.vy * dt;
        if (m.y < 10) {
          m.y = worldH - 20;
          m.x = Math.random() * worldW;
        }
        if (m.x < 10) m.x = worldW - 20;
        if (m.x > worldW - 10) m.x = 20;
      }
    }

    drawAmbientMotes(ctx) {
      for (let i = 0; i < this.motes.length; i++) {
        const m = this.motes[i];
        const pulse = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(m.phase));
        ctx.fillStyle = `rgba(${m.hue}, ${pulse.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    draw(ctx) {
      // Expanding energy/steam rings
      for (let i = 0; i < this.rings.length; i++) {
        const r = this.rings[i];
        const alpha = Math.max(0, 1 - r.life / r.duration);
        ctx.save();
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = alpha * 0.85;
        ctx.lineWidth = r.lineWidth * (0.4 + 0.6 * alpha);
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Main particles
      for (let i = 0; i < this.items.length; i++) {
        const p = this.items[i];
        const t = p.life / p.maxLife;
        const a = p.alpha * (1 - t);
        if (p.type === "steam") {
          const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.size);
          grad.addColorStop(0, `rgba(${p.rgb}, ${(a * 0.9).toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(${p.rgb}, ${(a * 0.42).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${p.rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.type === "spark") {
          ctx.strokeStyle = `rgba(${p.rgb}, ${a.toFixed(3)})`;
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04);
          ctx.stroke();
        } else if (p.type === "glint") {
          ctx.save();
          ctx.fillStyle = `rgba(${p.rgb}, ${a.toFixed(3)})`;
          ctx.translate(p.x, p.y);
          ctx.rotate(t * 2.5);
          const s = p.size;
          ctx.beginPath();
          ctx.moveTo(0, -s * 1.5);
          ctx.lineTo(s * 0.55, 0);
          ctx.lineTo(0, s * 1.5);
          ctx.lineTo(-s * 0.55, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    }

    drawTexts(ctx) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < this.texts.length; i++) {
        const txt = this.texts[i];
        const t = txt.life / txt.maxLife;
        const alpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.font = `700 ${txt.size}px "Cascadia Code", Consolas, monospace`;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = "rgba(4, 8, 16, 0.9)";
        ctx.strokeText(txt.text, txt.x, txt.y);
        ctx.fillStyle = txt.color;
        ctx.fillText(txt.text, txt.x, txt.y);
      }
      ctx.restore();
    }
  }

  return { ParticleSystem };
})();

