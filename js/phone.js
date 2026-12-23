/* phone.js — 和 Android 的橋。裝成 app 時：用系統桌布色上色、和主畫面小工具共用同一隻倉鼠。
   在瀏覽器裡沒有 window.Phone，全部安靜略過。 */
'use strict';
const MET = { cricket: '自己跳進來的爆米花', ball: '自己滾來的手毬', butterfly: '停在鼻子上的蝴蝶', star: '一場流星雨', cat: '窗外的黑貓', glass: '螢幕另一邊的你', badge: '隔壁 app 的紅點', climb: '爬不上去的牆', hole: '會傳送的黑洞', touch: '追不到的光點', peel: '桌布後面的眼睛' };
const PHONE = (() => {
  const A = window.Phone, on = !!A;
  if (on) {
    const c = JSON.parse(A.theme()), r = document.documentElement; r.dataset.theme = c.dark ? 'dark' : 'light';
    for (const k in c.css) r.style.setProperty('--' + k, c.css[k]);
    PAL.wall = c.wall.map(hex); document.querySelector('.tank').style.background = c.wall[3];
    document.getElementById('pins').hidden = !A.canPin(); document.querySelectorAll('[data-pin]').forEach(b => b.addEventListener('click', () => A.pin(b.dataset.pin)));
    if (A.canLook) { const l = document.getElementById('look9'); l.addEventListener('click', () => A.look()); document.getElementById('gear').addEventListener('click', () => { l.hidden = !A.canLook(); }); }
  }
  /* 小腦袋：手機裡的小模型。一次只想一句；太久沒聲音就放棄，牠改說手寫的話 */
  const wait = {}, info = () => { try { return on && A.brain ? JSON.parse(A.brain()) : null; } catch (e) { return null; } }; let nth = 0, got = false;
  /* 腦一次只想一件事。主人在等的先想；牠自己的心事（bg）會讓位 */
  let live = null; const queue = [];
  const next = () => { if (live || !queue.length) return; const j = live = queue.shift(); j.go().then(j.ok, j.no).finally(() => { live = null; next(); }); };
  const turn = (bg, go) => new Promise((ok, no) => { const j = { bg, go, ok, no }; if (bg) { if (queue.length > 2) return no(Error('busy')); queue.push(j); } else { const i = queue.findIndex(q => q.bg); queue.splice(i < 0 ? queue.length : i, 0, j); if (live?.bg) A.hush(); } next(); });
  const one = (start, o) => new Promise((ok, no) => { const id = ++nth, w = wait[id] = { on: o.onText, end(f, x) { clearTimeout(w.t); delete wait[id]; f(x); }, ok: x => w.end(ok, x), no: x => w.end(no, Error(x)), beat(ms) { clearTimeout(w.t); w.t = setTimeout(() => { A.hush(); w.no('slow'); }, ms); } }; w.beat(4e4); start(id); });
  const gen = (head, tail, o) => turn(o.bg, () => one(id => A.think(id, head, tail, o.max, o.temp), o));
  const rank = (head, pairs, o = {}) => turn(o.bg, () => one(id => A.weigh(id, head, JSON.stringify(pairs.flat())), o)).then(x => { const r = JSON.parse(x); if (r.length !== pairs.length || r.some(v => v < -1e8)) throw Error('cut'); return r; });
  const NO = { room: '空間不夠，清出 1 GB 再試一次', kind: '這個檔案不是小腦袋，請選 .gguf 結尾的那個', read: '抄到一半斷了，再選一次' };
  function mind() {
    const b = info(), $ = i => document.getElementById(i); if (!b) return; const ready = b.able && b.has && !b.weak && b.pct < 0; if (ready !== got) { got = ready; MIND.wire(ready ? gen : null); SOUL.wire(ready && A.weigh ? rank : null, ready ? gen : null, () => !info()?.low); } $('mind').hidden = false; const busy = b.pct >= 0;
    $('mindp').textContent = !b.able ? t('這部手機放不下小腦袋，牠會用本來的話') : busy ? t('正在放進去……{0}%', b.pct) : b.err ? t(NO[b.err] || NO.read) : b.has && b.weak ? t('小腦袋在這部手機上醒不過來，牠先用本來的話') : b.has ? t(b.known ? '裝好了。聽懂你說什麼、記住你的事、決定要做什麼，都是牠自己想。下載資料夾裡的檔案可以刪掉了' : '裝好了，是另一種模型。說話怪怪的話，拿出來就好') : t('讓牠聽得懂、記得住、自己決定要做什麼。533 MB 的開源小模型，在手機裡跑，你說的話不會離開手機') + (b.small ? t('。這部手機的記憶體比較小，可能會慢') : '');
    $('mindb').hidden = !busy; $('mindb').firstChild.style.width = Math.max(4, b.pct) + '%'; $('mget').hidden = $('mpick').hidden = !b.able || busy || b.has; $('mdrop').hidden = !b.has || busy; $('magain').hidden = !(b.has && b.weak) || busy;
  }
  if (on && A.brain) { const c = (i, f) => document.getElementById(i).addEventListener('click', f); c('mget', () => A.brainGet()); c('mpick', () => A.brainPick()); c('mdrop', () => { A.brainDrop(); }); c('magain', () => { A.brainAgain(); mind(); }); setTimeout(mind, 0); }
  /* 天氣：預設關著，放了天氣或今天小工具才打開。城市先用手機時區猜 */
  let asked9 = 0; const $9 = i => document.getElementById(i), wx = () => { try { return JSON.parse(A.weather()); } catch (e) { return {}; } };
  function sky9() { const w = wx(); $9('sky').hidden = false; $9('w_on').setAttribute('aria-checked', !!w.on); if (document.activeElement !== $9('w_q')) $9('w_q').value = w.city || ''; $9('w_p').textContent = !w.on ? '' : w.k ? `${w.deg}° ${t(WX[w.k])}` : t(w.city ? '正在看外面……' : '選一個城市'); }
  const WX = { clear: '晴朗', cloud: '多雲', fog: '起霧', rain: '下雨', storm: '打雷下雨', snow: '下雪', wind: '風很大' };
  if (on && A.weather) {
    $9('w_on').addEventListener('click', () => { A.weatherOn(!wx().on); API.skyT = 0; sky9(); setTimeout(() => { API.skyT = 0; sky9(); }, 2500); });
    $9('w_q').addEventListener('change', e => { const q = e.target.value.trim(); $9('w_l').textContent = ''; if (!q || q === wx().city) return sky9(); const n = ++asked9; $9('w_p').textContent = t('正在找……'); A.weatherFind(q, LANG); setTimeout(() => { if (n === asked9) API.found(null); }, 16e3); });
    $9('gear').addEventListener('click', () => { $9('w_l').textContent = ''; sky9(); }); setTimeout(sky9, 0);
  }
  const API = {
    found(l) { asked9++; const o = $9('w_l'); o.textContent = ''; if (!l || !l.length) { $9('w_p').textContent = t(l ? '找不到這個城市' : '現在連不上，等一下再試'); return; } $9('w_p').textContent = t('是哪一個？'); for (const [n, a, b, c] of l) { const e = document.createElement('button'); e.className = 'try'; e.textContent = c ? `${n} · ${c}` : n; e.onclick = () => { A.weatherAt(n, a, b); o.textContent = ''; $9('w_q').value = n; $9('w_q').blur(); this.skyT = 0; sky9(); setTimeout(() => { this.skyT = 0; sky9(); }, 2500); }; o.append(e); } },
    mind, heard(id, k, x) { const w = wait[id]; if (!w) return; if (k === 't') { w.beat(2e4); w.on?.(x); } else if (k === 'd') w.ok(x); else { w.no('off'); mind(); } }, get brain() { const b = info(); return b && b.able && !b.has && b.pct < 0; },
    on, sense: (k, v) => SENSE.got(k, v), purr(n) { try { if (on && A.purr) A.purr(n); else navigator.vibrate?.(n > 1 ? [18, 40, 18] : 10); } catch (e) { } }, tick() { try { if (on && A.tick) A.tick(); else navigator.vibrate?.(12); } catch (e) { } }, hour: () => 12,   // ui.js 換成窩裡現在的時間
    /* 外面真正的天氣（天氣小工具或設定打開了才有）：{k, t, hi, lo, at} */
    sky() { if (!on || !A.weather) return null; if (Date.now() - (this.skyT || 0) > 6e4) { this.skyT = Date.now(); try { this.sky9 = JSON.parse(A.weather()); } catch (e) { this.sky9 = null; } } return this.sky9?.k ? this.sky9 : null; },
    push(s) { if (on) A.save(JSON.stringify({ food: s.food, aff: s.aff, born: s.born, name: s.name, morph: s.morph || '', garb: GARB[s.garb] ? s.garb : '', plan: CLOSET.plan(s), kid: youngOf(s) > .5, egg: !!s.egg?.main, mum: s.egg ? LIFE.mumAt(s.egg) : 0, lang: s.lang || '', lvl: s.lvl, hour: s.clock === 'real' ? -1 : this.hour(), cam: on ? this.film(s) : null, soul: SOUL.widget(s) })); if (on) this.backs(s); },
    cut: 0, go: '',
    /* 寵物 cam 小工具：把最近的照片和接下來幾趟的行程、字句、畫面先交給手機。遊戲沒開著，小工具也能照時間更新 */
    film(s) {
      const trips = TRIP.ahead(s), seen = new Set(), all = [...(s.album[0]?.ph || []).slice(-6), ...trips.flatMap(T => T.s)].filter(p => !seen.has(Math.round(p.t)) && seen.add(Math.round(p.t)) && (p.p === 'real' || p.p === 'home' || CAM.PLACE[p.p])), id = p => `${p.p}_${p.e}_${Math.round(p.t)}${p.c ? '_' + p.c : ''}`;
      const need = all.slice(0, 26), sig = LANG + need.map(id).join(); if (A.photo && this.reel !== sig) { this.reel = sig; const have = new Set(JSON.parse(A.have())), now = Date.now(), jobs = need.flatMap(p => [['p', p], ...(p.p !== 'real' && p.p !== 'home' && p.t > now - 36e5 ? [['b', p]] : [])]).filter(([k, p]) => !have.has(k + '_' + id(p))), c = document.createElement('canvas'); c.width = CW; c.height = CH;
        const next = async () => { if (this.reel !== sig) return; const j = jobs.shift(); if (!j) return A.keep(JSON.stringify(need.flatMap(p => ['p_' + id(p), 'b_' + id(p)]))); const [k, p] = j; if (p.p === 'real') await CAM.load(p); const b = (p.p === 'real' || p.p === 'home' || CAM.EVENT[p.p]) && CAM.shoot(p, k === 'b' ? { bare: 1, clean: 1 } : { clean: 1 }); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b.d.buffer), CW, CH), 0, 0); A.photo(k + '_' + id(p), c.toDataURL('image/png').split(',')[1]); setTimeout(next, 50); }; setTimeout(next, 900); }
      return { trips: trips.map(T => [T.a, T.b]), shots: all.map(p => [Math.round(p.t), id(p), CAP.place(p), CAP.seen(p), CAP.heard(p), ...(p.p === 'real' || p.p === 'home' ? [] : CAM.spot(p))]) };
    },
    /* 佈置過的窩：畫好交給小工具當背景。一次畫一張，不會卡 */
    backs(s) {
      const D = s.deco, F = D.fest === 0 ? '' : CLOSET.plan(s).filter(p => p[1] > Date.now() && p[0] < Date.now() + 45 * 864e5).sort((a, b) => a[0] - b[0])[0]?.[2] || '', se = seasonOf(new Date().getMonth()), i = BACKS.SEASONS.indexOf(se), plain = !D.sand && !D.plant && !D.lamp && !D.wall && !(D.shelf || []).length, id = plain ? '' : JSON.stringify([D.sand, D.plant, D.lamp, D.wall?.t, D.shelf, i, F, 2]); if (!A.back || this.job === id || (this.job === undefined && A.dressed() === id)) { this.job = id; return; } this.job = id; if (plain) return A.dress('');
      const todo = Object.keys(BACKS.TAGS).flatMap(t => BACKS.HOURS.flatMap((h, j) => [[t, h, j, ''], ...(F ? [[t, h, j, F]] : [])])), c = document.createElement('canvas'), next = () => { if (this.job !== id) return; const x = todo.shift(); if (!x) return A.dress(id); const q = BACKS.FEST_SEASON[x[3]] ?? i, b = BACKS.back(x[0], x[1], BACKS.SEASONS[q], x[3]); c.width = b.w; c.height = b.h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b.d.buffer), b.w, b.h), 0, 0); A.back(`${x[0]}_${x[3] ? x[3] + (x[3] === 'birth' ? i : '') : i}_${x[2]}`, c.toDataURL('image/png').split(',')[1]); setTimeout(next, 40); }; setTimeout(next, 600);
    },
    /* 取回在主畫面餵過、摸過、叫過的次數，算進遊戲裡 */
    pull(s) {
      if (!on) return null; const p = JSON.parse(A.take()); for (const a of (p.ans || '').split(',').filter(Boolean)) { const [k, i, at] = a.split(':'); if (ASKS.take(s, k, +i, +at || Date.now())) { s.aff = clamp(s.aff + 1, 0, 100); s.log.unshift({ t: +at || Date.now(), k: ['在主畫面問你「{0}」，你說「{1}」。', ASKS.by(k).q, ASKS.by(k).a[+i][0]] }); } } const n = p.feed + p.pet + p.call; this.cut = p.home || 0; this.go = p.go || ''; if (!n) return null; if (s.egg?.main) { s.egg.v = Math.min(99, s.egg.v + n * 4); return ['在主畫面陪了你一會兒']; }
      for (const e of new Set((p.met || '').split(',').filter(e => MET[e]))) { s.log.unshift({ t: Date.now(), k: ['在主畫面一起遇到了{0}。', MET[e]] }); s.xp += 6; } s.log.length = Math.min(s.log.length, 40);
      s.food = clamp(s.food + p.feed * 14, 0, 100); s.aff = clamp(s.aff + Math.min(8, p.feed * 1.2 + p.pet * .6 + p.call * .3), 0, 100); s.xp += Math.min(40, p.feed * 5 + p.pet + p.call); s.mood = clamp(s.mood + Math.min(20, n * 2), 0, 100);
      return ['在主畫面陪了你一會兒'];
    }
  };
  return API;
})();
