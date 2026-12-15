'use strict';

((S) => {
  const $ = (query) => document.querySelector(query);
  const world = $('#world');
  const guide = $('#guide');
  const { buildings, resources, labels } = S.config;
  const ink = '#234e42';
  const mutedInk = '#547561';
  const gold = '#ba8436';
  const cream = '#fff5cf';
  const tau = Math.PI * 2;

  // Artwork uses a common logical icon size, independent of display scale.
  function surface(canvas, width, height, resolution) {
    canvas.width = Math.ceil(width * resolution);
    canvas.height = Math.ceil(height * resolution);
    const ctx = canvas.getContext('2d');
    ctx.scale(resolution, resolution);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    return ctx;
  }

  function paint(ctx, path, fill, outline, thickness = 2) {
    const shape = new Path2D(path);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(shape);
    }
    if (outline) {
      ctx.lineWidth = thickness;
      ctx.strokeStyle = outline;
      ctx.stroke(shape);
    }
  }

  function circle(ctx, x, y, radius, fill) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function gradient(ctx, start, end, top = 0, bottom = 100) {
    const result = ctx.createLinearGradient(0, top, 0, bottom);
    result.addColorStop(0, start);
    result.addColorStop(1, end);
    return result;
  }

  function drawCrest() {
    const ctx = surface($('#crest'), 300, 100, Math.max(2, S.state.view.dpr));
    ctx.translate(150, 72);
    for (let i = -10; i <= 10; i++) {
      ctx.save();
      ctx.rotate(i * Math.PI / 21);
      const length = i % 2 ? 48 : 57;
      paint(ctx, 'M0 -36 L0 -' + length, null, gold, i % 2 ? 1.25 : 1.7);
      if (i % 2 === 0) circle(ctx, 0, -length - 5, 1.3, gold);
      ctx.restore();
    }
    paint(ctx, 'M-31 0 A31 31 0 0 1 31 0Z', gradient(ctx, '#ffdf82', '#ec9e3b', -30, 0), gold, 1.4);
    paint(ctx, 'M-25 -5 A25.5 25.5 0 0 1 24 -9', null, cream, 1.4);
    paint(ctx, 'M-58 1 Q-30 -10 0 1 T58 1 Q34 13 0 4 T-58 1', '#40796a');
    paint(ctx, 'M-37 10 Q-18 4 1 10 T36 11 Q22 18 0 13 T-37 10', '#79a281');
    paint(ctx, 'M-15 18 Q0 16 17 20 Q0 24 -15 18', gold);

    for (const direction of [-1, 1]) {
      ctx.save();
      ctx.scale(direction, 1);
      paint(ctx, 'M49 17 Q97 12 128 -29', null, mutedInk, 1.6);
      for (let i = 0; i < 8; i++) {
        const t = i / 8;
        ctx.save();
        ctx.translate(63 + 81 * t - 19 * t * t, 14 - 19 * t - 24 * t * t);
        ctx.rotate((i % 2 === 0 ? -1.06 : .34) - t * .42);
        ctx.scale(1 - t * .24, 1 - t * .26);
        paint(ctx, 'M0 0 Q7 -12 25 -3 Q12 8 0 0', i % 3 ? '#527f5d' : '#8ea456');
        paint(ctx, 'M0 0 Q7 -3 17 -3', null, '#f3d97b', .85);
        ctx.restore();
      }
      for (const [x, y, r] of [[78, -20, 2.7], [85, -16, 2.3], [87, -24, 3.4], [107, -37, 2.1]]) {
        circle(ctx, x, y, r, '#d58c3d');
      }
      paint(ctx, 'M57 -44 Q57 -34 65 -33 Q57 -32 57 -22 Q56 -32 49 -33 Q56 -34 57 -44', gold);
      ctx.restore();
    }
  }

  function drawIcon(canvas) {
    const id = canvas.dataset.icon;
    const ctx = surface(canvas, 100, 100, Math.max(1.5, S.state.view.dpr));
    const line = (path, color = ink, weight = 7) => paint(ctx, path, null, color, weight);
    if (S.garden.seed(id)) return S.crops.icon(ctx, id);
    if (buildings.some((item) => item.id === id)) {
      S.sprites.drawIcon(ctx, id);
      return;
    }
    switch (id) {
      case 'play':
        paint(ctx, 'M22 13 Q22 3 32 9 L87 44 Q96 50 87 56 L32 91 Q22 97 22 86 Z', cream);
        break;
      case 'book':
        paint(ctx, 'M50 26 Q32 11 6 18 V78 Q30 72 50 87 Q70 72 94 78 V18 Q68 11 50 26 Z', '#fff7d9', ink, 6);
        line('M50 26 V86 M18 35 L37 40 M18 50 L37 55 M63 40 L82 35 M63 55 L82 50', mutedInk, 4);
        break;
      case 'sound':
        paint(ctx, 'M9 36 H25 L48 16 V84 L25 64 H9 Z', ink, ink, 5);
        line(S.state.muted ? 'M65 37 L89 63 M65 63 L89 37' : 'M63 32 Q79 50 63 68 M77 18 Q106 50 77 82');
        break;
      case 'menu':
        line('M17 26 H83 M17 50 H83 M17 74 H83', ink, 8);
        break;
      case 'center':
        circle(ctx, 50, 50, 11, ink);
        line('M50 20 A30 30 0 1 1 49.9 20 M50 7 V23 M50 77 V93 M7 50 H23 M77 50 H93', ink, 6);
        break;
      case 'sun':
        for (let i = 0; i < 12; i++) {
          ctx.save();
          ctx.translate(50, 50);
          ctx.rotate(i * tau / 12);
          paint(ctx, 'M-5 -30 L0 -45 L5 -30 Z', '#f4ad3d', gold, 2);
          ctx.restore();
        }
        circle(ctx, 50, 50, 27, '#b87829');
        circle(ctx, 50, 50, 24, gradient(ctx, '#ffe689', '#f8a62d', 28, 70));
        line('M34 46 Q39 34 50 34', cream, 5);
        break;
      case 'wind':
        line('M8 46 H60 C88 46 75 6 54 22 Q49 26 50 32 M20 60 H75 C96 60 97 33 87 32 M32 74 H58 C74 74 67 98 52 85', '#3b8c8c', 8);
        line('M12 31 H32', '#71b7b2', 8);
        break;
      case 'water':
        paint(ctx, 'M50 6 C44 19 16 45 17 61 A33 32 0 1 0 83 61 C82 45 55 17 50 6 Z', gradient(ctx, '#a8f4e9', '#319bb2'), '#327580', 4);
        line('M31 63 Q30 53 42 40', '#d4fff7', 7);
        break;
      case 'seeds':
        paint(ctx, 'M48 63 Q10 66 7 24 Q51 22 48 63 M51 50 Q48 8 93 10 Q92 48 51 50', gradient(ctx, '#bcdb5c', '#52944f'), '#4a7545', 4);
        line('M52 79 Q43 47 74 28 M49 64 L23 40', '#467849', 5);
        paint(ctx, 'M48 76 Q65 60 79 76 Q69 99 48 91 Q26 96 19 79 Q28 65 48 76', '#d79b48', '#985d36', 4);
        break;
      case 'tree':
        circle(ctx, 50, 50, 47, gradient(ctx, '#f9df96', '#faf4cb'));
        paint(ctx, 'M14 81 Q45 68 86 81 Q50 101 14 81', '#749057');
        paint(ctx, 'M29 82 Q50 73 43 55 L22 39 L44 48 L49 30 L54 50 L78 36 Q51 61 57 71 L71 82 Z', '#9b6237', '#6c4a34', 2);
        for (const [x, y, r] of [[22, 48, 13], [34, 34, 18], [71, 40, 20], [53, 28, 23], [48, 43, 14]]) {
          circle(ctx, x, y, r, gradient(ctx, '#b2cc55', '#326746', y - r, y + r));
          circle(ctx, x - 5, y - r * .48, 3, '#ffe692');
        }
        break;
      case 'remove':
        ctx.translate(52, 48);
        ctx.rotate(.64);
        paint(ctx, 'M-6 -12 H6 L8 41 Q0 49 -8 41 Z', '#c68950', '#7e4d39', 4);
        paint(ctx, 'M-32 -24 H9 Q26 -24 33 -5 Q21 -13 12 -6 V-2 H-10 V-6 H-32 Z', gradient(ctx, '#d2ded4', '#748794', -25, -3), '#485665', 4);
        line('M-22 -22 V-7', '#485665', 3);
        break;
    }
  }

  function createControls() {
    for (const id of resources) {
      const pill = document.createElement('div');
      pill.title = labels[id];
      pill.setAttribute('aria-label', labels[id]);
      pill.innerHTML = `<canvas data-icon="${id}"></canvas><span id="count-${id}"></span>`;
      $('#resources').append(pill);
    }
    const tools = [...buildings, ...S.garden.seeds, { id: 'remove', name: 'Demolish' }];
    tools.forEach(({ id, name }, i) => {
      const button = document.createElement('button');
      button.dataset.tool = id;
      if (id !== 'remove') button.className = S.garden.seed(id) ? 'produce' : 'plan';
      button.setAttribute('aria-label', name);
      button.innerHTML = `<canvas data-icon="${id}"></canvas><small>${id === 'remove' ? 'X' : i + 1}</small>`;
      if (S.garden.seed(id)) button.insertAdjacentHTML('beforeend', '<b></b>');
      button.addEventListener('click', () => S.simulation.select(id));
      $('#dock').append(button);
    });
    $('#play span').textContent = hasSave ? 'Continue' : 'Play';
  }

  let titleBounds;
  function resize() {
    const { view } = S.state;
    view.width = world.clientWidth;
    view.height = world.clientHeight;
    view.dpr = Math.min(2.5, window.devicePixelRatio || 1);
    world.width = Math.round(view.width * view.dpr);
    world.height = Math.round(view.height * view.dpr);
    drawCrest();
    document.querySelectorAll('[data-icon]').forEach(drawIcon);
    titleBounds = $('#title').getBoundingClientRect();
    camera(0, true);
  }

  function center() {
    const cam = S.state.camera;
    cam.targetZoom = 1;
    cam.panX = cam.panY = 0;
  }

  function camera(dt, instant = false) {
    const { camera: cam, view, tier, playing } = S.state;
    const { width, height } = view;
    const portrait = width <= height;
    const growth = [0, 230, 510, 630][tier];
    let cx = width / 2;
    let cy = height * .513;
    let fitWidth = width * .97;
    let fitHeight = height * .934;
    if (playing) {
      const top = width <= 755 && height > 570 ? 118 : height <= 570 ? 49 : 72;
      const bottom = Math.min(116, height * .12);
      fitHeight = height - top - bottom;
      cy = top + fitHeight * .51;
    } else if (portrait) {
      fitHeight = Math.max(1, titleBounds.top - 22);
      cy = fitHeight * .54;
    } else {
      cx = (width + titleBounds.right) / 2;
      fitWidth = width - titleBounds.right - width * .016;
    }
    const fit = Math.min(fitWidth / (1100 + growth), fitHeight / (903 + tier * 26));
    // Leave room to starboard for the airship beyond the east edge.
    if (tier >= 2) cx -= (tier === 2 ? 78 : 25) * fit;
    const easing = instant ? 1 : 1 - Math.exp(-dt * 7.5);
    const zoom = fit * cam.targetZoom;
    const limitX = zoom * (480 + growth * .5);
    const limitY = zoom * (340 + growth * .2);
    cam.panX = Math.max(-limitX, Math.min(limitX, cam.panX));
    cam.panY = Math.max(-limitY, Math.min(limitY, cam.panY));
    cam.x += (cx + cam.panX - cam.x) * easing;
    cam.y += (cy + cam.panY - cam.y) * easing;
    cam.zoom += (zoom - cam.zoom) * easing;
  }

  let hasSave = false;
  let timeJump = 0;
  function nextPhase() {
    if (S.state.menu) return;
    timeJump = Math.floor(S.state.time + timeJump + .01) + 1 - S.state.time;
    S.audio.play('click');
  }

  function toggleSound() {
    S.state.muted = !S.state.muted;
    S.audio.mute(S.state.muted);
    drawIcon($('#mute canvas'));
    if (!S.state.muted) S.audio.play('click');
    persist();
  }

  function persist() {
    if (S.state.playing) S.save.write();
  }

  function confirmReset(show) {
    $('#confirm').hidden = !show;
    $('#reset').hidden = show || !S.state.playing;
    if (show) $('#cancel').focus();
  }

  function menu(show, reset = false) {
    S.input.clear();
    S.state.menu = show;
    document.body.classList.toggle('menu', show);
    if (show) {
      persist();
      $('#resume').textContent = S.state.playing ? 'Resume' : 'Back';
      if (!guide.open) guide.showModal();
      confirmReset(reset);
    } else {
      guide.close();
    }
  }

  function begin() {
    S.state.playing = true;
    document.body.classList.add('playing');
    S.audio.play('click');
    S.input.clear();
    center();
    persist();
    $('#play').blur();
  }

  function restart() {
    const muted = S.state.muted;
    menu(false);
    S.save.clear();
    S.state = S.newState();
    S.state.muted = muted;
    S.world.init();
    timeJump = 0;
    S.journal.mode(true);
    resize();
    begin();
    S.hud.toast('A fresh island awaits.');
  }

  function keyboard(event) {
    if (event.altKey || event.metaKey || event.ctrlKey || event.repeat) return;
    const key = event.key.toLowerCase();
    if ($('#journal').open) {
      if (key === 'escape' || key === 'j') {
        event.preventDefault();
        S.journal.close();
      }
      return;
    }
    if (key === 'j' && S.state.playing && !S.state.menu) return S.journal.open();
    if (key === 'escape') {
      event.preventDefault();
      if (S.state.menu) menu(false);
      else if (S.state.tool) S.simulation.select(null);
      else if (S.state.playing) menu(true);
    } else if (key === 'r' && S.state.playing) menu(true, true);
    else if (key === 'm') toggleSound();
    else if (key === 't') nextPhase();
    else if (!S.state.playing && !S.state.menu && key === 'enter' && event.target === document.body) begin();
  }

  function bind() {
    const unlock = () => S.audio.unlock();
    window.addEventListener('pointerdown', unlock, { capture: true, once: true });
    window.addEventListener('keydown', unlock, { capture: true, once: true });
    window.addEventListener('keydown', keyboard);
    window.addEventListener('resize', resize);
    window.addEventListener('pagehide', persist);
    window.addEventListener('blur', persist);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) persist();
    });
    $('#play').addEventListener('click', begin);
    $('#mute').addEventListener('click', toggleSound);
    $('#time').addEventListener('click', nextPhase);
    $('#center').addEventListener('click', center);
    document.querySelectorAll('[data-zoom]').forEach((button) => {
      button.addEventListener('click', () => S.input.zoom(Number(button.dataset.zoom)));
    });
    document.querySelectorAll('[data-menu]').forEach((button) => {
      button.addEventListener('click', () => menu(true));
    });
    $('#resume').addEventListener('click', () => menu(false));
    $('#close').addEventListener('click', () => menu(false));
    $('#reset').addEventListener('click', () => confirmReset(true));
    $('#erase').addEventListener('click', restart);
    $('#cancel').addEventListener('click', () => confirmReset(false));
    guide.addEventListener('cancel', (event) => {
      event.preventDefault();
      menu(false);
    });
  }

  function frame(dt) {
    const state = S.state;
    if (!state.menu) {
      state.elapsed += dt;
      const advance = Math.min(timeJump, dt * 1.7);
      timeJump -= advance;
      state.time = (state.time + (advance || dt / 95)) % 4;
      camera(dt);
      if (state.playing) {
        S.input.update(dt);
        S.simulation.update(dt);
      }
    }
    S.renderer.draw(state.menu ? 0 : dt);
    S.hud.update();
    if (state.playing) S.journal.update();
  }

  S.world.init();
  hasSave = S.save.load();
  createControls();
  S.renderer.init(world);
  resize();
  S.audio.mute(S.state.muted);
  S.input.init(world);
  S.journal.init();
  S.hud.init();
  bind();
  S.startLoop(frame);
})(window.SolisIsle);
