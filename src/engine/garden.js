'use strict';

((S) => {
  const seeds = [
    { id: 'turnip', name: 'Turnip', seconds: 20, cost: 2 },
    { id: 'corn', name: 'Corn', seconds: 38, cost: 3 },
    { id: 'pumpkin', name: 'Pumpkin', seconds: 58, cost: 4 }
  ];
  const seed = id => seeds.find(item => item.id === id);
  const unlocked = id => seeds.findIndex(item => item.id === id) <= S.state.tier;
  const requests = [
    ['First delivery', 'The cloud café needs two turnips for its first pot of soup.', [2, 0, 0]],
    ['Picnic at the mill', 'The millers are sharing corn and pickles after the sails come down.', [1, 2, 0]],
    ['Seed exchange', 'The next island needs a starter crop for its rooftop gardens.', [3, 3, 0]],
    ['Lantern night', 'The lamplighters are carving pumpkin lanterns for the docks.', [0, 1, 2]],
    ['The long crossing', 'Stock the airship galley for a week above the clouds.', [3, 2, 3]],
    ['Harvest supper', 'Send a feast to the builders of the Grand Sky Sanctuary.', [4, 4, 4]]
  ];
  const badges = [
    ['First roots', 'Harvest your first plot', g => g.harvests >= 1],
    ['Good company', 'Pet your capybara 5 times', g => g.pets >= 5],
    ['Sky courier', 'Ship your first order', g => g.orders >= 1],
    ['Green thumb', 'Harvest 10 plots', g => g.harvests >= 10],
    ['Master builder', 'Upgrade buildings 5 times', g => g.upgrades >= 5],
    ['Wind rider', 'Welcome the airship', () => S.state.tier >= 2],
    ['Market day', 'Hold all 3 crops at once', g => g.basket.every(n => n > 0)],
    ['Island keeper', 'Reach Grand Sky Sanctuary', () => S.state.tier === 3],
    ['Trade winds', 'Complete 10 orders', g => g.orders >= 10]
  ];
  function award() {
    const g = S.state.garden;
    const earned = [];
    for (const [name, , test] of badges) {
      if (!g.badges.includes(name) && test(g)) {
        g.badges.push(name);
        earned.push(name);
      }
    }
    if (earned.length) {
      S.simulation.recalculate();
      S.audio.play('bloom');
      S.hud.toast('★ ' + earned.join(' · ') + '   +' + earned.length * 3 + ' Harmony');
    }
  }
  function order() {
    const { garden, tier } = S.state;
    const next = S.config.tiers[tier + 1];
    if (next && garden.orders >= next.orders) return null;
    const i = garden.orders;
    const [name, note, needs] = requests[i < 6 ? i : 3 + i % 3];
    const ready = needs.every((n, j) => garden.basket[j] >= n);
    return { name, note, needs, ready, reward: 8 + Math.min(i, 6) * 3 };
  }
  function ship() {
    const job = order();
    if (!job?.ready) return;
    const { garden, stock } = S.state;
    job.needs.forEach((n, i) => { garden.basket[i] -= n; });
    for (const key of S.config.resources) stock[key] += job.reward;
    garden.orders++;
    S.particles.emit('bloom', S.state.player, 'Order delivered!');
    S.audio.play('harvest');
    S.hud.toast('Delivery complete · +' + job.reward + ' of every resource');
    award();
    S.save.write();
  }
  const nearby = (tile, id) => S.state.tiles.some(t =>
    t.building === id && Math.hypot(tile.x - t.x, tile.y - t.y) <= 2.5);
  function stage(tile) {
    const { left, id } = tile.crop;
    if (left < 0) return 0;
    if (!left) return 3;
    return left > seed(id).seconds / 2 ? 1 : 2;
  }
  function act(tile) {
    const { stock, garden, tool } = S.state;
    if (!tile.crop) {
      if (!S.simulation.canBuild(tile, tool)) {
        return S.hud.toast('Choose empty grass and check your Bio-Seeds.');
      }
      const item = seed(tool);
      stock.seeds -= item.cost;
      tile.crop = { id: tool, left: nearby(tile, 'pond') ? item.seconds : -1 };
      S.audio.play('build');
    } else {
      const plot = tile.crop;
      const item = seed(plot.id);
      if (tool === 'remove') {
        stock.seeds += Math.floor(item.cost / 2);
        delete tile.crop;
        S.audio.play('remove');
      } else if (plot.left < 0) {
        if (stock.water < 2) return S.hud.toast('Gather 2 Rainwater from the spring.');
        stock.water -= 2;
        plot.left = item.seconds;
        S.particles.emit('harvest', tile, 'Watered');
        S.audio.play('click');
      } else if (plot.left > 0) {
        return S.hud.toast(item.name + ' · ' + Math.ceil(plot.left) + 's to harvest');
      } else {
        const amount = nearby(tile, 'arch') ? 2 : 1;
        garden.basket[seeds.indexOf(item)] += amount;
        garden.harvests++;
        stock.seeds += item.cost + 1;
        S.particles.emit('harvest', tile, '+' + amount + ' ' + item.name);
        S.audio.play('harvest');
        delete tile.crop;
        award();
      }
    }
    S.save.write();
  }
  function update(tile, dt) {
    if (tile.crop.left < 0) {
      if (nearby(tile, 'pond')) tile.crop.left = seed(tile.crop.id).seconds;
    } else if (tile.crop.left > 0) {
      tile.crop.left = Math.max(0, tile.crop.left - dt);
      if (!tile.crop.left) S.particles.emit('harvest', tile, 'Ready!');
    }
  }
  S.garden = { seeds, seed, unlocked, badges, award, order, ship, stage, act, update };
})(window.SolisIsle);
