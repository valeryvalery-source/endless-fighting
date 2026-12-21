// Run with node tests/mugen-route.cjs. No DOM or random seed overrides.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
for(const file of ['route','bestiary','transit','squad','supply','run'])require('../mugen/'+file+'.js');
const {make,traits,deal,places,tasks}=MugenRoute;
const {list}=MugenBeasts;
const {names}=MugenTransit;
const seen={places:new Set(),gates:new Set(),tasks:new Set(),types:new Set(),
  bosses:new Set(),devices:new Set(),rewards:new Set(),layouts:new Set()};
let total=0;

function bilingual(pair){
 assert(pair.every(s=>typeof s==='string'&&s.trim().length));
 assert(/\p{Script=Han}/u.test(pair[0])&&/[a-z]/i.test(pair[1]));
}
for(const pair of [...places,...names,...Object.values(tasks),...traits])bilingual(pair);
for(const b of list){
 bilingual([b.zh,b.en]);
 assert(b.hp>0&&Number.isFinite(b.hp)&&b.speed>0&&Number.isFinite(b.speed));
 assert.match(b.color,/^#[0-9a-f]{6}$/i);
 assert(b.style);
}
assert.equal(new Set(list.map(b=>b.zh)).size,list.length);
assert.equal(new Set(list.map(b=>b.en)).size,list.length);

// Trace a normal walking jump in an empty room, using real movement physics.
// A fighter can stop at any horizontal distance up to the descending edge.
const squad=['pan','jessie','lee'];
function jumpRanges(){
 const g=new MugenRun(squad),h=g.player,start=h.x,distances=[];
 g.room.platforms.length=0;
 for(let n=0;n<100;n++){
  const y=h.y;
  g.move(h,{jump:n===0,dir:1});
  for(let y0=Math.ceil(y);y0<=h.y;y0++)distances[308-y0]=h.x-start;
  if(h.ground)break;
 }
 return distances;
}
const reach=jumpRanges();

// Traverse the graph outward from the floor, so a pair of inaccessible
// shelves can't validate one another. No dash, jump pad or second jump needed.
function checkSurfaces(room,where){
 const floor={x:0,y:308,w:room.width};
 const reachable=new Set([floor]);
 for(const p of room.platforms)
  assert(p.y>0&&p.y<floor.y&&p.w>0&&p.x>=0&&p.x+p.w<=floor.w,where+' invalid shelf');
 for(const from of reachable)for(const to of room.platforms){
  const gap=Math.max(0,from.x-to.x-to.w,to.x-from.x-from.w);
  const rise=from.y-to.y;
  if(gap<=reach[rise])reachable.add(to);
 }
 const standable=({x,y})=>[...reachable].some(p=>y===p.y&&x>=p.x&&x<=p.x+p.w);
 for(const o of room.objects){
  assert(standable(o),where+' unreachable '+JSON.stringify(o));
  seen.devices.add(o.kind);
 }
 for(const m of room.waves.flat())
  assert(standable(m),where+' invalid spawn '+JSON.stringify(m));
 const pad=room.objects.find(o=>o.kind==='pad');
 const barrel=room.objects.find(o=>o.kind==='barrel');
 if(pad&&barrel&&pad.y===barrel.y)
  assert(Math.abs(pad.x-barrel.x)>=34,where+' oil drum obscures jump pad');
 const belts=room.objects.filter(o=>o.kind==='belt').sort((a,b)=>a.x-b.x);
 for(let i=1;i<belts.length;i++)
  assert(belts[i].x-belts[i-1].x>=(belts[i].w+belts[i-1].w)/2,where+' overlapping belts');
}

function inspect(level){
 const first=make(level,0),n=first.count;
 assert(n===6||n===7,'unexpected length at '+level);
 const biomes=new Set();
 for(let i=0;i<n;i++){
  const r=i?make(level,i):first,where='Level '+level+' room '+(i+1);
  total++;
  assert(r.index===i&&r.level===level&&r.count===n,where);
  assert.equal(r.rank,Math.ceil(level/10),where);
  assert.equal(r.major,level%10===0,where);
  assert.equal(r.boss,i===n-1,where);
  assert(r.width>640&&r.exit>160&&r.exit<r.width,where+' bad exit');
  assert(places[r.theme]&&names[r.gate]&&tasks[r.task],where+' missing scene or transfer');
  if(level<=3||level%251===0||level>4000)assert.deepEqual(make(level,i),r,where+' not reproducible');
  biomes.add(r.theme);
  seen.places.add(r.theme);seen.tasks.add(r.task);seen.gates.add(r.gate);
  seen.layouts.add(r.platforms.map(p=>p.y).join(','));
  checkSurfaces(r,where);
  const targets=r.objects.filter(o=>o.key);
  if(r.task==='relay'||r.task==='cache')
   assert(targets.some(o=>o.kind===(r.task==='relay'?'switch':'chest')),where+' missing objective');
  if(r.task==='hold')assert(r.objects.some(o=>o.kind==='beacon'),where+' missing beacon');
  if(r.task==='rush')assert(r.waves.length>=2,where+' missing reinforcements');
  if(r.task==='hunt')assert(r.waves.flat().some(m=>m.elite),where+' missing elite');
  assert(r.waves.length&&r.waves.every(w=>w.length),where+' empty wave');
  let bosses=0;
  for(const m of r.waves.flat()){
   assert(list[m.type],where+' unknown creature '+m.type);
   seen.types.add(m.type);
   if(m.type>=32){bosses++;seen.bosses.add(m.type)}
  }
  assert.equal(bosses,r.boss?1:0,where+' boss placement');
 }
 assert(biomes.size>=3,'too few different locations at '+level);
 for(const stacks of [0,4]){
  const perks=traits.map(()=>stacks),offers=deal(level,perks);
  assert.equal(offers.length,3);
  assert.equal(new Set(offers).size,3);
  if(stacks===4)assert(!offers.includes(4),'maxed dash upgrade offered');
  for(const idx of offers){assert(traits[idx]);seen.rewards.add(idx)}
 }
}

// Exercise actual landing, interaction and transfer logic through the first
// rank change. Only enemy defeats are simulated, without changing wave numbers.
function travel(){
 const g=new MugenRun(squad);
 for(let n=0;n<80&&g.level<=10;n++){
  const h=g.player,goal=g.objective,{level,index,boss,exit}=g.room;
  const where='Level '+level+' room '+(index+1);
  g.progress({use:true});
  assert(!g.open,where+' opened with live enemies');
  for(let k=0;k<400&&g.wave<g.room.waves.length;k++){
   g.mobs.length=0;
   g.progress({});
   assert(!g.open,where+' opened before the last wave');
  }
  assert.equal(g.wave,g.room.waves.length,where);
  g.mobs.length=0;
  g.progress({});
  if(goal){
   assert(!g.open,where+' opened without objective');
   h.x=goal.x;
   if(goal.y<308){
    for(let k=0;k<90;k++){
     g.move(h,{jump:k===0||k===21});
     if(h.ground)break;
    }
    assert.equal(h.y,goal.y,where+' cannot land at objective');
   }
   for(let k=0;k<300&&!goal.active;k++)g.device(goal,{use:true});
   assert(goal.active,where+' cannot activate objective');
   if(h.y<308)for(let k=0;k<90&&h.y<308;k++)g.move(h,{drop:k%20===0});
   assert.equal(h.y,308,where+' cannot descend');
  }
  h.x=exit;
  g.progress({use:true});
  assert.equal(g.state,'transit',where);
  for(let k=0;k<240&&g.state==='transit';k++)g.step({skip:n%2===1});
  assert.equal(g.level,boss?level+1:level,where);
  assert.equal(g.index,boss?0:index+1,where);
  assert.equal(g.record.rooms,n+1,where);
  assert.equal(g.record.cleared,g.level-1,where);
  if(boss){
   assert.equal(g.state,'upgrade',where);
   g.choose(g.choices[0]);
  }
  assert.equal(g.state,'run',where);
 }
 assert.equal(g.level,11);
 assert.equal(g.rank,2);
}
travel();
for(let level=1;level<=4000;level++)inspect(level);
for(const level of [99999,100000,100001,2147483647,2147483648,4294967297])inspect(level);
for(const [set,count] of [[seen.gates,names.length],[seen.places,places.length],
  [seen.tasks,Object.keys(tasks).length],[seen.rewards,traits.length],[seen.types,list.length]])
 assert.equal(set.size,count,'some route content can never appear');
assert(seen.types.size>=30&&seen.bosses.size>=6&&new Set(list.map(b=>b.style)).size>=12);
assert(seen.layouts.size>=4&&seen.devices.size>=10);
console.log('Mugen: '+total+' rooms, '+seen.places.size+' districts, '+seen.gates.size+
 ' transfers and '+seen.types.size+' enemies, including '+seen.bosses.size+' bosses, passed');
