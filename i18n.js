// Language affects copy only. IDs, faction keys, player inputs and saves stay stable.
(() => {
 'use strict';
 let en=false;
 try{en=localStorage.getItem('endless.lang')==='en'}catch{}
 const pick=(zh,english)=>en?english:zh;
 const ui={
  '飞船远征':'Star Voyage','无线模式 Mugen':'MUGEN',
  '战斗曲库':'Jukebox',
  '约翰·潘用光剑弹回佐伊的引力弹':"John Pan deflects Zoe’s gravity orb with his plasma saber",
  '格斗挑战':'FIGHTING ARENA','主菜单':'Main menu','选择模式':'Select mode','ENDLESS 格斗挑战':'ENDLESS Fighting Arena',
  '关卡模式':'Arcade','自由对战':'Versus','修炼空间站':'Training','同机双人或挑战电脑':'Local two-player or CPU match',
  '任选英雄，向木桩练招':'Practice with a training dummy','英雄登场':'Featured fighter','上一位英雄':'Previous fighter','下一位英雄':'Next fighter',
  '上一位英雄 Q':'Previous fighter (Q)','下一位英雄 E':'Next fighter (E)','重播招式和台词像素音':'Replay the move and voice cue',
  '英雄图鉴':'Fighters','操作说明':'Controls','格斗场':'Arena','修炼操作':'Training controls','返回':'Back',
  '开启声音':'Unmute','静音':'Mute','全屏':'Full screen','退出全屏':'Exit full screen',
  '联合体':'Union','皇朝':'Dynasty','起义军':'Rebels','兄弟会':'Brotherhood','异星':'Intergalactic Alliance','阵营':'Factions',
  '艾克努阿斯皇朝':'Aknuas Dynasty','太阳兄弟会':'The Brotherhood of Sunlight','异星联盟':'Intergalactic Alliance',
  '枪炮':'Guns','异能':'Psyche','兵器':'Blades','徒手':'Fists','弓矢':'Bows',
  '左移':'Move left','右移':'Move right','跳跃':'Jump','防御':'Guard','轻击':'Light','重击':'Heavy','技能':'Skill','必杀':'Super',
  '武器动作':'Weapon','切换武器':'Switch weapon','上下拖动瞄准':'Drag up or down to aim','抓人或拿箱':'Grab or lift',
  '弹反':'Parry','闪步':'Dodge','换弹':'Reload','收弓':'Cancel','膝巨':'Knee',
  '返回选角':'Back to select','重播台词像素音':'Replay voice cue','连招表':'Combo List','搓招':'Practice','演示必杀':'Super Demo',
  '上一位':'Previous','返回图鉴':'Fighters','下一位':'Next','选择英雄':'Select Fighter','2P 方向键':'2P Arrows','电脑 V':'CPU V',
  '使用该英雄闯关':'Start Arcade','进入木桩修炼':'Start Training','选择场地':'Select Arena','选择关卡':'Select Stage',
  '练习这套连招':'Practice this combo','返回暂停菜单':'Back to pause','再试一次！':'Try again!','练习':'Practice',
  '支线':'Side','挑战电脑':'vs CPU','同机对战':'Local match','支线对手':'Side match','最终对手':'Final opponent','对手':'Opponent',
  '已暂停':'Paused','继续修炼':'Resume training','继续战斗':'Resume','1P 连招表':'1P combos','清空记录并复位':'Clear stats and reset',
  '重开本场':'Restart match','重试本关':'Retry stage','重选英雄':'Change fighter','返回主菜单':'Main menu',
  '当前浏览器不支持全屏':'Full screen is unavailable in this browser.','当前已静音':'Sound is muted.',
  '跳':'↑','防':'Guard','轻':'Light','重':'Heavy','拉弓':'Draw','膝':'Knee','技':'Skill','必':'Super','异':'Power',
  '切枪':'Gun','切剑':'Sword','切尺':'Ruler','瞄准':'Aim','抓':'Grab','拿':'Lift','抛':'Throw','抓/拿':'Grab','投掷':'Throw','拿箱':'Lift','抓人':'Grab',
  '按住拉弓，上下滑动瞄准，松开发箭':'Hold to draw, slide to aim, release to fire','按住蓄力，松手重击':'Hold to charge, release to strike',
  '重播必杀':'Replay','复位':'Reset','近身':'Near','拉远':'Far','暂停':'Pause','木桩防御':'Guard','不限时':'No time limit',
  '被抓住':'Grabbed','格挡':'Blocked','浮空':'Airborne','受击':'Hit','防御中':'Guarding','木桩':'Dummy','命中！':'Hit!',
  '二次反弹':'Double bank','反弹命中':'Bank shot','远射':'Long shot','空中追击':'Air chase','重击下砸':'Air smash',
  '手枪 · 轻单发 / 重霰弹':'Pistol · Single / Spread','星陨巨剑 · 突刺 / 劈砍':'Starfall · Thrust / Cleave',
  '长钢尺 · 可弹反':'Steel Ruler · Parry','指令手枪 · 点射':'Command Pistol · Burst','天降钢尺':'Ruler Drop',
  '更换弹匣':'Reloading','弹跳板 · 高跳':'Spring jump','投掷货箱':'Crate toss','抓投':'Throw','冲击波':'Pulse',
  '弹反 · 原路返回':'Parry · Return to sender','弹反 · 眩晕 0.5 秒':'Parry · Stun 0.5s','破盾':'Guard break','必杀抵消':'Super clash',
  '必杀被打断':'Super interrupted','弹幕被打断':'Barrage stopped','超级猩猩':'Super Gorilla','体力耗尽 · 还原':'Low HP · Reverted',
  '已还原':'Reverted','长谈 · 硫磺早晨':'Long Talk · Sulfur Morning','粒子穿透':'Guard pierced',
  '挑战通关':'Arcade clear','平局':'Draw','支线完成':'Side stage clear','关卡胜利':'Stage clear','挑战失败':'Defeat',
  '再试一次':'Retry','再战一场':'Rematch','更换场地':'Change arena','挑空':'Launcher','空中轻击':'Air light','空中重击':'Air heavy',
  '拿起货箱':'Lift crate','抓木桩':'Grab dummy','抓取对手':'Grab opponent','封锁':'Locked','还原':'Revert','反制':'Counter',
  '已封锁':'Locked','血量不足':'Low HP','异能优先':'Psyche wins','必杀就绪':'Ready','必杀!':'Super!','闪步就绪':'Dodge ready',
  '蓄力':'Charge','蓄满':'Max','重击蓄力':'Charge heavy','废弃方舟':'Ark Shipyard','奇迹海沟':'Miracle Trench',
  '损毁星门':'Broken Gate','星轨幻境':'Orbital Sim','白洞边缘':'White Hole Rim','大学城':'University City'
 };
 // Full matches keep English copy independent of the Chinese word order.
 const castWords={};
 window.endlessCast.forEach((h,i)=>{
  const other=window.endlessCastEN?.[i];
  if(other)for(const k of ['name','line','weapon','skill','ult'])castWords[h[k]]=other[k];
 });
 function t(s){
  if(s==='联邦')s='联合体';
  if(!en||!s)return s;
  const word=ui[s]??window.moveEnglish?.[s]??castWords[s];
  if(word)return word;
  return s.replace(/^(弹药|星轨|拳势|蓄力)(?= )/,key=>ui[key]||window.moveEnglish[key]);
 }
 // Bind static menu text once. Leave the icons and event listeners in place.
 const fixed=[];
 if(document.documentElement){
  for(const el of document.querySelectorAll('#clash, #home, #home *, #arena, #station-tools, .back')){
   for(const node of el.childNodes)if(node.nodeType===3 && (ui[node.data.trim()]||castWords[node.data.trim()])){
    const original=node.data;
    fixed.push(()=>node.data=original.replace(original.trim(),t(original.trim())));
   }
   for(const attr of ['aria-label','title']){
    const original=el.getAttribute(attr);
    if(original)fixed.push(()=>el.setAttribute(attr,t(original)));
   }
  }
 }
 function apply(){
  if(!document.documentElement)return;
  document.documentElement.lang=pick('zh-CN','en');
  document.title=pick('ENDLESS 格斗挑战 · 无垠','ENDLESS · Fighting Arena');
  const button=document.querySelector('[data-action=language]');
  button.textContent=pick('EN','中文');
  button.lang=pick('en','zh-CN');
  button.title=button.ariaLabel=pick('Switch to English','切换到中文');
  fixed.forEach(fn=>fn());
 }
 function toggle(){
  en=!en;
  try{localStorage.setItem('endless.lang',en?'en':'zh')}catch{}
  apply();
 }
 window.I18n={pick,t,toggle,get en(){return en},get cast(){return pick(window.endlessCast,window.endlessCastEN)}};
 apply();
})();
