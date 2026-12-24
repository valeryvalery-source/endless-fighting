// Real duel inputs on both sides. Timer checks advance only live frames.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

function match(side,id='zoe',foe='pan'){
  const d=side?new Duel(foe,id):new Duel(id,foe),a=d.fighters[side],b=d.fighters[1-side];
  const log=[];
  a.energy=100;
  b.x=side?140:500;
  function tick(k={},v={}){
    const events=side?d.step(v,k):d.step(k,v);
    log.push(...events);
    return events;
  }
  function live(frames){
    while(frames>0){
      if(!d.freeze)frames--;
      tick();
    }
  }
  return {d,a,b,tick,live,list:type=>log.filter(e=>e.type===type)};
}

const random=Math.random;
try{
 for(const side of [0,1]){
  for(const guard of [false,true])for(const roll of [.499,.5]){
    // A blocked string never calls X. The plunge hits the launched victim.
    const {a,b,tick,live,list}=match(side);
    Math.random=()=>roll;
    b.x=a.x+48*a.face;
    for(let i=0;i<64&&!b.daze;i++)tick({light:i===0||i===10,heavy:i===20},{guard});
    const proc=!guard&&roll<.5;
    assert.equal(list('xDrop').length,Number(proc));
    assert.equal(list('orbitCombo').length,Number(!guard));
    if(!proc){assert(!a.xDrop&&!b.daze&&!b.mute);continue}
    assert(a.xDrop.hit);
    assert.deepEqual([b.stun,b.daze,b.mute],[60,60,120]);
    live(60);
    assert(!a.xDrop&&!b.stun&&!b.daze&&b.mute===60);
    b.energy=100;
    tick({},{ultimate:true});
    assert(!b.action&&b.energy===100);
    live(59);
    assert.equal(b.mute,0);
  }

  for(let die=0;die<=6;die++){
    const {a,b,tick,live,list}=match(side);
    a.hp=80;
    let calls=0;
    Math.random=()=>die===0?.5:!calls++?.499:(die-.5)/6;
    tick({ultimate:true});live(44);
    assert.deepEqual(list('xDie').map(e=>e.die),die?[die]:[]);
    const drain=die>0&&die<=3;
    assert.equal(a.zoeDrain,drain?180:0);
    live(90);
    const storm=list('tickDamage').filter(e=>e.status==='bladeStorm');
    assert.deepEqual(storm.map(e=>e.damage),die>3?[5,5,5,5,5]:[]);
    assert.equal(b.maxHp-b.hp,die>3?55:30);
    // Twelve two-point pulses land after the die resolves.
    assert.equal(a.hp,drain?92:80);
    if(drain){
      b.x=a.x+48*a.face;
      tick({light:true});live(12);
      assert.equal(a.hp,92+Math.floor(list('hit').at(-1).damage/2));
      live(76);assert.equal(a.zoeDrain,1);
      live(1);assert.equal(a.zoeDrain,0);
    }
  }
  {
    const {a,b,tick,live,list}=match(side);
    let calls=0;
    Math.random=()=>calls++?.99:.1;
    tick({ultimate:true});live(21);
    b.x=a.x;live(110);
    assert.equal(list('xDie')[0].die,6);
    assert(!list('tickDamage').length&&b.hp===b.maxHp);
  }

  for(let count=3;count<=7;count++){
    const {d,b,tick,list}=match(side,'scarlett7','leo');
    Math.random=()=>(count-2.5)/5;
    for(let i=0;i<280;i++){
      tick({ultimate:i===0});
      if(i===15){
        assert.equal(d.projectiles.length,count);
        assert.equal(new Set(d.projectiles.map(p=>p.x)).size,count);
        assert(d.projectiles.every(p=>p.kind==='phi'&&p.y>=78&&p.y<100));
        assert.doesNotThrow(()=>JSON.stringify(d.projectiles));
      }
    }
    assert.equal(list('fire').length,count);
    assert.equal(list('hit').length,count);
    assert(list('hit').every(e=>e.kind==='phi'&&e.damage===7&&e.stun===15));
    assert.equal(list('hit').filter(e=>e.finisher).length,1);
    assert(list('hit').at(-1).finisher);
    assert.equal(b.maxHp-b.hp,7*count);
    assert(!d.projectiles.length&&!list('mute').length);
  }
  for(const guard of [false,true]){
    const {d,b,tick,list}=match(side,'scarlett7');
    Math.random=()=>.99;
    for(let i=0;i<280;i++)tick({ultimate:i===0},guard?{guard}:{[side?'right':'left']:true});
    assert(!d.projectiles.length);
    if(guard){
      assert.equal(list('block').length,7);
      assert(!list('hit').length);
    }else{
      assert(list('phiBank').length>0);
      assert(list('hit').some(e=>e.bounces>0));
      assert(b.maxHp-b.hp<49);
    }
  }
 }
}finally{Math.random=random}
console.log('Zoe phantom, all dice faces, lifesteal timing and golden volleys passed.');
