(() => {
  const { waterLevelBase, player, bolometer } = window.HalcyonConfig;

  function createParticles(count, width, height) {
    const list = [];
    for (let i = 0; i < count; i += 1) {
      list.push({
        x: Math.random() * width,
        y: Math.random() * (height * 0.82),
        r: 0.9 + Math.random() * 2.1,
        vx: -9 + Math.random() * 18,
        vy: -6 - Math.random() * 14,
        alpha: 0.16 + Math.random() * 0.44,
        phase: Math.random() * Math.PI * 2,
        tint: i % 3 === 0 ? "amber" : i % 3 === 1 ? "teal" : "violet",
      });
    }
    return list;
  }

  function createFlora() {
    return [
      { x: 112, y: 468, fronds: 5, height: 42, hue: "teal" },
      { x: 168, y: 492, fronds: 4, height: 34, hue: "violet" },
      { x: 256, y: 506, fronds: 4, height: 36, hue: "teal" },
      { x: 382, y: 522, fronds: 6, height: 44, hue: "teal" },
      { x: 524, y: 518, fronds: 4, height: 32, hue: "violet" },
      { x: 642, y: 508, fronds: 5, height: 38, hue: "teal" },
      { x: 762, y: 486, fronds: 4, height: 36, hue: "violet" },
      { x: 848, y: 466, fronds: 5, height: 40, hue: "teal" },
    ];
  }

  function createCrystals() {
    return [
      { x: 118, y: 392, scale: 1.0, hue: "teal", tilt: -0.22 },
      { x: 146, y: 402, scale: 0.68, hue: "violet", tilt: 0.18 },
      { x: 244, y: 382, scale: 0.56, hue: "teal", tilt: -0.1 },
      { x: 718, y: 394, scale: 0.72, hue: "teal", tilt: -0.16 },
      { x: 826, y: 388, scale: 1.12, hue: "violet", tilt: 0.24 },
      { x: 856, y: 402, scale: 0.74, hue: "teal", tilt: -0.12 },
    ];
  }

  function createGlowStones() {
    return [
      { x: 196, y: 398, w: 96, h: 24, glow: "teal" },
      { x: 300, y: 388, w: 120, h: 28, glow: "amber" },
      { x: 432, y: 402, w: 108, h: 22, glow: "teal" },
      { x: 562, y: 394, w: 112, h: 24, glow: "violet" },
      { x: 694, y: 398, w: 98, h: 22, glow: "teal" },
    ];
  }

  function createInitialRipples() {
    return [
      { x: 196, y: 410, r: 16, maxR: 58, alpha: 0.42 },
      { x: 432, y: 416, r: 24, maxR: 68, alpha: 0.36 },
      { x: 694, y: 412, r: 12, maxR: 54, alpha: 0.4 },
    ];
  }

  window.createInitialState = () => ({
    mode: "explore",
    level: 1,
    levelCompleted: { 1: false, 2: false },
    score: 0,
    time: 0,
    tideLevel: waterLevelBase,
    tidePhase: "LOW",
    temperature: bolometer.baseTemp,
    ambientLight: 0.36,
    activeScanTarget: null,
    isRecharging: false,
    batteries: {
      core: 100,
      aux: 100,
      max: 100,
      lowThreshold: 25,
    },
    rechargeZones: [
      { id: "rz-1", level: 1, x: 168, y: 392, r: 46, label: "CHARGE PAD" },
      { id: "rz-2", level: 1, x: 786, y: 392, r: 46, label: "CHARGE PAD" },
      { id: "rz-3", level: 2, x: 132, y: 392, r: 42, label: "LEY WELL" },
      { id: "rz-4", level: 2, x: 828, y: 392, r: 42, label: "LEY WELL" },
    ],
    player: {
      x: player.startX,
      y: player.startY,
      depthY: waterLevelBase - 16,
      vx: 0,
      vy: 0,
      facing: 1,
      isMoving: false,
      walkCycle: 0,
      wading: false,
      bobOffset: 0,
      lanternEnergy: 1.0,
      health: 100,
      dashTimer: 0,
      dashCooldown: 0,
      dashDirX: 1,
      dashDirY: 0,
      dashTrail: [],
    },
    bolometer: {
      activePulse: 0,
      pulseX: player.startX,
      pulseY: player.startY - 26,
      cooldown: 0,
    },
    input: {
      left: false,
      right: false,
      up: false,
      down: false,
      scanning: false,
      pulseQueued: false,
      pointerTargetX: null,
      mouseX: 620,
      mouseY: 280,
    },
    nearbyObject: null,
    interactionFX: null,
    feedbackTexts: [],
    particles: createParticles(48, 960, 570),
    flora: createFlora(),
    crystals: createCrystals(),
    glowStones: createGlowStones(),
    ripples: createInitialRipples(),
    rippleTimer: 0,
    sensorRig: {
      x: 480,
      y: 386,
      aimAngle: -0.45,
      targetAngle: -0.45,
      beamLength: 430,
      status: "STANDBY",
      radiantActive: false,
      nodesByLevel: {
        1: [
          { id: "node-a", label: "NODE A", x: 248, y: 382, status: "STANDBY", energy: 0.25 },
          { id: "node-b", label: "NODE B", x: 712, y: 384, status: "STANDBY", energy: 0.25 },
        ],
        2: [
          { id: "node-2a", label: "NODE A", x: 186, y: 382, status: "STANDBY", energy: 0.25 },
          { id: "node-2b", label: "NODE B", x: 356, y: 368, status: "STANDBY", energy: 0.25 },
          { id: "node-2c", label: "NODE C", x: 604, y: 368, status: "STANDBY", energy: 0.25 },
          { id: "node-2d", label: "NODE D", x: 774, y: 382, status: "STANDBY", energy: 0.25 },
        ],
      },
      nodes: [
        { id: "node-a", label: "NODE A", x: 248, y: 382, status: "STANDBY", energy: 0.25 },
        { id: "node-b", label: "NODE B", x: 712, y: 384, status: "STANDBY", energy: 0.25 },
      ],
    },
    obstaclesByLevel: {
      1: [],
      2: [
        { x: 274, y: 376, r: 20, label: "Basalt Pillar" },
        { x: 686, y: 376, r: 20, label: "Basalt Pillar" },
        { x: 480, y: 344, r: 16, label: "Sunken Spire" },
      ],
    },
    eddies: [
      { id: "eddy-west", x: 316, y: 392, r: 34, offset: 0, period: 11, warnTime: 2.2, activeTime: 4.2, phase: "CALM", intensity: 0 },
      { id: "eddy-east", x: 644, y: 392, r: 34, offset: 5.5, period: 11, warnTime: 2.2, activeTime: 4.2, phase: "CALM", intensity: 0 },
    ],
    heatSources: [
      { id: "hs-1", level: 1, label: "Thermal Vent", x: 56, y: 312, temp: 18.4, points: 250, detected: false, mapped: false, scanProgress: 0, reveal: 0 },
      { id: "hs-2", level: 1, label: "Ember Rift", x: 162, y: 268, temp: 14.2, points: 200, detected: false, mapped: false, scanProgress: 0, reveal: 0 },
      { id: "hs-3", level: 1, label: "Arch Hearth", x: 480, y: 282, temp: 21.6, points: 300, detected: false, mapped: false, scanProgress: 0, reveal: 0 },
      { id: "hs-4", level: 1, label: "Chamber Core", x: 904, y: 304, temp: 24.8, points: 350, detected: false, mapped: false, scanProgress: 0, reveal: 0 },
      { id: "hs-5", level: 2, label: "Deep Fissure", x: 58, y: 298, temp: 26.2, points: 350, detected: false, mapped: false, scanProgress: 0, reveal: 0 },
      { id: "hs-6", level: 2, label: "West Alcove", x: 214, y: 244, temp: 20.8, points: 300, detected: false, mapped: false, scanProgress: 0, reveal: 0 },
      { id: "hs-7", level: 2, label: "Vault Sigil", x: 356, y: 212, temp: 19.5, points: 300, detected: false, mapped: false, scanProgress: 0, reveal: 0 },
      { id: "hs-8", level: 2, label: "Oculus Flame", x: 618, y: 208, temp: 22.9, points: 350, detected: false, mapped: false, scanProgress: 0, reveal: 0 },
      { id: "hs-9", level: 2, label: "East Alcove", x: 752, y: 248, temp: 25.1, points: 350, detected: false, mapped: false, scanProgress: 0, reveal: 0 },
      { id: "hs-10", level: 2, label: "Sanctum Heart", x: 904, y: 302, temp: 29.4, points: 500, detected: false, mapped: false, scanProgress: 0, reveal: 0 },
    ],
  });
})();
