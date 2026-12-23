/* trip.js — 寵物 cam：倉鼠趁你不在偷溜出門，胸前掛著一台小相機。
   八個地方、六個朋友、八件紀念品。照片全部用程式即時畫，同一張照片永遠畫得出同一個樣子。
   行程由日期和倉鼠的生日決定，所以遊戲關著的時候，主畫面小工具也知道牠現在在哪裡。 */
'use strict';
const CW = 160, CH = 120, GY = 97;                                      // 照片大小、腳踩的高度（像素）
const CAM = (() => {
  const C = (() => { const m = {}; return s => m[s] || (m[s] = hex(s)); })(), R = s => { const k = '~' + s; return R[k] || (R[k] = ramp(s)); };
  const step = (r, v, x, y, d = .9) => r[clamp(Math.round(v * (r.length - 1) + (bayer(x, y) - .5) * d), 0, r.length - 1)];
  /* 鏡頭：同一個場景可以推近重畫，不是把格子放大。(x, y) = 左上角、z = 倍率 */
  class Lens extends Buf {
    constructor(x, y, z) { super(CW, CH); this.x = x; this.y = y; this.z = z; }
    twin() { return new Lens(this.x, this.y, this.z); }
    paint(k, x0, y0, x1, y1, fn) { const { x: X, y: Y, z, w, h, d } = this, a = Math.max(0, Math.floor((x0 * k - X) * z)), b = Math.min(w, Math.ceil((x1 * k - X) * z)), c = Math.max(0, Math.floor((y0 * k - Y) * z)), e = Math.min(h, Math.ceil((y1 * k - Y) * z)); for (let y = c; y < e; y++) for (let x = a; x < b; x++) { const v = fn(((x + .5) / z + X) / k, ((y + .5) / z + Y) / k, x, y); if (v) d[y * w + x] = v; } }
    rect(x, y, w, h, c) { const a = Math.round((x - this.x) * this.z), b = Math.round((y - this.y) * this.z), e = Math.max(a + 1, Math.round((x + w - this.x) * this.z)), f = Math.max(b + 1, Math.round((y + h - this.y) * this.z)); for (let j = Math.max(0, b); j < Math.min(this.h, f); j++) for (let i = Math.max(0, a); i < Math.min(this.w, e); i++) this.d[j * this.w + i] = c; }
    set(x, y, c) { this.rect(Math.floor(x), Math.floor(y), 1, 1, c); }
    get(x, y) { return super.get((x - this.x + .5) * this.z | 0, (y - this.y + .5) * this.z | 0); }
  }
  const obj = (b, fn) => { const q = b.twin ? b.twin() : new Buf(CW, CH); fn(q); q.outline(PAL.line); b.blit(q, 0, 0); };
  const fill = (b, x0, y0, x1, y1, fn) => b.paint(1, x0, y0, x1, y1, fn);
  const E = (b, x, y, rx, ry, c) => G.E(b, 1, x, y, rx, ry, c), L = (b, x0, y0, x1, y1, w, c) => G.L(b, 1, x0, y0, x1, y1, w, c);
  /* 球面打光的橢圓 */
  const ball = (b, x, y, rx, ry, r, o = {}) => fill(b, x - rx, y - ry, x + rx, y + ry, (u, v, i, j) => { const dx = (u - x) / rx, dy = (v - y) / ry, q = 1 - dx * dx - dy * dy; if (q < 0) return 0; return step(r, clamp(.5 - dx * .3 - dy * .42 + Math.sqrt(q) * .22 + (o.n ? (noise(u * o.n, v * o.n) - .5) * .5 : 0)), i, j, o.d); });
  /* 直立的圓柱（杯子、鍋子） */
  const tube = (b, x, y0, y1, w0, w1, r) => fill(b, x - Math.max(w0, w1), y0, x + Math.max(w0, w1), y1, (u, v, i, j) => { const w = lerp(w0, w1, (v - y0) / (y1 - y0)), q = (u - x) / w; return Math.abs(q) > 1 ? 0 : step(r, .78 - (q + .35) ** 2 * .62, i, j); });
  const wood = (b, y0, r, sc = 1) => fill(b, 0, y0, CW, CH, (x, y, i, j) => { const d = (y - y0) / (CH - y0), g = noise(x * .035 * sc + 9, y * .5 / (1 + d)); return y < y0 + 1.4 ? r[4] : step(r, .62 + (g - .5) * .75 - (Math.abs((g * 7) % 1 - .5) < .07 ? .25 : 0), i, j, .5); });
  const isNight = h => h < 5.4 || h > 19.2;
  function sky(b, h, y1, seed = 1) {
    const s = skyAt(h), n = isNight(h);
    fill(b, 0, 0, CW, y1, (x, y, i, j) => { if (n && hash(i * 3 + seed, j * 7) > .991) return glow(C('#dfe4ff')); const cl = noise(x * .035 + seed, y * .11 + 20); if (cl > .66 && y > 8) return glow(mix(s.bot, C('#ffffff'), n ? .1 : .5)); return glow(mix(s.top, s.bot, clamp(Math.round((y / y1 + (bayer(i, j) - .5) * .13) * 8) / 8))); });
    if (n) { for (let y = -9; y < 10; y++) for (let x = -9; x < 10; x++) if (x * x + y * y < 72 && (x - 4) ** 2 + (y + 2) ** 2 > 50) b.set(124 + x, 20 + y, glow(C('#fff3c8'))); }
    else E(b, 124, lerp(18, 40, clamp(Math.abs(h - 12.5) / 6)), 8, 8, glow(C(h > 16.5 || h < 7 ? '#ffd9a0' : '#fff6cf')));
  }
  function city(b, h, y1, seed, tall = 1) { const n = isNight(h) || h > 18, s = skyAt(h);[[.5, 9], [.78, 15]].forEach(([q, w], l) => { const c = glow(mix(s.bot, C('#3b3a56'), q)); for (let i = 0; i < CW / w + 1; i++) { const x = i * w - 3, H = (12 + hash(i + l * 40, seed) * 26) * tall * (l ? .75 : 1.1), t = y1 - H; b.rect(x, t, w - (hash(i, l) > .6 ? 1 : 0), H + 1, c); if (hash(i, l + 9) > .7) b.rect(x + 3, t - 5, 1, 5, c); for (let v = t + 3; v < y1 - 2; v += 4) for (let u = x + 2; u < x + w - 2; u += 3) if (hash(u * 7 + l, v | 0) > (n ? .5 : .82)) b.rect(u, v, 1, 2, glow(n ? C('#ffd98a') : mix(c, C('#ffffff'), .22))); } }); }
  const steam = (b, x, y, t, n = 3) => { for (let i = 0; i < n; i++) for (let j = 0; j < 22; j += 1) { const a = Math.sin(j * .28 - t * 2.2 + i * 2) * 2.6, q = j / 22; if (hash(i * 9 + j, (t * 3 | 0)) > q * .8) { const X = x + (i - (n - 1) / 2) * 7 + a, Y = y - j, c = b.get(X, Y); if (c) { b.set(X, Y, mix(c, C('#fff8ec'), .6 * (1 - q))); b.set(X + 1, Y, mix(b.get(X + 1, Y) || c, C('#fff8ec'), .45 * (1 - q))); } } } };
  const shade = (b, x, y, r) => { for (let j = Math.floor(y - r * .26); j <= y + r * .26; j++) for (let i = Math.floor(x - r); i <= x + r; i++) { const c = b.get(i, j); if (c && ((i + .5 - x) / r) ** 2 + ((j + .5 - y) / (r * .26)) ** 2 < 1) b.set(i, j, mix(c, C('#2a1420'), .34)); } };

  /* ---------- 地方。draw(b, h 時刻, t 秒)；lights = 夜裡的燈 [x, y, 半徑, 強度, r, g, b] ---------- */
  const PLACE = {
    desk: {
      n: '書桌', near: 1, dark: .62, lights: h => [[116, 30, 74, isNight(h) ? .95 : .25, 1, .8, .5]],
      draw(b, h, t) {
        const w = R('#6f4a4c #855a58 #9a6c64 #ad7f72 #bd9181'); fill(b, 0, 0, CW, 78, (x, y, i, j) => step(w, .75 - y / 130 + (noise(x * .05, y * .06) - .5) * .3, i, j, .8));
        obj(b, q => { q.rect(8, 10, 40, 32, C('#fff1d8')); q.rect(8, 10, 40, 6, C('#d9573a')); for (let i = 0; i < 24; i++) q.rect(12 + i % 6 * 6, 20 + (i / 6 | 0) * 5, 3, 2, i === 15 ? C('#d9573a') : C('#c9a98c')); });   // 月曆
        obj(b, q => { [['#2f6f7e #3f8a97 #5aa6ac', 0, 66, 58, 12], ['#a8402f #c9552f #e07a4a', 5, 53, 47, 13], ['#c98f34 #e0ad4a #f3cb70', -4, 42, 50, 11]].forEach(([r, x, y, w, hh]) => { const c = R(r); q.rect(x, y, w, hh, c[1]); q.rect(x, y, w, 2, c[2]); q.rect(x, y + hh - 2, w, 2, c[0]); q.rect(x + w - 4, y + 2, 3, hh - 4, C('#fff3dc')); q.rect(x + 12, y + 3, 14, hh - 6, c[2]); }); });
        obj(b, q => { L(q, 146, 78, 152, 40, 3, C('#5d6b78')); L(q, 152, 40, 122, 18, 3, C('#8493a0')); fill(q, 98, 12, 134, 34, (x, y) => { const a = (y - 12) / 20, m = 121 - a * 6; return Math.abs(x - m) < 5 + a * 13 && y < 33 ? C(x < m - 4 ? '#f0c04a' : '#d99a2f') : 0; }); }); E(b, 115, 33, 14, 2.4, glow(C('#fff3b8')));
        wood(b, 78, R('#7a4a2e #96603a #b0794a #c68f5a #dcae76'));
        obj(b, q => { fill(q, 84, 44, 104, 66, (x, y) => { const d = Math.hypot(x - 90, (y - 57) * 1.05); return d < 12 && d > 7 ? C('#d6e4e4') : 0; }); tube(q, 110, 38, 84, 19, 17, R('#8fb0b4 #b4ccce #d6e4e4 #eef6f2')); E(q, 110, 39, 19, 4.5, C('#f8fdf8')); E(q, 110, 39.6, 16, 3.2, C('#5b2f1e')); q.rect(97, 58, 26, 5, C('#d9573a')); }); steam(b, 110, 36, t);
        obj(b, q => { L(q, 4, 109, 92, 114, 7, C('#e8a92f')); L(q, 4, 107, 92, 112, 2, C('#ffd76a')); L(q, 92, 114, 101, 114.6, 5, C('#f0d3a4')); L(q, 101, 114.6, 106, 115, 2, C('#3a2a2c')); L(q, 0, 108.6, 5, 109, 7, C('#ef8d86')); });
      }
    },
    kitchen: {
      n: '廚房', near: 1, dark: .6, lights: h => [[80, -6, 118, isNight(h) ? .72 : .12, 1, .86, .62]],
      draw(b, h, t) {
        const T = R('#8fb6ae #a6c9bf #bcd8cd #d0e6da'); fill(b, 0, 0, CW, 74, (x, y, i, j) => { const u = x % 20, v = y % 20; return u < 1 || v < 1 ? C('#7ea49e') : u < 2.2 || v < 2.2 ? C('#e4f2e8') : hash(x / 20 | 0, (y / 20 | 0) + 5) > .86 ? step(R('#d98a5e #e6a273 #f0b98c'), .5, i, j) : step(T, .55 + (hash(x / 20 | 0, y / 20 | 0) - .5) * .5, i, j, .4); });
        obj(b, q => { q.rect(6, 0, 3, 14, C('#8a7a70')); E(q, 7, 24, 11, 11, C('#4a4a56')); E(q, 5, 22, 7, 7, C('#6a6a78')); q.rect(30, 0, 3, 12, C('#8a7a70')); q.rect(24, 12, 14, 22, C('#c98f4a')); q.rect(24, 12, 3, 22, C('#e0ad6a')); });
        obj(b, q => { fill(q, 116, 24, 160, 76, (x, y, i, j) => { const e = ((x - 140) / 24) ** 4 + ((y - 52) / 26) ** 4; return e > 1 ? 0 : step(R('#b9aaa6 #d6cac4 #ece4dc #fffaf2'), .8 - (x - 126) / 60, i, j, .6); }); q.rect(118, 43, 44, 2, C('#a8968f')); q.rect(128, 53, 22, 14, C('#5b5560')); q.rect(131, 56, 10, 5, glow(C(((t * 1.2) | 0) % 2 ? '#ffb35a' : '#ff9a3a'))); E(q, 145, 62, 2, 2, C('#e85a4a')); E(q, 140, 25, 5, 3, C('#8a7a78')); }); steam(b, 140, 22, t, 2);
        fill(b, 0, 74, CW, CH, (x, y, i, j) => y < 76 ? C('#fff8ea') : hash(i, j + 3) > .94 ? C('#c4b2a2') : step(R('#cbb8a6 #dccbb8 #ebdccb #f6ecdc'), .62 + (noise(x * .06, y * .15) - .5) * .7, i, j, .5));
        obj(b, q => { E(q, 48, 84, 34, 8, C('#dfe9f2')); E(q, 48, 82.6, 31, 6.4, C('#fbffff')); E(q, 48, 83.4, 23, 4.4, C('#d3e0ea')); });
        const berry = (x, y, s, f) => obj(b, q => { fill(q, x - 16 * s, y - 20 * s, x + 16 * s, y + 14 * s, (u, v, i, j) => { const dx = (u - x) / s, dy = (v - y) / s, w = dy < -4 ? 13 : 13 * Math.sqrt(clamp(1 - ((dy + 4) / 17) ** 2)); if (dy < -11 || Math.abs(dx) > w - (dy < -4 ? ((dy + 4) / 7) ** 2 * 6 : 0)) return 0; if (Math.abs((dx + (((dy + 30) / 5 | 0) % 2) * 3 + 30) % 6 - 3) < .7 && (dy + 30) % 5 < 1.7) return C('#ffd98a'); return step(R('#8f1f2a #c22f35 #e0483f #f47a62'), .62 - dx * .03 - dy * .02, i, j, .5); }); for (const a of [-1, -.45, .1, .6, 1.1]) L(q, x, y - 11 * s, x + a * 11 * s, y - (14 - Math.abs(a) * 5) * s, 3, PAL.leaf[a > 0 ? 2 : 3]); L(q, x, y - 12 * s, x + 2, y - 19 * s, 2, PAL.leaf[1]); }); berry(37, 71, .95); berry(62, 75, .72);
        obj(b, q => { L(q, 88, 0, 88, 26, 5, C('#aab6c0')); L(q, 87, 0, 87, 26, 1, C('#e6eef4')); q.rect(85, 26, 7, 4, C('#7d8a96')); }); const d = (t * .8) % 1; E(b, 88.5, 32 + d * d * 44, 1.2, 1.8, C('#7fc3d6')); if (d > .85 || d < .1) E(b, 88.5, 78, 6, 1.4, C('#a7d8e2'));
      }
    },
    living: {
      n: '客廳', near: 1, dark: .62, lights: h => isNight(h) ? [[20, 38, 92, .75, .6, .8, 1.1], [150, 20, 60, .5, 1, .7, .4]] : [[80, 0, 90, .1, 1, .9, .7]],
      draw(b, h, t) {
        fill(b, 0, 0, CW, 80, (x, y, i, j) => y > 73 ? C(y > 78.5 ? '#6a4a3c' : '#e6d2bc') : step(R('#7d6a5e #96806e #ae9780 #c4ad92'), .8 - y / 110 + (x % 16 < 8 ? .06 : 0), i, j, .7));
        const f = (t * 1.5 | 0) % 3; obj(b, q => { q.rect(-2, 16, 54, 42, C('#2c2a34')); q.rect(1, 19, 48, 34, glow(C(['#5a8fb0', '#6a9fa0', '#5a7fb8'][f]))); q.rect(1, 41, 48, 12, glow(C('#d9a860'))); G.L(q, 1, 10, 39, 30, 39, 5, glow(C('#f6c04a'))); E(q, 33, 36, 5, 4, glow(C('#f6c04a'))); E(q, 35, 35, 1, 1.3, glow(C('#2b131c'))); L(q, 10, 39, 3, 34, 3, glow(C('#f0a040'))); q.rect(18, 58, 12, 8, C('#2c2a34')); q.rect(6, 64, 38, 4, C('#3c3844')); q.rect(-2, 68, 60, 12, C('#8a5a3c')); q.rect(-2, 68, 60, 2, C('#b07a50')); });   // 電視正在播倉鼠紀錄片
        wood(b, 80, R('#8a5a3c #a06c48 #b57f56 #c89468 #dcae80'), .6);
        fill(b, 40, 86, CW, CH, (x, y, i, j) => { const e = ((x - 118) / 74) ** 2 + ((y - 108) / 22) ** 2; if (e > 1) return 0; const g = hash(i, j) > .7 ? .12 : 0; return e > .84 ? C(((i + j) >> 1) % 2 ? '#e8d0b0' : '#cfae88') : e > .7 ? step(R('#a8503c #c0644a #d67c5c'), .5 + g, i, j) : step(R('#3f7078 #4f868c #64a0a2'), .5 + g, i, j); });
        obj(b, q => { fill(q, 98, 26, 166, 88, (x, y, i, j) => { const top = 30 + 5 * Math.max(0, (106 - x) / 8) ** 2; if (y < top || x < 98 || y > 76) return 0; const s = R('#7e4a56 #9a5e68 #b4767a #cc9290'); return y > 56 ? step(s, y < 59 ? 1 : .55 - (y - 58) / 60, i, j) : step(s, .8 - Math.abs((x - 100) % 30 - 15) / 34 - (y - 30) / 90, i, j); }); q.rect(103, 76, 6, 12, C('#5b3826')); q.rect(152, 76, 6, 12, C('#5b3826')); });
        obj(b, q => { fill(q, 60, 74, 102, 96, (x, y, i, j) => { const e = ((x - 78) / 19) ** 2 + ((y - 90) / 6) ** 2, top = ((x - 86) / 13) ** 2 + ((y - 85) / 8) ** 2; if (top < 1 && y < 90) return x < 77 ? C('#4a2a38') : step(R('#d88ea0 #e8a8b4 #f6c6cc'), .7 - (y - 78) / 20, i, j); return e < 1 ? C(y > 92 ? '#b8707e' : '#f0dcc8') : 0; }); });   // 拖鞋
      }
    },
    balcony: {
      n: '陽台', dark: 1, lights: h => isNight(h) ? [[20, 60, 70, .45, 1, .75, .45]] : [],
      draw(b, h, t) {
        sky(b, h, 84, 3); city(b, h, 84, 5, 1.25); const w = Math.sin(t * 1.4), s = q => Math.sin(t * 1.6 - q * .12) * 2;
        L(b, 0, 11, CW, 15, 1, C('#5d4a4a')); for (const [x, wd, H, r, k] of [[14, 30, 36, '#c9553f #df7352 #f29873', 0], [54, 34, 28, '#d8d2c4 #efe8d8 #fffaf0', 1], [100, 14, 24, '#2f6f7e #4a8c98 #72b0b4', 2]]) obj(b, q => { const y0 = 12 + x * .026; fill(q, x - 5, y0, x + wd + 6, y0 + H + 4, (u, v, i, j) => { const d = v - y0, X = u - s(d + x) * d / H; if (d > H + Math.sin(u * .4) * .8) return 0; if (k === 0 ? (d < 12 ? X < x - 4 || X > x + wd + 4 : X < x + 3 || X > x + wd - 3) || (d < 4 && Math.abs(X - x - wd / 2) < 5) : X < x || X > x + wd) return 0; const c = R(r); if (k === 1 && d > 18 && d < 23) return C('#6fa8b8'); if (k === 2 && (d % 7) < 2.4) return C('#f3e6cc'); return step(c, .62 + Math.sin(X * .35 + d * .05 + t) * .3, i, j, .5); }); q.rect(x + 2, y0 - 3, 2, 6, C('#f0c04a')); q.rect(x + wd - 4, y0 - 3, 2, 6, C('#f0c04a')); });
        const rl = C('#5b5f6e'), rh = C('#8a90a0'); b.rect(0, 56, CW, 3, rl); b.rect(0, 56, CW, 1, rh); for (let x = 5; x < CW; x += 13) { b.rect(x, 59, 2, 24, rl); b.rect(x, 59, 1, 24, rh); }
        fill(b, 0, 82, CW, CH, (x, y, i, j) => y < 84 ? C('#d8cabc') : (y - 84) % 18 < 1 || (x + ((y - 84) / 18 | 0) * 20) % 40 < 1 ? C('#8c7a72') : step(R('#a8948a #b8a598 #c8b6a8 #d6c6b8'), .55 + (noise(x * .12, y * .2) - .5) * .8, i, j, .5));
        obj(b, q => { tube(q, 142, 66, 92, 14, 10, R('#7a3322 #a84c30 #cf6b43 #e68a5c')); q.rect(126, 63, 33, 5, C('#e68a5c')); for (let i = 0; i < 9; i++) { const a = -2.6 + i * .27; G.P(q, 1, [[142, 64], [142 + Math.cos(a) * 12, 50 + Math.sin(a) * 4], [142 + Math.cos(a) * 20 + w, 48 + Math.sin(a) * 18]], 2.4, PAL.leaf[1 + i % 3]); } for (const [x, y] of [[130, 40], [146, 32], [155, 44]]) { E(q, x + w, y, 4, 4, C('#ffd0d4')); E(q, x + w, y, 1.6, 1.6, C('#f0b040')); } });
      }
    },
    grass: {
      n: '草叢', dark: 1, lights: () => [],
      draw(b, h, t) {
        sky(b, h, 70, 11); const n = isNight(h), s = skyAt(h), sw = Math.sin(t * 1.1) * 2; fill(b, 0, 34, CW, 100, (x, y) => { const q = 52 + noise(x * .06, 3) * 16; return y > q ? glow(mix(s.bot, C('#4f8a58'), .55)) : 0; });
        for (let i = 0; i < 60; i++) { const x = hash(i, 1) * 176 - 8, H = 26 + hash(i, 2) * 38, ln = (hash(i, 3) - .5) * 22, c = PAL.leaf[1 + (i % 2)]; for (let q = 0; q <= 1; q += b.z ? .012 : .03) L(b, x + ln * q * q + sw * q * q * 1.4 - 1.6 * (1 - q), 90 - H * q, x + ln * q * q + sw * q * q * 1.4 + 1.6 * (1 - q), 90 - H * q, 1, q > .7 ? PAL.leaf[3] : c); }
        fill(b, 0, 82, CW, CH, (x, y, i, j) => { const e = 84 + noise(x * .2, 7) * 4; return y < e ? 0 : step(R('#4a3a2a #644a32 #7e6040 #98784e'), .5 + (noise(x * .1, y * .3) - .5) + (y < e + 2 ? .3 : 0), i, j, .6); }); for (let i = 0; i < 26; i++) E(b, hash(i, 21) * CW, 90 + hash(i, 22) * 28, 2 + hash(i, 23) * 3, 1.2, PAL.leaf[1 + i % 3]);
        const cap = (x, y, r, c) => obj(b, q => { tube(q, x, y - r * .2, y + r * 1.5, r * .3, r * .38, R('#d8c4a4 #efe0c4 #fff8e6')); fill(q, x - r, y - r, x + r, y + 3, (u, v, i, j) => ((u - x) / r) ** 2 + ((v - y) / (r * .82)) ** 2 < 1 && v < y + 2 ? step(R(c), .75 - (u - x) / r * .35 - (v - y + r) / r * .2, i, j) : 0); for (const [a, e, z] of [[-.45, -.35, .16], [.15, -.55, .2], [.5, -.2, .14]]) E(q, x + a * r, y + e * r, z * r, z * r * .8, C('#fff3dc')); }); cap(134, 62, 21, '#8f2f28 #c2402f #dd5f3f #f08a5c'); cap(152, 78, 11, '#8f2f28 #c2402f #dd5f3f #f08a5c');
        obj(b, q => { L(q, 22, 92, 26 + sw, 36, 2, PAL.leaf[2]); }); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 3 + (i % 5) * 2.4; b.set(26 + sw + Math.cos(a) * r, 30 + Math.sin(a) * r, C('#fffdf2')); if (r > 9) b.set(26 + sw + Math.cos(a) * r + 1, 30 + Math.sin(a) * r, C('#e8e4d4')); } E(b, 26 + sw, 30, 2, 2, C('#a89468'));
        for (let i = 0; i < 3; i++) { const q = (t * .06 + i * .33) % 1; if (!n) L(b, 30 + q * 130, 30 - Math.sin(q * 7 + i) * 9 - i * 5, 31 + q * 130, 33 - Math.sin(q * 7 + i) * 9 - i * 5, 1, C('#fffdf2')); else DRAW.firefly(b, 1, 20 + noise(t * .12, i * 9) * 130, 30 + noise(t * .16, i * 7 + 3) * 50, t + i * 2); }
        for (let i = 0; i < 9; i++) { const x = i * 20 - 4 + hash(i, 40) * 10, H = 9 + hash(i, 41) * 12; L(b, x, CH, x + (hash(i, 42) - .5) * 12 + sw, CH - H, 3, PAL.leaf[0]); L(b, x + 1, CH, x + 1 + (hash(i, 42) - .5) * 12 + sw, CH - H, 1, PAL.leaf[1]); }
      }
    },
    puddle: {
      n: '巷口的水窪', dark: 1, lights: h => isNight(h) || h > 18 ? [[34, 14, 78, .9, 1, .78, .45]] : [],
      draw(b, h, t) {
        const n = isNight(h) || h > 18, s = skyAt(h); sky(b, h, 40, 17); fill(b, 0, 22, CW, 76, (x, y, i, j) => { if (y < 26) return C('#6a5048'); const r = y / 7 | 0, u = (x + (r % 2) * 9) % 18; return y % 7 < 1 || u < 1 ? C('#7e6258') : step(R('#94705f #a88270 #ba9480 #c8a48e'), .5 + (hash((x + (r % 2) * 9) / 18 | 0, r) - .5) * .8, i, j, .4); });
        obj(b, q => { q.rect(32, 6, 4, 72, C('#4c4a58')); q.rect(32, 6, 1, 72, C('#7a7888')); q.rect(24, 4, 20, 12, n ? glow(C('#ffe9a8')) : C('#e8dcc0')); q.rect(22, 1, 24, 4, C('#4c4a58')); });
        obj(b, q => { q.rect(104, 34, 30, 42, C('#c8402f')); q.rect(104, 34, 3, 42, C('#e8684a')); q.rect(108, 38, 22, 5, C('#fff3dc')); q.rect(110, 48, 18, 3, C('#3a1a1c')); q.rect(112, 56, 12, 12, C('#a83224')); q.rect(102, 31, 34, 5, C('#a83224')); });   // 郵筒
        fill(b, 0, 76, CW, CH, (x, y, i, j) => y < 80 ? C(y < 77.2 ? '#d8ccc4' : '#a89c98') : step(R('#5c5660 #6c6670 #7e7880'), .5 + (hash(i, j) - .5) * .5 + (noise(x * .08, y * .2) - .5) * .5, i, j, .4));
        const P = R('#2f5f84 #467fa6 #74add0 #c2e4f2'); fill(b, 4, 80, 156, CH, (x, y, i, j) => { const e = ((x - 84) / 74) ** 2 + ((y - 101) / 17) ** 2 + (noise(x * .08, y * .2) - .5) * .22; if (e > 1) return 0; if (e > .93) return C('#433f4c'); let v = .45 + Math.sin(y * 1.3 + Math.sin(x * .07 + t) * 2 + t * 1.5) * .16; for (const [cx, cy, o] of [[50, 96, 0], [122, 104, .5]]) { const d = Math.hypot(x - cx, (y - cy) * 2.6), r = ((t * .5 + o) % 1) * 26; if (Math.abs(d - r) < 1.2) v += .5 * (1 - r / 26); } const c = step(P, v, i, j, .6), m = 84 - y + 76; return n && Math.abs(x - 36 - Math.sin(y + t * 2)) < 5 ? mix(c, C('#ffe9a8'), .55) : mix(c, s.bot, .14); });
        for (let i = 0; i < 6; i++) L(b, 4 + i * 6, CH, 4 + i * 6 + (hash(i, 3) - .5) * 9, CH - 8 - hash(i, 4) * 10, 2, PAL.leaf[1 + i % 3]);
      }
    },
    konbini: {
      n: '便利商店', dark: 1, lights: h => [[96, 40, 104, isNight(h) || h > 17.5 ? 1 : .12, .95, 1, .92]],
      draw(b, h, t) {
        const on = isNight(h) || h > 17.5, g = c => on ? glow(C(c)) : C(c), dr = clamp(Math.sin(t * .5) * 3 - 1.6) * 9; sky(b, h, 16, 23); b.rect(0, 12, CW, 72, C('#d8d4cc')); b.rect(0, 10, CW, 3, C('#5b5a66'));
        b.rect(0, 13, CW, 15, g('#fff8ea')); b.rect(0, 15, CW, 3, g('#f08a3c')); b.rect(0, 19, CW, 3, g('#3f9a8a')); b.rect(0, 23, CW, 3, g('#e0503c')); obj(b, q => { E(q, 34, 21, 11, 9, g('#fff8ea')); G.E(q, 1, 34, 22, 7, 5, g('#f6b03c')); E(q, 29.5, 17, 2.4, 2.4, g('#f6b03c')); E(q, 38.5, 17, 2.4, 2.4, g('#f6b03c')); q.set(29, 17, PAL.line); q.set(39, 17, PAL.line); });
        b.rect(4, 32, 152, 50, g('#fff3d0')); for (let r = 0; r < 3; r++) { b.rect(6, 45 + r * 12, 58, 2, g('#c9b48c')); for (let i = 0; i < 9; i++) { const hh = 4 + hash(i, r) * 5 | 0; b.rect(8 + i * 6, 45 + r * 12 - hh, 5, hh, g(['#e0503c', '#3f9a8a', '#f6b03c', '#5a8fd0', '#f0a0b0', '#8a6ac0'][hash(i + 4, r + 9) * 6 | 0])); } }
        for (let i = 0; i < 4; i++) b.rect(130, 40 + i * 10, 24, 8, g(['#bfe6ee', '#a8dcea', '#c6ecd8', '#f0dca8'][i])); for (let i = 0; i < 20; i++) b.rect(131 + (i % 5) * 5, 42 + (i / 5 | 0) * 10, 3, 6, g(['#e85a4a', '#4a9ad0', '#f6c04a', '#58b070'][(i * 7) % 4]));
        const fr = C('#7a8088'); for (const x of [4, 64, 126, 154]) b.rect(x, 30, 3, 54, fr); b.rect(4, 30, 152, 2, fr); b.rect(67, 32, 59, 52, g('#ffe9b8')); fill(b, 67, 60, 126, 84, (x, y) => ((x / 6 | 0) + (y / 4 | 0)) % 2 ? g('#f2d8a0') : 0); b.rect(74, 42, 20, 26, g('#d86a4a')); b.rect(76, 45, 16, 8, g('#fff3dc')); for (const [x, d] of [[67, -1], [97, 1]]) { const X = x + d * dr * 2.6; fill(b, Math.max(67, X), 32, Math.min(126, X + 29), 84, (u, v, i, j) => (u - v * .5 + 90) % 24 < 3 ? g('#ffffff') : (i + j) % 3 ? 0 : g('#d6f0ec')); b.rect(clamp(X + (d < 0 ? 27 : 0), 67, 124), 32, 2, 52, fr); }
        fill(b, 0, 84, CW, CH, (x, y, i, j) => { const q = on && Math.abs(x - 96) < 34 + (y - 84) * .9 ? .32 : 0; return y < 86 ? C('#eae4d8') : step(R('#5a5662 #6e6a74 #827e86 #a09a9a #c8c0b0'), .3 + q + (hash(i, j + 9) - .5) * .3, i, j, .5); }); b.rect(70, 87, 52, 5, C('#4a6a62')); for (let i = 0; i < 12; i++) b.rect(72 + i * 4, 88, 2, 3, C('#5f8278'));
        obj(b, q => { q.rect(8, 60, 18, 28, C('#4a8a7a')); q.rect(8, 60, 3, 28, C('#6fb0a0')); q.rect(7, 57, 20, 5, C('#38685c')); E(q, 17, 67, 4, 2.4, C('#22302e')); });
      }
    },
    forest: {
      n: '菇菇森林', far: 1, dark: .8, lights: h => [[118, 44, 74, isNight(h) ? 1 : .55, .7, 1, .9], [34, 60, 52, isNight(h) ? .9 : .45, .9, .75, 1.1]],
      draw(b, h, t) {
        const n = isNight(h), A = R(n ? '#141c34 #1c2a44 #263a54 #345068' : '#2c4a48 #3c625a #52806c #74a484'); fill(b, 0, 0, CW, CH, (x, y, i, j) => step(A, .35 + noise(x * .03, y * .03) * .5 + (Math.abs((x + y * .5) % 60 - 30) < 7 && y < 84 ? .22 : 0), i, j));
        for (let i = 0; i < 9; i++) { const x = i * 20 + hash(i, 2) * 14 - 6, w = 5 + hash(i, 3) * 7; fill(b, x - w, 0, x + w, 90, (u, v, a, c) => { const e = Math.abs(u - x) / (w * (.72 + Math.max(0, v - 62) / 60)); return e > 1 ? 0 : step(A, .1 + (u < x ? .12 : 0) + noise(u * .3, v * .06) * .2, a, c); }); }
        fill(b, 0, 78, CW, CH, (x, y, i, j) => { const e = 82 + noise(x * .12, 5) * 5; return y < e ? 0 : y < e + 2.4 ? PAL.leaf[3] : step(R('#22382e #2f4e38 #42683f #5c8848'), .8 - (y - e) / 46 + (noise(x * .14, y * .3) - .5) * .7, i, j, .6); });
        const giant = (x, y, s, c, sp) => obj(b, q => { const r = R(c), m = R('#8a9a98 #c0d0c8 #eef8ee'); fill(q, x - 9 * s, y - 34 * s, x + 9 * s, y, (u, v, i, j) => { const h = (y - v) / s, w = (4.4 + Math.max(0, 7 - h) * .5) * s; return Math.abs(u - x) > w ? 0 : step(m, .7 - (u - x) / w * .4, i, j); }); fill(q, x - 26 * s, y - 56 * s, x + 26 * s, y - 24 * s, (u, v, i, j) => { const dx = (u - x) / (25 * s), hh = (y - 28 * s - v) / (25 * s); if (hh < -.12 || hh > 1 || Math.abs(dx) > Math.sqrt(1 - Math.max(0, hh) ** 2) - (hh < 0 ? -hh : 0)) return 0; if (hh < 0) return Math.abs(u * 1.3 % 3) < 1 ? r[0] : r[1]; const g = Math.hypot((dx * 3.1 % 1 + 1) % 1 - .5, (hh * 2.4 % 1) - .5) < .26; return g ? glow(C(sp)) : step(r, .75 - dx * .3 + hh * .2 - .15, i, j); }); });
        giant(120, 90, 1.12, '#2f6a78 #459aa0 #78ccc0', '#e8fff0'); giant(32, 88, .72, '#6a4a98 #9470c4 #c0a4e8', '#fff0ff'); giant(66, 85, .42, '#a84a5a #d8707a #f8a4a0', '#fff4e0');
        for (let i = 0; i < 14; i++) { const x = hash(i, 51) * CW, y = 86 + hash(i, 52) * 26, k = .3 + hash(i, 53) * .35; obj(b, q => { q.rect(x, y - 6 * k, 2.4 * k + .6, 6 * k + 1, C('#d8e4dc')); E(q, x + 1, y - 7 * k, 5 * k, 3.4 * k, glow(C(['#8ae0d0', '#d0b0f0', '#ffc8a8'][i % 3]))); }); }
        for (let i = 0; i < 16; i++) { const q = (t * .05 + hash(i, 61)) % 1, x = hash(i, 62) * CW + Math.sin(t * .8 + i) * 5, y = 92 - q * 88; if (Math.sin(t * 2 + i * 3) > -.4) b.rect(x, y, 1, 1, glow(C(i % 3 ? '#c8ffe4' : '#fff0c0'))); }
        for (let i = 0; i < 7; i++) { const x = i * 26 + hash(i, 71) * 12; for (let q = 0; q < 1; q += .04) for (const s of [-1, 1]) L(b, x + q * 9, CH - q * 17, x + q * 9 + s * (6 * (1 - q)), CH - q * 17 - 3 * (1 - q), 1, PAL.leaf[i % 2]); }
      }
    },
    roof: {
      n: '屋頂', dark: 1, lights: h => isNight(h) ? [[124, 20, 110, .35, .75, .8, 1.1]] : [],
      draw(b, h, t) {
        sky(b, h, 84, 31); city(b, h, 84, 13, .8);
        obj(b, q => { tube(q, 26, 26, 58, 19, 19, R('#7a8a90 #98a8ac #b8c6c4 #d8e2dc')); fill(q, 5, 15, 48, 27, (x, y, i, j) => Math.abs(x - 26) < (y - 14) * 1.8 ? step(R('#5a6a72 #748890 #90a4a8'), .7 - (x - 16) / 40, i, j) : 0); q.rect(7, 40, 38, 2, C('#6a7a82')); for (const x of [9, 24, 40]) q.rect(x, 58, 3, 28, C('#54606a')); L(q, 10, 60, 41, 84, 1, C('#54606a')); L(q, 41, 60, 10, 84, 1, C('#54606a')); });
        obj(b, q => { q.rect(98, 24, 2, 62, C('#4c4a58')); L(q, 84, 30, 114, 26, 1, C('#4c4a58')); L(q, 87, 37, 111, 34, 1, C('#4c4a58')); for (let i = 0; i < 6; i++) L(q, 86 + i * 5, 26 + (5 - i) * .6, 86 + i * 5, 34 - i * .6, 1, C('#6a6878')); });
        const a = t * 2.4; obj(b, q => { q.rect(140, 48, 2, 38, C('#e8dcc4')); for (let i = 0; i < 4; i++) { const u = a + i * TAU / 4; for (let r = 0; r < 14; r++) { const w = r < 9 ? r * .06 : (14 - r) * .1; L(q, 141 + Math.cos(u) * r, 46 + Math.sin(u) * r, 141 + Math.cos(u + w) * r, 46 + Math.sin(u + w) * r, 2, C(['#e85a4a', '#f6c04a', '#4a9aa8', '#f3e6cc'][i])); } } E(q, 141, 46, 2, 2, C('#fff8ea')); });   // 風車
        fill(b, 0, 84, CW, CH, (x, y, i, j) => { const r = (y - 84) / 9 | 0, u = ((x + (r % 2) * 9) % 18) / 18, v = ((y - 84) % 9) / 9; if (v > .8 - Math.sin(u * Math.PI) * .0 && v > .88) return C('#2c3444'); return step(R('#3a4458 #4e5a70 #667288 #8490a4'), .2 + Math.sin(u * Math.PI) * .55 + (v < .18 ? .3 : 0), i, j, .6); });
      }
    }
  };

  /* ---------- 朋友。k = 倍率，(x, y) = 腳底 ---------- */
  const FRIEND = {
    ham: { n: '芒果', d: '尾巴胖胖的豹紋守宮', draw(q, k, x, y, t) {
      const B = C('#f0ac35'), H = C('#ffd070'), W = C('#fff3dc'), S = C('#6a3a24'), D = PAL.ink, w = Math.sin(t * 1.8) * 2, bl = (t % 3.8) < .16, e = (a, b2, r, s, z) => G.E(q, k, x + a, y + b2, r, s, z), l = (a, b2, c, d, z, c2) => G.L(q, k, x + a, y + b2, x + c, y + d, z, c2);
      for (let i = 0; i < 9; i++) { const u = i / 8; e(7 + u * 15, -5 - Math.sin(u * 2.6) * 7 + w * u, 5.2 * (1 - u * .72) + Math.sin(u * 3) * 1.4, 5 * (1 - u * .72) + Math.sin(u * 3), i % 3 === 1 ? S : B); } e(-8, -2, 4.6, 2, B); e(8, -2, 4.6, 2, B); e(0, -8, 8.6, 8.6, B); e(0, -6.6, 5.4, 6.6, W);
      e(0, -19, 13, 8, B); e(0, -22, 9, 5, H); e(0, -15.4, 10.6, 4, W); for (const [a, b2, r] of [[-3, -25, 1.3], [3.4, -24.4, 1.5], [0, -22, 1.1], [-8, -22.6, 1.1], [8.6, -21.6, 1.1]]) e(a, b2, r, r * .8, S); for (const s of [-1, 1]) { if (bl) l(s * 8 - 2.6, -19, s * 8 + 2.6, -19, .9, D); else { e(s * 8, -19.4, 3.8, 3.9, D); e(s * 8, -19.4, 3, 3.2, glow(C('#ffce54'))); e(s * 8, -19.4, .9, 2.6, D); e(s * 8 - 1.2, -20.8, .8, .8, glow(C('#ffffff'))); } } l(-5, -14.4, 5, -14.4, .8, S); e(-6, -14.8, .8, .8, S); e(6, -14.8, .8, .8, S); e(-4, -.8, 3, 1.4, H); e(4, -.8, 3, 1.4, H); } },
    bird: { n: '啾吉', d: '消息最靈通的麻雀', draw(q, k, x, y, t) {
      const h = Math.max(0, Math.sin(t * 5)) * 2, D = PAL.ink, e = (a, b2, r, s, z) => G.E(q, k, x + a, y + b2 - h, r, s, z), l = (a, b2, c, d, w, z) => G.L(q, k, x + a, y + b2 - h, x + c, y + d - h, w, z);
      l(-2, -5, -3, 0, .8, C('#8a5a3c')); l(3, -5, 3, 0, .8, C('#8a5a3c')); l(8, -10, 17, -13, 3, C('#5b3826')); e(1, -10, 10, 7.6, C('#efe0c8')); e(4, -11.6, 8.6, 5.6, C('#a0663c')); l(1, -12, 11, -9, 1.2, C('#5b3826')); l(3, -14, 11, -11.4, 1, C('#f0dcc0')); e(-6, -18, 7, 6.4, C('#efe0c8')); e(-5.4, -20.6, 6.6, 4, C('#8f4f2c')); e(-4, -16.4, 2, 1.8, C('#4a2f28')); e(-8.4, -18.4, 1.3, 1.5, D); q.set((x - 8.8) * k, (y - 19 - h) * k, C('#ffffff')); l(-12, -17, -15, -16, 2, C('#4a3a38')); e(-9, -13.6, 2.4, 1.4, C('#4a2f28')); } },
    cat: { n: '墨墨', d: '常在窗外看你的黑貓', draw(q, k, x, y, t) {
      const B = C('#2f2a3a'), H = C('#4a4358'), w = Math.sin(t * 1.6) * 4, bl = (t % 4.2) < .16, e = (a, b2, r, s, z) => G.E(q, k, x + a, y + b2, r, s, z), l = (a, b2, c, d, z, c2) => G.L(q, k, x + a, y + b2, x + c, y + d, z, c2);
      G.P(q, k, [[x + 12, y - 4], [x + 21, y - 6], [x + 23, y - 15], [x + 20 + w, y - 24]], 3.4, B); e(3, -13, 12.6, 13, B); e(5, -15, 8, 9, H); e(3, -11, 9, 10, B); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) l(-3 + s * (8.4 - i * .22) - (4 - i * .5), -35 - i * .9 + 2, -3 + s * (8.4 - i * .22) + (4 - i * .5) - 1, -35 - i * .9 + 2, 1, B); e(-3, -28, 13, 10.4, B); e(-3, -33, 7, 3.4, H);
      for (const s of [-1, 1]) { if (bl) l(-3 + s * 6 - 2.4, -28, -3 + s * 6 + 2, -28, .9, C('#f6d25a')); else { e(-3 + s * 6, -28.6, 3, 3, glow(C('#f6d25a'))); e(-3 + s * 6 - .4, -28.6, 1, 2.5, PAL.ink); } l(-3 + s * 10, -24, -3 + s * 17, -25, .5, C('#8a8298')); } e(-3, -24, 1.3, 1, C('#e88f98')); e(-4, -2, 4, 2.6, H); e(5, -2, 4, 2.6, H); l(-10, -18.6, 5, -18.6, 2, C('#d9402f')); e(-3, -16.4, 2, 2, C('#f6c04a')); } },
    snail: { n: '慢慢', d: '從不遲到，因為從不約時間', draw(q, k, x, y, t) {
      const s = Math.sin(t * 1.3), e = (a, b2, r, z2, z) => G.E(q, k, x + a, y + b2, r, z2, z), S = C('#d8b48c'), H = C('#f0d6b0'); G.P(q, k, [[x - 15 + s, y - 2], [x, y - 3], [x + 14, y - 1.6]], 4.6, S); G.P(q, k, [[x - 10 + s, y - 4], [x - 14 + s, y - 12]], 5, S); e(-14 + s, -12.6, 4, 3.6, H); G.L(q, k, x - 16 + s, y - 15, x - 19 + s, y - 21, 1.2, S); G.L(q, k, x - 13 + s, y - 15, x - 12 + s, y - 22, 1.2, S); e(-19 + s, -21.6, 1.7, 1.7, PAL.ink); e(-12 + s, -22.4, 1.7, 1.7, PAL.ink);
      q.paint(k, x - 9, y - 24, x + 15, y - 1, (u, v) => { const dx = u - x - 3, dy = v - y + 12.6, r = Math.hypot(dx, dy); if (r > 11.4) return 0; const a = Math.atan2(dy, dx), w = ((r - a * 1.75) % 5.5 + 5.5) % 5.5; return w < 1.5 ? C('#7a3a34') : C(dx + dy < -3 ? '#f0a07a' : dx + dy < 6 ? '#d97a58' : '#b85a44'); }); } },
    frog: { n: '阿呱', d: '下雨天就很有精神', draw(q, k, x, y, t) {
      const p = Math.max(0, Math.sin(t * 2.6)), B = C('#6aa84a'), H = C('#94cc62'), D = C('#4a7a38'), e = (a, b2, r, s, z) => G.E(q, k, x + a, y + b2, r, s, z);
      e(-11, -5, 5, 5, D); e(11, -5, 5, 5, D); e(-12, -1.2, 5, 1.6, H); e(12, -1.2, 5, 1.6, H); e(0, -8, 11.6, 8, B); e(0, -5.6, 7.6 + p * 2, 5.4 + p, C('#f2efc4')); e(-6, -16.6, 4, 4, B); e(6, -16.6, 4, 4, B); e(0, -13, 10.6, 5.4, B); e(0, -15, 5, 2, H); e(-6, -17, 2.6, 2.7, C('#fff8dc')); e(6, -17, 2.6, 2.7, C('#fff8dc')); e(-6, -17, 1.5, 1.8, PAL.ink); e(6, -17, 1.5, 1.8, PAL.ink); G.L(q, k, x - 6, y - 11, x + 6, y - 11, .8, D); e(-8, -12, 1.8, 1.2, C('#f0a08a')); e(8, -12, 1.8, 1.2, C('#f0a08a')); e(-5, -.8, 3, 1.2, H); e(5, -.8, 3, 1.2, H); } },
    sage: { n: '菇仙', d: '在森林裡住了三百年，記得每一場雨', draw(q, k, x, y, t) {
      const e = (a, b2, r, s, z) => G.E(q, k, x + a, y + b2, r, s, z), l = (a, b2, c, d, w, z) => G.L(q, k, x + a, y + b2, x + c, y + d, w, z), s = Math.sin(t * 1.1) * .8, W = C('#f4ecdc'), D = C('#d4c4ac'); e(0, -7, 9, 7.6, D); e(-1, -8, 7.6, 6.8, W); e(-4, -.8, 3, 1.4, D); e(4, -.8, 3, 1.4, D); q.paint(k, x - 20, y - 40, x + 20, y - 14, (u, v) => { const dx = (u - x - s) / 18, h = (y - 17 - v) / 19; if (h < -.14 || h > 1 || Math.abs(dx) > Math.sqrt(1 - Math.max(0, h) ** 2) - (h < 0 ? -h * 1.4 : 0)) return 0; if (h < 0) return C('#6a3a5a'); for (const [a, b2, r] of [[-.5, .34, .15], [.1, .66, .19], [.56, .3, .13]]) if (Math.hypot(dx - a, (h - b2) * .9) < r) return glow(C('#ffe8f4')); return C(dx + h * -.4 < -.4 ? '#c890c0' : dx < .4 ? '#a868a0' : '#844a80'); });
      for (const a of [-1, 1]) { if ((t % 5) < .2) l(a * 3.6 - 1.4, -12, a * 3.6 + 1.4, -12, .8, PAL.ink); else { l(a * 3.6 - 1.6, -11.6, a * 3.6, -12.8, .8, PAL.ink); l(a * 3.6, -12.8, a * 3.6 + 1.6, -11.6, .8, PAL.ink); } } e(0, -5.4, 5, 5, C('#ffffff')); l(-3, -3, 0, 2 + s * .3, 3, C('#ffffff')); l(3, -3, 0, 2 + s * .3, 3, C('#ffffff')); e(0, -9, 1.2, .8, C('#e08a80')); l(12, -1, 11 + s, -20, 1.4, C('#8a5a3c')); e(11 + s, -21, 2, 2, C('#b07a4c')); } },
    robo: { n: '嗡嗡', d: '迷路的掃地機器人', draw(q, k, x, y, t) {
      const e = (a, b2, r, s, z) => G.E(q, k, x + a, y + b2, r, s, z), v = Math.sin(t * 30) * .3, bl = (t % 3.4) < .15; e(v, -5, 21, 6, C('#5c5a68')); q.rect((x - 21 + v) * k, (y - 9) * k, 42 * k, 4 * k, C('#5c5a68')); e(v, -9.6, 21, 5.6, C('#dcd8d8')); e(v - 1, -10.6, 18, 4, C('#f6f2ee')); e(v, -11, 5, 1.6, C('#b8b4b8')); for (const s of [-1, 1]) { if (bl) G.L(q, k, x + s * 6 - 2, y - 4, x + s * 6 + 2, y - 4, .9, glow(C('#8af0d8'))); else e(s * 6 + v, -4, 1.7, 2, glow(C('#8af0d8'))); } for (let i = 0; i < 4; i++) { const a = t * 9 + i * 1.57; G.L(q, k, x - 20, y - 1, x - 20 + Math.cos(a) * 6, y - 1 + Math.sin(a) * 1.6, .8, C('#a8a4a8')); } } }
  };
  /* 沒有名字的小配角 */
  const PROP = {
    crane(q, k, x, y) { const p = (a, c) => { for (let i = 0; i <= 14; i++) { const u = i / 14; G.L(q, k, x + lerp(a[0], a[2], u), y + lerp(a[1], a[3], u), x + a[4], y + a[5], 1.3, C(c)); } }; p([-3, -10, 6, -9, 10, -28], '#f6b8a8'); p([-6, -9, 8, -7, 0, -1], '#e88a78'); p([-4, -10, 3, -10, -8, -26], '#fff0e6'); G.P(q, k, [[x - 5, y - 8], [x - 13, y - 19], [x - 18, y - 17]], 2, C('#f6b8a8')); G.L(q, k, x + 6, y - 8, x + 16, y - 17, 2, C('#e88a78')); },
    lady(q, k, x, y, t) { DRAW.lady(q, k * 1.5, x / 1.5, y / 1.5, t); },
    boat(q, k, x, y, t, part = 3) { const Y = y + Math.sin(t * 1.6) * 1.2; q.paint(k, x - 34, Y - 26, x + 34, Y + 2, (u, v) => { const d = v - Y, a = Math.abs(u - x), rim = -11 - Math.max(0, a - 12) * .32; if (part & 1 && d > rim && a < 31 + d * .75) return C(d < rim + 1.6 ? '#ffffff' : a < 11 && d < -2 - a * .4 ? '#dfeaf0' : u > x ? '#d3e0e8' : '#f6fbfb'); if (part & 2 && d <= -9 && a < (d + 26) * .7) return C(u < x ? '#e6eef2' : '#c4d4dc'); return 0; }); },
    moth: (q, k, x, y, t) => DRAW.moth0(q, k * 1.3, x / 1.3, (y - 34 + Math.sin(t * 3) * 5) / 1.3, t)
  };

  /* 每個地方三件事：[朋友或配角, x, 看到, 聽到, 高度] */
  const EVENT = {
    desk: [['', 0, '馬克杯像一座冒煙的火山', '咕嘟咕嘟'], ['ham', 34, '芒果在書堆上曬檯燈', '燈泡嗡嗡的，暖暖的', 58], ['crane', 60, '一隻紙鶴，叫牠都不理', '翻書的聲音，唰、唰']],
    kitchen: [['', 0, '比自己的頭還大的草莓', '水龍頭在數拍子，滴、答'], ['ham', 92, '芒果說這裡的燈最暖', '電鍋跳起來了，喀！'], ['moth', 76, '有隻蛾也在等宵夜', '冰箱在打呼，嗡——']],
    living: [['robo', 118, '嗡嗡載了牠一程', '嗶嗶，請清理滾刷'], ['', 0, '電視裡有一隻好大的倉鼠', '「牠們會把食物藏在臉頰裡」'], ['ham', 122, '跟芒果一起躲進拖鞋', '有人在找另一隻拖鞋']],
    balcony: [['bird', 74, '啾吉報告今天的天氣', '啾啾，下午會起風'], ['', 0, '襯衫在練習飛', '曬衣夾咔咔地笑'], ['moth', 58, '花盆裡有誰剛搬進來', '樓下有人在練鋼琴']],
    grass: [['snail', 88, '慢慢說牠昨天就出發了', '……（牠還在講第一句）'], ['', 0, '在香菇下面躲太陽', '蒲公英呼地飛走了'], ['lady', 84, '一顆會走路的紅豆', '草在說悄悄話，窸窸窣窣']],
    puddle: [['boat', 104, '坐上紙船，當了五分鐘船長', '雨滴敲郵筒，咚、咚'], ['frog', 112, '阿呱邀牠一起唱歌', '呱、呱、呱呱呱'], ['snail', 118, '跟慢慢一起照鏡子', '遠遠的電車，喀噠喀噠']],
    konbini: [['cat', 122, '墨墨在門口當店長', '叮咚——歡迎光臨'], ['', 0, '門自己打開了，以為自己會魔法', '叮咚、叮咚、叮咚'], ['moth', 90, '跟飛蛾搶最亮的位置', '關東煮在小聲地滾']],
    forest: [['sage', 84, '菇仙說，牠上次來的時候還在媽媽肚子裡', '孢子落地的聲音，沙……'], ['', 0, '每一朵菇都比家裡的吊燈還高', '有人在地底下打呼'], ['snail', 90, '慢慢說這裡是牠老家', '滴答，是昨天的雨']],
    roof: [['cat', 66, '墨墨把屋頂分牠一半', '呼嚕呼嚕呼嚕'], ['', 0, '看得到家裡那盞燈', '風車轉啊轉，嘩啦啦'], ['bird', 62, '啾吉借牠看牠的家', '晚風，還有誰家在炒菜']]
  };
  /* 每個地方帶得回一件紀念品，可以擺在窩裡 */
  const GIFT = { desk: 'eraser', kitchen: 'cap', living: 'button', balcony: 'peg', grass: 'acorn', puddle: 'boat', konbini: 'pudding', roof: 'mill', forest: 'moss' };
  const GIFTS = { eraser: '橡皮擦', cap: '汽水瓶蓋', button: '鈕扣', peg: '曬衣夾', acorn: '橡實', boat: '紙船', pudding: '布丁杯', mill: '風車', moss: '苔球' };
  Object.assign(DRAW, {
    moss(b, k, x, y) { b.paint(k, x - 7, y - 12, x + 7, y, (u, v, i, j) => { const e = Math.hypot(u - x, v - y + 6) / 6 + (noise(u * .7, v * .7) - .5) * .25; return e > 1 ? 0 : PAL.leaf[clamp(Math.round(3 - (v - y + 9) * .25 + (bayer(i, j) - .5) * 1.4), 1, 4)]; }); G.L(b, k, x + 1, y - 11, x + 3, y - 16, .8, PAL.leaf[3]); G.E(b, k, x + 3.4, y - 16.6, 1.4, 1.2, hex('#ffd0d4')); },
    eraser(b, k, x, y) { q3(b, k, x, y, 9, 8, '#3f7fa8', '#6fb0d0', '#fff8ec'); }, cap(b, k, x, y) { G.E(b, k, x, y - 3, 7, 3.6, hex('#a83224')); for (let i = -3; i < 4; i++) G.L(b, k, x + i * 2.1, y - 3, x + i * 2.1, y - .6, .8, hex(i % 2 ? '#e8684a' : '#a83224')); G.E(b, k, x, y - 4.6, 6.2, 2.8, hex('#e8684a')); G.E(b, k, x, y - 4.8, 3, 1.3, hex('#fff3dc')); },
    button(b, k, x, y) { G.E(b, k, x, y - 6, 6.4, 6.4, hex('#2f6f7e')); G.E(b, k, x - .5, y - 6.6, 5.2, 5.2, hex('#72b0b4')); G.E(b, k, x, y - 6, 4, 4, hex('#4a8c98')); for (const [i, j] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) G.E(b, k, x + i, y - 6 + j, .8, .8, PAL.line); },
    peg(b, k, x, y) { G.L(b, k, x - 3, y - 1, x + 1, y - 14, 2.6, hex('#f0c04a')); G.L(b, k, x + 3, y - 1, x - 1, y - 14, 2.6, hex('#d99a2f')); G.L(b, k, x - 3, y - 8, x + 3, y - 8, 1.6, hex('#8a90a0')); },
    acorn(b, k, x, y) { G.E(b, k, x, y - 5, 4.6, 5.2, hex('#b8743a')); G.E(b, k, x - 1.4, y - 5, 1.6, 3.4, hex('#dca060')); G.E(b, k, x, y - 9, 5.4, 2.8, hex('#6d4230')); G.E(b, k, x - 1, y - 9.8, 3.6, 1.2, hex('#91603f')); G.L(b, k, x, y - 11, x + 1, y - 13.6, 1, hex('#4b2c22')); },
    boat(b, k, x, y) { PROP.boat(b, k * .42, x / .42, y / .42, 0); },
    pudding(b, k, x, y) { b.paint(k, x - 8, y - 13, x + 8, y, (u, v) => { const d = v - y, w = 4.4 - d * .16; return Math.abs(u - x) > w + 1 ? 0 : d < -10.4 ? hex('#7a3a20') : Math.abs(u - x) > w ? hex('#dff0f0') : u < x - 2.5 ? hex('#ffe9a0') : hex('#f6cc5a'); }); G.E(b, k, x, y - 13, 1.6, 1.4, hex('#e0403c')); },
    mill(b, k, x, y, t = 0) { G.L(b, k, x, y, x, y - 17, 1, hex('#e8dcc4')); for (let i = 0; i < 4; i++) { const a = t * 1.6 + i * TAU / 4; for (let r = 0; r < 8; r += .7) { const w = r < 5 ? r * .1 : (8 - r) * .16; G.L(b, k, x + Math.cos(a) * r, y - 18 + Math.sin(a) * r, x + Math.cos(a + w) * r, y - 18 + Math.sin(a + w) * r, 1.2, hex(['#e85a4a', '#f6c04a', '#4a9aa8', '#f3e6cc'][i])); } } G.E(b, k, x, y - 18, 1.2, 1.2, hex('#fff8ea')); }
  });
  function q3(b, k, x, y, w, h, a, c, e) { b.paint(k, x - w, y - h, x + w, y, (u, v) => u > x + 3 ? hex(e) : v < y - h + 2.4 ? hex(c) : hex(a)); }

  /* ---------- 沖洗照片 ---------- */
  const FONT = { ':': ['0', '1', '0', '1', '0'], '/': ['1', '1', '2', '4', '4'], ' ': ['0', '0', '0', '0', '0'] };
  const G5 = ['75557', '26227', '71747', '71317', '55711', '74717', '74757', '71122', '75757', '75717'];
  function stamp(b, s, x, y, c) { for (const ch of s) { const g = FONT[ch] || G5[+ch]; for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (+g[j] & (4 >> i)) { b.set(x + i + 1, y + j + 1, C('#5a1e14')); b.set(x + i, y + j, c); } x += 4; } }
  function light(b, h, P) {
    const s = skyAt(h).amb, d = P.dark, a = s.map((v, i) => lerp([.98, .95, .9][i], v, d)), L0 = P.lights(h), { w, d: D } = b;
    for (let i = 0; i < D.length; i++) { const c = D[i]; if ((c >>> 24) === 0xfe) { D[i] = (c | 0xff000000) >>> 0; continue; } let [r, g, q] = a; const x = b.z ? i % w / b.z + b.x : i % w, y = b.z ? (i / w | 0) / b.z + b.y : i / w | 0; for (const [lx, ly, lr, v, cr, cg, cb] of L0) { const u = Math.floor(clamp(1 - Math.hypot(x - lx, y - ly) / lr) * 6 + bayer(x, y) * .9) / 6 * v * .7; r += u * cr; g += u * cg; q += u * cb; } D[i] = rgb(Math.min(255, (c & 255) * Math.min(1.12, r)) | 0, Math.min(255, (c >> 8 & 255) * Math.min(1.12, g)) | 0, Math.min(255, (c >> 16 & 255) * Math.min(1.12, q)) | 0); }
  }
  const who0 = w => !w || w === 'crane' || w === 'lady', SPOTX = { desk: [60, 1], kitchen: [104, -1], living: [66, -1], balcony: [70, -1], grass: [92, 1], konbini: [92, -1], roof: [82, 1], forest: [70, 1] };
  /* 拍一張。ph = { p 地方, e 第幾件事, t 時間(ms) }；live = 直播的秒數；bare = 不畫倉鼠 */
  /* 圖鑑的照片：推近一點，只拍朋友 */
  function card(ph, h, t, dim) {
    const P = PLACE[ph.p], [who, fx, , , fy = GY - 3] = EVENT[ph.p][ph.e], z = 1.6, w = CW / z, v = CH / z, b = new Lens(clamp(fx - w / 2, 0, CW - w), clamp(fy - v * .84, 0, CH - v), z), k = who === 'cat' || who === 'sage' || who === 'capy' ? 1.15 : 1.4; P.draw(b, h, 1); if (who !== 'silky' && who !== 'bee') shade(b, fx, fy, who === 'robo' ? 26 : 19);
    if (dim) { light(b, h, P); const q = b.twin(); FRIEND[who].draw(q, k, fx / k, fy / k, 1); b.d.forEach((c, i) => { b.d[i] = q.d[i] ? C('#241a26') : mix(c, C('#5a4a50'), .62); }); } else { obj(b, q => FRIEND[who].draw(q, k, fx / k, fy / k, t)); light(b, h, P); }
    const o = new Buf(CW, CH); o.d.set(b.d); return o;
  }
  /* 牠眼裡的世界：貼著地面、什麼都很大，看得到自己的鼻子和兩隻前腳，眨眼會黑一下 */
  const LOOK = { desk: [108, 60], kitchen: [52, 66], living: [30, 50], balcony: [66, 52], grass: [128, 62], puddle: [112, 58], konbini: [97, 56], roof: [132, 52], forest: [116, 58] };
  function pov(ph, h, t, live) {
    const P = PLACE[ph.p], [who, fx, , , fy = GY - 3] = EVENT[ph.p][ph.e], F = FRIEND[who]?.draw || PROP[who], c = live ? t % 16 : 8 + hash(ph.t / 6e4 | 0, 5) * 2, go = c < 5 ? smooth(c / 5) : c < 13 ? 1 : 1 - smooth((c - 13) / 3), walk = live && (c < 5 || c >= 13) ? 1 : 0, z = lerp(1.3, F ? 1.75 : 1.6, Math.round(go * 24) / 24), [ax, ay] = F ? [fx, fy - (['cat', 'sage', 'capy', 'fox', 'tanuki', 'dog', 'moonie'].includes(who) ? 24 : who === 'moth' ? 30 : 14)] : LOOK[ph.p], turn = live && c > 6.5 && c < 11.5 ? Math.sin((c - 6.5) / 5 * TAU) * 13 : 0, bob = walk * Math.abs(Math.sin(t * 5.2)) * 1.6 + Math.sin(t * 2.1) * .4, w = CW / z, v = CH / z, X = clamp(ax - w / 2 + turn, 0, CW - w), Y = clamp(ay - v * .46 + bob, 0, CH - v), b = new Lens(X, Y, z);
    P.draw(b, h, t); if (F) { const k = who === 'robo' ? 1.15 : who === 'cat' || who === 'sage' || who === 'capy' ? 1.2 : 1.35, y = Math.min(fy + 5 * go, CH); if (who !== 'moth' && who !== 'boat') shade(b, fx, y, who === 'robo' ? 26 : 19); obj(b, q => who === 'boat' ? F(q, 1, fx - 8, y - 2, t, 3) : F(q, k, fx / k, y / k, t)); } light(b, h, P);
    const f = new Buf(CW, CH), S = SKIN, A = (x, y, rx, ry, c2) => G.E(f, 1, x, y, rx, ry, c2), st = Math.sin(t * 5.2) * walk, nx = 80 - turn * .5, ny = 121 + bob * 1.2;
    for (const s of [-1, 1]) { const lift = Math.max(0, st * s) * 9, x = 80 + s * (57 - lift * .4) - turn * .3, y = 113 - lift; ball(f, x + s * 9, y + 13, 12, 13, S.gold); for (let i = -2; i < 3; i++) ball(f, x + i * 4.6 - s * 1.5, y - 3.4 + Math.abs(i) * 1.5, 2.4, 3.2, S.paw, { d: .3 }); ball(f, x, y + 3, 9, 6.4, S.paw, { d: .3 }); if (S.pat === 'spot' || S.pat === 'band') A(x + s * 11, y + 8, 4, 2.6, S.spot[1]); }
    const sn = (u, v2) => ((u - nx) / (15 + Math.max(0, v2 - ny + 24) * 1.05)) ** 4 + Math.max(0, (ny - 15 - v2) / 9) ** 2; fill(f, nx - 48, ny - 26, nx + 48, CH, (u, v2, i, j) => { if (sn(u, v2) > 1) return 0; const d = Math.abs(u - nx), q = v2 - ny + 24; return step(d < 4 + q * .3 ? S.orange : S.gold, .98 - q * .018 - d * .012, i, j, .5); });
    if (S.pat === 'spot') for (const [a, e, r] of [[-13, 0, 3], [12, 2, 2.6], [1, -3, 2], [-4, 5, 2.4]]) A(nx + a, ny + e, r, r * .7, S.spot[2]); if (S.pat === 'star') for (const [a, e] of [[-13, 0], [12, 1], [2, -4]]) A(nx + a, ny + e, 1, 1, glow(C('#fff6c8'))); if (S.pat === 'stripe') fill(f, nx - 3, ny - 18, nx + 3, CH, () => S.cream[3]); A(nx, ny - 20, 6.2, 4.2, S.paw[2]); A(nx - 1.6, ny - 21.6, 2.4, 1.1, S.paw[4]); for (const s of [-1, 1]) A(nx + s * 2.6, ny - 18.4, 1.1, .8, S.paw[0]);
    f.outline(S.line); const s2 = skyAt(h).amb, dim = P.lights(h).length && isNight(h) ? .82 : lerp(.95, (s2[0] + s2[1] + s2[2]) / 3, P.dark * .7); f.d.forEach((c2, i) => { if (c2) b.d[i] = c2 >>> 24 === 0xfe ? (c2 | 0xff000000) >>> 0 : rgb((c2 & 255) * Math.min(1, dim + .05) | 0, (c2 >> 8 & 255) * dim | 0, (c2 >> 16 & 255) * dim | 0); });
    const lk = live ? t % 9.5 : 0; if (lk > 7.4 && lk < 8.5) { const q = Math.sin((lk - 7.4) / 1.1 * Math.PI), T = S.tongue, g = new Buf(CW, CH), tx = i => 80 + (i - .2) * 46 + Math.sin(i * 3) * 6; for (let i = 0; i <= q; i += .012) ball(g, tx(i), 116 - i * 92, 10 - i * 2.2, 8, T); g.outline(S.line); b.blit(g, 0, 0); } if (lk > 8.1 && lk < 9.5) for (let i = 0; i < 60; i++) { const a = hash(i, 2), x = 80 + (a - .2) * 46 + (hash(i, 3) - .5) * 16 | 0, y = 116 - a * 88 | 0, c2 = b.get.call({ __proto__: Buf.prototype, w: CW, h: CH, d: b.d }, x, y); if (c2 && hash(i, 7) > (lk - 8.1) / 1.4) for (let j = 0; j < 3; j++) b.d[(y + j) * CW + x] = mix(b.d[(y + j) * CW + x], C('#ffffff'), .4); }   // 舔鏡頭
    const bl = live ? t % 4.3 : 9, lid = bl < .34 ? Math.sin(bl / .34 * Math.PI) : 0; for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const u = (x - 79.5) / 80, e = (1 - u ** 4 * .34) * 60 * (1.2 - lid * 1.25), i = y * CW + x, d = Math.abs(y - 59.5) - e; if (d > 0) { if (lid || !f.d[i]) b.d[i] = d < 1.6 ? S.line : d < 3.4 ? S.gold[3] : S.gold[1]; } else { const r = Math.hypot(u, (y - 59.5) / 66); if (r > .98 && bayer(x, y) < (r - .98) * 3.2) b.d[i] = mix(b.d[i], S.line, .5); } }
    const o = new Buf(CW, CH); o.d.set(b.d); return o;
  }
  /* 小工具的直播要知道牠站在哪：[牠的 x, 腳的 y, 畫面中心 x] */
  const spot = ph => { const [who, fx] = EVENT[ph.p][ph.e], up = who === 'boat' || who === 'robo', x = who === 'moth' ? fx - 8 : who === 'boat' ? fx + 2 : who === 'robo' ? fx - 2 : fx ? fx > 80 ? 52 : 112 : (SPOTX[ph.p] || [52])[0]; return [x, up ? GY - 15 : GY, fx ? (x + fx) / 2 | 0 : x]; };
  function shoot(ph, o = {}) {
    wear(ph.m || '', ph.c); if (ph.p === 'home') return homeShot(ph, o); if (ph.p === 'real') return realShot(ph, o);
    const P = PLACE[ph.p], ev = EVENT[ph.p][ph.e], d = new Date(ph.t), h = o.h ?? d.getHours() + d.getMinutes() / 60, live = o.live !== undefined, t = live ? o.live : 1.2 + hash(ph.t / 6e4 | 0, 3) * 3, b = new Buf(CW, CH), sd = hash(ph.t / 6e4 | 0, 8), sd2 = hash(ph.t / 6e4 | 0, 17), kind = o.kind || (ph.v === 'pov' ? 'pov' : live || o.bare ? 'wide' : 0) || (sd2 > .72 ? 'pov' : 0) || (ev[0] && !['boat', 'moth', 'robo'].includes(ev[0]) ? sd < .45 ? 'self' : 'wide' : who0(ev[0]) && sd < .35 ? 'self' : 'wide');
    if (kind === 'card') return card(ph, h, t, o.shadow); if (kind === 'pov') { const q = pov(ph, h, t, live); return live || o.clean ? q : date(q, ph.t); }
    P.draw(b, h, t); const [who, fx, , , fy = GY - 3] = ev, F = FRIEND[who]?.draw || PROP[who], boat = who === 'boat', self = kind === 'self';
    const mate = (k, x, y) => { if (!F) return; if (boat && !o.bare) return obj(b, q => F(q, 1, fx - 16, y - 3, t, 2)); if (who !== 'moth' && who !== 'boat') shade(b, x, y, who === 'robo' ? 24 : 15 * k); obj(b, q => F(q, k, x / k, y / k, t)); };
    if (self) { mate(who === 'robo' ? 1.1 : who === 'cat' || who === 'sage' || who === 'capy' ? 1.4 : 1.7, who === 'robo' ? 118 : 122, who === 'robo' ? 88 : 98); }
    else mate(1, fx, fy);
    if (!o.bare) {
      const p = newPose(); p.t = t; p.young = ph.y || 0; let x = fx > 80 || !fx ? 52 : 112, y = GY, k = .56, f = fx > 80 || !fx ? 1 : -1; if (!fx) [x, f] = SPOTX[ph.p] || [x, f]; if (who === 'moth') { x = fx - 8; f = 1; }
      if (live && !boat && who !== 'robo') { const c = t % 14, a = fx > 80 ? 26 : 64, z = fx > 80 ? 82 : 126, lo = fx ? a : 34, hi = fx ? z : 120, mv = c < 4 ? 1 : c < 7 ? 0 : c < 11 ? 1 : 0, u = c < 4 ? smooth(c / 4) : c < 7 ? 1 : c < 11 ? 1 - smooth((c - 7) / 4) : 0; x = lerp(lo, hi, u); f = c < 6.4 ? 1 : c < 13.4 ? -1 : 1; p.walk = mv * .8; p.phase = u * Math.abs(hi - lo) / 13; const look = c >= 4.5 && c < 6.3 || c >= 11.5 && c < 13.3; p.h = look ? 1.25 : f > 0 ? .3 : Math.PI - .3; if (look) { p.hr = Math.sin(t * 2) * .2; p.tongue = (t % 1.6) < .3 ? 1 : 0; } }
      else p.h = f > 0 ? .5 : Math.PI - .5;
      p.hp = who === 'moth' || !fx && f * (x - 80) < 99 ? .34 : .16; p.pupil = isNight(h) ? .95 : .72; p.lid = (t % 3.7) < .13 ? 1 : 0; p.tilt = .3;
      if (boat) { x = fx + 2; y = GY - 15 + Math.sin(t * 1.6) * 1.2; k = .54; p.h = 1.15; p.hp = .3; p.joy = .5; p.wag = .2; } if (who === 'robo' && !self) { x = fx - 2; y = GY - 15; k = .5; p.h = 1.1; p.joy = .5; p.wag = .3; }
      if (self) { x = who ? 58 : 80; y = 113; k = 1.18; p.h = Math.PI / 2 - (who ? .12 : 0); p.tilt = .24; p.hp = .22; p.hr = (sd * 37 % 1 - .5) * .5; p.blush = 1; p.joy = sd2 > .55 ? .9 : .3; p.lid = sd2 > .55 ? 1 : 0; p.pupil = .9; p.H = 13; p.tongue = sd2 < .22 ? 1 : 0; }
      const S9 = GR.draw(b, p, x, y, k, self || boat || who === 'robo' ? { noShadow: true } : { lift: 0 });
      if (ph.b && !o.raw) carry(b, S9, x, y, k * p.zoom * (1 - .3 * p.young), ph.b, self, t);
      if (boat) obj(b, q => PROP.boat(q, 1, fx, GY - 3, t, 1)); if (ph.g && !self && !live) { b.blit((() => { const q = new Buf(CW, CH); DRAW[ph.g](q, 1.5, (x + f * 40) / 1.5, (GY + 6) / 1.5, t); return q.outline(PAL.line); })(), 0, 0); }
    }
    if (o.raw) return b; light(b, h, P);
    if (!live && !o.bare && !o.clean) date(b, ph.t);
    return b;
  }
  const CLOTH = { worm: '#2f6b4a #4a9468 #86c494', seed: '#a8622a #d8903e #f6c46a', crumb: '#a83a52 #d8647a #f6a0a8', fish: '#2f4f7e #4a78b0 #8ab4dc', jelly: '#5a3f8a #8464b8 #bca0e0' };
  /* 還沒出門，放在窗下等著的包袱 */
  function bundle(q, k, x, y, f) { const c = R(CLOTH[f] || '#7a3a30 #b85a48 #e08a70'); q.paint(k, x - 9, y - 12, x + 9, y, (u, v, i, j) => { const a = (u - x) / 8.6, e = (v - y + 6) / 6; return a * a + e * e > 1 ? 0 : step(c, .8 - a * .3 - e * .35, i, j); }); for (const s of [-1, 1]) G.L(q, k, x, y - 11, x + s * 5, y - 16, 2.4, c[1]); for (const [a, e] of [[-4, -5], [3, -3], [1, -8]]) G.E(q, k, x + a, y + e, 1, .8, C('#fff6e4')); }
  /* 背著的包袱、圍巾、傘和燈籠。B = 便當,護身符,道具 */
  function carry(b, S, x, y, k, B, self, t) {
    const [f, c, w] = B.split(','), at = s => [x + s[0] * k, y - s[1] * k], q = new Buf(CW, CH), [hx, hy] = at(S.top), n = S[self ? 3 : 15], [bx, by] = at([n.x, n.y + n.r]);
    if ((f || c) && !self) { const col = R(CLOTH[f] || '#7a3a30 #b85a48 #e08a70'); ball(q, bx, by - 3, 8.4, 6.4, col); for (const [a, e] of [[-4, -3], [3, -5], [0, 0], [5, 0]]) E(q, bx + a, by - 1 + e, 1, .8, C('#fff6e4')); for (const s of [-1, 1]) L(q, bx, by - 8.6, bx + s * 4, by - 12.4, 2, col[1]); L(q, bx + 2, by, x + (S[8].x) * k, y - (S[8].y - S[8].r * .6) * k, 1.2, col[0]); if (c) { L(q, bx - 6, by - 2, bx - 8, by + 5, .6, C('#fff3dc')); q.rect(bx - 10, by + 4, 4, 5, C(c === 'bell' ? '#e86a5a' : '#f0c04a')); } }
    if (w === 'scarf') { const [ax, ay] = at([S[4].x, S[4].y - S[4].r * .2]), r = self ? 15 * k : 7.4 * k; if (self) { q.paint(1, x - r, y - 22 * k, x + r, y - 4 * k, (u, v) => { const d = v - (y - 12.5 * k + ((u - x) / r) ** 2 * -4 * k); return d > 0 && d < 5 * k ? C(d < 1.4 * k ? '#f27a60' : '#d9402f') : 0; }); L(q, x + 6 * k, y - 10 * k, x + 8 * k, y, 4 * k, C('#d9402f')); } else { L(q, ax - 3, ay - r * .7, ax + 1, ay + r * .8, 4.4, C('#d9402f')); L(q, ax - 4, ay - r * .7, ax, ay + r * .5, 1, C('#f27a60')); L(q, ax - 2, ay - r * .2, ax - (S.head[0] > 0 ? 9 : -9), ay + 1 + Math.sin(t * 3), 3, C('#d9402f')); } }
    if (w === 'leaf') { const T = hy - 13 * k; L(q, hx, hy + 8 * k, hx, T, 1.4, PAL.leaf[1]); q.paint(1, hx - 26 * k, T - 12 * k, hx + 26 * k, T + 3, (u, v) => { const e = ((u - hx) / (24 * k)) ** 2 + ((v - T - 1) / (12 * k)) ** 2; return e > 1 || v > T + 1.5 - Math.abs(Math.sin((u - hx) * .5)) ? 0 : Math.abs(u - hx) % 6 < 1 ? PAL.leaf[1] : v < T - 6 * k ? PAL.leaf[4] : PAL.leaf[3]; }); }
    if (w === 'lantern') { const s = S.head[0] > 0 ? 1 : -1, X = hx + s * 17 * k, Y = hy + 24 * k + Math.sin(t * 2); L(q, hx + s * 9 * k, hy + 15 * k, X, Y - 6, .8, PAL.line); E(q, X, Y, 4.6, 5, glow(C('#ff9a3a'))); E(q, X - .5, Y, 2.6, 4, glow(C('#fff0a8'))); q.rect(X - 3, Y - 6, 6, 1, PAL.line); q.rect(X - 3, Y + 4, 6, 1, PAL.line); }
    q.outline(PAL.line); b.blit(q, 0, 0);
  }
  const date = (b, t) => { const d = new Date(t), z = n => String(n).padStart(2, '0'), s = `${d.getMonth() + 1}/${d.getDate()} ${z(d.getHours())}:${z(d.getMinutes())}`; stamp(b, s, CW - 5 - s.length * 4, CH - 10, C('#ffb04a')); return b; };
  /* 在家的合照：願望達成時拍的 */
  function homeShot(ph, o = {}) {
    const keep = [VW, VH, HZ, DY, LAMP.y, Sprites.cache], k = .75, h = new Date(ph.t).getHours() + new Date(ph.t).getMinutes() / 60, b = new Buf(CW, CH), w = new World(), star = ph.e === 'star', P = Object.assign(newPose(), { h: 1.2, hv: 0, hp: .3, joy: star ? .5 : 1, lid: star ? 0 : 1, blush: 1, zoom: 1.5, tilt: .24, wag: .3, pupil: .95, young: ph.y || 0 });
    setView(CW / k, CH / k); w.t = 2; w.noDish = true; w.fest = FEST.active(ph.t)[0]; w.lamp = !star; w.shoot = star ? .55 : 0; w.step(0, h, seasonOf(new Date(ph.t).getMonth())); const x = star ? 262 : 214;
    w.render(b, k, 134, h, seasonOf(new Date(ph.t).getMonth()), [{ z: 44, draw: (q, k, cx) => { GR.draw(q, P, (x - cx) * k, groundLine(46) * k, k, { lift: 0 }); if (ph.e === 'ball') DRAW.ball(q, k, x - cx + 48, groundLine(50), .4); if (ph.e === 'cricket') DRAW.cricket(q, k, x - cx + 46, groundLine(50), 0, -1); if (ph.e === 'hide') { const o = Sprites.get('pot', k); q.blit(o, (x - cx - 88) * k, (groundLine(40) - 46) * k); } for (const [i, j] of [[-6, -62], [16, -70]]) ICON[star ? 'spark' : 'heart'](q, k, x - cx + i, groundLine(46) + j, 1); } }], false);
    [VW, VH, HZ, DY, LAMP.y, Sprites.cache] = keep; b.d.forEach((c, i) => { b.d[i] = (c | 0xff000000) >>> 0; }); return o.clean ? b : date(b, ph.t);
  }
  /* 你的世界：真實照片縮成像素，再把倉鼠放進去 */
  const real = {};
  const load = ph => real[ph.t] || (real[ph.t] = new Promise(ok => { const m = new Image(); m.onload = () => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d'); x.drawImage(m, 0, 0); const b = new Buf(CW, CH); b.d.set(new Uint32Array(x.getImageData(0, 0, CW, CH).data.buffer)); real[ph.t] = { b }; ok(); }; m.onerror = () => { real[ph.t] = { b: new Buf(CW, CH) }; ok(); }; m.src = ph.img; }));
  function realShot(ph, o) {
    const m = real[ph.t], b = new Buf(CW, CH); if (!m?.b) { load(ph).then(() => o.redo?.()); b.d.forEach((_, i) => { b.d[i] = hash(i, 5) > .5 ? C('#5a4a48') : C('#3a2e30'); }); return b; }
    b.d.set(m.b.d); const x = clamp(ph.x ?? .5, .12, .88) * CW, y = clamp(ph.y ?? .84, .3, .97) * CH, k = clamp(ph.s ?? .6, .28, 1.05), f = ph.f < 0 ? -1 : 1, t = o.live ?? 1, p = newPose(); let L = 0, n = 0; for (let j = Math.max(0, y - 30 | 0); j < Math.min(CH, y + 8); j++) for (let i = Math.max(0, x - 34 | 0); i < Math.min(CW, x + 34); i++) { const c = b.get(i, j); L += (c & 255) * .3 + (c >> 8 & 255) * .59 + (c >> 16 & 255) * .11; n++; }
    const q = clamp((n ? L / n : 128) / 150, .5, 1.06), g = new Buf(CW, CH), K = 0xfffe01fd >>> 0; g.clear(K); Object.assign(p, { t, h: f > 0 ? .75 : Math.PI - .75, hp: .3, hv: .2, tilt: .3, pupil: .9, lid: t % 3.7 < .14 ? 1 : 0, hr: Math.sin(t * .8) * .16, tongue: t % 5 > 4.7 ? 1 : 0, wag: .2, young: ph.y || 0 }); GR.draw(g, p, x, y, k, { noShadow: true }); shade(b, x + f * 4 * k, y + 1, 38 * k);
    g.d.forEach((c, i) => { if (c !== K) b.d[i] = rgb((c & 255) * Math.min(1.05, q * 1.03) | 0, (c >> 8 & 255) * q | 0, Math.min(255, (c >> 16 & 255) * q * 1.02) | 0); }); return o.live === undefined && !o.clean ? date(b, ph.t) : b;
  }
  /* 把任何圖片變成 160×120、最多 40 色的像素畫 */
  function pixelate(img) {
    const c = document.createElement('canvas'), W = img.naturalWidth || img.width, H = img.naturalHeight || img.height, s = Math.max(CW / W, CH / H), x = c.getContext('2d', { willReadFrequently: true }); c.width = CW; c.height = CH; let src = img, w = W, h = H; while (w * s < w / 2 && w > CW * 4) { const d = document.createElement('canvas'); d.width = w = w / 2 | 0; d.height = h = h / 2 | 0; d.getContext('2d').drawImage(src, 0, 0, w, h); src = d; } x.imageSmoothingQuality = 'high'; const S = Math.max(CW / w, CH / h); x.drawImage(src, (CW - w * S) / 2, (CH - h * S) / 2, w * S, h * S);
    const I = x.getImageData(0, 0, CW, CH), D = I.data, px = []; for (let i = 0; i < D.length; i += 4) { const g = D[i] * .3 + D[i + 1] * .59 + D[i + 2] * .11; px.push([0, 1, 2].map(j => clamp((g + (D[i + j] - g) * 1.22 - 128) * 1.1 + 132 + [5, 1, -4][j], 0, 255))); }
    let box = [px.slice()]; while (box.length < 40) { let bi = -1, bs = 0, ax = 0; box.forEach((B, i) => { if (B.length < 2) return; for (let j = 0; j < 3; j++) { let lo = 255, hi = 0; for (const p of B) { if (p[j] < lo) lo = p[j]; if (p[j] > hi) hi = p[j]; } const v = (hi - lo) * Math.sqrt(B.length); if (hi - lo > 6 && v > bs) { bs = v; bi = i; ax = j; } } }); if (bi < 0) break; const B = box[bi].sort((a, b) => a[ax] - b[ax]), m = B.length >> 1; box.splice(bi, 1, B.slice(0, m), B.slice(m)); }
    const pal = box.map(B => [0, 1, 2].map(j => B.reduce((a, p) => a + p[j], 0) / B.length)); px.forEach((p, i) => { const d = (bayer(i % CW, i / CW | 0) - .5) * 20; let b = 0, bd = 1e9; pal.forEach((q, j) => { const e = (q[0] - p[0] - d) ** 2 * .3 + (q[1] - p[1] - d) ** 2 * .59 + (q[2] - p[2] - d) ** 2 * .11; if (e < bd) { bd = e; b = j; } }); for (let j = 0; j < 3; j++) D[i * 4 + j] = pal[b][j]; D[i * 4 + 3] = 255; }); x.putImageData(I, 0, 0); return c.toDataURL('image/png');
  }
  const frames = {}, framed = ph => { const id = ph.t + ph.p + ph.e; if (ph.p === 'real' && !real[ph.t]?.b) { load(ph); return null; } return frames[id] || (frames[id] = shoot(ph, { clean: true })); };
  /* 一天的足跡：照片排成小路 */
  function map(list) {
    const b = new Buf(CW, CH), q = list.slice(0, 9), n = q.length, rows = Math.ceil(n / 3), at = q.map((_, i) => { const r = i / 3 | 0, m = Math.min(3, n - r * 3), c = r % 2 ? m - 1 - i % 3 : i % 3; return [80 + (c - (m - 1) / 2) * 52, CH / 2 + (r - (rows - 1) / 2) * 37 + (c % 2 ? -4 : 3)]; }); fill(b, 0, 0, CW, CH, (x, y, i, j) => step(R('#d8b88a #e6caa0 #f2dcb8 #faeacc'), .62 + (noise(x * .05, y * .05) - .5) * .7 - Math.hypot(x - 80, y - 60) / 420, i, j, .6));
    for (let i = 1; i < n; i++) { const [x0, y0] = at[i - 1], [x1, y1] = at[i], m = Math.hypot(x1 - x0, y1 - y0) / 6; for (let j = 0; j <= m; j++) { const u = j / m, s = j % 2 ? 2 : -2, X = lerp(x0, x1, u) + (y1 - y0) / m / 6 * s, Y = lerp(y0, y1, u) + Math.sin(u * Math.PI) * 5 - (x1 - x0) / m / 6 * s; b.rect(X, Y, 2, 2, C('#a86a44')); } }
    q.forEach((ph, i) => { const s = framed(ph), [x, y] = at[i]; b.rect(x - 21, y - 16, 42, 33, C('#5a3828')); b.rect(x - 20, y - 15, 40, 31, C('#fff8ea')); if (s) for (let v = 0; v < 27; v++) for (let u = 0; u < 36; u++) b.set(x - 18 + u, y - 13 + v, s.get(u * CW / 36 + 2 | 0, v * CH / 27 + 2 | 0)); }); return b;
  }
  /* 圖鑑用的小肖像 */
  function face(id, dark) { const b = new Buf(56, 46), f = FRIEND[id]; f.draw(b, 1, id === 'cat' ? 26 : 28, 43, 1); if (dark) b.d.forEach((c, i) => { if (c) b.d[i] = C('#8a6a5c'); }); return b.outline(PAL.line); }
  function item(id) { const b = new Buf(40, 40); DRAW[id](b, 1.7, 20 / 1.7, 37 / 1.7, .3); return b.outline(PAL.line); }
  return { spot, bundle, pixelate, load, map, face, item, framed, date, PLACE, FRIEND, EVENT, GIFT, GIFTS, PROP, shoot, obj, isNight, stamp };
})();

/* ---------- 行程：什麼時候溜出去、去了哪裡。只看時間和存檔，不需要遊戲開著 ---------- */
const TRIP = (() => {
  const MIN = 6e4, WAIT = 20 * MIN, day0 = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d; }, next = t => { const d = new Date(t); d.setDate(d.getDate() + 1); return day0(d); };
  const key = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const IN = ['desk', 'kitchen', 'living'], MID = ['balcony', 'grass', 'puddle'], END = ['konbini', 'roof'];
  const FULL = 24;                                                       // 一天最多幾張
  const latest = d => d + 19.5 * 60 * MIN;                               // 太晚就明天再去
  /* 一趟：先在家裡逛，再到外面，最後找個高處或亮的地方 */
  function route(seed, start, n, gap, b = {}, like = []) {
    const fav = Object.keys(DEX.L).filter(w => b.f && DEX.L[w][1] === b.f), mode = GARB[b.g], pal = p => EV(p).some(e => fav.includes(e[0])), far = b.t === 'scarf', r = i => hash(seed + i * 17, i + 3), take = (a, i) => { const W = p => 1 + (like.includes(p) ? 1.4 : 0) + (pal(p) ? 3 : 0) + (mode?.at.includes(p) ? 1.6 : 0) + (b.t === 'leaf' && (p === 'puddle' || p === 'grass') ? 9 : 0); let v = r(i) * a.reduce((s, p) => s + W(p), 0), j = a.findIndex(p => (v -= W(p)) < 0); return a.splice(j < 0 ? 0 : j, 1)[0]; }, a = IN.slice(), m = MID.slice(), z = END.slice(), ps = n > 4 ? [take(a, 1), take(a, 2), take(m, 3), take(m, 4), take(z, 5)] : [take(a, 1), take(m, 2), take(m, 3), take(z, 4)]; let t = start; if (far) ps.splice(ps.length - 1, 0, 'forest'); if (b.f === 'worm') ps.splice(1, 0, take(a.length ? a : m, 6));
    const stops = ps.map((p, i) => { const s = { t, p, e: event(p, r(i + 20), t) }; t += (gap[0] + r(i + 40) * (gap[1] - gap[0])) * MIN | 0; return s; }); return { start, end: t, stops, got: 0 };
    function event(p, q, t) { const E = EV(p), d = new Date(t), h = d.getHours() + d.getMinutes() / 60; let I = E.map((e, i) => i).filter(i => DEX.fits(E[i], h)); if (b.c === 'bell') { const J = I.filter(i => CAM.FRIEND[E[i][0]]); if (J.length) I = J; } const W = i => DEX.odds(E[i]) * (fav.includes(E[i][0]) ? 9 : 1) * (mode?.pal.includes(E[i][0]) ? 5 : 1); let v = q * I.reduce((a, i) => a + W(i), 0); return I.find(i => (v -= W(i)) < 0) ?? I[0]; }
  }
  const EV = p => CAM.EVENT[p];
  const seedOf = (s, d) => Math.imul(Math.round(d / 864e5), 7919) + (s.born / 1000 | 0) % 99991;
  const plan = (s, d) => { const q = seedOf(s, d); return route(q, d + (s.bag?.t === 'lantern' ? 19 + hash(q, 2) * .4 : (s.nature === 'owl' ? 13 : 10) + hash(q, 2) * 5) * 60 * MIN, 5, [25, 50], { ...s.bag, g: CLOSET.on(s, d + 12 * 60 * MIN) }, NATURE[s.nature]?.like); };
  const shift = (T, dt) => { T.start += dt; T.end += dt; T.stops.forEach(x => x.t += dt); return T; };
  /* 排好下一趟。from = 你最後看著牠的時間 */
  function ensure(s, from) {
    if (s.trip) return s.trip; let d = day0(from); if (s.tripDay === key(d)) d = next(d); let T = plan(s, d);
    if (T.start < from + WAIT) { if (from + WAIT < latest(d)) shift(T, from + WAIT - T.start); else T = plan(s, next(d)); } return s.trip = T;
  }
  const started = (s, now) => !!s.trip && now >= s.trip.start, out = (s, now = Date.now()) => started(s, now) && now < s.trip.end;
  const at = (s, now = Date.now()) => out(s, now) ? s.trip.stops.filter(x => x.t <= now).pop() : null;
  const album = (s, t) => { const d = key(t); let a = s.album.find(a => a.d === d); if (!a) { s.album.unshift(a = { d, ph: [], seen: 0 }); s.album.sort((x, y) => x.d < y.d ? 1 : -1); s.album.length = Math.min(s.album.length, 40); } return a; };
  function snap(s, ph) { const a = album(s, ph.t); if (a.ph.length < FULL) { a.ph.push(ph); a.ph.sort((x, y) => x.t - y.t); } return a; }
  /* 把走過的地方變成照片、朋友和紀念品 */
  function collect(s, now) {
    const T = s.trip; let n = 0; if (T.got < T.stops.length && T.start <= now && !T.b) { const b = s.bag || {}; T.b = b.f || b.c || b.t ? [b.f, b.c, b.t].map(v => v || '').join() : ' '; if (s.bag) { s.bag.f = s.bag.c = ''; } } while (T.got < T.stops.length && T.stops[T.got].t <= now) {
      const x = T.stops[T.got++], who = CAM.EVENT[x.p][x.e][0], g = CAM.GIFT[x.p], ph = { t: x.t, p: x.p, e: x.e, ...look(s, T, x.t) }; if (!T.gift && !s.gifts[g] && T.got > (T.b.includes('clover') ? 0 : 1)) { T.gift = g; s.gifts[g] = x.t; ph.g = g; }
      if (CAM.FRIEND[who]) { const n = s.friends[who] = (s.friends[who] || 0) + 1; if (n === 1) { ph.new = 1; (T.met || (T.met = [])).push(who); } } snap(s, ph); if (T.b.includes('film')) snap(s, { ...ph, t: x.t + 9e4, v: 'pov', g: undefined }); n++; s.xp += 4;
    } return n;
  }
  const look = (s, T, t = Date.now()) => ({ ...(CLOSET.on(s, t) ? { c: CLOSET.on(s, t) } : {}), ...(s.nature ? { n: s.nature } : {}), ...(s.morph ? { m: s.morph } : {}), ...(s.hatched && youngOf(s) ? { y: +youngOf(s).toFixed(1) } : {}), ...(T?.b?.trim() ? { b: T.b } : {}) });
  function finish(s) { const T = s.trip, n = T.stops.length; s.trip = null; s.tripDay = key(T.start); s.energy = Math.max(28, s.energy - n * 4); s.mood = clamp(s.mood + 12, 0, 100); s.log.unshift({ t: T.end, k: ['溜出去逛了 {0} 個地方，裝作沒出過門。', n] }); s.log.length = Math.min(s.log.length, 40); return { n, gift: T.gift || null, met: T.met || [], end: T.end }; }
  /* 從上次見面補到現在。回傳最近一趟的結果；牠還在外面就回傳 null */
  function catchUp(s, now = Date.now(), cut = 0) {
    if (s.egg?.main) { s.last = now; return null; }
    let last = null, from = Math.min(s.last || now, now); if (now - from > 7 * 864e5) { from = now - 7 * 864e5; s.trip = null; s.tripDay = ''; }
    for (let i = 0; i < 12; i++) { const T = ensure(s, from); if (T.start > now) break; if (cut > T.start && cut < T.end) { T.stops = T.stops.filter(x => x.t <= cut); T.end = cut; } collect(s, now); if (now < T.end) return null; from = T.end; last = finish(s); } return last;
  }
  /* 你正看著牠：牠不敢走，往後延 */
  function hold(s, now = Date.now()) { if (s.egg?.main) return; ensure(s, now); if (!started(s, now) && s.trip.start < now + WAIT / 2) { if (now + WAIT < latest(day0(now))) shift(s.trip, now + WAIT - s.trip.start); else { s.trip = null; s.tripDay = key(now); ensure(s, now); } } }
  const sneak = (s, now = Date.now()) => { s.trip = route((now / 1000 | 0) % 999983, now, 4, [12, 25], { ...s.bag, g: CLOSET.on(s, now) }, NATURE[s.nature]?.like); collect(s, now); };
  /* 快轉：一整趟現在就走完，半分鐘看完。時間往回放，照片都是「剛剛」拍的。今天本來要去的那趟不受影響 */
  function dash(s, now = Date.now()) {
    if (out(s, now)) { const T = s.trip, L = T.stops.filter(x => x.t > now), a = T.stops.filter(x => x.t <= now).pop().t, from = T.start; L.forEach((x, i) => { x.t = Math.round(a + (now - a) * (i + 1) / (L.length + 1)); }); T.end = now; collect(s, now); return { ...finish(s), from }; }
    const lo = day0(now) + MIN, day = s.tripDay, T = route((now / 1000 | 0) % 999983, Math.max(lo, now - 95 * MIN), 5, [15, 22], { ...s.bag, g: CLOSET.on(s, now) }, NATURE[s.nature]?.like), k = Math.min(1, (now - lo) / (T.end - T.start)), t0 = T.start, d = now - (T.end - t0) * k; T.stops.forEach(x => { x.t = Math.round(d + (x.t - t0) * k); }); T.start = T.stops[0].t; T.end = now; s.trip = T; collect(s, now); const r = finish(s); s.tripDay = day; return { ...r, from: T.start };
  }
  function home(s, now = Date.now()) { if (!out(s, now)) return null; s.trip.stops = s.trip.stops.filter(x => x.t <= now); s.trip.end = now; collect(s, now); return finish(s); }
  /* 接下來幾天的行程，給主畫面小工具用 */
  function ahead(s, now = Date.now()) { if (s.egg?.main) return []; const q = { born: s.born, nature: s.nature, garb: s.garb, over: s.over, wardrobe: s.wardrobe, bag: { ...s.bag }, trip: s.trip && { ...s.trip }, tripDay: s.tripDay }, o = []; let from = now; for (let i = 0; i < 6; i++) { const T = ensure(q, from); o.push({ a: Math.round(T.start), b: Math.round(T.end), s: T.stops.map(x => ({ ...x, ...look(s, { b: T.b || [q.bag.f, q.bag.c, q.bag.t].map(v => v || '').join().replace(/^,,$/, '') }, x.t) })) }); q.bag.f = q.bag.c = ''; from = T.end; q.trip = null; q.tripDay = key(T.start); } return o; }
  /* 換了行李，還沒出發的行程就重新想過 */
  const repack = s => { if (s.trip && Date.now() < s.trip.start) s.trip = null; };
  return { dash, FULL, look, repack, key, day0, ensure, catchUp, out, at, hold, sneak, home, ahead, album, snap, collect };
})();
