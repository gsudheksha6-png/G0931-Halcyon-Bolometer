(() => {
  const { width, height, palette, levels } = window.HalcyonConfig;

  const backdropCache = new Map();

  function getLevelTheme(level) {
    return levels[level] || levels[1];
  }

  function buildStaticBackdrop(level) {
    const theme = getLevelTheme(level);
    const offscreen = document.createElement("canvas");
    offscreen.width = width;
    offscreen.height = height;
    const ctx = offscreen.getContext("2d");

    // Sky / cavern vault gradient
    const sky = ctx.createLinearGradient(0, 0, 0, height * 0.76);
    sky.addColorStop(0, theme.skyTop);
    sky.addColorStop(0.55, theme.skyMid);
    sky.addColorStop(1, theme.skyHorizon);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Distant stars (visible in cove sky and through chamber skylight)
    ctx.fillStyle = "rgba(215, 232, 244, 0.5)";
    for (let i = 0; i < 48; i += 1) {
      const sx = (i * 197.3 + level * 73) % width;
      const sy = ((i * 89.7) % 210) + 12;
      const size = i % 6 === 0 ? 2 : 1.1;
      ctx.globalAlpha = 0.28 + ((i * 17) % 10) * 0.05;
      ctx.fillRect(sx, sy, size, size);
    }
    ctx.globalAlpha = 1;

    // Pale moon / oculus halo
    const halo = ctx.createRadialGradient(
      theme.moonX,
      theme.moonY,
      10,
      theme.moonX,
      theme.moonY,
      level === 2 ? 195 : 170
    );
    halo.addColorStop(0, "rgba(198, 216, 228, 0.42)");
    halo.addColorStop(0.35, level === 2 ? "rgba(155, 130, 212, 0.2)" : palette.moonGlow);
    halo.addColorStop(1, "rgba(130, 182, 208, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(theme.moonX, theme.moonY, 195, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = palette.moon;
    ctx.beginPath();
    ctx.arc(theme.moonX, theme.moonY, level === 2 ? 18 : 22, 0, Math.PI * 2);
    ctx.fill();

    // Far jagged basalt cliffs
    ctx.fillStyle = palette.cliffFar;
    ctx.beginPath();
    ctx.moveTo(0, 412);
    ctx.lineTo(0, 152);
    ctx.lineTo(86, 190);
    ctx.lineTo(175, 136);
    ctx.lineTo(265, 212);
    ctx.lineTo(350, 286);
    ctx.lineTo(596, 282);
    ctx.lineTo(688, 224);
    ctx.lineTo(792, 146);
    ctx.lineTo(886, 182);
    ctx.lineTo(width, 128);
    ctx.lineTo(width, 412);
    ctx.closePath();
    ctx.fill();

    // Level 2: overhead cavern vault framing the skylight
    if (level === 2) {
      ctx.fillStyle = "#080c14";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(width, 0);
      ctx.lineTo(width, 185);
      ctx.lineTo(840, 130);
      ctx.lineTo(710, 74);
      ctx.lineTo(590, 62);
      ctx.lineTo(480, 14);
      ctx.lineTo(368, 62);
      ctx.lineTo(250, 82);
      ctx.lineTo(120, 138);
      ctx.lineTo(0, 190);
      ctx.closePath();
      ctx.fill();

      // Stalactites hanging from vault
      const stalactites = [
        [152, 120, 18, 56],
        [218, 96, 14, 42],
        [312, 72, 22, 62],
        [648, 70, 20, 58],
        [744, 96, 16, 48],
        [814, 124, 22, 54],
      ];
      ctx.fillStyle = "#0c131d";
      for (const [sx, sy, w, h] of stalactites) {
        ctx.beginPath();
        ctx.moveTo(sx - w * 0.5, sy);
        ctx.lineTo(sx, sy + h);
        ctx.lineTo(sx + w * 0.5, sy);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Ruined stone archway silhouette in the distance
    const archX = 480;
    const archY = 304;
    ctx.fillStyle = "#111922";
    ctx.beginPath();
    ctx.moveTo(archX - 60, archY + 96);
    ctx.lineTo(archX - 54, archY - 30);
    ctx.lineTo(archX - 30, archY - 64);
    ctx.lineTo(archX + 34, archY - 60);
    ctx.lineTo(archX + 58, archY - 22);
    ctx.lineTo(archX + 62, archY + 96);
    ctx.lineTo(archX + 34, archY + 96);
    ctx.lineTo(archX + 30, archY - 12);
    ctx.arc(archX, archY - 12, 30, 0, Math.PI, true);
    ctx.lineTo(archX - 34, archY + 96);
    ctx.closePath();
    ctx.fill();

    // Mid basalt framing walls
    ctx.fillStyle = palette.cliffMid;
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, 198);
    ctx.lineTo(88, 232);
    ctx.lineTo(142, 312);
    ctx.lineTo(194, 378);
    ctx.lineTo(128, 434);
    ctx.lineTo(0, 448);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(width, height);
    ctx.lineTo(width, 192);
    ctx.lineTo(868, 226);
    ctx.lineTo(814, 306);
    ctx.lineTo(766, 376);
    ctx.lineTo(834, 432);
    ctx.lineTo(width, 444);
    ctx.closePath();
    ctx.fill();

    // Dark recessed chambers carved into the left & right cliffs
    drawDarkChamber(ctx, 56, 318, 46, 86, theme.accent);
    drawDarkChamber(ctx, 904, 314, 48, 92, theme.secondary);

    backdropCache.set(level, offscreen);
    return offscreen;
  }

  function drawDarkChamber(ctx, cx, baseY, rx, ry, glowColor) {
    // Deep cavern recess
    ctx.fillStyle = palette.chamberDark;
    ctx.beginPath();
    ctx.moveTo(cx - rx, baseY + 60);
    ctx.lineTo(cx - rx, baseY);
    ctx.quadraticCurveTo(cx - rx, baseY - ry, cx, baseY - ry);
    ctx.quadraticCurveTo(cx + rx, baseY - ry, cx + rx, baseY);
    ctx.lineTo(cx + rx, baseY + 60);
    ctx.closePath();
    ctx.fill();

    // Faint mystical inner rim glow
    const grad = ctx.createRadialGradient(cx, baseY - 12, 6, cx, baseY - 10, rx * 1.15);
    grad.addColorStop(0, "rgba(0, 0, 0, 0.8)");
    grad.addColorStop(0.65, `${glowColor}22`);
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 4, rx * 1.25, ry * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMoonbeams(ctx, state) {
    const theme = getLevelTheme(state.level);
    const shimmer = 0.06 + 0.025 * Math.sin(state.time * 0.9);
    ctx.save();
    ctx.globalCompositeOperation = "screen";

    const beams = [
      { topX: theme.moonX - 18, botX: 390, spread: 145 },
      { topX: theme.moonX + 12, botX: 560, spread: 120 },
    ];
    for (const b of beams) {
      const grad = ctx.createLinearGradient(b.topX, theme.moonY, b.botX, state.tideLevel + 60);
      grad.addColorStop(0, `rgba(176, 218, 236, ${shimmer * 1.5})`);
      grad.addColorStop(0.6, `rgba(110, 198, 214, ${shimmer})`);
      grad.addColorStop(1, "rgba(79, 224, 207, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(b.topX - 16, theme.moonY + 10);
      ctx.lineTo(b.topX + 16, theme.moonY + 10);
      ctx.lineTo(b.botX + b.spread, state.tideLevel + 70);
      ctx.lineTo(b.botX - b.spread * 0.6, state.tideLevel + 70);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function drawArchRuneGlow(ctx, state) {
    const theme = getLevelTheme(state.level);
    const pulse = 0.24 + 0.16 * Math.sin(state.time * 1.45);
    const runeGrad = ctx.createRadialGradient(480, 316, 2, 480, 316, 58);
    runeGrad.addColorStop(0, state.level === 2 ? `rgba(192, 132, 252, ${pulse + 0.14})` : `rgba(93, 212, 218, ${pulse})`);
    runeGrad.addColorStop(1, "rgba(93, 182, 196, 0)");
    ctx.fillStyle = runeGrad;
    ctx.beginPath();
    ctx.arc(480, 316, 58, 0, Math.PI * 2);
    ctx.fill();

    // Subtle floating rune sigil inside arch
    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = 0.35 + 0.2 * Math.sin(state.time * 2.1);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(480, 306 + Math.sin(state.time * 1.2) * 3, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function drawCrystals(ctx, state) {
    const { crystals, time } = state;
    for (const c of crystals) {
      const pulse = 0.72 + 0.28 * Math.sin(time * 2.2 + c.x * 0.05);
      const core = c.hue === "violet" ? "#e0b8ff" : palette.crystalCore;
      const edge = c.hue === "violet" ? palette.bioViolet : palette.crystalEdge;
      const glowRgb = c.hue === "violet" ? "168, 122, 232" : "79, 224, 207";

      // Ambient halo
      const haloR = 44 * c.scale;
      const halo = ctx.createRadialGradient(c.x, c.y - 20 * c.scale, 2, c.x, c.y - 20 * c.scale, haloR);
      halo.addColorStop(0, `rgba(${glowRgb}, ${0.32 * pulse})`);
      halo.addColorStop(1, `rgba(${glowRgb}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(c.x, c.y - 20 * c.scale, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Faceted crystal spire
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.tilt);
      ctx.scale(c.scale, c.scale);

      ctx.fillStyle = edge;
      ctx.beginPath();
      ctx.moveTo(-9, 6);
      ctx.lineTo(-11, -24);
      ctx.lineTo(0, -48);
      ctx.lineTo(11, -24);
      ctx.lineTo(9, 6);
      ctx.closePath();
      ctx.fill();

      // Bright inner facet
      ctx.fillStyle = core;
      ctx.globalAlpha = 0.85 * pulse;
      ctx.beginPath();
      ctx.moveTo(-2, 4);
      ctx.lineTo(-5, -22);
      ctx.lineTo(0, -46);
      ctx.lineTo(4, -22);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.restore();
    }
  }

  function drawGlowStones(ctx, state) {
    const { glowStones, tideLevel, time } = state;
    for (const s of glowStones) {
      const pulse = 0.5 + 0.3 * Math.sin(time * 1.9 + s.x * 0.04);
      const glowColor =
        s.glow === "amber"
          ? `rgba(229, 166, 87, ${pulse * 0.45})`
          : s.glow === "violet"
          ? `rgba(155, 130, 212, ${pulse * 0.45})`
          : `rgba(79, 224, 207, ${pulse * 0.45})`;

      // Soft under-glow on the water
      const under = ctx.createRadialGradient(s.x, s.y + 6, 6, s.x, s.y + 6, s.w * 0.72);
      under.addColorStop(0, glowColor);
      under.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = under;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 8, s.w * 0.75, s.h * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Basalt stepping stone
      ctx.fillStyle = palette.stone;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 4, s.w * 0.5, s.h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wet moonlit top edge
      ctx.fillStyle = palette.stoneHighlight;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y - 1, s.w * 0.42, s.h * 0.28, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      // Tiny glowing rune dot etched on top
      ctx.fillStyle = glowColor;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 1, 7, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();

      if (tideLevel < s.y + 12) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
        ctx.beginPath();
        ctx.ellipse(s.x, s.y + 9, s.w * 0.52, s.h * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawWater(ctx, state) {
    const { tideLevel, time, player, bolometer, ripples, level } = state;
    const theme = getLevelTheme(level);

    const waterGrad = ctx.createLinearGradient(0, tideLevel, 0, height);
    waterGrad.addColorStop(0, theme.waterSurface);
    waterGrad.addColorStop(0.45, "#0d202d");
    waterGrad.addColorStop(1, theme.waterDeep);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, tideLevel, width, height - tideLevel);

    // Glowing tidepool pocket in center
    const poolPulse = 0.2 + 0.08 * Math.sin(time * 1.6);
    const poolGrad = ctx.createRadialGradient(480, tideLevel + 48, 20, 480, tideLevel + 64, 290);
    poolGrad.addColorStop(0, level === 2 ? `rgba(155, 130, 212, ${poolPulse})` : `rgba(79, 224, 207, ${poolPulse})`);
    poolGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = poolGrad;
    ctx.fillRect(140, tideLevel, 680, 175);

    // Moon shimmer column on the tidepool
    for (let i = 0; i < 16; i += 1) {
      const y = tideLevel + 6 + i * 10;
      const wave = Math.sin(time * 2.1 + i * 0.9) * (6 + i * 0.6);
      const w = 38 + i * 7 + Math.sin(time * 1.3 + i) * 10;
      ctx.fillStyle = `rgba(176, 214, 228, ${0.16 - i * 0.008})`;
      ctx.fillRect(theme.moonX - w * 0.5 + wave, y, w, 2);
    }

    // Warm reflection of player's bolometer lantern
    const glowX = player.x + player.facing * 12;
    const reflect = ctx.createRadialGradient(glowX, tideLevel + 18, 6, glowX, tideLevel + 44, 125);
    reflect.addColorStop(0, "rgba(229, 166, 87, 0.3)");
    reflect.addColorStop(1, "rgba(229, 166, 87, 0)");
    ctx.fillStyle = reflect;
    ctx.fillRect(glowX - 135, tideLevel, 270, 130);

    // Shoreline wave lines & caustic foam
    ctx.strokeStyle = palette.foam;
    ctx.lineWidth = 1.5;
    for (let row = 0; row < 4; row += 1) {
      ctx.beginPath();
      const baseY = tideLevel + 3 + row * 19;
      for (let x = 0; x <= width; x += 28) {
        const y = baseY + Math.sin(x * 0.025 + time * (1.5 + row * 0.2) + row) * (2.6 - row * 0.4);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.globalAlpha = 0.45 - row * 0.09;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Animated concentric water ripples
    for (const r of ripples) {
      ctx.strokeStyle = `rgba(148, 228, 232, ${r.alpha})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(r.x, Math.max(tideLevel + 6, r.y), r.r, r.r * 0.26, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Active bolometer thermal ripple on water
    if (bolometer.activePulse > 0) {
      const progress = 1 - bolometer.activePulse;
      const radius = progress * window.HalcyonConfig.bolometer.pulseRadiusMax;
      ctx.strokeStyle = `rgba(229, 166, 87, ${bolometer.activePulse * 0.72})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(
        bolometer.pulseX,
        Math.max(tideLevel + 8, bolometer.pulseY + 26),
        radius,
        radius * 0.28,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
  }

  function drawBioluminescentFlora(ctx, state) {
    const { flora, time } = state;
    for (const f of flora) {
      const color = f.hue === "violet" ? palette.bioViolet : palette.bioTeal;
      for (let i = 0; i < f.fronds; i += 1) {
        const offset = (i - (f.fronds - 1) * 0.5) * 9;
        const sway = Math.sin(time * 1.85 + f.x * 0.02 + i) * 6.5;
        const tipX = f.x + offset + sway;
        const tipY = f.y - f.height;

        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.6;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(f.x + offset, f.y);
        ctx.quadraticCurveTo(f.x + offset + sway * 0.55, f.y - f.height * 0.55, tipX, tipY);
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.globalAlpha = 0.8 + 0.2 * Math.sin(time * 3 + i + f.x);
        ctx.beginPath();
        ctx.arc(tipX, tipY, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawForegroundLedges(ctx) {
    ctx.fillStyle = palette.cliffNear;
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, 442);
    ctx.lineTo(138, 456);
    ctx.lineTo(222, 514);
    ctx.lineTo(318, height);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(width, height);
    ctx.lineTo(width, 434);
    ctx.lineTo(816, 452);
    ctx.lineTo(742, 512);
    ctx.lineTo(652, height);
    ctx.closePath();
    ctx.fill();
  }

  function drawMistAndParticles(ctx, state) {
    const { particles, time } = state;

    // Low luminous mist band across the cove
    const mist = ctx.createLinearGradient(0, 320, 0, 424);
    mist.addColorStop(0, "rgba(26, 46, 58, 0)");
    mist.addColorStop(0.5, "rgba(42, 78, 92, 0.22)");
    mist.addColorStop(1, "rgba(18, 34, 44, 0)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, 320, width, 104);

    // Floating bioluminescent particles & embers
    for (const p of particles) {
      const pulse = 0.55 + 0.45 * Math.sin(time * 2.1 + p.phase);
      const rgb =
        p.tint === "amber"
          ? "238, 186, 118"
          : p.tint === "violet"
          ? "178, 148, 232"
          : "130, 232, 224";
      ctx.fillStyle = `rgba(${rgb}, ${p.alpha * pulse})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle dark fantasy vignette
    const vignette = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      height * 0.28,
      width * 0.5,
      height * 0.5,
      width * 0.66
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(3, 5, 9, 0.6)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
  }

  function drawRechargeZones(ctx, state) {
    if (!state.rechargeZones) return;
    const { time, player } = state;

    for (const z of state.rechargeZones) {
      if (z.level !== state.level) continue;
      const inside = Math.hypot(player.x - z.x, (player.y + 18) - z.y) <= z.r + 10;
      const pulse = 0.65 + 0.35 * Math.sin(time * (inside ? 5.2 : 2.2) + z.x * 0.04);

      ctx.save();
      // Ground glow ring
      const grad = ctx.createRadialGradient(z.x, z.y, 4, z.x, z.y, z.r + 8);
      grad.addColorStop(0, `rgba(125, 242, 223, ${inside ? 0.36 * pulse : 0.16 * pulse})`);
      grad.addColorStop(1, "rgba(79, 224, 207, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(z.x, z.y + 4, z.r + 8, (z.r + 8) * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      // Inscribed recharge rune ellipse
      ctx.strokeStyle = inside ? "#9effef" : "rgba(79, 224, 207, 0.55)";
      ctx.lineWidth = inside ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.ellipse(z.x, z.y + 4, z.r * 0.72, z.r * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Rising energy sparks when charging
      if (inside) {
        for (let i = 0; i < 4; i += 1) {
          const prog = (time * 1.4 + i * 0.25) % 1;
          const sx = z.x + Math.sin(time * 4 + i * 1.7) * 18;
          const sy = z.y - prog * 54;
          ctx.fillStyle = `rgba(170, 255, 242, ${(1 - prog) * 0.9})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Small label
      ctx.font = "600 8px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = inside ? "#c8fff5" : "rgba(125, 242, 223, 0.65)";
      ctx.fillText(inside ? "CHARGING..." : z.label, z.x, z.y + 24);
      ctx.restore();
    }
  }

  function drawLevelObstacles(ctx, state) {
    const list = state.obstaclesByLevel && state.obstaclesByLevel[state.level];
    if (!list || list.length === 0) return;

    for (const ob of list) {
      ctx.save();
      // Pillar shadow in tidepool
      ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
      ctx.beginPath();
      ctx.ellipse(ob.x, ob.y + 10, ob.r * 1.15, ob.r * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();

      // Basalt pillar body
      ctx.fillStyle = "#141d29";
      ctx.beginPath();
      ctx.moveTo(ob.x - ob.r * 0.85, ob.y + 8);
      ctx.lineTo(ob.x - ob.r * 0.65, ob.y - 38);
      ctx.lineTo(ob.x, ob.y - 48);
      ctx.lineTo(ob.x + ob.r * 0.65, ob.y - 38);
      ctx.lineTo(ob.x + ob.r * 0.85, ob.y + 8);
      ctx.closePath();
      ctx.fill();

      // Faint violet-cyan rim highlight
      ctx.strokeStyle = "rgba(155, 130, 212, 0.5)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ob.x - ob.r * 0.6, ob.y - 36);
      ctx.lineTo(ob.x, ob.y - 46);
      ctx.lineTo(ob.x + ob.r * 0.6, ob.y - 36);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawMoonTideEddies(ctx, state) {
    const lvlCfg = window.HalcyonConfig.levels[state.level];
    if (!lvlCfg || !lvlCfg.eddiesActive || !state.eddies) return;

    const { time } = state;
    for (const eddy of state.eddies) {
      if (eddy.phase === "CALM") continue;

      ctx.save();
      if (eddy.phase === "WARNING") {
        const blink = 0.45 + 0.45 * Math.sin(time * 12);
        ctx.strokeStyle = `rgba(255, 118, 118, ${blink})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.ellipse(eddy.x, eddy.y + 4, eddy.r, eddy.r * 0.38, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = "700 9px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = `rgba(255, 160, 140, ${blink})`;
        ctx.fillText("⚠ EDDY SURGE", eddy.x, eddy.y - 16);
      } else if (eddy.phase === "ACTIVE") {
        const pulse = 0.78 + 0.22 * Math.sin(time * 5);
        // Dark swirling vortex core
        const grad = ctx.createRadialGradient(eddy.x, eddy.y + 2, 4, eddy.x, eddy.y + 2, eddy.r + 6);
        grad.addColorStop(0, "rgba(8, 12, 26, 0.92)");
        grad.addColorStop(0.65, `rgba(155, 130, 212, ${0.55 * pulse})`);
        grad.addColorStop(1, "rgba(79, 224, 207, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(eddy.x, eddy.y + 4, eddy.r + 6, (eddy.r + 6) * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();

        // Spinning spiral arms
        ctx.translate(eddy.x, eddy.y + 4);
        ctx.scale(1, 0.42);
        ctx.rotate(time * 3.8);
        ctx.strokeStyle = "rgba(180, 232, 255, 0.72)";
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i += 1) {
          ctx.rotate((Math.PI * 2) / 3);
          ctx.beginPath();
          ctx.arc(10, 0, eddy.r * 0.52, 0, Math.PI * 1.15);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  window.HalcyonEnvironment = {
    drawBackground(ctx, state) {
      const cached = backdropCache.get(state.level) || buildStaticBackdrop(state.level);
      ctx.drawImage(cached, 0, 0);
      drawMoonbeams(ctx, state);
      drawArchRuneGlow(ctx, state);
      drawWater(ctx, state);
      drawCrystals(ctx, state);
      drawGlowStones(ctx, state);
      drawRechargeZones(ctx, state);
      drawLevelObstacles(ctx, state);
      drawMoonTideEddies(ctx, state);
    },
    drawForeground(ctx, state) {
      drawBioluminescentFlora(ctx, state);
      drawForegroundLedges(ctx);
      drawMistAndParticles(ctx, state);
    },
  };
})();
