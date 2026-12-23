/* life.js — 一生：蛋、孵化、十二種性格、一家子。
   花紋在 hamster.js 的 MORPHS。性格不是數值而已：每一種都有自己的招牌動作、說話方式、喜歡去的地方。 */
'use strict';
/* t 五種傾向的加減；w 行為權重的倍數；like 冒險時愛去的地方；th 看著照片時心裡想的話；en 給 AI 看的描述 */
const NATURE = {
  tsun: { n: '傲嬌', d: '嘴上說不要，臉頰卻很誠實', t: { bold: -.1, cur: .1 }, w: { glass: .4, approach: .7, watchWin: 1.5 }, like: ['roof', 'balcony'], pet: '哼……再摸一下也可以', call: '才不是因為你叫我', sig: '才沒有在等你', th: ['也沒有很漂亮啦。', '只是剛好路過而已。', '……下次想帶你來。'], en: 'tsundere: denies caring about the human, then gives itself away' },
  shy: { n: '膽小鬼', d: '一點聲音就躲起來，但會偷偷看你', t: { bold: -.3 }, w: { peek: 2.4, glass: .5 }, like: ['desk', 'living'], pet: '這是……你的手吧？', call: '確定安全，才慢慢走過來', sig: '剛剛那是什麼聲音？', th: ['腳抖抖的，但是有走完。', '躲在後面看了很久。', '想回家了……再看一眼。'], en: 'a scaredy-cat: startled by everything, brave in very small steps' },
  cling: { n: '黏人精', d: '最喜歡的地方是你旁邊', t: { bold: .35 }, w: { approach: 2, glass: 2, peek: .3 }, like: ['living', 'desk'], pet: '不要停、不要停', call: '叫我？我來了！', sig: '再看我一下嘛', th: ['如果你也在就好了。', '想第一個告訴你。', '這張是拍給你看的。'], en: 'extremely clingy: everything reminds it of the human' },
  food: { n: '吃貨', d: '什麼都先聞一聞，看能不能吃', t: { glut: .4 }, w: { nose: 2, drink: 1.5 }, like: ['kitchen', 'konbini'], pet: '摸完有東西吃嗎？', call: '開飯了嗎？', sig: '空氣裡好像有瓜子味', th: ['不知道能不能吃。', '咬了一口，沒有味道。', '肚子叫得比這裡還大聲。'], en: 'a foodie: judges the whole world by whether it is edible' },
  lazy: { n: '懶骨頭', d: '能趴著就不站著', t: { lazy: .4, play: -.15 }, w: { bask: 2, yawn: 2, wander: .5, chase: .3 }, like: ['living', 'grass'], pet: '就這樣，摸到明天吧', call: '……用走的好遠', sig: '走到一半，算了', th: ['這裡很好躺。', '走好久，休息了三次。', '下次用想像的就好。'], en: 'very lazy: rates places by how good they are for lying down' },
  imp: { n: '搗蛋鬼', d: '木屑就是用來踢的', t: { play: .35, lazy: -.15 }, w: { dig: 2.2, ballPlay: 1.8, chase: 1.6 }, like: ['desk', 'puddle'], pet: '嘿嘿，抓不到我', call: '先數到三再過去', sig: '踢木屑，然後裝沒事', th: ['偷偷留了一個腳印。', '不是我弄倒的。', '換個位置，看誰發現。'], en: 'a prankster: always just did something and denies it' },
  airy: { n: '天然呆', d: '常常忘記自己要做什麼', t: { cur: .1, play: -.05 }, w: { look: 1.8, stare: 2, sneeze: 1.6 }, like: ['grass', 'balcony'], pet: '咦，什麼時候開始摸的？', call: '是在叫我嗎？還是別人？', sig: '我剛剛要做什麼？', th: ['其實是迷路才來的。', '跟牆壁打了招呼。', '忘了按快門，幸好有拍到。'], en: 'an airhead: cheerfully confused, misunderstands simple things' },
  det: { n: '偵探', d: '每個腳印都要查清楚', t: { cur: .4 }, w: { trinket: 1.8, wander: 1.4, watchWin: 1.4 }, like: ['puddle', 'konbini'], pet: '嗯，指紋和昨天一樣', call: '有新的線索？', sig: '這個腳印……是我自己的', th: ['這裡一定有祕密。', '記下來了，很可疑。', '線索又多一條。'], en: 'a self-appointed detective: treats ordinary things as clues' },
  dance: { n: '舞王', d: '心裡一直有音樂', t: { play: .25, bold: .1 }, w: { practice: 3, wiggle: 1.8 }, like: ['roof', 'konbini'], pet: '跟著你的手打拍子', call: '用舞步走過去', sig: '音樂來了！', th: ['這裡的回音很適合跳舞。', '忍不住扭了一下。', '影子也在跳。'], en: 'a dancer: hears rhythm in every sound' },
  philo: { n: '哲學家', d: '看著滾輪就能想一個下午', t: { cur: .2, lazy: .15 }, w: { watchWin: 2.2, stare: 1.4, chase: .3 }, like: ['roof', 'grass'], pet: '手，是從哪裡來的呢', call: '聽見了，所以你存在', sig: '滾輪有沒有盡頭？', th: ['大的東西，也會覺得自己小嗎？', '原來世界有轉角。', '看久了，它也在看我。'], en: 'a tiny philosopher: asks big quiet questions about small things' },
  owl: { n: '夜貓子', d: '天一黑就精神百倍', t: { play: .15 }, w: { watchWin: 1.5 }, like: ['roof', 'konbini'], pet: '白天摸，有點想睡', call: '晚上叫我會更快喔', sig: '天黑了，開工', th: ['天黑以後比較好看。', '光太亮，瞇著眼看。', '晚上的這裡才是真的。'], en: 'a night owl: sleepy and grumpy by day, thrilled by the dark' },
  tough: { n: '硬漢', d: '每天都在鍛鍊', t: { bold: .15, play: .1 }, w: { bask: .5, wander: 1.3, yawn: .5 }, like: ['balcony', 'roof'], pet: '這點程度，再用力一點', call: '收到，馬上到！', sig: '三、二、一，再一組！', th: ['爬上來花了三分鐘，輕鬆。', '這座山，我征服了。', '腳有點酸，但不說。'], en: 'a tough guy: 20 cm long and proud of its muscles, secretly soft' }
};
/* 蛋裡的時候你怎麼陪，出來就比較像怎樣 */
const RAISED = { warm: ['cling', 'lazy', 'food', 'airy'], tap: ['imp', 'dance', 'tough', 'det'], talk: ['philo', 'tsun', 'airy', 'det'], none: ['shy', 'tsun', 'philo', 'lazy'] };
const youngOf = s => s.hatched ? clamp(1 - ((s.lvl || 1) - 1) / 5) : 0;
const natureFrom = p => ({ cur: 'det', play: 'imp', bold: 'cling', glut: 'food', lazy: 'lazy' })[Object.keys(p).sort((a, b) => p[b] - p[a])[0]];

const LIFE = (() => {
  const MIN = 6e4, PF = ['name', 'morph', 'nature', 'pers', 'born', 'food', 'energy', 'mood', 'aff', 'xp', 'lvl', 'hunt', 'tricks', 'shed', 'hatched', 'garb'], MAX = 6, COST = 40;
  const NAMES = { '': ['糯米糍', '大福', '棉花', '小白'], golden: ['栗子', '布丁', '奶茶', '豆皮'], tangerine: ['橘子', '南瓜', '柚子', '夕陽'], snow: ['湯圓', '小雪', '湯丸', '鹽巴'], stripe: ['斑馬', '年輪', '跳繩', '公路'], albino: ['蜜桃', '草莓', '泡芙', '粉圓'], blizzard: ['豆腐', '白玉', '雲朵', '米粒'], night: ['芝麻', '木炭', '可樂', '黑糖'], galaxy: ['銀河', '流星', '宇宙', '北斗'] };
  /* 還沒遇過的花紋會比較容易出現 */
  const roll = has => { const ks = Object.keys(MORPHS), W = k => MORPHS[k].w * (has.includes(k) ? .25 : 1); let r = Math.random() * ks.reduce((a, k) => a + W(k), 0); return ks.find(k => (r -= W(k)) < 0) ?? ''; };
  const all = s => [s, ...s.fam], lay = (s, main) => s.egg = { main: !!main, v: 0, t: Date.now(), warm: 0, tap: 0, talk: 0, m: main ? '' : roll(all(s).map(p => p.morph || '')), want: '', x: main ? 262 : 158 };
  const care = (e, k) => { const hit = e.want === k; e[k] += hit ? 3 : 1; e.v = Math.min(100, e.v + (hit ? 7.5 : 2)); if (hit) e.want = ''; return hit; };
  const MUM = 25, mum = e => e.v >= MUM, big = e => clamp((e.v - 12) / 88) ** .7 * 1.15, mumAt = e => mum(e) ? 1 : Math.round(e.t + (MUM - e.v) / 100 * 30 * MIN);   // 剛來的時候還沒有寶寶，肚子慢慢變大
  const pass = (e, now = Date.now()) => { const d = Math.max(0, now - e.t); e.t = now; e.v = Math.min(100, e.v + d / (30 * MIN) * 100); };
  /* 生出來的是誰 */
  function born(e, night, taken = []) {
    const n = e.warm + e.tap + e.talk, top = n < 6 ? 'none' : ['warm', 'tap', 'talk'].sort((a, b) => e[b] - e[a])[0], nature = night && Math.random() < .45 ? 'owl' : Math.random() < .8 ? pick(RAISED[top]) : pick(Object.keys(NATURE)), pers = {}; for (const k in TRAITS) pers[k] = +clamp(rnd(.3, .6) + (NATURE[nature].t[k] || 0), .08, .95).toFixed(2);
    const ns = NAMES[e.m].filter(x => !taken.includes(x) && !taken.includes(t(x))); return { name: e.main ? NAMES[''][0] : ns[0] ? pick(ns) : '糯米糍', morph: e.m, nature, pers, born: Date.now(), food: 55, energy: 90, mood: 80, aff: top === 'none' ? 8 : 16, xp: 0, lvl: 1, hunt: .05, tricks: {}, shed: false, hatched: 1 };
  }
  const take = (s, r) => PF.forEach(k => s[k] = r[k]), record = s => Object.fromEntries(PF.map(k => [k, s[k]]));
  /* 換誰來陪你。其他的會繼續在窩裡走來走去，不會餓也不會生氣 */
  function swap(s, i) { const r = s.fam[i]; s.fam.splice(i, 1); s.fam.unshift(record(s)); take(s, r); s.food = Math.max(s.food, 45); s.energy = Math.max(s.energy, 45); s.wish = null; s.day = ''; }
  /* 舊存檔：原本那隻不變，補上牠一直以來的性格，再請一位倉鼠媽媽來住 */
  function upgrade(s) { let fresh = false; if (!s.farm) s.farm = FARM.fresh(Date.now()); if (!s.nature) { s.nature = natureFrom(s.pers); if (!s.egg?.main && !s.fam.length && s.eggs === 0) { lay(s); s.eggs = 1; fresh = true; } } return fresh; }

  /* 小倉鼠／倉鼠媽媽。毛色和寶寶一樣，所以會偷偷透露。o：big 肚子多大、hot 暖不暖、a 寶寶踢的力道、out 正在生、t 時間、其他是姿勢 */
  function mama(q, k, x, y, o = {}) {
    const t = o.t || 0, out = o.out || 0, hot = o.hot || 0, P = newPose(), bl = t % 4.1 < .14; wear(o.m || '', ''); Object.assign(P, { t, h: 1.02, hv: .1, H: 12, hp: .06 + Math.sin(t * .9) * .05, hy: Math.sin(t * .37) * .28, tilt: .34, pupil: .75, mama: (o.big ?? 1) * (1 + (o.a || 0) * .5), lid: bl || hot > .2 || out ? 1 : 0, joy: hot > .2 ? 1 : 0, blush: hot, hr: (o.a || 0) * .5 }, out ? { hp: -.12 + Math.sin(t * 22) * .05, H: 10, sprawl: .5 } : {}, o.pose);
    return GR.draw(q, P, x * k, y * k, k, { noShadow: true, cut: o.cut });
  }
  /* 木屑堆的小窩 */
  function nest(q, k, x, y) { q.paint(k, x - 26, y - 9, x + 26, y + 5, (u, v, i, j) => { const e = ((u - x) / 24) ** 2 + ((v - y + 1) / 5.6) ** 2 + (noise(u * .5, v * .5) - .5) * .5; return e > 1 ? 0 : PAL.sand[clamp(Math.round(2.9 - (v - y + 4) * .22 + (noise(u * .8, v * 1.6) - .5) * 3), 1, 4)]; }); q.outline(PAL.line); }
  const face = (r, W = 40, H = 34) => { const b = new Buf(W, H), p = newPose(); wear(r.morph, typeof CLOSET === 'undefined' ? '' : r.wardrobe && r.fam ? CLOSET.on(r) : r.garb); p.h = 1.42; p.hv = 0; p.young = youngOf(r); p.t = 1; p.tilt = .2; GR.bust(b, p, W / 2, H * .62, W / 56 / (1 - .24 * p.young)); return b; };
  const eggIcon = m => { const b = new Buf(44, 38), p = newPose(); wear(m || '', ''); Object.assign(p, { h: 1.42, hv: 0, t: 1, tilt: .2, mama: 1 }); GR.bust(b, p, 22, 23, .78); return b; };
  return { PF, MAX, COST, all, lay, care, pass, born, take, record, swap, upgrade, mum, big, mumAt, mama, nest, face, eggIcon };
})();
