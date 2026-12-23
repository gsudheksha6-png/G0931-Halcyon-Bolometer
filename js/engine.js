(() => {
  const { width, height, maxDelta, waterLevelBase, player: playerCfg, bolometer: boloCfg, palette } =
    window.HalcyonConfig;

  class HalcyonEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.state = window.createInitialState();
      this.running = false;
      this.lastTimestamp = 0;
      this.rafId = null;

      this.hudTemp = document.getElementById("hud-temp");
      this.hudTide = document.getElementById("hud-tide");
      this.hudLevel = document.getElementById("hud-level");
      this.hudHeat = document.getElementById("hud-heat");
      this.hudScore = document.getElementById("hud-score");
      this.hudDash = document.getElementById("hud-dash");
      this.gaugeCore = document.getElementById("gauge-core");
      this.gaugeAux = document.getElementById("gauge-aux");
      this.fillCore = document.getElementById("fill-core");
      this.fillAux = document.getElementById("fill-aux");
      this.pctCore = document.getElementById("pct-core");
      this.pctAux = document.getElementById("pct-aux");
      this.objectiveText = document.getElementById("objective-text");
      this.scanAlign = document.getElementById("scan-align");
      this.scanTarget = document.getElementById("scan-target");
      this.scanPct = document.getElementById("scan-pct");
      this.scanFill = document.getElementById("scan-fill");
      this.levelModal = document.getElementById("level-modal");
      this.modalTitle = document.getElementById("modal-title");
      this.modalStats = document.getElementById("modal-stats");
      this.modalNextBtn = document.getElementById("modal-next-btn");
      this.dotNodeA = document.getElementById("dot-node-a");
      this.dotNodeB = document.getElementById("dot-node-b");
      this.dotRadiant = document.getElementById("dot-radiant");
      this.hudSensors = document.getElementById("hud-sensors");

      this.handleFrame = this.handleFrame.bind(this);
      this.handleKeyDown = this.handleKeyDown.bind(this);
      this.handleKeyUp = this.handleKeyUp.bind(this);
      this.handlePointerDown = this.handlePointerDown.bind(this);
      this.handlePointerUp = this.handlePointerUp.bind(this);
      this.handlePointerMove = this.handlePointerMove.bind(this);
      this.handleResize = this.handleResize.bind(this);

      this.bindEvents();
      this.handleResize();
    }

    bindEvents() {
      window.addEventListener("keydown", this.handleKeyDown);
      window.addEventListener("keyup", this.handleKeyUp);
      window.addEventListener("resize", this.handleResize);
      window.addEventListener("pointerup", this.handlePointerUp);
      this.canvas.addEventListener("pointerdown", this.handlePointerDown);
      this.canvas.addEventListener("pointermove", this.handlePointerMove);

      const touchControls = document.getElementById("touch-controls");
      if (touchControls) {
        touchControls.querySelectorAll("[data-action]").forEach((btn) => {
          const action = btn.getAttribute("data-action");
          const setActive = (active) => {
            if (action === "left") this.state.input.left = active;
            if (action === "right") this.state.input.right = active;
            if (action === "pulse" && active) this.triggerPulse();
          };
          btn.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            e.stopPropagation();
            setActive(true);
          });
          btn.addEventListener("pointerup", () => setActive(false));
          btn.addEventListener("pointercancel", () => setActive(false));
          btn.addEventListener("pointerleave", () => setActive(false));
        });
      }
    }

    handleResize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = width * dpr;
      this.canvas.height = height * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    handleKeyDown(e) {
      if (e.code === "ArrowLeft" || e.code === "KeyA") this.state.input.left = true;
      if (e.code === "ArrowRight" || e.code === "KeyD") this.state.input.right = true;
      if (e.code === "ArrowUp" || e.code === "KeyW") this.state.input.up = true;
      if (e.code === "ArrowDown" || e.code === "KeyS") this.state.input.down = true;
      if (e.code === "Digit1") this.setLevel(1);
      if (e.code === "Digit2") this.setLevel(2);
      if (e.code === "KeyE") {
        window.HalcyonPlayer.triggerInteraction(this.state);
      }
      if (e.code === "KeyF") this.state.input.scanning = true;
      if (e.code === "ShiftLeft" || e.code === "ShiftRight") {
        window.HalcyonPlayer.triggerDash(this.state);
      }
      if (e.code === "Space") {
        e.preventDefault();
        this.state.input.scanning = true;
        window.HalcyonPlayer.triggerInteraction(this.state);
        this.triggerPulse();
      }
    }

    setLevel(level) {
      const next = level === 2 ? 2 : 1;
      if (this.state.level === next) return;
      this.state.level = next;
      if (this.state.sensorRig && this.state.sensorRig.nodesByLevel) {
        this.state.sensorRig.nodes = this.state.sensorRig.nodesByLevel[next] || [];
      }
      const lvlCfg = window.HalcyonConfig.levels[next];
      if (this.hudLevel && lvlCfg) {
        this.hudLevel.textContent = lvlCfg.name.toUpperCase();
      }
    }

    handleKeyUp(e) {
      if (e.code === "ArrowLeft" || e.code === "KeyA") this.state.input.left = false;
      if (e.code === "ArrowRight" || e.code === "KeyD") this.state.input.right = false;
      if (e.code === "ArrowUp" || e.code === "KeyW") this.state.input.up = false;
      if (e.code === "ArrowDown" || e.code === "KeyS") this.state.input.down = false;
      if (e.code === "KeyF" || e.code === "Space") this.state.input.scanning = false;
    }

    handlePointerMove(e) {
      const rect = this.canvas.getBoundingClientRect();
      this.state.input.mouseX = ((e.clientX - rect.left) / rect.width) * width;
      this.state.input.mouseY = ((e.clientY - rect.top) / rect.height) * height;
    }

    handlePointerUp() {
      this.state.input.scanning = false;
    }

    handlePointerDown(e) {
      const rect = this.canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * width;
      const y = ((e.clientY - rect.top) / rect.height) * height;
      this.state.input.mouseX = x;
      this.state.input.mouseY = y;
      this.state.input.scanning = true;
      this.state.input.pointerTargetX = Math.max(playerCfg.minX, Math.min(playerCfg.maxX, x));
      this.triggerPulse(x, Math.min(height - 90, this.state.tideLevel - 10));
    }

    triggerPulse(x = this.state.player.x, y = this.state.player.y - 26) {
      const b = this.state.bolometer;
      if (b.cooldown > 0) return;
      const bat = this.state.batteries;
      if (bat && bat.aux < 10) {
        this.state.feedbackTexts.push({
          x: this.state.player.x,
          y: this.state.player.y - 46,
          text: "AUX BATTERY LOW",
          color: "#ff7070",
          life: 1.0,
          maxLife: 1.0,
        });
        return;
      }
      if (bat) bat.aux = Math.max(0, bat.aux - 12);
      b.activePulse = 1.0;
      b.pulseX = x;
      b.pulseY = y;
      b.cooldown = boloCfg.cooldown;
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this.handleFrame);
    }

    stop() {
      this.running = false;
      if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    }

    handleFrame(timestamp) {
      if (!this.running) return;
      const dt = Math.min((timestamp - this.lastTimestamp) / 1000, maxDelta);
      this.lastTimestamp = timestamp;

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame(this.handleFrame);
    }

    update(dt) {
      const s = this.state;
      s.time += dt;

      // Gentle breathing tide cycle
      const tideWave = Math.sin(s.time * 0.35);
      s.tideLevel = waterLevelBase + tideWave * 8;
      s.tidePhase = tideWave > 0.35 ? "RISING" : tideWave < -0.35 ? "LOW" : "STILL";

      // Update explorer movement, animations, boundaries, and interactions
      window.HalcyonPlayer.update(s, dt);
      if (window.HalcyonBolometer) window.HalcyonBolometer.update(s, dt);
      const p = s.player;
      const moveDir = p.isMoving ? p.facing : 0;

      // Bolometer pulse & ambient temperature reading
      const b = s.bolometer;
      if (b.cooldown > 0) b.cooldown = Math.max(0, b.cooldown - dt);
      if (b.activePulse > 0) {
        b.activePulse = Math.max(0, b.activePulse - dt / boloCfg.pulseDuration);
      }
      s.temperature =
        boloCfg.baseTemp +
        Math.sin(s.time * 0.8) * 0.3 +
        b.activePulse * 6.8 +
        Math.abs(p.x - 480) * -0.002;

      // Update receding moon-tide eddies (Level 2 only)
      const lvlCfg = window.HalcyonConfig.levels[s.level];
      if (lvlCfg && lvlCfg.eddiesActive && s.eddies) {
        for (const eddy of s.eddies) {
          const cycle = (s.time + eddy.offset) % eddy.period;
          if (cycle < eddy.warnTime) {
            eddy.phase = "WARNING";
            eddy.intensity = cycle / eddy.warnTime;
          } else if (cycle < eddy.warnTime + eddy.activeTime) {
            eddy.phase = "ACTIVE";
            eddy.intensity = 1;
          } else {
            eddy.phase = "CALM";
            eddy.intensity = 0;
          }
        }
      }

      // Drift ambient particles
      for (const part of s.particles) {
        part.x += part.vx * dt;
        part.y += part.vy * dt;
        if (part.y < 0) part.y = height * 0.78;
        if (part.x < 0) part.x = width;
        if (part.x > width) part.x = 0;
      }

      // Animate water ripples and spawn ambient / player ripples
      s.rippleTimer += dt;
      if (s.rippleTimer > (moveDir !== 0 ? 0.36 : 1.15) && s.ripples.length < 14) {
        s.rippleTimer = 0;
        s.ripples.push({
          x: moveDir !== 0 ? p.x : 180 + Math.random() * 600,
          y: s.tideLevel + 10 + Math.random() * 54,
          r: 6,
          maxR: moveDir !== 0 ? 48 : 66,
          alpha: moveDir !== 0 ? 0.5 : 0.34,
        });
      }
      for (let i = s.ripples.length - 1; i >= 0; i -= 1) {
        const rip = s.ripples[i];
        rip.r += 26 * dt;
        rip.alpha -= 0.22 * dt;
        if (rip.r >= rip.maxR || rip.alpha <= 0) s.ripples.splice(i, 1);
      }

      // Recharge both batteries inside designated recharge areas
      const bat = s.batteries;
      let recharging = false;
      if (bat && s.rechargeZones) {
        for (const z of s.rechargeZones) {
          if (z.level !== s.level) continue;
          if (Math.hypot(p.x - z.x, (p.y + 18) - z.y) <= z.r + 10) {
            recharging = true;
            break;
          }
        }
        if (recharging) {
          bat.core = Math.min(bat.max, bat.core + dt * 28);
          bat.aux = Math.min(bat.max, bat.aux + dt * 32);
        } else {
          // Gentle passive trickle recovery for AUX when not pulsing
          bat.aux = Math.min(bat.max, bat.aux + dt * 2.2);
        }
      }
      s.isRecharging = recharging;

      // Sync minimal HUD
      if (this.hudTemp) this.hudTemp.textContent = `${s.temperature.toFixed(1)}°C`;
      if (this.hudTide) this.hudTide.textContent = s.tidePhase;
      if (this.hudScore) this.hudScore.textContent = `${s.score}`;
      if (this.hudDash) {
        if (p.dashTimer > 0) {
          this.hudDash.textContent = "ACTIVE";
          this.hudDash.style.color = "#7df2df";
        } else if (p.dashCooldown > 0) {
          this.hudDash.textContent = `${p.dashCooldown.toFixed(1)}s`;
          this.hudDash.style.color = "#7f8c94";
        } else if (bat && (bat.core < (s.level === 2 ? 22 : 12) || bat.aux < (s.level === 2 ? 22 : 12))) {
          this.hudDash.textContent = "LOW PWR";
          this.hudDash.style.color = "#ff7070";
        } else {
          this.hudDash.textContent = "READY";
          this.hudDash.style.color = "#e5a657";
        }
      }
      if (this.hudHeat && s.heatSources) {
        const lvlSources = s.heatSources.filter((h) => h.level === s.level);
        const mapped = lvlSources.filter((h) => h.mapped).length;
        this.hudHeat.textContent = `${mapped}/${lvlSources.length}`;

        if (this.objectiveText) {
          const remaining = lvlSources.length - mapped;
          const allMapped = remaining === 0 && lvlSources.length > 0;
          const onlineNodes = s.sensorRig ? s.sensorRig.nodes.filter((n) => n.status === "ONLINE").length : 0;
          if (allMapped) {
            this.objectiveText.textContent = `${window.HalcyonConfig.levels[s.level].name} complete!`;
          } else if (s.level === 2 && onlineNodes < 2) {
            this.objectiveText.textContent = `Sync at least 2 sensor nodes (${onlineNodes}/4) to unlock scan`;
          } else {
            this.objectiveText.textContent = `Map heat sources (${mapped}/${lvlSources.length} · ${remaining} left)`;
          }
        }

        // Update sensor alignment & scanning progress bar
        const target = s.activeScanTarget;
        if (this.scanAlign && this.scanTarget && this.scanPct && this.scanFill) {
          if (target) {
            const pct = Math.round(target.scanProgress * 100);
            const isScanning = Boolean(s.input.scanning) && s.batteries.core > 0.5;
            this.scanAlign.textContent = isScanning ? "SCANNING" : "ALIGNED";
            this.scanAlign.classList.toggle("scanning", isScanning);
            this.scanAlign.classList.toggle("aligned", !isScanning);
            this.scanTarget.textContent = target.label;
            this.scanPct.textContent = `${pct}%`;
            this.scanFill.style.width = `${pct}%`;
          } else {
            this.scanAlign.textContent = "NO LOCK";
            this.scanAlign.classList.remove("scanning", "aligned");
            this.scanTarget.textContent = "Sweep beam to detect heat";
            this.scanPct.textContent = "0%";
            this.scanFill.style.width = "0%";
          }
        }

        if (
          mapped === lvlSources.length &&
          lvlSources.length > 0 &&
          !s.levelCompleted[s.level]
        ) {
          s.levelCompleted[s.level] = true;
          this.showLevelComplete(s.level, lvlSources.length);
        }
      }
      if (bat) {
        const corePct = Math.round(bat.core);
        const auxPct = Math.round(bat.aux);
        if (this.fillCore) this.fillCore.style.width = `${corePct}%`;
        if (this.fillAux) this.fillAux.style.width = `${auxPct}%`;
        if (this.pctCore) this.pctCore.textContent = `${corePct}%`;
        if (this.pctAux) this.pctAux.textContent = `${auxPct}%`;
        if (this.gaugeCore) {
          this.gaugeCore.classList.toggle("low", corePct <= bat.lowThreshold && !recharging);
          this.gaugeCore.classList.toggle("charging", recharging && corePct < 100);
        }
        if (this.gaugeAux) {
          this.gaugeAux.classList.toggle("low", auxPct <= bat.lowThreshold && !recharging);
          this.gaugeAux.classList.toggle("charging", recharging && auxPct < 100);
        }
      }
      if (s.sensorRig && this.hudSensors) {
        const nodes = s.sensorRig.nodes;
        const key = `${s.level}:${nodes.map((n) => (n.status === "ONLINE" ? "1" : "0")).join("")}:${s.sensorRig.radiantActive ? "1" : "0"}`;
        if (this._lastSensorKey !== key) {
          this._lastSensorKey = key;
          const letters = ["A", "B", "C", "D"];
          const dots = nodes
            .map((n, i) => `<span class="sensor-dot${n.status === "ONLINE" ? " online" : ""}">${letters[i] || i + 1}</span>`)
            .join("");
          const rad = `<span class="sensor-dot${s.sensorRig.radiantActive ? " radiant-online" : ""}">R</span>`;
          this.hudSensors.innerHTML = dots + rad;
        }
      }
    }

    drawPlayer(ctx) {
      const { player, bolometer, time } = this.state;
      const x = player.x;
      const y = player.y;
      const dir = player.facing;

      // Bolometer warm aura around lantern
      const lanternX = x + dir * 18;
      const lanternY = y - 16 + Math.sin(time * 3.1) * 1.4;
      const auraRadius = 92 + bolometer.activePulse * 64;
      const aura = ctx.createRadialGradient(lanternX, lanternY, 4, lanternX, lanternY, auraRadius);
      aura.addColorStop(0, "rgba(226, 162, 83, 0.38)");
      aura.addColorStop(0.45, palette.amberGlow);
      aura.addColorStop(1, "rgba(226, 162, 83, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(lanternX, lanternY, auraRadius, 0, Math.PI * 2);
      ctx.fill();

      // Cloaked explorer silhouette
      ctx.save();
      ctx.translate(x, y);

      // Cloak body
      ctx.fillStyle = "#0e1318";
      ctx.beginPath();
      ctx.moveTo(-11, 20);
      ctx.lineTo(-9, -20);
      ctx.lineTo(0, -34);
      ctx.lineTo(10, -20);
      ctx.lineTo(12, 20);
      ctx.closePath();
      ctx.fill();

      // Brass shoulder rim highlight
      ctx.strokeStyle = "rgba(226, 162, 83, 0.45)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(dir * 2, -26);
      ctx.lineTo(dir * 9, -16);
      ctx.stroke();

      // Hooded head
      ctx.fillStyle = "#161d24";
      ctx.beginPath();
      ctx.arc(0, -34, 8, 0, Math.PI * 2);
      ctx.fill();

      // Extended arm holding the bolometer lantern
      ctx.strokeStyle = "#1e2730";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(dir * 6, -16);
      ctx.lineTo(dir * 18, -16);
      ctx.stroke();

      ctx.restore();

      // Glowing Halcyon Bolometer lantern core
      ctx.fillStyle = "#ffe2b0";
      ctx.beginPath();
      ctx.arc(lanternX, lanternY, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = palette.amber;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(lanternX, lanternY, 6.2, 0, Math.PI * 2);
      ctx.stroke();
    }

    showLevelComplete(level, totalSources) {
      if (!this.levelModal) return;
      const lvlCfg = window.HalcyonConfig.levels[level];
      if (this.modalTitle && lvlCfg) {
        this.modalTitle.textContent = `${lvlCfg.name} Complete`;
      }
      if (this.modalStats) {
        this.modalStats.textContent = `All ${totalSources} heat sources mapped · Score ${this.state.score}`;
      }
      if (this.modalNextBtn) {
        this.modalNextBtn.style.display = level === 1 ? "inline-block" : "none";
      }
      this.levelModal.classList.remove("hidden");
    }

    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, width, height);

      window.HalcyonEnvironment.drawBackground(ctx, this.state);
      if (window.HalcyonBolometer) window.HalcyonBolometer.draw(ctx, this.state);
      window.HalcyonPlayer.draw(ctx, this.state);
      window.HalcyonEnvironment.drawForeground(ctx, this.state);
    }
  }

  window.HalcyonEngine = HalcyonEngine;
})();
