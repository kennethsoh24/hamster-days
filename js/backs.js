/* backs.js — 主畫面小工具的倉鼠窩背景。建置工具和手機上的遊戲共用：換了佈置，遊戲會重畫一份交給小工具。
   牆面不存顏色：RGB 存光線倍率、alpha 存色階（200–204），小工具再套用桌布色。 */
'use strict';
const BACKS = (() => {
  const K = .5, H = 112, INS = 30, HOURS = [0, 4.6, 5.4, 6.4, 7.4, 8.8, 11, 14, 16, 17.2, 18, 18.7, 19.4, 20.4, 22], SEASONS = ['winter', 'spring', 'summer', 'autumn'], TAGS = { room: { w: 112, cam: 56 }, hall: { w: 232, cam: 16 } }, WALL = ramp('#7a473b #8a5345 #995f50 #a66b5b #b37868');
  /* 借用遊戲的視窗設定，畫完還回去 */
  const lend = fn => { const k = [VW, VH, HZ, DY, LAMP.y, Sprites.cache, PAL.wall]; try { return fn(); } finally { [VW, VH, HZ, DY, LAMP.y, Sprites.cache, PAL.wall] = k; } };
  function shot(tag, hour, season, wall, lit, fest = '', at = 3, real = '') {
    const { w, cam } = TAGS[tag]; PAL.wall = wall; setView(w / K, H / K, INS); const W = new World(), b = new Buf(w, H); W.t = at; W.noDish = true; W.fest = fest; W.real = real; if (!lit) W.light = () => { }; FETE.X.bare = tag === 'room'; try { W.render(b, K, cam, hour, season, []); } finally { FETE.X.bare = false; } return b;   // 2×2 那邊是名字和心心，不掛襪子
  }
  const windowAt = tag => lend(() => { const { w, cam } = TAGS[tag]; setView(w / K, H / K, INS); return [((WORLD_W - VW) * .275 + VW / 2 - 6 - Math.round(cam * .55 * K) / K) * K, (60 + DY * .84) * K]; });
  const back = (tag, hour, season, fest = '') => lend(() => { FETE.X.dark = true; try {
    const id = [0, 1, 2, 3, 4].map(i => rgb(250, 1, i * 9)), a = shot(tag, hour, season, WALL, true, fest), m = shot(tag, hour, season, Array(5).fill(rgb(127, 127, 127)), true, fest), c = shot(tag, hour, season, id, false, fest);
    c.d.forEach((p, i) => { const l = id.indexOf(p); if (l >= 0) a.d[i] = ((m.d[i] & 0xffffff) | (200 + l) << 24) >>> 0; }); return a; } finally { FETE.X.dark = false; }
  });
  /* 燈串：三格輪流亮，只有亮著的燈泡 */
  const lights = (tag, fest) => [.1, .9, 1.7].map(t => lend(() => { const T = new Buf(TAGS[tag].w, H); FETE.X.dark = true; const d = shot(tag, 22, 'winter', WALL, true, fest, t); FETE.X.dark = false; FETE.X.tape = T; const l = shot(tag, 22, 'winter', WALL, true, fest, t); FETE.X.tape = null; T.d.forEach((c, i) => { if (c && l.d[i] === d.d[i]) T.d[i] = 0; }); return T; }));
  /* 節日固定的季節；生日跟著當天 */
  const FEST_SEASON = { xmas: 0, newyear: 0, lunar: 0, valen: 0, sakura: 1, summer: 2, moon: 3, hallow: 3 };
  return { K, H, INS, HOURS, SEASONS, TAGS, WALL, lend, shot, back, lights, windowAt, FEST_SEASON };
})();
