/* hamster.js — 和紙日本畫倉鼠。
   身體是一團軟軟的 3D 形狀（距離場，接縫會自己融在一起），每一幀照目前的像素密度逐格畫：淡墨陰影、細毛、和紙紋。
   坐著和趴著是同一副身體的兩端（up：1 坐、0 趴），中間可以滑順地過渡。 */
'use strict';
const SKIN = {
  gold:  ramp('#a05a2a #cc8240 #ecab5c #fac884 #ffe4b4'),
  orange:ramp('#8e4a22 #b86c30 #dc9244 #f0b265 #ffd598'),
  cream: ramp('#b8988c #dcc4b4 #f4e6d6 #fff7ea #ffffff'),
  spot:  ramp('#3a221c #56342a #78493a #986450 #b8826a'),
  mouth: ramp('#7c2436 #9c3345 #c14e5b #d96b71 #e98a8a'),
  tongue:ramp('#b8475c #d9637a #f08496 #ffa3ae #ffc4c8'),
  paw:   ramp('#b0646a #d4868a #f0a8a6 #ffc6c0 #ffe0da'),
  line: hex('#6b4436')      // 線條全部統一啡色
};
/* 毛色：八種。g 主色、o 背色、c 肚子、s 斑、i 眼睛、p 毛色的排法、w 抽到的機率 */
const MORPHS = {
  '': { n: '雪白', d: '像剛落下來的雪，耳朵裡是粉紅色', w: 22, p: 'none', g: '#a89cac #cfc6d0 #ece6ea #fbf8f8 #ffffff', o: '#a599ab #cac0cc #e8e1e7 #f9f5f6 #ffffff', c: '#b3a5ae #d8ccd0 #f3ecec #fffcfa #ffffff', s: '#6e6470 #8c808c #aaa0aa #c4bbc4 #dcd5db', i: '#2a1216 #54262a #a04a50' },
  tangerine: { n: '布丁', d: '從頭到腳都是蛋黃色', w: 16, p: 'few', g: '#b8742a #e0a040 #f8c860 #ffde8c #fff2bc', o: '#a86424 #d08c34 #f0b44c #ffd074 #ffe8a4', c: '#c8a07a #ecc8a0 #fce8c4 #fff6e0 #ffffff', s: '#7a4a1c #9a6426 #ba8034 #d89c48 #f0b868' },
  golden: { n: '黃金', d: '奶油肚子、焦糖背，最經典', w: 16, p: 'spot', i: '#3a1a16 #5a2e24 #8a5240' },
  snow: { n: '雪球', d: '冬天會變白的那一種', w: 14, p: 'stripe', g: '#8e92a6 #b4b8c8 #d4d8e2 #eaedf2 #ffffff', o: '#80859c #a4a9bc #c4c9d6 #dde1ea #f4f6fa', c: '#aaa6b4 #cecad4 #ebe8ec #f9f8fa #ffffff', s: '#6a6878 #84828f #a09ea8 #bab8c0 #d2d0d6' },
  stripe: { n: '三線', d: '背上一條深色的路', w: 13, p: 'stripe', g: '#6a5a52 #8c7a6e #ae9c8c #ccbcaa #e6dac8', o: '#5c4e48 #7c6c62 #9e8c7e #beae9c #dccebc', c: '#aa9a92 #cfc2b8 #ece2d8 #faf4ec #ffffff', s: '#221a1c #30262a #44383a #5c4e4c #766660' },
  albino: { n: '乳牛', d: '白底黑塊，不會產奶', w: 13, p: 'cow', g: '#aca2a4 #d2c8c6 #f0e8e2 #fdf8f2 #ffffff', o: '#aca2a4 #d2c8c6 #f0e8e2 #fdf8f2 #ffffff', c: '#b0a6a6 #d6ccca #f2ece6 #fefaf6 #ffffff', s: '#1c181e #2a252c #3e3840 #565058 #726c72' },
  blizzard: { n: '銀狐', d: '整隻銀灰，像剛撣好的棉花', w: 10, p: 'none', g: '#767a8a #9a9eac #bcc0ca #d8dbe2 #f0f2f5', o: '#6a6e80 #8e92a2 #b0b4c0 #ced2da #e8eaef', c: '#9094a2 #b4b8c2 #d4d7de #ebedf1 #ffffff', s: '#5a5e70 #767a8a #9498a6 #b2b6c0 #ced1d8' },
  night: { n: '黑熊', d: '一身黑，胸口留一塊白', w: 8, p: 'chin', g: '#201c26 #322c3a #4a4352 #665e6e #887e8e', o: '#1a1720 #2a2532 #403948 #5a5262 #7a7080', c: '#a49ca4 #c8c0c4 #e8e2e2 #f8f4f0 #ffffff', s: '#131017 #1c1822 #27222e #342e3c #443d4e' },
  galaxy: { n: '星空', d: '傳說中的毛色，身上有會亮的星星', w: 4, p: 'star', g: '#1e2052 #2f3a80 #4658a8 #6480cc #96b4ec', o: '#1a1844 #2c2a70 #443c98 #6654bc #9480dc', c: '#3c3a78 #5a5ea4 #8290cc #b0c0e8 #dce8fc', s: '#14123a #1e1c52 #2c286c #3c3688 #5048a4', i: '#1c4a8a #44a0d8 #c0f0ff' }
};
const DYE0 = { gold: SKIN.gold, orange: SKIN.orange, cream: SKIN.cream, spot: SKIN.spot, iris: ramp('#3a1a16 #5a2e24 #8a5240') }; let worn = null;
/* 衣服：garb.js 填進來。畫的時候接在骨架上，所以轉頭、翻身、從上面看都會跟著動；顏色和皮膚無關，小工具可以把衣服單獨疊上去 */
const GARB = {}, CLOTH_LINE = SKIN.line; let garb = null;
/* 換上某個品系的顏色。每次畫之前呼叫，相同就什麼都不做 */
function wear(m, g) { garb = GARB[g] || null; if (worn === (m = MORPHS[m] ? m : '')) return; worn = m; const q = MORPHS[m], r = (k, v) => v ? ramp(v) : DYE0[k]; SKIN.gold = r('gold', q.g); SKIN.orange = r('orange', q.o); SKIN.cream = r('cream', q.c); SKIN.spot = r('spot', q.s); SKIN.iris = r('iris', q.i); SKIN.pat = q.p; }
wear('');
function newPose() {
  return {
    h: .35, x: 0, y: 0,        // h 朝向：0 右、π/2 面向玩家、π 左
    bend: 0, tailCurl: 0, tailLift: 0, wag: 0, wagF: 1.4,
    H: 13, pitch: 0, hv: .35, hy: 0, hp: .08, hr: 0,
    jaw: 0, lid: 0, joy: 0, pupil: .6, gx: 0, gy: 0, tongue: 0, tm: 0,
    sprawl: 0, paw: 0, paws: 0, blush: 0, tilt: .36, zoom: 1, pale: 0, walk: 0, fat: 1, flip: 0,
    phase: 0, t: 0, hold: 0, gasp: 0, mama: 0, young: 0,  // gasp = 嚇到瞪大眼； mama = 肚子裡有寶寶； hold = 兩手捧著東西吃；young 1 = 剛睡醒的寶寶：小小隻、頭更大、毛色還淡淡的
    up: null, food: 'seed'                       // up = 坐起來多少（null：看姿勢決定）；food = 手上捧著什麼
  };
}
/* 這個姿勢應該坐著還是趴著 */
const sitUp = P => P.flip > .4 ? 1 : P.walk > .3 || P.sprawl > .4 || P.H < 10.6 || Math.abs(P.bend) > .6 && P.lid > .5 ? 0 : P.hold > .4 || P.paws > .3 || P.tongue * (1 - P.tm) > .4 ? 1 : Math.sin(P.h) > .3 ? 1 : 0;

const GR = (() => {
  const SC = 1.55;                                                        // 一個身體單位 = 幾個世界單位
  const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, max = Math.max, min = Math.min, hyp = Math.hypot;
  const F3 = c => [c & 255, c >> 8 & 255, c >> 16 & 255], R3 = s => ramp(s).map(F3), mx = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const LINE = F3(SKIN.line), WASHI = F3(hex('#c4a878')), INKY = F3(hex('#8f857c')), WH = [255, 255, 255], EYE = F3(hex('#1d1416')), NOSE = F3(hex('#ee9a92')), BLUSH = F3(hex('#ff9d95'));
  const SNOW = R3('#e0c4bb #f2dfd7 #fdf3ec #ffffff'), PINK = R3('#e2918c #f3aea6 #ffc6bd #ffdcd4'), PALE = R3('#b9aca2 #d8cbbd #efe5d8 #fffaf0');
  const C = { seed: R3('#46302a #59403a #6d5148 #87675b'), seedw: R3('#d9c8b8 #ece0d2 #fbf5ea #ffffff'), carrot: R3('#b8542a #dc7434 #f29a4e #ffbe7c'), leaf: R3('#4f8a4a #6aa85c #86c274 #aad998'), corn: R3('#d9b478 #f0d8a4 #fff4d8 #ffffff') };
  /* 毛色 → 四階：暗、中、亮、最亮 */
  const inks = {}; const ink = () => inks[worn] || (inks[worn] = (() => { const q = MORPHS[worn], f = r => { const c = r.map(F3); return [c[1], mx(c[1], c[2], .75), mx(c[2], c[3], .45), mx(c[3], c[4], .25)]; }; if (!worn) return { g: SNOW, o: SNOW, c: SNOW, s: SNOW, i: EYE, dark: 0 }; const g = f(SKIN.gold), L = g[2][0] * .3 + g[2][1] * .59 + g[2][2] * .11; return { g, o: f(SKIN.orange), c: SNOW, s: f(SKIN.spot), i: q.p === 'star' ? [26, 34, 84] : EYE, i2: q.p === 'star' ? F3(SKIN.iris[1]) : 0, dark: L < 120 ? 1 : 0 }; })());

  /* ---- 矩陣 ---- */
  const mul = (a, b) => [0, 1, 2].map(i => [0, 1, 2].map(j => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j]));
  const ap = (m, v) => [m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2], m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2], m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2]];
  const inv = (m, v) => [m[0][0] * v[0] + m[1][0] * v[1] + m[2][0] * v[2], m[0][1] * v[0] + m[1][1] * v[1] + m[2][1] * v[2], m[0][2] * v[0] + m[1][2] * v[1] + m[2][2] * v[2]];
  const RX = a => [[1, 0, 0], [0, cos(a), -sin(a)], [0, sin(a), cos(a)]], RY = a => [[cos(a), 0, sin(a)], [0, 1, 0], [-sin(a), 0, cos(a)]], RZ = a => [[cos(a), -sin(a), 0], [sin(a), cos(a), 0], [0, 0, 1]];

  /* ---- 形狀：橢圓球 0、膠囊 1。攤平成數字陣列，跑起來才快 ---- */
  const MAX = 48; let prims = [], wi = 0, nA = 0; const F = new Float64Array(24 * MAX), A = new Int32Array(MAX), balls = [];
  function flat() {
    for (let i = 0; i < prims.length; i++) { const o = prims[i], q = i * 24;
      if (o.t) { o.br = sqrt(o.bb) / 2 + max(o.r[0], o.r[1]); o.bx = o.c[0] + o.b[0] / 2; o.by = o.c[1] + o.b[1] / 2; o.bz = o.c[2] + o.b[2] / 2; } else { [o.bx, o.by, o.bz] = o.c; o.br = max(o.r[0], o.r[1], o.r[2]); } o.br += o.k * .5 + .6;
      F[q] = o.t; F[q + 1] = o.c[0]; F[q + 2] = o.c[1]; F[q + 3] = o.c[2]; F[q + 16] = o.k; F[q + 17] = o.bx; F[q + 18] = o.by; F[q + 19] = o.bz; F[q + 20] = o.br * o.br;
      if (o.t) { F[q + 4] = o.b[0]; F[q + 5] = o.b[1]; F[q + 6] = o.b[2]; F[q + 7] = 1 / o.bb; F[q + 13] = o.r[0]; F[q + 14] = o.r[1] - o.r[0]; } else { for (let a = 0; a < 3; a++) { for (let b = 0; b < 3; b++) F[q + 4 + a * 3 + b] = o.m[b][a]; F[q + 13 + a] = 1 / o.r[a]; } } }
  }
  function map(x, y, z) {
    let d = 1e3, bd = 1e3;
    for (let i = 0; i < nA; i++) {
      const n = A[i], K = F[n + 16], px = x - F[n + 1], py = y - F[n + 2], pz = z - F[n + 3]; let q;
      if (F[n]) { const a = F[n + 4], b = F[n + 5], c = F[n + 6]; let h = (px * a + py * b + pz * c) * F[n + 7]; h = h < 0 ? 0 : h > 1 ? 1 : h; const e = px - a * h, f = py - b * h, g = pz - c * h; q = sqrt(e * e + f * f + g * g) - F[n + 13] - F[n + 14] * h; }
      else { const i0 = F[n + 13], i1 = F[n + 14], i2 = F[n + 15], a = (px * F[n + 4] + py * F[n + 5] + pz * F[n + 6]) * i0, b = (px * F[n + 7] + py * F[n + 8] + pz * F[n + 9]) * i1, c = (px * F[n + 10] + py * F[n + 11] + pz * F[n + 12]) * i2, k0 = sqrt(a * a + b * b + c * c), a2 = a * i0, b2 = b * i1, c2 = c * i2, k1 = sqrt(a2 * a2 + b2 * b2 + c2 * c2); q = k1 < 1e-6 ? -9 : k0 * (k0 - 1) / k1; }
      if (q < bd) { bd = q; wi = n; }
      if (d > 900) d = q; else { let h = .5 + .5 * (d - q) / K; h = h < 0 ? 0 : h > 1 ? 1 : h; d = d + (q - d) * h - K * h * (1 - h); }
    } return d;
  }

  /* ---- 手上捧的東西 ---- */
  const FOOD = {
    seed: (E, p, m) => E(20, p([0, 0, 0]), [3.2, 4.6, 2], .05, m, u => abs(abs(u[0]) - 1.5) < .55 ? C.seedw : C.seed),
    worm: (E, p, m) => { const k = mul(m, RZ(.5)); E(20, p([0, -.4, 0]), [2.7, 5, 2.4], .05, k, u => abs(u[1] - 1.6) < .4 && u[0] > 0 || abs(u[1] + 1.2) < .4 && u[0] < 0 ? [C.carrot[0], C.carrot[0], C.carrot[1], C.carrot[1]] : C.carrot); for (const a of [-.5, .1, .7]) E(21, p([-2.6 + sin(-a) * 2, 5.4, .2]), [.9, 2.4, .8], .4, mul(k, RZ(a)), () => C.leaf); },
    cricket: (E, p, m) => { for (const [x, y, z, r] of [[-1.7, .8, 0, 2.6], [1.8, 1, .2, 2.5], [0, 2.4, -.2, 2.3], [0, -1.4, .8, 2.7]]) E(20, p([x, y, z]), [r, r * .92, r * .9], .5, m, u => u[1] < -r * .5 ? C.seedw : C.corn); }
  };

  /* ---- 骨架 ---- */
  const B0 = [15.6, -2, 14.6, 14, 14], B1 = [10.4, -2.5, 17, 10.6, 15.4], L0 = [13.2, -5.2, 14, 12.8, 13], L1 = [9.2, -6.4, 15.6, 9, 14], HE = [12.8, 11, 13], S = {};
  let V, Vh, hc, bc, up, sx, sy, hw, hh, hd, pch, M, P, view;
  function build(p, o) {
    P = p; prims = []; balls.length = 0; M = ink(); const lid = clamp(p.lid), roll = clamp(p.flip / 2.85), yg = clamp(p.young || 0), mm = p.mama || 0; up = clamp(p.up ?? sitUp(p)); up = up * up * (3 - 2 * up);
    const wash = p.tongue * (1 - p.tm), hold = p.hold || 0, wide = p.gasp > .5 ? 1 : 0, th = p.h, run = p.walk, ph = p.phase * TAU, nap = clamp((abs(p.bend) - .5) / 1.2) * (1 - up), sg = p.bend < 0 ? -1 : 1;
    /* 翻肚子的時候轉過來面向你，往後躺 */
    let yaw = angDiff(Math.PI / 2, th); yaw = lerp(yaw, clamp(yaw, -.3, .3) + sin(ph) * .16, roll);
    const tip = -.9 * roll - p.pitch * .5 * (1 - up) + sin(ph * 2) * .02 * run, breath = sin(p.t * 2.6) * .22 * (1 + nap);
    sy = clamp((1 + (p.H - 13) * .022 * (1 - .4 * (1 - up))) * (1 - .1 * p.sprawl) * (1 - .06 * nap) * (1 + .05 * p.paws), .72, 1.16); sx = 1 / sqrt(sy); view = RX(p.tilt);
    V = mul(view, mul(RY(yaw), mul(RX(tip), RZ(sin(ph) * .05 * run)))); const piv = 13 * sy, o0 = ap(view, [0, abs(sin(ph)) * 1.1 * run + abs(sin(tip)) * 4 * roll + piv, 0]);
    const back9 = nap * 5, at = v => { const z = ap(V, [v[0] * sx, v[1] * sy - piv, v[2] * sx - back9]); return [z[0] + o0[0], z[1] + o0[1], z[2] + o0[2]]; }, R = (a, b, c) => [a * sx, b * sy, c * sx];
    const E = (g, c, r, k, m, col) => prims.push({ t: 0, g, c, r, k, m: m || V, col }), cap = (g, a, b, r0, r1, k) => { const X = at(a), Y = at(b), v = [Y[0] - X[0], Y[1] - X[1], Y[2] - X[2]]; prims.push({ t: 1, g, c: X, b: v, bb: max(.01, v[0] ** 2 + v[1] ** 2 + v[2] ** 2), r: [r0, r1], k }); };
    const mixUp = (a, b) => a.map((v, i) => lerp(b[i], v, up)), b0 = mixUp(B0, L0), b1 = mixUp(B1, L1); bc = at([0, 13, -2]);
    b0[2] += mm * 2.2; b0[4] += mm * 2; b1[2] += mm * 4; b1[3] += mm * 1.6; b1[4] += mm * 3.6;
    const curl = p.bend * .3 * (1 - up);                                   // 蜷起來：前半身往旁邊彎
    E(1, at([-sin(curl) * 2, b0[0], b0[1]]), R(b0[2] + breath, b0[3] + breath, b0[4] + breath), 1); E(1, at([0, b1[0], b1[1]]), R(b1[2] + breath * .5, b1[3], b1[4]), 6);
    E(7, at([sin(p.t * p.wagF * 8.8) * p.wag * 2.4, lerp(8.4 + p.tailLift * 3, 5.4, up), b1[1] - b1[4] + .5]), R(2, 1.9, 2.4), 1.2);
    // 頭
    const hs = 1 + .1 * yg, hv = p.hv * cos(th) * 1.15 * (1 - roll), ha = -(p.hy + hv * (.55 + .45 * up)) * (1 - .3 * roll) - p.bend * .42 * (1 - up); hw = HE[0] * hs; hh = HE[1] * hs; hd = HE[2] * hs;
    const ho = lerp(14.2 - nap * 2.6, 5, up), tw = ha * (1 - up) * .5; const hY = lerp(15.4, 26.4, up) - nap * 3.4 + clamp(p.hp, -.5, .5) * 2.2 * (1 - up) - p.sprawl * 2.6 + yg * 1.2, hZ = lerp(-4, 0, up) + cos(tw) * ho; const hx0 = sin(tw) * ho;
    Vh = mul(V, mul(RY(ha), mul(RX(-(p.hp - .06 + nap * .62) * lerp(1, .8, up) - tip * .45), RZ(p.hr)))); hc = at([hx0, hY, hZ]);
    const hp = v => { const q = ap(Vh, [v[0] * sx, v[1] * sy, v[2] * sx]); return [hc[0] + q[0], hc[1] + q[1], hc[2] + q[2]]; }; pch = clamp((p.fat - 1) / .32, 0, 1.15);
    E(2, hc, R(hw, hh, hd), lerp(6.5, 8, up), Vh);
    for (const q of [-1, 1]) E(2, hp([q * (7 + pch * 2.6), -4 - pch * 1.4, 4 + pch]), R(7.6 + pch * 2.6, 6.84 + pch * 2.9, 7.1 + pch * 2.4), 5, Vh);
    E(2, hp([0, -2.6, hd - 1.6]), R(4.2, 3.2, 4), 3.2, Vh);
    const flick = noise(p.t * 1.7, 5) > .8 ? sin(p.t * 34) * .22 : 0, fold = lid > .7 && p.joy < .4 ? .5 : wide ? -.4 : 0;
    for (const q of [-1, 1]) E(q < 0 ? 4 : 5, hp([q * hw * .7, hh * .84 + 1.7, -1.4]), R(5, 5.1, 1.7), 1.2, mul(Vh, mul(RZ(q * (-.4 - fold * .4 - (q > 0 ? flick : 0))), mul(RY(q * .28), RX(-.1 - fold * .5)))));
    // 手腳貼著身體表面放
    const surf = (x, y) => { let z = 2; for (const b of [b0, b1, [hY, hZ, hw, hh, hd], [hY - 4, hZ + 4, 14.6, 7.6, 7.6]]) { const e = 1 - (x / b[2]) ** 2 - ((y - b[0]) / b[3]) ** 2; if (e > 0) z = max(z, b[1] + sqrt(e) * b[4]); } return z; };
    const my = hY - 5, chest = max(7, my - 9), near = cos(th) >= -.05 ? -1 : 1;
    for (const q of [-1, 1]) {
      let ax = 3.4, ay = 0, az = 0; const go = (x, y, z, w) => { w = smooth(w); ax = lerp(ax, x, w); ay = lerp(ay, y, w); az = lerp(az, z, w); };
      if (wide) go(5.4, .55, 0, 1); if (roll) go(8, .35 + sin(p.t * 6 + q) * .12, 1, roll); if (p.paws > .01) go(9, .85, 2.6, p.paws); if (p.paw > .01 && q === near) go(18, 1.95 + sin(p.t * 13) * .22, 5, p.paw); if (hold > .01) go(3.9, .76, 2.5, hold); if (wash > .01) go(6, 1.2 + sin(p.t * 19 + q) * .22, 1, wash);
      const x = q * ax, y = chest + ay * (my - chest), z = surf(x, y) + .9 + az, sh = [q * b0[2] * .82, lerp(chest, chest + 3.4, .7), surf(b0[2] * .66, chest) - 1.6], d = hyp(sh[0] - x, sh[1] - y, sh[2] - z), t = min(1, (8 + (q === near ? p.paw * 5 : 0)) / d);
      /* 走路：對角的兩隻腳一起動 */
      const leg = f => { const a = ph + (f === q > 0 ? 0 : Math.PI); return [max(0, sin(a)) * 3 * run, cos(a) * 4 * run]; }, [fy, fz] = leg(true), dig = q === near ? p.paw : 0, FX = q * (7 + p.sprawl * 7), FZ = b0[1] + b0[4] * .74 + fz + dig * 3 + p.sprawl * 2, FY = 1.7 + fy + dig * 4;
      const a0 = [x + (sh[0] - x) * t, y + (sh[1] - y) * t, z + (sh[2] - z) * t], c0 = [q * 7.4, 8.4, FZ - 2.4], hand = [x, y, z], foot = [FX, FY, FZ];
      cap(q < 0 ? 10 : 11, a0.map((v, i) => lerp(c0[i], v, up)), hand.map((v, i) => lerp(foot[i], v, up)), 3, lerp(2.1, 1.9, up), 1.4);
      const [gy, gz] = leg(false); E(q < 0 ? 12 : 13, at([q * lerp(b1[2] * .6 + p.sprawl * 5, 8, up), 1.3 + gy, lerp(b1[1] - 2.4 + gz - p.sprawl * 5, b1[1] + b1[4] * .74, up)]), R(2.76, 1.5, 3.45), .8, mul(V, mul(RY(q * .25), RX(-.9 * roll))));
    }
    if (hold > .5) (FOOD[p.food] || FOOD.seed)(E, v => hp([v[0], v[1] - 8, hd + 2.4 + v[2]]), mul(Vh, RX(.1)));
    // 衣服：縫在頭上的小布球。f 往鼻子、u 往上、l 往旁邊
    if (garb) { const g = .8 * hs; garb.on({ H: (f, u, l, r, m = 0) => { const c = hp([-l * g, u * g, f * g]); balls.push(c[0], c[1], c[2], r * g, m); }, t: p.t, step: p.walk * sin(ph * 2), near: sin(th) }); }
    const w = v => [v[0] * SC, v[1] * SC, v[2] * SC], pt = (v, r) => { const c = w(at(v)); return { x: c[0], y: c[1], r: r * SC }; }, side = cos(th) < 0 ? -1 : 1;
    S.head = w(hc); S.top = w(hp([0, 13, 0])); S.tip = w(hp([0, -2.6, hd + 2])); S.body = pt([0, 12, -2], 13); S.rump = pt([0, 9, b1[1] - 5], 10); S.neck = pt([hx0 * .5, hY - 9, hZ * .6], 9); S.back = pt([0, lerp(L0[0] + L0[3] - 1, 19, up), lerp(-7, -12, up)], 0); S.side = side;
  }

  /* 毛色的排法。h 頭的座標、b 身體的座標 */
  const starry = (x, y) => { const i = Math.floor(x / 4.4), j = Math.floor(y / 4.4), a = hash(i, j + 40); return a > .52 && hyp(x - (i + .25 + hash(i, j) * .5) * 4.4, y - (j + .25 + hash(j, i + 9) * .5) * 4.4) < (a > .86 ? .8 : .52); };
  function fur(hd9, h, b) {
    const pat = SKIN.pat; if (!worn) return M.g; const e = (noise(h[0] * 1.6 + 30, h[1] * .7 + 30) - .5) * 1.2;
    if (hd9) {
      const x = h[0] + e, y = h[1] + e, ax = abs(x), z = h[2], muz = z > 1 && hyp(ax / 7.4, (y + 5.6) / 6.2) < 1;
      if (pat === 'none') return y > 5 ? M.o : M.g; if (pat === 'few') return muz ? M.c : y > 6 ? M.o : M.g;
      if (pat === 'spot') return muz || z > 1 && ax < 1.9 - (y + 2) * .16 && y < 8 && y > -4 ? M.c : ax > 8 && hyp((z - .6) / 2.3, (y + 3.6) / 3.8) < 1 ? M.s : y > 5 ? M.o : M.g;
      if (pat === 'stripe') return ax < 1.7 && y > 3.6 ? M.s : muz || z > 3 && ax > 4 && ax < 8 && y > 4.4 && y < 6.6 ? M.c : y > 5 ? M.o : M.g;
      if (pat === 'cow') return ax > 2.6 && y > -2.2 && (z > 0 || y > 2) && !(x > 0 && y > 7.6) ? M.s : M.c;
      if (pat === 'chin') return y > 5 ? M.o : M.g;
      if (pat === 'star') return y > 2.4 && starry(x + 60, y + z * .6) ? STAR : y > 5 ? M.o : M.g; return M.g;
    }
    const d = lerp((b[1] - 12.5) / 8, (-b[2] + 1) / 11, up) + e * .1, ax = abs(b[0] + e);
    if (pat === 'none') return d > .5 ? M.o : M.g; if (pat === 'chin') return up > .5 && b[2] > 3 && hyp(b[0] / 6.6, (b[1] - 9.4) / 6) < 1 + e * .1 ? M.c : d > .5 ? M.o : M.g;
    if (pat === 'cow') return d > -.35 && noise(b[0] * .15 + 3.4, b[1] * .13 + b[2] * .15 + 7.2) > .53 ? M.s : M.c;
    if (pat === 'star') return d > -.3 && starry(b[0] + 80, b[2] + b[1] * .7 + 80) ? STAR : d > .5 ? M.o : M.g;
    if (d < -.42 && hyp(b[0] / 10.5, up > .5 ? (b[1] - 12) / 13 : 0) < 1.05) return M.c; if (pat === 'stripe' && ax < 1.9 && d > .3) return M.s; return d > .5 ? M.o : M.g;
  }
  const STAR = [[255, 233, 138], [255, 240, 176], [255, 246, 200], [255, 255, 255]];

  /* ---- 畫 ---- */
  let cap = 0, zb, id, T, TW, TH, K, OX, OY, x0, x1, y0, y1; const rgbs = [];
  const LV = (r, l) => { l = l < 0 ? 0 : l > 1 ? 3 : l * 3; const i = l >= 2 ? 2 : l | 0; return mx(r[i], r[i + 1], l - i); };
  /* 疊色。畫在透明的地方會留下半透明，貼上去的時候才混合 */
  const over = (j, c, a) => { const o = T[j], b = (o >>> 24) / 255; if (a > 1) a = 1; const q = a + b * (1 - a); if (q <= 0) return; const v = a / q, w = 1 - v; T[j] = ((q > .99 ? 255 : Math.round(q * 255)) << 24 | Math.round(c[2] * v + (o >> 16 & 255) * w) << 16 | Math.round(c[1] * v + (o >> 8 & 255) * w) << 8 | Math.round(c[0] * v + (o & 255) * w)) >>> 0; };
  function seg(ax, ay, bx, by, w, c, a, ok) {
    w = max(w, 1.02); const m = w / 2 + 1, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-6;
    for (let y = max(0, Math.floor(min(ay, by) - m)); y <= min(TH - 1, max(ay, by) + m); y++) for (let x = max(0, Math.floor(min(ax, bx) - m)); x <= min(TW - 1, max(ax, bx) + m); x++) { let u = ((x + .5 - ax) * dx + (y + .5 - ay) * dy) / L; u = u < 0 ? 0 : u > 1 ? 1 : u; const e = x + .5 - ax - dx * u, f = y + .5 - ay - dy * u, j = y * TW + x; if (e * e + f * f < w * w / 4 && ok(j)) over(j, c, a); }
  }
  const poly = (p, w, c, a, ok) => { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], w, c, a, ok); };
  function ell(cx, cy, rx, ry, c, a, ok, soft = 0) { for (let y = max(0, Math.floor(cy - ry - 1)); y <= min(TH - 1, cy + ry + 1); y++) for (let x = max(0, Math.floor(cx - rx - 1)); x <= min(TW - 1, cx + rx + 1); x++) { const d = hyp((x + .5 - cx) / rx, (y + .5 - cy) / ry), j = y * TW + x; if (d < 1 && (!ok || ok(j, y))) over(j, c, soft ? a * min(1, (1 - d) / soft) : a); } }

  /* tgt：目標緩衝區；(ox, oy)：身體中心在地面的像素座標；k0：每單位像素數
     o.lift 離地多高、o.noShadow、o.cut 洞口、o.bust 把頭的中心放在 (ox, oy)、o.line 外框多濃 */
  function draw(tgt, p, ox, oy, k0, o = {}) {
    build(p, o); const k = k0 * p.zoom * (1 - .3 * (p.young || 0)); K = k * SC; T = tgt.d; TW = tgt.w; TH = tgt.h; ox = Math.round(ox); oy = Math.round(oy); if (o.bust) { ox = Math.round(ox - hc[0] * K); oy = Math.round(oy + hc[1] * K); } OX = ox; OY = oy;
    const W = TW, H = TH, N = W * H, ca = cos(p.tilt), sa = sin(p.tilt), cut = o.cut, deep = cut && ((z, y) => (z * ca - (oy - y - .5) / K * sa) * sa * K < cut.at * k0); if (cap < N) { cap = N; zb = new Float32Array(N); id = new Uint8Array(N); }
    if (!o.noShadow) { const s = abs(cos(p.h)) * (1 - up), rx = (16.4 + s * 5) * K, gy = oy + (o.lift || 0) * k0, q = min(1, (o.lift || 0) / 90), f = (bc[0] + hc[0]) * .4 * (1 - up) * K; ell(ox + f, gy - .3 * K, rx * (1 - q * .4), rx * (.3 + .1 * (1 - up)), F3(hex('#5a3a1e')), .42 * (1 - q * .5), (j, y) => T[j] && !(cut && y - oy < cut.at * k0 && !cut.see(j % W, y)), .42); }
    flat(); x0 = W; x1 = 0; y0 = H; y1 = 0; for (const q of prims) { const r = q.br * K; x0 = min(x0, ox + q.bx * K - r); x1 = max(x1, ox + q.bx * K + r); y0 = min(y0, oy - q.by * K - r); y1 = max(y1, oy - q.by * K + r); }
    for (let i = 0; i < balls.length; i += 5) { const r = balls[i + 3] * K; x0 = min(x0, ox + balls[i] * K - r); x1 = max(x1, ox + balls[i] * K + r); y0 = min(y0, oy - balls[i + 1] * K - r); y1 = max(y1, oy - balls[i + 1] * K + r); }
    x0 = max(0, Math.floor(x0) - 2); y0 = max(0, Math.floor(y0) - 2); x1 = min(W - 1, Math.ceil(x1) + 2); y1 = min(H - 1, Math.ceil(y1) + 2); if (x1 <= x0 || y1 <= y0) return S;
    for (let y = y0; y <= y1; y++) { zb.fill(-1e4, y * W + x0, y * W + x1 + 1); id.fill(0, y * W + x0, y * W + x1 + 1); }
    march(cut, deep); if (balls.length) sew(cut, deep); if (cut) crumbs(); ink9(o.line ?? .36, cut, deep); return S;
  }
  const Lx = -.36, Ly = .72, Lz = .59, B = 6;
  function march(cut, deep) {
    const W = TW, k = K, fz = .36 / k, soft = clamp((P.young || 0) - .4) * .5, pale = P.pale || 0, bl = clamp(.2 + P.blush * .8), n9 = prims.length;
    for (let ty = y0; ty <= y1; ty += B) for (let tx = x0; tx <= x1; tx += B) {
      const ux = (tx + B / 2 - OX) / k, uy = (OY - ty - B / 2) / k, pd = B * .72 / k + fz; let zl = 1e4; nA = 0; for (let i = 0; i < n9; i++) { const o = prims[i], e = ux - o.bx, f = uy - o.by, r = o.br + pd + (o.g < 4 ? 3 : 0); if (e * e + f * f < r * r) { A[nA++] = i * 24; zl = min(zl, o.bz - o.br); } } if (!nA) continue;
      let zp = -1e4;
      for (let y = ty; y < ty + B && y <= y1; y++) for (let x = tx; x < tx + B && x <= x1; x++) {
        const X = (x + .5 - OX) / k, Y = (OY - y - .5) / k; let z = -1e4, hit = 0, dm = 9, zm = 0; for (let i = 0; i < nA; i++) { const n = A[i], e = X - F[n + 17], f = Y - F[n + 18], q = F[n + 20] + 4 - e * e - f * f; if (q > 0) { const t = F[n + 19] + sqrt(q); if (t > z) z = t; } } if (z < zl) continue;
        for (let i = 0; i < 28; i++) { const d = map(X, Y, z); if (d < dm) { dm = d; zm = z; } if (d < .07) { hit = 1; break; } z -= d * .95; if (z < zl) break; }
        if (!hit) { if (dm > fz) continue; z = zm; map(X, Y, z); }
        const j = y * W + x; if (cut && deep(z, y) && !cut.see(x, y)) continue; const w = prims[wi / 24]; let g = w.g; const e = .35, a = map(X + e, Y - e, z - e), b = map(X - e, Y - e, z + e), c = map(X - e, Y + e, z - e), d = map(X + e, Y + e, z + e);
        let nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d; const nl = sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= nl; ny /= nl; nz /= nl; const lum = nx * Lx + ny * Ly + nz * Lz; let R, body = false, tint = 0;
        if (w.col) { const u = inv(w.m, [X - w.c[0], Y - w.c[1], z - w.c[2]]); R = w.col(u); }
        else if (g < 10) { const h = inv(Vh, [X - hc[0], Y - hc[1], z - hc[2]]), q = inv(V, [X - bc[0], Y - bc[1], z - bc[2]]); q[1] += 13; q[2] -= 2; body = true;
          if (g === 4 || g === 5) { const u = inv(w.m, [X - w.c[0], Y - w.c[1], z - w.c[2]]), n = inv(w.m, [nx, ny, nz]); if (n[2] > .3 && hyp(u[0] / w.r[0], (u[1] + .5) / w.r[1]) < .7) { R = PINK; body = false; } else R = SKIN.pat === 'cow' ? M.s : M.o; } else R = g === 7 ? M.c === M.g ? M.g : SKIN.pat === 'chin' || SKIN.pat === 'star' ? M.g : M.c : fur(g === 2, h, q);
          if (g === 2) { const t = hyp((abs(h[0]) - 11.4 - pch * 2) / 3.8, (h[1] + 2.2) / 2.2); if (t < 1 && h[2] > -2) tint = bl * (1 - t * t); } }
        else if (g < 12) { const L = sqrt(w.bb), t = ((X - w.c[0]) * w.b[0] + (Y - w.c[1]) * w.b[1] + (z - w.c[2]) * w.b[2]) / w.bb; if (t < .28) g = 14; body = (t - 1) * L / w.r[1] < lerp(-.1, -.35, up); R = body ? SKIN.pat === 'none' || SKIN.pat === 'few' || SKIN.pat === 'chin' || SKIN.pat === 'star' ? M.g : up > .5 && SKIN.pat !== 'cow' ? M.g : M.c : PINK; }
        else R = PINK;
        const gr = noise(X * .6 + 40, Y * .6 + 40) - .5; let q = .46 + lum * .5 + gr * .1; if (R === STAR) { rgbs[j] = glow(rgb(255, 246, 200)); zb[j] = z; id[j] = g; continue; }
        let col = LV(R, q); if (body && R === SNOW) col = mx(col, INKY, clamp(.52 - lum) * .28); if (soft && body) col = mx(col, LV(SNOW, q), soft); if (pale > .02 && body) col = mx(col, LV(PALE, q + (noise(X * 2, Y * .8) - .5) * .5), pale * .75);
        col = mx(col, WASHI, .06 + (1 - nz) * .1 + (noise(X * 3, Y * .7) - .5) * .09); if (tint) col = mx(col, BLUSH, tint * .8); if (cut && deep(z, y)) col = mx(col, F3(PAL.dark), cut.dim);
        zb[j] = z; id[j] = g; rgbs[j] = (255 << 24 | col[2] << 16 | col[1] << 8 | col[0]) >>> 0;
      }
    }
  }
  /* 衣服的小布球，直接跟身體比前後 */
  function sew(cut, deep) {
    const W = TW, k = K; for (let i = 0; i < balls.length; i += 5) {
      const r = max(balls[i + 3], .62 / k), cx = OX + balls[i] * k, cy = OY - balls[i + 1] * k, rp = r * k, mat = garb.c[balls[i + 4]], gl = mat[2] >>> 24 === 0xfe;
      for (let y = max(y0, Math.ceil(cy - rp - .5)); y <= min(y1, cy + rp - .5); y++) for (let x = max(x0, Math.ceil(cx - rp - .5)); x <= min(x1, cx + rp - .5); x++) {
        const dx = (x + .5 - cx) / rp, dy = (cy - y - .5) / rp, q = 1 - dx * dx - dy * dy; if (q < 0) continue; const nz = sqrt(q), z = balls[i + 2] + nz * r, j = y * W + x; if (z <= zb[j] || cut && deep(z, y) && !cut.see(x, y)) continue;
        const lum = dx * Lx + dy * Ly + nz * Lz, l = clamp(.42 + lum * .5 + (noise(x / k * 1.3, y / k * 1.3) - .5) * .16, 0, .999) * 4, n = l | 0; zb[j] = z; id[j] = 40 + balls[i + 4]; let c = gl ? mat[n] : mix(mat[n], mat[min(4, n + 1)], l - n); if (cut && deep(z, y)) c = mix(c, PAL.dark, cut.dim); rgbs[j] = c;
      } }
  }
  /* 被洞口切斷、浮在外面的小碎片不要留 */
  function crumbs() {
    const W = TW, w = x1 - x0 + 1, seen = new Uint8Array(w * (y1 - y0 + 1)), all = []; let most = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const s = (y - y0) * w + x - x0; if (seen[s] || !id[y * W + x]) continue; const q = [y * W + x]; seen[s] = 1; for (let i = 0; i < q.length; i++) { const X = q[i] % W, Y = (q[i] - X) / W; for (const [u, v] of [[X - 1, Y], [X + 1, Y], [X, Y - 1], [X, Y + 1]]) { if (u < x0 || v < y0 || u > x1 || v > y1) continue; const m = (v - y0) * w + u - x0; if (!seen[m] && id[v * W + u]) { seen[m] = 1; q.push(v * W + u); } } } all.push(q); most = max(most, q.length); }
    for (const q of all) if (q.length < most * .12) for (const j of q) id[j] = 0;
  }
  /* 線、毛尖、細毛和臉 */
  function ink9(la, cut) {
    const W = TW, k = K, edge = [], free = cut ? j => id[j] : () => true, skin = i => i && i < 40; let nb;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const j = y * W + x, L = x > x0 ? id[j - 1] : 0, R = x < x1 ? id[j + 1] : 0, U = y > y0 ? id[j - W] : 0, D = y < y1 ? id[j + W] : 0; if (id[j]) { T[j] = rgbs[j]; if (!L || !R || !U || !D) edge.push(x, y); } else if (nb = L || R || U || D) { if (!cut || cut.see(x, y) || nb) over(j, LINE, skin(L) || skin(R) || skin(U) || skin(D) ? la : 1); } }
    for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) { const j = y * W + x, g = id[j]; if (!g) continue; let e = 0; for (let n = 0; n < 4; n++) { const q = n === 0 ? j - 1 : n === 1 ? j + 1 : n === 2 ? j - W : j + W, o = id[q], dz = zb[q] - zb[j]; if (!o) continue; if (o >= 40 || g >= 40) { if (o !== g && dz > .3 || dz > 2.4) e = max(e, g >= 40 && o >= 40 ? .5 : .8); continue; } if (o === g) { if (dz > 5) e = max(e, .24); continue; }
        if (g < 8 && o < 8 && dz < 1.4 || g === 14 && (o < 4 || o === 10 || o === 11) || o === 14 && (g < 4 || g === 10 || g === 11) || dz < 0) continue; e = max(e, .3); } if (e) over(j, LINE, e); }
    const lite = M.dark ? LV(M.g, 1) : WH, px = Math.round;
    for (let i = 0; i < edge.length; i += 6) { const x = edge[i], y = edge[i + 1], j = y * W + x; if (id[j] > 3 || (OY - y) / k < 2) continue; const cx = OX + bc[0] * k, cy = OY - (y < OY - hc[1] * k ? hc[1] : bc[1]) * k, a = Math.atan2(y - cy, x - cx), b = a + (cos(a) > 0 ? .55 : -.55) + (hash(px(a * 60), 5) - .5) * .7, l = (.7 + hash(px(a * 60), 2) * 1.3) * k, c = F3(rgbs[j]); seg(x + .5, y + .5, x + .5 + cos(b) * l, y + .5 + sin(b) * l, 1, c, .55, q => !id[q] && !cut); }
    const pr = (c, m, v) => { const q = ap(m, v); return [OX + (c[0] + q[0]) * k, OY - (c[1] + q[1]) * k]; };
    if (k > 1) for (let i = 0; i < 70; i++) { const hd9 = i % 2, u = hash(i, 3) * 6.283, v = Math.acos(1 - hash(i, 9) * 1.5), n = [sin(v) * cos(u), sin(v) * sin(u), cos(v)]; if (hd9 && abs(n[0]) < .75 && n[1] < .45 && n[2] > 0) continue; const m = hd9 ? Vh : V, q = ap(m, n); if (q[2] < .15) continue; const r = hd9 ? [hw, hh, hd] : [14.4, 13.6, 14], a = pr(hd9 ? hc : bc, m, [n[0] * r[0] * sx, n[1] * r[1] * sy, n[2] * r[2]]), l = (1.2 + hash(i, 5) * 1.4) * k, d = (hash(i, 6) - .5) * .8 + n[0] * .5; seg(a[0], a[1], a[0] + d * l, a[1] + l, 1, i % 3 && !M.dark ? LINE : lite, M.dark ? .16 : .13, q => id[q] && id[q] < 4); }
    if (!cut || cut.dim < .8) face(cut);
  }
  function face(cut) {
    const k = K, ok = q => id[q] === 2, near = q => id[q] && id[q] < 10, wall = q => cut ? id[q] && id[q] < 40 : id[q] < 40, tl = .34 * k, lid = clamp(P.lid), LN = M.dark ? LV(M.g, .95) : LINE, r3 = Math.round;
    const on = (x, y, lift = .3) => { const z = sqrt(max(.02, 1 - (x / hw) ** 2 - (y / hh) ** 2)) * hd + lift, v = ap(Vh, [x * sx, y * sy, z * sx]), n = ap(Vh, [x / hw / hw, y / hh / hh, z / hd / hd]); return [OX + (hc[0] + v[0]) * k, OY - (hc[1] + v[1]) * k, n[2] / hyp(n[0], n[1], n[2])]; };
    const at = (x, y, z) => { const v = ap(Vh, [x * sx, y * sy, z * sx]); return [OX + (hc[0] + v[0]) * k, OY - (hc[1] + v[1]) * k]; }, fw = Vh[2][2], nz = hd + 2.2, wide = P.gasp > .5 && lid < .5, twitch = sin(P.t * 9) * .3;
    if (k > .8) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const y = -1.4 - i * 2, a = on(q * (hw * .74 + pch * 2.4), y); if (a[2] < .03 || fw < -.1) continue; const b = at(q * (hw * .74 + 8 + pch * 3), y + (1 - i) * 2.1 + twitch, hd * .3); seg(a[0], a[1], b[0], b[1], 1, LN, .42, wall); }
    for (const q of [-1, 1]) {
      const o = on(q * 7.8 * (1 + pch * .03), 1.2); if (o[2] < .1) continue; const f = .5 + .5 * clamp(o[2] * 1.35), X = r3(o[0]), Y = r3(o[1]), r = 2.1 * k * (1 + (P.pupil - .6) * .16) * (1 + .08 * (P.young || 0));
      if (wide) { const R = 2.9 * k; ell(X, Y, R * f + .6, R + .6, LINE, 1, ok); ell(X, Y, max(1, R * f - .5), max(1, R - .5), WH, 1, ok); ell(X, Y, max(.8, R * .26), max(.8, R * .26), EYE, 1, ok); continue; }
      if (lid > .6) { const w = 2.1 * k, joy = P.joy > .35, p = []; for (let i = -3; i <= 3; i++) { const t = i / 3; p.push([X + t * w * f, Y + (joy ? .5 - (1 - t * t) * 1.5 : (1 - t * t) * 1.1 - .3) * k]); } poly(p, tl, M.dark ? LN : EYE, .95, ok); continue; }
      ell(X, Y, r * f * 1.35, r * 1.35, M.dark ? LN : LINE, M.dark ? .5 : .3, ok, .4); const top = Y + (lid * 2 - 1) * r * 1.1; ell(X, Y, r * f, r * 1.1, M.i, 1, lid > .12 ? (j, y) => id[j] === 2 && y + .5 > top : ok); if (lid > .12) seg(X - r * f, top, X + r * f, top, tl, M.dark ? LN : EYE, .9, ok);
      if (lid < .5) { const b = max(r * .3, .6), gx = P.gx * r * .3, gy = -P.gy * r * .22; ell(X - r * f * .32 + gx, Y - r * .42 + gy + lid * r, b, b, WH, 1, ok); if (k > 1.9) ell(X + r * f * .3 + gx, Y + r * .5 + gy, r * (M.i2 ? .6 : .42) * f, r * (M.i2 ? .34 : .24), M.i2 || [143, 130, 144], M.i2 ? .95 : .7, ok); }
    }
    if (fw < .04) return; const s = .75, my = -2.6, n = at(0, my + max(0, sin(P.t * 9)) * .16, nz), g = max(P.jaw, wide ? .4 : 0); ell(n[0], n[1], .94 * k + .2, .64 * k + .2, NOSE, 1, near); seg(...at(0, my - .6, nz), ...at(0, my - 1.6 * s, nz), tl * .85, LN, .85, near);
    if (g > .12) { const o = at(0, my - (1.9 + g * 1.5) * s, nz - .4), w = (1.35 + g * .7) * s * k, h = (.6 + g * 1.7) * s * k; ell(o[0], o[1], w + tl * .5, h + tl * .5, LINE, 1, near); ell(o[0], o[1], max(.6, w - tl * .3), max(.6, h - tl * .3), [161, 63, 64], 1, near); if (h > 1.6) ell(o[0], o[1] + h * .5, w * .7, h * .42, [245, 143, 134], 1, near); }
    for (const q of [-1, 1]) poly([[0, -1.6], [q * .75, -2.4], [q * 1.6, -2.4], [q * 2.3, -1.6]].map((a, i) => at(a[0] * s, my + a[1] * s, nz - i * .35)), tl * .85, LN, .85, near);
    const tg = P.tongue * P.tm; if (tg > .15) { const o = at(0, my - 2.6 * s - tg * .7, nz + .3); ell(o[0], o[1], max(1, .95 * k), max(1, (.6 + tg) * k), [244, 140, 146], 1, near); }
  }
  /* 大頭照：頭的中心放在 (cx, cy)，外框畫濃一點，縮小了也看得清楚 */
  const bust = (b, p, cx, cy, k, o) => draw(b, Object.assign(p, { up: p.up ?? 1 }), cx, cy, k, { noShadow: true, bust: 1, line: 1, ...o });
  return { draw, bust };
})();
