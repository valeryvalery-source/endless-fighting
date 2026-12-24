// node tests/mugen-held.cjs
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const file of ['route','bestiary','predators','squad','supply','arena','run'])
  require('../mugen/'+file+'.js');

const {tick,superBeats}=MugenSquad;
function cast(id,weapon){
  const team=[id,...['pan','lee','jessie'].filter(k=>k!==id).slice(0,2)];
  const g=new MugenRun(team),h=g.player;
  if(MugenGear.blades[weapon])assert(g.depot.armBlade(0,weapon));
  else if(weapon){
    if(weapon!=='ruler')g.depot.give(0,weapon);
    assert(g.depot.draw(0,weapon));
  }
  h.armory.rounds=0;h.energy=100;
  g.objects=[];g.mobs=[];
  return {g,h};
}

// All hero clocks use the equipped sprite; U must never become a J action.
const ctx=new Proxy({globalAlpha:1},{get:(o,k)=>o[k]??(()=>{})});
for(const {id} of endlessCast.filter(a=>!a.versusOnly&&a.id!=='x')){
  for(const weapon of [null,'court','great','knife','plasma','axe',...(id==='sample'?['ruler']:[])]){
    const {g,h}=cast(id,weapon);
    const start=MugenGear.current(h);
    tick(g,h,{u:true});
    const a=h.action;
    assert.equal(a.key,'U');
    assert.deepEqual(a.held,{id:start,gun:h.primary?h.model:null,tool:h.rulerMode?'ruler':h.knife?h.meleeId:null});
    const beats=superBeats(h);
    assert(beats.length&&beats.every((v,i)=>v>(beats[i-1]||0)&&v<a.def.length-1));
    let draws=0;
    global.drawFighter=(c,name,pose,t,p,f)=>{
      assert.equal(name,id);
      assert(p>=0&&p<=1);
      if(h.knife&&!h.rulerMode)assert.equal(f.fieldKnife,MugenGear.blades[weapon||h.meleeId].color);
      if(h.rulerMode)assert(f.rulerMode&&pose!=='ultimate');
      if(h.primary)assert.equal(f.fieldGun,weapon);
      if(id==='fei'&&start==='side')assert(!f.fieldGun&&pose!=='ultimate');
      draws++;
    };
    for(let i=0;i<110&&h.action;i++){
      MugenSquad.draw(ctx,h,i);
      assert.equal(h.action,a);
      assert.equal(h.action.key,'U');
      tick(g,h);
    }
    assert.equal(draws,a.length);
    assert.equal(h.action,null);
    assert.equal(MugenGear.current(h),start);
  }
}

// The active weapon can change from the paused inventory. The in-flight
// volley continues using the gun or blade captured at its initial frame.
for(const [start,next] of [['court','great'],['great','court'],['rail','nova']]){
  const {g,h}=cast('fei',start);
  tick(g,h,{u:true});
  if(next==='great')g.depot.armBlade(0,next);
  else {g.depot.give(0,next);g.depot.draw(0,next)}
  const saved={...h.armory.mags};
  const before=h.action.held;
  for(let i=0;i<90&&h.action;i++){
    assert.equal(h.action.held,before);
    tick(g,h);
  }
  assert.equal(g.shots.length,27);
  assert.equal(h.energy,0);
  for(const p of g.shots){
    assert.equal(p.kind,start==='great'?'edgeWave':'bullet');
    assert(p.opt.super);
    if(start!=='great')assert.equal(p.opt.model,start);
  }
  if(start!=='great')saved[start]-=9*(start==='rail'?4:1);
  assert.deepEqual(h.armory.mags,saved);
}

for(const yaw of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
  const {g,h}=cast('river','great');
  const m=g.spawn(0,h.x,h.y);
  g.arena=new MugenArena(g);
  h.heading=yaw;h.face=Math.cos(yaw)<0?-1:1;
  Object.assign(m,{x:h.x+95*Math.cos(yaw),z:h.z+95*Math.sin(yaw),hp:500,shield:0});
  const hits=[];
  g.damage=(f,target,n)=>{if(f===h&&target===m)hits.push(n)};
  for(let i=0;i<90;i++){tick(g,h,{u:i===0});g.missiles()}
  assert.deepEqual(hits,[25,25,55]);
}
console.log('MUGEN: held weapons across 18 supers, bank trajectories, delayed swaps and magazine isolation passed.');
