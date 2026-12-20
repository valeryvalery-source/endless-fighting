// Check the actual jump, sweep and guest throw under gameplay hitstop.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

function match(side,gap=172,stage=-1) {
  const d=side?new Duel('pan','zenith',0,stage):new Duel('zenith','pan',0,stage);
  if(stage>=0)d.enablePlatforms();
  const a=d.fighters[side],b=d.fighters[1-side],dir=a.face;
  b.x=320+dir*36;
  a.x=b.x-dir*gap;
  const log=[];
  function tick(keys={},response={}) {
    const events=side?d.step(response,keys):d.step(keys,response);
    for(const e of events)log.push({...e,time:a.action?.time,elapsed:a.action?.elapsed});
    assert(a.x>=22&&a.x<=618&&a.y<=303);
    assert(b.x>=22&&b.x<=618&&b.y<=303);
    return events;
  }
  function play(n,attack=()=>({}),defense=()=>({})) {
    for(let i=0;i<n;i++)tick(attack(i),defense(i));
  }
  const events=(name,kind)=>log.filter(e=>e.type===name&&(!kind||e.kind===kind));
  return {d,a,b,dir,tick,play,events};
}
const start=i=>({special:!i});
const random=Math.random;
try {
  for(const side of [0,1]){
    Math.random=()=>.99;
    for(const mode of ['floor','corner','jump','deck','down','across']) {
      const {d,a,b,dir,tick,events}=match(side,172,3);
      if(mode==='corner'){b.x=dir>0?618:22;a.x=b.x-172*dir}
      if(mode==='down'||mode==='across'){
        a.x=320-dir*40;a.platform=d.platform;a.y=d.platform.y;
      }
      const toDeck=mode==='deck'||mode==='across';
      if(toDeck){b.platform=d.platform;b.y=d.platform.y}
      if(mode==='jump'){
        tick({jump:true});
        for(let i=1;i<12;i++)tick();
        assert(a.y<240);
      }
      for(let i=0;i<=13;i++){
        tick(start(i));
        assert((b.x-a.x)*dir>0);
        if(i===7)assert(a.y<280);
      }
      assert.deepEqual(events('jump').filter(e=>e.route==='L').map(e=>e.elapsed),[2]);
      assert.deepEqual(events('land').filter(e=>e.owner===side&&e.route==='L').map(e=>e.elapsed),[13]);
      assert.equal(a.platform,toDeck?d.platform:null);
      assert.equal(a.y,toDeck?d.platform.y:303);
      assert(Math.abs(a.x-b.x)<=60);
      for(let i=0;i<60;i++)tick();
      assert.deepEqual(events('hit').map(e=>e.time),[17,26,36],mode);
      assert.deepEqual(events('hit').map(e=>e.elapsed),[22,34,47],mode);
      assert.equal(events('swing').length,3);
      assert.equal(events('steveCall').length,0);
    }
    for(const mode of ['far','bound','blocked','parried']){
      const {a,b,play,events}=match(side,mode==='far'?318:172);
      const from=a.x;
      if(mode==='bound')a.bind=100;
      play(92,start,i=>({guard:mode==='blocked',parry:mode==='parried'&&i===21}));
      assert.equal(events('hit').length,0);
      assert.equal(events('steveCall').length,0);
      if(mode==='far')assert(Math.abs(a.x-b.x)>150);
      if(mode==='bound')assert.equal(a.x,from);
      if(mode==='blocked')assert.equal(events('block').length,3);
      if(mode==='parried')assert.equal(events('parry').length,1);
    }

    for(const mode of ['missRoll','hit','block','parry','link']){
      Math.random=()=>mode==='missRoll'?.25:.249;
      const {a,b,play,events,dir}=match(side);
      // Allow the defender to act the instant the sweep stun expires.
      if(mode==='block'||mode==='parry')b.dazeCD=120;
      play(120,mode==='link'?i=>linkInputs('zenith',i)[0]:start,
        i=>({guard:mode==='block'&&i>=56,parry:mode==='parry'&&i===80}));
      assert.equal(events('hit').filter(e=>e.route==='L').length,3);
      assert(!a.steveAssist);
      if(mode==='missRoll'){
        assert.equal(events('steveCall').length,0);
        assert.equal(a.steveCD,0);
        assert.equal(events('steveBeat').length,0);
        continue;
      }
      assert.equal(events('steveCall').length,1);
      assert.equal(events('fire','bottle').length,1);
      assert.equal(events('fire','bottle')[0].face,dir);
      assert(a.steveCD>0);
      if(mode==='block'){
        assert.equal(events('block','bottle')[0].damage,0);
      } else if(mode==='parry'){
        assert.equal(events('parry','bottle').length,1);
        assert.equal(a.maxHp-a.hp,5);
      } else {
        assert.deepEqual(events('hit','bottle').map(e=>[e.damage,e.stun]),[[4,0]]);
        if(mode==='link'){
          assert.equal(events('link').length,1);
          assert.equal(events('hit').filter(e=>e.route==='K').length,1);
        }
      }
    }
    {
      Math.random=()=>0;
      const {a,b,dir,d,tick,play,events}=match(side);
      play(52,start);
      assert.equal(a.steveCD,480);
      play(d.freeze);
      assert.equal(a.steveAssist.age,0);
      for(let age=1;age<=15;age++){
        const beats=tick().filter(e=>e.type==='steveBeat');
        assert.deepEqual(beats.map(e=>[e.owner,e.index]),age===4||age===8?[[side,age/4]]:[]);
      }
      const bottle=d.projectiles.find(p=>p.kind==='bottle');
      assert(bottle.autonomous&&bottle.vx===11*dir&&bottle.vy<0);
      assert.equal(a.steveCD,465);
      play(210);
      b.x=a.x+140*dir;
      play(100,start);
      assert.equal(events('hit').filter(e=>e.route==='L').length,6);
      assert.equal(events('steveCall').length,1);
      play(a.steveCD-1);
      assert.equal(a.steveCD,1);
      tick();
      assert.equal(a.steveCD,0);
      b.x=a.x+140*dir;
      play(100,start);
      assert.equal(events('steveCall').length,2);
    }
  }
} finally {Math.random=random}
console.log('Zenith leaps, platform landings, guest throw, defense and linked thrust passed on both sides');
