// Execute full simulations, including all ranged recovery windows and fields.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');require('../combat.js');
for(const name of ['route','bestiary','predators','squad','supply','locker','styles','melee','ranged','core','arena','run','atlas','legends'])require('../mugen/'+name+'.js');
const sim=MugenLegends.Rehearsal;
assert.equal(endlessCast.filter(h=>!h.versusOnly).length,19);
for(const {id} of endlessCast.filter(h=>!h.versusOnly)){
 if(id==='x'){
   const s=new sim(id,'l');
   assert.equal(s.g.mobs[0].rival,'x');
   assert(!s.g.ids.includes(id));
   for(let i=0;i<s.length;i++)s.step();
   continue;
 }
 for(const key of ['j','k','l','u']){
   const s=new sim(id,key);
   let started=false,intercepted=false;
   const g=s.g;
   for(let i=0;i<s.length;i++){
     s.step();started||=g.player.action?.key===key.toUpperCase();
     intercepted||=!!g.player.grimoire?.flash;
     assert(g.mobs.every(m=>Number.isFinite(m.x+m.y+m.hp)));
   }
   assert(started,id+' '+key+' started');
   if(id==='seer'&&key==='l')assert(intercepted&&s.damage>0,'shield demo should deflect and trigger a Core siphon');
   else assert(s.damage>0||key==='u',id+' '+key+' should connect');
   s.step();
   assert(s.g!==g&&s.frame===1);
 }
}
for(const {id} of endlessCast.filter(a=>!a.versusOnly&&FightGuide[a.id].system==='orbit')){
 for(const side of [0,1])for(const k of ['light','heavy','parry','special']){
   const d=side?new Duel('pan',id):new Duel(id,'pan'),a=d.fighters[side],b=d.fighters[1-side];
   const x=b.x=a.x+a.face*48;
   for(let i=0;i<94;i++){
     const press={[k]:i===0};
     if(side)d.step({},press);else d.step(press,{});
   }
   const travel=(b.x-x)*(side?-1:1);
   if(id==='zoe'&&k==='special')assert(Math.abs(a.x-b.x)<120,'gate closes in');
   else if(id==='zoe'&&k==='parry')assert(travel>0,'gravity draws away');
   else if(id==='zoe'&&k==='light')assert(b.hp<b.maxHp,'fast jab hits');
   else if(id==='seer'&&k==='special')assert.equal(b.hp,b.maxHp,'book does not attack');
   else if(id==='tony'&&k==='parry')assert(a.waterShield>0&&b.hp===b.maxHp,'water shield is defensive');
   else assert(travel>(k==='light'||k==='heavy'?12:55),id+' '+k+' pushes away');
 }
 for(const k of ['j','l']){
   const s=new sim(id,k),foe=s.g.mobs[0],x=foe.x;
   for(let i=0;i<95;i++)s.step();
   if(id==='zoe')assert(s.damage>0&&foe.x<x+20,k+' leaves targets within glove reach');
   else if(id==='seer'&&k==='l')assert(s.g.player.grimoire?.left>0);
   else assert(foe.x>x+(k==='l'?35:4),id+' '+k+' pushes in MUGEN');
 }
}
console.log('19 legends, 72 skill replays and five repulsion kits on both sides passed.');
