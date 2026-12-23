(() => {
  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("game-canvas");
    if (!canvas || !window.HalcyonEngine) return;

    const engine = new window.HalcyonEngine(canvas);
    engine.start();
    window.HalcyonGame = engine;

    const levelBtn = document.getElementById("hud-level-btn");
    if (levelBtn) {
      levelBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        engine.setLevel(engine.state.level === 1 ? 2 : 1);
      });
    }
  });
})();
