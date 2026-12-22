// Each cell is one screen pixel. Never scale or rotate a crystal between frames.
const crystals = [
  [
    '.......#.......',
    '.....#.#.#.....',
    '......###......',
    '...#...#...#...',
    '.###...#...###.',
    '....#.#.#.#....',
    '.....#...#.....',
    '......###......',
    '.....#...#.....',
    '....#.#.#.#....',
    '.###...#...###.',
    '...#...#...#...',
    '......###......',
    '.....#.#.#.....',
    '.......#.......',
  ],
  [
    '.....#.....',
    '.#.#.#.#.#.',
    '..#.###.#..',
    '...#.#.#...',
    '..#.###.#..',
    '#####.#####',
    '..#.###.#..',
    '...#.#.#...',
    '..#.###.#..',
    '.#.#.#.#.#.',
    '.....#.....',
  ],
  ['....#....', '..#.#.#..', '...###...', '..#.#.#..', '####.####', '..#.#.#..', '...###...', '..#.#.#..', '....#....'],
  ['...#...', '.#.#.#.', '..###..', '###.###', '..###..', '.#.#.#.', '...#...'],
  ['..#..', '..#..', '#####', '..#..', '..#..'],
  ['.#.', '#.#', '.#.'],
  ['##', '##'],
  ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...'],
];

const day = ['#518ad8', '#86c6ff', '#f9fdff', '#3679c2'];
const night = ['#b3deff', '#e0f3ff', '#ffffff', '#69bafa'];
const random = (n) => {
  const x = Math.sin(n * 131.37 + 5) * 43758.5453;
  return x - Math.floor(x);
};

function sprites(ink) {
  const channels = ink.match(/[\d.]+/g) ?? [];
  const dark = Number(channels[0]) + Number(channels[1]) + Number(channels[2]) > 475;
  const images = crystals.map((rows, i) => {
    const image = document.createElement('canvas');
    const colors = dark ? night : day;
    const mid = Math.floor(rows.length / 2);
    image.width = image.height = rows.length + 2;
    const brush = image.getContext('2d');
    // A contrasting rim keeps the silhouette readable over both trucks and paper.
    for (let layer = 0; layer < 2; layer++) {
      for (let y = 0; y < rows.length; y++) {
        for (let x = 0; x < rows.length; x++) {
          if (rows[y][x] !== '#') continue;
          if (!layer) {
            brush.fillStyle = dark ? '#2966bc36' : '#ffffff68';
            brush.fillRect(x, y, 3, 3);
          } else {
            brush.fillStyle = colors[y < mid ? 1 : 0];
            if (x === mid && y === mid) brush.fillStyle = colors[i === sparkle ? 2 : 3];
            brush.fillRect(x + 1, y + 1, 1, 1);
          }
        }
      }
    }
    return image;
  });
  // Pre-bake the soft pool of light behind each sharp, four-point glint.
  const star = document.createElement('canvas');
  star.width = star.height = 41;
  const brush = star.getContext('2d');
  const halo = brush.createRadialGradient(20, 20, 0, 20, 20, 20);
  halo.addColorStop(0, '#e7fcff');
  halo.addColorStop(0.25, '#63caff9c');
  halo.addColorStop(1, '#428cff00');
  brush.fillStyle = halo;
  brush.fillRect(0, 0, 41, 41);
  brush.fillStyle = '#fcffff';
  brush.fillRect(10, 20, 21, 1);
  brush.fillRect(20, 13, 1, 15);
  brush.fillRect(19, 17, 3, 7);
  brush.fillRect(17, 19, 7, 3);
  images.push(star);
  return images;
}

const step = 3;
const powderLimit = 86;
const sparkle = 7;
const haloSprite = 8;

// A shallow height field. Snow settles where it lands and a swept path fills back in.
class Snowbank {
  constructor(width, height, compact) {
    this.limit = Math.min(compact ? 15 : 30, height * 0.045, width * 0.055);
    const count = Math.ceil(width / step);
    this.cap = new Float32Array(count);
    this.depth = new Float32Array(count);
    this.glints = [];
    for (let i = 0; i < count; i++) {
      const x = i * step;
      const edge = Math.abs((2 * i) / count - 1) ** 5;
      const hills = Math.sin(x * 0.029) * 0.1 + Math.cos(x * 0.062) * 0.055 + Math.sin(x * 0.14) * 0.025;
      this.cap[i] = this.limit * (0.43 + 0.37 * edge + hills + 0.036 * random(i));
      this.depth[i] = this.cap[i] * (0.33 + 0.15 * edge);
      if (i % 12 === 0) this.glints.push({ x: x + 30 * random(i + 1), phase: random(i + 2) * 6.28 });
    }
  }

  surface(x) {
    return this.depth[Math.floor(x / step)] ?? 0;
  }

  mound(x, radius, amount) {
    const first = Math.max(0, Math.floor((x - radius) / step));
    const last = Math.min(this.depth.length - 1, Math.ceil((x + radius) / step));
    for (let i = first; i <= last; i++) {
      const weight = Math.max(0, 1 - ((i * step - x) / radius) ** 2);
      this.depth[i] = Math.min(this.limit, Math.max(0, this.depth[i] + amount * weight * weight));
    }
  }

  sweep(x, radius) {
    this.mound(x, radius, -this.limit * 0.85);
    for (const side of [-1, 1]) this.mound(x + radius * side, radius * 0.48, this.limit * 0.15);
  }

  ripple(x, time) {
    this.sweep(x, 65);
    this.wave = { x, time };
  }

  paint(ctx, height, dt) {
    // Merge equal-height spans. Only the leading edge needs fine pixel detail.
    let start = 0;
    let last = 0;
    for (let i = 0; i <= this.depth.length; i++) {
      if (i < this.depth.length) this.depth[i] += (this.cap[i] - this.depth[i]) * dt * 0.105;
      const level = Math.round(this.depth[i] || 0);
      if (last === level) continue;
      if (last) {
        const y = height - last;
        const width = (i - start) * step;
        ctx.fillStyle = '#81b8ef';
        ctx.fillRect(start * step, y, width, last);
        ctx.fillStyle = '#c5e6ff';
        ctx.fillRect(start * step, y + 1, width, Math.floor(last * 0.8));
        ctx.fillStyle = '#e6f6ff';
        ctx.fillRect(start * step, y + 1, width, Math.floor(last * 0.56));
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(start * step, y + 1, width, Math.min(4, Math.floor(last * 0.32)));
      }
      last = level;
      start = i;
    }
  }
}

function flake(index, width, height) {
  const depth = random(index + 71);
  // The nearest layer has three detailed crystals, the others carry smaller, slower flakes.
  let size = index % 3 ? 6 : 5;
  if (index % 5 === 1) size = 3 + (index % 2);
  if (index % 5 === 0) size = (index / 5) % 3;
  return {
    x: ((index * 0.618034 + 0.12) % 1) * width,
    y: ((index * 0.754878 + 0.23) % 1) * height,
    vx: 0,
    vy: 0,
    size,
    phase: depth * 2 * Math.PI,
    speed: (size < 3 ? 42 : size < 5 ? 28 : 16) * (0.85 + 0.5 * depth),
  };
}

export class PixelSnow {
  time = 0;
  powder = [];

  start(ctx, offset, scale, ink, moving, compact) {
    this.pause();
    const { width, height } = ctx.canvas;
    if (width !== this.width || height !== this.height || compact !== this.compact) {
      const count = Math.max(28, Math.min(165, Math.round((width * height) / 10500)));
      this.flakes = Array.from({ length: count }, (_, i) => flake(i, width, height));
      this.bank = new Snowbank(width, height, compact);
      this.width = width;
      this.height = height;
      this.compact = compact;
      this.powder.length = 0;
    }
    if (ink !== this.ink) {
      this.images = sprites(ink);
      this.ink = ink;
    }
    ctx.resetTransform();
    ctx.imageSmoothingEnabled = false;
    if (!moving) {
      this.powder.length = 0;
      this.bank.wave = null;
    }
    this.render(ctx, 0);
    if (!moving) return;

    this.controller = new AbortController();
    const opts = { signal: this.controller.signal, passive: true, capture: true };
    let press;
    const leave = () => {
      this.cursor = null;
    };
    const cancel = () => {
      press = null;
      leave();
    };
    // Element blur fires between pointerdown and pointerup after using a header control.
    window.addEventListener('blur', cancel, { signal: this.controller.signal });
    window.addEventListener(
      'pointerout',
      (e) => {
        if (!e.relatedTarget) leave();
      },
      opts,
    );
    window.addEventListener(
      'pointermove',
      (e) => {
        if (!e.isPrimary || e.pointerType === 'touch' || e.clientY < offset || e.buttons) return leave();
        this.cursor = { x: e.clientX * scale, y: (e.clientY - offset) * scale, age: 0 };
      },
      opts,
    );
    // WebKit doesn't always synthesize clicks on blank surfaces. Observe short taps
    // without consuming a gesture, so ordinary scrolling and controls stay native.
    window.addEventListener('pointercancel', cancel, opts);
    window.addEventListener(
      'pointerdown',
      (e) => {
        press = null;
        if (!e.isPrimary || e.button !== 0 || e.clientY < offset || e.ctrlKey || e.metaKey || e.altKey) return;
        if (
          e.target?.closest?.(
            'winter-holiday, [data-winter-extras], input, textarea, select, button, a, label, [contenteditable], [role="button"], [role="slider"], [role="tab"], [role="menuitem"], [role="option"], [role="gridcell"], [draggable="true"]',
          )
        )
          return;
        press = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp };
      },
      opts,
    );
    window.addEventListener(
      'pointerup',
      (e) => {
        const down = press;
        press = null;
        if (!down || down.id !== e.pointerId || e.timeStamp - down.time > 550 || e.clientY < offset) return;
        if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 9) return;
        const x = e.clientX * scale;
        const y = (e.clientY - offset) * scale;
        const bank = height - y < this.bank.limit + 18;
        if (bank) this.bank.ripple(x, this.time);
        else if (!this.flakes.some((f) => (x - f.x) ** 2 + (y - f.y) ** 2 < 58 ** 2)) return;
        this.scatter(x, y, bank ? 36 : 15, bank ? 340 : 155);
        for (const f of this.flakes) {
          const dx = f.x - x;
          const dy = f.y - y;
          const d = Math.hypot(dx, dy);
          if (d >= 130) continue;
          const force = ((1 - d / 130) * 390) / Math.max(1, d);
          f.vx += dx * force;
          f.vy += dy * force - 48;
        }
      },
      opts,
    );

    let last = performance.now();
    const request = () => {
      this.frame = requestAnimationFrame(tick);
    };
    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      this.render(ctx, dt);
      // Only spend extra frames when someone is playing with the snow.
      if (this.powder.length > 3 || this.cursor?.age < 0.16) request();
      else this.timer = setTimeout(request, 24);
    };
    this.frame = requestAnimationFrame(tick);
  }

  pause() {
    this.controller?.abort();
    this.cursor = null;
    this.swept = null;
    clearTimeout(this.timer);
    cancelAnimationFrame(this.frame);
  }

  scatter(x, y, count, speed) {
    // Keep a click responsive even immediately after a long sweep.
    const excess = this.powder.length + count - powderLimit;
    if (excess > 0) this.powder.splice(0, excess);
    for (let i = 0; i < count; i++) {
      const angle = ((i + Math.random()) / count - 0.5) * Math.PI * 0.86;
      const v = speed * (0.52 + Math.random() * 0.58);
      let size = 5 + (i % 2);
      if (i % 8 === 3) size = sparkle;
      if (i % 8 === 5) size = 3;
      if (count > 10 && i % 9 === 4) size = Math.floor(i / 9) % 3;
      this.powder.push({
        x,
        y,
        size,
        vx: Math.sin(angle) * v,
        vy: -Math.cos(angle) * v,
        life: 0.48 + Math.random() * 0.55,
      });
    }
  }

  stamp(ctx, x, y, size, opacity) {
    const sprite = this.images[size];
    const r = sprite.width >> 1;
    ctx.globalAlpha = opacity;
    ctx.drawImage(sprite, Math.round(x) - r, Math.round(y) - r);
  }

  render(ctx, dt) {
    const { width, height, bank, cursor, powder } = this;
    this.time += dt;
    ctx.clearRect(0, 0, width, height);
    const gust = Math.sin(this.time * 0.45) * 7 + Math.cos(this.time * 0.83) * 3;
    if (cursor) cursor.age += dt;
    if (cursor && height - cursor.y < bank.surface(cursor.x) + 16) {
      if (this.swept === null || Math.abs(cursor.x - this.swept) > 6) {
        bank.sweep(cursor.x, 29);
        this.scatter(cursor.x, Math.min(height - 2, cursor.y), 5, 110);
        this.swept = cursor.x;
      }
    } else this.swept = null;

    const friction = Math.exp(-4.3 * dt);
    for (const f of this.flakes) {
      if (cursor && cursor.age < 1.25) {
        const dx = f.x - cursor.x;
        const dy = f.y - cursor.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 92) {
          const force = ((1 - distance / 92) * dt * 510) / Math.max(distance, 1);
          f.vx += (dx - dy * 0.68) * force;
          f.vy += (dy + dx * 0.68) * force;
        }
      }
      f.vx *= friction;
      f.vy *= friction;
      const sway = Math.sin(this.time * 1.25 + f.phase + f.y * 0.007);
      f.x += (f.vx + gust + sway * f.speed * 0.39) * dt;
      f.y += (f.vy + f.speed * (1 + 0.09 * sway)) * dt;
      if (f.x < -9) f.x += width + 18;
      if (f.x > width + 9) f.x -= width + 18;
      if (dt && f.y >= height - bank.surface(f.x)) {
        const big = f.size < 3;
        bank.mound(f.x, big ? 28 : 15, big ? 2.4 : 1.25);
        if (big) this.scatter(f.x, f.y - 2, 3, 54);
        f.y = -9;
        f.x = Math.random() * width;
        f.vx = f.vy = 0;
      }
      const alpha = f.size < 3 ? 0.82 : f.size < 5 ? 0.7 : 0.5;
      this.stamp(ctx, f.x, f.y, f.size, alpha + 0.11 * sway);
    }
    for (let i = powder.length - 1; i >= 0; i--) {
      const p = powder[i];
      p.life -= dt;
      p.vy += 540 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life < 0 || (p.vy > 0 && p.y >= height - bank.surface(p.x))) {
        if (p.life > 0) bank.mound(p.x, 10, 0.55);
        powder.splice(i, 1);
      } else {
        this.stamp(ctx, p.x, p.y, p.size, Math.min(1, p.life * 3));
      }
    }
    ctx.globalAlpha = this.compact ? 0.82 : 0.98;
    bank.paint(ctx, height, dt);
    const age = bank.wave ? Math.min(1, this.time - bank.wave.time) : 1;
    const reach = Math.min(width * 0.55, 410) * (1 - (1 - age) ** 2);
    for (const { x, phase } of bank.glints) {
      const shine = Math.sin(this.time * (1.6 + phase * 0.27) + phase);
      const y = height - bank.surface(x);
      if (shine > 0.92) this.stamp(ctx, x, y - 2, sparkle, (shine - 0.92) * 10);
      if (age < 1) {
        const distance = Math.abs(x - bank.wave.x);
        const crest = 1 - Math.abs(reach - distance - 34) / 62;
        if (crest > 0) this.stamp(ctx, x, y - 3 - crest * (5 + phase), 3, crest * (1 - age));
      }
    }
    if (age < 1) {
      for (const side of [-1, 1]) {
        const x = bank.wave.x + reach * side;
        this.stamp(ctx, x, height - bank.surface(x) - 3, haloSprite, 1 - age);
      }
    }
    ctx.globalAlpha = 1;
  }
}
