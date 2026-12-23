/**
 * The home screen of the game, drawn with the same numbers as in the app (roomPicture, drawHero, drawBall and drawMotes).
 * The cup is a picture made by the app's own drawing code, the rest is drawn here. Units are the app's stage units.
 *
 * Phones must not lag, so as little as possible is drawn again for each picture: the room and the cups in the dark are drawn once,
 * the sparks on a small canvas of their own, and only the cup with the ball is sharp and moves. Every glow is a ready picture.
 */
const CUP = { width: 212, height: 259, x: 106, y: 231 };
const BALL = 50;
const LIFT = 165 * 0.83;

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

const MOTES = Array.from({ length: 60 }, (_, i) => {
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
const SPARK = glow([[0, css(LIGHT)], [0.3, css(GLOW, 0.55)], [1, css(GLOW, 0)]]);
const SPECK = glow([[0, css(DUST)], [0.3, css(DUST, 0.9)], [0.45, css(DUST, 0.3)], [1, css(DUST, 0)]]);

/** A glow with the radii rx and ry around a point. */
const shine = (c, picture, x, y, rx, ry, alpha) => {
  c.globalAlpha = Math.max(0, Math.min(1, alpha));
  c.drawImage(picture, x - rx, y - ry, 2 * rx, 2 * ry);
};

function drawMotes(c, t, view) {
  MOTES.forEach((d, i) => {
    const x = view.x + d.x * view.width + 26 * Math.sin(t * 0.3 + d.phase);
    const y = view.y + ((((d.y * view.height - d.speed * 0.8 * t) % view.height) + view.height) % view.height);
    const bright = 0.55 + 0.45 * Math.sin(t * 0.9 + d.phase * 2);
    const gold = i % 3 === 0;
    const r = gold ? 4 + d.r * 3.4 : d.r * 2.6;
    shine(c, gold ? SPARK : SPECK, x, y, r, r, (gold ? 0.3 + d.a : 0.19 + d.a) * bright);
  });
}

function drawCup(c, x, foot, k, lift, tilt, alpha) {
  shine(c, SHADOW, x, foot + 6 * k, 135 * k * (1 + lift / 700), 135 * k * 0.28, alpha * Math.max(0.3, 1 - lift / 320));
  c.save();
  c.translate(x, foot - lift * k);
  c.rotate((tilt * Math.PI) / 180);
  c.scale(k, k);
  c.globalAlpha = alpha;
  if (cup.complete && cup.naturalWidth) c.drawImage(cup, -CUP.x, -CUP.y, CUP.width, CUP.height);
  c.restore();
}

/** The cups that stand in the dark. There are more of them when the window is wide. */
function drawOthers(c, y, s, wide) {
  for (const [x, back, k, alpha] of [[-690, 118, 0.42, 0.17], [702, 126, 0.4, 0.15], [-468, 96, 0.5, 0.28], [476, 104, 0.48, 0.25]]) {
    if (Math.abs(x) * s < wide) drawCup(c, 540 + x * s, y - back * s, s * k, 0, 0, alpha);
  }
  drawCup(c, 540 - 238 * s, y - 66 * s, s * 0.6, 0, 0, 0.42);
  drawCup(c, 540 + 244 * s, y - 78 * s, s * 0.56, 0, 0, 0.36);
}

function drawHero(c, ball, y, s, t, up) {
  // The ball and its light on the table.
  shine(c, MIRROR, 540, y + 52 * s, 62 * s * (1 + 0.04 * Math.sin(t * 2.1)), 175 * s, up);
  shine(c, FLOOR, 540, y, 230 * s, 69 * s, 0.45 * up);
  const halo = 190 * s * (1 + 0.06 * Math.sin(t * 2.1));
  shine(c, HALO, 540, y - BALL * s, halo, halo, up);
  c.save();
  c.translate(540, y - BALL * s);
  c.scale(s, s);
  c.globalAlpha = 1;
  at(c, ball, BALL);
  c.translate(-BALL * 0.33, -BALL * 0.42);
  c.scale(BALL * 0.22, BALL * 0.13);
  c.globalAlpha = 0.85;
  at(c, '#fff', 1);
  c.restore();

  const lift = (LIFT + 7 * Math.sin(t * 1.5)) * up;
  const tilt = (7 + 1.1 * Math.sin(t * 0.9)) * up;
  drawCup(c, 540 - 6 * s * up, y, s, lift, tilt, 1);
  c.save();
  c.translate(540 - 6 * s, y - lift * s);
  c.rotate((tilt * Math.PI) / 180);
  c.scale(s, s);
  shine(c, MIRROR, 3.3, 9.1, 82, 13, 0.8 * up);
  c.restore();
}

/** `room` stands still, `sparks` and `stage` move. `title` is above the free space for the cup, `button` below it. */
export function showScene(room, sparks, stage, title, button) {
  const c = stage.getContext('2d');
  const dots = sparks.getContext('2d');
  const ball = stops(c.createRadialGradient(-BALL * 0.35, -BALL * 0.4, BALL * 0.05, 0, 0, BALL), [
    [0, css([1, 0.99, 0.88])], [0.28, css([1, 0.86, 0.34])], [0.75, css([0.88, 0.56, 0.06])], [1, css([0.5, 0.27, 0])],
  ]);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let place;
  let seen = '';
  /** Sharpness of the moving cup. It goes down by itself on phones that can't keep up. */
  let sharp = Math.min(2.5, devicePixelRatio || 1);

  function measure() {
    // The whole page, which is a little taller than the window on very low screens.
    const width = document.body.clientWidth;
    const height = document.body.offsetHeight;
    const top = title.getBoundingClientRect().bottom + scrollY;
    const foot = button.getBoundingClientRect().top + scrollY;
    // Phones report a new size for every step of a moving address bar. Only real changes count.
    const now = [width, height, top, foot, sharp, cup.naturalWidth].map(Math.round).join();
    if (now === seen) return;
    seen = now;

    const scale = Math.min(width / 1080, height / 1800);
    const view = { x: -(width / scale - 1080) / 2, y: 0, width: width / scale, height: height / scale };
    // The light on the table needs a little room above the button.
    const table = (foot - Math.min(190 * scale, (foot - top) * 0.2)) / scale;
    const size = Math.max(0.5, Math.min(2.35, (table - top / scale - 20) / 385));

    const fill = (canvas, k, area) => {
      canvas.width = Math.ceil(area.width * scale * k);
      canvas.height = Math.ceil(area.height * scale * k);
      const context = canvas.getContext('2d');
      context.setTransform(scale * k, 0, 0, scale * k, -area.x * scale * k, -area.y * scale * k);
      return context;
    };
    const r = fill(room, Math.min(2, devicePixelRatio || 1), view);
    drawRoom(r, view, table - 60);
    drawOthers(r, table, size, view.width / 2 + 60);
    r.globalAlpha = 1;
    drawGrain(r, room.width, room.height);
    fill(sparks, 1, view);

    // The moving canvas is only as big as the cup, the ball and their light.
    const area = { x: 540 - 235 * size, y: table - 440 * size, width: 470 * size, height: 670 * size };
    fill(stage, sharp, area);
    stage.style.left = `${(area.x - view.x) * scale}px`;
    stage.style.top = `${area.y * scale}px`;
    stage.style.width = `${area.width * scale}px`;
    stage.style.height = `${area.height * scale}px`;
    place = { view, area, table, size };
    draw(clock);
  }

  let clock = 0;
  function draw(t) {
    const { view, area, table, size } = place;
    dots.clearRect(view.x, view.y, view.width, view.height);
    drawMotes(dots, t, view);
    c.clearRect(area.x, area.y, area.width, area.height);
    // At first the cup hides the ball, then it lifts.
    const u = still.matches ? 1 : Math.min(1, Math.max(0, (t - 0.5) / 1.1));
    drawHero(c, ball, table, size, t, 0.5 - 0.5 * Math.cos(Math.PI * u));
  }

  let last;
  let slow = 0;
  let pictures = 0;
  const frame = (now) => {
    requestAnimationFrame(frame);
    const step = now - (last ?? now);
    last = now;
    if (still.matches || document.body.classList.contains('asking')) return;
    // After a pause the movement goes on where it was.
    clock += Math.min(step, 100) / 1000;
    draw(clock);
    if (step > 24 && step < 400) slow++;
    if (++pictures === 40) {
      if (slow > 20 && sharp > 1) {
        sharp = Math.max(1, sharp * 0.7);
        measure();
      }
      slow = pictures = 0;
    }
  };
  measure();
  let waiting;
  addEventListener('resize', () => {
    clearTimeout(waiting);
    waiting = setTimeout(measure, 120);
  });
  document.fonts?.ready.then(measure);
  cup.decode().catch(() => {}).then(() => {
    measure();
    requestAnimationFrame(frame);
  });
  return measure;
}
