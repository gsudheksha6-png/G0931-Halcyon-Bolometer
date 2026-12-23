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

    const modal = document.getElementById("level-modal");
    const nextBtn = document.getElementById("modal-next-btn");
    const closeBtn = document.getElementById("modal-close-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        if (modal) modal.classList.add("hidden");
        engine.setLevel(2);
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        if (modal) modal.classList.add("hidden");
      });
    }
  });
})();
