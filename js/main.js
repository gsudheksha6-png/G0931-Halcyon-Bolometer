(() => {
  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("game-canvas");
    if (!canvas || !window.HalcyonEngine) return;

    const engine = new window.HalcyonEngine(canvas);
    engine.start();
    window.HalcyonGame = engine;
  });
})();
