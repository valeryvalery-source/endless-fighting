// Run without a browser. One live tick excludes global impact freeze.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
function match(id,side,gap=48,other='pan'){
  const d=side?new Duel(other,id):new Duel(id,other);
  const [a,b]=[d.fighters[side],d.fighters[1-side]];
  a.x=side?490:150;b.x=a.x+a.face*gap;
  a.energy=100;
  const log=[];
  function step(k={},q={}){
    const e=side?d.step(q,k):d.step(k,q);
    log.push(...e);return e;
  }
  function live(n,k={},q={}){
    for(let i=0;i<n;i++){
      while(d.freeze)step(k,q);
      step(k,q);
    }
  }
  return {a,b,d,step,live,events:t=>log.filter(e=>e.type===t)};
}
const random=Math.random;
try{
 for(const side of [0,1]){
  Math.random=()=>.99;
  for(const low of [false,true]){
    Math.random=()=>low?.099:.1;
    const {a,b,step,live,d,events}=match('zoe',side,265);
    const start=b.x;
    step({ultimate:true},{guard:true});
    live(14,{},{guard:true});
    const horizon=d.projectiles.find(p=>p.kind==='gravity');
    assert(horizon.y<b.y-100);const high=horizon.y;
    live(11,{},{guard:true});
    assert(high<horizon.y&&!events('hit').length);
    live(1,{},{guard:true});
    assert.equal(b.stun,low?24:0);
    live(89,{},{guard:true});
    assert.equal(events('guardBreak').length,Number(low));
    assert.deepEqual(events('hit').map(e=>e.damage),Array(15).fill(2));
    assert(Math.abs(b.x-a.x)<Math.abs(start-a.x)-40);
    assert.equal(b.maxHp-b.hp,30);
    live(20);assert(!d.projectiles.length);
  }
  Math.random=()=>.99;
  {
    const {b,d,step,live,events}=match('zoe',side,150);
    step({ultimate:true});live(17);
    b.x=side?28:612;live(26);
    assert(!events('hit').length);
    b.x=d.projectiles[0].x;b.bookTime=120;live(12);
    assert.equal(events('hit').length,2);
  }
  {
    const {b,step,live,events}=match('zoe',side,325);
    const x=b.x;step({parry:true});live(46);
    assert(Math.abs(b.x-x)>=32&&Math.abs(b.x-x)<=36);
    assert.equal(events('hit')[0].effect,'gravityWell');
  }
  for(const combo of [false,true]){
    const {step,b,events}=match('zoe',side);
    let top=b.y;
    for(let i=0;i<74;i++){
      step({light:combo&&(i===0||i===10),heavy:i===(combo?20:0)});top=Math.min(top,b.y);
    }
    const hit=events('hit').at(-1);
    assert.equal(hit.route,combo?'JJK':'K');
    assert.equal(hit.variant,'gravityUpper');
    assert(top<240&&!events('fire').length);
  }
  {
    const {a,b,step,live,events}=match('seer',side,205);
    step({special:true});live(8);
    assert.equal(a.bookTime,180);
    step({},{heavy:true});
    live(60);
    b.x=a.x+a.face*42;
    step({},{light:true});live(30);
    assert(events('block').some(e=>e.book&&!e.kind));
    assert.equal(a.hp,a.maxHp);
    live(a.bookTime);assert(!a.bookTime);
    step({},{light:true});live(15);assert(a.hp<a.maxHp);
  }
  {
    const {a,b,d,step,live,events}=match('seer',side,230,'sample');
    step({special:true});live(8);
    step({},{heavy:true});live(36);
    assert(events('block').some(e=>e.book&&e.kind==='bullet'));
    assert.equal(a.hp,a.maxHp);assert(!d.projectiles.length&&b.ammo<b.mag);
  }
  for(const key of ['light','heavy']){
    const {a,b,d,step,live,events}=match('seer',side,185);
    step({parry:true});live(45);
    assert(events('hit').some(e=>e.effect==='mindBall'));
    assert((b.x-a.x)*a.face>185&&d.projectiles[0].banks);
    assert.equal(Math.hypot(d.projectiles[0].vx,d.projectiles[0].vy),13);
    for(let i=0;i<220&&!a.goldTime;i++)live(1);
    assert.equal(a.goldTime,180);
    assert.equal(events('hit').filter(e=>e.effect==='mindBall').length,2);
    assert(!d.projectiles.length);
    b.x=a.x+a.face*110;
    const hp=b.hp;
    step({[key]:true});live(1);assert(a.action.gold);
    live(40);
    const base=match('seer',side,110);
    base.step({[key]:true});base.live(42);
    assert.equal(hp-b.hp-(base.b.maxHp-base.b.hp),key==='light'?3:4);
    live(a.goldTime);assert(!a.goldTime);
  }
  {
    const {a,b,d,step,live,events}=match('seer',side,135);
    step({ultimate:true});live(14);
    assert(b.mindLift);
    live(24);assert(b.y<200&&b.stun);
    assert.equal(d.projectiles.filter(q=>q.kind==='pyre').length,3);
    live(18);assert.equal(b.y,303);assert.equal(b.scorch,480);
    assert.equal(b.maxHp-b.hp,25);
    assert.equal(events('hit').at(-1).damage,10);
    assert.equal(events('tickDamage').find(e=>e.status==='mindSlam').damage,15);
    const hits=events('hit').length;
    step({light:true});live(48);
    assert.deepEqual(events('hit').slice(hits).map(e=>e.damage),[3,3,3]);
    live(b.scorch);
    assert.equal(events('tickDamage').filter(e=>e.status==='scorch'&&e.damage===1).length,16);
    assert(events('tickDamage').some(e=>e.status==='pyre'&&e.damage===1));
    assert.equal(a.hp,a.maxHp);
  }
  for(const id of ['river','lee','james']){
    for(const back of [false,true]){
      const {a,step,live}=match(id,side,210),start=a.x,face=a.face;
      step({parry:true,[face>0?'left':'right']:back});live(16);
      assert((a.x-start)*face*(back?-1:1)>70);
    }
    if(id==='james')continue;
    const {a,b,step,live,events}=match(id,side,44);
    step({light:true});live(id==='lee'?5:4);
    assert.equal(events('hit')[0].damage,id==='lee'?8:7);
    assert.equal(b.maxHp-b.hp,events('hit')[0].damage);
  }
  {
    const {a,b,step,live,events}=match('river',side,66);
    const dir=a.face;
    step({special:true});live(11);
    assert(b.backToss);
    live(6);assert(b.y<a.y-45);
    live(6);assert(!b.backToss&&(b.x-a.x)*dir<0&&b.vx*dir<0);
    assert.deepEqual(events('hit').map(e=>e.damage),[10,11]);
  }
  {
    const {a,b,step,live,events}=match('lee',side,42);
    step({special:true});live(15);assert(!a.barbell);
    live(1);assert(a.barbell&&!a.cd);live(90);assert(a.barbell&&!a.cd);
    step({light:true});live(23);assert(events('hit')[0].damage>8);
    b.x=a.x+a.face*175;step({special:true});live(9);
    assert(a.barbell&&!a.cd);
    live(1);assert(!a.barbell&&a.cd===210);
    live(20);assert(events('hit').some(e=>e.kind==='barbell'&&e.damage===22));
  }
  {
    const {a,b,d,step,live,events}=match('tony',side,185);
    step({ultimate:true});live(73);
    assert.equal(events('fire').filter(e=>e.kind==='sodaBubble').length,9);
    assert(!d.projectiles.some(p=>p.kind==='sodaBottle'));
    live(1);
    const bottles=()=>d.projectiles.filter(p=>p.kind==='sodaBottle');
    assert.equal(bottles().length,3);
    a.x=side?506:134;b.x=side?256:384;live(32);
    b.x=320;b.vx=b.vy=0;b.y=303;
    live(1);
    assert(!a.sodaStun&&b.sodaStun===60&&b.stun===60);
    assert.equal(bottles().length,2);live(59,{},{light:true});
    assert(b.stun===1&&!b.action);live(1);assert(!b.sodaStun);
    live(240);assert(!bottles().length);
  }
 }
}finally{Math.random=random}
console.log('Both facings passed for gravity, book, gold, pyres, slips, toss, barbell and soda.');
