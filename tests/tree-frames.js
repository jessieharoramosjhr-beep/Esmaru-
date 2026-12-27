// PRE_INIT for TREE_SHOTS=1 node tests/dragon-tree.cjs. The controller, clock and island keep running.
(() => {
  const timer = setInterval(() => {
    if (!window.__fix111) return;
    clearInterval(timer);
    __fix111.ev(`const treeDraw = render;
      render = function (...args) {
        if (!window.__treePaint) return;
        treeDraw.apply(this, args);
        window.__treePaint = false;
      }`);
  }, 10);
})();
