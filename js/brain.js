/* brain.js — 倉鼠的心：狀態與存檔、自主行為、對玩家的反應、訓練招式。
   每個行為都是一段 generator「劇本」；反射動作（眨眼、呼吸、視線）是另一層，永遠疊在上面，所以不會看到死板循環。 */
'use strict';
const SAVE_KEY = 'hamster-days-v1';
const TRICKS = {
  wave: { name: '揮手', lv: 1 }, spin: { name: '轉圈圈', lv: 2 }, dance: { name: '搖擺舞', lv: 3 }, flop: { name: '翻肚肚', lv: 4 }, stand: { name: '站高高', lv: 6 }, dead: { name: '裝死', lv: 8 }, kiss: { name: '飛吻', lv: 10 }, moon: { name: '月球漫步', lv: 12 }
};
const FINDS = {
  nose: ['洗臉', '兩隻手從耳朵搓到鼻子'], wiggle: ['抖屁股蓄力', '衝出去之前，屁股會先抖'], peek: ['門口偷看', '只露出兩顆眼睛'], bask: ['跑滾輪', '跑了好久，還在同一個地方'],
  dream: ['說夢話', '夢裡好像有瓜子'], sneeze: ['打噴嚏', '把自己也嚇一跳'], chase: ['追尾巴', '後面那一小截是誰的？'], moth: ['追蒲公英', '在飛的東西最好玩'],
  moon: ['看月亮', '只在深夜發生'], shoot: ['流星', '你們一起看見了'], glass: ['趴玻璃', '想離你近一點'], gift: ['送禮物', '把寶物推到你面前'],
  practice: ['偷練招式', '以為你沒在看'], shed: ['換毛', '每次換毛就長大一點'], belly: ['露肚肚', '完全信任才會這樣'], near: ['靠著你睡', '把背貼在玻璃上'],
  shell: ['小貝殼', '聽得見海'], cone: ['松果', '聞起來像山'], star: ['星星石', '晚上會發光'], feather: ['藍羽毛', '不知道是誰掉的'], marble: ['彈珠', '裡面有一片海'], clover: ['四葉草', '今天會有好事'],
  stash: ['臉頰存貨', '以為吃完了，其實還有'], sig: ['招牌動作', '每種性格都不一樣'], meet: ['碰鼻子', '倉鼠之間的早安'], brood: ['陪媽媽', '靠著媽媽聽聲音'], sniff: ['跟花說話', '向日葵點了一下頭'], guest: ['客人來了', '說是在路上認識的']
};
const TRAITS = { cur: '好奇', play: '活潑', bold: '親人', glut: '貪吃', lazy: '悠哉' };
const TYPES = { cur: '好奇探險家', play: '零食獵人', bold: '黏人小跟班', glut: '美食評論家', lazy: '佛系隱士' };
const BOND = [[0, '有點怕生'], [18, '認得你了'], [40, '信任你'], [62, '喜歡你'], [82, '最喜歡你']];
const bondOf = a => BOND.reduce((r, b, i) => a >= b[0] ? i : r, 0);
const xpNeed = l => 30 + l * 25;
/* 每天一個小小的願望：做到了會合照一張 */
const WISH = { pet: ['想被摸很久很久', 8], ball: ['想玩手毬', 1], cricket: ['想吃兩顆會跳的', 2], hide: ['想玩躲貓貓', 1], show: ['想表演給你看', 1], star: ['天黑以後，想跟你看星星', 1] };

const Store = {
  mem: null,
  fresh() {
    const p = {}; for (const k in TRAITS) p[k] = +rnd(.25, .65).toFixed(2); p[pick(Object.keys(TRAITS))] = .8;
    return { v: 1, name: '糯米糍', born: Date.now(), last: Date.now(), density: 128, art: 2, food: 62, energy: 82, mood: 70, aff: 10, xp: 0, lvl: 1, hunt: .1, pers: p, tricks: {}, found: {}, log: [], trinket: null, trinketDay: '', lamp: null, clock: 'real', sound: true, lang: '', best: {}, shed: false, days: 1, day: '', trip: null, tripDay: '', album: [], friends: {}, gifts: {}, deco: {}, plays: {}, wish: null, morph: '', nature: '', hatched: 0, fam: [], eggs: 0, egg: null, farm: null, bag: {}, own: {}, morphs: { '': 1 }, garb: '', over: '', tips: {}, wardrobe: {}, guest: null, guestDay: '', skin: '' };
  },
  /* 新的開始：窩裡只有一位倉鼠媽媽 */
  newborn() { const s = this.fresh(); s.farm = FARM.fresh(Date.now()); s.eggs = 1; s.morphs = {}; LIFE.lay(s, true); return s; },
  /* art 2：和紙毛要夠細才看得到，舊存檔調細一次 */
  load() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.v === 1) { const f = this.fresh(); const o = Object.assign(f, s, { pers: Object.assign(f.pers, s.pers) }); if (s.art !== 2) { o.art = 2; o.density = Math.max(128, s.density || 0); } if (!DENSITIES.includes(o.density)) o.density = 128; return o; } } catch (e) { } return null; },
  save(s) { s.last = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
};

const RATE = { bend: 5, tailCurl: 4, tailLift: 5, wag: 6, H: 7, pitch: 5, hv: 4.5, hy: 5, hp: 6, hr: 6, jaw: 16, lid: 18, joy: 9, pupil: 5, gx: 12, gy: 12, tongue: 13, tm: 30, sprawl: 4, paw: 9, paws: 7, blush: 3, tilt: 3.5, zoom: 3, pale: 1.2, walk: 9, hold: 11, gasp: 22, fat: 1.6, flip: 6 };
const NEUTRAL = newPose();

class Pet {
  constructor(st, world, hooks = {}) {
    this.s = st; this.w = world; this.hk = hooks; this.P = newPose(); this.T = newPose(); this.x = 190; this.z = 24; this.act = ''; this.script = null;
    this.bugs = []; this.ball = { x: 250, z: 42, v: 0, a: 0, y: 0, vy: 0 }; this.recent = {}; this.blinkT = 2; this.gazeT = 1; this.lookT = 0; this.t = 0; this.inCave = false; this.asleep = false; this.petT = 0; this.petSat = 0; this.bub = null; this.follow = null; this.head = { x: 190, y: 120 }; this.dt = 0; this.dy = 0; this.hop = 0; this.hopV = 0; this.wildT = rnd(35, 80); this.P.fat = this.T.fat = this.fat(); this.P.young = youngOf(st);
  }
  fat() { return lerp(.8, 1.12, smooth(this.s.food / 100)) + (this.t < (this.stuffed || 0) ? .22 : 0); }   // 臉頰塞著東西的時候特別鼓
  /* ---- 小工具 ---- */
  find(id) { if (!this.hk.demo && FINDS[id] && !this.s.found[id]) { this.s.found[id] = Date.now(); this.hk.found?.(id); this.gain(8); } }
  say(...a) { this.hk.say?.(...a); }
  log(...k) { if (this.hk.demo) return; this.s.log.unshift({ t: Date.now(), k }); this.s.log.length = Math.min(this.s.log.length, 40); }
  sfx(n) { this.hk.sfx?.(n); }
  bubble(i, t = 2.4) { if (i === 'bang') this.gaspT = .75; this.bub = { i, t, m: t }; }
  gain(xp) { const s = this.s; if (this.hk.demo) return; s.xp += xp; if (s.xp >= xpNeed(s.lvl) && !s.shed) { s.shed = true; } }
  /* 同一個遊戲一天玩越多次，學到的越少：第一局最值得 */
  worth(k) { const s = this.s, d = new Date().toDateString(); if (s.plays.d !== d) s.plays = { d }; const n = s.plays[k] || 0; s.plays[k] = n + 1; return [1, .75, .5, .3, .2][n] || .1; }
  wish(k, n = 1) { const w = this.s.wish; if (!w || w.done || w.k !== k || this.hk.demo) return; w.n = (w.n || 0) + n; if (w.n >= WISH[k][1]) { w.done = Date.now(); this.gain(20); this.love(3); this.s.mood = clamp(this.s.mood + 10, 0, 100); this.hk.wished?.(k); } }
  love(v) { const s = this.s; s.aff = clamp(s.aff + v * lerp(1.15, .5, s.aff / 100) * lerp(.8, 1.25, s.pers.bold), 0, 100); }
  trait(k, v) { this.s.pers[k] = clamp(this.s.pers[k] + v, .05, 1); }
  fx(type, o = {}) { if (this.w) this.w.puff(type, this.head.x + (o.dx || 0), this.head.y - 6 + (o.dy || 0), o); }
  reset(keep = {}) { const h = this.T.h, fat = this.T.fat; Object.assign(this.T, NEUTRAL, { h, fat, phase: undefined, t: undefined, blush: this.s.aff > 80 ? .35 : 0 }, keep); this.moving = 0; this.turnRate = 0; this.focus = this.lidLock = false; for (const g of this.bugs) g.held = false; }
  run(name, gen) { this.reset(); if (this.asleep && name !== 'sleep') this.asleep = false; this.act = name; this.script = gen; this.recent[name] = this.t; }
  hopUp(v = 60) { this.hopV = v; }

  /* ---- 每一幀 ---- */
  step(dt) {
    this.dt = dt; this.t += dt; const P = this.P, T = this.T, s = this.s; this.moving = 0; this.turnAmp = 0; if (this.away || this.hid) { this.bub = null; return this.stepThings(dt); } P.young += (youngOf(s) - P.young) * (1 - Math.exp(-dt * .5));
    if (!this.script || this.script.next().done) { this.script = null; if (this.hk.next) this.run('demo', this.hk.next(this)); else this.decide(); }
    this.reflex(dt); this.T.gasp = (this.gaspT = Math.max(0, (this.gaspT || 0) - dt)) > 0 && this.T.lid < .5 ? 1 : 0;
    for (const k in RATE) P[k] += (T[k] - P[k]) * (1 - Math.exp(-dt * RATE[k])); { const u = this.inCave ? 0 : sitUp(P); P.up = P.up === null ? u : P.up + clamp(u - P.up, -dt * 3.6, dt * 3); }   // 坐起來、趴下來
    // 轉身：永遠從面向玩家那一側轉過來
    const dh = T.h - P.h, mr = (this.turnRate || 3.4) * dt; if (Math.abs(dh) > .01) { P.h += clamp(dh, -mr, mr); this.turnAmp = clamp(Math.abs(dh) * 2) * .55; }
    T.walk = Math.max(this.moving > 0 ? clamp(.55 + this.moving / 90) : 0, this.turnAmp);
    P.phase += dt * (this.moving > 0 ? this.moving / 24 : this.turnAmp * 2); P.t += dt * (this.asleep ? .5 : 1);
    this.hop = Math.max(0, this.hop + this.hopV * dt); this.hopV = this.hop > 0 ? this.hopV - 330 * dt : 0;
    if (this.bub && (this.bub.t -= dt) <= 0) this.bub = null;
    if (this.hk.demo) return;
    // 需求
    s.food = Math.max(0, s.food - dt * .0012 * lerp(.8, 1.3, s.pers.glut)); s.energy = clamp(s.energy + dt * (this.asleep ? .32 : -.028), 0, 100);
    s.mood = clamp(s.mood + dt * (s.food < 20 ? -.03 : (55 - s.mood) * .0002), 0, 100); this.petSat = Math.max(0, this.petSat - dt * .12); T.fat = this.fat();
    this.stepThings(dt);
  }
  reflex(dt) {
    const P = this.P, T = this.T; if (this.hk.still) return;
    if (!this.asleep && !this.lidLock) {
      this.blinkT -= dt; if (this.blinkT < .11 && this.blinkT > 0) P.lid = Math.max(P.lid, .95); if (this.blinkT <= 0) this.blinkT = Math.random() < .18 ? .24 : rnd(1.4, 5.5);
    }
    this.gazeT -= dt;
    if (this.follow && !this.asleep) { T.gx = clamp((this.follow.x - this.head.x) / 40, -1, 1); T.gy = clamp((this.head.y - this.follow.y) / 40, -1, 1); }
    else if (this.eyeTo && !this.asleep && Date.now() - this.eyeTo.t < 2500) { T.gx = clamp(this.eyeTo.x * 1.2, -1, 1); T.gy = clamp(this.eyeTo.y + .15, -1, 1); }   // 真的看著你
    else if (this.gazeT <= 0) { this.gazeT = rnd(.5, 2.6); T.gx = rnd(-1, 1) * .8; T.gy = rnd(-.6, .6); }
    if (!this.asleep) T.pupil = clamp((this.focus ? .95 : this.w && this.hk.dark?.() ? .86 : .56) + Math.sin(this.t * .7) * .05 + this.s.aff / 700 + (this.iris || 0) * .32 + (this.glare === undefined ? 0 : (.45 - this.glare) * .3)); this.iris = (this.iris || 0) * Math.exp(-dt * .7);
  }
  stepThings(dt) {
    const b = this.ball, w = this.w; if (Math.abs(this.lean || 0) > .1 && !this.hk.demo) b.v = clamp(b.v + this.lean * 190 * dt, -150, 150); b.x += b.v * dt; b.a += b.v * dt / 8.5; b.v *= Math.exp(-dt * 1.1); if (Math.abs(b.v) < 2 && !(Math.abs(this.lean || 0) > .1)) b.v = 0; if (b.x < 24 || b.x > 456) { b.v *= -.7; b.x = clamp(b.x, 24, 456); this.sfx('tock'); }
    b.y = Math.max(0, b.y + b.vy * dt); b.vy = b.y > 0 ? b.vy - 320 * dt : 0;
    for (const g of this.bugs) {
      g.t += dt; if (g.held) continue;
      if (g.kind === 'worm') g.x += Math.sin(g.t * 3) * dt * 2.4;
      else if (g.kind === 'cricket') { g.y = Math.max(0, g.y + g.vy * dt); if (g.y > 0) { g.vy -= 260 * dt; g.x += g.vx * dt; } else if ((g.w -= dt) < 0) { g.w = rnd(.9, 3.2); g.vy = rnd(50, 85); g.vx = rnd(-46, 46); if (g.x < 40) g.vx = 40; if (g.x > 440) g.vx = -40; g.dir = Math.sign(g.vx) || 1; } }
      else if (g.kind === 'moth') { g.x += Math.sin(g.t * .9 + g.p) * 30 * dt; g.y = 34 + Math.sin(g.t * 2.2) * 12 + Math.sin(g.t * .7) * 10; g.x = clamp(g.x, 30, 450); }
      g.x = clamp(g.x, 14, 466); if (g.life && g.t > g.life) g.dead = true;
    }
    this.bugs = this.bugs.filter(g => !g.dead);
    if ((this.wildT -= dt) < 0) { this.wildT = rnd(70, 170); if (!this.away && !this.bugs.length && !this.hk.busy?.()) this.addBug(this.hk.dark?.() ? pick(['moth', 'moth', 'cricket']) : pick(['cricket', 'moth']), clamp(this.x + pick([-1, 1]) * rnd(70, 110), 30, 450), true); }
  }
  addBug(kind, x, wild) { const g = { kind, x, z: rnd(32, 46), y: kind === 'cricket' ? 40 : kind === 'moth' ? 34 : 30, vy: 0, vx: 0, w: 1, t: 0, p: rnd(9), dir: pick([-1, 1]), wild, life: wild ? 60 : 0 }; if (kind === 'worm') { g.y = 0; } this.bugs.push(g); return g; }

  /* ---- 決策：權重 × 個性 × 狀態 × 新鮮感 × 一點隨機 ---- */
  decide() {
    const s = this.s, p = s.pers, h = this.hk.hour?.() ?? 12, night = h < 6 || h >= 19, a = s.aff / 100, tired = 1 - s.energy / 100, hungry = 1 - s.food / 100;
    if (s.shed && this.t > 6) return this.run('shed', this.shed());
    if (this.hk.soul && SOUL.next()) return;   // 剛剛感覺到什麼，心裡已經有主意了
    const bug = this.bugs.find(g => !g.dead); if (bug && s.food < 97 && (!bug.wild || Math.random() < .35 + p.play * .5)) return this.run('hunt', bug.kind === 'moth' ? this.chaseMoth(bug) : this.hunt(bug));
    const tr = s.trinket, W = {
      wander: (1.5 + p.play * .8) * (h >= 17 || h < 8 ? 1.4 : .8), look: 1.3 + p.cur, nose: .8, wiggle: .5 + p.play * .5, peek: (.4 + (1 - p.bold) * .9 + (1 - a) * .5) * (night ? .6 : 1.4), bask: night ? .15 : .7 + p.lazy, drink: .4, dig: .25 + p.cur * .4, bathe: .35 + p.lazy * .2,
      yawn: .25 + tired, sleep: (tired > .72 ? 5 : tired > .4 ? .6 * tired : 0) * (night ? .6 : 1.3) * (1 + p.lazy), ballPlay: (.35 + p.play) * (s.mood / 80), approach: .15 + a * 2 + (s.food < 35 ? .9 : 0) + p.bold * .5, watchWin: .5 + p.cur * .4 + (night ? .5 : 0),
      sneeze: .4, stash: this.t < 60 ? .3 : .55 + p.glut * .5, chase: .3 + p.play * .3, glass: a > .4 ? .25 + a * .6 : 0, trinket: tr && !tr.done ? 1.2 + p.cur * 1.5 : tr ? .3 : 0, gift: tr && tr.done && a > .6 && !tr.gift ? .9 : 0, belly: a > .8 ? .4 : 0, practice: Object.keys(s.tricks).some(k => s.tricks[k] >= 1) ? .5 + p.play * .3 : 0, sulk: s.mood < 30 || hungry > .85 ? 1 : 0, stare: .5 + a,
      sig: NATURE[s.nature] ? 1.7 : 0, meet: this.hk.mates?.().length ? .9 + p.bold * .5 : 0, brood: this.hk.egg?.() ? .8 : 0, sniff: this.hk.mush?.() ? .45 + p.cur * .3 : 0
    }, N = NATURE[s.nature]?.w || {}; for (const k in N) W[k] *= N[k]; if (this.hk.soul) for (const k in W) W[k] *= SOUL.bias(s, k); if (this.hk.mate) for (const k of ['ballPlay', 'peek', 'trinket', 'gift', 'belly', 'glass', 'sulk', 'drink', 'bathe', 'watchWin']) W[k] = 0;
    let best = 'look', bv = -1; for (const k in W) { const ago = this.t - (this.recent[k] ?? -999), v = W[k] * clamp(ago / 70, .04, 1) * -Math.log(1 - Math.random() * .97); if (v > bv) { bv = v; best = k; } }
    this.run(best, this[best]());
  }

  /* ---- 劇本積木 ---- */
  *wait(sec, fn) { for (let t = 0; t < sec; t += this.dt) { if (fn) fn(t / sec, t); yield; } }
  *go(x, z, v = 26, near = 5) {
    x = clamp(x, 34, 446); z = clamp(z, 14, 46); if (Math.abs(x - SPOT.dish.x) < 34) z = Math.min(z, 27); if (Math.abs(x - SPOT.cave.x) < 70 && !this.inCave) z = Math.max(z, 20);
    if (this.inCave) yield* this.leaveCave(); this.T.hv = .15; let left = 14;
    while (left > 0) {
      left -= this.dt; const dx = x - this.x, dz = (z - this.z) / .36, d = Math.hypot(dx, dz * .6); if (Math.abs(dx) < near && Math.abs(z - this.z) < 4) break;
      /* 往正上方走會左右猶豫、原地打轉，所以改成斜斜地走 */
      let a = Math.atan2(dz * .55, dx); if (a < -Math.PI / 2) a += TAU; if (Math.sin(a) < -.88) { const r = Math.abs(dx) < near * 2 ? Math.cos(this.P.h) >= 0 : dx > 0; a = r ? -1.08 : Math.PI + 1.08; } this.T.h = a; const al = Math.max(0, Math.cos(angDiff(a, this.P.h))), sp = v * al * al * clamp(d / 14, .45, 1);
      this.x += Math.cos(this.P.h) * sp * this.dt; this.z = clamp(this.z + Math.sin(this.P.h) * .36 * sp * this.dt + clamp(z - this.z, -1, 1) * v * .2 * this.dt, 14, 48); if (Math.abs(dx) < near * 3) this.x += clamp(dx, -4, 4) / 4 * v * .45 * this.dt; this.x = clamp(this.x, 30, 450); this.moving = sp;
      this.steps = (this.steps || 0) + sp * this.dt; if (this.steps > 9 && this.w && !this.hk.demo && heightAt(this.x, this.z) < 2) { this.steps = 0; this.side = -(this.side || 1); this.w.print(this.x - Math.cos(this.P.h) * 14 + rnd(-1, 1), groundLine(this.z) + this.side * 4); }
      yield;
    }
    this.T.h = Math.cos(this.P.h) >= 0 ? rnd(.2, .6) : Math.PI - rnd(.2, .6); this.T.hv = .35;
  }
  *face(h, v = 4) { this.turnRate = v; this.T.h = h; for (let t = 0; t < 2 && Math.abs(this.P.h - h) > .12; t += this.dt) yield; this.turnRate = 0; }
  *lick(n = 1, fwd = 0) { this.T.tm = fwd; for (let i = 0; i < n; i++) { this.T.tongue = 1; this.T.hp = fwd ? this.T.hp : .16; yield* this.wait(.22); if (!fwd) this.sfx('lick'); this.T.tongue = 0; yield* this.wait(.2); } }
  *chew(n = 4, f = 'seed') { this.P.food = f; this.T.hold = 1; this.T.H = 14.5; for (let i = 0; i < n * 1.5; i++) { this.T.jaw = .3; this.T.hp = -.02; yield* this.wait(.1); this.T.jaw = 0; this.T.hp = -.07; this.sfx('chew'); yield* this.wait(.12); } this.T.hold = 0; this.stuffed = this.t + 14; this.T.hp = .1; }
  /* 從臉頰裡掏出一顆存貨，坐下來慢慢啃 */
  *stash() { yield* this.face(pick([1.2, Math.PI - 1.2])); this.stuffed = this.t + 30; this.T.hp = .1; yield* this.wait(.5); yield* this.lick(2); this.say('從臉頰裡掏出一顆瓜子'); this.bubble('seed', 2); this.sfx('n3'); yield* this.wait(.3); yield* this.chew(6); this.stuffed = 0; this.find('stash'); this.T.joy = this.T.lid = 1; yield* this.wait(.9); this.T.joy = this.T.lid = 0; this.s.food = clamp(this.s.food + 1, 0, 100); }
  *leaveCave() { this.T.h = Math.PI / 2; this.T.hy = 0; this.T.H = 12; yield* this.wait(.4); while (this.z < 24) { this.z += this.dt * 14; this.moving = 26; if (this.z > 15) this.inCave = false; yield; } this.inCave = false; }
  *enterCave(v = 30) {
    if (this.inCave) return; yield* this.go(SPOT.cave.x, 24, v); yield* this.face(-Math.PI / 2 + .01, 5); this.inCave = true;
    while (this.z > -5) { this.z -= this.dt * v * .5; this.moving = v; yield; } this.T.H = 11; yield* this.face(Math.PI / 2, 3.6); this.T.hv = 0; this.T.hp = .2; while (this.z < 4) { this.z += this.dt * 9; this.moving = 14; yield; }
  }

  /* 走回洞裡最深的地方休息；放出來的時候，再從洞裡走出來 */
  *retire(done, w = 0) { yield* this.wait(w); if (this.asleep) yield* this.wake(); if (!this.inCave) { yield* this.go(SPOT.cave.x, 24, 40); yield* this.face(-Math.PI / 2 + .01, 5); } this.inCave = true; this.T.h = -Math.PI / 2 + .01; while (this.z > -56) { this.z -= this.dt * 24; this.moving = 34; yield; } done(); yield; }
  *comeOut(w = 0) { this.x = SPOT.cave.x; this.z = -56; this.inCave = true; this.P.h = this.T.h = Math.PI / 2; yield* this.wait(w); while (this.z < 24) { this.z += this.dt * (this.z < -8 ? 40 : 15); this.moving = 26; yield; } this.inCave = false; this.fx('note'); yield* this.wait(.5); yield* this.go(rnd(60, 420), rnd(22, 44), 30); }

  /* ---- 自主行為 ---- */
  *wander() { const n = Math.random() < .4 ? 2 : 1; for (let i = 0; i < n; i++) { let x = rnd(50, 430); if (Math.abs(x - this.x) < 50) x = this.x + pick([-1, 1]) * 80; yield* this.go(x, rnd(18, 45), rnd(18, 30)); if (Math.random() < .5) yield* this.look(1); } }
  *look(n) { n = n || 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) { this.T.hy = rnd(-.75, .75); this.T.hp = rnd(-.12, .38); this.T.hr = Math.random() < .3 ? rnd(-.45, .45) : 0; yield* this.wait(rnd(.5, 1.7)); } this.T.hy = this.T.hr = 0; yield* this.wait(.4); }
  *nose() { yield* this.wait(.3); yield* this.lick(1 + (Math.random() * 2 | 0)); this.find('nose'); this.say('搓搓臉，洗乾淨了'); yield* this.wait(rnd(.6, 1.6)); }
  *wiggle() { this.T.wag = .5; this.T.tailLift = .35; this.T.wagF = 1.8; yield* this.wait(rnd(1.5, 2.6)); this.T.hy = -.6; yield* this.wait(.8); }
  *yawn() { this.T.H = 9; this.T.pitch = .12; this.T.sprawl = .8; yield* this.wait(.6); this.T.hp = .5; this.T.jaw = 1; this.T.lid = .9; yield* this.wait(1.1); this.T.jaw = 0; this.T.lid = .3; this.T.hp = 0; yield* this.wait(.4); yield* this.lick(1); }
  *drink() { yield* this.go(SPOT.bottle.x - 35, SPOT.bottle.z, 24); yield* this.face(.34); this.T.hv = 0; this.T.hp = .3; this.T.H = 12; this.say('正在喝水'); yield* this.wait(.5); for (let i = 0; i < 7; i++) { this.w.dish = .7; yield* this.lick(1, 1); if (i % 3 === 0) this.sfx('drop'); } this.T.hp = 0; this.s.mood = clamp(this.s.mood + 2, 0, 100); yield* this.lick(1); }
  *bathe() { const B = SPOT.bath, puff = (n = 1) => { while (n--) this.w.puff('flake', this.x + rnd(-22, 22), groundLine(B.z) - rnd(2, 12), { vx: rnd(-30, 30), vy: rnd(-42, -18), g: 120, life: .6 }); }; yield* this.go(B.x, B.z, 30); yield* this.face(1.3); this.say('在洗沙浴'); this.T.hp = -.4; for (let i = 0; i < 6; i++) { this.T.paw = i % 2; puff(2); if (i % 3 === 0) this.sfx('sand'); yield* this.wait(.17); } this.T.paw = 0; this.T.hp = 0; this.T.joy = 1; for (let i = 0; i < 8; i++) { this.T.hr = i % 2 ? .42 : -.42; this.T.bend = i % 2 ? .3 : -.3; puff(3); if (i % 2) this.sfx('sand'); yield* this.wait(.24); } this.T.hr = this.T.bend = 0; this.T.joy = 0; this.s.mood = clamp(this.s.mood + 3, 0, 100); yield* this.look(1); }
  *dig() { yield* this.go(SPOT.dig.x + rnd(-20, 20), 32); this.T.hp = -.45; this.T.H = 10; this.say('在木屑裡挖呀挖'); for (let i = 0; i < 12; i++) { this.T.paw = i % 2; this.w.puff('dust', this.head.x + rnd(-6, 6), this.head.y + 26, { vx: rnd(-24, 24), vy: rnd(-34, -16), g: 110, life: .6 }); if (i % 3 === 0) this.sfx('sand'); yield* this.wait(.16); } this.T.paw = 0; this.T.hp = .1; yield* this.look(2); }
  *peek() {
    yield* this.enterCave(); this.say('躲進木屋了'); this.T.H = 9; this.T.lid = 1; yield* this.wait(rnd(1.2, 3));
    for (let i = 0; i < 3; i++) { this.T.lid = .1; this.T.H = 12; this.T.hy = rnd(-.5, .5); yield* this.wait(rnd(.8, 2)); if (Math.random() < .6) { this.T.H = 8; this.T.lid = 1; yield* this.wait(rnd(.4, 1.4)); } }
    this.T.lid = 0; this.find('peek'); if (Math.random() < .5) yield* this.leaveCave();
  }
  /* 跑滾輪：腳一直跑，人沒有動，輪子跟著腳步轉 */
  *bask() {
    const w = this.w, d = pick([1, -1]); yield* this.go(SPOT.rock.x - d * 4, 16, 28, 4); yield* this.face(d > 0 ? .12 : Math.PI - .12, 5); this.T.hv = .1; this.say(w.lamp ? '在滾輪上狂奔' : '摸黑跑滾輪'); const len = rnd(6, 12); let tk = 0;
    yield* this.wait(len, (q, t) => { const v = Math.min(1, t * .9) * (q > .85 ? (1 - q) / .15 : 1); this.x += (SPOT.rock.x - this.x) * .1; this.moving = 30 + 74 * v; w.whV = -d * (1 + 7.4 * v); this.T.H = 11.5; this.T.hp = .1 + Math.sin(t * 9) * .04; this.T.joy = q > .5 ? .5 : 0; if ((tk += this.dt) > .34) { tk = 0; this.sfx('tock'); } });
    this.moving = 0; this.T.walk = 0; if (Math.random() < .35) { this.T.h = Math.PI / 2; this.T.sprawl = 1; this.T.H = 8.5; this.T.jaw = .3; yield* this.wait(1.8); this.T.jaw = 0; } this.find('bask'); this.s.mood = clamp(this.s.mood + 4, 0, 100);
  }
  *sleep() {
    const s = this.s, near = s.aff > 72 && Math.random() < .6; if (near) { yield* this.go(this.front(), 45, 20); } else if (Math.random() < .5) yield* this.go(rnd(230, 330), 22, 20);
    yield* this.yawn(); this.asleep = true; const m = Math.cos(this.P.h) >= 0; yield* this.face(m ? .55 : Math.PI - .55, 2); const g = m ? 1 : -1;
    Object.assign(this.T, { bend: 2.25 * g, tailCurl: 2.1 * g, H: 9.5, hy: .5 * g, hv: .1, hp: -.2, lid: 1, tilt: .6, joy: 0, sprawl: 0 }); this.lidLock = true; this.say('蜷起來睡著了'); if (near) this.find('near');
    let z = 1, d = rnd(9, 20); const len = rnd(45, 110); let t = 0;
    while (t < len && !(s.energy > 96 && t > 25)) {
      t += this.dt; z -= this.dt; d -= this.dt; if (z < 0) { z = rnd(1.8, 2.8); this.fx('z', { vx: 4, vy: -9, life: 2.4, s: rnd(.7, 1.1) }); }
      if (d < 0) { d = rnd(16, 30); this.bubble(pick(['worm', 'heart', 'ball', 'cricket']), 3); this.find('dream'); this.T.jaw = .25; yield* this.wait(.3); this.T.jaw = 0; this.T.wag = .35; yield* this.wait(.8); this.T.wag = 0; }
      yield;
    }
    yield* this.wake();
  }
  *wake() { this.asleep = false; this.lidLock = false; Object.assign(this.T, { bend: 0, tailCurl: 0, H: 13, hy: 0, hp: .1, lid: .5, tilt: .36 }); yield* this.wait(.7); this.T.lid = 0; yield* this.yawn(); this.reset(); this.say('睡飽了'); }
  *ballPlay(times) {
    const b = this.ball; let n = times || 2 + (Math.random() * 3 | 0); this.focus = true;
    while (n-- > 0) { const side = this.x < b.x ? 1 : -1; let t = 0; while (Math.abs(b.x - this.x) > 46 && t < 6) { t += this.dt; const it = this.go(b.x - side * 42, 40, 44); for (let i = 0; i < 12 && !it.next().done; i++) yield; } yield* this.face(side > 0 ? .1 : Math.PI - .1, 6); this.T.hp = -.25; this.T.wag = .3; yield* this.wait(.35); this.T.hp = .35; b.v = side * rnd(60, 120); if (b.x > 420) b.v = -90; if (b.x < 60) b.v = 90; b.vy = rnd(0, 60); this.sfx('tock'); this.hopUp(34); yield* this.wait(.6); }
    this.focus = false; this.s.mood = clamp(this.s.mood + 6, 0, 100); this.trait('play', .004); this.T.joy = .6; this.fx('note'); yield* this.wait(1);
  }
  /* 性格的招牌動作 */
  *sig() {
    const n = NATURE[this.s.nature], T = this.T, line = () => this.say(n.sig), m = Math.cos(this.P.h) >= 0 ? 1 : -1; if (!n) return; if (this.inCave) yield* this.leaveCave(); this.find('sig');
    switch (this.s.nature) {
      case 'tsun': yield* this.go(this.front(), 40, 30); yield* this.face(Math.PI / 2, 5); yield* this.wait(.6); line(); yield* this.face(-Math.PI / 2 + .35, 5); T.H = 14; T.wag = .5; T.wagF = 2; yield* this.wait(1.5); yield* this.face(Math.PI - .7, 4); T.hy = .6; T.gx = 1; yield* this.wait(.8); T.blush = 1; T.hy = 0; yield* this.wait(1.2); break;
      case 'shy': this.bubble('bang', .8); this.hopUp(34); T.H = 7.5; line(); yield* this.wait(.3); yield* this.go([44, 300, 440].sort((a, b) => Math.abs(a - this.x) - Math.abs(b - this.x))[0], 15, 62); yield* this.face(Math.PI / 2, 5); Object.assign(T, { H: 7.5, hv: 0 }); yield* this.wait(3.2, (q, t) => { T.hy = Math.sin(t * 2.4) * .6; T.lid = t % 1.7 < .5 ? .6 : 0; }); T.hy = 0; T.H = 12; yield* this.look(1); break;
      case 'cling': yield* this.go(this.front(), 45, 52); this.turnRate = 5; T.h = Math.PI / 2; Object.assign(T, { hv: 0, hp: .26, tilt: .2, zoom: 1.95, wag: .4 }); line(); yield* this.wait(1.2, (q, t) => { T.hr = Math.sin(t * 5) * .28; }); T.joy = T.blush = T.lid = 1; for (let i = 0; i < 3; i++) { this.fx('heart', { dx: rnd(-16, 16) }); yield* this.wait(.45); } Object.assign(T, { lid: 0, joy: 0, zoom: 1, tilt: .36, wag: 0 }); this.turnRate = 0; yield* this.wait(.5); break;
      case 'food': T.hp = .55; for (let i = 0; i < 3; i++) { T.hy = i % 2 ? .5 : -.5; yield* this.lick(1); } T.hy = 0; line(); this.bubble(pick(['cricket', 'worm']), 2.6); yield* this.wait(1.4); yield* this.lick(3); T.fat = Math.min(1.25, this.fat() + .05); yield* this.wait(.6); break;
      case 'lazy': { const it = this.go(clamp(this.x + (this.x > 240 ? -160 : 160), 60, 420), 32, 17); for (let t = 0; t < 1.9 && !it.next().done; t += this.dt) yield; line(); this.lidLock = true; Object.assign(T, { sprawl: 1, H: 8.5, hp: -.1, lid: .7, walk: 0 }); yield* this.wait(4.5, (q, t) => { T.lid = t > 3 ? 1 : .7; }); this.lidLock = false; break; }
      case 'imp': yield* this.face(m > 0 ? -.5 : Math.PI + .5, 5); T.hp = -.2; for (let i = 0; i < 11; i++) { T.paw = i % 2; T.wag = .4; for (let j = 0; j < 2; j++) this.w.puff('dust', this.x - m * 26 + rnd(-6, 6), groundLine(this.z), { vx: -m * rnd(20, 70), vy: rnd(-60, -24), g: 130, life: .7 }); if (i % 3 === 0) this.sfx('sand'); yield* this.wait(.12); } T.paw = T.wag = 0; yield* this.face(Math.PI / 2, 6); line(); T.hy = .7; T.gx = 1; T.hp = .4; yield* this.wait(.7); this.fx('note'); yield* this.wait(.9); T.hy = 0; break;
      case 'airy': { const it = this.go(clamp(this.x + m * 90, 60, 420), 34, 26); for (let t = 0; t < 1.6 && !it.next().done; t += this.dt) yield; T.walk = 0; T.hr = .42; this.bubble('what', 2); line(); yield* this.wait(2); T.hr = -.3; yield* this.wait(1); T.hr = 0; yield* this.go(clamp(this.x - m * 70, 60, 420), 26, 22); break; }
      case 'det': { let f = 0; const it = this.go(clamp(this.x + (this.x > 240 ? -130 : 130), 60, 420), 38, 17); while (!it.next().done) { f += this.dt; T.hp = -.48; T.H = 9.5; T.hy = Math.sin(f * 5) * .55; yield; } T.hy = 0; this.bubble('bang', 1); this.sfx('alert'); yield* this.wait(.7); yield* this.face(Math.PI / 2 - .4 * m); T.hp = -.3; yield* this.wait(.8); T.hp = .3; T.hr = .35; line(); yield* this.wait(1.6); T.hr = 0; break; }
      case 'dance': line(); this.bubble('spark', .8); yield* this.wait(.5); yield* this.trick('dance'); yield* this.spinRaw(1, 8); for (let i = 0; i < 3; i++) this.fx('note', { dx: rnd(-24, 24) }); this.hopUp(50); break;
      case 'philo': yield* this.face(m > 0 ? .7 : Math.PI - .7); Object.assign(T, { hv: 0, hp: .5, gy: 1 }); this.lidLock = true; T.lid = .35; yield* this.wait(2.4); T.hr = .3; line(); yield* this.wait(1.4); this.bubble('spark', 1.4); yield* this.wait(1.6); T.hr = 0; this.lidLock = false; break;
      case 'owl': if (this.hk.dark?.()) { line(); this.focus = true; for (let i = 0; i < 3; i++) { yield* this.go(i % 2 ? rnd(330, 420) : rnd(60, 160), rnd(22, 44), 88, 12); this.hopUp(48); } this.focus = false; yield* this.look(1); } else { T.lid = .7; this.lidLock = true; yield* this.wait(1); this.lidLock = false; yield* this.yawn(); } break;
      case 'tough': yield* this.face(m > 0 ? .25 : Math.PI - .25, 5); T.hp = .1; for (let i = 0; i < 7; i++) { T.H = 7.5; yield* this.wait(.3); T.H = 17; this.sfx('n3'); yield* this.wait(.3); if (i === 3) line(); } T.H = 14; T.hp = .4; T.wag = .3; this.fx('spark', { dx: 14 }); yield* this.wait(1); T.wag = 0; break;
    }
  }
  /* 兩隻倉鼠碰到：聞一聞、碰碰鼻子 */
  *meet() {
    const o = pick(this.hk.mates().filter(o => !o.asleep && !o.inCave && !o.away && !o.hid && !['hatch', 'petting', 'hunt', 'shed', 'sneak'].includes(o.act))); if (!o) return void (yield* this.look(1)); const d = this.x < o.x ? 1 : -1; o.run('met', o.met(-d, this)); yield* this.go(o.x - d * 62, o.z, 30); yield* this.face(d > 0 ? .15 : Math.PI - .15, 5); this.T.hp = .15; yield* this.lick(1, 1); this.T.lid = this.T.joy = 1; this.fx('heart', { dx: d * 12 }); this.sfx('chirp'); this.find('meet'); yield* this.wait(1); this.T.lid = this.T.joy = 0; this.T.hr = .3 * d; yield* this.wait(1); this.T.hr = 0;
  }
  *met(d, o) { for (let t = 0; t < 9 && Math.abs(o.x - this.x) > 70; t += this.dt) { this.T.h = o.x > this.x ? .3 : Math.PI - .3; yield; } yield* this.face(o.x > this.x ? .15 : Math.PI - .15, 5); this.T.hp = .15; yield* this.wait(.6); this.T.lid = this.T.joy = 1; this.T.wag = .3; yield* this.wait(1.3); this.T.lid = this.T.joy = this.T.wag = 0; yield* this.lick(1); }
  *brood() { const e = this.hk.egg?.(); if (!e) return; const d = this.x < e.x ? 1 : -1; this.bubble('what', 1.2); yield* this.go(e.x - d * 46, 36, 24); yield* this.face(d > 0 ? .1 : Math.PI - .1); this.T.hp = .2; yield* this.lick(2, 1); this.T.bend = .9 * d; this.T.tailCurl = 1.2 * d; this.T.H = 9.5; this.T.lid = .6; this.lidLock = true; this.say('靠著媽媽，在聽寶寶的聲音'); this.find('brood'); yield* this.wait(6, (q, t) => { this.T.lid = t % 3 > 1.6 ? 1 : .6; }); this.lidLock = false; e.v = Math.min(99, e.v + 4); e.warm += 1; Object.assign(this.T, { bend: 0, tailCurl: 0, lid: 0 }); yield* this.wait(.5); }
  *sniff() { yield* this.go(rnd(250, 285), 19, 24); yield* this.face(-.75, 4); this.T.hp = .1; yield* this.lick(2, 1); this.T.hr = .35; this.say('在跟向日葵說話'); yield* this.wait(1.4); this.T.hr = -.25; this.bubble('note', 1.5); yield* this.wait(1.2); this.T.hr = 0; this.find('sniff'); }
  /* 出生之後的第一分鐘 */
  *hatch(x) {
    this.hid = this.away = this.asleep = this.inCave = false; this.x = x; this.z = 34; this.hop = this.hopV = 0; this.P.h = this.T.h = Math.PI / 2; this.P.lid = this.T.lid = 1; this.P.zoom = this.T.zoom = 1.5; this.P.young = 1; Object.assign(this.T, { hv: 0, H: 8, tilt: .24, hp: 0 }); this.lidLock = true; yield* this.wait(1.1); this.T.lid = .5; yield* this.wait(.5); this.T.lid = 1; yield* this.wait(.4); this.T.lid = 0; this.T.H = 12; this.lidLock = false; this.T.hr = .4; this.bubble('what', 1.3); yield* this.wait(1.2); this.T.hr = -.4; yield* this.wait(.8); this.T.hr = 0; yield* this.sneeze(); this.T.h = Math.PI / 2; this.T.hv = 0; yield* this.wait(.3);
    this.bubble('bang', .9); this.sfx('alert'); this.hopUp(44); this.say('第一眼就看到你'); yield* this.wait(.9); this.T.joy = this.T.lid = this.T.blush = 1; this.sfx('chirp'); for (const d of [-12, 0, 12]) this.fx('heart', { dx: d }); yield* this.wait(1.6); this.T.joy = this.T.lid = 0; yield* this.lick(1); Object.assign(this.T, { zoom: 1, tilt: .36, blush: 0 }); yield* this.wait(.5);
  }
  *watchWin() {
    yield* this.go(pick([210, 330]), 20); yield* this.face(this.x < 260 ? -.45 : Math.PI + .45); this.T.hv = -.2; this.T.hp = .55; this.T.tailLift = .15; const h = this.hk.hour?.() ?? 12, night = h > 19.4 || h < 5.2; this.say(night ? '看著窗外的月亮發呆' : '看著窗外發呆');
    yield* this.wait(rnd(3, 5)); if (night) { this.find('moon'); if (Math.random() < .3) { this.w.shoot = 1.2; yield* this.wait(.4); this.hopUp(40); this.find('shoot'); this.bubble('spark'); this.say('看到流星了！'); this.sfx('star'); yield* this.wait(1.5); } }
  }
  *sneeze() { this.T.hp = .4; this.T.lid = .7; this.T.jaw = .4; yield* this.wait(.7); this.T.hp = -.5; this.T.jaw = .8; this.T.lid = 1; this.hopUp(38); this.sfx('sneeze'); for (let i = 0; i < 4; i++) this.fx('dust', { dy: 16, vx: rnd(-30, 30), vy: rnd(-12, 4), life: .5 }); yield* this.wait(.25); this.T.jaw = 0; this.T.hp = .1; this.T.lid = 0; this.bubble('what', 1.4); this.find('sneeze'); this.say('打了個小噴嚏'); yield* this.look(2); }
  *chase() { this.say('後面那是誰？'); const d = Math.cos(this.P.h) >= 0 ? 1 : -1; this.T.bend = 1.5 * d; this.T.tailCurl = 1.4 * d; yield* this.wait(.5); yield* this.spinRaw(2, 6.5); this.T.bend = this.T.tailCurl = 0; this.T.hr = .35; this.find('chase'); this.bubble('what', 1.4); yield* this.wait(1.2); }
  *spinRaw(n, v) { const s = this.P.h; let a = 0; while (a < TAU * n) { const d = v * this.dt; a += d; this.P.h += d; this.T.h = this.P.h; this.moving = 50; yield; } this.P.h -= TAU * n; this.T.h = s; }
  /* 螢幕前的站位：避開飯碗 */
  front(o = VW / 2) { const x = clamp((this.hk.cam?.() ?? 0) + o, 60, 420), d = SPOT.dish.x; return Math.abs(x - d) < 64 ? d + (x < d ? -64 : 64) : x; }
  *approach(called) {
    const cx = this.front(); yield* this.go(cx, 40, called ? 44 : 26); const B = this.ball; if (Math.abs(B.x - this.x) < 44) { B.v = (B.x < this.x ? -1 : 1) * 85; B.vy = 40; this.sfx('tock'); } this.turnRate = 3; this.T.h = Math.PI / 2; Object.assign(this.T, { hv: 0, hp: .26, tilt: .2, zoom: 1.75 }); yield* this.wait(1); const b = bondOf(this.s.aff);
    if (this.s.food < 35) { this.say('肚子餓了，看著你'); this.bubble('worm', 3); } else this.say(b >= 3 ? '跑來找你了' : '靠過來看看你');
    this.T.hr = pick([-.4, .4]); yield* this.wait(1.2); this.T.hr = 0; if (b >= 1) yield* this.lick(1);
    if (b >= 3) { this.T.lid = 1; this.T.joy = 1; this.T.blush = 1; this.fx('heart'); this.sfx('chirp'); yield* this.wait(1.2); this.T.lid = 0; this.T.joy = 0; } yield* this.wait(rnd(1, 3), (q, t) => { this.T.hr = Math.sin(t * 1.3) * .12; }); this.T.zoom = 1; this.T.tilt = .36; yield* this.wait(.5); this.turnRate = 0;
  }
  *glass() { const cx = this.front(VW / 2 + rnd(-30, 30)); yield* this.go(cx, 45, 30); yield* this.face(Math.PI / 2); yield* this.stand(rnd(3, 6)); this.find('glass'); this.say('趴在玻璃上看你'); }
  *stand(sec = 2.5) { Object.assign(this.T, { hv: 0, pitch: .85, paws: 1, hp: -.12, tilt: .28, zoom: 1.35, H: 14 }); yield* this.wait(.6); yield* this.wait(sec, (q, t) => { this.T.hr = Math.sin(t * 1.7) * .18; this.T.wag = .25; }); Object.assign(this.T, { pitch: 0, paws: 0, zoom: 1, tilt: .36, hp: .1, hr: 0, wag: 0, H: 13 }); yield* this.wait(.6); }
  *trinket() {
    const t = this.s.trinket; if (!t) return; const side = this.x < t.x ? 1 : -1; this.bubble('what', 1.5); yield* this.go(t.x - side * 46, t.z, 22); yield* this.face(side > 0 ? .15 : Math.PI - .15); this.focus = true; this.T.hp = -.35; this.T.hv = .05; yield* this.wait(.7); yield* this.lick(2, 1); this.T.hr = .4; yield* this.wait(.9); this.T.hr = 0; this.focus = false;
    if (!t.done) { t.done = true; this.find(t.kind); this.trait('cur', .015); this.log('發現了{0}，聞了好久。', TRINKETS[t.kind]); } this.say('研究{0}中', TRINKETS[t.kind]); this.hopUp(40); yield* this.wait(.8);
  }
  *gift() { const t = this.s.trinket; if (!t) return; const side = this.x < t.x ? 1 : -1; yield* this.go(t.x - side * 44, 40, 24); yield* this.face(side > 0 ? .15 : Math.PI - .15); this.T.hp = -.3; for (let i = 0; i < 20; i++) { t.x = clamp(t.x + side * .8, 40, 440); t.z = lerp(t.z, 48, .1); this.moving = 20; this.x += side * .8; yield* this.wait(.05); } this.T.hp = .2; yield* this.face(Math.PI / 2 - .2 * side); this.T.joy = 1; this.T.blush = 1; this.bubble('heart', 3); t.gift = true; this.find('gift'); this.love(2); this.log('把{0}推到你面前，是禮物。', TRINKETS[t.kind]); this.say('想把{0}送給你', TRINKETS[t.kind]); this.sfx('star'); yield* this.wait(2.4); }
  *flopRaw(sec = 2.6) { this.T.H = 12; this.T.flip = 2.85; this.T.hp = 0; this.T.hv = .1; yield* this.wait(.5); yield* this.wait(sec, (q, t) => { this.T.wag = .3; this.T.lid = t % 1.6 < .5 ? 1 : 0; this.T.joy = 1; this.P.phase += this.dt * .8; this.T.walk = .3; }); this.T.flip = 0; this.T.joy = 0; this.T.lid = 0; yield* this.wait(.5); }
  *belly() { yield* this.go(this.x, 40); yield* this.face(.3); yield* this.flopRaw(4); this.find('belly'); this.say('把肚子露給你看'); this.fx('heart'); }
  *practice() { const k = pick(Object.keys(this.s.tricks).filter(k => TRICKS[k] && this.s.tricks[k] >= 1)); if (!k) return; this.say('偷偷練習{0}', TRICKS[k].name); yield* this.trick(k); this.find('practice'); }
  *sulk() { this.T.H = 8.5; this.T.hp = -.25; this.T.lid = .45; this.lidLock = true; this.say(this.s.food < 20 ? '餓到沒力氣了' : '有點無聊'); if (this.s.food < 20) this.bubble('worm', 4); yield* this.wait(5, (q, t) => { this.T.hy = Math.sin(t * .8) * .3; }); this.lidLock = false; }
  *stare() { this.T.h = Math.cos(this.P.h) >= 0 ? 1.1 : Math.PI - 1.1; this.T.hv = .7; this.T.hp = .3; yield* this.wait(1.4); this.T.hr = pick([-.42, .42]); yield* this.wait(1.6); this.T.hr = 0; this.T.lid = .9; yield* this.wait(.4); this.T.lid = 0; yield* this.wait(1); }
  *shed() {
    const s = this.s; this.say('毛變得鬆鬆的…要換毛了'); this.T.pale = 1; yield* this.wait(3, (q, t) => { this.T.hy = Math.sin(t * 2) * .5; });
    this.T.H = 9; for (let i = 0; i < 9; i++) { this.T.bend = i % 2 ? .5 : -.5; this.T.hr = i % 2 ? .4 : -.4; for (let j = 0; j < 4; j++) this.w?.puff('flake', this.x + rnd(-38, 38), groundLine(this.z) - rnd(10, 30), { vx: rnd(-18, 18), vy: rnd(-30, -8), g: 60, life: 1.4 }); this.sfx('sand'); this.T.pale = 1 - i / 8; this.P.pale = Math.min(this.P.pale, 1.05 - i / 9); yield* this.wait(.34); }
    Object.assign(this.T, { bend: 0, hr: 0, pale: 0, H: 14 }); this.P.pale = 0; this.hopUp(60);
    if (!this.hk.demo) { s.xp -= xpNeed(s.lvl); s.lvl++; s.shed = s.xp >= xpNeed(s.lvl); this.find('shed'); this.log('換毛成功，長大到 Lv.{0}。', s.lvl); this.hk.level?.(s.lvl); }
    this.sfx('level'); for (let i = 0; i < 6; i++) this.fx('spark', { dx: rnd(-40, 20), dy: rnd(-6, 30), life: 1.2, vy: -6 }); this.T.joy = 1; yield* this.wait(1.6); yield* this.lick(1);
  }

  /* ---- 狩獵 ---- */
  *hunt(g) {
    const s = this.s; this.focus = true; this.bubble('bang', .9); this.T.hp = .3; this.T.H = 15; this.hopUp(22); this.sfx('alert'); yield* this.wait(.5); let tries = 0;
    while (!g.dead && tries < 5) {
      tries++; const reach = 47; let t = 0;
      while (!g.dead && t < 9) { const side = this.x < g.x ? 1 : -1, it = this.go(g.x - side * reach, clamp(g.z, 16, 44), Math.abs(g.x - this.x) > 90 ? 44 : 20, 6); let dn = false; for (let i = 0; i < 10 && !dn; i++) { dn = it.next().done; t += this.dt; if (!dn) yield; } if (dn && Math.abs(Math.abs(g.x - this.x) - reach) < 11) break; this.T.H = Math.abs(g.x - this.x) < 90 ? 9.5 : 13; }
      if (g.dead) break; const side = this.x < g.x ? 1 : -1; yield* this.face(side > 0 ? .12 : Math.PI - .12, 7); this.T.hv = .05; this.T.H = 8.5; this.T.hp = -.15; this.T.wagF = 5; this.T.wag = .38; this.T.tailLift = .4; yield* this.wait(rnd(.6, 1.2)); this.find('wiggle'); this.T.wag = 0;
      g.w = Math.max(g.w, .5); const ok = g.kind === 'worm' || Math.random() < .5 + s.hunt * .45 + tries * .08; this.T.jaw = 1; this.T.H = 13; const x0 = this.x; g.held = ok;
      yield* this.wait(.14, q => { this.x = x0 + side * 9 * q; this.moving = 90; }); this.sfx('snap');
      if (ok && Math.abs(g.x - this.x) < 60) {
        g.dead = true; this.T.jaw = 0; this.T.hp = .1; yield* this.chew(4, g.kind); this.T.joy = 1; this.T.lid = 1; yield* this.wait(.5); this.T.lid = 0; this.T.joy = 0; yield* this.lick(2);
        const w = g.kind === 'worm'; s.food = clamp(s.food + (w ? 17 : 11), 0, 100); s.mood = clamp(s.mood + (w ? 5 : 11), 0, 100); s.hunt = clamp(s.hunt + (w ? .004 : .02)); this.gain(w ? 5 : 9); if (!g.wild) this.love(w ? 2 : 1.6); this.trait('glut', w ? .006 : .002); if (!w) { this.trait('play', .005); this.wish('cricket'); } this.say(w ? '吃掉紅蘿蔔了' : '接到爆米花了！'); if (!g.wild) this.fx('heart'); break;
      }
      g.held = false; g.vy = 90; g.vx = side * 60; g.y = .1; g.w = 1.4; g.dir = side; this.T.jaw = 0; this.sfx('miss'); this.bubble('what', 1); this.say('差一點點！'); yield* this.wait(.7);
    }
    this.focus = false;
  }
  *chaseMoth(g) {
    this.focus = true; this.bubble('bang', .9); this.say('有蒲公英！'); for (let i = 0; i < 4 && !g.dead; i++) { const side = this.x < g.x ? 1 : -1, it = this.go(g.x - side * 24, 30, 46); for (let j = 0; j < 90; j++) { if (it.next().done) break; yield; } this.T.pitch = .35; this.T.hp = .5; this.T.paws = .28; yield* this.wait(.35); this.T.jaw = .8; this.hopUp(95); this.sfx('snap'); yield* this.wait(.2); this.T.jaw = 0; yield* this.wait(.3); this.T.pitch = 0; this.T.paws = 0; this.T.hp = .3; if (Math.random() < .12 + this.s.hunt * .2) { g.dead = true; yield* this.chew(3); this.s.food = clamp(this.s.food + 5, 0, 100); this.gain(6); this.say('居然抓到了！'); } }
    this.find('moth'); this.s.mood = clamp(this.s.mood + 5, 0, 100); this.focus = false; if (!g.dead) { g.life = g.t + 3; yield* this.look(2); }
  }

  /* ---- 招式 ---- */
  *trick(k) {
    if (k === 'wave') { yield* this.face(Math.cos(this.P.h) >= 0 ? 1 : Math.PI - 1); this.T.hv = .5; this.T.hp = .3; this.T.paw = 1; yield* this.wait(1.8, (q, t) => { this.T.hr = Math.sin(t * 4) * .1; }); this.T.paw = 0; }
    else if (k === 'spin') { this.T.bend = Math.cos(this.P.h) >= 0 ? .5 : -.5; yield* this.spinRaw(2, 7.5); this.T.bend = 0; this.hopUp(50); }
    else if (k === 'dance') { yield* this.face(Math.PI / 2 - .3); this.T.hv = 0; this.T.hp = .25; for (let i = 0; i < 8; i++) { const d = i % 2 ? 1 : -1; this.T.hr = .4 * d; this.T.bend = .55 * d; this.T.wag = .5; this.T.h = Math.PI / 2 + .4 * d; this.hopUp(32); if (i % 2) this.fx('note', { dx: d * 14 }); this.sfx(i % 2 ? 'n1' : 'n2'); yield* this.wait(.32); } Object.assign(this.T, { hr: 0, bend: 0, wag: 0 }); }
    else if (k === 'flop') { yield* this.face(.3); yield* this.flopRaw(2.4); }
    else if (k === 'stand') { yield* this.face(Math.PI / 2); yield* this.stand(2); }
    else if (k === 'dead') { yield* this.face(.3); this.T.hr = .5; this.T.lid = .5; yield* this.wait(.5); this.lidLock = true; Object.assign(this.T, { flip: 2.85, H: 12, hr: 0, lid: 1, tongue: 1, tm: 0 }); this.sfx('miss'); yield* this.wait(2.2); this.T.lid = .35; this.T.gx = 1; yield* this.wait(.7); this.T.lid = 1; yield* this.wait(.8); Object.assign(this.T, { flip: 0, tongue: 0, lid: 0 }); this.lidLock = false; this.hopUp(50); yield* this.wait(.5); }
    else if (k === 'kiss') { yield* this.face(Math.PI / 2); Object.assign(this.T, { hv: 0, hp: .3, blush: 1, zoom: 1.3, tilt: .28 }); yield* this.wait(.5); this.T.paw = 1; this.T.lid = 1; yield* this.wait(.45); this.T.jaw = .3; yield* this.wait(.15); this.T.jaw = 0; this.sfx('chirp'); for (const d of [0, 9, -9]) this.fx('heart', { dx: d, dy: 12, vy: -26, vx: d * 2, s: 1.4, life: 2 }); this.T.paw = 0; this.T.lid = 0; yield* this.wait(1); Object.assign(this.T, { zoom: 1, tilt: .36, blush: 0 }); }
    else if (k === 'moon') { for (const [h, d] of [[.12, -1], [Math.PI - .12, 1]]) { yield* this.face(h, 7); this.T.H = 14; this.T.wag = .3; for (let t = 0; t < 1.7; t += this.dt) { const x = this.x + d * 34 * this.dt; if (x > 60 && x < 420) this.x = x; this.moving = 52; if ((t * 4 | 0) !== ((t - this.dt) * 4 | 0)) this.sfx((t * 4 | 0) % 2 ? 'n1' : 'n3'); yield; } } this.T.wag = 0; }
    this.T.joy = 1; yield* this.wait(.5); this.T.joy = 0;
  }
  *perform(k) { if (this.inCave) yield* this.leaveCave(); this.say('{0}！', TRICKS[k].name); yield* this.trick(k); this.fx('heart'); this.love(.8); this.gain(3 * this.worth('show')); this.wish('show'); this.s.mood = clamp(this.s.mood + 3, 0, 100); }

  /* ---- 對玩家的反應 ---- */
  petStart() {
    const s = this.s; if (this.act === 'petting') { this.petT = 1.5; return; } if (this.act === 'hunt' || this.act === 'shed' || this.act === 'startle') return;
    if (this.asleep) { this.fx('heart', { s: .8 }); this.T.joy = 1; this.love(.3); this.say('睡著時偷偷笑了'); return; }
    if (this.inCave) { this.say('在木屋裡，摸不太到'); this.T.lid = .5; return; }
    const shy = clamp(.75 - s.aff / 26 - s.pers.bold * .2); if (Math.random() < shy && this.t - (this.recent.startle ?? -99) > 12) return this.run('startle', this.startle());
    this.petT = 1.5; this.run('petting', this.petting());
  }
  *startle() { this.T.H = 7.5; this.T.lid = 0; this.hopUp(48); this.sfx('miss'); this.bubble('bang', .8); this.say('嚇了一跳，還不太熟'); this.love(.5); const d = this.x > 240 ? -1 : 1; yield* this.wait(.35); yield* this.go(this.x + d * 70, 24, 70); yield* this.face(d > 0 ? Math.PI - .4 : .4, 6); this.T.H = 9; this.T.hv = .5; yield* this.wait(1.6); this.T.H = 12; yield* this.look(1); }
  *petting() {
    const s = this.s, b = bondOf(s.aff); let t = 0, ht = .5; this.lidLock = true; this.T.h = Math.cos(this.P.h) >= 0 ? .8 : Math.PI - .8; this.T.hv = .4; this.T.hp = .26; this.say(['慢慢習慣你的手', '好像還不錯', '舒服地瞇起眼睛', '用頭蹭你的手指', '整隻融化了'][b]);
    let own = NATURE[s.nature] && Math.random() < .65; while (this.petT > 0) { this.petT -= this.dt; t += this.dt; if (own && t > 1.3) { own = false; this.say(NATURE[s.nature].pet); } ht -= this.dt; this.T.lid = b < 1 ? .45 : 1; this.T.joy = b < 1 ? .2 : 1; this.T.blush = b >= 2 ? 1 : .3; this.T.hr = Math.sin(t * 3.2) * (.1 + b * .07); this.T.wag = b >= 2 ? .3 : 0; this.T.H = 12 + Math.sin(t * 3.2); if (ht < 0) { ht = .9; if (this.petSat < 7) { this.petSat += 1; this.love(1.1); this.gain(1.2 * (this.worth('pet') > .15 ? 1 : .3)); this.wish('pet'); s.mood = clamp(s.mood + 2, 0, 100); this.trait('bold', .003); this.fx('heart', { dx: rnd(-12, 12) }); this.sfx('purr'); } else if (t > 5) { this.say('摸夠了，謝謝你'); break; } } yield; }
    this.lidLock = false; this.T.lid = 0; this.T.joy = .3; if (b >= 4 && t > 3 && Math.random() < .5) { yield* this.belly(); } else { yield* this.lick(1); yield* this.wait(.4); }
  }
  call() {
    const s = this.s; if (['shed', 'hunt', 'petting'].includes(this.act)) return; const yes = Math.random() < .3 + s.aff / 100 + s.pers.bold * .2;
    if (this.asleep) { if (!yes) { this.say('翻個身，繼續睡'); this.T.wag = .3; return; } return this.run('wake', (function* (p) { yield* p.wake(); yield* p.approach(true); })(this)); }
    if (s.wish?.k === 'star' && !s.wish.done && this.hk.dark?.()) return this.run('stargaze', this.stargaze());
    this.run('called', yes ? this.comeHere() : this.hearOnly());
  }
  /* 趁你不注意溜出去 */
  *sneak() {
    if (this.inCave) yield* this.leaveCave(); yield* this.face(Math.PI / 2, 5); Object.assign(this.T, { hv: 0, hp: .3, zoom: 1.4 }); this.say('……'); yield* this.wait(.9); this.T.gx = -1; this.T.hy = -.5; yield* this.wait(.5); this.T.gx = 1; this.T.hy = .5; yield* this.wait(.5); this.T.hy = 0; this.T.zoom = 1; this.T.H = 8.5;
    this.say('躡手躡腳'); const it = this.go(clamp((this.hk.cam?.() ?? 0) + VW * .5, 200, 330), 15, 17); while (!it.next().done) { this.T.H = 8.5; this.T.tailLift = .3; yield; } yield* this.face(-Math.PI / 2 + .2, 6); this.T.H = 8; yield* this.wait(.45); this.hopUp(190); this.sfx('snap'); while (this.hopV > 0) yield; for (let i = 0; i < 5; i++) this.fx('dust', { dx: rnd(-20, 20), dy: 14, vx: rnd(-20, 20), life: .7 }); this.away = true; this.hk.gone?.(); yield;
  }
  /* 裝作一直都在 */
  *innocent() { this.away = false; this.x = clamp((this.hk.cam?.() ?? 0) + VW * .5, 60, 420); this.z = 16; this.hop = 70; this.hopV = 0; this.P.h = this.T.h = 1.2; this.sfx('tock'); while (this.hop > 0) yield; for (let i = 0; i < 4; i++) this.w.puff('dust', this.x + rnd(-24, 24), groundLine(this.z), { vx: rnd(-26, 26), vy: -10, life: .6 }); this.T.H = 9; yield* this.wait(.3); this.T.H = 13; yield* this.face(1.3); this.say('裝作一直都在家'); this.T.hy = .7; this.T.gx = 1; this.T.hp = .35; yield* this.wait(.8); this.fx('note'); yield* this.wait(.7); this.T.hy = 0; this.T.gx = 0; yield* this.lick(1); yield* this.approach(true); }
  /* 很久不見：先躲起來偷看，再衝出來 */
  *reunion(line) {
    this.x = SPOT.cave.x; this.z = 5; this.inCave = true; this.P.h = this.T.h = Math.PI / 2; this.T.hv = 0; this.T.H = 8; this.T.lid = 1; this.say('木屋裡有動靜……'); yield* this.wait(1.4); this.T.lid = .3; this.T.H = 11; yield* this.wait(1.1); this.T.lid = 1; this.T.H = 8; yield* this.wait(.6); this.T.lid = 0; this.T.H = 13; this.T.hr = .4; this.bubble('what', 1.3); yield* this.wait(1.3); this.T.hr = 0;
    this.bubble('bang', .9); this.sfx('alert'); this.hopUp(40); this.say('是你！'); yield* this.wait(.5); yield* this.leaveCave(); yield* this.go(this.front(), 42, 78); this.turnRate = 7; this.T.h = Math.PI / 2; Object.assign(this.T, { hv: 0, hp: .26, tilt: .2, zoom: 1.8, wag: .5, joy: 1, lid: 1, blush: 1 }); this.lidLock = true; for (let i = 0; i < 5; i++) { this.hopUp(46); this.fx('heart', { dx: rnd(-20, 20) }); this.sfx(i % 2 ? 'chirp' : 'purr'); this.T.hr = i % 2 ? .3 : -.3; yield* this.wait(.5); if (i === 1) this.say(...line); }
    this.lidLock = false; this.T.lid = 0; this.T.hr = 0; this.love(4); yield* this.lick(2); yield* this.wait(1.5); Object.assign(this.T, { zoom: 1, tilt: .36, wag: 0, joy: 0 }); yield* this.wait(.5); this.turnRate = 0;
  }
  *stargaze() { this.bubble('bang', .7); yield* this.go(clamp((this.hk.cam?.() ?? 0) + VW * .45, 200, 330), 18, 40); yield* this.face(-.5); Object.assign(this.T, { hv: -.2, hp: .55, tailLift: .2 }); this.say('跟你一起看星星'); yield* this.wait(1.8); for (let i = 0; i < 3; i++) { this.w.shoot = 1.2; this.sfx('star'); if (!i) this.hopUp(40); yield* this.wait(1.7); } this.find('shoot'); this.fx('heart'); this.wish('star'); yield* this.face(1); this.T.joy = 1; yield* this.wait(1.2); }
  *comeHere() { this.T.H = 16; this.T.hp = .4; this.bubble('bang', .7); yield* this.wait(Math.max(.15, .7 - this.s.aff / 160)); this.trait('bold', .004); this.love(.4); if (NATURE[this.s.nature] && Math.random() < .7) this.say(NATURE[this.s.nature].call); yield* this.approach(true); }
  *hearOnly() { this.say('聽見了，但還在猶豫'); this.T.h = Math.cos(this.P.h) >= 0 ? 1 : Math.PI - 1; this.T.hv = .6; this.T.hp = .3; yield* this.wait(.8); this.T.hr = .42; this.bubble('what', 1.5); yield* this.wait(1.6); this.love(.3); }
  feed(kind) {
    if (this.s.food > 94) { this.run('full', this.full()); return false; } if (this.asleep || this.inCave) { } const d = pick([-1, 1]), g = this.addBug(kind, clamp(this.x + d * rnd(60, 95), 50, 430)); g.y = 40; g.vy = 0; g.w = 1.2; if (kind === 'worm') g.y = 0; this.sfx('drop');
    if (this.act !== 'hunt') this.run('hunt', this.asleep ? (function* (p) { yield* p.wake(); yield* p.hunt(g); })(this) : this.hunt(g)); return true;
  }
  *full() { this.T.hy = Math.cos(this.P.h) >= 0 ? -1 : 1; this.T.lid = .5; this.say('吃不下了，把頭轉開'); yield* this.wait(1.4); this.T.hy = 0; this.T.lid = 0; yield* this.lick(1); }
  *noticeTap(x, y) { const b = bondOf(this.s.aff); this.T.hv = .3; this.follow = { x, y }; const right = x > this.x; yield* this.face(right ? .3 : Math.PI - .3, 5); this.T.hp = .2; yield* this.wait(.35); if (b >= 1 || Math.random() < .4) { yield* this.go(x - (right ? 40 : -40), clamp(y - HZ - 10, 16, 45), 22 + b * 7); this.T.hp = -.2; yield* this.lick(1, 1); this.find('nose'); } else yield* this.wait(.8); this.follow = null; }
}

/* 離線時的生活：回來時補寫日記 */
function liveAway(s) {
  const h = (Date.now() - s.last) / 36e5; if (h < .05) return null; s.food = Math.max(12, s.food - h * 2.6); s.energy = clamp(s.energy + h * 14, 0, 100); s.mood = clamp(s.mood - h * .9 + (s.aff / 100) * h * .4, 24, 100);
  if (h < .5) return null; const n = s.name, len = h < 1.5 ? '一下子' : h < 36 ? ['{0} 小時', Math.round(h)] : ['{0} 天', Math.round(h / 24)];
  const did = pick(['把木屑踩出一圈腳印', '在門口探頭看了你好幾次', '跟手毬說了一會兒話', '在滾輪上跑到睡著', '盯著窗外的雲看了很久', '追一顆蒲公英，沒有追到']);
  const k = ['你離開了{0}。{1}{2}。', len, n, did]; s.log.unshift({ t: Date.now(), k }); return k;
}
