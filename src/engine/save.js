'use strict';

((S) => {
  const { saveKey, resources, tiers, buildings } = S.config;
  const ids = new Set(buildings.map(b => b.id));
  const nodes = new Set(['sun', 'wind', 'spring', 'berry']);
  const validNumber = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;
  const actorData = ({ x, y, facing }) => ({ x, y, facing });

  function write() {
    try {
      const { tier, stock, tiles, player, pet, time, elapsed, muted } = S.state;
      const plots = tiles.filter(t => t.building || t.cooldown > 0)
        .map(({ x, y, building, level, cooldown }) => [x, y, building, level, cooldown]);
      const fields = tiles.filter(t => t.crop).map(t => [t.x, t.y, t.crop.id, t.crop.left]);
      localStorage.setItem(saveKey, JSON.stringify({
        fields, garden: S.state.garden,
        version: 1, tier, stock, plots, player: actorData(player), pet: actorData(pet),
        time, elapsed, muted
      }));
      return true;
    } catch {
      return false;
    }
  }

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(saveKey));
      if (data?.version !== 1 || !Number.isInteger(data.tier) || !tiers[data.tier] ||
          !validNumber(data.time, 0, 4) || !validNumber(data.elapsed, 0, Number.MAX_SAFE_INTEGER) ||
          typeof data.muted !== 'boolean' || !Array.isArray(data.plots) ||
          !resources.every(r => validNumber(data.stock?.[r], 0, Number.MAX_SAFE_INTEGER))) return false;

      // Check a fresh layout first. A broken save must leave the current island intact.
      const tiles = S.world.generate(data.tier);
      if (data.plots.length > tiles.length) return false;
      const lookup = (x, y) => tiles.find(t => t.x === x && t.y === y);
      for (const [x, y, building, level, cooldown] of data.plots) {
        const tile = lookup(x, y);
        if (!tile || tile.building || tile.cooldown) return false;
        if (building === null) {
          if (!nodes.has(tile.kind) || level !== 1 || !validNumber(cooldown, 0, 15)) return false;
          tile.cooldown = cooldown;
        } else {
          if (!ids.has(building) || tile.kind !== 'grass' || ![1, 2, 3].includes(level) || cooldown !== 0) return false;
          tile.building = building;
          tile.level = level;
        }
      }
      // Established islands retain their tier and start at its first delivery.
      const garden = S.newState().garden;
      garden.orders = tiers[data.tier].orders || 0;
      if (data.garden) {
        const g = data.garden;
        const count = n => Number.isSafeInteger(n) && n >= 0;
        if (!Array.isArray(g.basket) || g.basket.length !== 3 || !g.basket.every(count) ||
            !Array.isArray(g.badges) || !Array.isArray(data.fields) || data.fields.length > tiles.length) return false;
        for (const key of ['orders', 'harvests', 'pets', 'upgrades']) {
          if (!count(g[key])) return false;
          garden[key] = g[key];
        }
        garden.basket = g.basket;
        garden.badges = S.garden.badges.map(b => b[0]).filter(name => g.badges.includes(name));
        for (const [x, y, id, left] of data.fields) {
          const tile = lookup(x, y), crop = S.garden.seed(id);
          if (!crop || tile?.kind !== 'grass' || tile.building || tile.crop ||
              (left !== -1 && !validNumber(left, 0, crop.seconds))) return false;
          tile.crop = { id, left };
        }
      }
      for (const a of [data.player, data.pet]) {
        if (!Number.isFinite(a.x) || !Number.isFinite(a.y) || ![-1, 1].includes(a.facing) ||
            !S.entities.walkable(lookup(Math.round(a.x), Math.round(a.y)))) return false;
      }

      const s = S.state;
      S.world.install(tiles);
      s.tier = data.tier;
      s.garden = garden;
      s.time = data.time % 4;
      s.elapsed = data.elapsed;
      s.muted = data.muted;
      for (const r of resources) s.stock[r] = data.stock[r];
      Object.assign(s.player, actorData(data.player));
      Object.assign(s.pet, actorData(data.pet));
      S.entities.clear();
      S.simulation.recalculate();
      return true;
    } catch {
      return false;
    }
  }
  function clear() {
    try {
      localStorage.removeItem(saveKey);
      return true;
    } catch {
      return false;
    }
  }
  S.save = { write, load, clear };
})(window.SolisIsle);
