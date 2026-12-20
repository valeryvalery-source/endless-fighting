// Run with node tests/greatsword.cjs. Use gameplay input, including
// the original switch key and the release edge of a charged cleave.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

function match(side,gap=96,foe='pan') {
  const d=side?new Duel(foe,'x'):new Duel('x',foe);
  const a=d.fighters[side],b=d.fighters[1-side];
  b.x=a.x+a.face*gap;
  const step=(keys={},guard={})=>side?d.step(guard,keys):d.step(keys,guard);
  return {a,b,d,step};
}

for(const side of [0,1]){
  for(const [key,variant,start,length,reach,damage,gap] of [
    ['light','thrust',10,27,91,7,105],['heavy','cleave',18,40,107,18,122]
  ]){
    const {a,step}=match(side,gap);
    if(key==='heavy')step({heavy:true});
    const events=step({light:key==='light'});
    assert.equal(a.variant,variant);
    assert.equal(a.action.def.length,length);
    assert(a.action.def.greatsword&&a.action.def.unparryable);
    assert(events.some(e=>e.type==='attack'&&e.greatsword));
    for(let t=1;t<start;t++)assert(!step().some(e=>e.type==='hit'));
    const struck=step();
    assert(struck.some(e=>e.type==='swing'&&e.greatsword&&e.reach===reach));
    assert(struck.some(e=>e.type==='hit'&&e.greatsword&&e.damage===damage));
    const far=match(side,155);
    for(let t=0;t<50;t++)assert(!far.step({[key]:t===0}).some(e=>e.type==='hit'));
  }

  // Only the chance of a guard break is rolled; a timed parry cannot
  // reflect a physical blade. At exactly 75% the raised guard holds.
  for(const [key,frame] of [['light',10],['heavy',19],['special',10],['ultimate',11]]){
    for(const chance of [.74999,.75]){
      const {a,b,d,step}=match(side);
      const random=Math.random;
      a.energy=100;
      b.dazeCD=140;
      const events=[];
      try {
        Math.random=()=>chance;
        for(let t=0;t<=frame;t++)
          events.push(...step({[key]:t===0},{guard:true,parry:t===frame-1}));
      } finally { Math.random=random; }
      assert(events.some(e=>e.type==='parryStart'));
      assert(!events.some(e=>e.type==='parry'));
      assert.equal(a.hp,a.maxHp);
      if(chance<.75){
        assert(events.some(e=>e.type==='guardBreak'&&e.owner===1-side&&e.greatsword));
        assert(events.some(e=>e.type==='hit'&&e.dazed&&e.guardBreak&&e.stun===30));
        assert.equal(b.pose,'daze');
        assert.equal(b.daze,30);
        assert(!b.parry&&!b.block);
        if(key==='light'){
          const freeze=d.freeze;
          for(let i=0;i<freeze;i++)step();
          for(let i=30;i>0;i--){
            assert.equal(b.daze,i);
            step();
          }
          assert.equal(b.daze,0);
        }
      } else {
        assert(!events.some(e=>e.type==='guardBreak'||e.type==='daze'));
        assert(events.some(e=>e.type==='block'&&e.greatsword));
        assert(b.block&&!b.stun&&!b.daze);
      }
    }
  }

  {
    const {a,step}=match(side);
    for(let t=0;t<=42;t++)step({heavy:true});
    assert(a.charging&&a.charge===1);
    const events=step();
    for(let t=0;t<36;t++)events.push(...step());
    assert(events.some(e=>e.type==='hit'&&e.greatsword&&e.charge===1&&e.damage===32));
  }
  {
    const {a,step}=match(side,44);
    step({switchWeapon:true});
    assert(a.gunMode);
    const events=[];
    for(let t=0;t<34;t++)events.push(...step({light:t===0},{parry:t===5}));
    assert(events.some(e=>e.type==='parry'&&e.kind==='bullet'&&e.owner===1-side));
    assert(!events.some(e=>e.greatsword));
  }
  {
    const {a,step}=match(side,44);
    const events=[];
    for(let t=0;t<10;t++)events.push(...step({parry:t===4},{light:t===0}));
    assert(events.some(e=>e.type==='parry'&&e.owner===side));
    assert.equal(a.hp,a.maxHp);
  }
  // The first three cuts of the super are physical. Its traveling
  // finisher remains a separate projectile even in pistol stance.
  {
    const {a,step}=match(side,95);
    step({switchWeapon:true});
    a.energy=100;
    const events=step({ultimate:true});
    for(let t=0;t<95;t++)events.push(...step());
    const hits=events.filter(e=>e.type==='hit');
    assert.equal(hits.filter(e=>e.greatsword).length,3);
    assert(hits.at(-1).finisher&&hits.at(-1).kind==='rift'&&!hits.at(-1).greatsword);
    assert(a.gunMode);
  }
  {
    const {a,step}=match(side,95),events=[];
    const random=Math.random;
    try {
      Math.random=()=>.99;
      a.energy=100;
      for(let t=0;t<90;t++)
        events.push(...step({ultimate:t===0},{guard:true,parry:a.action?.time===42}));
    } finally { Math.random=random; }
    assert.equal(events.filter(e=>e.type==='block'&&e.greatsword).length,3);
    assert(events.some(e=>e.type==='parry'&&e.kind==='rift'&&e.owner===1-side));
  }
  // The original link windows still work from the new tip distance.
  for(const {keys} of FightGuide.x.combos){
    const {step}=match(side,105),hits=[];
    for(let t=0;t<150;t++){
      const button={J:'light',K:'heavy',L:'special'}[keys[t/10]];
      hits.push(...step(button?{[button]:true}:{}).filter(e=>e.type==='hit'));
    }
    assert.equal(hits.at(-1).route,keys);
    assert.equal(hits.at(-1).combo,hits.length);
    assert(hits.every(e=>e.greatsword===!e.kind));
  }
}

// A reacting CPU retreats from an unreflectable swing instead of
// spending its parry. Keep the attacker outside throw distance.
{
  const d=new Duel('x','pan',6),[a,b]=d.fighters,random=Math.random;
  b.x=a.x+110;
  d.step({light:true});
  d.cpu.reaction=0;
  try {
    Math.random=()=>0;
    assert.deepEqual(d.cpu.read(d),{jump:false,right:true});
  } finally { Math.random=random; }
}
console.log('Greatsword checks passed');
