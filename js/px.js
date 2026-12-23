/* px.js — 像素工具：顏色、雜訊、點陣緩衝區。所有美術都在這個格子上用程式畫出來。 */
'use strict';
const DENSITIES = [64, 96, 128, 160, 192];    // 畫面有多細：128 個世界單位佔幾個像素
const UNIT = 128;                             // 世界單位：倉鼠全長約 128 單位
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

/* 顏色一律打包成 0xAABBGGRR；AA=0xFE 代表自體發光（不受環境光影響） */
const rgb = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
const hex = h => { const n = parseInt(h.slice(1), 16); return rgb(n >> 16, (n >> 8) & 255, n & 255); };
const glow = c => ((c & 0xffffff) | 0xfe000000) >>> 0;
const ramp = s => s.split(' ').map(hex);
const mix = (a, b, t) => rgb(
  lerp(a & 255, b & 255, t) | 0, lerp((a >> 8) & 255, (b >> 8) & 255, t) | 0, lerp((a >> 16) & 255, (b >> 16) & 255, t) | 0);

/* 把 c 疊在 o 上面 */
const lay = (o, c) => { const a = c >>> 24; return a > 253 || !o ? c : mix(o, c, a / 255); };

const hash = (x, y = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise(x, y = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

class Buf {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  clear(c = 0) { this.d.fill(c); }
  set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  /* 直接貼上（0 = 透明；半透明的毛尖和鬍鬚會混進底色） */
  blit(s, ox, oy) {
    ox = Math.round(ox); oy = Math.round(oy);
    const x0 = Math.max(0, -ox), x1 = Math.min(s.w, this.w - ox), y0 = Math.max(0, -oy), y1 = Math.min(s.h, this.h - oy);
    for (let y = y0; y < y1; y++) { let a = y * s.w + x0, b = (y + oy) * this.w + ox + x0; for (let x = x0; x < x1; x++, a++, b++) { const c = s.d[a]; if (c) this.d[b] = lay(this.d[b], c); } }
  }
  /* 著色器式繪圖：fn(單位座標 x,y) → 顏色或 0。k = 每單位幾像素 */
  paint(k, x0, y0, x1, y1, fn) {
    const a = Math.max(0, Math.floor(x0 * k)), b = Math.min(this.w, Math.ceil(x1 * k)), c = Math.max(0, Math.floor(y0 * k)), d = Math.min(this.h, Math.ceil(y1 * k));
    for (let y = c; y < d; y++) for (let x = a; x < b; x++) { const v = fn((x + .5) / k, (y + .5) / k, x, y); if (v) this.d[y * this.w + x] = v; }
  }
  /* 1px 外框線 */
  outline(c) {
    const { w, h, d } = this, o = d.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!o[i] && ((x && o[i - 1]) || (x < w - 1 && o[i + 1]) || (y && o[i - w]) || (y < h - 1 && o[i + w]))) d[i] = c; }
    return this;
  }
}
