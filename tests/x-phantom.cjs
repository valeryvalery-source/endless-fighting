// X's guest attacks use the duel clock, including hitstop and moving decks.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

const random=Math.random;
try{
 for(const side of [0,1]){
  for(const deck of [false,true])for(const dodge of [false,true]){
    Math.random=()=>.1;
    const d=new Duel('zoe','zoe',0,0).enablePlatforms();
    const f=d.fighters[side],t=d.fighters[1-side],events=[];
    f.x=320-f.face*134;t.x=320+f.face*26;
    if(deck){t.y=d.platform.y;t.platform=d.platform}
    d.zoePhantom(f,t);
    // Mid-fall pause, then step out of the committed lane for a miss.
    let eventX,riderAt;
    const next=()=>{events.push(...d.step({},{}))};
    for(let k=1;k<=76;k++){
      if(k===14){
        d.freeze=5;
        for(let j=0;j<5;j++)next();
        assert.equal(f.xDrop.age,13);
        if(dodge){t.x+=f.face*98;t.platform=null}
      }
      next();
      if(k===16){
        const cue=events.find(e=>e.type==='xKneel');
        assert(cue);
        assert.equal(cue.hit,!dodge);
        assert.equal(cue.y,deck&&!dodge?d.platform.y:303);
        assert.equal(t.daze,dodge?0:60);
        assert.equal(t.mute,dodge?0:120);
        assert.equal(cue.x,f.xDrop.x);
        if(!dodge)assert((t.x-cue.x)*cue.face>20);
        eventX=cue.x;
        riderAt=cue.x-d.platform.x;
      }
      if(k>16&&k<76){
        assert(f.xDrop);
        if(deck&&!dodge)assert(Math.abs((f.xDrop.x-d.platform.x)-riderAt)<1e-6);
        else assert.equal(f.xDrop.x,eventX);
      }
    }
    assert(!f.xDrop);
    assert.equal(events.filter(e=>e.type==='xKneel').length,1);
  }

  for(const die of [2,5]){
    const d=new Duel('zoe','zoe',0,0).enablePlatforms();
    const f=d.fighters[side],t=d.fighters[1-side];
    let calls=0;
    Math.random=()=>calls++===0?.1:(die-.5)/6;
    f.x=side?618:22;f.energy=100;t.x=side?22:618;
    const strikeTimes=[];
    for(let i=0;i<150;i++){
      const attack={ultimate:!i},ev=side?d.step({},attack):d.step(attack,{});
      const p=d.projectiles.find(s=>s.kind==='gravity');
      if(!p)continue;
      const age=p.age-1;
      assert.equal(p.die,die);
      assert(p.guestX>=58&&p.guestX<=582);
      assert.equal(p.guestFace,Math.sign((die>3?p.x:f.x)-p.guestX));
      if(die<=3&&age<=30){
        assert.equal(p.catchX,f.x);
        assert.equal(p.catchY,f.y-43);
        assert.equal(f.zoeDrain,age===30?180:0);
      }
      if(ev.some(e=>e.status==='bladeStorm'))strikeTimes.push(age);
    }
    assert.deepEqual(strikeTimes,die>3?[36,44,52,60,68]:[]);
  }
 }
}finally{Math.random=random}
console.log('X lands once on the correct surface, kneels for 60 frames, and times both dice branches.');
