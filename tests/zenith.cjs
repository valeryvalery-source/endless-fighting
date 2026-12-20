// The blade, the L-only lock and Steve's bottle all use the live duel clock.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');

function match(side,gap=172,stage=-1,foe='pan') {
  const d=side?new Duel(foe,'zenith',0,stage):new Duel('zenith',foe,0,stage);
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
  const near=kind=>d.projectiles.some(p=>p.owner===side&&p.kind===kind&&Math.abs(p.x-b.x)<46);
  return {d,a,b,dir,tick,play,events,near};
}
const start=i=>({special:!i});
function landBlade(side) {
  const battle=match(side);
  const {a,b,d,tick,play,events}=battle;
  tick({special:true});
  assert.equal(a.cd,900);
  for(let i=0;i<70&&!b.lLock;i++)tick();
  assert.deepEqual(events('hit','laserKnife').map(e=>[e.owner,e.damage]),[[side,9]]);
  assert.equal(b.lLock,360);
  assert.deepEqual(events('lLock').map(e=>[e.owner,e.attacker,e.duration]),[[b.side,side,360]]);
  const cd=a.cd;
  play(d.freeze);
  assert.equal(a.cd,cd);
  assert.equal(b.lLock,360);
  return battle;
}
const random=Math.random;
try {
  for(const side of [0,1]){
    Math.random=()=>.99;
    {
      const {a,b,dir,tick,play,events}=landBlade(side);
      const [knife]=events('fire','laserKnife');
      assert.deepEqual([knife.time,knife.elapsed,knife.face,knife.x,knife.y],[13,17,dir,a.x+dir*44,a.y-47]);
      assert.equal(events('jump').length,0);
      assert.equal(events('swing').length,0);
      assert.equal(events('fire','laserKnife').length,1);
      // Holding L cannot start a skill or spend its cooldown while locked.
      play(359,()=>({}),()=>({special:true}));
      assert.deepEqual([b.lLock,b.cd,b.mute,b.silence],[1,0,0,0]);
      assert(!b.action);
      tick();
      assert.equal(b.lLock,0);
      tick({},{special:true});
      assert.equal(b.route,'L');
      assert(b.cd>0);
    }
    {
      const {a,b,tick,play,events}=landBlade(side);
      play(160);
      tick({special:true});
      assert(!a.action);
      play(a.cd-1);
      assert.equal(a.cd,1);
      tick();
      assert.equal(a.cd,0);
      tick({special:true});
      assert.equal(a.cd,900);
      assert.equal(events('attack').length,2);
      assert.equal(b.lLock,0);
    }
    // At long range the blade can connect after the throw animation ends.
    // The lock runs beside an existing cooldown without modifying it.
    {
      const {a,b,d,dir,tick,play,events}=match(side);
      a.x=dir>0?32:608;
      b.x=640-a.x;
      b.cd=500;
      play(18,start);
      const [p]=d.projectiles;
      assert.equal(p.kind,'laserKnife');
      assert.deepEqual([p.vx,p.vy],[dir*12,0]);
      play(38);
      assert(!a.action&&!b.lLock);
      for(let i=0;i<15&&!b.lLock;i++)tick();
      assert.equal(events('hit','laserKnife').length,1);
      assert.equal(b.lLock,360);
      assert.equal(b.cd,500-b.clock);
    }
    // A staff finisher ending in L retains its standard cooldown.
    {
      const {a,tick,events}=match(side,38);
      for(let i=0;i<50&&!a.cd;i++)tick({light:i===0||i===10,special:i===20});
      assert.equal(a.route,'JJL');
      assert.equal(a.cd,210);
      assert.equal(events('fire','laserKnife').length,0);
    }
    // The lock does not silence basic attacks, Q or a ready super.
    for(const [foe,button,route] of [
      ['pan','light','J'],['river','heavy','K'],['zoe','parry','P'],
      ['sample','ultimate','U'],['jessie','light','J']
    ]){
      const {b,tick,play}=match(side,172,-1,foe);
      play(80,start);
      assert(b.lLock>0);
      play(20,()=>({}),()=>({special:true}));
      assert(!b.drawing&&!b.action&&!b.cd);
      b.energy=100;
      tick({},{special:true,[button]:true});
      if(button==='heavy')tick();
      assert.equal(b.route,route,foe);
    }
    // A launcher entered with L must also respect the lock.
    {
      const {b,tick,play,events}=match(side,172,-1,'jessie');
      play(80,start);
      const forward=b.face>0?'right':'left';
      tick({},{guard:true});
      tick({},{[forward]:true,special:true});
      play(25);
      assert(!events('attack').some(e=>e.owner===b.side));
      assert(!b.drawing&&!b.cd);
    }
    // A horizontal throw stays on the launch plane. The defender can be
    // above or below the blade without pulling Zenith along.
    for(const onDeck of [true,false]){
      Math.random=()=>0;
      const {a,b,d,play,events}=match(side,172,3);
      const rider=onDeck?a:b;
      rider.platform=d.platform;rider.x=d.platform.x;rider.y=d.platform.y;
      (onDeck?b:a).x=d.platform.x+(onDeck?172:-172)*a.face;
      play(90,start);
      assert.equal(events('fire','laserKnife').length,1);
      assert.equal(events('hit').length,0);
      assert(!a.steveCD&&!a.linkTime&&!b.lLock);
      assert(a.cd>0);
    }
    for(const mode of ['guard','parry']){
      const {a,b,play,events,near}=match(side);
      play(100,start,()=>mode==='guard'?{guard:true}:{parry:near('laserKnife')});
      assert.equal(events(mode==='guard'?'block':'parry','laserKnife').length,1);
      assert(!b.lLock&&!a.linkTime&&!a.steveCD);
      assert.equal(events('steveCall').length,0);
      if(mode==='parry'){
        const [returned]=events('hit','laserKnife');
        assert(returned.reflected&&returned.owner===b.side&&returned.damage>9);
        assert(a.lLock>0);
      }else assert(!a.lLock);
    }
    for(const gap of [235,360,526]) {
      const {a,b,dir,events,play}=match(side);
      a.x=320-dir*gap/2;b.x=320+dir*gap/2;
      Math.random=()=>0;
      play(160,start);
      assert.equal(events('hit','laserKnife').length,1);
      assert.equal(events('hit','bottle').length,1,'Long assist at '+gap);
    }
    for(const mode of ['missRoll','hit','block','parry','link']){
      Math.random=()=>mode==='missRoll'?.25:.249;
      const {a,b,play,events,dir,near}=match(side,mode==='link'?LinkReplays.zenith[0]:120);
      play(120,mode==='link'?i=>linkInputs('zenith',i)[0]:start,
        ()=>({guard:mode==='block'&&!!b.lLock,parry:mode==='parry'&&near('bottle')}));
      assert.equal(events('hit','laserKnife').length,1);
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
        assert(!a.lLock);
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
      const {a,b,dir,d,tick,play,events}=landBlade(side);
      assert.equal(a.steveCD,480);
      assert.equal(a.steveAssist.age,0);
      for(let age=1;age<=15;age++){
        const beats=tick().filter(e=>e.type==='steveBeat');
        assert.deepEqual(beats.map(e=>[e.owner,e.index]),age===4||age===8?[[side,age/4]]:[]);
      }
      const bottle=d.projectiles.find(p=>p.kind==='bottle');
      assert(bottle.autonomous&&bottle.vx===11*dir&&bottle.vy<0);
      assert.equal(a.steveCD,465);
      play(160);
      // Steve's eight-second cooldown is shorter than the new blade's.
      // Reset only the blade here to exercise the assist guard separately.
      a.cd=0;b.x=a.x+140*dir;
      play(100,start);
      assert.equal(events('hit','laserKnife').length,2);
      assert.equal(events('steveCall').length,1);
      play(a.steveCD-1);
      assert.equal(a.steveCD,1);
      tick();
      assert.equal(a.steveCD,0);
      play(a.cd);
      b.x=a.x+140*dir;
      play(100,start);
      assert.equal(events('steveCall').length,2);
    }
  }
} finally {Math.random=random}
console.log('Zenith blade, L-only lock, cooldown, defense and Steve support passed on both sides');
