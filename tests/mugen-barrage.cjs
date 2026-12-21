'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../mugen/barrage.js');
const {Flight}=MugenBarrage;
for(const portrait of [false,true]) {
 const g=new Flight({level:1},portrait),s=g.ship;
 // Grazing is measured from the core, once per projectile. Wings are safe.
 g.shot(s.x+9,s.y,0,0);
 g.step();g.step();
 assert.equal(g.graze,1);assert.equal(g.hp,3);
 g.shot(s.x,s.y,0,0);
 g.shot(s.x,s.y,0,0);
 g.step();
 assert.equal(g.hp,2);
 assert(s.inv>0);
 g.aid.push({x:s.x,y:s.y,vy:0});
 g.step();assert.equal(g.hp,3);
 s.inv=0;
 g.shot(s.x,s.y,0,0);
 g.step(1,0,false,true);
 const cd=s.cd;
 assert(s.inv>0&&cd>0);assert.equal(g.hp,3);
 g.step(1,0,false,true);assert.equal(s.cd,cd-1);
 const x=s.x/g.w,y=s.y/g.h;
 g.resize(!portrait);
 assert(Math.abs(s.x/g.w-x)<.00001&&Math.abs(s.y/g.h-y)<.00001);
}
for(const portrait of [false,true])for(const level of [1,2,3,15]){
 const run=new Flight({level,seed:27},portrait);
 const drones=new Set(), warnings=new Set(),gifts=new Set();
 // A shielded pass checks the timeline at every speed and on both layouts.
 run.ship.inv=1500;
 let count=0;
 while(!run.done&&run.f<1450){
   run.step();
   for(const d of run.drones)if(d.fire)drones.add(d.type);
   for(const g of run.gates)warnings.add(g);
   for(const a of run.aid)gifts.add(a);
   count=Math.max(count,run.shots.length);
   assert(run.shots.every(a=>Number.isFinite(a.x+a.y+a.vx+a.vy)));
 }
 assert(run.done&&run.hp===3&&run.f===24*60);
 assert.equal(drones.size,3);assert.equal(warnings.size,6);
 assert(gifts.size>=2&&count>=20&&count<240);
 run.step();assert.equal(run.f,1440);
 const inactive=new Flight({level,seed:27},portrait);
 for(let n=0;n<1440;n++)inactive.step();
 assert(inactive.done&&inactive.hp===0&&inactive.f<1440);
}
console.log('Starport Run core, graze, repairs, dash, rotation, waves and completion passed.');
