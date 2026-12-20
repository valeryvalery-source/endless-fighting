window.VoyageChapters=window.VoyageChapters||{};

// Vostok • Missing Persons. Pan can hear a reply through a ship’s hull.
window.VoyageChapters.pan=()=>{
 const {pick}=I18n;
 return [
  {
   foe:'nikolaos',
   title:pick('两下回声','Knock Twice'),
   retry:pick('你要救车底下的人，就得先站稳了！','Plant your feet if you mean to save those men!'),
   goal:pick('守住扳道杆，等车底的人脱钩','Hold the switch until the crew uncouples the tanker'),
   before:[
    ['scene',pick('皇朝第一枚洞泡导弹落在联合体兵站。烤肉摊的十张桌子，一张接一张，翻过了中立线。','The first Dynasty missile hits the Federation barracks. All ten tables at the grill flip across the neutral line, one by one.'),'memory'],
    ['lee',pick('潘！车底下还有谁？给我个数，我去拽！','Pan! How many left under that train? Give me a count. I’ll get them out!')],
    ['pan',pick('三……四个。老板的俩伙计，扳道工的徒弟，还有个穿皇朝军装的。那小子不敢喘气。','Three… four. Two kitchen hands, the switchman’s apprentice and a kid in Dynasty colours. He’s scared to breathe.')],
    ['pan',pick('喂，小子！能听见我吗？我敲两下，你也敲两下。','Hey, kid! Can you hear me? I knock twice, you knock twice.')],
    ['scene',pick('当。当。轮轴底下，也响了两声。','Clang. Clang. From under the axle, two knocks in reply.')],
    ['nikolaos',pick('车里有个姑娘，胸口插着半截钢筋。她刚刚还跟我吵，说我要剪坏她的新裙子。现在她不吭声了。','A girl on that train has a rod through her chest. She was yelling at me for cutting her new dress. Now she’s quiet.')],
    ['nikolaos',pick('海堤上就是我的手术室。把手拿开，我送她过去！','My operating room is right there on the seawall. Hands off that lever. I’m taking her in!')],
    ['pan',pick('那罐油一路漏到道岔了。你扳一下，底下四个人就得拿命给你开路。','That tank’s leaking oil all the way to the switch. Throw it and four people under there pay for your ride.')],
    ['nikolaos',pick('我这两只手按在她胸口，能给她争半分钟。你这两只手，能替她把血按回去吗？','Both hands on her chest might buy her thirty seconds. Can those hands of yours put the blood back in?')],
    ['scene',pick('米多士一膝撞开闸箱。潘的光剑从他臂弯穿过，焊死了第一道齿。','Mitos knees the switch box open. Pan slips his blade under the medic’s arm and welds the first tooth solid.')],
    ['pan',pick('上车给她按着去！今天这根杆子，我掰断了也得让它停在这儿！','Get back up there and keep her alive! I’ll snap this damn lever before I let it move!')]
   ],
   after:[
    ['nikolaos',pick('你胳膊脱臼了。别动。数到三我给你接上。一……','Your shoulder’s out. Hold still. On three. One…')],
    ['pan',pick('啊！你他妈倒是数到三啊！','OW! What the hell happened to three?')],
    ['nikolaos',pick('好了。油罐进旧货场了。走，搭把手，咱俩把她抬……','There. Tankers rolled into the old yard. Come on, help me lift her off the…')],
    ['scene',pick('钢轨还在抖。车头倒在火里。车头后方，从第一节到最后一节，整列车厢消失了。','The rails are still shaking. The engine lies on its side in flames. Every carriage behind it is gone.')],
    ['lee',pick('老板，借支笔！就往菜单背面写。谁还记得车上人的名字？一个一个来！','Hey, chef! Got a pen? We’ll use the back of the menu. Who can name somebody on that train? One at a time!')],
    ['scene',pick('三年后。东方号启航那天，菜单已经裱了起来。它后面订着厚厚一本失踪名册。','Three years later. Aboard Vostok, the menu is under glass. A thick book of missing persons hangs behind it.'),'now'],
    ['scene',pick('李放起菜单背面夹着的录音。潘又敲了两下钢轨。一片寂静里，两下闷响从海堤那头传来。','Lee plays a tape tucked behind the menu. Pan strikes the rail twice more. In the silence two dull knocks come back from the seawall.')],
    ['pan',pick('一千一百七十六人。最后一个，李只记下两排小点。那天车厢没了，我趴在铁轨上，还听见有人回我话。','1,176 people. Just two rows of dots for the last one. After the train vanished I put my ear to the rail. Someone was still answering.')],
    ['pan',pick('昨天，白洞外边一只救生舱发出了同样的声音。东方号，先去奇迹海沟！咱们从头听一遍。','Yesterday a pod by the White Hole sent the same beat. Vostok, set course for Miracle Trench! Let’s hear how it started.')]
   ]
  },
  {
   foe:'leo',
   title:pick('先别关掉录音','Keep It Rolling'),
   retry:pick('这回您肯坐下听了吧，潘先生？','Ready to sit and listen now, Mr. Pan?'),
   goal:pick('夺回开火前两秒的海底录音','Recover the two seconds before the attack'),
   before:[
    ['leo',pick('潘先生，请坐。您借的水下录音，我特意派了一艘潜艇给您送来。','Do sit down, Mr. Pan. I sent an entire submarine to deliver that hydrophone recording you wanted.')],
    ['pan',pick('免了。我一坐下就得见血。您剪掉的那两秒，还在潜艇上吧？','I’d bleed all over your chair. Those two seconds you cut. Still aboard the sub?')],
    ['leo',pick('战前的底噪。您这双耳朵是国宝，何苦拿它们听螺旋桨？','Propeller noise, before the battle. Why waste such a splendid pair of ears on that?')],
    ['pan',pick('我在船厂干了十七年。螺旋桨转一圈，没见过还要停下来换口气的。','Seventeen years in a shipyard. I’ve yet to hear a propeller come up for breath after every turn.')],
    ['scene',pick('里奥按住喉麦。舷窗外，一个水兵给录音匣绑上了铅块。','Leo touches his throat mic. Outside the porthole a sailor ties a lead weight to the recorder.')],
    ['leo',pick('若那是一个人在呼救，联合体就会问，为什么皇朝的导弹里坐着一个人。','If that’s a distress call, the Federation will want to know what a man was doing inside a Dynasty missile.')],
    ['pan',pick('我本来打算先问他家住哪儿。谢谢啊，给我省了一道。','I was going to start with his home address. Thanks for the tip.')],
    ['leo',pick('开舱。潘先生若有兴趣，准他跟着下潜。','Open the hatch. If Mr. Pan is so inclined, let him dive with it.')],
    ['pan',pick('喂，扔铅块的！想看摄政王游泳吗？','You there with the lead! Ever seen a regent swim?')]
   ],
   after:[
    ['scene',pick('枪带绞进绞盘，里奥被拖到舱口。潘一脚踩住刹车，伸手从他领口捞起录音匣。','Leo’s rifle sling catches in the winch. As he slides toward the hatch, Pan hits the brake and fishes the recorder out of his collar.')],
    ['leo',pick('您居然还拉了我一把。','You actually stopped to save me.')],
    ['pan',pick('开庭的时候，我想听你亲口再说一遍。','I want to hear you say it again in court.')],
    ['radio',pick('……北岸三一七……北岸三一七……','…North Bank 317… North Bank 317…')],
    ['pan',pick('贾克斯北岸的水手。每句报两遍，怕浪打过来，家里人听不清。','A sailor from the north shore of Jax. Say it twice, in case a wave breaks and the family misses it.')],
    ['lee',pick('救生舱里有个皇朝通信兵在转发这段话。重力号刚勾住那只舱。潘，你会拆他们的锁吗？','A Dynasty signaller in that pod is relaying it. Gravity just snagged the pod. Pan, can you crack one of their locks?')],
    ['pan',pick('老子焊的。把扩张器拿来。','I welded the damn thing. Bring the spreader.')]
   ]
  },
  {
   foe:'river',
   title:pick('守门员','The Keeper'),
   retry:pick('地上可没球门，工兵。爬起来！','No goal down there, engineer. Get up!'),
   goal:pick('压住吊臂，保住舱内三条命','Pin the crane arm and save all three survivors'),
   before:[
    ['scene',pick('重力号每转一圈，救生舱就在船壳上犁出一道火。瑞佛一只铁手锁住吊索，鞋底已经磨穿。','Every turn of Gravity’s ring ploughs a trail of fire across the hull. River grips the hoist with his metal hand. His soles are worn through.')],
    ['river',pick('听得见我吗？舱里那三个，抓牢！我把你们提上来！','Can you hear me? All three of you, hang on! I’ll haul you up!')],
    ['pan',pick('瑞佛，放低吊臂。那台机器一直在按着盖子，你扯它一下，舱里就少一口气。','River, lower the boom. That machine is holding the lid shut. Every tug costs those people a breath.')],
    ['river',pick('往下放？下边是质量环！手一松，它能把你从这儿刨到腰！','Lower it into the mass ring? Let that thing slip and the ring will shave you down to the waist!')],
    ['pan',pick('所以我得钻下去。你做的软吊带，我看过图。够宽，能托住舱底。','That’s why I’m going under. I saw the plans for your sling. It’s wide enough to cradle the pod.')],
    ['river',pick('我也看过图！洛克洛格那座桥，图上说能跑八辆重卡。可我手一松，一列人就没了。','I’ve seen plans too! The bridge at Locklog was good for eight trucks. I let go for a second and lost a train full of people.')],
    ['pan',pick('那天我就在桥边。我也听见他们喊了。','I was beside that bridge. I heard them screaming too.')],
    ['river',pick('那你就该知道，我这只手死也不会松！','Then you know I’ll die before I let go again!')],
    ['pan',pick('好！你抓紧了。连你带这条铁胳膊，我一块儿压下去！','Good! Hold tight. I’ll bring the whole arm down with you on it!')]
   ],
   after:[
    ['scene',pick('吊臂猛地一沉。潘滑进舱底，接过莉莉递来的软带，甩了上去。瑞佛腾出肉手，凌空接住。','The boom drops. Pan slides under the pod. Lily feeds him the sling and he tosses it up. River catches it with his flesh hand.')],
    ['river',pick('接住了……这回接住了！','Got it… I’ve got them this time!')],
    ['lee',pick('两个通信兵，一个白头发老头。老头一出来就往我脸上啐，说我给他念错了祷词。','Two signallers and an old fellow with white hair. He just spat in my face. Apparently I got his prayer wrong.')],
    ['elder',pick('我喊的是上田！开火车的上田！谁他妈给我翻译成了“上天显灵”？','I said Ueda! The train driver! Who the hell translated that as “a sign from heaven”?')],
    ['pan',pick('上田？他追悼会上那张相片是我挑的啊。','Ueda? I picked the picture for his funeral.')],
    ['river',pick('那你挑得真不怎么样。看老头拍的，昨天上田还在边陲星开校车。','Not a good likeness. Look at this photo. As of yesterday, he was driving a school bus on Frontier.')],
    ['pan',pick('船骨街小学……李，把名册带上。借支红笔，今天咱们划掉一个算一个。','Keel Street School… Lee, bring the book. And a red pen. Let’s start crossing names off that list.')]
   ]
  },
  {
   foe:'james',
   title:pick('小满的歌','Xiaoman’s Song'),
   retry:pick('回去问问孩子，她想不想见你。','Ask the girl if she wants to see you.'),
   goal:pick('突破校门，保住仅存的学籍簿','Get past the school gate and save the register'),
   before:[
    ['scene',pick('宾夕法尼亚号的龙骨下，几百年来头一回停了星际飞船。孩子们趴在窗上画东方号。','For the first time in centuries, a starship lands under Pennsylvania’s keel. Children trace Vostok on the classroom windows.')],
    ['pan',pick('修士，你这儿有几个洛克洛格来的孩子？我想比对一下旧学籍。','Brother, how many of your kids came from Locklog? I need to see the old register.')],
    ['james',pick('你右手那本书，翻到小满那一页。念念她父亲的住址。','That book in your right hand. Find Xiaoman and read me her father’s address.')],
    ['pan',pick('海堤西街……你怎么知道她在我这本上？','West Seawall… How did you know she was in here?')],
    ['james',pick('来收赎金的人也这么念。他爹卖了船，交了三回钱。第四回来的时候，他爹投了海。','That’s how the ransom man read it. Her father sold his boat. Paid three times. The fourth time they came, he walked into the sea.')],
    ['scene',pick('一只灰毛大手从门里伸出，把旧学籍簿放上了碎纸机的传送带。','A grey hand reaches through the gate and sets the register on the shredder belt.')],
    ['pan',pick('你烧了这本，以后再有孩子想找家，拿什么找？','Destroy that book and what do you give a kid who wants to go home?')],
    ['james',pick('我背她去找！我这双腿能走遍这颗星。','I’ll carry her there myself! These legs can walk the length of this planet.')],
    ['pan',pick('她家隔着一座白洞！高瑞拉，你背她到码头，剩下的路我送！','Her home’s across a white hole! Gorilla, you carry her to the docks. I’ll take her the rest of the way!')],
    ['james',pick('上一艘来的船也答应过我。你要带走这些名字，今天得让我瞧瞧你有多大本事。','The last ship promised me that too. If you want those names, show me what you’re made of.')]
   ],
   after:[
    ['scene',pick('潘把光剑掷进滚轴。碎纸机咬碎剑柄，停在了第一页。高瑞拉的拳头停在潘的鼻尖。','Pan hurls his sword into the rollers. They chew through the hilt and stop at page one. Gorilla’s fist stops at Pan’s nose.')],
    ['pan',pick('你拿着书。我接通家属，你替孩子问。谁不想回去，我就把谁从名单上划掉。','You keep the book. I’ll call the families. Ask the kids. If they don’t want to go back, I’ll take them off my list.')],
    ['james',pick('小满？你不是说，还有一首歌想唱给奶奶听吗？','Xiaoman? Didn’t you have one more song you wanted to sing for Grandma?')],
    ['scene',pick('第一句还没唱完，电话那头就接上了下半句。修士低下头，给潘削好了那支红笔。','Before she finishes the first line, a voice on the phone joins in. The monk bows his head and sharpens Pan’s red pencil.')],
    ['james',pick('还有件事。小满来的时候抱着块铁牌，说是有人把她从水里托起来，塞给她的。','One more thing. She came here clutching a metal tag. Said somebody shoved it into her hand as he lifted her out of the water.')],
    ['pan',pick('这么小一张铁牌，怎么还穿了根这么长的绳子？','Why put such a long cord on a little tag?')],
    ['james',pick('小满说，那人把绳头系在末节车厢上。白光一闪，车就从洛克洛格开到了这儿。绳子断了。','Xiaoman says he tied the other end to the last carriage. One flash and the train came through from Locklog. The cord snapped.')],
    ['pan',pick('北岸三一七……背面怎么又打了个钢印？“故障引擎，退往山腹海四号水闸。”','North Bank 317… There’s another stamp on the back. “Faulty engine. Return to Sluice No. 4, Cavern Sea.”')],
    ['james',pick('我的灯塔里还留着一把工兵剑。拿去吧。把那个人带回来，让小满亲手把牌子还给他。','I have an engineer’s blade at the lighthouse. Take it. Bring the man home so Xiaoman can give him back his tag.')]
   ]
  },
  {
   foe:'tony',
   title:pick('北岸三一七','North Bank 317'),
   retry:pick('你的手很稳。可惜，先抖的是膝盖。','Steady hands. Pity about your knees.'),
   goal:pick('击退托尼博士，护住蓝色供氧阀','Drive Dr. Tony off the blue oxygen valve'),
   before:[
    ['pan',pick('我是联合体工兵约翰·潘。北岸三一七，我把耳朵贴在罐子上了。能听到吗？','John Pan, Federation engineers. North Bank 317, I’ve got my ear against the tank. Can you hear me?')],
    ['scene',pick('厚钢板后传来两下轻响。潘赶紧回了两下。这一次，对面敲得又急又响。','Two faint taps behind the steel. Pan taps twice in reply. Now the blows from inside come hard and fast.')],
    ['tony',pick('有趣。三年了，电压加到两倍它才肯动。你一来，连呼吸都快了。','Interesting. For three years it took double voltage to get a twitch. You walk in and even its breathing picks up.')],
    ['pan',pick('你把一个贾克斯人装进了导弹。','You put a Jax sailor in a missile.')],
    ['tony',pick('我让他游得比世上最快的飞船还快。你知道那两秒值多少钱吗？','I made him swim faster than any ship ever built. Do you have any idea what those two seconds were worth?')],
    ['pan',pick('你进去。我替你掐表。','Get in. I’ll time you.')],
    ['scene',pick('电针扎进潘的掌心。托尼博士另一只手拧住蓝阀，罐里的气泡稀了下去。','An electrode bites into Pan’s palm. Dr. Tony grips the blue valve with his free hand. The bubbles in the tank thin out.')],
    ['tony',pick('剑举高一点。看见那根蓝管了吗？你挥剑的手只要抖那么一下……','A little higher with that sword. See the blue hose? One tremor in that hand…')],
    ['pan',pick('我十六岁那年，趴在点着火的反应堆上，焊过比头发还细的缝。','At sixteen I lay across a live reactor to weld a seam finer than a hair.')],
    ['pan',pick('博士，把手指头数清楚了！','Count your fingers, Doc!')]
   ],
   after:[
    ['scene',pick('五根手指，一根不少。两根电针齐根断在潘掌心。博士松开蓝阀，氧气重新涌进水缸。','Five fingers, all intact. Both needles have snapped off in Pan’s palm. The doctor drops the valve. Bubbles flood the tank.')],
    ['pan',pick('北岸三一七，我在。你慢点敲，咱们有的是工夫。','North Bank 317, I’m here. Tap as slowly as you need. We’ve got time.')],
    ['tugu',pick('能不能……帮我翻个身？','Could you… turn me over?')],
    ['pan',pick('好，好。是这颗螺母硌着你了？多久了？','Of course. Was it this loose nut digging into you? How long?')],
    ['tugu',pick('点火就掉了。后来引擎脱落，卡在桥墩上。我在水下喊了好久，才听见有人在铁板上敲了两下。','At ignition. My engine broke away and wedged under the bridge. I yelled underwater for ages. Then two taps on the metal.')],
    ['pan',pick('……你听见了。','…You heard me.')],
    ['tugu',pick('你也听见了啊。我叫涂谷。北岸的涂谷。','So did you. Name’s Tugu. Tugu, from the north shore.')],
    ['tugu',pick('扎我那两根针，你别扔。审他那天，抬也得把我抬到庭上去。','Keep those needles. When they try him, get me into that court. Carry me in if you have to.')],
    ['pan',pick('李，红笔给我。最后一个名字，我自己写。','Lee, give me the red pencil. I’m writing the last name myself.')],
    ['tugu',pick('长官，纸还有吗？下一趟进门井的冷链车上，还有四百一十二个跟我一样的。','Sir, have you got any more paper? The next cold train through the Gate Shaft has 412 more like me.')]
   ]
  },
  {
   foe:'lily',
   title:pick('拦得下这一箭吗','Catch This One'),
   retry:pick('潘！下次要比我的弦更快。','Pan! Next time, be quicker than my string.'),
   goal:pick('截下莉莉的箭，保住救援通道','Intercept Lily’s arrows and keep the gate open'),
   before:[
    ['scene',pick('井下亮起一道白光。隔着几百光年，潘又闻到了洛克洛格的海腥味。门的另一端，正是那座断桥。','A white glare fills the shaft. Across hundreds of light-years, Pan smells the salt of Locklog. The broken bridge lies just beyond the gate.')],
    ['lily',pick('潘，你在门井上边吗？往左迈两步。别让我今天得跟你家里人赔礼。','Pan, is that you above the gate? Two steps left. Don’t make me go apologize to your family.')],
    ['pan',pick('你瞄着的是两列车共用的触头。你一箭下去，涂谷的同乡就全堵在那头了。','That contact feeds both tracks. Loose that arrow and Tugu’s people will be stranded on the other side.')],
    ['lily',pick('第一列进来我就放箭。后面跟的是皇朝的装甲军列，井下病房有六百四十七张床。','I’ll shoot as soon as the first train’s through. There’s a Dynasty armoured train on its tail and 647 beds down here.')],
    ['pan',pick('它们就隔一个车钩的距离。你有多大把握？','They’re a coupler apart. How sure are you?')],
    ['lily',pick('我从小在风浪里射游鱼。你听见弦响的时候，鱼都上岸了。','I grew up shooting fish in a gale. By the time you hear the string, the fish is on the beach.')],
    ['pan',pick('李，把皇朝海军的销毁单发给她。莉莉，他们把炸药装在了头车的刹车上。','Lee, send her the Dynasty Navy’s disposal order. Lily, they’ve wired the brakes on the first train to explosives.')],
    ['lily',pick('……你肯信这个，也不肯信我这双手？','…You’d put your faith in a piece of paper over these hands?')],
    ['pan',pick('我信。你替我守住这儿，我过门去西盘，亲手把军列拧到海边去。','I trust them. Hold the gate for me. I’ll go through to the west turntable and swing that train out to sea.')],
    ['lily',pick('看清楚了，潘。要是连我的箭都赶不上，你拿什么去追那趟军列！','Watch close, Pan. If you can’t catch this arrow, how the hell are you going to catch that train?')]
   ],
   after:[
    ['scene',pick('最后一支箭钉在潘的护腕里，箭头离触头只差一层漆。莉莉伸手握住箭尾，把他拽上平台。','The last arrow sticks in Pan’s bracer, a coat of paint short of the contact. Lily grabs the shaft and hauls him onto the platform.')],
    ['lily',pick('下回记得躲。你要是死在这儿，我可不替你开船。','Dodge next time. If you die on me I’m not piloting your damn ship.')],
    ['pan',pick('不用你开。留神上头那把剪子，我过门了！','You won’t have to. Watch those shears overhead. I’m going through!')],
    ['scene',pick('西盘那头，末六节客车悬在海上。潘连人带剑卡进急停闸，佐伊一把扣住了他的剑柄。','Six coaches hang over the sea. Pan jams his sword into the emergency brake. Zoe grabs the hilt.')],
    ['zoe',pick('潘！往下看，我哥用大剑接上了断轴！你不拔剑，我连你一块儿拔！','Pan! My cousin braced the axle with his sword! Pull yours free or I’ll pull you out with it!')],
    ['scene',pick('光剑脱槽，手套炸裂。潘扑到 X 身边，两人合力扳下手轮，最后一节客车冲上了岸。','The blade comes free. A glove bursts. Pan dives for the wheel beside X. Together they wrench the last coach ashore.')],
    ['radio',pick('军列已截停。返乡八百零六人。冷链车进站，接收四百一十……等会儿，谁在哭？','Troop train stopped. 806 home. Cold train in. We’ve got four hundred and… hang on, who’s crying?')],
    ['lily',pick('刚生的。潘，给我留条空白的腕带。这一回，让他妈妈给他写名字。','A newborn. Save a blank wristband for me, Pan. This time his mother gets to write the name.')],
    ['pan',pick('好。把旧腕带拿到北渡口来。守碑的禾婶来信了，她在一台押运机上见过同样的编号。','You got it. Bring the old bands to the north ferry. Aunt He, the stone keeper, saw that same code on an escort machine.')]
   ]
  },
  {
   foe:'x',
   title:pick('十九根竹篙','Nineteen Poles'),
   retry:pick('清除障碍。准许重复执行上一剑。','Path obstructed. Repeat last stroke.'),
   goal:pick('守住白石线，把押运机掀下河滩','Hold the white line and drive the escort onto the flats'),
   before:[
    ['scene',pick('北渡口。禾婶从一把旧伞的柄里抽出胶片。第一格上，一群赤脚的船工正在磨他们的船篙。','At the north ferry, Aunt He takes a reel from an umbrella handle. In the first frame, barefoot boatmen sharpen their poles.')],
    ['he',pick('去年涨水，来了个穿铁衣裳的，跟我要石库钥匙。我说，你先把脚从我家船上挪开。','Last flood, a fellow dressed in iron asked for the vault key. I told him to get his foot off my boat first.')],
    ['escort',pick('皇朝军械署提货。白石线以内，准许使用致命武力。','Collection for Dynasty Ordnance. Lethal force authorized inside the white line.')],
    ['he',pick('我们十九户，谁家都没出过这颗星。那怪物打完一梭子，忽然拔了剑。对岸的石碑把它照成了两个。','Nineteen families. None of us ever left this world. The thing emptied its rifle, drew a sword and the stones showed us two of it.')],
    ['pan',pick('停一停。这个起手我认得。佐伊的表哥，阿特拉斯大学的 X 教授，教救援机拆舱门就用的这招。','Hold it. I know that stance. Zoe’s cousin, Professor X at Atlas, taught rescue units that cut to get through hatches.')],
    ['he',pick('瞧仔细了。头一剑劈断了我儿子的篙。第二剑下来的时候，他手里的篙还是整的。','Look close. The first stroke split my boy’s pole. When the next one came down, the pole in his hands was whole again.')],
    ['pan',pick('碑边的时间倒回去了……禾婶，您那会儿怎么知道往哪边躲？','Time ran backwards by the stones… How did you know which way to dodge?')],
    ['he',pick('躲？我儿子还在那儿呢。把声音开大点。','Dodge? My boy was still out there. Turn it up.')],
    ['he',pick('臭小子，趴下！撑船的，篙头顶它膝窝！跟着我的号子，一齐掀！','Get down, you little fool! Boatmen, poles behind its knees! When I call it, HEAVE!')]
   ],
   after:[
    ['scene',pick('十九根竹篙弯成了弓。铁家伙仰面砸进浅滩。银幕一白，渡口的孩子们跟着喊完了最后一声。','Nineteen bamboo poles bend like bows. The machine crashes into the shallows. The screen goes white. Children at the ferry finish the chant.')],
    ['he',pick('我们靠那匣子保住下游九口井。几百年前，宾夕法尼亚号把它从旧地带来。你们叫它列夫金芯片。','That box keeps our nine wells safe. Pennsylvania brought it from Old Earth centuries ago. You call it the Levkin chip.')],
    ['zoe',pick('潘，这就是我表哥改航要找的东西。他失踪三年，我在门井见到他那一刻，差点没认出来。哥，手给他看看。','That’s what my cousin changed course to find. After three years missing, I barely knew him at the gate. Show Pan your hand.')],
    ['x',pick('我记得帮这家人磨篙，竹刺扎在这儿。可北渡口再往北，我连一步路都想不起来。','I remember sharpening a pole for this family. A splinter went in here. I can’t remember a single step north of the ferry.')],
    ['pan',pick('山姆把腕带上的胶泡开了。压在底下的是山姆叔叔军火联合会的运单，跟押运机一趟货。','Samplè soaked the glue off the bands. Underneath is an Uncle Sam Arms waybill. Same shipment as the escort.')],
    ['zoe',pick('猩红教廷的王汝付的运费。钱是他向失踪者家属收的赎金。提货人那栏……哥？','Wang Ru of the Scarlet Church paid the freight with ransom money from the families. And the signature on the release…?')],
    ['x',pick('是我的字。翻过来。','My writing. Turn it over.')],
    ['scene',pick('纸背只有一行小字。潘把它凑到灯下，慢慢念出了声。','There’s a single line in tiny script. Pan holds it to the lamp and reads it aloud.')],
    ['pan',pick('“别跟王汝去第二次。”','“Don’t go with Wang Ru a second time.”')],
    ['x',pick('潘，你那本失踪名册，能不能再翻一遍？我想知道头一回跟我去的，还有谁。','Pan, could we go through that book of yours once more? I want to know who else went with me the first time.')]
   ]
  }
 ];
};

window.VoyageChapters.zoe=()=>{
  const {pick}=I18n;
  return [
    {
      foe:'nikolaos',
      title:pick('空白的战报','An Unsigned Report'),
      retry:pick('手套挡得住子弹，挡得住我的膝盖吗？','Those gloves stop a bullet. How about a knee?'),
      goal:pick('守住东道岔，给车底的人争取时间','Hold the east switch until the crew gets clear'),
      before:[
        ['radio',pick('帝王引擎，摄政府来电。出航前，请舰长在洛克洛格战报上补签。','Imperial Engine, the Regent requests your captain’s signature on the Locklog report before departure.')],
        ['zoe',pick('“遭联合体袭击，被迫还击。”里奥殿下，我就在道口。您要我签这个？','“Returned fire after a Federation attack.” Your Highness, I was at that crossing. You want my name on this?')],
        ['leo',pick('我以为白洞那边有了救生舱的信号，你急着去找你表哥。三年了吧？','I thought a pod had signaled from the White Hole. Aren’t you in a hurry to find your cousin? Three years now, is it?')],
        ['zoe',pick('三年零九天。把我手套里的录像放给殿下看。从第一发洞泡导弹落地前十一分钟开始。','Three years and nine days. Play him my glove recording. Start eleven minutes before the first missile hit.')],
        ['scene',pick('三年前。爆风掀翻烤肉摊。半截站牌擦过佐伊的脸，钉进了道岔。','Three years earlier. The blast tips a grill over. Half a station sign grazes Zoe’s cheek and jams the switch.'),'memory'],
        ['nikolaos',pick('穿军装的！把这块铁吸出来！伤员得送上海堤，我的医院船就在那儿！','You in uniform! Pull that iron out! I’ve got wounded bound for my hospital ship on the seawall!')],
        ['zoe',pick('别扳！后面连着一节着火的油罐车。我的人正趴在底下摘钩！','Don’t throw it! There’s a burning tanker coupled to the train. My crew’s under there cutting it loose!')],
        ['nikolaos',pick('我刚从头车爬出来。火已经烧到担架布了。你有几个人？我让他们上车，边走边摘！','I just crawled out of the first car. The stretchers are on fire. How many on your crew? I’ll get them aboard and cut loose on the move!')],
        ['zoe',pick('四个。我的人卡在轮子底下，剩下三个在拼命往外拽他。','Four. My man’s caught under a wheel. The other three are trying to pull him free.')],
        ['nikolaos',pick('……那就恨我吧。小姑娘，捂好耳朵。','Then you can hate me for it. Cover your ears, kid.')],
        ['zoe',pick('你那把枪，打得穿这块铁。来试试我两只手加一块儿有多厚！','That pistol might punch through the iron. Let’s see it go through both my hands too!')]
      ],
      after:[
        ['scene',pick('枪响了三次。第三颗弹头悬在两只手套之间，烫得掌心直冒烟。','Three shots. The last slug hangs between Zoe’s palms, smoke rising from the gloves.')],
        ['nikolaos',pick('人出来了！快，把油罐甩进旧货场！……等等，后面那趟车呢？','He’s clear! Send the tanker into the old yard! Wait. Where’s the rest of the train?')],
        ['zoe',pick('就在我眼前。一整列伤员车，连尾灯都没剩。那一晚，我表哥 X 的研究船也失联了。','Right before my eyes. A whole train of wounded, gone down to its tail lamps. My cousin X’s research ship went missing that same night.'),'now'],
        ['leo',pick('这段我看过。你的手套能照出开火的人吗？','I’ve seen the footage. Did your glove get a good look at the gunner?')],
        ['zoe',pick('拍到了咱们皇朝的理赔员。导弹还没落地，他已经给这列车念完了理赔案号。','It caught our own insurance man. He’d read out the claim number on that train before the first missile hit.')],
        ['leo',pick('海沟的钟快两秒。到了法庭上，两秒足够让你把这几句话咽回去。','The trench clock runs two seconds fast. In court, two seconds is plenty of time to eat those words.')],
        ['zoe',pick('好。我就把这两秒给您算清楚。帝王引擎，起飞！去阿特拉斯大学。','Fine. I’ll account for every fraction of those two seconds. Imperial Engine, lift off! Set course for Atlas University.')]
      ]
    },
    {
      foe:'lily',
      title:pick('第三步','The Third Step'),
      retry:pick('第三步，佐伊！你还是抬了手。','Third step, Zoe. You raised your hand.'),
      goal:pick('顶住箭雨，护送校时箭穿过两道光栅','Survive the volley and clear a path for the timing arrow'),
      before:[
        ['lily',pick('瞧瞧，皇朝派了艘军舰来听物理课。佐伊，你还记得这间看台吗？','A Dynasty warship for a physics class. Zoe, remember these bleachers?')],
        ['zoe',pick('我哥在底下搭了张床。他在这儿教宇宙生物神经学，忙起研究来连家都不回。','My cousin kept a cot underneath. He taught astrobiological neuroscience here. Some weeks he never went home.')],
        ['lily',pick('他还欠我一场决赛。你们家的引力手套，能不能把半空中的箭按在地上？','He owes me a final. Can those fancy gloves of yours pin an arrow to the turf in midair?')],
        ['zoe',pick('能。你要问我能不能把它拨快两秒，我也能。','Yes. And if you’re asking whether I can make it arrive two seconds early, I can do that too.')],
        ['jessie',pick('所以我来射校时箭。去程过大学的光栅，碰侧板折回来，再过海沟的。两台相机一起拍。','That’s why I’ll fire the timing arrow. Campus gate on the way out, trench gate on the rebound off the side plate. Two cameras rolling.')],
        ['lily',pick('上次我们交了底片，皇朝的律师只挑了最后两张。今天全程直播，连你挨打那段也播。','Last time we handed over film, Dynasty lawyers picked two frames off the end. Today we go live. Even the part where I beat you up.')],
        ['zoe',pick('里奥会说，打仗的时候满天炮火，操场上测的不算。你带了几支箭？','Leo will say a quiet field proves nothing under artillery fire. How many arrows did you bring?')],
        ['lily',pick('两壶。你敢穿过箭雨，徒手护住特拉老师那一箭吗？离它三步以内不许开引力场。','Two quivers. Think you can get through and guard Professor Trah’s arrow by hand? No gravity field within three paces of it.')],
        ['zoe',pick('把看台底下那张床挪出来。咱俩打完，总有一个人用得上。','Drag that cot out from under the stands. One of us is going to need it.')]
      ],
      after:[
        ['lily',pick('你疯了？最后一支拿肩膀接！我都看见你抬手了，怎么又放下了？','Are you out of your mind? You took the last one in the shoulder! I saw you raise your hand. Why put it down?')],
        ['zoe',pick('第三步。说好了的。……拍着了吗？','Third pace. We had a deal. Did we get it?')],
        ['jessie',pick('拍到了。两秒的误差扣掉了。各位看这卷记录，先是皇朝的来弹，接着才是联合体拦截。','Yes. The two seconds are accounted for. Look at the trace. The Dynasty fired first. Then came the Federation interceptors.')],
        ['zoe',pick('那理赔员还早到了整整十一分钟。殿下，您还在线吗？','And the claims man was still eleven whole minutes early. Your Highness? Are you still there?')],
        ['lily',pick('他挂了。倒是有人把承保的合同发到了直播间。嘿，这个签名……','He hung up. But someone just posted the contract behind that policy in the live chat. Hang on. That signature…')],
        ['zoe',pick('我的。我替 XU INDUSTRIES 签的冷链运输合同。翻到第十二页，看看他们准许谁搭车。','Mine. I signed for XU INDUSTRIES. A refrigerated freight contract. Turn to page twelve and see who else gets a ride.')],
        ['radio',pick('副本缺页。白洞外缘，重力号截获救生舱呼号。保管正本的通信兵就在舱内。','Page missing. Gravity has a pod call sign at the White Hole rim. The signalman who carried the original is aboard.')]
      ]
    },
    {
      foe:'lee',
      title:pick('失重格斗第二课','Lesson Two'),
      retry:pick('第二课，别跟沙袋较劲。借它的劲！','Lesson two. Let the bag do the work!'),
      goal:pick('抢下抛舱开关，救出三名幸存者','Seize the eject switch and save all three survivors'),
      before:[
        ['scene',pick('重力号外壳裂开一道红缝。每转一圈，挂在质量环上的救生舱就把缝划长一截。','A seam glows red on Gravity’s hull. With each turn of the mass ring, the snagged pod cuts it deeper.')],
        ['zoe',pick('列欧尼，把刚才那几声再敲一遍。轻点儿。我把脸贴上去听。','Leoni, tap that pattern again. Softly. I’ll put my cheek against the hull.')],
        ['scene',pick('隔着半尺厚的装甲，一只小药瓶磕磕绊绊地应了两声。','Through six inches of armor comes a feeble reply. Two taps from a little medicine bottle.')],
        ['zoe',pick('有人回我了！瑞佛，吊带兜舱底。舱盖漏气，全靠救援机那只手压着。','Someone answered! River, get the sling under the pod. The hatch is leaking. That rescue unit’s hand is all that holds it shut.')],
        ['lee',pick('刚才是你要弹舱，我劝你等等。现在环上断了两根梁，轮到你来劝我了。','You wanted to jettison it a minute ago. I talked you down. Now two beams have snapped. Your turn to talk me down.')],
        ['zoe',pick('我能用手套托住质量环。让它再转一圈。','I can take the weight of the ring with my gloves. Give me one more turn.')],
        ['lee',pick('你一抬胳膊，血就顺着袖子往下淌。我要拿船上八条命赌你抬得起来？','Every time you lift that arm, blood runs down your sleeve. You want me to stake eight lives on that shoulder?')],
        ['zoe',pick('上校，你们联合体教过怎么在失重的时候抢开关吗？','Colonel, does the Federation teach you how to take a switch in zero gravity?')],
        ['lee',pick('教啊，我拍的教材。头一课就是我让沙袋打飞了。','Sure. I made the training film. First lesson’s me getting knocked flat by a punching bag.')],
        ['zoe',pick('摄影机还开着。来，把第二课拍了！','Camera’s still on. Let’s shoot lesson two!')]
      ],
      after:[
        ['lee',pick('停，停！再拧半圈，我以后敬礼就得从背后绕了！','Easy! Another half turn and I’ll be saluting myself behind my back!')],
        ['river',pick('吊带吃上劲了！潘，切！连盖带机器一起卸下来！','The sling’s taking the strain! Cut it, Pan! Take the lid and the machine off together!')],
        ['scene',pick('两名通信兵。一个白发老人。佐伊挨个掀起面罩，又把最后一个轻轻扣好。','Two signalmen. An old man with white hair. Zoe lifts each visor, then gently closes the last one.')],
        ['lee',pick('都活着。……佐伊，你哥多大了？','All three breathing. Zoe… how old would your cousin be now?')],
        ['zoe',pick('就算他老成这样，见了我也得先问一句，敢不敢松手？小时候他教我试飞，回回都这么问。','Even if he’d aged that much, he’d still ask, “Dare you to let go?” It’s what he said when he taught me to fly.')],
        ['lee',pick('那小兵塞给我个防水袋。合同缝得好好的，唯独第十二页，齐着根让人割了。','The kid gave me this waterproof bag. The contract’s still stitched tight. Page twelve’s been sliced clean out.')],
        ['zoe',pick('还有一份，承运人自己签收的底单。进白洞，去边陲星。船骨街见，上校。','There’s one copy left. The carrier’s own receipt. We’re going through the White Hole to Frontier. See you on Keel Street, Colonel.')]
      ]
    },
    {
      foe:'sample',
      title:pick('手心朝上','Palms Up'),
      retry:pick('用尺子量过了。还差半寸。','I measured. Half an inch short.'),
      goal:pick('夺下钢尺，卡住吞单的滚轴','Take the ruler and jam the shredder rollers'),
      before:[
        ['sample',pick('手放桌上，手心朝上。慢点。你们皇朝的签收章就刻在那副手套上吧？','Hands on the table, palms up. Easy. That’s the Dynasty seal cut into those gloves, right?')],
        ['zoe',pick('山姆波尔，你拿枪顶着我，底下那台收件机可还在吞纸。我要最底下一张。','Samplè, that pistol’s pointed at me. The intake machine’s still eating paper. I need the slip at the bottom.')],
        ['sample',pick('你上回盖了个章，三条街的人都收到了赎金单。这个抽屉里还有他们孩子现在的住址。','Last time you stamped a form, three streets got ransom bills. That drawer holds the kids’ current addresses.')],
        ['zoe',pick('我没给谁盖过……等会儿。你把那个印放大。右下角怎么缺了一块？','I never stamped any… Wait. Blow up that seal. Why is the bottom corner chipped?')],
        ['sample',pick('你想说有人冒充你？巧了。我在山姆叔叔的退货仓干过，每个挨查的主管都这么说。','Someone posing as you? Funny. I worked returns at Uncle Sam Arms. That was every supervisor’s story come audit time.')],
        ['scene',pick('钢尺往下一砸，抽屉落了锁。玻璃底下，孩子们的住址一行行卷进化浆池。','The ruler slams the drawer shut. Behind glass, the children’s addresses roll into the pulp vat line by line.')],
        ['zoe',pick('把尺子给我！烧掉住址我没意见，可那张底单上有第二枚印，我得知道是谁在替我签字！','Give me that ruler! Burn the addresses for all I care. There’s another seal on that slip. I need to know who’s signing for me!')],
        ['sample',pick('拿这把尺卡齿轮？行啊。剩下最后一张的时候，你得正好赢了我。早一秒我都不撒手。','Jam the gears with my ruler? Fine. You’ll have to beat me just as the last slip comes up. I won’t let go a second sooner.')],
        ['zoe',pick('我掐着点呢。你还有两枪。','I’m watching the clock. You’ve got time for two shots.')]
      ],
      after:[
        ['sample',pick('……真就两枪。你欠我一把新尺，刻度得准到半毫米。','Two shots on the dot. You owe me a new ruler. Accurate to half a millimeter.')],
        ['zoe',pick('你自己看。我的印是完整的。缺了角的这个，刻在一只旧手套上，我三年前就交回厂里了。','Look. My seal’s intact. The chipped one was cut into an old glove. I sent it back to the factory three years ago.')],
        ['sample',pick('这条线可比你们厂老多了。宾夕法尼亚号坠毁以后，第七农具舱就从这儿往河谷送修井的家伙。','This line’s older than your factory. After the Pennsylvania went down, Farm Hold Seven sent well tools to the valley this way.')],
        ['sample',pick('喏，往前翻三年。那晚，旧货线在洛克洛格断桥底下开了一道门。你猜第一趟运过来什么？','Flip back three years. That night someone opened the old freight gate under the bridge at Locklog. Guess what came through?')],
        ['zoe',pick('丢的那列伤员车……这上面怎么连人带箱，按斤过磅？','The missing train full of wounded… They weighed the passengers along with the crates?')],
        ['sample',pick('看这儿。经手人，托尼博士。新鲜的印油，山脉重工调度车间。','Right here. Handled by Dr. Tony. Fresh ink from the dispatch hall at Mountain Works.')],
        ['zoe',pick('那只手套我认得，隔着一道墙也能把它拽回来。你肯不肯跟我去认认里面那只手？','I know that glove. I can pull it through a wall. Want to come along and see whose hand’s inside?')]
      ]
    },
    {
      foe:'yang',
      title:pick('十剑悬顶','Ten Blades Overhead'),
      retry:pick('我还留了最后一剑，给你削个西红柿吧。','One blade left. Want that tomato peeled?'),
      goal:pick('扛住十剑，从调度台夺回旧手套','Brave the ten blades and recover the stolen glove'),
      before:[
        ['yang',pick('左脚收回去。你踩的那根绳子，一头吊着三号库的病房，另一头在我剪子里。','Take your left foot off that rope. One end holds up the ward in Warehouse Three. The other’s between my blades.')],
        ['zoe',pick('调度台上有只旧手套，掌心朝下。托尼拿它压住了进站键。我一拔，军列就得等下一班。','There’s an old glove holding down the inbound switch. Tony put it there. Pull it off and the troop train misses its slot.')],
        ['yang',pick('你一拔，绞车就松。病房还吊在顶网上。我从天亮忙到现在，底下才接住一半。','Pull it off and the winch unwinds. The ward’s hanging in the roof net. I’ve been at it since dawn and only half of them are down.')],
        ['zoe',pick('还有多重？','How much weight is left?')],
        ['yang',pick('别打这主意。我见过你在重力号上托质量环。那条胳膊现在抬得到肩膀吗？','Don’t. I saw you hold up Gravity’s ring. Can you even lift that arm to shoulder height now?')],
        ['zoe',pick('够我抬到这儿。','I can lift it this high.')],
        ['scene',pick('钢缆绷直。佐伊托起整张顶网，膝盖一沉。十点红光沿着她的手臂，排到了喉头。','The cables go taut. Zoe buckles under the net. Ten red points of light trace her arm all the way to her throat.')],
        ['yang',pick('手抖成这样，还要分神抢手套？我封住你这只手，你专心托着。我还能多救几个。','You’re shaking. And you want to reach for the glove too? I’ll pin your free hand. Hold steady. I can get a few more out.')],
        ['zoe',pick('那就快点救。羊士元，十把剑全用上！少一把，你可拦不住我！','Then get moving. Yang Shiyuan, you’d better use all ten! Nine won’t hold me!')]
      ],
      after:[
        ['yang',pick('都下来了。最后那位婆婆非要抱着她种的西红柿。给你一个，拿得住吗？','Everyone’s down. The last old lady insisted on bringing her homegrown tomatoes. Here, can you hold one?')],
        ['zoe',pick('搁我膝盖上吧。那只旧手套呢？','Put it on my knee. Where’s the glove?')],
        ['yang',pick('空的。夹层里有张纸。第十二页，冷链车先行，后续车辆凭同一份许可过门。','Empty. A sheet in the lining. Page twelve. The refrigerated train goes first. Following trains cross on the same permit.')],
        ['zoe',pick('我签了十二年。那天我还跟董事会拍桌子，说省一道检查，药就能早到半天。','I signed for twelve years. I pounded the boardroom table that day. Skip one inspection and the medicine gets there half a day sooner.')],
        ['yang',pick('现在药箱里躺着四百一十二个活人。紧跟在后头的，是皇朝筑港营。','Now there are 412 people alive in those medicine crates. The Dynasty’s port troops are right behind them.')],
        ['leo',pick('舰长，第一份命令是救人。现在听第二份。把西转车盘对准门井，接我军入境。','Captain, your first order was to save lives. Here’s your second. Align the west turntable with the gate and bring our troops through.')],
        ['zoe',pick('我听清了。帝王引擎，全舰转向洛克洛格西盘。军列敢跟车，给我打断它的轨道！','I heard you. Imperial Engine, come about for the west turntable at Locklog. If that train follows, shoot the rails out from under it!')]
      ]
    },
    {
      foe:'pan',
      title:pick('敢不敢松手','Can You Let Go?'),
      retry:pick('我听见车轮了，还没听见它落地。','I hear the wheels. I don’t hear them landing.'),
      goal:pick('夺下急停闸，让末六节客车越过白线','Release the brake and get the last six cars across'),
      before:[
        ['scene',pick('门井边，一把大剑砍向触头。佐伊用双手接住剑脊。剑后那张脸，她已经找了三年。','At the gate, a greatsword falls toward the contacts. Zoe catches the blade between her palms. She’s searched three years for that face.')],
        ['zoe',pick('……哥？','X?')],
        ['x',pick('佐伊！你身后那列兵车，进了门就是病房。我得断电！','Zoe! That troop train behind you will hit the ward as soon as it’s through. I have to cut power!')],
        ['zoe',pick('别砍，前面还有一车活人！跟我过门去西盘。你管手轮，我去抢闸。跟小时候一样，敢不敢？','Don’t! The first train’s full of people! Through the gate to the west turntable. You take the wheel, I’ll get the brake. Game?')],
        ['scene',pick('两人冲出门井。西盘上，六节返乡客车悬在海面。潘把光剑横进急停闸，生生卡住了转盘。','They burst through the gate. Six passenger cars hang over the sea. Pan jams his saber into the brake, stopping the turntable cold.')],
        ['pan',pick('刚拦完莉莉的箭，又来个穿皇朝军装的。佐伊，我可听见里奥那道命令了！','I’ve just stopped Lily’s arrows. Now a Dynasty uniform. Zoe, I heard Leo’s order!')],
        ['zoe',pick('你听见我的回话了吗？松闸！我把西盘往海里转九十度，让军列横在岸上！','Did you hear my answer? Release the brake! I’ll turn the table ninety degrees out to sea and strand the troop train on shore!')],
        ['pan',pick('轮轴断了半截。松闸全靠那小子两只手！他左手连剑都握不住，你叫这六车人怎么信他？','The axle’s half gone. Let go and it’s all on that kid! His left can’t even hold a sword. Should six cars of people trust him?')],
        ['x',pick('潘，往下看。我把剑穿进轴里了。左手空着呢。','Pan, look down. I’ve run the sword through the axle. My left hand’s free.')],
        ['pan',pick('好小子。可我答应过车上的人，轮子落地以前，这把光剑我绝不拔！','Clever kid. But I gave those people my word. Until their wheels touch solid ground, this saber stays put!')],
        ['zoe',pick('那就握紧了，潘！连人带剑，我一块儿拔！','Then hold on tight, Pan! You and that saber are coming out together!')]
      ],
      after:[
        ['scene',pick('光剑脱槽。转盘猛地一沉。佐伊的手套炸开，五根手指死死抠住滚烫的轮缘。','The saber comes free. The table drops. Zoe’s glove blows apart. Her bare fingers cling to the burning rim.')],
        ['x',pick('佐伊。敢不敢松手？','Zoe. Dare you to let go?')],
        ['zoe',pick('……你可接好了！','You’d better catch me!')],
        ['scene',pick('巨剑弯成一张弓。潘扑过来，和 X 一起扳下手轮。车尾那盏红灯越过白线。','The greatsword bends like a bow. Pan dives in beside X and heaves the wheel over. A red tail lamp clears the white line.')],
        ['radio',pick('列欧尼拦住了里奥！军列横停，冷链车进站。返乡的八百零六人，全数过线！','Leoni’s stopped Leo! Troop train stranded. Refrigerated cars arriving. All 806 passengers are across and home!')],
        ['zoe',pick('你这混蛋。三年了。连句平安都不能捎给家里吗？','You bastard. Three years. You couldn’t send one word home to say you were alive?')],
        ['x',pick('我写过信。北渡口有家邮局，我还记得买了邮票。过了渡口……我怎么一点都想不起来了？','I wrote. There was a post office at North Ferry. I remember buying stamps. Past the ferry… Why can’t I remember anything?')],
        ['pan',pick('那就回去看看。有个叫尼洛的技工给你捎了把伞。伞柄里有卷胶片，你自己拍的。','Then let’s go back. A mechanic named Nilo sent your umbrella along. There’s film in the handle. You shot it yourself.')]
      ]
    },
    {
      foe:'x',
      title:pick('四分钟','Four Minutes'),
      retry:pick('泊位尚未到期。继续执行提货指令。','Berth still reserved. Resume collection.'),
      goal:pick('复演守碑之战，把押运机掀下河滩','Relive the defense and throw the escort onto the riverbank'),
      before:[
        ['he',pick('坐我这条船去碑原的，都得看一遍这卷片子。尤其是你，教授。上回你偏不信邪。','Anyone taking my ferry to the stelae watches this reel first. Especially you, Professor. You wouldn’t believe me last time.')],
        ['scene',pick('伞柄胶片，一年前。白石线旁，两个孩子蹲在浅水里摸鞋。镜头外传来 X 的声音。','Film from the umbrella, one year ago. Two children feel for a shoe in the shallows by the white line. X speaks off camera.')],
        ['x',pick('禾婶，我把大学的研究船改了航线，才找到列夫金芯片。让我进石库看一眼。四分钟就够。','I diverted the university research ship to find the Levkin chip. Let me see it in the vault, Aunt He. Four minutes is all I need.')],
        ['he',pick('四分钟，照你的表算，还是照我的？孩子，上岸！水里的月亮多了一个！','Four minutes by your watch or mine? Kids, out of the water! There’s a second moon in the river!')],
        ['escort',pick('皇朝军械署提货。授权人，X。调用方舟意识芯片，载入授权人格斗记录。','Collection for Dynasty Ordnance. Authorized by X. Loading his combat record from the Ark Consciousness Chip.')],
        ['zoe',pick('停片！哥，那是你的签名。最后一笔还蹭了个墨点。你把自己的剑术教给了押运机？','Stop the film! That’s your signature. Even the ink smudge at the end. Did you teach an escort unit to fight like you?')],
        ['x',pick('我只教过救援机。……往下放。它要出第二剑了。','I only taught the rescue units. Keep it running. Here comes the second cut.')],
        ['he',pick('看碑影。这里的时辰走岔了。月亮一分家，石碑底下那一剑就要重来一遍。','Watch the shadows. Time slips between these stones. When the moon splits, that sword stroke happens all over again.')],
        ['zoe',pick('哥，你劈完这一剑，左脚要往前补半步。它也得补，对吧？','After that cut you always take half a step forward with your left foot. Does it do that too?')],
        ['he',pick('你眼睛倒尖。乡亲们，听我船篙敲地！头一剑伏低，第二剑，掀它的左脚！','Sharp eyes. Folks, listen for my pole striking the ground! Duck the first cut. On the second, sweep its left foot!')]
      ],
      after:[
        ['scene',pick('押运机仰面栽进河滩。两个孩子抱着一只鞋，拼命往镜头前跑。胶片走完了。','The escort crashes onto its back in the shallows. Two children clutch a single shoe and race toward the lens. The reel runs out.')],
        ['he',pick('我家那口子拿打鱼的网兜住了它。我们十九户守碑人，连天都没上过，还真打赢了你们天上来的。','My husband caught it in his fishing net. Nineteen families guard these stones. Never left the ground, any of us. Still beat you sky folk.')],
        ['he',pick('宾夕法尼亚号从旧地带来的那枚古芯片，还在库里。下游九口井靠它供水。谁签字都拿不走。','The ancient chip the Pennsylvania brought from Earth is still in our vault. Nine wells depend on it. No signature can take it away.')],
        ['zoe',pick('哥，我知道签个字能害多少人。我那份合同，差点把整支军队送进人家的病房。你有事别瞒我。','I know what a signature can do. Mine nearly sent an army into a hospital. If there’s something I should know, tell me.')],
        ['x',pick('我想告诉你。可我看着镜头里那两个孩子，连自己到底有没有接住他们都不知道。','I want to. But I watch those kids running toward me and I can’t even tell you if I caught them.')],
        ['scarlett7',pick('佐伊，里奥的排班表和押运机的提货联对上了。山姆叔叔军火联合会承运，猩红教廷的王汝拿赎金付的运费。','Zoe, Leo’s duty roster matches the pickup slip. Uncle Sam Arms carried the shipment. Wang Ru of the Scarlet Church paid with ransom money.')],
        ['zoe',pick('军械署在北渡口只订了四分钟的泊位。哪用得着排早班和晚班？','Ordnance booked the landing at North Ferry for just four minutes. Why schedule a day shift and a night shift?')],
        ['scarlett7',pick('我也这么想。直到我翻到了伙房的账。那四分钟里，他们给整支舰队送了七个月的面包。','I wondered too. Then I found the galley ledger. In those four minutes they delivered seven months of bread for an entire fleet.')],
        ['zoe',pick('禾婶，您再把船往回划一点。……哥，你听。碑里头，是不是有人在喊换班？','Aunt He, take us back a little. X, listen. Is that someone calling a shift change inside the stones?')]
      ]
    }
  ];
};
