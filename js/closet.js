/* closet.js — 衣櫥、商店和穿搭攻略。
   節日限定的只有那段時間拿得到，拿到就是牠的，之後哪天穿都可以。節日的禮物打開遊戲就送，牠會自己戴上，過完節再換回原本的。 */
'use strict';
const CLOSET = (() => {
  const DAY = 864e5, IDS = Object.keys(GARB), GIFT = {}; for (const k of IDS) if (GARB[k].w && !GARB[k].p) GIFT[GARB[k].w] = k;
  /* 現在的節日、它的禮物、這一次的代號 */
  const now = (s, t = Date.now()) => { for (const f of FEST.active(t, s)) if (GIFT[f]) return { f, g: GIFT[f], key: FEST.key(f, t) }; return null; };
  /* 牠現在穿什麼。節日時預設穿節日禮物，除非你自己換過 */
  const on = (s, t = Date.now()) => { const n = now(s, t); return n && s.wardrobe?.[n.g] && s.over !== n.key ? n.g : GARB[s.garb] ? s.garb : ''; };
  const mate = (r, s, t = Date.now()) => { const n = now(s, t); return n && n.f !== 'birth' && s.wardrobe?.[n.g] ? n.g : GARB[r.garb] ? r.garb : ''; };
  const put = (s, id, t = Date.now()) => { s.garb = id; s.over = now(s, t)?.key || ''; };
  const window = (s, id, t = Date.now()) => { const w = GARB[id].w; return !w ? null : w === 'birth' ? FEST.nextBirth(s, t) : FEST.next(w, t); };
  function state(s, id, t = Date.now()) {
    const G = GARB[id], own = !!s.wardrobe?.[id], w = window(s, id, t), open = !w && !G.w || !!w && t >= w[0] && t < w[1];
    return { own, on: on(s, t) === id, open, w, left: w && open ? Math.max(1, Math.ceil((w[1] - t) / DAY)) : 0, wait: w && !open ? Math.ceil((w[0] - t) / DAY) : 0, can: !own && open && G.p > 0, rich: s.farm.n >= G.p };
  }
  /* 現在買得到的節日款 → 平常款 → 之後的節日，照日期排 */
  const list = (s, t = Date.now()) => IDS.map((k, i) => { const a = state(s, k, t); return [k, GARB[k].w ? a.open ? 0 : 2 : 1, GARB[k].w && !a.open ? a.w?.[0] || 9e15 : i]; }).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(a => a[0]);
  /* 每天看一次：節日的禮物、聖誕節早上樹下的菇 */
  function daily(s, t = Date.now()) {
    if (s.egg?.main) return null; s.wardrobe = s.wardrobe || {}; const n = now(s, t), o = {}; if (n && !s.wardrobe[n.g]) { s.wardrobe[n.g] = t; o.gift = n.g; o.f = n.f; }
    const d = new Date(t), k = 'xmas' + d.getFullYear(); if (d.getMonth() === 11 && d.getDate() >= 25 && s.santa !== k) { s.santa = k; s.farm.n += 25; o.bonus = 25; } return o.gift || o.bonus ? o : null;
  }
  const buy = (s, id) => { const a = state(s, id); if (!a.can || !a.rich) return false; s.farm.n -= GARB[id].p; s.wardrobe[id] = Date.now(); return true; };
  const likes = (s, id) => !!GARB[id]?.like.includes(s.nature);
  const span = w => { const f = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()}`; }; return `${f(w[0])}–${f(w[1] - DAY / 2)}`; };
  /* 接下來一年多的節日，交給主畫面小工具：[開始, 結束, 節日, 穿什麼] */
  const plan = (s, t = Date.now()) => { const o = [], B = FEST.nextBirth(s, t), g = f => GIFT[f] && !(now(s, t)?.f === f && s.over === now(s, t).key) ? GIFT[f] : s.garb || '', d = f => s.deco.fest === 0 ? '' : f; if (B) o.push([...B, d('birth'), g('birth')]); for (const f in FEST.ALL) for (const q of [t, t + 366 * DAY]) { const w = FEST.next(f, q); if (w && !o.some(x => x[2] === f && x[0] === w[0])) o.push([w[0], w[1], d(f), q > t ? GIFT[f] || s.garb || '' : g(f)]); } return o; };

  /* 小頭像：戴著的樣子；還拿不到的只有影子 */
  function face(id, m, dark) {
    const W = 50, H = 46, one = g => { const b = new Buf(W, H), p = newPose(); wear(m, g); Object.assign(p, { h: 1.2, t: 1, pupil: .8, hp: .1, tilt: .2 }); GR.draw(b, p, W / 2 - 6, H + (id === 'bow' ? -5 : 7), .72, { noShadow: true }); return b; }, a = one(id); if (!dark) return a;
    const z = one(''), S = hex('#6a4a42'); a.d.forEach((c, i) => { if (c !== z.d[i] && c !== CLOTH_LINE) a.d[i] = S; else if (c) a.d[i] = mix(c, hex('#c8a890'), .55); }); return a;
  }
  /* 試衣間：在窩裡走一圈給你看。節日款連佈置一起預覽 */
  const rooms = {};
  function room(f) {
    if (rooms[f]) return rooms[f]; const keep = [VW, VH, HZ, DY, LAMP.y, Sprites.cache], k = .75, w = new World(), b = new Buf(CW, CH), h = f ? 18.6 : 11, m = f ? new Date(FEST.next(f)?.[0] || Date.now()).getMonth() : new Date().getMonth(), se = seasonOf(m);
    setView(CW / k, CH / k); w.t = 2.3; w.noDish = true; w.fest = f; for (let i = 0; i < 20; i++) w.step(.1, h, se); w.render(b, k, 118, h, se, []); [VW, VH, HZ, DY, LAMP.y, Sprites.cache] = keep; b.d.forEach((c, i) => { b.d[i] = (c | 0xff000000) >>> 0; }); return rooms[f] = b;
  }
  function show(id, s, t, dark) {
    const b = new Buf(CW, CH), q = t % 8, p = newPose(), spin = q < 3 ? 0 : smooth((q - 3) / 4), young = youngOf(s); b.d.set(room(GARB[id].w || '').d); Object.assign(p, { t, h: 1.15 + spin * TAU, hv: q < 3 ? .3 : 0, hp: .16, tilt: .28, pupil: .85, wag: .25, young, walk: q > 3 && q < 7 ? .5 : 0, phase: spin * 5, hr: q < 3 ? Math.sin(q / 3 * TAU) * .28 : 0, lid: t % 3.7 < .14 ? 1 : 0, joy: q > 7.2 ? .5 : 0, blush: likes(s, id) ? .9 : .2 });
    const k = 1.02 / (1 - .22 * young), at = g => { const o = new Buf(CW, CH); o.clear(0xfffe01fd >>> 0); wear(s.morph, g); GR.draw(o, p, 80 - Math.cos(p.h) * 14, 111, k, { noShadow: true }); return o; }, a = at(id), z = dark ? at('') : null, K = 0xfffe01fd >>> 0;
    b.paint(1, 30, 100, 130, 119, (x, y) => { const e = ((x - 80) / 42) ** 2 + ((y - 110) / 7) ** 2; return e < 1 ? mix(b.get(x, y), PAL.line, .34) : 0; });
    a.d.forEach((c, i) => { if (c !== K) b.d[i] = dark && c !== z.d[i] && c !== CLOTH_LINE ? hex('#4a3238') : (c | 0xff000000) >>> 0; }); return b;
  }
  return { IDS, GIFT, now, on, mate, put, state, list, daily, buy, likes, span, plan, face, show };
})();
