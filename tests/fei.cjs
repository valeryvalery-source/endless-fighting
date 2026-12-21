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
assert.deepEqual([zen.weapon,zen.skill],['伸缩棍','激光飞刀']);
const zenEN=endlessCastEN[zen.i];
assert.deepEqual([zenEN.name,zenEN.weapon,zenEN.skill],['Zenith','Extending Staff','Laser Knife']);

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
    // Count live simulation ticks independently of the authored pose and
    // of global hitstop. Held poses must not retrigger the weapon events.
    const timing=id==='fei'?[22,37,45,101]:[23,38,53,149];
    for(const [i,key] of ['light','heavy','special','ultimate'].entries()){
      const {a,d,tick,events}=match(id,44,side);
      tick({[key]:true});
      if(key==='heavy')tick();
      const action=a.action,period=i<2?6:4;
      let live=0;
      for(let t=0;t<200&&a.action;t++){
        if(!d.freeze)live++;
        const frame=tick();
        assert.equal(action.time,live-Math.floor(live/period));
        // The guest's throw is independent of Zenith's held animation.
        if(action.repeatFrame)assert(!frame.some(e=>e.kind!=='bottle'&&['swing','fire','hookLatch','staffCatch'].includes(e.type)));
      }
      assert(!a.action);
      assert.equal(live,timing[i],id+' '+key);
      assert.equal(events('attack').length,1);
      if(id==='zenith'&&key==='special')
        assert.deepEqual(events('fire').map(e=>e.kind),['laserKnife','bottle']);
    }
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
    play(29,startL);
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
    play(55,startL,i=>({guard:defend==='guard',parry:defend==='parry'&&i===8}));
    assert.equal(events('hookLatch').length,0);
    assert.equal(a.hookMarks,0);
    if(defend!=='parry')assert.equal(a.x,x);
    else assert.equal(events('parry').length,1);
  }
  // One gun, one report and three distinct pellets on each half-turn.
  {
    const {a,d,face,tick}=match('fei',127,side);
    const frames=[],elapsed=[];
    for(let i=0;i<125;i++)for(const e of tick(startU(i)))if(e.type==='fire'){
      frames.push(a.action.time);
      elapsed.push(a.action.elapsed);
      assert.equal(e.kind,'shell');
      assert.equal(e.effect,'broadside');
      assert.equal(e.index,frames.length-1);
      assert.equal(e.face,e.index%2?-face:face);
      assert.equal(e.x,a.x+54*e.face);
      assert.equal(e.y,a.y-48);
      const pellets=d.projectiles.filter(p=>p.item.index===e.index);
      assert.equal(pellets.length,3);
      assert(pellets.every(p=>p.firearm&&Math.sign(p.vx)===e.face));
      const [up,center,down]=pellets.map(p=>p.vy).sort((a,b)=>a-b);
      assert(up<0&&down===-up&&center===0);
    }
    assert.deepEqual(frames,[8,14,20,26,32,38,44,50,56]);
    assert.deepEqual(elapsed,[10,18,26,34,42,50,58,66,74]);
  }
  for(const gap of [27,127])for(const defend of [false,true]){
    const {a,b,play,events,hits}=match('fei',gap,side);
    play(125,startU,defend?guard:undefined);
    assert.equal(b.maxHp-b.hp,defend?0:24);
    assert.deepEqual(hits().map(e=>e.damage),defend?[]:[4,4,4,4,8]);
    assert.equal(events('block').length,defend?5:0);
    assert.equal(events('zhouCall').length,0);
    assert.equal(a.hookSpin,0);
  }
  {
    const {play,hits}=match('fei',269,side);
    play(125,startU);
    assert.deepEqual(hits().map(e=>e.damage),[2,2,2,2,4]); // Only the core reaches this far.
  }
  for(const gap of [27,127]){
    const {a,b,d,tick,events,play}=match('fei',gap,side);
    for(let i=0;i<25;i++){
      if(tick(startU(i),{parry:i===(gap===27?5:10)}).some(e=>e.type==='parry'))break;
    }
    assert.equal(events('parry').length,1);
    assert.equal(a.daze,30);
    assert.equal(d.projectiles.length,3);
    assert(d.projectiles.every(p=>p.reflected&&p.owner===b.side&&p.returns===1));
    play(100);
    assert.equal(events('fire').length,1);
    assert.equal(b.hp,b.maxHp);
    assert.equal(a.maxHp-a.hp,7);
    assert.equal(events('hit').length,1);
  }
  for(const mode of ['run','drop','none','block']){
    const {a,b,d,play,events,tick,hits}=match('fei',46,side,'nikolaos');
    let draws=0;
    Math.random=()=>mode==='block'?.99:++draws===1?(mode==='none'?.25:.249):mode==='drop'?.1:.9;
    play(42,triple,mode==='block'?guard:undefined);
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
    const guest=a.zhou,afterPunch=b.hp;
    assert.equal(guest.depart-guest.impact,180);
    assert.equal(guest.age,guest.impact+30);
    play(guest.laugh-guest.age-1);
    assert.equal(events('zhouLaugh').length,0);
    tick();
    assert.equal(events('zhouLaugh').length,1);
    assert.equal(events('zhouLaugh')[0].owner,side);
    assert(guest.depart-guest.age>=45); // 0.75 s sample before departing
    play(guest.depart-guest.age-1);
    assert.equal(guest.y,303);
    tick();
    assert.equal(guest.age,200);
    tick();
    assert(guest.y<303);
    play(guest.length-guest.age);
    assert(!a.zhou);
    assert.equal(b.hp,afterPunch);
    assert.equal(events('zhouHit').length,1);
    assert.equal(events('zhouLaugh').length,1);
    assert(a.zhouCD>0);
    b.x=a.x+46*a.face;
    play(55,triple);
    assert.equal(events('hookSpin').length,2);
    assert.equal(events('zhouCall').length,1);
    play(a.zhouCD+d.freeze);
    assert.equal(a.zhouCD,0);
  }
  // Completing a second Fei's combo during the visit cannot spawn a second
  // Zhou or spend the second Fei's cooldown. The next combo after exit can.
  {
    const {a,b,play,events,face}=match('fei',46,side,'fei');
    Math.random=()=>0;
    play(102,triple);
    assert(a.zhou);
    b.x=a.x+46*face;
    play(65,undefined,triple);
    assert.equal(events('hookSpin').filter(e=>e.owner===b.side).length,1);
    assert(a.zhou&&!b.zhou);
    assert.equal(b.zhouCD,0);
    assert.equal(events('zhouCall').length,1);
    play(116);
    assert(!a.zhou);
    b.x=a.x+46*face;
    play(58,undefined,triple);
    assert(b.zhou&&!a.zhou);
    assert.deepEqual(events('zhouCall').map(e=>e.owner),[side,b.side]);
  }
  // Evade after Zhou commits, then cross her position. The laugh still
  // plays once, but her idle and departure have no active hitbox.
  {
    const {a,b,d,play,tick,events,face}=match('fei',46,side,'fei');
    Math.random=()=>.04;
    play(42,triple);
    const guest=a.zhou,hp=b.hp;
    play(guest.impact-5-guest.age+d.freeze);
    b.x=face>0?605:35;
    play(40);
    b.x=guest.x;
    tick();
    assert(guest.crowded);
    play(guest.length-guest.age);
    assert.equal(events('zhouLaugh').length,1);
    assert.equal(events('zhouHit').length,0);
    assert.equal(b.hp,hp);
    assert(!a.zhou);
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
    const from=a.x;
    play(82,startL);
    assert.deepEqual(hits().map(e=>[e.kind,e.damage]),[['laserKnife',9],['bottle',4]]);
    assert.equal(a.x,from);
    assert(b.lLock>0);
  }
  for(const defend of ['miss','guard','parry','counter']){
    const {a,b,events,play}=match('zenith',defend==='miss'?266:141,side);
    if(defend==='counter')b.energy=100;
    play(182,startU,i=>({guard:defend==='guard',parry:defend==='parry'&&i===12,ultimate:defend==='counter'&&i===6}));
    assert(!b.hauled && !a.twinStaff);
    assert.equal(events('staffCatch').length,0);
    assert.equal(events('twinStaff').length,0);
  }
  {
    const {a,b,play,events,tick,hits,d}=match('zenith',238,side);
    play(41,startU);
    assert(a.action.staffCatch && b.hauled);
    assert.equal(events('staffCatch').length,1);
    assert.equal(Math.abs(b.x-a.x),56);
    assert.equal(b.y,303);
    for(let i=0;i<160&&!a.twinStaff;i++)tick();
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
