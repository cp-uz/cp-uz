// src/shared/components/new-year/newYearDrawing.ts
var clamp = (n) => Math.max(0, Math.min(1, n));
var wave = (angle) => (1 + Math.sin(angle)) / 2;
var sample = (seed) => {
  const n = Math.sin((seed + 1) * 127.13 + 0.73) * 43758.5453;
  return n - Math.floor(n);
};
function line(ctx, x1, y1, x2, y2, color, alpha, width = 1) {
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
function dot(ctx, x, y, size, color, alpha = 1) {
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
}
function gleam(ctx, x, y, radius, color, alpha) {
  const waist = radius * 0.19;
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.lineTo(x + waist, y - waist);
  ctx.lineTo(x + radius * 0.79, y);
  ctx.lineTo(x + waist, y + waist);
  ctx.lineTo(x, y + radius);
  ctx.lineTo(x - waist, y + waist);
  ctx.lineTo(x - radius * 0.79, y);
  ctx.lineTo(x - waist, y - waist);
  ctx.closePath();
  ctx.fill();
}
function glow(ctx, x, y, radius, color, alpha) {
  ctx.fillStyle = color;
  for (let ring = 3; ring > 0; ring--) {
    ctx.globalAlpha = alpha / (ring * 2);
    ctx.beginPath();
    ctx.arc(x, y, radius * ring / 3, 0, 2 * Math.PI);
    ctx.fill();
  }
}

// src/shared/components/new-year/newYearFireworks.ts
var displays = [
  { shape: "willow", color: "gold", arms: 25, size: 1, period: 6150, offset: 2590 },
  { shape: "bloom", color: "ice", arms: 24, size: 0.81, period: 4930, offset: 580 },
  { shape: "ring", color: "pine", arms: 22, size: 0.69, period: 5460, offset: 3820 }
];
var sites = [
  [0.19, 0.32],
  [0.75, 0.26],
  [0.65, 0.62],
  [0.29, 0.63],
  [0.47, 0.27],
  [0.83, 0.5]
];
function fireworks(ctx, { bay: b }, c, elapsed, moving, panoramic = false) {
  const size = panoramic ? Math.min(145, b.w * 0.185, b.h * 0.205) : Math.min(b.w * 0.3, b.h * 0.3);
  const tiny = size < 24;
  ctx.save();
  ctx.beginPath();
  ctx.rect(b.x, b.y, b.w, b.h);
  ctx.clip();
  ctx.lineCap = "round";
  for (const [k, display] of displays.entries()) {
    const sequence = (elapsed + display.offset) / display.period;
    const cycle = Math.floor(sequence);
    const t = moving ? sequence - cycle : [0.52, 0.72, 0.49][k];
    const [u, v] = sites[(k * 2 + cycle) % sites.length];
    const x = b.x + u * b.w, y = b.y + v * b.h;
    const color = c[display.color];
    const radius = size * display.size;
    if (t < 0.3) {
      const lift = 1 - (1 - t / 0.3) ** 1.5;
      const distance = Math.min(b.h * 0.39, radius * 2);
      const drift = radius * (k % 2 ? 0.29 : -0.24);
      const tipX = x + drift * (1 - lift), tipY = y + distance * (1 - lift);
      const tail = Math.min(lift, 0.18);
      line(
        ctx,
        tipX + drift * tail,
        tipY + distance * tail,
        tipX,
        tipY,
        color,
        0.45,
        tiny ? 0.7 : 1.3
      );
      for (let n = 1; n <= 3; n++) {
        const back = Math.min(lift, tail * (1 + n * 0.25));
        dot(
          ctx,
          x + drift * (1 - lift + back) + Math.sin(n + k) * n * 0.4,
          y + distance * (1 - lift + back),
          tiny ? 1 : 1.8,
          color,
          0.38 / n
        );
      }
      glow(ctx, tipX, tipY, tiny ? 2.4 : 5, color, 0.32);
      gleam(ctx, tipX, tipY, tiny ? 1.9 : 3.15, c.gold, 0.92);
      continue;
    }
    const phase = clamp((t - 0.3) / 0.7);
    const afterglow = (1 - phase) ** 0.66;
    const core = clamp(1 - phase / 0.34);
    if (core > 0) {
      glow(ctx, x, y, (tiny ? 4 : 10) * (1 + core * 0.35), color, core * 0.55);
      gleam(ctx, x, y, (tiny ? 2.2 : 5.5) * core, c.ink, 0.79 * core);
    }
    const arms = tiny ? Math.round(display.arms * 0.61) : display.arms;
    const ring = display.shape === "ring", willow = display.shape === "willow";
    const duration = willow ? 0.235 : ring ? 0.1 : 0.155;
    for (let a = 0; a < arms; a++) {
      const seed = sample(123 + k * 134 + a * 7);
      const inner = !ring && a % 3 === 1;
      const angle = 2 * Math.PI * (a + (ring ? 0 : (seed - 0.5) * 0.36)) / arms + cycle * 0.38 + k * 0.63;
      const ray = radius * (ring ? 0.94 : inner ? 0.46 + seed * 0.18 : 0.76 + seed * 0.27);
      const dx = Math.cos(angle) * ray;
      const dy = Math.sin(angle) * ray * (ring ? 0.72 : 1);
      const gravity = radius * (willow ? 0.94 : ring ? 0.21 : 0.47) * (0.72 + 0.38 * seed);
      const curl = (seed - 0.5) * radius * (willow ? 0.28 : 0.12);
      const life = clamp(phase * (0.92 + 0.14 * seed));
      const tint = inner ? willow ? c.ice : c.gold : color;
      const shine = afterglow * (0.7 + 0.3 * seed);
      const segments = tiny ? 2 : 3;
      let lastX = x, lastY = y;
      for (let j = 0; j <= segments; j++) {
        const age = Math.max(0, life - duration * (1 - j / segments));
        const spread = 1 - (1 - age) ** 2.8;
        const px = x + dx * spread + curl * age * age;
        const py = y + dy * spread + gravity * age * age;
        if (j)
          line(
            ctx,
            lastX,
            lastY,
            px,
            py,
            tint,
            shine * (0.14 + 0.54 * j / segments),
            tiny ? 0.73 : willow ? 1.42 : 1.17
          );
        lastX = px;
        lastY = py;
      }
      dot(ctx, lastX, lastY, (tiny ? 1.15 : 1.7) + 0.7 * seed, tint, shine);
      if (a % 6 === 0) {
        const twinkle = Math.sin(life * 9 + seed * 5) ** 2;
        gleam(ctx, lastX, lastY, (tiny ? 1.5 : 3) * (0.65 + twinkle), c.gold, shine * twinkle);
      }
      if (!tiny && life > 0.4 && a % 4 === 0) {
        dot(ctx, lastX - curl * 0.05, lastY + 3 + gravity * life * 0.16, 1.3, tint, shine * 0.72);
      }
    }
  }
  ctx.restore();
}

// src/shared/components/new-year/newYearTree.ts
var treeRevealMs = 1450;
var tiers = [
  { top: 2, base: 41, half: 42 },
  { top: -15, base: 24, half: 34 },
  { top: -30, base: 5, half: 25 },
  { top: -43, base: -13, half: 16 }
];
var strands = [
  { left: -9, right: 11, y: -26, dip: 5, bulbs: 3 },
  { left: -20, right: 23, y: -7, dip: 8, bulbs: 5 },
  { left: -32, right: 34, y: 15, dip: 11, bulbs: 7 }
];
var rightNeedles = [
  [0.25, 0.29],
  [0.18, 0.29],
  [0.54, 0.58],
  [0.43, 0.58],
  [0.79, 0.8],
  [0.67, 0.8],
  [1, 1]
];
var leftNeedles = [...rightNeedles].reverse();
function treeFrame(ctx, b) {
  const scale = Math.min(b.w / 100, b.h / 122);
  ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
  ctx.scale(scale, scale);
  return scale;
}
function bough(ctx, c, { top, base, half }, distant) {
  const height = base - top;
  ctx.beginPath();
  ctx.moveTo(0, top);
  for (const side of [1, -1]) {
    const edge = side > 0 ? rightNeedles : leftNeedles;
    for (const [x, y] of edge) ctx.lineTo(side * half * x, top + height * y);
    if (side > 0) {
      ctx.lineTo(half * 0.56, base - 3);
      ctx.lineTo(half * 0.61, base);
      ctx.lineTo(0, base - 2.5);
      ctx.lineTo(-half * 0.61, base);
      ctx.lineTo(-half * 0.56, base - 3);
    }
  }
  ctx.closePath();
  ctx.fillStyle = c.pine;
  ctx.globalAlpha = distant ? 0.45 : 0.93;
  ctx.fill();
  if (distant) return;
  ctx.save();
  ctx.clip();
  ctx.fillStyle = c.ice;
  ctx.globalAlpha = 0.36;
  ctx.beginPath();
  ctx.moveTo(0, top);
  ctx.lineTo(half * 1.08, base + 2);
  ctx.lineTo(half * 0.15, base + 2);
  ctx.lineTo(half * 0.24, top + height * 0.7);
  ctx.lineTo(half * 0.1, top + height * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  line(ctx, -half * 0.98, base - 0.2, -half * 0.67, base - 1.8, c.ice, 0.85, 1.45);
  line(ctx, half * 0.69, base - 1.65, half * 0.98, base - 0.2, c.ice, 0.64, 1.15);
}
function topper(ctx, c, shimmer) {
  const y = -49.5;
  glow(ctx, 0, y, 11 + shimmer * 2, c.gold, 0.27 + shimmer * 0.15);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 === 0 ? 6.8 : 3;
    const x = r * Math.cos(angle), py = y + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, py);
    else ctx.lineTo(x, py);
  }
  ctx.closePath();
  ctx.fillStyle = c.gold;
  ctx.globalAlpha = 0.97;
  ctx.fill();
  gleam(ctx, -0.6, y - 1.2, 2.6, c.ink, 0.65 + shimmer * 0.28);
}
function tree(ctx, { bay }, c, elapsed, moving, distant = false) {
  const progress = moving ? clamp(elapsed / treeRevealMs) : 1;
  ctx.save();
  const scale = treeFrame(ctx, bay);
  ctx.beginPath();
  ctx.rect(-51, 56 - 114 * progress, 102, 116 * progress);
  ctx.clip();
  ctx.fillStyle = distant ? c.pine : c.gold;
  ctx.globalAlpha = distant ? 0.42 : 0.81;
  ctx.fillRect(-4, 33, 8, 17);
  for (const tier of tiers) bough(ctx, c, tier, distant);
  if (distant) {
    ctx.restore();
    return;
  }
  line(ctx, -2, 43, -2, 49, c.ink, 0.64, 1.4);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = c.ink;
  ctx.globalAlpha = 0.84;
  if (scale > 0.62) {
    ctx.font = '600 8px "JetBrains Mono", monospace';
    ctx.fillText("{}", -2, -14);
    ctx.fillText("</>", 3, 8);
    ctx.fillText("[01]", -4, 32);
  } else {
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.fillText("<>", -1, 32);
  }
  for (const strand of strands) {
    ctx.beginPath();
    ctx.moveTo(strand.left, strand.y);
    ctx.quadraticCurveTo(
      (strand.left + strand.right) / 2,
      strand.y + 2 * strand.dip,
      strand.right,
      strand.y - 2
    );
    ctx.strokeStyle = c.gold;
    ctx.globalAlpha = 0.73;
    ctx.lineWidth = 1.05;
    ctx.stroke();
  }
  line(ctx, -21, 51, 21, 51, c.ice, 0.68, 1.5);
  dot(ctx, -25, 51, 2.1, c.frost, 0.7);
  dot(ctx, 25, 51, 2.1, c.frost, 0.7);
  ctx.restore();
}
function treeLights(ctx, { bay }, c, elapsed, moving) {
  const reveal = moving ? clamp(elapsed / treeRevealMs) : 1;
  const time = elapsed / 1e3;
  ctx.save();
  treeFrame(ctx, bay);
  for (const [row, strand] of strands.entries()) {
    for (let i = 0; i < strand.bulbs; i++) {
      const t = (i + 0.5) / strand.bulbs;
      const x = strand.left + (strand.right - strand.left) * t;
      const y = strand.y + 4 * strand.dip * t * (1 - t) - 2 * t * t;
      if (y < 56 - 114 * reveal) continue;
      const strength = moving ? wave(time * 1.75 - i * 0.88 - row * 0.98) : 0.68;
      const color = (i + row) % 3 === 1 ? c.ice : c.gold;
      glow(ctx, x, y, 3.8 + strength * 1.6, color, 0.16 + 0.18 * strength);
      dot(ctx, x, y, 2.05 + strength * 0.6, color, 0.79 + 0.21 * strength);
      if (strength > 0.76) gleam(ctx, x, y, 3.5, color, (strength - 0.76) * 3.1);
    }
  }
  if (reveal > 0.91) topper(ctx, c, moving ? wave(time * 1.2) : 0.72);
  ctx.restore();
}
function treeSparks(ctx, { w, h }, c, elapsed) {
  const count = Math.min(38, Math.max(12, Math.round(w * h / 35e3)));
  const time = elapsed / 1e3;
  for (let i = 0; i < count; i++) {
    const seed = sample(i + 47);
    const x = w * ((0.13 + i * 0.618034) % 1) + 7 * Math.sin(time * 0.36 + i);
    const y = h + 8 - ((0.29 + i * 0.754878) % 1 * h + time * (5 + 9 * seed)) % (h + 16);
    const intensity = wave(time * 0.86 + i * 2.5) ** 2;
    const color = i % 4 === 1 ? c.ice : c.gold;
    if (i % 3 === 0) gleam(ctx, x, y, 1.7 + 1.7 * intensity, color, 0.18 + 0.48 * intensity);
    else dot(ctx, x, y, 1.25 + seed, color, 0.22 + 0.42 * intensity);
  }
}

// src/shared/components/new-year/newYearWeather.ts
var snowStamps = [
  ["...#...", ".#.#.#.", "..###..", "#######", "..###..", ".#.#.#.", "...#..."],
  ["..#.#..", "#..#..#", ".#.#.#.", "..###..", ".#.#.#.", "#..#..#", "..#.#.."],
  ["..#..", ".###.", "##.##", ".###.", "..#.."]
].map(
  (rows) => rows.flatMap(
    (row, y) => Array.from(row.matchAll(/#+/g), (match) => ({
      x: match.index - row.length / 2,
      y: y - rows.length / 2,
      width: match[0].length
    }))
  )
);
var snowflakes = Array.from({ length: 108 }, (_, i) => ({
  x: (0.18 + i * 0.618034) % 1,
  y: (0.37 + i * 0.754878) % 1,
  depth: sample(i * 3 + 6),
  phase: sample(i * 3 + 7) * 2 * Math.PI
}));
function snowbank(ctx, b, c, time) {
  const width = Math.min(132, b.w * 0.23);
  const height = Math.min(10, b.h * 0.075);
  const step = Math.max(2, Math.round(width / 24));
  for (const side of [0, 1]) {
    for (let i = 0; i < width; i += step) {
      const t = i / width;
      const swell = 0.52 + 0.36 * wave(i * 0.085 + side * 2.4) + 0.12 * wave(time * 0.21 + 3 * t);
      const depth = Math.round(height * (1 - t) ** 0.8 * swell);
      if (!depth) continue;
      const x = side ? b.x + b.w - i - step : b.x + i;
      ctx.fillStyle = c.ice;
      ctx.globalAlpha = 0.3;
      ctx.fillRect(x, b.y + b.h - depth, step, depth);
      ctx.fillStyle = c.frost;
      ctx.globalAlpha = 0.58;
      ctx.fillRect(x, b.y + b.h - depth, step, 1);
    }
  }
}
function snow(ctx, { bay: b }, c, elapsed) {
  const small = b.w < 200;
  const time = elapsed / 1e3;
  const area = b.w * b.h;
  const count = small ? Math.max(9, Math.round(Math.min(b.w, b.h) / 5.3)) : Math.min(snowflakes.length, Math.max(29, Math.round(area / 13e3)));
  const gust = Math.sin(time * 0.31) + 0.39 * Math.sin(time * 0.83 + 0.5);
  const padding = 10;
  ctx.save();
  ctx.beginPath();
  ctx.rect(b.x, b.y, b.w, b.h);
  ctx.clip();
  for (let i = 0; i < count; i++) {
    const flake = snowflakes[i];
    const near = i % 5 === 0, middle = i % 5 < 3;
    const speed = (near ? 39 : middle ? 25 : 14) * (small ? 0.42 : 1) * (1 + flake.depth * 0.38);
    const travel = time * speed;
    const y = (flake.y * (b.h + 2 * padding) + travel) % (b.h + 2 * padding) - padding;
    const drift = (near ? 11 : middle ? 7 : 4) * (small ? 0.44 : 1);
    const x = ((b.w + 2 * padding) * (1 + flake.x) + travel * 0.12 + drift * (gust + Math.sin(time * 0.72 + flake.phase + y / (small ? 35 : 95)))) % (b.w + 2 * padding) - padding;
    const px = b.x + x, py = b.y + y;
    const edge = small ? 1 : 0.68 + 0.32 * Math.min(1, Math.abs(2 * x / b.w - 1) * 1.4);
    if (near) {
      const stamp = snowStamps[i / 5 % snowStamps.length];
      const unit = (small ? 0.72 : 1.05) + flake.depth * (small ? 0.48 : 1.03);
      const across = unit * (0.62 + 0.38 * Math.abs(Math.cos(time * 0.57 + flake.phase)));
      const tint = i % 15 === 0 ? c.ice : c.frost;
      ctx.fillStyle = tint;
      ctx.globalAlpha = edge * (0.68 + 0.2 * flake.depth);
      for (const run of stamp)
        ctx.fillRect(px + run.x * across, py + run.y * unit, run.width * across, unit);
      dot(ctx, px, py, unit, c.ink, 0.76 * edge);
    } else if (middle) {
      const unit = (small ? 1.25 : 1.55) + flake.depth * 0.6;
      dot(ctx, px, py, unit, c.ice, 0.63 * edge);
      dot(ctx, px - unit, py + unit, unit * 0.7, c.frost, 0.29 * edge);
    } else {
      dot(
        ctx,
        px,
        py,
        (small ? 0.9 : 1.15) + 0.66 * flake.depth,
        c.frost,
        edge * (0.31 + 0.23 * wave(time * 0.64 + flake.phase))
      );
    }
  }
  snowbank(ctx, b, c, time);
  ctx.restore();
}
var frostRevealMs = 2150;
var sprays = [
  { angle: 0.22, length: 1, delay: 0 },
  { angle: 0.69, length: 0.82, delay: 0.08 },
  { angle: 1.23, length: 0.72, delay: 0.16 }
];
function iceBlade(ctx, x, y, dx, dy, width, c, strength) {
  const length = Math.hypot(dx, dy);
  if (length < 0.7) return;
  const nx = -dy / length * width, ny = dx / length * width;
  const mx = x + dx * 0.55, my = y + dy * 0.55;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(mx + nx, my + ny);
  ctx.lineTo(x + dx, y + dy);
  ctx.lineTo(mx - nx, my - ny);
  ctx.closePath();
  ctx.fillStyle = c.ice;
  ctx.globalAlpha = strength * 0.46;
  ctx.fill();
  line(ctx, mx + nx, my + ny, x + dx, y + dy, c.ice, strength, Math.min(1.18, 0.53 + width * 0.2));
  line(ctx, x, y, x + dx, y + dy, c.frost, strength * 0.8, 0.7);
}
var corners = [
  { right: false, bottom: false, size: 0.94, twist: 0.03 },
  { right: true, bottom: true, size: 1, twist: -0.04 },
  { right: true, bottom: false, size: 0.52, twist: 0.095 },
  { right: false, bottom: true, size: 0.61, twist: -0.08 }
];
function iceSprays(ctx, { bay: b }, c, elapsed, moving, glints) {
  const compact = b.w < 200;
  const reach = compact ? Math.min(b.w * 0.47, b.h * 0.59) : Math.min(160, b.w * 0.173, b.h * 0.23);
  const progress = moving ? clamp(elapsed / frostRevealMs) : 1;
  for (let k = 0; k < (compact ? 2 : corners.length); k++) {
    const corner = corners[k];
    ctx.save();
    ctx.translate(b.x + (corner.right ? b.w - 1 : 1), b.y + (corner.bottom ? b.h - 1 : 1));
    ctx.scale(corner.right ? -1 : 1, corner.bottom ? -1 : 1);
    for (const [s, spray] of sprays.entries()) {
      const a = spray.angle + corner.twist;
      const length = reach * corner.size * spray.length;
      const dx = Math.cos(a), dy = Math.sin(a);
      const exposed = clamp((progress - spray.delay - k * 0.035) / 0.66);
      if (exposed <= 0) continue;
      if (glints) {
        const beat = moving ? (elapsed / (3600 + k * 410 + s * 380) + k * 0.26 + s * 0.34) % 1 : 0.63;
        if (beat > exposed) continue;
        const shine = Math.sin(beat * Math.PI) ** 2;
        const x = dx * length * beat, y = dy * length * beat;
        line(ctx, x - dx * length * 0.06, y - dy * length * 0.06, x, y, c.ice, 0.65 * shine, 1.25);
        gleam(ctx, x, y, (compact ? 1.8 : 2.7) + 2 * shine, c.ink, 0.78 * shine);
        continue;
      }
      iceBlade(
        ctx,
        0,
        0,
        dx * length * exposed,
        dy * length * exposed,
        Math.max(0.7, length * 0.015),
        c,
        0.94
      );
      const pairs = compact ? 4 : 7;
      for (let j = 1; j <= pairs; j++) {
        const at = 0.1 + 0.77 * j / (pairs + 1);
        const grow = clamp((exposed - at) / 0.22);
        if (!grow) continue;
        for (const side of [-1, 1]) {
          const seed = sample(j * 4 + s * 21 + k * 17 + side);
          const angle = a + side * (0.72 + seed * 0.22);
          const blade = length * (0.16 + 0.18 * (1 - at)) * (0.73 + 0.27 * seed) * grow;
          const x = dx * length * at, y = dy * length * at;
          iceBlade(
            ctx,
            x,
            y,
            blade * Math.cos(angle),
            blade * Math.sin(angle),
            Math.max(0.47, blade * 0.085),
            c,
            0.44 + 0.35 * seed
          );
          if (blade > 13 && j % 2 === 0) {
            const tip = blade * 0.33;
            iceBlade(
              ctx,
              x + blade * 0.51 * Math.cos(angle),
              y + blade * 0.51 * Math.sin(angle),
              tip * Math.cos(angle + side * 0.74),
              tip * Math.sin(angle + side * 0.74),
              tip * 0.085,
              c,
              0.51
            );
          }
        }
      }
    }
    ctx.restore();
  }
}
function frost(ctx, box, c, elapsed, moving) {
  iceSprays(ctx, box, c, elapsed, moving, false);
}
function frostGlints(ctx, box, c, elapsed, moving) {
  iceSprays(ctx, box, c, elapsed, moving, true);
  const b = box.bay, compact = b.w < 200;
  const count = compact ? 4 : Math.min(34, Math.max(14, Math.round((b.w + b.h) / 76)));
  const fade = moving ? clamp(elapsed / frostRevealMs) : 1;
  for (let i = 0; i < count; i++) {
    const fraction = (0.11 + i * 0.618034) % 1, seed = sample(i + 116);
    const edge = (0.012 + 0.1 * seed * seed) * Math.min(b.w, b.h);
    const x = b.x + (i % 4 === 0 ? edge : i % 4 === 1 ? b.w - edge : fraction * b.w);
    const y = b.y + (i % 4 === 2 ? edge : i % 4 === 3 ? b.h - edge : fraction * b.h);
    const shimmer = moving ? wave(elapsed * 85e-5 + i * 2.1) ** 3 : 0.68;
    const r = (compact ? 1.15 : 2.1) + shimmer * (compact ? 1.4 : 2.6);
    gleam(ctx, x, y, r, c.ice, fade * (0.22 + shimmer * 0.65));
    if (shimmer > 0.75) glow(ctx, x, y, r * 1.3, c.ice, fade * shimmer * 0.26);
  }
}

// src/shared/components/new-year/newYearPaint.ts
function festiveBulb(ctx, c, glass, halo, x, y, tilt, scale, brightness) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = halo;
  ctx.globalAlpha = 0.14 + brightness * 0.28;
  ctx.fillRect(-14, -4, 28, 28);
  line(ctx, 0, 0, 0, 3.5, c.frost, 0.85, 1.3);
  ctx.fillStyle = c.frost;
  ctx.globalAlpha = 0.9;
  ctx.fillRect(-2.8, 2.6, 5.6, 2.9);
  line(ctx, -2.2, 3.4, 1.8, 3.4, c.ink, 0.64, 0.65);
  ctx.globalAlpha = 0.8 + brightness * 0.2;
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(-2.3, 5.5);
  ctx.bezierCurveTo(-4.2, 7.4, -4.6, 10.2, -3.1, 12.4);
  ctx.quadraticCurveTo(-1.5, 15.1, 0, 16);
  ctx.quadraticCurveTo(2.1, 14.2, 3.35, 11.9);
  ctx.bezierCurveTo(4.55, 9.1, 3.55, 6.9, 2.3, 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = glass;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  line(ctx, -1.9, 7.4, -2.4, 9.5, "#fff7e0", 0.82, 1.05);
  line(ctx, 0.45, 8.2, 0, 13.3, "#fff3ce", 0.27 + brightness * 0.65, 1.25);
  ctx.restore();
}
function lights(ctx, { w, h }, c, elapsed) {
  const preview = w < 120;
  const spans = Math.max(1, Math.round(w / (w < 600 ? 205 : 310)));
  const span = w / spans;
  const bulbs = Math.max(3, Math.round(span / (preview ? 21 : w < 600 ? 35 : 45)));
  const scale = preview ? 0.76 : Math.min(1.13, h / 36);
  const anchorY = preview ? (h - 24) / 2 : 1.5;
  const time = elapsed / 1e3;
  const glass = [c.gold, c.ice, c.pine];
  const order = [0, 1, 0, 2, 1, 0, 2];
  const halos = glass.map((tint) => {
    const glow2 = ctx.createRadialGradient(0, 10, 1, 0, 10, 14);
    glow2.addColorStop(0, tint);
    glow2.addColorStop(1, `color-mix(in srgb, ${tint} 0.1%, transparent)`);
    return glow2;
  });
  for (let s = 0; s < spans; s++) {
    const left = s * span;
    const sag = (preview ? 7 : h * 0.4) * (0.87 + sample(s) * 0.13);
    ctx.beginPath();
    ctx.moveTo(left, anchorY);
    ctx.quadraticCurveTo(left + span / 2, anchorY + 2 * sag, left + span, anchorY);
    ctx.strokeStyle = c.frost;
    ctx.globalAlpha = 0.68;
    ctx.lineWidth = 1.25;
    ctx.stroke();
    dot(ctx, left, anchorY, 3.2, c.frost, 0.85);
    for (let i = 0; i < bulbs; i++) {
      const t = (i + 0.5) / bulbs;
      const sequence = s * bulbs + i;
      const tint = order[sequence % order.length];
      const tilt = (1 - 2 * t) * 0.15 + Math.sin(time * 0.85 + sequence * 0.62) * 0.09;
      const brightness = wave(time * 1.35 - sequence * 0.76);
      festiveBulb(
        ctx,
        c,
        glass[tint],
        halos[tint],
        left + span * t,
        anchorY + 4 * sag * t * (1 - t),
        tilt,
        scale,
        brightness
      );
    }
  }
}
var revealTime = { tree: treeRevealMs, frost: frostRevealMs };
var accents = { tree: treeLights, frost: frostGlints };
var paints = { tree, snow, lights, frost, fireworks };

// src/shared/components/new-year/newYearViewport.ts
function cornerTree({ w, h }, distant = false) {
  const height = Math.min(162, h * 0.22, w * 0.185);
  const margin = Math.min(22, w * 0.026);
  const center = w - margin - height * (distant ? 0.74 : 0.41);
  const bottom = h - Math.min(12, h * 0.014) - (distant ? 2 : 0);
  const size = distant ? height * 0.57 : height;
  return { w, h, bay: { x: center - size / 2, y: bottom - size, w: size, h: size } };
}
var viewportPaints = {
  ...paints,
  tree: (ctx, box, c, time, moving) => {
    if (box.w >= 780) tree(ctx, cornerTree(box, true), c, time, moving, true);
    tree(ctx, cornerTree(box), c, time, moving);
  },
  fireworks: (ctx, box, c, time, moving) => paints.fireworks(ctx, box, c, time, moving, true)
};
var viewportAccents = {
  frost: accents.frost,
  tree: (ctx, box, c, time, moving) => {
    treeLights(ctx, cornerTree(box), c, time, moving);
    treeSparks(ctx, box, c, time);
  }
};
export {
  revealTime,
  viewportAccents,
  viewportPaints
};
