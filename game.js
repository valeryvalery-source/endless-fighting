(() => {
'use strict';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const game=$('#game'), menu=$('#menu'), overlay=$('#overlay'), arena=$('#arena'), ctx=arena.getContext('2d');
const {t:tr,pick}=I18n;
let heroes=I18n.cast;
let {stages,factionNotes}=campaignText();
// Keep four centred rows. Half-cell tracks let rows of four and five share a centre.
const castSize=heroes.length, rosterCols=Math.ceil(castSize/4);
const rowStarts=[0,Math.floor(castSize/4),Math.floor(castSize/2),Math.round(3*castSize/4)];
const rosterSlots=rowStarts.flatMap((start,r)=>{
 const count=(rowStarts[r+1]??castSize)-start;
 return Array.from({length:count},(_,i)=>{
  const near=row=>{
   const n=(row+4)%4,first=rowStarts[n],size=(rowStarts[n+1]??castSize)-first;
   return first+Math.floor((i+.5)*size/count);
  };
  return {column:1+rosterCols-count+2*i,up:near(r-1),down:near(r+1)};
 });
});
function adjacentHero(i,dir){
 if(dir===2)return rosterSlots[i].up;
 if(dir===3)return rosterSlots[i].down;
 return (i+(dir?1:-1)+heroes.length)%heroes.length;
}
const previewStage={pan:0,zoe:2,river:2,sample:3,jessie:1,lee:0,nikolaos:3,scarlett7:4,x:5,yang:4,
 leo:0,tony:2,seer:5,leoni:3,lily:1,james:4,fei:0,zenith:3,steve:6,jiahui:2};
const classes={gun:'枪炮',orbit:'异能',blade:'兵器',fist:'徒手',bow:'弓矢'};
const guide=h=>window.FightGuide[h.id];
const weaponGuide=f=>f.rulerMode?guide(f).ruler:guide(f);
const hasSwap=h=>h.id==='x'||h.id==='sample';
const swapLabel=f=>tr(f.id==='x'?(f.gunMode?'切剑':'切枪'):(f.rulerMode?'切枪':'切尺'));
const category=h=>tr(classes[guide(h).system]);
// Keep the optional campus victory separate from the six-stage campaign save.
const campusStage=6;
// Browsers can disable storage for file:// or private tabs. Keep that
// session playable, including its first recruit, until the tab closes.
const volatile=new Map();
const get=(key,def)=>{
 if(volatile.has(key))return volatile.get(key);
 try{return localStorage.getItem('endless.'+key)??def}catch{return def}
};
const put=(key,v)=>{
 try{localStorage.setItem('endless.'+key,v);volatile.delete(key)}
 catch{
  volatile.set(key,String(v));
  if(key==='voyage'||key.startsWith('credits.'))toast(pick('存储不可用，进度仅保留在本页','Storage unavailable · Session only'));
 }
};
const num=(key,max,def=0)=>Math.max(0,Math.min(max,parseInt(get(key,def),10)||0));
let campusCleared=get('campusCleared','0')==='1',campusFrom=0;
let page='home',modal='',versus=false,selected=[Math.max(0,heroes.findIndex(h=>h.id===get('fighter','pan'))),1],active=0,unlocked=num('cleared',6),
 stage=0,choice=0,muted=get('muted','0')==='1',stageArt=new Image(), clock=0,toastTimer;
window.FightingStageArt=stageArt;
stageArt.src='arenas.webp?v=ac2de';
const campusArt=new Image();
campusArt.src='campus.webp?v=ac2de';
// Custom matches keep the same stages and scoring with either kind of opponent.
let cpuOpponent=false;
let portal=null,relay=null,station=null,voyage=null,transmission=null,mugen=null,barrage=null;
const flightRoot=$('#voyage');
const training=()=>!!station&&!theater;
const localDuel=()=>versus&&!cpuOpponent;
let online=null,netCancel='',bufferedSuper=-1;
const seat=p=>online?p===online.side:!p||localDuel();
const labelsFor=p=>hints[online?0:p];
const combatRolls=fn=>online?online.stream.run(fn):fn();
function leaveRoom(){
 online?.close();online=null;bufferedSuper=-1;netCancel='';
}
function lostRoom(reason){
 if(!online)return;
 leaveRoom();clearInputs();opening.stop();sound.scene('off');
 showModal('offline','<h2>'+pick('联机结束','Disconnected')+'</h2><p>'+reason+'</p>'+
  tag('versus',pick('返回对战大厅','VS lobby'),'primary')+tag('home',tr('返回主菜单')));
}
window.addEventListener('pagehide',()=>{
 const msg=pick('页面已离开。','Page closed.');
 if(online){lostRoom(msg)}
 else portal?.room?.fail('left');
});
const sideName=p=>p&&!localDuel()?'CPU':(p+1)+'P';
const digits=n=>String(n).padStart(2,'0');
const tag=(action,label,classes='')=>'<button class="'+classes+'" data-action="'+action+'">'+label+'</button>';
const portrait=(i,cls='')=>{
 const id=heroes[i]?.id;
 if(id==='fei'||id==='zenith'||id==='steve'||id==='jiahui')return '<div aria-hidden="true" class="face '+id+' '+cls+'"></div>';
 return '<div aria-hidden="true" class="face '+cls+'" style="--col:'+i%4+';--row:'+Math.floor(i/4)+'"></div>';
};
const heroName=i=>heroes[i].name;
const backBtn=$('.back');
const keys=[['KeyA','KeyD','KeyW','KeyS','KeyJ','KeyK','KeyL','KeyU','KeyQ','KeyE','KeyI','KeyH','KeyC'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit0','Digit7','Digit8']];
const names=['left','right','jump','guard','light','heavy','special','ultimate','parry','switchWeapon','aim','interact','drop'];
const controlLabels=()=>['左移','右移','跳跃','防御','轻击','重击','技能','必杀','武器动作','切换武器','上下拖动瞄准','抓人或拿箱'].map(tr).concat(pick('从浮台下落','Drop through platform'));
let labels=controlLabels();
const hints=[['A','D','W','S','J','K','L','U','Q','E','I','H','C'],['←','→','↑','↓','1','2','3','4','5','6','0','7','8']];
function weaponAction(h){
 if(h.id==='jiahui')return h.onFoot?pick('登盘','Mount'):pick('离盘','Land');
 return h.gunMode?tr('换弹'):h.rulerMode?tr('弹反'):({blade:tr('弹反'),fist:tr('闪步'),gun:tr('换弹'),bow:tr('收弓'),orbit:tr('异能')})[guide(h).system]||'';
}
const kb=x=>'<kbd>'+x+'</kbd>';

function toast(message){
 clearTimeout(toastTimer); $('#toast').textContent=message;
 toastTimer=setTimeout(()=>$('#toast').textContent='',2400);
}
function setSound(){
 sound.enable(!muted);
 if(muted)opening.stop();
 const btn=$('[data-action=sound]');
 btn.title=muted?tr('开启声音'):tr('静音'); btn.ariaLabel=btn.title;btn.innerHTML=icon(muted?'mute':'sound');
}
setSound();
function updateFullscreen(){
 const btn=$('[data-action=full]'),full=!!document.fullscreenElement;
 btn.title=full?tr('退出全屏'):tr('全屏');btn.ariaLabel=btn.title;btn.innerHTML=icon(full?'exit':'full');
}
document.addEventListener('fullscreenchange',updateFullscreen);
updateFullscreen();
if(!document.fullscreenEnabled)$('[data-action=full]').hidden=true;
function to(p){
 if(p!=='battle'&&online)leaveRoom();
 hideModal();
 if(portal){portal.leave?.();portal=null}
 $('#portal').onclick=null;$('#portal').replaceChildren();
 $('#portal').className='';
 $('#portal').hidden=p!=='portal';
 if(p==='home'){
  const m=fleet();
  if(!m.started&&!m.all){openPortal('enlist');return}
  updateAccount(m);
  relay=null;
 }
 const wasMugen=page==='mugen';
 if(wasMugen){mugen.leave();mugen=null}
 $('#mugen').hidden=p!=='mugen';
 if(page==='voyage')voyage.leave();
 flightRoot.hidden=p!=='voyage';
 clearTimeout(speakerTimer);opening.stop();game.dataset.page=page=p;
 $('#home').hidden=p!=='home';$('#battle').hidden=p!=='battle';
 const playing=p==='battle'||p==='mugen'||p==='barrage'||p==='portal';
 $('#toolbar').hidden=playing;backBtn.hidden=p==='home'||playing;
 menu.hidden=p==='home'||p==='voyage'||playing;
 if(p!=='battle'&&p!=='barrage')sound.scene('menu');
 if(p==='home'){
  highlight(wasMugen?1:voyage?0:station?4:versus?3:2);
  station=null;voyage=null;featureHero(selected[0]);
 }
 if(p==='voyage')voyage.mount();
 if(p!=='battle')$('#station-tools').hidden=true;
 if(p==='roster'||p==='archive')roster();
 if(p==='stages')stageMenu();
 clearInputs();
}
function highlight(i){
 choice=i;
 $$('#modes button,#home .links button,#account button').forEach((el,n)=>el.classList.toggle('chosen',i===n));
}
const preview=(h,p)=>'<canvas class="demo" data-i="'+h.i+'" data-p="'+p+'" width="182" height="130" aria-label="'+h.name+pick('的技能演示',' move demo')+'"></canvas>';
const sigil=n=>n<0?'':'<canvas class="seal" data-seal="'+n+'" width="64" height="64" aria-hidden="true"></canvas>';
const faction=h=>Factions.names.indexOf(h.faction);
function seals(n){
 return '<nav class="crests" aria-label="'+tr('阵营')+'">'+Factions.names.map((name,i)=>
  '<button data-action="crest'+i+'" style="--fc:'+Factions.colors[i]+'" class="'+(i===n?'active':'')+'">'+sigil(i)+'<span>'+tr(name)+'</span></button>').join('')+'</nav>';
}
function drawSeals(t){
 const list=modal==='faction'?$$('#overlay .seal'):$$('#menu .seal');
 for(const el of list){
   const active=!reduceMotion&&el.parentNode.matches('.active,:hover,:focus-visible,h3,.crest-main');
   const tick=active?Math.floor(t*.03)*2:0;
   if(el._tick===tick)continue;
   el._tick=tick;Factions.draw(el.getContext('2d'),+el.dataset.seal,tick,active);
 }
}
function showFaction(i){
 clearTimeout(speakerTimer);opening.stop();sound.play('move');
 const members=heroes.filter(h=>faction(h)===i);
 const route=VoyageLog().routes[i];
 const heading=pick(i===1?'皇朝':Factions.fullNames[i],route.name);
 showModal('faction','<div class="crest-main" style="--fc:'+Factions.colors[i]+'">'+sigil(i)+
  '<h2>'+heading+'</h2><p>'+factionNotes[i]+'</p>'+
  '<p class="assignment">'+pick('飞船','Ship')+' · '+route.ship+'<br>'+
  pick('远征任务','Mission')+' · '+route.mission+'</p></div>'+
  (members.length?'<div class="members">'+members.map(h=>tag('member'+h.i,portrait(h.i)+'<span>'+h.name+'</span>')).join('')+'</div>':'')+
  seals(i)+tag('close',tr('返回选角'),'primary'));
 drawSeals(performance.now());
}
const nameplate=h=>'<h3 title="'+tr(h.faction)+'">'+sigil(faction(h))+h.name+'</h3><p>'+category(h)+'　/　'+h.weapon+'</p>';
const replay=h=>'<button data-action="line'+h.i+'" class="line" title="'+tr('重播台词像素音')+'">'+icon('sound')+h.line+'</button>';
const guideButton=p=>tag('guide'+p,tr('连招表'),'show-guide')+tag('air'+p,tr('搓招'),'air-link');
function portraitCard(h){
 return '<article class="hero-info" style="--accent:'+h.color+'"><div class="portrait">'+portrait(h.i)+
 '<small>' +(h.id==='x'?'BOSS':pick(h.en,tr(h.faction).toUpperCase()))+'</small></div>'+nameplate(h)+replay(h)+'</article>';
}
function playerCard(h,p){
 return '<article class="hero-info fighter-card '+(p?'right ':'')+(active===p?'current':'')+'" style="--accent:'+h.color+'">'+
 '<small>'+sideName(p)+'　' +pick(h.en,tr(h.faction).toUpperCase())+'</small>'+preview(h,p)+nameplate(h)+replay(h)+
 desc(h,p)+'<div class="try">'+tag('preview'+p,tr('演示必杀'))+guideButton(p)+'</div></article>';
}
function desc(h,p=0){
 const cpu=p&&!localDuel(),power=guide(h).power;
 return '<div class="moves"><div>'+kb(cpu?tr('技'):hints[p][6])+'<strong>'+h.skill+'</strong></div>'+
 '<div>'+kb(cpu?tr('必'):hints[p][7])+'<strong>'+h.ult+'</strong></div>'+
 (power?'<div class="extra-power">'+kb(cpu?tr('异'):hints[p][8])+'<strong>'+tr(power.name)+'</strong></div>':'')+'</div>';
}
function abilityNotes(h,details=false){
 if(h.id==='fei')return pick(
  'J 挥钩，K 蓄力砸钩，L 拉近。三招命中甩钩，连段打完有 25% 概率召来周姐。U 拔出背上的霰弹枪旋转扫射。',
  'J hooks. Hold K to smash. L reels in. Three hits spin the chain. Finish a combo for a 25% chance to call Zhou. U spins with a shotgun.'
 )+(details?pick(' 周姐一拳造成 3 点伤害，眩晕 0.5 秒，冷却 8 秒。落地停留 3 秒，在场时双方都不能再召唤。霰弹可格挡或弹反。',' Zhou punches once for 3 damage and a 0.5s stun. Cooldown 8s. She stays 3s. Neither side can call her while she’s here. Block or parry the pellets.'):'');
 if(h.id==='zenith')return pick(
  'J 舞棍，K 蓄力突刺。L 飞刀命中封锁对手 L 6 秒，冷却 15 秒。直击必召史蒂夫。U 拉近挑飞，双棍 6 秒。',
  'J twirls. Hold K to thrust. L throws a knife (15s cooldown). Hits lock L for 6s and always call Steve. U grants twin staves for 6s.'
 )+(details?pick(' 飞刀和酒瓶均可格挡或弹反。酒瓶命中造成 4 点伤害，拉近敌人并眩晕 0.5 秒。史蒂夫停留 3 秒。双棍状态下 J 和 K 都能转身舞棍。',' Block or parry either throw. Steve stays for 3s. His bottle deals 4 damage, pulls the target in and stuns for 0.5s. J and K both spin the twin staves.'):'');
 if(h.id==='yang'){
  const rate=Math.round(YangRapier.blockChance*100);
  const text=pick('打出连招或完成十剑必杀，召来一把飞剑，最多五把，各持续 7 秒。三把起切换刺剑，轻击交替突刺，重击横剑蓄力后连刺。飞剑随机追击，有 '+rate+'% 概率挡下攻击。',
   'Finish a combo or ten-blade Super for a 7s orbiting sword (max five). At three, Light alternates thrusts and charged Heavy unleashes a flurry. Swords pursue and have a '+rate+'% chance to block a hit.');
  const cooldown=YangRapier.blockCD/60, interval=YangRapier.minDelay/60+'–'+YangRapier.maxDelay/60;
  return text+(details?pick(' 每隔 '+interval+' 秒追击一次，格挡冷却 '+cooldown+' 秒。',' Strikes every '+interval+'s. Block cooldown '+cooldown+'s.'):'');
 }
 const {tip,power}=guide(h);
 return tr(tip)+(power?'<br><strong>'+tr(power.name)+' · '+power.cd/60 +pick(' 秒冷却','s cooldown')+'</strong> '+tr(power.desc):'');
}
function linkNotes(h,p=0,replay=false){
 const link=SkillLinks[h.id],actions='JKLUQE';
 const local=s=>s.replace(/\b[JKLUQE]\b/g,k=>hints[p][4+actions.indexOf(k)]);
 return '<section class="link-notes">'+(replay?tag('linkDemo',pick('演示','Play')+icon('next'),'link-play'):'')+'<strong>'+pick(...link.name)+'</strong> '+
   '<b>'+local(link.keys)+'</b><p>'+local(pick(...link.desc))+'</p></section>';
}
const playerKeys=(code,p)=>[...code].map(k=>hints[p][4+'JKLU'.indexOf(k)]);
const keyRow=(code,p)=>playerKeys(code,p).map(kb).join('<i>›</i>');
function soloDetail(h,book){
 return '<article class="profile" style="--accent:'+h.color+'">'+preview(h,0)+
 '<div class="demo-title">'+h.skill+'</div>'+desc(h)+
 (book?'<button class="bio" data-action="readBio" aria-label="'+pick('展开'+h.name+'的档案','Open profile for '+h.name)+'">'+icon('full')+h.bio+'</button>':'<p class="perk">'+abilityNotes(h)+'</p>')+
 '<div class="try">'+tag('preview',tr('演示必杀'))+guideButton(0)+'</div></article>';
}
function readBio(offset=0){
 clearTimeout(speakerTimer);opening.stop();
 if(offset){
  selected[0]=(selected[0]+offset+heroes.length)%heroes.length;
  put('fighter',heroes[selected[0]].id);
  roster();
 }
 const h=heroes[selected[0]];
 showModal('dossier','<article style="--accent:'+h.color+'"><header>'+
  portrait(h.i)+'<div><small>'+pick(h.en,category(h).toUpperCase())+'</small><h3>'+h.name+'</h3><span>'+tr(h.faction)+'　/　'+h.weapon+'</span></div>'+
  '</header><p>'+h.bio+'</p></article><nav>'+tag('bioPrev',tr('上一位'))+tag('close',tr('返回图鉴'),'primary')+tag('bioNext',tr('下一位'))+'</nav>');
 if(offset)overlay.querySelector('[data-action='+(offset<0?'bioPrev':'bioNext')+']').focus({preventScroll:true});
}
let demos=[],lab=null,dojo=null,speakerTimer=0;
function demo(t){
 drawSeals(t);
 for(const d of demos){
  d.display.render((t-d.started)*.06);
  if(d.h.id==='sample'){
   const name=d.display.showRuler?tr(guide(d.h).ruler.skill):d.h.skill;
   for(const el of d.titles)setText(el,name);
  }
 }
}
const fleet=()=>new VoyageManifest({cast:heroes,get,put});
function updateAccount(m){
 Skins.sync(m);
 const free=$('#account [data-action=free]');
 free.innerHTML=icon(m.all?'tick':'lock')+pick(m.all?'返回正式':'全解锁',m.all?'Career':'Unlock all');
 free.setAttribute('aria-pressed',m.all);
 $('#account [data-action=ship]').innerHTML=icon('ship')+pick('进入飞船','Board ship');
 const shop=$('#account [data-action=shop]');
 shop.innerHTML='<b>✦ '+m.credits.toLocaleString('en-US')+'</b>'+pick('商城','Shop')+(m.packs+m.choices?'<em>+'+(m.packs+m.choices)+'</em>':'');
 shop.title=(m.creditID||pick('默认钱包','Default wallet'))+' · '+pick('商城内点余额切换钱包','Tap the shop balance to switch wallets');
}
function rewardCredits(amount){
 const earned=fleet().earn(amount);
 if(earned)toast(Tutorial.credits(earned));
}
function openPortal(kind,titleState){
 to('portal');station=null;voyage=null;
 const options={root:$('#portal'),cast:heroes,get,put,portrait,toast,
  onExit:h=>{if(h?.id)selected[0]=h.i;to('home');highlight(0)},
  onLanguage:()=>{
    const state=kind==='start'?portal.snapshot():null;
    I18n.toggle();heroes=I18n.cast;({stages,factionNotes}=campaignText());labels=controlLabels();setSound();updateFullscreen();
    openPortal(kind,state);
  }};
 if(kind==='start')portal=new StarTitle({...options,titleState});
 else if(kind==='enlist')portal=new Enlist(options);
 else if(kind==='versus'){
  portal=new RelayLobby({...options,profile:fleet(),existing:relay,stages,lost:lostRoom,
   fight:(room,teams)=>{
    online=room;relay=teams;cpuOpponent=false;stage=room.stage;
    startMatch();
   },
   start:teams=>{
    relay=teams;cpuOpponent=teams.cpu;selected=teams.leads;
    stage=2;to('stages');
   }});
 }else portal=new Hangar({...options,shop:kind==='choice'?'choice':kind==='shop'});
}
function roster(){
 const book=page==='archive',duo=versus&&!book,h=heroes[selected[0]];
 const current=heroes[selected[duo?active:0]],index=faction(current);
 const record=fleet();
 const restricted=h.id==='x'&&!record.unlocked(h.id);
 const pending=record&&!record.unlocked(h.id);
 menu.innerHTML='<div class="screen choose" style="--fc:'+(Factions.colors[index]||current.color)+'"><header class="roster-head"><h2>'+(book?tr('英雄图鉴'):station?tr('修炼空间站'):tr('选择英雄'))+'</h2>'+seals(index)+'</header><div class="select-layout '+(duo?'duo':'solo')+'">'+
 (duo?playerCard(h,0):portraitCard(h))+'<div class="pick-center">'+
 (duo?'<div class="tabs">'+tag('player0','1P WASD',active?'':'active')+
 tag('player1',tr('2P 方向键'),active&&!cpuOpponent?'active':'')+
 tag('cpu',tr('电脑 V'),active&&cpuOpponent?'active':'')+'</div>':'')+
 '<div class="grid" style="--columns:'+2*rosterCols+'">'+heroes.map(({i,name,id,color})=>{
  const first=selected[0]===i,second=duo&&selected[1]===i;
  const locked=!book&&record&&!record.unlocked(id);
  return '<button data-action="hero'+i+'" class="slot '+(first?'p1 ':'')+(second?'p2':'')+(locked?' recruit-locked':'')+'" aria-label="'+name+(locked?(id==='x'?pick(' 需完成全部远征并购买',' Finish all expeditions and buy X'):pick(' 未招募',' Locked')):'')+'" title="'+name+' · '+category(heroes[i])+'" style="--accent:'+color+';--slot:'+rosterSlots[i].column+'">'+portrait(i)+
  (locked?'<b>'+icon('lock')+'</b>':first&&!book?'<b>1P</b>':'')+(second?'<b class="second">'+sideName(1)+'</b>':'')+'</button>';
 }).join('')+'</div><div class="weapon-key">'+Object.entries(classes).map(([id,label])=>tag('arm'+id,tr(label),guide(heroes[selected[duo?active:0]]).system===id?'active':'')).join('')+'</div></div>'+
 (duo?playerCard(heroes[selected[1]],1):soloDetail(h,book))+
 '</div><div class="foot">'+(restricted?tag('shop',pick('BOSS · X 解锁条件','BOSS · Unlock X'),'primary'):pending?tag('recruit',icon('lock')+pick(' 招募卡包',' Recruit'),'primary'):book?tag('playHero',tr('开始教学'),'primary'):tag('pick',(station?tr('进入木桩修炼'):duo?tr('选择场地'):tr('选择课程'))+' '+icon('next'),'primary'))+'</div></div>';
 const now=performance.now();
 demos=$$('.demo').map(canvas=>{
  const hero=heroes[+canvas.dataset.i],p=+canvas.dataset.p;
  const alternate=hero.id==='sample';
  const titles=alternate?canvas.parentElement.querySelectorAll('.demo-title,.moves div:first-child strong'):null;
  return {canvas,h:hero,p,titles,started:now,display:new Exhibition(canvas,hero,{flip:!!p,at:p?51:23,follow:true,alternate,gap:alternate?65:91})};
 });
 demo(now);
}
function pickHero(i,p=active){
 selected[p]=i;active=p;
 if(!p)put('fighter',heroes[i].id);
 sound.play('move');roster();
 clearTimeout(speakerTimer);opening.stop();
 if(!muted)speakerTimer=setTimeout(()=>opening.speak(heroes[i].id,muted),150);
}
function opponent(s){
 return campaignMatch(heroes[selected[0]],s,heroes).index;
}
function openGuide(p,fromPause=false,ruler=fromPause&&duel.fighters[p].rulerMode,route=fromPause&&station?station.route:0){
 const h=fromPause?team[p]:heroes[selected[p]],base=guide(h),g=ruler?base.ruler:base;
 clearTimeout(speakerTimer);opening.stop();
 const swap=base.ruler?tag('labSwap',kb(hints[p][9])+' '+tr(ruler?'切枪':'切尺'),'lab-swap'):'';
 const weapon=base.ruler?(ruler?pick('长钢尺','Steel Ruler'):pick('指令手枪','Command Pistol')):h.weapon;
 showModal('lab','<header class="coach-head"><h2>'+h.name+'</h2>'+swap+tag('air'+p,pick('搓招与空追 ','Air combos ')+icon('next'),'air-link')+'</header><div class="lesson" style="--accent:'+h.color+'"><div class="training">'+
 '<canvas width="292" height="151"></canvas><div class="sequence"></div><div class="tech"></div><div class="effect"></div><div class="try-input">'+pick('试招 ','Try ')+[...'JKL'].map((k,n)=>tag('try'+k,labels[n+4]+' '+hints[p][n+4])).join('')+'</div></div>'+
 '<div class="routes-list"><strong>'+(ruler?tr('兵器'):category(h))+'　·　'+weapon+(g.power?'　'+kb(hints[p][8])+' '+tr('异能'):'')+'</strong><p>'+abilityNotes(h,true)+'</p>'+linkNotes(h,p,true)+
 g.combos.map((q,i)=>tag('route'+i,'<span>'+tr(q.name)+'</span><span>'+keyRow(q.keys,p)+'</span>')).join('')+
 '</div></div>'+(fromPause&&station?'<div class="pin-choice">'+tag('pinCombo',tr('练习这套连招'),'primary')+tag('close',tr('返回'))+'</div>':tag('close',fromPause?tr('返回暂停菜单'):tr('返回选角'),'primary')));
 lab={p,h,g,ruler,fromPause,maxKeys:Math.max(...g.combos.map(q=>q.keys.length)),canvas:$('.training canvas'),keys:$('.sequence'),tech:$('.tech'),idx:-1};
 if(fromPause&&station?.link&&!ruler)playLink();
 else playRoute(route);
}
function playLink(){
 const {h,p}=lab;
 lab.manual=false;lab.link=true;lab.started=performance.now();
 lab.display=new Exhibition(lab.canvas,h,{combo:'link',link:true,period:155});
 lab.keys.innerHTML=LinkReplays[h.id].slice(1).map(([k])=>kb(hints[p][4+'JKLUQE'.indexOf(k)])).join('<i>›</i>');
 lab.steps=$$('.sequence kbd');
 $('.effect').textContent=pick('按键亮起时出招','Watch the highlighted inputs');
 $$('.routes-list button').forEach(el=>el.classList.toggle('active',el.dataset.action==='linkDemo'));
}
function playRoute(idx){
 lab.link=false;
 const q=lab.g.combos[idx];
 lab.manual=false;lab.idx=idx;lab.started=performance.now();
 lab.display=new Exhibition(lab.canvas,lab.h,{combo:q.keys,ruler:lab.ruler,period:155});
 displayKeys(idx);
}
function displayKeys(idx){
 lab.idx=idx;
 const q=lab.g.combos[idx];
 lab.keys.innerHTML=keyRow(q.keys,lab.p);
 lab.steps=$$('.sequence kbd');
 lab.tech.textContent=tr(q.name);
 $('.effect').textContent=tr(q.desc);
 $$('.routes-list button').forEach(el=>el.classList.toggle('active',el.dataset.action==='route'+idx));
}
function tryStrike(k){
 if(lab.link)playRoute(Math.max(0,lab.idx));
 const t=performance.now();
 if(!lab.manual||t-lab.lastTap>710||lab.complete||lab.typed.length>=lab.maxKeys){
   lab.manual=true;lab.hits=0;lab.typed='';lab.complete='';lab.started=t;
   lab.commands=new Map();
   lab.display=new Exhibition(lab.canvas,lab.h,{combo:'manual',ruler:lab.ruler,commands:lab.commands,period:999});
 }
 const pos=Math.max(Math.round((t-lab.started)*.06),lab.display.t+1,lab.typed.length?lab.lastFrame+3:0);
 lab.lastFrame=pos;lab.commands.set(pos,k);
 lab.typed+=k;lab.lastTap=t;
 const route=lab.g.combos.findIndex(q=>q.keys===lab.typed);
 if(route!==-1&&route!==lab.idx)displayKeys(route);
 sound.play(k==='J'?'light':k==='K'?'heavy':'special');
}
function labFrame(t){
 const manual=lab.manual;
 const tick=Math.max(0,Math.floor((t-lab.started)*.06))%(manual?999:155);
 lab.display.render(tick);
 const [f,target]=lab.display.duel.fighters,route=lab.g.combos[lab.idx];
 const damage=target.maxHp-target.hp;
 const stats=damage?'　'+damage+pick(' 伤害',' DMG'):'';
 if(lab.link){
  const frames=LinkReplays[lab.h.id];
  lab.steps.forEach((el,n)=>el.classList.toggle('lit',tick>=17+frames[n+1][1]));
  setText(lab.tech,pick(...SkillLinks[lab.h.id].name)+stats);
  if(lab.display.linked)setText($('.effect'),pick('联动成功','Linked!'));
  else setText($('.effect'),pick('按键亮起时出招','Watch the highlighted inputs'));
  return;
 }
 if(!manual){
  lab.steps.forEach((el,n)=>el.classList.toggle('lit',tick>=17+n*10));
  setText(lab.tech,tr(route.name)+(f.combo>0?'　'+f.combo+' HIT':'')+stats);
  return;
 }
 lab.steps.forEach((el,n)=>{
  el.classList.toggle('lit',lab.typed[n]===route.keys[n]);
  el.classList.toggle('miss',!!lab.typed[n]&&lab.typed[n]!==route.keys[n]);
 });
 if(f.chainName&&!lab.complete){lab.complete=tr(f.chainName);sound.play('chain')}
 if(f.combo>0)lab.hits=f.combo;
 const message=lab.complete?lab.complete+'　'+lab.hits+' HIT'+stats:
   t-lab.lastTap>680?tr('再试一次！'):pick('练习　','Try ')+playerKeys(lab.typed,lab.p).join(' › ');
 setText(lab.tech,message);
 if(t-lab.lastTap>1900)playRoute(lab.idx);
}
// The title screen rotates through the cast without playing unsolicited audio.
const feature=$('#featured'),heroStage=feature.querySelector('canvas');
let lead=selected[0],leadAt=0,attract=null;
function featureHero(i,audible=false){
 lead=(i+heroes.length)%heroes.length;
 const h=heroes[lead];
 leadAt=performance.now();
 feature.style.setProperty('--accent',h.color);
 feature.querySelector('.lead-copy').innerHTML='<strong>'+h.name+'<small>'+h.skill+'</small></strong><span>'+icon('sound')+h.line+'</span>';
 attract=new Exhibition(heroStage,h,{period:300,at:38,follow:true,center:.39});
 if(audible)opening.speak(h.id,muted);
}
function homeFrame(t){
 if(!reduceMotion)coverFrame(t);
 if(!attract||(!reduceMotion&&t-leadAt>=4750))featureHero(attract?lead+1:lead);
 attract.render(reduceMotion?0:(t-leadAt)*.06);
}
const stageAvailable=i=>!!stages[i]&&(versus||i===campusStage||i<=unlocked||VoyageManifest.free(get));
function chooseStage(i){
 if(!stageAvailable(i))return;
 if(i===campusStage&&stage!==i)campusFrom=stage;
 stage=i;sound.play('move');stageMenu();
}
function moveStage(dir){
 const narrow=matchMedia('(max-aspect-ratio:11/10)').matches;
 const cols=narrow?2:3,from=stage===campusStage?campusFrom:stage;
 // The campus spans both rows on desktop and both columns on mobile.
 const route=stages.map((_,i)=>i).filter(i=>{
   if(i===campusStage)return true;
   if(!stageAvailable(i))return false;
   if(dir<2)return narrow||Math.floor(i/cols)===Math.floor(from/cols);
   return i%cols===from%cols;
 });
 chooseStage(route[(route.indexOf(stage)+(dir%2?1:-1)+route.length)%route.length]);
}
const flightAfter=stage=>[0,2,4].includes(stage);
const grazeRecord=stage=>'arcade.graze.'+stage;
function arcadeFlight(advance){
 const h=heroes[selected[0]],leg=stage;
 let earned=0;
 to('barrage');
 sound.scene('battle',h.id);
 barrage=new MugenBarrage(game,{
  level:leg+1,faction:faction(h),theme:leg,reduce:reduceMotion,
  onResult(stars,graze){
   if(stars)earned=fleet().earn(200);
   if(stars && !VoyageManifest.free(get) && graze>num(grazeRecord(leg),99999))
    put(grazeRecord(leg),graze);
  },
  reward:()=>Tutorial.credits(earned),
  onFinish(){
   // The lesson victory is already saved, even if the pilot retreats.
   barrage=null;
   if(advance)stage=leg+1;
   to('stages');
  }
 });
}
function stageMenu(){
 const best=num(grazeRecord(stage),99999);
 const flight=versus?'':tag('barrage',icon('ship')+'<span>'+pick('躲弹幕','Bullet dodge')+
  (best?'<small>'+pick('擦弹纪录 ','Best graze ')+best+'</small>':'')+'</span>','arcade-flight');
 const m=versus?null:fleet();
 const prize=versus?'':m.all?Tutorial.credits(0):m.choices?pick('可在商城领取指定英雄','Choose your hero in the shop'):m.tutorialDone?pick('已领取指定英雄卡包','Choice pack earned'):pick('完成六课可获指定英雄卡包','Clear six lessons for a hero of your choice');
 menu.innerHTML='<div class="screen routes"><h2>'+(versus?tr('选择场地'):tr('教学模式')+' <span class="lesson-count">'+digits(unlocked)+' / 06</span>')+'</h2>'+
 '<div class="stage-grid">'+stages.map(([name],i)=>{
 const locked=!stageAvailable(i),special=i===campusStage;
 const done=!versus&&(special?campusCleared:i<unlocked);
 return '<button class="stage '+(special?'campus ':'')+(i===stage?'active':'')+'" data-action="stage'+i+'" aria-pressed="'+(i===stage)+'" '+(locked?'disabled':'')+'>'+
 '<div class="landscape" style="--col:'+i%2+';--row:'+Math.floor(i/2)+'"><canvas width="640" height="360" aria-hidden="true"></canvas></div>'+
 '<b>'+(special&&!versus?pick('选修','Extra'):digits(i+1))+'</b><div class="caption">'+(versus?name:Tutorial.title(i))+(locked?icon('lock'):done?icon('tick'):'')+'</div></button>';
 }).join('')+'</div><div class="details">'+(versus?
 '<span class="cyan">1P　'+heroName(selected[0])+'</span><strong> VS </strong><span class="pink">'+heroName(selected[1])+'　'+sideName(1)+'</span><p>'+(cpuOpponent?tr('挑战电脑'):tr('同机对战')) +pick('　·　3 对 3 轮换',' · 3v3 relay')+'</p>':
 '<strong>'+stages[stage][0]+' · '+(stage===5&&heroes[opponent(stage)].id==='x'?pick('防卫机器人','Pod Sentry'):heroName(opponent(stage)))+'</strong>'+
 '<p>'+Tutorial.brief(stage,heroes[selected[0]])+'</p><small class="lesson-prize">'+prize+'</small>')+
 '</div><div class="foot">'+flight+tag('start',(versus?pick('开始战斗 ','Fight '):pick('开始练习 ','Practice '))+icon('next'),'primary')+'</div></div>';
 $$('.landscape canvas').forEach((canvas,i)=>{
  const wall=Bumpers.data[i],button=canvas.closest('button');
  button.title=(versus?'':Tutorial.title(i)+' · ')+stages[i][0]+' · '+pick(wall[0]+'（'+wall[2]+'）',wall[1]+' ('+wall[3]+')');
  button.setAttribute('aria-label',button.title);
  BattleFX.drawElements(canvas.getContext('2d'),i,Duel.stageElements(i,true));
 });
}
function showModal(type,content){
 modal=type;overlay.hidden=false;overlay.innerHTML='<div class="panel '+type+'">'+content+'</div>';
 for(let item of [menu,$('#battle'),$('#home'),flightRoot,backBtn,$('#toolbar')])item.inert=true;
 const focus=overlay.querySelector('button');if(focus)focus.focus({preventScroll:true});
}
let disc=0,playing=false;
function showMusic(){
 clearTimeout(speakerTimer);opening.stop();
 showModal('jukebox','<header><h2>'+tr('战斗曲库')+'</h2>'+tag('close',icon('back')+tr('返回'))+'</header>'+
  '<div class="mix"><div class="album"><div class="sleeve"></div><div class="liner"></div></div>'+
  '<div class="track-grid" style="--columns:'+2*rosterCols+'">'+heroes.map(h=>'<button data-action="disc'+h.i+'" style="--slot:'+rosterSlots[h.i].column+'" aria-label="'+h.name+'" title="'+h.name+'">'+
   portrait(h.i)+'<small>'+digits(h.i+1)+'</small></button>').join('')+'</div></div>'+
  '<div class="listen">'+tag('rewind',icon('back')+tr('上一位'))+tag('listen','')+tag('forward',tr('下一位')+icon('next'))+'</div>');
 selectDisc(selected[0],!muted);
}
function selectDisc(index,start=true){
 disc=(index+heroes.length)%heroes.length;playing=start;
 const h=heroes[disc],track=sound.music[sound.theme(h.id)],panel=$('.jukebox');
 panel.style.setProperty('--accent',h.color);
 panel.classList.toggle('playing',start);
 $$('.track-grid button').forEach((el,i)=>el.setAttribute('aria-pressed',i===disc));
 $('.sleeve').innerHTML=portrait(h.i)+'<div class="vinyl"><i></i></div>';
 $('.liner').innerHTML='<small>TRACK '+digits(disc+1)+'　/　'+track.bpm+' BPM</small><strong>'+pick(track.zh,track.en)+'</strong>'+
  '<span>'+h.name+'</span>'+linkNotes(h);
 $('[data-action=listen]').innerHTML=start?icon('pause')+tr('暂停'):icon('sound')+pick('试听','Play');
 if(start){
  if(muted){sound.enable(true);sound.unlock()}
  sound.scene('preview',h.id);
 }else sound.scene('off');
}
function hideModal(){
 overlay.hidden=true;modal='';overlay.innerHTML='';
 for(let item of [menu,$('#battle'),$('#home'),flightRoot,backBtn,$('#toolbar')])item.inert=false;
}
function openDojo(p,ruler=page==='battle'&&duel.fighters[p].rulerMode){
 const h=page==='battle'?team[p]:heroes[selected[p]];
 if(page!=='battle'&&!fleet().unlocked(h.id)){
  toast(h.id==='x'?pick('完成五条远征航线后在商城解锁 X','Complete all five routes to purchase X'):pick('先招募英雄或开启全解锁体验','Recruit this hero or try Unlock All'));
  return;
 }
 clearTimeout(speakerTimer);opening.stop();clearInputs();lab=null;
 const opts={h,p,ruler,hints:hints[p],keys:keys[p],pad:makePad(p,h),tag,kb,stageArt,reduceMotion};
 showModal('dojo',Dojo.template(opts));
 dojo=new Dojo(opts);
}
function help(){
 const controls=pick(
  ['移动','跳跃 / 追击','下 / 防御','轻击','蓄力重击','技能','必杀','武器动作','切换武器','弓手瞄准','抓 / 拿 / 抛','浮台下落'],
  ['Move','Jump / Chase','Down / Guard','Light','Charge Heavy','Skill','Super','Weapon','Swap weapon','Bow aim','Grab / Throw','Drop through']);
 const notes=[
  pick(
   "<strong>星际信用点</strong>　远征胜利 +400，首领战 +800。教学每课 +400，终课 +600。自由对战整队胜利 +350，木桩修炼每次入场首次完成指定连招 +100。开启全解锁体验将暂停正式奖励。",
   "<strong>Credits</strong> Expedition wins grant 400 or 800 for a boss. Lessons pay 400, the final pays 600. A team victory earns 350. Complete a pinned combo once per training visit for 100. Unlock All pauses career rewards."),
  pick(
   "<strong>远征</strong>　招募阵营第一位英雄后点亮该航线。第 4、7 站各首胜送一包。全解锁模式自动开放 X，正式模式通关五条航线后可购买 X。六课教学送一包自选英雄卡。卡包不会抽到 X。",
   "<strong>Expedition</strong> Recruit a faction member to open its route. First wins at stops 4 and 7 award packs. All Access includes X. Clear all five routes to buy X in Career. Finish six lessons for a fighter of your choice. No pack includes X."),
  pick(
   "<strong>连续弹反</strong>　第一次用刀剑、巨剪、钢尺、登船钩或长棍，受击前按 Q 或 5。成功后对手眩晕 0.5 秒，投掷物沿原路返回。从第二次起，所有人都能在回弹物抵达前按 Q 或 5 再弹回，即使还在弹反眩晕中。每次增加初速的 25% 和基础伤害的 20%，至少多 1 点伤害。",
   "<strong>Volley</strong> Press Q or 5 with a blade, shears, ruler, hook or staff just before impact. A parry stuns for 0.5s. Returning objects retrace their path. Any fighter can parry one back, even during parry stun. Each return adds 25% of base speed and 20% of base damage, at least 1 HP."),
  pick(
   "<strong>场边装置</strong>　重击或把人平抛到墙上，撞碎装置可追加伤害，反弹后能追击。撞墙前 8 帧内重新点防御可以受身，眩晕或束缚时除外。贴墙且抓不到人或箱子时，按 H 或 7 蹬墙。",
   "<strong>Breakaway walls</strong> Smash rivals into a wall with a Heavy or horizontal throw. Chase the bounce. Tap Guard in the last 8 frames before impact to recover unless stunned or bound. Use H or 7 by a wall with nothing to grab to vault off it."),
  pick(
   "<strong>场地差异</strong>　每侧独立修复，耗时 6 秒。"+Bumpers.data.map((v,i)=>stages[i][0]+' · '+v[0]+'（'+v[2]+'）').join('。')+'。',
   "<strong>Wall bonuses</strong> Each side repairs in 6s. "+Bumpers.data.map((v,i)=>stages[i][0]+' · '+v[1]+'  '+v[3]).join('. ')+'.'),
  pick(
   "<strong>X</strong>　按 E 或 6 切换星陨巨剑和手枪。巨剑出招慢、距离远，轻击突刺，重击劈砍。剑身无法被弹反，命中防御时有 75% 概率破盾并击晕 0.5 秒。手枪轻击单发，重击散射。",
   "<strong>X</strong> E or 6 swaps between the Starfall Greatsword and pistol. The slow, long-reaching thrust and cleave cannot be parried. Each sword hit has a 75% chance to break guard and stun for 0.5s. The pistol fires single shots or a heavy spread."),
  pick(
   "<strong>X 的援护</strong>　手枪 J、K 合计命中三次，随机触发一组援护。飞哥拉回对手，周姐一拳眩晕半秒，或佐伊用引力球束缚 2 秒。同一枪只计一次，格挡不计。援军落地时，X 自动换大剑，突进四连斩，只有最后一击能破盾。",
   "<strong>X’s assists</strong> Land three pistol attacks with J or K. Fei reels the foe in for Zhou’s 0.5s stun, or Zoe binds them for 2s. A spread counts once. Blocked shots do not count. When allies land, X draws the greatsword and rushes in for four cuts. Only the last can break guard."),
  pick(
   "<strong>山姆波尔</strong>　按 E 或 6 切换指令手枪和长钢尺。两种武器共用头像下的三格油彩，每命中一招点亮一格，连射只算一招。集满后钢尺从天而降，看到落点标记可走开、防御或弹反。",
   "<strong>Samplè</strong> E or 6 swaps between pistol and steel ruler. Both fill the three paint marks on her portrait. Each landed move counts once, even a burst. When full, a ruler drops on the marked spot. Step away, block or parry it."),
  pick(
   "<strong>蓄力重击</strong>　按住 K、2 或「重」蓄力，松手出招。0.7 秒蓄满，最高增伤 75%，可边走边蓄力，按防御取消。连招、搓招和空中追击中的重击仍可快速接续。",
   "<strong>Charged Heavy</strong> Hold K, 2 or Heavy, then release. Full charge takes 0.7s for up to 75% more damage. Move while charging or guard to cancel. Heavy inputs in combos and air chases stay quick."),
  pick(
   "<strong>异能</strong>　粒子轻击连射三枚，每颗 2 点，格挡时穿透 1 点，可弹反。史蒂夫用弹壶，佐伊用快拳。K 远炮，佐伊近身改为上勾拳。斯佳丽 L 跳起向下轰，读心大师 L 展书护身。",
   "<strong>Psyche</strong> Light fires three particles for 2 each, 1 through guard. Parry to reflect. Steve uses his shaker, Zoe uses quick jabs. K fires a cannon or Zoe’s close uppercut. Scarlett dives on L. The Seer opens a shield book."),
  pick(
   "<strong>抓投</strong>　靠近对手点「抓」，靠近货箱点「拿」。选好方向后再点「抛」。左右换向，上高抛，下低抛。超时会自动投出。键盘用 H 或 7。",
   "<strong>Throws</strong> Tap Grab near a rival or Lift by a crate. Steer, then tap Throw. Left and right set the direction, up throws high and down throws low. Wait too long and your fighter throws automatically. Use H or 7 on a keyboard."),
  pick(
   "<strong>弓箭</strong>　按住 L、3 或「拉弓」，上下滑动瞄准，松手射箭。键盘用 W / S 或 ↑ / ↓ 调角。Q 或 5 收弓。",
   "<strong>Bows</strong> Hold L, 3 or Draw to aim. Slide or press W / S or ↑ / ↓. Release to shoot. Cancel with Q or 5."),
  pick(
   "杰西卡 J 挥特斯拉电棍，K 蓄力 14 帧升为两箭，28 帧升为三箭。直箭眩晕 0.2 至 0.8 秒。L 命中随机燃烧 4 秒、冰冻 1 秒或眩晕 0.9 秒。莉莉用刀近战，L 毒箭每次未被格挡时叠一层毒，持续 406 帧。每层每秒扣 1 点生命，下一箭每层增伤 2 点。",
   "Jessica swings a Tesla baton on J. Hold K for 14 or 28 frames to fire two or three straight arrows. Stun grows from 0.2 to 0.8s. L burns for 4s, freezes for 1s or stuns for 0.9s. Lily uses a blade. Each unblocked L stacks poison for 406 frames. Each stack deals 1 HP per second and adds 2 to the next arrow."),
  pick(
   "直射箭随距离最多增伤 60%。杰西卡的箭反弹后取消距离增伤，首次反弹减伤 25%，第二次减伤 45%。",
   "Direct arrows gain up to 60% at range. Jessica’s bank shots lose this bonus and deal 25% less on one bounce or 45% less on two."),
  pick(
   "<strong>其他武器动作</strong>　Q 或 5 可收弓、徒手闪步或给枪械换弹。按住后方向可后闪。家惠按 Q 下盘，20 秒后可再按 Q 登盘。",
   "<strong>More weapon actions</strong> Q or 5 lowers a bow, dodges with fists or reloads a gun. Hold back to retreat. Jiahui dismounts and can mount again after 20s."),
  pick(
   "士官长在地面按重击使出「膝巨」，近身上顶，不耗弹。异能系用 Q 或 5 施展专属异能，不消耗星轨。",
   "Mitos uses a close-range Knee Strike on the ground without spending ammo. Psyche fighters have a unique power on Q or 5. It costs no Stars."),
  pick(
   "<strong>充能</strong>　所有英雄必杀充能放慢。异能系快 25%，枪炮系慢 25%。未格挡时，受到枪炮或法术攻击的受击充能加倍。L 通常冷却 3.5 秒，泽妮丝的激光飞刀冷却 15 秒。",
   "<strong>Meter</strong> All fighters build Super more slowly. Psyche gains 25% more, Guns 25% less. Taking unguarded gunfire or magic doubles the defender’s meter gain. Skills cool down in 3.5s, except Zenith’s Laser Knife (15s)."),
  pick(
   "<strong>枪炮与异能</strong>　普通枪弹和异能粒子不会打停对手。异能普攻击退，L 和 Q 把对手推得更远。霰弹和史蒂夫的弹壶轻击可造成硬直。里奥 L 八连射，换弹时无法行动 0.4 秒。装填期间挨打会中断换弹，格挡也会中断。Q 或 5 可重新装填。",
   "<strong>Guns and Psyche</strong> Ordinary shots and particles cause no hitstun. Psyche basics repel, L and Q push farther. Scattershot and Steve’s J stagger. Leo fires eight rounds on L. Reloading locks him for 0.4s. Any hit, even a blocked one, interrupts a reload. Use Q or 5 to restart."),
  pick(
   "<strong>跳劈</strong>　刀剑系和持钢尺的山姆波尔在空中松开重击就能跳劈。约翰·潘与列欧尼的光刃会伸长。可提前落在移动平台上。",
   "<strong>Plunge</strong> Release Heavy in the air with a blade or Samplè’s ruler. Pan and Leoni extend their energy blades. A platform can break the fall."),
  pick(
   "<strong>天降攻击</strong>　落星和陨石禁言 3 秒。轨道激光封锁轻重普攻 3 秒，仍可用技能。空降钢尺、卡车和天降刺剑使人眩晕 1.5 秒。格挡可免除这些效果。",
   "<strong>Overhead attacks</strong> Falling stars and meteors silence for 3s. The orbital laser locks J and K for 3s. Falling rulers, trucks and summoned rapiers stun for 1.5s. Block to avoid these effects."),
  pick(
   "<strong>刀剑硬直</strong>　地面刀剑或巨剪起手，轻击和近战技能首击额外造成 4 帧硬直，重击额外造成 6 帧。格挡和连段追击不追加。",
   "<strong>Blade stagger</strong> Open with a grounded blade or shears hit for 4 extra frames of hitstun on Light or melee Skill and 6 on Heavy. Blocks and combo extensions get no bonus."),
  pick(
   "<strong>防御</strong>　按住防御可完全挡住子弹和炮弹。普通刀剑和巨剪的近身攻击每次有 25% 的概率破盾，造成完整伤害。",
   "<strong>Guard</strong> Hold Guard to block bullets and shells completely. Standard blades and shears have a 25% chance to break guard and deal full damage."),
  pick(
   "<strong>必杀反制</strong>　异能系必杀优先打断其他系。优先级相同时，后出招的打断先出招的，同帧出招则双方抵消。对手的必杀特写中也可按键反制。",
   "<strong>Super counters</strong> Psyche Supers beat other classes. At equal priority, the later Super interrupts the first. Simultaneous Supers of the same priority cancel out. You can tap Super during the other fighter’s cut-in."),
  pick(
   "<strong>超级猩猩</strong>　高瑞拉变身后每秒消耗 6 点生命，近战伤害提高 35%，移动加快 25%，攻击距离增加。再按必杀可还原，剩 1 点生命时自动还原。",
   "<strong>Super Gorilla</strong> The transformation drains 6 HP per second. Gain 35% melee damage, 25% movement speed and extra reach. Press Super again to revert. At 1 HP you automatically revert."),
  pick(
   "禁言会封锁技能、必杀和异能，仍可普攻。束缚时无法走动或跳跃，还可以攻击和防御。眩晕时无法行动。",
   "Silence locks Skills, Supers and Psyche powers. Bind stops movement and jumps but allows attacks and guards. Stun prevents all actions."),
  pick(
   "<strong>场地</strong>　站上地面弹跳板后起跳可跳得更高。弹跳板与移动浮台均不会反射弓箭。",
   "<strong>Arenas</strong> Jump from a spring pad for extra height. Arrows pass through moving platforms and spring pads."),
  pick(
   "在移动浮台上按 C（2P 按 8）或点触屏 ↓ 直接下落。也可以按住防御再跳。站在浮台或弹跳板上连按两次轻击，释放冲击波并回复 20 点能量。每块板独立冷却 4 秒。",
   "On a moving platform, press C (2P uses 8) or tap ↓ on the touch pad to drop through. Guard + Jump still works. Double-tap Light on a platform or spring pad to trigger a pulse and gain 20 meter. Each pad has its own 4s cooldown."),
  pick(
   "枪手受击硬直更久。刀剑、巨剪和拳脚短时间内近战命中三次可击晕对手。拳术重击另有 25% 几率击晕，必杀最后一击为 50%。",
   "Gunners take longer to recover from hits. Three quick melee strikes with blades, shears or fists can stun. Fists also have a 25% stun chance on Heavy and 50% on a Super finisher."),
  pick(
   "里奥按 L 或 3 连射，K 或 2 出头槌。射中后 1.5 秒内松开至少半蓄的地面头槌，命中时在敌人脚下埋雷。踩雷后若生命仍高于里奥，触发「长谈」，禁攻 2 秒。",
   "Leo fires a burst with L or 3. After a hit, release K or 2 at half charge or more within 1.5s. A grounded headbutt plants a mine. Victims still above his HP cannot attack for 2s."),
  pick(
   "自由对战可选单人、同机双人或四位 PIN 联机。联机时两人都用 1P 键位。双方各出三人，按大厅排位依次上场。胜者保留生命和能量，击败对手全队即可获胜。",
   "Play a 3v3 relay against the CPU, locally or online via a 4-digit PIN. Both online players use 1P keys. Winners keep their HP and meter. Defeat the entire opposing team."),
  pick(
   "修炼空间站不限时，必杀能量常满。R 复位，F 切换远近，G 切换木桩防御，C 选择连招。复位保留最佳成绩和累计伤害，暂停可清空记录或换英雄。",
   "Training has no time limit and unlimited Supers. R resets, F changes distance, G toggles guard, and C selects a combo. Reset keeps your records and damage total. Pause to clear stats or switch fighters."),
  pick(
   "选角时按 C 查连招，R 练搓招。挑空后起跳，轻击接重击，再接满能量必杀。2P 可用小键盘。Esc 或 P 暂停。",
   "At fighter select, C opens combos and R starts practice. After a launcher, jump and chain Light, Heavy and Super with a full meter. 2P can use the numpad. Escape or P pauses.")
 ];
 const bindings=controls.map((label,i)=>'<div><span>'+label+'</span>'+hints.map(row=>
  '<span>'+(i?kb(row[i+1]):kb(row[0])+kb(row[1]))+'</span>').join('')+'</div>').join('');
 showModal('help','<h2>'+tr('操作说明')+'</h2><div class="help-content"><div class="bindings"><div class="head"><span>'+
  pick('动作','Action')+'</span><span class="cyan">1P</span><span class="pink">2P</span></div>'+bindings+
  '</div><div class="instructions">'+notes.map(note=>'<p>'+note+'</p>').join('')+'</div></div>'+
  tag('close',tr('返回'),'primary'));
}
function pause(){
 if(modal||theater||page!=='battle'||phase==='end')return;
 if(online){
  clearInputs();
  showModal('netExit','<h2>'+pick('离开联机对战？','Leave match?')+'</h2><p>'+
   pick('联机对战仍在继续。离开后双方将断开连接。','The match is still running. Leaving disconnects both players.')+'</p>'+
   tag('resume',pick('继续战斗','Keep playing'),'primary')+tag('servers',pick('服务器','Servers'))+tag('versus',pick('退出房间','Leave room')));
  return;
 }
 clearInputs();opening.stop();sound.scene('pause');
 showModal('pause','<h2>'+(station?tr('修炼空间站'):tr('已暂停'))+'</h2>'+tag('resume',station?tr('继续修炼'):tr('继续战斗'),'primary')+tag('guide0',tr('1P 连招表'))+(versus?tag('guide1',sideName(1)+' '+tr('连招表')):'')+tag('help',tr('操作说明'))+
 (station?tag('fresh',tr('清空记录并复位')):tag('restart',versus?tr('重开本场'):tr('重试本关')))+(voyage?tag('chart',pick('返回星图','Star chart')):tag('roster',tr('重选英雄')))+tag('home',tr('返回主菜单')));
}
function resume(){
 hideModal();clearInputs();sound.scene('battle');last=performance.now();acc=0;
}
function talk(mode,next){
 const done=()=>{transmission=null;hideModal();next()};
 transmission=new Transmission(voyage,mode,showModal,done);
}
function back(){
 if(modal==='offline'||modal==='netResult'){action('versus');return}
 if(modal==='netExit'){clearInputs();hideModal();return}
 if(transmission){transmission.done();return}
 if(modal==='jukebox'){
  sound.scene('menu');sound.enable(!muted);hideModal();featureHero(lead);return;
 }
 if(theater){leaveTheater();return}
 if(modal==='faction'||modal==='dossier'){hideModal();return}
 if(modal==='dojo'){dojo=null;opening.stop();clearInputs()}
 if(modal==='help'||modal==='lab'||modal==='dojo'){
   lab=null;
   hideModal();
   if(page==='battle'){
    if(station?.fromField){station.fromField=false;resume()}
    else pause();
   }
 }else if(modal==='pause')resume();
 else if(modal==='result')to(voyage?'voyage':'stages');
 else if(page==='voyage'&&voyage.editing)voyage.action('cancel');
 else if(page==='battle')pause();
 else if(page==='stages')versus?action('lobby'):to('roster');
 else if(page!=='home')to('home');
}
function action(a){
 sound.unlock();
 if(transmission){
  if(a==='talkSkip')transmission.done();
  else if(a==='talkNext'||a==='talkPrev'){sound.play('move');transmission.step(a==='talkNext'?1:-1)}
  return;
 }
 if(a==='tracks'){showMusic();return}
 if(modal==='jukebox'&&a!=='close'&&a!=='back'){
   if(a.startsWith('disc'))selectDisc(+a.slice(4));
   if(a==='listen')selectDisc(disc,!playing);
   if(a==='forward'||a==='rewind')selectDisc(disc+(a==='forward'?1:-1));
   return;
 }
 if(a==='language'&&page==='home'){
   I18n.toggle();
   heroes=I18n.cast;
   ({stages,factionNotes}=campaignText());
   labels=controlLabels();updateAccount(fleet());
   setSound();updateFullscreen();
   opening.stop();featureHero(lead);sound.play('select');
   return;
 }
 if(a==='sound'){muted=!muted;put('muted',muted?'1':'0');setSound();sound.play('select');return}
 if(a==='full'){
  const req=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  req.catch(()=>toast(tr('当前浏览器不支持全屏')));return;
 }
 if(a.startsWith('crest')){showFaction(+a[5]);return}
 if(a.startsWith('member')){hideModal();pickHero(+a.slice(6));return}
 if(a.startsWith('hero')){pickHero(+a.slice(4));return}
 if(a==='cpu'||a.startsWith('player')){
   active=a==='player0'?0:1;
   if(active)cpuOpponent=a==='cpu';
   sound.play('move');roster();return;
 }
 if(a.startsWith('try')&&modal==='lab'){tryStrike(a.slice(-1));return}
 if(a.startsWith('arm')){
   const target=a.slice(3);
   const order=heroes.slice(selected[active]+1).concat(heroes.slice(0,selected[active]+1));
   const next=order.find(h=>guide(h).system===target);
   if(next)pickHero(next.i);return;
 }
 if(a==='linkDemo'){sound.play('move');playLink();return}
 if(a==='labSwap'){sound.play('move');openGuide(lab.p,lab.fromPause,!lab.ruler,Math.max(0,lab.idx));return}
 if(a.startsWith('air')){openDojo(+a[3],lab?.ruler);return}
 if(a.startsWith('do')&&dojo){clearInputs();dojo.command(a);return}
 if(a.startsWith('guide')){
  const ruler=dojo?.a?.rulerMode;
  if(dojo){dojo=null;opening.stop();clearInputs()}
  openGuide(+a[5],page==='battle',ruler);return
 }
 if(a.startsWith('route')){sound.play('move');playRoute(+a[5]);return}
 if(a.startsWith('line')){
   clearTimeout(speakerTimer);
   if(muted){toast(tr('当前已静音'));return}
   opening.speak(heroes[+a.slice(4)].id,muted);return;
 }
 if(a.startsWith('lead')){
   if(a==='leadSpeak'&&muted)toast(tr('当前已静音'));
   featureHero(lead+(a==='leadPrev'?-1:a==='leadNext'?1:0),true);return;
 }
 if(a.startsWith('preview')){
   const p=+(a[7]||0);
   theater={p,returnPage:page,index:selected[p],returnStage:stage};
   to('battle');showSuper(0);return;
 }
 if(a==='repeat'||a==='previousArt'||a==='nextArt'){
   showSuper(a==='repeat'?0:a==='nextArt'?1:-1);return;
 }
 if(/^stage\d$/.test(a)){chooseStage(+a[5]);return}
 sound.play(['close','home','back'].includes(a)?'back':'select');
 switch(a){
 case 'readBio':case 'bioPrev':case 'bioNext':readBio(a==='readBio'?0:a==='bioNext'?1:-1);break;
 case 'free':{
  const m=fleet();m.toggleFree();to('home');
  toast(m.all?pick('全解锁已开启 · X 已解锁 · 正式进度暂停','All access · X unlocked · Career paused'):pick('已返回正式档案','Career restored'));
  break;
 }
 case 'shop':case 'ship':case 'choice':openPortal(a);break;
 case 'lobby':case 'versus':
  station=null;voyage=null;versus=true;active=0;
  if(a==='versus')relay=null;
  openPortal('versus');break;
 case 'mugen':
  station=null;versus=false;
  to('mugen');
  mugen=new MugenCabinet($('#mugen'),{get,put,portrait,reduce:reduceMotion,toast,
    credits:rewardCredits,exit:()=>to('home'),muted:()=>muted,toggle:()=>action('sound'),full:()=>action('full')});
  break;
 case 'voyage':
  station=null;versus=false;cpuOpponent=false;active=0;
  voyage=new Voyage({root:flightRoot,cast:heroes,get,put,portrait,toast,reduce:reduceMotion,onDock:()=>talk('before',()=>startMatch()),
   onReview:()=>talk('review',()=>flightRoot.querySelector('.v-review').focus({preventScroll:true}))});
  to('voyage');break;
 case 'chart':to('voyage');break;
 case 'sail':voyage.advance();to('voyage');break;
 case 'collect':voyage.advance();to('voyage');voyage.choose('packs');break;
 case 'story':case 'station':{
  station=a==='station'?{}:null;
  versus=false;cpuOpponent=false;active=0;
  const progress=fleet();
  if(!progress.unlocked(heroes[selected[0]].id))selected[0]=heroes.find(h=>progress.unlocked(h.id)).i;
  stage=Math.min(5,unlocked);to('roster');break;
 }
 case 'archive':versus=false;active=0;to('archive');break;
 case 'recruit':openPortal('shop');break;
 case 'playHero':case 'pick':
  if(!fleet().unlocked(heroes[selected[0]].id)){action('shop');break}
  if(station){startMatch();break}
  if(a==='playHero'){versus=false;active=0;stage=Math.min(5,unlocked)}
  to('stages');break;
 case 'pinCombo':
  station.link=lab.link;station.route=Math.max(0,lab.idx);station.ruler=!lab.link&&lab.ruler;lab=null;station.fromField=false;
  station.completed=0;station.far=false;station.guard=false;
  resume();resetPost(false);break;
 case 'stationGuide':
  clearInputs();sound.scene('pause');station.fromField=true;openGuide(0,true);break;
 case 'distance':case 'resetPost':case 'fresh':
  if(a==='distance')station.far=!station.far;
  if(modal)hideModal();
  resetPost(a==='fresh');break;
 case 'guardPost':
  station.guard=duel.blocking=!duel.blocking;
  $('#station-tools [data-action=guardPost]').setAttribute('aria-pressed',String(station.guard));break;
 case 'help':help();break;
 case 'back':case 'close':back();break;
 case 'skip':skipIntro();break;
 case 'pause':pause();break;
 case 'servers':if(online)GameLanes.panel(online.link);break;
 case 'resume':if(online){clearInputs();hideModal()}else resume();break;
 case 'roster':active=0;versus?action('lobby'):to('roster');break;
 case 'home':to('home');break;
 case 'stages':to('stages');break;
 case 'barrage':arcadeFlight(false);break;
 case 'next':if(flightAfter(stage))arcadeFlight(true);else{stage++;to('stages')}break;
 case 'start':case 'restart':startMatch();break;
 }
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-action]');
 if(btn&&!btn.disabled)action(btn.dataset.action);
});
$$('#modes button,#home .links button,#account button').forEach((el,i)=>{
 const update=()=>{if(choice!==i){sound.play('move');highlight(i)}};
 el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')update()});
 el.addEventListener('focus',update);
});

// Input is sampled at a fixed 60 Hz. Preserve brief taps between two frames.
const held=new Set(),taps=new Set(),pointers=new Map(),aimDrags=new Map(),releaseAngles=new Map();
function clearInputs(){
 voyage?.release();
 pullInputs.fill(null);held.clear();taps.clear();pointers.clear();aimDrags.clear();releaseAngles.clear();
 $$('.pad button.down').forEach(b=>b.classList.remove('down'));
}
function gameCode(code){return code.replace(/^Numpad([0-8])$/,'Digit$1')}
// The guest has the usual WASD controls and just one local touch pad.
function onlineKey(raw){
 const k=gameCode(raw),i=keys[0].indexOf(k);
 if(!online||i<0)return k;
 return keys[online.side][i];
}
const controlledFighter=p=>(modal==='dojo'?dojo.d:duel).fighters[p];
// Preserve every tap between render frames, including on a slow touch device.
// Send one L edge at a time via the normal controller, including online play.
// The initiating held L cannot count as a pull.
const pullInputs=[null,null];
function tapButton(code) {
 taps.add(code);
 const p=code===keys[0][6]?0:code===keys[1][6]?1:-1;
 if(p<0)return;
 const f=controlledFighter(p);
 if(!f?.lassoTime)return;
 const q=pullInputs[p];
 if(q&&q.action===f.action)q.count=Math.min(3,q.count+1);
 else pullInputs[p]={action:f.action,count:1,release:false};
}
function input(p){
 const data={};
 keys[p].forEach((key,i)=>data[names[i]]=held.has(key)||taps.has(key));
 for(const code of pointers.values()){
  const i=keys[p].indexOf(code);
  if(i!==-1)data[names[i]]=true;
 }
 const f=controlledFighter(p);
 if(f.lassoTime){
  const q=pullInputs[p];
  data.special=false;
  if(q&&q.action===f.action) {
   if(q.release)q.release=false;
   else if(q.count){data.special=true;q.count--;q.release=true}
  }
 }else pullInputs[p]=null;
 if(f.system==='bow'){
  for(const drag of aimDrags.values())if(drag.p===p&&drag.angle!==undefined)data.aimAngle=drag.angle;
  if(releaseAngles.has(p)&&taps.has(keys[p][6]))data.aimAngle=releaseAngles.get(p);
  else releaseAngles.delete(p);
 }else data.aim=false;
 data.down=data.guard;
 return data;
}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 const code=onlineKey(e.code),isEnter=['Enter','NumpadEnter','Space'].includes(code);
 if(portal){if(!e.repeat&&portal.key(code))e.preventDefault();return}
 if(barrage||mugen){if((barrage||mugen).key(e))e.preventDefault();return}
 if(e.repeat){if(code.startsWith('Arrow')||isEnter)e.preventDefault();return}
 if(code==='Tab')return;
 if(code===keys[0][6]||code===keys[1][6])releaseAngles.delete(code===keys[0][6]?0:1);
 sound.unlock();
 if(code==='Escape'||(code==='KeyP'&&page==='battle')){
  e.preventDefault();back();return;
 }
 if(transmission){
  if(['ArrowRight','ArrowLeft','KeyD','KeyA'].includes(code)||isEnter&&!document.activeElement?.matches('#overlay button')){
   e.preventDefault();action(code==='ArrowLeft'||code==='KeyA'?'talkPrev':'talkNext');
  }
  return;
 }
 if(page==='voyage'){
  if(voyage.key(e))e.preventDefault();
  return;
 }
 const focus=document.activeElement;
 if(theater){
   if(code==='ArrowRight'||code==='ArrowLeft'){
     e.preventDefault();showSuper(code==='ArrowRight'?1:-1);
   }else if(isEnter&&!focus?.matches('#theater-tools button:focus-visible')){
     e.preventDefault();showSuper(0);
   }
   return;
 }
 if(modal){
  if(modal==='jukebox'){
   const dir=keys[1].indexOf(code);
   if(dir>=0&&dir<4){e.preventDefault();action('disc'+adjacentHero(disc,dir));return}
   if(code==='Space'){e.preventDefault();action('listen');return}
  }
  if(modal==='dossier'&&(code==='ArrowRight'||code==='ArrowLeft')){
    e.preventDefault();readBio(code==='ArrowRight'?1:-1);return;
  }
  if(modal==='dojo'){
   if(keys[dojo.p].includes(code)){
    e.preventDefault();held.add(code);tapButton(code);return;
   }
   if(code==='KeyR'){e.preventDefault();action('doReplay');return}
  }
  if(modal==='lab'){
   const i=keys[lab.p].indexOf(code)-4;
   if(i===5&&guide(lab.h).ruler){e.preventDefault();action('labSwap');return}
   if(i>=0&&i<3){e.preventDefault();tryStrike('JKL'[i]);return}
  }
  const btns=$$('#overlay button');
  if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(code)){
   const next=['ArrowUp','KeyW'].includes(code)?-1:1;
   btns[(btns.indexOf(focus)+btns.length+next)%btns.length].focus();sound.play('move');
  }else if(isEnter&&!btns.includes(focus))btns[0]?.click();
  return;
 }
 if(isEnter&&focus?.matches('button:focus-visible')&&(focus.closest('#featured')||focus.closest('#toolbar')||focus===backBtn||focus.closest('#menu')||focus.closest('#hud')))return;
 if(page==='battle'){
  if(station){
   const command={KeyR:'resetPost',KeyF:'distance',KeyG:'guardPost',KeyC:'stationGuide'}[code];
   if(command){e.preventDefault();action(command);return}
  }
  if(isEnter&&phase==='intro'){e.preventDefault();skipIntro();return}
  if(keys.some(k=>k.includes(code))){
    e.preventDefault();held.add(code);tapButton(code);
  }
  return;
 }
 if(page==='home'&&['KeyQ','KeyE'].includes(code)){featureHero(lead+(code==='KeyQ'?-1:1),true);return}
 if(page==='roster'&&versus&&code==='KeyV'){action(cpuOpponent?'player1':'cpu');return}
 if((page==='roster'||page==='archive')&&code==='KeyR'){openDojo(active);return}
 if((page==='roster'||page==='archive')&&code==='KeyU'){action('preview'+active);return}
 if((page==='roster'||page==='archive')&&code==='KeyC'){openGuide(active);return}
 const a=keys[0].indexOf(code),b=keys[1].indexOf(code),dir=a>=0?a:b;
 if(dir>=0&&dir<4){
   e.preventDefault();
   if(page==='home'){
    const buttons=$$('#modes button,#home .links button,#account button');
    const num=(choice+([0,2].includes(dir)?-1:1)+buttons.length)%buttons.length;
    highlight(num);buttons[num].focus();sound.play('move');
   }else if(page==='roster'||page==='archive'){
    const p=versus&&page==='roster'&&b!==-1?1:0;
    pickHero(adjacentHero(selected[p],dir),p);
   }else if(page==='stages'){
    moveStage(dir);
   }
 }else if(isEnter){
  e.preventDefault();
  if(page==='home')$$('#modes button,#home .links button,#account button')[choice].click();
  else action(page==='roster'?'pick':page==='archive'?'playHero':'start');
 }
});
document.addEventListener('keyup',e=>{
 (barrage||mugen)?.up(e.code);
 held.delete(onlineKey(e.code));
 voyage?.inputs.delete(e.code);
});
window.addEventListener('blur',()=>{clearInputs();(barrage||mugen)?.blur();if(!online)pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInputs();barrage?.blur();if(!online)pause()}});
const touch=$('#touch');
function makePad(p,h,platforms=false){
 const role=weaponAction(h),bow=guide(h).system==='bow',extra=role?[8]:[];
 if(hasSwap(h))extra.push(9);
 if(bow)extra.push(10);
 const heavy=h.id==='nikolaos'?tr('膝'):h.id==='leo'?pick('槌','Heavy'):tr('重');
 const texts=['←','→',tr('跳'),tr('防'),tr('轻'),heavy,bow?tr('拉弓'):tr('技'),tr('必'),role,swapLabel(h),tr('瞄准'),tr('抓'),'↓'];
 extra.push(11);
 if(platforms)extra.push(12);
 return '<div class="pad pad'+p+(bow?' archer':'')+'">'+[0,1,2,3,4,5,6,7,...extra].map(i=>{
   const label=i===8?role:i===6&&bow?tr('按住拉弓，上下滑动瞄准，松开发箭'):
    i===5&&h.id==='leo'?pick('按住蓄力，松手头槌','Hold to charge, release to headbutt'):
    i===5?tr('按住蓄力，松手重击'):labels[i];
   return '<button class="pad-key t'+i+'" data-code="'+keys[p][i]+'" aria-label="'+(p+1)+'P '+label+'">'+texts[i]+'</button>';
 }).join('')+'</div>';
}
function updateInteractPad(d,p){
 const f=d.fighters[p],target=f.carry?'throw':d.grabTarget?.(f);
 const label=target==='wall'?pick('蹬','Vault'):target==='throw'?tr('抛'):target==='crate'?tr('拿'):tr('抓');
 const prompt=target==='wall'?pick('蹬墙','Vault'):target==='throw'?tr('投掷'):target==='crate'?tr('拿箱'):target==='fighter'?tr('抓人'):tr('抓/拿');
 const field=d===duel,button=$((field?'#touch':'.drill-pad')+' .pad'+p+' .t11');
 if(button){
  setText(button,label);
  button.classList.toggle('available',!!target);
  const title=(p+1)+'P '+(target?prompt:labels[11]);
  if(button.ariaLabel!==title)button.ariaLabel=title;
 }
 const hint=field&&$('[data-interact="'+p+'"]');
 if(hint)setText(hint,prompt);
}
function updateWeaponPad(d,p){
 const f=d.fighters[p];
 const field=d===duel,root=(field?'#touch':'.drill-pad')+' .pad'+p;
 for(const i of [4,5]){
  const btn=$(root+' .t'+i);
  if(btn)btn.classList.toggle('cool',!!f.disarm);
 }
 // L draws a manually aimed arrow. Jessica's K stays horizontal.
 for(const i of f.system==='bow'?[5,6]:[5]){
  const btn=$(root+' .t'+i);
  if(!btn)continue;
  const active=f.charging&&(i===6?f.drawing:!f.drawing);
  btn.classList.toggle('charging',!!active);
  btn.classList.toggle('charged',!!active&&f.charge>=1);
  if(active)btn.style.setProperty('--fill',Math.round(100*f.charge)+'%');
 }
 const skill=$(root+' .t6');
 if(skill) {
  const sealed=f.mute||f.silence||f.barLocked||f.lLock;
  const pull=f.lassoTime>0&&!sealed;
  skill.classList.toggle('volley',pull);
  skill.classList.toggle('on-cooldown',!!f.cd&&!pull);
  skill.classList.toggle('cool',!pull&&!!(sealed||f.cd||f.barbell));
  if(f.cd)skill.style.setProperty('--ready',Math.round(100*(1-f.cd/f.cdMax))+'%');
  setText(skill,pull?pick('拉','Pull')+(3-f.lassoTaps):sealed?tr('封锁'):f.barbell?pick('投','Toss'):f.cd?(Math.ceil(f.cd/6)/10).toFixed(1):tr(f.system==='bow'?'拉弓':'技'));
 }
 const returning=d.canReturn?.(f);
 const actions=[['q',8,returning?pick('回弹','Return'):weaponAction(f)]];
 if(hasSwap(f))actions.push(['swap',9,swapLabel(f)]);
 for(const [key,i,label] of actions){
  const button=$(root+' .t'+i);
  if(button){
   setText(button,label);
   if(i===8)button.classList.toggle('volley',!!returning);
   const title=(p+1)+'P '+(i===9?labels[9]+' · ':'')+label;
   if(button.ariaLabel!==title)button.ariaLabel=title;
  }
  const hint=field&&$('[data-'+key+'="'+p+'"]');
  if(hint){setText(hint,label);if(i===8)hint.classList.toggle('volley',!!returning)}
 }
}
window.updateWeaponPad=updateWeaponPad;
window.updateInteractPad=updateInteractPad;
function releaseKey(key){
 if(!key||[...pointers.values()].includes(key))return;
 $$('.pad [data-code="'+key+'"]').forEach(btn=>btn.classList.remove('down'));
}
function pressTouch(id,btn){
 const key=btn.dataset.code,old=pointers.get(id);
 if(key===old)return;
 pointers.set(id,key);releaseKey(old);tapButton(key);btn.classList.add('down');
}
document.addEventListener('pointerdown',e=>{
 const btn=e.target.closest('.pad button[data-code]');
 if(!btn||e.button!==0||modal&&modal!=='dojo')return;
 // Mobile browsers can redirect a tap in a gap to the nearest button.
 e.preventDefault();
 if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('button')!==btn)return;
 const p=keys[0].includes(btn.dataset.code)?0:1;
 const fighter=controlledFighter(p),draw=fighter.system==='bow'&&btn.classList.contains('t6');
 if(draw)releaseAngles.delete(p);
 sound.unlock();btn.setPointerCapture(e.pointerId);pressTouch(e.pointerId,btn);
 if(draw||btn.classList.contains('t10')){
  // Keep downward adjustments within the space below the player's thumb.
  const range=Math.max(70,Math.min(125,btn.offsetWidth*1.9));
  const down=Math.max(16,Math.min(range*25/55,window.innerHeight-e.clientY-7));
  aimDrags.set(e.pointerId,{p,draw,start:e.clientY,base:fighter.aim*180/Math.PI,range,down});
 }
});
function pitchTouch(drag,y){
 const dy=y-drag.start;
 if(drag.angle===undefined&&Math.abs(dy)<4)return;
 const delta=Math.sign(dy)*Math.max(0,Math.abs(dy)-4);
 const pitch=drag.base+delta*(dy>0?25/drag.down:55/drag.range);
 drag.angle=Math.max(-55,Math.min(25,Math.round(pitch*2)/2))*Math.PI/180;
}
document.addEventListener('pointermove',e=>{
 // The drawing thumb stays captured even when it crosses another button.
 const drag=aimDrags.get(e.pointerId);
 if(drag)return pitchTouch(drag,e.clientY);
 // Allow directional rolls, but never sweep across attacks or the other player's pad.
 const old=pointers.get(e.pointerId);
 if(!old)return;
 const row=keys[0].includes(old)?keys[0]:keys[1];
 if(row.indexOf(old)>3)return;
 const btn=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pad button[data-code]');
 if(!btn||btn.dataset.code===old||!row.slice(0,4).includes(btn.dataset.code)||btn.closest('.pad')!==e.target.closest('.pad'))return;
 // Rolling horizontally between the arrows often grazes Jump or Guard.
 // Require a deliberate slide into the middle of either key.
 if(btn.matches('.t2,.t3')){
  const r=btn.getBoundingClientRect();
  if(Math.abs(e.clientY-r.top-r.height/2)>r.height*.3)return;
 }
 pressTouch(e.pointerId,btn);
});
function touchUp(e){
 const drag=aimDrags.get(e.pointerId);
 aimDrags.delete(e.pointerId);
 const key=pointers.get(e.pointerId);
 if(!key)return;
 pointers.delete(e.pointerId);releaseKey(key);
 if(held.has(key)||[...pointers.values()].includes(key))return;
 const cancelled=e.type!=='pointerup';
 if(cancelled)taps.delete(key);
 const p=drag?.draw?drag.p:keys.findIndex(row=>row[5]===key);
 if(p<0)return;
 const fighter=controlledFighter(p);
 if(cancelled){
  // A system gesture can take the pointer without a deliberate release.
  if(drag?.draw)releaseAngles.delete(p);
  const route=drag?.draw?'L':'K';
  if(online){netCancel=route;return}
  fighter.queue=fighter.queue.filter(q=>q.letter!==route);
  if(fighter.route===route)(modal==='dojo'?dojo.d:duel).cancelCharge(fighter);
 }else if(drag?.draw){
  // Preserve a final swipe that arrived between simulation ticks.
  pitchTouch(drag,e.clientY);
  if(drag.angle!==undefined&&drag.angle!==fighter.aim){
   taps.add(key);releaseAngles.set(p,drag.angle);
  }
 }
}
for(const name of ['lostpointercapture','pointerup','pointercancel'])document.addEventListener(name,touchUp);
for(const name of ['contextmenu','selectstart','dragstart'])document.addEventListener(name,e=>{
 if(e.target.closest?.('#battle,.panel.dojo,#voyage,.d-scene'))e.preventDefault();
});

let duel,fx,team,score,round,phase,delay,timeLeft,shake,flash,callout,shout,trail,huds,acc=0,last=0;
const announce=$('#announce');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
let theater=null,takes=[],zoom=0,focusX=320;
const tools=$('#theater-tools');
function showSuper(direction){
 const count=heroes.length;
 const i=theater.index=(theater.index+direction+count)%count;
 const h=heroes[i],p=theater.p;
 stage=previewStage[h.id]??0;
 team=[heroes[0],heroes[0]];
 team[p]=h;team[1-p]=heroes[(i+1)%count];
 $('#battle').classList.remove('cinematic');
 $('#battle').classList.add('theater');
 tools.hidden=false;
 tools.style.setProperty('--accent',h.color);
 tools.innerHTML='<div class="feature-name"><small>'+digits(i+1)+' / '+digits(count)+'</small>'+h.name+'　'+h.ult+'</div>'+
  tag('back',icon('back')+' '+tr('返回'))+'<div class="art-stats"></div><div class="art-controls">'+tag('previousArt',icon('back')+' '+tr('上一位'))+
  tag('repeat',tr('重播必杀'))+tag('nextArt',tr('下一位')+' '+icon('next'))+'</div>';
 opening.stop();score=[0,0];round=1;theater.pending=true;theater.hits=0;beginRound();
}
function leaveTheater(){
 const {returnPage,returnStage}=theater;
 stage=returnStage;theater=null;takes=[];
 tools.hidden=true;tools.replaceChildren();
 $('#battle').classList.remove('theater');
 to(returnPage);
}
function startMatch(relayHP=0){
 if(voyage&&(!voyage.lit(voyage.routeIndex)||!voyage.owned.includes(voyage.active)||!VoyageManifest.canDeploy(voyage.active))){
  to('voyage');return;
 }
 if(!versus&&!voyage&&!fleet().unlocked(heroes[selected[0]].id)){action('shop');return}
 if(versus){
  if(!relay){action('versus');return}
  relay.reset();selected=relay.leads;
 }
 score=[0,0];round=1;
 if(voyage){
  if(!relayHP)voyage.pilot=0;
  stage=voyage.port.terrain;
  team=[voyage.hero(voyage.active),voyage.foe];
 }else{
  team=[heroes[selected[0]]];
  if(station)station={far:false,guard:false,route:0};
  else{
   const foe=heroes[versus?selected[1]:opponent(stage)];
   team.push(!versus&&stage===5&&foe.id==='x'?
    {...foe,escort:true,name:pick('防卫机器人','Pod Sentry'),line:pick('舱门已封锁。','Hatch secured.'),color:'#ff6557'}:foe);
  }
 }
 to('battle');sound.play('start');
 setTeamInputs();beginRound(relayHP);
}
function setTeamInputs(){
 touch.className=localDuel()&&!online?'two':'one';
 touch.innerHTML=team.map((h,p)=>seat(p)?makePad(p,h,!station):'').join('');
 $('#keys').innerHTML=team.map((h,p)=>{if(!seat(p))return '';
 const row=labelsFor(p);
 return '<div><b>'+(p+1)+'P</b>'+
 kb(row[0])+kb(row[1])+pick(' 移动 ',' Move ')+row.slice(2,8).map((v,i)=>kb(v)+' '+(i===3&&team[p].id==='nikolaos'?tr('膝巨'):labels[i+2])).join(' ')+
 (weaponAction(team[p])?kb(row[8])+' <span data-q="'+p+'">'+weaponAction(team[p])+'</span>':'')+
 (hasSwap(team[p])?kb(row[9])+' <span data-swap="'+p+'">'+swapLabel(team[p])+'</span>':'')+(guide(team[p]).system==='bow'?kb(row[10])+pick(' 瞄准',' Aim'):'')+
 kb(row[11])+' <span data-interact="'+p+'">'+tr('抓/拿')+'</span></div>'}).join('');
}
// Keep records for this visit to the station, independent of campaign saves.
function resetPost(fresh){
 const {bestDamage,bestHits,total}=duel.stats;
 beginRound();
 if(!fresh)Object.assign(duel.stats,{bestDamage,bestHits,total});
 updateHUD();
}
function stationPanel(){
 const tool=(action,key,label)=>tag(action,kb(key)+label);
 const row=$('#station-tools');
 row.innerHTML=tool('resetPost','R',tr('复位'))+tool('distance','F',station.far?tr('近身'):tr('拉远'))+
   '<button data-action="guardPost" aria-pressed="'+station.guard+'">'+kb('G') +tr('木桩防御')+'</button>'+
   tool('stationGuide','C',tr('连招表'))+tag('pause',icon('pause')+' '+tr('暂停'));
 station.completed=0;station.damage=[];
 return '<div class="station-label">'+icon('target') +' '+tr('修炼空间站')+'<small>'+tr('不限时')+'</small></div>'+
  '<div class="post-stats">'+
  '<div>' +pick('连击','Hits')+'<b data-stat="hits"></b><span>' +pick('最高 ','Best ')+'<strong data-stat="bestHits"></strong></span></div>'+
  '<div>' +pick('连段伤害','Damage')+'<b data-stat="damage"></b><span>' +pick('最高 ','Best ')+'<strong data-stat="bestDamage"></strong></span></div>'+
  '<div>' +pick('累计伤害','Total')+'<b data-stat="total"></b><span class="post-state"></span></div></div>'+
  '<div class="pin-route"></div>';
}
function pinRoute(){
 const q=weaponGuide(duel.fighters[0]).combos[station.route];
 const row=$('.pin-route');
 if(station.link){
  const h=team[0],link=SkillLinks[h.id],codes=LinkReplays[h.id].slice(1);
  const touchKeys={E:tr('切换武器'),Q:tr('武器动作'),J:tr('轻'),K:tr('重'),L:tr('技'),U:tr('必')};
  const short=matchMedia('(pointer:coarse)').matches;
  touchKeys.E=pick('切','E');touchKeys.Q=pick('武','Q');
  row.innerHTML='<b>'+pick(...link.name)+'</b>'+codes.map(([key])=>kb(short?touchKeys[key]:key)).join('<i>›</i>')+'<span></span>';
  station.pin={link:true,row,ok:row.querySelector('span')};
  return;
 }
 const arrowTip=station.far&&guide(team[0]).system==='bow';
 const sequence=matchMedia('(pointer:coarse)').matches?[...q.keys].map(k=>kb(({J:tr('轻'),K:tr('重'),L:tr('技')})[k])).join('<i>›</i>'):keyRow(q.keys,0);
 row.innerHTML=arrowTip?'<b>' +pick('满弓反弹','Bank shot')+'</b> ↑ 33° / ↑ 24°':
   '<b>'+tr(q.name)+'</b>'+sequence+'<span></span>';
 station.pin=arrowTip?null:{row,q,steps:$$('.pin-route kbd'),ok:row.querySelector('span')};
}
function updateStation(){
 const [user,post]=duel.fighters;
 if(clock<station.completed&&!station.bounty){
  station.bounty=true;rewardCredits(100);
 }
 for(const [key,el] of station.stats)setText(el,String(duel.stats[key]));
 const status=post.grabbed?tr('被抓住'):post.silence?pick('感化 ','Pacified ')+remaining(post.silence):controlLabel(post,true)||
   (post.block?tr('格挡'):post.y<303?tr('浮空'):post.stun?tr('受击'):duel.blocking?tr('防御中'):tr('木桩'));
 setText(station.state,status);
 if(station.pin?.link){
  const done=clock<station.completed,parry=duel.jabClock>=74&&duel.jabClock<=83&&!duel.blocking;
  station.pin.row.classList.toggle('complete',done);
  setText(station.pin.ok,done?'✓':parry?tr('弹反')+'!':'');
 }else if(station.pin){
  const {q,steps,row,ok}=station.pin,done=clock<station.completed;
  const length=done?q.keys.length:user.route&&q.keys.startsWith(user.route)?user.route.length:0;
  steps.forEach((el,i)=>el.classList.toggle('lit',i<length));
  row.classList.toggle('complete',done);
  setText(ok,done?tr('命中！'):'');
 }
}
 let showcases=[];
 const faceOff=238;
 function versusIntro(){
   announce.innerHTML='<div class="versus-banner" data-action="skip">'+team.map((h,i)=>
    '<div class="contestant c'+i+'" style="--accent:'+h.color+'">'+portrait(h.i)+
    '<div class="signature"><small>'+category(h)+'　/　'+h.skill+'</small><b>'+h.name+'</b></div>'+
    '<canvas class="intro-demo" width="194" height="138"></canvas></div>'+
    '<div class="intro-quote q'+i+'">'+icon('sound')+h.line+'</div>').join('')+
    '<strong>VS</strong><button class="skip-intro" data-action="skip">' +pick('跳过 ','Skip ')+icon('next')+'</button></div>';
   showcases=$$('.intro-demo').map((canvas,p)=>new Exhibition(canvas,team[p],{period:250,at:36+p*115,center:.39}));
   opening.speak(team[0].id,muted);
   announce.dataset.speaker='0';
 }
 function drawOpening(){
   const t=faceOff+118-delay;
   showcases.forEach(s=>s.render(t));
 }
function beginRound(relayHP=0){
 const practice=training();
 $('#battle').classList.toggle('station',practice);
 $('#battle').classList.toggle('expedition',!!voyage);
 $('#station-tools').hidden=!practice;
 clearInputs();
 if(practice){
   duel=new TrainingDuel(team[0].id,station.far);
   if(station.link){
    const actor=duel.fighters[0];
    duel.linkPractice=true;
    if(!station.far)actor.x=duel.home-LinkReplays[actor.id][0];
    if(actor.id==='tony')actor.hp-=30;
    if(actor.id==='nikolaos')actor.ammo-=4;
   }
   if(!station.link&&station.ruler)duel.fighters[0].rulerMode=true;
   duel.blocking=station.guard;
   fx=new BattleFX([team[0].color,'#ffb951']);
 }else{
   const aiLevel=voyage?Math.min(6,1+voyage.target+(voyage.isBoss()?1:0)):theater||localDuel()?0:versus||stage===campusStage?4:stage+1;
   duel=combatRolls(()=>new Duel(team[0].id,team[1].id,aiLevel,theater?-1:stage));
   if(team[1].escort)duel.fighters[1].escort=true;
   if(team[1].riverbound)Object.assign(duel.fighters[1],{riverbound:true,stillThreads:reduceMotion});
   if(!theater)duel.enablePlatforms();
   if(versus&&!theater){
    duel.prepareVersus();
    relay?.restore(duel.fighters);
   }
   if(voyage){
    if(voyage.isBoss()){
     const enemy=duel.fighters[1];
     enemy.hp=enemy.maxHp=Math.ceil(enemy.maxHp*(voyage.boss?1.35:1.2));
     enemy.energy=25;
    }
    if(relayHP)duel.fighters[1].hp=relayHP;
    else if(voyage.bonus)duel.fighters[0].energy+=15;
   }
   fx=new BattleFX(team.map(h=>h.color));
   duel.fighters[1].mirror=team[0]===team[1];
 }
 clock=0;timeLeft=60*60;phase='intro';delay=(!online&&round===1&&!reduceMotion&&!voyage&&!team[1]?.escort?118+faceOff:118);shake=flash=zoom=panOffset=0;takes=[];
 netCancel='';bufferedSuper=-1;
 callout=[0,0];shout=['',''];trail=duel.fighters.map(f=>f.hp/f.maxHp);
 last=performance.now();acc=0;
 impacts=[];cameraScale=1;
 sound.scene('battle',team[theater?.p||0].id,theater?null:team[1]?.id);
 $('#hud').innerHTML=team.map((h,p)=>'<div class="status side'+p+'">'+(h.escort?'<canvas width="64" height="64" class="face v-unit"></canvas>':portrait(h.i))+
 '<div class="meters"><div class="name"><b>'+sideName(p)+'</b> '+h.name+
 (guide(h).power||['pan','yang','fei','zenith','jiahui'].includes(h.id)?'<span class="power-name"></span>':'')+
 (versus&&relay&&!theater?relay.badges(p,portrait):voyage&&p&&voyage.isBoss()?'<span class="relay-boss">BOSS</span>':'')+'</div>'+
 '<div class="health"><div class="lost"></div><div class="life"></div>'+
 (versus&&!theater?'<span class="hp-count"></span>':'')+'</div>'+
 '<div class="gauge"><div></div></div><div class="skills"><span></span><em class="reserve"></em><strong></strong></div></div>'+
 '<div class="combo"></div><div class="move"></div></div>').join('')+
 (practice?stationPanel():'<div id="timer">60</div><div class="location">'+(voyage?digits(voyage.target+1)+' / 07　'+voyage.port.name+'　'+pick('队员 ','Crew ')+(voyage.pilot+1)+'/'+voyage.crew.length:(versus?pick('第 '+round+' 局','Round '+round):stage===campusStage?tr('支线'):pick('第 '+(stage+1)+' 关','Stage '+(stage+1)))+'　'+stages[stage][0])+'</div>'+
 '<button class="pause-btn" data-action="pause" aria-label="'+tr('暂停')+'">'+icon('pause')+'</button>');
 if(online){
  const loc=$('#hud .location');
  loc.classList.add('server-toggle');
  loc.title=pick('服务器','Servers');
  loc.onclick=()=>{clearInputs();GameLanes.panel(online.link)};
 }
 if(team[1]?.escort){
   team[1].portrait=$('#hud .v-unit');
   RelicArt.machine(team[1].portrait);
 }
 huds=$$('.status').map((el,p)=>{
   if(online?.side===p)el.classList.add('online-you');
   if(!team[p].escort&&['sample','fei','x'].includes(team[p].id)){
     const label=team[p].id==='x'?pick('手枪援护','Pistol assist'):team[p].id==='fei'?pick('回旋钩','Chain spin'):tr('天降钢尺');
     const face=el.querySelector('.face');
     face.removeAttribute('aria-hidden');
     face.innerHTML='<div class="paint-meter" role="meter" aria-label="'+label+'" aria-valuemin="0" aria-valuemax="3"><i></i><i></i><i></i></div>';
   }
   return ['.lost','.life','.gauge>div','.skills span','.skills strong','.combo','.move','.reserve','.power-name','.paint-meter','.hp-count'].map(s=>el.querySelector(s));
 });
 announce.className='';
 if(!practice&&!voyage&&!versus&&!theater)Tutorial.begin(duel,stage,$('#hud .location'));
 if(practice){
   phase='play';delay=0;announce.replaceChildren();
   station.stats=$$('.post-stats [data-stat]').map(el=>[el.dataset.stat,el]);
   station.state=$('.post-state');
   pinRoute();
 }else if(theater){
   phase='play';delay=0;announce.replaceChildren();
   const id=team[theater.p].id;
   const spacing=id==='zenith'?100:id==='fei'?82:id==='yang'?125:['river','lee'].includes(id)?160:56;
   duel.fighters[0].x=320-spacing;duel.fighters[1].x=320+spacing;
   duel.fighters[theater.p].energy=100;
   const user=duel.fighters[theater.p];
   if(user.id==='nikolaos')user.hp-=20;
   theater.initialHP=user.hp;theater.elapsed=0;
 }else if(delay>118)versusIntro();else showRound();
 drawBattle();
}
function showRound(){
 showcases=[];delete announce.dataset.speaker;
 announce.className='intro-text';
 const relay=voyage?.pilot>0;
 announce.innerHTML='<b>'+(relay?pick('接力出战','TAG IN'):(versus&&round>1?(round===5?'FINAL ROUND':'ROUND '+round):'ROUND ONE'))+'</b>';
 opening.stop();
 if(relay)opening.speak(team[0].id,muted);else sound.play('round');
}
function fightCue(){
 announce.className='intro-text fight-text';announce.innerHTML='<b>FIGHT!</b>';
 opening.stop();sound.play('fight');
}
function skipIntro(){
 if(online||phase!=='intro'||delay<=41)return;
 delay=41;showcases=[];delete announce.dataset.speaker;fightCue();
}
function eventFX(e){
 const p=e.owner,f=duel.fighters[p];
 sound.battleEvent(e,f);
 if(training()){
   const post=duel.fighters[1];
   if(e.type==='land'&&p===1)post.landedAt=clock;
   if((e.type==='hit'||e.type==='block'||e.type==='tickDamage')&&p===0){
    post.struckAt=clock;post.impact=e.damage;
    if(e.damage)station.damage.push({x:post.x,y:post.y,t:clock,value:e.damage,dir:e.face,block:e.type==='block'});
    if(e.type==='hit'&&station.pin?.q&&e.route===station.pin.q.keys)station.completed=clock+80;
   }
 }
 function banner(msg,n=44){shout[p]=msg;callout[p]=n}
 switch(e.type){
 case 'xDie':banner(e.die+pick(' 点 · ',' · ')+(e.die>3?pick('剑刃风暴','Blade Storm'):pick('吸血 50%','50% Lifesteal')),60);break;
 case 'lassoPull':banner(pick('拖拽成功','Reeled in'),35);break;
 case 'orbitCombo': {
  const call={scarlett7:['星轨易伤','Exposed'],seer:['心火封招','Mindfire'],steve:['回甘','Aftertaste'],tony:['双倍毒剂','Double Dose']}[f.id];
  if(call)banner(pick(...call),48);
  break;
 }
 case 'attack':
  if(e.move==='ultimate'){
   const h=e.variant==='detectives'?{...team[p],ult:pick('贝克街还魂','Baker Street Revival')}:team[p];
   takes.push({h,p,t:0});banner((e.airSuper?pick('空追 · ','Air · '):'')+h.ult,90);
  }else if(e.variant==='redRush')banner(pick('红怒 · 星陨四斩','Rage · Fourfold Starfall'),48);
  else if(e.variant==='throwBar')banner('SUPER',40);
  else if(e.variant==='lasso')banner(pick('套索','Lasso'),28);
  else if(e.variant==='discCannon')banner(pick('满蓄重炮','Full Blast'),34);
  else if(e.variant==='spiralUpper'||e.route==='P'&&f.id==='jiahui')break;
  else if(e.route==='P')banner(tr(guide(team[p]).power.name));
  else if(e.variant==='headbutt')banner(pick('头槌','Headbutt'),28);
  else if(e.variant==='knee')banner(tr('膝巨'),28);
  else if(e.route==='M')banner(tr(weaponGuide(f).motion.name));
  else if(e.move==='special')banner(f.rulerMode?tr(weaponGuide(f).skill):team[p].skill);
  break;
 case 'tickDamage':
  if(!reduceMotion&&e.status==='mindSlam'){
    shake=Math.max(shake,10);zoom=Math.max(zoom,14);focusX=Math.max(120,Math.min(520,e.x));
  }
  break;
 case 'hit':
  if(e.kind==='bottle'&&!reduceMotion){
    zoom=Math.max(zoom,21);focusX=e.x;shake=Math.max(shake,11);flash=Math.max(flash,3);
  }
  if(e.bladeStagger&&(training()||!callout[p]))banner(pick('硬直 +','Stagger +')+e.bladeStagger+pick(' 帧','F'),25);
  if(e.throughGuard)banner(tr('粒子穿透'),32);
  if(e.bounces||e.rangeBonus){
   const shot=e.bounces===2?tr('二次反弹'):e.bounces?tr('反弹命中'):tr('远射');
   banner(shot+(e.rangeBonus?(e.rangeBonus>0?' +':' ')+e.rangeBonus+'%':''),38);
  }
  if(e.motion)banner(tr(e.motion)+pick(' · 挑空',' · Launch'));
  if(e.air)banner(e.route==='AJ'?tr('空中追击'):tr('重击下砸'));
  shake=Math.max(shake,e.finisher?13:e.damage>=12?7:e.damage>=5?4:2);
  if(e.finisher||e.damage>=12||e.motion){
    flash=Math.max(flash,e.finisher?6:2);
    zoom=Math.max(zoom,e.finisher?24:10);
    focusX=Math.max(120,Math.min(520,e.x));
  }
  break;
 case 'switch':
  if(f.id==='jiahui'){banner(e.onFoot?pick('绳镖 · 套索','Rope Dart'):pick('圆盘 · 机械臂','Arm Cannons'),35);break}
  if(training()&&p===0){if(!station.link)station.ruler=e.rulerMode;station.completed=0;pinRoute()}
  banner(f.id==='sample'?tr(e.rulerMode?'长钢尺 · 可弹反':'指令手枪 · 点射'):
   tr(e.gunMode?'手枪 · 轻单发 / 重霰弹':'星陨巨剑 · 突刺 / 劈砍'),65);break;
 case 'disarm':banner(pick('普攻封锁','J/K locked'),40);break;
 case 'reloadCancel':banner(pick('装填中断','Reload interrupted'),42);break;
 case 'reload':banner(tr('更换弹匣'),28);break;
 case 'steveCall':
  if(!reduceMotion){zoom=Math.max(zoom,15);focusX=f.x;shake=Math.max(shake,5)}
  break;
 case 'zhouCall':
  if(!reduceMotion){zoom=17;focusX=e.x;shake=Math.max(shake,6)}
  break;
 case 'zhouHit':
  if(!reduceMotion){zoom=26;focusX=e.x;shake=16;flash=5}
  break;
 case 'lLock':banner(pick('L 技能封锁','L locked'),45);break;
 case 'barReady':banner(pick('酒幕 · 10 秒','Sky Lounge · 10s'),48);break;
 case 'barLock':
  if(e.interrupt){shake=Math.max(shake,6);banner(pick('酒幕打断','Interrupted'),38)}
  break;
 case 'twinStaff':banner(pick('双棍 · 6 秒','Twin staves · 6s'),56);break;
 case 'hookLatch':banner(pick('收钩','Reel in'),18);break;
 case 'staffCatch':banner(pick('锁定','Caught'),20);break;
 case 'rapierReady':banner(e.count===3?pick('刺剑出鞘','Rapier drawn'):pick('飞剑护身','Rapier guard')+' ×'+e.count,42);break;
 case 'rapierLaunch':banner(pick('飞剑追击','Rapier strike'),22);break;
 case 'rapierBlock':banner(pick('飞剑格挡','Intercepted'),31);break;
 case 'ruler':banner(tr('天降钢尺'),40);break;
 case 'slip':banner(tr('闪步'),19);break;
 case 'jump':if(e.chase)banner(tr('空中追击'));break;
 case 'spring':banner(tr('弹跳板 · 高跳'),30);break;
 case 'throw':banner(e.kind==='crate'?tr('投掷货箱'):tr('抓投'),26);break;
 case 'drop':callout[p]=0;break;
 case 'pulse':banner(tr('冲击波')+(e.energy?pick(' · 能量 +',' · Meter +')+Math.round(e.energy):''),58);break;
 case 'parry':
  banner(e.reflected?pick('回弹 ×','Return ×')+e.returns+' · '+e.returnDamage+pick(' 伤害',' DMG'):tr('弹反 · 眩晕 0.5 秒'));
  flash=4;zoom=15;shake=6;focusX=f.x;break;
 case 'link':
  if(training()&&station.link&&p===0)station.completed=clock+90;
  banner(pick(...SkillLinks[f.id].name),58);break;
 case 'groundSmash':
  shake=Math.max(shake,10+Math.round(e.charge*6));zoom=Math.max(zoom,15);
  focusX=e.x;break;
 case 'haul':
  if(e.phase==='scrape'){shake=5;banner(team[p].ult+' · '+e.leg+'/6',18)}
  if(e.phase==='toss')banner(pick('抛空','Launch'),30);
  if(e.phase==='quake'){shake=16;zoom=20;flash=4;focusX=e.x;banner(team[p].ult,45)}
  break;
 case 'wallCrash':case 'wallTech':case 'vault':{
  impacts=impacts.filter(v=>clock-v.start<42);
  impacts.push({...e,stage:duel.stage,start:clock});
  if(e.type==='wallCrash'){
   shake=13;zoom=18;focusX=e.x;
   const v=Bumpers.data[e.stage];
   banner(pick(v[0],v[1])+' · '+pick(v[2],v[3]),58);
  }else banner(e.type==='wallTech'?pick('受身','Recovery'):pick('蹬墙','Wall vault'),24);
  break;
 }
 case 'chain':banner(tr(e.name),55);break;
 case 'guardBreak':banner(e.panLaunch?pick('破盾击飞','Guard launch'):tr('破盾'),44);shake=Math.max(6,shake);break;
 case 'interrupt':
  banner(e.tie?tr('必杀抵消'):e.duration?tr('必杀被打断'):tr('弹幕被打断'),55);shake=Math.max(6,shake);break;
 case 'beast':
  if(e.reason!=='finish')banner(e.active?tr('超级猩猩'):e.reason==='empty'?tr('体力耗尽 · 还原'):tr('已还原'),48);
  if(e.active){shake=Math.max(8,shake);flash=Math.max(3,flash)}
  break;
 case 'daze':shake=Math.max(7,shake);break;
 case 'silence':
  callout[p]=0;
  shout[e.attacker]=tr('长谈 · 硫磺早晨');callout[e.attacker]=58;
  break;
 case 'explode':shake=8;flash=3;break;
 }
}
function networkTick(){
 const room=online;
 const inputs=room.step(()=>{
  const pad=input(room.side);
  if(netCancel){pad[netCancel==='L'?'cancelBow':'cancelHeavy']=true;netCancel=''}
  taps.clear();return pad;
 });
 // Recover from a jitter spike without adding permanent input lag.
 // Consume at most one extra paired tick per frame and keep one in reserve.
 for(let pair=inputs;pair&&online===room;){
  simulate(pair);
  if(online!==room)return;
  room.check(()=>[round,phase,delay,timeLeft,duel.winner,duel.projectiles.length,
   ...duel.fighters.map(f=>[f.id,f.hp,Math.round(f.energy),Math.round(f.x),Math.round(f.y),f.stun,f.action?.time])]);
  pair=pair===inputs&&room.stream.inputs.every(q=>q.length>1)?room.stream.take():null;
 }
}
function simulate(syncPads){
 if(takes.length){
   const shot=takes[0];
   if(++shot.t===SuperArts.cue)sound.phrase(shot.h,shot.h.escort?shot.h.line:SuperArts.lines[shot.h.id],true);
   if(shot.t>=SuperArts.lengthFor(shot.h)){
     takes.shift();zoom=14;focusX=duel.fighters[shot.p].x;
   }
   // Save one counter (or a manual transformation exit) for the first live frame.
   if(syncPads){
    if(syncPads[1-shot.p].ultimate)bufferedSuper=1-shot.p;
   }else for(const code of taps)if(code!==keys[1-shot.p][7])taps.delete(code);
   return;
 }
 clock++;
 if(training()){
   while(station.damage.length&&clock-station.damage[0].t>38)station.damage.shift();
 }
 if(phase==='intro'){
   delay--;
   if(delay===118+faceOff-116){announce.dataset.speaker='1';opening.speak(team[1].id,muted)}
   if(delay===118)showRound();
   if(delay===41)fightCue();
   if(!delay){phase='play';announce.className='';announce.textContent='';taps.clear()}
   return;
 }
 if(shake>0)shake--;
 if(flash>0)flash--;
 if(zoom>0)zoom--;
 callout=callout.map(n=>Math.max(0,n-1));
 if(phase==='end'){
   fx.update(duel,combatRolls(()=>duel.step()));
   if(--delay===0)finishRound();
   return;
 }
 const pads=syncPads||(theater?[{},{}]:[input(0),localDuel()?input(1):{}]);
 if(syncPads){
  if(bufferedSuper>=0){pads[bufferedSuper].ultimate=true;bufferedSuper=-1}
  for(let i=0;i<2;i++){
   const f=duel.fighters[i],pad=pads[i];
   if(!pad.cancelBow&&!pad.cancelHeavy)continue;
   const route=pad.cancelBow?'L':'K';
   f.queue=f.queue.filter(q=>q.letter!==route);
   if(f.route===route)duel.cancelCharge(f);
  }
 }
 if(theater?.pending){pads[theater.p].ultimate=true;theater.pending=false}
 if(theater&&team[theater.p].id==='james'){
  const frames=++theater.elapsed,f=duel.fighters[theater.p];
  // Let the audience see the transformed run and punches as well as the roar.
  if(f.beast&&frames>46&&frames<202){
   const dx=duel.fighters[1-theater.p].x-f.x;
   if(Math.abs(dx)>44)pads[theater.p][dx>0?'right':'left']=true;
   else if(!f.action&&(!f.charging||f.drawFrames<20))pads[theater.p][frames<103?'light':'heavy']=true;
  }
  if(frames===229&&f.beast)pads[theater.p].ultimate=true;
 }
 if(theater&&team[theater.p].id==='steve'){
  const f=duel.fighters[theater.p],foe=duel.fighters[1-theater.p];
  if(f.bar?.age>=0 && f.bar.age<540 && !foe.barLocked && f.bar.age%70===45)pads[1-theater.p].special=true;
 }
 if(theater&&team[theater.p].id==='zenith'){
  const f=duel.fighters[theater.p],target=duel.fighters[1-theater.p];
  if(f.twinStaff>244 && f.twinStaff<345) {
   const dx=target.x-f.x;
   if(Math.abs(dx)>68)pads[theater.p][dx>0?'right':'left']=true;
   else if(!f.action&&!target.starterLock)pads[theater.p].light=true;
  }
 }
 // Let the opponent return fire in Yang's preview. The sword still uses
 // the same independent block rolls as a match.
 if(theater&&team[theater.p].id==='yang'){
  const f=duel.fighters[theater.p];
  const elapsed=YangRapier.duration-f.rapier;
  if(f.rapier&&elapsed>=40&&elapsed<520&&(elapsed-40)%112<8)pads[1-theater.p].heavy=true;
 }
 const events=combatRolls(()=>duel.step(...pads));
 if(!station&&!voyage&&!versus&&!theater)Tutorial.tick(duel,pads[0],events);
 if(!reduceMotion&&!training()&&!theater){
   const [left,right]=duel.fighters;
   panOffset+=((320-(left.x+right.x)/2)*.108-panOffset)*.072;
 }
 taps.clear();
 if(!theater&&!station&&--timeLeft<=0&&duel.winner===null){
  const [a,b]=duel.fighters;
  const diff=a.hp*b.maxHp-b.hp*a.maxHp;
  duel.finish(diff===0?-1:diff>0?0:1);
 }
 events.forEach(eventFX);fx.update(duel,events);
 if(duel.winner!==null&&!theater){
  takes=[];phase='end';delay=101;
  if(duel.winner>=0)score[duel.winner]++;
  sound.scene('off');
  shake=Math.max(shake,9);flash=6;
  announce.innerHTML=(timeLeft===0?'TIME UP':duel.winner===-1?'DRAW':'K.O.')+
   (versus&&duel.winner!==-1?'<small>'+sideName(duel.winner)+pick(' 胜　 ',' wins  ')+score.join('  :  ')+'</small>':'');
 }
}
function finishVoyage(){
 const win=duel.winner===0;
 if(duel.winner===1&&voyage.pilot+1<voyage.crew.length){
  voyage.pilot++;
  startMatch(Math.max(1,duel.fighters[1].hp));
  return;
 }
 const pack=win&&voyage.finish();
 voyage.earned=win?voyage.earn(voyage.isBoss()?800:400):0;
 sound.play(win?'win':'lose');
 if(win)talk('after',()=>expeditionResult(true,pack));
 else expeditionResult(false,false);
}
function expeditionResult(win,pack){
 const completed=win&&voyage.target===voyage.route.stops.length-1;
 const title=completed?pick('远征完成','Voyage complete'):win?tr('关卡胜利'):duel.winner<0?tr('平局'):tr('挑战失败');
 const next=voyage.ports[voyage.route.stops[voyage.target+1]];
 const report=!win?team[1].name+(duel.winner===1?'<q>'+voyage.chapter.retry+'</q>':' · '+voyage.port.name):completed?
  voyage.route.title+'　07 / 07':pick('下一站　','Next stop  ')+next.area+' · '+next.name;
 const onward=win&&!completed?tag('sail',pick('继续航行 ','Set course ')+icon('next'),pack?'':'primary'):'';
 const prize=pack?tag('collect',pick('首通奖励 · 开卡包','First clear · Open pack'),'primary'):
  voyage.all?'<small>'+pick('全解锁体验中 · 不写入进度','All access · Progress paused')+'</small>':'';
 showModal('result','<h2>'+title+'</h2>'+portrait(team[0].i,'medal')+'<p>'+report+(voyage.earned?'<br><span class="win-credits">'+Tutorial.credits(voyage.earned)+'</span>':'')+'</p>'+prize+onward+
  tag('chart',pick('返回星图','Star chart'),completed&&!pack?'primary':'')+
  tag('restart',win?tr('再战一场'):tr('再试一次'),!win?'primary':'')+tag('home',tr('返回主菜单')));
 if(!win)overlay.querySelector('[data-action=restart]').focus({preventScroll:true});
}
function finishRound(){
 if(voyage){finishVoyage();return}
 if(versus&&relay.advance(duel.winner,duel.fighters)){
  if(duel.winner>=0)round++;
  team=relay.current.map(i=>heroes[i]);setTeamInputs();beginRound();return;
 }
 const win=duel.winner===0, draw=duel.winner===-1, clear=!versus&&win&&stage===5;
 const campus=!versus&&stage===campusStage;
 const star=team[versus?duel.winner:0];
 const m=fleet();
 if(online){
  const won=duel.winner===online.side,earned=won?m.earn(350):0;
  online.finish();online=null;
  sound.play(won?'win':'lose');clearInputs();
  showModal('netResult','<h2>'+pick(won?'联机胜利':'联机落败',won?'VICTORY':'DEFEAT')+'</h2>'+
    portrait(star.i,'medal')+'<p>1P　'+score.join(' : ')+'　2P'+
    (earned?'<br><span class="win-credits">'+Tutorial.credits(earned)+'</span>':'')+'</p>'+
    tag('versus',pick('返回对战大厅','VS lobby'),'primary')+tag('home',tr('返回主菜单')));
  return;
 }
 const rewarded=win||(!draw&&localDuel());
 const earned=rewarded?m.earn(versus?350:clear?600:400):0;
 if(win&&!versus&&!m.all){
  if(campus){campusCleared=true;put('campusCleared','1')}
  else if(stage===unlocked){unlocked++;put('cleared',unlocked)}
 }
 const award=clear&&unlocked===6&&m.tutorialComplete();
 sound.play(rewarded?'win':'lose');
 const title=versus?sideName(duel.winner)+pick(' 获胜',' wins'):clear?pick('教学完成','Course complete'):draw?tr('平局'):
  win?campus?pick('选修完成','Extra complete'):pick('练习通过','Lesson clear'):tr('挑战失败');
 const message=versus?team[0].name+'　'+score.join(' : ')+'　'+team[1].name:
  !win?Tutorial.brief(stage,team[0]):clear?pick('六课全部完成','All six lessons complete'):
  campus?pick('场地互动 · 大学城','Arena tricks · University City'):pick('下一课　','Up next  ')+Tutorial.title(stage+1);
 const next=flightAfter(stage)?pick('穿越弹幕 ','Dodge barrage '):pick('下一课 ','Next lesson ');
 showModal('result','<h2>'+title+'</h2>'+portrait(star.i,'medal')+'<p>'+message+
 (rewarded?'<br><span class="win-credits">'+Tutorial.credits(earned)+'</span>':'')+'</p>'+
 (award?tag('choice',pick('首通指定卡包 · 选择英雄','Choice pack · Pick a hero'),'primary'):'')+
 (versus||campus||clear||!win?tag('restart',!versus&&!win?tr('再试一次'):tr('再战一场'),award?'':'primary'):tag('next',next+icon('next'),'primary'))+
 tag('stages',versus?tr('更换场地'):tr('选择课程'))+(versus?tag('lobby',pick('重新编队','Edit teams')):tag('roster',tr('重选英雄')))+tag('home',tr('返回主菜单')));
}
function mindRead(foe){
 if(foe.drawing)return pick('读心 · 拉弓','Read · Draw');
 if(foe.charging)return pick('读心 · 蓄力','Read · Charge');
 if(!foe.action||foe.action.connected)return '';
 const move=({M:tr('挑空'),Q:tr('闪步'),AJ:tr('空中轻击'),AK:tr('空中重击')})[foe.route]||
   ({light:tr('轻击'),heavy:tr('重击'),special:tr('技能'),ultimate:tr('必杀')})[foe.action.name];
 return move?pick('读心 · ','Read · ')+move:'';
}
const remaining=t=>(Math.ceil(t/6)/10).toFixed(1)+'s';
function controlLabel(f,post=false){
 if(f.grabbed)return tr('被抓住');
 if(f.exposed&&!f.daze&&!f.mute&&!f.bind&&!f.frozen)return pick('易伤 ','Exposed ')+remaining(f.exposed);
 if(f.frozen)return pick('冰冻 ','Frozen ')+remaining(f.frozen);
 if(post&&f.lLock)return pick('L 封锁 ','L locked ')+remaining(f.lLock);
 if(f.disarm)return pick('普攻封锁 ','J/K locked ')+remaining(f.disarm);
 if(!f.bind&&!f.mute&&!f.daze) {
  if(f.poison)return pick('中毒 ×','Poison ×')+f.poisonStacks+' '+remaining(f.poison);
  if(f.burn)return pick('燃烧 ','Burn ')+remaining(f.burn);
 }
 return [f.daze?pick('眩晕 ','Stun ')+remaining(f.daze):'',f.bind?pick('束缚 ','Bind ')+remaining(f.bind):'',f.mute?pick('禁言 ','Silence ')+remaining(f.mute):''].filter(Boolean).join(' · ');
}
function grabHint(f,p) {
 if(!seat(p))return '';
 const key=matchMedia('(pointer:coarse)').matches?'':labelsFor(p)[11]+' ';
 if(f.carry)return key+pick('抛出 ','Throw ')+remaining(f.carry.limit-f.carry.time);
 const target=duel.grabTarget?.(f);
 if(target==='wall')return key+pick('蹬墙','Vault');
 return target?key+(target==='crate'?tr('拿起货箱'):training()?tr('抓木桩'):tr('抓取对手')):'';
}
function padHint(f,p){
 if(!f.pad||!seat(p))return '';
 const mobile=matchMedia('(pointer:coarse),(max-aspect-ratio:11/10)').matches;
 const drop=f.platform?(mobile?'↓':labelsFor(p)[12])+pick(' 下落　',' Drop · '):'';
 if(f.pad.cd)return drop+pick('冲击波 ','Pulse ')+remaining(f.pad.cd);
 const light=mobile?tr('轻'):labelsFor(p)[4];
 if(f.padTimer)return pick('再按 '+light+' 发动冲击波','Tap '+light+' for Pulse');
 return drop+light+pick('×2 冲击波','×2 Pulse');
}
function rapierStatus(f){
 const label=f.rapierBlock?pick('格挡','Block'):f.rapierStrike?pick('追击','Strike'):pick('飞剑','Rapier');
 return f.rapier?(YangRapier.active(f)?pick('刺剑','Fencing'):label)+' ×'+f.rapiers.length+' '+remaining(f.rapier):'';
}
function updateHUD(){
 $('#battle').classList.toggle('cinematic',!!takes.length);
 if(online){
  const loc=$('#hud .location'),wait=performance.now()-online.lastFrame>800;
  loc.classList.toggle('net-wait',wait);
  const lines=online.link.lanes,node=lines?.best;
  const linkName=node?node.label+' '+node.ms+' ms':(lines?.streaming?'WS':pick('中继','RELAY'))+(online.link.rtt?' '+online.link.rtt+' ms':'');
  setText(loc,wait?pick('等待对手连接…','Waiting for peer…'):
   (online.link.direct?pick('直连','DIRECT'):linkName)+'  ·  '+(online.side+1)+'P  ·  '+stages[stage][0]);
 }
 if(station)updateStation();
 else{
  const timer=$('#timer');setText(timer,digits(Math.ceil(timeLeft/60)));
  timer.classList.toggle('warn',timeLeft<=600);
 }
 duel.fighters.forEach((f,p)=>{
  if(station&&p===1)return;
  const [lost,life,meter,skill,ult,combo,move,reserve,powerName,paint,hpCount]=huds[p];
  if(hpCount)setText(hpCount,f.hp+' / '+f.maxHp);
  if(paint){
   const marks=f.id==='x'?f.gunHits:f.id==='fei'?(f.hookSpin?3:f.hookMarks):f.paint||(duel.projectiles.some(q=>q.kind==='ruler'&&q.owner===p&&!q.reflected)?3:0);
   if(paint.ariaValueNow!==String(marks)){
    paint.setAttribute('aria-valuenow',marks);
    paint.title=paint.getAttribute('aria-label')+' '+marks+'/3';
   }
  }
  const hp=f.hp/f.maxHp;
  trail[p]=Math.max(hp,trail[p]-.004);
  lost.style.width=100*trail[p]+'%';life.style.width=100*hp+'%';
  life.classList.toggle('low',hp<.25);
  meter.style.width=f.energy+'%';meter.classList.toggle('full',f.energy>=100);
  const cpu=!seat(p);
  if(!cpu)updateInteractPad(duel,p);
  const skillName=f.barbell?pick('投掷','Toss'):f.onFoot?pick('套索','Lasso'):f.rulerMode?tr(weaponGuide(f).skill):team[p].skill;
  const skillKey=cpu?'':labelsFor(p)[6]+' ';
  const pull=f.lassoTime>0;
  setText(skill,pull?skillKey+pick('拖拽 ','Pull ')+f.lassoTaps+'/3':skillKey+(f.lLock?tr('封锁')+' '+remaining(f.lLock):skillName+(f.cd?' '+remaining(f.cd):'')));
  const powerSealed=f.silence>0||f.mute>0,sealed=powerSealed||f.barLocked;
  skill.classList.toggle('cool',!pull&&(f.cd>0||sealed||f.lLock>0||!!f.barbell));
  const power=guide(team[p]).power;
  if(f.id==='jiahui'){
   const cd=f.mountCD?Math.ceil(f.mountCD/60)+'s':'';
   setText(powerName,(cpu?'':labelsFor(p)[8]+' ')+weaponAction(f)+(powerSealed?pick(' 封锁',' locked'):cd?' '+cd:''));
   powerName.classList.toggle('waiting',powerSealed||!!cd);
   if(!cpu){
    const key=$('#touch .pad'+p+' .t8');
    if(key){setText(key,powerSealed?tr('封锁'):cd||weaponAction(f));key.classList.toggle('cool',powerSealed||!!cd)}
   }
  }else if(power){
   const cd=f.powerCD?Math.ceil(f.powerCD/60)+'s':'';
   setText(powerName,(cpu?'':labelsFor(p)[8]+' ')+tr(power.name)+(powerSealed?pick(' 封锁',' locked'):cd?' '+cd:''));
   powerName.classList.toggle('waiting',powerSealed||!!f.powerCD);
   if(!cpu){
    const key=$('#touch .pad'+p+' .t8');
    if(key){setText(key,powerSealed?tr('封锁'):cd||tr('异能'));key.classList.toggle('cool',powerSealed||!!cd)}
   }
  }
  if(f.id==='fei'||f.id==='zenith'){
   const crew=f.id==='fei';
   const twin=!crew&&f.twinStaff>0;
   const timer=crew?f.zhouCD:twin?f.twinStaff:f.steveCD;
   const title=crew?pick('周姐 ','Zhou '):twin?pick('双棍 ','Twin '):pick('掷瓶 ','Bottle ');
   powerName.hidden=!timer;
   setText(powerName,timer?title+remaining(timer):'');
   powerName.classList.toggle('waiting',!twin);
  }
  if(f.id==='pan'){
   powerName.hidden=!f.panArmor;
   setText(powerName,f.panArmor?pick('霸体 ','Armor ')+remaining(f.panArmor):'');
  }
  if(f.id==='yang'){
   setText(powerName,rapierStatus(f));
   powerName.hidden=!f.rapier;
   powerName.classList.toggle('rapier',!!f.rapier);
   powerName.classList.toggle('intercept',!!f.rapierBlock);
  }
  const low=f.id==='james'&&f.hp<=1;
  const serving=f.bar?.age>=0;
  const ready=!(f.id==='leo'&&f.reload)&&f.energy>=100&&!sealed&&!low&&!f.beast&&!serving;
  const other=duel.fighters[1-p];
  const incoming=!cpu&&takes[0]?.p===1-p&&ready;
  const counter=incoming&&duel.canCounter(f,other);
  const keyHint=cpu?'':labelsFor(p)[7]+' ';
  let prompt=Math.floor(f.energy)+'%';
  if(f.onFoot)prompt=pick('还魂 ','Revival ')+prompt;
  if(f.beast)prompt=keyHint+tr('还原');
  else if(sealed)prompt=tr('已封锁');
  else if(serving)prompt=pick('酒幕 ','Bar ')+remaining(f.bar.life-f.bar.age);
  else if(low)prompt=tr('血量不足');
  else if(counter)prompt=keyHint+tr('反制');
  else if(incoming&&other.system==='orbit'&&f.system!=='orbit')prompt=tr('异能优先');
  else if(ready&&!incoming)prompt=f.onFoot?keyHint+pick('贝克街还魂','Revival'):cpu?tr('必杀就绪'):keyHint+tr('必杀!');
  setText(ult,prompt);
  ult.classList.toggle('ready',counter||ready&&!incoming||!!f.beast);
  if(!cpu){
   const button=$('#touch .pad'+p+' .t7');
   if(button){
    const action=sealed?tr('封锁'):serving?Math.ceil((f.bar.life-f.bar.age)/60)+'s':f.beast?tr('还原'):counter?tr('反制'):tr('必');
    setText(button,action);
    button.classList.toggle('response',!!(counter||f.beast));
    const label=(p+1)+'P '+(f.beast||counter?action:labels[7]);
    if(button.ariaLabel!==label)button.ariaLabel=label;
   }
  }
  setText(combo,f.comboTimer>0&&f.combo>=2?f.combo+' HIT':'');
  const cue=!cpu&&other.stun&&other.juggleLock?
   f.pursuit==='AJ'?labelsFor(p)[4]+pick(' 空中轻击',' Air light'):f.pursuit==='AK'?labelsFor(p)[5]+pick(' 空中重击',' Air heavy'):
   f.pursuit==='U'&&f.energy>=100?labelsFor(p)[7]+pick(' 接必杀',' Super'):f.route==='M'&&other.juggle==='M'?labelsFor(p)[2]+pick(' 跳起追击',' Jump'):'':'';
  const control=controlLabel(f);
  move.classList.toggle('silenced',f.silence>0||!!control);
  const read=f.id==='seer'&&f.orbits&&!cpu&&!f.action?mindRead(other):'';
  const grab=grabHint(f,p);
  const tech=f.wallHit&&!f.daze&&!f.bind;
  const warning=f.id==='leo'&&f.reload?pick('换弹硬直 ','Reloading ')+remaining(f.reload):f.barLocked?pick('酒幕 · L / 必杀封锁','Bar · L / Super locked'):tech?pick('防御受身','Guard to recover'):duel.canReturn(f)?labelsFor(p)[8]+pick(' 回弹',' Return'):'';
  const link=f.linkTime&&SkillLinks[f.id];
  const linkHint=link?pick(...link.name)+' '+remaining(f.linkTime):'';
  const pullHint=pull?(matchMedia('(pointer:coarse)').matches?pick('连点拉','Tap Pull'):pick('连按 ','Tap ')+labelsFor(p)[6])+' ×'+(3-f.lassoTaps)+'  '+remaining(f.lassoTime):'';
  const buff=f.wheelTime?pick('霸体 减伤60% ','Armor −60% ')+remaining(f.wheelTime):
    f.zoeDrain?pick('吸血 50% ','Drain 50% ')+remaining(f.zoeDrain):'';
  setText(move,pullHint||buff||(f.carry?grab:warning|| (f.silence>0?pick('感化 · 禁攻 ','Pacified ')+remaining(f.silence):control||cue||read||(callout[p]?shout[p]:'')||linkHint||tr(f.chainName)||padHint(f,p)||grab)));
  if(!cpu)$('#touch .pad'+p+' .t3')?.classList.toggle('volley',!!tech);
  if(!cpu)$('#touch .pad'+p+' .t12')?.classList.toggle('available',!!f.platform&&!f.bind);
  if(!cpu)updateWeaponPad(duel,p);
  if(f.mechanic){
   const role=f.system==='fist'?(f.slipCD?pick('闪步 ','Dodge ')+(f.slipCD/60).toFixed(1)+'s':tr('闪步就绪')):'';
   const charge=f.charging?f.charge:null;
   const resource=f.phiOrbs?pick('金星 ','Stars ')+f.phiOrbs+'/5 · '+tr(f.mechanic.label):f.beast?pick('生命 ','HP ')+f.hp+(f.beastPause?pick(' 免耗',' Hold'):'  −6/s'):(f.gunMode?pick('枪 ','Gun '):'')+tr(f.mechanic.label)+(role?' · '+role:'');
   setText(reserve,charge===null?resource:(f.id==='jessie'&&!f.drawing?(1+Number(charge>=1/3)+Number(charge>=2/3))+pick(' 箭 ',' × '):tr('蓄力')+' ')+Math.round(charge*100)+'%');
   reserve.classList.toggle('charging',charge!==null);
   reserve.classList.toggle('draining',!!f.beast);
   reserve.style.setProperty('--charge',Math.round((charge??f.mechanic.ratio)*100)+'%');
   reserve.classList.toggle('full',(charge??f.mechanic.ratio)>=1);
  }
 });
}
function setText(el,s){if(el.textContent!==s)el.textContent=s}
let impacts=[],cameraScale=1,panOffset=0;
const externalHUD=matchMedia('(max-aspect-ratio:2/3)');
function backdrop(){
 if(voyage){voyage.backdrop(ctx,reduceMotion?0:Math.round(panOffset*.5));return}
 const campus=stage===campusStage,art=campus?campusArt:stageArt;
 ctx.fillStyle='#13152a';ctx.fillRect(-10,-10,660,380);
 if(!art.naturalWidth)return;
 const x=campus?0:stage%2*640,y=campus?0:Math.floor(stage/2)*360;
 ctx.save();
 const shift=reduceMotion?0:Math.round(panOffset*.5);
 ctx.translate(shift,0);
 ctx.drawImage(art,x,y,640,360,0,0,640,360);
 // Reflect just the outer trim, keeping every pixel at its native scale.
 if(shift||shake){
  for(const side of [0,640]){
   ctx.save();ctx.translate(2*side,0);ctx.scale(-1,1);
   const sx=side?620:0;
   ctx.drawImage(art,x+sx,y,20,360,sx,0,20,360);ctx.restore();
  }
  ctx.drawImage(art,x,y,640,1,0,-6,640,6);
  ctx.drawImage(art,x,y+359,640,1,0,360,640,6);
 }
 window.drawScenery?.(ctx,stage,clock,reduceMotion);
 ctx.restore();
}
// Frame the play layer around the floor line. Protect airborne fighters,
// the tip of the greatsword and the space reserved for the status bars.
function frameAction(entering){
 if(entering)return;
 const [a,b]=duel.fighters,haul=a.haulFrame||b.haulFrame;
 let fit=1.15,minX=Infinity,maxX=-Infinity;
 for(const f of [a,b]){
  const top=theater?45:externalHUD.matches?20:
   (f.x<200||f.x>440)&&(f.stun||f.comboTimer||callout[f.side])?112:78;
  const incoming=duel.fighters[1-f.side];
  const underRapiers=incoming.id==='yang'&&incoming.route==='U'&&incoming.action;
  const staff=f.id==='zenith',spin=f.hookSpin||f.variant==='spray';
  const buddha=f.variant==='buddhaSpin';
  const headroom=buddha?223:underRapiers?196:staff?158:f.id==='x'&&!f.gunMode?(f.action||f.charging?168:122):f.variant==='plunge'?145:f.beast||f.carry||haul?148:113;
  fit=Math.min(fit,(303-top)/(Math.max(0,303-f.y)+headroom));
  // Frame the trailing blade, cape and bow as well as the fighter's feet.
  const sword=f.id==='x'&&!f.gunMode;
  const rear=buddha?148:underRapiers?108:staff||spin?92:sword?81:f.rapier?78:f.beast||haul?75:f.system==='orbit'?62:50;
  const front=underRapiers?108:f.variant==='plunge'?f.action.def.hits[0].reach+16:staff?f.variant==='poleThrust'?144:102:spin?94:sword?112:f.rapier?78:f.beast||haul?85:72;
  minX=Math.min(minX,f.x-(f.face===1?rear:front));
  maxX=Math.max(maxX,f.x+(f.face===1?front:rear));
  for(const g of f.supports){
    const z=g.kind==='fei'?g.mark+g.face*42:g.x;
    minX=Math.min(minX,g.x-42,z-34);
    maxX=Math.max(maxX,g.x+42,z+34);
  }
  if(f.steveAssist){
    const {mark,face}=f.steveAssist;
    minX=Math.min(minX,Math.max(0,mark-(face>0?68:48)));
    maxX=Math.max(maxX,Math.min(640,mark+(face>0?48:68)));
  }
 }
 const inset=6;
 fit=Math.min(fit,(640-inset*2)/(maxX-minX+1));
 const power=reduceMotion||takes.length||haul?0:zoom*zoom*.00028+shake*.002;
 const goal=Math.min(1+power,fit);
 cameraScale=Math.min(fit,goal+(cameraScale-goal)*.72);
 const k=Math.abs(cameraScale-1)<.003?1:cameraScale;
 const left=inset-minX*k,right=640-inset-maxX*k;
 const offset=Math.max(left,Math.min(right,(k>=1?focusX:320)*(1-k)));
 ctx.translate(Math.round(offset),Math.round(303*(1-k)));
 ctx.scale(k,k);
}
function drawBattle(){
 if(phase==='intro'&&delay>118){drawOpening();return}
 const entering=phase==='intro'&&!reduceMotion&&delay>42;
 ctx.save();ctx.imageSmoothingEnabled=false;
 if(!reduceMotion&&shake&&!takes.length)
   ctx.translate(Math.round(Math.sin(clock*2.2)*shake*.42),Math.round(Math.cos(clock*2.9)*shake*.29));
 if(training())drawStation(ctx,reduceMotion?0:clock);
 else backdrop();
 frameAction(entering);
 if(!entering)Bumpers.draw(ctx,duel,clock,impacts);
 if(!entering)for(const f of duel.fighters){
  ctx.fillStyle='#06051b99';ctx.beginPath();ctx.ellipse(Math.round(f.x),304,28-(303-f.y)*.10,5,0,0,Math.PI*2);ctx.fill();
 }
 if(entering)BattleFX.drawElements(ctx,duel.stage,duel.elements);
 else {
   fx.draw(ctx,duel,false);
   for(const f of duel.fighters)if(f.supports.length)
     SupportFX.draw(ctx,f,duel.fighters[1-f.side],reduceMotion);
 }
 // Keep the player's hands and weapon in front of the post at close range.
 const order=training()||(duel.fighters[0].carry?.kind==='fighter'||duel.fighters[1].hauled)?[1,0]:[0,1];
 order.forEach(p=>{
  const f=duel.fighters[p];
  if(entering&&!f.escort&&(!voyage||!voyage.pilot||p===0)){
    opening.entry(ctx,team[p],f,118-delay);return;
  }
  const x=Math.round(f.x),y=Math.round(f.y);
  ctx.save();ctx.translate(x,y);ctx.scale(f.face,1);
  if(p===1&&training()){
   if(f.haulFrame)window.haulTransform(ctx,f);
   if(f.backToss)window.backTossTransform(ctx,f);
   drawDummy(ctx,f,clock);ctx.restore();return;
  }
  if(p===1&&team[0]===team[1])ctx.filter='hue-rotate(140deg)';
  drawFighter(ctx,f.id,f.pose,clock,f.progress,f);ctx.restore();
  if(entering||theater||f.haulFrame||f.pose==='ko'||f.pose==='win')return;
  ctx.fillStyle=p?'#ff6cb0':'#65efff';
  const marker=y-(f.beast?130:f.id==='x'&&!f.gunMode&&f.action?164:102);
  ctx.fillRect(x-5,marker,10,2);ctx.fillRect(x-3,marker+2,6,2);ctx.fillRect(x-1,marker+4,2,2);
 });
 if(!entering)fx.draw(ctx,duel,true);
 if(training())drawPostDamage(ctx,station.damage,clock);
 if(flash&&!reduceMotion){ctx.fillStyle='rgba(255,245,222,'+flash*.05+')';ctx.fillRect(0,0,640,360)}
 ctx.restore();
 if(takes.length)SuperArts.draw(ctx,takes[0],reduceMotion);
 if(!theater)updateHUD();
 else {
   const [user,foe]=[duel.fighters[theater.p],duel.fighters[1-theater.p]];
   const damage=foe.maxHp-foe.hp;
   theater.hits=Math.max(theater.hits||0,user.combo);
   const healed=user.hp-theater.initialHP;
   const detail=user.bar?.age>=0?pick('　酒幕 ','  Bar ')+remaining(user.bar.life-user.bar.age):user.twinStaff?pick('　双棍 ','  Twin ')+remaining(user.twinStaff):user.rapier?'　'+rapierStatus(user):user.id==='yang'?'':healed>0?pick('　回复 ','  +')+healed:healed<0?pick('　消耗 ','  −')+(-healed)+pick(' 生命',' HP'):'';
   if(user.id==='steve')setText($('.art-stats'),foe.barLocked?pick('L / 必杀封锁','L / Super locked')+detail:detail);
   else if(damage||healed>0)setText($('.art-stats'),theater.hits+' HIT　'+damage+pick(' 伤害',' DMG')+detail);
 }
}
function frame(t){
 requestAnimationFrame(frame);
 if(transmission)transmission.paint(t);
 if(modal==='lab'&&lab)labFrame(t);
 if(modal==='dojo'&&dojo){dojo.frame(t,input,taps);}
 if(modal==='faction')drawSeals(t);
 if(page==='home'&&!modal)homeFrame(t);
 portal?.frame?.(reduceMotion?0:t);
 (barrage||mugen)?.tick(t,Math.max(0,t-last));
 if(page==='voyage'&&!modal)voyage.tick(t,Math.max(0,t-last));
 if((page==='roster'||page==='archive')&&!modal)demo(t);
 if(page==='battle'&&(!modal||modal==='netExit')){
   acc+=Math.max(0,Math.min(125,t-last));
   while(acc>=1000/60&&(!modal||modal==='netExit')){
     acc-=1000/60;if(online)networkTick();else simulate();
   }
   drawBattle();
 }
 last=t;
}
openPortal('start');
requestAnimationFrame(frame);
})();
