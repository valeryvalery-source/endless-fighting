// The numeric opponent indices and stage order also identify campaign saves.
window.campaignText=()=>{
 const {pick,t}=window.I18n;
 const stages=[
  ['废弃方舟',5,pick(
   '「方舟」失联三年，白洞研究所终于收到救生舱信号。两支搜救队争抢最后一个泊位，奉命封港的托尼·李撸起袖子。“住手！我数到三……三！”',
   'Three years after the Ark vanished, the White Hole Institute gets a pod signal. Two crews fight over the last berth. Tony Lee seals the docks. “Break it up! I’ll count to three… THREE!”')],
  ['奇迹海沟',4,pick(
   '中继站的钟比阿特拉斯大学快两秒。尤大星的大学者杰西卡架起高速相机。“箭一进星门就朝我挥拳，咱们比比谁快！”',
   'The relay runs two seconds ahead of Atlas University. Jessica of Judah sets up a high-speed camera. “Swing as my arrow enters the gate. Let’s see who’s faster!”')],
  ['XU INDUSTRIES',1,pick(
   '“试航前最后一关。全船失重，有人慌了要开气闸。”佐伊向 XU INDUSTRIES 的新船员勾勾手指。“怎么，没人敢摔船长？”',
   '“Last drill before launch. Zero gravity. I’m panicking, making a break for the airlock.” Zoe beckons the XU INDUSTRIES recruits. “Afraid to throw your captain?”')],
  ['损毁星门',6,pick(
   '星门受损，只够过一艘船。搜救队急着去白洞，米多士却把医院船横在门前。“我刚把那孩子的心跳抢回来。你叫他等？”',
   'The damaged gate can take one ship. Mitos blocks the White Hole rescue crew with his hospital ship. “I just got that kid’s heart going. You want him to wait?”')],
  ['星轨幻境',7,pick(
   '斯佳丽曾挪动一颗卫星，救下整座城。今天她把白洞搬进了模拟舱。“随堂测验！我来改星轨，你来守对接口。”',
   'Scarlett once moved a satellite to save a city. Today she’s put a white hole in the simulator. “Pop quiz! I shift the orbits. You hold the docking port.”')],
  ['白洞边缘',8,pick(
   '救生舱拒绝对接。“佐伊，低头。”守舱机器人拖剑突刺，正是她表哥 X 的起手式。检修口上刻着「方舟意识芯片」。',
   'The pod refuses to dock. “Duck, Zoe.” Its sentry lunges just like her cousin X. The service panel reads “Ark Consciousness Chip.”')],
  ['大学城',4,pick(
   '“X 失踪前借走这两台钟，测过一次意识芯片。”杰西卡把钟装回靶子两侧。“咱们再测一次。他躲开了第二箭，你猜第一箭呢？”',
   '“X borrowed these timers to test the chip before he vanished.” Jessica rigs the target. “Let’s try again. He dodged my second arrow. Guess where the first went.”')]
 ].map(([name,foe,story])=>[t(name),foe,story]);
 // Keep each substitution beside the encounter it describes. The campus
 // timer check also needs a third partner when both archers are unavailable.
 const alternates=[
  ['river',pick(
   '托尼·李下令清空泊位，凯恩斯用机械臂扣住吊车。“给我五分钟卸绞盘！不然搜救队靠什么拉人？你这双手？”',
   'Tony Lee orders the berth cleared. Cairns locks his steel arm around the crane. “Five minutes to unload the winch! What’ll you haul that pod in with? Your bare hands?”')],
  ['yang',pick(
   '海沟的钟快了两秒。羊士元给两台钟各接一盏灯，巨剪咬住测试线。“第一盏亮，我就剪。能把我拖到第二盏亮吗？”',
   'The trench clock runs two seconds fast. Yang Shiyuan wires a lamp to each clock and draws the test lead taut. “First light, I snip. Can you keep it in one piece till the second?”')],
  ['pan',pick(
   '「重力」号登船演练。约翰·潘挤进气闸，剑柄磕得舱壁直响。“守好了，我再往里迈一步，船可就归我了。”',
   'Boarding drill on the Gravity. John Pan squeezes into the airlock. “Tight fit. One more step and this ship’s mine.”')],
  ['sample',pick(
   '米多士的医院船抢先驶向星门。山姆波尔一枪打灭放行灯。“对岸医院断氧了！补给船先走！”',
   'Mitos heads for the gate in his hospital ship. Samplè shoots out the green light. “The ward’s out of oxygen! Supplies first!”')],
  ['james',pick(
   '斯佳丽的白洞模拟舱里，客船失控。高瑞拉一拳轰开舱门，自己却飞向了对接口。“愿阳光普照……哎，别跟着念了！接住我！”',
   'In Scarlett’s white hole simulator, a ferry veers off course. Gorilla punches through the hatch and hurtles at the docking port. “May the sun shine on… Stop praying! Catch me!”')],
  ['pan',pick(
   '守舱机器人封了门。锁下的线直通方舟意识芯片。“听！里头的人快没力气敲门了！”约翰·潘的液压钳已咬住锁头。',
   'The sentry seals the pod. A wire links the lock to the Ark Consciousness Chip. “Hear that? They can barely knock!” John Pan’s hydraulic cutters bite into the lock.')],
  ['lily',pick(
   '莉莉把 X 借过的钟架在操场两端，一脚踩住被风掀起的海沟记录。“来，打一场。看这回两台钟能差出几拳。”',
   'Lily sets the timers X borrowed at opposite ends of the field. She pins the trench logs under one heel. “Let’s spar. How many punches apart will the clocks be this time?”')]
 ];
 const campusBackup=['seer',pick(
  '读心大师重放大学时的对练录像。X 打出一记直拳，两台钟差了整整两秒。他又故意露出下巴。“我能读他的心，照样挨了一拳。换你。”',
  'The Mind Reader replays a punch X threw in college. Two clocks, two seconds apart. He offers his chin again. “I read his mind. He still got me right here. Your turn.”')];
 const factionNotes=pick([
  '阿特拉斯联邦的五个星区依靠星门往来。阿特拉斯大学研究船「方舟」失联后，船员家属连续三年向议会申请重启搜救。新信号传来，联邦派人马营前往白洞，并向山姆叔叔军工订购了救援设备。',
  '艾克努阿斯皇朝由摄政王里奥主持朝政。王庭掌管通往白洞的星门，民间船只出入都要申请许可。XU INDUSTRIES 招募了包括摄政王在内的皇朝成员，组成「重力」号搜救队，由佐伊带队出航。',
  '旧共和国封锁了边境的供氧航线，当地驻军脱离共和国，组建了起义军。他们为医院船保留星门通行权，也在各星区设立联络站。莉莉·潘恩负责从上城护送证据，交给白洞调查组。',
  '太阳兄弟会的修士在白洞沿线经营灯塔和客舍，靠船队捐助维持开支。成员也在港口经营小店，接应需要帮助的船员。列欧尼的农家菜馆是上城的联络点。',
  '尤大星遭到艾克努阿斯皇朝进攻时，各族代表在尤大星火山口缔结了异星联盟。皇朝随后摧毁了这座火山。幸存者将条约带往月庭和奇迹海沟，约定一方遇险，其他成员须开放港口，派船救援。'
 ],[
  'Stargates link the five sectors of the Atlas Federation. For three years, families petitioned Parliament to resume the search for the university research ship Ark. A new signal finally brought funding. The Centaur Battalion is heading to the White Hole with rescue gear from Uncle Sam Arms.',
  'Regent Leo governs the Aknuas Dynasty. The court controls access to the White Hole and requires civilian ships to apply for passage. XU INDUSTRIES recruited every Dynasty fighter, including the regent, for the rescue mission aboard the Gravity. Zoe commands the ship.',
  'When the old republic cut off oxygen shipments to the frontier, its garrisons broke away to form the Rebellion. The Rebels reserve gate access for hospital ships and maintain field offices across the sectors. Lily Payne is sending evidence from Uptown to the White Hole inquiry.',
  'Donations from passing ships keep the Sun Brotherhood\'s beacons and guesthouses open. Members run small businesses in port, where stranded crews can find help. Leoni\'s country restaurant is the Brotherhood\'s contact point in Uptown.',
  'Delegates founded the Alien Alliance at the crater of a volcano on Judah during the Aknuas invasion. The Dynasty later destroyed the volcano. Survivors carried the treaty to the Moon Court and Miracle Trench. Members must open their ports and send rescue ships when a partner calls for help.'
 ]);
 const alternateStories=alternates.map(([,story])=>story);
 return {stages,alternateStories,factionNotes,alternates,campusBackup};
};

// Resolve from the start even when jumping straight to an unlocked stage.
// Thus a replay, a language change and a new run all get the same opponents.
window.campaignMatch=(hero,stage,heroes=window.I18n.cast)=>{
 const player=typeof hero==='number'?heroes[hero]:hero;
 const {stages,alternates,campusBackup}=window.campaignText();
 const used=new Set();
 const available=index=>heroes[index].faction!==player.faction&&!used.has(index);
 const substitute=([id,story])=>[heroes.findIndex(h=>h.id===id),story];
 for(let s=0;s<=stage;s++){
  let [,index,story]=stages[s];
  if(!available(index)) [index,story]=substitute(alternates[s]);
  if(s===6&&!available(index)) [index,story]=substitute(campusBackup);
  if(s===stage)return {index,story};
  used.add(index);
 }
};
