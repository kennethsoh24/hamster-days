/* world.js — 倉鼠的家：一個放在房間裡的木框玻璃缸。後面隔著玻璃看得到房間和丸窓，
   缸裡有厚木屑、小木屋、滾輪、水瓶、飯碗、沙浴盆、紙筒；最前面貼著玻璃的木屑切面，看得到牠挖的地道。
   所有座標都是「單位」，畫的時候才換算成目前密度的像素。 */
'use strict';
const WORLD_W = 480;                                          // 世界寬度
let VW = 240, VH = 200, HZ = 128, DY = 0;
// 視窗大小、地平線；DY = 比基準畫面多出的牆高
const groundLine = z => HZ + 10 + z;                          // z: 0（後）→ 54（前）
const SPOT = { cave: { x: 84, z: 10 }, rock: { x: 376, z: 14 }, dish: { x: 196, z: 40 }, plant: { x: 300, z: 2 }, dig: { x: 262, z: 30 }, bottle: { x: 200, z: 20 }, bath: { x: 436, z: 24 } };
const LAMP = { x: 382, y: 40 };
const WHEEL = { r: 35, up: 37 };   // 滾輪：半徑、輪軸離地多高
const lidY = () => DY > 96 ? DY * .84 - 23 : 0;                // 缸頂木框的高度：剛好在丸窓上面；畫面矮的時候貼著上緣
const HEAP = 18, FRONT = 64;                                  // 後面的木屑堆高多少；從哪裡開始是貼著玻璃的切面
/* 滾輪底有一點高度，走上去會慢慢升高 */
const heightAt = (x, z) => { const d = Math.abs(x - SPOT.rock.x) / 34; return z < 30 ? 5 * smooth((1.1 - d) * 3) * smooth((30 - z) / 8) : 0; };

const PAL = {
  sand: ramp('#b98a58 #cfa36c #e2bd86 #edcf9d #f6e0b8'), rock: ramp('#5b4238 #7d5c4a #a17c60 #c29d7a #dcbf9b'),
  slate: ramp('#4a4146 #665a5c #8a7b76 #aa9b90 #c9bcac'), wood: ramp('#4b2c22 #6d4230 #91603f #b58154 #d3a671'),
  bowl: ramp('#5a7f94 #86aebe #b4d2da #dcebec #ffffff'), roof: ramp('#7a2e26 #a84434 #cf6248 #e88866 #f8b694'), mint: ramp('#5e9484 #82b8a4 #a8d4c0 #cde9da #ecf8f0'),
  kraft: ramp('#8a6244 #ab8058 #c9a074 #dfbd93 #f0d8b4'), leaf: ramp('#23412f #34623c #4f8a48 #7bb255 #b2d574'), wall: ramp('#87663a #987547 #a98553 #ba9763 #cbaa77'),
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
  plant: { n: '植物', o: { '': ['小米穗', 1], cactus: ['乾燥花', 4], bamboo: ['蘋果枝', 7] } },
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
  /* 飯碗：瓜子、玉米、豌豆、飼料粒 */
  dish(k) {
    const b = solid(k, 54, 24, [[27, 13, 25, 10]], PAL.bowl, { seed: 2 });
    b.paint(k, 0, 0, 54, 24, (x, y) => { const q = ((x - 27) / 20.5) ** 2 + ((y - 9) / 5.4) ** 2; return q < 1 ? PAL.kraft[q > .8 || y < 6 ? 0 : 1] : 0; });
    for (let i = 0; i < 34; i++) { const a = hash(i, 3) * TAU, r = Math.sqrt(hash(i, 8)), x = 27 + Math.cos(a) * r * 17.5, y = 8.2 + Math.sin(a) * r * 3.6 - (1 - r) * 2.4; G.E(b, k, x, y, 1.9, 1.4, hex(['#f3c04a', '#8fae5a', '#b07a4a', '#d9a066', '#f6dc9a'][i % 5])); }
    for (const [x, y, a] of [[17, 7.6, .4], [26, 4.8, -.5], [35, 7.4, .9], [29, 9.6, .1]]) DRAW.seed(b, k, x, y, a, .72);
    for (const s of [-1, 1]) G.E(b, k, 27 + s * 2, 18.4, 1.5, 1.5, hex('#e2785e')); G.E(b, k, 27, 20, 2.1, 1.7, hex('#e2785e')); return b;
  },
  /* 掛在玻璃上的水瓶：倒過來的瓶子、鋼珠嘴 */
  bottle(k) {
    const b = new Buf(Math.ceil(30 * k) + 2, Math.ceil(64 * k) + 2), M = PAL.mint, S = PAL.slate;
    b.paint(k, 5, 2, 25, 41, (x, y) => { const d = (x - 15) / 8.6, t = y < 9 ? Math.hypot(d, (y - 9) / 6.4) : Math.abs(d); if (t > 1 || y > 40) return 0; if (d < -.42 && d > -.68 && y > 8 && y < 36) return hex('#ffffff'); if (y < 14.6) return hex(d > .5 ? '#cfe3e2' : '#e6f3f0'); if (y < 15.8) return hex('#ffffff'); return hex(d > .52 ? '#5fa9b8' : d > -.2 ? '#7cc3cd' : '#97d5da'); });
    for (const y of [20.5, 25, 29.5]) G.L(b, k, 18.5, y, 21.5, y, .8, hex('#4b91a1'));
    b.paint(k, 5, 40, 25, 47, (x, y) => Math.abs(x - 15) < 9.4 ? M[(x * 1.1 | 0) % 3 === 0 ? 0 : x < 11 ? 3 : x < 19 ? 2 : 1] : 0);
    G.P(b, k, [[15, 47], [15, 52], [13.6, 56], [11, 60.4]], 3.4, S[2]); G.P(b, k, [[14.2, 47], [14.2, 52], [12.8, 55.6], [10.4, 59.6]], 1, S[4]); G.E(b, k, 10.6, 60.6, 1.7, 1.5, hex('#ffffff'));
    b.outline(PAL.line); for (const y of [12, 34]) { G.L(b, k, 4.6, y, 25.4, y, 1.4, S[1]); G.L(b, k, 4.6, y - .7, 25.4, y - .7, .6, S[3]); } return b;
  },
  /* 沙浴盆 */
  bath(k) {
    const b = solid(k, 70, 27, [[35, 14, 33, 11.5]], PAL.mint, { seed: 5 });
    b.paint(k, 0, 0, 70, 27, (x, y, i, j) => { const q = ((x - 35) / 29) ** 2 + ((y - 10.4) / 7.4) ** 2; return q > 1 ? 0 : hex(q > .84 || y < 5.4 ? '#c9b898' : Math.abs(y - 10.6 - Math.sin(x * .28) * 1.3) < .6 ? '#d8c8a8' : hash(i, j) > .9 ? '#dccdb0' : y < 9 ? '#ede2cc' : '#f7efdf'); }); return b;
  },
  /* 廁紙筒：最簡單也最好玩的隧道 */
  tube(k) {
    const b = new Buf(Math.ceil(50 * k) + 2, Math.ceil(27 * k) + 2), K = PAL.kraft;
    b.paint(k, 1, 1, 49, 26, (x, y, i, j) => { const e = Math.hypot((x - 10.5) / 7, (y - 13.5) / 11.4); if (e < .8) return y < 6 + x * .3 || x < 8 ? PAL.dark : PAL.dark2; if (e < 1) return K[4]; if (x < 10.5) return 0; if (x > 41 && Math.hypot((x - 41) / 7, (y - 13.5) / 11.4) > 1 || Math.abs(y - 13.5) > 11.4) return 0; if (Math.abs(((x + y * .7) % 13 + 13) % 13 - 6) < .5) return K[1]; return K[clamp(Math.round(3.4 - (y - 3) * .13 + (bayer(i, j) - .5) * .6), 0, 3)]; });
    return b.outline(PAL.line);
  },
    /* 種向日葵的花槽 */
  driftwood(k) {
    const b = new Buf(Math.ceil(90 * k) + 2, Math.ceil(40 * k) + 2), W = PAL.wood;
    b.paint(k, 7, 24, 83, 39, (x, y, px, py) => { if (y < 28) return x > 10 && x < 80 ? ramps0[clamp(Math.round(1 + (noise(x * .7, y) - .5) * 3), 0, 2)] : W[1]; if (y < 30.6) return W[4]; const s = (y - 30.6) * .22; if (x < 8 + s || x > 82 - s) return 0; const p = (x % 13 + 13) % 13; return p < 1 ? W[1] : W[clamp(Math.round(3 - (y - 31) * .16 + (bayer(px, py) - .5)), 1, 3)]; });
    return b.outline(PAL.line);
  },
  lamp(k) {
    const Q = (DECO.lamp.o[LOOK.lamp || ''] || DECO.lamp.o[''])[2].split(' ');
    const b = new Buf(Math.ceil(56 * k) + 2, Math.ceil(46 * k) + 2);
    b.paint(k, 0, 0, 56, 46, (x, y) => { if (Math.abs(x - 28) < Math.max(.8, .5 / k) && y < 22) return PAL.line; const w = 6 + 18 * Math.sqrt(clamp((y - 20) / 19)); if (y > 20 && y < 39 && Math.abs(x - 28) < w) return hex(y > 36 ? Q[0] : x < 28 - w * .45 ? Q[1] : x < 28 + w * .35 ? Q[2] : Q[3]); return 0; });
    b.outline(PAL.line); return b;
  },
  /* 木屑：一片一片捲捲的，亮面朝上。後緣貼著玻璃堆得高低不平，前緣是貼著玻璃的切面和地道 */
  floor(k) {
    const H = VH - HZ + HEAP, b = new Buf(Math.ceil(WORLD_W * k), Math.ceil(H * k) + 1), low = k < .45, cw = low ? 11 : 7.5, ch = low ? 7 : 4.6, D = PAL.sand, deep = [.86, .74, .6].map(t => mix(D[0], hex('#3c241c'), t));
    const heap = x => HEAP - 4 - noise(x * .028, 5) * 9 - 5 * Math.exp(-(((x - 168) / 26) ** 2)) - 6 * Math.exp(-(((x - 452) / 30) ** 2)) - noise(x * .6, 9) * 1.4, lip = x => FRONT + (noise(x * .04, 2) - .5) * 3 + (noise(x * .5, 7) - .5) * 1.2;
    const way = [[46, 60, 7], [58, 76, 7], [112, 84, 8], [172, 87, 6.5], [232, 83, 8], [296, 87, 6.5], [352, 82, 8], [402, 75, 7], [414, 60, 7]], room = [[112, 83, 28, 13], [232, 83, 31, 13], [352, 82, 25, 12.5]], mouth = (x, y) => Math.min(Math.hypot((x - 46) / 10, (y - 61.5) / 4.2), Math.hypot((x - 414) / 10, (y - 61.5) / 4.2));
    const dug = (x, y) => { let m = 9; for (let i = 1; i < way.length; i++) { const [ax, ay, ar] = way[i - 1], [bx, by, br] = way[i], t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)); m = Math.min(m, Math.hypot(x - lerp(ax, bx, t), y - lerp(ay, by, t)) - lerp(ar, br, t)); } for (const [u, v, p, q] of room) m = Math.min(m, (Math.hypot((x - u) / p, (y - v) / q) - 1) * q); return m + (noise(x * .35, y * .35) - .5) * 1.6; };
    b.paint(k, 0, 0, WORLD_W, H, (x, y0, px, py) => {
      const y = y0 - HEAP, F = lip(x); if (y0 < heap(x)) return 0;
      if (y > F) {   // 切面：壓實的一層一層，裡面有地道
        const e = y - F, m = e > .6 ? dug(x, y) : 9; if (m < 0) return m > -1 / k ? PAL.line : deep[clamp(Math.round(1 + (noise(x * .4, y * .4) - .5) * 1.6 + (dug(x, y - 3.4) > 0 ? -1 : dug(x, y + 3) > 0 ? 1 : 0)), 0, 2)];
        if (e < 1.1) return mouth(x, y) < 1 ? deep[1] : D[4]; if (e < 2) return D[1]; if (m < 1.5) return D[0];
        return D[clamp(Math.round(2.1 - e * .012 + (noise(x * .16 + 9, y * 1.5) - .5) * 2.6 + (hash(px >> 2, py) > .93 ? 1.2 : hash(px >> 2, py + 50) > .94 ? -1.2 : 0)), 0, 4)];
      }
      if (y > 50) { const q = mouth(x, y); if (q < 1) return q > 1 - .16 / k ? PAL.line : deep[y < 60 ? 0 : 1]; if (q < 1.35) return D[q < 1.18 ? 4 : 3]; }   // 地道的入口
      let L = 2.3 + (y0 < heap(x) + 1.3 ? 1.4 : 0) - clamp(-y / 40) + (noise(x * .03, y * .06) - .5) * 1.5;
      for (let r = 1; r >= 0; r--) { const cy = Math.floor(y / ch) + r, ox = (cy & 1) * cw * .5, cx = Math.floor((x + ox) / cw);
        for (const c of [cx, cx + 1, cx - 1]) { const h1 = hash(c, cy * 3 + 1); if (h1 < .3) continue; const mx = (c + .2 + hash(c, cy + 91) * .7) * cw - ox, my = (cy + hash(c, cy + 37) * .8) * ch, a = (hash(c, cy + 7) - .5) * 1.9, dx = x - mx, dy = y - my, u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a) + u * u * .09 * (h1 > .65 ? 1 : -1), l = (low ? 3.4 : 2.6) + hash(c, cy + 5) * 2;
          if (Math.abs(u) > l) continue; const w = Math.max(.75, .5 / k); if (Math.abs(v) < w) L = h1 > .82 ? 4.2 : 3.4; else if (v > 0 && v < w + Math.max(.7, 1 / k)) L = Math.min(L, 1.1); } }
      return D[clamp(Math.round(L + (k > .7 ? (bayer(px, py) - .5) * .5 : 0)), 0, 4)];
    });
    if (H > HEAP + FRONT + 24) { const y = HEAP, W = ['#d9cdbd', '#efe6da', '#fffaf2'].map(hex);   // 棉花窩、糧倉、藏起來的點心
      for (let j = 0; j < 3; j++) for (let i = 0; i < 9 - j * 2; i++) G.E(b, k, 112 + (i - 4 + j) * 4.6 + hash(i, j) * 2, y + 93.5 - j * 3.6 - hash(j, i) * 1.6 - Math.abs(i - 4 + j) * -.2, 4.2, 3.2, W[Math.min(2, j + (i % 2))]);
      const n = new Buf(b.w, Math.ceil(30 * k) + 2); for (const [x, y, a] of [[211, 25, .3], [220, 25.5, -.2], [229.5, 25, .5], [239, 25.5, .1], [248.5, 25, -.4], [254, 26, .2], [216, 20.6, -.5], [225, 20, .2], [234.5, 20.4, -.1], [243.5, 20.6, .6], [222, 15.6, .4], [231, 15, -.4], [239, 15.8, .2], [230, 10.6, .1]]) DRAW.seed(n, k, x, y, a, 1.02);
      DRAW.worm(n, k, 350, 27, 0); DRAW.cricket(n, k, 364, 26, 0); b.blit(n.outline(PAL.line), 0, (y + 66) * k); }
    return b;
  },
  /* 玻璃缸的木框、頂上的透氣網，和玻璃的反光 */
  glass(k) {
    const Y = lidY(), W = PAL.wood, b = new Buf(Math.ceil(WORLD_W * k), Math.ceil(HZ * k)), veil = (c, a) => ((c & 0xffffff) | a << 24) >>> 0, net = Y ? 13 : 0, wire = PAL.slate;
    b.paint(k, 0, Y, WORLD_W, HZ, (x, y, px, py) => {
      const v = y - Y, e = Math.min(x, WORLD_W - x), grain = (noise(x * .06, y * 1.3) - .5) * 1.4;
      if (v < 1 / k || (v > 7 && v < 7 + 1 / k)) return PAL.line; if (v < 7) return W[clamp(Math.round((v < 2.4 ? 4 : v < 5 ? 3 : 2) + grain * .7), 1, 4)];
      if (net && v < 7 + net) return ((x % 3.4) < Math.max(.7, 1 / k) || (v % 3.4) < Math.max(.7, 1 / k)) ? wire[(x + v) % 6.8 < 3.4 ? 2 : 1] : veil(PAL.line, 46);
      if (net && v < 11 + net) return v < 7 + net + 1 / k || v > 11 + net - 1 / k ? PAL.line : W[v < 8.6 + net ? 4 : 2];
      if (e < 9) return e > 9 - 1 / k ? PAL.line : W[clamp(Math.round((e < 3 ? 2 : e < 7 ? 3 : 1) + (noise(x * 1.3, y * .06) - .5) * 1.4), 1, 4)];
      const u = ((x + v * .62) % 230 + 230) % 230; return u > 30 && u < 48 ? veil(-1, 30) : u > 53 && u < 58 ? veil(-1, 40) : 0;
    });
    return b;
  },
  /* 放在缸頂上的東西：瓜子罐、一捆牧草、飼料袋 */
  lid(k) {
    const b = new Buf(Math.ceil(WORLD_W * k), Math.ceil(44 * k) + 2), Y = 43, K = PAL.kraft, W = PAL.wood;
    b.paint(k, 48, 10, 76, Y, (x, y) => { const d = Math.abs(x - 62); if (y < 17) return d < 8.5 && y > 12 ? W[y < 13.6 ? 4 : 3] : 0; if (d > 11 - clamp((20 - y) / 3) * 2) return 0; if (x < 54.6 && x > 53 && y > 20) return hex('#ffffff'); return y < 23 + Math.sin(x) ? hex('#dfeeea') : 0; });
    b.paint(k, 51, 22, 73, Y, (x, y) => b.get(Math.floor(x * k), Math.floor(y * k)) ? 0 : PAL.kraft[0]); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) DRAW.seed(b, k, 55.4 + i * 4.6 + (j & 1) * 1.4, 26 + j * 3.9, (hash(i, j) - .5) * 2.4, .62);
    for (let i = 0; i < 46; i++) { const a = (hash(i, 1) - .5) * 5, y = Y - 1.6 - hash(i, 2) * 12; G.L(b, k, 282 + hash(i, 3) * 6, y + a * .3, 322 - hash(i, 5) * 6, y - a * .3, 1, hex(['#a9a858', '#c9c678', '#8f9048', '#dcd894'][i % 4])); } for (const x of [294, 310]) G.L(b, k, x, Y - 15, x, Y - 1, 1.8, hex('#c8503c'));
    b.paint(k, 414, 5, 446, Y, (x, y) => { const d = Math.abs(x - 430); if (d > 14 - (y < 11 ? .8 : 0)) return 0; if (y < 11) return K[(y | 0) % 3 ? 2 : 1]; if (((x - 430) / 9.6) ** 2 + ((y - 27) / 9) ** 2 < 1) return hex('#fff3dc'); return K[x < 419 ? 4 : x > 441 ? 1 : 3]; });
    { const R = hex('#c8503c'), I = hex('#fff3dc'); for (const s of [-1, 1]) G.E(b, k, 430 + s * 4, 23, 2.2, 2.2, R); G.E(b, k, 430, 27.6, 6, 5.2, R); for (const s of [-1, 1]) G.E(b, k, 430 + s * 2.2, 27, .7, .9, I); G.E(b, k, 430, 29.2, .8, .6, I); }
    return b.outline(PAL.line);
  },
    /* 和紙牆：橫直交錯的纖維，上面深一點，字才看得清楚；角落蓋一個倉鼠小印章 */
  wall(k) {
    const b = new Buf(Math.ceil((VW + (WORLD_W - VW) * .55 + 4) * k), Math.ceil(HZ * k) + 1);
    b.paint(k, 0, 0, VW + (WORLD_W - VW) * .55 + 4, HZ + 1, (x, y, px, py) => {
      const L = 1.1 + smooth(y / HZ * 1.25) * 1.5 + (noise(x * .03 + 3, y * .035) - .5) * 2 + (noise(x * 1.1, y * .14) + noise(x * .14, y * 1.1) - 1) * 1.7 + (hash(px >> 1, py) > .95 ? .8 : 0);
      return PAL.wall[clamp(Math.round(L), 0, 4)];
    });
    { const x = (WORLD_W - VW) * .275 + VW / 2 + 62, y = 60 + DY * .84 - 34, R = hex('#b8402f'), I = hex('#e8d3a4'); for (const s of [-1, 1]) G.E(b, k, x + s * 4.6, y - 4.8, 2.6, 2.6, R); G.E(b, k, x, y, 7, 6.2, R); for (const s of [-1, 1]) G.E(b, k, x + s * 2.6, y - .6, .8, 1, I); G.E(b, k, x, y + 1.6, .9, .7, I); }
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
    const up = lidY() > 0;                                                  // 直的螢幕：放在玻璃缸頂上
    if (ph) { const X = Math.round((up ? 88 - this.camX : cx - 88) * k) / k, Y = up ? lidY() - 35 : y - 26, w = 44, h = 34, F = PAL.wood, src = CAM.framed(ph); b.paint(k, X - 1, Y - 1, X + w + 1, Y + h + 1, (u, v) => { const x = u - X, z = v - Y; if (x < 0 || z < 0 || x > w || z > h) return PAL.line; if (x < 2.4 || z < 2.4 || x > w - 2.4 || z > h - 2.4) return F[z < 2.4 ? 4 : z > h - 2.4 ? 1 : 3]; return src ? src.get((x - 2.4) / (w - 4.8) * CW | 0, (z - 2.4) / (h - 4.8) * CH | 0) || PAL.dark : PAL.dark; }); }
    if (sh.length) { const w = 14 + sh.length * 17, X = up ? 142 - this.camX : cx + 62, Y = up ? lidY() - 1 : y + 12; if (!up) { G.L(b, k, X + 6, Y + 3, X + 6, Y + 8, 1.4, PAL.line); G.L(b, k, X + w - 6, Y + 3, X + w - 6, Y + 8, 1.4, PAL.line); b.paint(k, X - 1, Y - 1, X + w + 1, Y + 5, (u, v) => u < X || u > X + w || v < Y || v > Y + 4 ? PAL.line : PAL.wood[v < Y + 1.6 ? 4 : v < Y + 3 ? 3 : 2]); } sh.forEach((g, i) => { const q = new Buf(Math.ceil(26 * k), Math.ceil(30 * k)); DRAW[g](q, k, 13, 28, this.t); b.blit(q.outline(PAL.line), (X + 15.5 + i * 17 - 13) * k, (Y - 28) * k); }); }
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
  /* 水瓶：喝水的時候有氣泡往上冒 */
  bottle(b, k, x) {
    if (x < -20 || x > b.w / k + 20) return; const y = HZ - 64; b.blit(Sprites.get('bottle', k), (x - 15) * k, y * k); const c = hex('#f4ffff');
    if (this.dish > 0) for (let i = 0; i < 3; i++) { const q = (this.t * 1.3 + i * .37) % 1; G.E(b, k, x - 1 + Math.sin(i * 3 + this.t * 5) * 2.5, y + 38 - q * 21, 1.3 - q * .3, 1.2 - q * .3, c); } else if (this.t % 9 < .5) G.E(b, k, x + 1, y + 36 - (this.t % 9) * 40, 1.1, 1, c);
    if (this.dish > .1) G.E(b, k, x - 4.6, y + 62.5 + (this.t * 2 % 1) * 1.4, 1.2, 1.5, PAL.water[2]);
  }
  /* 插在木屑裡的：小米穗、乾燥花、蘋果枝。全部是倉鼠咬了也沒事的 */
  plants(b, k, x, y, set, sw) {
    const kind = LOOK.plant, H = Math.max(...set.map(s => s[1])), q = new Buf(Math.ceil(90 * k), Math.ceil((H + 14) * k)), Y = H + 12, T = PAL.leaf;
    set.forEach(([dx, h, lean], n) => {
      const at = t => [45 + dx * 1.25 + (lean * 26 + sw * 2.4) * t * t, Y - h * (kind ? 1 : 1.04) * (t - .13 * Math.max(0, t - .55) ** 2 * 6)], line = (a, z, w, c) => { let p = at(a); for (let i = 1; i <= 9; i++) { const r = at(lerp(a, z, i / 9)); G.L(q, k, ...p, ...r, w, c); p = r; } };
      if (!kind) { line(0, .62, 1.5, hex(n % 2 ? '#a89a4e' : '#8f9448')); for (const s of [-1, 1]) { const p = at(.2 + n * .06); G.P(q, k, [p, [p[0] + s * 6, p[1] - 9], [p[0] + s * 11, p[1] - 10 + sw]], 1.7, T[s > 0 ? 3 : 2]); } for (let i = 0; i <= 26; i++) { const t = i / 26, p = at(.52 + t * .5), r = 3.7 * Math.sin(Math.PI * (.12 + t * .8)) ** .7; for (const s of [-1, 1]) G.E(q, k, p[0] + s * r * .55 + (hash(i, n) - .5) * 1.4, p[1], r * .62, 1.7, hex(['#b98432', '#d6a243', '#efc566', '#f9dd92'][(s > 0 ? 0 : 1) + (hash(i * 3 + n, s) * 2.6 | 0)])); } }
      else if (kind === 'cactus') { line(0, .96, 1.3, hex(n % 2 ? '#8a8f52' : '#6f7d48')); const p = at(1), lav = n % 2; if (lav) for (let i = 0; i < 9; i++) { const u = at(.66 + i * .042); for (const s of [-1, 1]) G.E(q, k, u[0] + s * (2.4 - i * .18), u[1], 1.9, 1.5, hex(['#7d68b0', '#9f8ad0', '#c3b2ea'][(i + (s > 0 ? 1 : 0)) % 3])); } else { const C = [['#e58a9a', '#f6b4bc'], ['#f2e4cc', '#fffaf0']][n / 2 & 1].map(hex); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; G.E(q, k, p[0] + Math.cos(a) * 5, p[1] + Math.sin(a) * 4.2, 2.6, 2.3, C[i % 2]); } G.E(q, k, p[0], p[1], 3, 2.6, hex('#e0a63c')); } for (const t of [.3, .46]) { const u = at(t), s = t < .4 ? 1 : -1; G.P(q, k, [u, [u[0] + s * 5, u[1] - 5]], 1.8, hex('#9aa365')); } }
      else { line(0, .96, 3.2 - n * .4, hex('#8a5a3c')); line(0, .9, 1, hex('#b98660')); for (let i = 0; i < 4; i++) { const u = at(.4 + i * .18), s = (i + n) % 2 ? 1 : -1; G.L(q, k, u[0], u[1], u[0] + s * 6, u[1] - 5, 1.4, hex('#8a5a3c')); G.E(q, k, u[0] + s * 8.4, u[1] - 7, 4.2, 2.6, T[2 + (i % 2)]); G.L(q, k, u[0] + s * 5.6, u[1] - 6.4, u[0] + s * 11, u[1] - 7.6, .7, T[4]); if ((i + n) % 3 === 1) { G.E(q, k, u[0] - s * 4, u[1] + 3.4, 3.2, 3, hex('#d8483a')); G.E(q, k, u[0] - s * 4 - 1, u[1] + 2.4, 1, .9, hex('#ffb3a0')); } } }
    });
    b.blit(q.outline(PAL.line), (x - 45) * k, (y - Y) * k);
  }
  /* 畫一整幀。ents = [{z, draw(b,k,camX)}]，依 z 排序 */
  render(b, k, cam, hour, season, ents) {
    const sky = skyAt(hour); if (['cloud', 'rain', 'storm', 'snow', 'fog'].includes(this.real)) { const q = this.real === 'cloud' ? .4 : .62, g = this.real === 'snow' || this.real === 'fog' ? '#b9c3cf' : '#7f90a6'; sky.top = mix(sky.top, mix(sky.top, hex(g), .8), q); sky.bot = mix(sky.bot, mix(sky.bot, hex(g), .8), q); }
    const cx = Math.round(cam * k) / k, T = (n, x, y) => b.blit(Sprites.get(n, k), (x - cx) * k, y * k), pw = Math.round(cam * .55 * k) / k, SW = this.sway + (this.leafHit > 0 ? Math.sin(this.t * 22) * this.leafHit * 3 : 0);
    this.camX = cx; b.blit(Sprites.get('wall', k), -pw * k, 0);
    this.window(b, k, (WORLD_W - VW) * .275 + VW / 2 - 6 - pw, 60 + DY * .84, hour, season, sky);
    const wx = (WORLD_W - VW) * .275 + VW / 2 - 6 - pw, FT = this.fest && FETE.DO[this.fest], fo = x => x - cx, fg = HZ + 10; if (FT) FT.wall(b, k, wx, 60 + DY * .84, this.t, LOOK.wall && 60 + DY * .84 <= 128);
    if (DY > 0) G.L(b, k, LAMP.x - cx, 0, LAMP.x - cx, DY + 2, 1.6, PAL.line); T('lamp', LAMP.x - 28, DY);   // 房間的吊燈，隔著玻璃
    const top = lidY(); if (!this.bare) { if (top) T('lid', 0, top - 42); T('glass', 0, 0); } this.wallThings(b, k, wx);
    b.blit(Sprites.get('floor', k), -cx * k, (HZ - HEAP) * k); if (!this.bare) this.bottle(b, k, SPOT.bottle.x - cx);
    for (const p of this.prints) { const X = Math.floor((p.x - cx) * k), Y = Math.floor(p.y * k), c = b.get(X, Y); if (c && Y > HZ * k) { b.set(X, Y, mix(c, PAL.sand[0], .75)); if (k > .7) b.set(X + 1, Y, mix(b.get(X + 1, Y) || c, PAL.sand[0], .75)); } }
    this.plants(b, k, 20 - cx, 142 + DY, [[-9, 62, -.35, 4, 2], [6, 78, .1, 4.5, 2], [-2, 50, -.05, 4.5, 3], [13, 46, .5, 4, 3]], SW);
    this.plants(b, k, 306 - cx, 141 + DY, [[-10, 44, -.45, 3.6, 2], [0, 66, .05, 4.2, 2], [10, 52, .4, 3.8, 3], [-4, 34, -.2, 4, 3]], SW);
    this.plants(b, k, 462 - cx, 146 + DY, [[-10, 70, -.3, 4.2, 2], [2, 88, .05, 4.6, 2], [8, 56, .25, 4.4, 3], [-4, 44, -.35, 4, 3]], SW);
    if (FT) FT.floor(b, k, fo, fg, this.t); T('driftwood', 222, 111 + DY); if (this.log) FARM.onLog(b, k, cx, this.log, this.t);
    T('rock', SPOT.rock.x - 45, groundLine(14) - 76); this.spin(b, k, SPOT.rock.x - cx, groundLine(14) - WHEEL.up); T('tube', 300, 132 + DY); T('bath', SPOT.bath.x - 35, groundLine(SPOT.bath.z) - 17);
    const caveAt = n => T(n, SPOT.cave.x - 66, 76 + DY);
    caveAt('caveIn'); caveAt('cave'); if (FT?.snow) { b.blit(FETE.snow('cave', k), (SPOT.cave.x - 66 - cx) * k, (76 + DY) * k); }
    T('pebbles', 128, 136 + DY); FT?.front?.(b, k, fo, fg, this.t);
    /* 雜物先畫，活的後畫：倉鼠永遠不會被手毬、飯碗、蛋殼壓住 */
    const list = ents.concat(this.noDish ? [] : { z: SPOT.dish.z - 2, draw: () => { T('dish', SPOT.dish.x - 27, groundLine(SPOT.dish.z) - 15); } });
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
