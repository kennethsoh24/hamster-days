/* farm.js — 花槽裡的向日葵（瓜子就是零用錢），和出門的行李。
   花照真實時間慢慢長，路過順手收下就好；拿來換便當、護身符和道具。牠帶著什麼，就會走不一樣的路、遇到不一樣的朋友。 */
'use strict';
/* v 值幾顆瓜子、w 多容易長；c 花瓣（暗、中、亮）m 花心；z 大小 h 高度 n 幾瓣 g 發光 */
const SHROOM = {
  rice: { v: 1, w: 30, c: '#e09a24 #ffc83c #ffe68a', m: '#4a2c20 #7a4a30', z: .86 },
  brown: { v: 1, w: 26, c: '#c9661e #f0923a #ffbe74', m: '#3a221c #6a3a26', h: 1.12 },
  spot: { v: 1, w: 14, c: '#a83224 #d9563a #f69068', m: '#2e1a18 #5a2e22' },
  drop: { v: 1, w: 14, c: '#d8c48a #fff2c4 #ffffff', m: '#6a7a34 #a4b44c', n: 13 },
  moon: { v: 1, w: 13, c: '#7a6ab8 #a898e8 #e4dcff', m: '#3a2c5a #6a58a0', g: 1 },
  berry: { v: 1, w: 9, c: '#c85a7a #f08aa4 #ffc4d0', m: '#5a2a34 #8a4a50', h: .84 },
  fat: { v: 3, w: 4, c: '#d88a1c #ffc030 #ffe27a', m: '#3e2418 #70432a', z: 1.4, n: 16 },
  gold: { v: 5, w: 1.4, c: '#e0a020 #ffe25a #fffbd0', m: '#a86a14 #e0a83a', z: 1.12, g: 1 }
};
const BAG = {
  f: { n: '便當', o: { worm: ['紅蘿蔔便當', '力氣變多，多逛一個地方', 3], seed: ['瓜子糰子', '愛啃東西的都會來', 4], crumb: ['麵包屑', '會飛的和會搬的都愛', 4], fish: ['小魚乾', '尾巴長的都聞得到', 5], jelly: ['露水果凍', '喜歡水和花蜜的最愛', 5] } },
  c: { n: '護身符', o: { clover: ['四葉草護身符', '一定會帶東西回來', 8], bell: ['鈴鐺護身符', '走到哪裡都有朋友', 8] } },
  t: { n: '道具', keep: 1, o: { leaf: ['荷葉傘', '專挑有水有草的地方', 12], scarf: ['小圍巾', '敢走到更遠的菇菇森林', 15], lantern: ['小提燈', '天黑以後才出門', 18], film: ['備用底片', '多拍幾張牠眼裡的世界', 20] } }
};
const FARM = (() => {
  const MIN = 6e4, H = 60 * MIN, C = hex, ramps = {};
  /* 花槽裡的九個位置：後排四朵、前排五朵 */
  const TANK = [[240, 139], [254, 139], [268, 139], [282, 139], [296, 139], [247, 137], [261, 137], [275, 137], [289, 137]];
  const fresh = now => ({ s: [['rice', 1], ['spot', 3], ['brown', 4], ['berry', 6], ['rice', 8]].map(([k, i]) => ({ k, i, t: now - 3 * H, g: H })), last: now, n: 6 });
  const grown = (m, now) => clamp((now - m.t) / m.g), ripe = (m, now = Date.now()) => now >= m.t + m.g, count = (s, now = Date.now()) => s.farm.s.filter(m => ripe(m, now)).length;
  /* 把離開的時間補上：半小時左右冒一朵，長滿九朵就等你來 */
  function tick(s, now = Date.now()) {
    const F = s.farm; if (F.last > now) F.last = now; for (let i = 0; i < 60; i++) { const t = F.last + 30 * MIN * (.7 + hash(F.last / 1e4 | 0, 3) * .6); if (t > now) break; const free = TANK.map((_, i) => i).filter(i => !F.s.some(m => m.i === i)); if (!free.length) { F.last = now; break; } F.last = t; const ks = Object.keys(SHROOM); let r = Math.random() * ks.reduce((a, k) => a + SHROOM[k].w, 0); F.s.push({ k: ks.find(k => (r -= SHROOM[k].w) < 0) || 'rice', i: pick(free), t, g: (20 + Math.random() * 50) * MIN | 0 }); }
  }
  /* 收下所有長好的。回傳收了哪些 */
  function reap(s, now = Date.now()) { const F = s.farm, a = F.s.filter(m => ripe(m, now)); if (!a.length) return a; if (F.s.length === TANK.length) F.last = now; F.s = F.s.filter(m => !ripe(m, now)); a.forEach(m => F.n += SHROOM[m.k].v); return a; }

  /* 畫一朵向日葵。g 長大多少 0–1：先冒芽、再結花苞、最後打開；o = { dry, face, t, wild, lean } */
  const col = k => ramps[k] || (ramps[k] = { c: SHROOM[k].c.split(' ').map(C), m: SHROOM[k].m.split(' ').map(C) });
  function draw(q, k, x, y, id, g = 1, o = {}) {
    const S = SHROOM[id], R = col(id), z = (S.z || 1) * lerp(.55, 1, g), t = o.t || 0, gl = c => S.g && !o.dry ? glow(c) : c, dr = c => o.dry ? mix(c, C('#8a7a68'), .6) : c, P3 = R.c.map(c => gl(dr(c))), M = R.m.map(dr), T = PAL.leaf.map(dr), H = 15 * (S.h || 1) * lerp(.2, 1, g) * Math.sqrt(S.z || 1), sw = (o.lean || 0) * 3 + Math.sin(t * (o.wild ? 9 : 1.3) + x) * (o.wild ? 2 : .7), hx = x + sw * g, hy = y - H;
    if (!o.cut) { G.P(q, k, [[x, y], [x + sw * .3, y - H * .5], [hx, hy]], 1.7 * z, T[1]); if (g > .12) for (const s of [-1, 1]) { const ly = y - H * (s > 0 ? .3 : .46), l = (g < .4 ? 3 : 4.6) * z; G.P(q, k, [[x + sw * .25, ly], [x + s * l * .6, ly - 2 * z], [x + s * l, ly - 1.4 * z]], 2.3 * z, T[s > 0 ? 3 : 2]); } }
    if (g < .4) return void (g > .2 && G.E(q, k, hx, hy, 1.8, 2.2, T[2]));
    if (g < .75) { G.E(q, k, hx, hy - 1.4, 3 * z, 3.6 * z, P3[1]); G.E(q, k, hx, hy, 3.3 * z, 2.8 * z, T[2]); return; }
    const op = clamp((g - .75) / .25, .55, 1), rc = 4.5 * z, rp = rc + 4.2 * z * op, n = S.n || 11, cy = hy - 1.5 * z, a0 = Math.sin(t * .8 + x) * .06;
    q.paint(k, hx - rp - 2, cy - rp - 2, hx + rp + 2, cy + rp + 2, (u, v, i, j) => { const dx = u - hx, dy = v - cy, d = Math.hypot(dx, dy); if (d < rc) return d > rc - 1.1 * z ? M[0] : k * z > .8 && (i + j) % 2 ? M[0] : M[1]; const f = Math.abs((((Math.atan2(dy, dx) + a0) / TAU * n) % 1 + 1) % 1 - .5) * 2, m = lerp(rp, rc + 1.4 * z, f * f); if (d > m) return 0; return f > .78 ? P3[0] : dy < -d * .2 ? P3[2] : P3[1]; });
    if (g >= 1 && o.face !== false && k * z > .7) { const D = o.dry ? C('#5a4a40') : hex('#1e1014'), bl = (t + x) % 5 < .15; G.E(q, k, hx, cy + .3, rc - 1.1, rc - 1.1, M[1]); for (const s of [-1, 1]) if (o.dry || o.wild) { G.L(q, k, hx + s * 1.9 - .8, cy + .4, hx + s * 1.9, cy - .5, .8, D); G.L(q, k, hx + s * 1.9, cy - .5, hx + s * 1.9 + .8, cy + .4, .8, D); } else G.E(q, k, hx + s * 1.9, cy - .1, .95, bl ? .4 : 1.35, D); if (!o.dry) for (const s of [-1, 1]) G.E(q, k, hx + s * 2.9, cy + 1.8, .8, .6, C('#f08a80')); }
  }
  /* 花槽：小小的，但真的是現在長著的那幾朵 */
  function onLog(b, k, cx, F, t) { const now = Date.now(), q = new Buf(b.w, b.h); for (const m of [...F.s].sort((a, c) => TANK[a.i][1] - TANK[c.i][1])) { const [x, y] = TANK[m.i]; if (x - cx > -14 && x - cx < b.w / k + 14) draw(q, k, x - cx, y + DY, m.k, grown(m, now), { t, face: false }); } q.outline(PAL.line); b.blit(q, 0, 0); }

  const icon = k => { const b = new Buf(26, 28); draw(b, 1, 13, 25, k, 1, { t: 1 }); return b.outline(PAL.line); };
  return { TANK, fresh, tick, reap, count, ripe, draw, onLog, icon };
})();

/* 行李的小圖 */
const PACK = {
  worm(q, x, y) { q.rect(x - 9, y - 10, 18, 10, hex('#a83224')); q.rect(x - 7, y - 9, 14, 7, hex('#fff8ea')); DRAW.worm(q, .7, x / .7, (y - 3) / .7, 0); q.rect(x - 9, y - 2, 18, 2, hex('#7a2018')); }, seed(q, x, y) { for (const [a, b] of [[-5, -4], [5, -4], [0, -11]]) { G.E(q, 1, x + a, y + b, 5, 5, hex('#e8d0a0')); G.E(q, 1, x + a - 1, y + b - 1, 3, 3, hex('#fff4d8')); q.rect(x + a + 1, y + b, 1, 2, hex('#4a4048')); } G.L(q, 1, x, y, x, y - 16, 1, hex('#8a5a3c')); },
  crumb(q, x, y) { q.paint(1, x - 9, y - 15, x + 9, y, (u, v) => { const d = v - y, w = d < -8 ? 9 : 7.6; return Math.abs(u - x) > w || (d < -12 && Math.abs(u - x) > 7) ? 0 : Math.abs(u - x) > w - 1.6 || d < -13 || d > -1.6 ? hex('#b8743a') : hex('#f8dca4'); }); }, fish(q, x, y) { q.paint(1, x - 11, y - 12, x + 11, y, (u, v) => { const d = (v - y + 6) / 4.6, e = ((u - x + 2) / 8) ** 2 + d * d; return e < 1 ? d < 0 ? hex('#7a90a8') : hex('#d8e4ec') : u > x + 5 && Math.abs(v - y + 6) < (u - x - 4) * .9 ? hex('#7a90a8') : 0; }); q.rect(x - 7, y - 8, 1, 1, PAL.line); },
  jelly(q, x, y) { q.paint(1, x - 8, y - 12, x + 8, y, (u, v) => { const d = y - v; return Math.abs(u - x) > 7.4 - d * .18 || d > 11.4 ? 0 : d > 9 ? hex('#d8f8e0') : u < x - 3 ? hex('#b8f0d0') : hex('#6ac8a0'); }); G.E(q, 1, x + 1, y - 5, 2, 2, hex('#e0503c')); },
  clover(q, x, y) { q.rect(x - 7, y - 15, 14, 15, hex('#f0c04a')); q.rect(x - 7, y - 15, 14, 2, hex('#c98f34')); G.E(q, 1, x, y - 6.5, 5.4, 5.4, hex('#fff6dc')); for (const [a, b] of [[-2, -8.5], [2, -8.5], [-2, -4.5], [2, -4.5]]) G.E(q, 1, x + a, y + b, 1.7, 1.7, PAL.leaf[2]); q.rect(x, y - 7, 1, 1, PAL.leaf[0]); G.L(q, 1, x, y - 15, x, y - 19, 1, hex('#e0503c')); }, bell(q, x, y) { q.rect(x - 7, y - 15, 14, 15, hex('#e86a5a')); q.rect(x - 7, y - 15, 14, 2, hex('#a83224')); G.E(q, 1, x, y - 7, 4, 4, hex('#ffd45e')); q.rect(x - 3, y - 6, 6, 1, hex('#8a5a1c')); q.rect(x, y - 5, 1, 2, hex('#8a5a1c')); G.L(q, 1, x, y - 15, x, y - 19, 1, hex('#f0c04a')); },
  leaf(q, x, y) { G.L(q, 1, x + 1, y, x, y - 12, 1.4, PAL.leaf[1]); q.paint(1, x - 11, y - 18, x + 11, y - 8, (u, v) => { const e = ((u - x) / 11) ** 2 + ((v - y + 10) / 7.6) ** 2; return e > 1 || v > y - 9 ? 0 : Math.abs(u - x) % 5 < 1 ? PAL.leaf[1] : PAL.leaf[3]; }); }, scarf(q, x, y) { q.rect(x - 9, y - 15, 18, 6, hex('#d9402f')); q.rect(x - 9, y - 15, 18, 2, hex('#f27a60')); q.rect(x + 2, y - 10, 5, 10, hex('#d9402f')); q.rect(x + 2, y - 4, 5, 2, hex('#fff3dc')); },
  lantern(q, x, y) { G.L(q, 1, x - 4, y - 18, x + 4, y - 18, 1, PAL.line); q.rect(x - 5, y - 16, 10, 2, PAL.line); G.E(q, 1, x, y - 8, 7, 7, hex('#f08a3a')); G.E(q, 1, x - 1, y - 8, 4, 6, hex('#ffe08a')); q.rect(x - 5, y - 2, 10, 2, PAL.line); }, film(q, x, y) { q.rect(x - 8, y - 13, 12, 13, hex('#3a3644')); q.rect(x - 8, y - 10, 12, 6, hex('#f6b03c')); q.rect(x - 4, y - 16, 4, 3, hex('#8a8698')); q.rect(x + 4, y - 11, 6, 9, hex('#6a4a3c')); q.rect(x + 6, y - 9, 3, 2, hex('#f0dcc0')); q.rect(x + 6, y - 5, 3, 2, hex('#f0dcc0')); },
  icon(k) { const b = new Buf(26, 24); PACK[k](b, 13, 22); return b.outline(PAL.line); }
};
