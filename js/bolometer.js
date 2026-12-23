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

  function drawCentralSensor(ctx, rig, time) {
    const { x, y, radiantActive } = rig;
    const coreColor = radiantActive ? palette.amber : palette.bioCyan;
    const pulse = 0.65 + 0.35 * Math.sin(time * (radiantActive ? 3.4 : 1.9));

    // Ambient radiant halo
    const haloR = radiantActive ? 78 : 54;
    const halo = ctx.createRadialGradient(x, y - 42, 4, x, y - 42, haloR);
    halo.addColorStop(0, radiantActive ? `rgba(229, 166, 87, ${0.42 * pulse})` : `rgba(110, 231, 242, ${0.28 * pulse})`);
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y - 42, haloR, 0, Math.PI * 2);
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
    ctx.rotate(time * (radiantActive ? 1.15 : 0.45));
    ctx.strokeStyle = radiantActive ? palette.amber : "#7a8d99";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(Math.PI * 0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
    ctx.stroke();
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

    // Draw sensor nodes and central radiant sensor
    for (const node of rig.nodes) {
      drawNode(ctx, node, state.time);
    }
    drawCentralSensor(ctx, rig, state.time);
  }

  window.HalcyonBolometer = { update, draw, activateNode };
})();
