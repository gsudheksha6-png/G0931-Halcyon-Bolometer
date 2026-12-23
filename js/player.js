(() => {
  const { player: cfg, palette } = window.HalcyonConfig;

  const INTERACT_RANGE = 68;
  const PLAYER_RADIUS = 13;

  function getColliders(state) {
    const colliders = [];

    // Central bolometer tripod & sensor nodes
    if (state.sensorRig) {
      colliders.push({ x: state.sensorRig.x, y: state.sensorRig.y - 6, r: 22, label: "Radiant Rig" });
      for (const node of state.sensorRig.nodes) {
        colliders.push({ x: node.x, y: node.y - 6, r: 17, label: node.label });
      }
    }

    // Level-specific environmental obstacles (basalt pillars, sunken spires)
    const levelObs = state.obstaclesByLevel && state.obstaclesByLevel[state.level];
    if (levelObs) {
      for (const ob of levelObs) colliders.push(ob);
    }

    // Active receding moon-tide eddies (Level 2 only)
    const lvlCfg = window.HalcyonConfig.levels[state.level];
    if (lvlCfg && lvlCfg.eddiesActive && state.eddies) {
      for (const eddy of state.eddies) {
        if (eddy.phase === "ACTIVE") {
          colliders.push({ x: eddy.x, y: eddy.y, r: eddy.r * 0.9, label: "Moon-Tide Eddy" });
        }
      }
    }

    // Mystical crystal spires
    if (state.crystals) {
      for (const c of state.crystals) {
        colliders.push({ x: c.x, y: c.y - 8, r: 14 * c.scale, label: "Crystal" });
      }
    }

    return colliders;
  }

  function resolveCollisions(state, p) {
    const colliders = getColliders(state);
    let hit = null;

    for (const col of colliders) {
      const dx = p.x - col.x;
      const dy = p.depthY - col.y;
      const minDist = PLAYER_RADIUS + col.r;
      const dist = Math.hypot(dx, dy);

      if (dist < minDist && dist > 0.0001) {
        const push = minDist - dist;
        const nx = dx / dist;
        const ny = dy / dist;
        p.x += nx * push;
        p.depthY += ny * push;
        hit = { x: col.x + nx * col.r, y: col.y + ny * col.r, label: col.label };
      }
    }

    // Subtle visual ripple feedback when bumping an obstacle (throttled)
    if (hit && (p.bumpCooldown || 0) <= 0) {
      p.bumpCooldown = 0.45;
      state.ripples.push({
        x: hit.x,
        y: Math.max(state.tideLevel + 6, hit.y + 10),
        r: 4,
        maxR: 26,
        alpha: 0.45,
      });
    }
  }

  function getInteractables(state) {
    const items = [];
    if (state.sensorRig) {
      for (const node of state.sensorRig.nodes) {
        items.push({
          id: node.id,
          type: "node",
          x: node.x,
          y: node.y - 26,
          label: node.status === "ONLINE" ? `${node.label} OK` : `Sync ${node.label}`,
          color: node.status === "ONLINE" ? palette.bioTeal : palette.amber,
          deltaTemp: 3.4,
        });
      }
    }
    for (const c of state.crystals) {
      items.push({
        id: `crystal-${c.x}`,
        x: c.x,
        y: c.y - 18 * c.scale,
        label: "Crystal",
        color: c.hue === "violet" ? palette.bioViolet : palette.bioTeal,
        deltaTemp: 2.6,
      });
    }
    for (const s of state.glowStones) {
      items.push({
        id: `stone-${s.x}`,
        x: s.x,
        y: s.y,
        label: "Runestone",
        color:
          s.glow === "amber"
            ? palette.amber
            : s.glow === "violet"
            ? palette.bioViolet
            : palette.bioTeal,
        deltaTemp: 1.8,
      });
    }
    return items;
  }

  function update(state, dt) {
    const p = state.player;
    const inp = state.input;

    // Horizontal + vertical input (WASD and Arrow keys)
    let inputX = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    let inputY = (inp.down ? 1 : 0) - (inp.up ? 1 : 0);

    if (inputX !== 0 || inputY !== 0) {
      inp.pointerTargetX = null;
    } else if (inp.pointerTargetX !== null) {
      const dx = inp.pointerTargetX - p.x;
      if (Math.abs(dx) > 6) inputX = Math.sign(dx);
      else inp.pointerTargetX = null;
    }

    // Normalize diagonal movement
    const mag = Math.hypot(inputX, inputY);
    if (mag > 1) {
      inputX /= mag;
      inputY /= mag;
    }

    // Smooth acceleration & friction (or high-speed dash burst)
    if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);

    if (p.dashTimer > 0) {
      p.dashTimer = Math.max(0, p.dashTimer - dt);
      p.vx = p.dashDirX * cfg.speed * 2.85;
      p.vy = p.dashDirY * cfg.speed * 1.15;

      // Drain both CORE and AUX batteries during active dash (faster in Level 2)
      if (state.batteries) {
        const drainRate = state.level === 2 ? 78 : 52;
        state.batteries.core = Math.max(0, state.batteries.core - dt * drainRate);
        state.batteries.aux = Math.max(0, state.batteries.aux - dt * drainRate);
      }

      // Record glowing movement trail afterimage
      p.dashTrail.push({ x: p.x, y: p.y, dir: p.facing, alpha: 0.72 });
      if (p.dashTrail.length > 10) p.dashTrail.shift();

      // Emit dash energy particles
      if (state.particles.length < 72) {
        state.particles.push({
          x: p.x - p.dashDirX * 12,
          y: p.y - 10 + (Math.random() - 0.5) * 26,
          r: 1.8 + Math.random() * 2,
          vx: -p.dashDirX * (35 + Math.random() * 35),
          vy: (Math.random() - 0.5) * 22,
          alpha: 0.85,
          phase: Math.random() * Math.PI * 2,
          tint: "teal",
        });
      }
    } else {
      const accel = 980;
      const friction = 820;
      const targetVx = inputX * cfg.speed;
      const targetVy = inputY * (cfg.speed * 0.45);

      p.vx += (targetVx - p.vx) * Math.min(1, (inputX !== 0 ? accel : friction) * dt / cfg.speed);
      p.vy += (targetVy - p.vy) * Math.min(1, (inputY !== 0 ? accel : friction) * dt / cfg.speed);
    }

    // Fade existing dash trail
    for (let i = p.dashTrail.length - 1; i >= 0; i -= 1) {
      p.dashTrail[i].alpha -= dt * 3.2;
      if (p.dashTrail[i].alpha <= 0) p.dashTrail.splice(i, 1);
    }

    if (Math.abs(p.vx) < 2) p.vx = 0;
    if (Math.abs(p.vy) < 2) p.vy = 0;

    // Apply movement with strict playable boundaries and solid obstacle collisions
    if (p.bumpCooldown > 0) p.bumpCooldown = Math.max(0, p.bumpCooldown - dt);
    const minY = state.tideLevel - 46;
    const maxY = state.tideLevel + 28;
    p.x = Math.max(cfg.minX, Math.min(cfg.maxX, p.x + p.vx * dt));
    p.depthY = Math.max(minY, Math.min(maxY, (p.depthY ?? state.tideLevel - 16) + p.vy * dt));

    resolveCollisions(state, p);

    // Re-clamp to playable boundaries after collision push-out
    p.x = Math.max(cfg.minX, Math.min(cfg.maxX, p.x));
    p.depthY = Math.max(minY, Math.min(maxY, p.depthY));

    // Facing direction
    if (inputX > 0.05) p.facing = 1;
    else if (inputX < -0.05) p.facing = -1;

    // Walking animation phase
    const speedRatio = Math.min(1, Math.hypot(p.vx, p.vy) / cfg.speed);
    p.isMoving = speedRatio > 0.08;
    if (p.isMoving) {
      p.walkCycle = (p.walkCycle || 0) + dt * (6 + speedRatio * 5);
    } else {
      p.walkCycle = (p.walkCycle || 0) + dt * 1.8;
    }

    p.bobOffset = p.isMoving
      ? Math.abs(Math.sin(p.walkCycle)) * -3.5
      : Math.sin(p.walkCycle) * 1.1;
    p.y = p.depthY + p.bobOffset;
    p.wading = state.tideLevel < p.y + 24;

    // Nearest interactable object feedback
    const items = getInteractables(state);
    let nearest = null;
    let bestDist = INTERACT_RANGE;
    for (const item of items) {
      const d = Math.hypot(item.x - p.x, item.y - p.y);
      if (d < bestDist) {
        bestDist = d;
        nearest = item;
      }
    }
    state.nearbyObject = nearest;

    // Decay interaction tether & floating feedback callouts
    if (state.interactionFX && state.interactionFX.timer > 0) {
      state.interactionFX.timer = Math.max(0, state.interactionFX.timer - dt);
    }
    for (let i = state.feedbackTexts.length - 1; i >= 0; i -= 1) {
      const ft = state.feedbackTexts[i];
      ft.y -= 24 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.feedbackTexts.splice(i, 1);
    }
  }

  function triggerDash(state) {
    const p = state.player;
    if (p.dashTimer > 0 || p.dashCooldown > 0) return false;

    const bat = state.batteries;
    const minDashEnergy = state.level === 2 ? 22 : 12;
    if (bat && (bat.core < minDashEnergy || bat.aux < minDashEnergy)) {
      state.feedbackTexts.push({
        x: p.x,
        y: p.y - 48,
        text: `NEED ${minDashEnergy}% ENERGY`,
        color: "#ff7070",
        life: 0.9,
        maxLife: 0.9,
      });
      return false;
    }

    const inp = state.input;
    let dx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    let dy = (inp.down ? 1 : 0) - (inp.up ? 1 : 0);
    if (dx === 0 && dy === 0) dx = p.facing || 1;
    const mag = Math.hypot(dx, dy) || 1;
    p.dashDirX = dx / mag;
    p.dashDirY = dy / mag;
    if (dx !== 0) p.facing = Math.sign(dx);

    p.dashTimer = 0.22;
    p.dashCooldown = 1.2;
    state.ripples.push({
      x: p.x,
      y: Math.max(state.tideLevel + 6, p.y + 18),
      r: 8,
      maxR: 60,
      alpha: 0.65,
    });
    return true;
  }

  function triggerInteraction(state) {
    const target = state.nearbyObject;
    if (!target) return false;

    state.interactionFX = {
      x: target.x,
      y: target.y,
      color: target.color,
      timer: 0.75,
      maxTimer: 0.75,
    };

    if (target.type === "node" && window.HalcyonBolometer) {
      window.HalcyonBolometer.activateNode(state, target.id);
    }

    state.feedbackTexts.push({
      x: target.x,
      y: target.y - 26,
      text: target.type === "node" ? `${target.id.toUpperCase()} ONLINE` : `${target.label} +${target.deltaTemp.toFixed(1)}°C`,
      color: target.color,
      life: 1.15,
      maxLife: 1.15,
    });

    state.ripples.push({
      x: target.x,
      y: Math.max(state.tideLevel + 6, target.y + 12),
      r: 8,
      maxR: 62,
      alpha: 0.65,
    });

    return true;
  }

  function draw(ctx, state) {
    const { player: p, bolometer, time, nearbyObject, interactionFX, feedbackTexts } = state;
    const x = p.x;
    const y = p.y;
    const dir = p.facing;
    const stride = p.isMoving ? Math.sin(p.walkCycle) * 7 : 0;

    // Proximity highlight ring on nearby interactable object
    if (nearbyObject) {
      const pulse = 0.55 + 0.35 * Math.sin(time * 4.5);
      ctx.save();
      ctx.strokeStyle = nearbyObject.color;
      ctx.globalAlpha = pulse * 0.75;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(nearbyObject.x, nearbyObject.y, 18 + pulse * 4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = 0.9;
      ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#e8e3d5";
      ctx.fillText(`[E] ${nearbyObject.label}`, nearbyObject.x, nearbyObject.y - 26);
      ctx.restore();
    }

    // Active bolometer interaction tether beam
    if (interactionFX && interactionFX.timer > 0) {
      const ratio = interactionFX.timer / interactionFX.maxTimer;
      const rigX = x + dir * 20;
      const rigY = y - 16;
      ctx.save();
      ctx.strokeStyle = interactionFX.color;
      ctx.globalAlpha = ratio * 0.85;
      ctx.lineWidth = 2.6 * ratio + 0.6;
      ctx.beginPath();
      ctx.moveTo(rigX, rigY);
      ctx.quadraticCurveTo(
        (rigX + interactionFX.x) * 0.5,
        Math.min(rigY, interactionFX.y) - 18,
        interactionFX.x,
        interactionFX.y
      );
      ctx.stroke();
      ctx.restore();
    }

    // Bolometer lantern ambient glow
    const rigX = x + dir * 20;
    const rigY = y - 16 + Math.sin(time * 3.1) * 1.3;
    const auraRadius = 96 + bolometer.activePulse * 68;
    const aura = ctx.createRadialGradient(rigX, rigY, 4, rigX, rigY, auraRadius);
    aura.addColorStop(0, "rgba(229, 166, 87, 0.42)");
    aura.addColorStop(0.45, palette.amberGlow);
    aura.addColorStop(1, "rgba(229, 166, 87, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(rigX, rigY, auraRadius, 0, Math.PI * 2);
    ctx.fill();

    // Glowing dash movement afterimage trails
    if (p.dashTrail && p.dashTrail.length > 0) {
      for (const ghost of p.dashTrail) {
        ctx.save();
        ctx.translate(ghost.x, ghost.y);
        ctx.scale(ghost.dir, 1);
        ctx.globalAlpha = ghost.alpha * 0.55;
        ctx.fillStyle = palette.bioTeal;
        ctx.beginPath();
        ctx.moveTo(-12, 18);
        ctx.lineTo(-9, -18);
        ctx.lineTo(0, -32);
        ctx.lineTo(10, -18);
        ctx.lineTo(11, 18);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Draw explorer body
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);

    // Animated boots / legs
    ctx.strokeStyle = "#121820";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-4, 14);
    ctx.lineTo(-4 + stride, 24);
    ctx.moveTo(4, 14);
    ctx.lineTo(4 - stride, 24);
    ctx.stroke();

    // Flowing weathered cloak
    const hemSway = p.isMoving ? Math.sin(p.walkCycle * 1.2) * 3 : Math.sin(time * 2) * 1.4;
    ctx.fillStyle = "#10171f";
    ctx.beginPath();
    ctx.moveTo(-12 - hemSway, 18);
    ctx.lineTo(-9, -18);
    ctx.lineTo(0, -32);
    ctx.lineTo(10, -18);
    ctx.lineTo(11 + hemSway * 0.4, 18);
    ctx.closePath();
    ctx.fill();

    // Brass tidepool-eddy bolometer backpack frame
    ctx.fillStyle = "#5c4a32";
    ctx.fillRect(-13, -24, 6, 18);
    ctx.fillStyle = palette.bioTeal;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(-12, -19, 4, 6);
    ctx.globalAlpha = 1;

    // Cloak shoulder rim highlight
    ctx.strokeStyle = "rgba(229, 166, 87, 0.55)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(1, -24);
    ctx.lineTo(9, -15);
    ctx.stroke();

    // Hooded head & glowing visor slit
    ctx.fillStyle = "#18212b";
    ctx.beginPath();
    ctx.arc(1, -33, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(110, 231, 242, 0.85)";
    ctx.fillRect(4, -34, 4, 2);

    // Extended arm holding the bolometer lantern rig
    ctx.strokeStyle = "#1f2a35";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(6, -16);
    ctx.lineTo(20, -16);
    ctx.stroke();

    ctx.restore();

    // Bolometer lantern core & brass ring
    ctx.fillStyle = "#ffe5b8";
    ctx.beginPath();
    ctx.arc(rigX, rigY, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = palette.amber;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(rigX, rigY, 6.8, 0, Math.PI * 2);
    ctx.stroke();

    // Floating interaction feedback text
    for (const ft of feedbackTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  window.HalcyonPlayer = { update, draw, triggerInteraction, triggerDash };
})();
