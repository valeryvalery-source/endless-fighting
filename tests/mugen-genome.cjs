'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
for(const file of ['route','bestiary','squad','predators','supply','run'])require('../mugen/'+file+'.js');
const g=new MugenRun(['pan','sample','jessie']);
g.node={seed:62652,count:5,scenes:Array(5).fill('fight'),depth:3,theme:3,event:'battle'};
g.enter();
const roster=()=>g.mobs.map(m=>[m.zh,m.maxHp,m.maxPoise,m.speed,m.color,m.genome,m.weapon]);
const first=roster();
assert(first.every(a=>a[5]));
for(let i=0;i<99;i++)g.rand();
g.enter();assert.deepEqual(roster(),first,'reloading keeps the wave and enemy traits');
g.index=4;g.enter();
assert(g.mobs[0].boss&&!g.mobs[0].genome);
g.index=0;g.enter();
const hero=g.player;
g.heroes=[hero];hero.x=266;hero.y=308;hero.hp=hero.maxHp=99999;
const seen=new Set(),near=new Set(),far=new Set();
function windup(m,dist){
  const b=structuredClone(m);
  Object.assign(b,{x:hero.x-dist,y:308,awake:true,wait:0,cycle:1,brood:0,rest:0,jumpWait:0});
  g.mobs=[b];g.effects=[];g.shots=[];
  for(let i=0;i<45&&!b.tell;i++){g.t++;b.age++;MugenAI.tick(g,b)}
  const skill=dist===28?m.genome.near:m.genome.far;
  assert.equal(b.skill,skill,b.en+' should use '+skill);
  for(let i=0;i<130&&(b.tell||b.travel);i++){g.t++;b.age++;MugenAI.tick(g,b)}
  assert(!b.tell&&!b.travel&&Number.isFinite(b.x+b.y));
  for(const a of g.shots)assert(Number.isFinite(a.x+a.y+a.vx+a.vy));
}
for(let type=0;type<32;type++){
 const forms=new Set(),species=MugenBeasts.list[type];
 for(let i=0;i<170;i++){
   g.room.seed=778*i+5;g.room.theme=i%8;
   g.mobs=[];g.serial=0;
   const m=g.spawn(type,168,308,i%4===0);
   const a=m.genome;
   assert(a&&m.hp===m.maxHp&&m.maxPoise===m.poise);
   assert(m.speed>.75*species.speed&&m.speed<1.3*species.speed);
   assert(m.attackScale>.85&&m.attackScale<1.15);
   assert.equal(m.style,species.style);assert.notEqual(a.far,m.style);assert.notEqual(a.near,m.style);
   if(!forms.has(a.form)){
     windup(m,28);windup(m,135);forms.add(a.form);
   }
   near.add(a.near);far.add(a.far);seen.add([type,a.form,a.tone,a.growth].join('/'));
 }
 assert.equal(forms.size,6);
}
assert(seen.size>1500&&near.size>=5&&far.size>=6);
console.log('Generated',seen.size,'seeded silhouettes and pigments. All 32 species × 6 forms attack, switch ranges and recover.');
