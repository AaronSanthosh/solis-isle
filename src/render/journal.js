'use strict';

((S) => {
  const $ = id => document.getElementById(id);
  const { seeds, order, badges } = S.garden;
  const { tiers, resources, labels } = S.config;
  let previous = '';

  function mode(farm) {
    $('toolbar').classList.toggle('farming', farm);
    $('farm').setAttribute('aria-pressed', farm);
    $('build').setAttribute('aria-pressed', !farm);
  }

  function goods(container, job) {
    container.replaceChildren();
    job.needs.forEach((amount, i) => {
      if (!amount) return;
      const chip = document.createElement('span');
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 100;
      S.crops.icon(canvas.getContext('2d'), seeds[i].id);
      const held = S.state.garden.basket[i];
      chip.title = seeds[i].name;
      chip.classList.toggle('filled', held >= amount);
      chip.append(canvas, held + '/' + amount);
      container.append(chip);
    });
  }

  function update() {
    const { garden, tier } = S.state;
    const key = [tier, garden.orders, ...garden.basket].join(',');
    if (key === previous) return;
    previous = key;
    const job = order();
    $('task').textContent = !job ? 'Orders complete' : job.ready ? 'Ship your order →' : job.name;
    $('orders').classList.toggle('ready', !!job?.ready);
    if (job) goods($('goods'), job);
    else $('goods').textContent = 'View expansion goals →';
    seeds.forEach(({ id }, i) => {
      const button = document.querySelector('[data-tool="' + id + '"]');
      button.disabled = tier < i;
      button.querySelector('b').textContent = button.disabled ? 'Tier ' + (i + 1) : garden.basket[i];
    });
  }

  function open() {
    S.input.clear();
    S.state.menu = true;
    const { garden, tier, harmony, stock } = S.state;
    const job = order(), next = tiers[tier + 1];
    const board = $('shipment');
    board.innerHTML = job ?
      `<small>SKY ORDER · ${garden.orders + 1}</small><h3>${job.name}</h3>
      <p>${job.note}</p><div id="crate"></div>
      <button class="primary" id="send">Ship order · +${job.reward} of each resource</button>` :
      '<h3>All orders delivered</h3><p>Expand at the ancient tree to meet your next trading partner.</p>';
    if (job) {
      goods($('crate'), job);
      $('send').disabled = !job.ready;
      $('send').onclick = () => {
        close();
        S.garden.ship();
      };
    }
    const extra = tier === 0 ? ' · Unlock corn' : tier === 1 ? ' · Unlock pumpkins and the airship' : '';
    $('milestone').innerHTML = next ?
      `<strong>${next.name}${extra}</strong><br>${garden.orders}/${next.orders} orders · ${harmony}/${next.harmony} Harmony<br>` +
      resources.map(k => `<span class="${stock[k] >= next.cost[k] ? 'met' : ''}">${next.cost[k]} ${labels[k]}</span>`).join(' · ') :
      'Grand Sky Sanctuary · ' + garden.orders + ' orders delivered';
    $('earned').textContent = garden.badges.length + ' / ' + badges.length;
    $('medals').innerHTML = badges.map(([name, text]) => {
      const earned = garden.badges.includes(name);
      return `<div class="${earned ? 'won' : ''}"><i>${earned ? '★' : '☆'}</i>
        <span><strong>${name}</strong>${text}</span></div>`;
    }).join('');
    $('journal').showModal();
    $('journal').scrollTop = 0;
  }

  function close() {
    $('journal').close();
    S.state.menu = false;
  }

  function init() {
    mode(true);
    $('farm').onclick = () => { S.simulation.select(null); mode(true); };
    $('build').onclick = () => { S.simulation.select(null); mode(false); };
    $('orders').onclick = open;
    $('leave').onclick = close;
    $('journal').oncancel = close;
    update();
  }

  function hint() {
    const { tool, tiles, tier, harmony } = S.state;
    const crop = S.garden.seed(tool);
    if (tool === 'remove') return 'Reclaim a building or crop · Esc to cancel';
    if (tool && !crop) return 'Place ' + S.config.buildings.find(b => b.id === tool).name + ' · Esc to cancel';
    if (tiles.some(t => t.crop?.left === 0)) return 'Click sparkling crops to harvest';
    if (tiles.some(t => t.crop?.left === -1)) return 'Click sprouts to water · 2 Rainwater';
    if (crop) return 'Plant ' + crop.name + ' on grass · Esc to cancel';
    const job = order();
    if (job?.ready) return 'Order ready · Open your journal (J)';
    if (job) {
      const fields = tiles.filter(t => t.crop);
      if (!fields.length) return 'Plant crops for your next delivery';
      return 'Next harvest in ' + Math.ceil(Math.min(...fields.map(t => t.crop.left))) + 's';
    }
    return harmony < tiers[tier + 1].harmony ? 'Build and upgrade to grow Harmony' : 'Visit the Sanctuary Tree to expand';
  }
  S.journal = { init, mode, update, open, close, hint };
})(window.SolisIsle);
