// Party effects use real weapon clocks, room damage and enemy decisions.
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');require('../combat.js');
for(const name of ['route','bestiary','predators','squad','supply','arena','run'])require('../mugen/'+name+'.js');
const {tick,kit,inSignal}=MugenSquad;

for(const en of [false,true]){
 global.I18n={en};
 const moves=endlessCast.filter(h=>!h.versusOnly&&h.id!=='x').map(h=>kit(h.id));
 assert.equal(new Set(moves.map(h=>h.skillInfo)).size,18);
 assert.equal(new Set(moves.map(h=>h.ultInfo)).size,18);
 for(const m of moves)assert(m.role&&m.skill&&m.ult);
 assert.equal(kit('sample').ult,en?'Signal Wave':'信号波');
 assert.equal(kit('pan').ult,en?'Invincible Time':'无敌时间');
}
delete global.I18n;

function setup(id,arena=false){
 const ids=[id,...['pan','lee','sample'].filter(k=>k!==id).slice(0,2)];
 const g=new MugenRun(ids),[h,ally,third]=g.heroes;
 g.mobs=[];g.objects=[];g.room.shift=0;h.energy=100;h.x=300;
 const m=g.spawn(0,h.x+65,h.y);
 if(arena)g.arena=new MugenArena(g);
 Object.assign(m,{x:h.x+65,z:h.z,hp:5000,maxHp:5000,awake:true});
 Object.assign(ally,{x:h.x-34,z:h.z});third.x=h.x+300;
 const cast=(key='l',duration=96)=>{
   for(let i=0;i<duration;i++){g.t++;tick(g,h,{[key]:i===0});g.missiles()}
 };
 return {g,h,ally,third,m,cast};
}
for(const arena of [false,true]){
 const {g,h,m,ally,cast}=setup('sample',arena);
 const ammo=h.ammo;
 cast('u',30);
 assert.equal(h.ammo,ammo);
 assert(!h.action&&h.signal&&inSignal(g,h)&&inSignal(g,m)&&inSignal(g,ally));
 const {left,x}=h.signal;
 g.swap(1);
 assert.equal(g.player,ally);
 // The beacon stays put when the caster runs away.
 h.x+=200;assert(!inSignal(g,h)&&inSignal(g,ally));
 ally.hp=25;
 g.damage(ally,m,40);assert.equal(ally.hp,31);
 g.damage(ally,m,40,{dot:true});g.damage(ally,m,40,{proc:true});
 assert.equal(ally.hp,31);
 if(arena)ally.z+=180;
 else ally.y-=85;
 assert(!inSignal(g,ally));g.damage(ally,m,40);assert.equal(ally.hp,31);
 ally.y=h.y;ally.z=h.z;
 m.stun=m.freeze=0;m.tell=40;m.skill='bite';m.wait=10;
 const act=()=>{if(arena)g.arena.enemy(m);else{m.age++;MugenAI.tick(g,m)}};
 for(let i=0;i<20;i++)act();
 assert.equal(m.tell,28,'12 of 20 attack ticks in Signal Wave');
 m.x=x+176;
 for(let i=0;i<20;i++)act();
 assert.equal(m.tell,8,'full speed outside');
 cast('',left);
 assert(!h.signal&&!inSignal(g,ally));g.damage(ally,m,40);assert.equal(ally.hp,31);
}
for(const tool of ['knife','command','court']){
 const {g,h,ally,cast}=setup('sample');
 cast('u',30);g.swap(1);
 if(tool!=='knife'){assert(g.depot.give(1,tool));assert(g.depot.draw(1,tool))}
 const attack=()=>{
   const ammo=ally.ammo;g.shots=[];
   let duration=0;
   do{tick(g,ally,{j:!duration++})}while(ally.action&&duration<80);
   if(tool!=='knife'){
     assert.equal(g.shots.length,tool==='command'?2:1);
     assert.equal(ally.ammo,ammo-1);
   }
   return duration;
 };
 const fast=attack();
 ally.x=h.x+190;
 assert(fast<attack(),tool+' accelerates in range');
}
{
 const {g,h,m,ally}=setup('pan');
 h.poison=200;h.inv=0;
 for(let i=0;i<300;i++){
   g.t++;g.move(h,{u:i===0,j:i===64});
   if(i===64)assert.equal(h.action.key,'J');
   assert.equal(g.hurt(h,40,m.x),false);
 }
 assert.equal(h.hp,h.maxHp);assert.equal(h.poison,0);
 g.move(h,{});assert(!h.invincible&&!h.inv);
 assert(g.hurt(h,12,m.x));
}
for(const arena of [false,true]){
 const {g,h,ally,third,m,cast}=setup('lee',arena);
 cast();g.swap(1);
 m.stun=m.freeze=m.tell=m.wait=m.rethink=0;
 ally.x=h.x+58;
 if(arena){
   ally.z=24;g.arena.enemy(m);assert.equal(m.heading,Math.PI);
 }else{MugenAI.tick(g,m);assert.equal(m.prey,h)}
 cast('u');assert.equal(ally.ward,10);assert.equal(third.ward,10);
 ally.inv=0;assert(!g.hurt(ally,3,m.x));assert.equal(ally.ward,5);
}
for(const id of ['tony','nikolaos','steve']){
 const {g,ally,third,cast}=setup(id);
 third.hp=0;ally.hp=10;
 cast();
 assert.equal(ally.hp,id==='nikolaos'?18:16);
 cast('u',150);
 assert(ally.hp>(id==='nikolaos'?18:16),id+' ultimate supports wounded allies');
 assert.equal(third.hp,0);
}
{
 const {g,h,m,ally,cast}=setup('sample');
 cast();
 assert(m.marked&&m.spotter===h);
 g.swap(1);
 const hp=m.hp;
 g.damage(ally,m,20);assert.equal(hp-m.hp,24);
}
{
 const {g,h,m,cast}=setup('zoe',true);
 const b=g.spawn(0,m.x,m.y);b.z=m.z+95;
 cast();
 assert(b.freeze&&b.z<m.z+95);
 assert.equal(MugenSquad.teamPower(g,h,b,{shatter:true}),1.35);
}
{
 const {g,h,m,cast}=setup('lily');
 cast();assert(m.venom);
 cast('u');assert.equal(MugenSquad.hurtScale(g,h,m),.75);
}
{
 const {g,h,m,cast}=setup('fei');
 m.x=h.x+170;
 cast();assert(m.marked&&m.x<h.x+70);
}
// A hastened two-shot burst still counts as one ammo spend for talents.
for(const key of ['styles','ranged'])require('../mugen/'+key+'.js');
{
 const {g,h,cast}=setup('sample');
 cast('u',30);
 assert(g.depot.give(0,'command')&&g.depot.draw(0,'command'));
 h.traits.add('salvo');g.shots=[];
 for(let i=0;i<17;i++)g.move(h,{j:i===0});
 assert.equal(g.shots.length,2);
 assert.equal(h.style.salvo,1);
}
console.log('MUGEN: party roles, signal zones, weapon clocks, taunts, healing, marks and combos passed.');
