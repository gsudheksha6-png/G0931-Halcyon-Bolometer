(() => {
  const { waterLevelBase, player, bolometer } = window.HalcyonConfig;

  function createParticles(count, width, height) {
    const list = [];
    for (let i = 0; i < count; i += 1) {
      list.push({
        x: Math.random() * width,
        y: Math.random() * (height * 0.72),
        r: 0.8 + Math.random() * 1.9,
        vx: -8 + Math.random() * 16,
        vy: -5 - Math.random() * 12,
        alpha: 0.14 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return list;
  }

  function createFlora() {
    return [
      { x: 148, y: 468, fronds: 4, height: 34, hue: "teal" },
      { x: 245, y: 492, fronds: 3, height: 28, hue: "violet" },
      { x: 422, y: 506, fronds: 5, height: 40, hue: "teal" },
      { x: 584, y: 496, fronds: 4, height: 30, hue: "teal" },
      { x: 706, y: 486, fronds: 3, height: 36, hue: "violet" },
      { x: 812, y: 462, fronds: 4, height: 32, hue: "teal" },
    ];
  }

  window.createInitialState = () => ({
    mode: "explore",
    time: 0,
    tideLevel: waterLevelBase,
    tidePhase: "LOW",
    temperature: bolometer.baseTemp,
    ambientLight: 0.34,
    player: {
      x: player.startX,
      y: player.startY,
      vx: 0,
      vy: 0,
      facing: 1,
      wading: false,
      bobOffset: 0,
      lanternEnergy: 1.0,
      health: 100,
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
      pulseQueued: false,
      pointerTargetX: null,
    },
    particles: createParticles(38, 960, 570),
    flora: createFlora(),
  });
})();
