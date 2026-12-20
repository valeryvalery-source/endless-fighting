window.VoyageChapters=window.VoyageChapters||{};

window.VoyageChapters.seer=()=>{
  const {pick}=I18n;
  return [
    {
      foe:'leo',
      title:pick('停火后的第一堂课','First Class After the Ceasefire'),
      goal:pick('夺回讲台，把警告送出校园','Get the warning off campus'),
      retry:pick('教授，恐怕您得给这节课换个地方。','You’ll need another classroom, Professor.'),
      before:[
        ['seer',pick('余烬号，准备去白洞接我的学生 X。起飞前，我得警告各舰，千万别接入他的实验。','Ember, we’re going to the White Hole for my student X. First I need to warn the fleet. No one is to join his experiment.')],
        ['scene',pick('阿特拉斯大学的射箭场上，学生们刚架好露天讲台。一排皇朝步枪从看台后面抬了起来。','The students have just put up a lectern on the Atlas archery field. Dynasty rifles rise above the bleachers.')],
        ['leo',pick('教授，洛克洛格停火才七天。您就敢让异星联盟的军舰降在我军阵地上？','Seven days since the ceasefire at Locklog, Professor. You dare land an Intergalactic Alliance warship inside my lines?')],
        ['seer',pick('里奥，世纪战争打得够久了。把你的兵从我的学生席上撤走。','The Century War went on long enough, Leo. Get your men out of my students’ seats.')],
        ['leo',pick('陛下要活着带回 X。您找了他三年，正好给我们领路。','His Majesty wants X brought back alive. You’ve spent three years looking for him. You can be our guide.')],
        ['seer',pick('他教宇宙生物神经学的时候，你们嫌他那篇论文连纸钱都不值。','When he taught cosmic neurobiology, you said his paper wasn’t worth the ink.')],
        ['leo',pick('那时谁知道他那枚方舟意识芯片，能让一营新兵学会同一个剑招？','Who knew his Ark Consciousness Chip could teach a battalion of raw recruits the very same sword stroke?')],
        ['seer',pick('今天我就讲这招。头一排的小伙子，别紧张。我要动手会先举手的。','That’s today’s lesson. Easy, son, there in the front row. I’ll raise my hand before I make a move.')],
        ['scene',pick('里奥一枪打烂了话筒。讲台后面，一只手慢慢举了起来。','Leo shoots the microphone to pieces. Behind the lectern a hand goes up, very slowly.')],
        ['seer',pick('都看清了？好，低头！','Everyone see that? Good. DUCK!')]
      ],
      after:[
        ['scene',pick('一蓬火掀翻讲台。看台下，学生们踩着滚落的弹壳，把发报机抬上了余烬号。','A burst of flame overturns the lectern. Under the bleachers students crunch across spent casings to carry the transmitter aboard Ember.')],
        ['leo',pick('您还是和当年一样，一有空当，先放学生走。','Just like old times. First chance you get, you send the students out.')],
        ['seer',pick('我班上有个混小子，每回都最后一个走。等人走光了，就举着手给我挑错。','One little devil always stayed behind. As soon as the room emptied, up went his hand to point out my mistakes.')],
        ['leo',pick('那就看咱们谁先找到他。全队撤回洛克洛格！','Let’s see which of us finds him first. Pull back to Locklog!')],
        ['yang',pick('老师，校台的天线给他们打断了。奇迹海沟有座大功率中继站，能把消息送到每条船上。','Professor, they shot through the campus aerial. The Miracle Trench relay has the range to reach every ship.')],
        ['seer',pick('那座站现在归联合体。把我的教具也搬上来，咱们去给老对手上一堂实操课。','The Union holds that station. Grab my teaching kit. Our old adversaries are due for a practical.')]
      ]
    },
    {
      foe:'lee',
      title:pick('谁出的这一拳','Whose Punch Was That?'),
      goal:pick('冲破人马营的广播封锁','Break the Centaur Battalion’s radio blockade'),
      retry:pick('教授同志，接下来的课由我来上。','Comrade Professor, I’ll take the class from here.'),
      before:[
        ['lee',pick('教授同志，您来的路上撞翻了我两条巡逻艇。是打算顺手把中继站也占了？','Comrade Professor, you capsized two of my patrol boats on the way in. Thought you’d take the relay while you were here?')],
        ['seer',pick('借一分钟公频。李上校，叫人把你刚才缴的两只练习手套拿过来。','One minute on the open channel, Colonel. Have them bring out those two practice gloves you seized.')],
        ['lee',pick('只准在这儿说。东方号奉命找列夫金芯片，开一次公频，皇朝就能顺着信号找到我们的船。','In private. Vostok has orders to find the Levkin chip. Go on air once and the Dynasty can trace us straight to our ship.')],
        ['scene',pick('读心大师戴上右手套。讲台用的假人也戴着一只。他伸了伸手，假人照样伸了伸手。','The Mind Reader slips on a glove. A training dummy wears its twin. He flexes his fingers. The dummy does the same.')],
        ['seer',pick('我学生照着列夫金芯片的古图样做出了方舟意识芯片。它能记动作、教动作。李上校，试试推它一把。','My student built his Ark chip from ancient Levkin plans. It records and teaches movement. Colonel, give the dummy a push.')],
        ['scene',pick('李抬起假人的手臂。读心大师的拳头猛地砸在自己脸上。','Lee lifts the dummy’s arm. The Mind Reader’s fist slams into his own face.')],
        ['lee',pick('……这算我打的，还是算您打的？','…Does that count as my punch or yours?')],
        ['seer',pick('这就是我要问各位舰长的。要是你手里握着的是发射柄呢？','That’s my question for every captain out there. What if that hand had been on a missile trigger?')],
        ['lee',pick('那我更不能让皇朝抢先了。全站静默！教授同志，再碰天线，这回准算我打的！','All the more reason to beat the Dynasty to it. Radio silence! Comrade Professor, touch that aerial and the next punch is all mine!')],
        ['seer',pick('拉丁镇直拳是吧？好，今儿就拿我这张老脸，换一分钟！','The Latin Straight, eh? Let’s see if this old face can buy a minute!')]
      ],
      after:[
        ['lee',pick('嘶……谁说读书人都不练下盘的？把这假人从我身上抬下去！','Ow… Who says academics skip leg day? Get this dummy off me!')],
        ['seer',pick('各舰注意！有人把接入环改过了。我刚才松了手，假人还能牵着我的拳头动。检查你们的士兵！','All ships! Someone’s modified the link cuffs. I let go and the dummy could still move my fist. Check your troops!')],
        ['lee',pick('您说这批？上头印着联合公司。我还以为是战后给伤兵配的。','These? They say Joint Company. Thought they were for our wounded after the war.')],
        ['seer',pick('哪来的？','Where did you get them?')],
        ['lee',pick('重力号发下来的。教授同志，您快走吧，我得去追一条起义军的船了。','Gravity issued them. Comrade Professor, get moving. I’ve got a Rebel ship to catch.')],
        ['seer',pick('三年前，X 就是从重力号驻守的地方进的白洞。羊士元，走！找发这批环的人算账去。','Gravity guards the very route X took into the White Hole three years ago. Yang, let’s go pay that supplier a visit.')]
      ]
    },
    {
      foe:'tony',
      title:pick('隔着一道玻璃','Through the Glass'),
      goal:pick('击退托尼，切断强制试验','Stop Dr. Tony’s forced trial'),
      retry:pick('教授，您的手指比您本人听话多了。','Your fingers are much more cooperative than you are, Professor.'),
      before:[
        ['scene',pick('白洞外缘。重力号扣下了三艘异星联盟的渔船。隔着检疫舱玻璃，船员们的右手全贴在同一处。','At the rim, Gravity seizes three Intergalactic Alliance fishing boats. Inside quarantine, every palm presses the same spot on the glass.')],
        ['seer',pick('托尼，最后一次警告。放我的同胞离舰，撤走你那些针。','Last warning, Tony. Let my people off this ship and take those needles out.')],
        ['tony',pick('他们在禁区捞鱼，我得查查有没有寄生虫。你又想去学校告我？','Fishing in restricted waters. I’m checking for parasites. Going to report me to the university again?')],
        ['seer',pick('当年去举报你的是 X。他让你给实验台上的贾克斯人松绑，你说他会咬人。','X filed that complaint. He asked you to untie a Jax patient on the table. You said the man would bite.')],
        ['tony',pick('他真咬了。看，少了半边指甲。现在就省心多了。','He did. See? Half my nail gone. Much less trouble now.')],
        ['scene',pick('博士勾了勾指头。玻璃后头，十几根食指同时弯了下来。','The doctor crooks one finger. A dozen fingers curl behind the glass.')],
        ['tony',pick('联合公司请我试试，隔着物种能不能带动一整队。你看，还想咬我吗？','The Joint Company wanted to know if it works across species. A whole squad at once. See anyone trying to bite?')],
        ['seer',pick('后排那位船长眨了三次眼。你还记得我们战时的求救信号吗？','The skipper in the back just blinked three times. Remember our wartime distress signal?')],
        ['tony',pick('你连我的脑子都不敢读，凭什么猜我往哪儿扎？','You won’t even read my mind. How’ll you guess where the needle’s going?')],
        ['seer',pick('我用不着猜。你那只手，先给我从他们身上拿开！','No need to guess. First I’m getting that hand off my people!')]
      ],
      after:[
        ['scene',pick('火焰烧断了博士袖口的导线。船长捡起他的笔，在玻璃上慢慢画了一条竖起中指的鱼。','Flame sears through the wires in the doctor’s cuff. The skipper takes his pen and draws a fish giving him the finger on the glass.')],
        ['seer',pick('这下好了。瞧这画风，没人能替你下这笔。','There you are. Nobody could’ve drawn that for you.')],
        ['yang',pick('箱子上有两个老商标。山姆叔叔军火联合会、XU INDUSTRIES。停火第二天就合资了。','Two old names on the crates. Uncle Sam Arms and XU INDUSTRIES. They went into business the day after the ceasefire.')],
        ['tony',pick('我得谢谢你，教授。多亏你在论文里登出了那幅学生的手部神经图，省了我们好几年的工夫。','I owe you, Professor. That diagram of your student’s hand nerves you published saved us years of work.')],
        ['seer',pick('……那只手是我的。回去告诉你们摄政王，我会亲自来拆掉这些东西。','…That hand was mine. Tell your regent I’ll be along to take these things apart myself.')],
        ['yang',pick('渔船都松绑了。老师，逆潮号在白洞里找到了失落方舟！起义军发了坐标，请各舰帮忙撤人。','The boats are free. Professor, Riptide found the Lost Ark inside the White Hole! The Rebels sent coordinates and need help evacuating.')],
        ['seer',pick('就是那艘船，把列夫金芯片从旧地带到了这儿。X，你可得等着老师！余烬号，飞梭！','That’s the ship that brought the Levkin chip from Old Earth. Hold on, X! Ember, make the jump!')]
      ]
    },
    {
      foe:'scarlett7',
      title:pick('失重的街道','A Street in Free Fall'),
      goal:pick('击破封港力场，放行河民的船','Break the field holding the Riverfolk boats'),
      retry:pick('这条街的重力，现在归我管。','Gravity’s mine on this street.'),
      before:[
        ['scene',pick('白洞内，边陲星。几百年前坠毁的宾夕法尼亚号下，一整排小船离水三尺，篙尖悬在半空。','Frontier, inside the White Hole. Below the wreck of Pennsylvania, a row of boats hangs three feet above the water, poles dangling.')],
        ['seer',pick('斯佳丽，把船放下！上回见你挪东西，挪的还是一颗快砸到城里的卫星。','Scarlett, put them down! Last time I saw you do that, you moved a satellite about to hit a city.')],
        ['scarlett7',pick('上回您夸我算得准。这回要不要看看，皇朝悬赏找的人在哪条船上？','You liked my numbers then. Want to see which boat has the man the Dynasty put a price on?')],
        ['seer',pick('你隔着那么厚的船舱，还看得见我的学生？','You can see my student through a hull that thick?')],
        ['scarlett7',pick('我算过他的体重。那条船重了一个人。卫兵，搜舱！','I know what he weighs. That boat is one man too heavy. Guards, search it!')],
        ['scene',pick('舱盖被枪托砸开，露出两个抱着书包的孩子。其中一个把嘴唇咬出了血。','A rifle butt smashes the hatch. Two children cling to their schoolbags. One bites his lip till it bleeds.')],
        ['scarlett7',pick('……全港继续封锁。下一条。','…Keep the port sealed. Next boat.')],
        ['seer',pick('斯佳丽，你我评卷的时候，最怕学生犯哪种错？','What mistake did we both dread when we marked exams, Scarlett?')],
        ['scarlett7',pick('认准了答案，往回编算式。可我今天是个军人。您敢闯封锁线，我就得把您的船也扣下。','Picking the answer first and making the numbers fit. But I’m a soldier today. Cross that line and I’ll seize your ship too.')],
        ['seer',pick('余烬号，进港！我去给孩子们撑船！','Ember, take us in! I’ll get those kids back on the water!')]
      ],
      after:[
        ['scene',pick('星轨力场炸开。斯佳丽翻转手腕，把摔向岸边的最后两个孩子，稳稳送进了读心大师怀里。','The field bursts. Scarlett twists her wrist, steering the last two falling children safely into the Mind Reader’s arms.')],
        ['scarlett7',pick('这道题我算错了。旗子还没降，下一道防线照样会开火。','I got this one wrong. Our flag’s still up. The next line will fire on you.')],
        ['seer',pick('小家伙，别怕。我能读心，你愿意让我看看你老师的样子吗？','It’s all right, kid. I can read minds. Would you let me see your teacher’s face?')],
        ['scene',pick('孩子使劲摇头。额冠的火苗熄了。','The child shakes his head hard. The flame on the crown goes out.')],
        ['seer',pick('那咱们换个法子。你老师是不是个头这么高，背把大剑，写字特别难看？','Let’s try something else. Is your teacher about this tall? Great big sword, terrible handwriting?')],
        ['scene',pick('孩子翻开作业本。纸上画着渡船、暗礁和十九只眼睛。下头那行字，读心大师一眼就认出来了。','The child opens a workbook. A ferry, a reef and nineteen eyes. The teacher knows the scrawl underneath at once.')],
        ['seer',pick('“只要还有一个人看得见岸，雾里就不会丢船。”他还在这儿教书？','“As long as one of us can see the shore, no boat need get lost in the fog.” He teaches here?')],
        ['yang',pick('他俩指着门井，说 X 今天去那儿上课。老师，佐伊的搜捕队也动身了，栈桥上全是等着过河的人。','They say X is teaching at the Gate Shaft today. Zoe’s search party is on its way. The bridge is full of people waiting to cross.')],
        ['seer',pick('你走水路去门井。我得抢在她前头，把栈桥封住。','Take the river to the Gate Shaft. I’ll get ahead of her and block the bridge.')]
      ]
    },
    {
      foe:'river',
      title:pick('一只空袖子','An Empty Sleeve'),
      goal:pick('截住追兵，砸开接入手铐','Stop the pursuit and break the link cuffs'),
      retry:pick('您护得住一个。剩下的呢？','You can shield one of them. What about the rest?'),
      before:[
        ['scene',pick('佐伊冲破封锁后，读心大师拄着半截栏杆站起来。桥板又在响。这次来的是凯恩斯·瑞佛。','After Zoe breaks through, the teacher picks himself up on a broken rail. The boards thunder again. This time it’s Cairns River.')],
        ['river',pick('您居然还站得起来？好，麻烦您替这位船工翻译一下。把手伸出来。','Still on your feet? Good. Kindly translate for this boatman. Hand out, please.')],
        ['seer',pick('我才跟你们舰长讲过。铐上这个，他想松手都松不开。','I just told your captain. Once that cuff’s on him, he can’t let go even if he wants to.')],
        ['river',pick('军械署催了三回。找不到 X，就带一批跟他接过线的船工回去。我得交人。','Three calls from Ordnance. If we can’t find X, we bring in the boatmen who linked with him. I have a quota.')],
        ['seer',pick('凯恩斯，你换胳膊那年，在病床上掐着我脖子。记得吗？','Cairns, remember when you got that arm? You nearly strangled me from your hospital bed.')],
        ['river',pick('床头那个混蛋军医在试遥控，手根本不听我的！','That bastard at my bedside was testing the remote! I couldn’t control my hand!')],
        ['seer',pick('那天是谁求我把电线拔了？','And who begged me to pull the plug?')],
        ['scene',pick('机械臂骤然探出。读心大师一把推开船工，空袖子夹在了铐子里。','The metal arm shoots out. The Mind Reader shoves the boatman clear. The cuff closes on an empty sleeve.')],
        ['river',pick('我手下有一队兵！违了令，明天他们个个都得上军事法庭！','I’ve got a squad under me! If I disobey, every one of them faces a court-martial tomorrow!')],
        ['seer',pick('那就把眼睛都睁大点。看清楚，是我打断了你们的铐子！','Then keep your eyes wide open, every one of you. I want witnesses when I smash those cuffs!')]
      ],
      after:[
        ['scene',pick('一拳砸碎桥板。铐子顺着裂缝落进急流。岸上，最后一条客船撑离了码头。','A fist goes through the planks. Cuffs tumble into the current. The last passenger boat pushes off.')],
        ['river',pick('副官，记下来。遭异星联盟武力抵抗，全队失去抓捕能力。','Lieutenant, log this. Armed resistance by the Intergalactic Alliance. Entire squad unable to make arrests.')],
        ['seer',pick('你这只胳膊的劲头可比当年大多了。刚才掐准了往我脑袋上招呼啊。','Quite a grip you’ve got now. You aimed that last one straight at my skull.')],
        ['river',pick('当年那根线，是您拔的。我记得。……桥边还有条小船，没上锁。','I remember who pulled that plug. …There’s still a skiff by the bridge. No lock on it.')],
        ['yang',pick('老师，门井这边，联合体弓手在两岸架起了反射板。特拉老师亲自带的队。','Professor, Union archers have reflectors up on both banks at the Gate Shaft. Jessica Trah’s leading them herself.')],
        ['seer',pick('杰西卡来了？那就得走她从前在尤大星教我的那条路了。把船篷淋湿，伏低！','Jessica? Time for a trick she taught me back on Judah. Soak the canopy. Heads down!')]
      ]
    },
    {
      foe:'jessie',
      title:pick('雾里还有人','Someone in the Fog'),
      goal:pick('破开箭阵，守住通往碑原的水路','Break the arrow screen and defend the river to the stelae'),
      retry:pick('教授同志，您忘了当年是谁教您打埋伏的？','Comrade Professor, who taught you to set an ambush?'),
      before:[
        ['scene',pick('湿船篷上腾起一片白汽。小船借着心火烧出来的浓雾，直冲联合体的浮桥。','Heat from the crown turns the soaked canopy into a bank of steam. The skiff races for the Union pontoon.')],
        ['jessie',pick('教授同志，用我教的招数偷我的阵地，您就不能改一改？','Comrade Professor, storming my position with a trick I taught you? You could at least change it up a little.')],
        ['seer',pick('特拉老师，我来接 X。你给我留出一条水道，老规矩，算我欠你一顿饭。','I’m here for X, Professor Trah. Leave me a channel and dinner’s on me. Same deal as always.')],
        ['jessie',pick('等您带着他撤出去，再吃不迟。我奉命拿下门井，让东方号的先遣队进石库取走列夫金芯片。','After you withdraw with him. My orders are to take the shaft so Vostok’s advance party can get the Levkin chip from the vault.')],
        ['seer',pick('你知道他们改了接入环吗？一个人抬手，整个营都得跟着抬！','You know what they did to the cuffs? One hand goes up and a whole battalion has to follow!')],
        ['jessie',pick('知道。尤大星挨炸那天，山顶的哨兵看见了皇朝轰炸机。山下的人呢？连抬头都没来得及。','I know. On Judah the lookouts saw the Dynasty bombers coming. The people in the valley never even had time to look up.')],
        ['jessie',pick('我想让山下的孩子，也能看见哨兵看见的东西。教授同志，这一回我绝不把它留给皇朝。','I want those children to see what the lookout sees. Comrade Professor, I won’t leave that power to the Dynasty.')],
        ['he',pick('你们抬头看看雾里！河道里还在走船。取走那匣子，下一个弯谁给他们看暗礁？','Look up into that fog! We’ve still got boats out there. Take that box and who’s watching for rocks round the bend?')],
        ['scene',pick('星门弓弦响了一声。两岸的反射板上一齐亮起了密密麻麻的箭尖。','One note from the Stargate Bow. A hundred arrowheads gleam on the reflectors lining both banks.')],
        ['seer',pick('杰西卡！你守山下的孩子，我守这条河。让你见识见识，我给那招添了点什么！','Jessica! You look after the children in that valley. I’ll look after this river. Want to see what I added to your trick?')]
      ],
      after:[
        ['scene',pick('水雾里升起一轮火日。反射板上的箭影全白了。小船撞上浮桥，桥头的军旗落进水里。','A sun of flame rises in the mist, blinding the reflectors. The skiff rams the pontoon. Its flag hits the water.')],
        ['jessie',pick('左岸还有一支箭！船上那位小同志，低头！','One still bouncing off the left bank! Head down, little comrade!')],
        ['scene',pick('雾深处伸出一柄巨剑，横着接住了箭。握剑的左臂缠满银丝。剑的主人背对来箭，正给一个孩子系鞋带。','A greatsword catches the arrow. Silver threads cover the swordsman’s left arm. His back is turned. He’s tying a child’s shoe.'),'signal'],
        ['seer',pick('X……你小子，老师找了你三年。你怎么还笑得出来？','X… Three years I’ve been looking for you, you little devil. How can you stand there grinning?')],
        ['x',pick('他一直拿脚趾挠我。老师，您来搭把手吧。我这左手刚接好，还系不出蝴蝶结。','He keeps tickling me with his toes. Give me a hand, sir. They’ve only just wired this arm back up. I can’t tie a bow yet.')],
        ['he',pick('我孙子从河里捞起他，胳膊都凉了。我们河民拿银丝给他接的。刚才那一箭，是岸上的人替他看见的。','My grandson fished him out with a cold arm. We Riverfolk mended it with silver thread. The folks ashore saw that arrow for him.'),'signal'],
        ['x',pick('我答应留在这儿守河。您能不能帮我把后面的人挡一挡？','I gave them my word I’d stay and guard this river. Can you hold off the next wave for me?')],
        ['jessie',pick('教授同志，潘同志已经过来了。门井上头还有佐伊的船。您恐怕得把那顿饭往后推了。','Comrade Professor, Comrade Pan’s on his way. Zoe’s ship is overhead too. We’ll have to put that dinner off.')]
      ]
    },
    {
      foe:'leo',
      title:pick('谁还有问题','Any Questions?'),
      goal:pick('击退北岸押运机，守住石库','Repel the north bank escort and defend the vault'),
      retry:pick('北岸已清空。准许强制接入。','North bank clear. Forced link authorized.'),
      before:[
        ['scene',pick('潘的队伍撤到岸边。佐伊下令停止搜捕。碑原上，读心大师蹲在一块石碑前，替学生把松开的袖扣扣好。','Pan’s men fall back. Zoe calls off the hunt. At the foot of a stone, the teacher crouches to button his student’s loose cuff.')],
        ['seer',pick('X，你进白洞找到了列夫金芯片。那就跟老师回去，咱们把方舟意识芯片的试验停了。','X, you found the Levkin chip inside the White Hole. Come home with me. Let’s shut the Ark experiments down together.')],
        ['x',pick('碑林里有段日子，我过了两遍。还有一段，怎么都想不起来。可我记得醒来那天，禾婶问我的头一句话。','Among those stones I lived some days twice. Others are just gone. But I remember the first thing Aunt He asked when I woke up.')],
        ['he',pick('我们拿列夫金芯片连着船，雾里一个人瞧见暗礁，大伙儿都能瞧见。我问他，要借我的眼睛看看太阳吗？','The Levkin chip links our boats. If one of us sees a reef in the fog, we all see it. I asked, want to borrow my eyes to see the sun?'),'signal'],
        ['x',pick('那时我眼睛还睁不开。她借我看了一回日出。我怕了，手一松，眼前就黑了。她陪我坐了一早上。','I couldn’t open my eyes. She lent me a sunrise. I got scared and let go. Everything went dark. She sat with me all morning.')],
        ['x',pick('我学生在实验室里说怕的时候，我叫他再忍十秒。老师，十秒够他求我多少回？','When my student got scared in the lab, I asked him for ten more seconds. How many times could he beg me to stop in ten seconds?')],
        ['seer',pick('那次试验，我签的字。回去我来作证。你自己想去哪儿？','I signed off on that trial. I’ll testify when I get back. Where do you want to go?')],
        ['x',pick('北岸。禾婶家的船还没回来，天就快黑了。','The north bank. Aunt He’s boat is still out there. It’ll be dark soon.')],
        ['escort',pick('联合公司押运队，分岸登陆。皇朝军械署授权提取列夫金芯片。北岸，载入里奥近卫战术。','Joint Company escorts, land on both banks. Dynasty Ordnance authorizes Levkin recovery. North bank, load Leo’s guard tactics.')],
        ['scene',pick('一排铁脚踏过白石线。岸边亮起硫磺火，船上的孩子举起手，挡住迎面而来的强光。','Iron feet cross the white line. Sulphur flares on the shore. A child on the boat puts up a hand against the glare.')],
        ['seer',pick('X，借我看看你看见的那条船。今天换你掌舵，老师替你把岸上这帮家伙打回去！','X, let me see that boat through your eyes. You take the helm today. I’ll drive these bastards off the bank!')]
      ],
      after:[
        ['scene',pick('押运机的步枪熔成了两截。船头撞进芦苇丛。十九户人家从河两岸跑来接船。','The escort’s rifle melts in two. The bow noses into the reeds. Nineteen families come running from both banks.')],
        ['he',pick('石库的门还关着。你们飞船上的人也过来吃口热的。我们这儿没人上过天，想听听上头什么样。','Vault’s still shut. Bring your crew for a hot meal. None of us has ever left this world. We’d like to hear what it’s like up there.')],
        ['yang',pick('机器里有份报价。联合公司卖头盔，皇朝按人头收专利费。连伤兵换新头盔，都得再交一次。','Found a price list. The Joint Company sells the helmets. The Dynasty charges per head, even for a wounded soldier’s replacement.')],
        ['x',pick('奇怪。猩红教廷的王汝一分钱都没要。他只要接通各舰的广播。','Funny. Wang Ru of the Scarlet Church didn’t ask for a penny. All he wanted was access to every ship’s broadcast channel.')],
        ['seer',pick('各舰听好。我是阿特拉斯大学的读心大师。关于我们做过的那些试验，今天你们想问什么都行。','All ships, this is the Mind Reader from Atlas University. Today I’ll take any question you have about our experiments.')],
        ['scene',pick('公频里响了三声钟。画面里，头戴军盔的水兵们齐刷刷地举起了右手。','Three bells sound on the open channel. On the monitor, the helmeted sailors raise their right hands in unison.'),'bell'],
        ['x',pick('老师……您有什么要问的吗？','Sir… did you have a question?')],
        ['scene',pick('读心大师抬头。右手套早已摘掉。他的右手，正高高地举在半空。','The Mind Reader looks up. He took the glove off hours ago. His right hand is high in the air.')]
      ]
    }
  ];
};
