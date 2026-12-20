// The numeric opponent indices and stage order also identify campaign saves.
window.campaignText=()=>{
 const {pick,t}=window.I18n;
 const stages=[
  ['废弃方舟',5,pick(
   '「方舟」失联三年后，白洞研究所收到了救生舱的信号。两支搜救队争抢最后一个泊位，托尼·李奉命封锁船坞。',
   'Three years after the Ark went missing, the White Hole Institute picked up an escape pod beacon. Two crews are fighting over the last berth. Tony Lee has orders to close the docks.')],
  ['奇迹海沟',4,pick(
   '中继站的时钟比阿特拉斯大学快了两秒。尤大星的大学者杰西卡想用高速相机测量箭穿过星门的时间，请你与她对练。',
   'The relay clock runs two seconds ahead of Atlas University. Grand Scholar Jessica of Judah needs a sparring partner to time an arrow through a stargate.')],
  ['XU INDUSTRIES',1,pick(
   'XU INDUSTRIES 招募的船员已经到齐。试航前，佐伊要考核每个人能否在失重时拦住冲向气闸的乘客。',
   'XU INDUSTRIES has filled every berth on the Gravity. Before launch, Zoe tests whether each recruit can stop a panicked passenger from opening an airlock in zero gravity.')],
  ['损毁星门',6,pick(
   '受损的星门每次只能放行一艘船。搜救队急着赶往白洞，米多士坚持让载着伤员的医院船先走。',
   'Only one ship can pass through the damaged gate. The rescue crew wants to reach the White Hole before it closes. Mitos insists the hospital ship must go first.')],
  ['星轨幻境',7,pick(
   '斯佳丽曾改变一颗卫星的轨道，救下整座城市。如今她在模拟舱里重建了白洞的引力场。你能在她改变星轨时守住对接口吗？',
   'Scarlett once saved a city by changing a satellite\'s orbit. In a simulation of the White Hole, defend the docking port as she shifts the orbits around you.')],
  ['白洞边缘',8,pick(
   '救生舱的防卫机器人拒绝对接。它认得佐伊，还会用她表哥艾克斯的招式。舱外的检修口上，印着「方舟意识芯片」的标记。',
   'The pod\'s sentry refuses to dock. It recognizes Zoe and fights just like her cousin Eikks. A service panel bears the words “Ark Consciousness Chip.”')],
  ['大学城',4,pick(
   '艾克斯失踪前，曾借走两台计时器测试意识芯片。杰西卡把它们装在箭靶两侧，请你帮她复核当年的数据。',
   'Eikks borrowed two timers to test the consciousness chip before he vanished. Jessica has mounted them beside the targets at Atlas University. Help her check his readings.')]
 ].map(([name,foe,story])=>[t(name),foe,story]);
 const alternateStories=pick([
  '托尼·李奉命清空船坞，给搜救队腾出泊位。凯恩斯的回收设备还没卸完，他挡在吊车前要求再给五分钟。',
  '杰西卡要校准海底站的时钟。山姆波尔带来了山姆叔叔军工的测速器，两人约好用一场弓与枪的对决同步设备。',
  '「重力」号准备试航。约翰·潘负责登船演练，他要试试船员能否在狭窄的气闸里挡住闯入者。',
  '医院船正在过门。山姆波尔要求优先放行一船救援物资，米多士没有让开。',
  '斯佳丽发现两条航迹都经过陨石带。凯恩斯在模拟舱里扮演受困的船员，测试遭遇撞击时能否安全脱身。',
  '救生舱的防卫机器人拒绝让人接近。潘调出艾克斯教授留下的训练程序，与模拟对手交手，寻找防卫程序的弱点。',
  '莉莉带来了海沟的观测记录。她和杰西卡约在大学操场对射，让两套计时器同时记录箭矢落地的瞬间。'
 ],[
  'Tony Lee has orders to clear a berth for the rescue ships. Cairns still has equipment to unload. He plants himself in front of the crane and asks for five more minutes.',
  'Jessica needs to synchronize the underwater clocks. Samplè brought a speed sensor from Uncle Sam Arms. A contest of bow against gun will put it to the test.',
  'The Gravity is about to launch. John Pan is running a boarding drill. Can the crew stop an intruder in a narrow airlock?',
  'The hospital ship is entering the gate. Samplè demands priority for a freighter carrying relief supplies. Mitos holds his ground.',
  'Both routes cross an asteroid belt. Cairns plays a stranded sailor in Scarlett\'s simulator. Can he break free after a collision?',
  'The sentry will not let anyone near the pod. Pan loads Professor Eikks\'s training program. A bout against the simulation might reveal a weakness.',
  'Lily brought the trench logs to campus. She and Jessica will shoot at the same target while two timers record the moment the arrows strike.'
 ]);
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
 return {stages,alternateStories,factionNotes};
};
