// Movement, scene boundaries and save/load in the post-room loop.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
for(const s of ['route','bestiary','predators','squad','supply','run'])require('../mugen/'+s+'.js');
const ids=['pan','jessie','sample'];
const restart=g=>new MugenRun(ids,JSON.parse(JSON.stringify(g.entry)));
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
function exit(g){
 g.open=true;g.depart();
 for(let i=0;i<18;i++)g.step({skip:true});
}
{
 const g=game(),h=g.player;
 g.mobs=[];g.objects=[];g.room.platforms=[];
 const step=dir=>{g.step({dir});return Math.abs(h.vx)};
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
 g.depot.draw(0,'knife');
 assert(step(1)>walking);
 const k=step(1);
 g.depot.draw(0,'side');
 assert.equal(step(1),k);
}
{
 const g=game();
 assert(!g.routeTo('sam'));
 exit(g);
 assert.equal(g.stop,'fork');
 const saved=restart(g);
 const clocks=[saved.t,saved.elapsed,saved.score];
 for(let n=0;n<60;n++)saved.step({dir:1,j:true,use:true});
 assert.deepEqual([saved.t,saved.elapsed,saved.score],clocks);
 assert(saved.routeTo('sam'));
 assert(!saved.routeTo('risk'));
 assert(!saved.routeTo('sam'));
 assert(saved.depot.buy(0,0));
 const after=restart(saved);
 assert.equal(after.stop,'sam');
 assert.deepEqual(after.depot.stock,saved.depot.stock);
 assert.equal(after.depot.cash,saved.depot.cash);
 assert(!after.depot.buy(0,0));
 assert(after.leaveStop());
 assert(!restart(after).stop);
 after.step({dir:1});assert.equal(after.t,1);
}
{
 const g=game();
 exit(g);assert(g.routeTo('arcade'));
 for(let k=0;k<4;k++){
   assert(g.depot.start(0,k));
   assert(!g.leaveStop());assert(g.depot.finish(2));
   assert(!g.leaveStop());assert(g.depot.take(g.depot.gift.options[0]));
 }
 assert(g.leaveStop());
 exit(g);
 assert.equal(g.stop,'barrage');
 assert.equal(restart(g).stop,'barrage');
 const score=g.score, rounds=g.heroes.map(h=>h.ammo);
 assert(g.land(2,7));
 assert(!g.land(3,30));
 assert.equal(g.score,score+235);
 assert.deepEqual(g.heroes.map(h=>h.ammo),rounds.map((r,i)=>Math.min(g.heroes[i].maxAmmo,r+4)));
 assert(!restart(g).stop);
 exit(g);
 assert(!g.roads().includes('arcade'));
 assert(g.roads().includes('safe'));
 g.player.hp=18;g.player.ammo=0;
 assert(g.routeTo('safe'));assert.equal(g.player.hp,50);assert.equal(g.player.ammo,10);
 assert(!g.stop);
 const resumed=restart(g);
 assert.equal(resumed.player.hp,50);
 assert.equal(resumed.player.ammo,10);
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
console.log('Mugen sprint, weapon weight, route gates, shop receipts, clinics and threat curve passed.');
