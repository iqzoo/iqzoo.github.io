/**
 * The home screen of the game, drawn with the same numbers as in the app (roomPicture, drawHero, drawBall and drawMotes).
 * The cup is a picture made by the app's own drawing code, the rest is drawn here. Units are the app's stage units.
 *
 * Nothing is drawn again while the page is open: the room is one picture, and the cup, the ball, their light and the sparks are
 * a few small pictures that the browser moves by itself (style.css). Slow devices get fewer of them, see watch().
 */
const CUP = { width: 212, height: 259, x: 106, y: 231 };
const BALL = 50;
/** The dim room is soft anyway, so big screens get no more dots than this. */
const MOST_DOTS = 2_000_000;

const cup = new Image();
cup.src = 'img/cup.webp';

const css = ([r, g, b], a = 1) => `rgba(${Math.min(255, r * 255)},${Math.min(255, g * 255)},${Math.min(255, b * 255)},${a})`;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const NEAR = [0.05, 0.14, 0.4];
const MIDDLE = [0.025, 0.075, 0.25];
const FAR = [0.008, 0.02, 0.09];
const BEAM = [0.45, 0.65, 1];
const DUST = [0.7, 0.82, 1];
const LIGHT = [1, 0.85, 0.35];
const GLOW = [1, 0.7, 0.18];

const stops = (gradient, list) => {
  for (const [at, color] of list) gradient.addColorStop(at, color);
  return gradient;
};
const radial = (c, x, y, r, list) => stops(c.createRadialGradient(x, y, 0, x, y, r), list);
const linear = (c, y0, y1, list) => stops(c.createLinearGradient(0, y0, 0, y1), list);

/** So many of the motes move. */
const MOVING = 20;
const MOTES = Array.from({ length: 50 }, (_, i) => {
  const r = (k) => {
    const v = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  return { x: r(1), y: r(2), r: 1.2 + 2.6 * r(3), a: 0.04 + 0.18 * r(4), speed: 8 + 18 * r(5), phase: 6.28 * r(6) };
});

/** The dim room. A little grain keeps the dark colours from showing steps. */
function drawRoom(c, view, horizon) {
  const { x, y, width, height } = view;
  const foot = y + height;
  const calm = ([r, g, b], k) => [(r * 0.9 + g * 0.12) * k, (g * 1.08 + b * 0.04) * k, b * 0.74 * k];
  const cover = (style, top = y) => {
    c.fillStyle = style;
    c.fillRect(x, top, width, foot - top);
  };
  cover(linear(c, y, horizon, [[0, css(calm(MIDDLE, 0.62))], [0.55, css(calm(MIDDLE, 1.08))], [1, css(calm(MIDDLE, 0.9))]]));
  cover(radial(c, x - 60, horizon - 420, width * 0.95, [[0, css(mix(NEAR, BEAM, 0.22), 0.62)], [0.5, css(NEAR, 0.24)], [1, css(NEAR, 0)]]));
  cover(radial(c, x + width + 120, horizon - 700, width * 0.8, [[0, css(NEAR, 0.5)], [1, css(NEAR, 0)]]));
  const deep = foot - horizon + 150;
  cover(linear(c, horizon - 150, foot, [
    [0, css(calm(FAR, 0.7), 0)], [Math.min(0.5, 150 / deep), css(calm(FAR, 0.7), 0.72)], [0.55, css(calm(FAR, 1.1), 0.5)], [1, css(calm(FAR, 0.5), 0.88)],
  ]), horizon - 150);
  cover(radial(c, 540, horizon - 200, Math.max(1300, height * 0.72, width * 0.62), [[0, 'rgba(0,0,5,0)'], [0.5, 'rgba(0,0,5,0)'], [1, 'rgba(0,0,5,0.72)']]));
}

function drawGrain(c, width, height) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 128;
  const t = tile.getContext('2d');
  const data = t.createImageData(128, 128);
  for (let i = 0; i < data.data.length; i += 4) {
    data.data[i] = data.data[i + 1] = data.data[i + 2] = Math.random() * 255;
    data.data[i + 3] = 5;
  }
  t.putImageData(data, 0, 0);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = c.createPattern(tile, 'repeat');
  c.fillRect(0, 0, width, height);
}

const at = (c, style, r) => {
  c.fillStyle = style;
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.fill();
};

/** A round glow as a ready picture of radius 1. Drawing it is much cheaper than a gradient. */
function glow(list) {
  const size = 192;
  const tile = document.createElement('canvas');
  tile.width = tile.height = size;
  const c = tile.getContext('2d');
  c.fillStyle = radial(c, size / 2, size / 2, size / 2, list);
  c.fillRect(0, 0, size, size);
  return tile;
}

const warm = mix(GLOW, [0.9, 0.45, 0.1], 0.35);
const SHADOW = glow([[0, 'rgba(0,0,8,0.62)'], [0.6, 'rgba(0,0,8,0.3)'], [1, 'rgba(0,0,8,0)']]);
const FLOOR = glow([[0, css(GLOW, 0.45)], [1, css(GLOW, 0)]]);
const HALO = glow([[0, css(LIGHT, 0.55)], [0.16, css(LIGHT, 0.55)], [0.45, css(GLOW, 0.18)], [1, css(GLOW, 0)]]);
const MIRROR = glow([
  [0, css(mix(LIGHT, GLOW, 0.3), 0.8)], [0.25, css(warm, 0.42)], [0.55, css(mix(GLOW, [0.9, 0.4, 0.1], 0.5), 0.15)], [1, css(GLOW, 0)],
]);
const SPECK = glow([[0, css(DUST)], [0.3, css(DUST, 0.9)], [0.45, css(DUST, 0.3)], [1, css(DUST, 0)]]);

/** A glow with the radii rx and ry around a point. */
const shine = (c, picture, x, y, rx, ry, alpha) => {
  c.globalAlpha = Math.max(0, Math.min(1, alpha));
  c.drawImage(picture, x - rx, y - ry, 2 * rx, 2 * ry);
};

/** The dust that stands still, part of the room. */
function drawDust(c, view) {
  for (const d of MOTES.slice(MOVING)) shine(c, SPECK, view.x + d.x * view.width, view.y + d.y * view.height, d.r * 2.6, d.r * 2.6, 0.12 + d.a);
}

function drawCup(c, x, foot, k, alpha) {
  shine(c, SHADOW, x, foot + 6 * k, 135 * k, 135 * k * 0.28, alpha);
  if (cup.complete && cup.naturalWidth) c.drawImage(cup, x - CUP.x * k, foot - CUP.y * k, CUP.width * k, CUP.height * k);
}

/** The cups that stand in the dark. There are more of them when the window is wide. */
function drawOthers(c, y, s, wide) {
  for (const [x, back, k, alpha] of [[-690, 118, 0.42, 0.17], [702, 126, 0.4, 0.15], [-468, 96, 0.5, 0.28], [476, 104, 0.48, 0.25]]) {
    if (Math.abs(x) * s < wide) drawCup(c, 540 + x * s, y - back * s, s * k, alpha);
  }
  drawCup(c, 540 - 238 * s, y - 66 * s, s * 0.6, 0.42);
  drawCup(c, 540 + 244 * s, y - 78 * s, s * 0.56, 0.36);
}

/** The ball as a picture with its light spot. `size` is its width in dots. */
function drawBall(canvas, size) {
  canvas.width = canvas.height = Math.ceil(size);
  const c = canvas.getContext('2d');
  c.setTransform(size / 2 / BALL, 0, 0, size / 2 / BALL, size / 2, size / 2);
  at(c, stops(c.createRadialGradient(-BALL * 0.35, -BALL * 0.4, BALL * 0.05, 0, 0, BALL), [
    [0, css([1, 0.99, 0.88])], [0.28, css([1, 0.86, 0.34])], [0.75, css([0.88, 0.56, 0.06])], [1, css([0.5, 0.27, 0])],
  ]), BALL);
  c.translate(-BALL * 0.33, -BALL * 0.42);
  c.scale(BALL * 0.22, BALL * 0.13);
  c.globalAlpha = 0.85;
  at(c, '#fff', 1);
}

/** Puts a picture with the half width rx and the half height ry around a point into the scene. The unit follows the size of the cup. */
function put(parent, picture, name, x, y, rx, ry) {
  picture.className = name;
  const u = (n) => `calc(var(--u) * ${n})`;
  Object.assign(picture.style, { left: u(x - rx), top: u(y - ry), width: u(2 * rx), height: u(2 * ry) });
  parent.append(picture);
  return picture;
}

const layer = (parent, name) => {
  const el = document.createElement('div');
  el.className = name;
  parent.append(el);
  return el;
};

/** `room` stands still, `air` holds the sparks and `stage` with the cup. `title` is above the free space for the cup, `button` below it. */
export function showScene(room, air, stage, title, button) {
  put(stage, MIRROR, 'glow', 0, 52, 62, 175);
  put(stage, FLOOR, 'glow floor', 0, 0, 230, 69);
  put(layer(stage, 'pulse'), HALO, 'glow', 0, -BALL, 190, 190);
  const ball = put(stage, document.createElement('canvas'), 'ball', 0, -BALL, BALL, BALL);
  put(stage, SHADOW.cloneNode(), 'shadow', 0, 6, 135, 38).getContext('2d').drawImage(SHADOW, 0, 0);
  const tilting = layer(layer(layer(stage, 'float'), 'lift'), 'sway');
  const front = put(tilting, document.createElement('canvas'), 'cup', CUP.width / 2 - CUP.x, CUP.height / 2 - CUP.y, CUP.width / 2, CUP.height / 2);
  put(tilting, MIRROR.cloneNode(), 'glow rim', 3.3, 9.1, 82, 13).getContext('2d').drawImage(MIRROR, 0, 0);

  const motes = MOTES.slice(0, MOVING).map((d, i) => {
    const mote = document.createElement('i');
    mote.className = i % 2 ? 'mote' : 'mote gold';
    air.insertBefore(mote, stage);
    return mote;
  });

  let seen = '';
  function measure() {
    // The whole page, which is a little taller than the window on very low screens.
    const width = document.body.clientWidth;
    const height = document.body.offsetHeight;
    const top = title.getBoundingClientRect().bottom + scrollY;
    const foot = button.getBoundingClientRect().top + scrollY;
    // Phones report a new size for every step of a moving address bar. Only real changes count.
    const now = [width, height, top, foot, cup.naturalWidth].map(Math.round).join();
    if (now === seen) return;
    seen = now;

    const scale = Math.min(width / 1080, height / 1800);
    const view = { x: -(width / scale - 1080) / 2, y: 0, width: width / scale, height: height / scale };
    // The light on the table needs a little room above the button.
    const table = (foot - Math.min(190 * scale, (foot - top) * 0.2)) / scale;
    const size = Math.max(0.5, Math.min(2.35, (table - top / scale - 20) / 385));
    const dots = devicePixelRatio || 1;

    const k = Math.min(2, dots, Math.sqrt(MOST_DOTS / (width * height)));
    room.width = Math.ceil(width * k);
    room.height = Math.ceil(height * k);
    const r = room.getContext('2d', { alpha: false });
    r.setTransform(scale * k, 0, 0, scale * k, -view.x * scale * k, 0);
    drawRoom(r, view, table - 60);
    drawOthers(r, table, size, view.width / 2 + 60);
    drawDust(r, view);
    r.globalAlpha = 1;
    drawGrain(r, room.width, room.height);

    stage.style.setProperty('--u', `${size * scale}px`);
    stage.style.left = `${(540 - view.x) * scale}px`;
    stage.style.top = `${table * scale}px`;
    const sharp = size * scale * Math.min(3, dots);
    drawBall(ball, 2 * BALL * sharp);
    // Made in the size in which it is seen, or its thin edges get steps when it moves.
    front.width = Math.ceil(CUP.width * sharp);
    front.height = Math.ceil(CUP.height * sharp);
    const f = front.getContext('2d');
    f.imageSmoothingQuality = 'high';
    if (cup.naturalWidth) f.drawImage(cup, 0, 0, front.width, front.height);

    motes.forEach((mote, i) => {
      const d = MOTES[i];
      const radius = (i % 2 ? d.r * 2.6 : 4 + d.r * 3.4) * scale;
      const way = height + 4 * radius;
      const time = way / (d.speed * 0.8 * scale);
      const set = (name, value) => mote.style.setProperty(name, value);
      set('left', `${d.x * width - radius}px`);
      set('width', `${2 * radius}px`);
      set('height', `${2 * radius}px`);
      set('--way', `${-way}px`);
      set('--most', (i % 2 ? 0.19 : 0.3) + d.a);
      set('animation-duration', `${time}s, ${6 + 2 * d.a}s`);
      set('animation-delay', `${-d.y * time}s, ${-d.phase}s`);
    });
  }

  /** Looks at the first seconds only. A device that can't keep up loses the moving sparks, then all movement. */
  function watch(steps) {
    let last;
    const times = [];
    const frame = (now) => {
      if (document.visibilityState !== 'visible') last = undefined;
      else {
        if (last) times.push(now - last);
        last = now;
      }
      if (times.length < 45) return requestAnimationFrame(frame);
      times.sort((a, b) => a - b);
      if (times[22] < 24) return;
      const next = steps.shift();
      document.body.classList.add(next);
      if (steps.length) watch(steps);
    };
    requestAnimationFrame(frame);
  }

  measure();
  let waiting;
  addEventListener('resize', () => {
    clearTimeout(waiting);
    waiting = setTimeout(measure, 120);
  });
  document.fonts?.ready.then(measure);
  cup.decode().catch(() => {}).then(() => {
    measure();
    document.body.classList.add('ready');
    setTimeout(() => watch(['calm', 'still']), 600);
  });
  return measure;
}
