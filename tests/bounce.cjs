// Run with node tests/bounce.cjs. Check real input, predicted dots and contacts.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);

assert.equal(new Duel('jessie','pan').elements.length,0);
for(let stage=0;stage<6;stage++){
  const {elements}=new Duel('jessie','pan',0,stage);
  assert(elements.some(e=>e.kind==='mirror'&&e.y>0&&e.y<303));
  assert(elements.some(e=>e.kind==='spring'&&e.y===303));
  assert(elements.every(e=>e.half>0&&e.x>0&&e.x<640));
}

for(const id of Object.keys(FightGuide)){
  const d=new Duel(id,'pan',0,0), [a,b]=d.fighters;
  const pad=d.elements.find(e=>e.kind==='spring');
  a.x=pad.x;
  b.x=a.x<320?590:50;
  for(let t=0;t<10;t++)d.step();
  near(a.y,303);
  const spring=d.step({jump:true}).find(e=>e.type==='spring');
  assert(spring&&spring.owner===0&&spring.element===pad);
  assert(303-a.y>a.s.jump);
  for(let t=0;t<100;t++)assert(!d.step({jump:true}).some(e=>e.type==='spring'));
  near(a.y,303);
  a.x=pad.x+pad.half+5;
  d.step();
  assert(!d.step({jump:true}).some(e=>e.type==='spring'));
  near(303-a.y,a.s.jump);
}

// Controlled geometry makes the same shots possible in both directions.
function shoot(side,angle,elements,distance=180,id='jessie'){
  const d=side?new Duel('pan',id,0,0):new Duel(id,'pan',0,0);
  const a=d.fighters[side], b=d.fighters[1-side];
  a.x=side?600:40;
  b.x=a.x+a.face*distance;
  if(elements)d.elements.splice(0,d.elements.length,...elements);
  const step=keys=>side?d.step({},keys):d.step(keys);
  for(let t=0;t<43;t++)step({aim:true,aimAngle:angle,heavy:id==='jessie'});
  const {points,bounces}=aimGuide(a);
  const actual=[];
  let crossed=false;
  for(let t=0;t<80;t++){
    const events=step(id!=='jessie'&&!t?{aim:true,heavy:true}:{});
    const p=d.projectiles[0];
    for(const e of events)if(e.type==='bounce'){
      assert.equal(p.age,bounces[actual.length].index);
      actual.push(e);
    }
    if(!p)continue;
    if(p.kind==='bullet'){
      if(p.y<elements[0].y)crossed=true;
      continue;
    }
    near(p.x,points[p.age].x);
    near(p.y,points[p.age].y);
  }
  if(id==='sample')assert(crossed);
  assert.equal(actual.length,bounces.length);
  for(const [i,e] of actual.entries()){
    const hit=bounces[i];
    assert.equal(e.owner,side);
    assert.equal(e.element,hit.element);
    near(e.x,hit.x);near(e.y,hit.y);
    near(hit.y,hit.element.y);
    assert((points[hit.index-1].y-hit.y)*(points[hit.index].y-hit.y)>=0);
  }
  return {bounces,end:points.at(-1),damage:b.maxHp-b.hp};
}

const mirror={kind:'mirror',x:320,y:225,half:320};
const spring={kind:'spring',x:320,y:303,half:320};
for(const side of [0,1]){
  for(const [angle,elements] of [[-.45,[mirror]],[.35,[{...mirror,y:285}]],[.35]]){
    const {bounces,damage}=shoot(side,angle,elements);
    assert.equal(bounces.length,1);
    assert(damage>0);
  }
  const corridor=shoot(side,-.7,[mirror,spring],540);
  assert.equal(corridor.bounces.length,2);
  near(corridor.end.y,mirror.y); // Absorbed on the third crossing.
  assert.equal(corridor.damage,0);
  assert.equal(shoot(side,-.45,[{...mirror,half:10}]).bounces.length,0);
  assert.equal(shoot(side,-.45,[mirror],180,'sample').bounces.length,0);

  // Reproduce both shots printed in the practice room with the keyboard.
  for(const [degrees,count] of [[30,1],[34.5,2]]){
    const d=side?new Duel('pan','jessie',0,0):new Duel('jessie','pan',0,0);
    d.fighters[0].x=120;
    d.fighters[1].x=520;
    const events=[];
    for(let t=0;t<110;t++){
      const input={heavy:t<55,jump:t<degrees/1.5};
      events.push(...(side?d.step({},input):d.step(input)));
    }
    const hit=events.find(e=>e.type==='hit');
    assert(hit&&hit.damage>0&&hit.owner===side);
    assert.equal(hit.bounces,count);
    assert.deepEqual(events.filter(e=>e.type==='bounce').map(e=>e.element.kind),
      ['mirror','spring'].slice(0,count));
  }
}
console.log('Bounce checks passed');
