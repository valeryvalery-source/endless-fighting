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
    assert.deepEqual(events('hit').map(e=>e.variant),foot?['jab','cross','sweep']:Array(3).fill('armJab'));
    if(!foot)assert.deepEqual(events('hit').map(e=>e.k),[5,5,7]);
    assert.equal(a.ammo,ammo);assert.equal(events('fire').length,0);
  }
  for(const [gap,foot,expected] of [[38,false,'armBash'],[72,false,'armBash'],[73,false,'shot'],[185,false,'shot'],[38,true,'rising']]){
    const {a,tick,wait,dismount,events}=match(side,gap);
    if(foot)dismount();
    const ammo=a.ammo;
    tick({heavy:true});wait(52);
    assert.equal(events('hit').length,1,expected+' gap '+gap);
    assert.equal(events('hit')[0].variant,expected);
    assert.equal(a.ammo,ammo-Number(expected==='shot'));
    assert.deepEqual(events('fire').map(e=>[e.kind,e.k]),expected==='shot'?[['bullet',9]]:[]);
  }
  for(const key of ['special','ultimate']){
    const {tick,wait,events}=match(side);
    tick({[key]:true});wait(122);
    const special=key==='special';
    assert.deepEqual(events('fire').map(e=>e.k),special?[9,14,19]:[12,17,22,27,32,37,42,47,52,65]);
    assert.equal(events('fire').at(-1).kind,special?'shell':'blast');
  }
  // Full guard prevents both the throw and the entire marked team attack.
  for(const key of ['special','ultimate']){
    const {tick,b,dismount,events}=match(side);
    dismount();
    const hp=b.hp;
    for(let j=0;j<145;j++){
      tick({[key]:!j},{guard:true});
      assert(!b.backToss&&!b.detectiveHold);
      assert.equal(b.y,303);
    }
    assert.equal(events('block').length,key==='special'?6:1);
    assert.equal(events('hit').length,0);
    assert.equal(b.hp,hp);
  }
  {
    const {a,b,d,tick,dismount,events}=match(side);
    dismount();
    const face=a.face;
    let lifted=false,stagger=0;
    for(let j=0;j<145;j++){
      if(stagger&&b.stun&&!d.freeze)stagger++;
      const list=tick({special:!j});
      if(b.backToss?.wing&&b.y<=240)lifted=true;
      if(list.some(e=>e.effect==='toss')){
        assert(lifted);assert.equal(b.y,303);assert(!b.backToss);
        assert.equal(b.stun,60);assert((b.x-a.x)*face<0);
        stagger=1;
      }
    }
    assert.equal(stagger-1,60);
    assert.deepEqual(events('hit').map(e=>e.k),[7,11,15,19,23,30,43]);
    assert.equal(b.stun,0);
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
console.log('Jiahui passed for both sides: portrait, drawn forms, JJJ, K range, 20 s remount, volleys, guarded L/U, 60-frame slam and airborne finish.');
