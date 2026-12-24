// Match-clock timing and real input for both seats, including hitstop.
'use strict';
global.window=global;
const assert=require('node:assert/strict');
require('../combat.js');
function setup(id,seat,gap=225){
  const d=seat?new Duel('pan',id):new Duel(id,'pan');
  const f=d.fighters[seat],t=d.fighters[1-seat],log=[];
  f.x=seat?490:150;t.x=f.x+gap*f.face;f.energy=100;
  function tick(a={},b={}){
    const e=seat?d.step(b,a):d.step(a,b);
    log.push(...e);
    return e;
  }
  function run(n,a,b){
    while(n-->0){
      while(d.freeze)tick(a,b);
      tick(a,b);
    }
  }
  return {d,f,t,log,tick,run,events:type=>log.filter(e=>e.type===type)};
}
const random=Math.random;
try{
 Math.random=()=>.99;
 for(const seat of [0,1]){
  for(const hold of [1,41,42,52]){
    const {t,f,events,run}=setup('pan',seat,61);
    const guard={guard:true};
    run(hold+1,{heavy:true},guard);run(12,{},guard);
    assert.equal(events('guardBreak').length,Number(hold>=42));
    if(hold<42){assert.equal(events('block').length,1);continue}
    assert(events('guardBreak')[0].panLaunch);
    assert(t.stun && t.vy<0 && t.vx*f.face>0 && !t.block);
    run(9);
    assert(t.y<250);
  }
  {
    const {t,events,run}=setup('pan',seat,61);
    run(43,{heavy:true});run(9);run(1,{},{parry:true});run(4);
    assert.equal(events('parry').length,1);
    assert.equal(events('guardBreak').length,0);
    assert.equal(t.hp,t.maxHp);
  }
  for(const block of [true,false]){
    const {f,t,events,run,tick}=setup('jiahui',seat);
    tick({ultimate:true});
    assert.equal(f.goldSlam.age,0);
    const strikes=[];
    for(let i=1;i<=180;i++){
      run(1,{},{guard:block});
      const count=events('tickDamage').filter(e=>e.status==='goldSlam').length;
      if(count>strikes.length)strikes.push(i);
      if(i<180)assert.equal(f.goldSlam.age,i);
    }
    assert.deepEqual(strikes,block?[]:[24,60,96,132,168]);
    assert.equal(f.goldSlam,null);assert.equal(f.wheelTime,180);
    if(!block)assert.equal(t.maxHp-t.hp,30);
  }
  {
    const {f,t,tick,events,run}=setup('jiahui',seat);
    tick({ultimate:true});run(18);const x=f.goldSlam.x;
    t.x=x+f.face*75;
    run(6);assert.equal(f.goldSlam.x,x);
    assert(!events('tickDamage').length);
    run(36);assert.equal(events('tickDamage')[0].status,'goldSlam');
    tick({parry:true});run(12);assert(!f.goldSlam&&!f.wheelTime);
  }
  {
    const {t,d,tick,events,run}=setup('seer',seat);
    tick({ultimate:true});run(56);
    assert.equal(t.scorch,480);assert.equal(t.maxHp-t.hp,25);
    assert.equal(d.projectiles.filter(p=>p.kind==='pyre').length,3);
    run(240);assert.equal(t.scorch,240);
    assert.equal(d.projectiles.filter(p=>p.kind==='pyre').length,3);
    run(239);assert.equal(t.scorch,1);assert.equal(t.mute,1);
    assert.equal(d.projectiles.length,0);
    run(1);assert(!t.mute&&!t.scorch);
    assert.equal(events('mute').length,8);
    assert.equal(events('tickDamage').filter(e=>e.status==='scorch').length,16);
  }
  {
    const {t,d,tick,events,run}=setup('seer',seat,295);
    tick({parry:true});run(9);const p=d.projectiles[0];
    t.y-=80;t.vy=-2;run(1);
    assert(p.vy<0 && Math.abs(Math.hypot(p.vx,p.vy)-13)<1e-7);
    for(let i=0;i<40&&!p.hits;i++)tick();
    assert.equal(p.hits,1);
    assert.equal(events('hit')[0].effect,'mindBall');
    const vy=p.vy;t.y-=48;run(1);assert.equal(p.vy,vy);
    run(301);assert(events('hit').length<=2);
  }
 }
}finally{Math.random=random}
console.log('Charged launch, high-speed pearl, 8s Mindfire and five-beat Golden Light passed on both seats.');
