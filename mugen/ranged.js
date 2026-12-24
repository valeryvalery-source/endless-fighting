// A volley owns a single reward token. A piercing arrow, a multi-shot or a
// shotgun blast can hit many enemies without rolling the same trigger again.
(() => {
'use strict';
const pick=(zh,en)=>window.I18n?.en?en:zh;
const amber='#ffcc5d',mint='#81ffb7',sky='#82eaff',scarlet='#ff7b62';
const eye=m=>m.y-(m.boss?40:26);
const distance=(m,x,y,z)=>Math.hypot(m.x-x,eye(m)-y,(m.z||0)-(z||0));
const nearest=(g,x,y,r,allow=()=>true,z)=>g.mobs
 .filter(m=>m.hp&&allow(m)&&distance(m,x,y,z)<=r)
 .sort((a,b)=>distance(a,x,y,z)-distance(b,x,y,z));
const tell=(g,h,msg,col)=>{if(g.controlled(h))g.label(h.x,h.y-78,msg,col)};
const secondary={proc:true,super:true,push:0,stun:3};
function explosion(g,h,x,y,r,n,color,z){
 g.ring(x,y,color,r,z);g.ring(x,y,'#fffde5',r*.6,z);g.burst(x,y,color,15,z);g.sfx('detonate');
 for(const m of nearest(g,x,y,r,undefined,z))g.damage(h,m,n,{...secondary,color,stun:16,push:3});
}
function tracer(g,h,x,y,target,n,color,extra={},z=h.z){
 const dx=target.x-x,dy=eye(target)-y,dz=(target.z||0)-(z||0);
 const t=Math.max(3,Math.ceil(Math.hypot(dx,dy,dz)/15));
 // The seeker launches at the impact, not at the pilot's current lock.
 const bank=g.arena?{z,vz:dz/t}:null;
 g.shoot(h,x,y,dx/t,dy/t,n,{...secondary,life:t+4,kind:'arrow',r:6,color,bank,...extra});
 g.fx('arc',x,y,color,8,{z,tx:target.x,ty:eye(target),tz:target.z});
}
function split(g,h,m){
 const x=m.x,y=eye(m);
 const targets=nearest(g,x,y,245,v=>v!==m,m.z);
 if(!targets.length&&m.hp)targets.push(m);
 if(!targets.length)return;
 for(let i=0;i<2;i++){
   const t=targets[i%targets.length],sx=x+(i?29:-29);
   tracer(g,h,sx,y-57,t,13+2*h.extra('prism'),mint,{},m.z);
 }
 g.sfx('arrow');
}
function shower(g,h,m){
 const x=m.x,y=eye(m);
 g.ring(x,y,mint,72,m.z);
 for(let j=-2;j<=2;j++){
   const tx=x+24*j,ty=y-120-Math.abs(j)*21;
   const bank=g.arena?{z:m.z,vz:0}:null;
   g.shoot(h,tx-24,ty,2,11,16+2*h.extra('downpour'),{...secondary,life:22,kind:'arrow',r:10,color:sky,pierce:true,bank});
   g.fx('arc',tx-24,ty,sky,12,{z:m.z,tx,ty:y,tz:m.z});
 }
 g.sfx('railBow');
}
MugenStyles.register('bow',{
 name:['长弓','Longbow'],color:mint,
 base:['远射箭伤翻倍，技能冷却减 2 秒。超远射箭伤三倍并刷新技能。莉莉半蓄重击追加灵箭。',
  'At 180 px, arrows deal 2× and cut skill cooldown by 2s. At 280 px, 3× and reset. Lily adds a spirit arrow at half charge.'],
 cards:[
  {id:'prism',name:['双生箭','Twin Fletching'],desc:['每轮弓箭首次命中分裂两支追击箭，优先追击附近的其他目标。','The first hit of each volley splits into two seekers, favoring nearby enemies.']},
  {id:'downpour',name:['暴雨弦','Cloudburst'],desc:['每轮远射首次命中从天落下五支贯穿箭，封锁目标两侧。','The first long-range hit of each volley calls down five piercing arrows.']},
  {id:'froststep',name:['踏冰弓','Glacier Step'],desc:['冲刺后的下一轮箭冰冻并贯穿，贴身也按最远距离结算。','Dash to prime your next volley. It freezes, pierces and counts as maximum range even up close.']},
  {id:'heartmark',name:['猎印','Hunter’s Seal'],desc:['连续三轮箭命中同一目标，引爆猎印，撕掉护盾并炸伤周围敌人。','Hit one enemy with three volleys to break its shield and detonate a blast around it.']},
  {id:'sunpiercer',name:['贯日','Sunpiercer'],desc:['满蓄重击的箭化为贯穿光矢，射程覆盖整屏，命中伤害翻倍。','A charged heavy fires piercing light arrows across the screen for double damage.']}
 ],
 init(g,h){h.style.marks=new WeakMap()},
 tick(g,h,k){
  // An archer providing covering fire shouldn't always run into knife range.
  // Leave rescues, objectives, dodges, different weapons and terrain to AI.
  if(g.controlled(h)||!k.face||h.primary||h.knife||k.guard||k.dash||h.stun)return;
  const m=g.mobs.find(e=>e.serial===h.focus&&e.hp);
  if(!m||Math.abs(m.y-h.y)>73)return;
  const d=Math.abs(m.x-h.x);
  if(d<93||d>360)return;
  k.j=k.weapon=false;
  k.l=k.arrowShot&&!h.charging&&!h.cd&&!!h.armory.arrows;
  k.k=!k.u&&!k.l&&(!h.charging||h.charge<1);
  if(!k.jump&&!k.drop)k.dir=d>318?k.face:0;
 },
 dash(g,h){
  if(!h.traits.has('froststep'))return;
  h.style.frost=true;g.ring(h.x,h.y-26,sky,50);tell(g,h,pick('冰弦','FROST'),sky);
 },
 shot(g,h,o,x,y){
  const a=h.action;
  if(!a||o.proc||o.environment)return;
  if(h.id==='lily'&&a.key==='K'&&!a.arm&&!a.knife&&!a.spirit&&!o.kind&&h.charge>=.5){
    // Keep the blade hit. Its shockwave becomes a native K arrow at range.
    a.spirit=true;
    const foe=g.arena?g.arena.target(h):nearest(g,h.x,h.y-30,400,m=>(m.x-h.x)*h.face>=0&&Math.abs(m.y-h.y)<94)[0];
    const vy=foe?Math.max(-8,Math.min(8,(eye(foe)-h.y+30)*15/Math.max(45,MugenStyles.range(foe,h)))):0;
    g.shoot(h,h.x,h.y-30,h.face*15,vy,Math.round(15+14*h.charge),
      {kind:'arrow',life:28,r:7,color:mint,pierce:true,stun:8});
    g.sfx('tide');
  }
  if(o.kind!=='arrow')return;
  const v=o.volley=a.volley??={x:h.x,z:h.z,frost:h.style.frost,sun:a.key==='K'&&h.charge===1&&h.traits.has('sunpiercer'),refund:0};
  h.style.frost=false;
  if(v.frost){o.freeze=Math.max(o.freeze||0,74);o.color=sky;o.pierce=true}
  if(v.sun){
    o.color=amber;o.r=16;o.life=45;o.pierce=true;
    if(!v.ray){
      v.ray=true;g.sfx('railBow');g.ring(x,y,amber,57);
      for(const d of [-3,3])g.fx('arc',x,y+d,amber,12,{tx:x+622*h.face,ty:y+d});
    }
  }
 },
 power(g,h,m,o){
  const v=o.volley;
  if(v)return MugenStyles.bowTier(v,m)*(v.sun?2:1);
 },
 hit(g,h,m,o){
  const v=o.volley;
  if(!v||!h.hp)return;
  const r=MugenStyles.bowTier(v,m);
  if(r>1&&v.refund<r){
    // Piercing a farther enemy may upgrade a partial refund to a full one.
    if(!v.refund&&h.talents.bowRemedy)g.heal(h,3*h.talents.bowRemedy);
   v.refund=r;
    h.cd=r===3?0:Math.max(0,h.cd-120);
    g.ring(m.x,eye(m),r===3?amber:mint,r===3?54:32);
    if(g.controlled(h))g.label(m.x,eye(m)-44,'×'+r+(h.cd?pick('  技能 −2秒','  Skill −2s'):pick('  技能就绪','  Skill ready')),r===3?amber:mint);
    if(r===3)g.sfx('charge');
  }
  if(!v.split&&h.traits.has('prism')){v.split=true;split(g,h,m)}
  if(r>1&&!v.rain&&h.traits.has('downpour')){v.rain=true;shower(g,h,m)}
  if(h.traits.has('heartmark')){
    const marks=h.style.marks,prior=marks.get(m);
    if(prior?.volley===v)return;
    const count=((prior?.count||0)+1)%3;
    marks.set(m,{volley:v,count});
    if(count){g.label(m.x,eye(m)-32,'◆'.repeat(count),scarlet);return}
    m.shield=0;
    explosion(g,h,m.x,eye(m),109,86+10*h.extra('heartmark'),scarlet,m.z);
  }
 },
 hud(g,h){
  const m=g.arena?g.arena.target(h):nearest(g,h.x,h.y-30,630,v=>(v.x-h.x)*h.face>=0&&Math.abs(v.y-h.y)<97)[0];
  const r=h.style.frost?3:m?MugenStyles.bowTier(h,m):1;
  return pick(['','近距 ×1','远射 ×2','极远 ×3'][r],'Range ×'+r);
 }
});

function vent(g,h){
 if(h.talents.gunStock)g.heal(h,2*h.talents.gunStock);
 if(!h.traits.has('vent'))return;
 for(const dir of [-1,1]){
   g.shoot(h,h.x,h.y-30,dir*16,0,26+4*h.extra('vent'),{...secondary,kind:'bullet',color:amber,r:13,life:15,pierce:true,stun:17,push:5});
   g.fx('arc',h.x,h.y-30,amber,9,{tx:h.x+220*dir,ty:h.y-30});
 }
 g.ring(h.x,h.y-32,amber,72);g.sfx('scatter');
}
function guideMissiles(g,h){
 const list=h.style.missiles;
 for(let i=list.length-1;i>=0;i--){
   const b=list[i];
   if(!b.m.hp)b.m=nearest(g,b.x,b.y,250,undefined,b.z)[0];
   if(!b.m||!--b.life){list.splice(i,1);continue}
   const dx=b.m.x-b.x,dy=eye(b.m)-b.y,dz=(b.m.z||0)-(b.z||0),d=Math.hypot(dx,dy,dz);
   if(d<20){
     list.splice(i,1);explosion(g,h,b.m.x,eye(b.m),80,52+6*h.extra('salvo'),scarlet,b.m.z);continue;
   }
   const nx=b.x+dx/d*17,ny=b.y+dy/d*17,nz=g.arena?b.z+dz/d*17:undefined;
   g.fx('arc',b.x,b.y,scarlet,4,{z:b.z,tx:nx,ty:ny,tz:nz});b.x=nx;b.y=ny;b.z=nz;
 }
}
MugenStyles.register('gun',{
 name:['游击','Gunner'],color:amber,
 base:['射击与换弹时全速移动，轻击连射加快，开火后可用冲刺取消收招。','Move at full speed while shooting or reloading. Faster light volleys. Dash out of recovery after firing.'],
 cards:[
  {id:'salvo',name:['蜂群导弹','Swarm Missile'],desc:['每消耗四次枪械弹药，向附近敌人发射一枚追踪爆破弹。','Every fourth ammo spend launches a homing rocket that explodes on impact.']},
  {id:'vent',name:['散热风暴','Heat Wave'],desc:['换弹或滑铲装填成功，向两侧喷出贯穿冲击波，击退敌人。','Each successful reload or slide reload fires piercing shockwaves in both directions.']},
  {id:'slide',name:['滑铲装填','Slide Reload'],desc:['冲刺时立即用备弹补满手持枪的弹匣，线圈枪除外。','Dash to instantly load the gun in hand from reserve ammunition. Excludes coils.']},
  {id:'lastshot',name:['压轴弹','Grand Finale'],desc:['弹匣打空时，最后一发变为燃烧弹，击中敌人时爆炸。','The last round in each magazine ignites targets and explodes on contact.']},
  {id:'wing',name:['僚机','Wingman'],desc:['移动时每次开火或用近战轻击，僚机补射一束穿透激光。','While moving, each shot or light melee attack calls in a piercing laser from your wingman.']}
 ],
 init(g,h){Object.assign(h.style,{missiles:[],salvo:0})},
 tick(g,h,k){
  const s=h.style,a=h.action;
  // Clip recoil only after all muzzle flashes have actually spent ammunition.
  // Changing a.length instead can skip a frame on two-shot command pistols.
  if(a&&a.key==='J'&&a.lastFire!=null&&(a.arm!=='command'||a.lastFire>=a.start+5)){
    if(!a.quick){
      a.elapsed=Math.min(a.length-1,a.elapsed+Math.round(a.length*.35));
      a.quick=true;
    }
    if(k.dash&&!h.dashCD)h.busy=false;
  }
  // On the last reload frame, wait until the transfer actually happened.
  if(s.transfer&&h.armory.mags[s.transfer.id]>s.transfer.before)vent(g,h);
  s.transfer=h.reload===1?{id:h.reloadID,before:h.armory.mags[h.reloadID]}:null;
  guideMissiles(g,h);
 },
 pace(g,h){
  if(h.dash||!MugenGear.usesAmmo(h))return 1;
  return (h.ground?1/.88:1)*(h.charging?1/.6:h.busy?1/.35:1);
 },
 dash(g,h){
  const id=MugenGear.current(h);
  if(h.traits.has('slide')&&id!=='rail'&&MugenGear.refill(h,id)){
    if(h.extra('slide'))g.gain(h,3*h.extra('slide'));
    g.sfx('drawGun');tell(g,h,pick('滑铲装填','SLIDE LOAD'),amber);vent(g,h);
  }
 },
 shot(g,h,o){
  const a=h.action;
  if(!a||o.proc||o.environment)return;
  const bullet=o.kind==='bullet';
  if(!bullet&&(o.kind||a.key!=='J'))return;
  // Every pellet can carry the final shell. Only the first one to connect
  // detonates, even when the outer pellet misses or the gun pierces.
  if(bullet&&h.traits.has('lastshot')&&!h.armory.mags[a.arm||a.held?.gun||'side']){
    if(!a.finale)tell(g,h,pick('压轴','FINALE'),scarlet);
    o.finale=a.finale??={spent:false};o.color=scarlet;
    o.burn=Math.max(o.burn||0,150);o.r=Math.max(o.r||0,10);
  }
  if(a.flare===a.time)return;
  a.flare=a.time;
  const s=h.style;
  if(h.traits.has('wing')&&Math.abs(h.vx)>.2){
    const x=h.x-12*h.face,y=h.y-68;
    const m=nearest(g,x,y,340,v=>(v.x-h.x)*h.face>=0,h.z)[0];
    g.ring(x,y,sky,13);
    for(let i=-3;i<=3;i++)g.fx('spark',x+i*2,y-Math.abs(i),i?sky:'#fff',9,{vy:-.42});
    if(m)tracer(g,h,x,y,m,11+2*h.extra('wing'),sky,{pierce:true,kind:'bullet'});
    else g.shoot(h,x,y,15*h.face,1,11+2*h.extra('wing'),{...secondary,life:24,kind:'bullet',r:5,color:sky,pierce:true});
  }
  if(!bullet||a.arm==='command'&&a.time>a.start)return;
  if(h.traits.has('salvo')&&!(s.salvo=(s.salvo+1)%4)){
    const m=nearest(g,h.x,h.y-32,440,undefined,h.z)[0];
    if(m){s.missiles.push({m,x:h.x,y:h.y-81,z:h.z,life:38});g.sfx('beacon');g.burst(h.x,h.y-81,scarlet,6,h.z)}
  }
 },
 hit(g,h,m,o){
  if(o.finale&&!o.finale.spent&&h.hp){o.finale.spent=true;explosion(g,h,m.x,eye(m),96,48+6*h.extra('lastshot'),scarlet,m.z)}
 },
 hud(g,h){
  if(h.reload)return pick('装填','Loading');
  if(h.traits.has('salvo'))return pick('齐射 ','Salvo ')+h.style.salvo+'/4';
  return pick('走射','Run & Gun');
 }
});
})();
