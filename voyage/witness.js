window.VoyageChapters=window.VoyageChapters||{};

window.VoyageChapters.lily=()=>{
  const {pick}=I18n;
  return [
    {
      foe:'river',
      title:pick('第三个回音','The Third Voice'),
      goal:pick('击退瑞佛，保住截听天线','Drive River off the listening post'),
      retry:pick('莉莉，天线我拆了。你回去告诉你们司令，这道线还算数。','I took the antenna down, Lily. Tell your commander the line still stands.'),
      before:[
        ['lily',pick('逆潮号，听清楚。起义军派咱们来，就为弄明白一件事。皇朝和联合体，往白洞调那么多兵干什么？','Listen up, Riptide. The Rebellion needs one answer. Why are the Dynasty and the Federation sending so many troops to the White Hole?')],
        ['scene',pick('独立军领袖泽妮丝接入了逆潮号的内线。白面具映在屏幕上。她敲了敲话筒，两短，一长。','Zenith, leader of the Independent Army, comes on Riptide’s private line. Her white mask fills the screen. She taps her mic. Two short, one long.')],
        ['zenith',pick('莉莉，米多士，凡是跟 X 失踪有关的线索，一定给我追查到底。哪怕只听见这三声，也要记下方位。','Lily, Mitos, follow every lead on X’s disappearance to the end. Even if all you hear is those three taps, take a bearing.')],
        ['nikolaos',pick('世纪战争刚停火七天，你又把窃听器架回了老地方。','Seven days since the ceasefire ended the Century War and you’re back at the same old listening post.')],
        ['lily',pick('老地方有老地方的好处。皇朝的军台在左耳，联合体在右耳。给，你听听。','It has its charms. Dynasty military traffic in my left ear, Federation in my right. Here, listen.')],
        ['nikolaos',pick('一个在找人，一个在找东西……奇怪，怎么两头都有人吹口哨？','One wants a man, the other wants an object… Who’s whistling on both channels?')],
        ['scene',pick('哨音才响了一半，屋瓦全飞了。瑞佛的机械臂越过中立线，铁指扣住天线底座。','Mid-whistle, the roof tiles fly off. River reaches across the neutral line and clamps the antenna mount in his steel hand.')],
        ['river',pick('还用这间岗亭啊，潘恩？当年你在这儿听了一宿，第二天我那三座炮台一座都没剩。','Still using this booth, Payne? You spent one night in here. By morning all three of my gun batteries were gone.')],
        ['lily',pick('那得怪你们炮长。谁叫他在军台上跟人报地址，点了份夜宵。','Blame your gun captain. Who gives out his address on a military frequency to order a midnight snack?')],
        ['river',pick('本来奉命拆台就行。刚才你把我们的调兵令也抄下来了吧？好，连人一块儿带走。','I had orders to dismantle the post. But you copied our deployment orders too, didn’t you? Right. You’re coming with me.')],
        ['lily',pick('米多士，替我戴着耳机。右耳再响一声，你就把方向记下来。','Mitos, take the headset. When the whistle comes back on the right, take a bearing.')],
        ['river',pick('我那三座炮台的弟兄认得这张弓。你敢拉，我就让你跟他们当面对个账！','My gunners would know that bow anywhere. Draw it and I’ll take you back to settle up with them in person!')]
      ],
      after:[
        ['scene',pick('一串珊瑚箭把机械臂的袖管钉上了屋梁。莉莉踩着瑞佛的肩膀爬上去，把天线扶正。','Coral arrows pin the sleeve of the iron arm to a beam. Lily steps on River’s shoulder and straightens the antenna.')],
        ['nikolaos',pick('抓到了！两军的探测波扫过去，白洞里有个老信标，挨一下就叫一声。','Got it! An old beacon inside the White Hole pipes up every time one of those fleets sweeps it with a search beam.')],
        ['lily',pick('把两个方向画出来，交点在哪儿？','Plot the bearings. Where do they cross?')],
        ['nikolaos',pick('边陲星。船号也出来了。宾夕法尼亚号……莉莉，咱们找到失落方舟了！','Frontier. I’ve got the ship’s name too. Pennsylvania… Lily, we found the Lost Ark!')],
        ['river',pick('把图烧了！我已经叫了缉私艇，你带着这东西出不了港！','Burn that chart! I’ve called the cutters. They’ll never let you out of port with it!')],
        ['lily',pick('你该先叫艇，再来掀屋顶。逆潮号，甩掉缆绳！沿着刚才那声口哨，飞梭！','Should’ve called them before you took the roof off. Riptide, cast off! Follow that whistle straight through the White Hole!')]
      ]
    },
    {
      foe:'lee',
      title:pick('先登船的人','First Aboard'),
      goal:pick('守住方舟海图室，夺下航海日志','Secure the Ark’s chart room and seize the log'),
      retry:pick('莉莉同志，别趴着装死了。那招是我教你们侦察班的。','Comrade Lily, quit playing dead. I taught your scouts that trick.'),
      before:[
        ['scene',pick('逆潮号第一个落在边陲星。莉莉跨过晾衣绳，推开船骨街尽头一扇几百年没开过的舱门。','Riptide lands first on Frontier. Lily steps over a clothesline at the end of Keel Street and opens a hatch sealed for centuries.')],
        ['lily',pick('逆潮号通告各舰，已发现失落方舟，附坐标。船骨上有灯！下面有人住，小心别往人家屋顶上降！','Riptide to all ships. Lost Ark found. Coordinates follow. Lights on the keel! People live here. Mind where you set down!')],
        ['lily',pick('米多士，把手电往上照。看，宾夕法尼亚号。小时候我在博物馆里擦过它的模型。','Mitos, shine that light up there. Pennsylvania. When I was little I used to dust the model in the museum.')],
        ['nikolaos',pick('模型上也有这么大一个弹孔？','Did the model have a shell hole that big?')],
        ['lee',pick('再往左两步，米多士同志。你脚下那块甲板，看着可不结实。','Two steps left, Comrade Mitos. That deck under your feet looks a little shaky.')],
        ['lily',pick('托尼·李。进白洞以前我连甩了三趟假航线。你怎么跟进来的？','Tony Lee. I laid three false trails on the way in. How did you follow us?')],
        ['lee',pick('莉莉同志，你那条船左舷补过一块医院船的钢板。飞梭的时候，只有它烧得发绿。','Comrade Lily, that patch on your port side came from a hospital ship. Only thing out there that burns green on a jump.')],
        ['lee',pick('联合体先遣队接管海图室。日志里记着列夫金芯片的去向。放下原本，双手抱头。','Federation advance party. We’re taking this room. That log says where the Levkin chip went. Put it down. Hands on your head.')],
        ['lily',pick('我拿去给起义军议会看。你们两家找到什么宝贝，值得刚放下枪就又把枪捡起来？','Our council gets to read it. What’s so precious that both your armies are picking up the guns they only just put down?')],
        ['lee',pick('你真想看？那就别眨眼。上回在港口，打飞你望远镜的这一拳，今天冲你下巴来！','Want a closer look? Don’t blink. Remember the punch that knocked your binoculars into the harbour? Today it’s aimed at your chin!')]
      ],
      after:[
        ['scene',pick('拳风掠过耳旁。莉莉收紧弓弦，李一头栽进了方舟舰长那张空椅子。','A fist brushes Lily’s ear. She pulls her bowstring tight. Lee lands headfirst in the Ark captain’s vacant chair.')],
        ['lee',pick('哎哟……莉莉同志，你哪只眼睛看见我变招的？','Ow… Comrade Lily, how did you see that switch coming?')],
        ['lily',pick('没看见。你一换左手，右脚就爱跺一下。','I didn’t. You stamp your right foot when you switch to your left.')],
        ['nikolaos',pick('卸货图上写着，方舟坠毁以后，船员把远古的列夫金芯片托付给了当地的河民。','Says here on the cargo map that after the crash the crew entrusted the ancient Levkin chip to the local Riverfolk.')],
        ['lily',pick('上头那条木桥还在。桥头全是军车，渡船挤在下面出不去。接引灯号，叫列欧尼来帮忙撤人。','That trestle’s still there. Army trucks on top, ferries trapped below. Call Lamplighter. Get Leoni to help evacuate.')],
        ['scene',pick('渡口的船工围拢过来。莉莉把他们的合影发给引灯号。镜头一闪，远处又有一艘船降落了。','Boatmen gather at the landing. Lily sends their photo to Lamplighter. As the flash goes off another ship lands in the distance.')],
        ['lily',pick('米多士，你留下守住地图。联合体肯派拳头最快的来，后头准还跟着个带剑的。我去桥上。','Mitos, guard the map. Where the Federation sends its fastest fists, a swordsman usually follows. I’m going to the bridge.')]
      ]
    },
    {
      foe:'jessie',
      title:pick('谁先松弦','Who Looses First'),
      goal:pick('冲破联合体的箭阵，跟上皇朝车队','Breach the Federation cordon and tail the convoy'),
      retry:pick('莉莉同志，下一箭还会从背后来。你听见它了吗？','Comrade Lily, the next one’s coming from behind too. Can you hear it?'),
      before:[
        ['scene',pick('一支箭擦过莉莉的颊鳍，折上半空的反射板，转眼又从背后飞来。她反手用弓背磕开。','An arrow grazes Lily’s fin, glances off a reflector overhead and comes back at her. She knocks it aside with her bow.')],
        ['lily',pick('杰西卡·特拉！我还当你回大学教书去了。树上那只望远镜也替我问个好。','Jessica Trah! Thought you’d gone back to teaching. Say hello to whoever’s behind those binoculars up in the tree.')],
        ['jessie',pick('莉莉同志，桥北是联合体伏击区。皇朝运兵车一到，整座桥都在射界里。缴弓，退回去。','Comrade Lily, a Federation ambush lies ahead. We cover the entire bridge once those Dynasty trucks arrive. Surrender your bow and go back.')],
        ['lily',pick('你看看车篷下边！后轮压得那么低，篷布还在滴水。那是装活鱼的水箱！','Look under those tarps! Rear wheels riding low, water dripping off the canvas. Those are live tanks!')],
        ['jessie',pick('你们起义军拿鱼车装炮过了几次关，还记得吗？就连那套减震架，都是我替你算的。','How many cannons have the Rebels smuggled past a checkpoint in fish trucks? I did the maths on those springs for you.')],
        ['lily',pick('所以我才得上去看个清楚。你的人一放箭，皇朝运的东西就全沉河里了。','Exactly why I have to get a look inside. Once your people loose, whatever the Dynasty’s hauling goes straight to the bottom.')],
        ['jessie',pick('那年放过一辆，你们把海防司令部炸了。今天谁碰发令旗，我先射谁。','I let one truck through that year. You blew up Coastal Command. Touch my signal flag today and you get the first arrow.')],
        ['lily',pick('老师，还记得当年射箭场上，你说我这辈子都赢不了你吗？','Remember what you told me on the range, Professor? That I’d never beat you as long as I lived?')],
        ['scene',pick('红旗离杆。莉莉咬住旗角，腾出两只手，同时搭上三支珊瑚箭。','The red flag comes off its pole. Lily catches a corner in her teeth and nocks three coral arrows at once.')]
      ],
      after:[
        ['scene',pick('三支箭钉住弓梢。杰西卡的箭还在半空折返，莉莉已经踩上了最后一辆车的后杠。','Three arrows pin the tip of Jessica’s bow. Her last shot is still ricocheting overhead when Lily lands on the rear bumper.')],
        ['jessie',pick('莉莉同志！脑袋往右偏！快！','Comrade Lily! Head to the right! Now!')],
        ['scene',pick('回弹箭贴着莉莉的发梢划开车篷。水箱里挤着一群银鱼，每条鱼背上都缝了一根电线。','The returning arrow skims Lily’s hair and parts the tarp. A shoal of silver fish crowds the tank, a wire sewn into every back.')],
        ['lily',pick('您当年教过我的，箭离了弦，射箭的人照样得管它往哪儿落。','You taught me that once an arrow leaves the string you’re still responsible for where it lands.')],
        ['jessie',pick('少来。下回交手，我把你嘴里那面旗一块儿钉上。车要进隧道了，前面是四号水闸！','Save it. Next time I’ll pin that flag between your teeth too. You’re coming up on a tunnel. Sluice Four is just beyond it!')],
        ['lily',pick('认出缝针的手法了。托尼博士……上次让你从海沟跑了。司机，劳驾再开快点！','I know those stitches. Dr. Tony… You slipped away from me at the Trench. Driver, can we go a little faster?')]
      ]
    },
    {
      foe:'tony',
      title:pick('逆水的那一尾','Against the Current'),
      goal:pick('夺下电针，查明皇朝的试验','Take the electrodes and expose the Dynasty test'),
      retry:pick('又一条。上次在海沟，我也这样把你同伴捞起来的。','Another catch. This is how I hauled in your friends at the Trench.'),
      before:[
        ['tony',pick('欢迎回来，潘恩小姐。在海沟博物馆给我洗鱼缸的时候，你最爱养这种银鱼。','Welcome back, Miss Payne. When you cleaned my tanks at the Trench Museum, these silver fish were your favourites.')],
        ['lily',pick('我辞职那天，你说少一条就扣我整月工钱。你自己往水闸底下扔了多少？','You told me one dead fish would cost me a month’s wages. How many have you dumped under that sluice?')],
        ['tony',pick('看这条。天生一对瞎眼。我让它借了同伴的眼睛。','See that one? Born blind in both eyes. I let it borrow a neighbour’s sight.')],
        ['scene',pick('博士把饵投进急流。盲鱼一个转身，先于整群鱼咬住了饵。','The doctor drops bait into the current. The blind fish turns and takes it ahead of the whole shoal.')],
        ['lily',pick('……真漂亮。','…That was beautiful.')],
        ['tony',pick('你这孩子，总爱在试验做到一半的时候鼓掌。','There you go again. Always applauding halfway through the experiment.')],
        ['scene',pick('博士按下电针。盲鱼还咬着饵，其余的鱼却一齐翻过肚皮，朝闸刀游去。','He presses an electrode. The blind fish keeps its grip. The rest roll belly up and swim straight for the sluice blades.')],
        ['lily',pick('关上闸刀！','Stop those blades!')],
        ['tony',pick('皇朝花钱请我做的就是后半场。你拿弓的手不错，正好让我试试人和鱼差多少。','The Dynasty’s paying for the second half. Such a steady bow hand. Let’s see how much you differ from a fish.')],
        ['lily',pick('那年在海沟，你把针扎进我手里的时候，我还不会用左手开弓。','Last time you stuck a needle in my hand at the Trench, I couldn’t shoot left-handed yet.')]
      ],
      after:[
        ['scene',pick('左手一松，箭头撞断电针。银鱼散开，有一尾逆着激流，游进莉莉浸在水里的袖口。','Lily’s left fingers open. The arrow snaps the electrode. The fish scatter. One swims upstream into her dangling sleeve.')],
        ['lily',pick('哈哈。你还认得我。','Ha! You remember me.')],
        ['scene',pick('米多士带着医护兵赶到。他肩上多了一道剑伤，手里拎着只滴水的皮包。','Mitos arrives with the medics. There’s a fresh sword cut on his shoulder and a dripping leather bag in his hand.')],
        ['nikolaos',pick('西岸的人把博士接走了。落下的皮包里有份合同，委托人盖的是皇朝军械署的印。','A launch picked the doctor up on the west bank. There’s a contract in the bag he left. The seal is Dynasty Ordnance.')],
        ['lily',pick('皇朝要活捉 X！他做的方舟意识芯片能学人的动作。他们还想用上列夫金……底下那行怎么糊了？','The Dynasty wants X alive! His Ark Consciousness Chip can mimic movement. They want to add Levkin… What happened to the last line?')],
        ['nikolaos',pick('泽妮丝司令，您教我们听的三声，是教授的求救暗号吗？','Commander Zenith, those taps you told us to listen for. Was that his distress call?')],
        ['zenith',pick('我跟他是老朋友。在大学那会儿，我俩隔着一堵墙。谁先熬不住了，就敲三声，叫对方出去吃夜宵。','We’re old friends. Our rooms at the university shared a wall. Whoever got hungry first would tap three times. That meant a midnight snack.')],
        ['zenith',pick('那天他的船失联前，我听见他敲了两声。米多士，最后那行字还能认出来吗？','The day we lost his ship, I heard him tap twice. Mitos, can you make out that last line?')],
        ['nikolaos',pick('两页纸泡在一块儿了，扯开怕连字一起扯掉。','Two sheets stuck together. If I pull them apart I’ll take the ink with them.')],
        ['steve',pick('别扯。米多士，把你腰上那个杯子借我一下。','Don’t pull. Mitos, lend me that cup on your belt.')],
        ['scene',pick('调酒壶轻轻一响。水珠从纸缝里一颗颗升起来，排着队落进了杯子。','A cocktail shaker rattles. Beads of water rise from between the sheets and file into the cup.')],
        ['lily',pick('史蒂夫？老朋友，谁把咱们的调酒师也派上前线了？','Steve? Old friend, who sent our bartender to the front?')],
        ['steve',pick('你们走那晚，吧台上摆了十二杯酒。停火那天，回来喝的只有四个人。','The night you left, I set twelve drinks on the bar. On ceasefire day only four of you came back for them.')],
        ['steve',pick('这回我跟你们一块儿去。……看，下面是张收条。合同副本交给了山脉重工调度车间。','This time I’m coming with you. …Look, a receipt. A copy of the contract went to Dispatch at Mountain Works.')],
        ['lily',pick('把活下来的鱼放回上游。米多士，调度台那边有公用天线吗？我想让两军的士兵都听听。','Release the survivors upstream. Mitos, does Dispatch have a public antenna? I want soldiers on both sides to hear this.')]
      ]
    },
    {
      foe:'pan',
      title:pick('给前线的公开信','An Open Letter to the Front'),
      goal:pick('守住发报台，公开军械署合同','Defend the transmitter and broadcast the contract'),
      retry:pick('莉莉同志，你的信我读完了。发出去的事，恕我不能答应。','Comrade Lily, I read your letter. I can’t let you send it.'),
      before:[
        ['pan',pick('莉莉同志，离发报台远点。联合体工兵进驻这间车间了。','Step away from the transmitter, Comrade Lily. This room is under Federation military control.')],
        ['lily',pick('约翰，你站了多久了？','John, how long have you been standing there?')],
        ['pan',pick('问得好。打从咱俩认识，我什么时候坐下过？','Good question. In all the years you’ve known me, when have you ever seen me sit down?')],
        ['lily',pick('那就站在这儿听完。我刚找到合同副本，皇朝准备把整排士兵接在同一颗芯片上。','Then stand there and hear me out. I found the second copy. The Dynasty plans to wire whole platoons to a single chip.')],
        ['pan',pick('所以我必须先拿到列夫金芯片。你发一封明码电报，把我军的行动也抖出去，皇朝会放过这机会？','That’s why I need the Levkin chip first. Broadcast our plans in the clear and you’ll hand the Dynasty an opening.')],
        ['lily',pick('你再看看咱们两边下一批新兵戴的是什么头盔。看看供货人是谁！','Look at the helmets they’re issuing recruits on both sides. Look who’s supplying them!')],
        ['pan',pick('情报原件交给我。我会送去军部。莉莉同志，我的命令是封台，抵抗者就地拘捕。','Give me the originals. I’ll get them to headquarters. Comrade Lily, my orders are to shut this station down and arrest anyone who resists.')],
        ['lily',pick('停火那天，我替十二个孩子给家里发了最后一封信。每封信，你们军部都压了半年。','On ceasefire day I sent twelve kids’ last letters home. Your headquarters had sat on every one of them for six months.')],
        ['scene',pick('光剑贴着电缆亮起。莉莉按住通话键，把弓弦绷到了唇边。','A plasma blade ignites over the cable. Lily holds down the talk key and draws the string to her lips.')],
        ['lily',pick('约翰，这次，你的兵有权先听见！','John! This time your soldiers get to hear it first!')]
      ],
      after:[
        ['scene',pick('光剑被挑开。车间里数百只待发的军用头盔，同时传出了莉莉的声音。','The blade flies wide. Hundreds of helmets waiting to be shipped carry Lily’s voice across the workshop.')],
        ['lily',pick('军械署合同原文。“佩戴者松手后，仍须服从领队动作，直到领队解除连接。”','I quote the Ordnance contract. “After letting go, the wearer shall continue to follow the leader’s movements until released by the leader.”')],
        ['pan',pick('……这段，让我自己看。','…Let me see that part.')],
        ['lily',pick('看吧。山姆叔叔军火联合会和 XU INDUSTRIES 停战后合办的联合公司。两家都签了字。','There. Uncle Sam Arms and XU INDUSTRIES set up the Joint Company after the ceasefire. Both signatures are there.')],
        ['pan',pick('我们人马营昨天刚领了一批。莉莉同志，原件归你。我去找托尼博士，当面问问这头盔怎么摘。','Our Centaur Battalion got a shipment yesterday. Keep the originals, Comrade Lily. I’m going to ask Dr. Tony how to take these things off.')],
        ['lily',pick('去吧。替我告诉李上校，别拿脑袋试。我们去门井，那位替皇朝签字的摄政王还在那儿。','Go. Tell Colonel Lee not to test one on his head. We’re going to the Gate Shaft. The regent who signed for the Dynasty is still there.')]
      ]
    },
    {
      foe:'leo',
      title:pick('殿下的价钱','The Regent’s Price'),
      goal:pick('冲过王庭封锁，把合同送到碑原','Break the royal blockade and reach the stelae'),
      retry:pick('那笔钱我依旧替你留着。想通了，请来找我。','The offer stands. Come see me when you’re ready.'),
      before:[
        ['leo',pick('听完你那封公开信，陛下问我，起义军那位爱偷听的姑娘，究竟想要多少钱？','After hearing your letter, His Majesty asked me what it would cost to satisfy that Rebel girl who likes to eavesdrop.')],
        ['lily',pick('摄政王殿下，您停战桌上那支笔还在吗？那天借我签个字，今天想借来算笔账。','Your Highness, do you still have the pen you lent me at the ceasefire talks? I’d like to do a little arithmetic.')],
        ['leo',pick('每卖一顶头盔，联合公司收货款，皇朝收专利费。你的家乡可以分到一成。','On every helmet sold, the Joint Company gets the sale and the Dynasty a royalty. Your home waters could earn ten percent.')],
        ['lily',pick('你们出钱，河民出芯片，X 出技术。那猩红教廷的王汝呢？我在合同上没找着他收钱的地方。','You put up the money. The Riverfolk supply the chip, X the know-how. What about Wang Ru of the Scarlet Church? I can’t find his cut.')],
        ['leo',pick('他只要了一件事。每批头盔交付之前，由教廷替士兵们主持一次祝福。','He made a single request. Before each shipment, the Church gets to lead the soldiers in a blessing.')],
        ['lily',pick('听见了吧，逆潮号？下回领头盔的时候，把耳朵捂上。','Did you catch that, Riptide? Cover your ears the next time they hand out helmets.')],
        ['scene',pick('里奥一枪打碎莉莉领口的话筒。身后的闸门轰然落下，门底泛起硫磺色的光。','Leo shoots the mic off Lily’s collar. The gate slams shut behind her. A sulphurous glow spills from beneath it.')],
        ['leo',pick('当年谈判桌上，我该让卫兵先搜搜你的身。把合同留下。你今天走不到白石线。','I should have had you searched at those talks. Leave the contract here. You won’t reach the White Stone Line today.')],
        ['lily',pick('那天您倒是搜了。可您从来不搜自己借出去的东西。','You did search me that day. You never check the things you lend out, though.')],
        ['scene',pick('桌上那支金笔里，传出里奥自己的声音。趁他低头的一瞬，潮汐箭离了弦。','Leo’s voice comes out of the gold pen on the table. The instant he looks down, a tidal arrow takes flight.')]
      ],
      after:[
        ['scene',pick('步枪被水浪卷进井底。里奥踏住金笔，碾了两下。远处，闸门缓缓升起。','The wave sweeps the rifle down the shaft. Leo grinds the pen under his heel. In the distance the gate begins to rise.')],
        ['lily',pick('您又慢了一步。教廷的祝福，您知道他们要给谁听吗？','A little late again. Do you know who’s supposed to hear that blessing?')],
        ['leo',pick('先操心一下岸上的人吧。联合公司那批押运机已经下水。你找得到哪条船上有我的货吗？','Worry about the people onshore. The Joint Company’s escorts are already in the water. Can you pick out which boat has my cargo?')],
        ['nikolaos',pick('莉莉！各处浅滩都有机器往上爬。白石线南头有人在用镜子晃我们。','Lily! Machines coming up all along the shallows. Someone’s flashing a mirror at us from the south end of the white line.')],
        ['lily',pick('是船工的求救信号。米多士，照回去。告诉他们，起义军听见了。','Boatmen in distress. Flash back, Mitos. Let them know the Rebels got the message.')]
      ]
    },
    {
      foe:'x',
      title:pick('两手空空','Empty Hands'),
      goal:pick('守住南滩，击退押运机','Hold the south bank against the escort'),
      retry:pick('南滩通道已打开。下一台，沿我的足迹上岸。','South bank clear. Next unit, follow my tracks ashore.'),
      before:[
        ['he',pick('拿弓的姑娘，这边！别越过那道白石头，碑林里时辰乱得很。上回我进去一顿饭的工夫，家里找了我三年。','You with the bow! Stay short of the white stones! Time slips in there. I went in for an hour once. My family spent three years looking.')],
        ['lily',pick('禾婶？您是河民推出来守碑的吧？您身后那位……是阿特拉斯大学失踪的 X 教授？','Aunt He? The Riverfolk chose you to guard the stones, didn’t they? Behind you… Is that Professor X? The one who vanished from Atlas?')],
        ['x',pick('三年前我来找列夫金芯片，在碑林里丢了些记忆。这条胳膊也是禾婶他们帮我接回来的。','I came looking for the Levkin chip three years ago. I lost some memories among those stones. Her people put this arm back together.')],
        ['scene',pick('莉莉把话筒递了过去。两声短响从听筒里传来。X 抬起左手，在船舷上拖出长长的第三声。','Lily holds out the handset. Two quick taps come through. X lifts his left hand and draws a long third note along the gunwale.')],
        ['x',pick('……我想不起你叫什么了。可我知道，你一会儿该问我吃什么了。','…I can’t remember your name. But I know you’re about to ask me what I want to eat.')],
        ['zenith',pick('我叫泽妮丝。你先把眼前这仗打完。这顿我请。','My name’s Zenith. Win this fight first. Dinner’s on me.')],
        ['he',pick('这孩子跟着我们撑过两季船了。起雾的时候，大伙儿握住银丝，一个人瞧见暗礁，整船人就都瞧见了。','He’s worked two seasons on our boats. In fog we hold the silver threads. One of us spots a reef and we can all see it.'),'signal'],
        ['lily',pick('要是有个人不想看了呢？','What if one of you wants out?')],
        ['he',pick('松手呗。','Let go.')],
        ['lily',pick('那您拿好这份合同。有人想把这点给改了。教授，接您走的船还在，要上去吗？','Then keep this contract safe. Somebody wants to change that. Professor, the ship that came to get you is still here. Want a ride?')],
        ['x',pick('我留下。南滩的船都借我一双眼睛！禾婶，替我看着水底！','I’m staying. Every boat on the south bank, lend me your eyes! Aunt He, watch below the surface!'),'signal'],
        ['scene',pick('X 左臂的银丝亮起。他背对河面挥剑，水下猛地伸出一把一模一样的重剑。','Silver threads light up X’s left arm. He swings with his back to the river. An identical greatsword bursts out of the water.'),'signal'],
        ['escort',pick('皇朝军械署提货。目标，石库内的列夫金芯片。载入方舟意识芯片记录。剑术样本，X。','Dynasty Ordnance collection. Target, Levkin chip in the stone vault. Loading Ark Consciousness Chip records. Sword technique, X.')],
        ['lily',pick('教授，借您一个破绽！您抬左臂，它也抬。就让它把肋下那块铁皮亮给我看！','Professor, give me an opening! Raise your left arm and it’ll do the same. Show me that plate over its ribs!')]
      ],
      after:[
        ['scene',pick('两柄剑同时举起。珊瑚箭穿过肋甲，钉进岸边的岩缝。浪头一卷，只剩一只铁手还攥着剑柄。','Both swords rise. A coral arrow pins the machine to the rocks through its ribs. A wave breaks. Only a metal hand still grips the hilt.')],
        ['he',pick('南滩守住了。十九户都回了话。石库好好的，芯片还在咱们这儿。','The south bank held. All nineteen families checked in. The vault’s safe. We still have the chip.')],
        ['lily',pick('米多士，给议会回话。皇朝要 X，联合体要列夫金芯片。咱们把合同交给了它的主人。','Mitos, report to the council. The Dynasty wants X. The Federation wants the Levkin chip. We gave the contract to the people who own it.')],
        ['wang',pick('愿每一位归乡的战士，平安放下手中的武器。','May every soldier coming home lay down their arms in peace.')],
        ['scene',pick('猩红教廷的钟声从公频里传来。第一声，第二声。第三声响起，逆潮号整排弓手同时抬起了右手。','The Scarlet Church bells sound over the open channel. Once. Twice. On the third stroke every archer aboard Riptide raises a right hand.'),'bell'],
        ['nikolaos',pick('莉莉，快叫他们摘掉头盔！','Lily, get those helmets off them!')],
        ['lily',pick('米多士……咱们的头盔还在洛克洛格。','Mitos… We left our helmets on Locklog.')]
      ]
    }
  ];
};

window.VoyageChapters.leoni=()=>{
  const {pick}=I18n;
  return [
    {
      foe:'sample',
      title:pick('不吃葱的举手','Hold the Scallions'),
      goal:pick('冲破征用队的封锁，护送街坊登舰','Break the cordon and get the neighbours aboard'),
      retry:pick('列欧尼同志，征用令贴你家门上了。','Comrade Leoni, the requisition order’s on your door.'),
      before:[
        ['leoni',pick('高瑞拉，把街坊都接上引灯号。世纪战争才停火七天，咱店门口又架起机枪了。','Gorilla, get the neighbours aboard Lamplighter. Seven days since the Century War truce and the machine guns are back outside my shop.')],
        ['james',pick('师兄，太阳兄弟会在海堤腾了间大客舍。孩子们问，能不能吃完这碗面再走？','Brother, the Sun Brotherhood has a whole lodge ready on the seawall. The kids want to know if they can finish their noodles.')],
        ['leoni',pick('带碗上船！来，不吃葱的举个手。','Take the bowls with you! Hands up if you don’t want scallions.')],
        ['scene',pick('十几碗面，只有高瑞拉举了手。出菜口又伸进来一只手，握着枪。','A dozen bowls. Only Gorilla raises a hand. A second hand reaches through the serving hatch, holding a pistol.')],
        ['sample',pick('列欧尼同志，灶台底下那把刀我替你收了。奉联合体军令，所有能飞梭的民船一律征用。','Comrade Leoni, I took the knife under the stove. By Federation order, all civilian jump ships are hereby requisitioned.')],
        ['leoni',pick('山姆波尔，上回把船借给你们，走的时候刷着救护标，回来的时候船底多了两个挂弹架。','Samplè, last time I lent you a ship it left with a rescue cross on the hull and came back with two bomb racks underneath.')],
        ['sample',pick('所以这回带了兵。同志们，封死后巷，谁敢上船就打谁的腿！','That’s why I brought troops. Comrades, seal the alley! Anyone tries to board, shoot for the legs!')],
        ['leoni',pick('你还记得在我这儿画过一张厨房吗？挂在收银台那儿的。','Remember that picture you painted of my kitchen? The one by the till?')],
        ['sample',pick('记得，列欧尼同志。少跟我套近乎。','I remember, Comrade Leoni. Don’t get sentimental.')],
        ['leoni',pick('呵呵。画得挺好，就少画了把刀。','Heh. Lovely work. You missed a knife.')]
      ],
      after:[
        ['scene',pick('第二把短刀从锅柄里滑出，压住枪膛。长钢尺劈开案板，热汤溅了两人一身。','A second blade slips out of the pan handle and pins the pistol slide. Steel splits the chopping block. Broth splashes over them both.')],
        ['james',pick('人上齐了！师兄，抱住烟囱！','All aboard! Brother, grab the chimney!')],
        ['scene',pick('引灯号的航海家飞哥一钩套住烟囱。周姐一扳绞盘，半个灶台跟着列欧尼飞上了天。','Fei, Lamplighter’s navigator, hooks the chimney. Zhou throws the winch lever and Leoni goes airborne, half the stove in tow.')],
        ['fei',pick('周姐，下回等我喊完三二一！……老板，抓牢了，前面还有一排电线！','Zhou, next time let me finish the countdown! …Hang on, chef! Power lines ahead!')],
        ['sample',pick('列欧尼同志！你那笔欠款，等我回来，一块儿算！','Comrade Leoni! When I get back, we’re settling that tab of yours!')],
        ['leoni',pick('你欠我的，丫头！……飞哥，慢点儿，咱们得从洛克洛格西转车盘靠岸。','You owe me, kid! …Easy, Fei. We need to dock at the west turntable on Locklog.')],
        ['james',pick('皇朝的冠旗升起来了。海堤那条路，摄政王亲自在守。','The Dynasty’s flag just went up. The regent himself is guarding the road to the seawall.')]
      ]
    },
    {
      foe:'leo',
      title:pick('殿下的晚饭','Supper for the Regent'),
      goal:pick('夺下西盘，打通通往客舍的路','Take the turntable and clear the way to the lodge'),
      retry:pick('老板，今晚恐怕要换您在港口过夜了。','Looks like you’ll be sleeping on the docks tonight, chef.'),
      before:[
        ['leo',pick('高瑞拉修士可以过去。至于上城来的诸位，请原谅，我这儿还缺些装卸工。','Brother Gorilla may pass. As for our guests from Uptown, forgive me. I find myself rather short of dockhands.')],
        ['leoni',pick('里奥殿下，您缺人装什么？成排的铁家伙，连脑袋都拿麻袋套着。','What are you loading, Lord Leo? Rows of iron men with sacks over their heads?')],
        ['leo',pick('给联合公司运一批押运机。等装完了船，我按皇朝军饷付工钱。','Escort units for the Joint Company. I’ll pay army rates once they’re aboard.')],
        ['leoni',pick('上回给您搬军火的那群码头工，炮一响，您从外头把货场锁了。','When the shelling started, you locked the last crew that handled your weapons inside the yard.')],
        ['leo',pick('您居然还记得。那一夜您端着锅来找我，说给他们送晚饭。','You remember. You came to me that night with a pot. Supper for the men, you said.')],
        ['leoni',pick('嗯，您还拿勺子在锅里搅了两圈，怕我偷藏了枪。','You even gave it a stir to make sure I hadn’t hidden a gun in there.')],
        ['scene',pick('里奥用枪托砸下铁闸。两侧的步枪齐齐转向舷梯。高瑞拉把肩膀顶进了岗亭的长桌底下。','Leo slams the gate down with his rifle butt. Guns swing toward the ramp. Gorilla slips a shoulder under the guards’ table.')],
        ['leo',pick('那我今天倒想知道，那些码头工是从哪儿弄到的枪？','I’ve been meaning to ask. Where did those dockhands get their guns?')],
        ['leoni',pick('您这双眼睛光顾着盯锅了。高瑞拉，掀桌！','You kept your eyes on the pot. Gorilla, flip the table!')]
      ],
      after:[
        ['scene',pick('桌板顶翻了枪架。掩护的人伏在桌后，把抢来的步枪一支支递到街坊手里。','The tabletop tips the gun rack over. In its shelter the rear guard pass the captured rifles back to the neighbours.')],
        ['leoni',pick('殿下，瞧清楚了吧？还得谢谢您借的枪。','See how it works, Your Highness? Thanks for lending us the guns again.')],
        ['james',pick('街坊都进客舍了。师兄，这批押运机是山姆叔叔军火联合会造的。他们给两边供货？','Everyone’s in the lodge. Uncle Sam Arms built these escorts, Brother. Are they supplying both sides?')],
        ['leoni',pick('旁边还有 XU INDUSTRIES。怪不得里奥叫它联合公司。昨儿还在互轰，今天就合伙了。','And XU INDUSTRIES right beside it. So that’s the Joint Company. Trading shells yesterday, trading partners today.')],
        ['lily',pick('引灯号，收到吗？我们在白洞里的边陲星找到了失落方舟。两边的军舰都在往这儿赶！','Lamplighter, do you copy? We found the Lost Ark on Frontier inside the White Hole. Both fleets are coming!')],
        ['lily',pick('河边住着人，军舰一落地，那些村子就在炮口底下。你们能来接吗？','There are villages along the river. They’ll be right under the guns when the ships land. Can you get them out?')],
        ['leoni',pick('能！莉莉，叫他们看准船头那盏黄灯。高瑞拉，灶台绑牢了，出发！','Yes! Lily, tell them to look for the yellow lamp on our bow. Gorilla, lash the stove down. We’re off!')]
      ]
    },
    {
      foe:'pan',
      title:pick('熄灯过界','Running Dark'),
      goal:pick('斩开封港索，抢进白洞航道','Cut the blockade cable and enter the White Hole lane'),
      retry:pick('列欧尼同志，船灯亮着，我闭眼都能拦住你。','Comrade Leoni, I could stop you blindfolded with that lamp burning.'),
      before:[
        ['pan',pick('东方号呼叫引灯号。列欧尼同志，立刻退回重力号的外环。再往前，我切你的引擎。','Vostok to Lamplighter. Comrade Leoni, fall back to Gravity’s outer ring. One more metre and I cut your engine.')],
        ['leoni',pick('潘，上回听你这么喊，你已经爬到我船底下了。','Pan, last time you said that you were already under my hull.')],
        ['scene',pick('船底突然泛红。一把等离子光剑沿着检修口，画出了半个圆。','The deck glows red. A plasma saber traces a half circle around the service hatch.')],
        ['pan',pick('别跺脚了，列欧尼同志。联合体舰队要借这条暗航道绕到皇朝背后。你一进去，尾焰能照亮整条路。','Stop stamping, Comrade Leoni. Our fleet needs this dark lane to flank the Dynasty. Your exhaust would light it all the way in.')],
        ['leoni',pick('那就把我也带上。过了白洞，我只去河边接人。','Take us along. Once we’re through the White Hole, we’ll just pick people up by the river.')],
        ['pan',pick('当年你从联合体的包围圈里接走了皇朝一个整排。我们堵了他们十六天！','You picked a whole Dynasty platoon out of our encirclement once. We spent sixteen days pinning them down!')],
        ['leoni',pick('十六天，伤口里都生蛆了。还有两个穿你们军装的，你怎么不提？','Sixteen days. Maggots in their wounds. Two of them in your colours. Funny how you leave those two out.')],
        ['pan',pick('那两位同志还给我送过饭。放你走那一回，我蹲了半年禁闭。今天我不会让路。','Those comrades brought me meals. Letting you through cost me six months in the brig. You’re not getting past me today.')],
        ['leoni',pick('这回你跟司令部照实说。你的剑只开了半扇门，剩下半扇，是我从里头踹开的！','Tell Command exactly what happened this time. Your blade cut half a hatch. I kicked the rest out from inside!')]
      ],
      after:[
        ['scene',pick('铁盖在空中打了个旋。列欧尼踩上盖子，滑过封港索，一刀割断了尽头的绳扣。','The steel hatch spins loose. Leoni rides it down the blockade cable and slices the lashing at the end.')],
        ['pan',pick('喂，同志！你连引擎也关了，打算拿什么飞梭？','Hey, comrade! You’ve killed your engines. What’s going to launch you now?')],
        ['leoni',pick('当年你给我改的那副弹射架，还记得吗？','Remember that launcher you rigged for me?')],
        ['james',pick('师兄，你说这玩意儿是拿来弹救生艇的！','Brother, you said that thing was for launching lifeboats!')],
        ['leoni',pick('咱们今天坐的就是救生艇。抱紧喽！','What do you think we’re flying today? Hang on!')],
        ['fei',pick('外环转到九点钟，船头就对准航道了。周姐，听我数。三、二……哎！','At nine o’clock we’ll be lined up with the lane. Zhou, on my count. Three, two… HEY!')],
        ['scene',pick('引灯号借外环的转速，弹进了飞梭航道。再亮起灯时，船头下方已是边陲星的河面。','Gravity’s spinning ring slings Lamplighter into the jump lane. When her lamp comes on again, a river on Frontier glitters below.')],
        ['james',pick('我看见人了！船骨街那头，老人孩子都举着黄灯。再往上游，森林的栈桥还挤着一大群！','There! Families waving yellow lamps on Keel Street. And another crowd upstream on the forest bridge!')]
      ]
    },
    {
      foe:'lee',
      title:pick('桥上的拳王','The Boxer on the Bridge'),
      goal:pick('抢下起爆器，接走栈桥上的河民','Take the detonator and evacuate the bridge'),
      retry:pick('列欧尼同志，桥上没地方给你退第三步。','Comrade Leoni, there’s no room for a third step back on this bridge.'),
      before:[
        ['james',pick('船骨街那批已经进山洞了。佐伊没追来？','The first group from Keel Street made it to the caves. Did Zoe follow you?')],
        ['leoni',pick('她看清要抓的船工还是个孩子，当场就把令撕了。桥那边谁在打桩？','She saw the boatman on her warrant was just a kid and tore it up on the spot. Who’s driving piles on that bridge?')],
        ['lee',pick('列欧尼同志，别靠近桥墩！最后一包炸药刚装好。','Comrade Leoni, clear the piers! We just set the last charge.')],
        ['leoni',pick('李上校，你往身后看看。桥板上还有这么多双脚呢。','Colonel Lee, look behind you. Count the feet on those boards.')],
        ['lee',pick('我看过。皇朝炮车离桥头还有两百米。让它过了桥，正好能打到我们营地的帐篷。','I counted. That Dynasty gun is two hundred metres from the bridge. Once it crosses, our tents are in range.')],
        ['leoni',pick('等最后一批人下了船梯，我给你把桥拆了。','Let the last group get down our boarding ladder. I’ll take the bridge apart for you.')],
        ['lee',pick('我上回等你，回去给三个同志的孩子发了抚恤金。现在他们比我还高了。你还要我等？','Last time I waited for you, I took pensions to three comrades’ kids. They’re taller than me now. You want me to wait again?')],
        ['scene',pick('李按下起爆器。刀尖插进了按钮底下。拳风从列欧尼耳边穿过，打飞了他的眼镜。','Lee presses the detonator. A blade slips under the button. A fist whistles past Leoni’s ear and takes his glasses with it.')],
        ['leoni',pick('不用等。高瑞拉，接人！上校，你那套直拳我挨过。第二拳可别往回收！','No waiting. Gorilla, get them off! Colonel, I remember your straight. Don’t pull the second one!')]
      ],
      after:[
        ['scene',pick('列欧尼侧身锁住拳头，借着冲劲，两人一同撞断了桥头的木销。整截引桥坠入河中。','Leoni traps the fist. The rush carries them both through the wooden pins at the far end. The approach span drops into the river.')],
        ['lee',pick('炮车停了。……混蛋，刚才你故意往木销那边退了两步。','The gun’s stopped. …You bastard. You backed up two steps to line me up with those pins.')],
        ['leoni',pick('退三步你就够不着了。手怎么样？','Three and you’d have fallen short. How’s the hand?')],
        ['lee',pick('还能揍你，列欧尼同志。快走。下回碰见，我们还得算那三条命。','Still good enough to hit you, Comrade Leoni. Go. Next time we meet, we settle up for those three lives.')],
        ['james',pick('河民都上船了。他们让我找个叫禾婶的船工。师兄，你看看雾里头，哪条是她的船？','All aboard. The Riverfolk want us to find a boatwoman they call Aunt He. Brother, can you tell which boat’s hers in this fog?')],
        ['he',pick('找我？我就在你背后。快往山腹海走！四号水闸的水逆着流了，有人要淹了咱们藏人的洞！','Here, right behind you! Make for the Cavern Sea! Sluice Four’s running backwards. Somebody’s trying to flood our hideout!')]
      ]
    },
    {
      foe:'tony',
      title:pick('灌水捉鱼','Flush Them Out'),
      goal:pick('打退托尼博士，关上灌进山洞的水','Beat Dr. Tony back and stop the flood'),
      retry:pick('水面每涨一寸，你那些客人就离我近一寸。','Every inch the water rises brings your guests an inch closer to me.'),
      before:[
        ['scene',pick('西岸闸门大开。激流涌进山洞。岩壁上，一个小男孩踮起脚，用力把一位白发婆婆往高处推。','The west sluice is wide open. Water pours into the caves. A little boy on tiptoe pushes an old woman up a ledge.')],
        ['he',pick('我孙子！他会游，我亲手教的。可洞口怎么围了一圈网？','My grandson! He can swim. I taught him. Why have they netted the mouth of the cave?')],
        ['tony',pick('活捉。鱼挤到洞口的时候，连尾巴都伸不直，捞起来省事。','Live catch. Fish bunch up so tight at the mouth they can’t flick their tails. Easy pickings.')],
        ['leoni',pick('莉莉刚在东岸缴了你的电针。托尼博士，你倒比我养的泥鳅还会钻。','Lily took your needles on the east bank. Dr. Tony, you’re harder to pin down than a bucket of eels.')],
        ['tony',pick('你还欠我一笔账，厨子。上回从我实验室放走的那批鱼，活了几尾？','You owe me, cook. How many of those fish you stole out of my lab survived?')],
        ['leoni',pick('你自己抬头看看。拿尾巴扇你那条，还记得吧？','Look up. Recognize the one that used to slap you with its tail?')],
        ['scene',pick('一条大娃娃鱼伏在闸顶。博士抽出备用电针，往渔网的铜线上一搭。','A giant salamander crouches on the sluice. The doctor touches a spare electrode to the net’s copper mesh.')],
        ['tony',pick('皇朝要的是 X。你猜给这群河民通上电，他能忍多久才肯露面？','The Dynasty wants X. How long do you think he’ll stand by while I put a current through his Riverfolk?')],
        ['leoni',pick('用不着等他！老伙计，今儿咱俩换换。你来撒网，我来抓！','No need to wait for him! Old friend, let’s switch jobs. You cast the net. I’ll make the catch!')]
      ],
      after:[
        ['scene',pick('闸顶一沉。列欧尼隔着渔网把博士摔上了关闸杆。水线终于从孩子的下巴退了下去。','The sluice shudders. Through the net Leoni slams the doctor onto the closing lever. The water drops below the boy’s chin.')],
        ['he',pick('高瑞拉，洞里还有个瞎眼婆婆。你握住我这根船篙，愿不愿借我的眼睛进去找她？','Gorilla, one blind old lady’s still inside. Take my pole. Will you borrow my eyes to find her?'),'signal'],
        ['james',pick('我愿意。……我看见我自己的背了！她在我后头，我接住了！','I will. …I can see my own back! She’s behind me. Got her!')],
        ['he',pick('好，手一松就断了。我们靠石库里的列夫金芯片认路。起了大雾，一个人瞧见礁石就够了。','Good. Let go and it stops. With the Levkin chip in our vault, only one of us needs to spot a rock in fog.')],
        ['leoni',pick('博士掉了张订货单。皇朝军械署要把这本事卖给步兵。一个班只要一个瞄准，剩下的都能看见。','The doctor dropped an order form. Dynasty Ordnance wants to sell this to infantry. One man takes aim, the whole squad sees.')],
        ['james',pick('联合公司按人头收专利费。底下这朵红花……师兄，是不是每逢礼拜，给咱们送面粉的那一家？','The Joint Company charges a royalty per soldier. That red flower… Brother, is that the outfit that sends us flour on Sundays?')],
        ['leoni',pick('猩红教廷。送货船这会儿就在门井。弟兄们，把孩子送到高处去。我找他们管事的问问。','The Scarlet Church. Their supply ship’s at the Gate Shaft right now. Brothers, take the kids uphill. I’ll speak to the man in charge.')]
      ]
    },
    {
      foe:'scarlett7',
      title:pick('老师划的线','The Teacher’s Line'),
      goal:pick('冲出星轨力场，把渡船引进避风湾','Break the orbital field and guide the ferries to shelter'),
      retry:pick('列欧尼，你又算漏了自己的分量。','Leoni, you forgot to count your own weight again.'),
      before:[
        ['scene',pick('门井上空，教廷的货船正在卸下成排的押运机。水面上，两条满载河民的渡船被星轨力场拽回了激流。','Above the shaft a Church freighter unloads rows of escort units. An orbital field drags two packed ferries back into the rapids.')],
        ['leoni',pick('斯佳丽老师！当年你在我店里教夜校，在桌上画过这道弧。放低一点，渡船就能过去。','Ms. River! You drew that curve on my tables when you taught night school at the shop. Lower it and the boats can pass.')],
        ['scarlett7',pick('你还记得我用什么演示的吗？','What did I use for the demonstration?')],
        ['leoni',pick('两个鸡蛋，一碟花生。您还欠我两只碗。','Two eggs and a dish of peanuts. You still owe me two bowls.')],
        ['scarlett7',pick('力场一偏，天上那艘船就会跟着掉头。朝着联合体的炮口可就对准你那两条渡船了。','Tilt the field and that ship rolls with it. The guns trained on the Federation will be pointing straight at your ferries.')],
        ['leoni',pick('您先把炮口冲天，叫它卸完了货再瞄。那两条船已经开始进水了！','Point the guns skyward until they’re done unloading. Those boats are taking on water!')],
        ['scarlett7',pick('军令是炮口一刻也不许离开对岸。那边的炮手是我教过的学生，他知道我什么时候会手软。','Orders say keep the guns trained on the far bank. I taught their gunner at school. He knows exactly when I’ll hesitate.')],
        ['scene',pick('渡船撞上暗礁，船壳开裂。列欧尼把一把花生撒向空中。花生绕过货船，贴着水面飞回。','A ferry strikes a rock. Its hull cracks. Leoni tosses up some peanuts. They loop around the freighter and skim back over the water.')],
        ['leoni',pick('找着了。船底下有条弧线能钻过去。老师，今天我得把您这块黑板，整个儿翻过来！','There. A curve under the hull we can slip through. Sorry, teacher. I’ll have to turn your whole blackboard upside down!')]
      ],
      after:[
        ['scene',pick('货船在原地翻了半圈，炮口朝天。第一条渡船冲进了避风湾。第二条船的舵断了。','The freighter rolls in place, guns pointing skyward. The first ferry slips into the cove. The second loses its rudder.')],
        ['fei',pick('周姐，钩住了！等我数到一，船尾就得撞上礁石。三、二！','Zhou, the hook’s on! If I get to one, we’ll put her stern on the rocks. Three, TWO!')],
        ['scene',pick('绞盘猛地一响。船尾擦过礁石，稳稳滑进湾里。周姐隔着舷窗，冲飞哥竖起两根手指。','The winch kicks. The stern clears the rocks and glides into the cove. Through the porthole, Zhou holds up two fingers for Fei.')],
        ['scarlett7',pick('怪不得你最后那一下用肩膀撞我。你把自己的分量也算进去了。','So that’s why you hit me with your shoulder. You factored in your own weight.')],
        ['leoni',pick('您给我判个及格就成。喂，船舱里那位，礼拜天的面粉多谢了。怎么今天改送枪了？','A passing grade will do. You in the hold! Thanks for the Sunday flour. Since when do you deliver guns?')],
        ['wang',pick('列欧尼修士，我是王汝。上回你在上城讲道，说咱们做善事，左手不必知道右手做了什么。','Brother Leoni, this is Wang Ru. You preached in Uptown that the left hand needn’t know what the right hand does for charity.')],
        ['leoni',pick('我说的是捐钱的时候不用留名。你再听我说一回，叫那些铁家伙停下！','I meant you can leave your name off the donation. Listen carefully this time. Call off those machines!')],
        ['wang',pick('可惜，我得让每一只手都知道。','A pity. I need every hand to know.')],
        ['scarlett7',pick('列欧尼，押运机已经离船了。去白石线下游！那边有个渡口，连一挺机枪都没有！','Leoni, the escorts are off the ship. Head downstream along the white line! There’s a ferry landing there without so much as a machine gun!')]
      ]
    },
    {
      foe:'x',
      title:pick('渡船不等人','Last Ferry Out'),
      goal:pick('守住下游渡口，击退联合公司的押运机','Hold the lower landing against the Joint Company escort'),
      retry:pick('渡口已占领。执行强制交接。','Landing secured. Proceed with forced transfer.'),
      before:[
        ['he',pick('十九户人家守的白石线，处处都在打！列欧尼，我来撑最后一船，你替我守住这段埠头！','All nineteen households on the white line are under attack! Leoni, hold this landing while I take the last boat across!')],
        ['escort',pick('联合公司代皇朝军械署提取列夫金芯片。渡船立即靠岸。拒绝停船，准许击沉。','Joint Company collecting the Levkin chip for Dynasty Ordnance. Dock all ferries. Sink any vessel that fails to comply.')],
        ['scene',pick('雾里两把巨剑撞在一起。举剑的人左臂银丝一闪，挡开铁臂，反手接住了险些落水的孩子。','Two greatswords clash in the fog. Silver threads flash on a man’s left arm. He parries an iron arm and catches a child falling overboard.'),'signal'],
        ['leoni',pick('X 教授？佐伊满世界找她表哥，你倒跑来替这儿的人守码头了？','Professor X? Zoe’s been hunting all over the galaxy for her cousin and here you are, guarding a dock?')],
        ['x',pick('我追着那枚古芯片进白洞，碑林里时间错了位。我丢了段记忆，左手也废了。河民替我接上了这条胳膊。','I followed the ancient chip into the White Hole. Time slipped among the stones. I lost memories and the use of my arm. They mended it.')],
        ['x',pick('他们问我要不要留下来撑船。我说好。老板，这趟渡船，可不能在我手里沉了。','They asked if I’d stay and ferry people across. I said yes. Chef, I won’t lose a boat on my watch.')],
        ['he',pick('小伙子，借你双眼睛。船底下还有一个，跟你学的剑法！','Lad, borrow my eyes. One more under the boat. It’s learnt your sword strokes!')],
        ['x',pick('好。……看见了。它用的是我当年存进方舟意识芯片的老招。','Yes. …I see it. It’s using the old moves I stored on the Ark Consciousness Chip.')],
        ['leoni',pick('教授，你护船。底下这条大鱼，留我来收拾。','Professor, keep that boat safe. Leave the big fish underneath to me.')],
        ['escort',pick('最后警告。停船。','Final warning. Stop the ferry.')],
        ['leoni',pick('开船，禾婶！今儿这趟船，谁也别想让它等！','Cast off, Aunt He! This ferry waits for nobody!')]
      ],
      after:[
        ['scene',pick('短刀卡进铁腕，巨剑贴着船底擦过。列欧尼顺势翻身，连人带机器砸进了岸边的泥水里。','A knife jams the metal wrist. The greatsword skims the keel. Leoni rolls with it, driving the machine into the mud by the bank.')],
        ['james',pick('师兄！你给我上来！你说过，师父走了，这辈子轮你给我煮面！','Brother! Get out of that water! You promised when the abbot died it was your turn to make the noodles for life!')],
        ['leoni',pick('……你先把脚抬起来。你踩着我袍子了。','…Lift your foot first. You’re standing on my robe.')],
        ['he',pick('人都过了河。石库也守住了。老板，你那口灶还能生火吗？','Everyone’s across. The vault held too. Chef, does that stove of yours still work?')],
        ['scene',pick('夜里，河滩上支起半个灶台。孩子们轮流给炉膛扇风。高瑞拉端着碗，第一个排进了队。','That night half a stove stands on the riverbank. Children take turns fanning the fire. Gorilla is first in line, bowl ready.')],
        ['leoni',pick('老规矩，不吃葱的举个手。','Same drill. Hands up if you don’t want scallions.')],
        ['scene',pick('高瑞拉刚举起右手，教廷船上传来三声钟响。两岸的人同时举起了左手。','Gorilla raises his right hand. Three bells sound aboard the Church ship. On both banks every left hand rises together.'),'bell'],
        ['james',pick('师兄……我看见你了。从河对岸看见的。可我早就松开那根船篙了啊。','Brother… I can see you. From across the river. But I let go of that pole hours ago.')],
        ['leoni',pick('……高瑞拉，你试试。看能不能把手放下来。','…Gorilla, try something for me. See if you can put your hand down.')]
      ]
    }
  ];
};
