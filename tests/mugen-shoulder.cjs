// node tests/mugen-shoulder.cjs
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const file of ['route','bestiary','predators','squad','supply','locker','styles','melee','ranged','core','arena','arena-view','run','atlas'])
  require('../mugen/'+file+'.js');

function arena(id,weapon,yaw=0){
 const ids=[id,...['pan','jessie','sample'].filter(v=>v!==id).slice(0,2)];
 const g=new MugenRun(ids);g.seed=848;
 if(MugenGear.blades[weapon])assert(g.depot.armBlade(0,weapon));
 else if(weapon!=='side'){g.depot.give(0,weapon);assert(g.depot.draw(0,weapon))}
 assert(g.selectNode(g.chart[0][0]));
 g.index=g.room.count-1;g.enter();g.nextScene();
 const p=g.player,m=g.mobs[0];
 g.heroes.slice(1).forEach((h,i)=>Object.assign(h,{x:310,z:i?212:-212,stun:350}));
 g.arena.yaw=yaw;
 Object.assign(p,{x:427,z:0,energy:100,heading:yaw,face:Math.cos(yaw)<0?-1:1});
 Object.assign(m,{x:p.x+Math.cos(yaw)*95,z:p.z+Math.sin(yaw)*95,rethink:380});
 return {g,p,m};
}
const pose=MugenArenaView.pose;
// At each contact the camera uses the committed loadout. Even the longest
// supers run on authored time and can cross a beat between two game frames.
for(const {id} of endlessCast.filter(f=>!f.versusOnly&&f.id!=='x')){
 for(const tool of ['axe','court']){
   const {g,p}=arena(id,tool);
   g.step({u:true});
   assert.equal(p.action.key,'U');
   const beats=MugenSquad.superBeats(p);
   while(p.action){
     const k=pose(p,g.t);
     assert(k.special&&Number.isFinite(k.twist+k.drop+k.drive+k.follow+k.hitWeight));
     assert.equal(k.gun||k.tool,tool);
     if(beats.includes(p.action.time))assert.equal(k.hitWeight,1);
     g.step({});
   }
 }
}
for(const id of ['zenith','river','pan','fei']){
 const hits=[];
 for(let i=0;i<8;i++){
   const {g,m}=arena(id,'plasma',i*Math.PI/4);
   for(let n=0;n<160;n++)g.step({u:n===0});
   hits.push(m.maxHp-m.hp);
 }
 assert(hits[0]>0&&hits.every(n=>n===hits[0]),id+' '+hits);
}
{
 const {g,p,m}=arena('pan','great',Math.PI/2);
 for(let i=0;i<36;i++)g.step({k:true});
 const wind=pose(p,g.t);
 assert(wind.wind>.99&&wind.drop>0);
 for(let i=0;i<28&&!g.arena.kick;i++)g.step({});
 const hit=g.arena.kick;
 assert.equal(hit.kind,'slam');
 assert.equal(hit.z,m.z);
 assert.equal(p.action.time,p.action.start);
 assert.equal(pose(p,g.t).hitWeight,1);
 assert(g.freeze>=6&&m.chip>m.hp);
 const time=g.t;
 for(let i=0;i<6;i++)g.step({});
 assert.equal(g.t,time);
 for(let i=0;i<6;i++)g.step({});
 assert(pose(p,g.t).follow>.6);
 for(let i=0;i<26;i++)g.step({});
 assert.equal(g.arena.kick,null);
 assert.equal(g.arena.impacts.length,0);
 assert.equal(m.chip,m.hp);
}
{
 const {g,p,m}=arena('fei','nova');
 for(let n=0;n<16;n++){
   g.step({u:n===0});
   if(p.action.time===8)assert(!pose(p,g.t).front);
   if(p.action.time===14)assert(pose(p,g.t).front);
 }
 const e=g.arena;
 for(let i=0;i<5;i++)e.impact(p,m,{projectile:true},5,false,false);
 assert.equal(e.impacts.filter(hit=>hit.t===g.t&&hit.b===m).length,1);
}
console.log('MUGEN shoulder camera: held weapons, contacts, orientation, recoil and hit-stop passed.');
