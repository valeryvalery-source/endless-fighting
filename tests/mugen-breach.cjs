const assert=require('node:assert/strict');
global.window=global;
require('../mugen/route.js');
require('../mugen/breach.js');
const make=(seed=1,stage=1,index=1)=>new MugenBoarding({theme:seed%8,seed,index,stage});
const area=new Set(),layout=new Set();
for(let seed=1;seed<=300;seed++){
 const g=make(seed*1999,1+seed%12,7);
 area.add(g.area);layout.add(g.layout);
 g.flood();
 assert(g.empty(g.p.x,g.p.y));
 assert(g.visible(g.p,g.door));
 assert(g.foes.length<=10);
 for(const e of g.foes){
  assert(g.empty(e.x,e.y));
  assert(g.radar[Math.floor(e.y)*17+Math.floor(e.x)]>0);
 }
}
assert.equal(area.size,4);assert.equal(layout.size,3);
const dry=make();
dry.foes=[];
for(let i=0;i<82;i++)dry.step({fire:true});
assert.deepEqual([dry.mag,dry.reserve,dry.reload],[0,40,57]);
for(let i=0;i<57;i++)dry.step();
assert.deepEqual([dry.mag,dry.reserve,dry.reload],[10,30,0]);
dry.mag=4;dry.reserve=2;dry.step({reload:true});
for(let i=0;i<57;i++)dry.step();
assert.deepEqual([dry.mag,dry.reserve,dry.reload],[6,0,0]);
const cover=make(),foe=cover.foes[0];
cover.foes=[foe];Object.assign(foe,{x:6.5,y:3.5});
Object.assign(cover.p,{x:4.5,y:3.5});
assert(!cover.visible(foe,cover.p));assert(!cover.aim(true));
cover.step({q:true,fire:true});
assert.equal(foe.hp,2);assert.equal(cover.pulse,195);
cover.mag=cover.reserve=0;
for(let i=0;i<400;i++)cover.step({q:true});
assert.equal(cover.foes.length,0);
assert.equal(cover.reload,0);
const ambush=make();
for(let i=0;i<2200&&!ambush.done;i++)ambush.step();
assert(ambush.done&&!ambush.won);
const angle=t=>Math.atan2(Math.sin(t),Math.cos(t));
let minHp=100;
for(let seed=0;seed<60;seed++){
 const g=make(173*seed,1+seed%8,1+seed%6),p=g.p;
 const range=e=>Math.hypot(e.x-p.x,e.y-p.y);
 for(let i=0;i<1500&&!g.done;i++){
  const target=g.foes.filter(e=>g.visible(p,e)).sort((a,b)=>range(a)-range(b))[0];
  const aim=target||g.door;
  const turn=angle(Math.atan2(aim.y-p.y,aim.x-p.x)-p.a);
  const walk=!target&&Math.abs(turn)<.01&&p.x<15;
  g.step({pan:Math.max(-.07,Math.min(.07,turn)),fire:target&&Math.abs(turn)<.06,
    q:target&&range(target)<3.25,forward:walk?1:0,assist:true});
 }
 assert(g.won&&g.hp>0,'seed '+seed+' hp '+g.hp+' left '+JSON.stringify(g.foes));
 const t=g.tick;g.step({fire:true});assert.equal(g.tick,t);
 minHp=Math.min(g.hp,minHp);
}
console.log('PASS boarding layouts, reload, EMP, defeat, cover and 60 simulated escapes. Lowest HP',minHp);
