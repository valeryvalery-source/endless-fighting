window.VoyageChapters=window.VoyageChapters||{};

window.VoyageChapters.lily=()=>{
  const {pick}=I18n;
  return [
    {
      foe:'lee',
      title:pick('没停下的船','The Boat That Kept Going'),
      retry:pick('小姑娘，这墙我来守。你去接人！','I’ll guard the wall. Go get those people!'),
      goal:pick('打通围墙，抢在油罐车前抬走伤员','Breach the wall and clear the wounded before the tankers roll'),
      before:[
        ['lily',pick('我在奇迹海沟教小孩游水，头一课就教他们敲船底。','I used to teach kids to swim at Miracle Trench. First lesson, knock on the bottom of a boat.')],
        ['lily',pick('甲板上有人回两下，你就放心往上游。再大的浪，那条船都会停下来等你。','Two taps back and you can swim up. No matter how rough it gets, that boat will wait for you.')],
        ['lily',pick('三年前，我的船擦过一截浮在水上的导弹残骸。里头有人敲了两下。我听见了。我没停。','Three years ago my boat grazed a spent missile floating in the water. Two knocks from inside. I heard them. I kept going.')],
        ['lily',pick('逆潮号，把洛克洛格那晚的道口录像调出来。从皇朝打出第一发洞泡导弹开始。','Riptide, run the footage from the Locklog crossing. Start with the first bubble missile the Dynasty fired.')],
        ['scene',pick('爆炸掀飞了雨棚。莉莉把渡船拴在铁栏上，翻身跳进一排担架中间。','The blast tears off the awning. Lily ties her ferry to the rail and vaults into a row of stretchers.'),'memory'],
        ['lee',pick('米多士，别扳道岔！你往医院船送伤员，着火的油罐也跟着去！底下还在摘钩呢！','Mitos, hands off the switch! You’ll send burning tankers to the hospital ship with the wounded! They’re still uncoupling!')],
        ['lily',pick('李上尉！钩子一摘，油罐就得往咱脚下这条线放。把这堵墙打开，往里抬人！','Captain Lee! Those tankers are coming down this siding. Knock a hole in the wall and get these people through!')],
        ['lee',pick('墙那头有个机枪窝。我连着背回来三个，第四个还躺在外头。墙不能动。','There’s a machine gun on the other side. I carried three men back. The fourth is still out there. The wall stays.')],
        ['lily',pick('我把箭挂到对面楼顶，拉下整张广告布遮住枪眼。你带人走，把第四个留给我。','I can hook that billboard with an arrow and pull the canvas over the gun. Take the others. I’ll get your fourth man.')],
        ['lee',pick('看清我这只右手。你一拉弦，我就打掉你的弓。我赌不起。','See this right hand? Draw that string and I’ll knock the bow right out of your hands. I can’t take that bet.')],
        ['lily',pick('好，右手。往高了打，上尉。咱俩就差这么个窗口了！','Right hand, then. Aim high, Captain. We could use a window!')]
      ],
      after:[
        ['scene',pick('莉莉一偏头，拳头穿墙而出。珊瑚箭从裂口飞过。整幅金灿灿的赌场广告兜头罩住机枪。','Lily ducks. A fist bursts through brick. Her arrow slips through the gap and a gold casino banner falls over the gun.')],
        ['lee',pick('你倒会挑地方借力。给，把胳膊给我！你背的那个混蛋有一百来公斤！','Nice of you to put my fist to work. Give me your arm! That bastard on your back weighs a ton!')],
        ['nikolaos',pick('担架全过了，油罐也进了旧货场。等会儿，东边那一整列伤员车呢？','Last stretcher clear. Tankers in the old yard. Hang on. Where’s the whole train of wounded on the east track?')],
        ['lily',pick('停在这儿。车厢消失了。桥底下那截弹壳也漂走了。我当时赶着回岸接伤员……','Freeze it there. The cars vanished. The casing drifted out from under the bridge. I’d been rushing ashore for the wounded…'),'now'],
        ['nikolaos',pick('还记得弹壳上刮下来的检疫单吗？名字撕掉了，船号倒看得清。北岸三一七。','Remember the quarantine slip that scraped off the casing? Name torn off. Boat number legible. North Bank 317.')],
        ['lily',pick('昨晚，海沟中继站又收到这个船号了。解缆！这回咱们把船停到他头顶上去。','The trench relay picked up that number again last night. Cast off! This time we stop right over him.')]
      ]
    },
    {
      foe:'leo',
      title:pick('鱼市开了灯','Lights at the Fish Market'),
      retry:pick('听。整条街都安静了。','Listen. A whole street gone quiet.'),
      goal:pick('夺回录音，向全海沟放出求救声','Take the recorder and broadcast the distress call'),
      before:[
        ['leo',pick('潘恩小姐。你姨父值的夜班吧？他把一段军用信号往民用台上送，害得我得亲自来一趟。','Miss Payne. Your uncle had the night shift? He put a military signal on a civilian band. I had to come in person.')],
        ['lily',pick('摄政王大人，您来吃过我妈做的胡椒汤。桌上那位帮您挑鱼刺的，就是您刚铐起来的人。','Regent Leo, remember Mum’s pepper soup? The man you just cuffed was the one who picked the fish bones out for you.')],
        ['leo',pick('当然记得。请坐。你把起义军在上城的联络人写下来，我请他回去吃晚饭。','Of course. Have a seat. Write down your Rebel contacts in Uptown and I’ll have him home for supper.')],
        ['lily',pick('笔给我。头一个，莉莉·潘恩。第二个……姨父，低头！','Pass the pen. First name, Lily Payne. Second… Uncle, duck!')],
        ['scene',pick('弓弦一响，箭穿过手铐中间的链环，把它钉进了开锁扳杆。两只铐子同时弹开。','The bow sings. An arrow catches a link of chain and pins it to the release lever. Both cuffs spring open.')],
        ['leo',pick('射得漂亮。可你只有一条弦。我这支枪扫完记录匣，还剩半匣子弹招呼你。','Beautiful shot. But you have one string. I can shred that recorder and still have half a magazine left for you.')],
        ['lily',pick('北岸三一七要真是军用船，您该盼着大伙儿听听它发了什么才对。','If North Bank 317 is a warship, you’d want us all to hear what it sent.')],
        ['leo',pick('我也在海边长大，姑娘。求救声一响，整条街的人都会下水。你知道那会坏我多少事？','I grew up on the coast too, girl. One cry for help and the whole street dives in. Imagine the trouble that would cause me.')],
        ['lily',pick('那您最好多备几个弹匣。姨父，把街上每一家店的喇叭都接进来！','Better get a few more magazines, then. Uncle, patch me through to every shop on the street!')]
      ],
      after:[
        ['scene',pick('步枪滑进水沟。鱼市、船坞、早饭铺的喇叭里，传出一阵断断续续的喘息。','The rifle slides into a drain. Ragged breaths come over the speakers at the fish market, the docks and the breakfast stalls.')],
        ['radio',pick('……北岸三一七……咔、咔。北岸三一七……别靠过来，他们把我装进……咔、咔。','…North Bank 317… click, click. North Bank 317… Stay back… they’ve put me in a… click, click.')],
        ['lily',pick('这人左鳃受过伤。每次换气都要响两下。我听过，在哪儿听过……','His left gill’s damaged. It clicks twice when he takes a breath. I know that sound. Where have I heard it?')],
        ['leo',pick('底下还有一段，要我替你放吗？听听他点火时能喊多响。','There’s more. Shall I put it on? You should hear him scream when they fire it up.')],
        ['lily',pick('……把枪捞上来，连这句话一块儿交给法庭。姨父，你看，整条街的船都亮灯了。','…Fish out that rifle. Give it to the court along with what he just said. Uncle, look. Every boat on the street has its lights on.')],
        ['lily',pick('列欧尼，替我把后厨清出来。方舟研究员举报托尼博士的那两箱东西，今天咱们得拼到一块儿看。','Leoni, clear your kitchen. Those two crates of evidence the Ark researcher sent us on Dr. Tony? We need to lay it all out together.')]
      ]
    },
    {
      foe:'sample',
      title:pick('好朋友的第一枪','Friendly Fire'),
      retry:pick('你就不能换一边躲？我都背下来了！','You always dodge that way. Try the other side!'),
      goal:pick('当着退货车的镜头夺下两箱证物','Seize both crates in full view of the depot camera'),
      before:[
        ['leoni',pick('进来吧。你俩的委托书我对过了。莉莉，下回你要分两路送货，能不能先告诉我们一声？','Come in. I’ve checked both courier slips. Lily, next time you split a shipment, could you tell the couriers?')],
        ['lily',pick('山姆，胳膊还在渗血！我给你留了六条口信，连个骂我的都没等到。','Samplè, your arm’s still bleeding! I left six messages. You didn’t even call back to yell at me.')],
        ['sample',pick('瞧见门口那辆车了吗？从山姆叔叔的退货仓一路跟过来的。刚才我跟列欧尼打了一架，拍得可全了。','See that van? Followed me from Uncle Sam’s returns depot. They got every glorious second of my fight with Leoni.')],
        ['lily',pick('车上那镜头还在转。行，我从窗户走，你带检验条往码头撤。','Camera’s still turning. Fine. I’ll go out the window. Take the test strips to the docks.')],
        ['sample',pick('晚了。他们要我把检验条和列欧尼那本检疫簿一起交上去。不然，今晚放我出仓的工人都得挨审。','Too late. They want the strips and Leoni’s quarantine book. Otherwise every worker who waved me through tonight gets hauled in.')],
        ['lily',pick('……所以得让他们看见，是起义军硬抢的。山姆，你枪里装的什么？','…So they need to see a Rebel take them by force. Samplè, what’s in your gun?')],
        ['sample',pick('实弹。试枪员打出去的每一发，厂里都能看见落点。你可别以为我还能故意打偏。','Live rounds. The factory tracks where every shot a tester fires lands. Don’t count on me missing on purpose.')],
        ['lily',pick('我记得你说过，头一枪总打右肩。','You told me you always put the first round through the right shoulder.')],
        ['sample',pick('那是对付外人。好朋友嘛……我知道你往哪儿躲。','That’s for strangers. With a good friend… I know which way you duck.')]
      ],
      after:[
        ['sample',pick('嘶……我叫你下狠手，没叫你把我那把尺子钉上菜单。','Ow… I said make it hurt. I didn’t say pin my ruler to the menu.')],
        ['lily',pick('车走了。我再给你缠一圈。下回我再拿你当饵，就罚我下海捞你打出去的每颗子弹。','Van’s gone. Let me fix that bandage. If I ever use you as bait again, make me dive for every bullet you fired.')],
        ['sample',pick('成交。拿纸对着灯。看这排引擎编号，怎么跟船员的工号一个都不差？','Deal. Hold those sheets up to the light. How come every engine serial matches a crew ID?')],
        ['leoni',pick('我拿灶里的炭粉扫了一遍，撕掉的那页在底下留了字。北岸三一七，涂谷。皇朝军械署签收。','A little stove charcoal brought out the writing under the torn page. North Bank 317. Tugu. Received by Dynasty Ordnance.')],
        ['lily',pick('涂谷……那道伤是替我挡鱼钩留下的。我教他家两个小鬼游水的时候，他总怕我把他俩教得不肯上岸。','Tugu… He caught a fishhook meant for me. When I taught his two kids to swim he’d say I’d never get them back on dry land.')],
        ['sample',pick('莉莉，电话！重力号刚接到一条求救信号。救生舱里有人说，缺的那页在他身上。','Lily, pick up! Gravity just got a distress call. Someone in an escape pod says he’s got the missing page.')],
        ['lily',pick('替我回一句，逆潮号马上就到。还有，山姆，今晚这条口信你得回我。','Tell him Riptide’s coming. And Samplè? This time, let me know when you get home.')]
      ]
    },
    {
      foe:'river',
      title:pick('补一片天','The Patch'),
      retry:pick('我这只手，专接你们这种不要命的！','This hand catches daredevils for a living!'),
      goal:pick('挣开机械臂，为救生舱封住漏口','Break River’s grip and patch the leaking pod'),
      before:[
        ['radio',pick('重力号外环呼叫逆潮号！救生舱卡进质量环，吊索正在打滑，检修台上的人快撤！','Gravity outer ring to Riptide! Pod caught in the mass ring. Cable slipping. Get off the service platform!')],
        ['river',pick('谁把条救生绳拴在我腰上的？潘恩，你敢往下跳试试！','Who tied a lifeline around my waist? Payne, don’t you dare jump!')],
        ['lily',pick('潘一个人穿不过去那条软吊带！我下去接另一头，顺手把舱底那条缝堵上。','Pan can’t get that sling through alone! I’ll take the other end and patch the split underneath the pod.')],
        ['river',pick('底下那道缝是刚才那一圈刮出来的。下一圈刮的就是你！给我回来！','That split came from the last turn of the ring. On the next turn it’ll be you! Get back here!')],
        ['scene',pick('机械臂扣住莉莉的救生背带。舱盖上，救援机的手掌纹丝不动。下面有人用药瓶敲着舱壁。','A metal hand clamps onto Lily’s harness. The rescue unit holds the hatch shut. Below it, a medicine bottle taps against the hull.')],
        ['lily',pick('听见没有？他敲一下就得停下来喘半天。你要等环停稳，他哪儿还有气？','Hear that? He has to stop for breath between taps. How much air will he have when the ring stops?')],
        ['river',pick('我在断桥上也听见过。那回他们说，瑞佛，你放手，我们接得住。然后整节车就没了。','I heard that on the broken bridge. They said, “Let go, River. We’ve got it.” Then the whole carriage was gone.')],
        ['lily',pick('那你攥紧绳子。这回换你接我。','Then hang on to the rope. This time you catch me.')],
        ['river',pick('老子当年守门，全联盟没人能从我两手之间钻过去！','When I was in goal, not one player in the league got through these hands!')],
        ['lily',pick('那你们联赛可真该来海边挑挑人了！','Your league ought to send some scouts down to the coast!')]
      ],
      after:[
        ['lily',pick('补片压牢了！软吊带穿好了！瑞佛，收绳，收……','Patch is on! Sling’s through! River, pull me up, pull…')],
        ['scene',pick('质量环擦着靴底扫过。瑞佛一把将她捞回平台。舱里响起三种不同节拍的敲击声。','The ring skims her boots. River hauls her onto the platform. Three distinct rhythms sound inside the pod.')],
        ['river',pick('两名通信兵，一个白头发的老头。好，三个都在。姑娘，你下回能不能早半秒喊我？','Two signalmen and an old man with white hair. Good. All three. Kid, give me half a second more warning next time?')],
        ['lily',pick('你先松手，我得给这位拆个线。他把检疫簿的末页缝进衣领了，针脚细得跟鱼鳞似的。','Let go first. I’ve got stitches to pick. He sewed the last page into his collar. Stitches fine as fish scales.')],
        ['lily',pick('山腹海四号水闸。涂谷被当成一台退货引擎，送回托尼博士手里了。','Sluice No. 4, Cavern Sea. They sent Tugu back to Dr. Tony as a defective engine.')],
        ['nikolaos',pick('逆潮号准备飞梭。莉莉，要我给你备点什么？','Riptide ready to cross. Lily, what do you need me to get ready?')],
        ['lily',pick('一缸干净的海水。照他家门前那片海的盐度配。我还记得。','A tank of clean seawater. Match the salt level off his front steps. I still know it by heart.')]
      ]
    },
    {
      foe:'tony',
      title:pick('被剪掉的笑声','The Missing Laugh'),
      retry:pick('拉弓的时候，你的心跳也快了一倍。','Drawing a bow doubles your pulse too.'),
      goal:pick('守住蓝色供氧阀，拔掉涂谷身上的电针','Hold the oxygen valve and free Tugu from the needles'),
      before:[
        ['scene',pick('蓝阀旁边，托尼博士在擦一只小小的海螺。海螺里传出两个孩子的声音。','Beside the blue valve, Dr. Tony polishes a tiny conch. Two children’s voices come from inside it.')],
        ['radio',pick('爸爸！爸爸我踩不到底了！爸爸，快来呀！','Dad! Dad, I can’t touch the bottom! Dad, hurry!')],
        ['lily',pick('……这段是我录的。那天老二头一回游进深水，急着要他爸过来看。','…I recorded that. It was the little one’s first swim in deep water. He wanted his dad to see.')],
        ['tony',pick('原来还得谢谢你。后面那段笑声我剪掉了。听完这个，他的心脏能比平时快上一倍。','Then I owe you my thanks. I cut the laughter at the end. Just that much will double his heart rate.')],
        ['lily',pick('你在导弹上装了这个？他每次拼命往前游，都以为孩子在等他救？','You put that in a missile? Every time he swam for all he was worth, he thought his kids were drowning?')],
        ['tony',pick('起初很好用。后来得配两根电针。今天居然还有人撺掇他出庭作证。','It worked beautifully for a while. Later I had to add two electrodes. And today someone’s got him talking about testifying.')],
        ['lily',pick('涂谷，我找到他们俩了！大的在帮你修船，小的都敢从灯塔上往下跳了！你听我说完！','Tugu, I found them both! Your eldest is fixing up your boat. The little one dives off the lighthouse now! Listen to me!')],
        ['scene',pick('海螺又响起来。涂谷的肩膀猛撞缸壁。博士的手搭上了蓝阀。','The conch starts up again. Tugu’s shoulder slams against the glass. The doctor reaches for the blue valve.')],
        ['tony',pick('你养过珊瑚，懂得看水里的气泡吧？最后一串浮上来之前，看你能不能射中我。','You keep coral. You know how to count bubbles. Think you can hit me before the last of them reach the surface?')],
        ['lily',pick('博士，你那台记录仪还开着吧？','Doctor, is your recorder still running?')],
        ['tony',pick('一直开着。怎么，你也有发现？','Always. Have you made a discovery?')],
        ['lily',pick('换根线，接你自己身上。我要听听我拉满弓的时候，你的心能跳多快！','Switch the lead. Put it on yourself. I want to hear how fast your heart goes when I draw this bow!')]
      ],
      after:[
        ['scene',pick('一支珊瑚箭卡死蓝阀。电针落地。博士的记录仪在地上尖叫，莉莉一脚踩碎了海螺。','A coral arrow pins the valve open. The needles fall. Over the shriek of the recorder, Lily crushes the conch under her heel.')],
        ['lily',pick('涂谷，往这边看。还记得咱们的头一课吗？','Tugu. Look this way. Remember our first lesson?')],
        ['scene',pick('水缸里伸出一只手，轻轻碰了碰玻璃。莉莉把额头贴上去，回了两下。','A hand reaches up and taps the glass. Lily rests her forehead against it and knocks twice in reply.')],
        ['lily',pick('对不起。三年前我听见你了。那时候我以为，回头再来接你也来得及。','I’m sorry. I heard you three years ago. I thought I’d have time to come back for you.')],
        ['pan',pick('莉莉，他在跟你说话。左鳃响了两下，后头那句我没听懂。','Lily, he’s talking to you. His left gill clicked twice. I didn’t catch what came after.')],
        ['lily',pick('他说……灯塔上那块跳板松了，得叫我去钉两颗钉子。','He said… the diving board on the lighthouse is loose. I need to put a couple of nails in it.')],
        ['nikolaos',pick('刚接到门井的消息。又一列冷链车，跟涂谷一样的贾克斯人，后面紧跟着皇朝军列。','Word from the gate. A refrigerated train full of Jax like Tugu. A Dynasty troop train right on its tail.')],
        ['lily',pick('米多士，你守着他。我去把后面那列截下来。涂谷，等我回来，咱们一块儿去修。','Mitos, stay with him. I’ll stop the second train. Tugu, when I come back we’ll fix that board together.')]
      ]
    },
    {
      foe:'yang',
      title:pick('还我两声','Answer Me Twice'),
      retry:pick('你松开剪口，我就能替你止血。','Let go of the blades. I’ll stop the bleeding.'),
      goal:pick('接下双剪，保住冷链列车的进站线','Stop the shears and keep the cold train’s route open'),
      before:[
        ['yang',pick('那一箭偏了。潘拦你的时候，我已经把手伸进护套了。还有一根线，我替你剪。','Your shot went wide. When Pan stopped you, I slipped my hand inside the casing. One wire left. I’ll cut it for you.')],
        ['lily',pick('羊士元，别剪！潘刚给我看了海军的销毁令。门一关，头一列车上的四百一十二个人全得死！','Yang, don’t! Pan showed me the navy’s disposal order. If that gate shuts, all 412 people on the first train die!')],
        ['yang',pick('你往井底看。那片白的，是我一针一针缝起来的病房。里面躺着六百四十七个人。','Look down the shaft. See all that white? I sewed that ward together stitch by stitch. There are 647 patients inside.')],
        ['yang',pick('军列跟进来，头一排床就得被车轮压过去。莉莉，我给他们铺的床。你要我站在这儿看着？','If the troops get through, their wheels will go over the first row of beds. Lily, I made those beds. Do you expect me to watch?')],
        ['scene',pick('井底白光一亮，莉莉看见了门对面的断桥。三年前开进白光里的伤员车，今天终于在往家开。','White light fills the shaft. Through it Lily sees the broken bridge. The train that vanished into that light three years ago is coming home.')],
        ['lily',pick('西边有人在扳转车盘。给他们点时间，能把军列横过来！','They’re turning the table out west. Give them time and they can swing the troop train sideways!')],
        ['yang',pick('你能保证吗？','Can you promise me that?')],
        ['lily',pick('……不能。我三年前就这样挑过一回，觉得那个人等一等也行。你猜他等了多久？','…No. Three years ago I made that choice. I thought one man could wait. Guess how long he waited.')],
        ['scene',pick('第一节车厢探出门井。水管里传来一串敲击声。接着，第二节、第三节也响了。','The first car noses through the gate. A knock travels along a water pipe. Then another from the second car. Then the third.')],
        ['yang',pick('把手指从剪口里抽出去！你还想不想拉弓了？','Get your fingers out of my shears! Do you ever want to draw a bow again?')],
        ['lily',pick('他们在问岸上有没有人！你听着，羊士元。今天就算剩一根指头，我也得给他们回这两下！','They’re asking if anyone’s on shore! Listen, Yang. Even if I have just one finger left, they’re getting those two taps back!')]
      ],
      after:[
        ['scene',pick('剪尖擦着铜触头滑开。莉莉用指节在管子上敲了两下。整列车敲了回来。','The shears skid off the copper contact. Lily taps twice on the pipe with her knuckle. The whole train answers.')],
        ['radio',pick('西转车盘已转向海面！军列横停！冷链车最后一节，过门！','West turntable facing the sea! Troop train broadside! Last refrigerated car through!')],
        ['yang',pick('第一排……第一排床上的老爷子在朝我扔枕头。好，知道了！我这就下来！','The first row… that old man in the first bed is throwing his pillow at me. All right, I hear you! I’m coming!')],
        ['lily',pick('剪子借我用一下。车上刚生了个小家伙，我得给他剪条腕带。','Can I borrow those shears? A baby was born on board. I need to cut a wristband for him.')],
        ['yang',pick('给你。剪宽点儿，他妈妈给他起了个挺长的名字。','Here. Make it wide. His mum picked out quite a long name.')],
        ['lily',pick('这车的运费单上怎么有猩红教廷的印？涂谷家里给王汝交的赎金，连尾数都跟这笔钱一样。','Why is the Scarlet Church seal on the freight bill? It matches the ransom Tugu’s family paid Wang Ru down to the penny.')],
        ['yang',pick('你拿去给北渡口的禾婶看。她捎来的旧伞里藏着一卷胶片，片子上有两个小孩，也挂着这种货签。','Show Aunt He at the north ferry. There’s film hidden in the old umbrella she sent. Two kids in it are wearing those freight tags.')]
      ]
    },
    {
      foe:'x',
      title:pick('弟弟的鞋','A Little Brother’s Shoe'),
      retry:pick('两件货物仍在岸上。重新锁定。','Two items still ashore. Reacquiring.'),
      goal:pick('压住押运机的重剑，送姐弟俩过白石线','Pin the escort’s blade and get both children across the line'),
      before:[
        ['he',pick('伞柄里这卷片子是一年前拍的。瞧见那两个月亮了？在碑林里走，连时辰都能走岔。','That film in the handle is a year old. See the two moons? Walk among those stones and even the hours can go astray.')],
        ['lily',pick('那小姑娘背着弟弟都快跑到河边了，怎么又往回跑？','That girl had her brother on her back. They were almost at the river. Why turn back?')],
        ['he',pick('弟弟掉了只鞋。她娘刚给纳好的千层底，孩子舍不得。就这么一回头，那东西盯上他俩了。','He lost a shoe. His mum had just finished stitching the soles. He couldn’t bear to lose it. That’s when the thing spotted them.')],
        ['scene',pick('胶片上，一道白光掠过姐弟的手腕。两条货签收紧。押运机从河雾里拔出一柄巨剑。','On the film, white light sweeps over two wrists. Cargo tags snap tight. The escort draws a greatsword in the river mist.')],
        ['escort',pick('无主资产两件。随列夫金芯片一并提取。收货方，艾克努阿斯皇朝军械署。','Two unclaimed assets. Collect with Levkin chip. Consignee, Aknuas Dynasty Ordnance.')],
        ['lily',pick('涂谷的退货签上也写着“无主”。山姆叔叔军火联合会派的机器，运费还是王汝拿赎金付的。','“Unclaimed.” Same as Tugu’s return tag. Uncle Sam Arms sent the machine. Wang Ru paid for the trip with ransom money again.')],
        ['he',pick('接着看。我们这儿没人坐过飞船，谁也没见过这么大的铁家伙。好在撑船的竹篙，家家都有。','Keep watching. Nobody here has ever flown in a ship. None of us had seen an iron brute that big. But every house has a boat pole.')],
        ['lily',pick('这一剑我见过！它学的是 X。剑砍进河床，它得用两只手才能拔出来。','I know that swing! It’s copying X. If the blade bites into the riverbed it’ll need both hands to pull it out.')],
        ['he',pick('听好了，片子里扯着嗓子喊的就是我。','Listen close. That’s me on the film, hollering my lungs out.')],
        ['he',pick('丫头，带你弟弟趴下！头一排压住剑，后头的跟我来！咱们把这畜生掀进河里喂鱼！','Girl, get your brother down! Front row, pin the blade! The rest of you, with me! Let’s feed this brute to the fish!')]
      ],
      after:[
        ['scene',pick('十九根竹篙同时弯下去。浪花淹没了镜头。放映机咔哒一响，眼前又是今天的北渡口。','Nineteen bamboo poles bend at once. Spray swallows the lens. The projector clicks off. The north ferry, today.')],
        ['he',pick('姐弟俩都救下来了。那年起，我们十九户轮着在白石线多守一班。','We got both children out. Since that day all nineteen families take an extra watch at the White Stone Line.')],
        ['he',pick('宾夕法尼亚号从旧地带来的那枚古芯片，还在石库里。下游九口井的水，全靠它才喝得。','The ancient chip Pennsylvania brought from Old Earth is still in our stone vault. It keeps all nine wells downstream safe to drink.')],
        ['lily',pick('佐伊，你在门井找到你表哥的时候，他也戴着这种货签吗？','Zoe, when you found your cousin at the gate, was he wearing one of those tags too?')],
        ['zoe',pick('他手里捏着两条，都是剪断的。哥，莉莉问你话呢。你失踪这三年，到底来过这儿几次？','He had two in his hand. Both cut. Come on, X, talk to us. How often did you come here in the three years you were gone?')],
        ['x',pick('我改了研究船的航线，来找列夫金芯片。这我记得。可北渡口往后的事……我连自己怎么签的提货单都不知道。','I changed the research ship’s course to find the Levkin chip. I remember that. Past this ferry… I can’t even remember signing the release.')],
        ['x',pick('怪了。我记得那孩子左耳怕痒。每次给他套上衣，他都笑得直打滚。','Strange. I know the boy’s left ear is ticklish. Every time I pulled his shirt on, he’d roll around laughing.')],
        ['he',pick('那天我去打了桶水。等我回来，弟弟就穿不下早上那双鞋了。他说在碑那边等了整整三年。','I went to draw a pail of water. By the time I got back he’d outgrown that morning’s shoes. He’d waited three years beyond the stones.')],
        ['lily',pick('他一个人，在那边过了三年？','Three years over there on his own?')],
        ['he',pick('他可没说一个人。小伙子，他托我问你，天天晚上隔着石头给他敲两下的那个人，你也带回来了吗？','He never said he was alone. X, he wanted me to ask you. Did you bring back the one who tapped twice through the stone every night?')]
      ]
    }
  ];
};

window.VoyageChapters.leoni=()=>{
  const {pick}=I18n;
  return [
    {
      foe:'nikolaos',
      title:pick('靠窗的两副碗筷','Table for Two'),
      retry:pick('手伸过来，老板。刀柄进肉了。','Give me your hand, chef. The hilt cut deep.'),
      goal:pick('压住道岔，等车底的人摘掉油罐车','Hold the switch until the tanker comes loose'),
      before:[
        ['leoni',pick('引灯号，帮我把道口那段录像倒回去。对，就这儿。我这辈子接的第一桌亏本买卖。','Lamplighter, wind back the crossing footage. Right there. First time I ever lost money on a table.')],
        ['scene',pick('三年前，洛克洛格。皇朝第一轮洞泡导弹落下，烤肉摊的铁棚飞过了三条街。','Locklog, three years ago. The first Dynasty missiles hit. The grill stall’s iron roof sails three blocks.'),'memory'],
        ['nikolaos',pick('还能跑的，去海堤接担架！医院船把灯全打亮了，我把这趟车送过去！','If you can run, fetch stretchers from the seawall! The hospital ship’s lit up. I’m sending the train her way!')],
        ['leoni',pick('士官长，您瞧一眼车尾。那罐油正顺着铁皮往下淌，连铁轨都烧红了。','Chief, take a look at the tail car. Fuel’s running down the sides. The rails are red hot.')],
        ['nikolaos',pick('看见了。倒进海堤，撞开沙袋，连罐带火一起下海。总比在这儿等死强！','I see it. Back her onto the seawall, ram the sandbags and dunk the whole damn tanker. Better than burning here!')],
        ['scene',pick('车尾的血手印旁，刻着两条小鱼。列欧尼两个伙计摸黑送饭，就认这记号。','Two little fish are scratched beside a bloody handprint. That’s how the kitchen boys find the right carriage in the dark.')],
        ['leoni',pick('我店里俩小工正趴在底下摘钩。车轮动一寸，我拿什么回去见他们爹妈？','Two of my kitchen boys are under there working the coupler. The wheels move an inch, what do I tell their folks?')],
        ['nikolaos',pick('那你跟我上车！来，拿这俩指头，替我按住那个小伙子脖子上的口子。','Come aboard, then! Take these two fingers and hold that boy’s neck shut for me.')],
        ['nikolaos',pick('你按过就知道我还等不等得起了。','Then tell me how long I can wait.')],
        ['scene',pick('扳杆弹起。列欧尼把短刀插进齿缝。第一枪打飞了刀柄。','The lever kicks up. Leoni jams his dagger in the gears. The first shot takes the hilt clean off.')],
        ['leoni',pick('米多士，别打刀了。你要这根杆子，就朝我手上打！','Mitos, quit shooting at the knife. You want this lever? Shoot the hand that’s holding it!')]
      ],
      after:[
        ['nikolaos',pick('松劲，老板……车钩开了！油罐进旧货场了。来，搭把手，这小子还有脉！','Ease up, chef… They got it! Tanker’s in the old freight yard. Give me a hand. This kid’s got a pulse!')],
        ['leoni',pick('小伙子，钱收回去。我们太阳兄弟会抬人不收费。','Put your money away, kid. The Sun Brotherhood carries you for free.')],
        ['nikolaos',pick('听他说完。他要两份烤鱼。赎金凑齐了，明天他弟弟出来，鱼肚子得给弟弟留着。','Hear him out. Two orders of grilled fish. They made ransom. His kid brother gets out tomorrow. Save him the belly.')],
        ['scene',pick('担架刚过道口，白光漫过站台。灯还悬在半空，灯下整列车厢消失了。','The stretcher clears the crossing. White light floods the platform. For an instant the lamps hang in midair, the train gone.')],
        ['leoni',pick('停。后头那三年，录像里没有。我天天给他哥烤一条鱼，他天天把鱼肚子拨到对面碗里。','Stop. What comes next took three years. Every day I grilled a fish for that boy. Every day he put the belly in the bowl across from him.'),'now'],
        ['leoni',pick('今天，第三户人家拿着他弟弟的照片来借赎金。前两回都是我劝人家掏的钱。','Today a third family brought me his brother’s photo and asked for a ransom loan. I talked the first two into paying.')],
        ['leoni',pick('把船开到上城。我去拿收据。这回谁也甭给他们一个子儿。','Set course for Uptown. I’m getting the receipts. Nobody gives those bastards another cent.')]
      ]
    },
    {
      foe:'sample',
      title:pick('今儿教你翻面','Turn the Fish'),
      retry:pick('还教我翻面吗？锅都给你打穿了。','Still want to flip me? I shot through your pan.'),
      goal:pick('护住检疫簿，别让退货车收走原件','Keep the quarantine ledger off the returns truck'),
      before:[
        ['scene',pick('上城，午市。列欧尼卷起袖子，一把指令手枪从出菜口探了进来。','Uptown, lunch rush. Leoni rolls up his sleeves. A command pistol pokes through the serving hatch.')],
        ['leoni',pick('山姆，枪口往左偏两寸。谢谢，那锅汤我从昨晚就开始吊了。','Samplè, two inches to the left, please. Thank you. That stock’s been simmering since last night.')],
        ['sample',pick('你跑得真快啊。在码头拦你，一转眼就剩只烧鸡。莉莉托的箱子拿来！','You’re quick. I had you cornered at the docks. Blinked and I was holding a roast chicken. Give me Lily’s case!')],
        ['leoni',pick('呵呵。吃完了才来追，怪我跑得快？','Heh. You stopped to eat it and I’m the quick one?')],
        ['sample',pick('少贫。你那箱贴的是我厂里的退货签，后门停着回收车。我有工牌，能押车出城。','Cut it out. That’s my factory’s return tag. Their truck’s out back. My badge gets me on board.')],
        ['leoni',pick('门口那俩穿灰衣服的，连你工号都背得出来。我刚听他们说，箱子跟试枪员一块儿收。','Those two in gray know your badge number by heart. I heard them say they’re collecting the case and the test shooter.')],
        ['sample',pick('所以我才要亲自押车！山姆叔叔有七家公司，跟着车我才知道哪家在销毁证据。','That’s why I’m riding along! Uncle Sam Arms is seven companies. That truck will take me straight to whoever’s burning the evidence.')],
        ['leoni',pick('抱歉。我答应莉莉，天黑以前，把箱子和你一起交给她。缺一样都不行。','Sorry. I promised Lily she’d have the case and you back by sundown. Both in one piece.')],
        ['sample',pick('行。打坏的东西从我工钱里扣。先拿你把这满地鸡油拖干净！','Fine. Take the damages out of my pay. Let’s mop up that chicken grease with your face!')],
        ['leoni',pick('那可得加钱。看好了，今儿教你怎么给活鱼翻面！','That’ll cost extra. Watch closely! Today’s lesson is how to flip a fish that’s still kicking!')]
      ],
      after:[
        ['sample',pick('嘶……你家娃娃鱼怎么回事？它吐出来那半截是不是我的钢尺？','Ow… What’s with your salamander? Did it just spit out half my ruler?')],
        ['leoni',pick('你打掉了半扇冰柜门，它没咬掉你半条胳膊，算客气了。莉莉，快，给她包上。','You blew half the freezer door off. Be glad it let you keep the arm. Lily, get a bandage on her.')],
        ['lily',pick('两只箱子我都托了人。山姆带引擎检验条，你带检疫簿。怕半路叫人截了，才分开走的。','I sent both cases. Samplè had the engine test strips, you had the quarantine ledger. Separate routes in case one got hit.')],
        ['sample',pick('等等。列欧尼，你收银机底下那三张赎金收据，怎么跟检验条盖着同一朵红花？','Wait. Those three ransom slips under the till. Why do they have the same red flower as the test strips?')],
        ['leoni',pick('拿炉底的细炭粉来，往花背后蹭蹭……药品批号。怪了，他们拿赎金买药？','Get some soot from the oven. Rub it on the back of the flower… A medicine lot number. Buying drugs with ransom money?')],
        ['lily',pick('搜救频道刚报了这批药！白洞外缘，重力号的质量环挂住一只带药的救生舱。','That lot just came up on the rescue channel! A pod carrying the stuff is caught on Gravity’s mass ring at the White Hole rim.')],
        ['leoni',pick('山姆，店交给伙计了。替我嘱咐他一声，靠窗那桌每天摆两副碗筷。','Samplè, my cook’s running the place now. Remind him to set the window table for two. Every day.')]
      ]
    },
    {
      foe:'zoe',
      title:pick('再借五秒','Five More Seconds'),
      retry:pick('五秒到了。现在轮到我救你了。','Five seconds. My turn to save you.'),
      goal:pick('扳偏佐伊的手套，截住即将弹出的救生舱','Turn Zoe’s glove before she jettisons the pod'),
      before:[
        ['zoe',pick('所有人撤出外环！舱尖第二次擦过船壳，下一圈就是生活舱。我要把它弹出去。','Everyone off the ring! The pod’s scraped the hull twice. Next pass it hits crew quarters. I’m throwing it clear.')],
        ['leoni',pick('等一下。你们谁带了玻璃瓶上来？','Hold up. Which one of you brought a glass bottle out here?')],
        ['zoe',pick('听诊器里什么都有。空药瓶、螺丝钉、断掉的骨头。那只舱已经没气压了。','The contact mic picks up everything. Loose vials. Screws. Broken bones. That pod reads zero pressure.')],
        ['leoni',pick('要真空了，怎么还有人从里头敲玻璃？','If that pod is empty, who’s tapping the glass inside?')],
        ['leoni',pick('我有个老客，喉咙挨过一刀。想续汤的时候就拿勺子这么敲碗。','One of my regulars took a knife to the throat. When he wants more soup, he taps his bowl like this.')],
        ['scene',pick('列欧尼用刀背在吊架上敲了两下。环转过半周。舱壁深处，玻璃轻轻回了两声。','Leoni taps the cradle twice with the back of his knife. Half a turn later two faint glass notes answer through the hull.')],
        ['zoe',pick('环转一圈，它就撞一回。上个月我追着这样的回声找了六天。捞上来的只有我表哥的座椅。','One knock a turn. I chased an echo like that for six days last month. All I got back was my cousin’s seat.')],
        ['leoni',pick('那我换个拍子。借我五秒。','Let me try one off the beat. Give me five seconds.')],
        ['zoe',pick('我背后这扇门里有八个人。你要赌，拿你自己的船赌！','There are eight people behind that door. You want to gamble, put your own ship on the line!')],
        ['leoni',pick('行。引灯号，横过来，拿咱们的肚皮接！','Done. Lamplighter, come broadside! Catch her on our belly!')],
        ['zoe',pick('你疯了？我一握拳，你连人带船都得被撕成两半！','Are you mad? The second I close this glove, it’ll tear you and your ship in half!')],
        ['leoni',pick('那就看你这拳，我接不接得下了。','Then let’s see if I can catch that punch.')]
      ],
      after:[
        ['scene',pick('手套擦着列欧尼的耳根砸进吊架。寂静里，他又敲了三下。两短，一长。','The glove clips Leoni’s ear and buries itself in the cradle. In the hush he taps again. Two short, one long.')],
        ['zoe',pick('两短……一长。回了！李上校，别开推进器！我过去拦他，列欧尼，抓紧！','Two short… one long. They answered! Colonel Lee, don’t fire the thrusters! I’ll stop him. Hold on, Leoni!')],
        ['radio',pick('吊带已经兜住舱底。救援机还压着盖子。舱体脱环，准备转运！','Sling under the pod. The rescue unit’s still holding the hatch shut. Pod free! Prepare for transfer!')],
        ['zoe',pick('两个通信兵，一个白头发的老人。那个敲瓶子的非得见你，说手里还剩半瓶，问你喝不喝。','Two signals officers and a white-haired man. The one with the bottle wants to meet you. He’s offering you the last half.')],
        ['leoni',pick('消毒酒精。呵呵，留给我这只耳朵吧。你看药箱上这朵花，缺了同一片花瓣。','Rubbing alcohol. Heh. My ear could use some. Look at the flower on the medicine chest. Same missing petal.')],
        ['zoe',pick('发货处在边陲星，弗雷曼森林栈桥。我给你领航。刚才那一拳……','It shipped from Trestle Bridge in Freeman Forest, on Frontier. I’ll guide you in. About that punch…')],
        ['leoni',pick('算我请。下次你请。','That round’s on me. You get the next one.')]
      ]
    },
    {
      foe:'river',
      title:pick('扑向近角','The Near Post'),
      retry:pick('近角我可从没漏过。再来个远的？','Never missed one at the near post. Try the far one.'),
      goal:pick('夺回岔轨扳杆，把三辆矿车引出客运线','Divert three runaway ore cars off the passenger line'),
      before:[
        ['james',pick('师兄，接着！每过一个人，帮我拨一颗念珠。','Brother, catch! Move one bead for every soul that gets clear.')],
        ['scene',pick('栈桥断了半边。高瑞拉的肩背撑裂了修士袍。他钻进客车和钢梁之间，慢慢直起腰。','Half the trestle gives way. Gorilla’s shoulders split his robes. He wedges himself between the train and a girder and stands.')],
        ['leoni',pick('高瑞拉，听我说。今天早饭你就吃了两口粥。腿打颤了就喊，别硬撑。','Gorilla, listen. You had two bites of porridge this morning. If your legs start shaking, call out. Don’t play hero.')],
        ['james',pick('已经在颤了。师兄，你数呀！','They’re already shaking. Start counting!')],
        ['river',pick('坡上还有三辆矿车！我把岔轨焊死了，别往支线上引，底下还有人！','Three more ore cars coming down! I welded the switch shut. Keep them off the siding. There’s a man down there!')],
        ['leoni',pick('走直线就得从我师弟背上过去！你吊钩底下有个黄帽子，往左摆半臂，他够得着。','Straight ahead takes them over my brother’s back! See that yellow hat? Swing your hook half an arm left. He can reach it.')],
        ['river',pick('他手指让钢绳绞断了三根！你叫他抓？我要下来把他绑结实，再给你开岔。','That cable took three of his fingers! He can’t grab it. I’m going down to tie him on. Then you get your switch.')],
        ['james',pick('师兄……别数了。把剩下的人，往我右边赶。左肩已经没知觉了。','Brother… forget the count. Get the rest over to my right. I can’t feel my left shoulder anymore.')],
        ['leoni',pick('等不及了。瑞佛，听说你当守门员那几年，近角从没漏过球？','No time. River, I hear when you played in goal, nobody ever put one past you at the near post.')],
        ['river',pick('你敢拿刀撬焊点，我能一拳把你打到对面山头去。','Put that knife anywhere near the weld and I’ll punch you clean across this valley.')],
        ['leoni',pick('好！我来撬。你拿出当年扑球的本事，把那顶黄帽子给我接住！','Good! I’ll pop the weld. You show me that old diving save and catch that yellow hat!')]
      ],
      after:[
        ['scene',pick('短刀崩断。第三辆矿车擦着岔尖翻进深谷，一条机械臂从车底拽出个满脸矿灰的工人。','The blade snaps. The third car clips the switch and drops into the ravine. A steel arm hauls a dust-covered worker clear.')],
        ['river',pick('你小子……拿我当球踢？差半尺，再差半尺我俩都得下去！','Did you just… kick me like a football? Six inches lower and we’d both be down there!')],
        ['leoni',pick('扑得漂亮。回头给你裱起来。高瑞拉？高瑞拉，回我一声！','Beautiful save. I’ll have it framed. Gorilla? Gorilla, talk to me!')],
        ['james',pick('鱼粥。姜切细点。上回那块我嚼了一路。','Fish porridge. Slice the ginger thinner. I chewed on the last piece all the way home.')],
        ['river',pick('给，我钩子上挂着个防水袋。掉下去那车矿砂，投保人是猩红教廷赎俘处。','Here. Found this pouch on my hook. That ore car was insured by the Scarlet Church’s Ransom Office.')],
        ['leoni',pick('车还没摔下去，赔款就转到了山脉重工？瑞佛，搭我一程，去调度车间。','The payout went to Mountain Works before that car even fell? River, give me a lift to Dispatch.')],
        ['river',pick('上来。你再拿脚碰我一下试试。','Hop on. Put that boot anywhere near me and see what happens.')]
      ]
    },
    {
      foe:'tony',
      title:pick('谁的声音','Whose Voice?'),
      retry:pick('录下来了。听听你自己的声音。','Got it. Hear what you sound like?'),
      goal:pick('截下签收卡的副联，查出赎金的去向','Take the delivery stub and trace the ransom money'),
      before:[
        ['tony',pick('鱼粥？劳驾给我盛一碗。麻药过了，我手有点抖。','Fish porridge? A bowl, please. The anesthetic’s worn off. My hands shake a little.')],
        ['leoni',pick('手都抖了，偷手套倒还挺利索。佐伊知道您拿她的手替皇朝签收吗？','Steady enough to steal a glove. Does Zoe know you’re signing for the Dynasty with her hand?')],
        ['tony',pick('她该谢谢我。签收，水泵通电。四百一十二只维生舱今晚就能灌上海水。','She should thank me. I sign, the pumps start. Four hundred and twelve life support tanks get seawater tonight.')],
        ['leoni',pick('您倒是翻个面给我瞧瞧。哪家的水泵，得给两千六百个陆战队员配伙食？','Turn that card over for me. What kind of water pump needs field rations for twenty-six hundred marines?')],
        ['tony',pick('眼力不错。你就是替人凑赎金的厨子吧？你的鱼我吃过。','Sharp eyes. You’re the cook who raised all that ransom money. I’ve had your fish.')],
        ['tony',pick('我最喜欢你跟家属说的那句话。再拖一天，孩子就得再遭一天罪。','I loved what you told those families. Wait one more day and your boy suffers one more day.')],
        ['leoni',pick('……你怎么知道我说过什么？','…How do you know what I told them?')],
        ['tony',pick('赎俘处把你的声音录下来了。好多不肯交钱的母亲，听完都改了主意。','The Ransom Office recorded your voice. Quite a few mothers who refused to pay changed their minds when they heard it.')],
        ['scene',pick('碗在列欧尼手里碎了。电针扎穿掌心，他五指一拢，把针和博士的手一起攥住。','The bowl breaks in Leoni’s hand. A pulse needle goes through his palm. His fingers close around the needle and the doctor’s hand.')],
        ['leoni',pick('录音还开着吗？关小点儿，博士。接下来这几声，我怕震坏你的喇叭。','Still recording? Turn it down, Doctor. The next few sounds might blow your speakers.')]
      ],
      after:[
        ['scene',pick('地板猛地一沉。满墙抽屉同时弹开，托尼博士撞上签收台。半张红纸飘进了汤里。','The floor bucks. Every drawer flies open. Dr. Tony slams into the desk. Half a red slip drifts into the broth.')],
        ['tony',pick('咳……卡还在我手里。你抢走一张副联，又能拿我怎么样？','Hah… I still have the card. What can you possibly do with a carbon copy?')],
        ['leoni',pick('能念名字。猩红教廷，王汝。三笔赎金上午进账，下午全给皇朝垫了军列的运费。','Read a name. Wang Ru, Scarlet Church. Three ransoms in the morning. Every cent went to ship Dynasty troops that afternoon.')],
        ['tony',pick('来不及了。摄政王已经到了洛克洛格西盘。你们那列返乡车得给军列腾地方。','Too late. The Regent’s at Locklog’s west turntable. Your train of homecoming heroes will have to make room.')],
        ['leoni',pick('引灯号，接上城。请那三家人来我店里，开公放。我有句话得亲口跟他们说。','Lamplighter, get me Uptown. Ask those three families over to the restaurant. Put me on speaker. They need to hear this from me.')],
        ['leoni',pick('各位，对不住。是我害你们交了钱。大哥，你先别走。帮我把鱼收拾好，等我接你弟弟回来。','I’m sorry. I talked you into paying. And you at the window, stay a little longer. Clean the fish. I’m bringing your brother home.')]
      ]
    },
    {
      foe:'leo',
      title:pick('只能挑一个','Pick Just One'),
      retry:pick('我给您的座位还留着。一个。','I’ve kept that seat for you. Just one.'),
      goal:pick('挡住里奥的枪，保住末六节返乡客车','Keep Leo’s rifle off the last six coaches'),
      before:[
        ['scene',pick('转盘上，返乡客车穿过一道白光。列欧尼认出了车尾的钢板。三年前，他拿短刀刻在上头的两条鱼还在。','Coaches roll out of a white glare onto the turntable. On the last car Leoni sees two fish he carved into the steel three years ago.')],
        ['leo',pick('列欧尼先生，您流了不少血。请坐。我叫人替您把那六节车摘掉，免得您为难。','Mr. Leoni, you’ve lost a lot of blood. Have a seat. I’ll have those six coaches uncoupled and spare you the decision.')],
        ['leoni',pick('摘掉以后呢？','What happens to them then?')],
        ['leo',pick('留在门那边，等下一次通车。您已经送回来几百人了。够您在庙里供一辈子长明灯了吧。','They wait for the next crossing on the far side. You’ve brought hundreds home. Surely that’ll keep your temple lamps lit for life.')],
        ['leoni',pick('下一次，等你们筑港营把病房拆了，改成造导弹的厂子？','Next crossing. After your marines tear down the ward and put up a missile factory?')],
        ['leo',pick('我当港务官那年，两条船同时抢闸。我犹豫了片刻，第二天，有六百多家人来领遗物。','When I ran this port, two ships raced for one gate. I hesitated. The next day six hundred families came for their belongings.')],
        ['leo',pick('所以我今天把话说明白。门只开四分钟。军列要过。您挑一个人的名字，我给您接出来。','So let me be clear. The gate stays open four minutes. My troops go through. Give me one name and I’ll get that person out.')],
        ['scene',pick('末节车窗上，一只手掀起了半幅帘子。那张脸，列欧尼在三户人家的相框里见过。','A hand lifts the curtain in the last coach. Leoni has seen that face in frames in three different homes.')],
        ['leoni',pick('……您知道我想挑谁。连他坐哪个窗户都给我挑好了。','…You know who I’d pick. You even picked out his window for me.')],
        ['leo',pick('还有三分钟。您舍得让他哥哥再等三年？','Three minutes left. Can you bear to make his brother wait another three years?')],
        ['leoni',pick('我差一点儿就开口了。呵呵。您这笔生意做得真好。','I almost said his name. Heh. You’re good at this.')],
        ['leoni',pick('上田！把车窗全打开！让殿下听听，剩下的人都叫什么！','Ueda! Open every window on that train! Let His Highness hear the rest of their names!')],
        ['leo',pick('我倒要听听，有几个人敢在我的枪声里报上姓名。','Let’s hear how many dare give their names over the sound of my rifle.')]
      ],
      after:[
        ['scene',pick('最后一梭子扫上天。枪声停了，车窗里还在一个接一个地报名字。','The last burst goes skyward. The gun falls silent. From the windows, one voice after another keeps calling out names.')],
        ['zoe',pick('哥，抓稳手轮！急停解除了，西盘向海转九十度！','Hold that wheel, X! Emergency brake’s off. Turn the table ninety degrees toward the sea!')],
        ['radio',pick('军列横停！冷链车已进站。末六节全部过线，返乡乘客八百零六名。','Troop train stopped crosswise! The cold train is in. All six coaches clear. Eight hundred and six homebound passengers.')],
        ['leoni',pick('大哥，别光顾着哭。你弟弟说上车前就饿了。来，鱼肚子，我亲手给他挑了刺。','Hey, dry your eyes. Your brother says he was hungry before he even got on the train. Here’s the belly. Picked out every bone myself.')],
        ['scene',pick('弟弟把鱼肚子夹起来，分了一半给哥哥。桌上那张新寄来的赎金账单，油浸透了背面。','The younger brother splits the belly and gives half back. Fish oil soaks through a fresh ransom bill on the table.')],
        ['leoni',pick('人都坐我店里了，还要交下个月的钱？高瑞拉，咱们试个招。去赎俘处，报我的名字。','He’s sitting in my restaurant and they want next month’s payment? Gorilla, let’s try something. Give the Ransom Office my name.')],
        ['james',pick('师兄，这纸透了光，背后有个货号。碑原渡口的禾婶托人送来一把伞，柄上也刻着这个号。','Brother, hold that slip to the light. The freight number on the back matches the one on an umbrella Aunt He sent from the ferry.')],
        ['leoni',pick('伞柄是空的……里头有卷胶片。走，咱们亲自去趟渡口。','Hollow handle… There’s a reel of film inside. Come on. Let’s pay Aunt He a visit.')]
      ]
    },
    {
      foe:'x',
      title:pick('老板今天不在','The Chef Is Out'),
      retry:pick('交接失败。下一笔赎金已到期。','Transfer failed. Next ransom due.'),
      goal:pick('把押运机逼下石阶，保住带双印的提货单','Drive the escort off the steps and save the stamped order'),
      before:[
        ['he',pick('你们从天上来，我们这儿过河还得撑篙。老板，会看水吗？','You folks come down out of the sky. We still pole our boats across the river. Can you read water, chef?')],
        ['leoni',pick('会看鱼。禾婶，那条鲤鱼刚跃过石碑，怎么又从我脚底下跳了一回？','I can read fish. Aunt He, that carp just leapt past the stone. How’d it jump out from under my feet again?')],
        ['he',pick('到了碑跟前，时辰就打转。我们十九户人家轮着守这座石库。下游九口井的水，全指着它。','Time doubles back among the stones. Nineteen families take turns guarding this vault. All nine wells downstream depend on it.')],
        ['he',pick('去年有个铁家伙来提货。我说你拿条船过来，咱俩在河心谈。它还真下水了。','Last year a tin man came to collect. I said, fetch a boat and we’ll talk midstream. Would you believe it waded right in?')],
        ['scene',pick('伞柄胶片，一年前。白石线外，押运机拖着一柄巨剑蹚过浅滩。两个孩子赤脚跑向渡船。','Film from the umbrella, one year ago. An escort unit drags a greatsword through the shallows. Two barefoot children run for the ferry.')],
        ['escort',pick('皇朝军械署提货。交出列夫金芯片。四分钟内未交接，准许清除沿途障碍。','Collection for Dynasty Ordnance. Surrender the Levkin chip. If delivery fails within four minutes, clear all obstacles by force.')],
        ['leoni',pick('停一下，放大。它胸前的盖板弹开了！红单子上有两枚印，别让水把字泡了。','Hold it there. Closer. Its chest plate’s open! Two seals on that red slip. It’ll be pulp in the water.')],
        ['he',pick('放心，纸在我这儿。往下看。这一剑把船头砍了，等它再来一剑，我就知道往哪儿站了。','I’ve got the paper safe. Keep watching. First swing took the bow off my boat. By the second I knew where to stand.')],
        ['scene',pick('画面重新转动。月影一分为二。禾婶把断篙横在身前，身后十几根船篙同时放平。','The reel runs again. The moon’s reflection splits in two. Aunt He levels her broken pole. A dozen poles drop level behind her.')],
        ['he',pick('孩子上船了！都踩稳了，等它把这剑劈完。就是现在，弟兄们，送它过河！','Children aboard! Dig your heels in. Let that blade come all the way down. Now, neighbors! Send it across the river!')]
      ],
      after:[
        ['scene',pick('胶片转到尽头。今天的渡口，禾婶解开围裙，取出一张晾干的红单。','The reel runs out. Back at the ferry landing today, Aunt He unties her apron and takes out a dried red slip.')],
        ['he',pick('它那两条腿还在河底。宾夕法尼亚号从旧地带来的那块老芯片，好好地待在库里。','Its legs are still on the riverbed. That ancient chip the Pennsylvania brought from Old Earth is safe in our vault.')],
        ['leoni',pick('借点灶灰。我把这两枚印拓在一张纸上……左边，猩红教廷王汝担保。右边，皇朝军械署收货。','Some stove ash, please. I want both seals on one rubbing… Wang Ru of the Scarlet Church on the left. Dynasty Ordnance on the right.')],
        ['leoni',pick('山姆叔叔军火联合会承运。连这台杀人的铁疙瘩，都是我们帮着凑钱运来的。','Carried by Uncle Sam Arms. We passed the hat to bring that killing machine here ourselves.')],
        ['zoe',pick('列欧尼，签字那一栏能看清吗？我找到我表哥了。你把纸举高点……哥，这是你签的？','Leoni, can you read the signature? I’ve found my cousin. Hold it up… X, did you sign that?')],
        ['x',pick('是我的字。我改了研究船的航线，就是来找列夫金芯片的。可我为什么会替他们签收？','That’s my hand. I changed the research ship’s course to find the Levkin chip. Why would I sign for them?')],
        ['x',pick('我记得在这儿等船。过了北渡口，再往北的事……三年了，我怎么一点都想不起来？','I remember waiting here for the ferry. Beyond the north landing… It’s been three years. Why can’t I remember a thing?')],
        ['james',pick('师兄，照你吩咐的，我去赎你了。王汝亲自回了价，问我一次付清，还是分期。','Brother, I put in for your ransom like you asked. Wang Ru sent a personal quote. Do I want to pay in full or in installments?')],
        ['leoni',pick('呵呵。把我卖给谁了？','Heh. Who’d they sell me to?')],
        ['james',pick('他还附了段录音。师兄，这是你的声音吧？','He sent a recording, too. Brother… that’s your voice, isn’t it?')],
        ['radio',pick('师弟，别给钱。我还在渡口。你回店里看看，今天是谁在给那桌客人端鱼？','Brother, don’t pay. I’m still at the landing. Go back to the restaurant. Who’s serving fish at the window table today?')]
      ]
    }
  ];
};
