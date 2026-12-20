// Self-contained practice match. Never mutate a paused match or its inputs.
(() => {
'use strict';
const $=s=>document.querySelector('.dojo '+s);
const arrow=['','↙','↓','↘','←','','→'];
const mirror={1:3,3:1,4:6,6:4};
const buttons={J:4,K:5,L:6};
const asText=(el,value)=>{if(el.textContent!==value)el.textContent=value};
const dirs=(m,p)=>[...m].map(n=>p&&mirror[n]?mirror[n]:+n);
const weight={blade:'弹反',fist:'闪步',gun:'换弹',bow:'练瞄准',orbit:'练异能'};
class Dojo {
 static template({h,p,hints:r,kb,tag,pad}){
  const {motion:m,system,power}=FightGuide[h.id];
  const weapon=h.id==='x'?'弹反 / 切换':h.id==='leo'?'练陷阱':h.id==='nikolaos'?'练膝巨':weight[system];
  const press=r[buttons[m.key]];
  const shortcut=dirs(m.short,p).map(n=>({4:r[0],2:r[3],6:r[1]})[n]).concat(press);
  const moves=dirs(m.dirs,p).map(n=>arrow[n]).join(' ')+' + '+press;
  const steps=[['挑空',moves],['起跳',r[2]],['空中轻击',r[4]],['空中重击',r[5]],['满能量必杀',r[7]]];
  const rows=steps.map(([name,code],i)=>'<div class="air-step"><b>0'+(i+1)+'</b><span>'+name+'</span>'+kb(code)+'</div>').join('');
  const weaponNotes=power?'<div class="air-notes power-notes" hidden>'+
   '<div class="air-title"><strong>'+power.name+'</strong><span>'+power.cd/60+' 秒冷却</span></div>'+
   '<div class="air-short">按 '+kb(r[8])+' 或点「异能」施放</div>'+
   '<p>'+power.desc+' 此招不消耗星轨。星轨会自动积蓄，按 '+kb(r[6])+' 施展'+h.skill+'时一同释放。</p>'+
   '<p>可以先施放异能，再接普通技能或必杀。再次选择「练异能」重置冷却。</p></div>':
   h.id==='nikolaos'?'<div class="air-notes power-notes" hidden>'+
   '<div class="air-title"><strong>膝巨</strong><span>近身重击</span></div>'+
   '<div class="air-short">在地面按 '+kb(r[5])+' 膝顶，按 '+kb(r[4])+' 追打。</div>'+
   '<p>膝击不耗弹。要在远处开火，跳起按重击使出三连射，或按 '+kb(r[6])+' 点射。按 '+kb(r[8])+' 装填弹匣。</p></div>':
   system==='bow'?'<div class="air-notes bow-notes" hidden>'+
   '<div class="air-title"><strong>反弹射击</strong><span>废弃方舟</span></div>'+
   '<div class="air-short">在起点拉满弓，试试这两个角度。</div>'+
   '<div class="air-rows"><div class="air-step"><b>01</b><span>空中反射板</span>'+kb('+30°')+'</div>'+
   '<div class="air-step"><b>02</b><span>上方＋侧面反射板</span>'+kb('+25.5°')+'</div></div>'+
   '<p>手机按住重击上下滑动，松手发箭。菱形标记是反弹点。箭飞得越远，伤害越高。再选「练瞄准」可复位。</p></div>':
   h.id==='leo'?'<div class="air-notes trap-notes" hidden>'+
   '<div class="air-title"><strong>硫磺陷阱</strong><span>被动 · 长谈</span></div>'+
   '<div class="air-short">这次练习中，里奥以较低生命值开局。</div>'+
   '<p>在起点按 '+kb(r[6])+' 放置陷阱。对手踩中后若生命值仍高于里奥，会被感化，2 秒内无法攻击。再选「练陷阱」重置，试试先开枪压低对手的生命值。</p></div>':'';
  return '<div class="dojo-body" style="--accent:'+h.color+'">'+
   '<header class="coach-head"><h2>'+h.name+'</h2>'+tag('guide'+p,'地面连招')+'</header>'+
   '<div class="air-layout"><div class="air-mat"><canvas width="640" height="360"></canvas>'+
   '<div class="air-status"><span></span><b></b></div><div class="air-commands">'+
   tag('doReplay','看演示')+tag('doTry','自己试')+tag('doSlow','半速')+
   (weapon?tag('doWeapon',weapon):'')+'</div></div>'+
   '<div class="air-notes"><div class="air-title"><strong>'+m.name+'</strong><span>'+(p?'2P 朝左':'1P 朝右')+'</span></div>'+
   '<div class="air-short">简化输入　'+shortcut.map(kb).join(' › ')+'</div>'+
   '<div class="air-rows">'+rows+'</div><p>'+m.desc+'。命中后立刻跳起，空中依次轻击、重击，再接必杀。换边时左右反向。</p></div>'+weaponNotes+'</div>'+
   '<div class="drill-pad">'+pad+'</div><div class="drill-foot">'+tag('close','返回','primary')+'</div></div>';
 }
 constructor(options){
  Object.assign(this,options);
  this.c=$('canvas').getContext('2d');
  this.c.imageSmoothingEnabled=false;
  this.steps=Array.from($('.air-rows').children);
  this.moves=window.motionDemo(this.h.id);
  this.slow=true;
  this.reset('demo');
 }
 command(a){
  if(a==='doSlow')this.slow=!this.slow;
  else {
    if(a==='doTry')this.slow=false;
    if(a==='doReplay')this.slow=true;
    this.reset(a==='doWeapon'?'weapon':a==='doTry'?'manual':'demo');
  }
  this.modeButtons();
 }
 modeButtons(){
  const weaponNotes=$(this.h.id==='leo'?'.trap-notes':this.h.id==='nikolaos'||FightGuide[this.h.id].power?'.power-notes':'.bow-notes');
  if(weaponNotes) {
   weaponNotes.hidden=this.mode!=='weapon';
   $('.air-notes').hidden=!weaponNotes.hidden;
  }
  for(const [action,on] of Object.entries({doReplay:this.mode==='demo',doTry:this.mode==='manual',doWeapon:this.mode==='weapon',doSlow:this.slow})){
   const b=$('[data-action='+action+']');if(b)b.classList.toggle('active',on);
  }
 }
 reset(mode){
  sound.hush();
  this.mode=mode;this.t=0;this.last=performance.now();this.acc=0;this.hits=this.step=0;
  this.shot=null;this.lastTap=0;this.lastInfo='';this.history=[];this.prev={};
  const h=this.h,p=this.p;
  const ranged=['gun','bow','orbit'].includes(FightGuide[h.id].system);
  this.incoming=mode==='weapon'&&!ranged;
  const other=window.endlessCast[this.incoming?3:h.i===0?8:0];
  this.team=p?[other,h]:[h,other];
  this.d=new Duel(...this.team.map(a=>a.id),0,mode==='weapon'?0:-1);
  const drillGap=FightGuide[h.id].system==='bow'?400:h.id==='leo'?91:h.id==='nikolaos'?44:h.id==='tony'?70:192;
  const gap=this.incoming?270:mode==='weapon'?drillGap:44;
  this.d.fighters[0].x=320-gap/2;this.d.fighters[1].x=320+gap/2;
  this.a=this.d.fighters[p];this.b=this.d.fighters[1-p];this.a.energy=100;
  if(mode==='weapon'&&h.id==='leo')this.a.hp=this.b.hp-24;
  if(mode==='weapon'&&h.id==='tony')this.a.hp-=15;
  this.fx=new BattleFX(this.team.map(a=>a.color));
  this.steps.forEach(s=>s.classList.remove('done','current'));
  this.modeButtons();
  this.lastDir=5;
  const r=this.hints;
  const instructions={blade:r[8]+' 迎弹反射',fist:r[8]+' 闪身近敌',gun:r[5]+' 开火 · '+r[8]+' 换弹',
   bow:'按住 '+r[5]+'，'+r[2]+' / '+r[3]+' 瞄准反射板，松开发箭',
   orbit:r[8]+' '+(FightGuide[h.id].power?.name||'异能')+' · '+r[6]+' '+h.skill};
  this.weaponHelp=h.id==='x'?r[9]+' 切换 · '+r[8]+' 弹反或换弹':
   h.id==='nikolaos'?r[5]+' 膝巨 · '+r[6]+' 点射 · '+r[8]+' 换弹':
   h.id==='leo'?r[6]+' 布陷阱 · '+r[5]+' 射击 · '+r[8]+' 换弹':instructions[FightGuide[h.id].system];
 }
 tick(raw){
  if(this.shot){
    const s=this.shot;
    if(++s.t===SuperArts.cue)sound.phrase(this.h,SuperArts.lines[this.h.id],true);
    if(s.t>=SuperArts.lengthFor(s.h))this.shot=null;
    return;
  }
  let pad=raw,foe={};
  const auto=this.mode==='demo';
  if(auto){
    pad=this.moves.get(this.t-12)||{};
    if(this.p)pad={...pad,left:pad.right,right:pad.left};
  }
  if(this.incoming&&this.t%108===43)foe.heavy=true;
  const dir=(pad.guard||pad.down?2:5)+Number(!!pad.right)-Number(!!pad.left);
  if(this.lastDir!==dir&&dir!==5)this.history.push(arrow[dir]);
  this.lastDir=dir;
  for(const [i,k] of ['jump','light','heavy','special','ultimate','parry','switchWeapon','aim','interact'].entries()){
   if(pad[k]&&!this.prev[k])this.history.push(this.hints[i?i+3:2]);
  }
  if(this.history.length>9)this.history=this.history.slice(-9);
  if(Object.values(pad).some(Boolean))this.lastTap=this.t+1;
  this.prev=pad;
  const events=this.p?this.d.step(foe,pad):this.d.step(pad,foe);
  for(const e of events){
    if(e.owner===this.p){
      if(e.type==='hit'){
        this.hits=Math.max(this.hits,e.combo);
        if(e.motion)this.step=1;
        if(e.air)this.step=e.route==='AJ'?3:4;
        if(e.finisher&&e.airSuper)this.step=5;
      }
      if(e.chase)this.step=2;
      if(e.type==='attack'&&e.move==='ultimate'){
        this.shot={h:this.h,p:this.p,t:0};
        if(e.airSuper)this.step=5;
      }
      if(e.type==='parry')this.lastInfo=e.kind?'反射成功':'弹反成功';
      if(e.type==='slip')this.lastInfo='闪步突进';
      if(e.type==='switch')this.lastInfo=e.gunMode?'手枪 · 轻单发 / 重霰弹':'空间刃';
      if(e.type==='reload')this.lastInfo='装填中';
      if(this.mode==='weapon'){
        if(e.type==='fire'&&e.kind==='arrow')this.lastInfo='';
        if(e.type==='bounce')this.lastInfo=e.count+' 次反弹';
        if(e.type==='hit')this.lastInfo=(e.bounces?e.bounces+' 次反弹 · ':'')+e.damage+' 伤害';
      }
    }
    if(e.type==='hit'&&e.owner!==this.p)this.lastInfo='受击';
    sound.battleEvent(e,this.d.fighters[e.owner]);
  }
  this.fx.update(this.d,events);this.t++;
  if(this.d.winner!==null||auto&&this.t>179||this.mode==='manual'&&this.lastTap&&this.t-this.lastTap>135){
    this.reset(this.mode);
  }
 }
 frame(t,input,taps){
  let raw=input(this.p);
  const down=Object.values(raw).some(Boolean);
  if(this.mode==='demo'&&down){this.slow=false;this.reset('manual')}
  this.acc+=Math.max(0,Math.min(120,t-this.last))*.06*(this.slow&&!this.shot?0.5:1);
  this.last=t;
  while(this.acc>=1){
   this.acc-=1;this.tick(raw);
   if(taps.size){taps.clear();raw=input(this.p)}
  }
  this.draw();
 }
 draw(){
  const c=this.c,t=this.t,A=this.stageArt;
  c.fillStyle='#100e29';c.fillRect(0,0,640,360);
  if(A.naturalWidth)c.drawImage(A,2,3,A.naturalWidth/2-4,A.naturalHeight/3-6,0,0,640,360);
  c.fillStyle='#0f092e66';c.fillRect(0,0,640,360);
  const {a,b}=this;
  const k=this.mode==='weapon'||this.shot||a.pose==='ultimate'||this.step===5?1:
    Math.min(1.52,540/(Math.abs(a.x-b.x)+140),302/(303-Math.min(a.y,b.y)+103));
  c.save();
  const mid=Math.max(320/k,Math.min(640-320/k,(a.x+b.x)/2));
  c.translate(Math.round(320-k*mid),Math.round(303-303*k));c.scale(k,k);
  c.fillStyle='#06041c9c';
  for(const f of [a,b]){c.beginPath();c.ellipse(Math.round(f.x),304,26,4,0,0,Math.PI*2);c.fill()}
  this.fx.draw(c,this.d,false);
  for(const f of b.carry?[a,b]:[b,a]){
   c.save();c.translate(Math.round(f.x),Math.round(f.y));c.scale(f.face,1);
   drawFighter(c,f.id,f.pose,t,f.progress,f);c.restore();
  }
  this.fx.draw(c,this.d,true);c.restore();
  if(this.shot)SuperArts.draw(c,this.shot,this.reduceMotion);
  const demo=this.mode==='demo',weapon=this.mode==='weapon';
  const message=weapon?this.weaponHelp:this.step===5?(this.shot?'接入必杀':'空追必杀成功'):demo?'演示中 · 可直接按键':this.history.length?this.history.join(' '):'满能量 · 按方向起手';
  const damage=b.maxHp-b.hp;
  const stats=weapon?(b.silence?'感化 · 禁攻':b.bind?'束缚':b.mute?'禁言':b.daze?'眩晕':
    a.powerCD?'异能冷却 '+Math.ceil(a.powerCD/60)+'s':a.reload?'装填中':a.gunMode||a.system==='gun'?'弹药 '+a.ammo+'/'+a.mag:this.lastInfo):
    damage?this.hits+' HIT　'+damage+' 伤害':'';
  asText($('.air-status span'),message);asText($('.air-status b'),stats);
  window.updateInteractPad?.(this.d,this.p);
  this.steps.forEach((el,i)=>{
    el.classList.toggle('current',!weapon&&i===this.step);
    el.classList.toggle('done',!weapon&&i<this.step);
  });
  const special=$('.drill-pad .t8');
  if(special&&this.h.id==='x'){
   asText(special,a.gunMode?'换弹':'弹反');asText($('.drill-pad .t9'),a.gunMode?'切剑':'切枪');
  }
 }
}
window.Dojo=Dojo;
})();
