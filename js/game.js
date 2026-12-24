// Cobalt Autoclave Mechanic — 2D Side-Scrolling Adventure Puzzle Engine
window.CobaltGame = window.CobaltGame || {};

(function () {
  const { Audio, Levels, Renderer } = window.CobaltGame;

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const minimapCanvas = document.getElementById("minimapCanvas");
  const minimapCtx = minimapCanvas.getContext("2d");

  const ui = {
    hudTop: document.getElementById("hud-top"),
    minimap: document.getElementById("hud-minimap"),
    controlsStrip: document.getElementById("hud-controls-strip"),
    levelNum: document.getElementById("hud-level-num"),
    levelName: document.getElementById("hud-level-name"),
    missionText: document.getElementById("hud-mission-text"),
    progressFill: document.getElementById("hud-progress-fill"),
    progressLabel: document.getElementById("hud-progress-label"),
    hp: document.getElementById("hud-hp"),
    psi: document.getElementById("hud-psi"),
    keys: document.getElementById("hud-keys"),
    toast: document.getElementById("hud-toast"),
    toastTitle: document.getElementById("toast-title"),
    toastMsg: document.getElementById("toast-msg"),
    home: document.getElementById("screen-home"),
    levels: document.getElementById("screen-levels"),
    levelsGrid: document.getElementById("levels-grid"),
    howto: document.getElementById("screen-howto"),
    settings: document.getElementById("screen-settings"),
    pause: document.getElementById("screen-pause"),
    puzzle: document.getElementById("screen-puzzle"),
    puzzleTitle: document.getElementById("puzzle-title"),
    puzzleDesc: document.getElementById("puzzle-desc"),
    puzzleBody: document.getElementById("puzzle-body"),
    victory: document.getElementById("screen-victory"),
    vicTitle: document.getElementById("vic-title"),
    vicSub: document.getElementById("vic-sub"),
    vicTime: document.getElementById("vic-time"),
    vicClues: document.getElementById("vic-clues"),
    vicAch: document.getElementById("vic-ach"),
    gameover: document.getElementById("screen-gameover")
  };

  let viewW = 1280, viewH = 720, camX = 0, lastTime = 0, elapsed = 0, toastTimer = 0;
  let currentLevelId = 1, level = null, state = null;
  const keysDown = Object.create(null);

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function showToast(title, msg, duration = 4) {
    ui.toastTitle.textContent = title;
    ui.toastMsg.textContent = msg;
    ui.toast.classList.remove("hidden");
    toastTimer = duration;
  }

  function hideAllScreens() {
    [ui.home, ui.levels, ui.howto, ui.settings, ui.pause, ui.puzzle, ui.victory, ui.gameover].forEach((el) => el.classList.add("hidden"));
  }

  function startLevel(num) {
    Audio.ensureContext();
    currentLevelId = num;
    level = Levels[num]();
    state = {
      mode: "playing",
      time: 0,
      hp: 100,
      energy: 100,
      keys: [],
      cells: 0,
      damageCooldown: 0,
      player: { x: level.spawn.x, y: level.spawn.y, vx: 0, vy: 0, w: 28, h: 52, grounded: false, facing: 1 }
    };
    camX = 0;
    hideAllScreens();
    ui.hudTop.classList.remove("hidden");
    ui.minimap.classList.remove("hidden");
    ui.controlsStrip.classList.remove("hidden");
    ui.levelNum.textContent = `LVL 0${num}`;
    ui.levelName.textContent = level.name;
    showToast(`LEVEL 0${num}: ${level.name}`, level.subtitle, 5);
    syncHud();
  }

  function syncHud() {
    if (!state || !level) return;
    ui.hp.textContent = String(Math.round(state.hp));
    if (ui.psi) ui.psi.textContent = `${Math.round(52 + Math.sin(elapsed * 1.5) * 4)} SAFE`;
    ui.keys.innerHTML = state.keys.map((k) => `<span class="key-chip">🔑 ${k}</span>`).join("");

    const total = level.interactables.length;
    const done = level.interactables.filter((i) => i.done).length;
    const pct = Math.round((done / total) * 100);
    ui.progressFill.style.width = `${pct}%`;
    ui.progressLabel.textContent = `${pct}%`;

    const nextObj = level.interactables.find((i) => !i.done);
    ui.missionText.textContent = nextObj ? `Objective: ${nextObj.label}` : "All objectives complete!";
  }

  function openPuzzle(obj) {
    state.mode = "puzzle";
    ui.puzzle.classList.remove("hidden");
    ui.puzzleTitle.textContent = obj.label;
    ui.puzzleBody.innerHTML = "";

    if (obj.type === "puzzle_wire") {
      ui.puzzleDesc.textContent = "Connect all 3 power nodes (C1 → C2 → C3) to restore the generator.";
      let step = 0;
      const grid = document.createElement("div");
      grid.className = "wire-grid";
      ["C1", "C2", "C3"].forEach((lbl, idx) => {
        const b = document.createElement("button");
        b.className = "puzzle-btn";
        b.textContent = lbl;
        b.onclick = () => {
          if (idx === step) {
            b.classList.add("active");
            step++;
            Audio.playSwitch(true);
            if (step === 3) {
              obj.done = true;
              state.keys.push(obj.givesKey);
              ui.puzzle.classList.add("hidden");
              state.mode = "playing";
              Audio.playCrystal();
              showToast("KEY ACQUIRED", `Obtained ${obj.givesKey}!`, 4);
              syncHud();
            }
          } else {
            Audio.playLocked();
          }
        };
        grid.appendChild(b);
      });
      ui.puzzleBody.appendChild(grid);
    } else if (obj.type === "puzzle_keypad") {
      ui.puzzleDesc.textContent = "Enter the 3-digit security code (Hint: found on the Access Card).";
      let entered = "";
      const disp = document.createElement("div");
      disp.className = "stat-pill";
      disp.style.textAlign = "center";
      disp.textContent = "---";
      ui.puzzleBody.appendChild(disp);

      const grid = document.createElement("div");
      grid.className = "keypad-grid";
      ["1", "2", "3", "4", "5", "6", "7", "8", "9"].forEach((d) => {
        const b = document.createElement("button");
        b.className = "puzzle-btn";
        b.textContent = d;
        b.onclick = () => {
          entered += d;
          disp.textContent = entered;
          Audio.playSwitch(true);
          if (entered.length === 3) {
            if (entered === obj.code) {
              obj.done = true;
              state.keys.push(obj.givesKey);
              ui.puzzle.classList.add("hidden");
              state.mode = "playing";
              Audio.playCrystal();
              showToast("ACCESS GRANTED", `Obtained ${obj.givesKey}!`, 4);
              syncHud();
            } else {
              entered = "";
              disp.textContent = "ERR";
              Audio.playLocked();
            }
          }
        };
        grid.appendChild(b);
      });
      ui.puzzleBody.appendChild(grid);
    } else if (obj.type === "puzzle_pressure") {
      ui.puzzleDesc.textContent = "Balance the Pressure Regulator into the 45–75 PSI safe zone.";
      let psi = 25;
      const disp = document.createElement("div");
      disp.className = "stat-pill";
      disp.style.textAlign = "center";
      disp.textContent = `${psi} PSI`;
      ui.puzzleBody.appendChild(disp);

      const row = document.createElement("div");
      row.className = "modal-actions";
      const addBtn = document.createElement("button");
      addBtn.className = "btn-primary";
      addBtn.textContent = "+20 PSI";
      addBtn.onclick = () => {
        psi += 20;
        disp.textContent = `${psi} PSI`;
        Audio.playValve(true, false);
        if (psi >= 45 && psi <= 75) {
          obj.done = true;
          state.keys.push(obj.givesKey);
          ui.puzzle.classList.add("hidden");
          state.mode = "playing";
          Audio.playCrystal();
          showToast("PRESSURE BALANCED", `Obtained ${obj.givesKey}!`, 4);
          syncHud();
        } else if (psi > 75) {
          psi = 25;
          disp.textContent = "RESET (25 PSI)";
          Audio.playLocked();
        }
      };
      row.appendChild(addBtn);
      ui.puzzleBody.appendChild(row);
    }
  }

  function interact(obj) {
    if (!obj || obj.done) return;
    if (obj.type === "clue") {
      obj.done = true;
      Audio.playCrystal();
      showToast(obj.label, obj.msg, 5);
    } else if (obj.type === "switch") {
      obj.done = true;
      const target = level.interactables.find((i) => i.id === obj.target);
      if (target) target.locked = false;
      Audio.playSwitch(true);
      showToast("SWITCH ACTIVATED", "Locked container is now open!", 4);
    } else if (obj.type === "container") {
      if (obj.locked) {
        Audio.playLocked();
        showToast("LOCKED", "Find and pull the Quarry Lever first.", 3);
        return;
      }
      obj.done = true;
      state.keys.push(obj.givesKey);
      Audio.playCrystal();
      showToast("KEY FOUND!", `Collected ${obj.givesKey}!`, 4);
    } else if (obj.type === "cell") {
      obj.done = true;
      state.cells += 1;
      Audio.playCrystal();
      showToast("COLLECTED", `${obj.label} acquired!`, 3);
    } else if (obj.type.startsWith("puzzle")) {
      if (obj.requiresCells && state.cells < obj.requiresCells) {
        Audio.playLocked();
        showToast("MISSING CELLS", `Collect ${obj.requiresCells} Energy Cell(s) first (${state.cells}/${obj.requiresCells}).`, 3.5);
        return;
      }
      if (obj.requiresPart) {
        const part = level.interactables.find((i) => i.id === obj.requiresPart);
        if (part && !part.done) {
          Audio.playLocked();
          showToast("MISSING COMPONENT", "Find the Regulator Component first.", 3.5);
          return;
        }
      }
      openPuzzle(obj);
    } else if (obj.type === "valve") {
      if (!state.keys.includes(obj.requiresKey)) {
        Audio.playLocked();
        showToast("VALVE LOCKED", `Requires ${obj.requiresKey} to unlock!`, 3.5);
        return;
      }
      obj.unlocked = true;
      obj.done = true;
      Audio.playSterilizeComplete(currentLevelId - 1);
      completeLevel();
    }
    syncHud();
  }

  function completeLevel() {
    state.mode = "victory";
    const unlocked = Math.max(Number(localStorage.getItem("cobalt_adv_unlocked") || "1"), Math.min(5, currentLevelId + 1));
    localStorage.setItem("cobalt_adv_unlocked", String(unlocked));
    localStorage.setItem(`cobalt_adv_done_${currentLevelId}`, "1");

    const mins = Math.floor(state.time / 60);
    const secs = Math.floor(state.time % 60);
    ui.vicTime.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    ui.vicClues.textContent = String(level.crystals.filter((c) => c.collected).length + state.cells);
    ui.vicAch.textContent = level.achievement;
    ui.vicTitle.textContent = currentLevelId === 5 ? "FACILITY RESTARTED!" : `LEVEL 0${currentLevelId} COMPLETE`;
    ui.vicSub.textContent = currentLevelId === 5 ? "All autoclave valves unlocked. The Cobalt Facility is online!" : `${level.name} secured.`;
    ui.victory.classList.remove("hidden");
  }

  function update(dt) {
    elapsed += dt;
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) ui.toast.classList.add("hidden");
    }
    if (!state || state.mode !== "playing") return;

    state.time += dt;
    if (state.damageCooldown > 0) state.damageCooldown -= dt;

    const p = state.player;
    const speed = 280;
    p.vx = 0;
    if (keysDown["KeyA"] || keysDown["ArrowLeft"]) { p.vx = -speed; p.facing = -1; }
    if (keysDown["KeyD"] || keysDown["ArrowRight"]) { p.vx = speed; p.facing = 1; }

    // Ladder climbing or jumping
    const onLadder = level.ladders.some((l) => p.x >= l.x - 10 && p.x <= l.x + l.w + 10 && p.y >= l.y && p.y <= l.y + l.h + 10);
    if (onLadder && (keysDown["KeyW"] || keysDown["ArrowUp"])) {
      p.vy = -210;
    } else {
      if ((keysDown["KeyW"] || keysDown["ArrowUp"] || keysDown["Space"]) && p.grounded) {
        p.vy = -560;
        p.grounded = false;
      }
      p.vy += 1350 * dt;
    }

    p.x = Math.max(20, Math.min(level.worldW - 20, p.x + p.vx * dt));
    const prevY = p.y;
    p.y += p.vy * dt;
    p.grounded = false;

    level.platforms.forEach((pl) => {
      if (pl.moving) {
        const prevX = pl.x;
        pl.x += pl.speed * pl.dir * dt;
        if (pl.x <= pl.minX || pl.x >= pl.maxX) pl.dir *= -1;
        pl.dx = pl.x - prevX;
      }
      if (p.x + 12 > pl.x && p.x - 12 < pl.x + pl.w && prevY <= pl.y && p.y >= pl.y && p.vy >= 0) {
        p.y = pl.y;
        p.vy = 0;
        p.grounded = true;
        if (pl.moving && pl.dx) p.x += pl.dx;
      }
    });

    // Moving Scanners & Hazards
    level.scanners.forEach((sc) => {
      sc.x += sc.speed * sc.dir * dt;
      if (sc.x <= sc.minX || sc.x + sc.w >= sc.maxX) sc.dir *= -1;
      if (Math.abs(p.x - (sc.x + sc.w / 2)) < 24 && p.y > sc.y && state.damageCooldown <= 0) {
        state.damageCooldown = 1.0;
        state.hp = Math.max(0, state.hp - 25);
        Audio.playWarning(true);
        showToast("SCANNER HIT!", "Avoid red security scanners (−25% HP).", 2.5);
        syncHud();
      }
    });

    level.hazards.forEach((hz) => {
      if (p.x > hz.x && p.x < hz.x + hz.w && p.y >= hz.y - 24 && state.damageCooldown <= 0) {
        state.damageCooldown = 1.0;
        state.hp = Math.max(0, state.hp - 20);
        Audio.playSteam(0.4, 0.2);
        showToast("HAZARD!", `${hz.label} (−20% HP).`, 2.5);
        syncHud();
      }
    });

    if (state.hp <= 0) {
      state.mode = "gameover";
      ui.gameover.classList.remove("hidden");
    }

    // Checkpoints & Crystals
    level.checkpoints.forEach((cp) => {
      if (!cp.active && Math.hypot(p.x - cp.x, p.y - cp.y) < 42) {
        cp.active = true;
        state.hp = Math.min(100, state.hp + 25);
        Audio.playCrystal();
        showToast("CHECKPOINT", "Progress saved & +25% HP restored!", 3);
        syncHud();
      }
    });

    level.crystals.forEach((cr) => {
      if (!cr.collected && Math.hypot(p.x - cr.x, p.y - 20 - cr.y) < 36) {
        cr.collected = true;
        Audio.playCrystal();
        showToast("COBALT CRYSTAL", "Bonus crystal collected!", 2.5);
      }
    });

    // Smooth side-scrolling camera
    const targetCamX = Math.max(0, Math.min(level.worldW - viewW, p.x - viewW * 0.4));
    camX += (targetCamX - camX) * Math.min(1, dt * 6);
  }

  function frame(now) {
    if (!lastTime) lastTime = now;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);

    if (state && level) {
      const nearest = level.interactables.find((o) => Math.hypot(state.player.x - o.x, state.player.y - 24 - o.y) < 58);
      Renderer.render(ctx, viewW, viewH, state, level, camX, elapsed, nearest);
      Renderer.renderMinimap(minimapCtx, minimapCanvas.width, minimapCanvas.height, state, level);
    } else {
      const demo = Levels[1]();
      Renderer.render(ctx, viewW, viewH, { player: { x: 200, y: 560, facing: 1 } }, demo, 0, elapsed, null);
    }
    requestAnimationFrame(frame);
  }

  function renderLevelsGrid() {
    const unlocked = Number(localStorage.getItem("cobalt_adv_unlocked") || "1");
    ui.levelsGrid.innerHTML = "";
    for (let i = 1; i <= 5; i++) {
      const lv = Levels[i]();
      const isOk = i <= unlocked;
      const card = document.createElement("div");
      card.className = `level-card ${isOk ? "" : "locked"}`;
      card.innerHTML = `<div><div class="eyebrow">LEVEL 0${i}</div><h3>${lv.name}</h3><p>${lv.subtitle}</p></div><button class="${isOk ? "btn-primary" : "btn-secondary"}" ${isOk ? "" : "disabled"}>${isOk ? "PLAY" : "LOCKED"}</button>`;
      if (isOk) card.querySelector("button").onclick = () => startLevel(i);
      ui.levelsGrid.appendChild(card);
    }
  }

  window.addEventListener("resize", resize);
  window.addEventListener("keydown", (e) => {
    keysDown[e.code] = true;
    if (e.code === "KeyE" && state && state.mode === "playing") {
      const nearest = level.interactables.find((o) => Math.hypot(state.player.x - o.x, state.player.y - 24 - o.y) < 58);
      if (nearest) interact(nearest);
    }
    if (e.code === "KeyH" && state && state.mode === "playing") {
      const nextObj = level.interactables.find((i) => !i.done);
      showToast("HINT", nextObj ? `Head toward ${nextObj.label} and press [E].` : "Level complete!", 4);
    }
    if (e.code === "Escape" && state && (state.mode === "playing" || state.mode === "paused")) {
      state.mode = state.mode === "playing" ? "paused" : "playing";
      ui.pause.classList.toggle("hidden", state.mode !== "paused");
    }
  });
  window.addEventListener("keyup", (e) => { keysDown[e.code] = false; });

  document.getElementById("btn-play").onclick = () => startLevel(1);
  document.getElementById("btn-levels").onclick = () => { renderLevelsGrid(); ui.levels.classList.remove("hidden"); };
  document.getElementById("btn-levels-back").onclick = () => ui.levels.classList.add("hidden");
  document.getElementById("btn-howto").onclick = () => ui.howto.classList.remove("hidden");
  document.getElementById("btn-howto-back").onclick = () => ui.howto.classList.add("hidden");
  document.getElementById("btn-settings").onclick = () => ui.settings.classList.remove("hidden");
  document.getElementById("btn-settings-back").onclick = () => ui.settings.classList.add("hidden");
  document.getElementById("set-sfx").onclick = (e) => { e.target.textContent = Audio.toggleMute() ? "OFF" : "ON"; };
  document.getElementById("set-fullscreen").onclick = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  };
  document.getElementById("btn-hud-home").onclick = () => { state = null; hideAllScreens(); ui.hudTop.classList.add("hidden"); ui.controlsStrip.classList.add("hidden"); ui.home.classList.remove("hidden"); };
  document.getElementById("btn-pause").onclick = () => { if (state && state.mode === "playing") { state.mode = "paused"; ui.pause.classList.remove("hidden"); } };
  document.getElementById("btn-resume").onclick = () => { if (state) { state.mode = "playing"; ui.pause.classList.add("hidden"); } };
  document.getElementById("btn-pause-restart").onclick = () => startLevel(currentLevelId);
  document.getElementById("btn-pause-home").onclick = () => { state = null; hideAllScreens(); ui.hudTop.classList.add("hidden"); ui.controlsStrip.classList.add("hidden"); ui.home.classList.remove("hidden"); };
  document.getElementById("btn-hint").onclick = () => {
    if (!level) return;
    const nextObj = level.interactables.find((i) => !i.done);
    showToast("HINT", nextObj ? `Head toward ${nextObj.label} and press [E].` : "Level complete!", 4);
  };
  document.getElementById("btn-puzzle-close").onclick = () => { ui.puzzle.classList.add("hidden"); if (state) state.mode = "playing"; };
  document.getElementById("btn-next-level").onclick = () => { if (currentLevelId < 5) startLevel(currentLevelId + 1); else { state = null; hideAllScreens(); ui.hudTop.classList.add("hidden"); ui.controlsStrip.classList.add("hidden"); ui.home.classList.remove("hidden"); } };
  document.getElementById("btn-vic-home").onclick = () => { state = null; hideAllScreens(); ui.hudTop.classList.add("hidden"); ui.controlsStrip.classList.add("hidden"); ui.home.classList.remove("hidden"); };
  document.getElementById("btn-fail-restart").onclick = () => startLevel(currentLevelId);
  document.getElementById("btn-fail-home").onclick = () => { state = null; hideAllScreens(); ui.hudTop.classList.add("hidden"); ui.controlsStrip.classList.add("hidden"); ui.home.classList.remove("hidden"); };

  resize();
  requestAnimationFrame(frame);
})();
