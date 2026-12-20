window.VoyageChapters=window.VoyageChapters||{};

window.VoyageChapters.pan=()=>{
  const {pick}=I18n;
  return [
    {
      foe:'scarlett7',
      title:pick('借我三十秒','Give Me Thirty Seconds'),
      goal:pick('抢下通往白洞的航线','Secure a course into the White Hole'),
      retry:pick('潘，这道题你又交了白卷。','Pan, you handed in another blank paper.'),
      before:[
        ['lee',pick('东方号全体同志听令！进白洞，找到列夫金芯片。在皇朝之前把它带回联合体。','All hands aboard Vostok! Find the Levkin chip inside the White Hole. Bring it home to the Federation before the Dynasty gets it.')],
        ['pan',pick('李同志，世纪战争刚停火七天。你给我批的那张假条还算数吗？','Comrade Lee, it’s been seven days since the Century War truce. What about that leave you approved?')],
        ['lee',pick('算。等你回来，连我的一块儿休了。先去把大学那台望远镜抢回来！','Still good. You can have my days too. First, take back the university telescope!')],
        ['scene',pick('阿特拉斯大学的射箭场上，皇朝军车碾倒了最后一排箭靶。斯佳丽站在车顶，正把一颗卫星拖出轨道。','Dynasty trucks crush the last row of targets at Atlas University. On the roof of one, Scarlett is pulling a satellite out of orbit.')],
        ['pan',pick('斯佳丽同志，您以前教我们算卫星轨道，可没教过怎么拿卫星砸自己的学生。','Comrade Scarlett, you taught us how to plot an orbit. I must’ve missed the class on dropping a satellite on your students.')],
        ['scarlett7',pick('七年前我给你们挪走一颗快掉下来的卫星，你也是站在这儿跟我说话。那时候你还记得带束花。','Seven years ago I moved a falling satellite out of your way. You stood right there. At least you brought flowers that time.')],
        ['pan',pick('那束花我记着呢。后来你替皇朝给轨道炮校准的那一夜，我也记着。','I remember the flowers. I remember the night you aimed the Dynasty’s orbital guns for them too.')],
        ['scarlett7',pick('你在炮口底下焊了三层装甲，替你们的舰队偷了十分钟。今天你还想要多久？','You welded three layers of armour under my guns and bought your fleet ten minutes. How long do you want today?')],
        ['pan',pick('三十秒。杰西卡同志，镜头对准白洞！','Thirty seconds. Comrade Jessica, point that scope at the White Hole!')],
        ['scarlett7',pick('好。潘，接稳了。第一颗落在你右脚边。','Very well, Pan. Brace yourself. The first one lands by your right foot.')]
      ],
      after:[
        ['scene',pick('潘的剑尖擦着靴底划过，坠落的卫星碎片被劈成两半。半边操场陷进了地里。','Pan’s blade skims his boot, splitting a chunk of falling satellite. Half the range caves in.')],
        ['jessie',pick('拍到了，潘同志！我们往白洞发的探测波，有一道回声比预想的早了整整两秒。','Got it, Comrade Pan! One echo from our White Hole probe came back two seconds early.')],
        ['scarlett7',pick('你们也收到了？……把我的眼镜还给我。','You heard it too? …Give me back my glasses.')],
        ['pan',pick('“也”？斯佳丽同志，你们往里头发的是什么？','“Too”? What did your side send in, Comrade Scarlett?')],
        ['scarlett7',pick('一封家书。你抢你的芯片吧，我们要找的那个人，以前就坐在你后排。','A letter from home. Go after your chip. The man we’re looking for used to sit behind you.')],
        ['pan',pick('X 还活着？李同志，把东方号开到洛克洛格。我想看看，皇朝为接他回家动了多少兵。','X is alive? Comrade Lee, take Vostok to Locklog. Let’s see how many troops they’ve sent to bring him home.')]
      ]
    },
    {
      foe:'leo',
      title:pick('隔街的老邻居','Old Neighbours'),
      goal:pick('击穿皇朝的起飞封锁','Break the Dynasty launch blockade'),
      retry:pick('停火线以南，请走回去。','South of the line, please. On foot.'),
      before:[
        ['scene',pick('中立环线。七天前刚刷好的停火白线，被新埋的地雷顶起了十几个小包。','Neutral Line. A dozen little humps of fresh earth lift the week-old ceasefire stripe.')],
        ['leo',pick('潘先生，当年我在街那头当港务官，夜里总听得见你们船厂敲锤。今天倒安静了。','Mr. Pan. When I ran the port across the street, I could hear your shipyard hammering all night. Quiet today.')],
        ['pan',pick('造船的同志都死在您最后那轮齐射里了。殿下，要不要我陪您过去数数？','My comrades in the yard died in your last volley, Your Highness. Shall we walk over and count them?')],
        ['leo',pick('我也埋了一个儿子。就在这条街。你我都知道再开一枪要付什么代价。','I buried a son on this street myself. We both know the price of one more shot.')],
        ['pan',pick('那就把您那一排硫磺雷起了。停火书上可没写，联合体的飞船得贴着地走。','Then dig up those sulphur mines. The truce says nothing about Federation ships crawling along the ground.')],
        ['leo',pick('交出航线，东方号可以走。我得给帝王引擎留条干净的路，让佐伊把教授带回来。','Hand over your course and Vostok can leave. I need a clear lane for the professor’s return.')],
        ['pan',pick('您带了两个登陆营来接一位教书的同志？','Two landing battalions to pick up one professor?')],
        ['scene',pick('里奥从桌下抽出步枪。潘把谈判桌掀过白线，桌脚下的第一颗雷炸了。','Leo draws a rifle from under the table. Pan upends it across the stripe. A table leg sets off the first mine.')],
        ['pan',pick('东方号，起飞！同志们，听见第二声就给我把油门推到底！','Vostok, lift off! Comrades, when you hear the second blast, open her up!')]
      ],
      after:[
        ['leo',pick('一剑下去，把我的雷全串上了。你算过少响一颗，你的船会落在哪儿吗？','You chained every mine with one stroke. Do you know where your ship would’ve landed if one failed to go off?')],
        ['pan',pick('您坐的这把椅子上。','On your chair.')],
        ['scene',pick('东方号借爆风越过炮台。米黄色的合同纸卷上舷窗，页脚印着两家公司的标志。','Vostok clears the battery on the blast wave. A cream contract sheet sticks to the windscreen. Two company seals sit side by side.')],
        ['sample',pick('潘同志，左边是山姆叔叔军火联合会，右边是 XU INDUSTRIES。开战前，他俩还抢着买对方的废钢呢。','Comrade Pan, that’s Uncle Sam Arms beside XU INDUSTRIES. They used to fight over each other’s scrap.')],
        ['pan',pick('合起来叫联合公司……看签字的日期，停火前一天。他们比咱们早知道仗要打完了。','The Joint Company… Signed the day before the truce. They knew the war was ending before we did.')],
        ['sample',pick('合同指定的接货船就在白洞外缘。潘同志，我认识开吊车的那位。小心他的左手。','Their receiving ship is on the White Hole rim. Comrade Pan, I know the crane operator. Watch his left hand.')]
      ]
    },
    {
      foe:'river',
      title:pick('铁臂封航','Iron Grip'),
      goal:pick('斩断重力号的登舰索','Cut Gravity’s boarding cable'),
      retry:pick('你那条船，归我拖回港了！','I’ll tow that ship of yours home myself!'),
      before:[
        ['river',pick('东方号，关引擎。奉皇朝舰队令，重力号扣押所有擅闯飞梭入口的军舰。','Vostok, shut down. By order of the Dynasty fleet, Gravity is seizing warships entering the jump lane.')],
        ['pan',pick('凯恩斯同志，去年你把我吊在船坞外面吹了半宿的风。今天换我来接你这只钩子。','Comrade Cairns, you left me dangling off a dry dock half the night last year. I’ll take that hook this time.')],
        ['river',pick('上回你穿着我的队服混进禁区。我挨了三十天禁闭，你还好意思提？','You wore my old jersey to sneak through a cordon. Thirty days in the brig for me, and you bring it up?')],
        ['scene',pick('吊钩一扭，东方号左舷的炮塔连根拔起。瑞佛踏着绷直的钢索，从白光里走上甲板。','The hook twists a turret clean off Vostok. River walks down the tight cable out of the glare.')],
        ['river',pick('公司的人要你们那台接收器。自己松螺丝，还是我把甲板一块儿掀了？','The company wants your receiver. Going to loosen the bolts, or shall I take the deck with it?')],
        ['pan',pick('李同志，把这东西接到舰桥喇叭上。让他也听听。','Comrade Lee, patch it to the bridge speakers. Let him hear it.')],
        ['radio',pick('……逆潮号已发现失落方舟。船骨上有灯。重复，下面有人住！','…Riptide has found the Lost Ark. Lights on the keel. I repeat, people live down there!')],
        ['river',pick('听到了。旗舰命令没变。离开那台接收器！','I heard. Flagship orders stand. Step away from the receiver!')],
        ['pan',pick('过来拿！这回咱俩中间，可没隔着一整座船坞！','Come take it! We haven’t got a whole shipyard between us this time!')]
      ],
      after:[
        ['scene',pick('钢索断开。瑞佛一把抱住炮塔，跟着它荡回重力号。东方号的转子全速点火。','The cable parts. River grabs the turret and swings back to Gravity with it. Vostok’s rotors fire at full thrust.')],
        ['river',pick('喂！姓潘的！这炮膛里还有一发呢！','Hey, Pan! There’s a live round in this thing!')],
        ['pan',pick('那就当我送给贵舰的礼炮！','Consider it a salute!')],
        ['lee',pick('潘同志，先遣队跟上逆潮号了。几百年前坠进白洞的宾夕法尼亚号，真在边陲星上。','Comrade Pan, our scouts followed Riptide. Pennsylvania went down inside the White Hole centuries ago. She’s really on Frontier.')],
        ['pan',pick('列夫金芯片就是那艘方舟从旧地带来的。全舰固定！沿逆潮号的尾迹，飞梭！','That ark brought the Levkin chip from Old Earth. Strap in! Jump in Riptide’s wake!')]
      ]
    },
    {
      foe:'nikolaos',
      title:pick('红十字以外','Beyond the Red Cross'),
      goal:pick('进入方舟，查明芯片下落','Get aboard and locate the chip'),
      retry:pick('战场急救第一条，先找掩体。','First rule of field medicine. Find cover.'),
      before:[
        ['scene',pick('船骨街。旧船壳上挂满了晒干的渔网。米多士用一卷白绷带封住方舟货舱，拇指拨开了手枪保险。','Keel Street. Nets dry on the old hull. Mitos stretches a white bandage across the cargo hatch, pistol safety off.')],
        ['pan',pick('米多士同志，我带了你最缺的血浆。你的人可以先搬，门得给我开。','Comrade Mitos, I brought the plasma you needed. Your people can unload it. I need that hatch open.')],
        ['nikolaos',pick('以前在前线互换伤员，你就爱把侦察兵塞在担架上。几年了，连个新花样都舍不得想？','You always slipped scouts onto the stretchers when we swapped wounded. All these years and still the same old trick?')],
        ['pan',pick('我来拿方舟的卸货图。码头是哪户人家在管？','I want the cargo map. Who runs the dock?')],
        ['nikolaos',pick('河民。生在白洞里，连星空长什么样都没见过。你们联合体却已经给人家画好了占领区。','The Riverfolk. Born inside the White Hole. Never seen a starry sky. Your Federation has already drawn up occupation zones.')],
        ['pan',pick('皇朝的登陆艇就在后面！那东西要是落到里奥手里，下次咱俩换伤员，得拿货轮来装！','Dynasty landing craft are right behind us! If Leo gets it we’ll need freighters for the next exchange of wounded!')],
        ['nikolaos',pick('你答应我，只看图，不派兵进村。敢不敢把这话录下来，发给你的司令部？','Promise me you’ll look at the map and keep your troops out of the village. Say it on the record. Send it to your command.')],
        ['scene',pick('潘的通讯器亮着。他用拇指关了送话。','Pan’s transmitter is live. He thumbs it off.')],
        ['nikolaos',pick('明白了。下次换俘，我会记得给你留副担架。','Understood. Next exchange, I’ll save you a stretcher.')]
      ],
      after:[
        ['pan',pick('……这张图，我见过。咱们的炮兵刚拿它来跟我要过河口的坐标。','…I’ve seen this map. Our gunners wanted me to mark the mouth of the river on it.')],
        ['nikolaos',pick('我倒想听听你刚才没敢对着上头说的那句话。','I’d love to hear what you couldn’t bring yourself to say on the radio.')],
        ['pan',pick('司令部，约翰·潘报告。全体同志听好，炮口转离村子。谁往岸上开一炮，我把谁的炮拆了。','Command, John Pan reporting. All comrades, train your guns away from the village. Fire once at that shore and I’ll strip your guns myself.')],
        ['nikolaos',pick('喇叭开大点。孩子们刚才吓坏了，让他们也听见。','Turn it up. You scared the life out of those kids. Let them hear it too.')],
        ['scene',pick('米多士揭开图上的绷带。红笔圈着碑原的石库，旁边钉着一张联合公司派工单。','Mitos peels back the bandage. The vault on the Plain of Stelae is circled in red. A Joint Company work order is pinned beside it.')],
        ['pan',pick('怎么已经有人在山脉重工试产了？山姆同志，跟我去看看，这厂子到底在造什么。','Trial production at Mountain Works already? Comrade Samplè, let’s see what they’re building.')]
      ]
    },
    {
      foe:'tony',
      title:pick('自愿参加','Volunteers'),
      goal:pick('夺下试验台，放走被扣的工人','Take the test rig and free the workers'),
      retry:pick('能把你这双耳朵借给我用几天吗？','Could I borrow those ears of yours for a few days?'),
      before:[
        ['scene',pick('调度车间。莉莉刚带着合同原件撤走。潘的剑还插在墙上，一支珊瑚箭把他的袖口钉在剑柄上。','Dispatch Hall. Lily has escaped with the original contract. Pan’s sword is stuck in the wall. A coral arrow pins his cuff to its hilt.')],
        ['lee',pick('潘同志，刚才那份合同你看清了？皇朝收专利费，联合公司把芯片的复制品卖给交战双方。谁掏头一笔钱？','Comrade Pan, did you see that contract? Royalties for the Dynasty, chip copies for sale to both sides. Who paid the deposit?')],
        ['pan',pick('咱们。人马营订了两千套。李同志，你的签名我认得。','We did. Two thousand sets for the Centaur Battalion. I know your signature, Comrade Lee.')],
        ['lee',pick('我订的是夜视头盔！让夜里摸雷的同志能看见侦察机拍到的路。','I ordered night-vision helmets! So our comrades clearing mines in the dark could see the path our scouts mapped out.')],
        ['tony',pick('上校，恭喜你。我们又往前走了一步。看那排工人，我请他们帮你试试货。','Congratulations, Colonel. We’ve gone a step further. Those workers are testing the goods for you.')],
        ['scene',pick('托尼博士扳动食指。十二个铆工一齐举起铆枪，枪口对准东方号的登舰队。','Dr. Tony crooks a finger. Twelve riveters raise their guns together and take aim at Vostok’s boarding party.')],
        ['pan',pick('洛克洛格船厂的老伙计……博士同志！你把我师父他们从修船队骗到这儿来干什么？','The old crew from Locklog… Comrade Doctor! Why did you lure my mentor and his repair crew all the way out here?')],
        ['tony',pick('你师父自己签的自愿书。想拔线？你猜他会先打中你的哪只眼睛？','Your old master signed the consent form himself. Go on, pull a lead. Which eye do you think he’ll hit first?')],
        ['pan',pick('右眼。他教我的。','Right eye. He taught me that shot.')],
        ['scene',pick('潘向左侧身，铆钉擦过耳尖。他一把扯破袖子，光剑连着半面墙拔了出来。','Pan leans left. A rivet grazes his ear. He tears his sleeve loose and wrenches the blade out, taking half the wall with it.')],
        ['pan',pick('李同志，卧倒！我连台子一块儿给他劈了！','Comrade Lee, get down! I’m cutting right through his rig!')]
      ],
      after:[
        ['scene',pick('电针飞进天花板。十二把铆枪先后落地。老师傅抖着手把潘的耳朵翻过来，看了看伤口。','Electrodes fly into the ceiling. Twelve rivet guns clatter down. Shaking, the old welder turns Pan’s ear over to inspect the wound.')],
        ['pan',pick('没事，老同志。您当年拿焊条敲我手心，可比这疼多了。','You hit my knuckles harder than that. I’m fine, comrade. Sit down a minute.')],
        ['lee',pick('博士跑了。潘同志，实验记录上有个名字，给你念念？','Doctor’s gone. Comrade Pan, there’s a name in the lab notes. Shall I read it out?')],
        ['pan',pick('X。阿特拉斯大学的方舟意识芯片。那东西以前只能学人打拳。','X. The Ark Consciousness Chip from Atlas. All it could do was copy a fighter’s moves.')],
        ['lee',pick('他把试验喊停了。最后一句是“去问河民，他们怎么松手”。下面画了去门井的路。','He shut the trials down. His last entry says “Ask the Riverfolk how they let go.” There’s a map to the Gate Shaft.')],
        ['pan',pick('去找他。李同志，给营里的同志捎句话。谁也不许拆那批夜视头盔的封。','Let’s find him. Comrade Lee, tell the battalion to keep every single one of those boxes sealed.')]
      ]
    },
    {
      foe:'x',
      title:pick('借我一双眼睛','Lend Me Your Eyes'),
      goal:pick('迎战 X，夺取石库通行权','Face X for passage to the vault'),
      retry:pick('你只听见我拔剑。河对岸还有十九双眼睛。','You heard one sword. You missed nineteen pairs of eyes across the river.'),
      before:[
        ['scene',pick('门井雾很大。桥头有人把巨剑横搁在膝盖上。沿着他的左臂，一束银丝没入水中。','The Gate Shaft is lost in fog. A man sits at the bridge with a greatsword across his knees. Silver threads run from his left arm into the water.'),'signal'],
        ['pan',pick('X 同志，三年没见。那条胳膊怎么了？','Comrade X. Three years. What happened to the arm?')],
        ['x',pick('在碑林里走岔了时间。出来的时候，左手已经老得握不动筷子。禾婶他们替我接了这条。','I walked into a fold in time among the stones. My hand came out too old to hold chopsticks. Aunt He’s people fitted this one.')],
        ['pan',pick('上船吧。咱们把列夫金芯片带走，省得托尼那畜生再来拿活人试。','Come aboard. We’ll take the Levkin chip so that butcher Tony can’t try it on anyone else.')],
        ['x',pick('带去哪儿？你们司令部？潘，你师父在联合公司的自愿书上按过手印。那张纸是谁给他的？','Where? Your command? Your old master put his thumbprint on that consent form. Who gave him the paper, Pan?')],
        ['pan',pick('……我。那张纸上写的是招人修船。','…I did. It said they needed a crew to fix a ship.')],
        ['x',pick('那你听好。岸上十九户人家，没一家准你把它带走。我答应替他们守这座桥。','Then hear this. Nineteen families on that bank. Not one gave you permission. I promised them I’d hold this bridge.')],
        ['radio',pick('联合体司令部呼叫东方号。十分钟内未见夺取信号，舰炮将摧毁石库。','Federation Command to Vostok. Signal capture in ten minutes or fleet guns will destroy the vault.')],
        ['pan',pick('X 同志，你知道舰炮打过来是什么样。把剑收了，让我过去！','Comrade X, you’ve seen what naval fire does. Sheathe that sword and let me through!')],
        ['x',pick('禾婶，借我一双眼睛。','Aunt He, lend me your eyes.'),'signal'],
        ['he',pick('拿去。小伙子，左边的桥架上，有人跳下来了！','Take them. Left, lad! They’re jumping off the truss!')],
        ['scene',pick('潘的剑还在鞘里。X 背朝来人，横剑一扫。半空中，工兵的绳索齐齐断开。','Pan’s blade is still sheathed. Without turning, X sweeps his sword behind him. A dozen grappling ropes snap in midair.')],
        ['x',pick('上回你替我守了三天实验室。今天轮到我。潘，别留手！','You held my lab for three days once. My turn now. Give me everything, Pan!')]
      ],
      after:[
        ['scene',pick('巨剑撞进桥墩。潘跨过剑脊，捡起脚边的一缕银丝。雾忽然散了。','The greatsword bites into a piling. Pan steps over its spine and picks up a silver thread. The fog clears.'),'signal'],
        ['he',pick('看清没？河里那块尖石头，只有上游的船看得见。头船一瞧见，后头的人就都瞧见了。','See that rock? Only the first boat upstream can see it. When its pilot spots it, the rest of us can see it too.')],
        ['pan',pick('这就是你们拿列夫金芯片做的事？……那现在怎么又看不见了？','That’s what you use the Levkin chip for? …Why can’t I see it now?')],
        ['he',pick('我松手了呀。借你看一眼，你还想看一辈子？','I let go. I lent you a look. Did you want it for life?')],
        ['pan',pick('我师父给绑在机器上，想松手都不成。','My teacher in that machine couldn’t let go.')],
        ['x',pick('我来找这枚古芯片，原想弄明白我那块仿品还差在哪儿。潘，有人早就知道差在哪儿了。','I came looking for the ancient chip to learn what was missing from my copy. Pan, somebody already knew.')],
        ['lee',pick('潘同志！还有三十秒，舰炮在等你的信号！','Comrade Pan! Thirty seconds! The guns are waiting for your signal!')],
        ['pan',pick('东方号报告。石库已由我方控制。以约翰·潘的名义，请求炮火向河口外移。','Vostok reporting. We hold the vault. This is John Pan requesting fire be shifted offshore.')],
        ['x',pick('你连岸都没上。','You haven’t even set foot on the bank.')],
        ['pan',pick('那就帮我把这谎圆了，X 同志。河口那排联合公司的押运机，看见没有？跟我去抢滩！','Then make it true, Comrade X. See that row of Joint Company escorts in the shallows? Let’s take the beach!')]
      ]
    },
    {
      foe:'leo',
      title:pick('我方控制','Under Our Control'),
      goal:pick('截住西滩的押运机','Stop the escort on the west bank'),
      retry:pick('已识别采购方军籍。请勿干扰交货。','Buyer’s military ID confirmed. Do not obstruct delivery.'),
      before:[
        ['scene',pick('白石线西滩。押运机越过第一排石碑，枪管下方挂着一枚崭新的联合体军牌。','West bank, White Stone Line. An escort crosses the first row of stones. A new Federation tag hangs beneath its barrel.')],
        ['escort',pick('采购方，人马营。出让方，皇朝军械署。按联合公司合同，提取列夫金芯片。','Buyer, Centaur Battalion. Seller, Dynasty Ordnance. Collecting the Levkin chip under Joint Company contract.')],
        ['lee',pick('撤销订单。现在！我是托尼·李上校，签字的人就在这儿！','Cancel that order! Now! Colonel Tony Lee speaking. I signed the damn thing!')],
        ['escort',pick('撤销申请已转交担保人。','Cancellation forwarded to guarantor.')],
        ['wang',pick('李上校，夜里踩中地雷的年轻人，你亲手抬回来过多少个？你答应过他们，下一仗用不着闭着眼睛走。','Colonel Lee, how many boys did you carry back from the minefields at night? You promised they’d never walk blind again.')],
        ['lee',pick('猩红教廷的王汝。签合同那天，他连我营里每个伤员的名字都背得出来。','Wang Ru of the Scarlet Church. He knew the name of every wounded soldier in my battalion when I signed.')],
        ['x',pick('枪口往下了。它在学里奥埋雷。潘，你还能听清脚底下的动静吗？','Muzzle’s dropping. It’s copying Leo’s mines. Pan, can you still hear under the sand?')],
        ['pan',pick('一颗，两颗……李同志，记得当年怎么过雷场的吗？','One, two… Comrade Lee, remember how we crossed the minefields?')],
        ['lee',pick('你听，我踩。要是踩错了，咱俩抱着一块儿飞。','You listen. I step. If I step wrong, we fly together.')],
        ['pan',pick('这回换我踩！全体同志，跟紧我的脚印！','My turn to step! Comrades, follow my footprints!')]
      ],
      after:[
        ['scene',pick('潘一剑挑起最后一颗雷。爆风把押运机掀过白石线。退潮时，河滩上留下两行歪歪扭扭、紧挨在一起的脚印。','Pan flicks the last mine up on his blade. The blast throws the escort back across the line. At low tide two crooked trails of footprints run side by side.')],
        ['he',pick('把船靠过来吧，同志。是这么叫的吧？','Bring your boat in, comrade. Did I get that right?')],
        ['pan',pick('对，禾婶同志。石库钥匙收好，谁拿我的名字来要，也别给。','Just right, Comrade He. Keep that vault key safe. Even if someone comes in my name.')],
        ['x',pick('回去怎么交差？','What will you tell your superiors?')],
        ['pan',pick('照实说。我打赢了，芯片没拿。军法庭要问是谁的主意，同志们都听见了，是我的。','The truth. I won and left the chip here. If the court asks whose idea it was, my comrades heard me. Mine.')],
        ['scene',pick('战地礼拜堂的晚钟响了三声。潘和李同时抬起右手，向那台报废的机器敬了一个标准的军礼。','Three bells from the field chapel. Pan and Lee raise their right hands together and give the wreck a perfect salute.'),'bell'],
        ['lee',pick('……潘同志，你刚才喊立正了？','…Comrade Pan, did you call us to attention?')],
        ['pan',pick('李同志。把你左耳后面那块东西，拆下来给我看看。','Comrade Lee. Take that thing off behind your left ear. Let me see it.')]
      ]
    }
  ];
};

// Imperial Engine • Bring Him Home
window.VoyageChapters.zoe=()=>{
  const {pick}=I18n;
  return [
    {
      foe:'lee',
      title:pick('一副手铐','A Pair of Cuffs'),
      goal:pick('冲破联合体封锁，让帝王引擎升空','Break the Federation blockade and launch Imperial Engine'),
      retry:pick('佐伊同志，七天前我这一拳可不会停。','Comrade Zoe, seven days ago I wouldn’t have pulled that punch.'),
      before:[
        ['leo',pick('佐伊舰长，奉陛下口谕，找到你表哥 X，活着带回皇朝。若他不肯，就用这副手铐。','Captain Zoe, by order of the Emperor, find your cousin X. Bring him back alive. If he refuses, use these cuffs.')],
        ['zoe',pick('摄政王殿下，我找了他三年，申请一条小艇您都嫌贵。今天舍得把帝王引擎给我了？','Regent, for three years I couldn’t get you to spare a launch to look for him. Now you’re giving me Imperial Engine?')],
        ['leo',pick('昨夜，他在阿特拉斯大学的实验室收到了白洞里来的信。联合体的人正在拆信。','Last night his lab at Atlas University got a letter from inside the White Hole. The Federation is opening it as we speak.')],
        ['scene',pick('世纪战争停火第七天。帝王引擎刚越过洛克洛格中立线，四只着舰钩就咬住了船腹。','Day seven of the Century War ceasefire. Imperial Engine crosses the neutral line at Locklog. Four hooks bite into her belly.')],
        ['lee',pick('佐伊同志，左舷再低半尺。谢谢。你上回轰了我一座塔台，赔款还没到。','Comrade Zoe, port side down another six inches. Thanks. You still owe me a control tower from last time.')],
        ['zoe',pick('李上校，带你的人下船。今天我只想接个家里人。','Colonel Lee, get your troops off my ship. Today I’m just going to pick up a member of my family.')],
        ['lee',pick('停火那天，我亲手把我弟弟从塔台底下挖了出来。','The day of the ceasefire I dug my brother out from under that tower with my bare hands.')],
        ['zoe',pick('……他怎么样了？','…How is he?')],
        ['lee',pick('少了条腿。昨儿他问我，皇朝的军舰再过线，你们还敢不敢打？','He lost a leg. Yesterday he asked if we’d have the guts to fight the next Dynasty warship that crossed the line.')],
        ['scene',pick('李把两只拳套收紧，朝后摆了摆手。登舰队拉开枪栓。','Lee cinches his gloves and signals behind him. The boarding party racks its rifles.')],
        ['lee',pick('佐伊同志，我得给他个准话！','Comrade Zoe, I owe him an answer!')]
      ],
      after:[
        ['scene',pick('最后一只钩子连根拔起。李顺着缆绳滑下去，落地时还架着两条胳膊护住下巴。','The last hook tears loose. Lee slides down the cable. Even as his boots hit the ground he keeps his guard up.')],
        ['zoe',pick('上校！塔台那晚，我接到的命令是打掉探照灯。炮是我开的。','Colonel! That night my orders were to take out the searchlight. I fired the gun.')],
        ['lee',pick('记着这句话，佐伊同志。等他能走了，咱仨坐下来谈。','Remember that, Comrade Zoe. When he can walk again, the three of us are going to have a talk.')],
        ['zoe',pick('好。你挑日子。','All right. You pick the day.')],
        ['radio',pick('舰长，阿特拉斯大学封校。特拉教授把实验室的天线转到射箭场了。','Captain, Atlas is locked down. Professor Trah has swung the lab antenna over to the archery range.')],
        ['zoe',pick('我知道那地方。小时候我哥上课，我就在靶场等他下班。帝王引擎，贴地飞！','I know the place. As a kid I’d wait there for my cousin to finish teaching. Imperial Engine, take us in low!')]
      ]
    },
    {
      foe:'jessie',
      title:pick('靶场的来信','A Letter at the Range'),
      goal:pick('突破反弹箭阵，抢下白洞来信','Break through the ricochets and seize the transmission'),
      retry:pick('佐伊同志，箭出去得慢，回来可快。','Comrade Zoe, that arrow takes its time going out. Watch the return.'),
      before:[
        ['jessie',pick('佐伊同志，小时候我怎么教你的？靶场上亮红灯，天大的事也得站在线外。','Comrade Zoe, what did I teach you as a girl? Red light on the range, stay behind the line. No exceptions.')],
        ['zoe',pick('特拉老师，信上有我哥的名字吗？','Professor Trah, is my cousin’s name on the letter?')],
        ['jessie',pick('有。收件人，阿特拉斯大学宇宙生物神经学教授 X。发件人，也是他。','Yes. Addressed to X, Professor of Astrobiological Neuroscience at Atlas University. Sent by the same man.')],
        ['zoe',pick('那他还活着！我就看一眼。','He’s alive! Just let me see it.')],
        ['jessie',pick('你背后的兵也只看一眼？信里有列夫金芯片的线索。联合体命我守到东方号来取。','Will your soldiers settle for a peek too? It’s a lead on the Levkin chip. My orders are to hold it for Vostok.')],
        ['scene',pick('天线开始回转。佐伊抬手，把沉重的接收盘定在了半空。','The antenna starts to turn away. Zoe lifts one hand and the heavy dish stops in midair.')],
        ['jessie',pick('你小时候爱问，我是怎么从背后射掉你手里的苹果的。今天看仔细了。','You used to ask how I shot an apple out of your hand from behind. Watch closely.')],
        ['zoe',pick('左边那块反射板，我进来的时候就拆了。','I took the reflector off the left wall on my way in.')],
        ['jessie',pick('是吗？那你猜猜，我刚才为什么把天线转过来？','Did you? Then why do you suppose I turned the dish this way?')]
      ],
      after:[
        ['scene',pick('箭从天线上弹回。佐伊反手一托，箭尖贴着掌纹滑过去，穿开了收信匣上的封条。','An arrow rebounds off the dish. Zoe tips it up, sliding the point along her palm and through the seal on the receiver.')],
        ['zoe',pick('“找到列夫金了。别把我做的方舟意识芯片交出去。谁来要都不行。”','“Found Levkin. Don’t hand over the Ark Consciousness Chip I built. No matter who asks.”')],
        ['jessie',pick('他那枚芯片能把一个人的动作录下来，让机器照做。列夫金是他找了多年的原型。','His chip records a person’s movements so a machine can repeat them. He spent years looking for the original, Levkin.')],
        ['zoe',pick('他用咱家的重力号转发了这封信。老师，把弓放下，原件你留着。我要去查他的回信地址。','He relayed it through my family’s ship, Gravity. Keep the letter, Professor. I’ll go find the return address.')],
        ['jessie',pick('佐伊同志，你只看了上半张。下面还有一句，写给你的。','Comrade Zoe, you only read the top half. There’s one more line. For you.')],
        ['zoe',pick('“丫头，苹果要是掉了，就别伸手去接。”','“Kid, if the apple falls, let it go.”')]
      ]
    },
    {
      foe:'sample',
      title:pick('两家生意','Strange Partners'),
      goal:pick('夺回重力号的天线，锁定来信方位','Retake Gravity’s antenna and trace the signal'),
      retry:pick('佐伊同志，你们家这船现在听我的。','Comrade Zoe, your family ship answers to me now.'),
      before:[
        ['scene',pick('白洞外缘。联合体的双菱旗飘在重力号的天线顶上。山姆波尔拿钢尺量好距离，往天线底座塞了一块炸药。','At the rim, Gravity’s dish flies Federation colours. Samplè measures the antenna mount with a steel ruler and wedges a charge under it.')],
        ['zoe',pick('山姆，你以前替我们试枪，每打坏一块靶板都要找我签字。这次打算让我赔多少？','Samplè, you used to make me sign for every target you wrecked testing guns for us. What’s this one going to cost me?')],
        ['sample',pick('佐伊同志，我早就穿军装了。东方号拿到了方位，我的任务是炸掉天线，断了皇朝的路。','Comrade Zoe, I’m in uniform now. Vostok has the bearing. My job is to blow this dish so the Dynasty can’t follow.')],
        ['zoe',pick('船上还有我的检修班。','My maintenance crew is still aboard.')],
        ['sample',pick('都在救生艇里。连养在轮机舱的那只老猫我都抱出来了。','All in the lifeboats. I even got that old cat out of the engine room.')],
        ['zoe',pick('那你一会儿往哪儿跑？','And how are you getting off?')],
        ['sample',pick('搭你的船。飞船打下来，照规矩归俘获它的人。','On your ship. Prize rules. Whoever takes her gets to keep her.')],
        ['scene',pick('一发指令弹绕过护栏，直奔帝王引擎的进气口。佐伊双掌一合，弹丸悬在指缝里打转。','A guided round hooks around the rail toward Imperial Engine’s intake. Zoe claps her hands shut. The bullet spins between her fingers.')],
        ['zoe',pick('跑道就在背后。你要有本事，自己把它开走！','Runway’s behind you. Come take her if you can!')]
      ],
      after:[
        ['sample',pick('嘶……扳机卡了。佐伊同志，你手上这副铐子怎么有我老东家的厂标？','Ow… Trigger’s jammed. Comrade Zoe, why do your cuffs bear my old employer’s stamp?')],
        ['zoe',pick('另一面是 XU INDUSTRIES。我家的厂子什么时候跟山姆叔叔军火联合会做起生意了？','XU INDUSTRIES on the other side. Since when does my family do business with Uncle Sam Arms?')],
        ['sample',pick('好家伙，合资的新厂停火第二天就挂了牌，叫联合公司。咱俩还在拼命，老板们倒是握上手了。','Well, look at that. Day two of the ceasefire, the Joint Company opens. We’re still trading blows. The bosses shook hands.')],
        ['radio',pick('收到起义军逆潮号的着陆信号！坐标和来信吻合。白洞之内，边陲星。','We’ve picked up the Rebel ship Riptide’s landing beacon! It matches the signal. Frontier, inside the White Hole.')],
        ['zoe',pick('放一条艇给她。山姆，这两家联手打的铐子，值多少钱？','Leave her a boat. Samplè, what’s a pair of cuffs worth if it takes both our firms to build them?')],
        ['sample',pick('那得看你准备铐谁了，佐伊同志。','Depends who you’re putting them on, Comrade Zoe.')],
        ['zoe',pick('……全员归位。帝王引擎，准备飞梭。','…All hands to stations. Imperial Engine, prepare to skip.')]
      ]
    },
    {
      foe:'leoni',
      title:pick('船上有谁','Who’s Aboard?'),
      goal:pick('登上渡船，搜查皇朝通缉的船工','Board the ferry and search for the wanted boatman'),
      retry:pick('舰长，等你的人把枪放下，我请你们吃饭。','Captain, dinner’s on me when your people put down those guns.'),
      before:[
        ['scene',pick('数百年前坠毁的失落方舟宾夕法尼亚号，龙骨下停着一条木船。太阳兄弟会的列欧尼正在收跳板。','A wooden ferry lies under the keel of Pennsylvania, the lost ark that crashed here centuries ago. Leoni is pulling in the gangplank.')],
        ['leo',pick('佐伊，逆潮号先找到了这地方。起义军的照片上，背你表哥上岸的船工就在这条船上。抓回来。','Zoe, Riptide found this place first. Rebel photos put the boatman who carried X ashore on that ferry. Arrest him.')],
        ['zoe',pick('列欧尼，皇朝要找个本地人。我把画像发给你了。','Leoni, the Dynasty wants a local man. I’ve sent you his picture.')],
        ['leoni',pick('收到了。顺便告诉你，佐伊，你寄存在我店里的那瓶酒还在。欠的饭钱也还在。','Got it. By the way, Zoe, that bottle you left at my restaurant is still there. So’s your tab.')],
        ['zoe',pick('把船工交给我。要不然，军械署的人就要挨个搜了。','Give me the boatman or Ordnance will search every passenger.')],
        ['leoni',pick('围城那年你们也只找一个人。我交了客簿，第二天一整层楼都空了。','During the siege you only wanted one man too. I handed over the guest book. Next morning a whole floor was empty.')],
        ['zoe',pick('我哥伤了，被人从河里捞起来。我得知道他在哪儿！登船！','My cousin was hurt. Somebody had to fish him out of the river. I need to know where he is! Board her!')],
        ['scene',pick('皇朝士兵踏上跳板。列欧尼一刀斩断缆绳，木船横过来，第一排枪口全撞在了船舷上。','Dynasty troops step onto the plank. Leoni cuts the mooring. The ferry swings broadside, knocking the front rank’s rifles aside.')],
        ['leoni',pick('这回客簿在我脑子里。来，搜吧！','This time the guest book’s in my head. Go on, search me!')]
      ],
      after:[
        ['scene',pick('跳板落地。船舱里，老人把孩子往身后藏。一个小男孩踮起脚，把帽檐压低，努力装出大人的样子。','The gangplank drops. Old folks shelter children behind them. A boy stands on tiptoe and pulls his cap down low, trying to look grown.')],
        ['zoe',pick('……照片里那顶帽子。是你背的？','…That’s the cap in the picture. You carried him?')],
        ['he',pick('我孙子背不动，拿张网拖的。你们管皇帝叫陛下，管救你家人的孩子叫什么？','My grandson couldn’t lift him. He used a net. You call your emperor “Your Majesty”. What do you call the boy who saved your kin?')],
        ['zoe',pick('恩人。把枪放下。全体下船！','My family’s saviour. Lower your guns. Everybody off the boat!')],
        ['leoni',pick('把你们军械署那张通缉令也带走。孩子看不懂字，可认得自己的脸。','Take that Ordnance warrant with you. The boy can’t read your writing, but he knows his own face.')],
        ['zoe',pick('当着你的面撕。禾婶，我还能见到我哥吗？','I’ll tear it up right here. Aunt He, will I see my cousin again?')],
        ['he',pick('顺着栈桥进林子。找到他，你先问问他还想不想回去。','Take the bridge into the forest. When you find him, ask if he wants to go back.')]
      ]
    },
    {
      foe:'seer',
      title:pick('老师的手','The Teacher’s Hand'),
      goal:pick('突围过桥，抢在军械署前找到 X','Break through and reach X before Ordnance does'),
      retry:pick('想找我学生，就把那副铐子留下。','Leave those cuffs behind if you want to find my student.'),
      before:[
        ['seer',pick('佐伊，把搜捕队撤回去。异星联盟已经封桥，河民的船没走完以前，谁也别想过。','Zoe, pull your search party back. The Alien Alliance holds this bridge until the last Riverfolk boat gets away.')],
        ['zoe',pick('老师，军械署已经派了第二队。我要赶在他们前面带我哥走。','Professor, Ordnance has a second squad coming. I have to get my cousin out ahead of them.')],
        ['seer',pick('你打算怎么把他带走？给我看看你腰上挂的东西。','How do you intend to do that? Show me what’s hanging from your belt.')],
        ['zoe',pick('就凭这个能让军械署认账，把人交给我。您当年教过我哥，知道他有多倔。','With these I can claim custody. You taught him. You know how stubborn he is.')],
        ['seer',pick('当年他带着第一枚方舟意识芯片来找我，说老师，你肯借我用一回你的手吗？','When he brought me the first Ark Consciousness Chip he asked, “Professor, could I borrow your hands for a minute?”')],
        ['seer',pick('我说好。你知道那小子用我的手干了什么？给他自己的论文打了个满分。','I said yes. Know what the little devil did with my hands? Gave himself full marks on his paper.')],
        ['zoe',pick('他跟我说，您只肯给他及格。','He told me you barely passed him.')],
        ['seer',pick('对。我一松手就能改回来。你那副铐子上也有一对接入环。你找找，退出的开关在哪儿？','Right. I let go and changed the grade. Those cuffs have link rings too. Show me how the wearer gets out.')],
        ['scene',pick('额冠喷出一道火。佐伊侧身护住腰间的手铐。桥头的木板在两人之间烧穿了一个洞。','Flame jets from the crown. Zoe turns to shield the cuffs. A hole burns through the planks between them.')],
        ['seer',pick('我见过这东西干的好事。哪怕今天烧了这座桥，我也不能让你给我学生戴上它！','I’ve seen what those things do. I’ll burn this bridge down before I let you put them on my student!')],
        ['zoe',pick('桥下还有船！老师，您这把火我带走了！','There are boats down there! I’ll take that fire, Professor!')]
      ],
      after:[
        ['scene',pick('拳头擦过额冠，火焰被引力拖上树梢。栈桥露出一条路。佐伊手心里，烤化的铐壳掉了下来。','A fist grazes the crown. Gravity draws the fire over the trees. The bridge is clear. The molten casing of a cuff falls away in Zoe’s palm.')],
        ['zoe',pick('这地方本该有个断路器。图纸是我签的。谁把线焊死了？','There should be a cutout here. I signed off on the design. Who soldered the line shut?')],
        ['seer',pick('这下相信了？','Believe me now?')],
        ['zoe',pick('信了。您拦住后面那队。要是连我也回不来，替我把图纸发给全校。','Yes. Hold off the next squad. If I don’t come back either, send my plans to everyone at Atlas.')],
        ['seer',pick('等等！你哥在门井。他从前一紧张，就爱把左手藏到背后。等他说完再做决定，行吗？','Wait! He’s at the Gate Shaft. He used to hide his left hand behind his back when he was nervous. Hear him out first, will you?')],
        ['zoe',pick('您当年还真给他改成了及格？','Did you really change his grade to a bare pass?')],
        ['seer',pick('……九十八。扣了两分，字写得太丑。','…Ninety-eight. I took off two for handwriting.')]
      ]
    },
    {
      foe:'yang',
      title:pick('左手伸出来','Show Me Your Left Hand'),
      goal:pick('冲过十剑封锁，赶在电网合拢前进井','Get past the ten blades before the net closes'),
      retry:pick('这十把剑要守住的，连你哥也算一个。','Your cousin is one of the people these ten blades protect.'),
      before:[
        ['scene',pick('门井下方，河民的小舟排成一线。对岸，潘收剑退开。一个男人站在他刚才站过的地方，左手背在身后。','Boats line the shaft below. Across the water Pan sheathes his blade. In his place stands a man with his left hand behind his back.')],
        ['zoe',pick('哥！是我！','X! It’s me!')],
        ['leo',pick('目标确认。放电网，封井。','Target confirmed. Deploy the electric net. Seal the shaft.')],
        ['zoe',pick('谁准你动我船上的武器了？帝王引擎，断电！','Who gave you control of my weapons? Imperial Engine, cut power!')],
        ['radio',pick('军械署已接管。电网即将收紧。','Ordnance has taken command. Net closing.')],
        ['yang',pick('佐伊，把手从网绳上挪开。左边这根一剪，网就能沉底，我带他从水下走。','Zoe, hands off the line. I cut this one, the net sinks. I’ll take him out underwater.')],
        ['zoe',pick('水下埋着皇朝的感应雷。给我把网提起来的工夫，我领你们走上面。','We mined that channel. Give me time to lift the net. I’ll get you all out over the top.')],
        ['yang',pick('上次月庭撤离，我就是从你们给的路走的。出了门，一人一副铐子。','Last time, at the Moon Court, I took the way out you offered. Outside the gate there was a pair of cuffs for each of us.')],
        ['scene',pick('十把镶红宝石的刺剑沿井壁张开。第一剑钉穿佐伊的袖口，第二剑直取手套关节。','Ten ruby-set rapiers fan out along the wall. The first pins Zoe’s sleeve. The second goes for the joints of her glove.')],
        ['yang',pick('那天我剪了一整夜，才把自己人全放出来。这回，哪条路我自己挑！','I spent all night cutting my people free. This time I pick the way out!')]
      ],
      after:[
        ['scene',pick('银剑落尽，电网悬在半空。羊士元踩上佐伊托起的网绳，一剪断开了主电缆。','The blades fall. The net hangs in midair. Yang steps onto the line Zoe holds aloft and cuts the main cable.')],
        ['yang',pick('船出去了！喂，姓 X 的！你表妹快撑不住了！','Boats are clear! Hey, X! Your cousin could use a hand!')],
        ['scene',pick('雾里，大剑贴着佐伊耳边扫过，把断网挑上岸。一缕银光从剑柄钻回持剑人的左袖。','In the fog a greatsword sweeps past Zoe’s ear and flings the net ashore. A thread of silver runs from the hilt up the man’s left sleeve.'),'signal'],
        ['zoe',pick('左手伸出来。……你疯了？这么大的雾，差一点你就把我脑袋削了！','Show me your left hand. …Are you insane? In this fog? You nearly took my head off!')],
        ['x',pick('瞧那边撑船的人。靠着列夫金，他能借我一双眼睛。你耳朵上那颗痣我都看得清。','See that boatman? Through Levkin he lent me his eyes. I could even make out the little mole on your ear.'),'signal'],
        ['x',pick('三年前我进白洞找列夫金芯片，栽在了碑林里。那儿的时辰是乱的。有些日子，我怎么也想不起来。','Three years ago I came looking for the Levkin chip and went down among the stones. Time slips there. Some days are just gone.')],
        ['x',pick('河民救了我，拿银丝接好了这条胳膊。我答应他们，谁来抢芯片，我都挡。刚才是潘。现在轮到你了。','The Riverfolk saved me. Wired this arm back together with silver. I promised to stop anyone taking their chip. First Pan. Now you.'),'signal'],
        ['zoe',pick('……我是来抓你的。出发前我跟自己说，等见了面，他肯定愿意跟我回家。','…I came to arrest you. I kept telling myself, once he sees me, of course he’ll want to come home.')],
        ['x',pick('丫头，我愿意回家。但我今天要留在这儿。','Kid, I’d love to come home. But today I’m staying here.')],
        ['zoe',pick('好。帝王引擎听令，撤销抓捕。把炮口转向白石线。那群刚刚放网的混蛋，上岸了。','All right. Imperial Engine, call off the arrest. Train the guns on the white line. The bastards who dropped that net just made landfall.')]
      ]
    },
    {
      foe:'x',
      title:pick('苹果落地','Let It Fall'),
      goal:pick('截住东滩的押运机，守住石库','Stop the escort on the east bank and defend the vault'),
      retry:pick('抓捕完成。授权人，佐伊舰长。','Arrest complete. Authorized by Captain Zoe.'),
      before:[
        ['he',pick('十九户人家把能撑的船都撑出来了。西边有人帮忙。丫头，你看东滩，那台已经摸到库门了！','All nineteen families are out in our boats. We have help in the west. Girl, look east! One’s reached the vault!')],
        ['escort',pick('联合公司押运机。奉皇朝军械署令，提取列夫金芯片，拘捕 X 教授。','Joint Company escort unit. By order of Dynasty Ordnance, collect the Levkin chip and detain Professor X.')],
        ['zoe',pick('里奥！你要他给联合公司做什么？','Leo! What do you want him to build for the Joint Company?')],
        ['leo',pick('一名老兵看见敌人，整营新兵跟着举枪，连扣扳机的手法都一样。你说，这东西谁不肯买？','One veteran spots the enemy. A battalion of recruits takes aim with him, right down to his trigger pull. Who wouldn’t buy that?')],
        ['leo',pick('只要你哥哥肯照着原样再造一枚，每个用它的兵，都得给皇朝和你家交一份专利费。','Your cousin makes us one good copy and every soldier using it earns royalties for the Crown and your family.')],
        ['zoe',pick('所以你把断路器焊死了。','That’s why you soldered the cutout shut.')],
        ['leo',pick('什么断路器？……接入环是猩红教廷在装。王汝说，他们只负责给伤兵调试。','What cutout? …The Scarlet Church fits the rings. Wang Ru said they only tune them for the wounded.')],
        ['scene',pick('押运机拔剑。佐伊把电网上割下的一颗红浮球抛向半空。铁手一伸，稳稳接住。','The escort draws steel. Zoe tosses a red float from the net into the air. An iron hand reaches out and catches it.')],
        ['x',pick('连这个毛病都学去了。小时候她一扔苹果，我就拿左手接。','They even copied that bad habit. When we were kids she’d toss an apple and I’d catch it in my left hand.')],
        ['zoe',pick('哥，借你左手用一次，行吗？','Can I borrow your left hand just once?')],
        ['x',pick('行！','All yours!')],
        ['zoe',pick('那就把它的剑按住！这回你妹妹来给它上铐！','Then pin that sword! Your little cousin’s got an arrest to make!')]
      ],
      after:[
        ['scene',pick('X 把巨剑钉在岸上。佐伊一把将铁腕和剑柄铐住。押运机猛抽手，连根拔掉了自己的胳膊。','X pins the greatsword. Zoe cuffs the iron wrist to the hilt. The escort yanks hard and tears its own arm off.')],
        ['he',pick('库门关好了。我们守了几百年的东西，今天差点就叫一帮从天上来的卖了。','Vault’s shut. We’ve guarded that thing for centuries. Today a bunch of folks from the sky nearly sold it off.')],
        ['zoe',pick('刚才军械署念了遍抓捕名单。头一个是你，第二个是我。哥，给我腾个铺。','Ordnance just read out the arrest list. You’re first. I’m second. Make up a bunk for me, will you?')],
        ['x',pick('行，就是床板有点硬。……你小时候，苹果掉地上了会怎么办？','Sure. Beds are a little hard. …When you dropped an apple as a kid, what did you do?')],
        ['zoe',pick('捡起来，往你衣服上擦两下。这个你也忘了？','Picked it up. Wiped it on your shirt. You forgot that too?')],
        ['scene',pick('公频响起三声钟。滩上那只断手缓缓摊开，红浮球滚向水边。','Three bells sound on the open channel. The severed hand opens slowly. The red float rolls toward the water.'),'bell'],
        ['scene',pick('兄妹俩同时弯腰，同时伸出了左手。','Both cousins bend down at exactly the same instant. Both reach with their left hands.')],
        ['x',pick('丫头，别动。你从小就惯用右手。','Kid, hold still. You’ve always been right-handed.')]
      ]
    }
  ];
};
