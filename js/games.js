/* games.js — 三個小遊戲，全部只用三顆鍵。每個遊戲是一段 generator，由 ui.js 推進。 */
'use strict';
Sprites.pot = k => {
  const b = new Buf(Math.ceil(52 * k) + 2, Math.ceil(48 * k) + 2), T = ramp('#7a3322 #a84c30 #cf6b43 #e68a5c #f3b088');
  b.paint(k, 1, 1, 51, 46, (x, y, px, py) => { const w = y < 6 ? 15 : y < 38 ? 15 + (y - 6) * .2 : 24, dx = Math.abs(x - 26); if (dx > w) return 0; if ((dx / 8) ** 2 + ((y - 25) / 6.5) ** 2 < 1) return PAL.dark; return T[clamp(Math.floor(2.6 - (x - 26) / w * 1.7 + (y > 38 ? .4 : 0) - (y > 38 && y < 40 ? 1 : 0) + (k > .7 ? (bayer(px, py) - .5) * .6 : 0)), 0, 4)]; });
  return b.outline(PAL.line);
};
class Game {
  constructor(pet, api) { this.p = pet; this.api = api; this.dt = 0; this.score = 0; this.result = null; this.cam = clamp(pet.x - VW / 2, 200 - VW / 2, 270 - VW / 2); this.cx = this.cam + VW / 2; this.flash = [0, 0, 0]; this.life = 3; this.msg = ''; }
  *wait(s, f) { for (let t = 0; t < s; t += this.dt) { f?.(t / s); yield; } }
  *stage(z = 20) { const p = this.p; p.asleep = false; p.inCave = false; p.reset(); p.x = this.cx; p.z = z; p.P.bend = p.P.tailCurl = 0; p.P.h = p.T.h = Math.PI / 2; p.bugs = p.bugs.filter(b => !b.wild); this.idle(); yield* this.wait(.5); }
  idle() { this.p.run('game', (function* (p) { p.T.hv = 0; p.T.hp = .26; p.T.h = Math.PI / 2; p.focus = true; while (true) yield; })(this.p)); }
  step(dt) { this.dt = dt; this.flash = this.flash.map(v => Math.max(0, v - dt * 3)); if (!this.it) this.it = this.play(); if (!this.result) this.it.next(); }
  hud() { return ''; } ents() { return []; } press() { }
}
const LANE = [-68, 0, 68];

/* 三方捕食：爆米花從左、前、右跳出來，按對應的鍵；辣椒很辣，不要吃 */
class CatchGame extends Game {
  keys = ['左邊', '前面', '右邊'];
  *play() {
    const p = this.p; this.c = []; this.lock = 0; this.combo = 0; this.time = 35; yield* this.stage(16); this.api.say('爆米花跳出來就按！辣椒不要吃'); yield* this.wait(1.6); let sp = .3;
    while (this.time > 0 && this.life > 0) {
      this.time -= this.dt; this.lock -= this.dt; sp -= this.dt; const hard = 1 - this.time / 35;
      this.fever = Math.max(0, (this.fever || 0) - this.dt); const hot = this.fever > 0;
      if (sp < 0) { const free = [0, 1, 2].filter(i => !this.c.some(c => c.l === i)); if (free.length > (hard > .5 || hot ? 0 : 1)) { const gold = Math.random() < (hot ? .25 : .07); this.c.push({ l: pick(free), gold, bad: !gold && !hot && Math.random() < .16 + hard * .12, a: 0, w: lerp(1.5, .85, hard) * (gold ? .7 : 1) }); } sp = lerp(1.05, .5, hard) * rnd(.8, 1.3) * (hot ? .5 : 1); if (hot) p.w.puff('spark', this.cx + rnd(-90, 90), HZ + rnd(-10, 40), { life: .8 }); }
      for (const c of this.c) { c.a += this.dt; if (c.a > c.w + .22 && !c.gone) { c.gone = 1; if (!c.bad) { this.combo = 0; this.p.sfx('miss'); } } } this.c = this.c.filter(c => !c.eaten && c.a < c.w + .5); yield;
    }
    const n = this.score, s = this.p.s; s.food = clamp(s.food + Math.min(8, n * .25), 0, 100); s.hunt = clamp(s.hunt + n * .003); s.energy = clamp(s.energy - 5, 0, 100); s.mood = clamp(s.mood + 6 + n * .4, 0, 100); this.p.gain(Math.min(40, n) * .9 * this.p.worth('catch')); this.p.love(1.5); this.p.trait('play', .02);
    const best = Math.max(s.best.catch || 0, n); s.best.catch = best; this.result = { t: t('接到 {0} 顆', n), d: t(n ? '最高 {0} 顆　身手變快了' : '最高 {0} 顆', best) };
  }
  press(i) {
    if (this.lock > 0 || !this.c) return; this.flash[i] = 1; const c = this.c.find(c => c.l === i && !c.eaten && !c.gone && c.a > .08), p = this.p, H = [Math.PI - .2, Math.PI / 2, .2][i], me = this; this.lock = .24;
    p.run('lunge', (function* () { p.focus = true; p.turnRate = 16; p.T.h = H; p.T.hv = 0; p.T.jaw = 1; const x0 = me.cx, z0 = 16; for (let t = 0; t < .16; t += p.dt) { const q = t / .16; p.x = x0 + Math.sign(LANE[i]) * 26 * q; p.z = z0 + (i === 1 ? 12 * q : 6 * q); p.P.h = lerp(p.P.h, H, .4); p.moving = 80; yield; } p.T.jaw = 0; if (c && !c.bad) p.T.joy = .8; if (c && c.bad) { p.T.lid = 1; p.T.tongue = 1; p.T.tm = 1; } for (let t = 0; t < .2; t += p.dt) yield; p.T.h = Math.PI / 2; p.T.tongue = p.T.lid = p.T.joy = 0; for (let t = 0; t < .16; t += p.dt) { p.x = lerp(p.x, x0, .3); p.z = lerp(p.z, z0, .3); yield; } p.x = x0; p.z = z0; me.idle(); })());
    if (!c) { this.combo = 0; p.sfx('miss'); return; } c.eaten = 1; const X = this.cx + LANE[i];
    if (c.bad) { this.life--; this.combo = 0; p.sfx('sneeze'); this.api.say('呼呼，好辣！'); for (let j = 0; j < 4; j++) p.w.puff('dust', X, HZ + 37, { vx: rnd(-30, 30), life: .6 }); }
    else { const v = c.gold ? 3 : 1; this.score += v; this.combo++; p.sfx(c.gold ? 'star' : 'snap'); p.w.puff(c.gold || this.combo > 3 ? 'spark' : 'heart', X, HZ + 32, { life: .8 }); if (c.gold) { this.time = Math.min(45, this.time + 2); this.api.say('金爆米花！多 3 顆、多 2 秒'); } if (this.combo % 10 === 0) { this.fever = 4; p.sfx('level'); this.api.say('連續 {0} 顆！全部爆開', this.combo); } else if (this.combo % 5 === 0) this.api.say('連續 {0} 顆！', this.combo); }
  }
  hud() { return t('{0} 顆　{1}　{2} 秒', this.score, '●'.repeat(this.life) + '○'.repeat(3 - this.life), Math.max(0, Math.ceil(this.time || 0))); }
  ents() { return (this.c || []).map(c => ({ z: c.l === 1 ? 47 : 34, draw: (b, k, cx) => { const q = clamp(c.a / .2), out = clamp((c.a - c.w - .2) / .25), y = groundLine(c.l === 1 ? 50 : 34) - Math.sin(q * Math.PI) * 22 - out * 60, x = this.cx + LANE[c.l] * (1.5 - .5 * q) - cx + out * 30 * (c.l - 1 || 1); (c.bad ? DRAW.bee : DRAW.cricket)(b, k, x, y, this.p.t, c.l === 2 ? -1 : 1, c.gold); } })); }
}

/* 躲貓貓：倉鼠躲進花盆，花盆會換位置 */
class HideGame extends Game {
  keys = ['左盆', '中盆', '右盆'];
  *play() {
    const p = this.p; this.pots = [0, 1, 2].map(i => ({ x: LANE[i], lift: 1, y: 0 })); this.round = 0; this.canPick = false; yield* this.stage(24);
    while (this.life > 0 && this.round < 10) {
      this.round++; this.in = 1; this.hide = false; p.x = this.cx; p.T.h = Math.PI / 2; this.api.say('第 {0} 回合，看好牠在哪一盆', this.round); yield* this.wait(.7);
      for (let t = 0; t < .5; t += this.dt) { this.pots.forEach(o => o.lift = 1 - smooth(t / .45)); yield; } this.pots.forEach(o => o.lift = 0); this.hide = true; p.sfx('tock'); yield* this.wait(.35);
      const ord = [0, 1, 2], n = 2 + this.round, dur = lerp(.52, .17, this.round / 10);
      for (let i = 0; i < n; i++) { const [a, c] = pick([[0, 1], [1, 2], [0, 2]]), A = this.pots[ord[a]], C = this.pots[ord[c]], ax = A.x, cx = C.x; for (let t = 0; t < dur; t += this.dt) { const q = smooth(t / dur); A.x = lerp(ax, cx, q); C.x = lerp(cx, ax, q); A.y = Math.sin(q * Math.PI) * 10; C.y = -A.y * .8; yield; } A.x = cx; C.x = ax; A.y = C.y = 0;[ord[a], ord[c]] = [ord[c], ord[a]]; p.sfx(i % 2 ? 'n1' : 'n2'); }
      this.ord = ord; this.canPick = true; this.choice = null; this.api.say('在哪一盆？'); while (this.choice === null) yield; this.canPick = false;
      const hit = ord[this.choice] === 1, P1 = this.pots[1]; p.x = this.cx + P1.x; this.hide = false; const lift = hit ? [P1] : [this.pots[ord[this.choice]], P1]; for (let t = 0; t < .4; t += this.dt) { lift.forEach(o => o.lift = smooth(t / .35)); yield; }
      if (hit) { this.score++; p.sfx('star'); p.hopUp(70); p.T.joy = 1; p.T.lid = 1; p.fx('heart'); this.api.say('找到了！'); } else { this.life--; p.sfx('miss'); p.T.hr = .4; this.api.say('嘿嘿，在這裡'); }
      yield* this.wait(1.1); p.T.joy = p.T.lid = p.T.hr = 0; if (this.life > 0 && this.round < 10) { for (let t = 0; t < .4; t += this.dt) { this.pots.forEach((o, i) => { o.lift = Math.max(o.lift, smooth(t / .4)); }); yield; } this.pots.forEach((o, i) => { o.x = LANE[i]; }); }
    }
    const s = p.s, n = this.score; p.gain(n * 4 * p.worth('hide')); p.wish('hide'); p.love(2 + n * .6); p.trait('cur', .02); s.mood = clamp(s.mood + 8 + n, 0, 100); s.best.hide = Math.max(s.best.hide || 0, n); this.result = { t: t('找到 {0} 次', n), d: t('最高 {0} 次　你們更有默契了', s.best.hide) };
  }
  press(i) { if (!this.canPick) return; this.flash[i] = 1; this.choice = i; this.p.sfx('ok'); }
  hud() { return t('第 {0} 回合　{1}', this.round || 1, '●'.repeat(this.life) + '○'.repeat(3 - this.life)); }
  ents() { return (this.pots || []).map((o, i) => ({ z: 26 + o.y * .3 + (o.lift > .5 ? -20 : 0), draw: (b, k, cx) => { const X = this.cx + o.x - cx, Y = groundLine(30) + o.y - o.lift * 74; if (Y > 46 + DY || o.lift < 1) b.blit(Sprites.get('pot', k), (X - 26) * k, (Y - 46) * k); if (this.hide && (i === 1 && Math.sin(this.p.t * 2.1) > .97 || this.round > 5 && Math.sin(this.p.t * 1.7 + i * 2.6) > .985)) for (const s of [-1, 1]) G.E(b, k, X + s * 3.4, Y - 21, 1.6, 1.8, glow(hex('#ffce54'))); } })); }
}

/* 跟我做：倉鼠示範，你照順序按，學會後就會自己表演 */
class TrainGame extends Game {
  keys = ['左搖', '跳跳', '右搖'];
  constructor(p, api, trick) { super(p, api); this.k = trick; }
  *move(i) { const p = this.p; this.flash[i] = 1; p.sfx(['n1', 'n2', 'n3'][i]); if (i === 1) p.hopUp(85); else { const d = i ? 1 : -1; p.T.hr = -.55 * d; p.T.h = Math.PI / 2 - .45 * d; p.T.bend = -.4 * d; } this.arrow = i; yield* this.wait(.34); p.T.hr = p.T.bend = 0; p.T.h = Math.PI / 2; this.arrow = null; yield* this.wait(.12); }
  *play() {
    const p = this.p, s = p.s, m = s.tricks[this.k] || 0; this.life = 2; this.input = null; this.ok = 0; yield* this.stage(26); this.api.say('練習「{0}」，先看我做', TRICKS[this.k].name); yield* this.wait(1.2); let len = 3 + Math.round(m * 2);
    const seq = this.seq = []; for (this.round = 1; this.round <= 3 && this.life > 0;) {
      while (seq.length < len) { let v; do v = rnd(3) | 0; while (seq.length > 1 && v === seq[seq.length - 1] && v === seq[seq.length - 2]); seq.push(v); } this.turn = 0; for (const i of seq) yield* this.move(i);
      this.turn = 1; this.api.say('換你！'); let good = true; for (const want of seq) { this.input = null; let t = 0; while (this.input === null && t < 6) { t += this.dt; yield; } if (this.input !== want) { good = false; break; } const g = this.move(want); p.fx('note'); while (!g.next().done) { if (this.input !== want && this.input !== null) break; yield; } }
      this.turn = 0; if (good) { this.ok++; this.round++; len++; p.sfx('star'); p.T.joy = 1; p.T.lid = 1; p.fx('heart'); this.api.say('對了！'); } else { this.life--; p.sfx('miss'); p.T.hr = .45; this.api.say('歪頭…再看一次'); } yield* this.wait(1); p.T.joy = p.T.lid = p.T.hr = 0;
    }
    const v = clamp(m + this.ok * .17, 0, 1), nm = TRICKS[this.k].name; s.tricks[this.k] = v > .97 ? 1 : +v.toFixed(2); p.gain((4 + this.ok * 4) * p.worth('train')); p.love(1 + this.ok * .7); s.energy = clamp(s.energy - 4, 0, 100);
    if (s.tricks[this.k] >= 1 && m < 1) { p.log('學會了「{0}」。', nm); this.api.say('學會{0}了！', nm); p.sfx('level'); this.it2 = 1; p.run('trick', p.trick(this.k)); yield* this.wait(3.2); this.idle(); } this.result = { t: s.tricks[this.k] >= 1 ? t('學會「{0}」', nm) : t('熟練度 {0}%', Math.round(s.tricks[this.k] * 100)), d: s.tricks[this.k] >= 1 ? t('牠會偶爾自己表演') : t('答對 {0} 回合，再練習一下', this.ok) };
  }
  press(i) { if (this.turn) this.input = i; }
  hud() { return t(this.turn ? '換你　{0}' : '看牠做　{0}', '●'.repeat(Math.max(0, this.life)) + '○'.repeat(2 - this.life)); }
  ents() { const a = this.arrow; return a == null ? [] : [{ z: 60, draw: (b, k, cx) => { const x = this.cx + [-62, 0, 62][a] - cx, y = DY + (a === 1 ? 74 : 112), c = glow(hex('#fff6e0')), d = [[-1, 0], [0, -1], [1, 0]][a]; for (let i = 0; i < 9; i += .5) { const w = i; if (d[0]) G.L(b, k, x + d[0] * (8 - i), y - w, x + d[0] * (8 - i), y + w, 1, c); else G.L(b, k, x - w, y - 8 + i, x + w, y - 8 + i, 1, c); } } }]; }
}
