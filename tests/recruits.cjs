// Run with node tests/recruits.cjs.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
const recruits=['leo','tony','seer','leoni','lily','james','fei','zenith','steve'];
const buttons={J:'light',K:'heavy',L:'special',U:'ultimate'};

function play(id,side,foe,moves,gap=44,log=[]) {
  const d=side?new Duel(foe,id):new Duel(id,foe);
  const a=d.fighters[side], b=d.fighters[1-side];
  a.energy=100;
  b.x=a.x+a.face*gap;
  const hits=[];
  // Leave room for Zenith's slower aerial capture and Leoni's six passes.
  const duration=id==='zenith'?230:id==='leoni'?215:165;
  // Guest strikes are independent from the fighter's last hit.
  if(id==='fei')a.zhouCD=duration;
  if(id==='zenith')a.steveCD=duration;
  for(let t=0;t<duration;t++){
    const keys=moves.get(t)||{};
    const events=side?d.step({},{...keys,left:keys.right,right:keys.left}):d.step(keys);
    log.push(...events);
    for(const e of events)if(e.type==='hit')hits.push(e);
  }
  assert(Number.isFinite(a.x+a.y+b.x+b.y+b.hp));
  return hits;
}

for(const id of recruits)for(const side of [0,1])for(const foe of Object.keys(FightGuide)){
  const routes=FightGuide[id].combos;
  assert.equal(new Set(routes.map(c=>c.keys)).size,5);
  for(const {keys} of routes){
    const moves=new Map(Array.from(keys,(k,i)=>[i*10+17,{[buttons[k]]:true}]));
    const hits=play(id,side,foe,moves);
    const label=[id,side,foe,keys,hits.map(h=>h.route)].join(' ');
    assert.equal(hits.at(-1)?.route,keys,label);
    assert.equal(hits.at(-1).combo,hits.length,label);
  }
  const airEvents=[];
  const air=play(id,side,foe,motionDemo(id),44,airEvents);
  assert.deepEqual(air.slice(0,3).map(h=>h.route),['M','AJ','AK']);
  if(id==='steve'){
    // Sky Lounge locks skills without adding a damaging fourth hit.
    assert.equal(air.length,3);
    assert(airEvents.some(e=>e.type==='attack'&&e.airSuper));
    assert(airEvents.some(e=>e.type==='barReady'&&e.owner===side));
  }else assert(air.at(-1).finisher&&air.at(-1).airSuper,id+' '+foe);
  assert.equal(air.at(-1).combo,air.length,id+' '+foe);
  for(const key of ['special','ultimate']){
    const log=[];
    const hits=play(id,side,foe,new Map([[0,{[key]:true}]]),91,log);
    if(id==='seer'&&key==='special'){
      assert.equal(hits.length,0);
      assert(log.some(e=>e.variant==='openBook'&&e.type==='attack'&&e.owner===side));
      continue;
    }
    if(id==='steve'&&key==='ultimate'){
      assert.equal(hits.length,0);
      assert.equal(log.filter(e=>e.type==='barReady'&&e.owner===side).length,1);
      continue;
    }
    assert(hits.length&&hits.at(-1).move===key,id+' '+foe+' '+key);
    if(key==='ultimate')assert(hits.at(-1).finisher);
  }
}

// The trap stays armed while jumped over. Only a post-damage lead triggers
// the truce, and it disables attacking without disabling defensive movement.
for(const lead of [0,1]){
  const d=new Duel('leo','lily'), [a,b]=d.fighters;
  b.energy=100;
  // Plant it with a real burst and charged headbutt at the arena edge.
  b.x=616;a.x=b.x-62;
  for(let t=0;t<100&&!d.projectiles.some(p=>p.kind==='trap');t++)
    d.step(...linkInputs('leo',t));
  const trap=d.projectiles.find(p=>p.kind==='trap');
  assert(trap&&Math.abs(trap.x-b.x)<1&&!b.stun&&!b.silence);
  const prior=b.hp;
  a.hp=prior-10-lead;
  d.step({},{jump:true});
  while(d.freeze)d.step();
  d.step();
  assert(b.y<303&&d.projectiles.includes(trap));
  while(b.y<303)d.step();
  assert.equal(prior-b.hp,10);
  assert.equal(b.hp-a.hp,lead);
  assert(!d.projectiles.length);
  assert.equal(b.silence,120*lead);
  if(!lead)continue;
  while(b.stun)d.step();
  const attack={heavy:true,light:true,special:true,ultimate:true};
  d.step({},{...attack,guard:true});
  assert.equal(b.pose,'guard');
  for(let t=0;t<8;t++)d.step({},attack);
  const x=b.x;
  d.step({},{...attack,left:true});
  assert(b.x<x);
  d.step({},{...attack,jump:true});
  assert(b.y<303);
  while(b.silence){
    d.step({},attack);
    assert(!b.action&&!b.drawing&&!b.queue.length);
  }
  d.step({},attack);
  assert.equal(b.pose,'ultimate');
}

// A regular rifle burst must never apply the trap's passive.
{
  const d=new Duel('leo','pan'), [a,b]=d.fighters;
  a.hp=30;
  let fired=0;
  for(let t=0;t<60;t++){
    fired+=d.step({special:t===0}).filter(e=>e.type==='fire').length;
    if(t>=24&&t<48)assert.equal(a.reload,48-t);
    assert.equal(a.ammo,t<48?8-fired:8);
  }
  assert.equal(fired,8);
  assert(b.hp<b.maxHp&&!b.silence);
}

for(const side of [0,1]){
  const d=side?new Duel('pan','lily',0,0):new Duel('lily','pan',0,0);
  const a=d.fighters[side],b=d.fighters[1-side];
  a.x=side?520:120;b.x=a.x+a.face*400;
  const step=keys=>side?d.step({},keys):d.step(keys);
  for(let t=0;t<43;t++)step({special:true,aimAngle:-Math.PI/6});
  const {points,bounces}=aimGuide(a);
  assert.equal(bounces[0].element.kind,'mirror');
  let rebounded=false;
  for(let t=0;t<60;t++){
    if(step({}).some(e=>e.type==='bounce'))rebounded=true;
    const p=d.projectiles[0];
    if(p)assert.deepEqual({x:p.x,y:p.y},points[p.age]);
  }
  assert(rebounded&&b.hp<b.maxHp);
}
// Leoni keeps his blade combo routes but now throws two separate projectiles.
// The arcing first one drops before full-screen range. Only the second mutes.
for(const side of [0,1])for(const gap of [44,260,556]){
  const d=side?new Duel('pan','leoni'):new Duel('leoni','pan');
  const a=d.fighters[side], b=d.fighters[1-side];
  a.x=side?614:26;b.x=a.x+a.face*gap;
  const events=[];
  for(let frame=0;frame<120;frame++){
    const key={special:frame===0};
    const tick=side?d.step({},key):d.step(key);
    for(const e of tick){
      if(e.type==='fire')assert.equal(a.action.time,e.kind==='chicken'?9:27);
      if(e.type==='hit'&&e.kind==='chicken')assert(!b.mute);
    }
    events.push(...tick);
  }
  const both=['chicken','salamander'];
  const kinds=type=>events.filter(e=>e.type===type).map(e=>e.kind);
  assert.deepEqual(kinds('fire'),both);
  assert.deepEqual(kinds('hit'),gap<500?both:['salamander']);
  assert.equal(events.filter(e=>e.type==='mute'&&e.duration===90).length,1);
  assert(!events.some(e=>e.type==='blink'));
}
console.log('Recruit checks passed');
