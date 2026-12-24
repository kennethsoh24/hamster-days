/* ui.js — 裝置、三顆鍵、選單、聲音、主迴圈，以及頁面下方的即時預覽。 */
'use strict';
{
  const $ = id => document.getElementById(id), scr = $('scr'), ctx = scr.getContext('2d');
  let st, pet, world, mode = 'watch', cur = 0, list = null, page = 0, game = null, GameCls = null, gameArg, cam = 70, idleT = 0, low, lowC = document.createElement('canvas'), mid = document.createElement('canvas'), tick = 0, forceHour = null, fastH = 8, saveOK = true;
  const now = new Date(), season = seasonOf(now.getMonth());
  const FPS = { 64: 15, 96: 20, 128: 24, 160: 24, 192: 24 };
  const hour = () => { if (st.clock === 'fast') return fastH; if (st.clock !== 'real') return { dawn: 6.4, day: 11, dusk: 18, night: 22 }[st.clock]; const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  const dark = () => { const h = hour(); return h < 5.5 || h > 19.2; };

  /* ---------- 聲音：全部即時合成 ---------- */
  let ac = null;
  const tone = (f, t = .08, type = 'square', v = .05, slide = 0, at = 0) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), T = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, T); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), T + t); g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.0001, T + t); o.connect(g).connect(ac.destination); o.start(T); o.stop(T + t); };
  const SFX = {
    key: () => tone(1900, .025, 'triangle', .09), up: () => tone(1300, .02, 'triangle', .04), ok: () => { tone(880, .05); tone(1318, .09, 'square', .05, 0, .05); }, back: () => tone(620, .07, 'square', .04, -200), lick: () => tone(900, .06, 'sine', .05, 500), chew: () => tone(210, .05, 'square', .035, -60), snap: () => { tone(520, .05, 'square', .06, 700); tone(180, .06, 'triangle', .1); }, miss: () => tone(330, .14, 'triangle', .07, -170), alert: () => tone(1180, .07, 'square', .04, 300),
    drop: () => tone(1500, .07, 'sine', .06, -900), tock: () => tone(420, .05, 'triangle', .12, -150), sand: () => tone(140, .05, 'sawtooth', .02, 40), purr: () => { for (let i = 0; i < 5; i++) tone(120, .03, 'triangle', .08, 0, i * .05); }, chirp: () => { tone(1400, .05, 'sine', .06, 400); tone(1800, .07, 'sine', .06, 300, .08); }, sneeze: () => { tone(500, .06, 'sawtooth', .03, 600); tone(900, .1, 'square', .04, -600, .07); }, star: () => [1046, 1318, 1568].forEach((f, i) => tone(f, .1, 'square', .04, 0, i * .07)), level: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .13, 'square', .045, 0, i * .09)), n1: () => tone(523, .13, 'square', .05), n2: () => tone(784, .13, 'square', .05), n3: () => tone(659, .13, 'square', .05), call: () => { tone(988, .09, 'sine', .09); tone(1318, .16, 'sine', .09, 0, .12); }
  };
  const sfx = n => { if (st.sound && ac && !document.hidden) { SENSE.own(n === 'level' ? 1100 : 550); SFX[n]?.(); } };
  const wakeAudio = () => { if (!ac && st.sound) try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } if (ac?.state === 'suspended') ac.resume().catch(() => { }); };

  /* ---------- 文字 ---------- */
  let capT = 0, toastT = 0; const toasts = [];
  const EGG = ['肚子圓圓的，安安靜靜', '寶寶偶爾動一下', '聽到小小的心跳', '快要出來了'], stage = e => !LIFE.mum(e) ? '剛搬來，還在認識新家' : EGG[e.v < 45 ? 0 : e.v < 65 ? 1 : e.v < 85 ? 2 : 3], mumName = e => LIFE.mum(e) ? '倉鼠媽媽' : '一隻小倉鼠', home = () => st.egg?.main ? 'egg' : 'watch';
  const status = () => mode === 'egg' || st.egg?.main ? t(stage(st.egg)) : `${t(BOND[bondOf(st.aff)][1])} · Lv.${st.lvl}${st.shed ? ' · ' + t('快要換毛了') : ''}`;
  const say = (...a) => { $('cap').textContent = t(...a); capT = 4.5; };
  const toast = (...a) => { toasts.push(a); };

  /* ---------- 三顆鍵：上方文字永遠說明「現在按下去會怎樣」 ---------- */
  const over = () => mode === 'cam' || mode === 'recap' || mode === 'card' || mode === 'reel';
  const labels = () => over() ? CU.keys(mode) : mode === 'egg' ? ['保溫', st.egg && !LIFE.mum(st.egg) ? '摸摸' : '摸摸肚子', st.egg?.main ? '說話' : '返回'] : mode === 'talk' ? ['', '送出', '返回'] : mode === 'game' ? game.keys : mode === 'result' ? ['', '再一次', '結束'] : mode === 'log' ? ['上一頁', '下一頁', '返回'] : mode === 'watch' ? pet.away ? ['選單', '看直播', '叫牠回家'] : ['選單', '摸摸', '呼喚'] : ['下一個', '決定', '返回'];
  const GL = { menu: '<path d="M5 7h14M5 12h14M5 17h9"/>', pet: '<path d="M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>', call: '<path d="M4 10v4h3l5 4V6L7 10zM16 9.500a4 4 0 0 1 0 5M18.500 7a8 8 0 0 1 0 10"/>', next: '<path d="M12 5v14M6 13l6 6 6-6"/>', ok: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', back: '<path d="M9 6 4 11l5 5M4.500 11H15a5 5 0 0 1 0 9h-2"/>', left: '<path d="M19 12H5M11 6l-6 6 6 6"/>', right: '<path d="M5 12h14M13 6l6 6-6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', shot: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.400"/>', pen: '<path d="m5 19 1-4L16 5l3 3L9 18zM14 7l3 3"/>', warm: '<path d="M12 3v2M4.500 6.500 6 8M19.500 6.500 18 8M7 15a5 5 0 1 1 10 0M3 15h18M6 19h12"/>', tap: '<path d="M9 11V5.500a1.800 1.800 0 0 1 3.600 0V11M12.600 10a1.800 1.800 0 0 1 3.400 1v1a1.700 1.700 0 0 1 3 1c0 5-2 8-6 8-3.500 0-5-2-7.500-6 1-1.500 2.500-1 3.500 0"/>', talk: '<path d="M4 5h16v11h-8l-5 4v-4H4zM8.500 10.500h.01M12 10.500h.01M15.500 10.500h.01"/>', eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>', again: '<path d="M5 12a7 7 0 1 0 2.300-5.200M5 4v4h4"/>', play: '<path d="M8 5v14l11-7z"/>', pause: '<path d="M8.500 5v14M15.500 5v14"/>', fast: '<path d="M4 6v12l8-6zM12.500 6v12l8-6z"/>', none: '' };
  const glyphs = () => over() ? CU.glyph(mode) : mode === 'egg' ? ['warm', 'tap', st.egg?.main ? 'talk' : 'back'] : mode === 'talk' ? ['none', 'ok', 'back'] : mode === 'game' ? ['left', game instanceof TrainGame ? 'up' : 'down', 'right'] : mode === 'result' ? ['none', 'again', 'ok'] : mode === 'log' ? ['left', 'right', 'back'] : mode === 'watch' ? ['menu', pet.away ? 'shot' : 'pet', 'call'] : ['next', 'ok', 'back'];
  const drawLabels = () => { const g = glyphs(); labels().forEach((x, i) => { const b = $('k' + i); b.lastChild.textContent = Array.isArray(x) ? t(...x) : t(x); b.firstChild.innerHTML = st.skin ? PIX.svg(g[i]) : GL[g[i]]; b.classList.toggle('nil', !x); b.disabled = !x; b.classList.toggle('want', mode === 'egg' && !!st.egg?.want && ['warm', 'tap', 'talk'][i] === st.egg.want); }); };
  const MENU = [
    { n: '餵食', i: 'worm', go: () => openList('餵食', [{ n: '紅蘿蔔', d: '很有飽足感', go: () => feed('worm') }, { n: '爆米花', d: '會跳，牠要自己接', go: () => feed('cricket') }]) },
    { n: '玩耍', i: 'ball', go: () => openList('玩耍', [{ n: '三方接爆米花', d: '看到就按，練反應', go: () => startGame(CatchGame) }, { n: '躲貓貓', d: '記住牠在哪一盆', go: () => startGame(HideGame) }, { n: '丟手毬', d: '丟出去讓牠追', go: throwBall }, { n: '一起聽歌', d: '牠挑一首，用 Spotify 打開', go: () => { close(); if (pet.away || st.egg?.main) return sfx('miss'); reachUI(songQ(pickSong())); } }, { n: '跟牠說話', d: '牠聽得懂一點點', go: talk }]) },
    { n: '訓練', i: 'star', go: () => openList('訓練', Object.keys(TRICKS).map(k => { const o = TRICKS[k], v = st.tricks[k] || 0, lock = st.lvl < o.lv; return { n: lock ? '？？？' : o.name, d: lock ? ['Lv.{0} 可以學', o.lv] : v >= 1 ? '已學會，請牠表演' : ['熟練度 {0}%', Math.round(v * 100)], dim: lock, go: () => lock ? sfx('miss') : v >= 1 ? (close(), pet.asleep ? say('睡得正香，晚點再表演') : pet.run('trick', pet.perform(k))) : tooTired() || startGame(TrainGame, k) }; })) },
    { n: '冒險', i: 'cam', go: trips }, { n: '圖鑑', i: 'dex', go: () => dexGrid(0) }, { n: '家族', i: 'fam', go: family }, { n: '衣櫥', i: 'garb', go: () => closetGrid(0) }, { n: '佈置', i: 'deco', go: decorate },
    { n: '日誌', i: 'log', go: () => { mode = 'log'; page = 0; render(); } }
  ];
  /* ---------- 冒險與寵物 cam ---------- */
  function trips() {
    const a = st.album[0], today = a?.d === TRIP.key(Date.now()), x = TRIP.at(st);
    openList('冒險', [...(x ? [{ n: '看直播', d: ['牠在{0}', CAM.PLACE[x.p].n], go: () => CU.watch() }, { n: '快轉到回家', d: '看完剩下的路，牠就回來', go: dash }, { n: '叫牠回家', d: '', go: () => { close(); callHome(); } }] : [{ n: '快轉去冒險', d: '半分鐘看完一整趟', go: dash }, { n: '收拾行李', d: bagLine(), go: pack }, { n: '假裝沒看到', d: '轉過身，牠就會溜出去', go: sneak }]), { n: today || !a ? '今日回顧' : '上次的回顧', d: a ? ['{0} 張照片', a.ph.length] : '還沒有照片', dim: !a, go: () => CU.recap(a) }, { n: '快播那一天', d: '把去過的地方連起來看', dim: !a, go: () => CU.fast(a) }, { n: '相簿', d: ['{0} 天', st.album.length], dim: !a, go: () => a ? openList('相簿', st.album.map(o => ({ n: ['{0}', CU.dayName(o.d)], d: ['{0} 張照片', o.ph.length], go: () => CU.recap(o) })), trips) : sfx('miss') }, { n: '帶牠去你的世界', d: '選張照片，牠會自己看、自己說', go: () => { $('film').click(); } }]);
  }
  function sneak() { if (st.energy < 20) { close(); return say('太累了，讓牠睡一下吧'); } if (pet.act === 'shed') { close(); return say('正在換毛，等一下'); } quick = false; close(); $('lids').className = 'shut'; pet.run('sneak', pet.sneak()); }
  /* 快轉：真的去一趟，只是半分鐘就看完 */
  let quick = false, reeling = false;
  function dash() {
    if (pet.away) return zip(); if (st.energy < 30) { close(); return say('太累了，讓牠睡一下吧'); } if (pet.act === 'shed') { close(); return say('正在換毛，等一下'); }
    quick = true; close(); $('lids').className = 'shut'; pet.run('sneak', (function* () { if (pet.asleep) yield* pet.wake(); yield* pet.sneak(); })());
  }
  function zip() { quick = false; reeling = true; const r = TRIP.dash(st); pet.away = true; $('lids').className = ''; save(); CU.fast(st.album[0], { from: r.from, after: () => { reeling = false; comeback(r); } }); }
  function gone() { if (quick) return zip(); TRIP.sneak(st); $('lids').className = ''; say('窩裡空空的'); capT = 6; save(); render(); }
  function comeback(r) { pet.away = false; $('lids').className = ''; pet.run('innocent', pet.innocent()); if (r) news(r); save(); if (mode === 'watch') render(); }
  function news(r) { toast('冒險回來了，有新照片'); { const m = [...new Set(r.met || [])]; if (m.length > 2) toast('圖鑑多了 {0} 位新朋友', m.length); else for (const w of m) toast('圖鑑新朋友：{0}', CAM.FRIEND[w].n); } if (r.gift) toast('帶回{0}了，可以擺在層板上', CAM.GIFTS[r.gift]); }
  function callHome() { const r = TRIP.home(st); sfx('call'); say('聽到你叫牠，趕快跑回來'); comeback(r); }
  /* 每秒看一次：牠還在外面嗎？ */
  function tripTick() { if (!pet.away || reeling) return; const r = TRIP.catchUp(st); if (!TRIP.out(st)) comeback(r); }
  /* ---------- 動物圖鑑 ---------- */
  const DG = 6; function dexGrid(i) { mode = 'dex'; list = null; cur = i; render(); }
  /* ---------- 衣櫥：看得到、買得到、穿得上 ---------- */
  let fest = '', rack = []; const suit = () => { pet.g = CLOSET.on(st); mates.forEach(m => { m.g = CLOSET.mate(m.s, st); }); };
  function closetGrid(i) { mode = 'closet'; list = null; if (!rack.length || !i) rack = CLOSET.list(st); cur = i; render(); }
  /* 換上、脫下。回傳要說的話 */
  function don(id) {
    if (pet.away) return ['牠不在家，先叫牠回來吧']; const off = CLOSET.on(st) === id; toasts.length = 0; CLOSET.put(st, off ? '' : id); TRIP.repack(st); suit(); if (off) { save(); return ['脫下來，收好了']; }
    const L = CLOSET.likes(st, id), day = TRIP.key(Date.now()); if (st.garbDay !== day) { st.garbDay = day; st.mood = clamp(st.mood + (L ? 14 : 6), 0, 100); pet.love(L ? 1.5 : .5); } if (!pet.asleep && pet.act !== 'shed') pet.run('dressed', pet.trick(L ? 'dance' : 'spin')); save(); return L ? ['牠對著玻璃照了好久，超喜歡'] : ['牠歪頭看了看自己，挺胸了'];
  }
  function festive(o) {
    if (!o) return; if (o.gift) { toast('{0}的禮物：{1}', t(FEST.ALL[o.f]?.n || '生日'), GARB[o.gift].n); toast('牠已經戴上了，在「衣櫥」可以換'); pet.log('收到{0}，馬上戴起來了。', GARB[o.gift].n); if (!pet.away && !pet.asleep && !game) pet.run('dressed', pet.trick('spin')); } if (o.bonus) { toast('聖誕樹下有禮物：{0} 顆瓜子', o.bonus); pet.log('聖誕樹下有一包瓜子，上面寫著牠的名字。'); } save();
  }
  /* ---------- 行李：放什麼，就會走什麼路、遇到誰 ---------- */
  const bagLine = () => { const n = ['f', 'c', 't'].filter(k => st.bag[k]); return n.length ? ['帶了 {0} 樣', n.length] : '包袱是空的'; }, shrooms = () => t('瓜子 {0} 顆', st.farm.n);
  function pack() { openList('行李', Object.keys(BAG).map(k => { const v = st.bag[k], o = v && BAG[k].o[v]; return { ic: v ? () => PACK.icon(v) : null, n: BAG[k].n, d: o ? o[0] : '還沒放', go: () => slot(k) }; }), trips, shrooms()); }
  function slot(k, at = 0) {
    const B = BAG[k]; openList(B.n, Object.keys(B.o).map((v, i) => { const [n, d, c] = B.o[v], on = st.bag[k] === v, own = B.keep && st.own[v]; return { ic: () => PACK.icon(v), n, d, p: on ? t('放好了') : own ? t('有了') : t('{0} 顆', c), dim: !on && !own && st.farm.n < c, go: () => {
      if (on) { st.bag[k] = ''; if (!B.keep) st.farm.n += c; sfx('back'); } else { if (!own && st.farm.n < c + 0) { say('瓜子不夠，去向日葵那邊看看'); return sfx('miss'); } if (!own) st.farm.n -= c; if (!B.keep && st.bag[k]) st.farm.n += B.o[st.bag[k]][2]; if (B.keep) st.own[v] = 1; st.bag[k] = v; sfx('chirp'); say('把{0}放進包袱了', n); } TRIP.repack(st); save(); slot(k, i); } }; }), pack, shrooms()); cur = at; render();
  }
  /* 沉木上的菇：點一下全部收下 */
  function reap() { const a = FARM.reap(st); if (!a.length) { sfx('sand'); return say(st.farm.s.length ? '花還小，再等一下' : '花槽裡還沒長東西'); } let v = 0; a.forEach((m, i) => { v += SHROOM[m.k].v; const [x, y] = FARM.TANK[m.i]; setTimeout(() => { pops.push({ k: m.k, x, y: y + DY, vx: rnd(-30, 30), vy: -rnd(80, 120), r: 0 }); if (st.sound && ac) tone(660 * 1.0595 ** (i * 2), .07, 'square', .045, 300); }, i * 70); }); say('收到 {0} 顆瓜子，可以換行李', v); save(); }
  const pops = [], gaze = { x: 0, t: 0 };
  /* ---------- 家族與蛋 ---------- */
  const mates = []; const E = { a: 0, av: 0, t: 0, w: 2, k: 1, hot: 0, out: 0, shell: null };
  /* 存檔只留牠自己的事；其他欄位給預設值但不寫進存檔 */
  const mkMate = r => { const F = Store.fresh(); for (const k in F) if (r[k] === undefined) Object.defineProperty(r, k, { value: F[k], writable: true, configurable: true, enumerable: false }); const m = new Pet(r, world, { demo: true, mate: true, hour, dark, cam: () => cam, sfx: n => { if (n === 'chirp') sfx(n); }, say: (...a) => { if (m.loud) say(...a); }, mates: () => others(m) }); m.x = rnd(70, 410); m.z = rnd(18, 44); return m; };
  const others = me => [pet, ...mates].filter(p => p !== me && !p.away && !p.hid);
  /* 放在窩裡的都會走來走去；rest = 在木屋裡休息，看不到 */
  const settle = () => { mates.length = 0; st.fam.filter(r => !r.rest).forEach(r => mates.push(mkMate(r))); suit(); };
  function roam(r, on, w = 0) {
    if (!r.rest === on) return; gaze.x = SPOT.cave.x + 24; gaze.t = 6 + w; free.t = 0; let m = mates.find(m => m.s === r);
    if (on) { delete r.rest; if (!m) mates.push(m = mkMate(r)); suit(); m.run('out', m.comeOut(w)); } else { r.rest = 1; m?.run('retire', m.retire(() => { const i = mates.indexOf(m); if (i >= 0) mates.splice(i, 1); }, w)); } save();
  }
  function roamAll(on) { close(); let w = 0; for (const r of st.fam) if (!r.rest !== on) { roam(r, on, w); w += on ? 2.2 : .8; } sfx('call'); say(on ? '大家都出來了' : '其他的都回木屋休息了'); }
  const portrait = r => () => LIFE.face(r).outline(PAL.line);
  function family() {
    const it = [{ ic: portrait(st), n: ['{0}', st.name], d: st.nature ? NATURE[st.nature].n : '', p: t('在陪你'), go: () => who(-1) }, ...st.fam.map((r, i) => ({ ic: portrait(r), n: ['{0}', r.name], d: ['{0} · Lv.{1}', t(NATURE[r.nature]?.n || ''), r.lvl], p: t(r.rest ? '休息中' : '在窩裡'), go: () => who(i) }))], F = st.fam; if (F.some(r => r.rest) && F.length > 1) it.push({ n: '全部放出來', d: ['{0} 隻一起住在窩裡', F.length + 1], p: '', go: () => roamAll(true) }); else if (F.length > 1) it.push({ n: ['只留{0}', st.name], d: '其他的先回木屋休息', p: '', go: () => roamAll(false) });
    if (st.egg) it.push({ ic: () => LIFE.eggIcon(st.egg.m), n: mumName(st.egg), d: stage(st.egg), p: '', go: tend }); else if (st.fam.length + 1 < LIFE.MAX) it.push({ ic: () => LIFE.eggIcon(''), n: '再迎接一個寶寶', d: '不知道會是什麼毛色', p: t('{0} 顆', LIFE.COST), dim: st.farm.n < LIFE.COST, go: () => { if (st.farm.n < LIFE.COST) return sfx('miss'); st.farm.n -= LIFE.COST; st.eggs++; LIFE.lay(st); save(); tend(); } });
    openList('家族', it, null, t('毛色 {0}', `${Object.keys(st.morphs).length} / ${Object.keys(MORPHS).length}`));
  }
  function who(i) { const r = i < 0 ? st : st.fam[i], N = NATURE[r.nature], M = MORPHS[r.morph || ''], no = () => sfx('key'); openList(t('{0}', r.name), [...(i < 0 ? [] : [{ n: '換牠來陪你', d: '其他倉鼠會繼續住在窩裡', go: () => change(i) }, { n: r.rest ? '放牠出來' : '讓牠去休息', d: r.rest ? '牠會從木屋走出來' : '牠會走回木屋，不會不見', go: () => { const on = !!r.rest; close(); roam(r, on); sfx('call'); say(on ? '{0}從木屋走出來了' : '{0}回木屋休息了', r.name); } }]), ...(N ? [{ n: N.n, d: N.d, go: no }] : []), { n: M.n, d: M.d, go: no }, { n: r.hatched && youngOf(r) > .3 ? '寶寶' : '長大了', d: ['Lv.{0}', r.lvl], go: no }], family); }
  function change(i) { if (pet.away) { close(); return say('牠不在家，先叫牠回來吧'); } LIFE.swap(st, i); TRIP.repack(st); pet = mkPet(); settle(); setNames(); daily(); close(); say('換{0}來陪你', st.name); sfx('call'); save(); pet.run('hello', pet.approach(true)); }
  function tend() { mode = 'egg'; list = null; render(); say(stage(st.egg)); }
  function careEgg(i) {
    const e = st.egg, k = ['warm', 'tap', 'talk'][i]; if (!e || E.out || E.k < .32) return; E.k = 0; const was = LIFE.mum(e), hit = LIFE.care(e, k); if (!was && LIFE.mum(e)) return expect(e); PHONE.tick();
    if (k === 'warm') { E.hot = 1; sfx('purr'); world.puff('heart', e.x + rnd(-10, 10), groundLine(32) - (e.main ? 56 : 34), { s: .9 }); } else if (k === 'tap') { E.av += pick([-1, 1]) * 3.4; sfx('tock'); setTimeout(() => { if (st.egg === e && !E.out && e.v > 25) { E.av += 2.4; sfx('tock'); } }, 420); } else { sfx('chirp'); world.puff('note', e.x + rnd(-14, 14), groundLine(32) - (e.main ? 58 : 36)); E.av += .9; }
    say(!LIFE.mum(e) ? (hit ? { warm: '暖暖的，牠放鬆下來了', tap: '牠喜歡你這樣摸', talk: '牠往你的聲音靠過來' } : { warm: '牠瞇起眼睛', tap: '毛好軟', talk: '牠好像在聽' })[k] : hit ? { warm: ['暖暖的，媽媽放鬆下來了'], tap: ['咚咚。裡面踢了回來'], talk: ['牠往你的聲音靠過來'] }[k][0] : { warm: '肚子暖暖的，媽媽瞇起眼睛', tap: '咚、咚', talk: '牠好像在聽' }[k]); drawLabels();
  }
  /* 生完之後：媽媽先看看寶寶，再慢慢走回木屋 */
  const MAMA = s => { const t = s.t, C = SPOT.cave.x, go = Math.max(0, t - 5.5) * 44, D = s.x - 30 - C; if (t < 1.4) return { x: s.x - 30 * smooth(t / 1.4), z: 32, pose: { h: .5, walk: .6, phase: t * 2 } }; if (t < 5.5) return { x: s.x - 30, z: 32, pose: { h: .55, hp: -.12, joy: 1, lid: t % 2.4 > .5 ? 1 : 0, blush: .8 } }; if (go < D) return { x: s.x - 30 - go, z: lerp(32, 24, go / D), pose: { h: Math.PI - .25, walk: .8, phase: t * 1.9, lid: 0 } }; const z = 24 - (go - D) * .55; return z > -50 ? { x: C, z, in: 1, pose: { h: -Math.PI / 2 + .01, walk: .8, phase: t * 1.9 } } : null; };
  /* 有寶寶了 */
  function expect(e) { e.want = ''; E.w = 2.6; E.hot = 1; sfx('level'); for (let i = 0; i < 6; i++) world.puff('heart', e.x + rnd(-22, 22), groundLine(32) - rnd(20, 60), { s: .9 }); say('咦？肚子圓了一點……有寶寶了！'); render(); }
  function eggStep(dt) {
    for (const p of pops) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 230 * dt; p.r += dt * 50; } if (pops.length && pops[0].y > VH + 30) pops.shift();
    if (E.shell) { const q = E.shell.t; E.shell.t += dt; if (q < 5.5 && E.shell.t >= 5.5) say('媽媽親了親寶寶，回木屋休息了'); if (!MAMA(E.shell)) E.shell = null; } const e = st.egg; if (!e) return; E.t += dt; E.k += dt; E.hot = Math.max(0, E.hot - dt * .7); E.av += (-E.a * 130 - E.av * 5) * dt; E.a = clamp(E.a + E.av * dt, -.4, .4); if (!E.out) { const was = LIFE.mum(e); LIFE.pass(e); if (!was && LIFE.mum(e)) expect(e); }
    if (!E.out && Math.random() < dt * (.12 + e.v * .006)) { E.av += pick([-1, 1]) * (.6 + e.v * .022); if (e.v > 60 && mode === 'egg') sfx('sand'); }
    if (mode === 'egg' && !e.want && !E.out && (E.w -= dt) < 0) { e.want = pick(e.main ? ['warm', 'tap', 'talk'] : ['warm', 'tap']); E.w = rnd(.8, 2.2); say(!LIFE.mum(e) ? { warm: '牠好像有點冷', tap: '牠想你摸摸', talk: '好像想聽你說話' }[e.want] : { warm: '媽媽好像有點冷', tap: '寶寶在踢，想有人回應', talk: '好像想聽你說話' }[e.want]); drawLabels(); }
    if (!E.out && e.v >= 100 && (e.main || mode === 'egg' || mode === 'watch') && !document.hidden) { E.out = .01; if (mode === 'watch') mode = 'egg'; say('要生了！'); sfx('alert'); render(); }
    if (E.out) { E.out += dt; if (E.out < 2.4 && Math.random() < dt * 7) { E.av += pick([-1, 1]) * 4; sfx('tock'); } if (E.out > 2.6) hatch(e); }
  }
  function hatch(e) {
    const main = e.main, r = LIFE.born(e, dark(), LIFE.all(st).map(p => p.name)), M = MORPHS[r.morph], N = NATURE[r.nature]; E.out = 0; E.shell = { t: 0, x: e.x, m: e.m, main }; st.egg = null; st.morphs[r.morph] = 1; sfx('level'); for (let i = 0; i < 10; i++) world.puff(i % 2 ? 'spark' : 'heart', e.x + rnd(-24, 24), groundLine(32) - rnd(8, 40), { vx: rnd(-34, 34), vy: rnd(-46, -12), g: 60, life: 1.3 }); let p;
    if (main) { LIFE.take(st, r); p = pet; p.hid = false; p.away = false; p.fatNow = 0; st.last = Date.now(); st.day = ''; } else { st.fam.unshift(r); st.fam.length = Math.min(st.fam.length, LIFE.MAX - 1); settle(); p = mates[0]; p.loud = 1; setTimeout(() => { p.loud = 0; }, 12e3); }
    if (pet.ball && Math.abs(pet.ball.x - e.x) < 60) { pet.ball.x = 356; pet.ball.v = 0; } p.run('hatch', p.hatch(e.x)); pet.log('{0}出生了。', r.name); mode = 'watch'; setNames(); render(); daily(); toast('是「{0}」毛色', M.n); toast('{0}：{1}', N.n, N.d); toast(main ? '牠叫{0}，可以在設定改名' : '牠叫{0}，在「家族」可以換牠陪你', r.name); save();
  }
  const setNames = () => { $('name').value = t(st.name); };
  /* ---------- 客人：遇過的朋友會上門 ---------- */
  function greetGuest() {
    const g = st.guest; if (!g) return; const n = CAM.FRIEND[g.k].n, f = DEX.L[g.k][1], bye = () => { st.guest = null; gaze.t = 0; save(); }; gaze.x = g.x + 40; gaze.t = 12; openList(t('{0}來玩了', n), [{ n: '請牠吃瓜子', d: '牠會留下謝禮', p: t('{0} 顆', 2), dim: st.farm.n < 2, go: () => { if (st.farm.n < 2) return sfx('miss'); st.farm.n -= 2; st.friends[g.k]++; st.mood = clamp(st.mood + 6, 0, 100); pet.find('guest'); sfx('star'); for (let i = 0; i < 4; i++) world.puff('heart', g.x + rnd(-14, 14), groundLine(18) - 30); const c = !st.bag.c && Math.random() < .4 ? 'c' : !st.bag.f ? 'f' : ''; if (c) { const v = c === 'f' ? f || 'worm' : pick(['clover', 'bell']); st.bag[c] = v; TRIP.repack(st); close(); say('{0}留下{1}，放進包袱了', n, BAG[c].o[v][0]); } else { st.farm.n += 5; close(); say('{0}留下 {1} 顆瓜子', n, 5); } pet.log('{0}來家裡玩，一起嗑了瓜子。', n); bye(); } }, { n: '揮揮手', d: '下次再來', go: () => { close(); say('{0}揮揮手回家了', n); bye(); } }]);
  }
  /* ---------- 跟牠說話（AI）：回一句話，也真的做出一個動作 ---------- */
  let said = '', thinking = false, noted = null, opts9 = null;
  const DO = { nose: p => p.nose(), wave: p => p.trick('wave'), dance: p => p.trick('dance'), spinning: p => p.trick('spin'), approach: p => p.approach(true), hide: p => p.peek(), dig: p => p.dig(), stare: p => p.stare(), yawn: p => p.yawn(), sneeze: p => p.sneeze(), belly: p => p.belly(), window: p => p.watchWin(), sulk: p => p.sulk(), own: p => p.sig(), none: p => p.look(1) };
  /* 先聽懂：是要牠做事，還是在說自己的事？做得到的就去做；其他的用嘴巴回答 */
  async function answer(x, live) {
    const hard = SOUL.care(x); if (hard) return { say: hard, act: p => p.nestle(12) }; const q = ask9?.q; let i = q ? await ASKS.match(x, q, null) : -1; if (i >= 0) { if (q.href?.[i]) { clearAsk(); return { say: t('按一下，我就把耳朵豎起來'), opts: [[t(q.a[i][0]), () => obeyed(q.do[i]()), q.href[i]]] }; } return picked(i); }
    const m9 = REACH.hear(x); if (m9 !== null) return hearSong(m9);
    let o = { l: [], maybe: '' }; try { o = await ASKS.orders(x, st); } catch (e) { } if (o.l.length) return command(o.l); if (q && (i = await ASKS.match(x, q, SOUL.rank)) >= 0) return picked(i);
    if (o.maybe && ASKS.NAME[o.maybe]) { const m = { k: o.maybe }; return { say: t('「{0}」，是這個意思嗎？', ASKS.nameOf(m)), feel: 'puzzled', opts: [[t('對'), () => obeyed(command([m]))], [t('不是'), () => { emote('puzzled'); murmur(t('喔。那我繼續歪頭'), 4); }]] }; }
    const r = await MIND.talk(x, st, { night: dark(), garb: pet.g, fest }, live), f = { sad: 'sad', sick: 'sad', good: 'happy', date: 'happy', fear: 'proud', trip: 'wow' }[SOUL.kindOf(x)]; clearAsk(); return { say: r.say, feel: f, act: f === 'sad' ? p => p.nestle(9) : DO[r.do] || DO.none, talk: 1 };
  }
  /* ---------- 照著做：一件或一串 ---------- */
  const lamp = on => { world.lamp = on; st.lamp = on; sfx('tock'); }, own9 = () => CLOSET.IDS.filter(k => st.wardrobe?.[k]);
  const ORDER = {
    nap: p => p.yawn(), eat: function* (p) { if (p.s.food > 94) return yield* p.full(); const g = p.addBug('cricket', clamp(p.x + pick([-1, 1]) * rnd(60, 95), 50, 430)); g.y = 40; g.w = 1.2; yield* p.hunt(g); }, stop: p => p.freeze(4), jump: p => p.jump(), stand: p => p.trick('stand'), dead: p => p.trick('dead'), kiss: p => p.trick('kiss'), sing: p => p.sing(),
    lampOff: function* (p) { lamp(false); this.iris = 1; yield* p.wait(.3); yield* p.look(1); }, lampOn: function* (p) { lamp(true); yield* p.wait(.3); yield* p.look(1); }, wear: function* (p, o) { CLOSET.put(st, o.id); TRIP.repack(st); suit(); yield* p.trick(CLOSET.likes(st, o.id) ? 'dance' : 'spin'); }, bare: function* (p) { CLOSET.put(st, ''); TRIP.repack(st); suit(); yield* p.spinRaw(1, 7); }, know: p => p.nestle(5)
  }, LAST = { out: () => { if (!pet.away && !st.egg?.main) sneak(); }, seek: () => startGame(HideGame), askme: () => SOUL.quiz(true), all: () => roamAll(true) };
  const SAY9 = { nap: '瞇一下下就好', stop: '不動了。連鬍鬚也不動', jump: '看好了，會飛', stand: '這樣有沒有比較高？', dead: '……（我不在）', kiss: '這個給你，不要弄丟', sing: '咳咳。第一首', lampOff: '太陽下班了', lampOn: '太陽上班了', wear: '頭有沒有正？', bare: '輕鬆多了', seek: '數到十，不可以偷看', askme: '我想想……有了', all: '大家出來，有人找', eat: '有吃的？在哪裡' };
  function command(l) {
    clearAsk(); l = l.map(o => ({ ...o })); const no = (say, feel, act) => ({ say: t(...[].concat(say)), feel, act });
    for (const o of l) if (o.k === 'wear') { const w = own9(); if (!o.id) o.id = pick(w.filter(k => k !== pet.g)) || w[0]; if (!o.id) return no('衣櫥還是空的。去店裡看看？', 'puzzled'); if (!st.wardrobe?.[o.id]) return no(['{0}還在店裡，先存一點瓜子吧', GARB[o.id].n], 'sad'); }
    if (st.energy < 16 && l.some(o => ['dance', 'spin', 'ball', 'jump', 'dig', 'seek', 'out'].includes(o.k))) return no('腳好重。先瞇一下，醒來再做', 'yawn');
    const end = l.find(o => LAST[o.k]), acts = l.filter(o => !LAST[o.k] || o === end).slice(0, end ? l.indexOf(end) + 1 : 9), k = l[0].k; let say = '';
    if (k === 'know' && l.length < 2) { const a = [...ASKS.knows(st).map(w => t('你選過「{0}」', w.a)), ...SOUL.soul(st).mem.filter(m => m.l === LANG).map(m => t('你說過「{0}」', m.x))]; say = a.length ? pick(a) : t('還在認識你。多跟我說一點'); }
    else say = l.length > 1 ? t('好。{0}', acts.map(o => ASKS.nameOf(o)).join(' → ')) : SAY9[k] ? t(SAY9[k]) : SOUL.obey(k, st);
    return { say, steps: acts.length, act: function* (p) { for (let i = 0; i < acts.length; i++) { const o = acts[i], f = ORDER[o.k] || SOUL.MOVE[o.k], q = o.k === 'sleep' && i < acts.length - 1 ? ORDER.nap : f; if (acts.length > 1) sayStep(i, acts); if (q) for (let n = 0; n < Math.min(o.n || 1, 4); n++) { if (p.inCave && o.k !== 'hide') yield* p.leaveCave(); yield* q.call(p, p, o); } yield* p.wait(.35); } if (end) setTimeout(() => { if (mode === 'talk') close(); LAST[end.k](); }, 60); else if (acts.length > 1) yield* p.emote('proud'); } };
  }
  const sayStep = (i, l) => say('{0} / {1}　{2}', i + 1, l.length, ASKS.nameOf(l[i]));
  const emote = k => { const p = pet; if (!p.away && p.act !== 'shed') p.run('talk', p.emote(k)); };
  /* ---------- 牠問你 ---------- */
  let ask9 = null, askT = 0;
  const GO9 = { cricket: () => feed('cricket'), worm: () => feed('worm'), throw: throwBall, pet: () => { pet.petStart(); pet.petT = 3.5; }, out: () => setTimeout(sneak, 2600), hide: () => startGame(HideGame), wear: () => closetGrid(0), self: () => { const w = own9().filter(k => k !== pet.g); if (w.length) don(pick(w)); } };
  function clearAsk() { if (!ask9 && $('ask').hidden) return; ask9 = null; pet.waiting = false; $('ask').hidden = true; $('ask').textContent = ''; $('app').classList.remove('asking'); }
  /* 要打開別的 app 的那個答案，用真的連結，手機才會直接跳到 app */
  const tap9 = (href, f) => { const b = document.createElement(href ? 'a' : 'button'); if (href) { b.href = href; b.target = '_blank'; b.rel = 'noopener'; b.onclick = () => { setTimeout(f, 0); }; } else b.onclick = f; return b; };
  function choices(l, pen) { const a = $('ask'); a.textContent = ''; for (const [x, f, href] of l) { const b = tap9(href, () => { sfx('ok'); PHONE.tick(); clearAsk(); hush(); f(); }); b.textContent = x; a.append(b); } if (pen) { const b = document.createElement('button'); b.className = 'pen'; b.ariaLabel = t('自己打字回答'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (st.skin ? PIX.svg('pen') : GL.pen) + '</svg>'; b.onclick = () => talk(); a.append(b); } a.hidden = false; $('app').classList.add('asking'); askT = 30; }
  function quizUI(q) { ask9 = { q }; pet.run('ask', pet.askYou(30)); const go = () => { if (ask9?.q !== q || mode !== 'watch') return; murmur(t(q.q), 30, () => talk()); sfx('chirp'); choices(q.a.map((a, i) => [t(a[0]), () => { ask9 = { q }; obeyed(picked(i)); }, q.href?.[i]]), true); }; setTimeout(go, 1100); }
  /* ---------- 牠向你要求一件事（reach.js）：第一次問准不准，之後每次都等你按 ---------- */
  let heard9 = 0;
  const no9 = k => () => { REACH.allow(st, k, -1); reach9(); save(); toast('設定裡可以再打開'); return { say: t('知道了。這件事，我收進臉頰裡'), feel: 'shy' }; };
  const played = (w, x) => () => { if (x) REACH.loved(st, x); REACH.allow(st, 'song', 1); reach9(); heard9 = Date.now(); st.mood = clamp(st.mood + 5, 0, 100); pet.love(1); pet.log('跟你一起聽了{0}。', w.old || x ? w.n : w.k); save(); return { say: t('謝謝你。我先把耳朵豎起來'), feel: 'love', act: p => p.trick('dance') }; };
  const pickSong = () => REACH.song(st, hour(), heart.sky()), songQ = w => ({ k: 'r_song', q: t('我想聽{0}。可以用 Spotify 播嗎？', w.n), a: [['播吧'], ['換一首'], ['先不要']], href: [REACH.url(w.q)], do: [played(w), () => ({ now: true, after: () => reachUI(songQ(pickSong())) }), () => ({ say: t('好。那我先聽木屑的聲音'), feel: 'happy' })] });
  const REACHQ = {
    song: () => REACH.may(st, 'song') ? songQ(pickSong()) : { k: 'r_song', q: t('我可以用你的 Spotify 嗎？想聽歌的時候，我會先問你'), a: [['可以'], ['先不要'], ['不要再問']], do: [() => { REACH.allow(st, 'song', 1); reach9(); save(); return { now: true, after: () => reachUI(songQ(pickSong())) }; }, () => ({ say: t('好。那我先聽木屑的聲音'), feel: 'happy' }), no9('song')] },
    photo: () => ({ k: 'r_photo', q: t('我可以看一張你的照片嗎？想知道你那邊長什麼樣子'), a: [['給牠看'], ['下次'], ['不要再問']], do: [() => ({ now: true, after: () => { REACH.allow(st, 'photo', 1); reach9(); save(); $('film').click(); } }), () => ({ say: t('沒關係，我先用想的'), feel: 'happy' }), no9('photo')] })
  };
  function reachUI(q) { if (typeof q === 'string') { REACH.asked(st, q); q = REACHQ[q](); } if (pet.away || st.egg?.main || mode !== 'watch') return; clearAsk(); quizUI(q); }
  /* 你叫牠播歌 */
  function hearSong(x) { clearAsk(); const w = x ? { n: '「' + x + '」', k: x, q: x } : pickSong(); return { say: x ? t('「{0}」對不對？按一下，用 Spotify 找', x) : t('那我想聽{0}。按一下，用 Spotify 找', w.n), feel: 'wow', opts: [[t('打開 Spotify'), () => obeyed(played(w, x)()), REACH.url(w.q)], [t('不用了'), () => { emote('happy'); murmur(t('好。那我先聽木屑的聲音'), 4); }]] }; }
  function reach9() { for (const k of ['song', 'photo']) $('r_' + k).setAttribute('aria-checked', REACH.may(st, k) !== -1); }
  for (const k of ['song', 'photo']) $('r_' + k).addEventListener('click', () => { REACH.allow(st, k, REACH.may(st, k) === -1 ? 1 : -1); reach9(); sfx('key'); save(); });
  /* 你選了一個答案 */
  function picked(i) { const q = ask9.q; if (q.do) { clearAsk(); return q.do[i](); } const r = ASKS.take(st, q.k, i); clearAsk(); pet.love(1); pet.gain(3); if (!q.cd) pet.log('問你「{0}」，你說「{1}」。', q.q, q.a[i][0]); save(); return { say: r.say, feel: r.feel, act: r.act === 'stay' ? p => p.nestle(7) : r.act ? SOUL.MOVE[r.act] || (p => p.look(2)) : null, after: GO9[r.go], now: r.go && r.go !== 'out' }; }
  const obeyed = r => { if (r.now) return r.after(); act9(r); setTimeout(() => { murmur(r.say, 5.5); if (r.opts) choices(r.opts); }, r.feel ? 850 : 100); };
  const act9 = r => { const p = pet; if (r.now) return void setTimeout(r.after, 900); if (!p.away && p.act !== 'shed') { p.run('talk', (function* () { if (p.asleep) yield* p.wake(); if (r.feel) yield* p.emote(r.feel); if (r.act) yield* r.act.call(p, p); })()); p.love(.4); } sfx('chirp'); if (r.after) setTimeout(r.after, 2600); };
  /* 牠心裡的話：浮在頭上的小泡泡。夢會帶著一張小小的畫面 */
  const mur = $('mur'), M9 = { t: 0, tap: null, d: false };
  function murmur(x, sec = 4.5, tap = null, ph = null) {
    if (!x || mode !== 'watch' || pet.away || design) return; const c = mur.firstElementChild; mur.lastElementChild.textContent = x; c.hidden = !ph; if (ph) try { put(c.getContext('2d'), CAM.shoot(ph, { clean: 1 })); } catch (e) { c.hidden = true; }
    M9.x = x; M9.at = performance.now(); M9.t = sec; M9.tap = tap; M9.d = !!ph; mur.className = ph ? 'dream' : ''; mur.hidden = false; pet.mur = true; place();
  }
  const hush = () => { if (!mur.hidden) { mur.hidden = true; M9.t = 0; pet.mur = false; } };
  function place() { const W = scr.clientWidth, H = scr.clientHeight, T = scr.parentElement, w = mur.offsetWidth, x = (pet.head.x - cam) / VW * W + scr.offsetLeft, y = (pet.head.y - (GARB[pet.g] ? 13 : 3)) / VH * H + scr.offsetTop - (M9.d ? 26 : 16), L = clamp(x, w / 2 + 12, T.clientWidth - w / 2 - 12); mur.style.transform = `translate(${Math.round(L - w / 2)}px,${Math.round(Math.max(y - mur.offsetHeight, 96))}px)`; mur.style.setProperty('--tx', Math.round(clamp(x - L + w / 2, 22, w - 22)) + 'px'); }
  mur.addEventListener('click', () => { const f = M9.tap; hush(); if (f) f(); else talk(); });
  $('box').addEventListener('click', () => { if (mode === 'watch') { const f = M9.tap; hush(); if (f) f(); else talk(); } });
  let asked = false, nap = 0, vt = 0;
  const think9 = v => { const p = pet; p.thinking = v; if (v && !p.away && !p.asleep && !p.inCave && p.act !== 'shed') p.run('talk', p.ponderPose()); };
  const heart = { reach: k => reachUI(k), sky: () => st.clock === 'real' ? PHONE.sky() : null, quiz: quizUI, get st() { return st; }, get pet() { return pet; }, get mode() { return $('set').open || design ? 'set' : mode; }, get asked() { return asked; }, set asked(v) { asked = v; }, hour, mates: () => others(pet), nap: () => nap, murmur, talk: () => talk(), dream: d => murmur(d.say, 11, null, d.ph || { t: Date.now(), p: 'home', e: '' }), reply: async x => { if (thinking) return; thinking = true; think9(true); try { const r = await answer(x); think9(false); obeyed(r); SOUL.note(x, st).then(m => m && save()).catch(() => { }); } catch (e) { think9(false); } thinking = false; },
    mic(v) { const b = $('mic'), i = $('say'); if (b) b.classList.toggle('on', v > 0); if (i) i.placeholder = t(v > 0 ? '在聽你說……' : '跟{0}說點什麼', st.name); if (v < 0) { said = t(v === -1 ? '沒聽清楚，再說一次好嗎？' : v === -3 ? '手機正在準備離線語音，等一下再試' : '這部手機沒有這個語言的離線語音，先用打字的'); const e = document.querySelector('.said'); if (e) e.textContent = said; } }, hint(x) { const i = $('say'); if (i) i.value = x; }, words(x, btn) { if (btn && mode === 'talk') { $('say').value = x; send(); } else SOUL.heard(x); } };
  SOUL.init(heart);
  /* 每次來：先問上次說過的事；早上說說昨晚的夢；不然就說說時間 */
  function visit(gap) {
    asked = false; clearTimeout(vt); if (st.egg?.main) return; SOUL.seen(st); let n = 0; const go = async () => { if (mode !== 'watch' || pet.away || $('set').open) return; if (['reunion', 'innocent', 'hello', 'shed', 'petting', 'hatch', 'approach'].includes(pet.act) && n++ < 6) return void (vt = setTimeout(go, 2600)); const m = gap > .7 && SOUL.recall(st), h = new Date().getHours(); if (m) return SOUL.remember(m) || (n++ < 6 && (vt = setTimeout(go, 6000))); if (gap > 3.5 && h >= 5 && h < 12) { const d = await SOUL.night(st); if (d && !d.told) { d.told = 1; pet.log('夢見{0}。', d.x); save(); return murmur(t('昨晚夢到：{0}', d.x), 9, null, d.ph || { t: d.t, p: 'home', e: '' }); } } if (gap > 1.5) murmur(SOUL.hello(st), 5); if (gap > .5) vt = setTimeout(() => SOUL.quiz(), 11e3); }; vt = setTimeout(go, 4200);
  }
  function talk() { if (tooTired()) return; mode = 'talk'; list = null; said = ask9 ? `${t(st.name)}：${t(ask9.q.q)}` : ''; noted = opts9 = null; hush(); $('ask').hidden = true; $('app').classList.remove('asking'); render(); setTimeout(() => $('say')?.focus(), 60); MIND.warm(st); if (PHONE.brain && !st.tips.mind) { st.tips.mind = 1; toast('設定裡有「小腦袋」，裝了牠會自己想話說'); } }
  async function send() {
    const i = $('say'), x = i?.value.trim(); if (!x || thinking) return; thinking = true; i.value = ''; noted = null; said = t('牠歪著頭在想……'); think9(true); render(); $('say').focus(); const live = w => { said = `${t(st.name)}：${w}`; const e = document.querySelector('.said'); if (e) e.textContent = said; };
    try { const r = await answer(x, live); think9(false); said = r.say ? `${t(st.name)}：${r.say}` : ''; opts9 = r.opts || null; if (r.now && mode === 'talk') close(); act9(r); if (!SOUL.care(x)) SOUL.note(x, st).then(m => { if (m) { noted = m; save(); if (mode === 'talk' && !thinking) { const v = $('say')?.value; render(); if ($('say')) { $('say').value = v || ''; $('say').focus(); } } } }).catch(() => { }); }
    catch (e) { think9(false); said = t('牠好像沒聽清楚'); } thinking = false; if (mode === 'talk') { render(); $('say')?.focus(); }
  }
  /* ---------- 佈置 ---------- */
  const redress = () => { dress(st.deco); pre.length && (tick = 1); };
  function decorate() {
    const D = st.deco, name = k => DECO[k].o[D[k] || ''][0], items = Object.keys(DECO).map(k => ({ n: DECO[k].n, d: name(k), go: () => { const os = Object.entries(DECO[k].o); openList(DECO[k].n, os.map(([v, [n, lv]]) => { const lock = st.lvl < lv; return { n, d: lock ? ['Lv.{0} 解鎖', lv] : (D[k] || '') === v ? '使用中' : '', dim: lock, focus: () => dress({ ...D, [k]: v }), go: () => { if (lock) { redress(); return sfx('miss'); } D[k] = v; redress(); save(); close(); say('換上{0}了', n); } }; }), decorate); cur = Math.max(0, os.findIndex(([v]) => v === (D[k] || ''))); render(); } })), own = [...Object.keys(CAM.GIFTS).filter(g => st.gifts[g]), ...Object.keys(TRINKETS).filter(k => st.found[k])], nm = g => CAM.GIFTS[g] || TRINKETS[g];
    items.push({ n: '節日佈置', d: D.fest === 0 ? '收起來了' : fest && FEST.ALL[fest] ? ['現在是{0}', t(FEST.ALL[fest].n)] : '節日到了會自己換', go: () => { if (D.fest === 0) delete D.fest; else D.fest = 0; daily(); save(); decorate(); cur = 3; render(); } }, { n: '層板', d: own.length ? ['擺了 {0} 件', (D.shelf || []).length] : '還沒有紀念品', dim: !own.length, go: () => own.length ? shelf(own, nm) : sfx('miss') }, { n: '牆上的照片', d: D.wall ? '按一下拿下來' : '看回顧時按圖釘', dim: !D.wall, go: () => { if (!D.wall) return sfx('miss'); delete D.wall; redress(); save(); decorate(); } }); openList('佈置', items);
  }
  function shelf(own, nm, at = 0) { const S = st.deco.shelf || (st.deco.shelf = []); openList('層板', own.map((g, i) => ({ n: nm(g), d: S.includes(g) ? '擺出來了' : '收起來了', go: () => { if (S.includes(g)) S.splice(S.indexOf(g), 1); else { S.push(g); if (S.length > 4) S.shift(); } redress(); save(); shelf(own, nm, i); } })), decorate); cur = at; render(); }
  const shirt = b => { G.L(b, 1, 12, 2, 13.500, 3, 1, PAL.line); G.L(b, 1, 12, 5, 12, 3, 1, PAL.line); b.paint(1, 2, 5, 22, 22, (x, y) => { const d = Math.abs(x - 12), arm = d < 9.500 && y > 5 + d * .35 && y < 12 + d * .1 && y < 13.500, body = d < 5.600 && y < 21; if (!arm && !body) return 0; if (d < 2 && y < 7) return 0; return Math.floor(y / 2.500) % 2 ? hex('#fff3dc') : hex('#d2322e'); }); b.outline(PAL.line); };
  const eggMini = () => { const b = new Buf(24, 24); wear('', ''); GR.bust(b, Object.assign(newPose(), { h: Math.PI / 2, hv: 0, t: 1, tilt: .2 }), 12, 14, .5); return b; };
  const icon = (n, on) => { const c = document.createElement('canvas'), k = .75, b = new Buf(24, 24); const E = (x, y, r, h) => G.E(b, 1, x, y, r, r, hex(h)); if (n === 'worm') { DRAW.seed(b, 1.15, 10, 10, -.7, 1.5); } else if (n === 'ball') DRAW.ball(b, 1, 12, 20.5, 0); else if (n === 'star') { E(12, 15, 4.6, '#c9552f'); E(5.5, 10, 2.2, '#c9552f'); E(10, 5.5, 2.3, '#c9552f'); E(15.5, 5.5, 2.3, '#c9552f'); E(19.5, 10, 2.2, '#c9552f'); } else if (n === 'log') { b.rect(5, 3, 15, 18, hex('#2f6f7e')); b.rect(7, 5, 12, 14, hex('#fff3dc')); for (let i = 0; i < 4; i++) b.rect(9, 7 + i * 3, i === 3 ? 5 : 8, 1, hex('#8a6a52')); } else if (n === 'dex') { b.rect(4, 3, 16, 18, hex('#d9573a')); b.rect(4, 3, 3, 18, hex('#a83224')); b.rect(9, 6, 9, 10, hex('#fff3dc')); E(13.5, 12.6, 2.8, '#2b131c'); for (const x of [10.6, 13.5, 16.4]) E(x, 8.6, 1.1, '#2b131c'); } else if (n === 'fam') { b.blit(eggMini(), 0, 0); } else if (n === 'garb') shirt(b); else if (n === 'cam') { b.rect(3, 7, 18, 13, hex('#2f6f7e')); b.rect(3, 7, 18, 3, hex('#72b0b4')); b.rect(8, 4, 8, 3, hex('#2f6f7e')); E(12, 14, 5, '#fff3dc'); E(12, 14, 3.6, '#2b131c'); E(11, 13, 1.3, '#fff8ea'); b.rect(17, 9, 2, 2, hex('#f2545b')); } else { b.rect(6, 14, 12, 8, hex('#cf6b43')); b.rect(5, 13, 14, 3, hex('#e68a5c')); for (const [x, y, w] of [[8, 6, 2], [12, 2, 2], [16, 5, 2]]) b.rect(x - 1, y, w, 13 - y, PAL.leaf[2]); b.rect(11, 2, 1, 11, PAL.leaf[4]); b.rect(7, 6, 1, 7, PAL.leaf[3]); b.rect(15, 5, 1, 8, PAL.leaf[3]); } c.width = c.height = 24; put(c.getContext('2d'), b); return c; };
  function put(cx, b) { cx.putImageData(new ImageData(new Uint8ClampedArray(b.d.buffer), b.w, b.h), 0, 0); }

  const close = () => { mode = home(); list = null; render(); };
  const openList = (title, items, up, note) => { list = { title, items, up, note }; mode = 'list'; cur = 0; render(); };
  const tooTired = () => { if (pet.away) { close(); say('牠不在家，先叫牠回來吧'); return true; } if (st.energy > 14) return false; close(); say('太累了，讓牠睡一下吧'); return true; };
  function feed(kind) { close(); if (pet.away) return say('牠不在家，先叫牠回來吧'); if (pet.act === 'shed') return say('正在換毛，等一下'); if (pet.feed(kind)) say(kind === 'worm' ? '放了一塊紅蘿蔔' : '放了一顆爆米花'); }
  function throwBall() { if (tooTired()) return; close(); const b = pet.ball; b.x = clamp(cam + VW / 2, 40, 440); b.v = pick([-1, 1]) * rnd(70, 130); b.y = 40; b.vy = 40; sfx('tock'); pet.love(.5); pet.wish('ball'); pet.run('ballPlay', pet.asleep ? (function* () { yield* pet.wake(); yield* pet.ballPlay(4); })() : pet.ballPlay(4)); say('把手毬丟出去'); }
  function startGame(C, arg) { if (tooTired()) return; if (pet.act === 'shed') { close(); return say('正在換毛，等一下'); } GameCls = C; gameArg = arg; game = new C(pet, { say }, arg); closeSet(); pet.hk.next = p => (function* () { while (true) yield; })(); mode = 'game'; render(); }
  function endGame() { game = null; pet.hk.next = null; pet.focus = false; pet.script = null; pet.reset(); close(); save(); }

  /* 說話面板裡的按鈕：牠在等的答案，或是可以試試看的話 */
  const TRY = ['先跳舞，再去睡覺', '播首歌', '問我問題', '你記得我什麼？', '關燈，然後過來', '轉三圈', '唱首歌', '玩躲貓貓', '戴帽子', '看窗外，再揮揮手']; let tryAt = 0;
  function chips9(el) {
    const o = el('div', 'opts'), add = (x, c, f, href) => { const b = tap9(href, f); b.className = c; b.textContent = x; if (!href) b.type = 'button'; o.append(b); }; if (thinking) return o;
    if (opts9) for (const [x, f, href] of opts9) add(x, '', () => { opts9 = null; close(); f(); }, href); else if (ask9) ask9.q.a.forEach((a, i) => add(t(a[0]), '', () => { const r = picked(i); close(); obeyed(r); }, ask9.q.href?.[i])); else for (let i = 0; i < 3; i++) { const x = t(TRY[(tryAt + i) % TRY.length]); add(x, 'try', () => { tryAt += 3; $('say').value = x; send(); }); } return o;
  }
  /* 狀態列、對話框 */
  let hudT = 0, face9 = null; const type9 = { x: '', n: 0 };
  function hud(dt) {
    if ((hudT += dt) < .12) return; const d = hudT; hudT = 0; if (!st.skin) return; const beat = pet.act === 'petting' ? (performance.now() / 160 | 0) % 6 : -1, key = [st.aff | 0, st.food | 0, st.energy | 0, beat].join(); if (key !== hud.k) { hud.k = key; put($('love').getContext('2d'), PIX.hearts(st.aff, beat)); const u = $('hud').querySelectorAll('u i'); u[0].style.width = clamp(st.food / 100) * 100 + '%'; u[1].style.width = clamp(st.energy / 100) * 100 + '%'; $('hud').hidden = mode === 'egg' || mode === 'game'; }
    $('hud').hidden = !!st.egg?.main || mode === 'game'; if (st.skin !== 'talk') return;
    const egg = !!st.egg?.main, x = !mur.hidden && M9.x ? M9.x : $('cap').textContent || status(); if (x !== type9.x) { type9.x = x; type9.n = still9 ? 999 : 0; } if (type9.n < x.length + 2) { type9.n += d * (LANG === 'en' ? 42 : 22); $('bline').textContent = x.slice(0, Math.ceil(type9.n)); } const n = $('who').textContent; if ($('bname').textContent !== n) $('bname').textContent = n;
    const b = new Buf(46, 44); if (egg) LIFE.mama(b, .8, 24, 42, { big: LIFE.big(st.egg), a: E.a, m: st.egg.m, hot: E.hot, t: E.t, out: E.out, pose: { h: 1.22 } }); else if (!pet.away) { wear(st.morph, pet.g); GR.bust(b, Object.assign({}, pet.P, { h: 1.42, hv: 0, hy: clamp(pet.P.hy, -.4, .4), zoom: 1, flip: 0, pitch: 0, bend: 0, walk: 0, H: 13, sprawl: 0, tilt: .2, up: 1 }), 23, pet.g ? 28 : 24, .84); } const c = $('bust').getContext('2d'); c.clearRect(0, 0, 46, 44); put(c, b);
  }
  const still9 = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const words9 = () => document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  function setSkin(k) { st.skin = SKINS[k] ? k : ''; const r = document.documentElement; if (st.skin) r.dataset.skin = st.skin; else delete r.dataset.skin; words9(); document.querySelectorAll('#skins [data-skin]').forEach(b => b.setAttribute('aria-pressed', b.dataset.skin === st.skin)); $('gear').firstElementChild.innerHTML = st.skin ? PIX.svg('gear') : GEAR; $('setx').firstElementChild.innerHTML = st.skin ? PIX.svg('x') : '<path d="M6 6l12 12M18 6 6 18"/>'; hud.k = type9.x = ''; $('bline').textContent = ''; render(); layout(); }
  const GEAR = $('gear').firstElementChild.innerHTML;
  function render() {
    drawLabels(); $('app').classList.toggle('home', mode === 'watch'); $('app').classList.toggle('egging', mode === 'egg'); $('app').classList.toggle('gaming', mode === 'game' || mode === 'result'); const m = $('panel'); m.textContent = ''; m.className = mode; const el = (n, c, x) => { const e = document.createElement(n); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, T = x => Array.isArray(x) ? t(...x) : t(x);
    const items = mode === 'menu' ? MENU : mode === 'list' ? list.items : [];
    if (mode === 'menu' || mode === 'list') { if (mode === 'list') { const h = el('h2', '', t(list.title)); if (list.note) h.append(el('small', '', list.note)); m.append(h); } const r = el('div', mode === 'menu' ? 'tiles' : 'rows'); items.forEach((o, i) => { const b = el('button', (i === cur ? 'on' : '') + (o.dim ? ' dim' : '')); if (mode === 'menu') b.append(icon(o.i), t(o.n)); else if (o.p !== undefined || o.ic) { const w = el('div'), c = o.ic?.(); if (c) { const v = document.createElement('canvas'); v.width = c.w; v.height = c.h; put(v.getContext('2d'), c); b.append(v); } w.append(el('b', '', T(o.n)), el('span', '', T(o.d))); b.classList.add('two'); b.append(w); if (o.p) b.append(el('em', '', o.p)); } else b.append(el('b', '', T(o.n)), el('span', '', T(o.d))); b.onclick = () => { cur = i; press(1); }; b.tabIndex = -1; r.append(b); }); m.append(r); r.children[cur]?.scrollIntoView({ block: 'nearest' }); }
    if (mode === 'dex') { const n = DEX.met(st), h = el('h2', '', t('動物圖鑑')), g = el('div', 'book'); h.append(el('small', '', `${n} / ${DEX.ALL.length}`)); DEX.ALL.forEach((w, i) => { const k = DEX.know(st, w), b = el('button', i === cur ? 'on' : ''), c = document.createElement('canvas'), f = CAM.face(w, !k); c.width = f.w; c.height = f.h; put(c.getContext('2d'), f); b.append(c, el('i', 'l' + DEX.level(k))); b.ariaLabel = k ? t(CAM.FRIEND[w].n) : t('還沒遇見'); b.tabIndex = -1; b.onclick = () => { cur = i; press(1); }; g.append(b); }); m.append(h, g); }
    if (mode === 'closet') {
      const n = CLOSET.now(st), h = el('h2', '', t('衣櫥')), g = el('div', 'book rack'), own = CLOSET.IDS.filter(k => st.wardrobe[k]).length; h.append(el('small', '', `${own} / ${CLOSET.IDS.length}　${shrooms()}`)); m.append(h); const w = n && FEST.ALL[n.f] && FEST.next(n.f); if (w) m.append(el('p', 'fest', t('{0}限定，還有 {1} 天', t(FEST.ALL[n.f].n), Math.max(1, Math.ceil((w[1] - Date.now()) / 864e5)))));
      rack.forEach((k, i) => { const a = CLOSET.state(st, k), b = el('button', (i === cur ? 'on' : '') + (a.own || a.open ? '' : ' far')), c = document.createElement('canvas'), f = CLOSET.face(k, st.morph, !a.own && !a.open), d = a.w && new Date(a.w[0]); c.width = f.w; c.height = f.h; put(c.getContext('2d'), f); b.append(c, el('small', a.on ? 'me' : a.can ? 'buy' : '', a.on ? t('戴著') : a.own ? t('有了') : a.can ? t('{0} 顆', GARB[k].p) : d ? `${d.getMonth() + 1}/${d.getDate()}` : '')); b.ariaLabel = `${t(GARB[k].n)}, ${b.textContent}`; b.tabIndex = -1; b.onclick = () => { cur = i; press(1); }; g.append(b); }); m.append(g); g.children[cur]?.scrollIntoView({ block: 'nearest' });
    }
    if (mode === 'talk') { const f = document.createElement('form'), i = document.createElement('input'); i.id = 'say'; i.maxLength = 120; i.autocomplete = 'off'; i.placeholder = t('跟{0}說點什麼', st.name); i.ariaLabel = i.placeholder; f.append(i); if (SENSE.canTalk()) { const b = document.createElement('button'); b.type = 'button'; b.id = 'mic'; b.className = 'round'; b.ariaLabel = t('用講的'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/></svg>'; b.onclick = () => SENSE.listen(); f.append(b); f.classList.add('mic'); } f.onsubmit = e => { e.preventDefault(); send(); }; m.append(el('h2', '', t('跟牠說話')), el('p', 'said', said || t('叫牠做事，或是說說你的事')), ...(noted ? [el('p', 'noted', t('記住了：{0}', noted.x))] : []), chips9(el), f); }
    if (mode === 'result') m.append(el('h2', '', game.result.t), el('p', '', game.result.d));
    if (mode === 'log') {
      const h = el('h2', '', t(['狀態', '個性', '發現', '日記', '牠記得的事'][page])); h.append(el('small', '', `${page + 1} / 5`)); m.append(h); const bar = (n, v) => { const r = el('div', 'meter'), o = el('u'), f = el('i'); f.style.width = clamp(v / 100) * 100 + '%'; o.append(f); r.append(el('span', '', t(n)), o); return r; };
      if (page === 0) m.append(bar('飽足', st.food), bar('體力', st.energy), bar('心情', st.mood), loveRow(el), bar('敏捷', st.hunt * 100), bar('成長', st.xp / xpNeed(st.lvl) * 100), ...(st.wish ? [el('p', 'wish', t(st.wish.done ? '今天的願望實現了：{0}' : '今天的願望：{0}', WISH[st.wish.k][0]))] : []), el('p', '', `${status()} · ${t('第 {0} 天', Math.floor((Date.now() - st.born) / 864e5) + 1)}`));
      if (page === 1) { const top = Object.keys(st.pers).sort((a, b) => st.pers[b] - st.pers[a])[0]; m.append(el('p', '', st.nature ? `${t(NATURE[st.nature].n)}　${t(NATURE[st.nature].d)}` : t(TYPES[top]))); for (const k in TRAITS) m.append(bar(TRAITS[k], st.pers[k] * 100)); m.append(el('p', '', t('你怎麼陪牠，牠就會變成怎樣'))); }
      if (page === 2) { const ks = Object.keys(FINDS); h.lastChild.textContent = `${ks.filter(k => st.found[k]).length} / ${ks.length}`; const g = el('div', 'finds'); ks.forEach(k => g.append(el('span', st.found[k] ? 'y' : '', st.found[k] ? t(FINDS[k][0]) : '？'))); m.append(g); }
      if (page === 3) { const F = CAM.FRIEND, g = el('div', 'pals'), n = Object.keys(F).filter(k => st.friends[k]).length; h.lastChild.textContent = `${n} / ${Object.keys(F).length}`; for (const k in F) { const c = document.createElement('canvas'), b = CAM.face(k, !st.friends[k]), r = el('div'); c.width = b.w; c.height = b.h; put(c.getContext('2d'), b); r.append(c, el('b', '', t(st.friends[k] ? F[k].n : '？？？')), el('span', '', st.friends[k] ? t('{0}，見過 {1} 次', F[k].d, st.friends[k]) : t('還沒遇見'))); g.append(r); } m.append(g); }
      if (page === 3) { const g = el('div', 'diary'); if (!st.log.length) g.append(el('p', '', t('還沒有日記。放著牠一下，牠會自己找事做。'))); st.log.slice(0, 20).forEach(e => { const r = el('p'); r.append(el('small', '', new Date(e.t).toLocaleString({ zh: 'zh-Hant', en: 'en-GB', ja: 'ja' }[LANG], { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })), t(...e.k)); g.append(r); }); m.append(g); }
      if (page === 4) {
        const S = SOUL.soul(st), g = el('div', 'mems'), day = x => new Date(x).toLocaleDateString({ zh: 'zh-Hant', en: 'en-GB', ja: 'ja' }[LANG], { month: 'numeric', day: 'numeric' }), w = SOUL.word(st), u = SOUL.usual(st), d = S.dream; h.lastChild.textContent = '5 / 5';
        for (const x of S.mem) { const r = el('div'), b = el('button', 'round'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>'; b.ariaLabel = t('忘記這件事'); b.onclick = () => { S.mem = S.mem.filter(y => y !== x); idleT = 0; save(); render(); }; r.append(el('b', '', x.x), el('small', '', day(x.t)), b); g.append(r); } if (!S.mem.length) g.append(el('p', '', t('還沒有。說說你的事，牠會記住，過幾天再問你')));
        for (const x of ASKS.knows(st)) { const r = el('div'), b = el('button', 'round'), n = el('b', '', x.a); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>'; b.ariaLabel = t('忘記這件事'); b.onclick = () => { delete S.know[x.k]; idleT = 0; save(); render(); }; n.prepend(el('small', '', x.q)); n.firstChild.style.display = 'block'; r.append(n, el('small', '', day(x.t)), b); g.append(r); } if (g.children.length > 1 && g.firstChild.tagName === 'P') g.firstChild.remove();
        m.append(g); const o = [w && t('現在的感覺：{0}', t(w)), d && d.l === LANG && (d.told || d.nap) && t('最近的夢：{0}', d.x), u >= 0 && t('知道你常在 {0} 點左右來', u)].filter(Boolean); o.forEach(x => m.append(el('p', '', x)));
        if (PHONE.on) { const b = el('button', 'line'); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', !!S.out); b.append(el('span', '', t('也讓牠在主畫面說這些事')), el('i')); b.onclick = () => { S.out = S.out ? 0 : 1; idleT = 0; save(); render(); }; m.append(b); }
      }
    }
    lift();
  }

  const loveRow = el => { const r = el('div', 'meter'), c = el('canvas', 'hearts'); c.width = 39; c.height = 8; put(c.getContext('2d'), PIX.hearts(st.aff)); r.append(el('span', '', t('親密')), c); return r; };
  function press(i) {
    idleT = 0; wakeAudio();
    if (mode === 'game') return game.press(i);
    if (over()) return CU.press(i, mode);
    if (mode === 'egg') { if (i === 2 && !st.egg?.main) { sfx('back'); return close(); } return careEgg(i); }
    if (mode === 'talk') { if (i === 2) { sfx('back'); close(); } else send(); return; }
    if (mode === 'dex') { if (i === 1) { sfx('ok'); return CU.dex(cur); } if (i === 2) { sfx('back'); mode = 'menu'; cur = MENU.findIndex(m => m.i === 'dex'); return render(); } cur = (cur + 1) % DEX.ALL.length; sfx('key'); return render(); }
    if (mode === 'closet') { if (i === 1) { sfx('ok'); return CU.closet(rack, cur); } if (i === 2) { sfx('back'); mode = 'menu'; cur = MENU.findIndex(m => m.i === 'garb'); return render(); } cur = (cur + 1) % rack.length; sfx('key'); return render(); }
    if (mode === 'watch' && pet.away && i) return i === 1 ? CU.watch() : callHome();
    if (mode === 'watch') { if (i === 0) { mode = 'menu'; cur = 0; sfx('ok'); render(); } else if (i === 1) { pet.petStart(); } else { sfx('call'); pet.call(); } return; }
    if (mode === 'result') { if (i === 1) { const C = GameCls, a = gameArg; sfx('ok'); endGame(); if (!(C === TrainGame && st.tricks[a] >= 1)) startGame(C, a); } else if (i === 2) { sfx('back'); endGame(); } return; }
    if (mode === 'log') { if (i === 2) { sfx('back'); mode = 'menu'; } else { sfx('key'); page = (page + (i ? 1 : 4)) % 5; } return render(); }
    const n = mode === 'menu' ? MENU.length : list.items.length;
    if (i === 0) { cur = (cur + 1) % n; sfx('key'); if (mode === 'list') list.items[cur].focus?.(); render(); }
    else if (i === 1) { sfx('ok'); (mode === 'menu' ? MENU : list.items)[cur].go(); }
    else { sfx('back'); if (mode === 'list' && list.up) { redress(); list.up(); } else if (mode === 'list') { const t = list.title; mode = 'menu'; cur = MENU.findIndex(m => m.n === t); if (cur < 0) return close(); list = null; render(); } else close(); }
  }
  let holdT = null, design = false; const closeSet = () => { if ($('set').open) $('set').close(); };
  const down = (i) => { if ($('k' + i).disabled || design) return; $('k' + i).classList.add('down'); wakeAudio(); sfx('key'); PHONE.tick(); press(i); clearInterval(holdT); if (i === 1 && mode === 'watch') holdT = setInterval(() => { if (mode === 'watch' && pet.act === 'petting') { pet.petT = 1.2; idleT = 0; } }, 200); };
  const up = i => { if ($('k' + i).classList.contains('down')) sfx('up'); $('k' + i).classList.remove('down'); if (i === 1) clearInterval(holdT); };
  [0, 1, 2].forEach(i => { const b = $('k' + i); b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } down(i); });['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, () => up(i))); b.addEventListener('click', e => { if (e.detail === 0) { down(i); setTimeout(() => up(i), 90); } }); b.addEventListener('contextmenu', e => e.preventDefault()); });
  const KEY = { a: 0, s: 1, d: 2, 1: 0, 2: 1, 3: 2, ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2 };
  addEventListener('keydown', e => { const i = KEY[e.key] ?? KEY[e.key.toLowerCase()]; if (i === undefined || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName) || $('set').open || design) return; if (e.key[0] === 'A') e.preventDefault(); down(i); });
  addEventListener('keyup', e => { const i = KEY[e.key] ?? KEY[e.key.toLowerCase()]; if (i !== undefined) up(i); });

  /* ---------- 直接觸碰螢幕 ---------- */
  const pos = e => { const r = scr.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * VW + cam, y: (e.clientY - r.top) / r.height * VH }; };
  const onPet = (p, q = pet) => (q.hit || []).some(([x, y, r]) => Math.hypot(p.x - x, p.y - y) < r);
  let drag = null;
  scr.addEventListener('pointerdown', e => {
    wakeAudio(); idleT = 0; const p = pos(e); PHONE.tick(); if (mode === 'watch' && !onPet(p)) world.puff('ring', p.x, p.y, { life: .38, vx: 0, vy: 0 }); if (mode === 'game') return game.press(clamp(Math.floor((p.x - cam) / VW * 3), 0, 2)); if (mode !== 'watch') { if (mode === 'egg') { const e = st.egg; if (e && Math.hypot(p.x - e.x, p.y - groundLine(32) + (e.main ? 26 : 16)) < (e.main ? 40 : 28)) careEgg(1); else if (e && !e.main) close(); return; } if (['menu', 'list', 'dex', 'closet', 'talk'].includes(mode)) { redress(); close(); } return; }
    const hot = (st.guest && Math.hypot(p.x - st.guest.x, p.y - groundLine(18) + 14) < 24) || (st.egg && Math.hypot(p.x - st.egg.x, p.y - groundLine(32) + 16) < 24), mt = !hot && mates.find(q => !q.away && onPet(p, q)); try { scr.setPointerCapture(e.pointerId); } catch (x) { }
    if (mt && !onPet(p)) { drag = { x: p.x, y: p.y, d: 0, m: mt, sx: e.clientX }; if (mt.act === 'petting') mt.petT = 1.5; else if (!mt.asleep && !['hatch', 'met', 'out', 'retire'].includes(mt.act)) { mt.petT = 1.5; mt.run('petting', mt.petting()); } sfx('purr'); return say('{0}：{1}', mt.s.name, NATURE[mt.s.nature]?.pet || ''); }
    if (!hot && !pet.away && onPet(p)) { drag = { x: p.x, y: p.y, d: 0, sx: e.clientX }; return pet.petStart(); }
    pan = { id: e.pointerId, x: e.clientX, y: e.clientY, cam, on: false, p };
  });
  /* 輕點空的地方：敲一下看看 */
  function poke(p) {
    const G9 = st.guest; if (G9 && Math.hypot(p.x - G9.x, p.y - groundLine(18) + 14) < 24) { sfx('ok'); return greetGuest(); } if (st.egg && Math.hypot(p.x - st.egg.x, p.y - groundLine(32) + 16) < 24) { sfx('tock'); return tend(); }
    if (p.x > 226 && p.x < 312 && p.y > 108 + DY && p.y < 154 + DY && !onPet(p) && FARM.count(st)) return reap();
    if (pet.away && Math.hypot(p.x - LAMP.x, p.y - LAMP.y) > 30) { sfx('tock'); return; }
    if (Math.abs(p.x - LAMP.x) < 28 && Math.abs(p.y - LAMP.y + 8) < 26) { world.lamp = !world.lamp; st.lamp = world.lamp; sfx('tock'); return say(world.lamp ? '開了燈' : '關了燈'); }
    const b = pet.ball; if (Math.hypot(p.x - b.x, p.y - groundLine(b.z) + 9) < 15) { b.v = (p.x < b.x ? 1 : -1) * 110; b.vy = 70; sfx('tock'); if (!pet.asleep && !['hunt', 'shed'].includes(pet.act) && Math.random() < .5 + st.pers.play * .5) pet.run('ballPlay', pet.ballPlay(2)); return; }
    if (Math.hypot(p.x - SPOT.rock.x, p.y - groundLine(14) + WHEEL.up) < WHEEL.r && !onPet(p)) { world.whV += (p.x < SPOT.rock.x ? -1 : 1) * 9; sfx('tock'); if (!pet.asleep && !pet.inCave && !['hunt', 'shed', 'bask'].includes(pet.act) && Math.random() < .35 + st.pers.play * .4) pet.run('bask', pet.bask()); return; }
    if ([20, 306, 462].some(x => Math.abs(p.x - x) < 18) && p.y > 60 + DY && p.y < 142 + DY) { world.leafHit = 1; sfx('sand'); if (Math.random() < .3 && !pet.bugs.length) { pet.addBug('moth', p.x, true); say('草堆裡飄出一顆蒲公英'); } return; }
    if (Math.abs(p.x - SPOT.bottle.x) < 14 && p.y > HZ - 66 && p.y < HZ + 2 && !onPet(p)) { world.dish = 1.2; sfx('drop'); if (!pet.asleep && !pet.inCave && !['hunt', 'shed', 'drink'].includes(pet.act) && Math.random() < .4) pet.run('drink', pet.drink()); return; }
    if (Math.abs(p.x - SPOT.dish.x) < 27 && Math.abs(p.y - groundLine(40)) < 12) { sfx('tock'); for (let i = 0; i < 4; i++) world.puff('flake', p.x, groundLine(34), { vx: rnd(-26, 26), vy: rnd(-46, -24), g: 130, life: .6 }); return; }
    if (Math.abs(p.x - SPOT.bath.x) < 32 && Math.abs(p.y - groundLine(SPOT.bath.z)) < 11 && !onPet(p)) { sfx('sand'); if (!pet.asleep && !pet.inCave && !['hunt', 'shed', 'bathe'].includes(pet.act) && Math.random() < .6) pet.run('bathe', pet.bathe()); return; }
    if (pet.asleep || pet.inCave || ['hunt', 'shed', 'startle'].includes(pet.act)) { sfx('tock'); return; } sfx('tock'); world.puff('dust', p.x, Math.max(p.y, HZ + 8), { life: .5, vy: -8 }); pet.run('noticeTap', pet.noticeTap(p.x, p.y));
  }
  /* 一隻手指按住左右拖＝移動鏡頭。放手十秒後，安靜地跟回牠身上，不顯示倒數 */
  const free = { x: 0, t: 0 }; let pan = null; const HOLD = 10;
  scr.addEventListener('pointermove', e => { const p = pos(e); if (pan && e.pointerId === pan.id) { const dx = e.clientX - pan.x; if (!pan.on && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(e.clientY - pan.y) * .7) { pan.on = true; gaze.t = 0; st.tips.pan = 1; } if (pan.on) { free.x = clamp(pan.cam - dx / scr.clientWidth * VW, 0, WORLD_W - VW); free.t = HOLD; idleT = 0; } } else if (drag && !onPet(p, drag.m || pet) && Math.abs(e.clientX - drag.sx) > 64) { drag = null; pan = { id: e.pointerId, x: e.clientX, y: e.clientY, cam, on: true, p }; } if (drag) { drag.d += Math.hypot(p.x - drag.x, p.y - drag.y); drag.x = p.x; drag.y = p.y; idleT = 0; if (drag.d > 6 && onPet(p, drag.m || pet)) { drag.d = 0; if (drag.m) { if (drag.m.act === 'petting') drag.m.petT = 1.3; } else if (pet.act === 'petting') pet.petT = 1.3; else pet.petStart(); } } if (st.aff > 14 && mode === 'watch') { pet.follow = p; clearTimeout(pet.ft); pet.ft = setTimeout(() => { pet.follow = null; }, 1500); } });
  ['pointerup', 'pointercancel'].forEach(n => scr.addEventListener(n, e => { drag = null; const q = pan; pan = null; if (q && !q.on && n === 'pointerup' && mode === 'watch') poke(q.p); }));
  scr.addEventListener('pointerleave', () => { pet.follow = null; });

  /* ---------- 繪圖 ---------- */
  function setDensity(n) { st.density = n; low = null; document.querySelectorAll('[data-px]').forEach(b => b.setAttribute('aria-pressed', b.dataset.px == n)); tick = 1; }
  function drawPet(p, b, k, cx) {
    wear(p.s?.morph, p.g); const P = p.P, cut = game ? null : Sprites.mouth(k, p.x, p.z, cx), y = groundLine(p.z) - heightAt(p.x, p.z) - p.hop + (P.zoom - 1) * 9, S = GR.draw(b, P, (p.x - cx) * k, y * k, k, { lift: p.hop, cut }), Z = P.zoom * (1 - .3 * (P.young || 0)), at = v => [p.x + v[0] * Z, y - v[1] * Z];
    const [hx, hy] = at(S.top); p.head = { x: hx, y: hy }; p.hit = [[...at(S.head), 22 * Z], [...at([S.body.x, S.body.y]), 21 * Z], [...at([S.rump.x, S.rump.y]), 17 * Z]];
  }
  function drawBubble(p, b, k, cx) {
    if (!p.bub || p.mur) return; const q = Math.min(1, (p.bub.m - p.bub.t) * 6, p.bub.t * 6), x = clamp(p.head.x - cx + (p.head.x - cx > VW - 60 ? -20 : 20), 20, VW - 20), y = Math.max(16, p.head.y - 16), W = hex('#fff8ea'), i = p.bub.i;
    if (['bang', 'what', 'spark'].includes(i)) return ICON[i](b, k, x - (x > p.head.x - cx ? 6 : -6), y + 4 - q * 3, 1);
    if (q < .3) return; const R = 13 * q; G.E(b, k, x, y, R + 1.2, R * .92 + 1.2, PAL.line); G.E(b, k, x, y, R, R * .92, glow(W)); const t = x > p.head.x - cx ? -1 : 1; G.E(b, k, x + t * 11, y + 13, 2.6, 2.4, glow(W)); if (q < .9) return;
    const D = (a, c, r = 1.3) => G.E(b, k, x + a, y + c, r, r, PAL.line), I = hex('#2b131c');
    if (i === 'dots') for (let j = 0; j < 3; j++) D(j * 5 - 5, Math.sin(p.t * 6 - j) > .4 ? -2 : 0, 1.7); else if (i === 'smile') { D(-4, -3, 1.6); D(4, -3, 1.6); G.P(b, k, [[x - 5, y + 2], [x - 2, y + 5], [x + 2, y + 5], [x + 5, y + 2]], 1.6, I); } else if (i === 'drop') { G.E(b, k, x, y + 2, 4, 4.4, hex('#5aa9d6')); G.E(b, k, x, y - 3, 1.8, 3.4, hex('#5aa9d6')); G.E(b, k, x - 1.4, y + 1.4, 1, 1.3, hex('#dff1fb')); } else if (i === 'sun') { G.E(b, k, x, y, 4.6, 4.6, hex('#f0a21f')); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4; D(Math.cos(a) * 7.6, Math.sin(a) * 7.6, 1); } } else if (i === 'moon') { b.paint(k, x - 7, y - 7, x + 7, y + 7, (u, v) => Math.hypot(u - x, v - y) < 6.4 && Math.hypot(u - x - 3, v - y + 2) > 5 ? hex('#d99a1c') : 0); }
    else if (i === 'zz') { G.P(b, k, [[x - 6, y - 5], [x - 1, y - 5], [x - 6, y + 1], [x - 1, y + 1]], 1.5, I); G.P(b, k, [[x + 1, y], [x + 5, y], [x + 1, y + 5], [x + 5, y + 5]], 1.3, I); } else if (i === 'note') { G.E(b, k, x - 3, y + 5, 2.8, 2.2, I); G.L(b, k, x, y + 5, x, y - 6, 1.4, I); G.L(b, k, x, y - 6, x + 5, y - 3, 1.8, I); } else if (i === 'cave') { b.paint(k, x - 9, y - 7, x + 9, y + 7, (u, v) => { const e = Math.hypot((u - x) / 8.4, (v - y - 6) / 12); return v > y + 6 ? 0 : e < .5 ? I : e < 1 ? hex('#b98a5a') : 0; }); } else if (i === 'dig') { G.L(b, k, x - 5, y - 6, x + 2, y + 1, 1.6, hex('#8a5a36')); G.E(b, k, x + 4, y + 3, 3, 3, hex('#7f8f9a')); D(-5, 5, 1); D(-2, 6.4, 1); } else if (i === 'puff') { G.E(b, k, x - 3, y + 1, 4, 3.4, hex('#b9aca4')); G.E(b, k, x + 3, y - 1, 4.4, 3.8, hex('#cfc4bc')); }
    else if (i === 'heart') ICON.heart(b, k, x, y, 1.1); else if (i === 'worm') DRAW.worm(b, k, x, y + 3, p.t); else if (i === 'seed') DRAW.seed(b, k, x, y, -.7, 1.3); else if (i === 'wheel') { G.E(b, k, x, y, 7.6, 7.6, I); G.E(b, k, x, y, 6.2, 6.2, hex('#a8d4c0')); for (let j = 0; j < 5; j++) { const a = p.t * 5 + j * TAU / 5; D(Math.cos(a) * 3.8, Math.sin(a) * 3.8, 1.2); } } else if (i === 'cricket') DRAW.cricket(b, k, x - 1, y + 5, p.t); else if (i === 'ball') { DRAW.ball(b, k, x, y + 8, 0); }
  }
  function ents() {
    const p = pet; if (p.away || p.hid) p.hit = []; const a = [{ z: p.z, live: 1, draw: (b, k, cx) => { if (!p.away && !p.hid && !(game instanceof HideGame && game.hide)) drawPet(p, b, k, cx); } }];
    if (!game && !p.hid) { const B = p.ball; a.push({ z: B.z, draw: (b, k, cx) => { shadow(b, k, B.x - cx, groundLine(B.z), 7); DRAW.ball(b, k, B.x - cx, groundLine(B.z) - B.y, B.a); } }); const t = st.trinket; if (t) a.push({ z: t.z, draw: (b, k, cx) => { shadow(b, k, t.x - cx, groundLine(t.z), 5); DRAW[t.kind](b, k, t.x - cx, groundLine(t.z), p.t); } }); }
    if (!game) {
      for (const m of mates) a.push({ z: m.z, live: 1, draw: (b, k, cx) => drawPet(m, b, k, cx) });
      const e = st.egg, gy = groundLine(32), Z = e?.main || E.shell?.main ? 1.25 : 1, own = (z, x, r, fn, bare) => a.push({ z, draw: (b, k, cx) => { if (x - cx < -40 || x - cx > VW + 40) return; if (r) shadow(b, k, x - cx, groundLine(z), r); const q = new Buf(b.w, b.h); fn(q, k, x - cx, cx); if (!bare) q.outline(PAL.line); b.blit(q, 0, 0); } });
      if (e) own(32, e.x, 26 * Z, (q, k, x) => { LIFE.nest(q, k * Z, x / Z, gy / Z); LIFE.mama(q, k * Z, (x + (E.out ? Math.sin(E.out * 34) * .8 : 0)) / Z, gy / Z, { big: LIFE.big(e), a: E.a, m: e.m, hot: E.hot, t: E.t, out: E.out }); }, 1);
      if (E.shell) { const s = E.shell, w = MAMA(s); own(31, s.x, 0, (q, k, x) => LIFE.nest(q, k * Z, x / Z, gy / Z), 1); if (w) own(w.z, w.x, w.in ? 0 : 20 * Z, (q, k, x, cx) => { const K = k * Z; LIFE.mama(q, K, x / Z, groundLine(w.z) / Z, { big: 0, m: s.m, t: s.t, pose: w.pose, cut: w.in ? Sprites.mouth(k, w.x, w.z, cx) : null }); }, 1); }
      if (st.guest) { const g = st.guest; own(18, g.x, 15, (q, k, x) => CAM.FRIEND[g.k].draw(q, k, x, groundLine(18), p.t)); }
      if ((st.bag.f || st.bag.c) && !p.away) own(38, 300, 9, (q, k, x) => CAM.bundle(q, k, x, groundLine(38), st.bag.f));
      for (const f of pops) a.push({ z: 60, live: 1, draw: (b, k, cx) => { const q = new Buf(b.w, b.h); FARM.draw(q, k, f.x - cx, f.y, f.k, 1, { t: p.t, wild: 1, lean: f.r }); q.outline(PAL.line); b.blit(q, 0, 0); } });
    }
    for (const g of p.bugs) a.push({ z: g.z + 6, live: 1, draw: (b, k, cx) => { if (g.dead) return; shadow(b, k, g.x - cx, groundLine(g.z), 4); DRAW[g.kind](b, k, g.x - cx, groundLine(g.z) - g.y, g.t, g.dir); } });
    if (season === 'summer' && dark()) for (let i = 0; i < 6; i++) a.push({ z: 58, live: 1, draw: (b, k, cx) => DRAW.firefly(b, k, (noise(p.t * .08, i * 9) * 1.4 - .2) * WORLD_W - cx, 40 + noise(p.t * .11, i * 9 + 4) * 110, p.t + i) });
    if (game) for (const e of a) delete e.live; return a.concat(game ? game.ents() : []);
  }
  function shadow(b, k, x, y, r) { for (let j = Math.floor((y - r * .3) * k); j <= (y + r * .3) * k; j++) for (let i = Math.floor((x - r) * k); i <= (x + r) * k; i++) { const c = b.get(i, j); if (c && ((i + .5) / k - x) ** 2 / r / r + ((j + .5) / k - y) ** 2 / (r * r * .1) < 1) b.set(i, j, mix(c, PAL.sand[0], .7)); } }
  function layout() { const r = scr.parentElement.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return; const a = r.height / r.width; const sh = document.querySelector('.sheet').getBoundingClientRect(), over = sh.left < r.right - 40 ? Math.max(0, r.bottom - sh.top - 8) / r.height : 0; let w, h; if (a >= 1.1) { h = clamp(200 * a * (1 - over), 215, 360) / (1 - over); w = h / a; } else { h = clamp(215 + (1.1 - a) * 60, 215, 240); w = Math.min(h / a, 470); h = w * a; } const cx = cam + VW / 2; setView(w, h, h * over); cam = clamp(cx - VW / 2, 0, WORLD_W - VW); low = null; tick = 1; if (game) { const o = game.cx; game.cam = o - VW / 2; } lift(); }
  /* 選單打開時把畫面往上推，牠不會被面板蓋住 */
  let rise = 0;
  function lift() {
    const p = $('panel'), sh = document.querySelector('.sheet').getBoundingClientRect(), r = scr.parentElement.getBoundingClientRect(), on = p.offsetHeight && sh.left < r.right - 40 && getComputedStyle(p).position === 'absolute', v = on ? Math.round(clamp(r.top + groundLine(36) / VH * r.height - (sh.top - 22 - p.offsetHeight), 0, r.height * .52)) : 0;
    if (v === rise) return; rise = v; const c = low && low.d[low.w * low.h - 3] || 0xff6f86a8; scr.style.transform = v ? `translateY(${-v}px)` : ''; scr.style.boxShadow = v ? `0 ${v}px 0 rgb(${c & 255},${c >> 8 & 255},${c >> 16 & 255})` : '';
  }
  function paintScreen() {
    const N = st.density, k = N / UNIT, w = Math.round(VW * k), h = Math.round(VH * k); if (!low || low.w !== w || low.h !== h) { low = new Buf(w, h); lowC.width = w; lowC.height = h; }
    world.fest = fest; world.noDish = !!game; world.log = game ? null : st.farm; world.render(low, k, cam, hour(), season, ents());
    if (!(game && game.hide)) { const c9 = Math.round(cam * k) / k; if (!game) for (const m of mates) drawBubble(m, low, k, c9); drawBubble(pet, low, k, c9); } for (let i = 0; i < low.d.length; i++) if ((low.d[i] >>> 24) !== 255) low.d[i] = (low.d[i] | 0xff000000) >>> 0;
    put(lowC.getContext('2d'), low); show(lowC, scr, ctx);
  }
  /* 非整數倍縮放：先最近鄰放大，再平滑縮到裝置像素，讓每一格大小一致 */
  function show(src, dst, c) {
    const r = dst.clientWidth * (devicePixelRatio || 1), W = Math.max(1, Math.round(r)), H = Math.round(W * src.height / src.width); if (dst.width !== W || dst.height !== H) { dst.width = W; dst.height = H; } const f = W / src.width, F = Math.ceil(f - .02);
    c.imageSmoothingEnabled = false; if (Math.abs(f - Math.round(f)) < .02 || F > 14) return c.drawImage(src, 0, 0, W, H); mid.width = src.width * F; mid.height = src.height * F; const m = mid.getContext('2d'); m.imageSmoothingEnabled = false; m.drawImage(src, 0, 0, mid.width, mid.height); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(mid, 0, 0, W, H);
  }

  /* ---------- 主迴圈 ---------- */
  let last = performance.now(), cost = 0, saveT = 0, envT = 0, tripT = .5;
  function frame(t) {
    requestAnimationFrame(frame); let dt = Math.min(.25, (t - last) / 1000); last = t; if (document.hidden) return; if (speed !== 1) dt *= speed;
    for (let r = dt; r > 0; r -= .034) logic(Math.min(.034, r));
    tick += dt; if (tick > Math.max(1 / FPS[st.density], cost * 1.8) - .004) { tick = 0; if (!design && !over()) { const t0 = performance.now(); paintScreen(); cost += (Math.min(.12, (performance.now() - t0) / 1000) - cost) * .12; } }   // 手機畫得慢就少畫幾格，不要卡手
    if (design) previews(dt); else if (over()) CU.step(dt, mode);
    if (!mur.hidden) { if ((M9.t -= dt) < 0 || mode !== 'watch' || pet.away || pet.hid || design) hush(); else place(); }
    hud(dt); if (!$('ask').hidden && ((askT -= dt) < 0 || pet.away || game)) { const q = ask9; clearAsk(); hush(); if (q && !pet.away && !game) emote('sad'); }
    SENSE.watch(!design && !pet.away && !st.egg?.main && (mode === 'watch' || mode === 'talk')); if (!game) SOUL.step(Math.min(dt, 1)); nap = pet.asleep ? nap + dt : 0;
  }
  let speed = 1;
  function logic(dt) {
    if (st.clock === 'fast') fastH = (fastH + dt / 12) % 24; world.step(dt, hour(), season); if (game && mode === 'game') { game.step(dt); if (game.result) { mode = 'result'; render(); sfx('level'); } } pet.step(dt); if (!game) { for (const m of mates) m.step(dt); eggStep(dt); }
    const tx = game ? game.cam : st.egg && (mode === 'egg' || E.out) ? clamp(st.egg.x - VW / 2, 0, WORLD_W - VW) : free.t > 0 && mode === 'watch' && (pan?.on || (free.t -= dt) > 0) ? free.x : gaze.t > 0 && (gaze.t -= dt) ? clamp(gaze.x - VW / 2, 0, WORLD_W - VW) : clamp(pet.x + Math.cos(pet.P.h) * 16 - VW / 2 + (st.skin === 'talk' && !$('ask').hidden ? VW * .2 : 0), 0, WORLD_W - VW); cam += (tx - cam) * (1 - Math.exp(-dt * (game ? 5 : free.t > 0 && mode === 'watch' ? 16 : 1.7)));
    const C = $('cap'); if (game && mode === 'game') { const h = game.hud(); if ($('who').textContent !== h) $('who').textContent = h; } else { const n = mode === 'egg' ? t(mumName(st.egg)) : t(st.name); if ($('who').textContent !== n) $('who').textContent = n; } if ((capT -= dt) < 0) { const x = mode === 'game' ? '' : status(); if (C.textContent !== x) C.textContent = x; } $('gear').hidden = !!game; $('app').classList.toggle('night', dark() || (hour() > 18.7)); if ((toastT -= dt) < 0) { const e = $('toast'), n = mode === 'watch' && pet.act !== 'hatch' && $('ask').hidden ? toasts.shift() : null; if (n) { e.textContent = t(...n); e.className = 'on'; toastT = 3.2; sfx('star'); } else { e.className = ''; toastT = .3; } }
    if (['menu', 'list', 'log', 'dex'].includes(mode) && (idleT += dt) > 40) { redress(); close(); }
    if ((tripT += dt) > 1) { tripT = 0; tripTick(); FARM.tick(st); const a = st.album[0], n = a ? a.ph.length - (a.seen || 0) : 0, e = $('chip'), live = pet.away; const g9 = st.guest, m9 = FARM.count(st) > 5; e.hidden = mode !== 'watch' || !(live || n > 0 || g9 || m9) || ['sneak', 'hatch'].includes(pet.act); e.className = live ? 'live' : ''; const x = live ? t('直播中') : n < 1 ? g9 ? t('{0}來玩了', CAM.FRIEND[g9.k].n) : t('向日葵都熟了') : t(a?.d === TRIP.key(Date.now()) ? '今日回顧　{0} 張' : '冒險回顧　{0} 張', n); if (e.lastChild.textContent !== x) e.lastChild.textContent = x; }
    if ((saveT += dt) > 5) { saveT = 0; save(); } if ((envT += dt) > 30) { envT = 0; daily(); }
  }
  PHONE.hour = hour;
  function save() { if (!document.hidden && !pet.away) TRIP.hold(st); st.fastH = fastH; const ok = Store.save(st); PHONE.push(st); $('saved').textContent = t(ok ? (PHONE.on ? '進度自動存在這部手機' : '進度自動存在這個瀏覽器') : '這個瀏覽器不允許存檔，關掉頁面後進度會消失'); }
  function daily() {
    fest = st.deco.fest === 0 ? '' : FEST.active(Date.now(), st)[0] || ''; festive(CLOSET.daily(st)); suit();
    if (st.egg?.main) return;
    const d = new Date().toDateString(); if (st.wish?.d !== d) { const ks = Object.keys(WISH).filter(k => (k !== 'show' || Object.values(st.tricks).some(v => v >= 1)) && k !== st.wish?.k); st.wish = { d, k: pick(ks), n: 0, done: 0 }; if (st.day) toast('今天的願望：{0}', WISH[st.wish.k][0]); st.day = d; } if (st.trinketDay !== d) { st.trinketDay = d; const ks = Object.keys(TRINKETS), nw = ks.filter(k => !st.found[k]); st.trinket = { kind: pick(nw.length ? nw : ks), x: rnd(230, 330), z: rnd(36, 46), done: false, gift: false }; }
    const known = DEX.ALL.filter(w => st.friends[w]); if (st.guestDay !== d) { st.guestDay = d; const w = known.flatMap(w => Array(DEX.level(st.friends[w])).fill(w)); st.guest = w.length && Math.random() < .7 ? { k: pick(w), x: 206 } : null; }
    if (st.lamp === null) { const h = hour(); world.lamp = h > 6.5 && h < 20; } else world.lamp = st.lamp;
    { const k = st.clock === 'real' && PHONE.sky()?.k || ''; world.real = fest && /clear|wind/.test(k) ? '' : k; }
  }

  /* ---------- 頁面：密度、時間、名字、聲音 ---------- */
  document.querySelectorAll('[data-px]').forEach(b => b.addEventListener('click', () => { setDensity(+b.dataset.px); save(); }));
  const setClock = (c, first) => { st.clock = c; if (c === 'fast') fastH = first ? st.fastH ?? 5 : 5; if (st.lamp !== null) st.lamp = null; daily(); document.querySelectorAll('[data-clock]').forEach(b => b.setAttribute('aria-pressed', b.dataset.clock === c)); };
  document.querySelectorAll('[data-clock]').forEach(b => b.addEventListener('click', () => { setClock(b.dataset.clock); save(); }));
  $('name').addEventListener('input', e => { st.name = e.target.value.trim().slice(0, 10) || '芒果'; save(); });
  $('sound').addEventListener('click', e => { st.sound = !st.sound; e.currentTarget.setAttribute('aria-checked', st.sound); wakeAudio(); sfx('ok'); save(); });
  $('gear').addEventListener('click', () => { if (mode === 'game') return; closeSet(); $('set').showModal(); }); $('setx').addEventListener('click', closeSet); $('set').addEventListener('click', e => { if (e.target === $('set')) closeSet(); });
  const route = () => { design = location.hash === '#design'; $('design').hidden = !design; $('app').hidden = design; closeSet(); scrollTo(0, 0); if (design) { scenes(); setTimeout(() => { pre.forEach(o => mini(o.c, twin.P, 0, o.n, 150, 104, tint.p)); gal.forEach(o => { for (let i = 0; i < 24; i++) o.p.step(.04); mini(o.c, o.p.P, o.p.hop, st.density, 150, 112, tint.g); }); }, 0); } else layout(); }; addEventListener('hashchange', route);
  document.querySelectorAll('[data-t]').forEach(e => { e.dataset.t = e.textContent.trim(); });
  function setLang(l) { LANG = st.lang = l; document.documentElement.lang = { zh: 'zh-Hant', en: 'en', ja: 'ja' }[l]; document.title = 'Hamster Days'; document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); PHONE.mind(); document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l)); $('name').value = t(st.name); $('reset').textContent = t('重新開始'); $('gear').ariaLabel = t('設定'); $('setx').ariaLabel = $('dback').ariaLabel = t('返回'); scr.setAttribute('aria-label', t('倉鼠的窩，可以直接觸碰')); capT = 0; fillDesign(); render(); }
  document.querySelectorAll('#skins [data-skin]').forEach(b => b.addEventListener('click', () => { setSkin(b.dataset.skin); save(); }));
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { setLang(b.dataset.lang); save(); }));
  let arm = 0; $('reset').addEventListener('click', e => { const b = e.currentTarget; if (!arm) { arm = setTimeout(() => { arm = 0; b.textContent = t('重新開始'); }, 4000); b.textContent = t('再按一次，忘記一切'); return; } clearTimeout(arm); arm = 0; b.textContent = t('重新開始'); const keep = { skin: st.skin, density: st.density, clock: st.clock, sound: st.sound, lang: st.lang }; closeSet(); if (game) endGame(); boot(Object.assign(Store.newborn(), keep)); save(); say('窩裡來了一隻小倉鼠'); capT = 7; });

  /* ---------- 即時預覽：同一個姿勢，五種密度；以及動畫圖鑑 ---------- */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const demoState = () => Object.assign(Store.fresh(), { aff: 70, food: 70, sound: false, tricks: { wave: 1 } });
  const demo = next => { const w = { puff() { }, print() { }, dish: 0, lamp: true }, p = new Pet(demoState(), w, { demo: true, next }); p.x = 190; return p; };
  const seen = new Set(), io = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); }), { rootMargin: '80px' });
  const ACTS = [p => p.look(2), p => p.trick('wave'), p => p.nose(), p => p.wiggle(), p => p.trick('dance'), p => p.stare(), p => p.yawn(), p => p.trick('spin'), p => p.look(1), p => p.sneeze()];
  let ai = 0; const twin = demo(p => ACTS[ai++ % ACTS.length](p)); const pre = DENSITIES.map(n => ({ n, c: $('p' + n), t: 0 }));
  function* tread(p, v, sec) { for (let t = 0; t < sec; t += p.dt) { p.moving = v; yield; } }
  const GAL = [
    ['散步', p => tread(p, 30, 3)], ['小跑步', p => tread(p, 58, 3)], ['張望', p => p.look(3)], ['洗臉', p => p.nose()],
    ['抖屁股蓄力', p => p.wiggle()], ['撲擊', function* (p) { p.focus = true; p.T.H = 8.5; p.T.hp = -.15; p.T.wag = .4; p.T.wagF = 5; p.T.tailLift = .4; yield* p.wait(1.1); p.T.jaw = 1; p.T.wag = 0; p.hopUp(50); yield* p.wait(.2); yield* p.chew(4); p.T.joy = 1; p.T.lid = 1; yield* p.wait(.6); }], ['摸摸', function* (p) { p.T.h = .8; for (let t = 0; t < 3; t += p.dt) { p.T.lid = p.T.joy = p.T.blush = 1; p.T.hr = Math.sin(t * 3.2) * .3; p.T.wag = .3; p.T.hp = .26; yield; } yield* p.wait(.8); }], ['歪頭', p => p.stare()],
    ['伸懶腰', p => p.yawn()], ['打噴嚏', p => p.sneeze()], ['追尾巴', p => p.chase()], ['趴玻璃', function* (p) { yield* p.face(Math.PI / 2); yield* p.stand(2.5); }],
    ['揮手', p => p.trick('wave')], ['轉圈圈', p => p.trick('spin')], ['搖擺舞', p => p.trick('dance')], ['翻肚肚', function* (p) { yield* p.face(.3); yield* p.flopRaw(3); }],
    ['換毛', p => p.shed()], ['睡覺', function* (p) { p.asleep = true; p.lidLock = true; Object.assign(p.T, { h: .55, bend: 2.25, tailCurl: 2.1, H: 9.5, hy: .5, hv: .1, hp: -.2, lid: 1, tilt: .6 }); yield* p.wait(7); yield* p.wake(); }], ['跑滾輪', function* (p) { p.lidLock = true; Object.assign(p.T, { sprawl: 1, H: 9.5, hp: -.08 }); yield* p.wait(6, (q, t) => { p.T.lid = Math.sin(t * .9) > .2 ? 1 : .6; }); }], ['驚嚇', function* (p) { yield* p.wait(1); p.T.H = 7.5; p.hopUp(55); p.bubble('bang', 1); yield* p.wait(1.4); p.T.H = 13; yield* p.look(1); }]
  ];
  $('gal').innerHTML = GAL.map((g, i) => `<li><canvas id="g${i}" aria-hidden="true"></canvas><span></span></li>`).join('');
  function fillDesign() {
    GAL.forEach(([n], i) => { $('g' + i).nextSibling.textContent = t(n); });
    $('pitch').innerHTML = ['融入手機，不是另一部機器|沒有外殼、沒有邊框。倉鼠窩一直延伸到螢幕頂端，文字用手機自己的字型，三顆鍵浮在一條膠囊上，形狀來自主畫面的時鐘和搜尋列。', '留白就是牆|木框玻璃缸、厚厚的木屑，隔著玻璃看得到花形窗。名字和一句近況寫在牆上，其他都收起來。', '身體就是狀態列|倉鼠把食物藏在臉頰。吃得飽臉頰就鼓，餓久了就扁。瞇起眼睛是舒服。', '換毛就是升級|經驗滿了，毛會先變得鬆鬆的。牠找個時間抖掉舊毛，長大一點，也多學得會一招。', '陪伴，不是照顧清單|牠不會死，也不會催你。餓了會來看你，累了自己去睡。你離開的時間，牠會寫進日記。', '木屑記得牠走過的路|牠走到哪裡，腳印就留到哪裡。每天還會有一件小東西出現在木屑上。'].map(x => x.split('|')).map(([a, b]) => `<div><h3>${t(a)}</h3><p>${t(b)}</p></div>`).join('');
    $('keys').innerHTML = [['看著牠', '選單', '摸摸，可按住', '呼喚'], ['選單', '下一個', '決定', '返回'], ['日誌', '上一頁', '下一頁', '返回'], ['三方接爆米花', '左邊', '前面', '右邊'], ['躲貓貓', '左盆', '中盆', '右盆'], ['訓練', '左搖', '跳跳', '右搖']].map(([h, ...r]) => `<tr><th>${t(h)}</th>${r.map(x => `<td>${t(x)}</td>`).join('')}</tr>`).join('');
    $('bond').innerHTML = BOND.map(([n, a], i) => `<li><b>${n}</b><div><h3>${t(a)}</h3><p>${t(['突然摸牠會嚇得跑開。呼喚時可能只抬頭看看。', '視線開始跟著你的手指。敲敲地面，牠會走過來聞。', '被摸時閉上眼睛。會趴在玻璃上看你，打開時來打招呼。', '常常自己跑到螢幕前。會把找到的寶物推給你。', '翻出肚子，貼著玻璃睡在你旁邊，臉頰總是紅紅的。'][i])}</p></div></li>`).join('');
  }
  const gal = GAL.map(([, f], i) => { const p = demo(f); p.t = i; return { p, c: $('g' + i), t: rnd(.1) }; });
  const bufs = {}; const tint = { p: hex('#f6e0b8'), g: hex('#fbd98a') };
  function mini(c, P, hop, N, vw, vh, bg) {
    const k = N / UNIT, w = Math.round(vw * k), h = Math.round(vh * k), id = w + 'x' + h, o = bufs[id] || (bufs[id] = { b: new Buf(w, h), c: Object.assign(document.createElement('canvas'), { width: w, height: h }) }); o.b.clear(bg); P.zoom = 1; wear(st.morph, pet.g); GR.draw(o.b, P, w * .5, h * .74 - hop * k, k, { lift: hop });
    for (let i = 0; i < o.b.d.length; i++) o.b.d[i] = (o.b.d[i] | 0xff000000) >>> 0; put(o.c.getContext('2d'), o.b); show(o.c, c, c.getContext('2d'));
  }
  let preT = 0, galT = 0; const drawn = new Set();
  function previews(dt) {
    if (pre.some(o => seen.has(o.c))) { if (!still) twin.step(dt); for (const o of pre) if (seen.has(o.c) && (o.t += dt) > 1 / FPS[o.n]) { if (still && drawn.has(o.c)) continue; drawn.add(o.c); o.t = 0; mini(o.c, twin.P, twin.hop, o.n, 150, 104, tint.p); } }
    if ((galT += dt) > 1 / 15) { for (const o of gal) if (seen.has(o.c)) { if (still && o.done) continue; if (still) { for (let i = 0; i < 40; i++) o.p.step(.03); o.done = 1; } else o.p.step(Math.min(.12, galT)); mini(o.c, o.p.P, o.p.hop, st.density, 150, 112, tint.g); } galT = 0; }
  }
  /* 四個時段的倉鼠窩風景 */
  function scenes() {
    if (!design) return; const V = [VW, VH, VH - HZ]; setView(240, 200);
    const w = new World(); w.lamp = true; for (let i = 0; i < 30; i++) w.step(.1, 12, season);
    [['s0', 6.3, 20, 90, 24, .5, 'spring'], ['s1', 11, 236, 376, 20, 2.75, 'summer'], ['s2', 18, 130, 225, 24, 1, 'autumn'], ['s3', 22.5, 0, 84, 5, 1.57, 'winter']].forEach(([id, h, cx, x, z, a, se]) => { const c = $(id), b = new Buf(VW, VH), p = { x, z, hop: 0, P: Object.assign(newPose(), { h: a, hv: a === 1.57 ? 0 : .4, hp: .22, pupil: h > 19 ? .92 : .6, H: 12 }) }; w.lamp = h > 6.5; w.weather = []; for (let i = 0; i < 9; i++) w.step(.1, h, se); w.render(b, 1, cx, h, se, [{ z, cave: z < 10, draw: (b, k, cc) => drawPet(p, b, k, cc) }], z < 10); const t = document.createElement('canvas'); t.width = b.w; t.height = b.h; put(t.getContext('2d'), b); show(t, c, c.getContext('2d')); });
    layout();
  }

  const CU = CamUI({ $, st: () => st, put, show, say, sfx, save, render, close, dress: redress, mode: m => { mode = m; list = null; }, now: () => mode, home: callHome, dex: dexGrid, closet: closetGrid, don, bought: id => { pet.log('換到了{0}。', GARB[id].n); return don(id); } });
  $('chip').addEventListener('click', () => { if (mode !== 'watch') return; sfx('ok'); free.t = 0; const a = st.album[0], n = a ? a.ph.length - (a.seen || 0) : 0; if (pet.away) CU.watch(); else if (n < 1) st.guest ? greetGuest() : reap(); else CU.recap(st.album[0], st.album[0].seen || 0); });
  /* ---------- 開機 ---------- */
  function boot(s, first) {
    st = s; const gift = LIFE.upgrade(st); E.out = 0; E.shell = null; E.k = 1; pops.length = 0; dress(st.deco); $('lids').className = ''; world = new World(); cam = 70; toasts.length = 0;
    if (!st.tips.fam) { st.tips.fam = 1; st.fam.slice(2).forEach(r => { r.rest = 1; }); }
    pet = mkPet(); free.t = 0; quick = reeling = false; settle();
    pet.away = TRIP.out(st); pet.hid = !!st.egg?.main;
    reach9(); setSkin(st.skin); setDensity(st.density); setClock(st.clock, true); $('sound').setAttribute('aria-checked', st.sound); mode = home(); const L = (navigator.language || '').slice(0, 2); setLang(LANGS[st.lang] ? st.lang : L === 'zh' ? 'zh' : L === 'ja' ? 'ja' : 'en'); daily(); if (gift) { toast('咦？窩裡來了一隻小倉鼠'); gaze.x = st.egg.x + 30; gaze.t = 6; } else if (!st.tips.pan && !st.egg?.main) { st.tips.pan = 1; toast('按住空的地方左右拖，可以移動鏡頭'); }
  }
  function mkPet() {
    return new Pet(st, world, { soul: 1, hour, dark, cam: () => cam, sfx: n => { if (n === 'purr' && PHONE.on) PHONE.purr(3); sfx(n); }, say: (...a) => { if (mode !== 'result' && mode !== 'egg') say(...a); }, busy: () => !!game, gone, wished: k => { TRIP.snap(st, { t: Date.now(), p: 'home', e: k }); toast('願望實現了，合照一張'); pet.log('今天的願望實現了：{0}。', WISH[k][0]); save(); }, found: k => { toast('新發現：{0}', FINDS[k][0]); if (!TRINKETS[k]) pet.log('{0}：{1}。', ...FINDS[k]); }, level: l => { toast('長大了！Lv.{0}', l); const o = Object.values(TRICKS).find(o => o.lv === l); if (o) toast('可以學「{0}」了', o.name); for (const k in DECO) for (const q of Object.values(DECO[k].o)) if (q[1] === l) toast('可以換上{0}了', q[0]); if (st.hatched && l === 3) toast('寶寶毛換好了，露出真正的毛色'); save(); }, mates: () => others(pet), egg: () => st.egg && !st.egg.main ? st.egg : null, mush: () => FARM.count(st) });
  }
  function start(data) {
    const saved = Store.load(), hot = data && data.v === 1 ? data : null, s = hot && (!saved || hot.last > saved.last) ? Object.assign(Store.fresh(), hot) : saved; let hello = ['點中間，摸摸牠'];
    let r = null, gap = 0; if (s) { gap = (Date.now() - s.last) / 36e5; const q = PHONE.pull(s), m = liveAway(s); r = TRIP.catchUp(s, Date.now(), PHONE.cut); hello = q || m || ['{0}還記得你', s.name]; } if (s) { if (!s.farm) s.farm = FARM.fresh(Date.now()); FARM.tick(s); } boot(s || Store.newborn()); save(); if (st.egg?.main) hello = [LIFE.mum(st.egg) ? '窩裡有一位倉鼠媽媽' : '窩裡來了一隻小倉鼠']; say(...hello); capT = 7; if (s && !st.egg?.main) greet(r, gap); if (s && !st.egg?.main && !pet.away && !r && gap < 20 && bondOf(s.aff) >= 2 && !st.shed) { pet.run('hello', (function* () { yield* pet.wait(1.2); yield* pet.approach(true); })()); } if (s) visit(gap);
    [scr, ...pre.map(o => o.c), ...gal.map(o => o.c)].forEach(c => io.observe(c)); route(); new ResizeObserver(layout).observe(scr.parentElement); addEventListener('resize', () => { clearTimeout(scenes.t); scenes.t = setTimeout(scenes, 300); }); requestAnimationFrame(frame);
  }
  /* 回來的那一刻：還在外面、剛溜回來、或是很久不見 */
  function greet(r, gap) {
    if (pet.away) { say('咦？窩裡空空的'); capT = 8; } else { if (r) news(r); if (gap >= 20 && bondOf(st.aff) >= 1 && !st.shed) pet.run('reunion', pet.reunion(gap < 36 ? ['等你好久了'] : ['等了你 {0} 天', Math.round(gap / 24)])); else if (r) pet.run('innocent', pet.innocent()); }
    if (PHONE.go) { const g = PHONE.go; PHONE.go = ''; setTimeout(() => window.HAMSTER.go(g), 300); }
  }
  let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = Date.now(); if (!pet.away) TRIP.hold(st); if (mode !== 'game') save(); } else if (hid) { st.last = hid; const gap = (Date.now() - hid) / 36e5, was = pet.away, q0 = PHONE.pull(st), m = liveAway(st), r = game ? null : TRIP.catchUp(st, Date.now(), PHONE.cut), q = q0 || m; if (!game && !st.egg?.main) { pet.away = TRIP.out(st); if (pet.away !== was || r) { if (mode !== 'watch' && !pet.away) CU.close(); render(); } daily(); } if (q) { say(...q); capT = 7; } if (!game && !st.egg?.main && (r || was !== pet.away || gap >= 20 || PHONE.go)) greet(r, gap); if (heard9 && gap < .7) { heard9 = 0; setTimeout(() => { if (mode === 'watch' && !pet.away && !pet.asleep) { pet.run('talk', pet.trick('dance')); murmur(t('剛剛那首，我的腳還在動'), 5); } }, 1100); } if (PHONE.go) { const g = PHONE.go; PHONE.go = ''; if (!game) setTimeout(() => window.HAMSTER.go(g), 250); } else if (!game && mode === 'watch' && gap > .7) visit(gap); last = performance.now(); hid = 0; } });
  addEventListener('pagehide', () => save());
  window.HAMSTER = { quiz: q => quizUI(q), talk: () => talk(), get pet() { return pet; }, get state() { return st; }, get game() { return game; }, get mode() { return mode; }, set speed(v) { speed = v; }, press, say, go(w) { if (game || design) return; if (w === 'cam' && pet.away) { closeSet(); CU.watch(); } else if (st.album[0]) { closeSet(); CU.recap(st.album[0]); } }, get cam() { return cam; } };
  $('live').addEventListener('click', () => { if (mode !== 'game') { closeSet(); $('set').showModal(); $('senses').scrollIntoView(); } }); SENSE.init(heart);
  const hot = window.claude?.hot; hot?.snapshot?.(() => { st.last = Date.now(); return st; }); if (hot?.ready) hot.ready(start); else start(hot?.data);
}
