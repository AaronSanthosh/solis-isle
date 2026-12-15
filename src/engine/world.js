'use strict';

((S) => {
  const { width, height, rise } = S.config.tile;
  const key = (x, y) => x + ',' + y;
  const grid = new Map();
  const starts = [
    [-5, 1, 'turbine'], [-1, 4, 'greenhouse'], [3, 4, 'solar'],
    [2, -2, 'pond'], [0, -5, 'arch'], [5, -2, 'pergola']
  ];
  const features = new Map();
  function mark(kind, coords) {
    for (const [x, y] of coords) features.set(key(x, y), { kind });
  }
  mark('path', [
    [-4, 1], [-4, 0], [-4, -1], [-3, -1], [-3, -2], [-2, -2], [-2, -3],
    [-1, -3], [-1, -4], [-1, -5], [-1, -2], [-1, -1], [-1, 0], [-1, 1],
    [-1, 3], [-2, 3], [-2, 4], [0, 0], [1, 0], [1, 1], [2, 1], [2, 2],
    [2, 3], [3, 3], [2, 0], [3, 0], [3, -1], [3, -2], [4, -2], [5, -3],
    [5, -4], [6, -4]
  ]);
  mark('tree', [[-3, -3]]);
  mark('sun', [[-4, 3], [3, 1], [-5, -4], [6, 3]]);
  mark('wind', [[3, -4], [0, 5], [-6, 4], [4, -7]]);
  mark('berry', [[-3, 3], [1, -2], [4, -1], [-6, -2], [2, -6], [-3, 7], [8, 0]]);
  mark('dock', [[7, -4]]);

  const river = [[-3, 0], [-2, 0], [-2, 1], [-2, 2], [-1, 2], [0, 2],
    [1, 2], [1, 3], [1, 4], [2, 4], [2, 5]];
  river.forEach(([x, y], i) => {
    const delta = ([a, b]) => [a - x, b - y];
    const kind = i === 0 ? 'spring' : i === 4 ? 'bridge' :
      i === river.length - 1 ? 'falls' : 'stream';
    features.set(key(x, y), {
      kind, inlet: i ? delta(river[i - 1]) : null,
      outlet: river[i + 1] ? delta(river[i + 1]) : [0, 1]
    });
  });

  function inside(x, y, tier) {
    const u = x - y, v = x + y;
    if (Math.abs(u) > [8, 10, 11, 13][tier] || v < -7 - 2 * tier || v > 7 + tier) return false;
    // Leave open air under the waterfall and at the end of the mooring.
    if (v > 7 && u >= -5 && u <= -1) return false;
    if (tier === 3 && u > 11 && v >= 1) return false;
    return true;
  }

  function elevation(x, y) {
    const u = x - y, v = x + y;
    if (v <= -9) return 3;
    if (v <= -5 || (v === -4 && u >= 2)) return 2;
    if (v <= -2 || (v <= 0 && x <= -4) || (u >= 8 && v <= 4)) return 1;
    return 0;
  }

  function generate(tier) {
    const tiles = [], radius = 5 + tier;
    for (let x = -radius; x <= radius; x++) {
      for (let y = -radius; y <= radius; y++) {
        if (!inside(x, y, tier)) continue;
        tiles.push({ x, y, h: elevation(x, y), kind: 'grass', building: null,
          level: 1, cooldown: 0, ...features.get(key(x, y)) });
      }
    }
    return tiles.sort((a, b) => a.x + a.y - b.x - b.y || a.x - b.x);
  }

  function at(x, y) { return grid.get(key(x, y)) || null; }
  function install(tiles) {
    grid.clear();
    for (const tile of tiles) grid.set(key(tile.x, tile.y), tile);
    S.state.tiles = tiles;
    S.state.hover = null;
  }
  function init() {
    install(generate(S.state.tier));
    for (const [x, y, id] of starts) at(x, y).building = id;
    S.simulation.recalculate();
    S.entities.clear();
  }
  function expand() {
    const tiles = generate(S.state.tier + 1).map(tile => at(tile.x, tile.y) || tile);
    S.state.tier++;
    install(tiles);
  }
  function project(x, y, h = 0) {
    return { x: (x - y) * width / 2, y: (x + y) * height / 2 - h * rise };
  }
  function screen(x, y, h = 0) {
    const camera = S.state.camera, p = project(x, y, h);
    return { x: camera.x + p.x * camera.zoom, y: camera.y + p.y * camera.zoom };
  }
  function pick(sx, sy) {
    const { camera, tiles } = S.state;
    const x = (sx - camera.x) / camera.zoom, y = (sy - camera.y) / camera.zoom;
    for (let i = tiles.length - 1; i >= 0; i--) {
      const t = tiles[i], p = project(t.x, t.y, t.h);
      if (Math.abs(p.x - x) / width + Math.abs(p.y - y) / height <= 0.5) return t;
    }
    return null;
  }
  S.world = { at, init, expand, install, generate, project, screen, pick };
})(window.SolisIsle);
