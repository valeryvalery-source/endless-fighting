'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../mugen/vehicle.js');
const {Convoy}=MugenVehicle;

// Drive with ordinary inputs. Every fourth frame steer toward the nearest
// target, breaking away from incoming fire and telegraphed orbital strikes.
function pilot(g){
 const p=g.p,threat=(x,y,t)=>
   g.bullets.some(a=>!a.friend&&Math.hypot(a.x+t*a.vx-x,a.y+t*a.vy-y)<13)||
   g.lasers.some(a=>a.t<t+21&&a.t>t&&Math.abs(a.x-x)<17);
 const target=g.boss||g.enemies.filter(a=>a.y<160).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
 let best=Infinity,input;
 for(const x of [-1,0,1])for(const y of [-1,0,1]){
   const nx=Math.min(283,Math.max(17,p.x+x*2.47*8));
   const ny=Math.min(218,Math.max(g.car?141:91,p.y+y*2.25*8));
   let cost=Math.abs((target?.x??p.x)-p.x-x*2.47*8)*.09+Math.abs(ny-188)*.04;
   for(let t=2;t<=12;t+=2)
     if(t>=p.inv&&threat(p.x+(nx-p.x)*t/8,p.y+(ny-p.y)*t/8,t))cost+=100;
   if(cost<best){
     best=cost;
     input={x,y,fire:true,dash:cost>80&&!p.cd};
   }
 }
 return input;
}

for(const kind of ['car','flight']){
 const idle=new Convoy({kind});
 while(!idle.done)idle.step();
 assert(!idle.won);
 const g=new Convoy({kind});
 g.step({fire:true});assert.equal(g.p.mag,11);
 const reserve=g.p.reserve;
 g.step({reload:true});assert(g.p.reload);
 for(let i=0;i<40;i++)g.step();
 assert.equal(g.p.mag,12);assert.equal(g.p.reserve,reserve-1);
 g.step({dash:true,x:1});assert(g.p.cd&&g.p.inv);
 const cd=g.p.cd;
 g.step({dash:true,x:-1});assert.equal(g.p.cd,cd-1);
 const spent=new Convoy({kind});
 spent.p.reserve=0;spent.p.mag=1;
 for(let i=0;i<50;i++)spent.step({fire:true,reload:true});
 assert.equal(spent.p.mag,0);
 assert.equal(spent.p.reserve,0);
 assert.equal(spent.p.reload,0);
 for(const count of [5,10])for(let index=0;index<count;index++){
   const game=new Convoy({kind,index,count,stage:count-4,seed:index*23+45});
   assert.equal(game.final,index===count-1);
   let keys;
   while(!game.done&&game.f<2500){
     if(game.f%4===0)keys=pilot(game);
     game.step(keys);
     assert(game.p.mag>=0&&game.p.mag<=12&&game.p.reserve>=0);
     assert(game.p.hp>=0&&game.p.hp<=5);
   }
   assert(game.done&&game.won&&game.score>0,kind+' '+index+' / '+count);
   if(game.final){
     assert(game.boss.health>=108);
     assert.equal(game.boss.hp,0);
   }else{
     assert.equal(game.f,game.duration);
     assert(game.kills>=game.quota);
     assert(game.p.power>1);
   }
   const f=game.f;
   game.step({fire:true});assert.equal(game.f,f);
 }
}
console.log('Road and air routes, finite magazines, dodges, upgrades and bosses passed.');
