// MUGEN enemy firearms. Verify actual projectile ownership, counterplay,
// and deterministic equipment independent of the order of previous fights.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
for(const id of ['route','bestiary','squad','predators','supply','run'])require('../mugen/'+id+'.js');
const team=['pan','jessie','sample'];
const types=['rifle','shotgun','cannon'];
const seen=new Set();
for(let level=1;level<=24;level++){
  const g=new MugenRun(team);
  g.level=level;g.enter();
  const composition=()=>g.mobs.map(m=>[m.type,m.weapon]);
  const first=composition();
  for(const m of g.mobs)if(m.weapon)seen.add(m.weapon);
  const equipped=g.mobs.filter(m=>m.weapon);
  assert(equipped.length>=1&&equipped.length<=2);
  assert.equal(new Set(equipped.map(m=>m.weapon)).size,equipped.length);
  for(let i=0;i<level;i++)g.rand();
  g.enter();
  assert.deepEqual(composition(),first);
  g.index=g.room.count-1;g.enter();
  assert(g.room.boss&&g.mobs.every(m=>!m.weapon));
}
assert.deepEqual([...seen].sort(),types.slice().sort());

function setup(weapon,type=1,x=140){
  const g=new MugenRun(team),h=g.player,shots=[];
  g.heroes=[h];g.mobs=[];
  Object.assign(h,{inv:0,hp:2000,maxHp:2000,x:260,y:308,face:-1,vx:0,vy:0});
  const m=g.spawn(type,x,308);
  Object.assign(m,{weapon,awake:true});
  const create=g.enemyShot.bind(g);
  g.enemyShot=(...args)=>{
    const [owner,x,y,vx,vy,dmg,opt]=args;
    assert.equal(owner,m);
    assert.equal(opt.firearm,weapon);
    assert([x,y,vx,vy,dmg].every(Number.isFinite));
    assert(dmg>0&&opt.life>0);
    shots.push({x,y,vx,vy,t:g.t});
    return create(...args);
  };
  function step(){
    g.t++;m.age++;
    if(h.inv)h.inv--;
    if(m.stun)m.stun--;
    MugenAI.tick(g,m);
    g.missiles();
  }
  function until(test){
    for(let i=0;i<350&&!test();i++)step();
    assert(test(),weapon+' stalled');
  }
  return {g,m,h,shots,step,until};
}

for(const weapon of types){
  // Ground, flying and shielded beasts can all draw and reload each weapon.
  for(const type of [1,2,3,7,12,17,25]){
    const {until,step,m,h,shots}=setup(weapon,type);
    until(()=>m.tell);
    assert(m.tell>=24&&m.skill===weapon&&!shots.length);
    until(()=>m.gunReload>0);
    assert(h.hp<2000||weapon==='cannon');
    assert.equal(m.gunMag,0);
    const capacity={rifle:6,shotgun:2,cannon:1}[weapon];
    const count=capacity*(weapon==='shotgun'?5:1);
    assert.equal(shots.length,count);
    if(weapon==='rifle'){
      assert.equal(shots[2].t-shots[0].t,14);
      assert(shots[3].t-shots[2].t>50);
    }
    if(weapon==='shotgun'){
      assert.equal(shots[4].t,shots[0].t);
      assert.equal(new Set(shots.slice(0,5).map(s=>s.vy)).size,5);
    }
    const load=m.gunReload,sx=m.x;
    for(let i=0;i<28;i++)step();
    assert.equal(m.x,sx);assert.equal(m.gunReload,load-28);
    m.stun=5;step();
    assert.equal(m.gunReload,load);
    until(()=>!m.gunReload);
    assert.equal(m.gunMag,capacity);
    assert.equal(shots.length,count);
    until(()=>shots.length>count);
  }
  // A telegraph never retargets mid-cast. Dash out or stagger before release.
  const {until,m,h,shots}=setup(weapon);
  until(()=>m.tell);
  h.y=160;
  until(()=>shots.length);
  assert(shots.some(s=>Math.abs(s.vy/s.vx)<.1));
  const b=setup(weapon);
  b.until(()=>b.m.tell);
  const mag=b.m.gunMag;
  b.m.stun=5;
  b.step();
  assert(!b.m.tell&&!b.shots.length&&b.m.gunMag===mag);
  const block=setup(weapon);
  block.h.guard=true;block.h.guardAge=11;
  block.until(()=>block.shots.length&&block.h.inv);
  assert.equal(block.h.hp,2000);
}
// A locked warning is harmless when its owner has scrolled offscreen.
{
  const {g,m,shots,until}=setup('cannon');
  until(()=>m.tell);
  g.cam=m.x+30;
  until(()=>!m.tell);
  assert.equal(shots.length,0);assert.equal(m.gunMag,1);
}
// Parrying the projectile creates a player-owned reflected round.
{
  const {g,h,until}=setup('rifle');
  h.guard=true;h.guardAge=1;
  until(()=>g.shots.some(s=>s.h===h&&s.vx<0));
  assert.equal(h.hp,2000);
}
// Stagger between rounds cancels the rest of the burst without taking ammo.
{
  const {m,shots,until,step}=setup('rifle');
  until(()=>shots.length);
  m.stun=8;
  for(let i=0;i<17;i++)step();
  assert.equal(shots.length,1);assert.equal(m.gunMag,5);assert.equal(m.gunBurst,0);
}
console.log('MUGEN enemy equipment, aim, bursts, spread, magazine, guards and punishable reloads passed');
