// node tests/mugen-rapier.cjs
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const name of ['route','bestiary','predators','squad','supply','styles','melee','run','arena-view'])
  require('../mugen/'+name+'.js');

function arena(face){
  const g=new MugenRun(['yang','sample','jessie']),h=g.player;
  g.mobs=[];g.objects=[];
  Object.assign(h,{face,x:300,stamina:500});
  for(const gap of [34,46,52]){
    const m=g.spawn(0,h.x+gap*face,h.y);
    Object.assign(m,{hp:5000,maxHp:5000,awake:true});
  }
  function tick(keys={}){
    g.t++;
    MugenSquad.tick(g,h,keys);
  }
  return {g,h,tick};
}

for(const face of [-1,1]){
  const {g,h,tick}=arena(face);
  const grants=[],hands=[];
  for(let i=0;i<420&&grants.length<5;i++){
    tick({j:true});
    if(h.action?.def.fencing&&h.action.time===0)hands.push(h.action.hand);
    if(h.rapiers.length>grants.length){
      assert.equal(h.route,'JJJ');
      grants.push(g.t);
      assert.equal(h.rapiers.length,grants.length);
    }
  }
  assert.equal(grants.length,5);
  assert.equal(hands.length,6);
  assert(hands.every((hand,i)=>!i||hand===-hands[i-1]));
  while(h.action)tick();
  for(let i=0;i<36;i++)tick({k:true});
  assert(h.charging&&h.charge===1);
  const contacts=[],strike=g.strike.bind(g);
  g.strike=(...args)=>{
    if(args[6].meleeSweep)contacts.push(h.action.time);
    return strike(...args);
  };
  for(let i=0;i<40;i++){
    tick();
    if(h.action){
      assert.equal(h.variant,'flurry');
      if(contacts.at(-1)===h.action.time)assert.equal(MugenArenaView.pose(h,g.t).hitWeight,1);
    }
  }
  assert.deepEqual(contacts,[5,9,13,17,23]);
  while(g.t<grants.at(-1)+420){
    tick();
    const count=grants.filter(t=>g.t-t<420).length;
    assert.equal(h.rapiers.length,count);
    assert.equal(YangRapier.active(h),count>=3);
  }
  assert(!h.orbitBlade);
  tick({j:true});assert.equal(h.variant,'jab');
}
{
  const {h,tick}=arena(1);
  tick({l:true});
  for(let i=0;i<17;i++)tick();
  assert.equal(h.rapiers.length,1);
  assert.equal(h.orbitBlade,420);
}
{
  const {g,h,tick}=arena(-1);
  g.mobs=[];
  for(let i=0;i<100;i++)tick({j:true});
  assert.equal(h.rapiers.length,0);
}
console.log('MUGEN Yang sweep, independent blades, misses, thrust timing and camera contacts passed.');
