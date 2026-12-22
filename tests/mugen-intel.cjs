// node tests/mugen-intel.cjs
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const file of ['route','bestiary','predators','squad','supply','locker','styles','melee','ranged','core','arena','run','atlas'])
  require('../mugen/'+file+'.js');

const ids=['pan','jessie','sample'],{intel,response}=MugenRoute;
const open=()=>{
  const g=new MugenRun(ids);
  g.seed=508;
  assert(g.selectNode(g.chart[0][0]));
  return g;
};
assert.equal(intel(1,null),null);
for(const event of ['flight','car','arcade','chest','shop'])
  assert.equal(intel(1,{event}),null);
const profiles=new Set();
for(const event of ['battle','duel']){
  for(let seed=0;seed<60;seed++)for(let depth=0;depth<4;depth++){
    const info=intel(1,{seed,depth,event});
    assert.deepEqual(info,intel(1,{seed,depth,event}));
    assert(info.line.every(l=>l.length>=20));
    assert(info.title.every(Boolean));
    assert.notEqual(info.weak,info.resist);
    assert(MugenGear.elements[info.weak]&&MugenGear.elements[info.resist]);
    assert(info.ranged*info.melee<0);
    profiles.add(info.title[0]);
    const h={element:info.weak};
    assert.equal(response(info,h,{channel:'knife'}),info.melee+info.bonus);
    assert.equal(response(info,h,{channel:'blade',projectile:true}),info.ranged+info.bonus);
    assert.equal(response(info,h,{channel:'skill',coreHit:{element:info.resist}}),info.melee+info.penalty);
    assert.equal(response(info,h,{channel:'gun',coreHit:{element:info.resist}}),info.ranged+info.penalty);
    for(const special of [{channel:'ult'},{proc:true},{environment:true},{dot:true},{super:true}]){
      assert.equal(response(info,h,{channel:'blade',...special}),0);
    }
    assert.equal(response(info,h,{}),0);
    assert.equal(response(null,h,{channel:'gun'}),0);
  }
}
assert.equal(profiles.size,10);
const opener={event:'battle',depth:0,seed:87};
assert(intel(1,opener,2).melee>0&&intel(1,opener,3).ranged>0);

{
  const g=open(),info=g.intel;
  assert.equal(info.melee,35);
  assert.equal(info.ranged,-20);
  g.node.briefed=true;
  for(let i=0;i<g.room.count;i++){
    g.index=i;g.enter();g.nextScene();
    const restore=new MugenRun(ids,g.snapshot());
    assert.equal(restore.node.briefed,true);
    assert.deepEqual(restore.intel,g.intel);
    assert.deepEqual(g.intel,g.room.scene==='fight'?info:null);
  }
  assert(g.arena&&g.mobs[0].boss);
  assert.deepEqual(g.intel,info);
  g.node.depth=1;g.enter();
  assert.equal(g.intel.ranged,45);
  assert.equal(g.intel.melee,-20);
}

// A projectile retains both its delivery method and element across a weapon swap.
// Test actual health loss and popup, not just the values declared by a profile.
function hit({depth,key='J',projectile=false,weak=false,boss=false,ally=false}){
  const g=open();
  g.node.depth=depth;
  if(boss)g.index=g.room.count-1;
  g.enter();
  const m=g.mobs[0],h=g.heroes[ally?1:0];
  g.styles=null;
  Object.assign(m,{hp:1000,shield:0,poise:500,venom:0});
  h.load.attack=1;
  h.element=weak?g.intel.weak:g.intel.resist;
  h.action={key};
  if(projectile){
    g.shoot(h,m.x,m.y-24,0,0,100,{kind:'arrow'});
    const p=g.shots[0];
    h.element=weak?g.intel.resist:g.intel.weak;
    h.action=null;
    g.damage(h,m,p.damage,p.opt);
  }else if(boss){
    g.damage(h,m,100,MugenDepot.stamp(h,{}));
  }else{
    g.strike(h,m.x,m.y-24,2,2,100);
  }
  return [1000-m.hp,g.effects.find(f=>f.kind==='label').text];
}
assert.deepEqual(hit({depth:0,weak:true}),[155,'155↑']);
assert.deepEqual(hit({depth:0,projectile:true,key:'K'}),[70,'70↓']);
assert.deepEqual(hit({depth:1,key:'L',projectile:true,weak:true}),[165,'165↑']);
assert.deepEqual(hit({depth:1,key:'K',boss:true}),[70,'70↓']);
assert.deepEqual(hit({depth:1,key:'U',boss:true}),[100,'100']);
assert.deepEqual(hit({depth:0,weak:true,ally:true}),[90,'90']);
console.log('MUGEN: 10 route briefings, saves, bosses, weapons, elements and exemptions passed.');
