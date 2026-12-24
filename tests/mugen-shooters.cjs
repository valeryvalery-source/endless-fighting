// Feed the actual quantized input format into independent local viewpoints.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../mugen/route.js');require('../mugen/breach.js');
const heroes=['pan','sample','lee'],neutral=[0,0,0,0,0,0];
function board(n,side){
 const end=[],opt={seed:123,stage:1,index:1,theme:2,hero:heroes[0],
  crew:heroes.map(hero=>({hero})),coop:n===1?null:{names:['A','B','C'].slice(0,n),side},
  onExit:()=>end.push('exit'),onFinish:(win,score)=>end.push([win,score])};
 const g=new MugenBoarding(opt);
 return Object.assign(Object.create(MugenBreach.prototype),{opt,g,end,view:g.view(side),mode:'play',clear(){},overlay(){},draw(){}});
}
function aim(g,h){
 const p=h.p,d=e=>Math.hypot(e.x-p.x,e.y-p.y);
 const target=g.foes.filter(e=>g.visible(p,e)).sort((a,b)=>d(a)-d(b))[0],a=target||g.door;
 const theta=Math.atan2(a.y-p.y,a.x-p.x)-p.a,angle=Math.atan2(Math.sin(theta),Math.cos(theta));
 return [!target&&Math.abs(angle)<.01&&p.x<15?100:0,0,0,Math.round(Math.max(-.07,Math.min(.07,angle))*10000),0,
  (target&&Math.abs(angle)<.06?1:0)+(target&&d(target)<3.25?8:0)];
}
function snapshot(g){return [g.tick,g.team,g.foes,g.shots,g.wave,g.kills,g.score,g.done,g.won]}
for(const n of [1,2,3]){
 const test=board(n,n-1),t=test.g;
 assert.deepEqual(t.team.map(h=>h.hero),heroes.slice(0,n));
 assert.equal(t.total,18);
 assert.equal(test.view.p,t.team.at(-1).p);
 test.netStep(t.team.map((h,i)=>[100,0,0,100*i,0,i===n-1?1:0]));
 assert.equal(test.view.mag,9);assert.equal(new Set(t.team.map(h=>h.p.a)).size,n);
 test.netStep(t.team.map((h,i)=>i===n-1?[0,0,0,0,0,4]:neutral));
 assert(test.view.reload>0);
 if(n>1){
  assert.equal(t.mag,10);assert.equal(t.reload,0);
  t.team.at(-1).hp=0;assert.equal(test.view.p,t.team[0].p);
  t.foes=[];t.kills=t.batch;test.netStep(t.team.map(()=>neutral));
  assert.equal(test.view.hp,40);assert.equal(test.view.p,t.team.at(-1).p);
 }
 test.leave(true);test.leave(true);assert.deepEqual(test.end,['exit']);
 const tick=t.tick;test.netStep(t.team.map(()=>neutral));assert.equal(t.tick,tick);
 const peers=Array.from({length:n},(_,i)=>board(n,i)),g=peers[0].g;
 for(let i=0;i<4500&&!g.done;i++){
  const pads=g.team.map(h=>aim(g,h));
  for(const p of peers){
   assert(pads.every(k=>p.netValid(k)));p.netStep(pads);
   if(i%32===0)assert.deepEqual(snapshot(p.g),snapshot(g));
  }
 }
 assert(g.won);assert.equal(g.kills,g.total);assert.equal(g.wave,3);
 for(const p of peers){
  assert.deepEqual(snapshot(p.g),snapshot(g));assert.equal(p.mode,'result');
  p.play();p.leave(true);assert.deepEqual(p.end,[[true,g.score]]);
 }
 console.log(n+'P',g.tick,'frames',g.team.map(h=>[h.kills,h.hp]));
}
