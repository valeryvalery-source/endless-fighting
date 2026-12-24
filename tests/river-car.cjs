// Run with node tests/river-car.cjs.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

function match(side,id='river',stage=-1){
  const d=side?new Duel('pan',id,0,stage):new Duel(id,'pan',0,stage);
  const a=d.fighters[side],b=d.fighters[1-side],log=[];
  const step=(input={},defense={})=>{
    const events=side?d.step(defense,input):d.step(input,defense);
    log.push(...events);
    return events;
  };
  const list=type=>log.filter(e=>e.type===type&&e.owner===side);
  const car=()=>d.projectiles.find(p=>p.kind==='riverCar');
  return {d,a,b,step,list,car};
}

const random=Math.random;
try{
  for(const side of [0,1]){
    const forward=side?'left':'right',back=side?'right':'left';
    for(const [id,dir,roll] of [['lee',forward,0],['james',forward,0],
        ['river',back,0],['river',forward,.3]]){
      Math.random=()=>roll;
      const {step,list,car,a}=match(side,id);
      step({parry:true,[dir]:true});
      assert.equal(a.variant,'slip');
      assert.equal(list('slip')[0].retreat,dir===back);
      assert(!car());
    }
    Math.random=()=>.299999;
    // Verify the timing for both entry edges, mid-stage and the far wall.
    for(const [start,target] of [[22,58],[198,442],[22,618],[560,618]]){
      const {d,a,b,step,list,car}=match(side);
      a.x=side?640-start:start;b.x=side?640-target:target;
      const face=a.face;
      let crossed=false,clear=false,descending=false;
      for(let i=0;i<90;i++){
        step(i===0?{parry:true,[forward]:true}:{parry:i===71});
        if(i<16){
          assert(!car().launched);
          assert.equal(list('riverPass').length,0);
        }
        if(i===16)assert(car().launched);
        const p=car();
        if(p?.launched){
          assert.equal(Math.sign(p.vx),face);
          if(Math.abs(p.x-a.x)<p.r){
            crossed=true;
            assert(a.y<303-44,'Cairns must clear the roof');
          }
          if((p.x-a.x)*face>p.r)clear=true;
        }
        if(a.vy>1.5&&a.y<303){
          assert(clear,'The car must pass before descent');
          descending=true;
        }
      }
      assert(crossed&&descending);
      for(const event of ['riverWarning','riverPass','jump','land','slip'])
        assert.equal(list(event).length,1,event);
      assert.deepEqual(list('hit').map(e=>e.damage),[10]);
      assert.equal(a.y,303);assert.equal(a.hp,a.maxHp);
      assert.equal(b.hp,b.maxHp-10);
      assert(!a.action);assert.equal(d.projectiles.length,0);
    }
    // Neutral Q is the game's default forward slip. Guard, jump and a
    // moving platform must still counter a successful summon.
    for(const mode of ['guard','jump','deck','parry']){
      const {a,b,d,step,list}=match(side,'river',mode==='deck'?0:-1);
      if(mode==='deck'){
        d.enablePlatforms();
        b.x=d.platform.x;b.y=d.platform.y;b.platform=d.platform;
      }
      for(let i=0;i<88;i++)step({parry:i===0},{
        guard:mode==='guard',jump:mode==='jump'&&i===16,parry:mode==='parry'&&i===26
      });
      assert.equal(list('riverWarning').length,1);
      assert.equal(list('hit').length,0);
      assert.equal(list('block').length,Number(mode==='guard'));
      assert.equal(b.maxHp-b.hp,mode==='guard'?2:0);
      assert.equal(d.projectiles.length,0);
      assert(a.y===303||a.platform);
    }
  }
}finally{Math.random=random}
console.log('Cairns pass verified from both sides: chance, direction, cooldown, timing, one hit and defenses.');
