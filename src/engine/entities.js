'use strict';

((S) => {
  const { at } = S.world;
  const { width, height } = S.config.tile;
  const floorTile = (x, y) => at(Math.round(x), Math.round(y));
  const under = entity => floorTile(entity.x, entity.y);
  const blocked = new Set(['tree', 'spring', 'stream', 'falls', 'berry']);
  const walkable = tile => !!tile && !blocked.has(tile.kind) &&
    (!tile.building || tile.building === 'arch');
  const occupied = tile => under(S.state.player) === tile || under(S.state.pet) === tile;
  let playerPath = [], petPath = [], petGoal = null;

  // Sample the ground continuously between terraced tile centers.
  function ground(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const base = floorTile(x, y)?.h || 0;
    const h = (a, b) => at(a, b)?.h ?? base;
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) +
      (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
  }
  function clear() {
    playerPath = [];
    petPath = [];
    petGoal = null;
    for (const actor of [S.state.player, S.state.pet]) {
      actor.moving = false;
      actor.h = ground(actor.x, actor.y);
    }
  }

  const steps = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, -1], [-1, 1], [1, 1], [-1, -1]];
  function path(start, goal, avoid = null) {
    const open = tile => walkable(tile) && tile !== avoid;
    if (!open(start) || !open(goal)) return null;
    const queue = [start], parent = new Map([[start, null]]);
    for (let i = 0; i < queue.length; i++) {
      const tile = queue[i];
      if (tile === goal) {
        const route = [];
        for (let p = tile; p !== start; p = parent.get(p)) route.push(p);
        return route.reverse();
      }
      for (const [dx, dy] of steps) {
        const next = at(tile.x + dx, tile.y + dy);
        if (parent.has(next) || !open(next)) continue;
        if (dx && dy && (!open(at(tile.x + dx, tile.y)) || !open(at(tile.x, tile.y + dy)))) continue;
        queue.push(next);
        parent.set(next, tile);
      }
    }
    return null;
  }

  function canLeave(tile) {
    const plaza = at(0, 0);
    return !!path(under(S.state.player), plaza, tile) && !!path(under(S.state.pet), plaza, tile);
  }
  function walkTo(goal) {
    const actor = S.state.player;
    const route = path(under(actor), goal);
    if (!route) return false;
    playerPath = route.length ? route : [goal];
    return true;
  }
  function move(actor, dx, dy) {
    const { x, y } = actor;
    // Resolve the axes separately so a diagonal input slides along an obstacle.
    if (walkable(floorTile(x + dx, y))) actor.x += dx;
    if (walkable(floorTile(actor.x, y + dy))) actor.y += dy;
    actor.moving = x !== actor.x || y !== actor.y;
    const lateral = (actor.x - x) - (actor.y - y);
    if (Math.abs(lateral) > 0.001) actor.facing = Math.sign(lateral);
    actor.h = ground(actor.x, actor.y);
  }
  function steer(actor, route, distance) {
    actor.moving = false;
    const next = route[0];
    if (!next) return;
    const dx = next.x - actor.x, dy = next.y - actor.y;
    const p = S.world.project(dx, dy);
    const length = Math.hypot(p.x, p.y);
    const k = length > distance ? distance / length : 1;
    move(actor, dx * k, dy * k);
    if (k === 1) route.shift();
  }

  function update(dt, horizontal, vertical) {
    const { player, pet } = S.state;
    const stride = 166 * dt;
    if (horizontal || vertical) {
      playerPath = [];
      const k = stride / Math.hypot(horizontal, vertical);
      const u = horizontal * k / width, v = vertical * k / height;
      move(player, u + v, v - u);
    } else {
      steer(player, playerPath, stride);
    }

    const goal = under(player);
    if (goal !== petGoal) {
      petGoal = goal;
      petPath = path(under(pet), goal) || [];
    }
    const gap = Math.hypot(player.x - pet.x, player.y - pet.y);
    pet.moving = false;
    if (gap > 0.92 || petPath.length > 1) {
      if (!petPath.length) petPath.push(goal);
      steer(pet, petPath, stride * Math.min(1.45, 0.65 + gap * 0.22));
    }
  }
  S.entities = { update, clear, walkTo, walkable, occupied, canLeave };
})(window.SolisIsle);
