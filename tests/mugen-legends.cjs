// Execute full simulations, including all ranged recovery windows and fields.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');require('../combat.js');
for(const name of ['route','bestiary','predators','squad','supply','locker','styles','melee','ranged','core','arena','run','atlas','legends'])require('../mugen/'+name+'.js');
const sim=MugenLegends.Rehearsal;
assert.equal(endlessCast.length,19);
for(const {id} of endlessCast){
 if(id==='x'){
   const s=new sim(id,'l');
   assert.equal(s.g.mobs[0].rival,'x');
   assert(!s.g.ids.includes(id));
   for(let i=0;i<s.length;i++)s.step();
   continue;
 }
 for(const key of ['j','k','l','u']){
   const s=new sim(id,key);
   let started=false;
   const g=s.g;
   for(let i=0;i<s.length;i++){
     s.step();started||=g.player.action?.key===key.toUpperCase();
     assert(g.mobs.every(m=>Number.isFinite(m.x+m.y+m.hp)));
   }
   assert(started,id+' '+key+' started');
   assert(s.damage>0||key==='u',id+' '+key+' should connect');
   s.step();
   assert(s.g!==g&&s.frame===1);
 }
}
for(const {id} of endlessCast.filter(a=>FightGuide[a.id].system==='orbit')){
 for(const side of [0,1])for(const k of ['light','heavy','parry','special']){
   const d=side?new Duel('pan',id):new Duel(id,'pan'),a=d.fighters[side],b=d.fighters[1-side];
   const x=b.x=a.x+a.face*48;
   for(let i=0;i<94;i++){
     const press={[k]:i===0};
     if(side)d.step({},press);else d.step(press,{});
   }
   assert((b.x-x)*(side?-1:1)>(k==='light'||k==='heavy'?12:55),id+' '+k+' pushes away');
 }
 for(const k of ['j','l']){
   const s=new sim(id,k),foe=s.g.mobs[0],x=foe.x;
   for(let i=0;i<95;i++)s.step();
   assert(foe.x>x+(k==='l'?35:4),id+' '+k+' pushes in MUGEN');
 }
}
console.log('19 legends, 72 skill replays and five repulsion kits on both sides passed.');
