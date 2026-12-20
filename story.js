// The numeric opponent indices and stage order also identify campaign saves.
window.campaignText=()=>{
 const {pick,t}=window.I18n;
 const stages=[
  ['废弃方舟',5,pick(
   '世纪战争停火第七天。旧方舟的电台又响了。托尼·李把舱门一锁。“同志，老规矩。越过这条线，算你先动手。”',
   'Day seven of the ceasefire. The derelict’s radio crackles. Tony Lee bolts the hatch. “Same deal, Comrade. Cross that line and you started it.”')],
  ['奇迹海沟',4,pick(
   '无线电信号经海沟中继站转发。杰西卡一箭射穿接收器。“同志，上次让你偷听了半宿。这次，两秒都嫌多！”',
   'The signal runs through the trench. Jessica puts an arrow through your receiver. “You got half a night on our line last time, Comrade. No more!”')],
  ['XU INDUSTRIES',1,pick(
   '信号来自 XU INDUSTRIES。佐伊一挥手，整排档案柜横在门前。“想查我哥的病历？先把枪放下！”',
   'The signal leads to XU INDUSTRIES. Zoe flings a row of cabinets across the door. “You want my cousin’s medical records? Drop your weapons!”')],
  ['损毁星门',6,pick(
   '星门只准医院船通行。米多士一枪打断牵引索。“上回我放军舰过门，对岸的医院就挨了炮。这次，谁也别想过！”',
   'Hospital ships only. Mitos shoots the towline apart. “Last time I let a gunship through that gate, it shelled my hospital. No one gets past me!”')],
  ['星轨幻境',7,pick(
   '通往白洞的航道忽然消失。斯佳丽把整片星空转了半圈。“你们照着我的星图追了三天。现在，自己算吧！”',
   'The route to the White Hole vanishes as Scarlett spins the sky half a turn. “You’ve chased us for three days on my charts. Do your own math!”')],
  ['白洞边缘',8,pick(
   '白洞外缘，重力号的天线藏在一只旧舱里。守舱机器人拖剑突刺。X 的招式，连左脚补的那半步都一模一样。',
   'At the White Hole, a sentry guards Gravity’s antenna in an old pod. It lunges exactly like X, down to the half step with his left foot.')],
  ['大学城',4,pick(
   'X 的实验室刚被军方封锁。杰西卡站在走廊尽头，箭尖朝墙。“同志，上回这箭弹了一次。今天我把两面墙都换了。”',
   'The military sealed X’s lab. Jessica aims at the wall. “One bounce got you last time, Comrade. Today I’ve lined both walls.”')]
 ].map(([name,foe,story])=>[t(name),foe,story]);
 // Keep each substitution beside the encounter it describes. The campus
 // timer check also needs a third partner when both archers are unavailable.
 const alternates=[
  ['river',pick(
   '停火协定准许民船通行，凯恩斯却在旧方舟架起拦船索。“舰炮都没拆，刷层白漆就想冒充客船？”',
   'The truce lets civilian ships through. Cairns drops a chain across the dock. “White paint and a deck gun? That’s your idea of a ferry?”')],
  ['yang',pick(
   '联合体要接管海沟电台。羊士元把军用天线剪成两截。“上次你们占了这儿，求救信号三天没发出去！”',
   'The Federation moves to seize the relay. Yang Shiyuan cuts the army aerial in half. “Last time you ran this place, no one heard an SOS for three days!”')],
  ['pan',pick(
   '约翰·潘正用光剑割开重力号的机库门。“同志，天线是我们从海里捞起来的。你们的军舰再靠近一步，我就把它拆了。”',
   'John Pan cuts through Gravity’s hangar door. “My crew fished that antenna out of the sea, Comrade. Bring your warship closer and it goes for scrap.”')],
  ['sample',pick(
   '山姆波尔奉命扣押逆潮号。她一枪打灭放行灯。“同志，停火那天你从我眼皮底下开溜，这次可没那么好的运气！”',
   'Under orders to seize Riptide, Samplè shoots out the green light. “You slipped by me the day the guns fell silent, Comrade. Not twice!”')],
  ['james',pick(
   '皇朝要征用客船追踪 X。修士高瑞拉徒手掰弯登船梯。“上回你们征走七条船，送回来的只有船钟！”',
   'The Dynasty needs ferries to hunt X. Gorilla bends the boarding ladder in half. “Last time you took seven boats. All we got back were the bells!”')],
  ['pan',pick(
   '重力号的天线连着一枚方舟意识芯片。约翰·潘拔剑守在舱口。“同志，我奉命带走原件。这次别指望我放水。”',
   'Gravity’s antenna carries an Ark Consciousness Chip. John Pan draws his blade. “Orders are to take the original, Comrade. I’m done going easy on you.”')],
  ['lily',pick(
   '莉莉奉命销毁两军争抢的实验记录。她一箭钉死门闩。“名单上都是活人。你要留底，我就得拦你。”',
   'Lily must destroy the records both armies want. Her arrow pins the door shut. “Those names could get people killed. No copies leave this room.”')]
 ];
 const campusBackup=['seer',pick(
  '起义军要公开军方资助 X 的证据。读心大师拦在讲台前。“卷宗里有学生的记忆。连我都得先问他们一句，你们问过吗？”',
  'The Rebels want to prove the army funded X. The Mind Reader bars the podium. “My students’ memories are in there. Even I ask permission. Did you?”')];
 const factionNotes=pick([
  '世纪战争停火仅七天，联合体与皇朝仍在洛克洛格武装对峙。联合体各军以同志相称，隔着战线喊话也沿用这个称呼。议会命东方号前往白洞，抢在皇朝之前夺取列夫金芯片。',
  '艾克努阿斯皇朝掌管白洞外的星门。XU INDUSTRIES 曾招募摄政王里奥等人登上重力号。停火后，公司与山姆叔叔军火联合会合资成立联合公司。里奥奉大帝之命，派佐伊驾驶帝王引擎，活捉失踪的 X 教授。',
  '旧共和国封锁供氧航线后，边境驻军脱离政府，组建起义军。他们沿线设置监听站，掩护医院船通行。停火后，皇朝和联合体同时向白洞调兵。逆潮号奉命查清两军各自的目标。',
  '太阳兄弟会的修士守着航道沿线的灯塔和客舍。每逢军方征船，他们就到列欧尼的农家菜馆登记滞留的平民。引灯号即将驶向白洞，那里还有人等着撤离。',
  '各族代表在尤大星的火山口缔结了异星联盟。皇朝随后摧毁了那座火山，双方至今敌对。余烬号这次要救出 X，也要警告各方，让士兵共享感官的技术一旦失控，会危及所有接入的人。'
 ],[
  'Seven days after the Century War ceasefire, Federation and Dynasty guns still face each other at Locklog. Federation troops address everyone as Comrade, even across enemy lines. Parliament has sent Vostok to the White Hole to secure the Levkin chip before the Dynasty can.',
  'The Aknuas Dynasty controls the gate outside the White Hole. XU INDUSTRIES recruited Regent Leo and his team for Gravity. After the ceasefire, the firm and Uncle Sam Arms formed the Joint Company. On the emperor’s orders, Leo sent Zoe aboard Imperial Engine to capture the missing Professor X alive.',
  'When the old republic cut off oxygen shipments, border garrisons broke away to form the Rebellion. They built listening posts to protect hospital ships. Both the Dynasty and the Federation are sending forces to the White Hole. Riptide must learn what each army wants there.',
  'The monks of the Sun Brotherhood tend beacons and hostels along the shipping lanes. When the military takes the ferries, stranded civilians put their names down at Leoni’s restaurant. Lamplighter is bound for the White Hole to evacuate those still waiting.',
  'The Alien Alliance was founded in a volcanic crater on Judah. The Dynasty destroyed the volcano, and the two remain enemies. Ember’s crew must rescue X and warn every fleet that the technology for sharing soldiers’ senses can endanger everyone on the link.'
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
