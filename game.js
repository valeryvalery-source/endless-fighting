(() => {
'use strict';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const game=$('#game'), menu=$('#menu'), overlay=$('#overlay'), arena=$('#arena'), ctx=arena.getContext('2d');
const heroes=[
 ['pan','约翰·潘','JOHN PAN','联邦','突进','口口剑','突进等离子斩','R-99 弹幕','高速连射','人马营中士在洛克罗格遭到背叛，负伤后获配第二十一把等离子剑。他签下危险任务书，前往白洞研究所。','#52eaff'],
 ['zoe','佐伊','ZOE','皇朝','控场','引力弹','慢速牵引光球','奇点坍缩','锁定敌方位置爆发','二哥失踪后，许氏重工的继承人发现所有线索都指向白洞。她造出了“重力”量子推进原型机，开始招募队友。','#f367ff'],
 ['evan','王艾文','WONG EVAN','起义军','火力','动能炮','三连发炮击','六管齐射','连续发射六枚炮弹','从家用机器人到电子僧侣，王艾文曾被禁止伤害任何生命。战友牺牲后，它突破了限制，独自踏上朝圣之旅。','#ff654c'],
 ['lily','莉莉·潘恩','LILY PANNJHONE','起义军','敏捷','潮汐突刺','高速突进二连击','海沟逆流','跃起连续斩击','这位来自奇迹海沟的穆洛克侦察兵逃出过皇朝实验室。即使身负重伤，她也总能重返前线。','#39ffcf'],
 ['river','凯恩斯·瑞佛','CAIRNS RIVER','皇朝','强攻','帝王重拳','霸体冲拳','流星倒钩','近身浮空连踢','帝王引擎实验室为凯恩斯装上机械臂和机械腿。这位昔日的守门员，意外成了“边缘计划”的人选。','#ffe14a'],
 ['james','詹姆士·高瑞拉','JAMES GORILLA','兄弟会','重装','船桨震地','贴地冲击波','山崩','近身霸体重击','詹姆士从小在下阿蒙星的教堂长大，是一名出色的赛艇手。离开教区后，他带着心爱的船桨加入太阳兄弟会。','#b98aff'],
 ['xuan','治疗师·轩','THE THERAPIST','异星联盟','续航','净火','投出炽热火球','虚无之火','召唤火柱并治疗自身','踏入治疗师团的那一天，轩失去了名字与犄角。忍受着火焰的灼痛，她决心追查黑火病背后的阴影。','#ff912b'],
 ['x','艾克斯','EIKKS','中立','空间','空间折跃','闪现到敌前斩击','白洞裂隙','多段穿透光波','黑风衣，旧式防毒面具，没有人知道他的来历。这位星际行者总会出现在通往白洞真相的最后一步。','#76afff']
 ,...window.extraHeroes
].map(([id,name,en,faction,style,skill,skillDesc,ult,ultDesc,bio,color,body,special,ultimate,weapon],i)=>({id,name,en,faction,style,skill,skillDesc,ult,ultDesc,bio,color,i,body,special,ultimate,weapon}));
const stages=[
 ['废弃方舟',5,'白洞纪 506 年，一道失联已久的方舟信号，唤醒了沉睡的船坞。'],
 ['奇迹海沟',3,'信号折返外域星。海底站的侦察兵守着一份被抹去的航线图。'],
 ['许氏重工',4,'重力引擎点火在即，皇朝的守护者封锁了最后一座发射台。'],
 ['损毁星门',2,'星门断裂，火光穿透残骸。朝圣者在这里听见了第二道回声。'],
 ['马丁幻影',6,'列夫金芯片重现了教授的记忆。黑火正沿着记忆的缝隙蔓延。'],
 ['白洞边缘',7,'戴防毒面具的星际行者拦住了去路。他说，你已经到过这里无数次。']
];
const get=(key,def)=>{try{return localStorage.getItem('endless.'+key)??def}catch{return def}};
const put=(key,v)=>{try{localStorage.setItem('endless.'+key,v)}catch{}};
const num=(key,max,def=0)=>Math.max(0,Math.min(max,parseInt(get(key,def),10)||0));
let page='home',modal='',versus=false,selected=[num('hero',heroes.length-1),1],active=0,unlocked=num('cleared',6),
 stage=0,choice=0,muted=get('muted','0')==='1',stageArt=new Image(), clock=0,toastTimer;
stageArt.src='arenas.webp';
const digits=n=>String(n).padStart(2,'0');
const tag=(action,label,classes='')=>'<button class="'+classes+'" data-action="'+action+'">'+label+'</button>';
const portrait=(i,cls='')=>'<div aria-hidden="true" class="face face'+Math.floor(i/16)+' '+cls+'" style="--col:'+i%4+';--row:'+Math.floor(i%16/4)+'"></div>';
const heroName=i=>heroes[i].name;
const backBtn=$('.back');
const keys=[['KeyA','KeyD','KeyW','KeyS','KeyJ','KeyK','KeyL','KeyU'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Digit1','Digit2','Digit3','Digit4']];
const names=['left','right','jump','guard','light','heavy','special','ultimate'];
const labels=['左移','右移','跳跃','防御','轻击','重击','技能','必杀'];
const hints=[['A','D','W','S','J','K','L','U'],['←','→','↑','↓','1','2','3','4']];
const kb=x=>'<kbd>'+x+'</kbd>';

function toast(message){
 clearTimeout(toastTimer); $('#toast').textContent=message;
 toastTimer=setTimeout(()=>$('#toast').textContent='',2400);
}
function setSound(){
 sound.enable(!muted);
 if(muted)opening.stop();
 const btn=$('[data-action=sound]');
 btn.title=muted?'开启声音':'静音'; btn.ariaLabel=btn.title;btn.innerHTML=icon(muted?'mute':'sound');
}
setSound();
document.addEventListener('fullscreenchange',()=>{
 const btn=$('[data-action=full]'),full=!!document.fullscreenElement;
 btn.title=full?'退出全屏':'全屏';btn.ariaLabel=btn.title;btn.innerHTML=icon(full?'exit':'full');
});
if(!document.fullscreenEnabled)$('[data-action=full]').hidden=true;
function to(p){
 hideModal();
 opening.stop();game.dataset.page=page=p;
 $('#home').hidden=p!=='home';$('#battle').hidden=p!=='battle';
 $('#toolbar').hidden=p==='battle';backBtn.hidden=p==='home'||p==='battle';
 menu.hidden=p==='home'||p==='battle';
 if(p!=='battle')sound.scene('menu');
 if(p==='home') highlight(versus?1:0);
 if(p==='roster'||p==='archive'){bank=Math.floor(selected[active]/16);roster()}
 if(p==='stages')stageMenu();
 clearInputs();
}
function highlight(i){
 choice=i;
 $$('#home button').forEach((el,n)=>el.classList.toggle('chosen',i===n));
}
const gears={gun:'枪械',saber:'光剑',claw:'利爪',dagger:'双刃',drone:'无人机',cannon:'重炮',harp:'星琴',book:'法典',staff:'法杖',spear:'长枪',bow:'弓箭',orb:'能量球',fist:'拳术',axe:'战斧',hammer:'战锤',fan:'折扇',chain:'锁链',cane:'手杖'};
const firstGear=['光剑 / 枪械','引力手套','六管航炮','鳍刃','机械拳','船桨','圣火','空间刃'];
const weapon=h=>firstGear[h.i]||(h.id==='painter'?'画笔':gears[h.weapon]);
const preview=(h,p)=>'<canvas class="demo" data-i="'+h.i+'" data-p="'+p+'" width="176" height="128" aria-hidden="true"></canvas>';
let bank=0,demos=[];
// Rehearse the real move against an invisible target, including the projectile and hit FX.
function demo(t){
 for(const d of demos){
   const {canvas,h,p}=d,c=canvas.getContext('2d');
   const tick= Math.max(0,Math.floor((t-d.started)*.06))%275;
   if(!d.match||tick<d.frame||d.reset){
     d.frame=-1;d.match=new Duel(h.id,'pan',0);
     d.fx=new BattleFX([h.color,'#ffffff']);d.reset=false;
     d.match.fighters[0].x=152;d.match.fighters[0].energy=100;
     d.match.fighters[1].x=230;
   }
   const [f,target]=d.match.fighters;
   while(d.frame<tick){
     const frame=++d.frame;
     const events=d.match.step({special:!d.ult&&frame===2,ultimate:d.ult&&frame===1,heavy:frame===155});
     if(!target.stun){target.x=f.x+65;target.vx=0;target.hp=target.maxHp}
     d.fx.update(d.match,events);
   }
   c.clearRect(0,0,176,128);c.save();
   c.translate(p?114:62,120);c.scale(p?-1:1,1);
   c.fillStyle='#060821bb';c.beginPath();c.ellipse(0,0,35,5,0,0,Math.PI*2);c.fill();
   const x=Math.round(f.x),y=Math.round(f.y);
   c.translate(-x,-303);d.fx.draw(c,d.match,false);
   c.save();c.translate(x,y);
   drawFighter(c,h.id,f.pose,tick,f.progress);c.restore();
   d.fx.draw(c,d.match,true);c.restore();
 }
}
function info(index,p){
 const h=heroes[index],side=p===1;
 const title=versus&&page!=='archive'?'<b class="player">'+(p+1)+'P</b>':'';
 return '<article class="hero-info '+(side?'right ':'')+(active===p?'current':'')+'" style="--accent:'+h.color+'">'+
 '<div class="portrait">'+portrait(index)+title+'<small>'+h.en+'</small></div>'+
 '<h3>'+h.name+'</h3><p>'+h.faction+'　/　'+weapon(h)+'</p>'+(title?preview(h,p)+desc(index,p):'')+
 '</article>';
}
function desc(i,p=0){
 const h=heroes[i];
 return '<div class="moves" style="--accent:'+h.color+'">'+
 '<div>'+kb(hints[p][6])+'<strong>'+h.skill+'</strong><span>'+h.skillDesc+'</span></div>'+
 '<div>'+kb(hints[p][7])+'<strong>'+h.ult+'</strong><span>'+h.ultDesc+'</span></div></div>';
}
function roster(){
 const book=page==='archive', duo=versus&&!book;
 const h=heroes[selected[0]],title=book?'英雄图鉴':'选择英雄';
 menu.innerHTML='<div class="screen choose"><h2>'+title+'</h2><div class="select-layout '+(duo?'duo':'solo')+'">'+
 info(selected[0],0)+'<div class="pick-center">'+
 (duo?'<div class="tabs">'+[0,1].map(p=>tag('player'+p,(p+1)+'P　'+(p?'方向键':'WASD'),p===active?'active':'')).join('')+'</div>':'')+
 '<div class="grid">'+heroes.slice(bank*16,bank*16+16).map(h=>{
 const i=h.i;
 let first=selected[0]===i,second=duo&&selected[1]===i;
 return '<button data-action="hero'+i+'" class="slot '+(first?'p1 ':'')+(second?'p2':'')+'" aria-label="'+h.name+'" title="'+h.name+' · '+weapon(h)+'">'+portrait(i)+
 (first&&!book?'<b>1P</b>':'')+(second?'<b class="second">2P</b>':'')+'</button>';
 }).join('')+'</div>'+
 '<div class="pages">'+tag('prevPage',icon('back'))+
 [0,1,2,3].map(n=>tag('bank'+n,digits(n*16+1)+'–'+digits(n*16+16),bank===n?'on':'')).join('')+
 tag('nextPage',icon('back'))+'</div></div>'+
 (duo?info(selected[1],1):
 '<div class="profile" style="--accent:'+h.color+'">'+preview(h,0)+
 '<div class="kit"><strong>'+h.style+'</strong><span>'+weapon(h)+'</span></div>'+desc(h.i)+
 (book?'<p class="bio">'+h.bio+'</p>':'<div class="try">'+tag('preview','演示必杀 '+icon('next'))+'</div>')+'</div>')+
 '</div><div class="foot">'+(book?tag('playHero','使用该英雄闯关','primary'):tag('pick','选择'+(duo?'场地':'关卡')+' '+icon('next'),'primary'))+'</div></div>';
 $('#menu [data-action=prevPage]').ariaLabel='上一页';
 $('#menu [data-action=nextPage]').ariaLabel='下一页';
 demos=$$('.demo').map(canvas=>({canvas,h:heroes[+canvas.dataset.i],p:+canvas.dataset.p,started:performance.now(),ult:false}));
}
function pickHero(i,p=active){
 selected[p]=i;bank=Math.floor(i/16);
 active=p;
 if(!p)put('hero',i);
 sound.play('move');roster();
}
function opponent(s){
 const foe=stages[s][1];
 if(foe!==selected[0]||s===5)return foe;
 return s%2?0:1;
}
function stageMenu(){
 menu.innerHTML='<div class="screen routes"><h2>'+(versus?'选择场地':'关卡模式')+'</h2>'+
 '<div class="stage-grid">'+stages.map(([name],i)=>{
 const locked=!versus&&i>unlocked;
 return '<button class="stage '+(i===stage?'active':'')+'" data-action="stage'+i+'" '+(locked?'disabled':'')+'>'+
 '<div class="landscape" style="--col:'+i%2+';--row:'+Math.floor(i/2)+'"></div>'+
 '<b>'+digits(i+1)+'</b><div class="caption">'+name+(locked?icon('lock'):(!versus&&i<unlocked?icon('tick'):''))+'</div></button>';
 }).join('')+'</div><div class="details">'+(versus?
 '<span class="cyan">1P　'+heroName(selected[0])+'</span><strong> VS </strong><span class="pink">'+heroName(selected[1])+'　2P</span><p>同机对战　·　三局两胜</p>':
 '<strong>'+(stage===5?'最终对手':'对手')+'　'+heroName(opponent(stage))+'</strong><p>'+stages[stage][2]+'</p>')+
 '</div><div class="foot">'+tag('start','开始战斗 '+icon('next'),'primary')+'</div></div>';
}
function showModal(type,content){
 modal=type;overlay.hidden=false;overlay.innerHTML='<div class="panel '+type+'">'+content+'</div>';
 for(let item of [menu,$('#battle'),$('#home'),backBtn,$('#toolbar')])item.inert=true;
 const focus=overlay.querySelector('button');if(focus)focus.focus({preventScroll:true});
}
function hideModal(){
 overlay.hidden=true;modal='';overlay.innerHTML='';
 for(let item of [menu,$('#battle'),$('#home'),backBtn,$('#toolbar')])item.inert=false;
}
function help(){
 showModal('help','<h2>操作说明</h2><div class="bindings"><div class="head"><span>动作</span><span class="cyan">1P</span><span class="pink">2P</span></div>'+
 ['移动','跳跃','防御','轻击','重击','技能','必杀'].map((label,i)=>'<div><span>'+label+'</span>'+hints.map(row=>'<span>'+(i?kb(row[i+1]):kb(row[0])+kb(row[1]))+'</span>').join('')+'</div>').join('')+
 '</div><p>长按轻击打出连段，重击可击飞。技能冷却 3 秒，能量满格可释放必杀。</p><p>2P 也可用小键盘 1–4。按 Esc 或 P 暂停。</p>'+
 tag('close','返回','primary'));
}
function pause(){
 if(modal||page!=='battle'||phase==='end')return;
 clearInputs();opening.pause();sound.scene('pause');
 showModal('pause','<h2>已暂停</h2>'+tag('resume','继续战斗','primary')+tag('help','操作说明')+
 tag('restart',versus?'重开本场':'重试本关')+tag('roster','重选英雄')+tag('home','返回主菜单'));
}
function resume(){
 hideModal();clearInputs();opening.resume();sound.scene('battle');last=performance.now();acc=0;
}
function back(){
 if(modal==='help'){
   hideModal();if(page==='battle')pause();
 }else if(modal==='pause')resume();
 else if(modal==='result')to('stages');
 else if(page==='battle')pause();
 else if(page==='stages')to('roster');
 else if(page!=='home')to('home');
}
function action(a){
 sound.unlock();
 if(a==='sound'){muted=!muted;put('muted',muted?'1':'0');setSound();sound.play('select');return}
 if(a==='full'){
  const req=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  req.catch(()=>toast('当前浏览器不支持全屏'));return;
 }
 if(a.startsWith('hero')){pickHero(+a.slice(4));return}
 if(a.startsWith('player')){active=+a[6];bank=Math.floor(selected[active]/16);sound.play('move');roster();return}
 if(a==='prevPage'||a==='nextPage'||a.startsWith('bank')){
   bank=a.startsWith('bank')?+a[4]:(bank+(a==='prevPage'?3:1))%4;
   sound.play('move');roster();return;
 }
 if(a==='preview'){
   demos.forEach(d=>{d.ult=true;d.reset=true;d.started=performance.now()});
   sound.play('ultimate');return;
 }
 if(/^stage\d$/.test(a)){stage=+a[5];sound.play('move');stageMenu();return}
 sound.play(['close','home','back'].includes(a)?'back':'select');
 switch(a){
 case 'story':case 'versus':
  versus=a==='versus'; active=0;
  if(versus&&selected[1]===selected[0])selected[1]=(selected[0]+1)%heroes.length;
  stage=versus?2:Math.min(5,unlocked);to('roster');break;
 case 'archive':active=0;to('archive');break;
 case 'playHero':versus=false;active=0;stage=Math.min(5,unlocked);to('stages');break;
 case 'pick':to('stages');break;
 case 'help':help();break;
 case 'back':case 'close':back();break;
 case 'skip':skipIntro();break;
 case 'pause':pause();break;
 case 'resume':resume();break;
 case 'roster':active=0;to('roster');break;
 case 'home':to('home');break;
 case 'stages':to('stages');break;
 case 'next':stage++;to('stages');break;
 case 'start':case 'restart':startMatch();break;
 }
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-action]');
 if(btn&&!btn.disabled)action(btn.dataset.action);
});
$$('#home button').forEach((el,i)=>{
 const update=()=>{if(choice!==i){sound.play('move');highlight(i)}};
 el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')update()});
 el.addEventListener('focus',update);
});

// Input is sampled at a fixed 60 Hz. Preserve brief taps between two frames.
const held=new Set(),taps=new Set(),pointers=new Map();
function clearInputs(){
 held.clear();taps.clear();pointers.clear();
 $$('#touch button.down').forEach(b=>b.classList.remove('down'));
}
function gameCode(code){return code.replace(/^Numpad([1-4])$/,'Digit$1')}
function input(p){
 const data={};
 keys[p].forEach((key,i)=>data[names[i]]=held.has(key)||taps.has(key));
 return data;
}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 const code=gameCode(e.code),isEnter=['Enter','NumpadEnter','Space'].includes(code);
 if(e.repeat){if(code.startsWith('Arrow')||isEnter)e.preventDefault();return}
 if(code==='Tab')return;
 sound.unlock();
 if(code==='Escape'||(code==='KeyP'&&page==='battle')){
  e.preventDefault();back();return;
 }
 const focus=document.activeElement;
 if(modal){
  const btns=$$('#overlay button');
  if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(code)){
   const next=['ArrowUp','KeyW'].includes(code)?-1:1;
   btns[(btns.indexOf(focus)+btns.length+next)%btns.length].focus();sound.play('move');
  }else if(isEnter&&!btns.includes(focus))btns[0]?.click();
  return;
 }
 if(isEnter&&focus?.matches('button:focus-visible')&&(focus.closest('#toolbar')||focus===backBtn||focus.closest('#menu')||focus.closest('#hud')))return;
 if(page==='battle'){
  if(isEnter&&phase==='intro'){e.preventDefault();skipIntro();return}
  if(keys.some(k=>k.includes(code))){
    e.preventDefault();held.add(code);taps.add(code);
  }
  return;
 }
 if((page==='roster'||page==='archive')&&['KeyQ','KeyE','PageDown','PageUp'].includes(code)){
   e.preventDefault();
   pickHero((selected[active]+(['KeyQ','PageUp'].includes(code)?48:16))%heroes.length);return;
 }
 const a=keys[0].indexOf(code),b=keys[1].indexOf(code),dir=a>=0?a:b;
 if(dir>=0&&dir<4){
   e.preventDefault();
   if(page==='home'){
    const num=(choice+([0,2].includes(dir)?3:1))%4;
    highlight(num);$$('#home button')[num].focus();sound.play('move');
   }else if(page==='roster'||page==='archive'){
    const p=versus&&page==='roster'&&b!==-1?1:0;
    pickHero((selected[p]+[-1,1,-4,4][dir]+heroes.length)%heroes.length,p);
   }else if(page==='stages'){
    const cols=matchMedia('(max-aspect-ratio:11/10)').matches?2:3;
    const count=versus?6:Math.min(6,unlocked+1);
    let s=(stage+[-1,1,-cols,cols][dir]+6)%6;
    if(s>=count)s=(dir===0||dir===2)?count-1:0;
    stage=s;sound.play('move');stageMenu();
   }
 }else if(isEnter){
  e.preventDefault();
  if(page==='home')$$('#home button')[choice].click();
  else action(page==='roster'?'pick':page==='archive'?'playHero':'start');
 }
});
document.addEventListener('keyup',e=>held.delete(gameCode(e.code)));
window.addEventListener('blur',()=>{clearInputs();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInputs();pause()}});
const touch=$('#touch');
function makePad(p){
 return '<div class="pad pad'+p+'">'+[2,3,0,1,6,7,4,5].map(i=>'<button data-code="'+keys[p][i]+'" aria-label="'+(p+1)+'P '+labels[i]+'">'+['←','→','↑','防','轻','重','技','必'][i]+'</button>').join('')+'</div>';
}
touch.addEventListener('pointerdown',e=>{
 const btn=e.target.closest('button');
 if(!btn||modal)return;
 e.preventDefault();btn.setPointerCapture(e.pointerId);
 const key=btn.dataset.code;pointers.set(e.pointerId,key);held.add(key);taps.add(key);btn.classList.add('down');
});
function touchUp(e){
 const key=pointers.get(e.pointerId);
 if(!key)return;
 pointers.delete(e.pointerId);
 if(![...pointers.values()].includes(key)){
   held.delete(key);touch.querySelector('[data-code="'+key+'"]')?.classList.remove('down');
 }
}
for(const event of ['lostpointercapture','pointerup','pointercancel'])touch.addEventListener(event,touchUp);
touch.addEventListener('contextmenu',e=>e.preventDefault());

let duel,fx,team,score,round,phase,delay,timeLeft,shake,flash,slow,callout,shout,trail,huds,acc=0,last=0;
const announce=$('#announce');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function startMatch(){
 score=[0,0];round=1;
 team=[heroes[selected[0]],heroes[versus?selected[1]:opponent(stage)]];
 to('battle');sound.play('start');
 touch.className=versus?'two':'one';touch.innerHTML=makePad(0)+(versus?makePad(1):'');
 $('#keys').innerHTML=hints.slice(0,versus?2:1).map((row,p)=>'<div><b>'+(p+1)+'P</b>'+
 kb(row[0])+kb(row[1])+' 移动 '+row.slice(2).map((v,i)=>kb(v)+' '+labels[i+2]).join(' ')+'</div>').join('');
 beginRound();
}
function beginRound(){
 clearInputs();duel=new Duel(team[0].id,team[1].id,versus?0:stage+1);
 fx=new BattleFX(team.map(h=>h.color));
 clock=0;timeLeft=60*60;phase='intro';delay=(round===1&&!reduceMotion?194:118);shake=flash=slow=0;
 callout=[0,0];shout=['',''];trail=[1,1];
 last=performance.now();acc=0;
 sound.scene('battle');
 $('#hud').innerHTML=team.map((h,p)=>'<div class="status side'+p+'">'+portrait(h.i)+
 '<div class="meters"><div class="name"><b>'+(p&&!versus?'CPU':(p+1)+'P')+'</b> '+h.name+
 (versus?'<span class="wins">'+[0,1].map(n=>'<s class="'+(score[p]>n?'lit':'')+'"></s>').join('')+'</span>':'')+'</div>'+
 '<div class="health"><div class="lost"></div><div class="life"></div></div>'+
 '<div class="gauge"><div></div></div><div class="skills"><span></span><strong></strong></div></div>'+
 '<div class="combo"></div><div class="move"></div></div>').join('')+
 '<div id="timer">60</div><div class="location">'+(versus?'第 '+round+' 局':'第 '+(stage+1)+' 关')+'　'+stages[stage][0]+'</div>'+
 '<button class="pause-btn" data-action="pause" aria-label="暂停">'+icon('pause')+'</button>';
 huds=$$('.status').map(el=>['.lost','.life','.gauge>div','.skills span','.skills strong','.combo','.move'].map(s=>el.querySelector(s)));
 announce.className='';
 if(delay>118){
   announce.innerHTML='<div class="versus-banner" data-action="skip">'+team.map((h,i)=>'<div class="contestant c'+i+'">'+portrait(h.i)+'<div class="signature"><small>'+h.en+'</small><b>'+h.name+'</b></div></div>').join('')+'<strong>VS</strong><button class="skip-intro" data-action="skip">跳过 '+icon('next')+'</button></div>';
 }else showRound();
 drawBattle();
}
function showRound(){
 announce.className='intro-text';
 announce.innerHTML='<b>'+['ROUND ONE','ROUND TWO','FINAL ROUND'][round-1]+'</b>';
 sound.play('round');opening.speak(round-1,muted);
}
function fightCue(){
 announce.className='intro-text fight-text';announce.innerHTML='<b>FIGHT!</b>';
 sound.play('fight');opening.speak(3,muted);
}
function skipIntro(){
 if(phase!=='intro'||delay<=41)return;
 delay=41;fightCue();
}
function eventFX(e){
 const p=e.owner;
 switch(e.type){
 case 'attack':
  sound.play(e.move);
  if(e.move==='special'||e.move==='ultimate'){
    const ult=e.move==='ultimate';
    if(ult){flash=7;slow=13}
    callout[p]=ult?60:40;shout[p]=ult?team[p].ult:team[p].skill;
  }
  break;
 case 'hit':
  shake=Math.max(shake,e.damage>=12?6:3);
  sound.play(e.damage>=12?'smash':'hit');break;
 case 'jump':case 'land':case 'block':case 'fire':case 'ko':sound.play(e.type);break;
 }
}
function simulate(){
 clock++;
 if(phase==='intro'){
   delay--;
   if(delay===118)showRound();
   if(delay===41)fightCue();
   if(!delay){phase='play';announce.className='';announce.textContent='';taps.clear()}
   return;
 }
 if(shake>0)shake--;
 if(flash>0)flash--;
 if(slow>0){slow--;return}
 callout=callout.map(n=>Math.max(0,n-1));
 if(phase==='end'){
   fx.update(duel,duel.step());
   if(--delay===0)finishRound();
   return;
 }
 const events=duel.step(input(0),input(1));
 taps.clear();
 if(--timeLeft<=0&&duel.winner===null){
  const [a,b]=duel.fighters;
  const diff=a.hp*b.maxHp-b.hp*a.maxHp;
  duel.finish(diff===0?-1:diff>0?0:1);
 }
 events.forEach(eventFX);fx.update(duel,events);
 if(duel.winner!==null){
  phase='end';delay=101;
  if(duel.winner>=0)score[duel.winner]++;
  sound.scene('off');
  shake=9;flash=6;
  announce.innerHTML=(timeLeft===0?'TIME UP':duel.winner===-1?'DRAW':'K.O.')+
   (versus&&duel.winner!==-1?'<small>'+(duel.winner+1)+'P 胜　 '+score.join('  :  ')+'</small>':'');
 }
}
function finishRound(){
 if(versus&&Math.max(...score)<2){if(duel.winner!==-1)round++;beginRound();return}
 const win=duel.winner===0, draw=duel.winner===-1, clear=!versus&&win&&stage===5;
 const star=team[versus?duel.winner:0];
 if(!versus&&win){
   unlocked=Math.max(unlocked,stage+1);put('cleared',unlocked);
 }
 sound.play(versus||win?'win':'lose');
 const title=versus?(duel.winner+1)+'P 获胜':clear?'挑战通关':draw?'平局':win?'关卡胜利':'挑战失败';
 let message=versus?team[0].name+'　'+score.join(' : ')+'　'+team[1].name:
  clear?'白洞的另一边，方舟传回第一声回应。':win?'已解锁　'+stages[stage+1][0]:stages[stage][0]+'　·　'+team[1].name;
 showModal('result','<h2>'+title+'</h2>'+portrait(star.i,'medal')+'<p>'+message+'</p>'+
 (versus||clear||!win?tag('restart',!versus&&!win?'再试一次':'再战一场','primary'):tag('next','下一关 '+icon('next'),'primary'))+
 tag('stages',versus?'更换场地':'选择关卡')+tag('roster','重选英雄')+tag('home','返回主菜单'));
}
function updateHUD(){
 const timer=$('#timer');setText(timer,digits(Math.ceil(timeLeft/60)));
 timer.classList.toggle('warn',timeLeft<=600);
 duel.fighters.forEach((f,p)=>{
  const [lost,life,meter,skill,ult,combo,move]=huds[p];
  const hp=f.hp/f.maxHp;
  trail[p]=Math.max(hp,trail[p]-.004);
  lost.style.width=100*trail[p]+'%';life.style.width=100*hp+'%';
  life.classList.toggle('low',hp<.25);
  meter.style.width=f.energy+'%';meter.classList.toggle('full',f.energy>=100);
  const cpu=p&&!versus;
  setText(skill,(cpu?'':hints[p][6]+' ')+team[p].skill+(f.cd?' '+Math.ceil(f.cd/60)+'s':''));
  skill.classList.toggle('cool',f.cd>0);
  setText(ult,f.energy>=100?(cpu?'必杀就绪':hints[p][7]+' 必杀!'):Math.floor(f.energy)+'%');
  ult.classList.toggle('ready',f.energy>=100);
  setText(combo,f.comboTimer>0&&f.combo>=2?f.combo+' HIT':'');
  setText(move,callout[p]?shout[p]:'');
 });
}
function setText(el,s){if(el.textContent!==s)el.textContent=s}
const stars=Array.from({length:55},()=>[Math.random()*640,Math.random()*290,Math.random()]);
const bg=document.createElement('canvas');bg.width=640;bg.height=360;
let cached=-1;
function backdrop(){
 if(cached!==stage&&stageArt.naturalWidth){
   const w=stageArt.naturalWidth/2,h=stageArt.naturalHeight/3;
   const b=bg.getContext('2d');
   b.drawImage(stageArt,stage%2*w+2,Math.floor(stage/2)*h+4,w-4,h-8,0,0,640,360);
   b.fillStyle='#0a072b25';b.fillRect(0,0,640,360);
   cached=stage;
 }
 ctx.drawImage(bg,0,0);
 ctx.fillStyle=['#ffca71','#94fbff','#ffc7b2','#85edff','#4bffb9','#ffd096'][stage];
 for(let [x,y,v] of stars){
  ctx.globalAlpha=(.48+Math.sin(clock*.035+x)*.45);
  let dy=(y+290-(clock*(v+.25)*.28)%290)%290;
  ctx.fillRect(Math.round(x+Math.sin(clock*.025+y)*7),Math.round(dy),v>.75?2:1,v>.65?2:1);
 }
 ctx.globalAlpha=1;
}
function drawBattle(){
 ctx.save();ctx.imageSmoothingEnabled=false;
 if(shake&&!reduceMotion)ctx.translate(Math.round((Math.random()-.5)*shake),Math.round((Math.random()-.5)*shake));
 backdrop();
 if(slow){ctx.fillStyle='#06002199';ctx.fillRect(0,0,640,360)}
 for(const f of duel.fighters){
  ctx.fillStyle='#06051b99';ctx.beginPath();ctx.ellipse(Math.round(f.x),304,28-(303-f.y)*.10,5,0,0,Math.PI*2);ctx.fill();
 }
 fx.draw(ctx,duel,false);
 duel.fighters.forEach((f,p)=>{
  if(phase==='intro'&&!reduceMotion&&delay>42){
    if(delay>118)return;
    opening.entry(ctx,team[p],f,118-delay);return;
  }
  const x=Math.round(f.x),y=Math.round(f.y);
  ctx.save();ctx.translate(x,y);ctx.scale(f.face,1);
  if(p===1&&team[0]===team[1])ctx.filter='hue-rotate(140deg)';
  drawFighter(ctx,f.id,f.pose,clock,f.progress);ctx.restore();
  if(f.pose==='ko'||f.pose==='win')return;
  ctx.fillStyle=p?'#ff6cb0':'#65efff';
  ctx.fillRect(x-5,y-102,10,2);ctx.fillRect(x-3,y-100,6,2);ctx.fillRect(x-1,y-98,2,2);
 });
 fx.draw(ctx,duel,true);
 if(flash&&!reduceMotion){ctx.fillStyle='rgba(255,245,222,'+flash*.05+')';ctx.fillRect(0,0,640,360)}
 ctx.restore();updateHUD();
}
function frame(t){
 requestAnimationFrame(frame);
 if((page==='roster'||page==='archive')&&!modal)demo(t);
 if(page==='battle'&&!modal){
   acc+=Math.max(0,Math.min(125,t-last));
   while(acc>=1000/60&&!modal){
     acc-=1000/60;simulate();
   }
   drawBattle();
 }
 last=t;
}
requestAnimationFrame(frame);
})();
