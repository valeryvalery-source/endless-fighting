window.VoyageChapters=window.VoyageChapters||{};

window.VoyageChapters.seer=()=>{
  const {pick}=I18n;
  return [
    {
      foe:'nikolaos',
      title:pick('第二个指节','The Second Knuckle'),
      retry:pick('只盯着枪看，忘了我的膝盖？','Eyes on the gun. Forgot about my knee?'),
      goal:pick('守住扳杆，掩护车下的摘钩人','Hold the switch until the coupler is free'),
      before:[
        ['switchman',pick('我是洛克洛格东道岔的值班员。教授，您跑了三十六趟家属会，我知道您想从我脑子里看见谁。','I worked the east switch at Locklog. Thirty-six family meetings, Professor. I know whose face you hope to see in my head.')],
        ['seer',pick('我那学生叫 X。三年前，和你眼前那列车一起失踪的。你要是还在做噩梦，咱们就再等等。','My student, X. Gone three years now, just like that train you saw. If you’re still losing sleep, this can wait.')],
        ['switchman',pick('今晚我想睡个好觉。您看吧。万一我在里头喊不出声呢？','I’d like to get some sleep tonight. Go ahead. But what if I can’t speak in there?')],
        ['seer',pick('拿拇指掐住食指第二节。无论我看见了什么，到这儿就停。这规矩是 X 在阿特拉斯大学念书时定的。','Press your thumb to the middle joint of your index finger. Whatever I see, I stop. X made that rule as a student at Atlas.')],
        ['scene',pick('三年前。炮火把海面照得雪亮。值班员低头，看见一把手枪抵在自己握扳杆的手上。','Three years ago. Gunfire turns the sea white. The switchman looks down. A pistol rests on his knuckles.'),'memory'],
        ['nikolaos',pick('看着我！伤员车走西线，上堤就有医院船。我缝到一半的病人都在上面，扳过去！','Eyes on me! The west track goes to the hospital ship on the seawall. Half my patients are still open on that train. Throw it!')],
        ['switchman',pick('车尾的油罐着了！那几个小伙子钻下去摘钩了，连我徒弟也在底下！','The tankers on the tail are burning! Those lads are under there working the coupler. My apprentice is with them!')],
        ['nikolaos',pick('等它炸了，你徒弟能活？我数到三，叫他们往两条轨中间趴。','Think he’ll live if it blows? On three, tell them to lie flat between the rails.')],
        ['switchman',pick('米多士，你看清楚，我脚底下是道岔！这里的轨是会动的！','Mitos, look at my feet! This is a switch. The rails MOVE!')],
        ['scene',pick('枪口偏了半寸。值班员双手扣死了米多士的手腕。','The muzzle wavers half an inch. Both of the switchman’s hands clamp down on Mitos’s wrist.')],
        ['nikolaos',pick('好啊，记得我教的夺枪术。那你也该记得，我这条腿还没出呢！','Good. You remember the disarm I taught you. Remember what I do with my knee?')]
      ],
      after:[
        ['nikolaos',pick('摘下来了！油罐进了旧货场。把手伸过来……刚才那一下，我给你接回去。','He got it loose! Tanker’s in the old yard. Give me that hand. I’ll put the joint back in.')],
        ['switchman',pick('桥上有人！三十七把剑，一齐往车头扎下来了！','Someone’s on the bridge! Thirty-seven swords coming down on the engine!')],
        ['scene',pick('剑锋骤然一翻。铁桥从正中断开，桥下亮起一道白光。钢轨还在响，车厢已经不见了。','The blades turn as one. The bridge splits down the middle. A white flare below. The rails still sing. The cars are gone.')],
        ['seer',pick('把视线往桥头挪一点。我认得那个人的背影，再往左一……','Look toward the near end of the bridge. I know that silhouette. Just a little farther to the…')],
        ['scene',pick('值班员掐住了指节。余烬号上，读心大师额前的火灭了。','The switchman pinches his finger. Aboard Ember, the fire on the Mind Reader’s brow goes out.'),'now'],
        ['switchman',pick('就差那么一点。您要不……再看一回？','You were so close. Do you want to try again?')],
        ['seer',pick('你回去睡觉。明天我回阿特拉斯大学，找个射箭比我读心还准的人，问问她那三十七把剑在挡什么。','Go get some sleep. Tomorrow I’ll ask the best shot at Atlas University what those thirty-seven swords were trying to stop.')]
      ]
    },
    {
      foe:'lily',
      title:pick('背过身去','Back Turned'),
      retry:pick('教授，我瞄准的时候可什么都没想！','I kept my mind perfectly blank, Professor!'),
      goal:pick('冲开箭雨，让校时箭穿过两道光栅','Clear the arrow storm for the timing shot'),
      before:[
        ['jessie',pick('桥头的照片有两份。按大学的钟，皇朝导弹先到。按海沟的钟，先开火的倒成了联合体。','Two pictures of the bridge. Our clock puts the Dynasty missile first. By the Trench clock, the Federation fired first.')],
        ['lily',pick('刚才我跟佐伊测过了。海沟快两秒。皇朝律师还有话说，嫌这儿比战场清静！','Zoe and I just ran the test. The Trench is two seconds fast. The Dynasty’s lawyers say it’s too quiet here to count!')],
        ['jessie',pick('那就吵一点。我的箭从侧板反弹，来回都过两道光栅。莉莉，你往中间射，能射多密射多密。','Let’s make some noise. My arrow will cross both gates, hit the side panel and come back. Lily, fill the lane with arrows.')],
        ['lily',pick('行啊。可那根校时箭得有去有回，您舍得拿谁给它挡箭？','Fine by me. But who’s going to stand in my way long enough for your arrow to make the round trip?')],
        ['seer',pick('我。你们读书的时候往我头上扔过那么多粉笔头，哪回扔中过？','I am. All those bits of chalk you threw at me in class. Did a single one ever land?')],
        ['lily',pick('那是您会读心。今天当着这么多镜头，敢把额冠上的火掐了吗？','You could read our minds. All those cameras on you now. Dare you put that fire out?')],
        ['seer',pick('火得留着烧箭。我背过身去。你什么时候开弓，自己挑。','I need the fire to burn your arrows. I’ll turn my back. You pick the moment.')],
        ['scene',pick('莉莉松了弦。第一支钝箭被火舌吞没。背后传来第二声弓响。','Lily lets fly. A tongue of fire swallows the first blunt arrow. A second bowstring snaps behind him.')],
        ['lily',pick('教授，您还跟当年一样，一听见弦响就护脑袋。猜猜这回我瞄的哪儿？','Professor, you still cover your head the second you hear a bowstring. Guess where I’m aiming this time.')]
      ],
      after:[
        ['seer',pick('……新买的鞋。','…These were new shoes.')],
        ['lily',pick('哈哈！算您赢。特拉老师，回来的那一箭擦着我耳朵过去了！','Ha! You win. Professor Trah, that arrow clipped my ear on its way back!')],
        ['jessie',pick('听，两声铃合上了。把那晚的照片叠起来……看清了，皇朝的洞泡导弹先打中兵站。','Hear that? Both bells together. Overlay the pictures now. The Dynasty’s bubble missile hit the barracks first.')],
        ['scene',pick('杰西卡把最后一格投上大屏幕。桥下白光里露出两段铁轨。两头的枕木上，一头是沙，一头是雪。','Jessica projects the last frame. Two rails run through the white glare under the bridge. Sand on the near end. Snow at the other.')],
        ['jessie',pick('联合体的拦截弹晚了一步。那三十七台救援机把剑横过来，给伤员挡住了弹片。','The Federation interceptor was late. Thirty-seven rescue units turned their blades flat to shield the wounded from shrapnel.')],
        ['seer',pick('一个人同时操纵三十七台。X 那篇方舟意识芯片的论文，我给他批了四个字，异想天开。','One mind driving thirty-seven machines. I remember what I wrote on X’s paper about the Ark Consciousness Chip. “Pure fantasy.”')],
        ['jessie',pick('他当上宇宙生物神经学教授之后，把那四个字装了框，挂在讲台上。','When he made professor of astrobiological neuroscience, he had those words framed and hung them over his lectern.')],
        ['radio',pick('余烬号，重力号在白洞外缘捞到一台，剑上还嵌着弹片。它把一只救生舱抱死了！','Ember, Gravity just caught one at the White Hole rim. Shrapnel still in its sword. It won’t let go of an escape pod!')],
        ['seer',pick('杰西卡，替我找找那篇论文。我去见见他的作品。','Jessica, dig out that paper for me. I’d like to meet his work.')]
      ]
    },
    {
      foe:'river',
      title:pick('吊臂上的暗号','A Sign on the Boom'),
      retry:pick('我的拳头好猜吧？接住又是另一回事。','Easy to read my fist. Harder to catch it.'),
      goal:pick('压住瑞佛的吊臂，把软带穿过舱底','Stop the crane and sling the pod from below'),
      before:[
        ['scene',pick('重力号的质量环又转过一圈。救生舱刮过外壳，在厚钢板上犁出一条通红的沟。','Gravity’s mass ring makes another turn. The pod rakes the hull, plowing a red-hot furrow in solid steel.')],
        ['river',pick('余烬号的人听着！我得把救援机吊走。再转一圈，这条沟就通到你们脚底下了！','Ember crew! I’m lifting that machine off. One more turn and that groove cuts right through the deck under your feet!')],
        ['seer',pick('它的手压在漏气的舱盖上。你把它扯下来，舱里的人能活几秒？','Its hand is sealing a leak in the hatch. How many seconds do the people inside get if you pull it off?')],
        ['river',pick('我那副软吊带在底下，得两个人才能穿过去。你猜我派了几个？','I’ve got a sling under there. Takes two people to thread it through. Guess how many I sent.')],
        ['seer',pick('我看见潘了。还有莉莉，她在补漏。','I see Pan. And Lily. She’s patching the leak.')],
        ['river',pick('我派了六个！四个让甩回舱里了。你还想把谁填进去？','I sent SIX! Four got flung back into the airlock. Who else do you want me to throw in there?')],
        ['seer',pick('你把吊臂往下压，我踩上去。那机器认得我的手势，我能让它自己挪开半个身位。','Lower the boom. I’ll ride it out. That machine knows my hand signals. I can get it to shift half a step.')],
        ['river',pick('三年前在断桥上，有人跟我说松半尺就够。我一松手，整列车都没了。','Three years ago on that bridge, someone asked for six inches of slack. I gave it to him. Lost the whole train.')],
        ['seer',pick('瑞佛，你这条铁胳膊能顶我几拳？','River. How many punches can that iron arm take?')],
        ['river',pick('老子守了十二年球门！你今天要踩上这根吊臂，就拿出能把球网轰穿的劲儿来！','I spent twelve years in goal! You want a foot on that boom, you’d better hit hard enough to rip the net!')]
      ],
      after:[
        ['river',pick('嘶……手肘压到底了，快上！你要是掉下去，可得往我这只好手上掉！','Damn… That’s as low as it goes. Get on! If you fall, aim for my good hand!')],
        ['seer',pick('抬头。看我这只手。记得咱俩的规矩吗？','Look up here. Watch my hand. Remember our rule?')],
        ['scene',pick('救援机右手依旧按着舱盖。左手拇指慢慢掐住食指第二节。它停下脚步，软带从脚跟下穿过。','One hand stays on the hatch. The left thumb finds the middle joint of a finger. The unit halts. The sling slips under its heel.')],
        ['river',pick('吊稳了！两个通信兵，一个白头发的老头。老头嫌我开得颠，非要我赔他一副假牙。','Got them! Two signalers and an old man with white hair. Says it was a rough ride and I owe him a set of teeth.')],
        ['seer',pick('X 第一次把手举成这样，是我读过了头。后来每次实验，他都坐在门边，方便随时走。','The first time X held his hand like that, I’d read too far. After that he always sat by the door, where he could walk out.')],
        ['river',pick('机器还会藏照片？往它手心里看。船骨街，第七农具舱。你这学生到底跑哪儿去了？','Do machines keep pictures? Look in its palm. Keel Street, Farm Hold Seven. Where the hell did your student go?')],
        ['seer',pick('白洞里面。那是坠在边陲星的宾夕法尼亚号。余烬号，准备飞梭。','Inside the White Hole. That’s the Pennsylvania, the ark that crashed on Frontier. Ember, prepare to jump.')]
      ]
    },
    {
      foe:'sample',
      title:pick('半把手锯','Half a Handsaw'),
      retry:pick('您早知道子弹往哪儿拐，怎么还往那儿站？','You saw it curve. Why stand right there?'),
      goal:pick('在名单外传前夺下农具舱的存根','Save the receipt before the names go out'),
      before:[
        ['sample',pick('找第七农具舱？顺着那排小袜子往下看。半块白陶片，以前的门牌。','Farm Hold Seven? Look under the row of little socks. That chip of white china used to be the doorplate.')],
        ['seer',pick('门上怎么会有异星联盟的印？看这半把手锯。我在尤大星的火山口，亲眼看他们刻的。','How did an Alien Alliance seal get here? Half a handsaw. I watched them carve it at the crater on Judah.')],
        ['sample',pick('皇朝把尤大星炸成那样，你们还在火山口签盟约。我妈就爱讲这个。她没讲过联盟还给这儿送过货。','Mum told me how the Alliance signed that pact in the crater after the Dynasty wrecked Judah. Never said they’d shipped goods here.')],
        ['scene',pick('另一半锯齿在收件机里露了头。纸卷猛地绷紧。一盏红灯照亮整排袜子。','The other half of the saw peeks out of the receiving machine. The paper snaps taut. Red light floods the laundry line.')],
        ['sample',pick('糟了，退货仓在远程查账。下一张就是收货人地址。把脑袋低下去，我要打烂这台破机器！','Hell. The returns depot is pulling records. Addresses are next. Duck, I’m putting a bullet through this thing!')],
        ['seer',pick('等一等！这印得有两半，我们才知道送的什么。借我钢尺，我卡住滚轴。','Wait! Both halves will tell us what we sent. Lend me the ruler. I can jam the rollers.')],
        ['sample',pick('上回有个工友也想留张纸作证。一个月后，入仓的工人家里全收到了赎金单。','A friend kept a page for evidence once. A month later, every worker’s family at the depot got a ransom note.')],
        ['sample',pick('您看那排袜子！最小那双的主人在我屋里住了半年，半夜听见敲门还往床底下钻。','See the smallest pair? That kid spent six months at my place. One knock after dark and she still dives under the bed.')],
        ['seer',pick('那就朝我开。你这把指令手枪，子弹脱了膛还能拐弯。赌我能不能在它拐过去以前把纸抽出来。','Then aim at me. Your pistol can turn a bullet in flight. Bet you I can get the paper out before it makes the turn.')],
        ['sample',pick('教授，你把我惹急了，我可真能让它走直线！','Keep pushing me, Professor. I might just let that bullet go straight!')]
      ],
      after:[
        ['scene',pick('钢尺弓起，纸卷弹出。紧接着枪响了。红灯碎了一地。','The steel ruler bows and the paper springs free. A shot follows. Red glass rains down.')],
        ['sample',pick('行，名单全在。转过来，我看看你的角。刚才那颗拐得有点晚。','Okay. All the names are here. Turn around. Let me see that horn. That last round turned a little late.')],
        ['seer',pick('白光里那段铁轨……就是窗外这条。三年前，失踪的伤员车过了这道货门，到了边陲星。','Those rails in the flash… I can see them out the window. Three years ago that freight gate brought the missing train to Frontier.')],
        ['seer',pick('下次给我削对称点。来，拼起来看。联盟经手的头一批货是给北渡口打井的工具。','Try to match the other side next time. Let’s put these together. The Alliance sent well tools to North Ferry.')],
        ['sample',pick('后来谁把工具换成了押运机？承运栏是山姆叔叔军火联合会。好嘛，还是我的老东家。','Who swapped tools for an escort unit? Look at the carrier. Uncle Sam Arms. My old outfit, of course.')],
        ['seer',pick('连井都标了价。回头我得问一句，皇朝买这九口井，跟哪个打水的人商量过？','They’ve put prices on all nine wells. I’d like to know which family drawing water there ever agreed to sell to the Dynasty.')],
        ['sample',pick('先去问船工吧。他每天接人过河，下午坐慢车经过弗雷曼森林。带上你那学生的照片。','Ask the ferryman. He knows everyone who crosses. His local’s due at Freeman Forest this afternoon. Take a picture of your student.')]
      ]
    },
    {
      foe:'james',
      title:pick('返场的小提琴','An Encore'),
      retry:pick('你要借我这肩膀，先拿出点力气来！','Want a boost? Put your back into it!'),
      goal:pick('接下高瑞拉的铁肩，冲到末节车厢','Take Gorilla’s charge and reach the last car'),
      before:[
        ['scene',pick('弗雷曼森林。三辆矿车冲下长坡，栈桥横梁塌在客车上。一串念珠绷断，木珠沿车顶滚落。','Freeman Forest. Three ore cars run wild. A bridge girder falls across the train. Prayer beads snap and roll down the roof.')],
        ['james',pick('一人过桥，拨一颗珠子。最后一个过去了。船工，带着他们跑！','One bead for every soul who crosses. That was the last. Ferryman, get them out!')],
        ['seer',pick('修士，别松肩。末节车厢有个拉小提琴的姑娘，她又回去了。','Hold that shoulder, Brother. There’s a little violinist in the last car. She went back in.')],
        ['james',pick('你亲眼看见了？','You saw her go back?')],
        ['seer',pick('我在桥头见她的时候，她手里没琴。现在琴弦在响。你听。','She had no violin when she passed me. Now someone’s plucking a string. Listen.')],
        ['james',pick('我听见整座桥都在响！这副身子撑不了多久了。再添一个人的分量，底下的人全得陪葬。','I hear a bridge coming apart! This body won’t hold much longer. One more foot on that deck and everyone below us dies.')],
        ['seer',pick('我走你这边的钢索。用你那招铁肩冲撞，把我送上车顶。','I’ll take the cable on your side. Hit me with that shoulder rush of yours. Send me up to the roof.')],
        ['james',pick('有个师弟也这么求过我。我收了七分力，照样打断了他三根肋骨。','A novice once asked me to do that. I held back most of my strength. Still broke three of his ribs.')],
        ['seer',pick('你左肩的毛已经白了。还有几拳好打，修士？','Your left shoulder’s gone white. How many good hits have you got left, Brother?')],
        ['james',pick('够把你打回桥头！站得住，再跟我提救人的事！','Enough to knock you back to safety! Stay on your feet and we’ll talk about a rescue!')]
      ],
      after:[
        ['james',pick('好小子，居然借着我的拳头换了脚……抓紧！上去！','Ha! You used my fist as a foothold… Hold tight! UP YOU GO!')],
        ['scene',pick('第三辆矿车脱轨翻入山谷。读心大师砸穿天窗。琴盒下面，一只小手抓住了他的角。','The third ore car tumbles into the valley. The Mind Reader crashes through the skylight. A hand under a violin case grabs his horn.')],
        ['seer',pick('抓牢这根。另一根今天刚让人修短了。','Hold on to that one. Somebody trimmed the other one today.')],
        ['james',pick('愿阳光普照你，孩子。下回想叫人来救你，四根弦一块儿拉。越难听越好。','May the sun shine on you, child. Next time you need help, play all four strings at once. The worse it sounds, the better.')],
        ['seer',pick('船工认出照片上的 X 了。去年雨季，他天天过河，左手连找零都接不住。','The ferryman knows X. Last rainy season he crossed every day. His left hand was too weak to catch the change.')],
        ['zoe',pick('老师，能听见吗？我找到我表哥了！他在门井，正拎着把大剑呢！','Professor, can you hear me? I found my cousin! He’s at the gate shaft with a sword the size of a door!')],
        ['seer',pick('佐伊，别从背后抱他！他练剑头一天就把我摔进了花坛。等着，我马上到！','Zoe, don’t hug him from behind! First day of sword practice he threw me into a flower bed. I’m on my way!')]
      ]
    },
    {
      foe:'tony',
      title:pick('验一验脉搏','Check for a Pulse'),
      retry:pick('别急着读我的心，先听听自己的。','Forget my mind. Listen to your heart.'),
      goal:pick('夺下托尼的签收卡，截断军用线','Take Tony’s card and cut the military line'),
      before:[
        ['x',pick('老师。','Professor.')],
        ['seer',pick('你小子，三年不见，一见面就拿大剑指着我？','Three years I wait to see you, and the first thing you do is stick a greatsword in my face?')],
        ['x',pick('请您往旁边站一步。皇朝军列要进井了。我身后这间病房，六百四十七个人，没几个能下床。','Please step aside. A Dynasty troop train is coming through. Six hundred and forty-seven in the ward behind me. Hardly any can walk.')],
        ['tony',pick('砍吧，X 教授。把触头连根砍断，两列车一块儿停。猜猜头一列是谁？','Go on, Professor X. Cut those contacts. Stop both trains. Guess who’s on the first one.')],
        ['seer',pick('四百一十二个贾克斯人。你把他们装进冷链车，好让军列咬着车尾冲进来。','Four hundred and twelve Jax in a refrigerated train. Your troops are riding their tail.')],
        ['tony',pick('我的实验室也在等这批鱼。他们今天过不了门，明早你可以来旁听解剖课。','My lab has a claim on those fish. If they don’t make it through today, you’re welcome at tomorrow’s dissection.')],
        ['x',pick('……老师，能不能帮我看看，我这只手还记不记得怎么把剑放下？','…Professor, would you look inside and see if this hand of mine still remembers how to put a sword down?')],
        ['seer',pick('我更想借你这只手。过门去，西转车盘上有个手轮，给我扳住了！','I could use that hand. Through the gate, out to the west turntable. Get a grip on that wheel and hold it!')],
        ['tony',pick('你看，佐伊把他带走了。你凭什么单停我的军列？凭这张卡？还得验我活着的手掌呢。','There goes Zoe with your boy. How will you stop just my train? With this card? You’ll need my palm too. With a pulse.')],
        ['seer',pick('多谢提醒。左手还是右手？','Thanks for the reminder. Left or right?')],
        ['scene',pick('两根电针扎进额冠。读心大师迎着电流往前跨了一步，火焰顺着针尖烧回托尼的袖口。','Two needles pierce the crown. The Mind Reader steps into the current. Fire races back up the needles to Tony’s cuff.')],
        ['seer',pick('你拿我们多少同胞练过这一手？今天两只手都给我摊开！','How many of our people did you practice that on? Let’s see BOTH hands, Doctor!')]
      ],
      after:[
        ['tony',pick('手松一点……你这么攥着，验不出脉搏！','Loosen your grip… You’ll cut off the pulse!')],
        ['seer',pick('懂了？下回听见水槽里有人拍玻璃，记住你刚才是怎么求我的。','Now you understand. Next time you hear someone pounding on the glass of a tank, remember how you just begged me.')],
        ['radio',pick('军用线切断！西盘转向海面，军列横停。冷链车进站，最后六节客车通过。八百零六人全部返乡！','Military line cut! West table turned seaward. Troop train stopped. Cold train in. Last six cars clear. All 806 going home!')],
        ['x',pick('老师，门还开着，您能过来一下吗？我松不开手了。','Sir, the gate’s still open. Could you come over here? I can’t let go of the wheel.')],
        ['scene',pick('手轮上，X 的左手握得发白。老师托起他的手腕，一根一根掰开手指。','X’s left hand is white around the wheel. His teacher cradles his wrist and eases his fingers open one by one.')],
        ['seer',pick('这回是你把车接住了。干得漂亮，X 教授。','You caught the train this time. Well done, Professor X.')],
        ['x',pick('我记得您，记得佐伊。可从北渡口再往北，我一点都想不起来。尼洛说我在他那儿落了把伞。','I remember you. I remember Zoe. But north of the ferry, nothing. Nilo says I left an umbrella at his shop.')],
        ['seer',pick('伞柄里藏了卷胶片。你瞧，头一格就拍着渡口。走，咱们去找撑船的人。','You hid a reel of film in the handle. Look, the ferry’s in the very first frame. Let’s go find whoever’s holding that pole.')]
      ]
    },
    {
      foe:'leo',
      title:pick('第四个名字','The Fourth Name'),
      retry:pick('河岸未清空。重放王庭齐射。','Riverbank occupied. Repeat royal volley.'),
      goal:pick('跟着禾婶的船篙，把押运机逼下河滩','Follow Aunt He’s pole and drive the unit onto the bank'),
      before:[
        ['scene',pick('一年前的胶片。北渡口大雨。河边的石碑投下两重影子，一重往东，一重往西。','Film from a year ago. Rain at North Ferry. Each stone by the river casts two shadows, one east and one west.')],
        ['he',pick('娃儿，伞往那边偏偏。给你拍清楚些。看见碑上那三道凿印没有？','Tilt that umbrella, lad. Get this on film. See those three cuts in the stone?')],
        ['he',pick('我爹每年春汛凿一道。他凿第三道的时候，头一道还没凿呢。你再说一遍，要借我家东西几分钟？','Pa cut one each spring flood. By his third, he hadn’t made the first yet. How many minutes did you want to borrow our box for?')],
        ['escort',pick('皇朝军械署提货。授权人，X。','Collection for Dynasty Ordnance. Authorized by X.')],
        ['x',pick('禾婶，往后退！这台押运机装了摄政王里奥的格斗记录。它收剑换枪了，当心脚下！','Aunt He, get back! That escort unit fights from Regent Leo’s combat records. Sword away, rifle out. Watch your feet!')],
        ['scene',pick('白石线外，船篙挑起一团硫磺火。押运机胸前的喇叭里响起里奥的声音。','A boat pole flicks a burning sulfur trap off the white line. Leo’s voice issues from the unit’s chest.')],
        ['leo',pick('给守库的诸位四分钟撤离。若仍有人留在岸上，准许向人群齐射。','The keepers have four minutes to clear the vault. If anyone remains on the bank, fire a full volley into the crowd.')],
        ['he',pick('枪一放低就埋雷。行，我也教你一手。看它脚底下，两道影子合一块儿时，它得把刚才那招再打一遍。','Rifle down, trap out. Good. Here’s a trick for you. When those shadows meet, it’ll have to make the same move twice.')],
        ['x',pick('第一轮我接。等它第二次压枪，您能把它那条腿挑起来吗？','I’ll take the first volley. When it dips again, can you hook that leg?')],
        ['he',pick('你可真逗。河里翻了十六头牛，都是我一个人捞的。','Oh, you’re a funny one. Sixteen head of cattle went in this river. I hauled every last one out myself.')],
        ['he',pick('十九户守碑人，船篙放平！听我这一声，起！','Keepers, all nineteen households! Poles down! All together now… HEAVE!')]
      ],
      after:[
        ['scene',pick('枪口一沉，铁臂里又弹出一柄巨剑。X 托住剑脊，船篙从他肩头穿过，十九双手一齐发力。','The rifle drops. A greatsword snaps out of the iron arm. X braces its spine. Poles slide past his shoulder. Nineteen pairs of hands heave.')],
        ['scene',pick('胶片放完。今天的北渡口，禾婶正拿押运机的一条腿拴船。','The film runs out. At North Ferry today, Aunt He ties her boat to a leg from the escort unit.')],
        ['he',pick('你们坐船能到星星上去。我们家最远就到河对岸。这九口井养了两岸的人，匣子一动，井水就坏。','Your boats reach the stars. Mine goes as far as the other bank. Nine wells feed both shores. Move the box and the water spoils.')],
        ['x',pick('老师，我上研究船是为研究方舟意识芯片。瞒着您改了航线，是来找石库里的另一枚。','I boarded the Ark to study its Consciousness Chip. I changed course behind your back to find a different chip in that vault.')],
        ['seer',pick('列夫金芯片。宾夕法尼亚号从旧地带来的古物。你从前老问我，它能不能把一个人忘掉的事还给他。','The Levkin chip. A relic the Pennsylvania brought from Old Earth. You used to ask if it could give a person back what they’d forgotten.')],
        ['x',pick('山姆叔叔军火联合会运机器，猩红教廷的王汝拿赎金付账，皇朝军械署来提货。可怎么是我签的字？','Uncle Sam Arms shipped the unit. Wang Ru of the Scarlet Church paid with ransom money. Dynasty Ordnance came to collect. Why did I sign?')],
        ['he',pick('这是你第四回问了。翻翻客簿吧。你每次下船，都得写一个出了事能来接你的人。','Fourth time you’ve asked. Check my ferry book. Every time you got off, you wrote down who to call if you ran into trouble.')],
        ['x',pick('佐伊。老师。禾婶……第四个是我自己。','Zoe. Professor. Aunt He… The fourth one’s me.')],
        ['x',pick('老师，帮我往里看一次吧。这回不管我做什么，您都别停。','Professor, take a look inside. This time, whatever I do, don’t stop.')],
        ['scene',pick('额冠还没亮，X 的左手已经掐住了食指第二节。','Before the crown can light, X’s left thumb presses against the middle joint of his finger.')],
        ['seer',pick('不行。你给我立的规矩，你忘了，我还记得。','No. You made the rule. You might forget it. I won’t.')],
        ['he',pick('哎，写第四个名字那天，你还预付了一个人的船钱。','Oh, the day you wrote that fourth name, you paid another fare in advance.')],
        ['scene',pick('河对岸，等船的铜铃响了。','Across the river, someone rings for the ferry.')]
      ]
    }
  ];
};
