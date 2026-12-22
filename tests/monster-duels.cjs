// Fixed-step exchanges with the real enemy, guard and posture code.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
for(const f of ['route','bestiary','predators','squad','supply','run'])require('../mugen/'+f+'.js');
function field(){
  const g=new MugenRun(['pan','jessie','sample']);
  const p=g.player;
  g.mobs=[];g.heroes=[p];g.objects=[];g.room.platforms=[];g.rand=()=>.4;
  Object.assign(p,{x:268,y:308,inv:0,face:-1,hp:10000,maxHp:10000});
  const add=(type,x,elite=false)=>Object.assign(g.spawn(type,x,308,elite),{awake:true});
  function step(){
    g.t++;
    for(const h of g.heroes)if(h.inv)h.inv--;
    for(const m of g.mobs){
      m.age++;
      if(m.stun)m.stun--;
      MugenAI.tick(g,m);
    }
    g.missiles();
  }
  function until(pred){
    for(let i=0;i<350&&!pred();i++)step();
    assert(pred(),'exchange stalled at frame '+g.t);
  }
  return {g,p,add,step,until};
}
// A quick read gives the player one opportunity to bait a backstep. A
// shield bearer plants its shield instead. Holding charge cannot freeze AI.
for(const type of [0,3]){
  const {p,add,step,until}=field();
  p.charging=true;
  const m=add(type,202);
  step();
  if(type===0)assert(m.evade>0&&m.x<202);
  else assert(m.shield>0&&!m.evade);
  until(()=>m.tell);
  assert(!m.evade);
  until(()=>m.exposed);
}
// A delayed strike taxes guard and has a longer recovery. Perfect guards
// and escaping the committed lane both remain possible.
for(const mode of ['plain','brace','break','evade']){
  const {g,p,add,until,step}=field();
  const m=add(0,231);
  p.guard=mode!=='plain';p.guardAge=16;
  if(mode==='break')p.stamina=25;
  until(()=>m.tell);
  assert.equal(m.heavy,mode!=='plain');
  assert(mode==='plain'?m.wind<23:m.wind>32);
  const face=m.face,tx=m.tx;
  if(mode==='evade'){p.guard=false;p.x=m.x-71}
  until(()=>m.swing);
  assert.equal(m.tx,tx);
  assert.equal(m.face,face);
  if(mode==='plain')assert(m.connected&&m.exposed===13);
  if(mode==='brace')assert(p.hp===p.maxHp&&p.stamina===61);
  if(mode==='break')assert(!p.guard&&p.hp<p.maxHp&&p.stamina===0);
  if(mode==='evade'){
    assert(!m.connected&&m.exposed>32&&p.hp===p.maxHp);
    const start=m.x;
    for(let n=0;n<20;n++)step();
    assert.equal(m.x,start);assert.equal(m.face,face);
    g.damage(p,m,1,{poiseDamage:10});
    assert.equal(m.poise,m.maxPoise-13);
  }
}
// No target is pinned under simultaneous close-up tells, even when
// several hounds can reach at once. A shooter can still cover the pack.
{
  const {p,add,step}=field();
  const pack=[add(0,222),add(0,314),add(0,211)],gunner=add(1,95);
  let overlapping=false;
  const attacks=new Set();
  for(let n=0;n<500;n++){
    step();
    const active=pack.filter(m=>m.tell||m.travel);
    assert(active.length<=1);
    if(active.length&&gunner.tell)overlapping=true;
    for(const m of active)attacks.add(m);
  }
  assert(overlapping&&attacks.size>=2&&p.hp<p.maxHp);
}
// An unoccupied teammate nearby draws an attack of their own.
{
  const {g,p,add,until}=field();
  const ally={...p,x:p.x+25};
  g.heroes.push(ally);
  const a=add(0,222),b=add(0,230);
  until(()=>a.tell&&b.tell);
  assert.notEqual(a.prey,b.prey);
}
// A hook can inflict real damage through hyperarmor, but cannot drag
// the target while the buff lasts. A normal target gets pulled in.
for(const hyper of [0,60]){
  const {p,add,until}=field();
  const m=add(24,160);
  p.hyper=hyper;
  until(()=>m.swing);
  assert(p.hp<p.maxHp);
  assert(hyper?p.drift===0:p.drift<0);
}
console.log('Committed tells, stance breaks, guard pressure, flanking, pack spacing and hook resistance passed.');
