/* reach.js — 牠可以向你要求的事：用 Spotify 播歌、看一張你的照片。
   規則：第一次先問准不准；准了以後，每一次還是要你按了才會做；設定裡隨時可以關掉。
   網頁沒有 Spotify 的登入，也不會送出任何資料：只是替你打開 Spotify 的搜尋頁。 */
'use strict';
const REACH = (() => {
  const HOUR = 36e5, DAY = 24 * HOUR;
  /* n：牠說得出口的樣子　q：真的拿去找的字　if：什麼時候會想聽 */
  const SONGS = [
    { n: '聖誕歌', q: 'Christmas songs', w: 4, if: o => o.mon === 11 && o.day < 27 }, { n: '新年歌', q: '新年歌', w: 3, if: o => o.mon === 1 || (o.mon === 0 && o.day > 15) },
    { n: '下雨天的鋼琴', q: 'rainy day piano', w: 4, if: o => o.rain }, { n: '搖籃曲', q: 'lullaby', w: 2, if: o => o.h >= 21 || o.h < 5 }, { n: '睡前的輕音樂', q: 'sleep music', w: 2, if: o => o.h >= 21 || o.h < 5 },
    { n: '早晨的吉他', q: 'morning acoustic', w: 3, if: o => o.h >= 5 && o.h < 11 }, { n: '傍晚的爵士', q: 'evening jazz', w: 2, if: o => o.h >= 17 && o.h < 22 }, { n: '跑滾輪的快歌', q: 'running songs', w: 2, if: o => o.h >= 9 && o.h < 22 && o.s.energy > 45 },
    { n: '有向日葵的歌', q: 'Sunflower', w: 1.5, if: () => true }, { n: '軟軟的 lo-fi', q: 'lofi beats', w: 1.5, if: () => true }, { n: '兜風的歌', q: 'city pop', w: 1, if: o => o.h >= 9 && o.h < 23 }, { n: '開心的歌', q: 'happy songs', w: 1, if: o => o.s.mood > 50 }, { n: '慢慢的歌', q: 'slow songs', w: 1, if: o => o.s.mood <= 60 }
  ];
  /* ok：0 還沒問過、1 准了、-1 不要再問。at：上次問的時間。love：你點過的歌，牠會記得 */
  const box = s => { const o = s.reach ||= {}; o.ok ||= {}; o.at ||= {}; o.love ||= []; return o; };
  const url = q => 'https://open.spotify.com/search/' + encodeURIComponent(q);
  let last = '';
  function song(s, h, sky) {
    const d = new Date(), o = { s, h, mon: d.getMonth(), day: d.getDate(), rain: sky && /rain|storm/.test(sky.k) }, l = SONGS.filter(x => x.n !== last && x.if(o)).map(x => ({ n: t(x.n), k: x.n, q: x.q, w: x.w }));
    for (const x of box(s).love) if (x !== last) l.push({ n: '「' + x + '」', k: x, q: x, w: 1.2, old: 1 });
    let v = Math.random() * l.reduce((a, x) => a + x.w, 0); const r = l.find(x => (v -= x.w) <= 0) || l[0]; last = r.k; return r;
  }
  /* 輪到牠開口時，想不想要求什麼？ */
  function turn(s, now = Date.now()) {
    const o = box(s), can = (k, first, rest) => o.ok[k] !== -1 && now - (o.at[k] || 0) > (o.ok[k] ? rest : first), l = [];
    if (can('song', 2 * DAY, 5 * HOUR) && Math.random() < (o.ok.song ? .35 : .7)) l.push('song'); if (can('photo', 3 * DAY, 2 * DAY) && Math.random() < .3) l.push('photo'); return l[0] || '';
  }
  const allow = (s, k, v) => { box(s).ok[k] = v; }, asked = (s, k) => { box(s).at[k] = Date.now(); }, may = (s, k) => box(s).ok[k] || 0;
  const loved = (s, x) => { const o = box(s); o.love = [x, ...o.love.filter(y => y !== x)].slice(0, 6); };

  /* ---------- 你叫牠播歌：聽出要找什麼。null = 不是在說播歌；'' = 隨牠挑 ---------- */
  const MUSIC = /歌|曲|音樂|音乐|spotify|\bsongs?\b|\bmusic\b|playlist|\btunes?\b|音楽/i, NOT = /唔好|唔使|不要|不用|別|咪再|停|\bdon'?t\b|\bstop\b|止め|しないで|ないで/i;
  function hear(x) {
    x = x.trim(); if (!x || NOT.test(x)) return null; let m, q;
    if (m = x.match(/^(?:(?:唔該|麻煩|幫我|帮我|幫手|同我|為我|可唔可以|可不可以|能不能|可以|我哋|我們|我|想|要|請|请|不如|一齊|一起|你|快啲|快|去|用\s*spotify|喺\s*spotify|在\s*spotify)[\s，,]*)*(播|放|開|开|聽|听)(.*)$/i)) {
      const v = m[1]; q = m[2]; if (/放|開|开/.test(v) && !MUSIC.test(x)) return null;
      if (/聽|听/.test(v)) { if (/^(日|朝|晚|日|話|话|講|讲|說|说|到|得|唔|我|你|佢|咗|過|过|了|見|见|懂|障|診)/.test(q)) return null; if (!MUSIC.test(x) && !/(想|要|一齊|一起|不如)[^聽听]*[聽听]/.test(x)) return null; }
      q = q.replace(/^(番|返|下|吓|一下)/, '').replace(/^\s*(一|兩|两|幾|几)?(首|啲|些|隻|只|點|点)/, '').replace(/(俾|畀|給|给)(我|佢|你|我哋|我們|大家)(聽|听)?(下|吓)?/g, '').replace(/(可唔可以|可以|好唔好|好|得唔得|得)?(嗎|吗|呀|啊|啦|喇|吧|囉|啰|嘛)?[?？!！。.~～\s]*$/, '').replace(/(用|喺|在|on|with)?\s*spotify/ig, '').replace(/(嘅|的|啲|既)\s*(歌曲|歌|曲子|音樂|音乐)$/, '').replace(/^(歌曲|歌|曲子|曲|音樂|音乐)$/, '');
    } else if (m = x.match(/^(?:(?:can|could|would|will|you|please|hey|let'?s|i|want|wanna|would like|to|me|we)[\s,]+)*(play|put on|listen to)\s+(.+)$/i)) {
      q = m[2]; if (/^(ball|dead|hide|with|catch|a game|games?|around|fetch|outside|together|now|again)\b/i.test(q) && !MUSIC.test(q)) return null;
      q = q.replace(/\b(on|with|using)\s+spotify\b/ig, '').replace(/^(me\s+)?(some|a|an|any|the)?\s*/i, '').replace(/[\s,]*(for me|please|now)?[?!.\s]*$/i, '').replace(/^(songs?|music|something|tunes?)(\s+(by|from)\s+)?/i, '').replace(/\s+(songs?|music)$/i, '');
    } else if (m = x.match(/^(.*?)(?:を|が)?\s*(?:かけて|流して|再生して|聴きたい|聞きたい)/)) { q = m[1]; if (!MUSIC.test(x) && !/聴きたい|流して/.test(x)) return null; q = q.replace(/spotify\s*で/ig, '').replace(/(の)?(曲|歌|音楽)$/, '').replace(/^(何か|なにか)/, ''); }
    else return null;
    return q.replace(/[「」『』"“”<>|]/g, '').replace(/^[\s，,、的嘅]+|[\s，,、的嘅]+$/g, '').slice(0, 50);
  }
  return { SONGS, box, url, song, turn, allow, asked, may, loved, hear };
})();
