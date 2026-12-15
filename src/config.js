'use strict';

window.SolisIsle = (() => {
  // World units are CSS pixels at zoom 1. Grid coordinates are signed integers.
  const tile = { width: 120, height: 60, rise: 28 };
  const resources = ['sun', 'wind', 'water', 'seeds'];
  const labels = { sun: 'Sunlight', wind: 'Wind', water: 'Rainwater', seeds: 'Bio-Seeds' };
  const stock = (sun, wind, water, seeds) => ({ sun, wind, water, seeds });
  const buildings = [
    { id: 'turbine', name: 'Wind Turbine', cost: stock(12, 0, 0, 4), harmony: 6, output: 'wind', detail: 'Collects wind with every turn.' },
    { id: 'greenhouse', name: 'Hydroponic Greenhouse', cost: stock(8, 5, 8, 0), harmony: 8, output: 'seeds', detail: 'Grows Bio-Seeds under glass.' },
    { id: 'solar', name: 'Solar Glass Pavilion', cost: stock(0, 10, 4, 6), harmony: 7, output: 'sun', detail: 'Stores sunlight in golden glass.' },
    { id: 'pond', name: 'Rainwater Pond', cost: stock(10, 6, 0, 5), harmony: 8, output: 'water', detail: 'Collects rain and boosts nearby plants.' },
    { id: 'arch', name: 'Trellis Flower Arch', cost: stock(5, 0, 8, 10), harmony: 14, output: null, detail: 'Attracts butterflies and raises harmony.' },
    { id: 'pergola', name: 'Sky Lantern Pergola', cost: stock(15, 8, 0, 8), harmony: 16, output: null, detail: 'Draws fireflies to the lanterns at dusk.' }
  ];
  const tiers = [
    { name: 'Seedling', harmony: 0, cost: stock(0, 0, 0, 0) },
    { name: 'Terraced Grove', harmony: 75, orders: 1, cost: stock(24, 16, 18, 12) },
    { name: 'Windspire Haven', harmony: 128, orders: 3, cost: stock(42, 35, 28, 25) },
    { name: 'Grand Sky Sanctuary', harmony: 210, orders: 6, cost: stock(75, 54, 48, 40) }
  ];
  const phases = [
    { name: 'Morning', sky: ['#709ed8', '#ffe6ba', '#ecad91'], cloud: ['#fff9df', '#c5bbca'], tint: '#ffcd88', alpha: 0.05 },
    { name: 'Sunlit Noon', sky: ['#6fb5e2', '#fff4cc', '#b0d2e4'], cloud: ['#fffef0', '#a4bed7'], tint: '#fff6d6', alpha: 0 },
    { name: 'Golden Hour', sky: ['#918ebb', '#ffcb86', '#ea8979'], cloud: ['#fff0be', '#c1828d'], tint: '#f68e50', alpha: 0.2 },
    { name: 'Twilight', sky: ['#232953', '#6667a6', '#be88a0'], cloud: ['#b5add7', '#555988'], tint: '#222d68', alpha: 0.53 }
  ];
  const config = {
    tile, resources, labels, buildings, tiers, phases, saveKey: 'solis-isle-v1',
    palette: { sun: '#FFF6D6', gold: '#F9D678', grass: '#6BBF59', moss: '#4A9E5C',
      clay: '#D4845A', wood: '#8D5B4C', pool: '#3CC4C0', rock: '#46557A', deep: '#2B3554' }
  };

  // Grid tiles use integer coordinates and elevation. Moving actors interpolate between them.
  // Reset replaces this object, so modules read the current state on each update.
  function newState() {
    return {
      tiles: [], tier: 0, harmony: 0, stock: stock(52, 38, 36, 30),
      garden: { basket: [0, 0, 0], orders: 0, harvests: 0, pets: 0, upgrades: 0, badges: [] },
      player: { x: 3, y: 0, h: 0, facing: -1, moving: false },
      pet: { x: 3, y: -1, h: 0, facing: -1, moving: false },
      time: 0.12, elapsed: 0, muted: false, playing: false, menu: false,
      tool: null, hover: null, pointer: { x: 0, y: 0 },
      camera: { x: 0, y: 0, zoom: 1, targetZoom: 1, panX: 0, panY: 0 },
      view: { width: 0, height: 0, dpr: 1 }
    };
  }
  // Time cycles through four phases. Elapsed time and cooldowns use seconds.
  // The active tool is a building or crop ID, 'remove', or null for walking and interaction.
  return { config, newState, state: newState() };
})();
