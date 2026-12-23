/* world.js — 倉鼠窩：丸窓、木屑、小木屋、滾輪、花槽、植物、光線、零食與粒子。
   所有座標都是「單位」，畫的時候才換算成目前密度的像素。 */
'use strict';
const WORLD_W = 480;                                          // 世界寬度
let VW = 240, VH = 200, HZ = 128, DY = 0;
// 視窗大小、地平線；DY = 比基準畫面多出的牆高
const groundLine = z => HZ + 10 + z;                          // z: 0（後）→ 54（前）
const SPOT = { cave: { x: 84, z: 10 }, rock: { x: 376, z: 14 }, dish: { x: 196, z: 40 }, plant: { x: 300, z: 2 }, dig: { x: 262, z: 30 } };
const LAMP = { x: 382, y: 40 };
const WHEEL = { r: 35, up: 37 };   // 滾輪：半徑、輪軸離地多高
/* 滾輪底有一點高度，走上去會慢慢升高 */
const heightAt = (x, z) => { const d = Math.abs(x - SPOT.rock.x) / 34; return z < 30 ? 5 * smooth((1.1 - d) * 3) * smooth((30 - z) / 8) : 0; };

const PAL = {
  sand: ramp('#b98a58 #cfa36c #e2bd86 #edcf9d #f6e0b8'), rock: ramp('#5b4238 #7d5c4a #a17c60 #c29d7a #dcbf9b'),
  slate: ramp('#4a4146 #665a5c #8a7b76 #aa9b90 #c9bcac'), wood: ramp('#4b2c22 #6d4230 #91603f #b58154 #d3a671'),
  bowl: ramp('#5a7f94 #86aebe #b4d2da #dcebec #ffffff'), roof: ramp('#7a2e26 #a84434 #cf6248 #e88866 #f8b694'), mint: ramp('#5e9484 #82b8a4 #a8d4c0 #cde9da #ecf8f0'),
  leaf: ramp('#23412f #34623c #4f8a48 #7bb255 #b2d574'), wall: ramp('#7a473b #8a5345 #995f50 #a66b5b #b37868'),
  line: hex('#6b4436'), ink: hex('#2f1c1c'), dark: hex('#2a1a1c'), dark2: hex('#3a2424'), water: ramp('#3f7f8c #5aa6ac #86cfc9 #c6f0e2 #ffffff')
};

/* 依畫面比例決定視窗：直式手機看窄而高，平板看寬 */
function setView(w, h, ins = 0) { VW = Math.round(w); VH = Math.round(h); HZ = VH - Math.round(ins + clamp(72 + (VH - ins - 200) * .22, 72, 104)); DY = HZ - 128; LAMP.y = 40 + DY; Sprites.cache = {}; }

/* 小圖形工具（最小 1px，低密度也看得見） */
const G = {
  E(b, k, cx, cy, rx, ry, c) {
    const X = cx * k, Y = cy * k, RX = Math.max(.55, rx * k), RY = Math.max(.55, ry * k);
    for (let y = Math.floor(Y - RY); y <= Y + RY; y++) for (let x = Math.floor(X - RX); x <= X + RX; x++) if (((x + .5 - X) / RX) ** 2 + ((y + .5 - Y) / RY) ** 2 <= 1) b.set(x, y, c);
  },
  L(b, k, x0, y0, x1, y1, w, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * k) + 1, W = Math.max(1, Math.round(w * k));
    for (let i = 0; i <= n; i++) { const x = Math.floor(lerp(x0, x1, i / n) * k - (W - 1) / 2), y = Math.floor(lerp(y0, y1, i / n) * k - (W - 1) / 2); for (let a = 0; a < W; a++) for (let q = 0; q < W; q++) b.set(x + a, y + q, c); }
  },
  P(b, k, pts, w, c) { for (let i = 1; i < pts.length; i++) G.L(b, k, ...pts[i - 1], ...pts[i], w, c); }
};

/* 橢球堆出的石頭：自動分色階、加紋理、描邊 */
function solid(k, w, h, ells, R, o = {}) {
  const b = new Buf(Math.ceil(w * k) + 2, Math.ceil(h * k) + 2), low = k < .45;
  b.paint(k, 0, 0, w, h, (x, y, px, py) => {
    if (o.floor && y > o.floor) return 0;
    let best = -1e9, L = 0;
    for (const [cx, cy, rx, ry, dz = 0] of ells) { const dx = (x - cx) / rx, dy = (y - cy) / ry, q = 1 - dx * dx - dy * dy; if (q < 0) continue; const z = dz + Math.sqrt(q) * Math.min(rx, ry); if (z > best) { best = z; L = .5 - dy * .42 - dx * .16 + Math.sqrt(q) * .1; } }
    if (best < -1e8) return 0;
    if (o.hole && o.hole(x, y)) return 0;
    if (o.strata) L += (noise(y * .22 + noise(x * .05, 3) * 3, o.seed || 1) - .5) * .32;
    if (!low) L += (noise(x * .35, y * .35 + (o.seed || 0)) - .5) * .22;
    if (k > .7) L += (bayer(px, py) - .5) * .1;
    return R[clamp(Math.floor(L * 5.2), 0, 4)];
  });
  return b.outline(PAL.line);
}

/* 佈置：沙、植物、曬燈各有幾款，等級到了就能換 */
const DECO = {
  sand: { n: '木屑', o: { '': ['原色', 1, '#b98a58 #cfa36c #e2bd86 #edcf9d #f6e0b8'], white: ['白木屑', 3, '#a8a49c #c2beb4 #d8d4c8 #e8e4d8 #f8f4ea'], sakura: ['櫻花木屑', 5, '#b87a74 #d09a90 #e4b8ac #f0ccc0 #fbe4da'], black: ['炭色木屑', 9, '#3a3438 #4c454a #5e565a #70686a #8a8080'] } },
  plant: { n: '植物', o: { '': ['貓草', 1], cactus: ['仙人掌', 4], bamboo: ['竹子', 7] } },
  lamp: { n: '吊燈', o: { '': ['紅燈罩', 1, '#7a2f22 #ef7b52 #d9573a #a83c2b'], mint: ['薄荷燈罩', 2, '#2c5a50 #9adcc0 #6cbca0 #4a9480'], sun: ['向日葵燈罩', 6, '#8a5a1c #ffdc7a #f0b83c #c88c28'], sumi: ['墨色燈罩', 11, '#17151c #6a6674 #3c3946 #26242e'] } }
};
let LOOK = {};                                                          // 目前的佈置；wall = 牆上的照片，shelf = 層板上的紀念品
function dress(d) { LOOK = d || {}; PAL.sand = ramp((DECO.sand.o[LOOK.sand || ''] || DECO.sand.o[''])[2]); Sprites.cache = {}; }

const ramps0 = ['#3a2420', '#53352a', '#6c4836'].map(hex);   // 泥土
const Sprites = {
  cache: {},
  get(name, k) { const id = name + k; return this.cache[id] || (this.cache[id] = this[name](k)); },
  hole: (x, y) => { const dx = (x - 66) / 25, dy = (y - 70) / (y < 70 ? 37 : 1e3); return dx * dx + dy * dy < 1 && y < 73; },
  /* 給走進小木屋的動物用的遮罩：at = 洞口離牠多遠，see = 這個像素看不看得進洞裡 */
  mouth(k, x, z, cx) {
    if (Math.abs(x - SPOT.cave.x) > 100 || z > 40) return null; const c = this.get('cave', k), X = Math.round((SPOT.cave.x - 66 - cx) * k), Y = Math.round((76 + DY) * k);
    return { at: 12 - z, dim: clamp(.42 + Math.max(0, -6 - z) / 42, .42, .96), see: (i, j) => { const u = (i - X + .5) / k, v = (j - Y + .5) / k; return u > 38 && u < 94 && v > 28 && v < 76 && !c.get(i - X, j - Y); } };
  },
  /* 小木屋：木板牆、紅瓦屋頂、圓拱門 */
  cave(k) {
    const b = new Buf(Math.ceil(134 * k) + 2, Math.ceil(76 * k) + 2), W = PAL.wood, R = PAL.roof, eave = x => 4 + Math.abs(x - 66) * .53, low = k < .45;
    b.paint(k, 0, 0, 134, 75, (x, y, px, py) => {
      const d = Math.abs(x - 66), e = eave(x), j = bayer(px, py) - .5;
      if (x > 92 && x < 104 && y > 1 && y < e + 3 && y > 6) return y < 10 ? W[1] : R[clamp(Math.round(2.4 - (x - 98) * .2 + j * .6), 1, 3)];   // 煙囪
      if (d < 65 && y > e && y < e + 14) { const row = (y - e) / 4.7 | 0, u = ((x + row * 4.2) % 8.4 + 8.4) % 8.4; if (!low && (u < .9 || (y - e) % 4.7 < .9)) return R[0]; return R[clamp(Math.round(2.7 - (x - 66) / 50 - row * .35 + j * .7), 1, 4)]; }
      if (this.hole(x, y)) return 0;
      if (d < 54 && y >= e + 14 && y < 74) {
        const r = Math.hypot((x - 66) / 30, (y - 70) / (y < 70 ? 42 : 1e3)); if (r < 1) return W[y > 60 ? 3 : 4];                  // 門框
        if (d > 49) return W[1]; if (y < e + 16.5) return W[0];
        const p = ((x + 3) % 11 + 11) % 11; if (p < .9) return W[1]; return W[clamp(Math.round(3 + (noise(x * .5, y * .12) - .5) * 1.8 + j * .5), 2, 4)];
      } return 0;
    });
    { const c = hex('#fff0c8'); G.E(b, k, 66, 21.5, 5.2, 5.2, W[1]); G.E(b, k, 66, 21.5, 4, 4, c); if (!low) { G.L(b, k, 66, 18, 66, 25, .8, W[1]); G.L(b, k, 62, 21.5, 70, 21.5, .8, W[1]); } }   // 小圓窗
    for (const [x, y] of [[22, 66], [108, 66]]) { G.L(b, k, x, y + 6, x, y - 3, 1.2, PAL.leaf[1]); for (let i = 0; i < 6; i++) G.E(b, k, x + Math.cos(i * TAU / 6) * 3.4, y - 5 + Math.sin(i * TAU / 6) * 3.4, 1.9, 1.9, hex(i % 2 ? '#ffd45e' : '#f6b03c')); G.E(b, k, x, y - 5, 2.1, 2.1, W[0]); }
    return b.outline(PAL.line);
  },
  caveIn(k) { const b = new Buf(Math.ceil(134 * k) + 2, Math.ceil(76 * k) + 2); b.paint(k, 38, 30, 94, 74, (x, y) => this.hole(x, y) || this.hole(x + 1.5 / k, y) || this.hole(x - 1.5 / k, y) || this.hole(x, y + 1.5 / k) ? (y > 53 + noise(x * .2) * 3 ? PAL.rock[0] : y > 42 ? PAL.dark2 : PAL.dark) : 0); return b; },
  /* 滾輪的腳架，後面還有一塊擋板；會轉的部分在 World.spin */
  rock(k) {
    const b = new Buf(Math.ceil(90 * k) + 2, Math.ceil(80 * k) + 2), W = PAL.wood;
    G.L(b, k, 45, 40, 18, 76, 4, W[1]); G.L(b, k, 45, 40, 72, 76, 4, W[1]); G.L(b, k, 44, 40, 17, 76, 1.4, W[3]); G.L(b, k, 44, 40, 71, 76, 1.4, W[3]);
    b.paint(k, 6, 74, 84, 79, (x, y) => W[y < 75.6 ? 4 : y < 77.4 ? 3 : 1]); return b.outline(PAL.line);
  },
  /* 散在地上的瓜子 */
  pebbles(k) { const b = new Buf(Math.ceil(60 * k) + 2, Math.ceil(20 * k) + 2); for (const [x, y, a] of [[10, 12, .5], [20, 14, -.4], [31, 11, 1.1], [44, 14, .1], [52, 10, -.9]]) DRAW.seed(b, k, x, y, a); return b.outline(PAL.line); },
  dish(k) {
    const b = solid(k, 54, 22, [[27, 12, 25, 9]], PAL.bowl, { seed: 2 });
    b.paint(k, 0, 0, 54, 22, (x, y) => ((x - 27) / 19) ** 2 + ((y - 9.5) / 5) ** 2 < 1 ? PAL.water[y < 7.5 ? 0 : 1] : 0); return b;
  },
  /* 種向日葵的花槽 */
  driftwood(k) {
    const b = new Buf(Math.ceil(90 * k) + 2, Math.ceil(40 * k) + 2), W = PAL.wood;
    b.paint(k, 7, 24, 83, 39, (x, y, px, py) => { if (y < 28) return x > 10 && x < 80 ? ramps0[clamp(Math.round(1 + (noise(x * .7, y) - .5) * 3), 0, 2)] : W[1]; if (y < 30.6) return W[4]; const s = (y - 30.6) * .22; if (x < 8 + s || x > 82 - s) return 0; const p = (x % 13 + 13) % 13; return p < 1 ? W[1] : W[clamp(Math.round(3 - (y - 31) * .16 + (bayer(px, py) - .5)), 1, 3)]; });
    return b.outline(PAL.line);
  },
  succulent(k) {
    const b = new Buf(Math.ceil(36 * k) + 2, Math.ceil(26 * k) + 2);
    [[0, 11], [1, 8], [2, 5]].forEach(([l, R]) => { for (let i = 0; i < 9 - l; i++) { const a = i / (9 - l) * TAU + l * .4, x = 18 + Math.cos(a) * R * 1.05, y = 16 - l * 2 + Math.sin(a) * R * .5; G.E(b, k, x, y, 4.4 - l * .5, 3.2, PAL.leaf[1 + l]); G.E(b, k, x + Math.cos(a) * 2, y - 1, 1.6, 1.2, l ? hex('#f2a08c') : PAL.leaf[3]); } });
    return b.outline(PAL.line);
  },
  lamp(k) {
    const Q = (DECO.lamp.o[LOOK.lamp || ''] || DECO.lamp.o[''])[2].split(' ');
    const b = new Buf(Math.ceil(56 * k) + 2, Math.ceil(46 * k) + 2);
    b.paint(k, 0, 0, 56, 46, (x, y) => { if (Math.abs(x - 28) < Math.max(.8, .5 / k) && y < 22) return PAL.line; const w = 6 + 18 * Math.sqrt(clamp((y - 20) / 19)); if (y > 20 && y < 39 && Math.abs(x - 28) < w) return hex(y > 36 ? Q[0] : x < 28 - w * .45 ? Q[1] : x < 28 + w * .35 ? Q[2] : Q[3]); return 0; });
    b.outline(PAL.line); return b;
  },
  /* 木屑：一片一片捲捲的，亮面朝上 */
  floor(k) {
    const b = new Buf(Math.ceil(WORLD_W * k), Math.ceil((VH - HZ) * k) + 1), low = k < .45, cw = low ? 11 : 7.5, ch = low ? 7 : 4.6;
    b.paint(k, 0, 0, WORLD_W, VH - HZ, (x, y, px, py) => {
      let L = 2.3 + (y < 4 ? -1 : 0) + (noise(x * .03, y * .06) - .5) * 1.5;
      for (let r = 1; r >= 0; r--) { const cy = Math.floor(y / ch) + r - (r ? 0 : 0), ox = (cy & 1) * cw * .5, cx = Math.floor((x + ox) / cw);
        for (const c of [cx, cx + 1, cx - 1]) { const h1 = hash(c, cy * 3 + 1); if (h1 < .3) continue; const mx = (c + .2 + hash(c, cy + 91) * .7) * cw - ox, my = (cy + hash(c, cy + 37) * .8) * ch, a = (hash(c, cy + 7) - .5) * 1.9, dx = x - mx, dy = y - my, u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a) + u * u * .09 * (h1 > .65 ? 1 : -1), l = (low ? 3.4 : 2.6) + hash(c, cy + 5) * 2;
          if (Math.abs(u) > l) continue; const w = Math.max(.75, .5 / k); if (Math.abs(v) < w) L = h1 > .82 ? 4.2 : 3.4; else if (v > 0 && v < w + Math.max(.7, 1 / k)) L = Math.min(L, 1.1); } }
      return PAL.sand[clamp(Math.round(L + (k > .7 ? (bayer(px, py) - .5) * .5 : 0)), 0, 4)];
    });
    return b;
  },
  wall(k) {
    const b = new Buf(Math.ceil((VW + (WORLD_W - VW) * .55 + 4) * k), Math.ceil(HZ * k) + 1);
    b.paint(k, 0, 0, VW + (WORLD_W - VW) * .55 + 4, HZ + 1, (x, y, px, py) => {
      if (y > HZ - 9) return PAL.wood[y > HZ - 2.5 ? 0 : y > HZ - 7 ? 2 : 3];
      const L = 3.2 - y / HZ * 1.7 + (noise(x * .05, y * .08) - .5) * 1 + (bayer(px, py) - .5) * (k > .4 ? .9 : .3);
      return PAL.wall[clamp(Math.round(L), 0, 4)];
    });
    return b;
  }
};

/* 一天的光線 */
const SKY = [
  [0, '#141a3c', '#2b3163', .56, .56, .82], [4.6, '#1b2148', '#3e3f74', .57, .57, .82], [6, '#6a6aa8', '#f7a98a', .84, .72, .74], [7.5, '#8cc6e0', '#fbe0b4', 1, .95, .88],
  [11, '#6fbfe6', '#c9ecec', 1.02, 1.01, .98], [16, '#7cc0de', '#f3e6bd', 1.02, .98, .92], [18, '#e0785e', '#fbc06f', 1, .78, .66], [19.3, '#4a3f7c', '#d2707a', .66, .56, .74], [21, '#1d2450', '#3b3c78', .58, .58, .83], [24, '#141a3c', '#2b3163', .56, .56, .82]
].map(([h, a, b, ...c]) => ({ h, a: hex(a), b: hex(b), c }));
function skyAt(h) { h = ((h % 24) + 24) % 24; let i = 1; while (SKY[i].h < h) i++; const a = SKY[i - 1], b = SKY[i], t = (h - a.h) / (b.h - a.h); return { top: mix(a.a, b.a, t), bot: mix(a.b, b.b, t), amb: a.c.map((v, j) => lerp(v, b.c[j], t)) }; }
const phaseOf = h => h < 5 ? 'night' : h < 8 ? 'dawn' : h < 17 ? 'day' : h < 20 ? 'dusk' : 'night';
const seasonOf = m => m < 2 || m === 11 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn';

/* 粒子圖示，單位座標 */
const ICON = {
  heart: (b, k, x, y, s = 1) => { const R = 5.5 * s; b.paint(k, x - R - 1, y - R - 1, x + R + 1, y + R + 1, (a, c) => { const u = (a - x) / R * 1.15, v = -(c - y) / R * 1.15 + .15; return (u * u + v * v - .62) ** 3 - u * u * v * v * v < 0 ? glow(hex(u < -.15 && v > .3 ? '#ffb3ab' : '#f2545b')) : 0; }); },
  z: (b, k, x, y, s = 1) => G.P(b, k, [[x - 3 * s, y - 3 * s], [x + 3 * s, y - 3 * s], [x - 3 * s, y + 3 * s], [x + 3 * s, y + 3 * s]], 1.2, glow(hex('#fff6e0'))),
  note: (b, k, x, y) => { const c = glow(hex('#fff6e0')); G.E(b, k, x - 2, y + 4, 2.4, 1.9, c); G.L(b, k, x, y + 4, x, y - 4, 1, c); G.L(b, k, x, y - 4, x + 4, y - 2, 1.4, c); },
  bang: (b, k, x, y) => { const c = glow(hex('#fff6e0')); G.L(b, k, x, y - 6, x, y + 1, 2.4, c); G.E(b, k, x, y + 5, 1.4, 1.4, c); },
  what: (b, k, x, y) => { const c = glow(hex('#fff6e0')); G.P(b, k, [[x - 3, y - 4], [x, y - 6], [x + 3, y - 4], [x + 2, y - 1], [x, y + 1]], 1.6, c); G.E(b, k, x, y + 5, 1.3, 1.3, c); },
  spark: (b, k, x, y, s = 1) => { const c = glow(hex('#fff3b0')); G.L(b, k, x - 4 * s, y, x + 4 * s, y, .9, c); G.L(b, k, x, y - 4 * s, x, y + 4 * s, .9, c); },
  ring: (b, k, x, y, s = 1) => { const r = 4 + (1 - s) * 9, c = glow(hex('#fff6e0')); for (let i = 0; i < 12; i++) if (s > .5 || i % 2) G.E(b, k, x + Math.cos(i * Math.PI / 6) * r, y + Math.sin(i * Math.PI / 6) * r, .9, .9, c); },
  dust: (b, k, x, y, s = 1) => G.E(b, k, x, y, 2 * s, 1.5 * s, PAL.sand[4]),
  flake: (b, k, x, y) => G.E(b, k, x, y, 2.2, 1.2, hex('#fff8ec')),
  drop: (b, k, x, y) => G.E(b, k, x, y, 1, 1.4, PAL.water[3])
};
/* 昆蟲與物件 */
const DRAW = {
  /* 葵花子：尖尖的，黑白條紋 */
  seed(b, k, x, y, a = 0, s = 1) { const c = Math.cos(a), n = Math.sin(a), D = hex('#3a3038'), W = hex('#f2ead8'); b.paint(k, x - 7 * s, y - 7 * s, x + 7 * s, y + 7 * s, (u, v) => { const p = ((u - x) * c + (v - y) * n) / s, q = (-(u - x) * n + (v - y) * c) / s, w = p < -4.6 || p > 4.6 ? 0 : p < 1.5 ? 2.7 * Math.sqrt(Math.max(0, 1 - ((1.5 - p) / 6.1) ** 2)) * (1 - Math.max(0, -p - 1) * .12) : 2.7 * Math.sqrt(1 - ((p - 1.5) / 3.1) ** 2); return !(Math.abs(q) < w) ? 0 : k < .45 ? (q < 0 ? W : D) : Math.abs(q) < .5 || Math.abs(Math.abs(q) - 1.9) < .45 ? W : D; }); },
  /* 紅蘿蔔 */
  worm(b, k, x, y, t) { const w = Math.sin(t * 3) * .4; for (const [a, h] of [[-2.6, 3], [0, 4.4], [2.2, 2.6]]) G.L(b, k, x - 5, y - 3.4, x - 8.4 - h * .4, y - 4 - a - w, 1.5, PAL.leaf[a ? 2 : 3]); b.paint(k, x - 6, y - 8, x + 9, y + 1, (u, v) => { const q = (u - x + 5.6) / 14, h = 3.7 * (1 - q * .82), d = v - y + 3.4; if (q < 0 || q > 1 || Math.abs(d) > h) return 0; return hex(d < -h * .3 ? '#ffb25c' : d < h * .5 ? '#f28a34' : '#c9621e'); }); G.L(b, k, x - 2.5, y - 6, x - 2, y - 4.2, .7, hex('#c9621e')); G.L(b, k, x + 1.5, y - 5.4, x + 2, y - 4, .7, hex('#c9621e')); },
  /* 爆米花：四朵白雲，中間一點焦糖 */
  cricket(b, k, x, y, t, dir = 1, gold = 0) {
    const W = hex(gold ? '#ffe98a' : '#fffaf0'), M = hex(gold ? '#f6c83c' : '#f6e2bc'), S = hex(gold ? '#c98a1c' : '#d8b480'), D = hex(gold ? '#a86a14' : '#b8702e'), a = Math.sin(t * 9) * .16 * dir;
    for (const [r, u, v, c] of [[3.7, -3.4, -3.2, S], [3.7, 3.6, -3.4, S], [3.6, 0, -2.8, S], [3.8, 0, -7.6, M], [3.5, -3.6, -4.2, M], [3.5, 3.6, -4.4, M], [2.9, -.4, -8.6, W], [2.5, -4.2, -5.1, W], [2.3, 3.2, -5.4, W]]) G.E(b, k, x + u * dir - v * a, y + v + u * a, r, r * .94, c); G.E(b, k, x + .6 * dir, y - 4.4, 1.5, 1.2, D); if (gold) G.E(b, k, x - 1, y - 9.4, .9, .9, glow(hex('#ffffff')));
  },
  /* 辣椒：不要吃 */
  bee(b, k, x, y, t) { const w = Math.sin(t * 5) * .5; G.P(b, k, [[x - 5, y - 8], [x - 1.5, y - 6.4], [x + 2, y - 4 + w], [x + 6.4, y - 3.6 + w]], 4.4, hex('#d8302c')); G.E(b, k, x + 7.6, y - 4 + w, 1.8, 1.5, hex('#a81e22')); G.L(b, k, x - 4.6, y - 9.4, x - 1, y - 7.8, 1.2, hex('#ff8a78')); G.E(b, k, x - 5.8, y - 8.4, 2, 2.6, PAL.leaf[2]); G.L(b, k, x - 6.4, y - 9, x - 8.6, y - 12, 1.3, PAL.leaf[1]); },
  lady(b, k, x, y, t) { G.E(b, k, x, y - 6, 5.2, 4, hex('#d8403a')); G.E(b, k, x + 1.5, y - 7, 1.1, 1.1, PAL.ink); G.E(b, k, x - 2, y - 5, 1.1, 1.1, PAL.line); G.E(b, k, x + 4.8, y - 5.4, 2, 2, PAL.line); G.L(b, k, x - 3, y - 2, x - 3, y, .8, PAL.line); G.L(b, k, x + 3, y - 2, x + 3, y, .8, PAL.line); },
  /* 蒲公英的毛絮 */
  moth(b, k, x, y, t) { const a = Math.sin(t * 1.7) * .35, W = hex('#fffdf4'); G.L(b, k, x, y, x + a * 5, y + 6, .8, hex('#c9a56a')); G.E(b, k, x + a * 5, y + 6.6, 1, 1.5, hex('#8a5a36')); for (let i = 0; i < 9; i++) { const g = -Math.PI * (i / 8) + a; G.L(b, k, x, y, x + Math.cos(g) * 5.4, y + Math.sin(g) * 5, .5, W); G.E(b, k, x + Math.cos(g) * 5.6, y + Math.sin(g) * 5.2, .9, .9, W); } },
  moth0(b, k, x, y, t) { const f = Math.abs(Math.sin(t * 16)); for (const s of [-1, 1]) G.E(b, k, x + s * (1 + 2.6 * f), y - f * 1.5, 1 + 2.4 * f, 2.6, hex('#fff1d6')); G.E(b, k, x, y, 1, 2.6, hex('#8a6a52')); },
  firefly(b, k, x, y, t) { const a = Math.sin(t * 2.3 + x) * .5 + .5; if (a > .3) { if (a > .6) for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) b.set(x * k + i, y * k + j, glow(hex('#8fae3c'))); b.set(x * k, y * k, glow(hex('#f4ff9a'))); } },
  ball(b, k, x, y, a) {   // 手毬
    const R = 8.5, cx = x, cy = y - R, cols = ['#d9402f', '#fff3dc', '#2f6f7e'].map(hex);
    b.paint(k, cx - R - 2, cy - R - 2, cx + R + 2, cy + R + 2, (u, v) => { const dx = (u - cx) / R, dy = (v - cy) / R, d = dx * dx + dy * dy; if (d > (1 + 1 / (R * k)) ** 2) return 0; if (d > 1) return PAL.line; const an = Math.atan2(dy, dx) + a, q = Math.floor((an / TAU + 1) * 6) % 2, rr = Math.sqrt(d); let c = rr < .3 ? cols[1] : rr < .72 ? (q ? cols[0] : cols[1]) : rr < .84 ? cols[2] : cols[0]; return dy > .45 ? mix(c, PAL.line, .22) : c; });
  },
  shell(b, k, x, y) { for (let i = 4; i >= 0; i--) G.E(b, k, x - i, y - 4 - i * .3, 3 + i * .7, 4 - i * .1, hex(i % 2 ? '#f6b8a0' : '#ffe6d2')); G.E(b, k, x + 3, y - 2.5, 2.2, 2.2, hex('#c9745f')); },
  cone(b, k, x, y) { for (let j = 0; j < 4; j++) for (let i = -1; i <= 1; i++) G.E(b, k, x + i * (3.4 - j * .7), y - 2 - j * 2.6, 2.3, 1.8, PAL.wood[(i + j + 5) % 2 ? 1 : 3]); },
  star(b, k, x, y, t = 0) { b.paint(k, x - 8, y - 14, x + 8, y + 1, (u, v) => { const dx = u - x, dy = v - y + 6.5, a = Math.atan2(dx, -dy), r = Math.hypot(dx, dy), m = 4.2 + 2.6 * Math.cos(a * 5); return r < m ? glow(hex(r < 2.4 ? '#fffbe0' : '#ffe06a')) : 0; }); },
  feather(b, k, x, y) { G.P(b, k, [[x - 7, y - 1], [x, y - 4], [x + 7, y - 9]], 3.4, hex('#7fb6c9')); G.P(b, k, [[x - 9, y], [x, y - 4], [x + 6, y - 8]], .9, hex('#ffffff')); },
  marble(b, k, x, y) { G.E(b, k, x, y - 4.5, 4.8, 4.6, hex('#3c8f9e')); G.E(b, k, x + .5, y - 3.6, 3, 1.4, hex('#f6d25a')); G.E(b, k, x - 1.8, y - 6.6, 1.2, 1.1, glow(hex('#ffffff'))); },
  clover(b, k, x, y) { G.L(b, k, x, y, x, y - 5, 1, PAL.leaf[1]); for (const [i, j] of [[-3, -8], [3, -8], [-3, -4], [3, -4]]) G.E(b, k, x + i, y + j, 3, 2.4, PAL.leaf[3]); }
};
const TRINKETS = { shell: '小貝殼', cone: '松果', star: '星星石', feather: '藍羽毛', marble: '彈珠', clover: '四葉草' };

class World {
  constructor() { this.t = 0; this.parts = []; this.prints = []; this.sway = 0; this.dish = 0; this.leafHit = 0; this.whA = 0; this.whV = 0; this.lamp = true; this.weather = []; this.shoot = 0; }
  puff(type, x, y, o = {}) { if (this.parts.length < 60) this.parts.push({ type, x, y, vx: o.vx ?? rnd(-3, 3), vy: o.vy ?? -13, life: o.life ?? 1.6, max: o.life ?? 1.6, g: o.g || 0, s: o.s || 1 }); }
  print(x, y) { this.prints.push({ x, y }); if (this.prints.length > 130) this.prints.shift(); }
  step(dt, hour, season) {
    this.t += dt; this.sway = Math.sin(this.t * .7) * .6 + Math.sin(this.t * .23) * .5; this.whA += this.whV * dt; this.whV *= Math.exp(-dt * .9); if (Math.abs(this.whV) < .05) this.whV = 0; this.leafHit = Math.max(0, this.leafHit - dt); this.dish = Math.max(0, this.dish - dt); this.shoot = Math.max(0, this.shoot - dt);
    for (const p of this.parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; } this.parts = this.parts.filter(p => p.life > 0);
    const wet = this.real === 'rain' || this.real === 'storm', snow = this.real === 'snow' || !this.real && season === 'winter', want = wet ? 34 : snow ? 26 : season === 'summer' || season === 'winter' ? 0 : 9; if (this.weather.length > want) this.weather.length = want;
    while (this.weather.length < want) this.weather.push({ x: rnd(-60, 60), y: rnd(-60, 60), v: rnd(6, 13), p: rnd(9) });
    for (const w of this.weather) { w.y += w.v * dt * (wet ? 13 : 1); w.x += wet ? -w.v * dt * 2.4 : Math.sin(this.t + w.p) * dt * 6; if (w.y > 60) { w.y = -60; w.x = rnd(-60, 60); } }
  }
  /* 丸窓：窗外的天空、季節與日月 */
  window(b, k, cx, cy, hour, season, sky) {
    const R = 50, t = this.t, grey = ['cloud', 'rain', 'storm', 'snow', 'fog'].includes(this.real), night = hour < 5.2 || hour > 19.4, tree = { spring: '#f5a9b8', summer: '#4f8a48', autumn: '#d9582e', winter: '#e9f0f2' }[season], hill = [mix(sky.bot, hex('#4a6a7a'), .38), mix(mix(sky.top, sky.bot, .5), hex(season === 'winter' ? '#cfdde2' : season === 'autumn' ? '#8a5a34' : '#33584a'), .62)].map(glow);
    const a = ((night ? (hour + 24 - 19) % 24 / 10.5 : (hour - 5) / 14.5)), sx = lerp(-46, 46, a), sy = 14 - Math.sin(clamp(a) * Math.PI) * 44;
    const top = sky.top, bot = sky.bot, trunk = glow(mix(hex('#3a2420'), sky.top, .2)), leafC = glow(mix(hex(tree), sky.top, night ? .55 : .12)), leafD = glow(mix(hex(tree), hex('#3a2430'), night ? .6 : .28));
    b.paint(k, cx - R - 6, cy - R - 6, cx + R + 6, cy + R + 6, (x, y, px, py) => {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) / (.965 + .035 * Math.cos(12 * Math.atan2(dy, dx))); if (d > R + 5) return 0;
      if (d > R + 5 - 1 / k || (d > R && d < R + 1 / k)) return PAL.line; if (d > R) return PAL.wood[dy < -R * .4 ? 4 : dy < R * .3 ? 3 : 2];
      // 近景枝葉
      const bx = dx + 52, by = dy + 20 + bx * .24; if (bx < 50 && Math.abs(by + Math.sin(bx * .12) * 3) < 2.4 - bx * .035) return trunk;
      for (const [lx, ly, lr] of [[-34, -22, 11], [-20, -30, 9], [-14, -18, 8], [-42, -8, 10], [-4, -26, 6]]) { const q = Math.hypot(dx - lx - this.sway, (dy - ly) * 1.25) + noise(dx * .4, dy * .4) * 5 - 2; if (q < lr) return dy > ly + 1 ? leafD : leafC; }
      const h2 = 26 + Math.sin(dx * .06 + 2) * 6 + noise(dx * .15) * 2; if (dy > h2) return hill[1];
      const h1 = 17 - 17 * Math.max(0, 1 - Math.abs(dx - 14) / 32) + noise(dx * .1, 4) * 3; if (dy > h1) return season === 'winter' || dy > h1 + 5 || dx > 24 || dx < 4 ? hill[0] : glow(mix(hex('#ffffff'), sky.bot, .25));
      if (grey) { if (this.real === 'storm' && t % 7 < .12) return glow(hex('#fff6d8')); const cl = noise((dx + t * 1.6) * .045, dy * .11 + 20); return glow(mix(mix(top, bot, clamp(Math.round(((dy + R) / (R * 1.5) + (bayer(px, py) - .5) * .12) * 7) / 7)), hex(night ? '#8a90a4' : '#ffffff'), cl > .62 ? .3 : cl > .48 ? .14 : 0)); }
      const sd = Math.hypot(dx - sx, dy - sy); if (night) { if (sd < 8 && Math.hypot(dx - sx - 3.4, dy - sy + 2) > 6.6) return glow(hex('#fff3c8')); if (hash(px * 3 + 1, py * 7) > .988 && Math.sin(t * 1.5 + px) > -.6) return glow(hex('#dfe4ff')); }
      else if (sd < 8.5) return glow(hex(hour > 16.5 || hour < 7 ? '#ffd9a0' : '#fff6cf'));
      if (this.shoot > 0) { const s = (1.2 - this.shoot) * 60; if (Math.abs(dy + 34 - (dx + 30) * .4) < .8 && dx + 30 < s && dx + 30 > s - 22) return glow(hex('#ffffff')); }
      if (!night) { const cl = noise((dx + t * .8) * .06, dy * .16 + 20); if (cl > .7 && dy < 4) return glow(mix(hex('#ffffff'), bot, .3)); }
      return glow(mix(top, bot, clamp(Math.round(((dy + R) / (R * 1.5) + (bayer(px, py) - .5) * .12) * 7) / 7)));
    });
    if (this.real === 'rain' || this.real === 'storm') { const c = glow(mix(hex('#cfe2f2'), sky.top, night ? .45 : .1)); for (const w of this.weather) if (Math.hypot(w.x, w.y) < R - 4) G.L(b, k, cx + w.x, cy + w.y, cx + w.x - 1.2, cy + w.y + 4.4, .7, c); return; }
    if (this.real === 'snow') season = 'winter'; const wc = glow(hex({ winter: '#ffffff', spring: '#ffc9d3', autumn: '#e8763a', summer: '#ffffff' }[season]));
    for (const w of this.weather) if (Math.hypot(w.x, w.y) < R - 2) G.E(b, k, cx + w.x, cy + w.y, season === 'winter' ? .8 : 1.3, season === 'winter' ? .8 : .8, wc);
  }
  /* 牆上：相框和放紀念品的層板 */
  wallThings(b, k, cx) {
    const y = 60 + DY * .84, ph = LOOK.wall, sh = (LOOK.shelf || []).filter(g => DRAW[g]);
    const up = y > 128;                                                     // 直的螢幕：窗上面有空位，掛在那裡
    if (ph) { const X = Math.round((cx - (up ? 74 : 88)) * k) / k, Y = up ? y - 90 : y - 26, w = 44, h = 34, F = PAL.wood, src = CAM.framed(ph); b.paint(k, X - 1, Y - 1, X + w + 1, Y + h + 1, (u, v) => { const x = u - X, z = v - Y; if (x < 0 || z < 0 || x > w || z > h) return PAL.line; if (x < 2.4 || z < 2.4 || x > w - 2.4 || z > h - 2.4) return F[z < 2.4 ? 4 : z > h - 2.4 ? 1 : 3]; return src ? src.get((x - 2.4) / (w - 4.8) * CW | 0, (z - 2.4) / (h - 4.8) * CH | 0) || PAL.dark : PAL.dark; }); }
    if (sh.length) { const w = 14 + sh.length * 17, X = up ? ph ? cx - 16 : cx - w / 2 : cx + 62, Y = up ? y - 60 : y + 12; G.L(b, k, X + 6, Y + 3, X + 6, Y + 8, 1.4, PAL.line); G.L(b, k, X + w - 6, Y + 3, X + w - 6, Y + 8, 1.4, PAL.line); b.paint(k, X - 1, Y - 1, X + w + 1, Y + 5, (u, v) => u < X || u > X + w || v < Y || v > Y + 4 ? PAL.line : PAL.wood[v < Y + 1.6 ? 4 : v < Y + 3 ? 3 : 2]); sh.forEach((g, i) => { const q = new Buf(Math.ceil(26 * k), Math.ceil(30 * k)); DRAW[g](q, k, 13, 28, this.t); b.blit(q.outline(PAL.line), (X + 15.5 + i * 17 - 13) * k, (Y - 28) * k); }); }
  }
  /* 滾輪：薄荷色的圓盤，有洞的那圈會跟著轉 */
  spin(b, k, x, y) {
    if (x < -50 || x > b.w / k + 50) return; const R = WHEEL.r, M = PAL.mint, W = PAL.wood, A = this.whA, fast = Math.abs(this.whV) > 5, q = new Buf(Math.ceil(80 * k), Math.ceil(80 * k)), n = 14;
    q.paint(k, 1, 1, 79, 79, (u, v, i, j) => { const dx = u - 40, dy = v - 40, d = Math.hypot(dx, dy); if (d > R) return 0; const a = Math.atan2(dy, dx) - A;
      if (d > R - 5) { const f = ((a / TAU * n) % 1 + 1) % 1; return d > R - 1.4 ? W[2] : f < .3 ? W[1] : W[dy < 0 ? 3 : 4]; }                     // 踏板
      if (d > R - 6.4) return M[0]; const c = Math.round(a / (TAU / 6)) * TAU / 6, hx = d * Math.cos(a - c) - 18.5, hy = d * Math.sin(a - c); if (d < 5.4) return d < 2.4 ? W[1] : d > 4.2 ? M[0] : W[4];
      if (fast ? Math.abs(d - 18.5) < 5 && bayer(i, j) < .5 : Math.hypot(hx, hy) < 5.4) return M[1]; return M[dx + dy < -14 ? 4 : dx + dy < 22 ? 3 : 2]; });
    b.blit(q.outline(PAL.line), (x - 40) * k, (y - 40) * k);
  }
  plants(b, k, x, y, set, sw) {
    const kind = LOOK.plant; if (!kind) return this.leaves(b, k, x, y, set, sw);
    const H = Math.max(...set.map(s => s[1])), q = new Buf(Math.ceil(70 * k), Math.ceil((H + 14) * k)), Y = H + 12, T = PAL.leaf;
    if (kind === 'cactus') { const col = (cx, top, bot, r) => q.paint(k, cx - r, top, cx + r, bot, (u, v) => { const d = (u - cx) / r, e = v < top + r ? Math.hypot(d, (v - top - r) / r) : Math.abs(d); if (e > 1) return 0; return Math.abs((u - cx + 40) % 4 - 2) < .6 && (v % 5) < 2 ? hex('#e6f0c0') : T[clamp(Math.round(2.4 - d * 1.5), 1, 4)]; }); const h = H * .86; col(35, Y - h, Y, 8.5); q.paint(k, 16, Y - h * .52, 35, Y - h * .52 + 7, (u, v) => u > 20 ? T[2] : 0); col(20, Y - h * .78, Y - h * .46, 5); q.paint(k, 35, Y - h * .4, 52, Y - h * .4 + 7, (u) => u < 49 ? T[1] : 0); col(49, Y - h * .66, Y - h * .34, 5); for (const [u, v] of [[35, Y - h - 1], [20, Y - h * .78 - 1]]) { G.E(q, k, u, v, 4, 3, hex('#f07a8a')); G.E(q, k, u, v - .6, 1.8, 1.4, hex('#ffd98a')); } }
    else for (const [i, [dx, h]] of set.entries()) { const X = 35 + dx * 1.2, hh = h * 1.08, sx = v => sw * ((Y - v) / hh) ** 2 * 2.4; q.paint(k, X - 6, Y - hh, X + 9, Y, (u, v) => { const d = u - X - sx(v); return Math.abs(d) > 2.4 ? 0 : ((Y - v) % 15) < 1.6 ? hex('#4a6a34') : hex(d < -.6 ? '#c4dc7c' : d < 1.2 ? '#9cbf5a' : '#74994a'); }); for (let j = 1; j < 4; j++) { const v = Y - hh * (.34 + j * .21), s = (i + j) % 2 ? 1 : -1, x0 = X + sx(v); G.P(q, k, [[x0, v], [x0 + s * 7, v - 4], [x0 + s * 14, v - 1]], 2.4, T[2 + (j % 2)]); G.P(q, k, [[x0, v], [x0 + s * 6, v + 2], [x0 + s * 11, v + 5]], 2, T[2]); } }
    b.blit(q.outline(PAL.line), (x - 35) * k, (y - Y) * k);
  }
  leaves(b, k, x, y, set, sw) {   // 虎尾蘭：會隨風擺動
    for (const [dx, h, lean, w, c] of set) { const n = Math.ceil(h * k * 1.4); for (let i = 0; i <= n; i++) { const q = i / n, X = x + dx + lean * q * q * h * .5 + sw * q * q * 3, Y = y - q * h, W = w * Math.sin(Math.PI * Math.min(1, .22 + q * .78)) ** .7; G.L(b, k, X - W, Y, X + W, Y, 0, PAL.leaf[(Math.sin(q * h * .42 + dx) > .45 ? c - 1 : c)]); b.set((X - W) * k - 1, Y * k, PAL.line); b.set((X + W) * k + 1, Y * k, PAL.leaf[4]); } }
  }
  /* 畫一整幀。ents = [{z, draw(b,k,camX)}]，依 z 排序 */
  render(b, k, cam, hour, season, ents) {
    const sky = skyAt(hour); if (['cloud', 'rain', 'storm', 'snow', 'fog'].includes(this.real)) { const q = this.real === 'cloud' ? .4 : .62, g = this.real === 'snow' || this.real === 'fog' ? '#b9c3cf' : '#7f90a6'; sky.top = mix(sky.top, mix(sky.top, hex(g), .8), q); sky.bot = mix(sky.bot, mix(sky.bot, hex(g), .8), q); }
    const cx = Math.round(cam * k) / k, T = (n, x, y) => b.blit(Sprites.get(n, k), (x - cx) * k, y * k), pw = Math.round(cam * .55 * k) / k, SW = this.sway + (this.leafHit > 0 ? Math.sin(this.t * 22) * this.leafHit * 3 : 0);
    b.blit(Sprites.get('wall', k), -pw * k, 0);
    this.window(b, k, (WORLD_W - VW) * .275 + VW / 2 - 6 - pw, 60 + DY * .84, hour, season, sky);
    const wx = (WORLD_W - VW) * .275 + VW / 2 - 6 - pw, FT = this.fest && FETE.DO[this.fest], fo = x => x - cx, fg = HZ + 10; if (FT) FT.wall(b, k, wx, 60 + DY * .84, this.t, LOOK.wall && 60 + DY * .84 <= 128);
    this.wallThings(b, k, wx);
    b.blit(Sprites.get('floor', k), -cx * k, HZ * k);
    for (const p of this.prints) { const X = Math.floor((p.x - cx) * k), Y = Math.floor(p.y * k), c = b.get(X, Y); if (c && Y > HZ * k) { b.set(X, Y, mix(c, PAL.sand[0], .75)); if (k > .7) b.set(X + 1, Y, mix(b.get(X + 1, Y) || c, PAL.sand[0], .75)); } }
    this.plants(b, k, 20 - cx, 142 + DY, [[-9, 62, -.35, 4, 2], [6, 78, .1, 4.5, 2], [-2, 50, -.05, 4.5, 3], [13, 46, .5, 4, 3]], SW);
    this.plants(b, k, 306 - cx, 141 + DY, [[-10, 44, -.45, 3.6, 2], [0, 66, .05, 4.2, 2], [10, 52, .4, 3.8, 3], [-4, 34, -.2, 4, 3]], SW);
    this.plants(b, k, 462 - cx, 146 + DY, [[-10, 70, -.3, 4.2, 2], [2, 88, .05, 4.6, 2], [8, 56, .25, 4.4, 3], [-4, 44, -.35, 4, 3]], SW);
    if (FT) FT.floor(b, k, fo, fg, this.t); T('driftwood', 222, 111 + DY); if (this.log) FARM.onLog(b, k, cx, this.log, this.t); T('succulent', 326, 128 + DY);
    T('rock', SPOT.rock.x - 45, groundLine(14) - 76); this.spin(b, k, SPOT.rock.x - cx, groundLine(14) - WHEEL.up); if (DY > 0) G.L(b, k, LAMP.x - cx, 0, LAMP.x - cx, DY + 2, 1.6, PAL.line); T('lamp', LAMP.x - 28, DY);
    const caveAt = n => T(n, SPOT.cave.x - 66, 76 + DY);
    caveAt('caveIn'); caveAt('cave'); if (FT?.snow) { b.blit(FETE.snow('cave', k), (SPOT.cave.x - 66 - cx) * k, (76 + DY) * k); }
    T('pebbles', 128, 136 + DY); FT?.front?.(b, k, fo, fg, this.t);
    /* 雜物先畫，活的後畫：倉鼠永遠不會被手毬、水盆、蛋殼壓住 */
    const list = ents.concat(this.noDish ? [] : { z: SPOT.dish.z - 2, draw: () => { T('dish', SPOT.dish.x - 27, groundLine(SPOT.dish.z) - 14); const g = this.dish > 0 ? Math.sin(this.t * 14) * 3 : Math.sin(this.t * .9) * 4; G.L(b, k, SPOT.dish.x - cx - 8 + g, groundLine(SPOT.dish.z) - 4, SPOT.dish.x - cx - 1 + g, groundLine(SPOT.dish.z) - 4, .8, PAL.water[3]); } });
    list.sort((p, q) => (p.live ? 1 : 0) - (q.live ? 1 : 0) || p.z - q.z).forEach(e => e.draw(b, k, cx));
    for (const p of this.parts) if (ICON[p.type]) ICON[p.type](b, k, p.x - cx + Math.sin(p.life * 5) * 1.2, p.y, p.s * Math.min(1, p.life / p.max * 2.5));
    this.light(b, k, cx, sky.amb);
  }
  light(b, k, cx, amb) {
    const { w, h, d } = b, on = this.lamp ? 1 : 0, lx = (LAMP.x - cx) * k, ly = LAMP.y * k, dim = 1 - Math.min(...amb), str = on * (.2 + dim * .95), Y2 = (HZ + 22) * k - ly;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const j = y * w + x, c = d[j]; if ((c >>> 24) === 0xfe) { d[j] = (c | 0xff000000) >>> 0; continue; }
      let r = amb[0], g = amb[1], bl = amb[2];
      if (on) {
        const dy = (y - ly) / Y2, dx = Math.abs(x - lx) / k; let v = 0;
        if (dy > -.02) { const half = 20 + dy * 58; v = clamp((half - dx) / 26) * (1.15 - dy * .45); }
        v = Math.max(v, .35 * clamp(1 - Math.hypot(dx, (y - ly) / k) / 120));
        v = Math.floor(v * 5 + bayer(x, y) * .9) / 5 * str; r += v * 1.05; g += v * .82; bl += v * .42;
      }
      d[j] = rgb(Math.min(255, (c & 255) * r) | 0, Math.min(255, ((c >> 8) & 255) * g) | 0, Math.min(255, ((c >> 16) & 255) * bl) | 0);
    }
    if (on) G.E(b, k, LAMP.x - cx, LAMP.y, 9, 2.2, hex('#fff3b8'));
  }
}
