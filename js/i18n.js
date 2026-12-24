/* i18n.js — 三種語言。以繁體中文為鍵：中文|English|日本語。{0} 是代入值，代入的字串也會翻譯。 */
'use strict';
const LANGS = { zh: '繁體中文', en: 'English', ja: '日本語' };
let LANG = 'zh';
const DICT = {};
`大字時鐘 2×2|Big clock 2×2|ビッグ時計 2×2
牠可以要求的事|Things it may ask for|おねだりしていいこと
播歌|Play music|音楽をかける
牠想聽歌時會問你。你按了，才會打開 Spotify|It asks when it wants music. Spotify only opens when you tap|聴きたくなったら聞きます。押したときだけ Spotify を開きます
看你的照片|See your photos|写真を見る
你選了，牠才看得到。只在這部裝置裡看，不會上傳|It only sees the one you pick. It stays on this device and is never uploaded|選んだ写真だけ見ます。この端末の中だけで、アップロードしません
我可以用你的 Spotify 嗎？想聽歌的時候，我會先問你|May I use your Spotify? I will ask you first, every time|Spotify を使ってもいい？ 聴きたいときは、先に聞くね
我想聽{0}。可以用 Spotify 播嗎？|I want to hear {0}. Can you play it on Spotify?|{0}が聴きたいな。Spotify でかけてくれる？
我可以看一張你的照片嗎？想知道你那邊長什麼樣子|May I see one of your photos? I want to know what your side looks like|写真を一枚見せてくれる？ そっちはどんなところか知りたい
可以|You may|いいよ
先不要|Not now|今はいい
不要再問|Don’t ask again|もう聞かないで
播吧|Play it|かけよう
換一首|Another one|ほかの曲
給牠看|Show it|見せる
打開 Spotify|Open Spotify|Spotify を開く
不用了|No thanks|やめておく
按一下，我就把耳朵豎起來|Tap it, and my ears go up|押してくれたら、耳を立てるね
「{0}」對不對？按一下，用 Spotify 找|“{0}”, right? Tap to find it on Spotify|「{0}」だよね？ 押すと Spotify で探すよ
那我想聽{0}。按一下，用 Spotify 找|Then I want to hear {0}. Tap to find it on Spotify|じゃあ、{0}が聴きたい。押すと Spotify で探すよ
謝謝你。我先把耳朵豎起來|Thank you. My ears are ready|ありがとう。耳を立てて待ってる
好。那我先聽木屑的聲音|Okay. I will listen to the wood chips for now|わかった。おがくずの音を聴いてるね
知道了。這件事，我收進臉頰裡|Got it. I will keep this one in my cheeks|わかった。ほっぺにしまっておくね
沒關係，我先用想的|That is okay. I will imagine it|だいじょうぶ、想像しておくね
設定裡可以再打開|You can turn it back on in settings|設定でまたオンにできます
跟你一起聽了{0}。|Listened to {0} with you.|いっしょに{0}を聴いた。
剛剛那首，我的腳還在動|My feet are still moving from that song|さっきの曲で、まだ足が動いてる
一起聽歌|Listen together|いっしょに聴く
牠挑一首，用 Spotify 打開|It picks one and opens Spotify|一曲えらんで Spotify で開く
播首歌|Play a song|曲をかけて
聖誕歌|Christmas songs|クリスマスソング
新年歌|New Year songs|お正月の曲
下雨天的鋼琴|rainy day piano|雨の日のピアノ
睡前的輕音樂|sleepy music|眠る前の音楽
早晨的吉他|morning guitar|朝のギター
傍晚的爵士|evening jazz|夕方のジャズ
跑滾輪的快歌|fast wheel-running songs|回し車で走る曲
有向日葵的歌|a song with sunflowers|ひまわりの歌
軟軟的 lo-fi|soft lo-fi|やわらかい lo-fi
兜風的歌|a driving song|ドライブの曲
開心的歌|a happy song|たのしい曲
慢慢的歌|a slow song|ゆっくりの曲
大字日期 2×2|Big date 2×2|ビッグ日付 2×2
大字天氣 2×2|Big weather 2×2|ビッグ天気 2×2
大字天數 2×2|Big day count 2×2|ビッグ日数 2×2
改大字的樣子|Change the letter style|文字のスタイルを変える
今天 4×2|Today 4×2|きょう 4×2
圓窗鐘 2×2|Window clock 2×2|まどの時計 2×2
天氣 2×1|Weather 2×1|天気 2×1
親密度 2×1|Closeness 2×1|なかよし度 2×1
天氣|Weather|天気
外面真的天氣|Real weather outside|本物の外の天気
窗外跟著下雨、下雪。每小時上網看一次，只送出城市的位置|Rain and snow match your city. Goes online once an hour and sends only the city’s position|まどの外も雨や雪に。1時間に1回だけ通信し、送るのは街の位置だけ
城市|City|街
晴朗|Clear|晴れ
多雲|Cloudy|くもり
起霧|Foggy|きり
下雨|Rain|雨
打雷下雨|Thunderstorm|雷雨
下雪|Snow|雪
風很大|Windy|強い風
正在看外面……|Looking outside...|外を見ています……
選一個城市|Pick a city|街をえらんでね
正在找……|Searching...|さがしています……
找不到這個城市|No city by that name|その街は見つかりませんでした
現在連不上，等一下再試|Can’t connect right now. Try again later|いまはつながりません。あとでもう一度
是哪一個？|Which one?|どれ？
你|You|きみ
有|Yes|うん
沒有|No|ううん
原本|Original|もとのまま
介面|Look|見た目
木牌|Wooden signs|木の看板
手帳|Notebook|手帳
對話框|Dialogue box|会話ウィンドウ
你比較喜歡早上，還是晚上？|Do you like mornings or nights?|朝と夜、どっちがすき？
早上|Mornings|朝
那早上的太陽，分你一半|Then half my morning sun is yours|じゃあ朝のお日さま、半分あげる
我也是。眼睛會變得好大|Me too. My eyes get so big|ぼくも。目がまんまるになる
都想睡覺|Asleep for both|どっちも寝てたい
這題我會，先示範一次|I know this one. Let me show you|それ得意。お手本みせるね
爆米花跟紅蘿蔔，你會選哪個？|Popcorn or carrot, which would you pick?|ポップコーンとにんじん、どっちにする？
會跳的比較香。我懂|The jumpy ones taste better. I get it|はねる方がおいしい。わかる
軟軟的，適合慢慢想事情|Soft. Good for slow thinking|やわらかくて、考えごとに合う
都不要|Neither|どっちもいや
那你的份，我幫你吃|Then I'll eat your share for you|じゃあ、きみの分も食べてあげる
如果你也有一間小木屋，裡面要放什麼？|If you had a little hut too, what would you put in it?|もしきみにも小屋があったら、何を入れる？
一張床|A bed|ベッド
要留一個角落給我|Save me a corner|すみっこ、ひとつ空けておいてね
很多零食|Lots of snacks|おやつをいっぱい
可以先放我這裡保管|I can keep them safe for you|ぼくのところで預かるよ
……鬍鬚自己抖起來了|...my whiskers started twitching|……ひげが勝手にぴくぴくしちゃった
下雨的聲音，你喜歡嗎？|Do you like the sound of rain?|雨の音、すき？
喜歡|I do|すき
那下雨的時候，我們一起聽|Then let's listen together when it rains|じゃあ雨の日は、いっしょに聞こう
不喜歡|Not really|にがて
那我把門口借你躲|Then you can hide in my doorway|じゃあ小屋の入り口、貸してあげる
看有沒有傘|Depends on umbrellas|かさがあれば
葉子也可以當傘|A leaf works as an umbrella too|葉っぱも、かさになるよ
你的頰囊在哪裡？|Where are your cheek pouches?|ほおぶくろ、どこにあるの？
弄丟了|I lost it|なくしちゃった
那我的借你一半|Then you can borrow half of mine|じゃあ、ぼくの半分貸してあげる
本來就沒有|Never had one|もともとない
那你開心的時候，怎麼辦？|Then what do you do when you're happy?|じゃあ、うれしい時はどうするの？
藏起來了|I'm hiding it|かくしてる
我不會說出去的|I won't tell anyone|だれにも言わないよ
你那邊的世界，有多大？|How big is the world on your side?|そっちの世界って、どれくらい広い？
很大|Very big|とても広い
比三個滾輪還大嗎？|Bigger than three wheels?|回し車三つ分より？
很小|Quite small|ちいさい
小小的比較暖|Small is warmer|ちいさい方があったかい
還沒走完|Still walking it|まだ歩ききってない
走累了就回來這裡|Come back here when you're tired|つかれたら、ここに帰っておいで
我的名字，你想了多久？|How long did you think about my name?|ぼくの名前、どれくらい考えた？
想了很久|A long time|ずっと考えた
難怪聽起來暖暖的|No wonder it sounds warm|どうりで、あったかい音がする
突然想到|It just came to me|ふと思いついた
是名字自己跑來的|The name came running by itself|名前の方から走ってきたんだね
看到你就知道|I knew when I saw you|見た瞬間にわかった
……再叫一次|...say it again|……もう一回よんで
如果星星掉下來，要撿嗎？|If a star falls, should we pick it up?|星が落ちてきたら、ひろう？
要|Yes|ひろう
那我在下面接|I'll catch it from below|じゃあ、下で受けとめるね
先看看|Look first|まず見る
嗯，先看它會不會動|Yes. See if it moves|うん、動くかどうか見てから
放回去|Put it back|もどしてあげる
那要借一張很高的椅子|We'll need a very tall chair|すごく高いイスを借りなくちゃ
你有幾個像我這樣的朋友？|How many friends like me do you have?|ぼくみたいな友だち、何人いる？
只有你|Only you|きみだけ
那我努力當很多個|Then I'll try to be lots of friends|じゃあ、たくさん分がんばる
有幾個|A few|何人かいる
他們也會爬玻璃嗎？|Do they climb glass too?|その子たちもガラスをのぼる？
想多交幾個|I'd like more|もっとほしい
先從點頭開始。我教你|Start with a nod. I'll teach you|まずは、うなずくところから。教えるよ
走得慢，會不會遲到？|If you walk slowly, are you late?|ゆっくり歩くと、遅刻する？
不會|No|しない
我也這樣想|I think so too|ぼくもそう思う
會|Yes, late|する
那我現在就出發|Then I'm leaving right now|じゃあ、今すぐ出発する
沒關係|It's okay|だいじょうぶ
你說的，我記下來了|You said it. I wrote it down|言ったね。おぼえておく
你會怕什麼嗎？|Is there anything you're afraid of?|こわいもの、ある？
怕黑|The dark|暗いところ
我的眼睛夜裡看得到，我幫你看|My eyes work at night. I'll look for you|ぼくの目は夜でも見える。かわりに見るよ
怕鬼|Ghosts|おばけ
交給我，塞進臉頰就不見了|Leave it to me. Into the cheeks it goes|まかせて。ほおぶくろに入れちゃうから
怕分開|Being apart|はなれること
我每天都在同一個地方|I'm in the same place every day|ぼくは毎日、おなじ場所にいるよ
如果我會唱歌，要唱什麼？|If I could sing, what should I sing?|もし歌えたら、なにを歌おう？
搖籃曲|A lullaby|子守唄
我會先把自己唱睡|I'd put myself to sleep first|先にぼくが寝ちゃいそう
很吵的歌|Something loud|うるさい歌
好。鼓給你打|Okay. You take the drums|いいよ。ドラムはまかせた
肚子叫的聲音|A tummy rumble|おなかの音
這首我每天都在練|I practise that one every day|それ、毎日練習してる
你的手，為什麼總是暖暖的？|Why are your hands always warm?|きみの手、どうしていつもあったかいの？
因為有你|Because of you|きみがいるから
……臉頰熱熱的|...my cheeks feel hot|……ほっぺがあつい
剛拿過杯子|I held a hot cup|カップを持ってたから
那請你天天拿杯子|Then please hold a cup every day|じゃあ毎日カップを持ってね
本來就是|They just are|もともとだよ
難怪我一直想靠過來|No wonder I keep leaning in|どうりで、くっつきたくなる
你最喜歡家裡的哪裡？|Where do you like best at home?|おうちの中で、どこがいちばんすき？
床上|In bed|ベッド
跟我的木屋一樣|Just like my hut|ぼくの小屋とおなじ
窗邊|By the window|まどのそば
我也常常在窗邊等你|I wait for you by the window too|ぼくもよく、まどのそばで待ってる
冰箱前面|By the fridge|冷蔵庫の前
那裡有瓜子嗎？|Are there seeds in there?|そこにひまわりの種はある？
今天的你，是什麼顏色？|What colour are you today?|きょうのきみは、なに色？
亮亮的|Bright|きらきら
難怪窩裡變亮了|No wonder it got brighter in here|どうりで、おうちが明るくなった
灰灰的|Grey|はいいろ
那我趴在你旁邊，不說話也可以|Then I'll lie next to you. No need to talk|じゃあ、となりにいるね。だまっててもいいよ
說不出來|I can't say|うまく言えない
沒關係，我也常常說不出來|That's fine. I often can't either|いいんだよ。ぼくもよくある
你今天很忙嗎？|Were you busy today?|きょう、いそがしかった？
很忙|Very|とても
辛苦了。滾輪讓你先坐|You worked hard. Take the good wheel|おつかれさま。回し車、先にすわっていいよ
還好|Not too much|まあまあ
那我們今天一樣|Then we had the same kind of day|じゃあ、きょうはおそろいだね
剛忙完|Just finished|いま終わった
歡迎回來。門是我看的|Welcome back. I watched the door|おかえり。ドアはぼくが見てた
你今天喝水了嗎？|Did you drink water today?|きょう、お水のんだ？
喝了|I did|のんだ
很好。給你一顆瓜子|Good. Here is one seed|えらい。種をひとつあげる
還沒|Not yet|まだ
那一起。我先喝|Together then. I'll go first|じゃあ、いっしょに。ぼくから
現在去|Going now|いま行く
我在這裡等你乾杯|I'll wait here to say cheers|ここで乾杯を待ってる
你昨晚有做夢嗎？|Did you dream last night?|きのう、夢みた？
有我嗎？演什麼？|Was I in it? Who did I play?|ぼくも出てた？ なんの役？
那我的分你看|Then I'll share mine|じゃあ、ぼくの夢を見せてあげる
忘記了|I forgot|わすれた
大概是被我吃掉了|I probably ate it|たぶん、ぼくが食べちゃった
外面在下雨。你有帶傘嗎？|It's raining outside. Do you have an umbrella?|外は雨だよ。かさ、もった？
那雨就只能看著你走過去|Then the rain can only watch you walk by|じゃあ雨は、見てるだけだね
葉子借你。有點小|Borrow my leaf. It's a bit small|葉っぱ貸すよ。ちょっとちいさいけど
我在家|I'm home|おうちにいる
太好了，我們兩個都是乾的|Good. We're both dry|よかった。ふたりともぬれてない
外面白白的，是誰灑了麵粉？|It's all white outside. Who spilled the flour?|外がまっしろ。だれが小麦粉こぼしたの？
是雪|It's snow|雪だよ
雪可以吃嗎？一口就好|Can you eat snow? Just one bite|雪って食べられる？ ひとくちだけ
是我灑的|That was me|わたしがこぼした
那你要自己掃|Then you sweep it up|じゃあ、自分でそうじしてね
你猜|Guess|あててみて
是雲在掉毛|The clouds are shedding|雲の毛がぬけてる
外面好冷。你穿幾件？|It's cold out. How many layers do you have on?|外さむいね。何枚きてる？
很多件|Lots|たくさん
那你現在是一顆球|Then you're a ball now|じゃあ今、まんまるだね
一件|One|一枚
不行。回去再穿一件|No good. Go put on another|だめ。もう一枚きてきて
在被子裡|I'm under a blanket|ふとんの中
留一個角給我|Save me a corner|はしっこ、ぼくにも
外面好燙。你在陰影裡嗎？|It's so hot out. Are you in the shade?|外あついね。日かげにいる？
在|I am|いる
很好。不要動|Good. Don't move|よし。うごかないで
不在|I'm not|いない
快過來，我的影子分你|Come here, share my shadow|おいで。ぼくのかげ、半分あげる
在吹冷氣|Air conditioning|エアコンの中
難怪你那邊的風香香的|No wonder the air smells nice over there|どうりで、いい風が来る
肚子在說話。可以給我一顆爆米花嗎？|My tummy is talking. May I have some popcorn?|おなかが話してる。ポップコーン、ひとつくれる？
給你|Here you go|どうぞ
紅蘿蔔好嗎|A carrot?|にんじんでいい？
等一下|In a bit|ちょっとまって
好，我跟肚子說|Okay, I'll tell my tummy|うん、おなかに言っておく
球一直在看我。要一起玩嗎？|The ball keeps staring at me. Want to play?|ボールがずっと見てくる。いっしょに遊ぶ？
丟給你|Catch|なげるよ
你先玩|You start|先にあそんでて
那你幫我數|Then you keep count|じゃあ、数えててね
晚點|Later|あとでね
球說它可以等|The ball says it can wait|ボール、待てるって
頭頂有一個地方癢癢的。你有空嗎？|There's an itchy spot on my head. Are you free?|あたまのてっぺんがかゆい。いま、ひま？
摸一摸|Scratch it|なでる
你自己抓|Do it yourself|じぶんでかいて
手太短了，轉一圈試試|My arms are too short. I'll try a spin|手がみじかい。回ってみる
等我一下|One moment|すこしまって
我把那個地方留著|I'll save the spot for you|その場所、とっておくね
風裡有別人家晚餐的味道。我可以出去一下嗎？|The wind smells of someone's dinner. May I go out for a while?|風が、よその晩ごはんのにおい。ちょっと出かけていい？
去吧|Go on|いってらっしゃい
回來再跟你說|I'll tell you all about it|帰ったら話すね
今天陪我|Stay with me today|きょうはそばにいて
好。外面明天還會在|Okay. Outside will still be there tomorrow|うん。外は、あしたもあるし
先吃飽再說|Eat first|まず食べてから
有道理|Good point|たしかに
要玩躲貓貓嗎？我躲，你找|Hide and seek? I hide, you look|かくれんぼする？ ぼくがかくれるね
好|Okay|いいよ
我怕找不到|What if I can't find you?|見つけられないかも
我會把屁股露出來一點|I'll leave my bottom sticking out|おしり、ちょっとだけ出しておく
下次|Next time|またこんど
那我先練習躲|I'll go practise hiding|じゃあ、かくれる練習してる
頭上空空的。今天要戴什麼嗎？|My head feels empty. Should I wear something today?|あたまがさびしい。きょう、なにかかぶる？
幫你選一頂|I'll pick one|えらんであげる
這樣就好看|You look good as is|そのままでかわいい
……再說一次|...say that again|……もう一回いって
你自己選|You choose|じぶんでえらんで
我還記得，你選的是「{0}」|I still remember. You picked "{0}"|おぼえてるよ。きみは「{0}」をえらんだ
「{0}」……我也想了一下，跟你一樣|"{0}"... I thought about it. Same as you|「{0}」……ぼくも考えた。おなじだった
跟隔壁的向日葵說了，你選「{0}」|I told the sunflower next door you picked "{0}"|となりのひまわりに話したよ。きみは「{0}」だって
去睡覺|go to sleep|寝る
瞇一下|take a nap|うとうとする
過來|come here|こっちへ来る
轉圈|spin|くるっと回る
跳舞|dance|踊る
挖木屑|dig|おがくずをほる
躲進木屋|hide in the hut|小屋にかくれる
吃東西|eat|食べる
看窗外|look out the window|まどの外を見る
翻肚子|roll over|おなかを見せる
玩球|play ball|ボールで遊ぶ
出門冒險|go on an adventure|冒険に出る
喝水|drink|水をのむ
停下來|hold still|止まる
跳一下|jump|ジャンプする
親一下|a kiss|チュー
唱歌|sing|歌う
關燈|lamp off|ライトを消す
開燈|lamp on|ライトをつける
戴上{0}|wear {0}|{0}をかぶる
脫下來|take it off|ぬぐ
玩躲貓貓|play hide and seek|かくれんぼ
問你問題|ask you something|質問する
說說記得的事|say what I remember|おぼえていることを話す
叫大家出來|call everyone out|みんなを呼ぶ
帽子|a hat|帽子
「{0}」，是這個意思嗎？|"{0}", is that what you mean?|「{0}」、ってこと？
對|Yes|そう
不是|No|ちがう
喔。那我繼續歪頭|Oh. I'll keep my head tilted then|そっか。じゃあ首かしげたままでいる
瞇一下下就好|Just a tiny nap|ちょっとだけね
不動了。連鬍鬚也不動|Not moving. Not even my whiskers|止まった。ひげも止まった
看好了，會飛|Watch, I can fly|見てて、とぶよ
這樣有沒有比較高？|Am I taller like this?|これで、ちょっと高い？
……（我不在）|...(I'm not here)|……（るすです）
這個給你，不要弄丟|This is for you. Don't lose it|これあげる。なくさないでね
咳咳。第一首|Ahem. First song|こほん。一曲目
太陽下班了|The sun clocked out|お日さま、おつかれさま
太陽上班了|The sun is back at work|お日さま、出勤
頭有沒有正？|Is it on straight?|まっすぐかぶれてる？
輕鬆多了|Much lighter|すっきりした
數到十，不可以偷看|Count to ten. No peeking|十まで数えて。見ちゃだめ
我想想……有了|Let me think... got one|えっと……あ、これ
大家出來，有人找|Everyone out, you have a visitor|みんなー、お客さんだよ
衣櫥還是空的。去店裡看看？|My closet is still empty. Look in the shop?|クローゼットはまだからっぽ。お店みる？
{0}還在店裡，先存一點瓜子吧|{0} is still in the shop. Let's save some seeds|{0}はまだお店。種をためよう
腳好重。先瞇一下，醒來再做|My legs are heavy. A nap first, then I'll do it|足がおもい。ひとねむりしてからね
你選過「{0}」|You once picked "{0}"|「{0}」をえらんだよね
你說過「{0}」|You once said "{0}"|「{0}」って言ってたね
還在認識你。多跟我說一點|Still getting to know you. Tell me more|まだ知りはじめたところ。もっと話して
好。{0}|Okay. {0}|うん。{0}
{0} / {1}　{2}|{0} / {1}  {2}|{0} / {1}　{2}
自己打字回答|Type your own answer|じぶんで書いて答える
問你「{0}」，你說「{1}」。|Asked you "{0}" and you said "{1}".|「{0}」ときいたら、「{1}」と答えてくれた。
在主畫面問你「{0}」，你說「{1}」。|Asked on your Home screen, "{0}" You said "{1}".|ホーム画面で「{0}」ときいたら、「{1}」と答えてくれた。
先跳舞，再去睡覺|Dance, then go to sleep|踊って、それから寝て
問我問題|Ask me something|質問して
你記得我什麼？|What do you remember about me?|私のこと、覚えてる？
關燈，然後過來|Lights off, then come here|電気消して、こっち来て
轉三圈|Spin three times|三回まわって
唱首歌|Sing a song|歌って
戴帽子|Put on a hat|帽子かぶって
看窗外，再揮揮手|Look outside, then wave|外を見て、手をふって
啪！什麼東西裂開了？|Pop! Did something crack?|ぱんっ！何か割れた？
你的手在吵架嗎？|Are your hands fighting?|手と手がけんかしてる？
再拍一次，我就過去|Clap once more and I’ll come over|もう一回たたいたら、そっちへ行く
拍手的聲音|a clapping sound|手をたたく音
好大聲，先躲一下|So loud. Hiding for a bit|大きな音。ちょっとかくれる
剛剛那個，比大腳還大|That was bigger than big feet|今の、大きな足より大きい
我沒有怕，只是蹲低一點|Not scared. Just sitting lower|こわくない。低くなっただけ
很大很大的聲音|a very big noise|とても大きな音
這個聲音，耳朵認得|My ears know this sound|この音、耳が知ってる
腳自己動起來了|My feet started on their own|足が勝手に動きだした
木屑也在跟著跳|The wood chips are dancing too|おがくずも一緒にはねてる
那首歌|that song|あの歌
有聲音。是你嗎？|A sound. Is that you?|音がした。あなた？
在跟我說話嗎？|Are you talking to me?|わたしに話してる？
聲音從那邊來的|The sound came from over there|声はあっちから
你的聲音|your voice|あなたの声
好安靜，聽得到木屑在睡|So quiet I can hear the wood chips sleep|静か。おがくずの寝息が聞こえる
安靜，也是一種聲音|Quiet is a sound too|静けさも、音のひとつ
你還在嗎？我在聽|Still there? I’m listening|まだいる？聞いてるよ
安靜的房間|a quiet room|静かな部屋
太陽被關掉了|Someone switched off the sun|太陽が消された
黑黑的，我的眼睛變大了|Dark. My eyes got bigger|まっくら。目が大きくなった
你那邊也天黑了嗎？|Is it night on your side too?|そっちも夜になった？
關掉的太陽|a switched-off sun|消えた太陽
好亮！等等，眼睛還沒好|Bright! Wait, my eyes aren’t ready|まぶしい！まだ目が起きてない
天亮了？這麼快|Morning already?|もう朝？早いね
是你把太陽打開的|You turned the sun on|太陽をつけたのはあなただ
突然亮起來的太陽|a sudden sun|急に光った太陽
地震！抱緊瓜子|Earthquake! Hug the seeds|地震！種をだきしめろ
世界剛剛轉了一圈|The world just went all the way round|今、世界が一周した
是誰在搖我的家？|Who’s shaking my house?|うちを揺らしてるのはだれ？
一場地震|an earthquake|地震
地板斜了|The floor is crooked|床がななめだ
球要跑掉了|The ball is getting away|ボールが逃げる
我站得很穩。大概|I’m standing perfectly still. Probably|しっかり立ってる。たぶん
斜斜的地板|a crooked floor|ななめの床
飛起來了|We’re flying|飛んでる
大手來了|Here comes the big hand|大きな手が来た
要去哪裡？|Where are we going?|どこへ行くの？
會飛的家|a flying house|空とぶおうち
降落成功|Safe landing|着陸成功
到了？|Are we there?|着いた？
地面，好久不見|Hello again, ground|地面、ひさしぶり
降落|a soft landing|着陸
天空不見了|The sky is gone|空がなくなった
是蓋被子嗎？|Is this a blanket?|おふとんかな？
黑黑的，那我先睡|It’s dark, so I’ll go to sleep|暗いから、先に寝るね
蓋上被子的天空|a sky under a blanket|おふとんをかぶった空
家在走路|The house is walking|おうちが歩いてる
一晃一晃，像坐船|Swaying, like on a boat|ゆらゆら、船みたい
大腳在趕路|Big feet in a hurry|大きな足が急いでる
會走路的家|a walking house|歩くおうち
木屑變暖了|The bedding got warm|おがくずがあたたかくなった
有暖暖的東西流進來|Something warm is flowing in|あたたかいものが流れてくる
好舒服，先不要拔|So cosy. Don’t unplug yet|気持ちいい。まだ抜かないで
變暖的木屑|bedding that turned warm|あたたかくなったおがくず
暖暖的停了|The warm stopped|あたたかいのが止まった
木屑還留著一點溫度|The bedding kept a little of it|おがくずにまだ少し残ってる
還溫溫的木屑|bedding that is still warm|まだぬくいおがくず
鼻子涼涼的，有點想睡|My nose is cold. Getting sleepy|鼻が冷たい。ちょっと眠い
家的力氣快用完了|The house is running out of energy|おうちの力がなくなりそう
涼涼的鼻子|a cold nose|冷たい鼻
今天的地板好燙|The floor is hot today|今日の床は熱い
有點熱，我趴開一點|Warm. I’ll spread out a bit|ちょっと暑い。広がっておく
燙燙的地板|a hot floor|熱い床
看到你了|I see you|見えた
你在看我，我也在看你|You’re looking at me. I’m looking too|見てるね。わたしも見てる
你的眼睛是圓的，好大|Your eyes are round. And huge|目がまるい。大きい
你的臉|your face|あなたの顔
大腳不見了|Big feet are gone|大きな足がいない
玻璃那邊，空空的|Nobody behind the glass|ガラスの向こう、からっぽ
我看著門，你慢慢來|I’ll watch the door. Take your time|ドアは見てる。ゆっくりでいいよ
空空的玻璃|an empty window|からっぽのガラス
有兩個大腳！|Two of them!|大きいのが二人いる！
旁邊那位是誰？|Who’s that next to you?|となりの人はだれ？
兩個大腳|two big faces|大きい二人
太近了，看得到你的鼻孔|Too close. I can see up your nose|近い。鼻の穴まで見える
你要進來嗎？|Are you coming in?|入ってくるの？
好大的臉|an enormous face|とても大きな顔
那邊有東西在動|Something moved over there|あっちで何か動いた
是爆米花嗎？好大一聲|Popcorn? A loud one|ポップコーン？ずいぶん大きい音
會動的影子|a moving shadow|動く影
好多{0}|So much {0}|{0}がいっぱい
{0}的東西，塞得進臉頰嗎？|Something {0}. Will it fit in my cheeks?|{0}のもの、ほおぶくろに入る？
原來{0}是這麼大的|I didn’t know {0} came this big|{0}って、こんなに大きいんだ
一大片{0}|a whole field of {0}|一面の{0}
在叫我！|That’s me!|呼ばれた！
聽到了，我在這裡|I heard. I’m here|聞こえた。ここだよ
這兩個聲音，是我|That sound means me|その音は、わたしのこと
自己的名字|its own name|自分の名前
木屑今天有點不一樣|The bedding is different today|今日のおがくずはちょっと違う
我剛剛想到一件事，忘了|I just thought of something. Gone now|今なにか思いついた。忘れた
你在做什麼？我什麼都沒做|What are you up to? I’m doing nothing|何してる？こっちは何もしてない
紅色|red|赤
綠色|green|緑
藍色|blue|青
黃色|yellow|黄色
白色|white|白
粉紅色|pink|ピンク
橘色|orange|オレンジ
「{0}」，後來怎麼樣了？|“{0}”. How did it go?|「{0}」、どうだった？
「{0}」結束了嗎？我數了很多瓜子等你|“{0}”. Is it over? I counted seeds while I waited|「{0}」、終わった？種を数えて待ってた
「{0}」……今天有好一點嗎？|“{0}”… Was today any better?|「{0}」……今日は少しましだった？
「{0}」。過來，趴著講給我聽|“{0}”. Lie down here and tell me|「{0}」。ここに寝そべって聞かせて
「{0}」，箱子裡還有位子嗎？我很小|“{0}”. Room in your bag? I’m small|「{0}」、かばんに入れる？小さいよ
「{0}」，那裡有瓜子嗎？|“{0}”. Are there seeds there?|「{0}」、そこに種はある？
「{0}」，今天好一點了嗎？|“{0}”. Feeling better today?|「{0}」、今日は少しよくなった？
暖的棉花讓給你。我記得「{0}」|You can have the warm cotton. I remember “{0}”|あたたかい綿、ゆずるね。「{0}」、おぼえてる
我記得「{0}」。今天，我就在這裡|I remember “{0}”. I’m right here today|「{0}」、おぼえてる。今日はここにいるよ
不用說話也可以。我記得|You don’t have to talk. I remember|話さなくてもいい。おぼえてるから
我記得，你說「{0}」|I remember you said “{0}”|「{0}」って言ったの、おぼえてる
想到「{0}」，就想到你|“{0}” makes me think of you|「{0}」で、あなたを思い出す
「{0}」。來了的話，我擋在前面|“{0}”. If one comes, I’ll stand in front|「{0}」。来たら、前に立つね
「{0}」，所以我把門口守好了|“{0}”. So I guarded the door|「{0}」だから、入り口を守っておいた
「{0}」。牠會想跟我玩嗎？|“{0}”. Would they play with me?|「{0}」。一緒に遊んでくれるかな？
我記得「{0}」。牠今天好嗎？|I remember “{0}”. How are they today?|「{0}」、おぼえてる。今日は元気？
「{0}」，我在木屑上做了記號|“{0}”. I marked it in the wood chips|「{0}」、おがくずにしるしを付けておいた
「{0}」，開心嗎？|“{0}”. Was it fun?|「{0}」、楽しかった？
「{0}」！我還在替你轉圈|“{0}”! I'm still running circles for you|「{0}」！まだくるくる回ってる
「{0}」，我跟木屑都說了|“{0}”. I told all the wood chips|「{0}」、おがくずにもぜんぶ話した
你說過「{0}」，我記得|You said “{0}”. I remember|「{0}」って言ってたね。おぼえてる
「{0}」……我想了一整晚|“{0}”… I thought about it all night|「{0}」……ひと晩考えた
有點緊張|A bit nervous|ちょっとそわそわ
好興奮|Excited|わくわく
有點想你|Missing you a little|ちょっとさみしい
暖暖的，很安心|Warm and safe|ぽかぽか、安心
很開心你在|Happy you’re here|いてくれてうれしい
懶洋洋的|Drowsy|のんびり
有點好奇|Curious|気になってる
這麼晚，你還醒著？那我也醒著|Still up this late? Then so am I|こんな時間に起きてる？じゃあ、わたしも
夜裡只有我們兩個|Just the two of us tonight|夜は、ふたりだけ
你都這個時候來，我記住了|You always come around now. I noticed|いつもこの時間だね。おぼえたよ
時間剛好，我正在門口|Right on time. I was at the door|ぴったり。ちょうど入り口にいた
今天比較晚。我有幫你看門|Late today. I watched the door for you|今日は遅かったね。留守番してたよ
我等到腳都麻了，四隻|I waited till my feet went numb. All four|待ちくたびれて足がしびれた。四本とも
今天好早，我還在數瓜子|You’re early. I was still counting seeds|早いね。まだ種を数えてた
咦，還沒到你來的時間|Oh? It’s not your usual time|あれ、いつもの時間じゃない
{0}裡面，住著{1}|Inside {0} lived {1}|{0}の中に、{1}が住んでた
跟著{0}一直走，走到{1}那裡|I followed {0} all the way to {1}|{0}について歩いたら、{1}に着いた
{0}在唱歌，{1}在打拍子|{0} sang and {1} kept the beat|{0}が歌って、{1}が拍子をとってた
我把{0}借給{1}，牠一直沒有還|I lent {0} to {1} and never got it back|{0}を{1}に貸したら、返ってこなかった
{0}變得好小，{1}變得好大|{0} got tiny and {1} got huge|{0}は小さく、{1}は大きくなってた
你坐在{0}上面，跟{1}一起等我|You sat on {0}, waiting for me with {1}|あなたが{0}に座って、{1}と待っててくれた
{0}追著{1}跑，我在後面幫忙加油|{0} chased {1} and I cheered them on|{0}が{1}を追いかけて、わたしは応援してた
下了一場{0}的雨，{1}撐著傘來接我|It rained {0}, and {1} came for me with an umbrella|{0}の雨が降って、{1}が傘でむかえに来た
你的手|your hand|あなたの手
一顆很大的球|a very big ball|とても大きなボール
我在這裡，哪裡都不去。今天也跟一個你信得過的人說說話，好嗎？|I’m here and not going anywhere. Will you also talk to someone you trust today?|ここにいるよ。どこにも行かない。今日、信じられる人にも話してみてくれる？
那我先睡，你也早點|I’ll go first. Don’t stay up|先に寝るね。早く寝てね
來了來了|Coming, coming|はーい、今いく
轉一圈，世界還在|One spin. The world is still here|一周した。世界はまだある
看我的|Watch this|見ててね
下面可能有寶物|There may be treasure down there|下に宝物があるかも
去跑幾圈，把自己跑暖|Off for a few laps to warm up|ひとっ走りして、あったまってくる
數到十再來找我|Count to ten, then find me|十数えたら探しに来て
有吃的？在哪裡|Food? Where?|ごはん？どこ？
我去看看外面還在不在|I’ll check if outside is still there|外がまだあるか見てくる
只給你看喔|Only for you|あなただけに見せるね
球，我來了|Ball, here I come|ボール、いま行く
嗨，看得到我的手嗎|Hi. Can you see my hand?|やあ。手、見える？
那我出去一下下|I’ll just pop out|じゃあ、ちょっと出かけてくる
咕嚕咕嚕|Glug glug|ごくごく
不要。……好啦，一次|No. …Fine, once|やだ。……一回だけね
等一下……好，現在|Wait… okay, now|ちょっと待って……はい、今
先數到三，再聽你的|Count to three first|三つ数えたら聞いてあげる
身體|Body|からだ
搖晃、傾斜、走路、房間的亮暗、充電|Shaking, tilting, walking, room light, charging|揺れ、かたむき、歩き、部屋の明るさ、充電
耳朵|Ears|耳
拍手、音樂、你的聲音。只聽，不錄音|Claps, music, your voice. Listens, never records|拍手、音楽、あなたの声。聞くだけで録音しません
眼睛|Eyes|目
看著你的臉。只看，不拍照|Looks at your face. Sees, never takes photos|あなたの顔を見ます。見るだけで写真は撮りません
感官|Senses|感覚
要在手機的設定裡，讓 Hamster Days 使用麥克風或相機|Allow the microphone or camera for Hamster Days in your phone’s settings|スマホの設定で、Hamster Days にマイクかカメラを許可してください
真的聽到、看到、感覺到。全部在手機裡判斷，離開畫面就停|It really hears, sees and feels. Everything stays on this phone and stops when you leave|本当に聞いて、見て、感じます。判断はすべてスマホの中。画面を離れると止まります
耳朵和眼睛開著|Ears and eyes are on|耳と目がオン
耳朵開著|Ears are on|耳がオン
眼睛開著|Eyes are on|目がオン
在聽你說……|Listening…|聞いてるよ……
沒聽清楚，再說一次好嗎？|Didn’t catch that. Once more?|聞きとれなかった。もう一回いい？
手機正在準備離線語音，等一下再試|Your phone is preparing offline speech. Try again soon|オフライン音声を準備中。あとで試してね
這部手機沒有這個語言的離線語音，先用打字的|No offline speech for this language here. Please type|この言語のオフライン音声がありません。文字でどうぞ
昨晚夢到：{0}|Last night’s dream: {0}|昨日の夢：{0}
用講的|Speak|声で話す
叫牠做事，或是說說你的事|Ask it to do something, or tell it about your day|何かお願いしたり、今日のことを話したり
記住了：{0}|It will remember: {0}|おぼえた：{0}
牠記得的事|What it remembers|おぼえていること
忘記這件事|Forget this|これを忘れる
還沒有。說說你的事，牠會記住，過幾天再問你|Nothing yet. Tell it about you. It will remember and ask again later|まだありません。あなたのことを話すとおぼえて、何日かしてから聞いてきます
現在的感覺：{0}|Feeling now: {0}|今の気持ち：{0}
最近的夢：{0}|Latest dream: {0}|最近の夢：{0}
知道你常在 {0} 點左右來|Knows you usually come around {0}:00|いつも {0} 時ごろ来るのを知っている
也讓牠在主畫面說這些事|Let it mention these on the home screen|ホーム画面でも話していい
裝好了。聽懂你說什麼、記住你的事、決定要做什麼，都是牠自己想。下載資料夾裡的檔案可以刪掉了|Installed. Understanding you, remembering you and deciding what to do are now its own thoughts. You can delete the file in Downloads|入りました。言葉を聞きとる、おぼえる、何をするか決める、ぜんぶ自分で考えます。ダウンロードしたファイルは消して大丈夫です
讓牠聽得懂、記得住、自己決定要做什麼。533 MB 的開源小模型，在手機裡跑，你說的話不會離開手機|Lets it understand, remember and decide for itself. A 533 MB open model that runs on this phone. Your words never leave it|言葉がわかり、おぼえて、自分で決めるようになります。533 MB のオープンな小型モデル。スマホの中だけで動き、言葉は外に出ません
想問你「{0}」|Ask you: “{0}”|「{0}」のこと、聞きたい
心裡留下了{0}。|Kept {0} in its heart.|{0}が心にのこった。
夢見{0}。|Dreamt: {0}.|見た夢：{0}。
樹、燈串和樹下的禮物|A tree, string lights and presents underneath|ツリーと電飾、下にはプレゼント
門松和鏡餅，新的一年請多指教|Pine and bamboo at the door, stacked mochi inside|門松と鏡餅。今年もよろしく
紅燈籠、桔子樹和倒過來的福|Red lanterns, a kumquat tree and lucky paper|赤い提灯、金柑の木、さかさまの福
窗邊掛滿小小的心|Little hearts all around the window|窓辺に小さなハートがいっぱい
花枝伸進窗裡來了|Blossom branches reach in at the window|花の枝が窓から入ってきた
風鈴、西瓜和曬得香香的木屑|A wind chime, watermelon and sun-warmed bedding|風鈴とスイカ、日なたのおがくず
燈籠、糰子和芒草|Lanterns, dumplings and pampas grass|灯籠とだんごとすすき
南瓜在偷笑，蝙蝠在繞圈|Pumpkins grin while bats go round|かぼちゃがにやり、こうもりがぐるぐる
再試一次|Try again|もう一度
小腦袋|A little brain|小さな頭脳
用瀏覽器下載|Download in browser|ブラウザでダウンロード
選下載好的檔案|Choose the file|ファイルを選ぶ
拿出來|Take it out|取り出す
空間不夠，清出 1 GB 再試一次|Not enough space. Free up 1 GB and try again|空き容量が足りません。1 GBあけてからもう一度
這個檔案不是小腦袋，請選 .gguf 結尾的那個|That is not the right file. Choose the one ending in .gguf|ちがうファイルです。.gguf で終わるものを選んでください
抄到一半斷了，再選一次|The copy stopped halfway. Choose the file again|コピーが途中で止まりました。もう一度選んでください
這部手機放不下小腦袋，牠會用本來的話|This phone cannot run it, so your hamster keeps its own lines|この端末では動きません。いつもの言葉で話します
正在放進去……{0}%|Putting it in... {0}%|入れています……{0}%
小腦袋在這部手機上醒不過來，牠先用本來的話|It would not wake up on this phone, so your hamster keeps its own lines|この端末では起きませんでした。いつもの言葉で話します
裝好了。說話和寫日記，牠都會自己想。下載資料夾裡的檔案可以刪掉了|Ready. Your hamster now thinks up its own words for talks and diaries. You can delete the file in Downloads|準備できました。おしゃべりも日記も、自分で考えます。ダウンロードのファイルは消してかまいません
裝好了，是另一種模型。說話怪怪的話，拿出來就好|Ready, with a different model. If it talks oddly, just take it out|準備できました。ちがうモデルです。変なことを言うなら取り出してください
讓牠自己想要說什麼。533 MB 的開源小模型，在手機裡跑，你說的話不會離開手機|Lets your hamster think up its own words. A 533 MB open-source model that runs on this phone. What you say never leaves it|自分の言葉で話せるようになります。533 MBのオープンソースの小さなモデルが端末の中で動き、話したことは外に出ません
。這部手機的記憶體比較小，可能會慢|. This phone has little memory, so it may be slow|。メモリが少なめなので、遅いかもしれません
設定裡有「小腦袋」，裝了牠會自己想話說|Add "A little brain" in Settings and your hamster thinks up its own words|設定の「小さな頭脳」を入れると、自分の言葉で話します
現在 2×1|Right now 2×1|いま 2×1
快轉到回家|Skip to homecoming|おうちまで早送り
看完剩下的路，牠就回來|Watch the rest, then it’s home|残りの道を見たら帰ってきます
快轉去冒險|Fast-forward a trip|早送りで冒険
半分鐘看完一整趟|A whole trip in half a minute|まる一回を30秒で
快播那一天|Play that day fast|あの日を早回し
把去過的地方連起來看|Every stop, one after another|行った場所をつなげて見る
大家都出來了|Everyone’s out|みんな出てきました
其他的都回木屋休息了|The others went to rest in the hut|ほかの子は小屋で休んでいます
休息中|Resting|お休み中
在窩裡|At home|おうちの中
全部放出來|Let everyone out|みんな出す
{0} 隻一起住在窩裡|{0} hamsters living together|{0}匹いっしょに
只留{0}|Just {0}|{0}だけにする
其他的先回木屋休息|The others rest in the hut|ほかの子は小屋でお休み
放牠出來|Let it out|出してあげる
讓牠去休息|Let it rest|休ませる
牠會從木屋走出來|It walks out of the hut|小屋から歩いて出てきます
牠會走回木屋，不會不見|It walks into the hut, safe and sound|小屋に戻るだけ。いなくなりません
{0}從木屋走出來了|{0} walks out of the hut|{0}が小屋から出てきました
{0}回木屋休息了|{0} went into the hut to rest|{0}は小屋で休んでいます
偷偷帶回了{0}。|I sneaked something home: {0}.|こっそり{0}を持って帰った。
播放|Play|再生
暫停|Pause|一時停止
速度 {0} 倍|Speed ×{0}|速さ {0}倍
快播|Play fast|早回し
按住空的地方左右拖，可以移動鏡頭|Hold an empty spot and drag to look around|空いた所を押したまま左右に動かすと、見回せます
我替你轉了三圈|I spun three times for you|くるくる三回、おめでとうって
好厲害。瓜子分你一半|Wow. You can have half my seeds|すごい。種を半分あげる
那今天是很大的日子|Then today is a very big day|じゃあ今日は大きな日だ
晚安。棉花我先暖好|Goodnight. I’ll warm the cotton first|おやすみ。綿を温めておくね
你先睡，我看著|You sleep. I’ll keep watch|先に寝てて。見てるから
夢裡也留一個位子給你|There’s a spot for you in my dream|夢の中にも席を取っておくね
腳步聲一聽就知道是你|I knew those footsteps|足音ですぐ分かったよ
今天窩裡很安靜，你終於回來了|It was so quiet here. You’re back|静かだった。やっと帰ってきた
等很久了，才一下下而已|I waited ages. Well, a minute|ずっと待ってた。ちょっとだけ
早點回來，我哪裡都不去|Come back soon. I’m not going anywhere|早く帰ってきて。どこにも行かないから
路上小心大腳|Watch out for big feet|大きな足に気をつけて
門關上的聲音，我會數|I’ll count the times the door closes|ドアの音、数えて待ってる
過來，這團棉花是暖的|Come here, this cotton is warm|おいで、この綿あったかいよ
那今天就趴著，一起|Then let’s just lie down today|じゃあ今日は、いっしょにぺたんこ
不用說話也可以，我在這裡|You don’t have to talk. I’m here|話さなくていいよ。ここにいる
樹會發光，我看了一整晚|The tree glows. I watched all night|木が光るの。一晩じゅう見てた
禮物裡面有沒有瓜子？|Are there seeds in the present?|プレゼントの中、種いる？
紅帽子的人，有來過嗎？|Did the red hat person come yet?|赤い帽子の人、もう来た？
頭變重了，不過很好看|My head is heavier, but I look good|頭が重い。でも似合ってる
戴著它，影子都不一樣了|Even my shadow looks different|影まで、ちがって見える
再讓我照一下玻璃|Let me see myself in the glass again|もう一回、ガラスに映して
我也是。不要跟別人說|Me too. Don’t tell anyone|こっちも。だれにも言わないで
鬍鬚自己動起來了|My whiskers started moving by themselves|ひげが勝手に動いてる
再說一次，剛剛沒聽清楚|Say it again, I didn’t quite hear|もう一回。よく聞こえなかった
我知道。再說一次|I know. Say it again|知ってる。もう一回言って
今天有特別洗過臉|I washed my face specially today|今日は顔をよく洗ったからね
哪裡可愛？全部嗎？|Which part is cute? All of it?|どこがかわいい？ぜんぶ？
瓜子。大的那種|Sunflower seeds. The big kind|ひまわりの種。大きいやつ
現在吃，臉頰裡的等一下吃|Eat now, and the cheeks are for later|いま食べる。ほっぺの分はあとで
聽到「吃」就醒了|I heard “food” and woke up|「ごはん」で目が覚めた
哪裡都沒去，腳上的泥是本來就有的|Nowhere. The mud was already on my feet|どこにも。足の泥は最初からだよ
去了一個很遠的地方，走了八步|Somewhere far. Eight whole steps|とても遠い所。八歩も歩いた
祕密。照片裡有寫|Secret. It’s in the photos|ひみつ。写真に書いてある
我是{0}，這個窩的主人|I’m {0}, boss of this place|{0}だよ。ここの主です
{0}。你取的，忘了嗎？|{0}. You picked it, remember?|{0}。つけてくれたの、忘れた？
沒事，已經忘了。大概|It’s fine. I forgot already. Mostly|いいよ、もう忘れた。たぶん
給一顆爆米花就原諒你|One popcorn and you’re forgiven|ポップコーンひとつでゆるす
窗外的聲音，今天不一樣|The window sounds different today|窓の音、今日はちがうね
這裡是暖的，要不要進來？|It’s warm in here. Want to come in?|ここはあったかいよ。入る？
我在窗邊看過了，天很大|I checked the window. The sky is big|窓から見たよ。空、大きかった
你今天看起來也很大|You look very big today, too|今日も大きいね
早就看到你了|I saw you ages ago|とっくに見えてたよ
嗨。先洗一下臉|Hi. Let me wash my face first|やあ。まず顔を洗うね
這個問題，要想八步那麼久|I need eight steps to think about that|その質問、八歩ぶん考えたい
不知道，可是我覺得是|I don’t know, but I think yes|分からない。でも、そう思う
問木屑吧，它知道很多|Ask the wood chips, they know a lot|おがくずに聞いて。物知りだから
嗯嗯。聽不懂，但喜歡聽|Mm-hm. No idea, but I like listening|うんうん。分からないけど、好き
你的聲音震得鬍鬚癢癢的|Your voice makes my whiskers tickle|声でひげがくすぐったい
再說一點，我在聽|Tell me more, I’m listening|もっと話して。聞いてるよ
你肚子餓|you are hungry|おなかがすいている
現在是晚上|it is night|今は夜
你戴著{0}|you are wearing {0}|{0}を身につけている
今天是{0}|today is {0}|今日は{0}
今天也假裝沒有出門。|Again, I pretended I never went out.|今日も、出かけてないふりをした。
沒有人發現我不在。|Nobody noticed I was gone.|いないことに、だれも気づかなかった。
腳底還有一點木屑。|There’s still a wood chip on my foot.|足のうらに、まだ少しおがくずがある。
這件事只寫在這裡。|I’m only writing this here.|このことは、ここにだけ書く。
回家的時候，你的燈還亮著。|When I got home, your light was still on.|帰ったとき、まだ灯りがついていた。
下次想讓你也看看。|Next time I want you to see it too.|次はいっしょに見たい。
你的聲音，在很遠的地方也聽得到。|I can hear your voice from very far away.|遠くにいても、声は聞こえる。
回到窩裡，棉花還是暖的。|Back home, the cotton was still warm.|戻ったら、綿はまだあったかかった。
明天，還是先看到你再說。|Tomorrow, I’ll see you first, then decide.|明日も、まず顔を見てから。
在{0}，{1}|At {0}: {1}|{0}で、{1}
後來到了{0}，{1}|Then, at {0}: {1}|それから{0}で、{1}
黑黑的地方|A dark place|くらい所
只看得到兩點亮光，和我的腳|I could only see two lights and my feet|見えたのは、二つの光と自分の足だけ
很小聲的嗡——|A very quiet hmmm|とても小さな、ぶーん
綠色的海|A green sea|みどりの海
葉子比我高，走進去就看不到家|The leaves are taller than me|葉っぱが背より高くて、家が見えない
沙沙，沙沙沙|Rustle, rustle|さわさわ、さわさわ
很大的藍色|A very big blue|とても大きな青
上面什麼都沒有，看久了會暈|Nothing up there. I got dizzy looking|上には何もない。見ていると目が回る
呼——是風|Whoosh. That’s wind|ひゅう。風だ
白白的平原|A white plain|白い平原
亮到要瞇起眼睛，腳印特別清楚|So bright I squinted. Clear footprints|まぶしくて目を細めた。足あとがくっきり
安靜到聽得見自己眨眼|So quiet I could hear myself blink|まばたきの音が聞こえるくらい静か
木頭的草原|A field of wood|木の草原
一條一條的紋路，像乾掉的河|Long lines, like dried-up rivers|すじがたくさん。かわいた川みたい
叩、叩，是空心的|Knock, knock. It’s hollow|こん、こん。中は空っぽ
黃昏的顏色|The color of dusk|夕方の色
每樣東西都像剛烤好|Everything looks freshly baked|何もかも、焼きたてみたい
某個地方在咕嘟咕嘟|Something is bubbling somewhere|どこかで、ことこと
好紅的地方|A very red place|まっかな所
紅色的東西站在中間，像在等誰|A red thing stood there, waiting|赤いものが真ん中で、だれかを待ってた
咚、咚、咚|Thump, thump, thump|どん、どん、どん
顏色很多的地方|A place with many colors|色がたくさんの所
每走一步，就換一種顏色|A new color with every step|一歩ごとに色が変わる
好多聲音疊在一起|Lots of sounds on top of each other|いろんな音が重なってる
{0}。|{0}.|{0}。
聖誕帽|Santa hat|サンタ帽
毛球會跟著牠一晃一晃|The pom-pom bobs along with every step|歩くたびにぽんぽんが揺れる
小馴鹿|Little reindeer|ちびトナカイ
附贈一顆紅鼻子，晚上會亮|Comes with a red nose that glows at night|夜に光る赤い鼻つき
聖誕樹帽|Tree hat|ツリー帽
頭上頂著一整個十二月|All of December on one small head|頭の上に12月をまるごと
禮物緞帶|Gift ribbon|プレゼントリボン
把自己包成禮物送給你|Wrapped up as a present for you|自分を包んで、あなたへ
鏡餅帽|Mochi hat|鏡もち帽
兩層年糕加一顆橘子，要坐穩|Two rice cakes and a mandarin. Sit still|おもち二段にみかん。動かないで
小瓜皮帽|Fortune cap|おめでた帽
恭喜發財，瓜子拿來|Happy New Year. Seeds, please|あけましておめでとう。種をください
醒獅頭套|Lion dance hood|獅子舞ずきん
咚咚鏘！眼睛會眨的那種|Dum dum clang! The kind that blinks|ドンドンジャン！まばたきするやつ
愛心髮箍|Heart headband|ハートのカチューシャ
兩顆心在頭上彈來彈去|Two hearts bouncing on springs|ハートがふたつ、ぴょんぴょん
櫻花花圈|Cherry blossom crown|桜の花かんむり
走過的地方會有花瓣|Leaves petals wherever it walks|歩いたあとに花びらが残る
草帽|Straw hat|麦わら帽子
夏天的味道是稻草和西瓜|Summer smells of straw and watermelon|夏はわらとスイカのにおい
柚子帽|Pomelo hat|ザボン帽
吃完柚子，皮當然要戴在頭上|You eat the pomelo, then you wear it|食べたら、皮はかぶるもの
南瓜帽|Pumpkin hat|かぼちゃ帽
挖空了，剛好一顆頭|Hollowed out to fit one head|くりぬいたら頭にぴったり
小女巫帽|Little witch hat|ちび魔女の帽子
帽子裡什麼都沒有，真的|There is nothing in the hat. Honest|中には何もいない。ほんとに
生日帽|Birthday hat|おたんじょうび帽
今天牠說了算|Today it makes the rules|今日はこの子が王さま
小領結|Bow tie|ちょうネクタイ
隨時可以去開會|Ready for a meeting at any time|いつでも会議に出られる
畫家帽|Beret|ベレー帽
歪一點才有靈感|Ideas come when it sits crooked|ななめにすると、ひらめく
圓眼鏡|Round glasses|まるめがね
看起來突然讀過很多書|Suddenly looks very well read|急にたくさん本を読んだ顔
青蛙帽|Frog hat|かえる帽
旅行的時候戴，會被當成同類|Wear it on trips to pass as a frog|旅先でなかまと間違えられる
小皇冠|Small crown|ちいさな王冠
這個窩，歸牠管|This place has a ruler now|このおうちの主
聖誕節|Christmas|クリスマス
新年|New Year|お正月
農曆新年|Lunar New Year|旧正月
情人節|Valentine’s Day|バレンタイン
櫻花季|Cherry blossom season|お花見
夏日祭|Summer festival|夏まつり
中秋節|Mid-Autumn|お月見
萬聖節|Halloween|ハロウィン
生日|Birthday|おたんじょうび
{0}的禮物：{1}|{0} gift: {1}|{0}のプレゼント：{1}
牠已經戴上了，在「衣櫥」可以換|Already wearing it. Change it in Wardrobe|もう身につけたよ。「クローゼット」で替えられる
聖誕樹下有禮物：{0} 顆瓜子|Under the tree: {0} seeds|ツリーの下に種{0}つぶ
收到{0}，馬上戴起來了。|Got the {0} and put it on at once.|{0}をもらって、すぐ身につけた。
聖誕樹下有一包瓜子，上面寫著牠的名字。|A bag of seeds was under the tree with its name on.|ツリーの下に、名前の書かれた種の包み。
換到了{0}。|Traded seeds for the {0}.|種で{0}を手に入れた。
脫下來，收好了|Taken off and put away|ぬいで、しまった
牠對著玻璃照了好久，超喜歡|It keeps checking its reflection in the glass. It loves this|ガラスに映る自分をずっと見てる。大のお気に入り
牠歪頭看了看自己，挺胸了|It takes a look, then stands a little taller|首をかしげて、むねをはった
節日佈置|Holiday decorations|季節のかざり
現在是{0}|Now: {0}|いまは{0}
節日到了會自己換|Changes by itself on holidays|季節の日に自動で変わる
衣櫥|Wardrobe|クローゼット
{0}限定，還有 {1} 天|{0} only, {1} days left|{0}限定、あと{1}日
戴著|On|着用中
下一件|Next|つぎ
脫下|Take off|はずす
戴上|Put on|つける
買下|Buy|買う
瓜子不夠|Too few|足りない
怎麼拿|Get it|入手
牠正戴著|Wearing it now|いま身につけてる
已經是牠的了|Already yours|もう持ってる
滿月、第一百天和每年生日會收到|A gift on day 30, day 100 and every birthday|30日目、100日目、毎年の誕生日にもらえる
{0} 顆瓜子，隨時都在|{0} seeds, always in stock|種{0}つぶ、いつでも
{0} 顆瓜子，{1}限定，剩 {2} 天|{0} seeds, {1} only, {2} days left|種{0}つぶ、{1}限定、あと{2}日
{0} {1}，{2} 顆瓜子|{0} {1}, {2} seeds|{0} {1}、種{2}つぶ
{0} {1}，打開遊戲就送|{0} {1}, a free gift|{0} {1}、ひらくともらえる
誰愛穿|Fans|好きな子
戴出門，比較常遇見{0}。|On trips it attracts {0}.|おでかけで{0}に会いやすい。
戴出門，會吸引還沒見過的朋友。|On trips it attracts new friends.|おでかけで、まだ見ぬ友だちがよってくる。
帶上小圍巾才走得到|It needs the little scarf to get there|小さなマフラーがあれば行ける
帶上小提燈，比較容易遇見|Easier to meet with the lantern|ちょうちんがあると会いやすい
帶上荷葉傘，比較常去那裡|It goes there more often with the leaf umbrella|はすの葉の傘があるとよく行く
圖鑑多了 {0} 位新朋友|{0} new friends in the book|図鑑に新しい友だちが{0}ひき
肚子圓圓的，安安靜靜|A round belly, all quiet|まんまるおなか。静かにしてる
寶寶偶爾動一下|The baby moves now and then|赤ちゃんがときどき動く
聽到小小的心跳|A tiny heartbeat|小さな心音が聞こえる
快要出來了|Almost here|もうすぐ会える
保溫|Warm|あたためる
摸摸肚子|Pat belly|おなかなでる
說話|Talk|話しかける
送出|Send|送る
跟牠說話|Talk to it|話しかける
牠聽得懂一點點|It understands a little|すこしだけ分かる
圖鑑|Friends|図鑑
家族|Family|かぞく
收拾行李|Pack a bag|荷造り
圖鑑新朋友：{0}|New friend: {0}|図鑑に新しい友だち：{0}
帶了 {0} 樣|{0} packed|{0}つ入れた
包袱是空的|The bag is empty|包みは空っぽ
瓜子 {0} 顆|{0} seeds|種 {0}つぶ
行李|Bag|荷物
還沒放|Empty|まだ空
放好了|Packed|入れた
有了|Owned|持ってる
{0} 顆|{0}|{0}粒
瓜子不夠，去向日葵那邊看看|Not enough seeds. Check the sunflowers|種が足りない。ひまわりを見てみて
把{0}放進包袱了|Packed: {0}|{0}を包みに入れた
花還小，再等一下|The flowers are still small|花はまだ小さい
花槽裡還沒長東西|Nothing has grown in the planter yet|プランターにはまだ何もない
收到 {0} 顆瓜子，可以換行李|Picked {0} seeds to trade for supplies|種を{0}つぶとれた。荷物と交換できる
在陪你|With you|いっしょ
糯米糍|Mochi|だいふく
雪白|Snow white|ゆきしろ
像剛落下來的雪，耳朵裡是粉紅色|Like fresh snow, with pink inside the ears|ふりたての雪みたい。耳の中はピンク
後面那是誰？|Who is that behind me?|うしろにいるの、だれ？
臉頰存貨|Cheek stash|ほっぺの貯金
以為吃完了，其實還有|You thought it was all gone. It was not|食べ終わったと思ったら、まだあった
從臉頰裡掏出一顆瓜子|Pulled a seed out of its cheek|ほっぺから種をひとつ取り出した
媽媽親了親寶寶，回木屋休息了|Mum kisses the baby and goes to rest in the hut|ママは赤ちゃんにキスして、小屋へ休みにいった
吃遍整條街的瓜子|Has tasted every seed on the street|町じゅうの種を食べた
大福|Puff|おもち
棉花|Cotton|わた
小白|Whitey|シロ
栗子|Chestnut|くり
寶寶|Baby|赤ちゃん
再迎接一個寶寶|Welcome another baby|もうひとり迎える
不知道會是什麼毛色|Who knows what coat it will have|どんな毛色かはお楽しみ
毛色 {0}|Coats {0}|毛色 {0}
換牠來陪你|Spend time with this one|この子と過ごす
其他倉鼠會繼續住在窩裡|The others stay at home|ほかの子もそのまま暮らす
長大了|Grown up|おとな
換{0}來陪你|{0} is with you now|{0}といっしょ
暖暖的，媽媽放鬆下來了|Nice and warm. Mum relaxes|あったかい。ママがほっとした
咚咚。裡面踢了回來|Knock knock. A tiny kick back|とんとん。中からキックが返ってきた
牠往你的聲音靠過來|It leans toward your voice|声のほうに寄ってきた
肚子暖暖的，媽媽瞇起眼睛|A warm belly. Mum closes her eyes|おなかぽかぽか。ママが目を細めた
咚、咚|Tap, tap|こん、こん
牠好像在聽|It seems to be listening|聞いているみたい
媽媽好像有點冷|Mum looks a little cold|ママがちょっと寒そう
寶寶在踢，想有人回應|The baby is kicking. Say hello back|赤ちゃんがけってる。返事してあげて
好像想聽你說話|It wants to hear your voice|声が聞きたいみたい
要生了！|The baby is coming!|生まれる！
{0}出生了。|{0} was born.|{0}が生まれた。
是「{0}」毛色|It has the {0} coat|「{0}」の毛色だ
牠叫{0}，可以在設定改名|Its name is {0}. Rename it in Settings|名前は{0}。設定で変えられるよ
牠叫{0}，在「家族」可以換牠陪你|Its name is {0}. Find it under Family|名前は{0}。「かぞく」で会えるよ
{0}來玩了|{0} came to visit|{0}が遊びに来た
請牠吃瓜子|Share seeds|種をごちそう
牠會留下謝禮|It will leave a thank-you|お礼を置いていくかも
{0}留下{1}，放進包袱了|{0} left you: {1}. It is in the bag|{0}が{1}をくれた。包みに入れたよ
{0}留下 {1} 顆瓜子|{0} left {1} seeds|{0}が種を{1}つぶくれた
{0}來家裡玩，一起嗑了瓜子。|{0} visited and shared some seeds.|{0}が遊びに来て、種を食べた。
揮揮手|Just wave|手をふる
下次再來|Come again soon|またおいで
{0}揮揮手回家了|{0} waved and went home|{0}は手をふって帰った
牠歪著頭在想……|It tilts its head, thinking…|首をかしげて考え中……
牠好像沒聽清楚|It did not quite catch that|よく聞こえなかったみたい
今天說太多話了，晚點再聊|Too much talking for now. Try again later|今日はおしゃべりしすぎ。またあとで
動物圖鑑|Animal friends|どうぶつ図鑑
跟{0}說點什麼|Say something to {0}|{0}に何か話す
牠聽不懂全部，但會用自己的方式回答|It will not get every word, but it will answer in its own way|ぜんぶは分からないけど、この子なりに答えるよ
剛搬來，還在認識新家|Just moved in, looking around|引っこしてきたばかり
一隻小倉鼠|A little hamster|ちいさなハムスター
窩裡來了一隻小倉鼠|A little hamster has moved in|おうちに小さなハムスターが来た
咦？窩裡來了一隻小倉鼠|Oh? A little hamster has moved in|あれ？小さなハムスターが来てる
暖暖的，牠放鬆下來了|Nice and warm. It relaxes|あったかい。ほっとした
牠喜歡你這樣摸|It likes that|そのなで方、好きみたい
牠瞇起眼睛|Its eyes close a little|目を細めた
毛好軟|So soft|ふわふわ
牠好像有點冷|It looks a little cold|ちょっと寒そう
牠想你摸摸|It wants a pat|なでてほしそう
咦？肚子圓了一點……有寶寶了！|Oh? A rounder belly… a baby is on the way!|あれ？おなかがまるい……赤ちゃんだ！
倉鼠媽媽|Mama hamster|ハムスターのママ
向日葵都熟了|Sunflowers are ready|ひまわりが満開
窩裡有一位倉鼠媽媽|Mama hamster is resting at home|ママがおうちで休んでる
咦？窩裡來了一位倉鼠媽媽|Oh? Mama hamster has come to stay|あれ？ママハムスターが来てる
寶寶毛換好了，露出真正的毛色|The baby fluff grew into its true coat|赤ちゃんの毛が、本当の毛色に
招牌動作|Signature move|おはこ
每種性格都不一樣|Every personality has its own|性格ごとにちがう
碰鼻子|Nose boop|鼻つん
倉鼠之間的早安|How hamsters say good morning|ハムスター同士のおはよう
陪媽媽|Keeping mum company|ママのそばに
靠著媽媽聽聲音|Listening beside mum|おなかの音を聞いている
跟花說話|Flower chat|花とおしゃべり
向日葵點了一下頭|The sunflower nodded|ひまわりがうなずいた
客人來了|A guest|お客さま
說是在路上認識的|They met on the road|旅先で知り合ったらしい
靠著媽媽，在聽寶寶的聲音|Leaning on the belly, listening for the baby|おなかに寄りかかって、赤ちゃんの音を聞いてる
在跟向日葵說話|Talking to a sunflower|ひまわりに話しかけてる
第一眼就看到你|The first thing it sees is you|最初に見えたのは、きみ
菇菇森林|Mushroom forest|きのこの森
菇仙|Old Cap|きのこ仙人
在森林裡住了三百年，記得每一場雨|300 years in the forest, and it remembers every rain|森に三百年。どの雨もおぼえている
菇仙說，牠上次來的時候還在媽媽肚子裡|Old Cap says last time it was still in mum’s belly|仙人いわく、前はまだママのおなかの中だった
孢子落地的聲音，沙……|Spores landing, shhh…|胞子が落ちる音、さら……
每一朵菇都比家裡的吊燈還高|Every mushroom is taller than the lamp at home|どのきのこも家のランプより高い
有人在地底下打呼|Someone is snoring underground|地面の下で誰かがいびき
慢慢說這裡是牠老家|Inch says this is its home town|のろのろの実家はここらしい
滴答，是昨天的雨|Drip. That is yesterday's rain|ぽたん、昨日の雨だ
苔球|Moss ball|苔玉
上一隻|Previous|まえ
下一隻|Next|つぎ
從旁邊看|Side view|よこから
用牠的眼睛看|Its eyes|この子の目
在哪|Where|場所
線索|Clue|ヒント
見過|Met|会った
{0} 次|{0}×|{0}回
認識了|Acquainted|知り合い
熟了|Friends|なかよし
好朋友|Best friends|大親友
{0}。愛吃{1}。|{0}. Loves: {1}.|{0}。好物は{1}。
豆豆|Biscuit|まめ
聞過整條街的柴犬|A shiba who has sniffed the whole street|町じゅうを嗅いだ柴犬
阿刺|Prickle|はりぼう
緊張的時候會變成一顆球|Turns into a ball when nervous|緊張すると丸くなる
月兔|Moon Rabbit|月うさぎ
搗完麻糬，下來走一走|Finished pounding mochi, out for a stroll|餅つきのあと、ひと散歩
龜伯|Old Tuck|かめじい
走過最遠的路是昨天|The farthest it ever walked was yesterday|いちばん遠くまで歩いたのは昨日
咕咕|Hoot|ほうほう
白天睡覺，晚上背詩|Sleeps by day, recites poems by night|昼は寝て、夜は詩をよむ
阿松|Nutty|どんぐり
總是忘記自己把東西藏在哪|Always forgets where it hid things|どこに隠したかいつも忘れる
烏先生|Mr. Crow|からす先生
收藏會發亮的東西|Collects shiny things|光るものを集めている
呷呷|Waddle|がーこ
穿著雨鞋，但其實不怕水|Wears rain boots, though it likes getting wet|長ぐつだけど、ぬれても平気
橫橫|Sidey|よこよこ
把瓶蓋當成透天厝的寄居蟹|A hermit crab in a bottle-cap mansion|びんのふたが豪邸のヤドカリ
狸太|Tanta|ぽん太
頭上的葉子其實沒有用|The leaf on its head does nothing at all|頭の葉っぱに効果はない
小狐|Kit|こんこ
問路其實是想跟你一起走|Asks for directions so you will walk along|道を聞くのは一緒に歩きたいから
蜜蜜|Honey|はちみ
今天也在加班的蜜蜂|A bee working overtime again|今日も残業のミツバチ
阿壁|Wally|かべすけ
住在牆上的壁虎|A gecko who lives on the wall|壁に住むヤモリ
三兄弟|The Trio|三兄弟
一起搬一塊餅乾，方向都不一樣|Carry one cookie in three directions|一枚のクッキーを三方向へ運ぶ
絲絲|Silky|いとこ
正在織一條很長的圍巾|Knitting a very long scarf|とても長いマフラーを編んでいる
金金|Goldie|きんきん
記得所有事的金魚，只是不說|A goldfish who remembers everything and says nothing|ぜんぶ覚えているけど言わない金魚
泡泡|Bubbles|ゆぶね
走到哪裡，哪裡就是溫泉|Wherever it sits becomes a hot spring|座ったところが温泉になる
絲絲在檯燈下織圍巾|Silky knits under the desk lamp|いとこが電気スタンドの下で編み物
毛線滾過去的聲音，咕嚕咕嚕|A ball of yarn rolling, brrr|毛糸が転がる音、ころころ
三兄弟各自往不同方向搬餅乾|The Trio pull a cookie three ways|三兄弟がクッキーを別々の方向へ
「往左！」「往右！」「等等我！」|"Left!" "Right!" "Wait for me!"|「左！」「右！」「待ってー！」
三兄弟在流理臺開會|The Trio hold a meeting by the sink|三兄弟が流し台で会議中
「這次真的往左！」|"This time, really left!"|「今度こそ左！」
阿壁從牆上下來打招呼|Wally came down the wall to say hi|かべすけが壁から下りてきた
嘖、嘖、嘖|Tsk, tsk, tsk|チッ、チッ、チッ
跟金金玩誰先眨眼，輸了|Lost a staring contest with Goldie|きんきんとにらめっこ。負けた
咕嘟。咕嘟。|Blub. Blub.|ぷくぷく。
豆豆把牠從頭聞到尾|Biscuit sniffed it from nose to tail|まめに頭からしっぽまで嗅がれた
哈、哈、哈、哈|Pant, pant, pant|はっ、はっ、はっ
蜜蜜說下班了再聊|Honey says, let's chat after work|はちみ「仕事のあとでね」
嗡嗡嗡，好忙好忙|Bzzz, busy, busy|ぶんぶん、忙しい忙しい
幫阿松找牠藏起來的橡實|Helped Nutty look for a hidden acorn|どんぐりの隠した実を一緒に探した
「明明就在這裡啊」|"I am sure it was here"|「ここのはずなのに」
橫橫請牠參觀新家|Sidey gave a tour of the new house|よこよこが新居を案内してくれた
叩叩，有人在家嗎|Knock knock, anyone home?|とんとん、ごめんくださーい
跟龜伯一起曬太陽，誰都沒說話|Sunbathed with Old Tuck. Nobody spoke|かめじいと日なたぼっこ。無言
……呼。|…Phew.|……ふう。
阿刺縮成一顆球，過很久才打開|Prickle curled up and took ages to open|はりぼうが丸まって、なかなか開かない
窸窣、窸窣|Rustle, rustle|かさ、かさ
阿松又忘記埋在哪裡了|Nutty forgot where it buried it, again|どんぐりがまた埋めた場所を忘れた
挖、挖、挖|Dig, dig, dig|ほり、ほり、ほり
蜜蜜指路，說左邊的花比較甜|Honey says the flowers on the left are sweeter|はちみによると左の花のほうが甘い
嗡——這邊這邊|Bzzz, this way|ぶーん、こっちこっち
跟呷呷比賽踩水窪|A puddle-stomping contest with Waddle|がーこと水たまりジャンプ対決
啪嗒！啪嗒！|Splash! Splash!|ばしゃっ！ばしゃっ！
龜伯說這個水窪以前是海|Old Tuck says this puddle used to be the sea|かめじいいわく、ここは昔、海だった
水滴落下，過很久才有回音|A drop falls. The echo takes a while|しずくが落ちて、だいぶ後にこだま
豆豆喝了一口月亮|Biscuit drank a sip of the moon|まめが月をひとくち飲んだ
噗嚕噗嚕，甩了一身水|Flap flap, water everywhere|ぶるぶるっ、水しぶき
烏先生拿瓶蓋跟牠換一個祕密|Mr. Crow traded a bottle cap for a secret|からす先生がびんのふたと秘密を交換
嘎。成交。|Caw. Deal.|カァ。取引成立。
狸太用葉子付錢，店員沒有收|Tanta tried to pay with a leaf|ぽん太が葉っぱで払おうとした
「這明明是一千元」|"But it is a big bill!"|「千円札なのに」
豆豆在門口等人，尾巴沒停過|Biscuit waits at the door, tail never stopping|まめが入口で待っている。しっぽ全開
叮咚——不是，再等|Ding-dong. Not them. Keep waiting|ピンポーン。ちがった、もう少し
烏先生在看哪一包最亮|Mr. Crow is choosing the shiniest bag|からす先生が一番光る袋を吟味中
塑膠袋沙沙響|A plastic bag crinkles|ビニール袋がかさかさ
咕咕念了一首很短的詩|Hoot recited a very short poem|ほうほうが短い詩をよんだ
咕、咕——|Hoo, hooo|ほう、ほーう
烏先生展示牠的收藏|Mr. Crow showed off its collection|からす先生のコレクション拝見
叮，是一顆鈕扣|Tink. A button|ちりん、ボタンだった
月兔分了一口麻糬給牠|Moon Rabbit shared a bite of mochi|月うさぎがお餅をひとくちくれた
咚、咚、咚，有人在月亮上|Thump, thump. Someone is up on the moon|ぺたん、ぺたん、月に誰かいる
小狐帶路，繞了三圈|Kit led the way, in three circles|こんこの道案内で三周した
樹葉在腳下脆脆的|Leaves crunch underfoot|足もとで葉っぱがぱりぱり
咕咕在這裡也有一根樹枝|Hoot keeps a branch here too|ほうほうの枝は森にもある
遠遠的，咕——|Far away, hooo|遠くで、ほーう
泡泡泡在熱熱的水裡，叫牠也來|Bubbles is soaking and calls it over|ゆぶねがお湯の中から手まねき
噗嚕……好舒服……|Blub… so nice…|ぶくぶく……いい湯だ……
阿刺背上插了三朵菇，自己不知道|Prickle has three mushrooms on its back and no idea|はりぼうの背中にきのこが三本。本人は知らない
噓，不要告訴牠|Shh, do not tell it|しーっ、内緒だよ
晚上|At night|夜
聽說晚上會出現在{0}|Seen at night: {0}|夜、{0}に出るらしい
聽說白天會出現在{0}|Seen by day: {0}|昼、{0}に出るらしい
聽說會出現在{0}|Often seen: {0}|{0}に出るらしい
便當|Lunch|お弁当
紅蘿蔔便當|Carrot bento|にんじん弁当
力氣變多，多逛一個地方|Extra energy: one more stop|元気が出て、もう一か所
瓜子糰子|Seed dango|たね団子
愛啃東西的都會來|Every nibbler comes running|かじる子がやって来る
麵包屑|Bread crumbs|パンくず
會飛的和會搬的都愛|For flyers and carriers|飛ぶ子と運ぶ子の好物
小魚乾|Dried fish|にぼし
尾巴長的都聞得到|Long tails can smell it|しっぽの長い子に届く
露水果凍|Dew jelly|つゆゼリー
喜歡水和花蜜的最愛|For fans of water and nectar|水と蜜が好きな子の好物
護身符|Charm|お守り
四葉草護身符|Clover charm|クローバーのお守り
一定會帶東西回來|Always brings something home|かならずお土産がある
鈴鐺護身符|Bell charm|すずのお守り
走到哪裡都有朋友|A friend at every stop|行く先々に友だち
道具|Gear|道具
荷葉傘|Leaf umbrella|はすの葉の傘
專挑有水有草的地方|Heads for water and grass|水辺と草むらへ
小圍巾|Little scarf|小さなマフラー
敢走到更遠的菇菇森林|Brave enough for the mushroom forest|遠くのきのこの森まで行ける
小提燈|Lantern|ちょうちん
天黑以後才出門|Leaves after dark|暗くなってから出発
備用底片|Spare film|予備フィルム
多拍幾張牠眼裡的世界|More shots through its eyes|この子の目線の写真がふえる
傲嬌|Tsundere|ツンデレ
嘴上說不要，臉頰卻很誠實|Says no, but the cheeks say yes|口ではいや、ほっぺは正直
哼……再摸一下也可以|Hmph… you may pet me a bit more|ふん……もう少しなら、なでてもいい
才不是因為你叫我|I was coming anyway|呼ばれたから来たんじゃないし
才沒有在等你|I was not waiting for you|べつに待ってないし
也沒有很漂亮啦。|It was not even that pretty.|べつにきれいでもないし。
只是剛好路過而已。|I was just passing by.|たまたま通っただけ。
……下次想帶你來。|…I want to bring you next time.|……今度つれてきたい。
膽小鬼|Scaredy-cat|こわがり
一點聲音就躲起來，但會偷偷看你|Hides at every sound, then peeks at you|音がすると隠れて、そっとのぞく
這是……你的手吧？|That is… your hand, right?|これ……きみの手だよね？
確定安全，才慢慢走過來|Checks twice, then creeps over|安全を確かめてから、そろそろ来る
剛剛那是什麼聲音？|What was that sound?|いまの音、なに？
腳抖抖的，但是有走完。|My legs shook, but I made it.|足がふるえたけど、歩ききった。
躲在後面看了很久。|I watched from behind something for ages.|かげからずっと見てた。
想回家了……再看一眼。|I want to go home… one more look.|もう帰りたい……あとひと目だけ。
黏人精|Clingy one|あまえんぼう
最喜歡的地方是你旁邊|Its favourite place is next to you|いちばん好きな場所はきみのとなり
不要停、不要停|Do not stop, do not stop|やめないで、やめないで
叫我？我來了！|You called? Coming!|呼んだ？いま行く！
再看我一下嘛|Look at me a bit more|もうちょっと見ててよ
如果你也在就好了。|I wish you were here too.|きみもいたらよかったのに。
想第一個告訴你。|I wanted to tell you first.|いちばんにきみに話したい。
這張是拍給你看的。|I took this one for you.|これはきみに見せたくて撮った。
吃貨|Foodie|くいしんぼう
什麼都先聞一聞，看能不能吃|Sniffs everything to see if it is food|なんでもまず嗅ぐ。食べられるかな
摸完有東西吃嗎？|Are there snacks after this?|なでたあと、おやつある？
開飯了嗎？|Is it dinner time?|ごはん？
空氣裡好像有瓜子味|I smell seeds in the air|空気から種の匂いがする
不知道能不能吃。|I wonder if it is edible.|食べられるのかな。
咬了一口，沒有味道。|I took a bite. No taste.|かじってみた。味はしない。
肚子叫得比這裡還大聲。|My tummy was louder than this place.|おなかの音のほうが大きかった。
懶骨頭|Lazybones|なまけもの
能趴著就不站著|Why stand when you can lie down|立つより寝そべりたい
就這樣，摸到明天吧|Yes. Until tomorrow, please|そのまま、明日までおねがい
……用走的好遠|…It is so far to walk|……歩くと遠いなあ
走到一半，算了|Halfway there. Never mind|途中まで来たけど、もういいや
這裡很好躺。|Good place to lie down.|ここ、寝ころぶのにいい。
走好久，休息了三次。|A long walk. I rested three times.|遠かった。三回休んだ。
下次用想像的就好。|Next time I will just imagine it.|次は想像だけでいいや。
搗蛋鬼|Troublemaker|いたずらっ子
木屑就是用來踢的|Wood chips are for kicking|おがくずはけるためにある
嘿嘿，抓不到我|Hehe, cannot catch me|へへ、つかまらないよ
先數到三再過去|Counts to three before coming|三つ数えてから行く
踢木屑，然後裝沒事|Kicks wood chips, then acts innocent|おがくずをけって、知らん顔
偷偷留了一個腳印。|I left a secret footprint.|こっそり足あとを残した。
不是我弄倒的。|I did not knock that over.|倒したの、ぼくじゃないよ。
換個位置，看誰發現。|I moved it. Let us see who notices.|場所を変えた。誰が気づくかな。
天然呆|Airhead|てんねん
常常忘記自己要做什麼|Often forgets what it was doing|何をするつもりだったか忘れがち
咦，什麼時候開始摸的？|Oh, when did you start petting me?|あれ、いつからなでてた？
是在叫我嗎？還是別人？|Me? Or someone else?|ぼく？それともほかの子？
我剛剛要做什麼？|What was I about to do?|いま何しようとしてたっけ？
其實是迷路才來的。|I got here by being lost.|じつは迷って着いた。
跟牆壁打了招呼。|I said hello to the wall.|壁にあいさつした。
忘了按快門，幸好有拍到。|Forgot the shutter. It worked anyway.|シャッター忘れた。でも撮れてた。
偵探|Detective|たんてい
每個腳印都要查清楚|No footprint goes unchecked|どの足あとも見のがさない
嗯，指紋和昨天一樣|Hm, same fingerprints as yesterday|ふむ、指紋は昨日と同じ
有新的線索？|A new clue?|新しい手がかり？
這個腳印……是我自己的|This footprint… is mine|この足あと……自分のだ
這裡一定有祕密。|There is a secret here for sure.|ここにはきっと秘密がある。
記下來了，很可疑。|Noted. Very suspicious.|メモした。とてもあやしい。
線索又多一條。|One more clue.|手がかりがまたひとつ。
舞王|Dancer|ダンサー
心裡一直有音樂|There is always music in its head|心の中はいつも音楽
跟著你的手打拍子|Keeps the beat with your hand|きみの手でリズムをとる
用舞步走過去|Dances its way over|ステップしながら行く
音樂來了！|Here comes the music!|音楽きた！
這裡的回音很適合跳舞。|The echo here is good for dancing.|ここの響きは踊りにいい。
忍不住扭了一下。|I could not help a little wiggle.|つい腰がゆれた。
影子也在跳。|My shadow danced too.|影も踊ってた。
哲學家|Philosopher|てつがくしゃ
看著滾輪就能想一個下午|Can ponder the wheel all afternoon|回し車を見て午後じゅう考える
手，是從哪裡來的呢|Where do hands come from?|手はどこから来るのだろう
聽見了，所以你存在|I hear you, therefore you are|聞こえた、ゆえにきみはいる
滾輪有沒有盡頭？|Does the wheel ever end?|回し車に終わりはあるのか？
大的東西，也會覺得自己小嗎？|Do big things ever feel small?|大きいものも、自分を小さいと思うのかな。
原來世界有轉角。|So the world has corners.|世界には曲がり角があった。
看久了，它也在看我。|I looked long enough. It looked back.|見つめていたら、向こうも見ていた。
夜貓子|Night owl|よるがた
天一黑就精神百倍|Wide awake once it gets dark|暗くなると元気いっぱい
白天摸，有點想睡|Petting by day makes me sleepy|昼なでられると眠くなる
晚上叫我會更快喔|I am faster at night, you know|夜ならもっと早く来るよ
天黑了，開工|It is dark. Time to start|暗くなった。活動開始
天黑以後比較好看。|It looks better after dark.|暗いほうがきれい。
光太亮，瞇著眼看。|Too bright. I squinted.|まぶしくて、目を細めた。
晚上的這裡才是真的。|This is the real place, at night.|夜のここが本物。
硬漢|Tough guy|マッチョ
每天都在鍛鍊|Trains every day|毎日きたえている
這點程度，再用力一點|Is that all? Harder|そのくらいか？もっと強く
收到，馬上到！|Copy. On my way!|了解、すぐ行く！
三、二、一，再一組！|Three, two, one, one more set!|さん、に、いち、もう一セット！
爬上來花了三分鐘，輕鬆。|Climbed up in three minutes. Easy.|三分で登った。楽勝。
這座山，我征服了。|I have conquered this mountain.|この山は制覇した。
腳有點酸，但不說。|My legs ache, but I will not say so.|足が痛いけど、言わない。
布丁|Pudding|プリン
奶茶|Milk Tea|ミルクティー
豆皮|Tofu Skin|おあげ
橘子|Tangerine|みかん
南瓜|Pumpkin|かぼちゃ
柚子|Pomelo|ゆず
夕陽|Sunset|ゆうひ
湯圓|Tangyuan|しらたま
小雪|Snowy|こゆき
湯丸|Dumpling|おだんご
鹽巴|Salt|しお
斑馬|Zebra|しまうま
年輪|Baumkuchen|バウム
跳繩|Ropey|なわとび
公路|Route|ルート
蜜桃|Peach|もも
草莓|Strawberry|いちご
泡芙|Puff|シュー
粉圓|Boba|タピオカ
豆腐|Tofu|とうふ
白玉|Pearl|はくぎょく
雲朵|Cloud|くも
米粒|Rice|こめつぶ
芝麻|Sesame|ごま
木炭|Charcoal|すみ
可樂|Cola|コーラ
黑糖|Brown Sugar|くろみつ
銀河|Galaxy|ぎんが
宇宙|Cosmo|うちゅう
北斗|Dipper|ほくと
金黃底、咖啡斑，最經典|Gold with brown spots, the classic|金色に茶色の斑点。いちばんの定番
一身夕陽色，斑點只剩幾顆|All sunset, with only a few spots left|夕焼け色で、斑点はほんの少し
雪花|Snow|スノー
白底黑點，像踩過雪地|White with black dots, like tracks in snow|白に黒い点。雪の足あとみたい
直線|Stripe|ストライプ
背上一條奶油色的路|A creamy road down its back|背中にクリーム色の一本道
白化|Albino|アルビノ
蜜桃底、焦糖紋，粉紅眼睛|Peach with caramel bands and pink eyes|桃色にキャラメルの帯、ピンクの目
暴風雪|Blizzard|ブリザード
一點花紋都沒有，像剛捏好的麻糬|No pattern at all, like fresh mochi|模様なし。つきたてのお餅みたい
黑夜|Night|ナイト
炭黑色，只有眼睛亮亮的|Charcoal, with only the eyes glowing|炭の色。目だけがきらり
星空|Starry sky|星空
傳說中的花色，身上有會亮的星星|The legend: it has glowing stars|伝説の色。体に光る星がある
寵物 cam 2×2|Pet cam 2×2|ペットカメラ 2×2
看直播|Watch live|中継を見る
叫牠回家|Call home|呼びもどす
？？？|???|？？？
冒險|Trips|ぼうけん
佈置|Decor|もようがえ
牠在{0}|It’s at: {0}|いまは「{0}」
假裝沒看到|Look away|見ないふり
轉過身，牠就會溜出去|Turn around and it slips out|うしろを向くと、抜け出します
今日回顧|Today’s recap|今日のふりかえり
上次的回顧|Last recap|前回のふりかえり
{0} 張照片|{0} photos|写真 {0}枚
還沒有照片|No photos yet|まだ写真なし
相簿|Album|アルバム
帶牠去你的世界|Into your world|あなたの世界へ
選張照片，牠會自己看、自己說|Pick a photo. It looks and talks|写真を選ぶと、見て、話します
選張照片，牠會走進去|Pick a photo. It walks in|写真を選ぶと、入っていきます
窩裡空空的|Nobody home|おうちはからっぽ
冒險回來了，有新照片|Back from a trip, with photos|ぼうけんから帰宅。新しい写真あり
帶回{0}了，可以擺在層板上|Brought home: {0}. Put it on the shelf|{0}を持ち帰った。棚に飾れます
聽到你叫牠，趕快跑回來|It heard you and ran home|声が聞こえて、走って帰ってきた
Lv.{0} 解鎖|Unlocks at Lv.{0}|Lv.{0} で解放
使用中|In use|使用中
換上{0}了|Now showing: {0}|{0}に替えた
層板|Shelf|棚
擺了 {0} 件|{0} on show|{0}個 飾り中
還沒有紀念品|No souvenirs yet|おみやげはまだ
牆上的照片|Photo on the wall|壁の写真
按一下拿下來|Tap to take down|押すとはずす
看回顧時按圖釘|Tap the pin in a recap|ふりかえりでピンを押す
擺出來了|On the shelf|飾り中
收起來了|Put away|しまってある
牠不在家，先叫牠回來吧|It’s out. Call it home first|おでかけ中。先に呼びもどして
朋友|Friends|ともだち
今天的願望實現了：{0}|Today’s wish came true: {0}|今日のねがい、かなった：{0}
今天的願望：{0}|Today’s wish: {0}|今日のねがい：{0}
？|?|？
{0}，見過 {1} 次|{0}. Met {1}×|{0}。{1}回会った
還沒遇見|Not met yet|まだ会っていない
直播中|Live|中継中
今日回顧　{0} 張|Today’s recap · {0}|今日のふりかえり　{0}枚
冒險回顧　{0} 張|Trip recap · {0}|ぼうけんのふりかえり　{0}枚
願望實現了，合照一張|Wish come true. Photo time|ねがいがかなった。記念写真
今天的願望實現了：{0}。|Today’s wish came true: {0}.|今日のねがいがかなった：{0}。
可以換上{0}了|New decor: {0}|{0}が使えるよ
咦？窩裡空空的|Huh? Nobody home|あれ？おうちがからっぽ
等你好久了|It waited so long for you|ずっと待ってたよ
等了你 {0} 天|It waited {0} days for you|{0}日も待ってたよ
裝死|Play dead|死んだふり
飛吻|Blow a kiss|なげキッス
月球漫步|Moonwalk|ムーンウォーク
想被摸很久很久|a long, long petting|ながーく、なでてほしい
想玩手毬|a game with the temari|てまりであそびたい
想吃兩顆會跳的|two popcorns that jump|はねるのを2つ食べたい
想玩躲貓貓|a round of hide and seek|かくれんぼがしたい
想表演給你看|to show you a trick|芸を見せたい
天黑以後，想跟你看星星|stars with you after dark (call it)|暗くなったら、いっしょに星が見たい
躡手躡腳|Tiptoe, tiptoe|ぬき足、さし足
裝作一直都在家|Acting like it never left|ずっと家にいたふり
木屋裡有動靜……|Something stirs in the hut…|小屋で何かが動いた……
是你！|It’s you!|あなただ！
跟你一起看星星|Watching stars with you|いっしょに星を見る
金爆米花！多 3 顆、多 2 秒|Golden popcorn! +3 and 2 more seconds|金のポップコーン！ +3つぶ、+2秒
連續 {0} 顆！全部爆開|{0} in a row! They all pop|{0}れんぞく！いっせいにはじけた
木屑|Bedding|おがくず
原色|Natural|ナチュラル
白木屑|White chips|白いおがくず
櫻花木屑|Sakura chips|さくらのおがくず
炭色木屑|Charcoal chips|炭色のおがくず
植物|Plants|植物
小米穗|Millet sprays|あわの穂
乾燥花|Dried flowers|ドライフラワー
蘋果枝|Apple twigs|りんごの枝
吊燈|Lamp|ランプ
紅燈罩|Red shade|赤いかさ
薄荷燈罩|Mint shade|ミントのかさ
向日葵燈罩|Sunflower shade|ひまわりのかさ
墨色燈罩|Ink shade|墨色のかさ
書桌|The desk|つくえ
廚房|The kitchen|キッチン
客廳|The living room|リビング
陽台|The balcony|ベランダ
草叢|The tall grass|草むら
巷口的水窪|The puddle on the lane|路地の水たまり
便利商店|The corner shop|コンビニ
屋頂|The rooftop|屋根の上
芒果|Mango|マンゴー
尾巴胖胖的豹紋守宮|A leopard gecko with a very plump tail|しっぽがふっくらしたレオパ
啾吉|Chirp|ちゅん吉
消息最靈通的麻雀|A sparrow with all the news|うわさにくわしいスズメ
墨墨|Inky|すみ
常在窗外看你的黑貓|The black cat at your window|窓の外からよく見ている黒猫
慢慢|Dawdle|のんちゃん
從不遲到，因為從不約時間|Never late, never makes plans|約束しないから、遅刻もしない
阿呱|Croak|けろ
下雨天就很有精神|Lively when it rains|雨の日は元気いっぱい
嗡嗡|Whirr|ぶーん
迷路的掃地機器人|A robot vacuum, a bit lost|まいごのお掃除ロボット
馬克杯像一座冒煙的火山|A mug like a smoking volcano|けむりを吐く、マグカップの火山
咕嘟咕嘟|Glug, glug|こぽこぽ
芒果在書堆上曬檯燈|Mango basks under the desk lamp|マンゴーがデスクライトで日光浴
燈泡嗡嗡的，暖暖的|The bulb hums, nice and warm|電球がジーッと鳴って、あたたかい
一隻紙鶴，叫牠都不理|A paper crane that won’t answer|呼んでも返事をしない折り鶴
翻書的聲音，唰、唰|Pages turning, swish, swish|ページをめくる音、さらっ
比自己的頭還大的草莓|A strawberry bigger than its head|自分の頭より大きいイチゴ
水龍頭在數拍子，滴、答|The tap keeping time, drip, drop|じゃ口が拍子をとる、ぽた、ぽた
芒果說這裡的燈最暖|Mango says the light here is the warmest|マンゴーいわく、ここの灯りがいちばん暖かい
電鍋跳起來了，喀！|The rice cooker went click!|炊飯器が、カチッ！
有隻蛾也在等宵夜|A moth, waiting for supper too|蛾も夜食を待っていた
冰箱在打呼，嗡——|The fridge snoring, hmmm|冷蔵庫のいびき、ぶーん
嗡嗡載了牠一程|Whirr gave it a ride|ぶーんが乗せてくれた
嗶嗶，請清理滾刷|Beep. Please clean the brush|ピピッ、ブラシを掃除してください
電視裡有一隻好大的倉鼠|A huge hamster inside the TV|テレビの中に、大きなハムスター
「牠們會把食物藏在臉頰裡」|“They keep their food in their cheeks”|「ほおに食べ物をためるのです」
跟芒果一起躲進拖鞋|Hiding in a slipper with Mango|マンゴーとスリッパにかくれた
有人在找另一隻拖鞋|Someone looking for a slipper|だれかが片方をさがす声
啾吉報告今天的天氣|Chirp read out the weather|ちゅん吉の天気予報
啾啾，下午會起風|Cheep, windy this afternoon|ちゅん、午後は風が出るよ
襯衫在練習飛|A shirt practising to fly|シャツが飛ぶ練習中
曬衣夾咔咔地笑|Clothes pegs giggling, clack|洗濯ばさみがカチカチ笑う
花盆裡有誰剛搬進來|Someone just moved into the pot|植木鉢に、だれか引っ越してきた
樓下有人在練鋼琴|Piano practice downstairs|下の階からピアノの練習
慢慢說牠昨天就出發了|Dawdle set off yesterday|のんちゃんは昨日出発したらしい
……（牠還在講第一句）|… (still on its first sentence)|……（まだ最初のひとこと）
在香菇下面躲太陽|Shade under a mushroom|きのこの下で日よけ
蒲公英呼地飛走了|Dandelion fluff, whoosh|たんぽぽの綿毛が、ふわっ
一顆會走路的紅豆|A red bean that walks|歩くあずき
草在說悄悄話，窸窸窣窣|The grass whispering, shh, shh|草のないしょ話、さわさわ
坐上紙船，當了五分鐘船長|Captain of a paper boat, five minutes|紙の船で、5分だけ船長
雨滴敲郵筒，咚、咚|Drops on the postbox, tonk, tonk|しずくがポストに、とん、とん
阿呱邀牠一起唱歌|Croak asked it to sing along|けろに歌にさそわれた
呱、呱、呱呱呱|Ribbit, ribbit, ribbit-ribbit|けろ、けろ、けろけろ
跟慢慢一起照鏡子|Sharing a mirror with Dawdle|のんちゃんと水かがみ
遠遠的電車，喀噠喀噠|A far-off train, clack-clack|遠くの電車、ガタンゴトン
墨墨在門口當店長|Inky running the shop door|すみが入口で店長をしていた
叮咚——歡迎光臨|Ding-dong. Welcome!|ピンポーン、いらっしゃいませ
門自己打開了，以為自己會魔法|The door opened. Magic powers?|ドアが勝手に開いた。魔法が使えたかも
叮咚、叮咚、叮咚|Ding-dong, ding-dong, ding-dong|ピンポン、ピンポン、ピンポン
跟飛蛾搶最亮的位置|Racing a moth for the brightest spot|蛾といちばん明るい場所の取り合い
關東煮在小聲地滾|A pot simmering softly|おでんが小さく、ことこと
墨墨把屋頂分牠一半|Inky shared half the roof|すみが屋根を半分くれた
呼嚕呼嚕呼嚕|Purr, purr, purr|ごろごろごろ
看得到家裡那盞燈|It can see the lamp at home|家のランプが見える
風車轉啊轉，嘩啦啦|The pinwheel, whirr-whirr|かざぐるまが、からから
啾吉借牠看牠的家|Chirp showed it around home|ちゅん吉のおうちを見せてもらった
晚風，還有誰家在炒菜|Evening wind, someone frying dinner|夕風と、どこかの炒めものの音
橡皮擦|Eraser|けしゴム
汽水瓶蓋|Bottle cap|びんのふた
鈕扣|Button|ボタン
曬衣夾|Clothes peg|洗濯ばさみ
橡實|Acorn|どんぐり
紙船|Paper boat|紙の船
布丁杯|Pudding cup|プリンカップ
風車|Pinwheel|かざぐるま
溜出去逛了 {0} 個地方，裝作沒出過門。|Slipped out to {0} places, then acted innocent.|こっそり{0}か所めぐって、知らんぷり。
今天|Today|今日
昨天|Yesterday|昨日
你的世界|Your world|あなたの世界
家裡|Home|おうち
一個從沒去過的地方|Somewhere it had never been|行ったことのない場所
你實現了牠的小願望：{0}|You made its wish come true: {0}|ねがいをかなえてくれた：{0}
你的聲音，從很高的地方傳來|Your voice, from very high up|とても高いところから、あなたの声
咚咚，是牠的心跳|Thump-thump, its own heart|とくん、とくん、自分の胸の音
牠在家裡|It’s at home|家にいます
看到|Saw|見た
聽到|Heard|聞いた
{0}的足跡|{0}: the trail|{0}の足あと
走了|Went|歩いた
{0} 個地方，大約 {1} 步|{0} places, about {1} steps|{0}か所、およそ{1}歩
帶回|Found|おみやげ
遇見|Met|会った
、|, |、
自己一個|Nobody, just itself|ひとりきり
從牆上拿下來|Take off the wall|壁からはずす
掛在牆上|Hang on the wall|壁に飾る
拍照|Snap|撮る
上一張|Back one|まえの写真
讓牠寫日記|Write diary|日記を書く
再看一次|Replay|もう一度
下一張|Next|つぎの写真
拍好了，收進回顧|Got it. Saved to the recap|撮れた。ふりかえりに保存
牠咬著筆在想……|Chewing its pen, thinking…|ペンをかんで考え中……
今天寫太多了，晚點再試|Too much writing today. Try later|今日は書きすぎ。またあとで
寫到一半睡著了，等一下再試|It fell asleep mid-sentence. Try again soon|とちゅうで寝てしまった。少しあとで
這張照片打不開|That photo won’t open|この写真は開けません
牠聞了聞那張照片……|It sniffs the photo…|写真のにおいをかいでいる……
今天的底片用完了|Out of film for today|今日のフィルムは終わり
放上主畫面|Add to Home screen|ホーム画面に置く
倉鼠窩 2×2|Hamster home 2×2|おうち 2×2
倉鼠窩 3×2|Hamster home 3×2|おうち 3×2
散步 4×2|Stroll 4×2|さんぽ 4×2
大字 4×2|Big letters 4×2|大きな文字 4×2
大字 2×2|Big letters 2×2|大きな文字 2×2
花形小卡 2×2|Flower card 2×2|花カード 2×2
進度自動存在這部手機|Progress is saved on this phone|進み具合はこのスマホに保存されます
在主畫面一起遇到了{0}。|On the Home screen you two met {0}.|ホーム画面で{0}に出会った。
自己跳進來的爆米花|a popcorn that jumped in|とびこんできたポップコーン
自己滾來的手毬|a ball that rolled in by itself|ひとりでに転がるまり
停在鼻子上的蝴蝶|a butterfly on the nose|鼻にとまった蝶
一場流星雨|a meteor shower|流星群
窗外的黑貓|the black cat outside|窓の外の黒猫
螢幕另一邊的你|you, on the other side of the glass|画面の向こうのあなた
隔壁 app 的紅點|the next app’s red dot|おとなりのアプリの赤い点
爬不上去的牆|a wall too smooth to climb|のぼれない壁
會傳送的黑洞|a hole that leads elsewhere|どこかへつながる穴
追不到的光點|a dot of light it can’t catch|つかまらない光の点
桌布後面的眼睛|eyes behind the wallpaper|壁紙のうしろの目
在主畫面陪了你一會兒|You two spent time on the Home screen|ホーム画面でいっしょに過ごしたね
選單|Menu|メニュー
摸摸|Pet|なでる
呼喚|Call|よぶ
下一個|Next|つぎ
決定|Choose|きめる
返回|Back|もどる
上一頁|Previous|まえ
下一頁|Next|つぎ
再一次|Again|もう一度
結束|Done|おわる
餵食|Feed|ごはん
玩耍|Play|あそぶ
訓練|Train|しつけ
日誌|Journal|日記帳
像素|Pixels|ドット
紅蘿蔔|Carrot|にんじん
爆米花|Popcorn|ポップコーン
很有飽足感|Filling|おなかにたまる
會跳，牠要自己接|Jumps, has to be caught|はねるので自分でつかまえる
三方接爆米花|Popcorn catch|ポップコーンキャッチ
看到就按，練反應|Tap what you see, fast|見えたらすぐ押す
躲貓貓|Hide and seek|かくれんぼ
記住牠在哪一盆|Remember which pot|どの鉢か覚える
丟手毬|Toss the temari|てまりを投げる
丟出去讓牠追|Throw it, watch the chase|投げて追いかけさせる
揮手|Wave|手をふる
轉圈圈|Spin|くるくる
搖擺舞|Sway dance|ゆらゆらダンス
翻肚肚|Belly up|ごろん
站高高|Stand tall|たっち
Lv.{0} 可以學|Unlocks at Lv.{0}|Lv.{0} で覚えられる
已學會，請牠表演|Learned, ask for a show|習得ずみ。見せてもらう
熟練度 {0}%|{0}% learned|習熟度 {0}%
經典復古|Classic retro|レトロ
低解析|Low resolution|低解像度
平衡|Balanced|バランス
細緻|Detailed|こまかい
高清像素|HD pixel art|高精細ドット
太累了，讓牠睡一下吧|Too tired. Let it sleep a while|つかれています。少し寝かせてあげて
正在換毛，等一下|Changing its coat, hold on|換毛中です。少し待ってね
放了一塊紅蘿蔔|You put down a carrot|にんじんを置いた
放了一顆爆米花|You let a popcorn loose|ポップコーンをはじけさせた
把手毬丟出去|You threw the temari|てまりを投げた
睡得正香，晚點再表演|Fast asleep. Ask again later|ぐっすり寝ています。またあとで
開了燈|Lamp on|ランプをつけた
關了燈|Lamp off|ランプを消した
草堆裡飄出一顆蒲公英|A dandelion puff floated out of the hay|草の中からわたげが飛び出した
一隻新的倉鼠住進來了|A new hamster has moved in|新しいハムスターがやってきた
點中間，摸摸牠|Tap the middle button to pet it|まんなかを押して、なでてみて
{0}還記得你|{0} remembers you|{0}は覚えていたよ
新發現：{0}|New find: {0}|新発見：{0}
{0}：{1}。|{0}: {1}.|{0}：{1}。
長大了！Lv.{0}|Grew up! Lv.{0}|大きくなった！ Lv.{0}
可以學「{0}」了|Can now learn “{0}”|「{0}」を覚えられるよ
狀態|Status|ようす
個性|Personality|せいかく
發現|Finds|はっけん
日記|Diary|にっき
飽足|Fullness|満腹
體力|Energy|体力
心情|Mood|きげん
親密|Bond|なかよし
敏捷|Quickness|すばやさ
成長|Growth|成長
第 {0} 天|Day {0}|{0}日目
快要換毛了|Coat change soon|もうすぐ換毛
你怎麼陪牠，牠就會變成怎樣|It grows into how you treat it|つきあい方で性格が変わります
還沒有日記。放著牠一下，牠會自己找事做。|Nothing yet. Leave it be, it finds things to do.|まだ何もありません。放っておくと、何か始めます。
好奇|Curious|好奇心
活潑|Playful|元気
親人|Sociable|人なつこさ
貪吃|Greedy|食いしんぼう
悠哉|Laid-back|のんびり
好奇探險家|Curious explorer|好奇心の探検家
零食獵人|Snack hunter|おやつハンター
黏人小跟班|Little shadow|あまえんぼう
美食評論家|Food critic|グルメ評論家
佛系隱士|Quiet hermit|のんびり仙人
有點怕生|A bit shy of you|まだ人見知り
認得你了|Knows you|覚えてくれた
信任你|Trusts you|信頼している
喜歡你|Likes you|あなたが好き
最喜歡你|Loves you most|いちばん好き
洗臉|Face wash|顔あらい
兩隻手從耳朵搓到鼻子|Both paws, from ears to nose|両手で耳から鼻まで
抖屁股蓄力|Bottom wiggle|おしりフリフリ
衝出去之前，屁股會先抖|The bottom wiggles before a dash|ダッシュの前におしりがふるえる
門口偷看|Hut peek|のぞき見
只露出兩顆眼睛|Only two eyes showing|目だけ出ている
跑滾輪|Wheel run|回し車
跑了好久，還在同一個地方|Ran for ages, still in the same place|ずっと走って、まだここにいる
說夢話|Sleep talk|ねごと
夢裡好像有瓜子|Seeds in the dream, maybe|種の夢らしい
打噴嚏|Sneeze|くしゃみ
把自己也嚇一跳|Startled itself too|自分でもびっくり
追尾巴|Tail chase|しっぽ追い
後面那一小截是誰的？|Whose little stub is that back there?|うしろの短いのは、だれの？
追蒲公英|Puff chase|わたげを追う
在飛的東西最好玩|Flying things are the best|飛ぶものがいちばん楽しい
看月亮|Moon gazing|お月見
只在深夜發生|Only late at night|夜ふけだけのできごと
流星|Shooting star|流れ星
你們一起看見了|You saw it together|いっしょに見た
趴玻璃|On the glass|ガラスにぺたり
想離你近一點|Wants to be closer|もっと近くに
送禮物|A gift|おくりもの
把寶物推到你面前|Pushed a treasure your way|宝物を押してきた
偷練招式|Secret practice|こっそり練習
以為你沒在看|Thought you weren’t looking|見られていないつもり
換毛|Coat change|換毛
每次換毛就長大一點|A little bigger each time|するたび少し大きくなる
露肚肚|Shows belly|おなか見せ
完全信任才會這樣|Only with full trust|信頼のあかし
靠著你睡|Sleeps by you|そばで眠る
把背貼在玻璃上|Back against the glass|背中をガラスにつけて
小貝殼|Seashell|貝がら
聽得見海|You can hear the sea|海の音がする
松果|Pine cone|松ぼっくり
聞起來像山|Smells of mountains|山のにおい
星星石|Star stone|星の石
晚上會發光|Glows at night|夜に光る
藍羽毛|Blue feather|青い羽
不知道是誰掉的|Nobody knows whose|だれの落とし物？
彈珠|Marble|ビー玉
裡面有一片海|There’s a sea inside|中に海がある
四葉草|Four-leaf clover|四つ葉
今天會有好事|Something good today|今日はいいことあるかも
發現了{0}，聞了好久。|Found a {0} and sniffed it for ages.|{0}を見つけて、ずっとにおいをかいでいた。
把{0}推到你面前，是禮物。|Pushed the {0} over to you. A gift.|{0}を押してきた。おくりものらしい。
換毛成功，長大到 Lv.{0}。|Changed its coat and grew to Lv.{0}.|換毛して Lv.{0} になった。
學會了「{0}」。|Learned “{0}”.|「{0}」を覚えた。
你離開了{0}。{1}{2}。|You were away {0}. {1} {2}.|{0}のあいだ留守でした。{1}は{2}。
一下子|a little while|少し
{0} 小時|{0} hours|{0}時間
{0} 天|{0} days|{0}日
把木屑踩出一圈腳印|walked a ring of prints into the bedding|おがくずに足あとの輪をつくった
在門口探頭看了你好幾次|peeked out of the hut for you|何度も小屋から顔を出した
跟手毬說了一會兒話|had a chat with the temari|てまりとおしゃべりした
在滾輪上跑到睡著|fell asleep on the wheel|回し車で走りながら寝た
盯著窗外的雲看了很久|watched the clouds for a long time|長いこと雲をながめていた
追一顆蒲公英，沒有追到|chased a dandelion puff and missed|わたげを追いかけて逃げられた
搓搓臉，洗乾淨了|Washed its face|顔をごしごし、きれい
正在喝水|Having a drink|水を飲んでいる
在洗沙浴|Taking a sand bath|砂浴び中
在木屑裡挖呀挖|Digging in the wood chips|おがくずをほりほり
躲進木屋了|Went into the hut|小屋にかくれた
在滾輪上狂奔|Racing on the wheel|回し車で全力疾走
摸黑跑滾輪|Running the wheel in the dark|まっくらで回し車
蜷起來睡著了|Curled up asleep|まるくなって寝た
睡飽了|Slept well|よく寝た
看著窗外的月亮發呆|Gazing at the moon|月をぼんやり見ている
看著窗外發呆|Gazing out of the window|窓の外をぼんやり
看到流星了！|A shooting star!|流れ星だ！
打了個小噴嚏|A tiny sneeze|小さなくしゃみ
那是誰的尾巴？|Whose tail is that?|だれのしっぽ？
肚子餓了，看著你|Hungry, looking at you|おなかがすいて、見ている
跑來找你了|Came running to you|会いにきた
靠過來看看你|Came over for a look|ようすを見にきた
趴在玻璃上看你|Leaning on the glass to see you|ガラスごしに見ている
研究{0}中|Studying the {0}|{0}を調査中
想把{0}送給你|Wants you to have the {0}|{0}をくれるみたい
把肚子露給你看|Showing you its belly|おなかを見せてくれた
偷偷練習{0}|Secretly practising: {0}|こっそり練習：{0}
餓到沒力氣了|Too hungry to move|おなかがすいて動けない
有點無聊|A little bored|ちょっとたいくつ
毛變得鬆鬆的…要換毛了|Fur coming loose… time for a new coat|毛がふわふわ抜けてきた…換毛だ
吃掉紅蘿蔔了|Ate the carrot|にんじんを食べた
接到爆米花了！|Caught the popcorn!|ポップコーンをつかまえた！
差一點點！|So close!|おしい！
有蒲公英！|A dandelion puff!|わたげだ！
居然抓到了！|Actually caught it!|まさかの大成功！
{0}！|{0}!|{0}！
睡著時偷偷笑了|Smiled in its sleep|寝ながらにっこり
在木屋裡，摸不太到|In the hut, out of reach|小屋の中で手がとどかない
嚇了一跳，還不太熟|Startled. You two just met|びっくり。まだなれていない
慢慢習慣你的手|Getting used to your hand|手になれてきた
好像還不錯|This seems fine|わるくないみたい
舒服地瞇起眼睛|Eyes closing, so comfy|気持ちよさそうに目を細めた
用頭蹭你的手指|Nuzzling your finger|指に頭をすりすり
整隻融化了|Completely melted|すっかりとろけた
摸夠了，謝謝你|That’s enough, thank you|もうじゅうぶん、ありがとう
翻個身，繼續睡|Rolled over, still asleep|寝返りをうって、また寝た
聽見了，但還在猶豫|Heard you, still deciding|聞こえたけど、まよっている
吃不下了，把頭轉開|Full. Turned its head away|もう食べられない
左邊|Left|ひだり
前面|Front|まえ
右邊|Right|みぎ
左盆|Left pot|左の鉢
中盆|Middle pot|中の鉢
右盆|Right pot|右の鉢
左搖|Sway left|左ゆれ
跳跳|Hop|ぴょん
右搖|Sway right|右ゆれ
爆米花跳出來就按！辣椒不要吃|Tap where popcorn lands. No chillies!|ポップコーンが出たら押す！とうがらしはダメ
接到 {0} 顆|Caught {0}|{0}つぶキャッチ
最高 {0} 顆　身手變快了|Best {0}. Quicker than before|最高{0}つぶ　すばやくなった
最高 {0} 顆|Best {0}|最高{0}つぶ
呼呼，好辣！|Hot, hot, hot!|ひー、からい！
連續 {0} 顆！|{0} in a row!|{0}つぶ連続！
{0} 顆　{1}　{2} 秒|{0} caught  {1}  {2} s|{0}つぶ　{1}　{2}秒
第 {0} 回合，看好牠在哪一盆|Round {0}. Watch the pot|{0}回戦。どの鉢かよく見て
在哪一盆？|Which pot?|どの鉢？
找到了！|Found it!|みつけた！
嘿嘿，在這裡|Hehe, over here|へへ、ここだよ
找到 {0} 次|Found {0} times|{0}回みつけた
最高 {0} 次　你們更有默契了|Best {0}. You two click|最高{0}回　息が合ってきた
第 {0} 回合　{1}|Round {0}  {1}|{0}回戦　{1}
練習「{0}」，先看我做|“{0}”: watch first|「{0}」の練習。まず見ててね
換你！|Your turn!|あなたの番！
對了！|Right!|せいかい！
歪頭…再看一次|Head tilt… watch again|首をかしげた…もう一度
學會{0}了！|Learned {0}!|{0}を覚えた！
學會「{0}」|Learned “{0}”|「{0}」を習得
牠會偶爾自己表演|It will do this on its own now|ときどき自分から見せてくれます
答對 {0} 回合，再練習一下|{0} rounds right. Keep practising|{0}回せいかい。もう少し練習
換你　{0}|Your turn  {0}|あなたの番　{0}
看牠做　{0}|Watch  {0}|よく見て　{0}
設定|Settings|設定
語言|Language|言語
像素密度|Pixel density|ドットの細かさ
窩裡的時間|Time at home|おうちの時間
跟著現實|Real time|現実と同じ
清晨|Dawn|早朝
白天|Day|昼
黃昏|Dusk|夕方
深夜|Night|夜ふけ
快轉|Fast|早送り
名字|Name|なまえ
聲音|Sound|音
設計與動畫圖鑑|Design and animation gallery|デザインと動きの図鑑
重新開始|Start over|はじめから
再按一次，忘記一切|Tap again to erase everything|もう一度押すと全部消えます
進度自動存在這個瀏覽器|Saved automatically in this browser|このブラウザに自動保存されます
這個瀏覽器不允許存檔，關掉頁面後進度會消失|This browser blocks saving. Progress ends with this page|保存できないため、閉じると記録が消えます
倉鼠的窩，可以直接觸碰|The hamster’s home. You can touch it|ハムスターのおうち。直接さわれます
設計|Design|デザイン
同一隻倉鼠，五種像素|One hamster, five pixel sizes|同じハムスター、五つのドット
同一副骨架，動作完全同步。格子越細，和紙的毛尖、鬍鬚和淡墨陰影越清楚；手機比較舊、覺得慢的話，選粗一點。點一格就套用。|One skeleton, moving in sync. The finer the grid, the clearer the fur tips, whiskers and soft ink shading. If your phone feels slow, pick a coarser one. Tap one to use it.|同じ骨格で、動きは完全に同期。細かいほど、毛先やひげ、淡い墨の影がはっきり見えます。動きが重いときは粗めに。タップで切り替え。
動畫圖鑑|Animation gallery|動きの図鑑
呼吸、眨眼、視線和動作分層疊加，所以同一個動作每次都有一點不同。|Breathing, blinking, gaze and action are separate layers, so no move plays exactly the same twice.|呼吸、まばたき、視線、動作を重ねているので、同じ動きでも毎回少し違います。
三顆鍵，一條規則|Three buttons, one rule|ボタンは三つ、ルールは一つ
鍵上的字永遠寫著現在按下去會怎樣。左邊往下看，中間動手，右邊回來。|Each button always says what it will do now. Left moves on, middle acts, right comes back.|ボタンの文字は、いま押すと何が起きるか。左は次へ、中は実行、右はもどる。
情境|When|場面
左|Left|左
中|Middle|中
右|Right|右
看著牠|Watching|見ているとき
摸摸，可按住|Pet, or hold|なでる（長押し可）
窩裡的一天|A day at home|おうちの一日
預設跟著你的時鐘。倉鼠傍晚和晚上最有精神，白天常躲進木屋睡覺。窗外的季節也會換。|Follows your clock by default. Hamsters are busiest in the evening and at night, and nap in the hut by day. The season outside changes too.|時計に合わせて一日が進みます。ハムスターは夕方から夜が元気で、昼は小屋でよく寝ます。窓の外の季節も変わります。
春櫻，醒來走走|Cherry blossom, up for a walk|桜。起きておさんぽ
夏綠，在滾輪上跑|Summer green, on the wheel|夏の緑。回し車で走る
秋楓，出門狩獵|Autumn maple, out hunting|紅葉。狩りの時間
冬雪，從木屋看你|Winter snow, peeking from the hut|雪。小屋からこちらを見る
牠怎麼慢慢喜歡上你|How it comes to like you|少しずつなかよくなる
突然摸牠會嚇得跑開。呼喚時可能只抬頭看看。|A sudden touch sends it running. Called, it may only look up.|急にさわると逃げます。よんでも顔を上げるだけかも。
視線開始跟著你的手指。敲敲地面，牠會走過來聞。|Its eyes follow your finger. Tap the floor and it comes to sniff.|目が指を追います。床をトントンすると、においをかぎに来ます。
被摸時閉上眼睛。會趴在玻璃上看你，打開時來打招呼。|Closes its eyes when petted. Leans on the glass and greets you.|なでると目を閉じます。ガラスに寄り、開くとあいさつに来ます。
常常自己跑到螢幕前。會把找到的寶物推給你。|Often comes to the screen by itself and pushes treasures to you.|自分から画面の前に来て、宝物をくれます。
翻出肚子，貼著玻璃睡在你旁邊，臉頰總是紅紅的。|Shows its belly, sleeps against the glass, cheeks always rosy.|おなかを見せ、ガラスにくっついて眠り、ほっぺはいつも赤い。
設計提案|Design pitch|デザインの考え
融入手機，不是另一部機器|Part of the phone, not another machine|もう一台の機械ではなく、スマホの一部に
沒有外殼、沒有邊框。倉鼠窩一直延伸到螢幕頂端，文字用手機自己的字型，三顆鍵浮在一條膠囊上，形狀來自主畫面的時鐘和搜尋列。|No shell, no frame. The hamster home runs to the top edge, text uses the phone’s own font, and the three keys float on a pill shaped like the clock and search bar on the home screen.|外枠はありません。おうちは画面の上端まで広がり、文字は端末のフォント、3つのキーはホーム画面の時計と検索バーの形をした帯に浮かびます。
留白就是牆|The empty wall is the point|余白は壁になる
木框玻璃缸、厚厚的木屑，隔著玻璃看得到花形窗。名字和一句近況寫在牆上，其他都收起來。|A glass tank in a wooden frame, deep wood chips, and a scalloped window beyond the glass. Its name and one line of news sit on the wall. The rest stays put away.|木枠のガラスケージに、ふかふかのおがくず。ガラスの向こうに花形の窓。壁には名前とひとことだけ。ほかはしまっておきます。
身體就是狀態列|The body is the status bar|体がステータスバー
倉鼠把食物藏在臉頰。吃得飽臉頰就鼓，餓久了就扁。瞇起眼睛是舒服。|Hamsters keep food in their cheeks: puffed when fed, flat when hungry. Squinting means comfy.|ハムスターはほおに食べ物をためます。満腹ならふくらみ、空腹だとぺたんこ。目を細めたらごきげん。
換毛就是升級|A new coat is a level up|換毛がレベルアップ
經驗滿了，毛會先變得鬆鬆的。牠找個時間抖掉舊毛，長大一點，也多學得會一招。|When it has learned enough, its fur comes loose. It shakes off the old coat, grows a little, and can learn one more trick.|経験がたまると毛がふわふわ抜けてきます。古い毛を落として少し大きくなり、芸をひとつ多く覚えられます。
陪伴，不是照顧清單|Company, not a chore list|お世話リストではなく、そばにいること
牠不會死，也不會催你。餓了會來看你，累了自己去睡。你離開的時間，牠會寫進日記。|It never dies and never nags. Hungry, it comes to look at you. Tired, it sleeps. Your time away goes in its diary.|死なないし、急かしません。おなかがすけば見に来て、眠ければ寝ます。留守のことは日記に。
木屑記得牠走過的路|The floor remembers|おがくずは足あとを覚えている
牠走到哪裡，腳印就留到哪裡。每天還會有一件小東西出現在木屑上。|Prints stay wherever it walks. And each day one small thing turns up on the floor.|歩いたところに足あとが残ります。毎日ひとつ、おがくずの上に小さなものが現れます。
散步|Walk|おさんぽ
小跑步|Trot|小走り
張望|Look around|きょろきょろ
撲擊|Pounce|とびかかる
歪頭|Head tilt|首かしげ
伸懶腰|Stretch|のび
睡覺|Sleep|ねる
驚嚇|Startle|びっくり
圖片由程式即時畫出，沒有使用圖片檔或錄音。|All art and sound is drawn and played by code. No image or audio files.|絵も音もすべてプログラムで生成。画像や録音は使っていません。
奶油肚子、焦糖背，最經典|Cream belly, caramel back, the classic|クリーム色のおなかとキャラメルの背中。定番
黃金|Golden|ゴールデン
雪球|Snowball|ゆきだま
三線|Stripe|三本線
乳牛|Moo|うし柄
銀狐|Silver|シルバー
黑熊|Black bear|くろくま
從頭到腳都是蛋黃色|Custard yellow from nose to toes|頭から足までカスタード色
冬天會變白的那一種|The kind that turns white in winter|冬に白くなる種類
背上一條深色的路|One dark road down its back|背中に濃い道が一本
白底黑塊，不會產奶|Black and white. Gives no milk|白地に黒ぶち。ミルクは出ない
整隻銀灰，像剛撣好的棉花|Silver all over, like fresh cotton|全身シルバー。ふわふわの綿みたい
一身黑，胸口留一塊白|All black with a white patch on the chest|まっ黒で、胸だけ白い
傳說中的毛色，身上有會亮的星星|A coat of legend, with stars that glow|伝説の毛色。光る星がちりばめられている
花槽|Planter|プランター`
  .split('\n').forEach(l => { const [k, en, ja] = l.split('|'); DICT[k] = { en, ja }; });
const MISSING = new Set();
function t(k, ...a) {
  if (typeof k !== 'string') return k; const d = DICT[k]; if (!d && /[\u4e00-\u9fff]/.test(k)) MISSING.add(k);
  let s = LANG === 'zh' ? k : d?.[LANG] ?? k; if (LANG === 'en' && document.documentElement.dataset.skin) s = s.replace(/’/g, "'"); return s.replace(/\{(\d)\}/g, (_, i) => { const v = a[i]; return Array.isArray(v) ? t(...v) : typeof v === 'string' && DICT[v] ? t(v) : v ?? ''; });
}
