'use strict';

((S) => {
  S.startLoop = frame => {
    let previous = null;
    function tick(now) {
      const dt = previous === null ? 0 : Math.max(0, Math.min(0.05, (now - previous) / 1000));
      previous = now;
      frame(dt);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  };
})(window.SolisIsle);
