/**
 * The home screen of the game, drawn with the same numbers as in the app (roomPicture, drawHero, drawBall and drawMotes).
 * The cup is a picture made by the app's own drawing code, the rest is drawn here. Units are the app's stage units.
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

const disc = (c, style, r, alpha) => {
  c.globalAlpha = Math.max(0, Math.min(1, alpha));
  c.fillStyle = style;
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.fill();
};

function drawMotes(c, paint, t, view) {
  MOTES.forEach((d, i) => {
    const x = view.x + d.x * view.width + 26 * Math.sin(t * 0.3 + d.phase);
    const y = view.y + ((((d.y * view.height - d.speed * 0.8 * t) % view.height) + view.height) % view.height);
    const shine = 0.55 + 0.45 * Math.sin(t * 0.9 + d.phase * 2);
    c.save();
    c.translate(x, y);
    if (i % 3 === 0) {
      const r = 4 + d.r * 3.4;
      c.scale(r, r);
      disc(c, paint.mote, 1, (0.3 + d.a) * shine);
    } else {
      disc(c, paint.dust, d.r * 0.9, (0.14 + d.a) * shine);
      disc(c, paint.dust, d.r * 2.6, (0.05 + d.a * 0.25) * shine);
    }
    c.restore();
  });
}

function drawHero(c, paint, y, s, t, up, wide) {
  const put = (x, foot, k, lift, tilt, alpha) => {
    c.save();
    c.translate(x, foot + 6 * k);
    c.scale(k * (1 + lift / 700), k * 0.28);
    disc(c, paint.shadow, 135, alpha * Math.max(0.3, 1 - lift / 320));
    c.restore();
    c.save();
    c.translate(x, foot - lift * k);
    c.rotate((tilt * Math.PI) / 180);
    c.scale(k, k);
    c.globalAlpha = alpha;
    if (cup.complete && cup.naturalWidth) c.drawImage(cup, -CUP.x, -CUP.y, CUP.width, CUP.height);
    c.restore();
  };
  // More cups stand in the dark when the window is wide.
  for (const [x, back, k, alpha] of [[-690, 118, 0.42, 0.17], [702, 126, 0.4, 0.15], [-468, 96, 0.5, 0.28], [476, 104, 0.48, 0.25]]) {
    if (Math.abs(x) * s < wide) put(540 + x * s, y - back * s, s * k, 0, 0, alpha);
  }
  put(540 - 238 * s, y - 66 * s, s * 0.6, 0, 0, 0.42);
  put(540 + 244 * s, y - 78 * s, s * 0.56, 0, 0, 0.36);

  // The ball and its light on the table.
  c.save();
  c.translate(540, y + 52 * s);
  c.scale(s * 0.62 * (1 + 0.04 * Math.sin(t * 2.1)), s * 1.75);
  disc(c, paint.mirror, 100, up);
  c.restore();
  c.save();
  c.translate(540, y);
  c.scale(s, s);
  c.save();
  c.scale(1, 0.3);
  disc(c, paint.floor, 230, 0.45 * up);
  c.restore();
  c.translate(0, -BALL);
  const pulse = 1 + 0.06 * Math.sin(t * 2.1);
  c.save();
  c.scale(pulse, pulse);
  disc(c, paint.halo, 190, up);
  c.restore();
  disc(c, paint.ball, BALL, 1);
  c.translate(-BALL * 0.33, -BALL * 0.42);
  c.scale(BALL * 0.22, BALL * 0.13);
  disc(c, '#fff', 1, 0.85);
  c.restore();

  const lift = (LIFT + 7 * Math.sin(t * 1.5)) * up;
  const tilt = (7 + 1.1 * Math.sin(t * 0.9)) * up;
  put(540 - 6 * s * up, y, s, lift, tilt, 1);
  c.save();
  c.translate(540 - 6 * s, y - lift * s);
  c.rotate((tilt * Math.PI) / 180);
  c.scale(s * 0.82, s * 0.13);
  c.translate(4, 70);
  disc(c, paint.mirror, 100, 0.8 * up);
  c.restore();
}

function paints(c) {
  const warm = mix(GLOW, [0.9, 0.45, 0.1], 0.35);
  const ball = c.createRadialGradient(-BALL * 0.35, -BALL * 0.4, BALL * 0.05, 0, 0, BALL);
  return {
    dust: css(DUST),
    shadow: radial(c, 0, 0, 135, [[0, 'rgba(0,0,8,0.62)'], [0.6, 'rgba(0,0,8,0.3)'], [1, 'rgba(0,0,8,0)']]),
    mote: radial(c, 0, 0, 1, [[0, css(LIGHT)], [0.3, css(GLOW, 0.55)], [1, css(GLOW, 0)]]),
    floor: radial(c, 0, 0, 230, [[0, css(GLOW, 0.45)], [1, css(GLOW, 0)]]),
    halo: radial(c, 0, 0, 190, [[0, css(LIGHT, 0.55)], [0.16, css(LIGHT, 0.55)], [0.45, css(GLOW, 0.18)], [1, css(GLOW, 0)]]),
    mirror: radial(c, 0, 0, 100, [
      [0, css(mix(LIGHT, GLOW, 0.3), 0.8)], [0.25, css(warm, 0.42)], [0.55, css(mix(GLOW, [0.9, 0.4, 0.1], 0.5), 0.15)], [1, css(GLOW, 0)],
    ]),
    ball: stops(ball, [[0, css([1, 0.99, 0.88])], [0.28, css([1, 0.86, 0.34])], [0.75, css([0.88, 0.56, 0.06])], [1, css([0.5, 0.27, 0])]]),
  };
}

/** `room` stands still, `stage` moves. `gap` is the free space for the cup, `button` lies below it. */
export function showScene(room, stage, title, button) {
  const c = stage.getContext('2d');
  const paint = paints(c);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let place;

  function measure() {
    // The whole page, which is a little taller than the window on very low screens.
    const width = document.body.clientWidth;
    const height = document.body.offsetHeight;
    const sharp = Math.min(3, devicePixelRatio || 1);
    const scale = Math.min(width / 1080, height / 1800);
    const x = -(width / scale - 1080) / 2;
    const view = { x, y: 0, width: width / scale, height: height / scale };
    const top = (title.getBoundingClientRect().bottom + scrollY) / scale;
    const foot = (button.getBoundingClientRect().top + scrollY) / scale;
    // The light on the table needs a little room above the button.
    const table = foot - Math.min(190, (foot - top) * 0.2);
    place = { sharp, scale, view, table, size: Math.max(0.5, Math.min(2.35, (table - top - 20) / 385)) };
    for (const canvas of [room, stage]) {
      canvas.width = Math.round(width * sharp);
      canvas.height = Math.round(height * sharp);
    }
    const r = room.getContext('2d');
    r.setTransform(scale * sharp, 0, 0, scale * sharp, -x * scale * sharp, 0);
    drawRoom(r, view, table - 60);
    drawGrain(r, room.width, room.height);
    if (still.matches) draw(0);
  }

  function draw(t) {
    const { sharp, scale, view, table, size } = place;
    const k = scale * sharp;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, stage.width, stage.height);
    c.setTransform(k, 0, 0, k, -view.x * k, 0);
    drawMotes(c, paint, t, view);
    // At first the cup hides the ball, then it lifts.
    const u = still.matches ? 1 : Math.min(1, Math.max(0, (t - 0.5) / 1.1));
    drawHero(c, paint, table, size, t, 0.5 - 0.5 * Math.cos(Math.PI * u), view.width / 2 + 60);
    c.globalAlpha = 1;
  }

  let start;
  const frame = (now) => {
    start ??= now;
    if (!still.matches) draw((now - start) / 1000);
    requestAnimationFrame(frame);
  };
  measure();
  addEventListener('resize', measure);
  document.fonts?.ready.then(measure);
  cup.decode().catch(() => {}).then(() => {
    measure();
    requestAnimationFrame(frame);
  });
  return measure;
}
