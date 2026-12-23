/* sense.js — 感官：身體（感應器）、耳朵（麥克風）、眼睛（前鏡頭）。
   量測都在手機裡（Android 的 Sense.java），這裡只收到「有人拍手」「臉在左邊」這種結論，聲音和影像都不會存下來。
   耳朵和眼睛要主人自己開；離開畫面、玩遊戲的時候都會關掉。瀏覽器版沒有這些。 */
'use strict';
const SENSE = (() => {
  const A = window.Phone; let hk = null, lastS = 0, face = null, on = false, me = 0, talkT = 0, lux = -1; const $ = i => document.getElementById(i);
  const info = () => { try { return A && A.senses ? JSON.parse(A.senses()) : null; } catch (e) { return null; } };
  /* 牠自己發出的聲音不算 */
  const own = ms => { me = Math.max(me, Date.now() + ms); };
  const ear = new Set(['clap', 'loud', 'music', 'voice', 'hush']);
  /* 手機傳來的一件事。k：哪一種；v：數值 */
  function got(k, v) {
    if (!hk) return; const p = hk.pet;
    switch (k) {
      case 'state': return panel();
      case 'lean': p.lean = v; for (const m of hk.mates()) m.lean = v; return;                    // 地板的斜度，球會自己滾
      case 'lux': lux = v; p.glare = v; return;                                                   // 房間多亮：瞳孔跟著變
      case 'level': return meter(v);
      case 'seen': return look(v);                                                                // 牠看到的樣子：很小的一格一格
      case 'eye': face = { x: v[0], y: v[1], s: v[2], t: Date.now() }; p.eyeTo = face; return;
      case 'noeye': p.eyeTo = null; face = null; return;
      case 'move': if (face) return; p.eyeTo = { x: v || 0, y: 0, t: Date.now() }; return void SOUL.on('move');
      case 'color': return void SOUL.on('color', SOUL.COLORS[v]);
      case 'music': if (Date.now() < me) return; p.bpm = v; for (const m of hk.mates()) m.bpm = v; return void SOUL.on('music');
      case 'walk': p.pace = v; return void SOUL.on('walk');
      case 'words': return words(v);
      case 'hearing': return mic(v);
    }
    if (ear.has(k) && Date.now() < me) return; if (k === 'gone') { p.eyeTo = null; face = null; } if (SOUL.EV[k]) SOUL.on(k);
  }
  /* ---------- 設定頁 ---------- */
  const ROW = { body: ['身體', '搖晃、傾斜、走路、房間的亮暗、充電'], ear: ['耳朵', '拍手、音樂、你的聲音。只聽，不錄音'], eye: ['眼睛', '看著你的臉。只看，不拍照'] };
  let bar = null, view = null;
  function panel() {
    const b = info(), box = $('senses'); if (!b || !box) return; box.hidden = false; $('sensep').textContent = t(b.denied ? '要在手機的設定裡，讓 Hamster Days 使用麥克風或相機' : '真的聽到、看到、感覺到。全部在手機裡判斷，離開畫面就停');
    for (const k in ROW) { const e = $('s_' + k); e.hidden = b[k] < 0; e.setAttribute('aria-checked', b[k] > 0); } bar = $('earb'); view = $('eyev'); bar.hidden = b.ear < 1; view.hidden = b.eye < 1; on = b.ear > 0 || b.eye > 0; const d = $('live'); d.hidden = !on; $('app').classList.toggle('sensing', on); d.className = (b.ear > 0 ? 'e ' : '') + (b.eye > 0 ? 'y' : ''); d.ariaLabel = t(b.ear > 0 && b.eye > 0 ? '耳朵和眼睛開著' : b.ear > 0 ? '耳朵開著' : '眼睛開著');
  }
  const meter = v => { if (bar) bar.firstChild.style.width = Math.round(clamp(v) * 100) + '%'; };
  /* v：18×24 格的顏色（每格 rrggbb），只畫出來，不留下 */
  function look(v) { if (!view || view.hidden || !$('set').open) return; const c = view.getContext('2d'), im = c.createImageData(18, 24); for (let i = 0; i < 432; i++) { const n = parseInt(v.substr(i * 6, 6), 16); im.data[i * 4] = n >> 16; im.data[i * 4 + 1] = n >> 8 & 255; im.data[i * 4 + 2] = n & 255; im.data[i * 4 + 3] = 255; } c.putImageData(im, 0, 0); if (face && Date.now() - face.t < 600) { c.strokeStyle = '#ffd36b'; const s = clamp(face.s, .1, 1) * 18; c.strokeRect(Math.round(9 + face.x * 9 - s / 2) + .5, Math.round(12 - face.y * 12 - s / 2) + .5, Math.round(s), Math.round(s)); } }
  /* ---------- 用講的：按一下，手機離線把話變成字 ---------- */
  let micOn = false; const canTalk = () => { const b = info(); return !!b && b.words; };
  const LANGS9 = { zh: 'yue-Hant-HK,cmn-Hant-TW,zh-HK,zh-TW', en: 'en-US,en-GB', ja: 'ja-JP' };
  const listen = () => { if (micOn) { A.unlisten(); return mic(0); } A.listen(LANGS9[LANG]); };
  function mic(v) { micOn = v > 0; hk.mic(v); }                    // 1 開始聽，0 停了，-1 聽不清楚，-2 沒有離線語音，-3 正在下載
  function words(v) { if (v[1]) hk.words(v[0], !!v[2]); else hk.hint(v[0]); }   // [字, 說完了嗎, 是不是按了麥克風]
  let held = null;
  return {
    init(h) { hk = h; if (!A || !A.senses) return; for (const k in ROW) { const e = $('s_' + k); e.addEventListener('click', () => { const b = info(); A.sense(k, !(b[k] > 0)); }); } panel(); }, got, own, panel, listen, canTalk, ROW,
    /* 只有在看著牠的時候才開 */
    watch(v) { if (v !== held && A && A.senseWatch) { held = v; A.senseWatch(v); if (!v && hk) { hk.pet.eyeTo = null; hk.pet.lean = 0; face = null; } } }, langs: () => LANGS9[LANG], get lux() { return lux; }, get on() { return on; }
  };
})();
