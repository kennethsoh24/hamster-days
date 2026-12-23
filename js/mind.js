/* mind.js — 牠怎麼想、怎麼說。全部在這台裝置上，沒有一個字會送上網。
   裝了「小腦袋」（開源小模型 Qwen3.5-0.8B，手機自己算）就由它說；沒裝、或它說得不像話，就用手寫的對白。
   模型只負責說話，畫面和動作永遠由遊戲自己決定，所以風格不會跑掉。 */
'use strict';
const MIND = (() => {
  let gen = null;   // (prefix, tail, { max, temp, onText }) => Promise<string>，由 phone.js 或測試接上
  const chat = [];
  /* 聽得懂的事：[關鍵字, 動作]。中英日一起比對，打廣東話也可以 */
  const HEAR = {
    joy: [/升職|加薪|加人工|考到|合格|及格|贏|成功|中獎|畢業|開心|高興|promot|passed|\bwon\b|happy|graduat|昇進|受かった|勝った|嬉しい|うれしい/i, 'dance'],
    tired: [/累|攰|辛苦|唔開心|不開心|唔高興|不高興|難過|傷心|壓力|好煩|想喊|想哭|孤單|頭痛|唔舒服|不舒服|生病|tired|\bsad\b|upset|stress|lonely|sick|exhaust|\bhard\b|long day|rough day|疲れ|つかれ|つらい|悲し|しんどい|寂し|さみし/i, 'approach'],
    night: [/晚安|早抖|早唞|瞓覺|睡了|去睡|good ?night|おやすみ/i, 'yawn'], back: [/返嚟|回來了|回嚟|我回家|到家|i'?m (home|back)|ただいま/i, 'approach'], bye: [/拜拜|再見|出門|返工|返學|上班|上學|走先|走了|\bbye\b|see you|いってきます|行ってくる|またね/i, 'window'],
    xmas: [/聖誕|圣诞|平安夜|xmas|christmas|santa|禮物|礼物|gift|present|クリスマス|プレゼント|サンタ/i, 'spinning'], hat: [/帽|件衫|衣服|衫|戴|打扮|\bhats?\b|clothes|outfit|wear|dress|服|かぶ|着て/i, 'dance'],
    love: [/鍾意|中意|喜歡|喜欢|愛你|錫|想你|掛住|\blove\b|like you|like me|miss you|好き|すき|大好き|会いた/i, 'own'], praise: [/靚|可愛|得意|好乖|乖乖|叻|厲害|帥|漂亮|cute|good (boy|girl|hamster)|pretty|beautiful|clever|smart|かわいい|可愛い|えらい|すごい|いい子/i, 'dance'],
    food: [/食|吃|餓|肚|瓜子|爆谷|爆米花|零食|hungry|\beat\b|food|seeds?|popcorn|snack|dinner|lunch|ごはん|ご飯|食べ|おなか|種|たね/i, 'nose'], where: [/去邊|去咗邊|喺邊|去哪|去了哪|哪裡|邊度|where|trip|adventure|どこ|おでかけ|冒険/i, 'hide'], name: [/叫咩名|咩名|叫什麼|名字|你是誰|你係邊個|your name|who are you|名前|だれ|誰/i, 'stare'],
    sorry: [/對唔住|對不起|唔好意思|抱歉|sorry|forgive|ごめん|すみません/i, 'approach'], sky: [/落雨|下雨|天氣|好凍|好冷|好熱|落雪|下雪|weather|rain|cold|\bhot\b|snow|雨|寒い|暑い|天気|雪/i, 'window'],
    hello: [/早晨|早安|午安|你好|哈囉|哈佬|嗨|\bhi\b|hello|hey|good (morning|afternoon|evening)|おはよう|こんにち|こんばん|やあ/i, 'wave'], ask: [/[?？]|點解|為什麼|咩|嗎|呢$|what|why|how|do you|can you|なに|何|なぜ|どう|の$|か$/i, 'stare']
  };
  const SAY = {
    joy: ['我替你轉了三圈', '好厲害。瓜子分你一半', '那今天是很大的日子'],
    night: ['晚安。棉花我先暖好', '你先睡，我看著', '夢裡也留一個位子給你'], back: ['腳步聲一聽就知道是你', '今天窩裡很安靜，你終於回來了', '等很久了，才一下下而已'], bye: ['早點回來，我哪裡都不去', '路上小心大腳', '門關上的聲音，我會數'],
    tired: ['過來，這團棉花是暖的', '那今天就趴著，一起', '不用說話也可以，我在這裡'], xmas: ['樹會發光，我看了一整晚', '禮物裡面有沒有瓜子？', '紅帽子的人，有來過嗎？'], hat: ['頭變重了，不過很好看', '戴著它，影子都不一樣了', '再讓我照一下玻璃'],
    love: ['我也是。不要跟別人說', '鬍鬚自己動起來了', '再說一次，剛剛沒聽清楚'], praise: ['我知道。再說一次', '今天有特別洗過臉', '哪裡可愛？全部嗎？'], food: ['瓜子。大的那種', '現在吃，臉頰裡的等一下吃', '聽到「吃」就醒了'], where: ['哪裡都沒去，腳上的泥是本來就有的', '去了一個很遠的地方，走了八步', '祕密。照片裡有寫'], name: ['我是{0}，這個窩的主人', '{0}。你取的，忘了嗎？'],
    sorry: ['沒事，已經忘了。大概', '給一顆爆米花就原諒你'], sky: ['窗外的聲音，今天不一樣', '這裡是暖的，要不要進來？', '我在窗邊看過了，天很大'], hello: ['你今天看起來也很大', '早就看到你了', '嗨。先洗一下臉'], ask: ['這個問題，要想八步那麼久', '不知道，可是我覺得是', '問木屑吧，它知道很多'], none: ['嗯嗯。聽不懂，但喜歡聽', '你的聲音震得鬍鬚癢癢的', '再說一點，我在聽']
  };
  const intent = x => (/(唔|不)(開心|高興)/.test(x) ? 'tired' : Object.keys(HEAR).find(k => HEAR[k][0].test(x))) || 'none';
  let last = '';
  /* 手寫的回答：有三分之一的時候用牠自己性格的話 */
  function script(x, s) {
    const k = intent(x), N = NATURE[s.nature], own = N && { hello: [N.call], love: [N.pet, N.sig], praise: [N.pet], back: [N.call, N.sig], none: [...N.th.slice(0, 2), N.sig], ask: [N.th[1], N.sig] }[k], pool = own && Math.random() < .4 ? own : SAY[k]; let l; do l = pick(pool); while (l === last && pool.length > 1); last = l; return { say: t(l, s.name), do: k === 'love' && s.nature === 'tsun' ? 'sulk' : HEAR[k]?.[1] || pick(['stare', 'own', 'nose']) };
  }
  /* ---------- 給小模型看的提示：每種語言自己一份，用牠平常說的話當示範 ---------- */
  const P = {
    zh: { sys: (n, N) => `你在扮演一隻白白圓圓的小倉鼠，名字叫${n}，住在有木屑、滾輪和小木屋的窩裡，最愛吃葵花子。個性是${N.n}：${N.d}。你很小，看什麼都很大，只聽得懂一點點人話。每次只用繁體中文回一句很短的話，最多十八個字。不解釋，不用表情符號，不像客服。`, me: '主人', q: ['過來', '摸摸你', '你在做什麼？', '這張照片好看嗎？', '今天好累', '你喜歡我嗎？', '聖誕快樂'], now: x => `（${x}）`, ex: ['過來，這團棉花是暖的'] },
    en: { sys: (n, N) => `You are ${n}, a tiny round pet hamster in a cosy home with wood chips, a wheel and a little wooden hut. You love sunflower seeds. Personality: ${N.en}. You are very small, so everything looks huge, and you only half understand people. Reply with one very short sentence, 12 words at most. No emoji, no explaining, never like an assistant.`, me: 'Human', q: ['Come here', '*pets you*', 'What are you doing?', 'Is this photo nice?', 'I am so tired today', 'Do you like me?', 'Merry Christmas'], now: x => `(${x}) ` },
    ja: { sys: (n, N) => `あなたは小さなまるいハムスターの「${n}」です。おがくずと回し車と小さな木の小屋のあるおうちに住んでいて、ひまわりの種が大好き。性格は${t(N.n)}：${t(N.d)}。体が小さいので何でも大きく見えます。人の言葉は少しだけ分かります。日本語で、とても短い一言だけ返します。二十文字まで。絵文字なし。説明なし。`, me: '人', q: ['おいで', 'なでなで', '何してるの？', 'この写真どう？', '今日は疲れた', '私のこと好き？', 'メリークリスマス'], now: x => `（${x}）` }
  };
  const B = '<|im_start|>', E = '<|im_end|>\n', turn = (u, a) => `${B}user\n${u}${E}${B}assistant\n<think>\n\n</think>\n\n${a}${E}`, open = u => `${B}user\n${u}${E}${B}assistant\n<think>\n\n</think>\n\n`;
  const nm = s => t(s.name), nat = s => NATURE[s.nature] || NATURE.airy;
  /* 開頭（系統＋示範）固定不變，手機只要算一次，之後每句都很快 */
  function head(s) { const L = P[LANG] || P.zh, N = nat(s), a = [N.call, N.pet, N.sig, N.th[0], SAY.tired[0], SAY.love[s.nature === 'tsun' ? 2 : 0], SAY.xmas[1]].map(x => t(x)); return `${B}system\n${L.sys(nm(s), N)}${E}` + L.q.map((q, i) => turn(q, a[i])).join(''); }
  /* 現在的樣子：只挑最明顯的一兩件事 */
  function mood(s, o) { const a = []; if (s.food < 35) a.push(t('你肚子餓')); if (o.night) a.push(t('現在是晚上')); if (o.garb && (!o.say || /xmas|hat|praise/.test(intent(o.say)))) a.push(t('你戴著{0}', GARB[o.garb].n)); if (o.fest && (o.say ? /xmas|hat|hello/.test(intent(o.say)) || Math.random() < .15 : 1)) a.push(t('今天是{0}', FEST.ALL[o.fest]?.n || '生日')); return a.slice(0, 3).join(LANG === 'en' ? ', ' : '，'); }
  /* 洗一洗：簡體轉繁體、拿掉表情符號和引號、只留一兩句。說得不像話就當作沒說 */
  const EMO = /[\u{1F000}-\u{1FAFF}\u{2190}-\u{2BFF}\u{FE0F}\u{200D}\u{E000}-\u{F8FF}]/gu;
  function wash(x, max) {
    x = String(x || '').trim().split('\n')[0].replace(/<\|.*$/s, '').replace(/<\/?think>/g, '').replace(EMO, '').replace(/\*[^*]*\*|（[^）]*）|\([^)]*\)/g, '').replace(/^["「『“'\s]+|["」』”'\s]+$/g, '').replace(/[~～]+/g, LANG === 'ja' ? '〜' : '').trim(); if (LANG === 'zh') x = trad(x);
    if (x.length > max) { const c = x.slice(0, max), i = Math.max(...['。', '！', '？', '!', '?', '. ', '…'].map(p => c.lastIndexOf(p))); x = i > 3 ? c.slice(0, i + 1) : ''; } return x.replace(/[。.]$/, '').trim();
  }
  const zh = /[\u4e00-\u9fff]/, kana = /[\u3040-\u30ff]/, bad = (x, said) => !x || x.length < 2 || /AI|助手|語言模型|assistant|language model|客服|アシスタント|any help|help you|assist|比如|例如|身為|作為一|たとえば/i.test(x) || (x.match(/[「『]/g) || []).length !== (x.match(/[」』]/g) || []).length || (LANG === 'zh' ? !zh.test(x) || kana.test(x) || /[a-z]{4}/i.test(x) : LANG === 'ja' ? !kana.test(x) && !zh.test(x) || /です|ます|ません|でした|ました|ください|ござい|先生|[^っし]てくれ|[寝降黙]ろ|死/.test(x) : zh.test(x) || kana.test(x)) || said && (x === said || (said.length > 5 && x.includes(said))) || /(.{2,})\1\1/.test(x);
  async function talk(text, s, o = {}, onText) {
    const x = text.replace(/[<>|]/g, '').slice(0, 120), alt = script(x, s); let say = '';
    if (gen && intent(x) !== 'name') try {   // 名字由手寫的回答，才不會叫錯
      const L = P[LANG] || P.zh, now = mood(s, { ...o, say: x }), past = chat.filter(c => c[2] === nm(s) && c[3] === LANG).slice(-2).map(c => turn(c[0], c[1])).join(''), raw = await gen(head(s), past + open((now ? L.now(now) : '') + x), { max: 48, temp: .75, onText: onText && (u => { const w = wash(u, 90); if (w && !bad(w)) onText(w); }) }), w = wash(raw, LANG === 'en' ? 110 : 44);
      if (!bad(w, x) && !(intent(x) === 'love' && w.length < 4) && !chat.slice(-3).some(c => c[1] === w)) say = w;
    } catch (e) { }
    if (say) { chat.push([x, say, nm(s), LANG]); chat.length > 12 && chat.shift(); } return { say: say || alt.say, do: alt.do, real: !!say };
  }
  /* ---------- 日記：用今天真正發生過的事 ---------- */
  const OPEN = ['今天也假裝沒有出門。', '沒有人發現我不在。', '腳底還有一點木屑。', '這件事只寫在這裡。'], END = ['回家的時候，你的燈還亮著。', '下次想讓你也看看。', '你的聲音，在很遠的地方也聽得到。', '回到窩裡，棉花還是暖的。', '明天，還是先看到你再說。'];
  function page(day, s, facts) {
    const n = +day.d.replace(/-/g, ''), f = facts.filter(x => x.see), a = f[hash(n, 3) * f.length | 0], b = f.filter(x => x !== a)[hash(n, 5) * Math.max(1, f.length - 1) | 0], g = facts.find(x => x.gift), J = LANG === 'en' ? ' ' : '', dot = x => x && !/[。.！!？?…）)]$/.test(x) ? t('{0}。', x) : x;
    return [t(OPEN[hash(n, 7) * OPEN.length | 0]), a && dot(t('在{0}，{1}', a.at, a.see)), a?.hear && dot(a.hear), b && dot(t('後來到了{0}，{1}', b.at, b.see)), a?.think, g && t('偷偷帶回了{0}。', g.gift), t(END[hash(n, 11) * END.length | 0])].filter(Boolean).join(J);
  }
  /* 小模型一次只想一件小事：看到什麼、心裡怎麼想。事情本身用真的紀錄，所以不會亂編 */
  const ASKS = { zh: { f: x => `你今天在${x.at}看到：${x.see}。你心裡怎麼想？`, end: '你今天寫日記，最後一句想寫給主人。寫什麼？' }, en: { f: x => `Today at ${x.at} you saw: ${x.see}. What did you think?`, end: 'You are writing your diary. What is the last line, for your human?' }, ja: { f: x => `今日「${x.at}」で見たもの：${x.see}。心の中でどう思った？`, end: '日記の最後の一行を、飼い主に向けて書くなら？' } };
  async function diary(day, s, facts, onText) {
    if (!gen) return page(day, s, facts); const L = ASKS[LANG] || ASKS.zh, n = +day.d.replace(/-/g, ''), J = LANG === 'en' ? ' ' : '', dot = x => x && !/[。.！!？?…）)]$/.test(x) ? t('{0}。', x) : x, f = facts.filter(x => x.see), a = f[hash(n, 3) * f.length | 0], b = f.filter(x => x !== a)[hash(n, 5) * Math.max(1, f.length - 1) | 0], g = facts.find(x => x.gift), out = [t(OPEN[hash(n, 7) * OPEN.length | 0])]; let hits = 0;
    const think = async (q, alt) => { try { for (let i = 0; i < 2; i++) { const w = wash(await gen(head(s), open(q), { max: 44, temp: .7, onText: onText && (u => { const v = wash(u, 90); if (v && !bad(v)) onText([...out, v].join(J)); }) }), LANG === 'en' ? 100 : 40); if (!bad(w) && !out.some(o => o.includes(w)) && !(/主人|human|飼い主/i.test(w) && w.length < 5)) { hits++; return dot(w); } } } catch (e) { } return alt; };
    const add = (...x) => { for (const y of x) if (y) out.push(y); onText?.(out.join(J)); };
    if (a) { add(dot(t('在{0}，{1}', a.at, a.see))); add(await think(L.f(a), a.think || dot(a.hear))); } if (b) { add(dot(t('後來到了{0}，{1}', b.at, b.see))); add(await think(L.f(b), dot(b.hear))); } if (g) add(t('偷偷帶回了{0}。', g.gift)); add(await think(L.end, t(END[hash(n, 11) * END.length | 0]))); return out.join(J);
  }
  /* ---------- 看照片：數顏色和亮度，猜這是什麼地方。只在手機裡看，照片不會離開 ---------- */
  const VIEW = {
    dark: ['黑黑的地方', '只看得到兩點亮光，和我的腳', '很小聲的嗡——'], green: ['綠色的海', '葉子比我高，走進去就看不到家', '沙沙，沙沙沙'], sky: ['很大的藍色', '上面什麼都沒有，看久了會暈', '呼——是風'], snow: ['白白的平原', '亮到要瞇起眼睛，腳印特別清楚', '安靜到聽得見自己眨眼'], wood: ['木頭的草原', '一條一條的紋路，像乾掉的河', '叩、叩，是空心的'],
    warm: ['黃昏的顏色', '每樣東西都像剛烤好', '某個地方在咕嘟咕嘟'], red: ['好紅的地方', '紅色的東西站在中間，像在等誰', '咚、咚、咚'], many: ['顏色很多的地方', '每走一步，就換一種顏色', '好多聲音疊在一起']
  };
  function see(url) {
    return new Promise(ok => { const m = new Image(); m.onload = () => { const c = document.createElement('canvas'), W = 32, H = 24; c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(m, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data, n = { dark: 0, green: 0, sky: 0, snow: 0, wood: 0, warm: 0, red: 0 }; let lum = 0;
      for (let i = 0; i < d.length; i += 4) { const [r, g, b] = [d[i], d[i + 1], d[i + 2]], M = Math.max(r, g, b), q = Math.min(r, g, b), s = M ? (M - q) / M : 0, v = M / 255, h = M === q ? 0 : M === r ? ((g - b) / (M - q) * 60 + 360) % 360 : M === g ? 120 + (b - r) / (M - q) * 60 : 240 + (r - g) / (M - q) * 60, top = i / 4 < W * H * .6; lum += v; if (v < .24) n.dark++; else if (s < .16 && v > .74) n.snow++; else if (s > .2 && h > 65 && h < 170) n.green++; else if (s > .16 && h > 185 && h < 255) n.sky += top ? 1.3 : .7; else if (s > .55 && (h < 12 || h > 340)) n.red += 1.6; else if (s > .2 && h >= 12 && h < 50) n[v > .7 ? 'warm' : 'wood']++; }
      const T = W * H, k = lum / T < .3 ? 'dark' : Object.keys(n).sort((a, b) => n[b] - n[a])[0], v = VIEW[lum / T < .3 || n[k] / T > .3 ? k : 'many']; ok({ place: t(v[0]), see: t(v[1]), hear: t(v[2]) }); }; m.onerror = () => ok(null); m.src = url; });
  }
  return { talk, diary, see, warm: s => gen?.(head(s), '', { max: 0, temp: 1 }).catch(() => { }), script, intent, head, open, wash, page, wire: f => { gen = f; }, get real() { return !!gen; } };
})();
