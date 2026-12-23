/* ask.js — 牠會自己開口問你、聽得懂一串指令、把心情演出來。
   問題是寫好的，什麼時候問、問哪一題由牠決定（有小腦袋時，看剛剛發生的事挑最順的那一題）。
   你的答案會留在牠心裡，過幾天會自己提起。 */
'use strict';
const ASKS = (() => {
  const DAY = 864e5, W = (x, ...a) => { const y = t(x, ...a); return y; };
  /* k：代號　q：問題　a：[答案, 牠的回應, 心情, 接著做的事]　day：每天都可以再問　when：什麼時候才問 */
  const BANK = [
    { k: 'time', q: '你比較喜歡早上，還是晚上？', a: [['早上', '那早上的太陽，分你一半', 'happy', 'bask'], ['晚上', '我也是。眼睛會變得好大', 'wow', 'window'], ['都想睡覺', '這題我會，先示範一次', 'yawn', '']] },
    { k: 'food', q: '爆米花跟紅蘿蔔，你會選哪個？', a: [['爆米花', '會跳的比較香。我懂', 'happy', ''], ['紅蘿蔔', '軟軟的，適合慢慢想事情', 'proud', ''], ['都不要', '那你的份，我幫你吃', 'love', '']] },
    { k: 'cave', q: '如果你也有一間小木屋，裡面要放什麼？', a: [['一張床', '要留一個角落給我', 'happy', ''], ['很多零食', '可以先放我這裡保管', 'proud', ''], ['你', '……鬍鬚自己抖起來了', 'shy', '']] },
    { k: 'rain', q: '下雨的聲音，你喜歡嗎？', a: [['喜歡', '那下雨的時候，我們一起聽', 'happy', 'window'], ['不喜歡', '那我把門口借你躲', 'sad', 'stay'], ['看有沒有傘', '葉子也可以當傘', 'proud', '']] },
    { k: 'tail', q: '你的頰囊在哪裡？', a: [['弄丟了', '那我的借你一半', 'sad', 'come'], ['本來就沒有', '那你開心的時候，怎麼辦？', 'puzzled', ''], ['藏起來了', '我不會說出去的', 'proud', '']] },
    { k: 'big', q: '你那邊的世界，有多大？', a: [['很大', '比三個滾輪還大嗎？', 'wow', ''], ['很小', '小小的比較暖', 'happy', 'stay'], ['還沒走完', '走累了就回來這裡', 'love', '']] },
    { k: 'name', q: '我的名字，你想了多久？', a: [['想了很久', '難怪聽起來暖暖的', 'shy', ''], ['突然想到', '是名字自己跑來的', 'wow', ''], ['看到你就知道', '……再叫一次', 'love', '']] },
    { k: 'star', q: '如果星星掉下來，要撿嗎？', a: [['要', '那我在下面接', 'happy', 'window'], ['先看看', '嗯，先看它會不會動', 'puzzled', 'look'], ['放回去', '那要借一張很高的椅子', 'proud', '']] },
    { k: 'pal', q: '你有幾個像我這樣的朋友？', a: [['只有你', '那我努力當很多個', 'love', 'stay'], ['有幾個', '他們也會爬玻璃嗎？', 'puzzled', ''], ['想多交幾個', '先從點頭開始。我教你', 'proud', '']] },
    { k: 'slow', q: '走得慢，會不會遲到？', a: [['不會', '我也這樣想', 'happy', ''], ['會', '那我現在就出發', 'wow', 'come'], ['沒關係', '你說的，我記下來了', 'love', '']] },
    { k: 'fear', q: '你會怕什麼嗎？', a: [['怕黑', '我的眼睛夜裡看得到，我幫你看', 'proud', ''], ['怕鬼', '交給我，塞進臉頰就不見了', 'happy', ''], ['怕分開', '我每天都在同一個地方', 'love', 'stay']] },
    { k: 'song', q: '如果我會唱歌，要唱什麼？', a: [['搖籃曲', '我會先把自己唱睡', 'yawn', ''], ['很吵的歌', '好。鼓給你打', 'happy', 'dance'], ['肚子叫的聲音', '這首我每天都在練', 'proud', '']] },
    { k: 'soft', q: '你的手，為什麼總是暖暖的？', a: [['因為有你', '……臉頰熱熱的', 'shy', ''], ['剛拿過杯子', '那請你天天拿杯子', 'happy', 'come'], ['本來就是', '難怪我一直想靠過來', 'love', 'stay']] },
    { k: 'home', q: '你最喜歡家裡的哪裡？', a: [['床上', '跟我的木屋一樣', 'happy', ''], ['窗邊', '我也常常在窗邊等你', 'love', 'window'], ['冰箱前面', '那裡有瓜子嗎？', 'wow', '']] },
    { k: 'mood', day: 1, q: '今天的你，是什麼顏色？', a: [['亮亮的', '難怪窩裡變亮了', 'happy', 'dance'], ['灰灰的', '那我趴在你旁邊，不說話也可以', 'sad', 'stay'], ['說不出來', '沒關係，我也常常說不出來', 'love', 'stay']] },
    { k: 'busy', day: 1, when: h => h >= 17 && h < 23, q: '你今天很忙嗎？', a: [['很忙', '辛苦了。滾輪讓你先坐', 'sad', 'stay'], ['還好', '那我們今天一樣', 'happy', ''], ['剛忙完', '歡迎回來。門是我看的', 'proud', 'come']] },
    { k: 'water', day: 1, when: h => h >= 9 && h < 21, q: '你今天喝水了嗎？', a: [['喝了', '很好。給你一顆瓜子', 'happy', ''], ['還沒', '那一起。我先喝', 'wow', 'drink'], ['現在去', '我在這裡等你乾杯', 'proud', 'drink']] },
    { k: 'dream', day: 1, when: h => h >= 5 && h < 11, q: '你昨晚有做夢嗎？', a: [['有', '有我嗎？演什麼？', 'wow', ''], ['沒有', '那我的分你看', 'happy', ''], ['忘記了', '大概是被我吃掉了', 'proud', '']] }
  ];
  /* 看天氣問的 */
  const SKY = {
    rain: { k: 'w_rain', day: 1, q: '外面在下雨。你有帶傘嗎？', a: [['有', '那雨就只能看著你走過去', 'proud', 'window'], ['沒有', '葉子借你。有點小', 'sad', ''], ['我在家', '太好了，我們兩個都是乾的', 'happy', 'stay']] },
    snow: { k: 'w_snow', day: 1, q: '外面白白的，是誰灑了麵粉？', a: [['是雪', '雪可以吃嗎？一口就好', 'wow', 'window'], ['是我灑的', '那你要自己掃', 'proud', ''], ['你猜', '是雲在掉毛', 'happy', '']] },
    cold: { k: 'w_cold', day: 1, q: '外面好冷。你穿幾件？', a: [['很多件', '那你現在是一顆球', 'happy', ''], ['一件', '不行。回去再穿一件', 'puzzled', ''], ['在被子裡', '留一個角給我', 'love', 'stay']] },
    hot: { k: 'w_hot', day: 1, q: '外面好燙。你在陰影裡嗎？', a: [['在', '很好。不要動', 'proud', ''], ['不在', '快過來，我的影子分你', 'wow', 'come'], ['在吹冷氣', '難怪你那邊的風香香的', 'happy', '']] }
  };
  /* 真的想要什麼：答應了就真的去做。go 是 ui.js 的 WISHES */
  const NEED = [
    { k: 'n_food', cd: 2, when: (h, s) => s.food < 48, q: '肚子在說話。可以給我一顆爆米花嗎？', a: [['給你', '', 'happy', '', 'cricket'], ['紅蘿蔔好嗎', '', 'happy', '', 'worm'], ['等一下', '好，我跟肚子說', 'sad', '']] },
    { k: 'n_ball', cd: 5, when: (h, s) => s.energy > 40, q: '球一直在看我。要一起玩嗎？', a: [['丟給你', '', 'wow', '', 'throw'], ['你先玩', '那你幫我數', 'happy', 'ball'], ['晚點', '球說它可以等', 'puzzled', '']] },
    { k: 'n_pet', cd: 4, when: (h, s) => s.aff > 14, q: '頭頂有一個地方癢癢的。你有空嗎？', a: [['摸一摸', '', 'love', '', 'pet'], ['你自己抓', '手太短了，轉一圈試試', 'puzzled', 'spin'], ['等我一下', '我把那個地方留著', 'proud', '']] },
    { k: 'n_out', cd: 20, when: (h, s) => s.energy > 45 && s.lvl > 1 && s.tripDay !== TRIP.key(Date.now()), q: '風裡有別人家晚餐的味道。我可以出去一下嗎？', a: [['去吧', '回來再跟你說', 'wow', '', 'out'], ['今天陪我', '好。外面明天還會在', 'love', 'stay'], ['先吃飽再說', '有道理', 'happy', '', 'worm']] },
    { k: 'n_hide', cd: 9, when: (h, s) => s.energy > 50, q: '要玩躲貓貓嗎？我躲，你找', a: [['好', '', 'happy', '', 'hide'], ['我怕找不到', '我會把屁股露出來一點', 'proud', ''], ['下次', '那我先練習躲', 'happy', 'hide']] },
    { k: 'n_garb', cd: 26, when: (h, s) => !CLOSET.on(s) && CLOSET.IDS.some(k => s.wardrobe?.[k]), q: '頭上空空的。今天要戴什麼嗎？', a: [['幫你選一頂', '', 'happy', '', 'wear'], ['這樣就好看', '……再說一次', 'shy', ''], ['你自己選', '', 'proud', '', 'self']] }
  ];
  const all = [...BANK, ...Object.values(SKY), ...NEED], by = k => all.find(q => q.k === k), box = s => { const o = SOUL.soul(s); o.know ||= {}; o.askd ||= {}; return o; };
  /* 現在可以問的題目 */
  function open(s, h, sky, now = Date.now()) {
    const o = box(s), rest = (q, ms) => now - (o.askd[q.k] || 0) > ms, w = sky ? sky.k === 'rain' || sky.k === 'storm' ? SKY.rain : sky.k === 'snow' ? SKY.snow : sky.t <= 11 ? SKY.cold : sky.t >= 32 ? SKY.hot : null : null;
    return { need: NEED.filter(q => rest(q, q.cd * 36e5) && q.when(h, s)), sky: w && rest(w, .6 * DAY) ? [w] : [], bank: BANK.filter(q => rest(q, q.day ? .7 * DAY : o.know[q.k] ? 21 * DAY : 3 * DAY) && (!q.when || q.when(h))) };
  }
  /* 挑一題：急的先，天氣其次，其他讓腦袋看氣氛挑 */
  async function choose(s, h, sky, rank, just) {
    const o = open(s, h, sky), hungry = o.need.find(q => q.k === 'n_food'); if (hungry && s.food < 34) return hungry; if (o.sky.length && Math.random() < .7) return o.sky[0]; const c = []; if (o.need.length && Math.random() < .5) c.push(pick(o.need)); const b = o.bank.slice(); while (c.length < 4 && b.length) c.push(...b.splice(Math.random() * b.length | 0, 1)); if (!c.length) return o.need[0] || null; if (!rank || c.length < 2) return c[0];
    try { const H = { zh: '一隻小倉鼠看著主人，想問一個問題。', en: 'A little hamster looks at its human and wants to ask one question.', ja: '小さなハムスターが飼い主を見て、ひとつ質問したがっている。' }[LANG], T = { zh: ['\n剛剛：', '\n牠問：'], en: ['\nJust now: ', '\nIt asks:'], ja: ['\n今：', '\nハムスター：'] }[LANG], r = await rank(H, c.map(q => [T[0] + just + T[1], (LANG === 'en' ? ' ' : '') + t(q.q)]), { bg: 1 }); let v = -1e9, best = c[0]; c.forEach((q, i) => { const z = r[i] / t(q.q).length + Math.random() * .25; if (z > v) { v = z; best = q; } }); return best; } catch (e) { return c[0]; }
  }
  /* 主人選了第 i 個答案。回傳 {say, feel, act, go} */
  function take(s, k, i, now = Date.now()) {
    const q = by(k), a = q?.a[i]; if (!a) return null; const o = box(s); o.askd[k] = now; if (BANK.includes(q) && !q.day) o.know[k] = { a: i, t: now, n: 0 }; if (k === 'mood') o.v = [clamp(o.v[0] + [.3, -.2, 0][i], -1, 1), clamp(o.v[1] + [.4, .2, .2][i], -1, 1)]; return { say: a[1] ? t(a[1]) : '', feel: a[2], act: a[3], go: a[4] || '' };
  }
  const label = (k, i) => t(by(k)?.a[i]?.[0] || '');
  /* 過幾天，自己提起你的答案 */
  const LATER = ['我還記得，你選的是「{0}」', '「{0}」……我也想了一下，跟你一樣', '跟隔壁的向日葵說了，你選「{0}」'];
  function later(s, now = Date.now()) { const o = box(s), l = Object.entries(o.know).filter(([k, v]) => by(k) && v.n < 2 && now - v.t > (v.n ? 6 : .9) * DAY); if (!l.length) return ''; const [k, v] = pick(l); v.n++; v.t = v.n > 1 ? v.t : now - DAY; return { q: t(by(k).q), say: t(LATER[(v.a + v.n) % LATER.length], label(k, v.a)) }; }
  const knows = s => Object.entries(box(s).know).filter(([k]) => by(k)).sort((a, b) => b[1].t - a[1].t).map(([k, v]) => ({ k, q: t(by(k).q), a: label(k, v.a), t: v.t }));
  /* 主人用打的、用講的回答：是哪一個意思？ */
  async function match(x, q, rank) {
    const L = q.a.map(a => t(a[0])), y = x.toLowerCase().replace(/[。.!！?？~～\s]+$/, ''); let i = L.findIndex(l => y === l.toLowerCase()); if (i < 0) { const m = L.map((l, j) => [l.length, j]).filter(([, j]) => y.includes(L[j].toLowerCase()) && L[j].length > 1).sort((a, b) => b[0] - a[0]); if (m.length) i = m[0][1]; } if (i >= 0 || !rank) return i;
    try { const T = { zh: ['問：', '\n答：', '\n意思是：'], en: ['Question: ', '\nAnswer: ', '\nThey mean:'], ja: ['質問：', '\n答え：', '\n意味は：'] }[LANG], none = { zh: '不知道', en: ' something else', ja: 'わからない' }[LANG], p = T[0] + t(q.q) + T[1] + x.slice(0, 60) + T[2], r = await rank(p.slice(0, 4), [...L.map(l => [p.slice(4), (LANG === 'en' ? ' ' : '') + l]), [p.slice(4), none]]), o = r.map((v, j) => [v, j]).sort((a, b) => b[0] - a[0]); return o[0][1] < L.length && o[0][0] - o[1][0] > .5 ? o[0][1] : -1; } catch (e) { return -1; }
  }
  /* 主畫面小工具要問的：先寫好幾題交過去，遊戲沒開著也能問、能答 */
  const ahead = s => { const o = open(s, 12, null), n = TRIP.key(Date.now()).split('-').reduce((a, b) => a * 31 + +b, 7), b = o.bank.filter(q => !q.when); return b.map((q, i) => [G9(n + i * 97 + q.k.charCodeAt(0) * 13), q]).sort((a, c) => a[0] - c[0]).slice(0, 4).map(([, q]) => ({ k: q.k, q: t(q.q), a: q.a.map(a => [t(a[0]), t(a[1])]) })); }, G9 = n => { n = Math.imul(n ^ n >>> 15, 2246822519); return (n ^ n >>> 13) >>> 0; };

  /* ---------- 指令：一句話裡可以有好幾件事 ---------- */
  const NAME = { sleep: '去睡覺', nap: '瞇一下', come: '過來', spin: '轉圈', dance: '跳舞', dig: '挖木屑', bask: '跑滾輪', hide: '躲進木屋', eat: '吃東西', window: '看窗外', belly: '翻肚子', ball: '玩球', wave: '揮手', out: '出門冒險', drink: '喝水', stop: '停下來', jump: '跳一下', stand: '站高高', dead: '裝死', kiss: '親一下', sing: '唱歌', lampOff: '關燈', lampOn: '開燈', wear: '戴上{0}', bare: '脫下來', seek: '玩躲貓貓', askme: '問你問題', know: '說說記得的事', all: '叫大家出來' };
  const RULE = [
    ['lampOff', /(關|熄|关|閂).{0,3}(燈|灯)|(lights?|lamp) off|(turn|switch) off.{0,8}(light|lamp)|(電気|ライト|明かり).{0,2}(消|オフ)/i], ['lampOn', /(開|著|开|亮).{0,3}(燈|灯)|(lights?|lamp) on|(turn|switch) on.{0,8}(light|lamp)|(電気|ライト|明かり).{0,2}(つけ|点け|オン)/i],
    ['seek', /(玩|捉|遊).{0,4}(躲貓貓|捉迷藏|伏匿匿|匿埋埋)|hide.?(and|n).?seek|かくれんぼ/i], ['askme', /問我|问我|考下我|ask me|quiz me|質問して|何か聞いて/i], ['know', /(記得|記唔記得|知道|知唔知).{0,4}我(什麼|啲乜|乜嘢|的事|嘅嘢|鍾意|喜歡)|remember.{0,8}(about )?me\b|know about me|(私|僕|俺)のこと.{0,4}(覚え|知)/i],
    ['bare', /(除|脫|脱|拎走|摘).{0,5}(帽|衫|衣|圍巾|頸巾|下來|落嚟)|take (it|that|this|your .{2,14}) off|(帽子|服|それ).{0,3}(脱|とって|外し)/i], ['all', /(叫|放).{0,2}(大家|全部|佢哋|牠們).{0,3}(出|過)|everyone.{0,6}out|call everyone|みんな.{0,4}(呼|出)/i],
    ['dead', /裝死|装死|扮死|play dead|死んだふり/i], ['kiss', /親(一下|一個|我)|錫(下|一啖|我)|飛吻|\bkiss|チュー|キスして/i], ['stand', /企高|站高|站起來|企起身|stand (up|tall)|立って|立ち上が/i], ['sing', /唱.{0,3}(歌|首)|\bsing\b|歌って|歌を/i], ['jump', /^跳$|跳(一|兩|三|幾)?(下|高)|\bjump|\bhop\b|ジャンプ|跳んで|跳ねて/i],
    ['stop', /^(停|停低|唔好郁|不要動|別動|停下|夠喇|stop|freeze|hold still|don't move|止まって|ストップ|動かないで)/i]
  ];
  const CUT = /\s*(?:，|,|、|。|;|；|!|！|\n|然後|然后|之後|跟住再|跟住|接著|接着|最後|再(?=.{2})|\b(?:and then|after that|then|and)\b|それから|そのあと|そして|(?<=て)から|(?<=て)、)\s*/i;
  const times = x => { const m = x.match(/([二兩两三四2-4２-４])\s*(?:次|個?圈|圈|下|回|かい|times)/) || x.match(/\b(two|three|twice|four)\b/i); if (!m) return 1; return { 二: 2, 兩: 2, 两: 2, 三: 3, 四: 4, two: 2, twice: 2, three: 3, four: 4, '２': 2, '３': 3, '４': 4 }[m[1].toLowerCase()] || +m[1] || 1; };
  const garbIn = (x, s) => CLOSET.IDS.filter(k => { if (/^\s*(戴|かぶ)?\S{0,2}(帽子?|帽子)(を|かぶって|かぶろう|啦|吧)?\s*$/.test(x) && !s.wardrobe?.[k]) return false; const n = t(GARB[k].n).toLowerCase(), y = x.toLowerCase(); return y.includes(n) || (LANG !== 'en' && n.length > 2 && y.includes(n.slice(-2))) || (LANG === 'en' && n.split(' ').length > 1 && y.includes(n.split(' ').pop())); }).sort((a, b) => (s.wardrobe?.[b] ? 1 : 0) - (s.wardrobe?.[a] ? 1 : 0) || t(GARB[b].n).length - t(GARB[a].n).length)[0];
  function rule(x, s) {
    if (/(戴|著|着|穿|換上)(?!急|涼|火)|\b(wear|put on|dress)\b|(かぶっ|着て|つけて|身につけ)/i.test(x) && !RULE[1][1].test(x)) { const g = garbIn(x, s); if (g) return { k: 'wear', id: g }; if (/帽|衫|衣服|hat|clothes|something|帽子|服/i.test(x) && !/我|I('m| am| was)?\b/.test(x)) return { k: 'wear', id: '' }; }
    if (/まわっ|回って|くるくる/.test(x)) return { k: 'spin', n: times(x) }; const r = RULE.find(([, e]) => e.test(x)); return r ? { k: r[0] } : null;
  }
  /* 聽出每一件事，照順序。{l: 要做的事, maybe: 不太確定的那一個} */
  async function orders(x, s) {
    const one = async y => { const r = rule(y, s); if (r) return r; const k = await SOUL.want(y); return k ? { k, n: times(y) } : null; }, parts = (RULE[2][1].test(x) ? [x] : x.split(CUT)).map(y => y.trim()).filter(y => y.length > (LANG === 'en' ? 2 : 1)).slice(0, 5);
    if (parts.length > 1) { const l = []; let m = ''; for (const y of parts) { const o = await one(y); if (o) l.push(o); else m ||= SOUL.maybe; } if (l.length > 1) return { l: l.slice(0, 4), maybe: '' }; if (l.length && parts.length - l.length < 2) return { l, maybe: '' }; }
    const o = await one(x); return { l: o ? [o] : [], maybe: o ? '' : SOUL.maybe };
  }
  const nameOf = o => { const n = t(NAME[o.k] || o.k, o.id ? t(GARB[o.id].n) : t('帽子')); return n; };
  return { BANK, SKY, NEED, NAME, all, by, open, choose, take, label, later, knows, match, ahead, rule, orders, nameOf, times, box };
})();

/* ---------- 表情：心情用整個身體說 ---------- */
{
  const G = {
    *emote(k) {
      const T = this.T;
      if (k === 'happy') { this.bubble('smile', 1.8); T.joy = 1; T.wag = .45; T.lid = .7; this.lidLock = true; for (let i = 0; i < 2; i++) { this.hopUp(46); yield* this.wait(.42); } T.lid = 0; this.lidLock = false; yield* this.wait(.6); T.wag = 0; T.joy = .2; }
      else if (k === 'love') { this.bubble('heart', 2); T.h = Math.PI / 2 - .2; T.blush = 1; T.joy = 1; T.lid = 1; this.lidLock = true; T.wag = .3; this.fx('heart'); yield* this.wait(1.5, (q, t) => { T.hr = Math.sin(t * 4) * .2; }); T.lid = 0; this.lidLock = false; T.hr = 0; T.joy = .2; T.wag = 0; yield* this.wait(.3); }
      else if (k === 'shy') { T.blush = 1; T.H = 10; T.hy = Math.cos(this.P.h) >= 0 ? -.7 : .7; T.hp = -.12; T.wag = .22; yield* this.wait(1.2); T.gx = .8; yield* this.wait(.5); T.hy = 0; T.gx = 0; T.hp = .1; yield* this.wait(.5); T.wag = 0; T.H = 13; }
      else if (k === 'sad') { this.bubble('drop', 2.2); T.H = 8.5; T.hp = -.25; T.lid = .5; this.lidLock = true; T.tailLift = -.1; yield* this.wait(1.8); this.lidLock = false; T.lid = 0; T.hp = .1; T.H = 12; yield* this.wait(.3); }
      else if (k === 'proud') { this.bubble('spark', 1.6); T.H = 16; T.hp = .46; T.lid = .6; this.lidLock = true; T.tailLift = .35; T.wag = .15; yield* this.wait(1.6); this.lidLock = false; T.lid = 0; T.hp = .15; T.H = 13; T.tailLift = 0; T.wag = 0; }
      else if (k === 'puzzled') { this.bubble('what', 1.8); T.hr = .46; T.hp = .2; T.pupil = 1; yield* this.wait(.9); T.hr = -.4; yield* this.wait(.8); T.hr = 0; }
      else if (k === 'wow') { this.bubble('bang', 1.3); this.iris = 1.3; T.H = 15; T.hp = .3; this.hopUp(34); yield* this.wait(1.2); T.H = 13; }
      else if (k === 'huff') { this.bubble('puff', 1.6); T.hy = Math.cos(this.P.h) >= 0 ? -.9 : .9; T.lid = .5; T.H = 14; T.wag = .5; T.wagF = 4; yield* this.wait(1.3); T.hy = 0; T.lid = 0; T.wag = 0; }
      else if (k === 'yawn') yield* this.yawn();
      else yield* this.look(1);
    },
    /* 想一想：頭歪著，眼睛看上面，頭上冒點點 */
    *ponderPose() { this.T.hp = .32; this.T.hv = .3; this.T.H = 12.5; for (let t = 0; t < 14 && this.thinking; t += this.dt) { this.T.hr = Math.sin(t * 1.4) * .22 + .16; this.T.gy = -.7; this.T.gx = Math.sin(t * .9) * .6; this.T.wag = Math.sin(t * 2) > .6 ? .2 : 0; if (!this.bub || this.bub.i !== 'dots') this.bubble('dots', 2); yield; } Object.assign(this.T, { hr: 0, gx: 0, gy: 0, wag: 0 }); if (this.bub?.i === 'dots') this.bub = null; },
    /* 走過來，歪頭看著你，等你回答 */
    *askYou(sec) { yield* this.go(this.front(), 44, 34); Object.assign(this.T, { h: Math.PI / 2 - .12, hv: .05, hp: .3, H: 13, tilt: .3, zoom: 1.2, pupil: 1 }); this.waiting = true; let s = 1; for (let t = 0; t < sec && this.waiting; t += this.dt) { if (t % 3.4 < this.dt) { s = -s; this.T.hr = s * .36; } this.T.wag = t % 5 < 1.4 ? .25 : 0; yield; } Object.assign(this.T, { hr: 0, wag: 0, zoom: 1, tilt: .36 }); yield* this.wait(.2); },
    *jump() { for (let i = 0; i < 3; i++) { this.T.H = 8; yield* this.wait(.2); this.T.H = 15; this.hopUp(92); this.sfx('sand'); yield* this.wait(.62); } this.T.H = 13; },
    *freeze(sec = 4) { this.moving = 0; this.T.H = 12; this.T.paw = .6; this.T.pupil = .5; yield* this.wait(sec); this.T.paw = 0; yield* this.lick(1); },
    *sing() { yield* this.go(this.front(), 40, 30); this.T.h = Math.PI / 2 - .3; this.T.hp = .42; const N = ['n1', 'n2', 'n3', 'n2', 'n1', 'n3', 'n2', 'n1']; for (let i = 0; i < N.length; i++) { this.T.jaw = .5; this.sfx(N[i]); this.fx('note', { dx: i % 2 ? 14 : -10 }); this.T.hr = i % 2 ? .2 : -.2; yield* this.wait(.22); this.T.jaw = .1; yield* this.wait(.2); } this.T.jaw = 0; this.T.hr = 0; this.T.joy = 1; yield* this.wait(.6); this.T.joy = 0; }
  };
  for (const k in G) Object.defineProperty(Pet.prototype, k, { value: G[k], writable: true, configurable: true });
}
