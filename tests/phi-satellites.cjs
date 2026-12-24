// Run with node tests/phi-satellites.cjs. No rendering clock or network needed.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
require('../voyage/online.js');

const isBonus=e=>e.effect==='phiOrb';
function match(side,gap=290,foe='pan'){
  const duel=side?new Duel(foe,'scarlett7'):new Duel('scarlett7',foe);
  const a=duel.fighters[side],b=duel.fighters[1-side],log=[];
  b.x=a.x+a.face*gap;
  const step=(keys={},defense={})=>{
    const events=side?duel.step(defense,keys):duel.step(keys,defense);
    log.push(...events);
    return events;
  };
  function wait(n){for(let i=0;i<n;i++)step()}
  const list=type=>log.filter(e=>e.type===type&&isBonus(e));
  return {duel,a,b,step,wait,list,log};
}

for(const side of [0,1]){
  // Even the shortest and longest volleys supply exactly five extra shots.
  // A distant idle target is beyond normal jab range, isolating the bonus.
  for(const count of [3,7]){
    const {duel,a,b,step,wait,list,log}=match(side);
    a.energy=100;
    step({ultimate:true});wait(11);
    assert.equal(a.phiOrbs,0);
    const random=Math.random;
    try{
      Math.random=()=>count===3?0:.999;
      step();
    }finally{Math.random=random}
    assert.equal(duel.projectiles.length,count);
    assert.equal(a.phiOrbs,5);
    assert.equal(b.phiOrbs,0);
    const initial=Array.from({length:5},(_,i)=>phiPoint(a,i));
    assert.equal(new Set(initial.map(p=>p.x+','+p.y)).size,5);
    step();
    assert.notDeepEqual(initial[0],phiPoint(a,0));
    wait(250);
    assert.equal(a.phiOrbs,5);
    assert.equal(b.hp,b.maxHp-count*7);
    const before=b.hp;
    for(let i=0;i<6;i++){
      step({light:true});wait(4);
      assert.equal(a.phiOrbs,Math.max(0,5-i));
      const shot=step().find(isBonus);
      if(i<5){
        const origin=phiPoint(a,4-i);
        assert.equal(shot.index,4-i);
        assert.equal(shot.x,origin.x);assert.equal(shot.y,origin.y);
        assert.equal(a.phiOrbs,4-i);
        assert.doesNotThrow(()=>JSON.stringify(duel.projectiles));
      }else assert(!shot);
      wait(44);
    }
    assert.equal(log.filter(e=>e.type==='fire'&&e.kind==='particle').length,18);
    assert.equal(list('fire').length,5);
    assert.deepEqual(list('hit').map(e=>e.damage),[5,5,5,5,5]);
    assert.equal(before-b.hp,25);
  }

  // A three-jab string contains nine basic shots but only three bonus orbs.
  // The bonus cannot confirm a whiff or trigger a second exposure effect.
  {
    const {a,b,step,list,log}=match(side,38);
    a.phiOrbs=5;
    for(let i=0;i<72;i++)step({light:[0,10,20].includes(i)});
    assert.equal(a.phiOrbs,2);
    assert.equal(list('fire').length,3);
    assert.equal(log.filter(e=>e.type==='fire'&&e.kind==='particle').length,9);
    assert.equal(log.filter(e=>e.type==='orbitCombo').length,1);
    assert(b.exposed);
    assert.deepEqual(list('hit').map(e=>e.damage),[5,5,5]);
    assert.deepEqual(log.filter(e=>e.type==='hit').map(e=>e.combo),Array.from({length:12},(_,i)=>i+1));
  }
  {
    const {duel,a,b,step,wait,list}=match(side);
    a.phiOrbs=2;
    step({light:true});wait(2);
    duel.stagger(a,10,0);wait(18);
    assert.equal(list('fire').length,0);
    assert.equal(a.phiOrbs,2);
    step({heavy:true});wait(43);
    assert.equal(a.phiOrbs,2);
    a.energy=100;
    step({ultimate:true});wait(12);
    assert.equal(a.phiOrbs,5);
    duel.finish(b.side);
    assert.equal(a.phiOrbs,0);
    assert.equal(a.phiAge,0);
    assert.equal(duel.projectiles.length,0);
  }
  {
    const {a,b,step,wait,list}=match(side,290,'scarlett7');
    a.energy=b.energy=100;
    step({ultimate:true});wait(5);step({},{ultimate:true});
    wait(15);
    assert.equal(a.phiOrbs,0);
    assert.equal(list('fire').length,0);
  }
  for(const guard of [false,true]){
    const {duel,a,b,step,list,log}=match(side);
    a.phiOrbs=1;
    for(let i=0;i<92;i++){
      const orb=duel.projectiles.find(p=>isBonus(p)&&!p.reflected);
      step({light:!i},{guard,parry:!guard&&orb&&Math.abs(b.x-orb.x)<45});
    }
    assert.equal(a.phiOrbs,0);
    if(guard){
      assert.equal(list('block')[0].damage,1);
      assert.equal(list('hit').length,0);
    }else{
      assert(log.some(e=>e.type==='parry'&&e.kind==='star'&&e.reflected));
      assert(list('hit').some(e=>e.reflected&&e.damage===6&&e.owner===b.side));
    }
  }
}

// Mirror peers consume the same inputs and use the same random stream.
// Animation, slot selection and bonus shots may not draw random numbers.
const peers=[0,1].map(side=>({
  stream:new RelayNet.InputStream(side,126),
  duel:new Duel('scarlett7','scarlett7')
}));
for(const {duel} of peers)duel.fighters[0].energy=100;
for(let i=0;i<390;i++){
  const packets=peers.map(({stream},side)=>stream.local(()=>side?{}:{
    ultimate:i===0,light:i>220&&i%40===0
  }));
  const events=peers.map(({stream,duel},side)=>{
    const [,seq,word]=packets[1-side];
    assert(stream.remote(seq,word));
    return stream.run(()=>duel.step(...stream.take()));
  });
  assert.deepEqual(events[0],events[1]);
  assert.equal(peers[0].stream.seed,peers[1].stream.seed);
}
for(const {duel} of peers)assert.deepEqual(duel.fighters.map(f=>f.phiOrbs),[1,0]);
console.log('Scarlett satellites passed: five charges, both sides, clean launches, combos, defense, refill, cleanup and peer parity.');
