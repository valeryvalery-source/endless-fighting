// The captain stays on comms even if a different crew member takes the field.
// At the White Stone Line, the opponent is the escort in the recovered footage.
window.VoyageChapters=window.VoyageChapters||{};

window.VoyageChapters.lily=()=>{
  const {pick}=I18n;
  return [
    {
      foe:'lee',
      goal:pick('留出空线，隔开油罐车和伤员','Clear a siding to separate fuel from the wounded'),
      before:[
        ['lily',pick('三年前，皇朝在洛克洛格先开了火。那晚失联的渡船，还有人活着。','Three years ago the Dynasty fired first at Locklog. Someone on the missing ferry survived.')],
        ['lily',pick('逆潮号今天就去接他。先听听那晚的录音，当时李还是上尉，正跟船医抢道岔。','Riptide is going to get him. Listen to Captain Lee and our medic fighting over the switch.')],
        ['lee',pick('米多士，松手！你把车扳向医院船，前头那几罐着了火的油也跟着去！','Let go, Mitos! Send that train to the hospital ship and the burning tankers go with it!')],
        ['lily',pick('李，你的人把担架摆上岔线了！先让我们过去抬人，给油罐车留条空线。','Lee, your men put stretchers on the siding! Let us through to clear it for the tankers.')],
      ],
      after:[
        ['lee',pick('车钩摘了，油罐进了旧货场。你们船医在道口捡到半张检疫单，给你留着呢。','Tankers clear. Your medic found half a quarantine form at the crossing. He saved it for you.')],
        ['lily',pick('北岸三一七。姓名栏叫人撕了。去奇迹海沟，中继站录下过这个号码。','North Bank 317. Someone tore off the names. The Miracle Trench relay picked up that number.')],
      ],
    },
    {
      foe:'leo',
      goal:pick('夺回中继站的原始求救录音','Recover the original distress call from the relay'),
      before:[
        ['leo',pick('莉莉小姐，请坐。你姨父已经交出了钥匙。等我封好记录匣，他就能回家。','Have a seat, Lily. Your uncle gave me the key. He can go home once I seal the recorder.')],
        ['lily',pick('我们家那锅胡椒汤，您还记得吧？我妈说，上回就不该等您把话说完。','Remember that pepper soup? Mum says she should’ve thrown it before you finished talking.')],
        ['leo',pick('封条湿了，贴不住。好在我的枪还能用。请把手从记录匣上拿开。','The seal won’t stick in this damp. Luckily my gun still works. Hands off the recorder.')],
      ],
      after:[
        ['lily',pick('把录音往前倒。听见没？每报一遍船号，左鳃就响两下。我认得这水手！','Rewind it. Two clicks of his left gill after every call sign. I know that ferryman!')],
        ['lily',pick('他们把求救声标成了敌情。去上城列欧尼的店，咱们把那两只箱子一起开了。','They logged his SOS as a threat. Meet at Leoni’s in Uptown. We’re opening both crates.')],
      ],
    },
    {
      foe:'sample',
      goal:pick('保住两只箱子，查清活人的签收方','Secure both crates and trace the human cargo'),
      before:[
        ['sample',pick('莉莉，我领的箱子里是引擎检验条，他那箱装的却是检疫簿。你到底托了谁？','Lily, I got engine test strips. He got a quarantine ledger. Which of us did you hire?')],
        ['lily',pick('两张委托书都是我签的。你跑一条路，列欧尼跑另一条，免得半路给人一锅端。','I signed both. I sent you and Leoni by separate routes so nobody could grab both crates.')],
        ['sample',pick('检验条是从山姆叔叔的退货仓拿的。仓里认得我的工号，谁碰原件我跟谁急。','Uncle Sam’s returns depot has my staff ID on those strips. Touch the originals and we fight.')],
        ['lily',pick('退货车已经停在后门了。山姆，收起尺子！今天我得把这两张纸对着灯看。','The returns van’s at the back door. Put the ruler down, Samplè! I need those pages now.')],
      ],
      after:[
        ['sample',pick('两张纸透着光一叠，出厂号正对着水手的工号。签收方是皇朝军械署。','Hold them to the light. Engine serials match crew IDs. Dynasty Ordnance took delivery.')],
        ['lily',pick('炭粉把压痕擦出来了。北岸三一七，涂谷。他有两个孩子，我还教过他们游泳。','Charcoal picked up the writing. North Bank 317, Tugu. I taught his two kids to swim.')],
        ['lily',pick('检疫簿缺了最后一页。白洞外缘有个救生舱，里头的通信兵说他带着那页纸。','The last page is gone. A signalman in a pod on the White Hole Rim says he has it.')],
      ],
    },
    {
      foe:'river',
      goal:pick('救下舱里的证人，取回名册末页','Save the witness and recover the last page'),
      before:[
        ['river',pick('救生舱卡住了！我套好吊带了，先把舱盖上那台作业机扯下去，能轻一半。','The pod’s jammed! My sling’s ready. Pull that rig off the hatch and we halve the load.')],
        ['lily',pick('瑞佛，快松吊索！它一抬手就漏气，舱里那个人已经咳得快说不出话了。','River, slacken the cable! The hatch leaks when that arm lifts. Our witness can barely talk.')],
        ['river',pick('再转半圈，吊索就会卷进质量环。谁要是敢动绞盘，我只好把他也按住。','Half a turn and the mass ring eats my cable. Touch that winch and I’ll pin you down too.')],
      ],
      after:[
        ['river',pick('连盖子一起切下来了。三个活人。那个通信兵直拽我袖口，像是要借把剪刀。','We cut the whole hatch free. Three alive. The signalman keeps asking for scissors.')],
        ['lily',pick('名册末页缝在他衣领里！涂谷转去山腹海四号水闸了。逆潮号，备好海水。','He sewed that page into his collar! Tugu’s at Sluice No. 4, Cavern Sea. Prepare seawater.')],
      ],
    },
    {
      foe:'tony',
      goal:pick('守住蓝阀，阻止博士抽空病房','Guard the blue valve and stop the ward draining'),
      before:[
        ['tony',pick('你养过珊瑚，该知道深水里的东西怕什么。把蓝阀交给我，我得换掉这缸水。','You keep coral. You know what deep-sea life needs. Give me the blue valve. I’ll drain it.')],
        ['lily',pick('进水管都没接，你拿什么换？涂谷，听见我就动动左鳃。慢点，我等你。','The inlet’s disconnected. Refill it how? Tugu, move your left gill if you hear me. I’ll wait.')],
        ['tony',pick('你听到的是泵响。再不让开，我这两根电针就只能往你身上扎了。','That sound is the pump. Unless you step aside, both these needles are going into you.')],
      ],
      after:[
        ['lily',pick('听清了。他说要亲自作证，先给他一盆水。博士，泵还知道管人要水呢？','He wants to testify. First he needs a basin of water. Doctor, does your pump get thirsty?')],
        ['lily',pick('家里交完赎金，第二天他就被转卖了。快去门井，那边又送来一整列冷链车！','Sold again one day after his family paid. To the gate! There’s a whole train of captives.')],
      ],
    },
    {
      foe:'yang',
      goal:pick('护住铜触头，让冷链车进站','Protect the contacts and admit the cold train'),
      before:[
        ['yang',pick('你刚才还说要射断触头！井下有六百四十七个病人，军列冲进来，他们往哪儿跑？','You were about to shoot the contacts! If a troop train follows, where do 647 patients go?')],
        ['lily',pick('潘给我看了海军的销毁单。门一关，车上四百一十二个人都得死。这箭我射不下去。','Pan showed me the navy’s disposal order. If it stays shut, 412 die. I can’t take that shot.')],
        ['yang',pick('我得给病房多争点时间。护套一合，谁也关不了门。让开，我要剪断引线！','The ward needs time. Once the contacts seal, nobody can shut the gate. Let me cut the wire!')],
        ['lily',pick('羊士元，把剪子给我！车里有人在敲管子，跟三年前涂谷求救的声音一模一样。','Yang, give me those shears! They’re tapping the pipes, just like Tugu did three years ago.')],
      ],
      after:[
        ['radio',pick('西盘已转向海面。军列横停，返乡客车出站，冷链车全列进站。','West turntable seaward. Troop train held crosswise. Homebound train out. Cold train in.')],
        ['lily',pick('给我一条没印编号的腕带。车上刚添了个孩子，留地方让他妈妈写名字。','A blank wristband, please. A baby was born on the train. Leave room for Mum to write a name.')],
        ['lily',pick('禾婶从碑原捎来一卷胶片。白石线旁那台押运机，也把两个孩子编进了货单。','Aunt He sent film from the stelae. At the White Stone Line, two children are down as cargo.')],
      ],
    },
    {
      foe:'x',
      goal:pick('拦住押运机，护送姐弟退出白石线','Stop the escort and get both children to safety'),
      before:[
        ['he',pick('看伞柄里那卷胶片。姐姐回去找弟弟的鞋，押运机就跟在他们后头。','Watch the film from the umbrella handle. She went back for her brother’s shoe. It followed.')],
        ['radio',pick('押运机已接单。接收无主资产。请清空白石线至石库之间的通道。','Escort order accepted. Collect unclaimed assets. Clear the path to the stone vault.')],
        ['lily',pick('又是这句！涂谷的退货签上也这么写。把机器拦在白石线外，给姐弟俩让条路！','Those words were on Tugu’s return tag! Hold that thing outside the line. Let the kids out!')],
      ],
      after:[
        ['he',pick('姐弟俩都平安。旧地出土的列夫金芯片是宾夕法尼亚号带来的，还在我们十九户守的库里。','Both safe. Our 19 families guard the ancient Levkin chip Pennsylvania brought from Old Earth.')],
        ['lily',pick('山姆叔叔军火联合会派的机器，王汝拿赎金垫付运费。收货的又是皇朝军械署。','Uncle Sam Arms sent it. Wang Ru paid freight with ransom money. Dynasty Ordnance again.')],
        ['x',pick('我记得这孩子左耳怕痒，怎么想不起他叫什么？我什么时候签字让他们提货的？','I know his left ear’s ticklish. Why can’t I recall his name? When did I sign that release?')],
        ['lily',pick('禾婶去打了一桶水。她回来时，男孩已经穿不下昨天的鞋了。那边到底过了多久？','Aunt He drew one pail. By then he’d outgrown yesterday’s shoes. How long was he over there?')],
      ],
    },
  ];
};

window.VoyageChapters.leoni=()=>{
  const {pick}=I18n;
  return [
    {
      foe:'nikolaos',
      goal:pick('拦住着火的油罐，给伤员让路','Keep the burning tankers clear of the wounded'),
      before:[
        ['leoni',pick('三年前皇朝在洛克洛格先开的火。打那晚起，就有人来我店里借钱赎亲人。','Three years ago the Dynasty fired first at Locklog. Then families came to borrow ransom money.')],
        ['leoni',pick('三家借钱赎的竟是同一个人。我把店盘给了伙计，开引灯号去找收钱的。','Three families borrowed for the same man. My cook has the shop. Lamplighter’s after whoever took it.')],
        ['nikolaos',pick('还记得那晚的录音吗？“把伤员车扳向医院船！谁挡着扳杆，我就揍谁。”','Remember me on that tape? “Send the wounded to my ship! I’ll hit anyone blocking the switch.”')],
        ['leoni',pick('记得。你要把烧着的油罐一起送过去。挡你的人里，好几个后来都没回家。','I remember. You’d have sent the burning tankers too. Some who stopped you never came home.')],
      ],
      after:[
        ['nikolaos',pick('车钩摘开，担架才过去。有个伤员攥着两份饭钱，说弟弟明天获释，给他留一份。','Once we uncoupled, a man paid for two meals. “Save one for my brother. He gets out tomorrow.”')],
        ['leoni',pick('那份饭我热了三回，他弟弟没来。回上城，赎俘收据我一直压在收银机底下。','I reheated it three times. No brother. Back to Uptown. I kept the slips under the till.')],
      ],
    },
    {
      foe:'sample',
      goal:pick('保住委托箱，核对三张赎俘收据','Keep the crate and compare three ransom receipts'),
      before:[
        ['sample',pick('列欧尼，把莉莉托运的箱子放下。我的委托书有她的签名，你那张哪儿来的？','Leoni, put Lily’s crate down. My order has her signature. Where did you get yours?')],
        ['leoni',pick('她坐在六号桌签的，顺手点了半只烧鸡。你先看看你那箱，封口谁动过？','She signed at table six and ordered half a chicken. Look at your crate. Who broke the seal?')],
        ['sample',pick('别想岔开话题。箱子你要敢拿进后厨，我就拿你当拖把，把店里擦一圈！','Don’t change the subject. Take that crate into the kitchen and I’ll mop the floor with you!')],
      ],
      after:[
        ['sample',pick('两张委托书都是真的。咦，你那三张赎金收据，背面怎么都盖了同一朵红花？','Both orders are real. Hang on. Why do all three ransom receipts have that red flower?')],
        ['leoni',pick('红花底下压着药品批号。白洞外缘刚报了同一批药，在重力号挂住的救生舱里。','There’s a drug lot under the flower. Same lot in a pod caught on Gravity at the White Hole.')],
      ],
    },
    {
      foe:'zoe',
      goal:pick('把救生舱从重力号的质量环上卸下来','Free the escape pod from Gravity’s mass ring'),
      before:[
        ['zoe',pick('舱尖快把重力号划穿了。我要开引力场把舱推开，检修队立刻撤离！','The pod’s cutting through Gravity. I’ll push it free with the gravity field. Clear the ring!')],
        ['leoni',pick('一推，压住舱盖的作业机就得松手。你听，里头有人拿药瓶敲舱壁。','Push and the rig holding that hatch shut lets go. Hear the tapping? A medicine bottle.')],
        ['zoe',pick('我不能把整条船押在一个瓶子上。离开控制台，要不我连你一块儿推走！','I can’t bet the whole ship on a bottle. Step away from the controls or I’ll move you too!')],
      ],
      after:[
        ['zoe',pick('舱和环分开了，作业机还压着舱盖。三个活人。刚才敲瓶子的是个通信兵。','Pod clear, rig still sealing the hatch. Three alive. A signalman was tapping that bottle.')],
        ['leoni',pick('药箱角上那朵红花缺了片瓣，跟收据一模一样。发货处在弗雷曼森林栈桥。','Same missing petal on the red flower. The medicine came from the Freeman Forest trestle.')],
      ],
    },
    {
      foe:'river',
      goal:pick('扳开三辆矿车，保住栈桥下的客车','Divert three mine carts away from the coaches'),
      before:[
        ['river',pick('三辆矿车溜坡了！我要把岔轨锁死，免得它们翻下去。你的人离扳杆远点！','Three runaway carts! I’m locking the switch so they don’t go over. Keep clear of the lever!')],
        ['leoni',pick('直走就撞客车。高瑞拉还在底下托着钢梁！扳开车钩，让它们分头走避险线。','Straight ahead are the coaches. Gorilla’s holding up the beam! Send each cart down the escape track.')],
        ['river',pick('你从桥上看不见，避险线尽头有人！最后一个工人没上来，谁也别扳。','You can’t see the crew down there! Nobody throws that switch till the last worker’s clear.')],
        ['leoni',pick('缆车已经下去接他们了。我盯着工头那顶黄帽子呢。松手，第三辆车上桥了！','The cable car’s getting them. I can see the foreman’s yellow hat. Let go! Cart three’s here.')],
      ],
      after:[
        ['river',pick('三辆都离了主线。最后那辆摔进了山谷，保单却挂在我吊钩上。你认识投保人？','All three clear. The last went over. Its policy caught on my hook. Know who insured it?')],
        ['leoni',pick('猩红教廷赎俘处。拿赎金给矿车买保险？去山脉重工，保单上还缺个签收印。','Scarlet Church. Ransom money buys freight insurance? Mountain Works still owes us a stamp.')],
      ],
    },
    {
      foe:'tony',
      goal:pick('夺下签收卡，查出军列担保人','Seize the card and identify the train’s guarantor'),
      before:[
        ['leoni',pick('博士，您接收条鱼，还得在调度车间按手印？劳驾把掌心底下那张卡翻过来。','Doctor, since when do you sign for fish in Dispatch? Turn over that card under your palm.')],
        ['tony',pick('军列已经签收了。你抢走这张卡也撤不了单，只会耽误我去领车。','I signed for the troop train. Steal my card and all you’ll do is delay me picking it up.')],
        ['leoni',pick('那就耽误您一会儿。背面有担保人的全名，三户人家都等着我念给他们听。','Then I’ll delay you. The guarantor signed the back. Three families want to hear that name.')],
      ],
      after:[
        ['leoni',pick('王汝。上午收了那三笔赎金，下午就替皇朝垫了运费。一笔都没用来赎人。','Wang Ru. Three ransoms in the morning, Dynasty freight paid that afternoon. No releases.')],
        ['tony',pick('找我讨什么账？接车的是里奥。他在洛克洛格西转车盘，手里还有把钥匙。','Why come to me? Leo’s meeting the train. He has the key to Locklog’s west turntable.')],
      ],
    },
    {
      foe:'leo',
      goal:pick('守住西盘，让最后六节客车过线','Hold the turntable for the last six coaches'),
      before:[
        ['leo',pick('前面几百人已经到家了。把最后六节摘掉，我的筑港营就还赶得上过门。','Hundreds are home already. Cut the last six cars loose and my port battalion can still cross.')],
        ['leoni',pick('您算过那六节车上有多少张嘴吗？我数了九十多，里头有个欠我三年饭钱的。','Count the mouths in those cars. Over ninety. One fellow’s three years late for supper.')],
        ['leo',pick('老板开个价吧。门还剩四分钟。你要拿走我的手轮，总得先过我这一关。','Name your price. Four minutes left. If you want the wheel, you’ll have to get past me.')],
      ],
      after:[
        ['radio',pick('军列已横停。冷链车进站，返乡客车末轮过线。最后六节的乘客可以下车了。','Troop train held crosswise. Cold train in. Last wheel clear. The final six cars can unload.')],
        ['leoni',pick('他来吃那份饭了。哥哥刚给他添上汤，赎俘处又把下期账单塞进了门缝。','He came for supper. His brother poured the soup. The next ransom bill slid under the door.')],
        ['leoni',pick('账单背面的货号，禾婶在碑原见过。她把一卷藏在伞柄里的胶片捎来了。','Aunt He knows the freight number on the back. She sent us film hidden in an umbrella handle.')],
      ],
    },
    {
      foe:'x',
      goal:pick('拦住押运机，拓下收货单上的两枚印','Stop the escort and copy both seals on the slip'),
      before:[
        ['he',pick('这是去年拍的。押运机一翻开胸口那块三孔盖板，就有张红单子掉出来。','This was last year. Watch the three-hole plate on its chest. There’s a red slip inside.')],
        ['radio',pick('押运委托已生效。收货人，皇朝军械署。请守库人交出木匣，限时四分钟。','Escort contract active. Consignee, Dynasty Ordnance. Surrender the case within four minutes.')],
        ['leoni',pick('别让它过白石线！把红单压平，我带了厨房的细炭粉，两枚印都能拓下来。','Keep it behind the white stones! Flatten the slip. My kitchen charcoal will pick up both seals.')],
      ],
      after:[
        ['leoni',pick('王汝的教廷担保印挨着军械署的收货印。承运人是山姆叔叔军火联合会。','Wang Ru’s Church guarantee beside the Ordnance seal. Carrier, Uncle Sam Arms Consortium.')],
        ['he',pick('宾夕法尼亚号从旧地带来的列夫金芯片，几百年都归我们守。谁拿张单子来也不算数。','We guard the ancient Levkin chip Pennsylvania brought from Old Earth. A slip won’t buy it.')],
        ['x',pick('准许提货那一栏，是我的签名。可渡口往北的事，我一点都记不起来了。','That’s my signature authorizing release. I can’t remember a thing north of the ferry.')],
        ['leoni',pick('我托人去赎我自己。王汝今天回了价，还问我要不要分期。谁把我也卖了？','I had a friend ask for my ransom. Wang Ru quoted me instalments. Who sold me?')],
      ],
    },
  ];
};
