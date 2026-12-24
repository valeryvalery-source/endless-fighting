// Run with node tests/bounce.cjs. Check real input, predicted dots and contacts.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);

assert.equal(new Duel('jessie','pan').elements.length,0);
for(let stage=0;stage<=6;stage++){
  const {elements}=new Duel('jessie','pan',0,stage).enablePlatforms();
  const mirrors=elements.filter(e=>e.kind==='mirror');
  assert(mirrors.some(e=>!e.vertical&&e.y>0&&e.y<180));
  assert(mirrors.some(e=>e.vertical&&e.x<40));
  assert(mirrors.some(e=>e.vertical&&e.x>600));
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
function shoot(side,angle,elements,distance=180){
  const d=side?new Duel('pan','jessie',0,0):new Duel('jessie','pan',0,0);
  const a=d.fighters[side], b=d.fighters[1-side];
  a.x=side?600:40;
  b.x=a.x+a.face*distance;
  if(elements)d.elements.splice(0,d.elements.length,...elements);
  const step=keys=>side?d.step({},keys):d.step(keys);
  for(let t=0;t<43;t++)step({aim:true,aimAngle:angle,special:true});
  const {points,bounces}=aimGuide(a);
  const actual=[];
  for(let t=0;t<80;t++){
    const events=step({});
    const p=d.projectiles[0];
    for(const e of events)if(e.type==='bounce'){
      assert.equal(p.age,bounces[actual.length].index);
      actual.push(e);
    }
    if(!p||p.y>=303)continue;
    near(p.x,points[p.age].x);
    near(p.y,points[p.age].y);
  }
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
  for(const [angle,elements] of [[-.45,[mirror]],[.35,[{...mirror,y:285}]]]){
    const {bounces,damage}=shoot(side,angle,elements);
    assert.equal(bounces.length,1);
    assert(damage>0);
  }
  const corridor=shoot(side,-.7,[mirror,{...mirror,y:292}],540);
  assert.equal(corridor.bounces.length,2);
  near(corridor.end.y,mirror.y); // Absorbed on the third crossing.
  assert.equal(corridor.damage,0);
  assert.equal(shoot(side,-.45,[{...mirror,half:10}]).bounces.length,0);
  assert.equal(shoot(side,-.45,[{...mirror,kind:'platform'}]).bounces.length,0);
  assert.equal(shoot(side,.35,[spring]).bounces.length,0);

  // Reproduce both shots printed in the practice room with the keyboard.
  for(const id of ['jessie','lily'])for(const [degrees,count] of [[30,1],[25.5,2]]){
    const d=side?new Duel('pan',id,0,0):new Duel(id,'pan',0,0);
    d.fighters[0].x=120;
    d.fighters[1].x=520;
    const events=[];
    let guide;
    for(let t=0;t<110;t++){
      const input={special:t<55,jump:t<degrees/1.5};
      if(t===55)guide=aimGuide(d.fighters[side]);
      events.push(...(side?d.step({},input):d.step(input)));
      for(const p of d.projectiles){
        near(p.x,guide.points[p.age].x);
        near(p.y,guide.points[p.age].y);
      }
    }
    const hit=events.find(e=>e.type==='hit');
    assert(hit&&hit.damage>0&&hit.owner===side&&hit.kind==='arrow'&&hit.route==='L');
    assert.equal(hit.bounces,count);
    if(id==='jessie'){
      // Both paths exceed 400px. Neither may add that distance bonus
      // back on top of the one- or two-mirror penalty.
      assert(hit.distance>=(count===1?390:600));
      assert.equal(hit.damage,count===1?11:8);
      assert.equal(hit.rangeBonus,count===1?-25:-45);
    }else{
      assert.equal(hit.damage,count===1?20:23);
      assert.equal(hit.rangeBonus,count===1?40:60);
    }
    assert.equal(hit.face,(side?-1:1)*(count===1?1:-1));
    const bounces=events.filter(e=>e.type==='bounce');
    assert.equal(bounces.length,count);
    for(const [i,e] of bounces.entries()){
      assert(e.element.kind==='mirror'&&!!e.element.vertical===(i===1));
      near(e.x,guide.bounces[i].x);near(e.y,guide.bounces[i].y);
    }
  }
}
console.log('Bounce checks passed');
