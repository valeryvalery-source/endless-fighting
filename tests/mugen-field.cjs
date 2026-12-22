// Seeded stage events and their actual collision/interaction rules.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
for(const file of ['route','bestiary','squad','predators','supply','run'])require('../mugen/'+file+'.js');

const scenes=['fight','breach','fight','maze','fight','swarm','fight','runner','fight','fight'];
const decks=new Set(),found=Array.from({length:8},()=>new Set());
for(let n=0;n<4096;n++){
 const node={seed:7081*n+144,depth:n%4,theme:n%8,count:scenes.length,scenes};
 const level=n%40+1,goals=[];
 for(const [i,scene] of scenes.entries()){
   const room=MugenRoute.make(level,i,node);
   if(n<16)assert.deepEqual(room,MugenRoute.make(level,i,node));
   const machines=room.objects.filter(o=>o.field);
   if(scene!=='fight'||room.boss){
     assert.equal(machines.length,0);
     continue;
   }
   goals.push(room.task);
   assert.equal(machines.length,1,'seed '+node.seed+', room '+i);
   const [machine]=machines;
   found[room.theme].add(machine.kind);
   assert.equal(machine.y,308);
   assert(machine.x>=72&&machine.x<room.exit-78);
   for(const o of room.objects)if(o!==machine&&o.y===machine.y){
     const safe={saw:146,belt:116,beacon:125}[o.kind]||87;
     assert(Math.abs(o.x-machine.x)>=safe,o.kind+' blocks a station');
   }
 }
 assert.equal(goals[0],'sweep');
 assert.equal(new Set(goals).size,5);
 decks.add(goals.join());
}
assert.equal(decks.size,24);
assert(found.every(pair=>pair.size===2));
assert.equal(new Set(found.flatMap(pair=>[...pair])).size,4);

function setup(kind){
 const g=new MugenRun(['pan','jessie','sample']);
 const o={kind,field:true,x:420,y:308,offset:0,active:false};
 g.objects=[o];
 const p=g.player;
 Object.assign(p,{x:o.x,y:o.y,ground:true});
 for(const h of g.heroes){h.cd=123;h.energy=0}
 const m=g.mobs[0];
 Object.assign(m,{x:540,y:308,hp:1000,awake:true});
 g.mobs=[m];
 g.t=0;
 return {g,o,p,m};
}
const use={use:true};
{
 const {g,o,p}=setup('beat');
 p.ground=false;g.devices(use);assert(!g.prompt&&!o.active);
 p.ground=true;p.stun=3;g.devices(use);assert(!o.active);
 p.stun=0;
 const h=g.heroes[1];
 Object.assign(h,{x:p.x,y:p.y,hp:0});
 g.devices(use);assert(!o.active&&h.rescue===1,'revive should take priority');
 h.hp=12;
 g.devices({});assert.equal(g.prompt.station,o);
 g.devices(use);
 assert(g.heroes.every(h=>h.energy===15&&h.cd===123));
 g.t=57;g.devices(use);assert.equal(p.energy,15,'one use per room');
}
{
 const {g}=setup('beat');
 g.t=57;g.devices(use);
 assert(g.heroes.every(h=>h.energy===30&&h.cd===0));
}
{
 const {g,o,p,m}=setup('mirror');
 const shot=()=>g.enemyShot(m,g.player.x+52,g.player.y-31,-3,0,4);
 shot();g.enemyShot(m,p.x+120,p.y-31,-3,0,4);
 g.devices(use);
 assert.equal(g.shots.length,2);
 const reflected=g.shots.find(s=>s.h===p);
 assert(reflected.vx>0&&reflected.opt.environment);
 assert.equal(g.shots.filter(s=>s.m).length,1);
 g.swap(1,true);shot();g.devices({});
 assert(g.shots.some(s=>s.h===g.player));
 assert.equal(o.cx,g.player.x);
 for(let i=2;i<240;i++)g.devices({});
 assert.equal(o.remaining,0);
 shot();g.devices(use);
 assert.equal(g.shots.filter(s=>s.m).length,2,'shield expired');
}
{
 const {g,o,m}=setup('gravity');
 const distant={...m,x:700},boss={...m,boss:true},sleeping={...m,awake:false};
 g.mobs.push(distant,boss,sleeping);
 for(let i=0;i<96;i++)g.devices(use);
 assert(Math.abs(m.x-o.x)<1&&m.freeze===78&&m.hp<1000);
 assert.equal(distant.x,700);
 assert.equal(boss.x,540);
 assert.equal(sleeping.x,540);
}
{
 const {g,o,m}=setup('tide');
 const barrel={kind:'barrel',x:o.x-195,y:308,active:false};
 g.objects.push(barrel);
 g.devices(use);
 assert(!barrel.active&&m.hp===1000);
 for(let i=1;i<70;i++)g.devices({});
 assert(barrel.active);
 assert.equal(m.hp,981,'one hit per enemy');
 assert.equal(m.burn,90);
 assert.equal(o.reach,350);
}
console.log('Mugen field: 20,480 rooms, all 24 objective orders, four devices and revive priority passed');
