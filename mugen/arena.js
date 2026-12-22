// Boss encounters use an X/Z floor. Y remains the combat rig's height so
// weapons, item use, meter and hero casts share one simulation in both views.
(()=>{
'use strict';
const {abs,min,max,sin,cos,atan2,hypot,PI,round}=Math;
const angle=(a,b)=>atan2(b.z-a.z,b.x-a.x);
const range=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const turn=a=>atan2(sin(a),cos(a));
const pick=(z,e)=>window.I18n?.en?e:z;
const center={x:520,z:0};
const blue='#75ffff',gold='#ffdc68';
// One light reinforcement at 70%, then a pincer at 35%. Use local
// ground creatures and never replace permanent stage guards.
const waves=[.70,.35],guards=[[0,1],[6,4],[8,9],[13,12],[16,17],[20,22],[24,25],[28,31]];
const sets=[
 ['rush','sweep','blast'],['cleave','lunge','sweep'],['blast','cleave','rush'],
 ['rain','sweep','blast'],['rush','lunge','cleave'],['rain','lunge','rush'],
 ['cleave','rain','sweep'],['blast','rain','rush']
];
// Startup, recovery, reach, half angle (or corridor radius), power.
const moves={
 sweep:[39,42,125,1.52,10,'横扫','Sweep'],
 cleave:[62,61,137,.68,17,'重斩','Cleave'],
 lunge:[31,38,184,29,11,'直刺','Lunge'],
 rush:[48,54,256,37,13,'突进','Rush'],
 blast:[64,56,146,PI,15,'震地','Quake'],
 rain:[56,46,73,PI,13,'落雷','Storm']
};
function advance(a,yaw,dist){a.x+=cos(yaw)*dist;a.z+=sin(yaw)*dist}
function bound(a){
 const r=range(center,a);
 if(r>314)advance(a,angle(a,center),r-314);
 a.y=308;
}
class Arena{
 constructor(g){
   this.g=g;this.yaw=0;this.pulses=[];this.victory=0;
   this.impacts=[];this.dolly=0;this.kick=null;
   this.theme=g.room.theme;this.call=null;this.calls=0;this.nextCall=0;
   g.room.platforms=[];
   g.objects=[{kind:'valor',x:444,y:308,z:-71,active:false},{kind:'med',x:564,y:308,z:175,active:false}];
   for(const [i,h] of g.heroes.entries()){
     const d=(i+3-g.slot)%3;
     Object.assign(h,{x:d?378:352,z:d===0?0:d===1?-84:95,y:308,ground:true,face:1,heading:0,stride:0});
   }
   for(const [i,m] of g.mobs.entries()){
     Object.assign(m,{x:i?575:628,z:i===1?-123:i===2?123:0,y:308,awake:true,
       heading:PI,rethink:48+i*29,cycle:0,face:-1});
   }
   g.notice(pick('自动锁定　·　前后移动，左右绕行','LOCK ON   ·   Advance, retreat or circle'),blue);
   g.banner.life=136;
 }
 lane(x){
   const g=this.g;
   let v=g.player;
   for(const a of [...g.heroes,...g.mobs])if(abs(x-a.x)<abs(x-v.x))v=a;
   return v.z||0;
 }
 target(h){
   const live=this.g.mobs.filter(m=>m.hp);
   const nearest=live.sort((a,b)=>range(a,h)-range(b,h))[0];
   // CPU teammates can peel a nearby attacker without jerking the player's camera.
   if(h!==this.g.player&&nearest?.summoned&&range(nearest,h)<156)return nearest;
   return live.find(m=>m.boss)||nearest;
 }
 contact(h,m,x,w,r,opt){
   const d=range(m,h),forward=(x-h.x)*h.face;
   const delta=abs(turn(angle(h,m)-h.heading));
   if(opt.fieldZ!=null)return hypot(m.x-x,m.z-opt.fieldZ)<=w/2+r*.7;
   if(opt.environment||opt.proc||opt.super&&!opt.meleeSweep){
     // Remote fields are anchored on their target, melee pulses on the caster.
     if(abs(forward)>46&&!opt.knife)return hypot(m.x-x,m.z-this.lane(x))<=w/2+r*.7;
     return d<=abs(forward)+w/2+r*.7;
   }
   if(forward<2)return d<=w/2+r*.7;
   return d<=forward+w/2+r*.7&&(delta<1.22||d<39);
 }
 aim(p){
   if(p.opt.bank){Object.assign(p,p.opt.bank);return}
   const h=p.h,m=this.target(h);
   const dir=Math.sign(p.vx)||h.face,offset=(p.x-h.x)*dir;
   if(m&&!p.vx&&p.vy){p.z=h.action?.mark?.z??m.z;p.vz=0;return}
   if(m&&p.opt.art==='shaker'&&p.opt.pull){
     p.x=m.x;p.z=m.z;p.vx=(h.x-p.x)/12;p.vz=(h.z-p.z)/12;return;
   }
   if(abs(offset)>58&&m){p.z=h.action?.mark?.z??m.z;p.vz=0;return}
   const a=(m?angle(h,m):h.heading)+(dir===h.face?0:PI);
   const speed=abs(p.vx);
   p.x=h.x+offset*cos(a);p.z=h.z+offset*sin(a);p.vx=cos(a)*speed;p.vz=sin(a)*speed;
   if(m&&(p.opt.kind==='bullet'||p.opt.kind==='edgeWave')&&!p.opt.gravity)p.vy=(p.vy||0)*.35;
 }
 // Store strikes in floor coordinates. The camera can turn or tag while
 // the effect is still visible. One flash per victim per tick, even on a spread.
 record(b,kind,color,force,side,alt,hero=true){
   const g=this.g,t=g.t;
   const previous=this.impacts.find(e=>e.t===t&&e.b===b);
   if(previous&&previous.force>=force)return;
   const e={b,t,x:b.x,z:b.z,alt,kind,color,force,side};
   if(previous)this.impacts.splice(this.impacts.indexOf(previous),1);
   this.impacts.push(e);
   if(this.impacts.length>16)this.impacts.shift();
   if(hero&&(!this.kick||this.kick.t!==t||force>this.kick.force))this.kick=e;
   if(b.type!=null)b.reaction={t,side,force};
 }
 impact(h,m,o,damage,guard,broken){
   const g=this.g,player=h===g.player,ko=m.boss&&!m.hp;
   if(m.boss){
     m.chip=Math.max(m.chip||0,m.hp+damage);
     m.chipAt=g.t;
   }
   if(!ko&&(o.dot||o.environment||o.proc||!player&&!broken))return;
   const cast=o.attackKey||h.action?.key;
   const heavy=cast==='K',superHit=o.super&&damage>=26;
   const slam=o.meleeSweep&&heavy&&(h.meleeId==='axe'||h.meleeId==='great')&&o.knife;
   const side=h.action?.reverse||h.route==='JJ'?-1:1;
   const kind=ko?'finish':o.parry?'parry':broken?'break':guard?'guard':
     slam?'slam':o.projectile?'shot':o.meleeSweep&&!o.knife&&h.system==='fist'?'fist':'cut';
   const force=ko?1.65:broken||o.parry?1.25:guard?.42:slam||superHit?1:heavy?.84:o.projectile?.38:.61;
   this.record(m,kind,ko?gold:o.parry?blue:o.color||gold,force,side,m.boss?38:23,player||ko);
   if(ko||!player)return;
   if(slam||broken||o.parry||superHit){
     g.freeze=max(g.freeze,broken?7:slam||o.parry?6:5);
     if(!o.parry&&(slam||broken))g.sfx(broken?'arenaBreak':'arenaSlam');
   }
 }
 defend(h,blocked,counter,broken,heavy){
   const force=counter?1.25:blocked?.5:broken?1.15:heavy?.95:.63;
   this.record(h,counter?'parry':blocked?'guard':'hurt',blocked?blue:'#ff7662',force,-1,29);
   if(counter)this.g.freeze=max(this.g.freeze,6);
 }
 cancel(m){m.plan=null;m.tell=m.swing=0;m.exposed=0;m.rethink=14}
 // The same world-space shape is drawn on the floor and tested on impact.
 inside(a,h){
   const d=range(a,h),da=abs(turn(angle(a,h)-a.yaw));
   if(a.width>PI)return d*cos(da)>=-12&&d*cos(da)<=a.reach+10&&abs(d*sin(da))<a.width+7;
   return d<a.reach+8&&(da<=a.width||d<19);
 }
 wind(m,h,kind){
   const [delay,rest,reach,width,power,zh,en]=moves[kind];
   const wind=round((delay+(m.boss?0:5))*(m.enraged?.88:1));
   const yaw=angle(m,h),spot=kind==='rain'?h:m;
   m.wind=m.tell=wind;
   m.plan={x:spot.x,z:spot.z,yaw,kind,reach,width,rest,power,wind,zh,en};
   m.skill=kind==='blast'||kind==='rain'?'nova':kind==='cleave'||kind==='rush'?'leap':'slash';
   m.heading=yaw;m.vx=0;this.g.sfx('chargeStart');
 }
 hit(m){
   const a=m.plan,g=this.g;
   m.plan=null;
   const hard=['blast','cleave','rush'].includes(a.kind);
   m.swing=15;m.exposed=round(a.rest*(m.enraged?.8:1));m.rethink=9;
   this.pulses.push({...a,life:16});
   let parried=false;
   for(const h of g.heroes){
     if(!h.hp||!this.inside(a,h))continue;
     const frontal=abs(turn(angle(h,m)-h.heading))<1.5;
     if(frontal&&h.guard&&h.guardAge<=9&&!h.inv)parried=true;
     g.hurt(h,round(a.power*(m.boss?1:.59)),m.x,{attacker:m,frontal,heavy:hard,push:hard?6:3});
   }
   if(!parried&&a.kind==='rush')advance(m,a.yaw,a.reach*.72);
   if(parried){m.exposed=max(m.exposed,66);g.ring(m.x,265,blue,55)}
   bound(m);
   g.burst(m.x,288,m.color,11);g.sfx(parried?'parry':hard?'sunquake':'cleave');
   if(hard)g.shake=max(g.shake,4);
 }
 reinforce(boss){
   const g=this.g;
   if(!boss){
     this.call=null;
     for(const m of g.mobs)if(m.summoned&&m.hp){
       m.hp=0;
       g.burst(m.x,m.y-22,'#c89aff',10);
     }
     return;
   }
   if(this.call){
     const {pads}=this.call;
     if(--this.call.left)return;
     this.call=null;
     for(const [i,pad] of pads.entries()){
       const m=g.spawn(pad.type,pad.x,308);
       const yaw=angle(pad,g.player);
       Object.assign(m,{z:pad.z,heading:yaw,awake:true,summoned:true,
         face:cos(yaw)<0?-1:1,rethink:29+i*18,cycle:i});
       g.burst(m.x,288,m.color,9);
     }
     g.sfx('launch');
     return;
   }
   if(this.calls>=waves.length||g.t<this.nextCall||boss.hp>boss.maxHp*waves[this.calls]||
      boss.stun||boss.freeze||boss.tell)return;
   const companions=g.mobs.filter(m=>!m.boss&&m.hp);
   const count=min(this.calls+1,2-companions.filter(m=>m.summoned).length,3-companions.length);
   if(count<=0)return;
   const pads=[],p=g.player,dir=angle(p,boss);
   for(let i=0;i<count;i++){
     // Project onto the player's forward flanks, then find clear footing even
     // when the party has the boss pinned against the outer rail.
     const side=(i===0?1:-1)*(this.calls===0?1:-1);
     let best,score=-Infinity;
     for(const a of [.72,1.04,.42,1.42,1.84,2.18]){
       const v={x:p.x,z:p.z};
       advance(v,dir+side*a,min(235,max(157,range(p,boss)+33)));
       bound(v);
       const d=min(...[...g.heroes,...g.mobs,...pads].filter(t=>t.hp!==0).map(t=>range(v,t)));
       const quality=min(94,d)-abs(.72-a)*19;
       if(quality>score){best=v;score=quality}
     }
     best.type=guards[this.theme][(i+this.calls)%2];
     pads.push(best);
   }
   this.call={pads,left:72,duration:72};this.calls++;this.nextCall=g.t+252;
   boss.vx=0;
   g.notice(pick('首领召援  ·  留意光圈','REINFORCEMENTS  ·  WATCH THE RIFTS'),'#efacff');
   g.banner.life=72;g.sfx('chargeStart');
 }
 enemy(m){
   const g=this.g;
   m.age++;
   for(const k of ['flash','venom','stun','freeze','swing'])if(m[k])m[k]--;
   if(m.burn&&!(--m.burn%24))g.damage(m.burner,m,3,{dot:true,noMeter:m.noBurnMeter,color:'#ff6d34'});
   if(!m.hp||m.freeze||m.stun||MugenSquad.inSignal(g,m)&&m.age%5<2)return;
   if(m.boss&&!m.enraged&&m.hp<m.maxHp*.48){
     m.enraged=true;g.notice(pick('二阶段 · 攻势加速','PHASE II  ·  FASTER STRIKES'),'#ff8178');
     g.sfx('finisher');g.ring(m.x,275,'#ff623c',100);
   }
   if(m.boss&&this.call)return;
   if(m.tell){if(!--m.tell)this.hit(m);return}
   if(m.exposed){m.exposed--;return}
   const living=g.heroes.filter(h=>h.hp);
   if(!living.length)return;
   const nearest=living.sort((a,b)=>range(a,m)-range(b,m))[0];
   const aim=MugenSquad.taunt(g,m)||(range(g.player,m)<164&&g.player.hp&&m.cycle%3!==1?g.player:nearest);
   const d=range(m,aim),yaw=m.heading=angle(m,aim);
   m.face=cos(yaw)<0?-1:1;
   if(m.rethink){m.rethink--;m.vx=0;return}
   const deck=m.rival==='zhou'?['rush','sweep','blast','cleave']:m.rival==='x'?['lunge','rush','cleave','rain']:sets[m.type-32];
   const skill=m.boss?deck[m.cycle%deck.length]:m.cycle%2?'lunge':'sweep';
   if(skill==='rain'||d<moves[skill][2]*.84){
     this.wind(m,aim,skill);m.cycle++;
   }else{
     const v=(m.enraged?1.82:1.37)*(m.speed||1);
     advance(m,yaw+sin(m.age*.044)*.45,v);m.vx=m.face*v;bound(m);
   }
 }
 ally(h,i,m){
   if(!m)return {};
   const d=range(m,h),a=h.age+i*37,g=this.g;
   const ranged=MugenGear.usesAmmo(h)&&MugenGear.usable(h);
   if(m.plan&&m.tell<=12&&this.inside(m.plan,h)&&!h.busy&&a%4!==1)
     return {guard:true};
   const reach=ranged?170:h.knife?MugenGear.blades[h.meleeId].range*.82:59;
   const hold=d<reach+15;
   const kit=h.slots.findIndex(key=>key!=='empty'&&!MugenGear.usesAmmo(h,key));
   if(kit>=0&&MugenGear.usesAmmo(h)&&(!ranged||d<70))return {weaponSlot:kit};
   if(!hold&&range(h,g.player)>390)advance(h,angle(h,g.player),1.4);
   return MugenSquad.supportAI(g,h,d,{jPress:!!h.talents?.pursuit&&!hold&&a%20===0,
    advance:d>reach?1:0,strafe:d<reach*.7?(i%2?1:-1):0,j:hold&&a%58<9,
    k:hold&&!ranged&&a%170>=136,l:hold&&!h.cd&&a%93<4,u:d<147&&h.energy>=100});
 }
 fighter(h,keys){
   const g=this.g,m=this.target(h);
   const yaw=m?angle(h,m):this.yaw;
   const face=cos(yaw)<0?-1:1;
   const u=keys.advance||0,v=keys.strafe||0;
   const prev=h.x,push=h.drift;
   h.drift=0;
   h.heading=yaw;
   const was=h.dash;
   // Reuse the side-view move clock, then resolve its displacement in
   // the aiming frame. Dodge direction is fixed until the feet land.
   g.move(h,{...keys,jump:false,drop:false,dir:u*face,face});
   const step=(h.x-prev)*face;
   h.x=prev;
   if(h.dash){
     if(!was)h.evadeYaw=yaw+atan2(v,u||(!v?-1:0));
     advance(h,h.evadeYaw,abs(step));
   }else if(h.rush){
     // The lock already accounts for both axes. A diagonal input should
     // neither divide the approach speed nor add a strafe term.
     advance(h,yaw,step);
   }else{
     const f=max(1,hypot(u,v));
     const weight=h.knife&&!h.rulerMode?MugenGear.blades[h.meleeId].weight:0;
     const pace=(1-weight*.016)*(h.load?.speed||1)*(h.charging?.6:h.busy?.32:1)*(h.guard?.3:1);
     advance(h,yaw,step/f);if(!h.stun)advance(h,yaw+PI/2,3.12*pace*v/f);
   }
   if(push){
     advance(h,h.knockYaw??(yaw+PI),push);
     h.drift=push*.71;
   }
   if(m&&range(h,m)<42)advance(h,angle(m,h),42-range(h,m));
   bound(h);
   h.marching=!!(u||v||h.rush)&&!h.stun&&!h.busy;h.bank=h.rush?0:v*.55;
   if(h.marching)h.stride+=h.rush?2.42:u<0?-.68:.74;
 }
 step(k){
   const g=this.g,p=g.player;
   this.pulses=this.pulses.filter(a=>--a.life>0);
   this.impacts=this.impacts.filter(e=>g.t-e.t<22);
   if(this.kick&&g.t-this.kick.t>=16)this.kick=null;
   const aim=p.dash||p.rush?-1:p.action?.key==='U'?.85:p.charging?.85*p.charge:p.guard?.32:0;
   this.dolly+=(aim-this.dolly)*.14;
   for(const m of g.mobs)if(m.chip>m.hp&&g.t-m.chipAt>13)
     m.chip=max(m.hp,m.chip-m.maxHp*.012);
   this.fighter(p,{...k,advance:Number(!!k.jump)-Number(!!k.drop),strafe:k.dir||0});
   for(const [i,h] of g.heroes.entries()){
     if(!h.hp&&h.steveAssist)MugenSquad.guest(g,h);
     if(h.hp&&h!==p)this.fighter(h,this.ally(h,i,this.target(h)));
   }
   for(const m of g.mobs)if(m.hp&&(!m.summoned||!g.bossDown))this.enemy(m);
   g.missiles();
   for(const o of g.objects)if(!o.active&&o.z===undefined)o.z=this.lane(o.x);
   if(p.hp){
     g.devices(k);
     if(g.prompt){g.prompt.x=220;g.prompt.y=158}
   }
   this.reinforce(g.mobs.find(m=>m.boss&&m.hp>0));
   g.mobs=g.mobs.filter(m=>m.hp>0);
   if(!p.hp){
     const i=g.heroes.findIndex(h=>h.hp>0);
     if(i<0){g.state='over';g.events.end?.(g.record);return}
     g.swap(i,true);
     g.notice(pick('队友倒地 · 靠近按住互动救援','Ally down · Hold Use nearby to revive'),gold);
   }
   const target=this.target(g.player);
   if(target){
     const diff=turn(angle(g.player,target)-this.yaw);
     this.yaw+=Math.sign(diff)*min(abs(diff)*.32,.21);
   }else{
     if(!this.victory){g.sfx('win');g.open=true;g.notice(pick('首领击破','BOSS DOWN'),gold)}
     if(++this.victory>=83||this.victory>=26&&k.use)g.depart();
   }
 }
}
window.MugenArena=Arena;
})();
