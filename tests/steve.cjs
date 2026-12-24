// The lounge is a moving control zone, not damage over time.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
require('../roster.js');
assert.equal(endlessCast.find(h=>h.id==='steve').line,'你的头顶怎么是！尖尖的！');

function test(side,id='pan',gap=190){
  const d=side?new Duel(id,'steve'):new Duel('steve',id);
  const a=d.fighters[side],b=d.fighters[1-side];
  b.x=320;a.x=b.x-gap*a.face;
  a.energy=b.energy=100;
  const list=[];
  function tick(keys={},reply={}){
    const events=side?d.step(reply,keys):d.step(keys,reply);
    list.push(...events);
    return events;
  }
  const events=type=>list.filter(e=>e.type===type);
  function open(){
    tick({ultimate:true});
    for(let i=1;i<=84;i++)tick();
    assert.equal(events('glassToss').length,1);
    assert.equal(events('shakerToss').length,1);
    assert.equal(events('barReady')[0].duration,600);
    assert.equal(a.bar.age,0);
    assert.equal(b.barLocked,true);
  }
  return {a,b,d,tick,open,events};
}

for(const side of [0,1]){
  // Timestamp contact on the attack clock so hitstop cannot inflate startup.
  for(const keys of ['JJJ','JK']){
    const {a,b,tick,events}=test(side,'pan',44);
    const contacts=[];
    for(let t=0;t<75;t++){
      const tap=keys[t/10];
      const frame=tick({light:tap==='J',heavy:tap==='K'});
      for(const e of frame)if(e.type==='hit'){
        assert.equal(e.variant,'snap');
        assert.equal(b.stun,e.stun);
        contacts.push([e.route,a.action.time,e.damage,e.stun]);
      }
    }
    assert.deepEqual(contacts,keys==='JJJ'?
      [['J',3,10,20],['JJ',3,10,20],['JJJ',4,12,23]]:[['J',3,10,20],['JK',3,8,20]]);
    assert.equal(events('fire').length,0);
    assert.equal(events('hit').at(-1).combo,keys.length);
  }
  {
    const {a,b,d,tick,open,events}=test(side);
    open();
    d.freeze=5;
    for(let i=0;i<5;i++)tick();
    assert.equal(a.bar.age,0);
    let count=0,min=640,max=0;
    while(a.bar && count<610){
      const {x,half}=a.bar;
      min=Math.min(min,x);max=Math.max(max,x);
      assert.equal(b.barLocked,Math.abs(b.x-x)<=half);
      assert.equal(a.barLocked,false);
      count++;
      tick();
    }
    assert.equal(count,600);
    assert.equal(max,532);
    assert.equal(min,108);
    assert(events('barLock').length>6);
    assert(!b.barLocked);
    assert.equal(b.hp,b.maxHp);
  }
  for(const key of ['special','ultimate']){
    const {a,b,tick,open,events}=test(side);
    open();
    for(let i=0;i<4;i++){
      tick({},{[key]:true});
      assert(!b.action && b.barLocked);
      assert.equal(b.energy,100);
      assert.equal(b.cd,0);
    }
    do tick();while(b.barLocked);
    tick({},{[key]:true});
    if(key==='ultimate'){
      // Once the glasses are filled, a rival outside the field is free to cast.
      assert(events('attack').some(e=>e.owner===b.side && e.route==='U'));
    }else assert.equal(b.route,'L');
    assert(a.bar);
  }
  for(const key of ['special','ultimate']){
    const {a,b,tick,open,events}=test(side,'zoe');
    open();
    // Pick a moment just before the next crossing.
    while(a.bar.age<59)tick();
    assert(!b.barLocked);
    tick({},{[key]:true});
    assert.equal(b.route,key==='special'?'L':'U');
    while(!b.barLocked)tick();
    assert(!b.action);
    assert(events('barLock').at(-1).interrupt);
    assert(b.stun>0);
  }
  for(const key of ['light','heavy','parry']){
    const {b,tick,open}=test(side,'zoe');
    open();
    tick({},{[key]:true});tick();
    assert(b.barLocked);
    assert.equal(b.route,{light:'J',heavy:'K',parry:'P'}[key]);
  }
  {
    // A later Psyche super cancels the pour. No invisible field may linger.
    const {a,tick,events}=test(side,'zoe');
    tick({ultimate:true});
    for(let i=0;i<30;i++)tick();
    assert(a.bar.age<0);
    tick({},{ultimate:true});
    for(let i=0;i<120;i++)tick();
    assert(!a.bar && !events('barReady').length);
  }
  for(const defended of [false,true]){
    const {a,b,tick,events}=test(side,'pan',120);
    for(let i=0;i<73;i++)tick({special:!i},{parry:defended && i===13});
    assert.equal(events('fire').length,1);
    if(defended){
      assert(events('parry')[0].reflected);
      assert(a.hp<a.maxHp && b.hp===b.maxHp);
    }else{
      const hits=events('hit');
      assert.equal(hits.length,2);
      assert.equal(hits[0].face,-hits[1].face);
      assert.equal(events('shakerRecall').length,1);
      assert(Math.abs(a.x-b.x)>170,'both passes should repel the opponent');
      assert(a.linkTime>0);
    }
  }
}
console.log('Steve: 600 moving ticks, interrupts, escape, legal Q/J/K, counter-cast, two-way recall and parry passed.');
