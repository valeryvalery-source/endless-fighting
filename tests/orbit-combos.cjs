// Confirmed input strings, not a count of pellets. Exercise both seats
// with 60 Hz game controls, including block, charge and buffered input.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
require('../voyage/link.js');
require('../voyage/online.js');

function match(id,seat,gap=42){
  const d=seat?new Duel('pan',id):new Duel(id,'pan');
  const f=d.fighters[seat],t=d.fighters[1-seat],log=[];
  f.x=seat?495:145;t.x=f.x+gap*f.face;
  f.hp-=10;
  const step=(k={},v={})=>{
    const events=seat?d.step(v,k):d.step(k,v);
    log.push(...events);
    return events;
  };
  const advance=(n,k,v)=>{
    while(n>0){
      if(!d.freeze)n--;
      step(k,v);
    }
  };
  const list=type=>log.filter(e=>e.type===type);
  return {d,f,t,step,advance,list};
}

for(const seat of [0,1]){
  for(const id of ['seer','tony','steve','scarlett7','zoe']){
    for(const block of [false,true]){
      const {f,t,step,list}=match(id,seat);
      for(let n=0;n<70;n++)step({light:[0,10,20].includes(n)},{guard:block});
      assert.equal(list('orbitCombo').length,block?0:1,id+' combo');
      if(block){
        assert(!t.poison&&!t.exposed&&!t.scorch&&!t.mute&&!list('heal').length);
        continue;
      }
      if(id==='seer')assert(t.scorch&&t.mute);
      if(id==='tony')assert(t.poison&&t.poisonStacks===2);
      if(id==='steve')assert.equal(f.hp,f.maxHp-5);
      if(id==='scarlett7')assert(t.exposed);
    }
    // The extra 12 pixels affect actual melee contact, never projectile reach.
    const {f,step,list}=match(id,seat,id==='zoe'?72:id==='steve'?99:43);
    for(let n=0;n<70;n++)step({light:n===0,heavy:n===10});
    const swing=list('swing').find(e=>e.route===(['zoe','steve'].includes(id)?'J':'JK'));
    assert(swing&&swing.reach>=f.s.light+11,id+' reach');
    assert(list('hit').some(e=>e.route===swing.route),id+' contact');
    if(!['zoe','steve'].includes(id)){
      const m=match(id,seat,130);
      m.advance(49,{light:true});m.advance(51);
      assert.equal(m.list('hit').length,9);
      assert.equal(m.list('orbitCombo').length,0);
    }
  }
  {
    const {t,step,advance,list}=match('tony',seat,160);
    step({heavy:true});
    for(let n=0;n<45&&!t.poison;n++)step();
    assert.equal(t.poison,180);
    const hp=t.hp;
    advance(59);
    assert.equal(t.hp,hp);
    advance(121);
    assert.equal(t.hp,hp-3);
    assert(!t.poison&&!t.poisonStacks);
    assert.deepEqual(list('tickDamage').map(e=>e.damage),[1,1,1]);
  }
  {
    const {d,t,f,step,advance,list}=match('seer',seat);
    t.energy=100;
    for(let n=0;n<65&&!t.scorch;n++)step({light:[0,10,20].includes(n)});
    assert.equal(t.scorch,180);
    advance(55,{},{special:true,ultimate:true});
    assert(!t.action&&t.energy===100&&!t.cd);
    advance(4,{},{heavy:true});
    assert(t.charging);
    advance(1,{},{heavy:true});
    assert.equal(t.mute,60);
    assert(!t.charging&&t.stun);
    advance(57);
    advance(2,{},{light:true});
    assert(t.action?.time<t.action?.def.hits[0].start);
    advance(1);
    assert(!t.action&&t.stun&&t.mute===60);
    advance(60);
    assert(!t.mute&&!t.scorch);
    assert.equal(list('mute').length,3);
    assert.equal(list('tickDamage').filter(e=>e.status==='scorch').length,6);
    step({},{ultimate:true});
    assert.equal(t.route,'U');
    assert.equal(t.energy,0);
  }
}

// Different seats use the room seed, even if visual effects and previews
// consume ambient randomness between frames. No public room is opened.
for(const hero of ['zoe','scarlett7','jiahui']){
  const run=side=>{
    const rng=new RelayNet.InputStream(side,47222);
    const d=rng.run(()=>new Duel(hero,'pan',0,3)),[f,t]=d.fighters;
    f.energy=100;t.x=f.x+47;
    const log=[];
    for(let n=0;n<350;n++){
      Math.random();
      const keys={light:hero==='zoe'&&[0,10,20].includes(n),ultimate:n===99};
      log.push(...rng.run(()=>d.step(RelayNet.decode(RelayNet.encode(keys)),{})));
    }
    return [rng.seed,log.map(e=>[e.type,e.owner,e.damage,e.die,e.route]),t.hp,f.hp];
  };
  assert.deepEqual(run(0),run(1),hero+' shared input');
}
console.log('Orbit close confirms, range, guard, poison, Mindfire and seeded combat passed.');
