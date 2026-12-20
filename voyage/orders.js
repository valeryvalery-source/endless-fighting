window.VoyageChapters=window.VoyageChapters||{};

window.VoyageChapters.pan=()=>{
  const {pick}=I18n;
  return [
    {
      foe:'nikolaos',
      goal:pick('拦住米多士，摘开着火的油罐车','Hold off Mitos and uncouple the burning tankers'),
      before:[
        ['pan',pick('三年前，皇朝在洛克洛格先开了火。一列载满伤员的货车当晚就失踪了。',
          'The Dynasty fired first at Locklog three years ago. A train full of wounded vanished that night.')],
        ['pan',pick('白洞那边有了救生舱的信号。东方号出发前，咱们再看一遍道口的录像。',
          'A pod is calling from the White Hole. Before Vostok sails, let’s watch the crossing footage again.')],
        ['nikolaos',pick('我要把伤员送去海堤上的医院船。谁再按着我的扳手，我连他一块儿抬走！',
          'I need those wounded on my hospital ship. Hold that lever down and I’ll put you on a stretcher!')],
        ['pan',pick('看前头，油罐已经着了！先拦住他半分钟，等车底下的人把钩子摘了。',
          'The tankers up front are on fire! Give the man under the train half a minute to pull the pin.')]
      ],
      after:[
        ['nikolaos',pick('油罐滚进旧货场了。可我扳到底也没用，车头跟着烧了。再一眨眼，车厢全没了。',
          'The tankers rolled into the old yard. The engine burned with them. Then the cars vanished.')],
        ['pan',pick('李把最早那批名字写在烤摊账单背面。后来添到一千一百七十六人，还空着一个姓名。',
          'Lee started the list on a grill receipt. It grew to 1,176 people. One name is still blank.')],
        ['pan',pick('最后这位只有一串敲击声。去奇迹海沟，中继站的水听器兴许录全了。',
          'All we have for that last one is a tapping sound. The Miracle Trench relay may have the rest.')]
      ]
    },
    {
      foe:'leo',
      goal:pick('从里奥手里取回水听器的原始录音','Recover the original hydrophone tape from Leo'),
      before:[
        ['pan',pick('把中继站那段记录接进来。我想听听，第一枚导弹打中兵站以前，海沟里有什么动静。',
          'Patch in the relay tape. I want to hear the trench just before that first missile hit the depot.')],
        ['leo',pick('潘先生，请坐。您尽管听，原匣得跟我的潜艇走。有人还指着那东西保命。',
          'Sit down, Mr. Pan. Listen all you like. The original sails with me. A life depends on it.')],
        ['pan',pick('您给的副本从爆炸那一刻开始。我要听前头那两秒。劳驾把枪从匣子上挪开。',
          'Your copy starts at the blast. I need the two seconds before it. Move the gun off the case.')]
      ],
      after:[
        ['pan',pick('两短，一长，又是两短。北岸口音。这个水手在报船号，每句末尾他都说两遍。',
          'Two short taps, one long, two short. North Bank accent. A sailor repeating the end of his ship ID.')],
        ['leo',pick('您听得懂？白洞外缘那只救生舱里有我们的人。去问问通信兵，谁还在发报。',
          'You speak it? That pod on the White Hole Rim carries our people. Ask the signal crew who’s calling.')]
      ]
    },
    {
      foe:'river',
      goal:pick('逼瑞佛松开吊带，救出舱内通信兵','Get River to release the sling and free the crew'),
      before:[
        ['radio',pick('重力号外环撞上救生舱。质量环每转一周，舱尖就在外壳上多划开一寸。',
          'A pod is snagged on Gravity’s mass ring. Each turn cuts another inch into the hull.')],
        ['pan',pick('听见咳嗽了。瑞佛，放松吊带，我好把扩张器塞进舱门底下。',
          'I can hear coughing. Ease off the sling, River. I need room for the spreader under the hatch.')],
        ['river',pick('上回我一松手，整节车厢都掉了。这次你敢碰吊带，我就把你拎回驾驶室！',
          'Last time I lost my grip, a whole carriage went down. Touch that sling and I’ll haul you inside!')],
        ['pan',pick('缝里冒白气了！再往上提半尺，盖子就得掀飞。把他那只铁胳膊扳开！',
          'See that white mist? Another six inches and the lid comes off. Get his metal arm off the winch!')]
      ],
      after:[
        ['river',pick('舱盖连着救援机一块儿卸下来了。两名通信兵，还有个白头发的，都活着。',
          'We cut the hatch free with the rescue bot still on it. Two signalmen and a gray-haired man alive.')],
        ['pan',pick('通信兵听清了。那人说的是“上田”，开火车的上田。机器给听成了“上天显灵”。',
          'The crew heard him say Ueda, the train driver. The computer heard “a sign from heaven.”')],
        ['pan',pick('上田的抚恤金都发了，他还在边陲星开火车。去船骨街，看看还有谁活着。',
          'Ueda’s widow got a pension. He’s still driving trains on Frontier. Who else is on Keel Street?')]
      ]
    },
    {
      foe:'james',
      goal:pick('进船骨街小学，核对失踪孩子的名字','Check the lost children’s names at the school'),
      before:[
        ['pan',pick('四百多年前坠毁的宾夕法尼亚号，龙骨底下居然有座小学。高瑞拉，让我们进去。',
          'A school under the ribs of the Pennsylvania, four centuries after she crashed. Let us in, Gorilla.')],
        ['james',pick('上回有人拿着名册去找家长，挨家挨户收赎金。我答应过孩子们，守住这扇门。',
          'The last man with a class list went door to door collecting ransom. I promised to guard this door.')],
        ['pan',pick('放学铃一响，退货仓就要把旧学籍簿打成纸浆。你听，那台碎纸机已经转了！',
          'The returns depot pulps the old registers at the school bell. Hear that shredder warming up?')]
      ],
      after:[
        ['james',pick('我替你念，你只给家里报平安。这一栏是孩子们从前的名字，旁边是本地名。',
          'I’ll read them out. Tell the families they’re safe. Old names here, local names alongside.')],
        ['pan',pick('这孩子以前拿左手写字，老师还特地记了一笔。难怪他爸一听就认出来了。',
          'The teacher even noted this boy writes left-handed. That’s how his dad knew it was him.')],
        ['pan',pick('夹页里有张旧舱单。一台退货引擎转进了病房？走，去山腹海四号水闸。',
          'There’s a cargo slip inside. A returned engine was sent to a hospital ward? Set course for Sluice 4.')]
      ]
    },
    {
      foe:'tony',
      goal:pick('护住蓝色供氧阀，听清病人的姓名','Protect the oxygen valve and hear the patient’s name'),
      before:[
        ['pan',pick('病历贴在退货签上头，底下写着北岸三一七。博士，你口袋里那枚塞子干什么用的？',
          'The chart covers a return tag. North Bank 317. Doctor, what’s that plug in your pocket for?')],
        ['tony',pick('他在深水里长大，受不了这么多氧。把蓝管交给我，耽误一分钟你来签死亡证明。',
          'He grew up in deep water. Give me the blue line or you can sign his death certificate.')],
        ['pan',pick('那根管子是他唯一的气路。盯紧博士的电针，我下水把听诊片贴到罐壁上。',
          'That’s his only air supply. Watch the doctor’s needles while I dive down and fit the pickups.')]
      ],
      after:[
        ['pan',pick('船号对上了。被装进导弹引擎的水手叫涂谷。他头一句话是求咱们给他翻个身。',
          'The ID matches. The sailor in the missile engine is Tugu. He asked us to turn him over.')],
        ['pan',pick('找到了，一颗松掉的螺母硌了他三年。李，把他名字填上，最后那个空格。',
          'Found it. A loose nut under his back for three years. Lee, put his name in that last blank.')],
        ['radio',pick('门井即将对正。冷链列车上还有四百一十二名同样的乘客，急需供氧。',
          'Gate Shaft alignment imminent. Another 412 passengers aboard the refrigerated train need oxygen.')]
      ]
    },
    {
      foe:'lily',
      goal:pick('守住门井触头，给冷链车留出通路','Defend the contacts so the cold train can cross'),
      before:[
        ['lily',pick('军列跟在冷链车后头。第二列车冲进来，先撞的就是病房。我要射断军用线的接头。',
          'The troop train behind it will hit the ward. Let me shoot out the military connection.')],
        ['pan',pick('莉莉，这两个触头管的是整座门。伤了哪一个，车上四百一十二个人今晚都出不来！',
          'Lily, those contacts control the whole gate! Hit either one and all 412 people stay trapped.')],
        ['lily',pick('那你把西盘转向海面的消息给我听一遍。对面到现在连一声回话都没有！',
          'Then let me hear them confirm the west turntable’s facing the sea. We haven’t heard a word!')],
        ['pan',pick('还有十二秒，护套就合拢了。挡住她的箭，咱们给那头的扳道工一次机会。',
          'Twelve seconds until the contacts lock. Keep those arrows off them. Give the switch crew a chance.')]
      ],
      after:[
        ['radio',pick('西盘已转向海面。军列横停，返乡客车驶出，冷链列车全部进站。',
          'West turntable facing the sea. Troop train blocked. Homebound coaches clear. Cold train safely in.')],
        ['lily',pick('剪腕带的时候小心点儿。第一车多了个孩子，还没满月，手腕跟我拇指一样细。',
          'Careful with the tags. There’s a baby in the first car. His wrist’s as thin as my thumb.')],
        ['pan',pick('把退货签留好。北渡口的禾婶捎来一卷胶片，碑原那台押运机也挂着这种签。',
          'Keep the tags. Aunt He sent film from the North Ferry. The escort on the plain wears the same tag.')]
      ]
    },
    {
      foe:'x',
      goal:pick('拦住越线押运机，保住石库和九口井','Stop the escort at the stones and save the wells'),
      before:[
        ['he',pick('我们十九户人家轮流守碑。石库里的匣子一挪，下游九口井的水可就没人敢喝了。',
          'Nineteen households take turns guarding the stones. Move that box and nine wells may go bad.')],
        ['pan',pick('山姆认出机身上的旧仓签了。把胶片往回倒一点，看看它什么时候拔的剑。',
          'Samplè knows that warehouse tag. Roll the film back a little. When did the escort draw its sword?')],
        ['radio',pick('伞柄胶片复演。皇朝军械署提货联生效，押运机已越过白石线，正向石库前进。',
          'Film replay. Dynasty Ordnance pickup authorized. Escort past the stones, bound for the vault.')],
        ['he',pick('看月亮，月影一重，它就要把上一剑再劈一遍。趁它抬手，往河滩上推！',
          'When the moon doubles, it repeats its last cut. Push it back as it lifts the blade!')]
      ],
      after:[
        ['he',pick('那年我们卸了它两条腿。宾夕法尼亚号从旧地带来的远古列夫金芯片，还在石库里。',
          'We took its legs off. The ancient Levkin chip Pennsylvania brought from Old Earth is still here.')],
        ['x',pick('我记得给末节车厢的老人搬过椅子。可我怎么都想不起过了北渡口，自己去见了谁。',
          'I remember hauling chairs for the elderly. Who I met beyond the North Ferry, I can’t remember.')],
        ['pan',pick('泡开涂谷的退货签，底下是山姆叔叔军火联合会的运单。王汝拿家属交的赎金付了账。',
          'Under Tugu’s tag is an Uncle Sam Arms waybill. Wang Ru paid with the families’ ransom money.')],
        ['x',pick('这张提货联背面是我的笔迹。“别跟王汝去第二次。”潘，我头一回跟他去了哪儿？',
          'My writing. “Don’t go with Wang Ru a second time.” Pan, where did he take me the first time?')]
      ]
    }
  ];
};

window.VoyageChapters.zoe=()=>{
  const {pick}=I18n;
  return [
    {
      foe:'nikolaos',
      goal:pick('守住东道岔，查清理赔员何时到场','Hold the east switch and date the insurance claim'),
      before:[
        ['zoe',pick('三年前在洛克洛格，是我们皇朝先开的火。军报却说，先动手的是联合体。',
          'Our Dynasty fired first at Locklog three years ago. The army bulletin blamed the Federation.')],
        ['zoe',pick('如今白洞传回了救生舱信号。帝王引擎要去找我表哥 X，也要查查皇朝给谁付了运费。',
          'Now a pod is calling from the White Hole. We’re going to find my cousin X and trace a freight payment.')],
        ['radio',pick('中立环线现场录音。油罐车起火，摘钩以前，任何人不得扳动东道岔。',
          'Neutral Line recording. Tankers ablaze. Keep clear of the east switch until they’re uncoupled.')],
        ['nikolaos',pick('把那张理赔单拿远点！车上的人还有气。谁挡着我扳道，我就先放倒谁。',
          'Get that claim form out of here! They’re still breathing. Stand in my way and I’ll put you down.')]
      ],
      after:[
        ['nikolaos',pick('油罐摘开了。那位理赔员比你们都早，货车还没起火，他就站在这儿念案号。',
          'Tankers clear. That adjuster beat you all here. I heard the claim number before the fire.')],
        ['zoe',pick('保险公司说两座钟差了两秒。去阿特拉斯大学射箭场，借特拉老师的相机一用。',
          'The insurer blames a two-second error. Let’s borrow Professor Trah’s camera at the Atlas range.')]
      ]
    },
    {
      foe:'lily',
      goal:pick('让两座计时器拍到同一支回弹箭','Time one ricochet on both clocks'),
      before:[
        ['zoe',pick('莉莉，借你的钝箭过两道光栅。只要拍到它从侧板弹回来，两边就有了同一个准头。',
          'Lily, put a blunt arrow through both sensors. If we film the rebound, we can compare the clocks.')],
        ['lily',pick('你们律师上回拿走底片，只洗了最后两张。你要拿走相机，先得过我这一关。',
          'Your lawyers only printed the last two frames of our film. Try taking this camera from me.')],
        ['zoe',pick('好，咱俩各守一头。你拦我的时候别朝镜头射，那台相机比我这双手套还贵。',
          'One end each, then. As you try to stop me, mind the lens. That camera costs more than my gloves.')]
      ],
      after:[
        ['lily',pick('海沟的钟确实快两秒。可同一根走纸轴上，皇朝的来弹在前，联合体的拦截在后。',
          'The trench clock runs two seconds fast. Same paper roll, your missile before the intercept.')],
        ['zoe',pick('校正了还早。兵站挨炸以前，整条货线已经上了保险。保单背面还有一份通行合同。',
          'Still early. The freight line was insured before the strike. There’s a transit contract on the back.')],
        ['radio',pick('重力号在白洞外缘发现皇朝救生舱。随行通信兵持有通行合同副本。',
          'Gravity has located a Dynasty pod at the White Hole Rim. Its signal crew carry a contract copy.')]
      ]
    },
    {
      foe:'lee',
      goal:pick('保住救生舱，取回通行合同副本','Save the escape pod and get the transit contract'),
      before:[
        ['lee',pick('救生舱在刮质量环。还有五分钟就要封舱了，我得把它推开，保住船上这八个人。',
          'The pod’s scraping our mass ring. Five minutes to lockdown. I’ll push it clear to save our crew.')],
        ['zoe',pick('李上校，先把推进器关了。舱壁上有人敲了两短一长，最后一下我听得很清楚。',
          'Kill the thruster, Colonel Lee. Somebody tapped twice and held the third beat. I heard it clearly.')],
        ['lee',pick('我教过新兵这招。想让我松开开关，就把我的手连同护腕一块儿扳过去。',
          'I teach this one to recruits. Want my hand off the switch? Turn the whole wrist guard with it.')]
      ],
      after:[
        ['lee',pick('好，手腕还能动。救出三个活人，其中两个是通信兵，怀里抱着一只防水袋。',
          'Good. My wrist still works. Three survivors, including two signalmen clutching a waterproof pouch.')],
        ['zoe',pick('第十一页后面直接是十三页。去失落方舟的船骨街，承运人得留一份签收底单。',
          'It jumps from page eleven to thirteen. The carrier should have a signed receipt on Keel Street.')]
      ]
    },
    {
      foe:'sample',
      goal:pick('抢在化浆前取出旧线第一张底单','Save the old line’s first receipt before pulping'),
      before:[
        ['sample',pick('先把手套摘了再开抽屉！认出皇朝的印，那台收件机就会把整柜存根送去化浆。',
          'Take those gloves off! One glimpse of a Dynasty seal and the depot machine pulps every receipt.')],
        ['zoe',pick('抽屉要合上了。你把钢尺往左挪半寸，我用手套吸住里头那块铁。',
          'The drawer’s closing. Shift your ruler half an inch and I’ll hold the iron plate with my gloves.')],
        ['sample',pick('这机器连打架都是照我学的。要拿名册冒险，你先试试能不能躲过我这把尺。',
          'That machine even fights like me. Before you gamble with those names, let’s see you dodge my ruler.')]
      ],
      after:[
        ['sample',pick('真让你接住了。看，宾夕法尼亚号第七农具舱。第一批货是送去河谷修井的工具。',
          'You caught it. Farm Hold Seven, Pennsylvania. First shipment was tools to fix wells in the valley.')],
        ['zoe',pick('谁把这条旧线改成了军用？签收印还很新。山脉重工的调度车间刚用过它。',
          'Who gave the army this line? That seal just turned up in Dispatch at Mountain Works.')]
      ]
    },
    {
      foe:'yang',
      goal:pick('保住病房顶网，截下越权签收的手套','Save the roof net and seize the signing glove'),
      before:[
        ['yang',pick('谁碰调度台，我就剪谁的手套。重载线一开，三号库的顶网会连着病房一起卷走。',
          'Touch it and I’ll cut your gloves off. Starting the heavy line will tear the ward roof away.')],
        ['zoe',pick('那只签收手套还按在台上。托尼博士盗用了我的权限，他要把两条道都改成进站！',
          'The glove is still on the reader. Dr. Tony used my clearance. He’s setting both tracks to inbound!')],
        ['yang',pick('等我把最后一根绳拖到货场去。上头还有人。你再往前一步，剪子可不认你。',
          'Wait till I get the last rope across the yard. People are still up there. One more step and I cut.')]
      ],
      after:[
        ['yang',pick('最后一位老太太下来了，连她的西红柿也在。你找的那页纸夹在手套里。',
          'Last lady down, tomatoes and all. The page you wanted was tucked inside the glove.')],
        ['zoe',pick('第十二页。冷链车先进，筑港营随后。签下十二年冷链运费合同的那个人就是我。',
          'Page twelve. Refrigerated train first, port battalion second. I signed for twelve years of freight.')],
        ['zoe',pick('接洛克洛格西转车盘。趁里奥还没接上军列，把盘面向海转九十度。',
          'Get me Locklog’s west turntable. Turn it ninety degrees seaward before Leo connects the army line.')]
      ]
    },
    {
      foe:'pan',
      goal:pick('守住末六节客车，截断军列接轨','Save the last six coaches and block the troop train'),
      before:[
        ['radio',pick('西转车盘正在回转。末六节返乡客车仍在盘上，里奥命令司机立即摘钩。',
          'West turntable reversing. Six coaches still aboard. Leo orders the driver to uncouple them.')],
        ['pan',pick('我把急停闸扣上了。你们皇朝那位摄政王说只剩九十三个人，他数的可是椅子！',
          'I’ve set the emergency brake. Your regent says there are only 93 people left. He counted the seats!')],
        ['zoe',pick('这头一锁死，军列就对准病房。潘，把闸柄给我，那头有人接住手轮了！',
          'Lock it here and the army train points at the ward. Give me the lever. Someone’s got the wheel.')],
        ['pan',pick('要是那头的人手一滑，这六节车就得下海。你想松闸，先把我从闸柄上挪开。',
          'One slip and all six coaches go into the sea. You’ll have to get me off this brake first.')]
      ],
      after:[
        ['radio',pick('最后一轮已过白线。军列横停在修车铺门前，冷链车进站，返乡客车全数通过。',
          'Last wheel past the line. Troop train across the repair shop. Cold train in. All coaches through.')],
        ['zoe',pick('里奥的包里有份排班表。厂子连地基都没挖，早班几点吃饭倒是写得明明白白。',
          'Leo had a shift roster. They haven’t dug the foundations and he’s already set the breakfast break.')],
        ['zoe',pick('北渡口捎回的伞柄里藏着一卷胶片。碑原那台押运机的提货联，跟排班表同号。',
          'Film from the ferry shows an escort unit. Its pickup slip matches the roster ID.')]
      ]
    },
    {
      foe:'x',
      goal:pick('挡住押运机，查明军械署要提什么货','Stop the escort and identify the Ordnance shipment'),
      before:[
        ['he',pick('这段是你哥一年前拍的。他说只借四分钟。我问他，照你的钟算，还是我的？',
          'Your cousin filmed this a year ago. He wanted four minutes. I asked him, by your clock or mine?')],
        ['zoe',pick('禾婶，停一下。收货单上是皇朝军械署的印。怎么连我表哥签字时蹭的墨点都有？',
          'Pause it, Aunt He. Dynasty Ordnance. Even the ink blot on my cousin’s signature is there.')],
        ['radio',pick('胶片复演继续。押运机已切断遥控，正在越过白石线。石库前还有两个孩子。',
          'Film resumes. Remote control lost. The escort is crossing the White Stone Line. Two children ahead.')],
        ['he',pick('先拦住它！贴着碑走，月亮一变成两个，它就照原样再砍一剑。',
          'Stop it! Keep close to the stones. When the moon doubles, it repeats the same stroke.')]
      ],
      after:[
        ['he',pick('你哥空着手走的。宾夕法尼亚号从旧地带来的远古列夫金芯片，至今由我们十九户守着。',
          'He left empty-handed. We guard the ancient Levkin chip Pennsylvania brought from Old Earth.')],
        ['x',pick('佐伊，我记得你在门那边喊我。可北渡口往后，我连自己跟谁一起走的都想不起来。',
          'Zoe, I remember you calling across the gate. Past the ferry, I can’t recall who was with me.')],
        ['zoe',pick('军械署只订了四分钟的泊位。王汝拿赎金垫了运费，山姆叔叔军火联合会负责回收。',
          'Ordnance booked four minutes. Wang Ru used ransom money. Uncle Sam Arms handles salvage.')],
        ['zoe',pick('哥，斯佳丽刚把同一天的伙食账发过来。谁给整支舰队订了七个月的面包？',
          'Scarlett sent the galley accounts for that day. Who ordered seven months of bread for the fleet?')]
      ]
    }
  ];
};
