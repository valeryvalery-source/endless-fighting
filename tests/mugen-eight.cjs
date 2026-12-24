'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');require('../combat.js');
for(const part of ['route','bestiary','predators','squad','supply','locker','run','atlas'])require('../mugen/'+part+'.js');
const ids=['pan','jessie','sample'];
const sim=new MugenRun(ids);sim.seed=32;
const seen=new Set();
for(let i=0;i<24;i++){
 const before=sim.pressure;
 const opt=MugenAtlas.choices(sim.chart,sim.path);
 const n=opt.find(a=>i===3&&a.kind==='shop')||opt.find(a=>a.kind==='battle')||opt[0];
 assert(sim.selectNode(n));
 assert.equal(sim.pressure,i);
 assert(sim.pressure>=before);
 assert.equal(sim.threat,1+.04*i);
 assert.equal(sim.buffFactor,1-.02*i);
 assert.equal(sim.attackRate,1+.03*i);
 assert.equal(sim.penalty,1+.035*i);
 const load=new MugenRun(ids,sim.entry);
 assert.deepEqual(load.node,sim.node);
 if(i===3)assert.equal(load.stop,'sam');
 if(n.kind==='battle'){
   const rooms=sim.node.scenes.map((_,j)=>MugenRoute.make(sim.level,j,sim.node));
   assert.equal(rooms.some(r=>r.cabin),rooms.length>=4);
   for(const r of rooms)if(r.cabin){
     assert(!r.boss&&r.scene==='fight');
     seen.add(r.cabin);
   }
   assert.equal(rooms.filter(r=>r.scene==='fight').length,rooms.length-1);
   const pilot=sim.player;pilot.inv=0;pilot.hp=pilot.maxHp;
   sim.hurt(pilot,12,0,{attacker:{style:'lob'}});
   assert.equal(pilot.poison,Math.round(240*sim.penalty));
 }
 sim.completeNode();
 if(i%8===7){
   assert.equal(sim.state,'upgrade');
   sim.choose(sim.choices[0]);
 }else assert.equal(sim.state,'run');
}
assert.equal(seen.size,2);
assert.equal(sim.record.cleared,3);
// A four-stop save keeps its old rails until its next page.
const save=new MugenRun(ids).entry;
delete save.routeLength;save.path=['1-0-0'];save.stop='atlas';
const legacy=new MugenRun(ids,save);
for(let i=1;i<4;i++){
 assert.equal(legacy.chart.length,4);
 const choices=MugenAtlas.choices(legacy.chart,legacy.path);
 assert(legacy.selectNode(choices[0]));
 legacy.completeNode();
}
assert.equal(legacy.level,2);assert.equal(legacy.chart.length,8);
console.log('Eight-stop pages, continuous pressure, cabin allocation and four-stop migration passed.');
