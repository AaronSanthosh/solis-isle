'use strict';

((S) => {
  const { resources, labels, buildings, tiers } = S.config;
  const plans = new Map(buildings.map(plan => [plan.id, plan]));
  const harvests = { sun: 'sun', wind: 'wind', spring: 'water', berry: 'seeds' };
  const toast = text => S.hud.toast(text);
  const affordable = cost => resources.every(r => S.state.stock[r] >= cost[r]);
  const amounts = fn => Object.fromEntries(resources.map(r => [r, fn(r)]));
  let petDelay = 0, saveDelay = 0;

  function boosted(tile) {
    return (tile.kind === 'berry' || tile.building === 'greenhouse') &&
      S.state.tiles.some(t => t.building === 'pond' && Math.hypot(t.x - tile.x, t.y - tile.y) <= 2.5);
  }
  function yields(tile) {
    if (!harvests[tile.kind]) return 0;
    return tile.kind === 'berry' ? (boosted(tile) ? 9 : 6) : 8;
  }
  function recalculate() {
    const s = S.state;
    s.rates = amounts(() => 0);
    s.harmony = s.garden.badges.length * 3;
    for (const tile of s.tiles) {
      if (!tile.building) continue;
      const plan = plans.get(tile.building);
      s.harmony += plan.harmony * tile.level;
      if (plan.output) s.rates[plan.output] += 0.25 * tile.level * (boosted(tile) ? 1.5 : 1);
    }
  }
  const price = (base, level) => Math.ceil(base * (level + 1) / 2);
  function upgradeCost(tile) {
    if (!tile.building || tile.level >= 3) return null;
    return amounts(r => price(plans.get(tile.building).cost[r], tile.level + 1));
  }
  function refund(tile) {
    return amounts(r => {
      let total = 0;
      for (let i = 1; i <= tile.level; i++) total += price(plans.get(tile.building).cost[r], i);
      return Math.floor(total / 2);
    });
  }
  function pay(cost) {
    const stock = S.state.stock;
    if (!affordable(cost)) {
      const needs = resources.filter(r => stock[r] < cost[r]);
      toast('Need ' + needs.map(r => Math.ceil(cost[r] - stock[r]) + ' more ' + labels[r]).join(', '));
      return false;
    }
    for (const r of resources) stock[r] -= cost[r];
    return true;
  }
  function canBuild(tile, id) {
    if (tile?.kind !== 'grass' || tile.building || tile.crop || S.entities.occupied(tile)) return false;
    const crop = S.garden.seed(id);
    if (crop) return S.garden.unlocked(id) && S.state.stock.seeds >= crop.cost;
    return plans.has(id) && affordable(plans.get(id).cost);
  }
  function select(id) {
    if (id !== null && id !== 'remove' && !plans.has(id)) {
      if (!S.garden.seed(id) || !S.garden.unlocked(id)) return;
    }
    if (id && id !== 'remove') S.journal.mode(!!S.garden.seed(id));
    S.state.tool = S.state.tool === id ? null : id;
    S.audio.play('click');
  }
  function effect(name, target, label) {
    S.particles.emit(name, target, label);
    S.audio.play(name);
  }
  function changed(tile, name, label) {
    recalculate();
    S.entities.clear();
    effect(name, tile, label);
    S.garden.award();
    S.save.write();
  }
  function plant(tile, id) {
    if (tile.kind !== 'grass' || tile.building) return toast('Choose an open patch of grass.');
    if (S.entities.occupied(tile)) return toast('Leave room for you and your capybara.');
    if (id !== 'arch' && !S.entities.canLeave(tile)) return toast('Keep a way back to the path.');
    const plan = plans.get(id);
    if (!pay(plan.cost)) return;
    tile.building = id;
    tile.level = 1;
    changed(tile, 'build', '+' + plan.harmony + ' harmony');
  }
  function upgrade(tile) {
    const plan = plans.get(tile.building);
    const cost = upgradeCost(tile);
    if (!cost) return toast(plan.name + ' is fully upgraded.');
    if (!pay(cost)) return;
    tile.level++;
    S.state.garden.upgrades++;
    changed(tile, 'build', 'Level ' + tile.level);
  }
  function remove(tile) {
    if (!tile.building) return toast('Choose a building to reclaim half its cost.');
    const returns = refund(tile);
    for (const r of resources) S.state.stock[r] += returns[r];
    tile.building = null;
    tile.level = 1;
    changed(tile, 'remove', 'Materials reclaimed');
  }
  function harvest(tile) {
    if (tile.cooldown > 0) return toast('Ready in ' + Math.ceil(tile.cooldown) + 's');
    const resource = harvests[tile.kind], qty = yields(tile);
    S.state.stock[resource] += qty;
    tile.cooldown = boosted(tile) ? 10 : 15;
    effect('harvest', tile, '+' + qty + ' ' + labels[resource]);
    S.save.write();
  }
  function bloom(tile) {
    const s = S.state, next = tiers[s.tier + 1];
    if (!next) {
      effect('bloom', tile, 'Grand Sky Sanctuary');
      return toast('Your sanctuary is in full bloom. Keep growing your garden!');
    }
    if (s.garden.orders < next.orders) return toast('Complete the orders in your island journal (J).');
    if (s.harmony < next.harmony) return toast('Grow ' + (next.harmony - s.harmony) + ' more harmony to expand.');
    if (!pay(next.cost)) return;
    S.world.expand();
    changed(tile, 'bloom', next.name);
    toast(s.tier === 2 ? 'Windspire Haven · The airship has arrived!' :
      s.tier === 3 ? 'Grand Sky Sanctuary · Keep building freely!' : next.name + ' · Your island has grown!');
  }
  function act(tile) {
    if (!tile) return;
    const id = S.state.tool;
    if (tile.crop || S.garden.seed(id)) return S.garden.act(tile);
    if (id === 'remove') return remove(tile);
    if (id) return plant(tile, id);
    if (tile.building) return upgrade(tile);
    if (tile.kind === 'tree') return bloom(tile);
    if (harvests[tile.kind]) return harvest(tile);
    if (!S.entities.walkTo(tile)) return toast('Choose ground you can reach.');
    if (tile.kind === 'dock') effect('heart', tile, 'Welcome aboard!');
  }
  function pet() {
    if (petDelay > 0) return;
    effect('heart', S.state.pet, '');
    petDelay = 0.6;
    S.state.garden.pets++;
    S.garden.award();
    S.save.write();
  }
  function update(dt) {
    const s = S.state;
    if (!s.playing || s.menu) return;
    for (const r of resources) s.stock[r] += s.rates[r] * dt;
    for (const t of s.tiles) {
      if (t.cooldown > 0) t.cooldown = Math.max(0, t.cooldown - dt);
      if (t.crop) S.garden.update(t, dt);
    }
    petDelay = Math.max(0, petDelay - dt);
    saveDelay += dt;
    if (saveDelay >= 12) {
      saveDelay = 0;
      S.save.write();
    }
  }
  S.simulation = { update, select, act, pet, canBuild, recalculate, upgradeCost, refund, boosted, yields };
})(window.SolisIsle);
