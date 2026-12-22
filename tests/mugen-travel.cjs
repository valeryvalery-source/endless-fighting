// Movement, scene boundaries and save/load in the post-room loop.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
for(const s of ['route','bestiary','predators','squad','supply','run'])require('../mugen/'+s+'.js');
const ids=['pan','jessie','sample'];
const game=()=>new MugenRun(ids);
// Holding drop crosses just the current floor, even on stacked platforms.
for(const input of [{drop:true},{guard:true,jump:true}]){
 const g=game(),p=g.player;
 g.mobs=[];g.objects=[];g.room.platforms=[{x:80,w:96,y:174},{x:80,w:96,y:240}];
 Object.assign(p,{x:123,y:174,vy:0,ground:true});
 g.step(input);assert(p.y>174&&!p.ground);
 for(let i=0;i<24;i++)g.step(input);
 assert.equal(p.y,240);assert(p.ground);
 g.step({});g.step({drop:true});
 for(let i=0;i<25;i++)g.step({});
 assert.equal(p.y,308);g.step({drop:true});assert(p.ground);
}
// Holding drop crosses just the current floor, even on stacked platforms.
for(const input of [{drop:true},{guard:true,jump:true}]){
 const g=game(),p=g.player;
 g.mobs=[];g.objects=[];g.room.platforms=[{x:80,w:96,y:174},{x:80,w:96,y:240}];
 Object.assign(p,{x:123,y:174,vy:0,ground:true});
 g.step(input);assert(p.y>174&&!p.ground);
 for(let i=0;i<24;i++)g.step(input);
 assert.equal(p.y,240);assert(p.ground);
 g.step({});g.step({drop:true});
 for(let i=0;i<25;i++)g.step({});
 assert.equal(p.y,308);g.step({drop:true});assert(p.ground);
}
function exit(g){
 g.open=true;g.depart();
 for(let i=0;i<18;i++)g.step({skip:true});
}
{
 const g=game(),h=g.player;
 g.mobs=[];g.objects=[];g.room.platforms=[];
 const step=dir=>{g.step({dir});return Math.abs(h.vx)};
 assert(g.depot.draw(0,'tb7'));
 const walking=step(1);
 assert(!h.sprinting);
 step(0);
 assert(step(1)>walking*1.5&&h.sprinting);
 assert(step(1)>walking&&h.sprinting);
 assert.equal(step(0),0);
 assert(!h.sprinting);
 step(-1);step(0);step(-1);assert(h.sprinting);
 step(1);assert(!h.sprinting);
 for(let n=0;n<18;n++)step(0);
 assert.equal(step(1),walking);
 assert(g.depot.draw(0,'knife'));
 assert(step(1)>walking);
 const k=step(1);
 assert.equal(step(1),k);
}
{
 function loss(level,risk){
   const g=game();g.level=level;g.index=0;g.enter();g.risk=risk;
   const p=g.player;p.inv=0;
   g.hurt(p,20,0);
   return p.maxHp-p.hp;
 }
 assert(loss(1,0)>=24);
 assert(loss(1,1)>loss(1,0));
 assert(loss(8,0)>loss(1,0));
 assert(loss(15,0)>loss(8,0));
}
console.log('Mugen sprint, weapon weight, stacked platform descent and threat curve passed.');
