/* hamster.js — 倉鼠的骨架與像素渲染器。
   一副 3D 骨架（球鏈）→ 投影 → 依目前像素密度逐格上色。
   圓身體、大頭、短尾巴；頰囊會跟著吃飽的程度鼓起來。五種密度共用同一副骨架，所以比例和毛色永遠一致。 */
'use strict';
const SKIN = {
  gold:  ramp('#a05a2a #cc8240 #ecab5c #fac884 #ffe4b4'),
  orange:ramp('#8e4a22 #b86c30 #dc9244 #f0b265 #ffd598'),
  cream: ramp('#b8988c #dcc4b4 #f4e6d6 #fff7ea #ffffff'),
  spot:  ramp('#3a221c #56342a #78493a #986450 #b8826a'),
  mouth: ramp('#7c2436 #9c3345 #c14e5b #d96b71 #e98a8a'),
  tongue:ramp('#b8475c #d9637a #f08496 #ffa3ae #ffc4c8'),
  paw:   ramp('#b0646a #d4868a #f0a8a6 #ffc6c0 #ffe0da'),
  pale:  ramp('#a39a96 #c4bab2 #ddd5cb #efe9e0 #fffdf8'),
  line: hex('#2b131c')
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
  night: { n: '黑熊', d: '一身黑，胸口留一塊白', w: 8, p: 'chin', g: '#201c26 #322c3a #4a4352 #665e6e #887e8e', o: '#1a1720 #2a2532 #403948 #5a5262 #7a7080', c: '#a49ca4 #c8c0c4 #e8e2e2 #f8f4f0 #ffffff', s: '#131017 #1c1822 #27222e #342e3c #443d4e', l: '#0f0c13' },
  galaxy: { n: '星空', d: '傳說中的毛色，身上有會亮的星星', w: 4, p: 'star', g: '#1e2052 #2f3a80 #4658a8 #6480cc #96b4ec', o: '#1a1844 #2c2a70 #443c98 #6654bc #9480dc', c: '#3c3a78 #5a5ea4 #8290cc #b0c0e8 #dce8fc', s: '#14123a #1e1c52 #2c286c #3c3688 #5048a4', i: '#1c4a8a #44a0d8 #c0f0ff' }
};
const DYE0 = { gold: SKIN.gold, orange: SKIN.orange, cream: SKIN.cream, spot: SKIN.spot, line: SKIN.line, iris: ramp('#3a1a16 #5a2e24 #8a5240') }; let worn = null;
/* 衣服：garb.js 填進來。畫的時候接在骨架上，所以轉頭、翻身、從上面看都會跟著動；顏色和皮膚無關，小工具可以把衣服單獨疊上去 */
const GARB = {}, CLOTH_LINE = hex('#6b4436'); let garb = null;
/* 換上某個品系的顏色。每次畫之前呼叫，相同就什麼都不做 */
function wear(m, g) { garb = GARB[g] || null; if (worn === (m = MORPHS[m] ? m : '')) return; worn = m; const q = MORPHS[m], r = (k, v) => v ? ramp(v) : DYE0[k]; SKIN.gold = r('gold', q.g); SKIN.orange = r('orange', q.o); SKIN.cream = r('cream', q.c); SKIN.spot = r('spot', q.s); SKIN.iris = r('iris', q.i); SKIN.line = q.l ? hex(q.l) : DYE0.line; SKIN.pat = q.p; }
wear('');
/* 斑點：s = 沿身體的位置（0 髖部 → 50 頸部），a = 繞身體的角度，r = 半徑；依大小排序，低密度只取最大的幾顆 */
const BODY_SPOTS = (() => {
  const o = [];
  for (let i = 0; i < 240 && o.length < 34; i++) {
    const s = 1 + hash(i, 7) * 47, a = (hash(i, 19) * 2 - 1) * 1.75, r = 1.5 + hash(i, 31) * 1.7;
    if (o.every(p => Math.hypot(p.s - s, (p.a - a) * 12) > p.r + r + 1.5)) o.push({ s, a, r });
  }
  return o.sort((p, q) => q.r - p.r);
})();
const BIG_SPOTS = [[7, .62], [19, .8], [31, .55], [42, .9], [13, -.55], [26, -.7], [38, -.5], [24, 1.45], [10, 1.4], [24, .05]].map(([s, a]) => ({ s, a, r: 3 }));
const MID_SPOTS = BODY_SPOTS.reduce((o, p) => (o.length < 15 && o.every(q => Math.hypot(p.s - q.s, (p.a - q.a) * 12) > 8.4) && o.push(p), o), []);
/* 造型：頭身比例、耳朵、眼睛、毛長。換一款，所有動作都會跟著變 */
const STYLES = {
  round: { n: '圓圓', hs: 1.36, rb: 1, len: .58, ear: 1, eye: 1 },
  mochi: { n: '湯丸', hs: 1.5, rb: 1.1, len: .4, ear: .66, eye: .62, eyeY: -1.4, eyeOut: 1.6, flat: 1, line: '#6b4436', blush: .75, nowh: 1, leg: .86 },
  fluff: { n: '蓬蓬', hs: 1.3, rb: 1.02, len: .6, ear: .84, eye: .88, tuft: 1 },
  wild: { n: '真鼠', hs: 1.1, rb: .92, len: .68, ear: 1, eye: .8, snout: 2.4, slim: 1, line: '#3a2c30' },
  chibi: { n: '大眼', hs: 1.72, rb: .82, len: .42, ear: 1.16, eye: 1.3, blush: .45, sparkle: 1 }
};
let STY = STYLES.mochi; const setStyle = k => { STY = STYLES[k] || STYLES.round; };
const HEAD_SPOTS = [[-6, 0, 2.1], [-2, 6, 1.9], [-2, -6, 1.9], [4, 1.8, 1.7], [-9, 7, 2], [-9, -7, 2], [11, 3, 1.3], [11, -3, 1.3], [-6, 12, 1.7], [-6, -12, 1.7], [-11, 0, 1.6]];

function newPose() {
  return {
    h: .35, x: 0, y: 0,        // h 朝向：0 右、π/2 面向玩家、π 左
    bend: 0, tailCurl: 0, tailLift: 0, wag: 0, wagF: 1.4,
    H: 13, pitch: 0, hv: .35, hy: 0, hp: .08, hr: 0,
    jaw: 0, lid: 0, joy: 0, pupil: .6, gx: 0, gy: 0, tongue: 0, tm: 0,
    sprawl: 0, paw: 0, paws: 0, blush: 0, tilt: .36, zoom: 1, pale: 0, walk: 0, fat: 1, flip: 0,
    phase: 0, t: 0, hold: 0, mama: 0, young: 0   // mama = 肚子裡有寶寶； hold = 兩手捧著東西吃；young 1 = 剛睡醒的寶寶：小小隻、頭更大、毛色還淡淡的
  };
}

const LINE0 = SKIN.line;
const GR = (() => {
  let zb = new Float32Array(1), id = new Uint16Array(1), nxb = new Float32Array(1), nyb = new Float32Array(1), size = 0;
  const S = [], spine = [];     // 本幀所有球；脊椎每一節的位置，給圍巾和蝴蝶結用
  let n = 0, ca = 1, sa = 0;
  const view = (x, y, z) => [x, y * ca - z * sa, z * ca + y * sa];
  function put(p, r, part, fr, s, lp) {
    const o = S[n] || (S[n] = {}); n++;
    o.x = p[0]; o.y = p[1]; o.z = p[2]; o.r = r; o.part = part; o.f = fr; o.s = s; o.lp = lp;
  }
  const radB = d => STY.rb * (d < 18 ? lerp(14.5, 18.4, smooth(d / 18)) : d < 36 ? lerp(18.4, 17, smooth((d - 18) / 18)) : lerp(17, 14.6, (d - 36) / 14));
  /* 頭的比例；頰囊：吃得越飽越鼓 */
  const HSof = P => STY.hs * (1 + .16 * (P.young || 0)), pouch = P => clamp((P.fat - .8) / .38, 0, 1.25);
  function build(P, lod) {
    n = 0; ca = Math.cos(P.tilt); sa = Math.sin(P.tilt);
    const th = P.h, breath = Math.sin(P.t * 2.6) * .5, H0 = 16.6 + (P.H - 13) * .62, waddle = P.walk * .1 * Math.sin(P.phase * TAU);
    const frame = (psi, e) => {
      const c = Math.cos(psi), s = Math.sin(psi), ce = Math.cos(e), se = Math.sin(e);
      let R = [-s, 0, c], U = [-c * se, ce, -s * se];
      const f0 = P.flip + waddle; if (f0) { const cf = Math.cos(f0), sf = Math.sin(f0), U2 = U.map((u, i) => u * cf + R[i] * sf); R = R.map((r, i) => r * cf - U[i] * sf); U = U2; }
      return { T: view(c * ce, se, s * ce), U: view(...U), R: view(...R), w: [c * ce, se, s * ce], wr: R, wu: U };
    };
    // 身體：一顆圓圓的飯糰，從屁股往前到脖子
    const fw = [Math.cos(th), 0, Math.sin(th)], rt = [-Math.sin(th), 0, Math.cos(th)], bob = Math.abs(Math.sin(P.phase * TAU)) * 1.3 * P.walk;
    const hL = 15 * (STY.len / .58) ** .7, hip = [-hL * fw[0], H0 * (STY.rb < 1 ? lerp(1, STY.rb, .8) : 1) + bob, -hL * fw[2]];
    let p = hip.slice(), chest, shoulderF, neck, neckPsi; const hipF = frame(th - P.bend * .4, P.pitch * .9), st = 2.5; spine.length = 0;
    for (let d = 0; d <= 50; d += st) {
      const psi = th + P.bend * ((d - 20) / 40), f = frame(psi, P.pitch + (d > 30 ? .12 : .02)), r = radB(d) * (1 + .03 * P.sprawl) + (d > 8 && d < 38 ? breath * .8 : 0) + (P.mama ? P.mama * 9.5 * Math.exp(-(((d - 19) / 13) ** 2)) : 0);
      if (!P.flip) p[1] = Math.max(p[1], r - 2.2); put(view(...p), r, 1, f, d); if (STY.tuft && d > 2 && d % 5 === 0) for (let q = 0; q < 9; q++) { const a = q / 9 * TAU + (d / 5 % 2) * .35, o = r + .8 + Math.sin(q * 2.4 + d) * .7; for (let w = 0; w < 2; w++) put(view(...p.map((v, i) => v + (f.wu[i] * Math.cos(a) + f.wr[i] * Math.sin(a)) * (o + w * 1.5) - f.w[i] * (2 + w * 2.6))), 3 - w * 1.2, 1, f, d); } if (garb && d > 30) spine.push({ p: p.slice(), f, r, d });
      if (d === 35) { chest = p.slice(); shoulderF = f; } neck = p.slice(); neckPsi = psi;
      p = p.map((v, i) => v + f.w[i] * st * STY.len);
    }
    // 尾巴：短短一截，開心的時候會抖
    for (let i = 0; i < 4; i++) { const wag = P.wag * Math.sin(P.t * P.wagF * TAU * 1.4) * 1.5, psi = th - P.bend * .4 + wag, f = frame(psi, -.2 - P.tailLift), L = 13.4 + i * 1.7; put(view(...hip.map((v, j) => v - f.w[j] * L - (j === 1 ? 4 : 0))), 3.3 - i * .5, 9, f, 0); }
    // 頭先算好：洗臉和捧東西吃的時候，手要跟著臉走
    const psi = neckPsi + P.hy + P.hv * Math.cos(th) * 1.15, e = P.hp + P.pitch * .35;
    const c = Math.cos(psi), s = Math.sin(psi), ce = Math.cos(e), se = Math.sin(e), cr = Math.cos(P.hr), sr = Math.sin(P.hr);
    const F = [c * ce, se, s * ce], U0 = [-c * se, ce, -s * se], R0 = [-s, 0, c];
    const U = U0.map((u, i) => u * cr + R0[i] * sr), R = R0.map((r, i) => r * cr - U0[i] * sr);
    if (P.flip) for (let i = 0; i < 3; i++) { const cf = Math.cos(P.flip), sf = Math.sin(P.flip), u = U[i], r = R[i]; U[i] = u * cf + r * sf; R[i] = r * cf - u * sf; }
    const HS = HSof(P), hc = neck.map((v, i) => v + F[i] * 9 + (i === 1 ? 7 : 0)); if (!P.flip) hc[1] = Math.max(hc[1], 13 * HS);
    const hf = { T: view(...F), U: view(...U), R: view(...R) }, wd = (f, u, l) => hc.map((v, i) => v + (F[i] * f + U[i] * u + R[i] * l) * HS), at = (f, u, l) => view(...wd(f, u, l));
    const H = (f, u, l, r, part = 2) => put(at(f, u, l), r * HS, part, hf, 0, [f, u, l]);
    // 四肢：短短的，手腳是粉紅色
    const legs = [[1, 1, 0], [1, -1, .5], [0, 1, .5], [0, -1, 0]], near = Math.cos(th) >= -.05 ? 1 : -1, wash = P.tongue * (1 - P.tm), hold = Math.max(wash, P.hold || 0);
    for (const [fr, sd, off] of legs) {
      const f = fr ? shoulderF : hipF, o = fr ? chest : hip, ph = (P.phase + off) % 1, A = 6 * P.walk;
      let go, li = 0; if (ph < .62) go = A * (1 - 2 * ph / .62); else { const u = (ph - .62) / .38; go = -A + 2 * A * smooth(u); li = Math.sin(u * Math.PI) * 4 * P.walk; }
      const hipP = o.map((v, i) => v + f.wr[i] * sd * 9 - f.wu[i] * 8), out = (fr ? 10.5 : 13.5) + P.sprawl * 7, ahead = (fr ? 7 : 3) + go + (fr ? 1 : -1) * P.sprawl * 5;
      let foot = [o[0] + rt[0] * sd * out + fw[0] * ahead, 2.6 + li, o[2] + rt[2] * sd * out + fw[2] * ahead];
      if (P.flip) foot = o.map((v, i) => v + f.wr[i] * sd * 12 - f.wu[i] * 17 + fw[i] * ahead);
      const both = P.paws > .3, up = fr ? Math.max(P.paws, sd === near ? P.paw : 0) : 0, to = (q, w) => foot = foot.map((v, i) => lerp(v, q[i], smooth(w)));
      if (up > 0) { const wv = Math.sin(P.t * 13) * (both ? 0 : 3) * up, a = both ? 17 : 15, b = both ? 14 : 27 + wv; to([chest[0] + fw[0] * a + rt[0] * sd * b, chest[1] + (both ? 0 : 10 + wv), chest[2] + fw[2] * a + rt[2] * sd * b], up); }
      if (fr && hold > .02) { const rub = wash > .02 ? Math.sin(P.t * 19 + sd) : 0; to(wash > .02 ? wd(15.5 + rub, -3 + rub * 4.5, sd * 7.4) : wd(18, -11.4, sd * 3.6), hold); }
      const knee = hipP.map((v, i) => (v + foot[i]) / 2 + rt[i] * sd * 1.5), part = 10 + (fr ? 0 : 2) + (sd > 0 ? 0 : 1), lf = frame(th, 0), fat = lod < 1 ? 1.2 : 1;
      for (let i = 0; i <= 3; i++) put(view(...hipP.map((v, j) => lerp(v, knee[j], i / 3))), lerp(fr ? 5 : 7, 4.4, i / 3) * fat, part, lf, i * 2);
      for (let i = 1; i <= 3; i++) put(view(...knee.map((v, j) => lerp(v, foot[j], i / 3))), lerp(4.4, 3.2, i / 3) * fat, part, lf, 8 + i * 2);
      put(view(...foot), 3.3 * fat, part, lf, 30); if (!fr) put(view(...foot.map((v, i) => v + fw[i] * 3.4)), 2.9 * fat, part, lf, 30);
      if (lod >= 1 && !(fr && hold > .5)) for (let i = 0; i < 3; i++) { const a = (i - 1) * .55 + sd * .2, ca2 = Math.cos(a), sa2 = Math.sin(a), L = fr ? 4 : 6.6, v = up > .5; put(view(...(v ? [foot[0] + rt[0] * sa2 * L, foot[1] + ca2 * L, foot[2] + rt[2] * sa2 * L] : [foot[0] + (fw[0] * ca2 + rt[0] * sa2) * L, Math.max(1.3, foot[1] - 1), foot[2] + (fw[2] * ca2 + rt[2] * sa2) * L])), 1.4, part, lf, 31); }
    }
    // 頭：圓頭、短鼻子、兩邊的頰囊
    const pc = pouch(P), nib = Math.abs(Math.sin(P.t * 9)) * .35; H(-4, .5, 0, 13.6); H(1, 1, 0, 14); H(-1, -1.5, 5, 11.6); H(-1, -1.5, -5, 11.6);
    for (const l of [-1, 1]) { H(5, -4.4 - pc * .8, l * (6.4 + pc * 2.4), 8.6 + pc * 2.4); H(2, -5 - pc, l * (6 + pc * 3), 8 + pc * 2.6); }
    H(8, -1.4, 0, 9.4); H(12, -3.2, 0, 6.6); if (STY.snout) H(12 + STY.snout, -2.8, 0, 5.4); H(13.6, -4.4, 2.6, 4.4); H(13.6, -4.4, -2.6, 4.4); H(18.4 + (STY.snout || 0) * .5, -1.6 + nib * .5, 0, 1.9, 8); if (STY.tuft) for (const l of [-1, 1]) for (let q = 0; q < 6; q++) { const a = -.95 + q * .36; for (let w = 0; w < 2; w++) H(1 - w * 2.4, -4 + Math.sin(a) * (13 + w * 2.2) - (q < 3 ? pc : 0), l * (Math.cos(a) * (13 + w * 2.6) + 1.6 + pc * 2), 3.2 - w * 1.3); } if (STY.tuft) for (const l of [-3, 0, 3]) H(2 + Math.abs(l) * -.4, 14.6, l, 2.3);
    const ed = P.lid > .7 && P.joy < .4 ? 1.6 : 0; for (const l of [-1, 1]) { H(-4 - ed, 12.6 - ed, l * 9.6, 5.2 * STY.ear, 4); H(-4.6 - ed, 12.6 + 2.6 * STY.ear - ed, l * (9.6 + STY.ear), 4.6 * STY.ear, 4); }
    if (P.jaw > .06) { H(15, -8.4 - P.jaw * 1.6, 0, 1.6 + P.jaw * 3, 3); if (lod >= 1) H(18, -7.2, 0, 1.3, 7); }
    if (P.tongue * P.tm > .04) for (let i = 0; i < 4 * P.tongue; i++) H(16.6 + i * 1.3, -8.6 - i * .9, 0, 1.9, 5);
    if ((P.hold || 0) > .4) { H(20.6, -8.6, 0, 3.7, 6); H(20.4, -12, 0, 3, 6); }
    const el = Math.hypot(.62, .16, .77);
    S.eyes = [1, -1].map(sd => ({ c: at(8.4, 3.4 + (STY.eyeY || 0), (9.8 + (STY.eyeOut || 0)) * sd), n: [0, 1, 2].map(i => (F[i] * .62 + U[i] * .16 + R[i] * .77 * sd) / el), sd })).map(o => ({ ...o, nv: view(...o.n) }));
    S.up = hf.U; S.grin = [[17.6, -4.6, 0], [17, -6.4, 0], [16.4, -7.3, 1.6], [16.4, -7.3, -1.6], [15.4, -7, 3], [15.4, -7, -3]].map(q => ({ c: at(...q) }));
    S.wh = [1, -1].flatMap(sd => [-1, 1].map(i => ({ a: at(12.6, -3.6 + i * 1.5, 8.4 * sd), b: at(10.6, -3.4 + i * 3.4, 18 * sd), nv: view(...[0, 1, 2].map(j => F[j] * .7 + R[j] * .7 * sd)) })));
    S.cheek = [1, -1].map(sd => ({ c: at(7, -4.6, (13.4 + pc * 3) * sd), nv: view(...[0, 1, 2].map(i => F[i] * .55 + R[i] * .83 * sd)) }));
    if (garb) garb.on({                                                  // 衣服：part 40 起，每個數字是一種布
      H: (f, u, l, r, m = 0) => put(at(f, u, l), r * HS, 40 + m, hf, 0, [f, u, l]), t: P.t, step: P.walk * Math.sin(P.phase * TAU * 2), lod, near: Math.sin(P.h),
      /* 身上：d 第幾節（35 肩 → 50 頸）、a 繞身體的角度（0 背、π 肚子）、o 離皮膚多遠、v 往前多少 */
      B: (d, a, o, r, m = 0, v = 0) => { const q = spine[Math.min(spine.length - 1, Math.round((d - 32.5) / 2.5))], c = Math.cos(a) * (q.r + o), s = Math.sin(a) * (q.r + o); put(view(...q.p.map((x, i) => x + q.f.wu[i] * c + q.f.wr[i] * s + q.f.w[i] * v)), r, 40 + m, q.f, d); }
    });
    S.head = at(0, 0, 0); S.top = at(0, 17, 0); S.tip = at(20, -3, 0);
    return n;
  }

  /* tgt：目標緩衝區；(ox, oy)：身體中心在地面的像素座標；k：每單位像素數 */
  function draw(tgt, P, ox, oy, k0, o = {}) {
    SKIN.line = STY.line ? hex(STY.line) : LINE0; const N = Math.round(k0 * UNIT), lod = N < 44 ? 0 : N < 60 ? .5 : N < 90 ? 1 : N < 120 ? 2 : 3, k = k0 * P.zoom * (1 - .3 * (P.young || 0)), W = tgt.w, Hh = tgt.h;
    build(P, lod === .5 ? 0 : lod);
    ox = Math.round(ox); oy = Math.round(oy);
    /* cut：洞口那個平面。過了平面的像素只能從洞口裡看到，還會暗一點，所以是真的走進去 */
    const cut = o.cut, deep = cut && ((z, y) => (z * ca - (oy - y - .5) / k * sa) * sa * k < cut.at * k0);
    if (size < W * Hh) { size = W * Hh; shadowMark = new Uint32Array(size); zb = new Float32Array(size); id = new Uint16Array(size); nxb = new Float32Array(size); nyb = new Float32Array(size); }
    let bx0 = W, by0 = Hh, bx1 = 0, by1 = 0;
    for (let i = 0; i < n; i++) { const s = S[i]; bx0 = Math.min(bx0, ox + (s.x - s.r) * k); bx1 = Math.max(bx1, ox + (s.x + s.r) * k); by0 = Math.min(by0, oy - (s.y + s.r) * k); by1 = Math.max(by1, oy - (s.y - s.r) * k); }
    bx0 = Math.max(0, Math.floor(bx0) - 2); by0 = Math.max(0, Math.floor(by0) - 2); bx1 = Math.min(W, Math.ceil(bx1) + 2); by1 = Math.min(Hh, Math.ceil(by1) + 2);
    if (bx1 <= bx0 || by1 <= by0) return S;
    // 影子
    if (!o.noShadow) for (let i = 0; i < n; i += 2) {
      const s = S[i]; if (s.part > 2) continue; const gx = ox + s.x * k, gy = oy + (o.lift || 0) * k0 + (s.z * ca - s.y * sa) * sa * k, rx = s.r * k, ry = s.r * .4 * k;
      for (let y = Math.max(0, Math.floor(gy - ry)); y < Math.min(Hh, gy + ry); y++) for (let x = Math.max(0, Math.floor(gx - rx)); x < Math.min(W, gx + rx); x++) {
        const dx = (x + .5 - gx) / rx, dy = (y + .5 - gy) / ry, j = y * W + x; if (dx * dx + dy * dy < 1 && !(shadowMark[j] === stamp) && !(cut && y - oy < cut.at * k0 && !cut.see(x, y))) { shadowMark[j] = stamp; const c = tgt.d[j]; if (c) tgt.d[j] = rgb((c & 255) * .66 | 0, ((c >> 8) & 255) * .6 | 0, ((c >> 16) & 255) * .66 | 0); }
      }
    }
    stamp++;
    for (let y = by0; y < by1; y++) { const a = y * W; zb.fill(-1e9, a + bx0, a + bx1); id.fill(0, a + bx0, a + bx1); }
    for (let i = 0; i < n; i++) {
      const s = S[i], r = Math.max(s.r, .62 / k), cx = ox + s.x * k, cy = oy - s.y * k, rp = r * k;
      const x0 = Math.max(bx0, Math.ceil(cx - rp - .5)), x1 = Math.min(bx1 - 1, Math.floor(cx + rp - .5)), y0 = Math.max(by0, Math.ceil(cy - rp - .5)), y1 = Math.min(by1 - 1, Math.floor(cy + rp - .5));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const dx = (x + .5 - cx) / rp, dy = (cy - y - .5) / rp, q = 1 - dx * dx - dy * dy; if (q < 0) continue;
        const z = s.z + Math.sqrt(q) * r, j = y * W + x; if (z > zb[j] && !(cut && deep(z, y) && !cut.see(x, y))) { zb[j] = z; id[j] = i + 1; nxb[j] = dx; nyb[j] = dy; }
      }
    }
    if (cut) {                                                         // 被洞口切斷、浮在石頭上的小碎片（帽子的毛球、腳趾）不要留
      const w = bx1 - bx0, seen = new Uint8Array(w * (by1 - by0)), all = []; let most = 0;
      for (let y = by0; y < by1; y++) for (let x = bx0; x < bx1; x++) {
        const o0 = (y - by0) * w + x - bx0; if (seen[o0] || !id[y * W + x]) continue; const q = [y * W + x]; seen[o0] = 1;
        for (let i = 0; i < q.length; i++) { const j = q[i], X = j % W, Y = (j - X) / W; for (const [u, v] of [[X - 1, Y], [X + 1, Y], [X, Y - 1], [X, Y + 1]]) { if (u < bx0 || v < by0 || u >= bx1 || v >= by1) continue; const m = (v - by0) * w + u - bx0; if (!seen[m] && id[v * W + u]) { seen[m] = 1; q.push(v * W + u); } } }
        all.push(q); most = Math.max(most, q.length);
      }
      for (const q of all) if (q.length < most * .12) for (const j of q) { id[j] = 0; zb[j] = -1e9; }
    }
    // 上色
    const spots = lod < 1 ? BIG_SPOTS : lod < 2 ? MID_SPOTS : BODY_SPOTS, sGrow = lod < 1 ? .4 : lod < 2 ? .25 : lod < 3 ? .2 : 0, dith = lod >= 3 ? .34 : lod >= 2 ? .2 : 0;
    const pat = SKIN.pat, soft = clamp((P.young || 0) - .4) * .5, levels = STY.flat || lod < .5 ? 3 : lod < 1 ? 4 : 5, pc = pouch(P);
    for (let y = by0; y < by1; y++) for (let x = bx0; x < bx1; x++) {
      const j = y * W + x, si = id[j];
      if (!si) {
        if ((x > bx0 && id[j - 1]) || (x < bx1 - 1 && id[j + 1]) || (y > by0 && id[j - W]) || (y < by1 - 1 && id[j + W])) tgt.d[j] = garb && !(skin(x > bx0 && id[j - 1]) || skin(x < bx1 - 1 && id[j + 1]) || skin(y > by0 && id[j - W]) || skin(y < by1 - 1 && id[j + W])) ? CLOTH_LINE : SKIN.line;
        continue;
      }
      const s = S[si - 1], nx = nxb[j], ny = nyb[j], nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), f = s.f;
      const u = nx * f.U[0] + ny * f.U[1] + nz * f.U[2], t = nx * f.T[0] + ny * f.T[1] + nz * f.T[2], l = nx * f.R[0] + ny * f.R[1] + nz * f.R[2];
      let mat = SKIN.gold, sh = 0;
      if (s.part >= 40) mat = garb.c[s.part - 40];
      else if (s.part === 1) {
        const ss = s.s + t * s.r * 1.4, a = Math.atan2(l, u), sp = Math.abs(a), fz = Math.sin(ss * .5 + a * 5) * .05; mat = sp > 1.72 + fz ? SKIN.cream : sp < .95 + fz ? SKIN.orange : SKIN.gold;
        if (pat === 'stripe') { if (sp < .24 + fz) mat = SKIN.spot; else if (sp > 1.4 + fz && sp < 1.9) mat = SKIN.cream; }
        else if (pat === 'cow') { mat = SKIN.cream; const n1 = noise(ss * .085 + 3, a * 1.7 + 8); if (sp < 2 && n1 > .54) mat = SKIN.spot; }
        else if (pat === 'chin') mat = sp > 1.9 + fz && ss > 30 ? SKIN.cream : sp > 1.6 ? SKIN.gold : SKIN.orange;
        else if (pat === 'star') { if (sp < 1.7) for (let i = 0; i < BODY_SPOTS.length; i++) { const q = BODY_SPOTS[i], ds = ss - q.s, da = (a - q.a) * s.r, r = lod < 1 ? 1.7 : i % 4 ? 1 : 1.5; if (Math.abs(ds) + Math.abs(da) < r * 1.4) { mat = STAR; break; } } }
        else if (pat === 'spot') { if (ss > 38 && ss < 47 + fz * 20 && sp > .9) mat = SKIN.cream; }
      } else if (s.part === 2) {
        const hs = HSof(P), hr = s.r / hs, pf = s.lp[0] + t * hr, pu = s.lp[1] + u * hr, pl = s.lp[2] + l * hr, al = Math.abs(pl), m = pf > 11 ? .6 : pf > 2 ? -2.6 : -5;
        mat = pu > 6 ? SKIN.orange : SKIN.gold; if (pu < m) mat = SKIN.cream;
        if (pat === 'spot') { if (pf > 5 && al < 1.9 && pu < 11) mat = SKIN.cream; else if (pf < 4 && pf > -1.6 && pu < 0 && pu > -9 && al > 8) mat = SKIN.spot; }
        else if (pat === 'stripe') { if (al < 2.3 && pu > 6) mat = SKIN.spot; else if (pf > 6 && pu > 6.4 && al > 4 && al < 9) mat = SKIN.cream; }
        else if (pat === 'cow') { mat = SKIN.cream; if (al > 2.8 && pu > -1.4 && pf < 11.6) mat = SKIN.spot; }
        else if (pat === 'chin') mat = pu < -8.6 && pf > 0 ? SKIN.cream : pu > 6 ? SKIN.orange : SKIN.gold;
        else if (pat === 'none' && pu >= m - 3) mat = pu > 6 ? SKIN.orange : SKIN.gold;
        else if (pat === 'star' && lod >= .5 && pu > 3) for (const q of HEAD_SPOTS) if (Math.hypot(pf - q[0], pl - q[1]) < 1) { mat = STAR; break; }
      } else if (s.part === 3) mat = SKIN.mouth;
      else if (s.part === 4) mat = t > .42 && s.s === 0 ? SKIN.paw : pat === 'cow' ? SKIN.spot : SKIN.orange;
      else if (s.part === 5) mat = SKIN.tongue;
      else if (s.part === 6) mat = Math.floor((l + 1) * 2.5) % 2 ? SEEDC[0] : SEEDC[1];
      else if (s.part === 7) mat = SKIN.cream;
      else if (s.part === 8) mat = SKIN.paw;
      else if (s.part === 9) mat = SKIN.cream;
      else if (s.part >= 10) mat = s.s >= 30 ? SKIN.paw : pat === 'chin' || pat === 'none' || pat === 'few' ? SKIN.gold : u > .3 && s.part > 11 ? SKIN.gold : SKIN.cream;
      if (dith && s.part < 5) sh = (noise((s.s || s.lp?.[0] || 0) * .4 + t * s.r * .7, l * s.r * .7 + u * 3) - .5) * .2;
      let lum = .56 + ny * .34 - nx * .13 + nz * .16 + sh;
      if (dith) lum += (bayer(x, y) - .5) * dith * .5;
      let lv = clamp(Math.floor(lum * 5.2), 0, 4); if (levels === 3) lv = lv < 2 ? 1 : lv > 3 ? 4 : 3; else if (levels === 4) lv = Math.max(1, lv);
      // 內輪廓：身體部位之間的前後關係
      const z = zb[j], edge = s.part >= 40 ? 2.6 : 4.2, front = q => { if (!q || zb[q.j] - z <= edge) return false; const o = S[id[q.j] - 1].part; return o !== s.part && (o < 40 || s.part >= 40); };
      const con = front(x > bx0 && id[j - 1] && at0(j - 1)) || front(x < bx1 - 1 && id[j + 1] && at0(j + 1)) || front(id[j - W] && y > by0 && at0(j - W));
      let c = s.part >= 40 ? con ? mix(mat[0], CLOTH_LINE, .3) : mat[lv] : con ? (lod < 1 ? mix(mat[0], SKIN.line, .2) : mix(mat[0], SKIN.line, .3)) : mat[lv];
      if (soft && s.part < 5 && mat !== STAR) c = mix(c, SKIN.cream[lv], soft);
      if (cut && deep(z, y)) c = mix(c, PAL.dark, cut.dim);
      if (P.pale > .02 && s.part < 40) c = mix(c, SKIN.pale[mat === SKIN.spot ? 1 : lv], P.pale * .8);
      tgt.d[j] = c;
    }
    const dot = (p, col, tol = 4) => { const x = Math.round(ox + p[0] * k - .5), y = Math.round(oy - p[1] * k - .5); if (x < 0 || y < 0 || x >= W || y >= Hh) return; const j = y * W + x; if (id[j] && S[id[j] - 1].part < 40 && zb[j] < p[2] + tol) tgt.d[j] = col; };
    const face = view(0, 0, 1) && S.eyes, front = Math.max(face[0].nv[2], face[1].nv[2]) > .1;
    if (front && P.jaw < .3 && (P.hold || 0) < .4) for (const q of lod < 1 ? S.grin.slice(1, 2) : lod < 2 ? S.grin.slice(0, 4) : S.grin) dot(q.c, SKIN.spot[lod < 2 ? 1 : 0], 5);
    if (lod >= 2 && !STY.nowh && P.tongue < .3) for (const q of S.wh) if (q.nv[2] > .12) { const m = Math.ceil(Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]) * k), c = mix(SKIN.line, SKIN.cream[1], .55); for (let i = 0; i <= m; i++) { const x = Math.round(ox + lerp(q.a[0], q.b[0], i / m) * k - .5), y = Math.round(oy - lerp(q.a[1], q.b[1], i / m) * k - .5); if (x >= bx0 && y >= by0 && x < bx1 && y < by1 && (!cut || id[y * W + x]) && !(id[y * W + x] && S[id[y * W + x] - 1].part >= 40)) tgt.d[y * W + x] = c; } }
    const blush = Math.max(P.blush, STY.blush || 0); if (blush > .05) for (const q of S.cheek) if (q.nv[2] > .1) {
      const rx = Math.max(1, 3.6 * k * (.4 + .6 * q.nv[2])), ry = Math.max(.6, 1.9 * k), cx = ox + q.c[0] * k, cy = oy - q.c[1] * k;
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { if (x < 0 || y < 0 || x >= W || y >= Hh) continue; const j = y * W + x; if (id[j] && S[id[j] - 1].part === 2 && ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 < 1) tgt.d[j] = mix(tgt.d[j], hex('#ff6f61'), .55 * blush); }
    }
    for (const q of S.eyes) if (q.nv[2] > (lod < 1 ? .3 : .1)) eye(tgt, P, q, ox, oy, k, lod, W, Hh);
    return S;
  }
  const SEEDC = [ramp('#17131c #26202a #3a333c #544c54 #746a70'), ramp('#a89c90 #ccc2b4 #ece4d6 #fbf6ec #ffffff')], Q0 = { j: 0 }, at0 = j => { Q0.j = j; return Q0; }, skin = i => i && S[i - 1].part < 40;
  const STAR = [glow(hex('#fff2b0')), glow(hex('#ffe98a')), glow(hex('#fff6c8')), glow(hex('#ffffff')), glow(hex('#ffffff'))];
  let shadowMark = new Uint32Array(1), stamp = 1;

  function eye(tgt, P, q, ox, oy, k, lod, W, Hh) {
    const R = (lod < .5 ? 7.6 : lod < 1 ? 7 : 6.5) * STY.eye * (1 + .16 * (P.young || 0)), fore = .5 + .5 * clamp(q.nv[2] * 1.15);
    let w = Math.max(2, Math.round(R * 2 * fore * k)), h = Math.max(3, Math.round(R * 2 * k * (1 - .1 * P.joy)));
    const cx = ox + (q.c[0] + (lod < 1 ? clamp((S.head[0] - q.c[0]) * .3, -2.6, 2.6) * (q.nv[2] < .75 ? 1 : 0) : 0)) * k, cy = oy - q.c[1] * k, x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2), zc = q.c[2] + 8;
    const lid = clamp(P.lid), IR = SKIN.iris, LINE = STY.flat ? LINE0 : SKIN.line, roll = P.hr * (P.h > 1.6 ? 1 : 1);
    const gx = P.gx * .16, gy = -P.gy * .14;
    const vis = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= Hh) return -1; const j = y * W + x; return id[j] && zb[j] <= zc && S[id[j] - 1].part < 40 ? j : -1; };
    const closed = lid > .8, rim = lod >= 1;
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
      const u = ((x + .5) / w) * 2 - 1, v = ((y + .5) / h) * 2 - 1, d = u * u + v * v, j = vis(x0 + x, y0 + y); if (j < 0) continue;
      const ring = d > 1 && ((x + .5 - w / 2) / (w / 2 + .9)) ** 2 + ((y + .5 - h / 2) / (h / 2 + .9)) ** 2 <= 1;
      if (d > 1 && !ring) continue;
      if (closed) { // 閉眼：開心時是 ^，睡覺時是 ‿
        const arc = P.joy > .5 ? .15 - .62 * (1 - u * u) : .05 + .5 * (1 - u * u), th = Math.max(1.05 / h, lod >= 2 ? .13 : .09), hit = Math.abs(v - arc) <= th;
        tgt.d[j] = hit && Math.abs(u) < 1.05 ? LINE : d <= 1 ? SKIN.gold[lod < 1 ? 3 : v < -.5 ? 4 : 3] : tgt.d[j]; continue;
      }
      if (ring) { if (rim && !STY.flat && SKIN.pat !== 'spot' || SKIN.pat === 'chin' || SKIN.pat === 'star' && STY.flat) tgt.d[j] = mix(tgt.d[j], SKIN.pat === 'chin' || SKIN.pat === 'star' ? SKIN.gold[4] : SKIN.cream[3], .55); continue; }
      const cut = -1.05 + lid * 2.05 + u * u * .15 * lid;
      if (v < cut) { tgt.d[j] = v > cut - 2.4 / h ? LINE : SKIN.gold[v < -.4 ? 4 : 3]; continue; }
      if (P.joy > .3 && v > 1 - P.joy * .55 + u * u * .2) { tgt.d[j] = SKIN.gold[3]; continue; }
      let c = d > .62 || v < .2 || lod < 1 || STY.flat ? LINE : v > .55 ? IR[2] : IR[1]; if (SKIN.pat === 'star' && d < .7 && v > -.1) c = IR[v > .4 ? 2 : 1];
      tgt.d[j] = c;
    }
    if (!closed && lid < .7) { // 高光：讓牠看起來活著
      const F = STY.flat, b = Math.max(1, Math.round(w * (F ? .26 : .3))), hx = x0 + (F ? Math.max(w < 5 ? 0 : 1, Math.round(w * (.18 + gx * .4))) : Math.round(w * (.2 + gx * .4))), hy = y0 + (F ? Math.max(w < 5 ? 0 : 1, Math.round(h * (.16 + lid * .4))) : Math.max(1, Math.round(h * (.17 + lid * .4))));
      const W1 = glow(hex('#ffffff'));
      for (let y = 0; y < b; y++) for (let x = 0; x < b; x++) { if (b > 3 && (x === 0 || x === b - 1) && (y === 0 || y === b - 1)) continue; const j = vis(hx + x, hy + y); if (j >= 0) tgt.d[j] = W1; }
      if (w >= 6 && !STY.flat) { const s = Math.max(1, Math.round(w * .13)), sx = x0 + Math.round(w * .64), sy = y0 + Math.round(h * .64); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const j = vis(sx + x, sy + y); if (j >= 0) tgt.d[j] = glow(hex('#ffe9b8')); } }
      if (STY.sparkle && w >= 8) for (const [a, c] of [[.3, .78], [.5, .84], [.68, .78]]) { const j = vis(x0 + Math.round(w * a), y0 + Math.round(h * c)); if (j >= 0) tgt.d[j] = glow(hex('#c98a78')); }
    }
  }
  return { draw };
})();
