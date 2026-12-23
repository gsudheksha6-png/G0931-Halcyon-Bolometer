(() => {
  const { width, height, palette } = window.HalcyonConfig;

  function drawSkyAndMoon(ctx, time) {
    const sky = ctx.createLinearGradient(0, 0, 0, height * 0.72);
    sky.addColorStop(0, palette.skyTop);
    sky.addColorStop(0.55, palette.skyMid);
    sky.addColorStop(1, palette.skyHorizon);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Distant faint stars
    ctx.fillStyle = "rgba(210, 224, 232, 0.45)";
    for (let i = 0; i < 42; i += 1) {
      const sx = ((i * 197.3) % width);
      const sy = ((i * 89.7) % 210) + 14;
      const twinkle = 0.4 + 0.6 * Math.sin(time * 1.1 + i * 2.1);
      ctx.globalAlpha = twinkle * 0.55;
      ctx.fillRect(sx, sy, i % 5 === 0 ? 2 : 1.2, i % 5 === 0 ? 2 : 1.2);
    }
    ctx.globalAlpha = 1;

    // Pale moon and atmospheric halo
    const moonX = 682;
    const moonY = 128;
    const halo = ctx.createRadialGradient(moonX, moonY, 12, moonX, moonY, 165);
    halo.addColorStop(0, "rgba(184, 201, 212, 0.36)");
    halo.addColorStop(0.35, palette.moonGlow);
    halo.addColorStop(1, "rgba(130, 172, 194, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 165, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = palette.moon;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 22, 0, Math.PI * 2);
    ctx.fill();

    // Subtle drifting cloud veil
    const drift = (time * 8) % (width + 260);
    ctx.fillStyle = "rgba(12, 22, 32, 0.42)";
    ctx.beginPath();
    ctx.ellipse(moonX + 18 - (drift * 0.15) + 40, moonY + 12, 140, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCliffsAndArch(ctx, time) {
    // Far cove cliffs
    ctx.fillStyle = palette.cliffFar;
    ctx.beginPath();
    ctx.moveTo(0, 410);
    ctx.lineTo(0, 165);
    ctx.lineTo(95, 195);
    ctx.lineTo(175, 142);
    ctx.lineTo(260, 218);
    ctx.lineTo(340, 290);
    ctx.lineTo(590, 286);
    ctx.lineTo(685, 228);
    ctx.lineTo(790, 150);
    ctx.lineTo(885, 188);
    ctx.lineTo(width, 130);
    ctx.lineTo(width, 410);
    ctx.closePath();
    ctx.fill();

    // Ruined stone archway silhouette in the distance
    const archX = 480;
    const archY = 305;
    ctx.fillStyle = "#121b22";
    ctx.beginPath();
    ctx.moveTo(archX - 58, archY + 95);
    ctx.lineTo(archX - 52, archY - 30);
    ctx.lineTo(archX - 30, archY - 62);
    ctx.lineTo(archX + 34, archY - 58);
    ctx.lineTo(archX + 56, archY - 22);
    ctx.lineTo(archX + 60, archY + 95);
    ctx.lineTo(archX + 34, archY + 95);
    ctx.lineTo(archX + 30, archY - 12);
    ctx.arc(archX, archY - 12, 30, 0, Math.PI, true);
    ctx.lineTo(archX - 34, archY + 95);
    ctx.closePath();
    ctx.fill();

    // Faint cold rune-glint inside the arch
    const pulse = 0.25 + 0.15 * Math.sin(time * 1.4);
    const runeGrad = ctx.createRadialGradient(archX, archY + 12, 2, archX, archY + 12, 52);
    runeGrad.addColorStop(0, `rgba(93, 182, 196, ${pulse})`);
    runeGrad.addColorStop(1, "rgba(93, 182, 196, 0)");
    ctx.fillStyle = runeGrad;
    ctx.beginPath();
    ctx.arc(archX, archY + 12, 52, 0, Math.PI * 2);
    ctx.fill();

    // Mid basalt framing walls
    ctx.fillStyle = palette.cliffMid;
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, 210);
    ctx.lineTo(82, 240);
    ctx.lineTo(136, 315);
    ctx.lineTo(188, 378);
    ctx.lineTo(124, 430);
    ctx.lineTo(0, 445);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(width, height);
    ctx.lineTo(width, 200);
    ctx.lineTo(870, 232);
    ctx.lineTo(818, 308);
    ctx.lineTo(772, 375);
    ctx.lineTo(836, 428);
    ctx.lineTo(width, 440);
    ctx.closePath();
    ctx.fill();
  }

  function drawSteppingStones(ctx, tideLevel) {
    const stones = [
      { x: 196, y: 394, w: 96, h: 24 },
      { x: 300, y: 384, w: 120, h: 28 },
      { x: 432, y: 398, w: 108, h: 22 },
      { x: 562, y: 390, w: 112, h: 24 },
      { x: 694, y: 396, w: 98, h: 22 },
    ];

    for (const s of stones) {
      ctx.fillStyle = palette.stone;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 4, s.w * 0.5, s.h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Moonlit wet top rim
      ctx.fillStyle = palette.stoneHighlight;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y - 1, s.w * 0.42, s.h * 0.28, 0, Math.PI, Math.PI * 2);
      ctx.fill();

      // Subtle waterline shadow
      if (tideLevel < s.y + 12) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        ctx.beginPath();
        ctx.ellipse(s.x, s.y + 8, s.w * 0.52, s.h * 0.26, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawWater(ctx, state) {
    const { tideLevel, time, player, bolometer } = state;

    const waterGrad = ctx.createLinearGradient(0, tideLevel, 0, height);
    waterGrad.addColorStop(0, palette.waterSurface);
    waterGrad.addColorStop(0.45, "#0d2029");
    waterGrad.addColorStop(1, palette.waterDeep);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, tideLevel, width, height - tideLevel);

    // Moon shimmer column on the tidepool
    for (let i = 0; i < 16; i += 1) {
      const y = tideLevel + 6 + i * 10;
      const wave = Math.sin(time * 2.1 + i * 0.9) * (6 + i * 0.6);
      const w = 36 + i * 7 + Math.sin(time * 1.3 + i) * 10;
      ctx.fillStyle = `rgba(170, 206, 220, ${0.14 - i * 0.007})`;
      ctx.fillRect(682 - w * 0.5 + wave, y, w, 2);
    }

    // Warm reflection of player's bolometer lantern
    const glowX = player.x + player.facing * 12;
    const reflect = ctx.createRadialGradient(
      glowX,
      tideLevel + 18,
      6,
      glowX,
      tideLevel + 42,
      115
    );
    reflect.addColorStop(0, "rgba(226, 162, 83, 0.26)");
    reflect.addColorStop(1, "rgba(226, 162, 83, 0)");
    ctx.fillStyle = reflect;
    ctx.fillRect(glowX - 130, tideLevel, 260, 120);

    // Shoreline wave lines & caustic foam
    ctx.strokeStyle = palette.foam;
    ctx.lineWidth = 1.5;
    for (let row = 0; row < 4; row += 1) {
      ctx.beginPath();
      const baseY = tideLevel + 3 + row * 18;
      for (let x = 0; x <= width; x += 24) {
        const y = baseY + Math.sin(x * 0.025 + time * (1.5 + row * 0.2) + row) * (2.5 - row * 0.4);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.globalAlpha = 0.45 - row * 0.09;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Active bolometer thermal ripple on water
    if (bolometer.activePulse > 0) {
      const progress = 1 - bolometer.activePulse;
      const radius = progress * window.HalcyonConfig.bolometer.pulseRadiusMax;
      ctx.strokeStyle = `rgba(226, 162, 83, ${bolometer.activePulse * 0.65})`;
      ctx.lineWidth = 2;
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
        const sway = Math.sin(time * 1.8 + f.x * 0.02 + i) * 6;
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(f.x + offset, f.y);
        ctx.quadraticCurveTo(
          f.x + offset + sway * 0.6,
          f.y - f.height * 0.55,
          f.x + offset + sway,
          f.y - f.height
        );
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.globalAlpha = 0.72 + 0.2 * Math.sin(time * 3 + i + f.x);
        ctx.beginPath();
        ctx.arc(f.x + offset + sway, f.y - f.height, 2.4, 0, Math.PI * 2);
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
    // Low mist band across the cove
    const mist = ctx.createLinearGradient(0, 320, 0, 420);
    mist.addColorStop(0, "rgba(26, 46, 58, 0)");
    mist.addColorStop(0.5, "rgba(38, 66, 78, 0.22)");
    mist.addColorStop(1, "rgba(18, 34, 44, 0)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, 320, width, 100);

    // Floating sea-spray / ember motes
    for (const p of particles) {
      const pulse = 0.55 + 0.45 * Math.sin(time * 2 + p.phase);
      ctx.fillStyle = `rgba(195, 220, 228, ${p.alpha * pulse})`;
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
      width * 0.65
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(3, 5, 9, 0.58)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
  }

  window.HalcyonEnvironment = {
    drawBackground(ctx, state) {
      drawSkyAndMoon(ctx, state.time);
      drawCliffsAndArch(ctx, state.time);
      drawWater(ctx, state);
      drawSteppingStones(ctx, state.tideLevel);
    },
    drawForeground(ctx, state) {
      drawBioluminescentFlora(ctx, state);
      drawForegroundLedges(ctx);
      drawMistAndParticles(ctx, state);
    },
  };
})();
