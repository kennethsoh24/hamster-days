/* camui.js — 寵物 cam 的畫面：直播、一天回顧、相簿、帶牠去你的世界。照樣只用三顆鍵。 */
'use strict';
/* 一張照片的三句話，回顧和主畫面小工具共用 */
const CAP = {
  place: ph => ph.p === 'real' ? ph.place || t('你的世界') : t(ph.p === 'home' ? '家裡' : CAM.PLACE[ph.p].n),
  seen: ph => ph.p === 'real' ? ph.see || t('一個從沒去過的地方') : ph.p === 'home' ? t('你實現了牠的小願望：{0}', WISH[ph.e][0]) : t(CAM.EVENT[ph.p][ph.e][2]),
  think: ph => ph.n && NATURE[ph.n] && ph.p !== 'real' ? t(NATURE[ph.n].th[hash(ph.t / 6e4 | 0, 11) * 3 | 0]) : '',
  heard: ph => ph.p === 'real' ? ph.hear || t('你的聲音，從很高的地方傳來') : ph.p === 'home' ? t('咚咚，是牠的心跳') : t(CAM.EVENT[ph.p][ph.e][3])
};
function CamUI(h) {
  const { $ } = h, cv = $('photo'), cx = cv.getContext('2d'), src = document.createElement('canvas'), sx = src.getContext('2d'); src.width = CW; src.height = CH;
  let day = null, i = 0, tick = 0, t0 = 0, live = null, busy = '', flash = 0, pov = false, reel = null, after = null;
  const put = b => { h.put(sx, b); h.show(src, cv, cx); }, st = () => h.st(), hm = ms => { const d = new Date(ms); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const dayName = d => { const [y, m, n] = d.split('-').map(Number), T = TRIP.key(Date.now()); return d === T ? t('今天') : d === TRIP.key(Date.now() - 864e5) ? t('昨天') : LANG === 'en' ? new Date(y, m - 1, n).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : `${m}月${n}日`; };
  const { place: placeOf, seen, heard } = CAP;
  const row = (id, a, b) => { const e = $(id); e.hidden = !b; e.firstChild.textContent = a; e.lastChild.textContent = b || ''; };
  const last = () => day && i === day.ph.length;
  const mind = ph => { $('cq').textContent = ph ? CAP.think(ph) : ''; $('cq').hidden = !$('cq').textContent; };
  function dots() { const o = $('dots'); o.textContent = ''; o.hidden = !day; if (day) for (let j = 0; j <= day.ph.length; j++) { const e = document.createElement('i'); e.className = j <= i ? 'on' : ''; o.append(e); } }
  function open(m) { h.mode(m); $('cam').hidden = false; $('app').classList.add('camon'); h.render(); draw(); }
  function close() { $('cam').hidden = true; $('app').classList.remove('camon'); day = live = reel = null; busy = ''; const f = after; after = null; h.close(); f?.(); }
  function watch() { const x = TRIP.at(st()); if (!x) return h.say('牠在家裡'); live = { ...x, ...TRIP.look(st(), st().trip) }; day = null; t0 = performance.now(); flash = .6; open('cam'); }
  function recap(a, at = 0) { if (!a || !a.ph.length) return h.sfx('miss'); day = a; live = null; i = at; a.seen = a.ph.length; open('recap'); h.save(); }
  const people = a => [...new Set(a.ph.filter(p => CAM.EVENT[p.p]).map(p => CAM.EVENT[p.p][p.e][0]).filter(w => CAM.FRIEND[w]))];
  /* ---------- 快播：一天縮成半分鐘。每一站先看牠走過去，再定格成那張照片 ---------- */
  const WALK = 2.9, LEN = p => p.p === 'home' ? 2.4 : p.p === 'real' ? 3 : 4.3;
  function fast(a, o = {}) {
    const L = (a?.ph || []).filter(p => p.t >= (o.from || 0) && CAP.place(p)).filter((p, j, A) => !j || p.p !== A[j - 1].p || p.e !== A[j - 1].e || p.p === 'real'); if (!L.length) { o.after?.(); return h.sfx('miss'); }
    day = live = null; busy = ''; after = o.after || null; a.seen = a.ph.length; reel = { a, L, i: 0, u: 0, v: 1, stop: false, pic: null }; tick = 1; open('reel'); h.sfx('call'); h.save();
  }
  function scene() {                                                     // 這一站的字；數字和進度每一格更新
    const { L, i } = reel, p = L[i]; for (const k of ['rec', 'hang', 'eye', 'note', 'ch']) $(k).hidden = true; const o = $('dots'); o.hidden = false; o.textContent = ''; L.forEach((_, j) => { const e = document.createElement('i'); e.append(document.createElement('b')); e.className = j < i ? 'on' : ''; o.append(e); }); row('cs', t('看到'), seen(p)); $('cs').classList.add('two'); $('cq').className = 'one'; $('cq').hidden = false; $('cq').textContent = '\u3000'; reel.pic = null; reel.at = i;
  }
  function roll(dt) {
    const R = reel; if (R.at !== R.i) scene(); if (!R.stop) R.u += dt * R.v; let p = R.L[R.i], D = LEN(p);
    if (R.u >= D) { R.u -= D; if (++R.i >= R.L.length) { const a = R.a; reel = null; day = a; i = a.ph.length; h.mode('recap'); h.sfx('star'); h.render(); return draw(); } h.sfx('tock'); scene(); p = R.L[R.i]; D = LEN(p); }
    if ((tick += dt) < .07) return; tick = 0; const go = CAM.EVENT[p.p], u = R.u, n = R.L[R.i - 1], lead = Math.min(n ? p.t - n.t : 9e5, 24e5), tm = p.t - (go && u < WALK ? lead * (1 - u / WALK) * .85 : 0), d = new Date(tm); let b;
    if (go && u < WALK) b = CAM.date(CAM.shoot({ ...p, g: undefined }, { live: .1 + u * 2.25, h: d.getHours() + d.getMinutes() / 60, kind: 'wide' }), tm);
    else { if (!R.pic) { R.pic = p.p === 'real' ? null : CAM.shoot(p); if (go) h.sfx(p.new ? 'level' : 'snap'); const w = go && CAM.FRIEND[CAM.EVENT[p.p][p.e][0]]; $('cq').textContent = p.new && w ? t('圖鑑新朋友：{0}', w.n) : p.g ? t('偷偷帶回了{0}。', t(CAM.GIFTS[p.g])) : CAP.think(p) || '\u3000'; } b = new Buf(CW, CH); b.d.set((R.pic || CAM.date(CAM.shoot(p, { live: u }), p.t)).d); const W = hex('#fff8ea'), q = go ? u - WALK : 9; if (go) for (const [x, y, w, z] of [[0, 0, CW, 4], [0, CH - 4, CW, 4], [0, 0, 4, CH], [CW - 4, 0, 4, CH]]) b.rect(x, y, w, z, W); if (q < .16) b.d.fill(W); }
    const r = Math.min(u / .3, (D - u) / .24); if (r < 1) { const m = (Math.max(0, r) * 102) ** 2, K = hex('#1a0d0f'); for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if ((x - 80) ** 2 + (y - 64) ** 2 > m) b.d[y * CW + x] = K; }
    put(b); const x = `${hm(tm)}　${placeOf(p)}`; if ($('ct').textContent !== x) $('ct').textContent = x; const f = $('dots').children[R.i]?.firstChild; if (f) f.style.width = Math.min(100, u / D * 100) + '%';
  }
  function draw() {
    if (reel) return scene(); $('cq').className = ''; $('cs').classList.remove('two');
    const pin = $('hang'), rec = $('rec'); dots(); rec.hidden = !live; pin.hidden = !day || last(); $('note').hidden = true; $('eye').hidden = !live; mind(null); $('eye').setAttribute('aria-pressed', pov);
    if (live) { mind(live); $('ct').textContent = t(CAM.PLACE[live.p].n); row('cs', t('看到'), seen(live)); row('ch', t('聽到'), heard(live)); return; }
    if (!day) return;
    if (last()) {
      const n = day.ph.filter(p => p.p !== 'home').length, w = people(day), g = day.ph.filter(p => p.g).map(p => t(CAM.GIFTS[p.g])), real = day.ph; put(CAM.map(real)); $('ct').textContent = t('{0}的足跡', dayName(day.d));
      if (day.note || busy) { row('cs'); row('ch'); const e = $('note'); e.hidden = false; e.textContent = day.note || busy; } else { row('cs', t('走了'), t('{0} 個地方，大約 {1} 步', n, n * 860 + (hash(n, day.d.length + +day.d.slice(-2)) * 400 | 0))); row('ch', t(g.length ? '帶回' : '遇見'), g.length ? g.join(t('、')) : w.length ? w.map(x => t(CAM.FRIEND[x].n)).join(t('、')) : t('自己一個')); }
    } else { const ph = day.ph[i]; put(CAM.shoot(ph, { redo: () => { if (day?.ph[i] === ph) draw(); } })); $('ct').textContent = `${hm(ph.t)}　${placeOf(ph)}`; row('cs', t('看到'), seen(ph)); row('ch', t('聽到'), heard(ph)); mind(ph); const on = st().deco.wall?.t === ph.t; pin.setAttribute('aria-pressed', on); pin.ariaLabel = t(on ? '從牆上拿下來' : '掛在牆上'); }
  }
  const keys = m => m === 'reel' ? [reel?.stop ? '播放' : '暫停', ['速度 {0} 倍', reel?.v || 1], '返回'] : m === 'card' && rack ? ['下一件', deal(), '返回'] : m === 'card' ? ['上一隻', '下一隻', '返回'] : m === 'cam' ? [pov ? '從旁邊看' : '用牠的眼睛看', '拍照', '返回'] : [i ? '上一張' : '', last() ? (!day.note ? busy ? '' : '讓牠寫日記' : '快播') : '下一張', '返回'];
  const glyph = m => m === 'reel' ? [reel?.stop ? 'play' : 'pause', 'fast', 'back'] : m === 'card' && rack ? ['next', 'ok', 'back'] : m === 'card' ? ['left', 'right', 'back'] : m === 'cam' ? ['eye', 'shot', 'back'] : ['left', last() ? (!day.note ? 'pen' : 'fast') : 'right', 'back'];
  /* 圖鑑的一頁：在牠常出現的地方，還沒遇過就只有影子 */
  let di = 0, dt0 = 0; const DK = DEX.ALL;
  function dex(i) { rack = null; di = i; day = live = null; busy = ''; dt0 = performance.now(); open('card'); page(); }
  /* 穿搭攻略的一頁：在試衣間轉一圈，怎麼拿、誰愛穿、戴出門會遇見誰 */
  let rack = null, gi = 0; const deal = () => { const a = CLOSET.state(st(), rack[gi]); return a.on ? '脫下' : a.own ? '戴上' : a.can ? a.rich ? '買下' : '瓜子不夠' : ''; };
  function closet(r, i) { rack = r; gi = i; day = live = null; busy = ''; dt0 = performance.now(); open('card'); look(); }
  function look(msg) {
    $('cq').className = 'tall';    const id = rack[gi], G = GARB[id], s = st(), a = CLOSET.state(s, id), f = G.w && (FEST.ALL[G.w]?.n || '生日'), J = t('、'); $('dots').hidden = $('rec').hidden = $('hang').hidden = $('eye').hidden = $('note').hidden = true; $('cq').hidden = false; $('ct').textContent = t(G.n);
    row('cs', t('怎麼拿'), a.own ? t(a.on ? '牠正戴著' : '已經是牠的了') : G.w === 'birth' ? t('滿月、第一百天和每年生日會收到') : !G.w ? t('{0} 顆瓜子，隨時都在', G.p) : a.open ? t('{0} 顆瓜子，{1}限定，剩 {2} 天', G.p, t(f), a.left) : t(G.p ? '{0} {1}，{2} 顆瓜子' : '{0} {1}，打開遊戲就送', t(f), CLOSET.span(a.w), G.p));
    row('ch', t('誰愛穿'), G.like.map(n => t(NATURE[n].n)).join(J)); const met = G.pal.filter(w => s.friends[w]).map(w => t(CAM.FRIEND[w].n)), no = G.pal.length - met.length; $('cq').textContent = msg ? t(...msg) : `${t('{0}。', t(G.d))}${LANG === 'en' ? ' ' : ''}${met.length ? t('戴出門，比較常遇見{0}。', met.join(J) + (no ? J + '？？？' : '')) : t('戴出門，會吸引還沒見過的朋友。')}`; put(CLOSET.show(id, s, (performance.now() - dt0) / 1000, !a.own && !a.open));
  }
  function trade() {
    const id = rack[gi], s = st(), a = CLOSET.state(s, id); let m; if (a.own) m = h.don(id); else if (a.can && a.rich && CLOSET.buy(s, id)) { m = h.bought(id); h.sfx('star'); } else { h.sfx('miss'); return a.can && look(['瓜子不夠，去向日葵那邊看看']); } if (a.own) h.sfx('chirp'); dt0 = performance.now() - 7000; h.render(); look(m);
  }
  function page() {
    $('cq').className = '';    const w = DK[di], n = DEX.know(st(), w), F = CAM.FRIEND[w], lv = DEX.level(n), ps = [...new Set(DEX.at(w).map(x => x[0]))].map(p => t(CAM.PLACE[p].n)).join(t('、')), h = DEX.when(w), f = DEX.L[w][1]; $('dots').hidden = $('rec').hidden = $('hang').hidden = $('eye').hidden = $('note').hidden = true;
    $('ct').textContent = `No.${String(di + 1).padStart(2, '0')}　${n ? t(F.n) : '？？？'}`; row('cs', t(n ? '在哪' : '線索'), n ? (h ? t(h) + t('、') : '') + ps : t(...DEX.hint(w))); row('ch', t('見過'), n ? t('{0} 次', n) + '　' + t(['', '認識了', '熟了', '好朋友'][lv]) : t('還沒遇見')); $('cq').hidden = false; const tip = DEX.at(w).every(x => x[0] === 'forest') ? '帶上小圍巾才走得到' : h === '晚上' ? '帶上小提燈，比較容易遇見' : DEX.at(w).every(x => x[0] === 'puddle' || x[0] === 'grass') ? '帶上荷葉傘，比較常去那裡' : ''; $('cq').textContent = !n ? t(tip) : lv > 1 && f ? t('{0}。愛吃{1}。', t(F.d), BAG.f.o[f][0]) : t('{0}。', t(F.d)); put(DEX.card(w, !!n, 1.3));
  }
  function press(k, m) {
    if (m === 'card' && rack) { if (k === 2) { h.sfx('back'); const at = gi; rack = null; $('cam').hidden = true; $('app').classList.remove('camon'); return h.closet(at); } if (k === 1) return trade(); gi = (gi + 1) % rack.length; dt0 = performance.now(); h.sfx('key'); h.render(); return look(); }
    if (m === 'card') { if (k === 2) { h.sfx('back'); $('cam').hidden = true; $('app').classList.remove('camon'); return h.dex(di); } di = (di + (k ? 1 : DK.length - 1)) % DK.length; h.sfx('key'); return page(); }
    if (k === 2) { h.sfx('back'); return close(); }
    if (m === 'reel') { if (!reel) return; if (k) reel.v = reel.v > 3 ? 1 : reel.v * 2; else reel.stop = !reel.stop; h.sfx('key'); return h.render(); }
    if (m === 'cam') { if (k === 0) { pov = !pov; flash = .5; h.sfx('tock'); h.render(); return draw(); } const a = TRIP.album(st(), Date.now()), n = a.ph.filter(p => p.t >= live.t).length; if (n >= 3 || a.ph.length >= TRIP.FULL) { h.sfx('miss'); return; } TRIP.snap(st(), { ...live, t: Date.now(), g: undefined, ...(pov ? { v: 'pov' } : {}) }); flash = 1; h.sfx('snap'); h.save(); $('ct').textContent = t('拍好了，收進回顧'); return; }
    if (k === 0) { if (i) i--; } else if (!last()) i++; else if (!day.note) { if (!busy) write(); return; } else return fast(day, { after }); h.sfx('key'); h.render(); draw();
  }
  /* 旁白說「牠」，日記要說「我」 */
  const mine = x => LANG === 'zh' ? x.replace(/(叫|載了|邀|分|借)牠/, '$1我').replace('說，牠上次', '說，我上次') : LANG === 'en' ? x.replace(/\b(gave|asked|showed) it\b/, '$1 me').replace('says it was', 'says I was') : x;
  async function write() {
    const a = day; busy = t('牠咬著筆在想……'); h.render(); draw();
    try { const facts = a.ph.filter(p => p.p !== 'home').map(p => ({ at: placeOf(p).replace(/^(The|A) /, x => x.toLowerCase()), see: mine(seen(p)), hear: mine(heard(p)), think: CAP.think(p), gift: p.g ? LANG === 'en' ? t(CAM.GIFTS[p.g]).toLowerCase() : t(CAM.GIFTS[p.g]) : '' })), x = await MIND.diary(a, st(), facts, s => { busy = s; if (day === a && last()) draw(); }); if (x) { a.note = x.slice(0, 600); h.sfx('star'); h.save(); } }
    catch (e) { busy = ''; if (day === a) { $('note').hidden = false; $('note').textContent = t('寫到一半睡著了，等一下再試'); h.render(); } return; } busy = ''; if (day === a) { h.render(); draw(); }
  }
  function step(dt, m) {
    if (m === 'reel') { if (reel) roll(dt); return; }
    if (m === 'card' && rack) { if ((tick += dt) > .08) { tick = 0; const id = rack[gi], a = CLOSET.state(st(), id); put(CLOSET.show(id, st(), (performance.now() - dt0) / 1000, !a.own && !a.open)); } return; }
    if (m === 'card') { const w = DK[di]; if (DEX.know(st(), w) && (tick += dt) > .1) { tick = 0; put(DEX.card(w, true, (performance.now() - dt0) / 1000)); } return; }
    if (m === 'cam') { const x = TRIP.at(st()); if (!x) { close(); return; } if (x.t !== live.t) { live = { ...x, ...TRIP.look(st(), st().trip) }; flash = .7; draw(); } if ((tick += dt) < .11) return; tick = 0; const b = CAM.shoot({ ...live, t: Date.now() }, { live: (performance.now() - t0) / 1000, kind: pov ? 'pov' : 'wide' }); if (flash > 0) { flash -= .11; const w = flash > .8, z = performance.now() | 0; if (w) b.d.fill(hex('#fffaf0')); else for (let j = 0; j < b.d.length; j++) if (hash(j, z) < flash) b.d[j] = hash(j, z + 1) > .5 ? hex('#cfc4bc') : hex('#4a3e40'); } CAM.date(b, Date.now()); put(b); }
    else if (day && !last() && day.ph[i].p === 'real' && (tick += dt) > .12) { tick = 0; put(CAM.date(CAM.shoot(day.ph[i], { live: performance.now() / 1000 }), day.ph[i].t)); }
  }
  /* 選一張真實照片，牠走進去 */
  async function bring(file) {
    if (!file) return; const url = URL.createObjectURL(file), m = new Image(); m.src = url; try { await m.decode(); } catch (e) { URL.revokeObjectURL(url); return h.say('這張照片打不開'); } h.close(); h.say('牠聞了聞那張照片……');
    const ph = { t: Date.now(), p: 'real', e: 0, img: CAM.pixelate(m), x: rnd(.3, .7), y: .86, s: .62, f: pick([-1, 1]), ...TRIP.look(st()) }; let ai = null;
    ai = await MIND.see(ph.img);
    URL.revokeObjectURL(url); if (ai) Object.assign(ph, ai); const a = TRIP.snap(st(), ph); const reals = st().album.flatMap(d => d.ph.filter(p => p.p === 'real').map(p => [d, p])).sort((x, y) => y[1].t - x[1].t); reals.slice(16).forEach(([d, p]) => { d.ph = d.ph.filter(q => q !== p); }); await CAM.load(ph); if (a.ph.includes(ph)) { h.sfx('star'); recap(a, a.ph.indexOf(ph)); } else h.say('今天的底片用完了');
  }
  $('hang').addEventListener('click', () => { const s = st(), ph = day?.ph[i]; if (!ph) return; if (s.deco.wall?.t === ph.t) delete s.deco.wall; else s.deco.wall = { ...ph }; h.sfx('ok'); h.dress(); h.save(); draw(); });
  $('eye').addEventListener('click', () => press(0, 'cam')); cv.addEventListener('click', () => { if (live) press(0, 'cam'); });
  $('film').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; bring(f); });
  new ResizeObserver(() => { if (day) draw(); else if (h.now() === 'card') rack ? look() : page(); }).observe(cv);
  return { dex, closet, watch, recap, fast, press, keys, glyph, step, close, bring, dayName, redraw: draw };
}
