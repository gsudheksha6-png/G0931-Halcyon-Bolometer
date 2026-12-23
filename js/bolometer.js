(() => {
  const { palette } = window.HalcyonConfig;

  function drawConduit(ctx, fromX, fromY, toX, toY, time, active, color) {
    const midX = (fromX + toX) * 0.5;
    const midY = Math.max(fromY, toY) + 28;

    ctx.save();
    // Base insulated cable
    ctx.strokeStyle = active ? `${color}88` : "rgba(72, 92, 108, 0.55)";
    ctx.lineWidth = active ? 3.2 : 2.2;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.quadraticCurveTo(midX, midY, toX, toY);
    ctx.stroke();

    // Inner glowing energy filament
    if (active) {
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.72 + 0.25 * Math.sin(time * 4);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.quadraticCurveTo(midX, midY, toX, toY);
      ctx.stroke();

      // Traveling energy pulses along quadratic bezier
      for (let i = 0; i < 3; i += 1) {
        const t = ((time * 0.55 + i / 3) % 1);
        const inv = 1 - t;
        const px = inv * inv * fromX + 2 * inv * t * midX + t * t * toX;
        const py = inv * inv * fromY + 2 * inv * t * midY + t * t * toY;
        ctx.fillStyle = "#eaffff";
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(px, py, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function normalizeAngleDiff(diff) {
    return Math.atan2(Math.sin(diff), Math.cos(diff));
  }

  function drawDirectionalBeam(ctx, rig, time) {
    const originX = rig.x;
    const originY = rig.y - 44;
    const angle = rig.aimAngle;
    const len = rig.radiantActive ? rig.beamLength + 45 : rig.beamLength;
    const spread = rig.radiantActive ? 0.14 : 0.11;
    const pulse = 0.78 + 0.22 * Math.sin(time * 4.2);

    ctx.save();
    ctx.translate(originX, originY);
    ctx.rotate(angle);
    ctx.globalCompositeOperation = "screen";

    // Outer volumetric beam cone
    const coneGrad = ctx.createLinearGradient(0, 0, len, 0);
    if (rig.radiantActive) {
      coneGrad.addColorStop(0, `rgba(229, 166, 87, ${0.42 * pulse})`);
      coneGrad.addColorStop(0.55, `rgba(229, 166, 87, ${0.14 * pulse})`);
      coneGrad.addColorStop(1, "rgba(229, 166, 87, 0)");
    } else {
      coneGrad.addColorStop(0, `rgba(110, 231, 242, ${0.34 * pulse})`);
      coneGrad.addColorStop(0.55, `rgba(79, 224, 207, ${0.12 * pulse})`);
      coneGrad.addColorStop(1, "rgba(79, 224, 207, 0)");
    }

    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(6, -3);
    ctx.lineTo(len, -Math.tan(spread) * len);
    ctx.lineTo(len, Math.tan(spread) * len);
    ctx.lineTo(6, 3);
    ctx.closePath();
    ctx.fill();

    // Inner bright directional core ray
    const coreGrad = ctx.createLinearGradient(0, 0, len * 0.92, 0);
    coreGrad.addColorStop(0, rig.radiantActive ? "rgba(255, 242, 204, 0.9)" : "rgba(210, 255, 255, 0.8)");
    coreGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.strokeStyle = coreGrad;
    ctx.lineWidth = rig.radiantActive ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(len * 0.92, 0);
    ctx.stroke();

    ctx.restore();
  }

  function drawCentralSensor(ctx, rig, time) {
    const { x, y, radiantActive } = rig;
    const coreColor = radiantActive ? palette.amber : palette.bioCyan;
    const pulse = 0.65 + 0.35 * Math.sin(time * (radiantActive ? 3.4 : 1.9));

    // Directional glowing beam behind emitter cap
    drawDirectionalBeam(ctx, rig, time);

    // Ambient radiant halo
    const haloR = radiantActive ? 78 : 54;
    const halo = ctx.createRadialGradient(x, y - 44, 4, x, y - 44, haloR);
    halo.addColorStop(0, radiantActive ? `rgba(229, 166, 87, ${0.42 * pulse})` : `rgba(110, 231, 242, ${0.28 * pulse})`);
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y - 44, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Brass tripod legs anchored to stone
    ctx.strokeStyle = "#5c4d3a";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y - 34);
    ctx.lineTo(x - 18, y + 6);
    ctx.moveTo(x, y - 34);
    ctx.lineTo(x + 18, y + 6);
    ctx.moveTo(x, y - 34);
    ctx.lineTo(x, y + 8);
    ctx.stroke();

    // Rotating outer brass gyroscope ring
    ctx.save();
    ctx.translate(x, y - 44);
    ctx.rotate(rig.aimAngle);

    ctx.strokeStyle = radiantActive ? palette.amber : "#7a8d99";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 10, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Directional brass emitter barrel / lens pointing toward cursor
    ctx.fillStyle = "#4d4030";
    ctx.fillRect(6, -5, 16, 10);
    ctx.fillStyle = coreColor;
    ctx.fillRect(20, -3.5, 4, 7);
    ctx.restore();

    // Central radiant orb
    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.arc(x, y - 44, 6.5 + (radiantActive ? 1.5 * pulse : 0.6 * pulse), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff4dc";
    ctx.beginPath();
    ctx.arc(x, y - 44, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Base label
    ctx.font = "600 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = radiantActive ? palette.amber : "#8aa2b0";
    ctx.fillText(radiantActive ? "RADIANT ONLINE" : "RADIANT STANDBY", x, y + 22);
  }

  function drawNode(ctx, node, time) {
    const active = node.status === "ONLINE";
    const color = active ? palette.bioTeal : palette.amber;
    const pulse = 0.6 + 0.4 * Math.sin(time * (active ? 3.2 : 1.7) + node.x * 0.03);

    // Pedestal glow
    const glow = ctx.createRadialGradient(node.x, node.y - 26, 2, node.x, node.y - 26, 40);
    glow.addColorStop(0, active ? `rgba(79, 224, 207, ${0.38 * pulse})` : `rgba(229, 166, 87, ${0.2 * pulse})`);
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(node.x, node.y - 26, 40, 0, Math.PI * 2);
    ctx.fill();

    // Node pedestal structure
    ctx.fillStyle = "#222f3a";
    ctx.fillRect(node.x - 10, node.y - 12, 20, 14);
    ctx.fillStyle = "#5c4d3a";
    ctx.fillRect(node.x - 4, node.y - 32, 8, 22);

    // Dish / emitter crown
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(node.x, node.y - 32, 8, Math.PI, Math.PI * 2);
    ctx.stroke();

    // Emitter crystal core
    ctx.fillStyle = active ? "#c9fff8" : "#ffe0ab";
    ctx.beginPath();
    ctx.arc(node.x, node.y - 33, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Animated vertical energy indicator bar
    const barX = node.x + 14;
    const barY = node.y - 34;
    const barH = 26;
    ctx.fillStyle = "rgba(8, 14, 20, 0.78)";
    ctx.fillRect(barX, barY, 4, barH);
    const fillH = Math.max(3, barH * node.energy);
    ctx.fillStyle = color;
    ctx.fillRect(barX, barY + (barH - fillH), 4, fillH);

    // Compact node tag
    ctx.font = "600 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = active ? palette.bioTeal : "#b5c2ca";
    ctx.fillText(node.label, node.x, node.y + 18);
  }

  function update(state, dt) {
    const rig = state.sensorRig;
    if (!rig) return;

    let onlineCount = 0;
    for (const node of rig.nodes) {
      const targetEnergy = node.status === "ONLINE" ? 1 : 0.25 + 0.1 * Math.sin(state.time * 2 + node.x);
      node.energy += (targetEnergy - node.energy) * Math.min(1, dt * 4);
      if (node.status === "ONLINE") onlineCount += 1;
    }

    rig.radiantActive = onlineCount === rig.nodes.length;
    rig.status = rig.radiantActive ? "ONLINE" : onlineCount > 0 ? "LINKED" : "STANDBY";

    // Smooth mouse-based aiming with shortest-angle interpolation
    const originX = rig.x;
    const originY = rig.y - 44;
    const mx = state.input.mouseX ?? originX + 120;
    const my = state.input.mouseY ?? originY - 40;
    rig.targetAngle = Math.atan2(my - originY, mx - originX);

    const diff = normalizeAngleDiff(rig.targetAngle - rig.aimAngle);
    const smoothing = 1 - Math.exp(-9.5 * dt);
    rig.aimAngle = normalizeAngleDiff(rig.aimAngle + diff * smoothing);

    // Directional heat detection & active heat-mapping scan
    const scanRange = rig.radiantActive ? rig.beamLength + 45 : rig.beamLength;
    const coneHalfAngle = rig.radiantActive ? 0.24 : 0.19;
    const hasCoreCharge = state.batteries ? state.batteries.core > 0.5 : true;
    const onlineNodes = rig.nodes.filter((n) => n.status === "ONLINE").length;
    const totalNodes = rig.nodes.length;
    const canScanLevel = state.level === 1 || onlineNodes >= 2;
    const isScanning = Boolean(state.input.scanning) && hasCoreCharge && canScanLevel;
    const scanSpeed = rig.radiantActive
      ? 0.98
      : state.level === 2
      ? 0.42 + (onlineNodes / Math.max(1, totalNodes)) * 0.35
      : 0.62;
    let activeTarget = null;

    // Drain CORE battery while scanning (higher demand in Level 2)
    if (state.batteries && isScanning) {
      const scanDrain = state.level === 2 ? 22 : 16;
      state.batteries.core = Math.max(0, state.batteries.core - dt * scanDrain);
    }

    if (state.heatSources) {
      for (const hs of state.heatSources) {
        if (hs.level !== state.level) continue;
        const dx = hs.x - originX;
        const dy = hs.y - originY;
        const dist = Math.hypot(dx, dy);
        const angleToSource = Math.atan2(dy, dx);
        const angleDiff = Math.abs(normalizeAngleDiff(angleToSource - rig.aimAngle));

        const inBeam = dist <= scanRange && angleDiff <= coneHalfAngle;
        if (inBeam) {
          if (!hs.detected) {
            hs.detected = true;
            state.feedbackTexts.push({
              x: hs.x,
              y: hs.y - 24,
              text: `${hs.label} +${hs.temp.toFixed(1)}°C`,
              color: "#ff9d5c",
              life: 1.4,
              maxLife: 1.4,
            });
          }
          hs.reveal = Math.min(1, hs.reveal + dt * 2.8);

          // Advance individual scan progress while scanning
          if (!hs.mapped) {
            if (isScanning) {
              hs.scanProgress = Math.min(1, hs.scanProgress + dt * scanSpeed);
              activeTarget = hs;
              if (hs.scanProgress >= 1) {
                hs.mapped = true;
                state.score += hs.points;
                state.feedbackTexts.push({
                  x: hs.x,
                  y: hs.y - 38,
                  text: `MAPPED! +${hs.points} PTS`,
                  color: "#7df2df",
                  life: 1.8,
                  maxLife: 1.8,
                });
                state.ripples.push({
                  x: rig.x,
                  y: state.tideLevel + 18,
                  r: 10,
                  maxR: 92,
                  alpha: 0.7,
                });
              }
            } else {
              activeTarget = activeTarget || hs;
            }
          }
        } else if (hs.detected) {
          // Stay softly visible once discovered
          hs.reveal = Math.max(hs.mapped ? 0.85 : 0.55, hs.reveal - dt * 0.45);
        }
      }
    }
    state.activeScanTarget = activeTarget;
  }

  function drawHeatSources(ctx, state) {
    if (!state.heatSources) return;
    const time = state.time;

    for (const hs of state.heatSources) {
      if (hs.level !== state.level || hs.reveal <= 0.01) continue;

      const pulse = 0.72 + 0.28 * Math.sin(time * 4.2 + hs.x * 0.05);
      const alpha = hs.reveal;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Outer thermal bloom
      const r = 34 + pulse * 10;
      const grad = ctx.createRadialGradient(hs.x, hs.y, 2, hs.x, hs.y, r);
      grad.addColorStop(0, "rgba(255, 224, 150, 0.9)");
      grad.addColorStop(0.35, "rgba(255, 132, 62, 0.58)");
      grad.addColorStop(1, "rgba(255, 80, 30, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(hs.x, hs.y, r, 0, Math.PI * 2);
      ctx.fill();

      // Pulsing detection ring
      ctx.strokeStyle = hs.mapped ? "#7df2df" : "#ffb36b";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(hs.x, hs.y, 13 + pulse * 5, 0, Math.PI * 2);
      ctx.stroke();

      // Individual circular scan progress arc
      if (!hs.mapped && hs.scanProgress > 0) {
        ctx.strokeStyle = "#7df2df";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(
          hs.x,
          hs.y,
          21,
          -Math.PI * 0.5,
          -Math.PI * 0.5 + Math.PI * 2 * hs.scanProgress
        );
        ctx.stroke();
      }

      // Core ember diamond
      ctx.fillStyle = hs.mapped ? "#d8fff8" : "#fff1c9";
      ctx.beginPath();
      ctx.moveTo(hs.x, hs.y - 6);
      ctx.lineTo(hs.x + 5, hs.y);
      ctx.lineTo(hs.x, hs.y + 6);
      ctx.lineTo(hs.x - 5, hs.y);
      ctx.closePath();
      ctx.fill();

      // Thermal readout tag
      ctx.font = "600 9px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = hs.mapped ? "#7df2df" : "#ffd3a1";
      ctx.fillText(
        hs.mapped ? `✓ ${hs.temp.toFixed(1)}°C` : `${hs.temp.toFixed(1)}°C`,
        hs.x,
        hs.y + 24
      );

      ctx.restore();
    }
  }

  function drawHeatMap(ctx, state) {
    const mapW = 148;
    const mapH = 88;
    const mapX = 960 - mapW - 14;
    const mapY = 570 - mapH - 14;
    const scaleX = mapW / 960;
    const scaleY = mapH / 570;

    ctx.save();
    // Panel background
    ctx.fillStyle = "rgba(5, 10, 16, 0.78)";
    ctx.strokeStyle = "rgba(93, 166, 176, 0.42)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(mapX, mapY, mapW, mapH, 6);
    ctx.fill();
    ctx.stroke();

    // Mini grid
    ctx.strokeStyle = "rgba(93, 166, 176, 0.14)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(mapX, mapY + mapH * 0.5);
    ctx.lineTo(mapX + mapW, mapY + mapH * 0.5);
    ctx.moveTo(mapX + mapW * 0.5, mapY);
    ctx.lineTo(mapX + mapW * 0.5, mapY + mapH);
    ctx.stroke();

    // Label
    ctx.font = "600 8px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "#7f9aa6";
    ctx.textAlign = "left";
    ctx.fillText("CHAMBER HEAT MAP", mapX + 7, mapY + 12);

    // Radiant sensor position & beam direction
    const rig = state.sensorRig;
    const sx = mapX + rig.x * scaleX;
    const sy = mapY + (rig.y - 44) * scaleY;
    ctx.strokeStyle = rig.radiantActive ? "rgba(229, 166, 87, 0.65)" : "rgba(110, 231, 242, 0.55)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(rig.aimAngle) * 28, sy + Math.sin(rig.aimAngle) * 28);
    ctx.stroke();
    ctx.fillStyle = rig.radiantActive ? "#e5a657" : "#6ee7f2";
    ctx.beginPath();
    ctx.arc(sx, sy, 3, 0, Math.PI * 2);
    ctx.fill();

    // Discovered / mapped heat sources on the map
    if (state.heatSources) {
      for (const hs of state.heatSources) {
        if (hs.level !== state.level || !hs.detected) continue;
        const hx = mapX + hs.x * scaleX;
        const hy = mapY + hs.y * scaleY;
        const glow = ctx.createRadialGradient(hx, hy, 1, hx, hy, hs.mapped ? 10 : 7);
        if (hs.mapped) {
          glow.addColorStop(0, "rgba(125, 242, 223, 0.95)");
          glow.addColorStop(1, "rgba(125, 242, 223, 0)");
        } else {
          glow.addColorStop(0, "rgba(255, 160, 82, 0.9)");
          glow.addColorStop(1, "rgba(255, 100, 40, 0)");
        }
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(hx, hy, hs.mapped ? 10 : 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = hs.mapped ? "#e0fff9" : "#ffe0b0";
        ctx.beginPath();
        ctx.arc(hx, hy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function activateNode(state, nodeId) {
    const rig = state.sensorRig;
    if (!rig) return null;
    const node = rig.nodes.find((n) => n.id === nodeId);
    if (!node) return null;

    node.status = node.status === "ONLINE" ? "ONLINE" : "ONLINE";
    node.energy = 1;
    return node;
  }

  function draw(ctx, state) {
    const rig = state.sensorRig;
    if (!rig) return;

    // Draw glowing conduit connections first
    for (const node of rig.nodes) {
      drawConduit(
        ctx,
        node.x,
        node.y - 10,
        rig.x,
        rig.y - 18,
        state.time,
        node.status === "ONLINE",
        palette.bioTeal
      );
    }

    // Draw sensor nodes, central radiant sensor, and revealed heat sources
    for (const node of rig.nodes) {
      drawNode(ctx, node, state.time);
    }
    drawCentralSensor(ctx, rig, state.time);
    drawHeatSources(ctx, state);
    drawHeatMap(ctx, state);
  }

  window.HalcyonBolometer = { update, draw, activateNode };
})();
