// Flight crew and Independent Army. Send real inputs from either side,
// including during freeze. Only the assist lottery is deterministic.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
require('../roster.js');
const fei=endlessCast.find(h=>h.id==='fei');
assert.deepEqual([fei.name,fei.line,fei.faction],['飞哥','想走？早就来不及。','兄弟会']);
assert.equal(endlessCastEN[fei.i].name,'Fei');
const zen=endlessCast.find(h=>h.id==='zenith');
assert.deepEqual([zen.name,zen.faction],['泽妮丝','起义军']);
assert.equal(endlessCastEN[zen.i].name,'Zenith');

function match(id,gap,side=0,against='pan'){
  const d=side?new Duel(against,id):new Duel(id,against);
  const a=d.fighters[side],b=d.fighters[1-side],face=a.face;
  a.x=320-gap*face/2;b.x=a.x+face*gap;
  a.energy=100;
  const log=[];
  function tick(input={},reply={}){
    const frame=side?d.step(reply,input):d.step(input,reply);
    log.push(...frame);
    assert(Number.isFinite(a.x+a.y+b.x+b.y+a.hp+b.hp));
    return frame;
  }
  function play(n,buttons=()=>({}),other=()=>({})){
    for(let i=0;i<n;i++)tick(buttons(i),other(i));
  }
  function events(kind){return log.filter(e=>e.type===kind)}
  const hits=()=>events('hit').filter(e=>e.owner===side);
  return {a,b,d,face,events,tick,play,hits};
}
const guard=()=>({guard:true});
const startU=i=>({ultimate:i===0});
const startL=i=>({special:i===0});
const triple=i=>({light:i<36});
const original=Math.random;
try{
for(const side of [0,1]){
  Math.random=()=>.99;
  for(const id of ['fei','zenith']){
    const test=(gap,hold)=>{
      const {a,play,hits}=match(id,gap,side);
      play(96,i=>({heavy:i<hold}));
      assert.equal(a.charging,false);
      return hits();
    };
    const tap=test(48,1),charged=test(48,44);
    assert.equal(charged.length,1);
    assert(charged[0].damage>tap[0].damage);
    assert.equal(charged[0].variant,id==='fei'?'hookHeavy':'poleThrust');
    if(id==='zenith'){
      assert.equal(test(143,1).length,0);
      assert.equal(test(143,44).length,1);
    }
  }
  {
    const {a,b,play,events,hits}=match('fei',202,side);
    const mark=b.x;
    play(22,startL);
    assert.equal(events('hookLatch').length,1);
    assert.equal(Math.abs(a.x-mark),42);
    assert.equal(b.x,mark);
    play(30);
    assert.equal(hits().length,2);
    assert.equal(a.hookMarks,1);
    assert.equal(b.maxHp-b.hp,8);
  }
  for(const defend of ['miss','guard','parry']){
    const {a,events,play}=match('fei',defend==='miss'?272:172,side);
    const x=a.x;
    play(42,startL,i=>({guard:defend==='guard',parry:defend==='parry'&&i===5}));
    assert.equal(events('hookLatch').length,0);
    assert.equal(a.hookMarks,0);
    if(defend!=='parry')assert.equal(a.x,x);
    else assert.equal(events('parry').length,1);
  }
  for(const defend of [false,true]){
    const {a,b,play,events,hits}=match('fei',127,side);
    play(125,startU,defend?guard:undefined);
    const shots=events('fire').filter(e=>e.effect==='broadside');
    for(const face of [-1,1])assert.equal(shots.filter(e=>e.face===face).length,9);
    assert.equal(b.maxHp-b.hp,defend?0:24);
    assert.equal(hits().length,defend?0:9);
    assert.equal(events('zhouCall').length,0);
    assert.equal(a.hookSpin,0);
  }
  for(const mode of ['run','drop','none','block']){
    const {a,b,d,play,events,tick,hits}=match('fei',46,side,'nikolaos');
    let draws=0;
    Math.random=()=>mode==='block'?.99:++draws===1?(mode==='none'?.25:.249):mode==='drop'?.1:.9;
    play(36,triple,mode==='block'?guard:undefined);
    if(mode==='block'){
      assert.equal(a.hookMarks,0);
      assert.equal(events('hookSpin').length,0);
      assert.equal(events('zhouCall').length,0);
      continue;
    }
    assert.equal(events('hookSpin').length,1);
    if(mode==='none'){
      assert(!a.zhou && !a.zhouCD);
      assert.equal(draws,1);
      continue;
    }
    assert.equal(a.zhou.mode,mode);
    assert.equal(events('zhouCall').length,1);
    assert.equal(a.zhouCD,480-a.zhou.age);
    play(20-a.zhou.age+d.freeze);
    assert.equal(events('zhouHit').length,1);
    assert.equal(hits().at(-1).damage,3);
    assert.equal(b.daze,30);
    assert.equal(b.stun,30);
    play(29+d.freeze);
    assert.equal(b.daze,1);
    tick();
    assert.equal(b.daze,0);
    assert(!a.zhou);
    assert(a.zhouCD>0);
    b.x=a.x+46*a.face;
    play(55,triple);
    assert.equal(events('hookSpin').length,2);
    assert.equal(events('zhouCall').length,1);
    play(a.zhouCD+d.freeze);
    assert.equal(a.zhouCD,0);
  }
  // No assist if the opener was blocked and only the follow-ups landed.
  Math.random=()=>.99;
  {
    const {a,play,hits,events}=match('fei',40,side);
    play(9,triple,guard);
    Math.random=()=>0;
    play(58,i=>({light:i<26}));
    assert(events('block').length && hits().some(h=>h.route==='JJJ'));
    assert(!a.zhouCD);
  }
  Math.random=()=>.99;
  {
    const {a,b,play,hits}=match('zenith',95,side);
    play(62,startL);
    assert.equal(hits().length,3);
    assert(hits().every(e=>e.variant==='tripleSweep'));
    assert(Math.abs(b.x-a.x)>100);
  }
  for(const defend of ['miss','guard','parry','counter']){
    const {a,b,events,play}=match('zenith',defend==='miss'?266:141,side);
    if(defend==='counter')b.energy=100;
    play(182,startU,i=>({guard:defend==='guard',parry:defend==='parry'&&i===9,ultimate:defend==='counter'&&i===6}));
    assert(!b.hauled && !a.twinStaff);
    assert.equal(events('staffCatch').length,0);
    assert.equal(events('twinStaff').length,0);
  }
  {
    const {a,b,play,events,tick,hits,d}=match('zenith',238,side);
    play(31,startU);
    assert(a.action.staffCatch && b.hauled);
    assert.equal(Math.abs(b.x-a.x),56);
    assert.equal(b.y,303);
    for(let i=0;i<128&&!a.twinStaff;i++)tick();
    assert.equal(events('twinStaff').length,1);
    assert.equal(hits().length,9);
    assert.equal(b.maxHp-b.hp,30);
    assert(!b.hauled && b.y<303 && Math.abs(b.x-a.x)>140);
    assert.equal(a.twinStaff,360);
    d.freeze=4;play(4);
    assert.equal(a.twinStaff,360);
    play(359);
    assert.equal(a.twinStaff,1);
    tick();
    assert.equal(a.twinStaff,0);
    tick({heavy:true});
    assert(a.charging);
  }
  const twin=button=>{
    const {a,b,play,hits,events,face}=match('zenith',48,side);
    a.twinStaff=360;
    b.x=face>0?618:22;a.x=b.x-48*face;
    play(25,()=>({[button]:true}));
    assert(!a.charging);
    assert.equal(hits().length,2);
    assert(hits().every(e=>e.variant==='twinSpin'));
    assert(hits()[1].stun>=25);
    const result=hits().map(e=>[e.damage,e.stun]);
    play(125,()=>({[button]:true}),guard);
    assert(events('block').length>0,'able to regain guard in a corner');
    return result;
  };
  assert.deepEqual(twin('light'),twin('heavy'));
}
}finally{Math.random=original}
console.log('Fei hooks, broadside, Zhou entry, timed stun and cooldown, Zenith capture, knockback and twin staves passed on both sides');
