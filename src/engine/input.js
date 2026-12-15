'use strict';

((S) => {
  const pressed = new Set();
  const directions = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']);
  const active = () => S.state.playing && !S.state.menu;
  const nodes = new Set(['sun', 'wind', 'spring', 'berry', 'tree', 'dock']);
  let canvas, gesture = null, inside = false;

  function clear() {
    pressed.clear();
    if (gesture && canvas.hasPointerCapture(gesture.id)) canvas.releasePointerCapture(gesture.id);
    gesture = null;
    inside = false;
    S.state.hover = null;
    S.entities.clear();
  }
  function zoom(factor) {
    if (!(factor > 0)) return;
    const camera = S.state.camera;
    camera.targetZoom = Math.max(0.55, Math.min(2.6, camera.targetZoom * factor));
  }

  // The tile wins when two targets overlap. A second pass picks tall silhouettes.
  const silhouettes = {
    tree: [118, 108, 96], turbine: [77, 137, 82], greenhouse: [65, 38, 43],
    solar: [68, 62, 60], pond: [59, 13, 15], arch: [47, 43, 44], pergola: [62, 51, 54]
  };
  function target() {
    const { pointer, camera, tiles, tool } = S.state;
    const ground = S.world.pick(pointer.x, pointer.y);
    if ((tool && tool !== 'remove') || ground?.crop || ground?.building || (!tool && nodes.has(ground?.kind))) return ground;
    for (let i = tiles.length - 1; i >= 0; i--) {
      const tile = tiles[i];
      if (!tile.building && (tool || !nodes.has(tile.kind))) continue;
      const [rx, offset, ry] = silhouettes[tile.building || tile.kind] || [25, 21, 24];
      const pos = S.world.screen(tile.x, tile.y, tile.h);
      const x = (pointer.x - pos.x) / camera.zoom, y = (pos.y - pointer.y) / camera.zoom;
      if ((x / rx) ** 2 + ((y - offset) / ry) ** 2 <= 1) return tile;
      if ((tile.kind === 'tree' || tile.building === 'turbine') && Math.abs(x) < 22 && y > 0 && y < offset) return tile;
    }
    return ground;
  }
  function click() {
    const { pet, pointer, tool, camera } = S.state;
    const tile = target(), p = S.world.screen(pet.x, pet.y, pet.h);
    if (!tool && !tile?.crop && !tile?.building && !nodes.has(tile?.kind) &&
        Math.hypot(pointer.x - p.x, pointer.y - p.y + 14 * camera.zoom) < 24 * camera.zoom) {
      S.simulation.pet();
    } else {
      S.simulation.act(tile);
    }
  }
  function point(event) {
    const rect = canvas.getBoundingClientRect(), p = S.state.pointer;
    p.x = event.clientX - rect.left;
    p.y = event.clientY - rect.top;
    inside = p.x >= 0 && p.y >= 0 && p.x < rect.width && p.y < rect.height;
    return p;
  }
  function down(event) {
    if (!active() || gesture || event.button > 1) return;
    const { x, y } = point(event);
    gesture = { id: event.pointerId, x, y, drag: event.button === 1 };
    canvas.setPointerCapture(event.pointerId);
  }
  function move(event) {
    if (!active() || (gesture && gesture.id !== event.pointerId)) return;
    const p = point(event);
    if (!gesture) return;
    const dx = p.x - gesture.x, dy = p.y - gesture.y;
    if (!gesture.drag && Math.hypot(dx, dy) < 6) return;
    gesture.drag = true;
    S.state.camera.panX += dx;
    S.state.camera.panY += dy;
    gesture.x = p.x;
    gesture.y = p.y;
  }
  function up(event) {
    if (!gesture || gesture.id !== event.pointerId) return;
    move(event);
    if (active() && inside && !gesture.drag) click();
    gesture = null;
    if (event.pointerType === 'touch') inside = false;
  }

  function keyDown(event) {
    if (!active() || event.ctrlKey || event.altKey || event.metaKey) return;
    const code = event.code;
    if (directions.has(code)) pressed.add(code);
    else if (code === 'Equal' || code === 'NumpadAdd') zoom(1.12);
    else if (code === 'Minus' || code === 'NumpadSubtract') zoom(1 / 1.12);
    else if (code === 'Space') {
      if (!event.repeat) S.simulation.pet();
    } else if (code === 'KeyX') {
      if (!event.repeat) S.simulation.select('remove');
    } else if (/^(Digit|Numpad)[7-9]$/.test(code)) {
      if (!event.repeat) S.simulation.select(S.garden.seeds[Number(code.slice(-1)) - 7].id);
    } else if (/^(Digit|Numpad)[1-6]$/.test(code)) {
      if (!event.repeat) S.simulation.select(S.config.buildings[Number(code.slice(-1)) - 1].id);
    } else return;
    event.preventDefault();
  }

  function init(surface) {
    canvas = surface;
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', clear);
    canvas.addEventListener('pointerleave', () => { inside = false; });
    canvas.addEventListener('contextmenu', event => {
      event.preventDefault();
      if (active()) S.simulation.select(null);
    });
    canvas.addEventListener('wheel', event => {
      if (!active()) return;
      event.preventDefault();
      point(event);
      zoom(Math.exp(-event.deltaY * (event.deltaMode ? 0.045 : 0.0015)));
    }, { passive: false });
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', event => pressed.delete(event.code));
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  }
  const held = (a, b) => Number(pressed.has(a) || pressed.has(b));
  function update(dt) {
    if (!active()) return;
    S.state.hover = inside && !gesture?.drag ? target() : null;
    S.entities.update(dt, held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
      held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp'));
  }
  S.input = { init, clear, zoom, update };
})(window.SolisIsle);
