// Node tests/psyche.cjs — use real button inputs, time stops and both facing directions.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

const ids=Object.keys(FightGuide).filter(id=>FightGuide[id].system==='orbit');
assert.deepEqual(ids.sort(),['scarlett7','seer','steve','tony','zoe']);

for(const id of ids)for(const side of [0,1]){
  function play(key,gap,{guard=false,parryAt=-1,hold=1,orbits=0}={}){
    const duel=side?new Duel('pan',id):new Duel(id,'pan');
    const a=duel.fighters[side],b=duel.fighters[1-side],face=a.face;
    const tag=[id,side,key,gap,guard,parryAt,hold,orbits].join('/');
    a.x=side?565:75;
    a.orbits=orbits;
    const x=b.x=a.x+gap*face;
    const events=[];
    const origin=a.x;
    let height=0,orbitsAtHit,jump=0,book=0;
    for(let tick=0;tick<135;tick++){
      const atk={[key]:tick<hold},def={guard,parry:tick===parryAt};
      const step=side?duel.step(def,atk):duel.step(atk,def);
      for(const e of step){
        events.push({...e,tick,time:a.action?.time});
        if(e.type==='hit')orbitsAtHit??=a.orbits;
      }
      height=Math.max(height,303-b.y);
      jump=Math.max(jump,303-a.y);
      book=Math.max(book,a.bookTime);
      if(guard){
        assert.equal(b.x,x,tag+' blocked movement');
        assert.equal(b.y,303,tag+' blocked launch');
      }
    }
    const hits=events.filter(e=>e.type==='hit');
    const fired=events.filter(e=>e.type==='fire');
    return {tag,events,hits,fired,height,jump,book,advance:Math.abs(a.x-origin),orbitsAtHit,
      dx:(b.x-x)*face||0,damage:b.maxHp-b.hp,returned:a.maxHp-a.hp};
  }

  const steve=id==='steve',zoe=id==='zoe',seer=id==='seer',dive=id==='scarlett7';
  const light=play('light',44),guarded=play('light',44,{guard:true});
  assert.equal(light.damage,steve?10:6,light.tag);
  assert(light.dx>(zoe?4:10)&&light.dx<30,light.tag);
  assert.equal(guarded.damage,steve?2:zoe?1:3,guarded.tag);
  assert.equal(guarded.hits.filter(e=>e.throughGuard).length,steve||zoe?0:3);
  if(zoe){
    const close=play('heavy',68),ranged=play('heavy',69);
    assert.equal(close.hits[0].variant,'gravityUpper');
    assert(!close.fired.length&&close.height>60);
    assert.equal(ranged.hits[0].effect,'cannon');
    assert.equal(ranged.fired.length,1);
  }

  // First input starts charging; the following 42 simulation ticks fill it.
  for(const hold of [1,43]){
    const cannon=play('heavy',365,{hold});
    const {tag,hits,fired}=cannon;
    assert.equal(fired.length,steve?7:1,tag);
    assert.equal(hits.length,fired.length,tag);
    assert(hits.every(e=>!e.stun&&e.effect==='cannon'&&e.tick>fired[0].tick+10),tag);
    const base=steve?(hold===1?12:22):(hold===1?10:18);
    assert.equal(hits.reduce((n,e)=>n+e.damage,0),base,tag);
    const poison=cannon.events.filter(e=>e.type==='tickDamage'&&e.status==='poison');
    assert.equal(poison.length,id==='tony'?1:0,tag);
    assert.equal(cannon.damage,base+poison.length,tag);
    assert.equal(cannon.orbitsAtHit,steve?0:1,tag);
    assert(cannon.dx>30,tag);
    const block=play('heavy',365,{hold,guard:true});
    assert.equal(block.hits.length,0,block.tag);
    assert(block.events.some(e=>e.type==='block'),block.tag);
    const counter=play('heavy',365,{hold,parryAt:hits[0].tick-1});
    assert(counter.events.some(e=>e.type==='parry'&&e.reflected),counter.tag);
    assert.equal(counter.damage,0,counter.tag);
    assert.equal(counter.dx,0,counter.tag);
    assert(counter.returned>0,counter.tag);
  }

  for(const gap of [44,68,69,180]){
    const {tag,hits,fired,dx,height,jump,book,advance}=play('special',gap);
    if(seer){
      assert.equal(book,180,tag);
      assert(!hits.length&&!fired.length&&!dx,tag);
      continue;
    }else if(dive){
      assert(jump>=60&&dx>=65&&height>0,tag);
      assert.equal(fired[0].time,13,tag);
      assert.equal(hits[0].variant,'diveCannon',tag);
    }else if(zoe){
      assert.equal(advance,Math.max(0,gap-70),tag);
      assert.equal(fired[0].time,11,tag);
      assert.equal(hits[0].kind,'star',tag);
      assert(dx>0,tag);
    }else if(gap<=68){
      assert.equal(hits[0].variant,'kickWave',tag);
      assert.equal(hits[0].time,6,tag);
      assert.equal(fired[0].time,12,tag);
      assert(hits[1].effect==='kickWave'&&hits[1].tick>fired[0].tick,tag);
      assert(height>=90&&dx>=90,tag);
    }else{
      assert(fired[0].tick<hits[0].tick&&hits.every(e=>e.kind&&e.effect!=='kickWave'),tag);
      assert(dx>=65,tag);
    }
    const block=play('special',gap,{guard:true,orbits:3});
    assert.equal(block.hits.length,0,block.tag);
    assert(block.events.some(e=>e.type==='block'),block.tag);
  }
  if(seer)continue;
  // A parry interrupts the kick or returns the first airborne shot.
  const parried=play('special',44,{parryAt:zoe||dive?10:5});
  assert(parried.events.some(e=>e.type==='parry'),parried.tag);
  assert.equal(parried.fired.length,Number(zoe||dive),parried.tag);
  if(zoe||dive)assert(parried.returned>0,parried.tag);
  assert.equal(parried.dx,0,parried.tag);
}
// Splash Shield only retraces moving shots. A stationary field has no
// flight history. Even a guaranteed roll must not send it down that path.
for(const side of [0,1]){
  function reflect(id,key,value){
    const d=side?new Duel('tony',id):new Duel(id,'tony');
    const a=d.fighters[side],b=d.fighters[1-side],random=Math.random;
    a.energy=100;b.x=a.x+112*a.face;
    const events=[];
    let flash=0;
    try{
      Math.random=()=>value;
      for(let i=0;i<163;i++){
        const input={[key]:i===12},defense={parry:i===0};
        events.push(...(side?d.step(defense,input):d.step(input,defense)));
        flash=Math.max(flash,b.shieldFlash);
        for(const p of d.projectiles)if(p.reflected){
          assert(p.path?.length,id+' missing return path');
          assert([p.x,p.y,p.vx,p.vy].every(Number.isFinite));
        }
      }
    }finally{Math.random=random}
    return {flash,hp:b.maxHp-b.hp,returns:events.filter(e=>e.type==='parry'&&e.water).length};
  }
  assert.deepEqual(reflect('scarlett7','light',.399),{flash:10,hp:0,returns:3});
  assert.deepEqual(reflect('scarlett7','light',.4),{flash:0,hp:6,returns:0});
  assert.equal(reflect('tony','ultimate',0).returns,9);
  for(const [id,key] of [['zoe','parry'],['zoe','ultimate'],['seer','ultimate']]){
    const {flash,hp,returns}=reflect(id,key,0);
    assert(!returns&&!flash&&hp>0,id+' '+key);
  }
}
console.log('Psyche: melee and ranged J/K, unique L skills, guard, parry and water reflection passed.');
