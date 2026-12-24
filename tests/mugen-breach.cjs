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
 assert.equal(g.foes.length,g.batch);
 assert.equal(g.total,3*(6+Math.min(4,Math.floor((1+seed%12)/2)+1)));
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
// Each drone has a different heavy. Advance a real fight at 60 Hz, including
// the first wind-up tick, to catch re-aiming and uninterruptible casts.
const wait=(g,n,k={})=>{while(n-->0)g.step(k)};
function duel(type,range=3){
 const g=make(),e=g.foes[0];
 g.foes=[e];
 Object.assign(e,{type,hp:type+2,cool:0,x:g.p.x+range,y:g.p.y});
 g.step();
 assert(e.heavy&&e.charge>=60);
 return g;
}
for(const type of [0,1,2]){
 const g=duel(type),e=g.foes[0];
 wait(g,e.charge-1);
 assert(!g.shots.length&&g.hp===100);
 g.step();
 assert.equal(g.shots.length,[1,5,1][type]);
 wait(g,40);
 assert.equal(g.hp,100-[26,19,34][type]);
 const dodge=duel(type,8.3);
 wait(dodge,18);
 wait(dodge,48,{side:1});
 wait(dodge,123);
 assert.equal(dodge.hp,100);
 for(const key of ['fire','q']){
  const stop=duel(type);
  wait(stop,stop.foes[0].charge-1);
  stop.step({[key]:true,assist:true});
  assert(!stop.foes.length||stop.foes[0].stun&&!stop.foes[0].heavy);
  wait(stop,50);
  assert(!stop.shots.length&&stop.hp===100);
 }
}
const hidden=duel(0,4.4);
Object.assign(hidden.p,{x:4.5,y:3.5});
Object.assign(hidden.foes[0],{x:6.5,y:3.5});
hidden.step();
assert(!hidden.foes[0].heavy&&!hidden.foes[0].charge);
const squad=make();
for(const e of squad.foes)e.cool=0;
squad.step();
assert.equal(squad.foes.filter(e=>e.heavy).length,1);
const shell=duel(2);
wait(shell,shell.foes[0].charge);
shell.step({q:true});
wait(shell,50);
assert(!shell.shots.length&&shell.hp===100);
// The blast is within range, but a bulkhead separates player and impact.
const splash=duel(2);
wait(splash,splash.foes[0].charge);
const mark={x:6.32,y:4.45};
Object.assign(splash.shots[0],mark,{mark});
Object.assign(splash.p,{x:5.57,y:5.32});
assert(splash.empty(mark.x,mark.y)&&splash.empty(splash.p.x,splash.p.y));
assert(!splash.visible(splash.p,mark));
splash.step();
assert(!splash.shots.length&&splash.hp===100&&splash.fx.some(e=>e.blast));
const angle=t=>Math.atan2(Math.sin(t),Math.cos(t));
let minHp=100;
for(let seed=0;seed<60;seed++){
 const g=make(173*seed,1+seed%8,1+seed%6),p=g.p;
 const range=e=>Math.hypot(e.x-p.x,e.y-p.y);
 for(let i=0;i<4500&&!g.done;i++){
  const target=g.foes.filter(e=>g.visible(p,e)).sort((a,b)=>range(a)-range(b))[0];
  const aim=target||g.door;
  const turn=angle(Math.atan2(aim.y-p.y,aim.x-p.x)-p.a);
  const walk=!target&&Math.abs(turn)<.01&&p.x<15;
  g.step({pan:Math.max(-.07,Math.min(.07,turn)),fire:target&&Math.abs(turn)<.06,
    q:target&&range(target)<3.25,forward:walk?1:0,assist:true});
 }
 assert(g.won&&g.hp>0,'seed '+seed+' hp '+g.hp+' left '+JSON.stringify(g.foes));
 assert.equal(g.kills,g.total);assert.equal(g.wave,3);
 const t=g.tick;g.step({fire:true});assert.equal(g.tick,t);
 minHp=Math.min(g.hp,minHp);
}
console.log('PASS boarding layouts, reload, heavy attacks, interrupts, EMP, defeat, cover and 60 simulated escapes. Lowest HP',minHp);
