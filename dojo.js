// Self-contained practice match. Never mutate a paused match or its inputs.
(() => {
'use strict';
const $=s=>document.querySelector('.dojo '+s);
const arrow=['','↙','↓','↘','←','','→'];
const mirror={1:3,3:1,4:6,6:4};
const buttons={J:4,K:5,L:6};
const asText=(el,value)=>{if(el.textContent!==value)el.textContent=value};
const dirs=(m,p)=>[...m].map(n=>p&&mirror[n]?mirror[n]:+n);
const pick=(zh,en)=>window.I18n.pick(zh,en);
const tr=text=>window.I18n.t(text);
const bounces=n=>n+pick(' 次反弹',n===1?' bounce':' bounces');
const damageText=n=>n+pick(' 伤害',' DMG');
const usesGun=f=>f.gunMode||f.system==='gun'&&!f.rulerMode;
const launcher=(h,ruler)=>(ruler&&FightGuide[h.id].ruler||FightGuide[h.id]).motion;
const launcherHelp=m=>tr(m.desc)+pick('。命中后立刻跳起，空中依次轻击、重击，再接必杀。换边时左右反向。',
  '. Jump on hit. Chain Light, Heavy and Super. Mirror inputs if you switch sides.');
const loadoutName=ruler=>ruler?pick('长钢尺','Steel Ruler'):pick('手枪','Pistol');
function weaponGuide(h,r,kb,tag){
  const {power,system}=FightGuide[h.id];
  const panel=(kind,title,subtitle,summary,body)=>'<div class="air-notes weapon-notes '+kind+'-notes" hidden>'+
    '<div class="air-title"><strong>'+title+'</strong><span>'+subtitle+'</span></div>'+
    '<div class="air-short">'+summary+'</div>'+body+'</div>';
  if(system==='blade'||h.id==='sample'){
    const great=h.id==='x',ruler=h.id==='sample';
    const title=great?pick('星陨巨剑','Starfall Greatsword'):ruler?pick('长钢尺','Steel Ruler'):tr('弹反');
    const role=great?pick('练破盾','Guard break'):ruler?pick('天降钢尺','Ruler Drop'):pick('时机练习','Timing');
    const summary=great?
      kb(r[4])+pick(' 突刺　',' thrust　')+kb(r[5])+pick(' 劈砍　',' cleave　')+kb(r[9])+pick(' 切枪',' swap'):
      ruler?kb(r[9])+pick(' 手枪 / 长钢尺　',' pistol / ruler　')+kb(r[8])+pick(' 换弹 / 弹反',' reload / parry'):
      kb(r[8])+pick(' 迎击　',' parry　')+kb(r[5])+pick(' 追打',' follow up');
    const details=great?pick('巨剑出招慢、距离远，无法被弹反。攻击举盾的对手有 75% 概率破盾并使其眩晕 0.5 秒。',
      'Slow, long-reaching sword strikes cannot be parried. Against a guarding foe, they have a 75% chance to break guard and stun for 0.5s.'):
      ruler?pick('枪和尺每命中三招，天降钢尺会砸向地面标记处。试试连按三次轻击。',
      'Land three pistol or ruler attacks to trigger Ruler Drop at the marked spot. Try three Light attacks.'):
      pick('对手会反复出招。看准时机，在攻击到达前按键。可以开半速练习。',
      'Your foe attacks repeatedly. Parry just before impact. Try half speed to learn the timing.');
    return panel('parry',title,role,summary,'<p>'+details+'</p><p>'+
      (ruler?pick('先切到钢尺。','Equip the ruler first. '):'')+
      pick('按 '+kb(r[8])+' 弹反成功时，对手眩晕 0.5 秒，投掷物原路返回。',
        'Press '+kb(r[8])+' to parry. A successful parry stuns for 0.5s and sends shots back along their path.')+
      '</p><div class="air-commands">'+tag('doMelee',pick('近身弹反','Melee parry'))+
      tag('doReflect',pick('反射子弹','Reflect shots'))+'</div>');
  }
  if(h.id==='jiahui')return panel('power',pick('圆盘切换','Disc Shift'),pick('切回等待 20 秒','20s remount delay'),
    pick('按 '+kb(r[8])+' 离盘或登盘。','Press '+kb(r[8])+' to dismount or mount.'),'<p>'+tr(FightGuide.jiahui.tip)+'</p>');
  if(power)return panel('power',tr(power.name),power.cd/60+pick(' 秒冷却','s cooldown'),
    pick('按 '+kb(r[8])+' 或点「异能」施放','Press '+kb(r[8])+' or tap Psyche.'),
    '<p>'+tr(power.desc)+(h.id==='seer'?pick(' 守望之书不消耗星轨。',' Book of Vigil preserves your Stars.'):pick(' 此招不消耗星轨。星轨会自动积蓄，按 '+kb(r[6])+' 施展'+h.skill+'时一同释放。',
      ' This costs no Stars. Stars build over time. Press '+kb(r[6])+' to release them with '+tr(h.skill)+'.'))+'</p>'+
    '<p>'+pick('可以先施放异能，再接普通技能或必杀。再次选择「练异能」重置冷却。',
      'Follow Psyche with a Skill or Super. Select Psyche Drill again to reset the cooldown.')+'</p>');
  if(h.id==='nikolaos')return panel('power',pick('膝巨','Knee Strike'),pick('近身重击','Melee Heavy'),
    pick('在地面按 '+kb(r[5])+' 膝顶，按 '+kb(r[4])+' 追打。',
      'On the ground, press '+kb(r[5])+' to knee your foe, then '+kb(r[4])+' to follow up.'),
    '<p>'+pick('膝击不耗弹。要在远处开火，跳起按重击使出三连射，或按 '+kb(r[6])+' 点射。按 '+kb(r[8])+' 装填弹匣。',
      'Knees cost no ammo. At range, jump and press Heavy for three shots, or press '+kb(r[6])+' for a burst. Press '+kb(r[8])+' to reload.')+'</p>');
  if(system==='bow')return panel('bow',pick('反弹射击','Bank Shots'),tr('废弃方舟'),
    pick('在起点拉满弓，试试这两个角度。','Draw fully at the starting position. Try these angles.'),
    '<div class="air-rows"><div class="air-step"><b>01</b><span>'+pick('空中反射板','Top mirror')+'</span>'+kb('+30°')+'</div>'+
    '<div class="air-step"><b>02</b><span>'+pick('上方＋侧面反射板','Top + side mirrors')+'</span>'+kb('+25.5°')+'</div></div>'+
    '<p>'+pick('按住 L 或「拉弓」上下调角，松手发箭。菱形标记是反弹点。杰西卡的箭弹射一次减伤 25%，两次减伤 45%。再选「练瞄准」可复位。',
      'Hold Draw and drag up or down to aim. Release to shoot. Diamonds mark bounces. Jessica loses 25% on one bounce or 45% on two. Select Aim Drill again to reset.')+'</p>');
  if(h.id==='leo')return panel('trap',pick('硫磺陷阱','Sulfur Trap'),pick('被动 · 长谈','Long Talk · Passive'),
    pick('这次练习中，里奥以较低生命值开局。','Leo starts this drill with less HP.'),
    '<p>'+pick('按 '+kb(r[6])+' 连射命中后，按住 '+kb(r[5])+' 蓄力过半，松手头槌埋雷。对手踩雷后若生命仍高于里奥，2 秒内无法攻击。',
      'Hit with '+kb(r[6])+', then charge '+kb(r[5])+' beyond halfway. Land the headbutt to plant a mine. If the foe still has more HP, they cannot attack for 2s.')+'</p>');
  return '';
}
class Dojo {
 static template({h,p,hints:r,kb,tag,pad,ruler=false}){
  const {system}=FightGuide[h.id],m=launcher(h,ruler);
  const drills={x:pick('练巨剑','Greatsword'),sample:pick('练钢尺','Ruler Drill'),leo:pick('练陷阱','Trap'),nikolaos:pick('练膝巨','Knee'),
    blade:pick('弹反','Parry'),fist:pick('闪步','Dodge'),gun:pick('换弹','Reload'),
    bow:pick('练瞄准','Aim Drill'),orbit:pick('练异能','Psyche Drill')};
  const weapon=drills[h.id]||drills[system];
  const press=r[buttons[m.key]];
  const shortcut=dirs(m.short,p).map(n=>({4:r[0],2:r[3],6:r[1]})[n]).concat(press);
  const moves=dirs(m.dirs,p).map(n=>arrow[n]).join(' ')+' + '+press;
  const steps=[[pick('挑空','Launch'),moves],[pick('起跳','Jump'),r[2]],[pick('空中轻击','Air Light'),r[4]],
    [pick('空中重击','Air Heavy'),r[5]],[pick('满能量必杀','Full meter Super'),r[7]]];
  const rows=steps.map(([name,code],i)=>'<div class="air-step"><b>0'+(i+1)+'</b><span>'+name+'</span>'+kb(code)+'</div>').join('');
  return '<div class="dojo-body" style="--accent:'+h.color+'">'+
   '<header class="coach-head"><h2>'+tr(h.name)+'</h2>'+
   (h.id==='sample'?tag('doLoadout',kb(r[9])+' <span>'+tr(ruler?'切枪':'切尺')+'</span>','lab-swap'):'')+
   tag('guide'+p,pick('地面连招','Ground combos'))+'</header>'+
   '<div class="air-layout"><div class="air-mat"><canvas width="640" height="360"></canvas>'+
   '<div class="air-status"><span></span><b></b></div><div class="air-commands">'+
   tag('doReplay',pick('看演示','Demo'))+tag('doTry',pick('自己试','Try'))+tag('doSlow',pick('半速','0.5×'))+
   (weapon?tag('doWeapon',weapon):'')+'</div></div>'+
   '<div class="air-notes"><div class="air-title"><strong>'+tr(m.name)+'</strong><span>'+(p?pick('2P 朝左','2P faces left'):pick('1P 朝右','1P faces right'))+'</span></div>'+
   '<div class="air-short">'+pick('简化输入　','Shortcut　')+shortcut.map(kb).join(' › ')+'</div>'+
   '<div class="air-rows">'+rows+'</div><p>'+launcherHelp(m)+'</p></div>'+weaponGuide(h,r,kb,tag)+'</div>'+
   '<div class="drill-pad">'+pad+'</div><div class="drill-foot">'+tag('close',pick('返回','Back'),'primary')+'</div></div>';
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
  else if(a==='doLoadout'){
    this.ruler=!this.ruler;
    this.reset(this.mode,this.drill);
  }
  else {
    if(a==='doTry')this.slow=false;
    if(a==='doReplay')this.slow=true;
    this.reset(a==='doTry'?'manual':a==='doReplay'?'demo':'weapon',a);
  }
  this.modeButtons();
 }
 modeButtons(){
  const weaponNotes=$('.weapon-notes');
  if(weaponNotes) {
   weaponNotes.hidden=this.mode!=='weapon';
   $('.air-notes').hidden=!weaponNotes.hidden;
  }
  for(const [action,on] of Object.entries({doReplay:this.mode==='demo',doTry:this.mode==='manual',doWeapon:this.mode==='weapon',
    doMelee:this.drill==='doMelee',doReflect:this.drill==='doReflect',doSlow:this.slow})){
   const b=$('[data-action='+action+']');if(b)b.classList.toggle('active',on);
  }
 }
 reset(mode,drill='doWeapon'){
  sound.hush();
  this.mode=mode;this.t=0;this.last=performance.now();this.acc=0;this.hits=this.step=0;
  this.shot=null;this.lastTap=0;this.lastInfo='';this.history=[];this.prev={};
  const h=this.h,p=this.p;
  const {system,power}=FightGuide[h.id];
  if(drill==='doWeapon'&&system==='blade'&&h.id!=='x')drill='doReflect';
  this.drill=mode==='weapon'?drill:'';
  this.attackClock=this.noticeUntil=0;
  this.parryDrill=this.drill==='doMelee'||this.drill==='doReflect';
  const shooting=this.drill==='doReflect'||mode==='weapon'&&system==='fist';
  const other=window.endlessCast[shooting?3:h.i===0?(this.parryDrill?5:8):0];
  this.team=p?[other,h]:[h,other];
  this.d=new Duel(...this.team.map(a=>a.id),0,mode==='weapon'?0:-1);
  const drillGap=system==='bow'?400:({x:90,sample:56,leo:62,nikolaos:44,tony:70})[h.id]||192;
  const gap=shooting?270:mode==='weapon'&&this.drill!=='doMelee'?drillGap:44;
  this.d.fighters[0].x=320-gap/2;this.d.fighters[1].x=320+gap/2;
  this.a=this.d.fighters[p];this.b=this.d.fighters[1-p];this.a.energy=100;
  if(h.id==='sample')this.a.rulerMode=!!this.ruler;
  if(mode==='weapon'&&h.id==='leo')this.a.hp=this.b.hp-65;
  if(mode==='weapon'&&h.id==='tony')this.a.hp-=15;
  this.fx=new BattleFX(this.team.map(a=>a.color));
  this.steps.forEach(s=>s.classList.remove('done','current'));
  this.modeButtons();
  this.lastDir=5;
  const r=this.hints;
  const reload=r[8]+pick(' 换弹',' reload');
  const instructions={
   blade:r[8]+pick(' 迎弹反射',' reflect shots'),
   fist:r[8]+pick(' 前闪，按住后方向可后闪',' advance, hold back to retreat'),
   jiahui:r[8]+pick(' 离盘，20 秒后可登盘',' dismount, remount after 20s'),
   gun:r[5]+pick(' 蓄力射击',' charge shot')+' · '+reload,
   bow:pick('按住 '+r[6]+'，'+r[2]+' / '+r[3]+' 瞄准反射板，松开发箭',
     'Hold '+r[6]+', aim with '+r[2]+'/'+r[3]+', release to fire'),
   orbit:power?r[8]+' '+tr(power.name)+' · '+r[6]+' '+tr(h.skill):'',
   x:r[4]+pick(' 突刺 · ',' thrust · ')+r[5]+pick(' 劈砍',' cleave'),
   sample:r[9]+pick(' 切换武器',' swap weapon'),
   nikolaos:r[5]+pick(' 膝巨 · ',' knee · ')+r[6]+pick(' 点射 · ',' burst · ')+reload,
   leo:r[6]+pick(' 连射 · ',' burst · ')+r[5]+pick(' 半蓄头槌 · ',' headbutt · ')+reload
  };
  this.weaponHelp=instructions[h.id]||instructions[system];
  this.drawHelp=
    r[2]+'/'+r[3]+pick(' 瞄准 · ',' aim · ')+r[8]+pick(' 收弓 · 松手射击',' cancel · Release to fire');
  this.chargeHelp=pick('蓄满 0.7 秒 +75% · ','Hold 0.7s for +75% · ')+r[3]+pick(' 取消',' cancel');
 }
 // Use ordinary combat inputs so a drill has the same timing and hit rules as a match.
 practiceTarget(){
  const {a,b}=this;
  if(this.parryDrill&&usesGun(a)){this.attackClock=0;return {}}
  if(this.drill==='doReflect'||a.system==='fist')return {heavy:this.attackClock++%108===43};
  const distance=Math.abs(a.x-b.x),toward=b.x>a.x?'left':'right';
  if(this.drill==='doMelee'){
    if(distance>48&&!b.charging){this.attackClock=0;return {[toward]:true}}
    const frame=this.attackClock++%108;
    return {heavy:frame>=24&&frame<48};
  }
  if(a.id==='x')return distance>94?{[toward]:true}:{guard:true};
  if(a.id==='sample'&&distance>60)return {[toward]:true};
  return {};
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
  if(this.mode==='weapon')foe=this.practiceTarget();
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
        this.shot={h:e.variant==='detectives'?{...this.h,ult:tr('贝克街还魂')}:this.h,p:this.p,t:0};
        if(e.airSuper)this.step=5;
      }
      if(e.type==='parry'){
        this.notice=(e.reflected?pick('原路返回','Reflected'):pick('弹反成功','Parried'))+pick(' · 眩晕 0.5 秒',' · 0.5s stun');
        this.noticeUntil=this.t+58;
      }
      if(e.type==='slip')this.lastInfo=pick('闪步突进','Dodged');
      if(e.type==='switch'){
        if(this.h.id==='sample')this.ruler=this.a.rulerMode;
        this.lastInfo=this.h.id==='sample'?loadoutName(this.ruler):e.gunMode?pick('手枪','Pistol'):pick('星陨巨剑','Starfall Greatsword');
      }
      if(e.type==='ruler'){
        this.notice=pick('天降钢尺','Ruler Drop');
        this.noticeUntil=this.t+60;
      }
      if(e.type==='hit'&&e.guardBreak){
        this.notice=pick('破盾','Guard break')+(e.dazed?pick(' · 眩晕',' · Stunned'):'');
        this.noticeUntil=this.t+48;
      }
      if(e.type==='reload')this.lastInfo=tr('装填中');
      if(this.mode==='weapon'){
        if(e.type==='fire'&&e.kind==='arrow')this.lastInfo='';
        if(e.type==='bounce')this.lastInfo=bounces(e.count);
        if(e.type==='block')this.lastInfo=pick('已格挡','Blocked');
        if(e.type==='hit')this.lastInfo=(e.bounces?bounces(e.bounces)+' · ':'')+damageText(e.damage);
      }
    }
    if(e.type==='hit'&&e.owner!==this.p)this.lastInfo=pick('受击','Hit taken');
    sound.battleEvent(e,this.d.fighters[e.owner]);
  }
  this.fx.update(this.d,events);this.t++;
  if(this.d.winner!==null||auto&&this.t>179||this.mode==='manual'&&this.lastTap&&this.t-this.lastTap>135){
    this.reset(this.mode,this.drill);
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
 drillHint(){
  const {a,b,hints:r}=this;
  if(this.parryDrill){
    if(usesGun(a))return r[9]+' '+tr(a.id==='sample'?'切尺':'切剑')+pick(' 后弹反',' to enable parry');
    const windup=b.action?.def.hits[0]?b.action.def.hits[0].start-b.action.time:-1;
    const ready=this.drill==='doReflect'?
      this.d.projectiles.some(p=>p.owner!==this.p&&(a.x-p.x)*p.vx>0&&Math.abs(a.x-p.x)<118):
      b.action?.name==='heavy'&&windup>=0&&windup<=6;
    if(ready&&!a.parry&&!a.parryCD)return r[8]+pick(' 现在弹反！',' Parry now!');
    return r[8]+(this.drill==='doReflect'?pick(' 反射子弹',' reflect shots'):pick(' 近身弹反',' melee parry'));
  }
  if(a.id==='x'&&a.gunMode)return r[9]+' '+tr('切剑')+' · '+r[8]+' '+tr('换弹');
  if(a.id==='sample')return loadoutName(a.rulerMode)+' · '+r[9]+' '+tr(a.rulerMode?'切枪':'切尺');
  return this.weaponHelp;
 }
 drillStatus(){
  const {a,b}=this;
  if(b.silence)return pick('感化 · 禁攻','Pacified');
  if(b.lLock)return pick('L 封锁 ','L locked ')+Math.ceil(b.lLock/60)+'s';
  if(b.bind)return pick('束缚','Bound');
  if(b.disarm)return pick('普攻封锁','J/K locked');
  if(b.mute)return pick('禁言','Silenced');
  if(a.id==='sample'&&!this.parryDrill)return pick('油彩 ','Paint ')+a.paint+'/3';
  if(b.frozen)return pick('冰冻','Frozen');
  if(b.burn)return pick('燃烧','Burning');
  if(b.poison)return pick('毒 × ','Poison × ')+b.poisonStacks;
  if(b.daze)return pick('眩晕','Stunned');
  if(a.powerCD)return pick('异能冷却 ','Psyche ')+Math.ceil(a.powerCD/60)+'s';
  if(a.reload&&usesGun(a))return tr('装填中');
  if(usesGun(a))return tr('弹药')+' '+a.ammo+'/'+a.mag;
  return this.lastInfo;
 }
 updateLoadout(){
  const ruler=this.a.rulerMode;
  if(this.shownRuler===ruler)return;
  this.shownRuler=ruler;
  const m=launcher(this.h,ruler);
  asText($('.air-notes .air-title strong'),tr(m.name));
  asText($('.air-notes p'),launcherHelp(m));
  const button=$('[data-action=doLoadout]');
  asText(button.querySelector('span'),tr(ruler?'切枪':'切尺'));
  button.title=button.ariaLabel=pick('切换练习武器 · ','Switch practice weapon · ')+loadoutName(!ruler);
 }
 draw(){
  const c=this.c,t=this.t,A=this.stageArt;
  c.fillStyle='#100e29';c.fillRect(0,0,640,360);
  if(A.naturalWidth)c.drawImage(A,0,0,A.naturalWidth/2,A.naturalHeight/3,0,0,640,360);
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
  const message=a.lassoTime?pick('连按 ','Tap ')+this.hints[6]+' ×'+(3-a.lassoTaps)+' · '+(Math.ceil(a.lassoTime/6)/10).toFixed(1)+'s':
    a.phiOrbs?pick('环绕金星 ','Orbiting stars ')+a.phiOrbs+'/5':
    a.wheelTime?pick('霸体 减伤60% ','Armor −60% ')+(Math.ceil(a.wheelTime/6)/10).toFixed(1)+'s':
    a.charging?(a.drawing?this.drawHelp:this.chargeHelp):weapon?this.drillHint():this.step===5?(this.shot?pick('接入必杀','Super follow-up'):pick('空追必杀成功','Air Super landed')):
    demo?pick('演示中 · 可直接按键','Demo · Press a key to play'):this.history.length?this.history.join(' '):pick('满能量 · 按方向起手','Full meter · Enter a direction');
  const damage=b.maxHp-b.hp;
  const stats=a.charging?(a.drawing?Math.round(-a.aim*1800/Math.PI)/10+'° · ':'')+tr('蓄力')+' '+Math.round(a.charge*100)+'%':
    weapon&&t<this.noticeUntil?this.notice:weapon?this.drillStatus():
    damage?this.hits+' HIT　'+damageText(damage):'';
  asText($('.air-status span'),message);asText($('.air-status b'),stats);
  window.updateInteractPad?.(this.d,this.p);
  window.updateWeaponPad?.(this.d,this.p);
  if(this.h.id==='sample')this.updateLoadout();
  this.steps.forEach((el,i)=>{
    el.classList.toggle('current',!weapon&&i===this.step);
    el.classList.toggle('done',!weapon&&i<this.step);
  });
 }
}
window.Dojo=Dojo;
})();
