// Run with node tests/jiahui.cjs. Use the normal input buffer, hitstop,
// dismount timers and actual native RGBA painters in both player slots.
'use strict';
const assert=require('node:assert/strict');
global.window=global;
let portraitPixels=0;
global.document={createElement(){
  const layer={};
  layer.getContext=()=>({
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData:({data})=>{layer.frame=Buffer.from(data)},
    fillRect(x,y,w,h){assert([x,y,w,h].every(Number.isFinite));portraitPixels+=w*h}
  });
  return layer;
}};
for(const script of ['roster','combat','jiahui','sprites'])require('../'+script+'.js');
const hero=endlessCast.find(h=>h.id==='jiahui');
assert.equal(hero.versusOnly,true);
assert.equal(FightGuide.jiahui.system,'gun');
let seenPortrait;
drawJiahuiPortrait({drawImage(canvas){seenPortrait=canvas}},0,0,48,48);
assert.equal(seenPortrait.width,96);
assert.equal(seenPortrait.height,96);
assert(portraitPixels>3000);

const brush={drawImage(layer,x,y){
  assert(Number.isFinite(x)&&Number.isFinite(y));
  this.frame=layer.frame;
}};
function frame(f,tick){
  brush.frame=null;
  drawFighter(brush,f.id,f.pose,tick,f.progress,f);
  assert(brush.frame?.some(Boolean),'missing sprite for '+f.variant+' '+f.pose);
  return brush.frame;
}
function match(side,gap=38){
  const d=side?new Duel('pan','jiahui'):new Duel('jiahui','pan');
  const a=d.fighters[side],b=d.fighters[1-side];
  b.x=320;a.x=b.x-gap*a.face;
  a.energy=100;
  let ticks=0;
  const log=[];
  function tick(keys={},defense={}){
    const list=side?d.step(defense,keys):d.step(keys,defense);
    for(const e of list)log.push({...e,k:a.action?.time});
    if(a.action||ticks===0||a.pose==='walk')frame(a,ticks);
    ticks++;
    return list;
  }
  function wait(n){for(let j=0;j<n;j++)tick()}
  function dismount(){
    tick({parry:true});
    assert.equal(a.variant,'dismount');
    wait(9);assert(!a.onFoot);
    assert(tick().some(e=>e.type==='switch'&&e.onFoot));
    assert(a.onFoot);assert.equal(a.system,'fist');assert.equal(a.mountCD,20*60);
    assert.equal(a.dartFlash,75);
    wait(14);
  }
  const events=type=>log.filter(e=>e.type===type);
  return {a,b,d,tick,wait,events,dismount};
}
for(const side of [0,1]){
  // A second tap during the timer must not auto-mount when it expires.
  {
    const {a,tick,wait,dismount,events}=match(side,190);
    const mounted=frame(a,0);
    dismount();
    const standing=frame(a,0);
    assert(!standing.equals(mounted));
    for(let j=0;j<8;j++)tick({right:true});
    tick({parry:true});assert(a.onFoot);
    wait(a.mountCD-2);
    tick({parry:true});assert.equal(a.mountCD,1);
    tick();assert.equal(a.mountCD,0);assert(!a.action);
    assert.equal(events('switch').length,1);
    tick({parry:true});assert.equal(a.variant,'mount');
    wait(9);assert(a.onFoot);
    tick();assert(!a.onFoot);assert.equal(a.system,'gun');
    wait(12);assert.equal(events('switch').length,2);
    assert(frame(a,0).equals(mounted));
    tick({heavy:true});wait(40);assert.equal(events('fire').length,1);
  }
  for(const foot of [false,true]){
    const {a,tick,dismount,events}=match(side);
    if(foot)dismount();
    const ammo=a.ammo;
    for(let j=0;j<65;j++)tick({light:j===0||j===10||j===21});
    assert.deepEqual(events('hit').map(e=>e.route),['J','JJ','JJJ']);
    assert.deepEqual(events('hit').map(e=>e.variant),Array(3).fill(foot?'dartJab':'armJab'));
    if(!foot)assert.deepEqual(events('hit').map(e=>e.k),[5,5,7]);
    assert.equal(a.ammo,ammo);assert.equal(events('fire').length,0);
  }
  for(const [gap,foot,expected] of [[38,false,'armBash'],[72,false,'armBash'],[73,false,'shot'],[185,false,'shot'],[38,true,'dartHeavy'],[130,true,'dartHeavy']]){
    const {a,tick,wait,dismount,events}=match(side,gap);
    if(foot)dismount();
    const ammo=a.ammo;
    tick({heavy:true});wait(52);
    assert.equal(events('hit').length,1,expected+' gap '+gap);
    assert.equal(events('hit')[0].variant,expected);
    assert.equal(a.ammo,ammo-Number(expected==='shot'));
    assert.deepEqual(events('fire').map(e=>[e.kind,e.k]),expected==='shot'?[['bullet',9]]:[]);
  }
  {
    const {tick,wait,events}=match(side);
    tick({special:true});wait(60);
    assert.deepEqual(events('fire').map(e=>e.k),[9,14,19]);
    assert(events('fire').every(e=>e.kind==='shell'));
  }
  for(const gap of [38,220]){
    const {a,b,d,tick,wait,events}=match(side,gap);
    const ammo=a.ammo;
    const returned=new Set();
    tick({ultimate:true});
    assert.equal(a.wheelTime,360);
    for(let j=0;j<105;j++){
      tick();
      for(const p of d.projectiles)if(p.returning)returned.add(p.item.index);
    }
    assert.deepEqual(events('fire').map(e=>e.k),[12,18,24]);
    assert(events('fire').every(e=>e.kind==='goldWheel'));
    assert.deepEqual(events('hit').map(e=>e.damage),[8,8,9]);
    assert.equal(b.hp,b.maxHp-27);
    assert.equal(events('tickDamage').filter(e=>e.status==='goldSlam').length,2);
    assert.equal(returned.size,3);
    assert.equal(d.projectiles.length,0);
    a.ammo=0;
    tick({light:true});wait(51);tick({heavy:true});wait(64);
    assert.deepEqual(events('fire').slice(3).map(e=>e.variant),['wheelJab','wheelHeavy']);
    assert.equal(a.ammo,0);
    assert.equal(events('reload').length,0);
    assert(a.wheelTime>1);
    wait(a.wheelTime-1);assert.equal(a.wheelTime,1);
    tick();assert.equal(a.wheelTime,0);
    a.ammo=ammo;
    tick({light:true});assert.equal(a.variant,'armJab');
  }
  for(const gap of [38,185]){
    const {a,b,tick,wait,events}=match(side,gap);
    for(let i=0;i<=42;i++)tick({heavy:true});
    tick();assert.equal(a.variant,'discCannon');
    for(let j=0;j<35&&!b.daze;j++)tick();
    assert.equal(b.daze,60);
    assert.equal(events('daze').length,1);
    assert.equal(b.hp,b.maxHp-20);assert.equal(a.ammo,a.mag-1);
    wait(72);assert.equal(b.daze,0);
  }
  // Full guard prevents both the tether and the entire marked team attack.
  for(const key of ['special','ultimate']){
    const {tick,a,b,dismount,events}=match(side);
    dismount();
    const hp=b.hp;
    for(let j=0;j<145;j++){
      tick({[key]:!j},{guard:true});
      assert(!a.lassoTime&&!b.detectiveHold);
      assert.equal(b.y,303);
    }
    assert.equal(events('block').length,1);
    assert.equal(events('hit').length,0);
    assert.equal(b.hp,hp);
  }
  {
    const {a,b,tick,wait,dismount,events}=match(side,190);
    dismount();
    const face=a.face;
    tick({special:true});wait(9);
    assert.equal(a.lassoTime,90);
    assert.equal(a.lassoX,b.x);
    wait(6);
    for(let i=1;i<=3;i++){
      tick({special:true});
      assert.equal(a.lassoTaps,i);
      wait(3);
    }
    assert(a.lassoPull>0);
    assert(Math.abs(a.x-b.x)<190);
    wait(9);
    assert.equal((b.x-a.x)*face,46);
    assert(!a.lassoTime&&!a.lassoPull&&!a.lassoTaps);
    assert(b.stun>0);
    assert.equal(events('lassoEnd')[0].success,true);
    assert.equal(events('lassoPull').length,1);
    assert.equal(events('attack').length,2);
  }
  {
    const {a,b,tick,dismount,events}=match(side,185);
    dismount();
    for(let i=0;i<130;i++){
      tick({special:true});
      assert.equal(a.lassoTaps,0);
    }
    assert(!a.lassoTime&&!a.action&&!b.stun);
    assert.equal(events('lassoEnd')[0].success,false);
    assert.equal(events('lassoPull').length,0);
    assert.equal(Math.abs(b.x-a.x),185);
  }
  {
    const {a,b,tick,dismount,events}=match(side,185);
    dismount();
    let marked=false,locked=false,peak=303;
    for(let j=0;j<180;j++){
      tick({ultimate:!j},b.detectiveHold?{jump:true,light:true,right:true}:{});
      const action=a.action;
      if(action?.time===12){
        assert.equal(action.mark.x,b.x);marked=true;
      }
      if(b.detectiveHold){
        assert(marked);assert.strictEqual(b.detectiveHold,action);
        assert.equal(b.x,action.mark.x);assert.equal(b.y,action.mark.y);
        assert(!b.action);locked=true;
      }
      peak=Math.min(peak,b.y);
    }
    assert(locked);assert(peak<200);
    assert(!b.detectiveHold);assert.equal(b.y,303);
    assert.deepEqual(events('hit').map(e=>e.k),[25,34,40,46,52,58,64,70,76]);
  }
}
// Both sides use the same roster entry in a mirror match. Armor, typed
// damage reduction and the remaining duration must stay on the actual caster.
{
  const duel=new Duel('jiahui','jiahui');
  const [a,b]=duel.fighters;
  a.energy=100;
  const hits=[];
  for(let n=0;n<180;n++)hits.push(...duel.step({ultimate:n===0},{heavy:n>=90&&n<134}));
  const cannon=hits.find(e=>e.type==='hit'&&e.effect==='discCannon');
  assert.equal(cannon.damage,8);
  assert.equal(cannon.stun,0);
  assert.equal(a.hp,a.maxHp-8);
  while(a.goldSlam)hits.push(...duel.step());
  assert.equal(b.hp,b.maxHp-30);
  assert.deepEqual(hits.filter(e=>e.status==='goldSlam').map(e=>e.damage),[1,1,1,1,1]);
  for(let i=0;i<10;i++)duel.periodic(b,a,1,'pyre');
  assert.equal(a.hp,a.maxHp-12);
  assert(a.wheelTime>0&&!b.wheelTime);
  duel.step({parry:true});
  for(let i=0;i<10;i++)duel.step();
  assert(a.onFoot&&!a.wheelTime&&!a.goldSlam);
}
{
  const duel=new Duel('jiahui','zoe'),[a,b]=duel.fighters;
  a.energy=b.energy=100;
  duel.step({ultimate:true});
  for(let i=0;i<13;i++)duel.step();
  assert(duel.projectiles.length>0);
  const events=duel.step({},{ultimate:true});
  assert(events.some(e=>e.type==='interrupt'&&e.owner===0));
  assert(!a.wheelTime&&!a.goldSlam&&!duel.projectiles.some(p=>p.kind==='goldWheel'));
}
// Hand a confirmed L to the CPU or interrupt its caster. The CPU still
// has to produce all three edges; a broken link cannot resume on its own.
for(const ai of [false,true]){
  const duel=new Duel('pan','jiahui'),[target,caster]=duel.fighters;
  for(let n=0;n<36;n++)duel.step({},{parry:n===0,special:n===26});
  assert.equal(caster.lassoTime,90);
  assert.doesNotThrow(()=>JSON.stringify(duel.fighters));
  if(ai)duel.cpu=new Duel('pan','jiahui',4).cpu;
  else duel.stagger(caster,12,0);
  const events=[];
  for(let i=0;i<60;i++)events.push(...duel.step({},{special:i%2===0}));
  assert.equal(events.filter(e=>e.type==='lassoPull').length,Number(ai));
  assert(!caster.lassoTime&&!caster.lassoPull);
  assert.equal(Math.abs(target.x-caster.x),ai?46:244);
}
console.log('Jiahui passed for both sides: forms, remount, volleys, wheels and cannon, rope attacks, tap/hold QTE, guards and detective finisher.');
