// Run with node tests/archery.cjs. All shots use ordinary player or CPU inputs.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

function draw(id,distance,defense=''){
  const bank=defense==='guard';
  const d=new Duel(id,'pan',0,bank?0:-1),[a,b]=d.fighters;
  a.x=bank?120:40;
  b.x=a.x+distance;
  const angle=bank?-25.5*Math.PI/180:-.5*Math.asin(.32*(distance-30)/324);
  const events=[];
  for(let t=0;t<110;t++)events.push(...d.step({special:t<43,aimAngle:angle},
    {guard:bank,parry:defense==='parry'&&t===56}));
  return events;
}

for(const side of [0,1]){
  // Tapping K after the first J is a second baton strike, never a bow draw.
  for(const keys of ['JJJ','JK']){
    const d=side?new Duel('pan','jessie'):new Duel('jessie','pan');
    d.fighters[1-side].x=d.fighters[side].x+d.fighters[side].face*44;
    const log=[];
    for(let t=0;t<75;t++){
      const tap=keys[t/10],input={light:tap==='J',heavy:tap==='K'};
      log.push(...(side?d.step({},input):d.step(input)));
    }
    assert(!log.some(e=>e.type==='fire'));
    assert.deepEqual(log.filter(e=>e.type==='hit').map(e=>[e.route,e.variant]),
      [...keys].map((_,i)=>[keys.slice(0,i+1),'tesla']));
  }

  // K ignores manual L aim. Thresholds count charge ticks after the initial press.
  for(const frames of [0,13,14,27,28,41,42,80]){
    const d=side?new Duel('pan','jessie'):new Duel('jessie','pan');
    const a=d.fighters[side],b=d.fighters[1-side],count=frames<14?1:frames<28?2:3;
    a.x=side?580:60;b.x=640-a.x;
    const step=keys=>side?d.step({},keys):d.step(keys);
    for(let i=0;i<=frames;i++)step({heavy:true,aim:true,aimAngle:-.5});
    assert(a.charging&&!a.drawing&&!d.projectiles.length);
    step({});
    assert.equal(a.variant,'railBow');
    const fired=[],hits=[],daze=[],lanes=new Set();
    for(let i=0;i<75;i++){
      for(const e of step({})){
        if(e.type==='fire')fired.push(a.action.time);
        if(e.type==='hit')hits.push(e);
        if(e.type==='daze')daze.push([e.owner,e.duration,b.daze]);
      }
      for(const p of d.projectiles){
        assert(p.straight&&p.kind==='arrow'&&p.route==='K');
        lanes.add(p.startY);
        assert.equal(p.y,p.startY);
        assert.equal(p.vy,0);
        assert(p.vx*a.face>0);
      }
    }
    assert.deepEqual(fired,Array(count).fill(7));
    assert.equal(lanes.size,count);
    assert.equal(hits.length,count);
    assert(hits.every(e=>e.kind==='arrow'&&e.route==='K'&&e.owner===side));
    const duration=12+Math.round(Math.min(1,frames/42)*36);
    assert(hits.every(e=>e.stun===duration));
    assert.deepEqual(daze,[[1-side,duration,duration]]);
  }
}

// Varying the speed should never award less damage for a longer charge.
// Exercise every tick, including the two thresholds, at fixed target ranges.
for(const gap of [90,300,520])for(const face of [-1,1]){
  let last=0;
  for(let held=0;held<=42;held++){
    const d=new Duel('jessie','pan',0,-1),[a,b]=d.fighters;
    a.x=face<0?590:50;
    b.x=a.x+face*gap;
    for(let i=0;i<100;i++)d.step({heavy:i<=held},{});
    const damage=b.maxHp-b.hp;
    assert(damage>0 && damage>=last,'K damage dropped at '+gap+' after '+held+' ticks');
    last=damage;
  }
}

// A full volley is blockable, or can be sent back with a single parry.
for(const guard of [true,false]){
  const d=new Duel('jessie','pan'),[a,b]=d.fighters,events=[];
  a.x=62;b.x=562;
  for(let i=0;i<125;i++){
    const parry=!guard&&d.projectiles.some(p=>!p.reflected&&Math.abs(b.x-p.x)<70);
    events.push(...d.step({heavy:i<=42},{guard,parry}));
  }
  assert(!events.some(e=>e.type==='daze'&&e.owner===1));
  if(guard){
    assert.equal(events.filter(e=>e.type==='block'&&e.straight).length,3);
    assert(!events.some(e=>e.type==='hit'));
  }else{
    assert.equal(events.filter(e=>e.type==='parry').length,1);
    assert.equal(events.filter(e=>e.type==='hit'&&e.straight&&e.owner===1&&e.returns===1).length,3);
    assert(a.hp<a.maxHp&&b.hp===b.maxHp);
  }
}

for(const id of ['jessie','lily']){
  let previous=0;
  for(const distance of [52,220,320,440,550]){
    const hit=draw(id,distance).find(e=>e.type==='hit');
    assert(hit.route==='L'&&hit.kind==='arrow'&&!hit.bounces&&hit.damage>previous);
    assert.equal(hit.rangeBonus,Math.round(hit.distance/10));
    assert.equal(hit.damage,Math.round(18*.8*(1+hit.distance/1000)));
    previous=hit.damage;
  }
  // A return shot from behind still respects guard.
  const guarded=draw(id,400,'guard');
  const block=guarded.find(e=>e.type==='block');
  assert(block.face===-1&&block.bounces===2&&block.distance>600);
  // A bank penalty replaces the distance bonus only for Jessica.
  assert.equal(block.rangeBonus,id==='jessie'?-45:60);
  assert.equal(block.damage,id==='jessie'?1:4);
  assert(!guarded.some(e=>e.type==='hit'));
  // A parried arrow changes ownership without applying the bonus twice.
  const parried=draw(id,220,'parry');
  assert(parried.some(e=>e.type==='parry'));
  const returned=parried.find(e=>e.type==='hit');
  assert(returned.owner===1&&returned.damage===20&&returned.returns===1&&!returned.rangeBonus);
}

// A high arc can return from above the screen and bank off a side mirror.
{
  const d=new Duel('jessie','pan',0,0),[a,b]=d.fighters;
  a.x=40;b.x=580;
  for(let t=0;t<=25;t++)d.step({special:true,aimAngle:-55*Math.PI/180});
  const {points,bounces}=aimGuide(a);
  assert(points.some(p=>p.y<0)&&bounces[0].element.vertical);
  const events=[];
  for(let t=0;t<110;t++)events.push(...d.step());
  const bank=events.find(e=>e.type==='bounce');
  assert.equal(bank.element,bounces[0].element);
  assert.equal(bank.y,bounces[0].y);
}

// A bullet passes through a vertical reflector without bending or gaining damage.
{
  const d=new Duel('sample','pan',0,0);
  d.elements.splice(0,d.elements.length,{kind:'mirror',vertical:true,x:320,y:180,half:110});
  const events=[];
  for(let i=0;i<60;i++)events.push(...d.step({heavy:i===0,aim:true,aimAngle:-.45}));
  assert(events.some(e=>e.type==='hit'&&e.kind==='bullet'&&!e.rangeBonus));
  assert(!events.some(e=>e.type==='bounce'));
}

const random=Math.random;
try {
  // The long bank lets parry daze wear off before the arrow returns.
  // The payload should transfer to the defender, while a guard stops it.
  Math.random=()=>0;
  for(const side of [0,1])for(const id of ['jessie','lily'])for(const guard of [true,false]){
    const d=side?new Duel('pan',id,0,0):new Duel(id,'pan',0,0);
    const a=d.fighters[side], b=d.fighters[1-side], events=[];
    a.x=side?520:120;
    b.x=a.x+a.face*180;
    for(let t=0;t<220;t++){
      const attack={special:t<43,jump:t<15};
      const defend={guard,parry:!guard&&t===94};
      events.push(...(side?d.step(defend,attack):d.step(attack,defend)));
    }
    const status=id==='jessie'?'burn':'poison';
    const ticks=events.filter(e=>e.type==='tickDamage');
    if(guard){
      assert(events.some(e=>e.type==='block'&&e.bounces===1));
      assert(!events.some(e=>e.type===status)&&!ticks.length);
    }else{
      assert.equal(events.filter(e=>e.type==='bounce').length,2);
      assert(events.some(e=>e.type===status&&e.owner===side&&e.attacker===1-side));
      assert(ticks.length&&ticks.every(e=>e.owner===1-side&&e.target===side));
      assert.equal(b.hp,b.maxHp);
    }
  }
  // Deterministically choose the bow branch and check its low arc across every stage.
  Math.random=()=>.5;
  for(const id of ['jessie','lily'])for(let stage=0;stage<=6;stage++){
    const d=new Duel('pan',id,6,stage).enablePlatforms();
    d.fighters[0].x=100;
    d.fighters[1].x=540;
    let hit;
    for(let t=0;t<150&&!hit;t++)hit=d.step().find(e=>e.type==='hit');
    assert(hit?.owner===1&&hit.route==='L'&&hit.kind==='arrow'&&hit.rangeBonus>30);
  }
} finally { Math.random=random; }
console.log('Archery checks passed');
