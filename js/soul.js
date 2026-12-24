/* soul.js — 心：聽到、看到、感覺到的事，怎麼變成牠的一天。
   一件事進來，分三層走：
   1. 身體先動（反射，馬上）  2. 小腦袋想一想，自己挑接下來要做什麼（一兩秒後）  3. 留在心裡：變成心情、記憶，晚上變成夢
   小模型寫文章不行，但「挑選」很準：把每個選項念一遍，看哪個最順。所以動作由牠自己選，句子的好壞由遊戲把關。
   沒裝小腦袋也會有反應，只是第二步用寫好的習慣代替。 */
'use strict';
const SOUL = (() => {
  let rank = null, gen = null, hk = null, able = () => true;   // rank(head, [[前文, 後文]…], {bg}) => 分數；gen 同 mind.js；able：電夠不夠想事情
  const DAY = 864e5, L3 = o => o[LANG] || o.zh;

  /* ---------- 事情：給腦看的一句話、身體的反射、牠會說的話、心情、沒有腦時的習慣 ---------- */
  const EV = {
    clap: { z: ['有人拍了一下手', 'someone clapped', '誰かが手をたたいた'], r: 'flinch', s: ['啪！什麼東西裂開了？', '你的手在吵架嗎？', '再拍一次，我就過去'], v: [.5, 0], a: ['look', 'come'], cd: 6, n: '拍手的聲音' },
    loud: { z: ['外面突然很大聲', 'there was a sudden loud noise', '急に大きな音がした'], r: 'flinch', s: ['好大聲，先躲一下', '剛剛那個，比大腳還大', '我沒有怕，只是蹲低一點'], v: [.8, -.2], a: ['hide', 'look'], cd: 12, n: '很大很大的聲音' },
    music: { z: ['有人在放歌，節奏很清楚', 'someone is playing music with a clear beat', 'リズムのいい音楽が流れている'], r: 'groove', s: ['這個聲音，耳朵認得', '腳自己動起來了', '木屑也在跟著跳'], v: [.3, .3], a: ['dance', 'dance', 'look'], cd: 40, n: '那首歌' },
    voice: { z: ['聽到主人說話的聲音', "it heard its human's voice", '飼い主の声が聞こえた'], r: 'listen', s: ['有聲音。是你嗎？', '在跟我說話嗎？', '聲音從那邊來的'], v: [.1, .25], a: ['come', 'stay', 'look'], cd: 45, n: '你的聲音' },
    hush: { z: ['很久都沒有聲音，屋裡很安靜', 'it has been quiet for a long time', 'ずっと静かで、何の音もしない'], r: '', s: ['好安靜，聽得到木屑在睡', '安靜，也是一種聲音', '你還在嗎？我在聽'], v: [-.4, 0], a: ['sleep', 'bask', 'stay'], cd: 600, n: '安靜的房間' },
    dark: { z: ['房間的燈關掉了，變得黑黑的', 'the lights in the room went out', '部屋の電気が消えて暗くなった'], r: 'widen', s: ['太陽被關掉了', '黑黑的，我的眼睛變大了', '你那邊也天黑了嗎？'], v: [-.1, 0], a: ['look', 'sleep', 'come'], cd: 20, n: '關掉的太陽' },
    light: { z: ['房間的燈突然亮了', 'the lights suddenly came on', '急に部屋の電気がついた'], r: 'squint', s: ['好亮！等等，眼睛還沒好', '天亮了？這麼快', '是你把太陽打開的'], v: [.2, .1], a: ['look', 'bask', 'come'], cd: 20, n: '突然亮起來的太陽' },
    shake: { z: ['整個家搖來搖去，像地震', 'the whole tank shook like an earthquake', '家ごと揺れて地震みたいだった'], r: 'dizzy', s: ['地震！抱緊瓜子', '世界剛剛轉了一圈', '是誰在搖我的家？'], v: [.9, -.3], a: ['hide', 'stay', 'look'], cd: 5, n: '一場地震' },
    tilt: { z: ['地板斜斜的，站不穩', 'the floor is tilting and it is hard to stand', '床がななめで立ちにくい'], r: 'brace', s: ['地板斜了', '球要跑掉了', '我站得很穩。大概'], v: [.3, 0], a: ['look', 'ball'], cd: 25, n: '斜斜的地板' },
    pick: { z: ['被主人拿起來了', 'its human picked it up', '飼い主に持ち上げられた'], r: 'rise', s: ['飛起來了', '大手來了', '要去哪裡？'], v: [.25, .3], a: ['come', 'look', 'stay'], cd: 60, n: '會飛的家' },
    put: { z: ['主人把牠輕輕放下，然後走開了', 'its human put it down gently and stepped away', '飼い主がそっと置いて離れた'], r: '', s: ['降落成功', '到了？', '地面，好久不見'], v: [-.2, -.05], a: ['look', 'wander', 'dig'], cd: 60, n: '降落' },
    down: { z: ['天空被蓋住了，到處都黑黑的', 'the sky got covered and everything is dark', '空がふさがって真っ暗になった'], r: 'widen', s: ['天空不見了', '是蓋被子嗎？', '黑黑的，那我先睡'], v: [-.4, 0], a: ['sleep', 'sleep', 'look'], cd: 30, n: '蓋上被子的天空' },
    walk: { z: ['主人一邊走路，一邊帶著牠', 'its human is walking and carrying it along', '飼い主が歩きながら連れていっている'], r: 'sway', s: ['家在走路', '一晃一晃，像坐船', '大腳在趕路'], v: [.1, .3], a: ['look', 'window', 'come'], cd: 180, n: '會走路的家' },
    plug: { z: ['地板慢慢變暖了', 'the floor is slowly getting warm', '床がだんだんあたたかくなってきた'], r: '', s: ['木屑變暖了', '有暖暖的東西流進來', '好舒服，先不要拔'], v: [-.4, .3], a: ['bask', 'bask', 'sleep'], cd: 30, n: '變暖的木屑' },
    unplug: { z: ['暖暖的地板停了，慢慢變涼', 'the warm floor stopped and is cooling down', 'あたたかかった床が冷めてきた'], r: '', s: ['暖暖的停了', '木屑還留著一點溫度'], v: [.05, 0], a: ['look', 'wander'], cd: 120, n: '還溫溫的木屑' },
    low: { z: ['地板很涼，牠沒什麼力氣', 'the floor is cold and it has little strength left', '床が冷たくて力が出ない'], r: '', s: ['鼻子涼涼的，有點想睡', '家的力氣快用完了'], v: [-.5, -.1], a: ['sleep', 'stay'], cd: 1800, n: '涼涼的鼻子' },
    hot: { z: ['地板好燙，天氣很熱', 'the floor is hot, it is too warm', '床がとても熱い'], r: 'spread', s: ['今天的地板好燙', '有點熱，我趴開一點'], v: [.1, 0], a: ['drink', 'spread'], cd: 1200, n: '燙燙的地板' },
    face: { z: ['看到主人的臉了', "it can see its human's face", '飼い主の顔が見えた'], r: 'meetEyes', s: ['看到你了', '你在看我，我也在看你', '你的眼睛是圓的，好大'], v: [.15, .5], a: ['come', 'come', 'stay'], cd: 90, n: '你的臉' },
    gone: { z: ['主人離開了，看不到了', 'its human left and is out of sight', '飼い主がいなくなって見えない'], r: '', s: ['大腳不見了', '玻璃那邊，空空的', '我看著門，你慢慢來'], v: [-.1, -.35], a: ['look', 'window', 'stay'], cd: 120, n: '空空的玻璃' },
    two: { z: ['有兩個人一起在看牠', 'two people are looking at it together', '二人でのぞきこんでいる'], r: 'meetEyes', s: ['有兩個大腳！', '旁邊那位是誰？'], v: [.4, .1], a: ['hide', 'come', 'look'], cd: 180, n: '兩個大腳' },
    near: { z: ['主人的臉靠得非常近', "its human's face came very close", '飼い主の顔がすごく近い'], r: 'noseTo', s: ['太近了，看得到你的鼻孔', '你要進來嗎？'], v: [.3, .4], a: ['come', 'stay'], cd: 60, n: '好大的臉' },
    move: { z: ['玻璃外面有東西在動', 'something is moving outside the glass', 'ガラスの外で何かが動いている'], r: 'track', s: ['那邊有東西在動', '是爆米花嗎？好大一聲'], v: [.25, 0], a: ['look', 'come'], cd: 50, n: '會動的影子' },
    color: { z: ['看到一大片{0}', 'it sees a big patch of {0}', '{0}がいっぱい見える'], r: 'track', s: ['好多{0}', '{0}的東西，塞得進臉頰嗎？', '原來{0}是這麼大的'], v: [.1, .05], a: ['look', 'come'], cd: 240, n: '一大片{0}' },
    name: { z: ['聽到主人叫牠的名字', 'its human called its name', '飼い主に名前を呼ばれた'], r: 'listen', s: ['在叫我！', '聽到了，我在這裡', '這兩個聲音，是我'], v: [.3, .4], a: ['come', 'come', 'look'], cd: 8, n: '自己的名字' },
    idle: { z: ['很久沒有事情發生，牠有點無聊', 'nothing has happened for a while and it is a little bored', 'しばらく何も起きなくて少し退屈'], r: '', s: ['木屑今天有點不一樣', '我剛剛想到一件事，忘了', '你在做什麼？我什麼都沒做'], v: [0, 0], a: ['dig', 'window', 'look', 'ball'], cd: 0, n: '' }
  };
  const COLORS = ['紅色', '綠色', '藍色', '黃色', '白色', '粉紅色', '橘色'];

  /* ---------- 牠會做的事。w＝給腦選的說法，go＝真的去做 ---------- */
  const ACT = {
    hide: { w: ['找地方躲起來', 'hides somewhere', 'どこかにかくれる'], go: p => p.peek() }, come: { w: ['跑到主人面前', 'runs up to its human', '飼い主のところへ走っていく'], go: p => p.approach(true) },
    bask: { w: ['去跑滾輪', 'runs in its wheel', '回し車で走る'], go: p => p.bask() }, dance: { w: ['在原地跳舞', 'dances on the spot', 'その場で踊る'], go: p => p.groove() },
    window: { w: ['去看窗外', 'looks out the window', '窓の外を見にいく'], go: p => p.watchWin() }, dig: { w: ['挖木屑', 'digs in the wood chips', 'おがくずをほる'], go: p => p.dig() },
    ball: { w: ['追著球玩', 'plays with the ball', 'ボールで遊ぶ'], go: p => p.ballPlay(2) }, sleep: { w: ['趴下來睡覺', 'curls up and sleeps', '丸くなって寝る'], go: p => p.sleep() },
    eat: { w: ['去找東西吃', 'looks for food', '食べ物をさがす'], go: p => p.forage() }, drink: { w: ['去喝水', 'drinks some water', '水を飲みにいく'], go: p => p.drink() },
    look: { w: ['抬頭東張西望', 'looks around', 'きょろきょろする'], go: p => p.look(3) }, stay: { w: ['安靜陪在旁邊', 'quietly stays close', 'そっとそばにいる'], go: p => p.nestle() }
  };
  const HABIT = { ...Object.fromEntries(Object.keys(ACT).map(k => [k, ACT[k].go])), wander: p => p.wander(), spread: p => p.spread() };
  const SHOW = {   // 示範：發生什麼 → 做什麼。順序固定，手機只要讀一次
    zh: ['一隻住在小木屋旁邊的小倉鼠。看看剛剛發生的事，寫下牠接下來會做什麼。\n\n', '剛剛：', '\n牠會：', '外面突然很大聲|hide|主人摸了牠的頭|come|天氣變冷了|sleep|精神很好，想動一動|bask|有人在放歌|dance|窗外有鳥飛過|window|很久沒有事情發生，牠有點無聊|dig|球滾過來了|ball|夜深了，屋裡很安靜|sleep|肚子咕嚕叫|eat|天氣很熱|drink|聽到奇怪的聲音|look|主人說他很難過|stay'],
    en: ['A small hamster lives in a cosy cage. Read what just happened, then write what the hamster does next.\n\n', 'Just now: ', '\nThe hamster', 'there was a sudden loud noise|hide|its human stroked its head|come|it got cold|sleep|it is full of energy|bask|someone is playing a song|dance|a bird flew past the window|window|nothing has happened for a while and it is a little bored|dig|the ball rolled over|ball|it is late at night and quiet|sleep|its tummy is rumbling|eat|it is very hot|drink|it heard a strange sound|look|its human said they are sad|stay'],
    ja: ['木の小屋に住む小さなハムスター。今起きたことを読んで、次に何をするか書く。\n\n', '今：', '\nハムスターは：', '急に大きな音がした|hide|飼い主が頭をなでた|come|寒くなってきた|sleep|元気いっぱいで動きたい|bask|誰かが歌を流している|dance|窓の外を鳥が飛んだ|window|しばらく何も起きなくて少し退屈|dig|ボールが転がってきた|ball|夜おそくて、とても静か|sleep|おなかがぐうと鳴った|eat|とても暑い|drink|変な音が聞こえた|look|飼い主が「悲しい」と言った|stay']
  };
  const at = a => a[LANG === 'en' ? 1 : LANG === 'ja' ? 2 : 0], S = LANGX => LANGX === 'en' ? ' ' : '';
  const heads = {}, memo = (k, f) => heads[LANG + k] || (heads[LANG + k] = f());
  const decideHead = () => memo('d', () => { const [h, a, b, x] = L3(SHOW), y = x.split('|'); let o = h; for (let i = 0; i < y.length; i += 2) o += a + y[i] + b + S(LANG) + at(ACT[y[i + 1]].w) + '\n\n'; return o; });

  /* ---------- 聽得懂：主人說的話，是想要牠做什麼？ ---------- */
  const DO = {
    sleep: ['去睡覺', 'sleep', '寝'], come: ['過來', 'come', '来'], spin: ['轉圈', 'spin', '回'], dance: ['跳舞', 'dance', '踊'], dig: ['挖木屑', 'dig', '掘'], bask: ['跑滾輪', 'run', '走'], hide: ['躲進木屋', 'hide', '隠'], eat: ['吃東西', 'eat', '食'],
    window: ['看窗外', 'look', '見'], belly: ['翻肚子', 'belly', '腹'], ball: ['玩球', 'ball', '球'], wave: ['揮手', 'wave', '振'], out: ['出門冒險', 'go', '出'], drink: ['喝水', 'drink', '飲'], none: ['沒有要牠做事', 'talk', '話']
  };
  const TELL = {
    zh: ['主人對倉鼠說話。看看主人想要牠做什麼。\n\n', '主人：', '\n想要牠：', '快點去睡=sleep|今天好累=none|我食咗飯喇=none|來我這邊=come|轉個圈嚟睇下=spin|去瞓喇=sleep|我明天要考試=none|郁下身嚟睇=dance|唔好瞓喇，埋我度=come|挖吓啲木屑啦=dig|去跑下轆=bask|晏晝食咗拉麵=none|匿埋佢=hide|你好可愛=none|開飯喇=eat|你餓不餓=none|睇下出面=window|反個肚嚟睇=belly|你做咩咁鍾意瞓=none|去玩個波=ball|靠近一點=come|打個招呼=wave|出去行下=out|跑個滾輪=bask|飲啖水先=drink|你叫什麼名字=none|過嚟啦BB=come|上去滾輪度跑=bask|畀個肚我睇=belly|老師好惡=none|揮下手仔=wave|跟住音樂搖=dance|返屋企匿埋=hide|今日同朋友行街=none|出面落緊雪呀，睇下=window|天氣好熱=none|玩個波啦=ball|出去玩啦=out|新年快樂=none|去冒險吧=out|嘴巴乾了就喝=drink|休息一下=sleep|打個圈=spin|同阿媽講聲早晨=wave|翻木屑=dig|搖下尾巴=dance|肚仔呢=belly|咁夜喇，瞓啦=sleep|行過嚟呢邊=come|食粒瓜子啦=eat|我沖咗杯咖啡=none'],
    en: ['The human talks to the hamster. What does the human want it to do?\n\n', 'Human: ', '\nWants it to: ', "go to bed=sleep|I'm so tired today=none|I had pizza for lunch=none|over here=come|do a twirl=spin|get some sleep=sleep|I have an exam tomorrow=none|show me your moves=dance|come sit with me=come|make a hole in the wood chips=dig|go run in your wheel=bask|are you hungry=none|go inside your home=hide|you are so cute=none|dinner time=eat|you sleep a lot=none|what's outside?=window|roll over=belly|it's so hot today=none|get the ball=ball|closer, closer=come|say hi=wave|go explore=out|hop on the wheel=bask|have some water=drink|what is your name=none|come to me=come|spin the wheel=bask|let me see that belly=belly|my teacher is mean=none|wave your hand=wave|move to the beat=dance|hide in your hut=hide|I went shopping=none|it's snowing, look=window|happy new year=none|catch the ball=ball|go outside and play=out|time for an adventure=out|you must be thirsty=drink|lie down and rest=sleep|spin spin spin=spin|say good morning to mom=wave|dig in the bedding=dig|wiggle wiggle=dance|flip over=belly|play in the wood chips=dig|fetch=ball|chase the ball=ball|I drank coffee=none"],
    ja: ['飼い主がハムスターに話しかける。何をしてほしいのか。\n\n', '飼い主：', '\nしてほしいこと：', 'もう寝なさい=sleep|今日は疲れた=none|お昼にラーメン食べた=none|おいで=come|くるくるして=spin|早く寝よう=sleep|明日テストなんだ=none|ダンス見せて=dance|そばにおいで=come|おがくずほってみて=dig|回し車で走っておいで=bask|おなかすいてる？=none|おうちに入って=hide|かわいいね=none|ごはんだよ=eat|よく寝るね=none|外を見てごらん=window|ごろんして=belly|今日は暑いね=none|ボールで遊ぼう=ball|もっと近くに=come|バイバイして=wave|お散歩いってらっしゃい=out|回し車まわして=bask|お水飲んで=drink|名前は？=none|ホイールで走って=bask|おなか出して=belly|先生がこわい=none|手をふってみて=wave|リズムにのって=dance|小屋に入って=hide|買い物してきた=none|雪がふってるよ、ほら=window|あけましておめでとう=none|ボール取っておいで=ball|外で遊んでおいで=out|映画がおもしろかった=none|冒険に行こう=out|のどかわいたでしょ=drink|横になって休んで=sleep|一周まわって=spin|ママにおはようして=wave|おがくずで遊んで=dig|しっぽふりふりして=dance|仰向けになって=belly|おがくず掘ってみよう=dig|キャッチして=ball|ねんねの時間だよ=sleep|探検しておいで=out|さっきパン食べた=none']
  };
  const tellHead = () => memo('t', () => { const [h, a, b, x] = L3(TELL); return h + x.split('|').map(q => { const i = q.lastIndexOf('='); return a + q.slice(0, i) + b + at(DO[q.slice(i + 1)]) + '\n'; }).join('\n') + '\n'; });
  /* 沒裝小腦袋時，只聽得懂很明白的話 */
  const CMD = {
    sleep: /^(快|去|乖|好|夠|夜).{0,4}(瞓|睡)|^(瞓覺|睡覺|睡吧|瞓啦)|go to (sleep|bed)|time (for|to) (bed|sleep)|^sleep|寝(て|なさい|よう)/i, come: /過嚟|过来|過來|埋嚟|來這|来这|come (here|over|to|closer)|over here|おいで|こっち(に|へ)?来/i, spin: /轉.{0,2}圈|转.{0,2}圈|打個圈|\bspin|twirl|turn around|くるっと|くるくる|回って/i, dance: /跳.{0,2}舞|\bdance|踊/i, dig: /挖|掘下|\bdig\b|ほって|掘って/i, bask: /滾輪|轆|滚轮|跑(個|个)?(圈|步)|\bwheel\b|\brun\b|回し車|ホイール|走って/i,
    hide: /匿|躲|\bhide\b|かくれ|隠れ/i, window: /(睇|看).{0,3}(窗|出面|外面)|look out|窓の外|外を見/i, belly: /(反|翻|露).{0,3}肚|belly|tummy|おなか(見|出)|ごろん/i, ball: /玩.{0,2}(波|球)|play.{0,6}ball|catch|fetch|ボール/i, wave: /揮.{0,2}手|招呼|say (hi|hello|bye)|\bwave\b|手をふ|挨拶/i, out: /出去(行|玩|探|冒)|冒險|冒险|adventure|go (out|explore)|冒険|お散歩/i, drink: /飲.{0,2}水|喝.{0,2}水|drink|水飲|水を飲/i, eat: /^(開飯|食飯|吃飯|食嘢)|dinner time|^eat|ごはんだよ/i
  };
  const quick = x => Object.keys(CMD).find(k => CMD[k].test(x)) || '';
  let maybe = '';
  const me = /(^|[^叫幫跟和同陪])[我]|\bI\b|\bI'|\bmy\b|\bme\b|私|僕|俺|わたし|ぼく/i;
  async function want(x) {
    const q = quick(x); maybe = ''; if (!rank) return q && !(me.test(x) && /[了咗喇過]$|\b(had|went|was|did)\b|た$/.test(x)) ? q : '';
    const [, a, b] = L3(TELL), ks = Object.keys(DO), r = await rank(tellHead(), ks.map(k => [a + x.slice(0, 60) + b.trimEnd(), S(LANG) + at(DO[k])]));
    const o = ks.map((k, i) => [r[i], k]).sort((m, n) => n[0] - m[0]), n = o.find(z => z[1] === 'none')[0]; const c = o.find(z => z[1] !== 'none'); if (Math.abs(c[0] - n) < .35 && !(q && c[1] === q)) maybe = c[1]; return o[0][1] === 'none' || o[0][0] - n < .35 ? (q && o[1][1] === q ? q : '') : o[0][1];
  }

  /* ---------- 記得：主人說過的事 ---------- */
  const NOTE = {
    zh: ['從主人的話裡，記下關於主人的一件事。沒有值得記的，就寫「沒有」。\n\n', '主人：', '\n記：', '我明天要考試，好緊張=明天要考試|你今天好可愛=沒有|我最鍾意食壽司=喜歡吃壽司|外面下雨了=沒有|今日返工俾老細鬧=上班被老闆罵|哈哈哈=沒有|下星期六係我生日=下星期六是生日|你叫什麼名字=沒有|我個頭好痛=頭很痛|快點去睡=沒有|我養了一隻狗叫豆豆=養了一隻狗叫豆豆|我同女朋友嗌交=和女朋友吵架|聖誕快樂=沒有|我考到車牌喇=考到車牌|你肚餓嗎=沒有|我下個月搬屋=下個月搬家|今日好凍=沒有|我阿爺過咗身=爺爺過世了|我鍾意聽Jazz=喜歡聽Jazz|你識講嘢㗎=沒有'],
    en: ['From what the human says, write down one fact about the human. If there is nothing to remember, write "nothing".\n\n', 'Human: ', '\nNote: ', "I have an exam tomorrow, so nervous=an exam tomorrow|you are so cute=nothing|I love sushi the most=loves sushi|it's raining=nothing|my boss yelled at me today=got yelled at by the boss|haha=nothing|my birthday is next Saturday=birthday next Saturday|what is your name=nothing|my head hurts=has a headache|go to sleep=nothing|I have a dog called Bean=has a dog called Bean|I had a fight with my girlfriend=had a fight with the girlfriend|merry christmas=nothing|I passed my driving test=passed the driving test|are you hungry=nothing|I'm moving house next month=moving house next month|it's cold today=nothing|my grandpa passed away=grandpa passed away|I like listening to jazz=likes jazz|you can talk=nothing"],
    ja: ['飼い主の言葉から、飼い主についてのことを一つメモする。なければ「なし」と書く。\n\n', '飼い主：', '\nメモ：', '明日テストなんだ、緊張する=明日テスト|かわいいね=なし|寿司がいちばん好き=寿司が好き|雨だね=なし|今日上司に怒られた=上司に怒られた|ははは=なし|来週の土曜日が誕生日なんだ=来週の土曜日が誕生日|名前は？=なし|頭が痛い=頭が痛い|早く寝なさい=なし|豆って名前の犬を飼ってる=豆という犬を飼っている|彼女とけんかした=彼女とけんか|メリークリスマス=なし|免許取れたよ=免許が取れた|おなかすいた？=なし|来月引っ越すんだ=来月引っ越し|今日は寒いね=なし|おじいちゃんが亡くなった=おじいちゃんが亡くなった|ジャズを聴くのが好き=ジャズが好き|しゃべれるの？=なし']
  };
  const noteHead = () => memo('n', () => { const [h, a, b, x] = L3(NOTE); return h + x.split('|').map(q => { const i = q.lastIndexOf('='); return a + q.slice(0, i) + b + q.slice(i + 1) + '\n'; }).join('\n') + '\n'; });
  /* 哪一類的事：決定牠什麼時候問、用什麼語氣問。難過的事一定用寫好的話，不讓小模型亂說 */
  const KIND = [
    ['sad', /分手|分咗手|分開|過世|過身|走了$|去世|離婚|失戀|嗌交|吵架|被.{0,6}(罵|鬧)|炒|失業|喊|哭|難過|傷心|孤單|broke up|passed away|died|divorce|fight with|yelled|fired|lonely|\bsad\b|cry|別れ|亡くな|離婚|けんか|怒られ|クビ|泣|悲し|寂し/i],
    ['sick', /痛|病|發燒|感冒|醫院|手術|睇醫生|看醫生|住院|失眠|\bsick|\bill\b|\bhurt|(head|tooth|stomach|back) ?ache|fever|hospital|surgery|doctor|insomnia|(not|n't) sleep|眠れな|熱がある|風邪|入院|手術|病院|痛い/i],
    ['test', /考試|測驗|見工|面試|面試|比賽|報告|簡報|表演|deadline|report|exam|\btest\b|interview|presentation|match|competition|テスト|試験|面接|発表|試合/i], ['good', /考到|合格|升職|加薪|畢業|贏|中獎|成功|passed|promot|graduat|\bwon\b|raise|受かった|合格|昇進|取れた|卒業|勝った/i],
    ['trip', /旅行|去日本|飛去|機票|搬家|搬屋|\b(visit|go to)\b|travel|trip|に行きたい|flight|moving|vacation|holiday|引っ越|旅行|飛行機/i], ['date', /生日|紀念日|婚禮|結婚|約會|birthday|anniversary|wedding|married|\bdate\b|誕生日|記念日|結婚|デート/i],
    ['pet', /養了|養咗|隻(貓|狗|兔)|(貓|狗|兔|鳥)叫|(cat|dog|rabbit|bird|hamster) (called|named)|has a (cat|dog)|飼って/i], ['fear', /怕|討厭|憎|hate|scared|afraid|嫌い|怖い|苦手/i], ['like', /喜歡|鍾意|中意|最愛|love|like|favou?rite|好き|大好き/i], ['work', /返工|上班|開會|加班|老闆|老細|工作|work|boss|office|overtime|仕事|会社|残業|上司/i]
  ], kindOf = x => KIND.find(k => k[1].test(x))?.[0] || 'talk';
  const ASK = {
    test: ['「{0}」，後來怎麼樣了？', '「{0}」結束了嗎？我數了很多瓜子等你'], work: ['「{0}」……今天有好一點嗎？', '「{0}」。過來，趴著講給我聽'], trip: ['「{0}」，箱子裡還有位子嗎？我很小', '「{0}」，那裡有瓜子嗎？'], sick: ['「{0}」，今天好一點了嗎？', '暖的棉花讓給你。我記得「{0}」'],
    sad: ['我記得「{0}」。今天，我就在這裡', '不用說話也可以。我記得'], like: ['我記得，你說「{0}」', '想到「{0}」，就想到你'], fear: ['「{0}」。來了的話，我擋在前面', '「{0}」，所以我把門口守好了'], pet: ['「{0}」。牠會想跟我玩嗎？', '我記得「{0}」。牠今天好嗎？'], date: ['「{0}」，我在木屑上做了記號', '「{0}」，開心嗎？'], good: ['「{0}」！我還在替你轉圈', '「{0}」，我跟木屑都說了'], talk: ['你說過「{0}」，我記得', '「{0}」……我想了一整晚']
  };
  /* 什麼時候問：明天的事，明天傍晚以後；喜歡的東西，過兩天突然想起來 */
  function due(x, k, now) {
    const d = new Date(now), eve = n => { const e = new Date(now); e.setDate(e.getDate() + n); e.setHours(17, 0, 0, 0); return +e; };
    if (/大後|大后/.test(x)) return eve(3); if (/後日|後天|后天|day after tomorrow|あさって/i.test(x)) return eve(2); if (/聽日|明天|明日|听日|tomorrow|あした/i.test(x)) return eve(1); if (/今晚|tonight|今夜/i.test(x)) return eve(1);
    const w = x.match(/(?:下星期|下週|下周|下禮拜|星期|禮拜|週|周|来週の?|今週の?)([一二三四五六日天月火水木金土])/) || x.match(/(sun|mon|tues?|wednes|thurs?|fri|satur)day/i);
    if (w) { const i = /[a-z]/i.test(w[1]) ? ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(w[1].slice(0, 3).toLowerCase()) : { 日: 0, 天: 0, 一: 1, 月: 1, 二: 2, 火: 2, 三: 3, 水: 3, 四: 4, 木: 4, 五: 5, 金: 5, 六: 6, 土: 6 }[w[1]]; return eve(((i - d.getDay() + 7) % 7 || 7) + (/下|next|来週/i.test(x) && (i - d.getDay() + 7) % 7 && i > d.getDay() ? 7 : 0)); }
    if (/下星期|下週|下周|下禮拜|next week|来週/i.test(x)) return eve(8); if (/下個月|下月|next month|来月/i.test(x)) return eve(20); return now + (k === 'sad' || k === 'sick' || k === 'work' ? 14 : k === 'good' ? 16 : k === 'like' || k === 'pet' || k === 'fear' ? 44 : 20) * 36e5;
  }
  const NIL = /^(沒有|没有|無|nothing|none|なし|ない)/i, zh = /[\u4e00-\u9fff\u3040-\u30ff]/, bits = x => { const s = new Set(); if (LANG === 'en') (x.toLowerCase().match(/[a-z]{3,}/g) || []).forEach(w => s.add(w.slice(0, 5))); else for (const c of x) if (/[\u4e00-\u9fff\u30a0-\u30ffA-Za-z]/.test(c)) s.add(c); return s; }, share = (a, b) => { const A = bits(a), B = bits(b); let n = 0; for (const c of A) if (B.has(c)) n++; return A.size ? n / A.size : 0; };
  const secret = x => /\d{5,}|密碼|密码|password|\bpin\b|パスワード|暗証|身份證|信用卡|credit card/i.test(x);   // 號碼、密碼這種事，不記
  const WHO = /爸|媽|妈|爺|嫲|婆|哥|姐|妹|弟|細佬|家姐|阿妹|老公|老婆|男朋友|女朋友|男友|女友|仔|囡|兒子|女兒|朋友|同事|老師|老闆|老細|貓|狗|兔|父|母|兄|姉|娘|息子|夫|妻|彼氏|彼女|友達|上司|猫|犬|dad|father|mom|mum|mother|brother|sister|son\b|daughter|friend|husband|wife|boss|teacher|grand|cat\b|dog\b/gi;
  const same = (a, b) => (a.match(WHO) || []).length <= (b.match(WHO) || []).length;
  const WHEN = LANGX => LANGX === 'en' ? /\s*\b(today|tonight|tomorrow|(on |next |this )(week|month|(mon|tues|wednes|thurs|fri|satur|sun)day))\b/i : LANGX === 'ja' ? /^(今日|今夜|明日|あした|昨日|来月|来週の?.曜?日?|来週)(は|に|の|から)?、?/ : /^(今日|今天|今晚|聽日|明天|明日|後日|後天|琴日|尋日|昨天|下個月|下星期[一二三四五六日天]?|下週[一二三四五六日]?|下周[一二三四五六日]?)/;
  const bare = n => { const x = n.replace(WHEN(LANG), '').replace(/^(我|是|係)(?=.{2})/, '').trim(); return x.length < (LANG === 'en' ? 5 : 2) || /^(生日|誕生日|birthday)$/i.test(x) && false ? n : x; };
  /* 記一件事。typed：主人打字或叫牠名字才算「跟牠說」，旁邊聽到的話不記 */
  async function note(x, s) {
    x = x.trim(); if (x.length < (LANG === 'en' ? 8 : 4) || secret(x) || /[?？]$/.test(x)) return null; const S1 = soul(s), k0 = kindOf(x); let n = '';
    if (gen) try { const [, a, b] = L3(NOTE), r = (await gen(noteHead(), a + x.slice(0, 90) + b.trimEnd() + S(LANG), { max: 26, temp: .1, bg: 1 })).split('\n')[0].trim().replace(/[。.「」"]+/g, ''); if (NIL.test(r) || !r) { if (k0 === 'talk' || k0 === 'work' || !me.test(x)) return null; } else { const w = LANG === 'zh' ? trad(r) : r; if (w.length <= (LANG === 'en' ? 60 : 22) && share(w, trad2(x)) >= .34 && same(trad2(x), w) && !(w.match(/\d+/g) || []).some(d => !x.includes(d))) n = w; } } catch (e) { }
    if (!n) { if (k0 === 'talk' || !(me.test(x) || k0 !== 'like')) return null; n = x.replace(/^(我|I |I'm |私は|僕は)/i, '').replace(/[。.!！]+$/, '').slice(0, LANG === 'en' ? 60 : 22); if (LANG === 'en') n = n.replace(/\bmy\b/gi, 'your'); }
    const k = kindOf(n) !== 'talk' ? kindOf(n) : k0; if (k === 'talk' && (!me.test(x) || n.length < (LANG === 'en' ? 9 : 4))) return null; n = trad2(bare(n)); const now = Date.now(), old = S1.mem.find(m => share(m.x, n) > .8 && share(n, m.x) > .8); if (old) { old.t = now; old.due = due(x, k, now); old.n = 0; return old; }
    const m = { t: now, x: n, k, l: LANG, due: due(x, k, now), n: 0 }; S1.mem.unshift(m); if (S1.mem.length > 24) S1.mem.length = 24; return m;
  }
  const trad2 = x => LANG === 'zh' && typeof trad === 'function' ? trad(x) : x;
  /* 該問了嗎？一次只問一件，問過兩次就收在心裡 */
  function recall(s, now = Date.now()) { const S1 = soul(s), a = S1.mem.filter(m => m.l === LANG && m.due <= now && m.n < (['like', 'pet', 'fear'].includes(m.k) ? 2 : 1)).sort((x, y) => (y.k !== 'like' && y.k !== 'fear') - (x.k !== 'like' && x.k !== 'fear') || x.due - y.due)[0]; return a || null; }
  function askLine(m) { const L = ASK[m.k] || ASK.talk; m.n++; m.due = Date.now() + 5 * DAY; return t(L[(m.t / 1000 | 0) % L.length], m.x); }

  /* ---------- 心情：警覺（-1 放鬆 … 1 緊張）和安心（-1 寂寞 … 1 暖暖的），會慢慢退回去 ---------- */
  function soul(s) { const o = s.soul || (s.soul = {}); o.mem ||= []; o.day ||= []; o.h ||= Array(24).fill(0); o.v ||= [0, 0]; return o; }
  const pull = (v, d) => [clamp(v[0] + d[0], -1, 1), clamp(v[1] + d[1], -1, 1)];
  function word(s) { const [a, w] = soul(s).v; return a > .55 ? w < -.1 ? '有點緊張' : '好興奮' : w < -.3 ? '有點想你' : w > .55 ? a < -.15 ? '暖暖的，很安心' : '很開心你在' : a < -.45 ? '懶洋洋的' : a > .28 ? '有點好奇' : ''; }
  /* 心情會改變牠平常選的事 */
  function bias(s, k) { const [a, w] = soul(s).v; return ({ peek: 1 + Math.max(0, a) * 1.6 - Math.min(0, w), sleep: 1 - a * .8, bask: 1 - a * .5, wander: 1 + a * .4, look: 1 + Math.max(0, a), approach: 1 + Math.abs(w) * .8, glass: 1 + Math.abs(w), ballPlay: 1 + Math.max(0, a) * .5 + w * .3, watchWin: 1 - Math.min(0, w) * 1.2, sulk: 1 - w })[k] ?? 1; }

  /* ---------- 作息：記得你平常幾點來 ---------- */
  function seen(s) { const o = soul(s), h = new Date().getHours(); o.h[h] = Math.min(60, o.h[h] + 1); const d = TRIP.key(Date.now()); if (o.hd !== d) { o.hd = d; o.days = (o.days || 0) + 1; o.first = new Date().getHours() + new Date().getMinutes() / 60; o.h = o.h.map(x => +(x * .86).toFixed(2)); } }
  /* 最常來的那個鐘頭；還不熟就是 -1 */
  function usual(s) { const o = soul(s); if ((o.days || 0) < 4) return -1; let b = -1, v = 6; o.h.forEach((x, i) => { const y = x + (o.h[(i + 23) % 24] + o.h[(i + 1) % 24]) * .5; if (y > v) { v = y; b = i; } }); return b; }
  function hello(s) { const u = usual(s), h = new Date().getHours(); if (h < 5 && (u > 5 || u < 0)) return pick(['這麼晚，你還醒著？那我也醒著', '夜裡只有我們兩個']); if (u < 0) return ''; const d = ((h - u + 36) % 24) - 12; return Math.abs(d) < 1 ? pick(['你都這個時候來，我記住了', '時間剛好，我正在門口']) : d >= 3 && d <= 8 ? pick(['今天比較晚。我有幫你看門', '我等到腳都麻了，四隻']) : d <= -3 && d >= -8 ? pick(['今天好早，我還在數瓜子', '咦，還沒到你來的時間']) : ''; }

  /* ---------- 夢：把一天的碎片混在一起 ---------- */
  const DREAM = ['{0}裡面，住著{1}', '跟著{0}一直走，走到{1}那裡', '{0}在唱歌，{1}在打拍子', '我把{0}借給{1}，牠一直沒有還', '{0}變得好小，{1}變得好大', '你坐在{0}上面，跟{1}一起等我', '{0}追著{1}跑，我在後面幫忙加油', '下了一場{0}的雨，{1}撐著傘來接我'];
  function bitsOf(s) {
    const a = [], now = Date.now(); for (const p of (s.album?.[0]?.ph || []).slice(-6)) { if (CAM.FRIEND[p.e]) a.push([CAM.FRIEND[p.e].n, p]); else if (CAM.PLACE[p.p]) a.push([CAM.PLACE[p.p].n, p, 1]); }
    for (const e of soul(s).day) if (now - e.t < 1.3 * DAY && EV[e.k]?.n) a.push([[EV[e.k].n, e.c].filter(Boolean)]); for (const m of soul(s).mem) if (m.l === LANG && now - m.t < 2 * DAY && !['sad', 'sick'].includes(m.k)) a.push([['「{0}」', m.x]]);
    a.push(['爆米花', null, 1], ['你的手'], ['一顆很大的球']); const u = new Set(); return a.filter(x => !u.has(String(x[0])) && u.add(String(x[0])));
  }
  const tell = ([x, , pl]) => { const y = Array.isArray(x) ? t(...x) : t(x); return LANG === 'en' && pl ? 'the ' + y[0].toLowerCase() + y.slice(1) : y; }, cap9 = x => LANG === 'en' ? x[0].toUpperCase() + x.slice(1) : x;
  async function dream(s) {
    const a = bitsOf(s), c = []; if (a.length < 2) return null; const fresh = Math.max(2, a.length - 3);
    for (let i = 0; i < 24 && c.length < 6; i++) { const x = a[Math.random() * (Math.random() < .8 ? fresh : a.length) | 0], y = a[Math.random() * a.length | 0], f = pick(DREAM); if (x !== y && !c.some(z => z.f === f)) c.push({ f, x, y, say: cap9(t(f, tell(x), tell(y))) }); }
    let b = c[0]; if (rank && able()) try { const h = memo('m', () => at(['小倉鼠昨晚的夢：', "The little hamster's dream last night:", '小さなハムスターが昨日見た夢：'])), r = await rank(h, c.map(q => [S(LANG) || '\n', q.say]), { bg: 1 }); let v = -1e9; c.forEach((q, i) => { const z = r[i] / q.say.length; if (z > v && r[i] > -1e8) { v = z; b = q; } }); } catch (e) { }
    const ph = b.x[1] || b.y[1]; return { say: b.say, n: tell(b.x), ph: ph ? { t: ph.t, p: ph.p, e: ph.e, g: ph.g, c: ph.c } : null };
  }

  /* 夜晚算在隔天早上那一天。白天發生的事越多，越晚決定 */
  const nightKey = () => TRIP.key(Date.now() + 9 * 36e5);
  async function night(s, again) {
    const o = soul(s), k = nightKey(); if (o.dream && o.dream.k === k && o.dream.l === LANG && !again) return o.dream; const d = await dream(s); if (!d) return null; return o.dream = { k, t: Date.now(), x: d.say, n: d.n, ph: d.ph, l: LANG };
  }

  /* ---------- 一件事進來 ---------- */
  const lastAt = {}, recent = []; let plan = null, busy = false, quiet = 0, nextIdle = 150, used = '', dreamt = 0;
  const HANDS = new Set(['shed', 'petting', 'hatch', 'sneak', 'innocent', 'reunion', 'met', 'dressed', 'talk', 'ask', 'hunt', 'retire', 'out', 'startle', 'hello']);   // 這些時候不打斷
  const free = () => hk && !hk.pet.away && !hk.pet.hid && hk.mode === 'watch' && !hk.st.egg?.main;
  const line = (k, c) => { const p = EV[k].s; let x; do x = pick(p); while (x === used && p.length > 1); used = x; return c ? t(x, t(c)) : t(x); };
  function on(k, c, o = {}) {
    const e = EV[k]; if (!e || !hk) return false; const now = Date.now(); if (now - (lastAt[k] || 0) < e.cd * 1000 && !o.force) return false; lastAt[k] = now; quiet = 0; const st = hk.st, p = hk.pet, S1 = soul(st);
    S1.v = pull(S1.v, e.v); if (k !== 'idle' && k !== 'name') { const w = S1.day.find(x => x.k === k); const old = w ? now - w.t : 1e12; if (w) { S1.day.splice(S1.day.indexOf(w), 1); w.t = now; w.n = (w.n || 1) + 1; if (c) w.c = c; } S1.day.unshift(w || { k, t: now, ...(c ? { c } : {}) }); if (old > 72e6) { if (e.n) hk.pet.log('心裡留下了{0}。', c ? [e.n, c] : e.n); } if (S1.day.length > 14) S1.day.length = 14; }
    if (!free()) return true; const say = o.say || at(e.z).replace('{0}', c ? t(c) : ''); recent.unshift({ t: now, z: say }); recent.length = Math.min(recent.length, 3);
    if (HANDS.has(p.act)) { if (p.act !== 'hunt' && p.act !== 'shed') hk.murmur(line(k, c), 3.4); return true; }
    if (p.asleep) { if (Math.abs(e.v[0]) < .3 && k !== 'name') { p.T.wag = .3; setTimeout(() => { p.T.wag = 0; }, 900); return true; } p.run('stir', p.stir()); }   // 小事只會讓牠動一下尾巴
    else if (e.r && p[e.r]) p.run('sense', p.inCave && !['groove', 'noseTo'].includes(e.r) ? p.inside() : p[e.r](o));
    if (['flinch', 'dizzy', 'widen', 'squint'].includes(e.r)) for (const m of hk.mates()) if (!m.away && !m.hid && !m.asleep && !HANDS.has(m.act)) m.run('sense', m.inCave ? m.inside() : m[e.r](o));
    setTimeout(() => { if (free()) hk.murmur(line(k, c), 4.2); }, o.wait ?? 420); think(k, c, say, o); return true;
  }
  /* 想一想，接下來要做什麼：把每個動作接在「剛剛發生的事」後面，看哪個最順 */
  async function think(k, c, say, o = {}) {
    if (busy) return; busy = true; const e = EV[k], p = hk.pet, t0 = Date.now(); let a = '', brain = false; if (rank && able() && !p.bub) p.bubble('dots', 6);
    try {
      if (rank && able()) {
        const [, q, b] = L3(SHOW), z = recent.filter((r, i) => !i || Date.now() - r.t < 15e3).slice(0, 2).map(r => r.z).reverse().join(LANG === 'en' ? ', and then ' : '，') || say, ks = Object.keys(ACT), r = await rank(decideHead(), ks.map(x => [q + z + b, S(LANG) + at(ACT[x].w)]), { bg: 1 });
        const N = NATURE[hk.st.nature]?.w || {}, W = { hide: N.peek, come: N.approach, bask: N.bask, window: N.watchWin, dig: N.dig, ball: N.ballPlay, look: N.look }, own = x => e.a.filter(y => y === x || (y === 'wander' && x === 'look') || (y === 'spread' && x === 'drink')).length, l = ks.map((x, i) => [r[i] + own(x) * 1.5 + Math.log(W[x] || 1) * .7 - (p.recent['s_' + x] && p.t - p.recent['s_' + x] < 60 ? 1.6 : 0) - (x === 'sleep' && hk.st.energy > 88 ? 1.5 : 0), x]).sort((m, n) => n[0] - m[0]).slice(0, 3); let v = Math.random() * l.reduce((m, x) => m + Math.exp((x[0] - l[0][0]) * 1.3), 0); a = l.find(x => (v -= Math.exp((x[0] - l[0][0]) * 1.3)) <= 0)?.[1] || l[0][1]; brain = true;
      }
    } catch (x) { } a ||= pick(e.a); busy = false; if (!free()) return; plan = { a, t: Date.now(), k, brain }; log.unshift({ k, say, a, brain, ms: Date.now() - t0 }); log.length = Math.min(log.length, 20); if (FACE[a]) p.bubble(FACE[a], 1.7); else if (p.bub?.i === 'dots') p.bub = null;   // 想到了：先把想做的事冒出來，再去做
    if (!['sense', 'stir'].includes(p.act) && !HANDS.has(p.act) && !p.asleep) start();
  }
  const log = [], FACE = { hide: 'cave', come: 'heart', bask: 'wheel', dance: 'note', window: 'moon', dig: 'dig', ball: 'ball', sleep: 'zz', eat: 'cricket', drink: 'drop', look: 'what', stay: 'heart' };
  function start() { const p = hk.pet, x = plan; plan = null; if (!x || Date.now() - x.t > 2e4) return false; const g = HABIT[x.a]; if (!g) return false; p.recent['s_' + x.a] = p.t; p.run('soul', g(p)); return true; }
  /* brain.js 要決定下一個動作時，先問這裡 */
  const next = () => plan && free() ? start() : false;

  /* 每一刻：心情慢慢退、無聊時自己想事情、睡著時做夢 */
  let habit = 0;
  function step(dt) {
    if (!hk) return; const st = hk.st, S1 = soul(st), q = Math.exp(-dt / 240); S1.v = S1.v.map(x => Math.abs(x) < .004 ? 0 : x * q); if ((habit += dt) > 60) { habit = 0; seen(st); const h = new Date().getHours(), d = S1.dream; if ((h >= 15 || h < 5) && !(d && d.k === nightKey() && (d.told || Date.now() - d.t < 54e5))) night(st, 1).catch(() => { }); }
    if (!free()) return; const p = hk.pet; quiet += dt;
    if (p.asleep) { if (!dreamt && hk.nap() > 9) { dreamt = 1; dream(st).then(d => { if (d && hk.pet.asleep) hk.dream(d); }).catch(() => { }); } } else dreamt = 0;
    if (quiet > nextIdle && !p.asleep && !HANDS.has(p.act)) { quiet = 0; nextIdle = rnd(150, 300); ponder(); }
  }
  let lastQ = 0;
  /* 自己開口問主人一件事 */
  async function quiz(force) {
    if (!free() || !force && Date.now() - lastQ < 5 * 6e4) return false; const p = hk.pet, st = hk.st; if (p.asleep || !force && HANDS.has(p.act)) return false; const last = lastQ; lastQ = Date.now(); const R = !force && REACH.turn(st); if (R) { quiet = 0; hk.reach(R); return true; } if (rank && able()) p.bubble('dots', 5);
    const just = recent[0] && Date.now() - recent[0].t < 9e5 ? recent[0].z : at(EV.idle.z), q = await ASKS.choose(st, hk.hour(), hk.sky(), rank && able() ? rank : null, just); if (p.bub?.i === 'dots') p.bub = null; if (!q || !free() || p.asleep || !force && HANDS.has(p.act)) { lastQ = last; return false; } ASKS.box(st).askd[q.k] = Date.now(); quiet = 0; hk.quiz(q); return true;
  }
  function ponder() {
    if (Math.random() < .5 && Date.now() - lastQ > 5 * 6e4) return void quiz(); const w = Math.random() < .25 && ASKS.later(hk.st); if (w) { const p = hk.pet; p.run('soul', p.nestle(5)); return void setTimeout(() => { if (free()) hk.murmur(w.say, 6, () => hk.talk()); }, 1200); }
    const st = hk.st, m = Math.random() < .5 && !hk.asked ? recall(st) : null; if (m) return remember(m); const h = hk.hour(), low = st.food < 32, night = h > 22 || h < 5;
    on('idle', '', { force: 1, say: low ? at(['肚子咕嚕叫，牠有點餓', 'its tummy is rumbling and it is a little hungry', 'おなかが鳴って少しおなかがすいた']) : night ? at(['夜深了，外面很安靜', 'it is late at night and quiet outside', '夜おそくて外は静か']) : undefined });
  }
  function remember(m) { if (!free()) return false; hk.asked = true; const p = hk.pet, l = askLine(m); if (p.asleep || HANDS.has(p.act)) return false; p.run('soul', p.nestle(7)); setTimeout(() => { if (free()) hk.murmur(l, 7.5, () => hk.talk()); }, 1500); return true; }

  /* 真的很難受的話：不開玩笑，不記錄，請他也去找一個人說 */
  const care = x => /想死|自殺|自杀|唔想(生存|活)|不想活|活不下去|kill myself|suicid|want to die|end my life|死にたい|自殺|消えたい/i.test(x) ? t('我在這裡，哪裡都不去。今天也跟一個你信得過的人說說話，好嗎？') : '';
  /* ---------- 主人說話。o.typed：打字；o.call：叫了名字；都不是＝旁邊聽到的 ---------- */
  const OK = { sleep: ['那我先睡，你也早點'], come: ['來了來了'], spin: ['轉一圈，世界還在'], dance: ['看我的'], dig: ['下面可能有寶物'], bask: ['去跑幾圈，把自己跑暖'], hide: ['數到十再來找我'], eat: ['有吃的？在哪裡'], window: ['我去看看外面還在不在'], belly: ['只給你看喔'], ball: ['球，我來了'], wave: ['嗨，看得到我的手嗎'], out: ['那我出去一下下'], drink: ['咕嚕咕嚕'] };
  const NAY = { tsun: '不要。……好啦，一次', lazy: '等一下……好，現在', imp: '先數到三，再聽你的' };
  function obey(k, s) { return NAY[s.nature] && Math.random() < .5 ? t(NAY[s.nature]) : t(pick(OK[k])); }
  const MOVE = { sleep: p => p.sleep(), come: p => p.approach(true), spin: p => p.trick('spin'), dance: p => p.trick('dance'), dig: p => p.dig(), bask: p => p.bask(), hide: p => p.peek(), eat: p => p.forage(), window: p => p.watchWin(), belly: p => p.belly(), ball: p => p.ballPlay(2), wave: p => p.trick('wave'), drink: p => p.drink() };
  const named = x => { const n = t(hk.st.name); return n.length > 1 && x.toLowerCase().includes(n.toLowerCase()); };
  /* 耳朵聽到一句話（手機離線辨識出來的字） */
  async function heard(x) {
    x = x.trim(); if (!x || !free()) return; const call = named(x), n = t(hk.st.name), y = call ? x.replace(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), '').replace(/^[\s,，、。!！]+/, '').trim() : x;
    if (call && y.length < 2) return on('name', '', { force: 1 }); if (call) return hk.reply(y);
    on('voice', '', { say: at(['主人說「{0}」', 'its human said "{0}"', '飼い主が「{0}」と言った']).replace('{0}', y.slice(0, 40)), force: Date.now() - (lastAt.voice || 0) > 15e3 });
  }
  /* 小工具要說的話：昨晚的夢、剛剛的感覺。主人說過的事要同意了才會放上主畫面 */
  function widget(s) { const o = soul(s), a = [], now = Date.now(), d = o.dream; if (d && d.l === LANG) { const m = new Date(d.k + 'T07:30:00').getTime(); if (m > now) a.push([m - 9.5 * 36e5, m, 'dream', d.n || '']); } const e = o.day[0]; if (e && now - e.t < 2 * 36e5 && EV[e.k]) a.push([e.t, e.t + 2 * 36e5, 'feel', e.k === 'color' ? t(EV.color.s[0], t(e.c || COLORS[0])) : t(EV[e.k].s[(e.t / 6e4 | 0) % EV[e.k].s.length])]); if (o.out) for (const m of o.mem.filter(m => m.l === LANG && m.n < 1 && !['sad', 'sick'].includes(m.k)).slice(0, 2)) a.push([m.due, m.due + DAY, 'ask', t('想問你「{0}」', m.x)]); return { say: a, usual: usual(s), quiz: ASKS.ahead(s) }; }
  return { quiz, get maybe() { return maybe; }, get rank() { return rank && able() ? rank : null; }, on, step, next, heard, want, note, recall, remember, askLine, dream, night, soul, word, bias, hello, usual, seen, widget, care, obey, MOVE, EV, ACT, COLORS, DREAM, KIND, ASK, OK, NAY, decideHead, tellHead, noteHead, due, kindOf, log, init: h => { hk = h; }, wire: (r, g, a) => { rank = r; gen = g; if (a) able = a; }, get smart() { return !!rank; }, reset() { plan = null; quiet = 0; } };
})();

/* ---------- 身體：每種感覺一段小動作 ---------- */
{
  const G = {
    *flinch() { this.T.H = 7.5; this.T.lid = 0; this.hopUp(50); this.sfx('miss'); this.bubble('bang', .8); this.iris = 1; yield* this.wait(.35); this.T.H = 9; this.T.hy = pick([-.6, .6]); yield* this.wait(.6); this.T.hy *= -1; yield* this.wait(.7); this.T.hy = 0; this.T.H = 12; yield* this.wait(.4); },
    *listen() { this.T.H = 15; this.T.hp = .36; this.T.hv = .4; this.T.hr = .38; this.bubble('what', 1.1); yield* this.wait(.9); this.T.hr = -.3; yield* this.wait(.9); this.T.hr = 0; yield* this.wait(.4); },
    *widen() { this.iris = 1.4; this.T.H = 14; this.T.hp = .3; yield* this.wait(.7); this.T.hy = .5; yield* this.wait(.8); this.T.hy = -.5; yield* this.wait(.8); this.T.hy = 0; yield* this.wait(.4); },
    *squint() { this.iris = -1.4; this.lidLock = true; this.T.lid = .85; this.T.hp = -.12; yield* this.wait(.9); this.T.lid = .5; yield* this.wait(.7); this.lidLock = false; this.T.lid = 0; this.T.hp = .15; yield* this.wait(.5); },
    *dizzy() { this.T.H = 7.5; this.T.sprawl = .7; this.w.leafHit = 1; this.sfx('miss'); this.bubble('bang', .9); for (let i = 0; i < 4; i++) this.w.puff('dust', this.x + rnd(-40, 40), groundLine(this.z) - rnd(2, 14), { vx: rnd(-20, 20), vy: rnd(-24, -8), g: 80, life: .8 }); this.ball.vy = 90; this.ball.v += rnd(-60, 60); yield* this.wait(1.7, (q, t) => { this.T.hr = Math.sin(t * 13) * .3 * (1 - q); this.T.gx = Math.sin(t * 9); }); this.T.hr = 0; this.lidLock = true; this.T.lid = .6; yield* this.wait(.8); this.lidLock = false; this.T.lid = 0; this.T.sprawl = 0; this.T.H = 12; yield* this.wait(.3); },
    *brace() { let calm = 0; for (let t = 0; t < 9 && calm < .7; t += this.dt) { const v = this.lean || 0; calm = Math.abs(v) < .22 ? calm + this.dt : 0; this.T.sprawl = .75; this.T.H = 9; this.T.hr = clamp(-v * .7, -.5, .5); this.T.hv = .25; yield; } this.T.sprawl = 0; this.T.hr = 0; this.T.H = 13; yield* this.wait(.4); },
    *rise() { this.T.H = 9; this.T.sprawl = .5; this.T.hp = .4; yield* this.wait(.7); this.T.H = 15; this.T.sprawl = 0; this.T.hv = .3; yield* this.wait(.9); },
    *sway() { this.T.sprawl = .55; this.T.H = 10; const w = Math.PI * (this.pace || 1.8); yield* this.wait(7, (q, t) => { this.T.hr = Math.sin(t * w) * .2; this.T.H = 10 + Math.abs(Math.sin(t * w)) * 1.6; this.T.lid = Math.sin(t * .7) > .5 ? .5 : .1; }); this.T.sprawl = 0; this.T.hr = 0; },
    *spread() { this.T.sprawl = 1; this.T.H = 8; this.T.hp = -.1; this.T.jaw = .28; this.lidLock = true; this.T.lid = .5; yield* this.wait(5); this.lidLock = false; this.T.jaw = 0; this.T.lid = 0; yield* this.lick(1); },
    *meetEyes() { this.T.h = Math.PI / 2; this.T.hv = .1; this.T.hp = .28; this.T.H = 14; this.T.wag = .3; this.lidLock = true; yield* this.wait(.8); this.T.lid = 1; this.T.joy = 1; yield* this.wait(.7); this.T.lid = 0; this.T.joy = .2; this.lidLock = false; yield* this.wait(.9); this.T.wag = 0; },
    *noseTo() { yield* this.go(this.front(), 45, 46); this.T.h = Math.PI / 2; Object.assign(this.T, { hv: 0, hp: .22, tilt: .2, zoom: 1.95 }); yield* this.wait(.9); yield* this.lick(1); this.T.hr = .3; yield* this.wait(1.5); this.T.hr = 0; this.T.zoom = 1; this.T.tilt = .36; yield* this.wait(.5); },
    *track() { this.focus = true; this.T.H = 14; this.T.hp = .3; this.T.hv = .4; yield* this.wait(2.2, () => { this.T.hy = clamp((this.eyeTo?.x ?? 0) * .7, -.7, .7); }); this.focus = false; this.T.hy = 0; },
    *inside() { this.T.lid = .1; this.T.H = 11; this.bubble('bang', .8); yield* this.wait(.5); this.T.hy = .5; yield* this.wait(.7); this.T.hy = -.5; yield* this.wait(.7); this.T.hy = 0; this.T.lid = 0; yield* this.wait(.4); },
    *stir() { this.T.lid = .45; this.lidLock = true; yield* this.wait(.7); this.T.lid = 0; this.lidLock = false; yield* this.wake(); },
    /* 跟著真的節拍：耳朵量到的速度 */
    *groove() { yield* this.go(this.front(), 40, 40); this.T.h = Math.PI / 2; this.T.hv = .1; const P = 60 / clamp(this.bpm || 104, 70, 170); let n = 0; yield* this.wait(11, (q, t) => { const b = t / P; this.T.H = 11 + Math.abs(Math.sin(b * Math.PI)) * 5; this.T.hr = (Math.floor(b) % 2 ? 1 : -1) * .26; this.T.wag = .45; this.T.joy = .8; this.T.tailLift = .3; if (b > n) { n += 2; this.fx('note', { dx: rnd(-22, 22) }); } }); Object.assign(this.T, { wag: 0, hr: 0, joy: 0, H: 13, tailLift: 0 }); this.s.mood = clamp(this.s.mood + 3, 0, 100); yield* this.wait(.5); },
    /* 不說話，趴在你旁邊 */
    *nestle(sec = 9) { yield* this.go(this.front(), 45, 30); this.T.h = Math.PI / 2 - .25; Object.assign(this.T, { hv: .1, hp: .3, H: 8.5, sprawl: .8, zoom: 1.25 }); yield* this.wait(.8); yield* this.wait(sec, (q, t) => { this.T.hr = Math.sin(t * .6) * .12; this.T.lid = Math.sin(t * .45) > .75 ? .7 : 0; this.T.wag = Math.sin(t * .8) > .7 ? .25 : 0; }); this.fx('heart', { s: .8 }); Object.assign(this.T, { zoom: 1, sprawl: 0, H: 13, hr: 0, wag: 0, lid: 0 }); yield* this.wait(.5); },
    *forage() { if (this.bugs.some(g => !g.dead)) return yield* this.hunt(this.bugs.find(g => !g.dead)); yield* this.go(clamp(this.x + pick([-1, 1]) * rnd(60, 110), 60, 420), 40, 26); this.T.hp = -.4; this.T.H = 10; yield* this.lick(3, 1); this.T.hp = .1; if (this.s.food < 62) { yield* this.approach(true); } else { this.bubble('cricket', 2.4); yield* this.look(2); } }
  };
  for (const k in G) Object.defineProperty(Pet.prototype, k, { value: G[k], writable: true, configurable: true });
}
