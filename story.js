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
   'The Union moves to seize the relay. Yang Shiyuan cuts the army aerial in half. “Last time you ran this place, no one heard an SOS for three days!”')],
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
  '阿特拉斯联合体拥有最先进的空间工程技术，能在白洞喷流的间隙架设星门。作为扇区最稳固的政治联盟，联合体以超视马克思主义为纲，让改造人与各星际族裔在白洞事物上享有同等表决权，而他们将以东方号的名义探查白洞。',
  '艾克努阿思皇朝与联合公司扼守旧帝国的宇航通道。停火后，皇朝虽折损大半舰队，仍是最令人胆寒的人类帝国。停战后，大帝密令帝王引擎活捉失踪的 X 教授，追查列夫金芯片。传闻那枚芯片能打开一条通往旧地的航道。',
  '旧共和国覆灭后，边境星球带的驻军率先脱离政府，组建义军抵抗皇朝的暴政。可在筹建联合体时，那些自由派仍希望分道而行。他们现在叫自己起义军，沿航道架设监听站，借求救频段掩护医院船，继续为建立共和国的理想而战。',
  '太阳兄弟会是一群被流放的罪犯组建的，几百年后，他们是银河里最受人敬重的修士。兄弟会的成员守着航道沿线的灯塔和客舍，为贫民和旅人提供援助，帮助滞留的难民。而这次引灯号驶向白洞，也是因为那里还有人等着撤离。',
  '各族代表在尤大星的火山口缔结了异星联盟。皇朝摧毁了那座火山，也摧毁了人类和各族裔之间的信任。有通灵能力的利平戈人早就意识到星际力量所追逐的列夫金芯片只会让一切继续失控。而余烬号此行唯一的目的就是不遗余力地阻止所有人...'
 ],[
  'The Atlas Union leads the sector in space engineering. Its crews can build stargates in the gaps between jets from the White Hole. Guided by Hypervision Marxism, the sector’s most stable political alliance gives augmented humans and every interstellar people an equal vote on White Hole affairs. Their expedition flies under the name Vostok.',
  'The Aknuas Dynasty and the Joint Company control the old empire’s shipping lanes. Even after losing most of its fleet, the Dynasty remains the most feared human empire. After the ceasefire, the emperor secretly ordered Imperial Engine to capture the missing Professor X alive and track down the Levkin chip. Rumour has it the chip can open a passage to Old Earth.',
  'When the old republic fell, the frontier garrisons were the first to break away and take up arms against the Dynasty. As plans for the Union took shape, the liberals among them chose to go their own way. Now known as the Rebels, they build listening posts along the shipping lanes and use distress frequencies to cover hospital ships. They still fight for a republic.',
  'A band of exiled convicts founded the Brotherhood of Sunlight. Centuries later, its monks are among the most respected in the galaxy. They tend beacons and hostels along the shipping lanes, care for the poor and passing travellers, and shelter stranded refugees. Lamplighter is bound for the White Hole because people there are still waiting for evacuation.',
  'Delegates from across the stars formed the Intergalactic Alliance in a volcanic crater on Judah. When the Dynasty destroyed the volcano, it shattered the trust between humanity and the other peoples of the galaxy. The psychic Lipingo saw the danger long ago. The Levkin chip that every power covets would only send events spiralling further out of control. Ember has one mission now. Stop them all, whatever it takes...'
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
