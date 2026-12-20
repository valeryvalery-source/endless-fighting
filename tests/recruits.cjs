// Run with node tests/recruits.cjs.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
const recruits=['leo','tony','seer','leoni','lily','james'];
const buttons={J:'light',K:'heavy',L:'special',U:'ultimate'};

function play(id,side,foe,moves,gap=44) {
  const d=side?new Duel(foe,id):new Duel(id,foe);
  const a=d.fighters[side], b=d.fighters[1-side];
  a.energy=100;
  b.x=a.x+a.face*gap;
  const hits=[];
  for(let t=0;t<165;t++){
    const keys=moves.get(t)||{};
    const events=side?d.step({},{...keys,left:keys.right,right:keys.left}):d.step(keys);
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
  const air=play(id,side,foe,motionDemo(id));
  assert.deepEqual(air.slice(0,3).map(h=>h.route),['M','AJ','AK']);
  assert(air.at(-1).finisher&&air.at(-1).airSuper,id+' '+foe);
  assert.equal(air.at(-1).combo,air.length,id+' '+foe);
  for(const key of ['special','ultimate']){
    const hits=play(id,side,foe,new Map([[0,{[key]:true}]]),91);
    assert(hits.length&&hits.at(-1).move===key,id+' '+foe+' '+key);
    if(key==='ultimate')assert(hits.at(-1).finisher);
  }
}

// The trap stays armed while jumped over. Only a post-damage lead triggers
// the truce, and it disables attacking without disabling defensive movement.
for(const lead of [0,1]){
  const d=new Duel('leo','lily'), [a,b]=d.fighters;
  a.hp=b.hp-16-lead;
  b.energy=100;
  d.step({special:true});
  for(let t=0;t<80;t++)d.step();
  const trap=d.projectiles[0];
  assert.equal(trap.kind,'trap');
  b.x=trap.x;
  d.step({},{jump:true});
  assert.equal(d.projectiles[0],trap);
  while(b.y<303)d.step();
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
  d.step({},{...attack,right:true});
  assert(b.x>x);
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
  for(let t=0;t<60;t++)d.step({heavy:t===0});
  assert.equal(a.ammo,a.mag-3);
  assert(b.hp<b.maxHp&&!b.silence);
}

for(const side of [0,1]){
  const d=side?new Duel('pan','lily',0,0):new Duel('lily','pan',0,0);
  const a=d.fighters[side],b=d.fighters[1-side];
  a.x=side?600:40;b.x=a.x+a.face*180;
  const step=keys=>side?d.step({},keys):d.step(keys);
  for(let t=0;t<43;t++)step({heavy:true,aimAngle:.35});
  const {points,bounces}=aimGuide(a);
  assert.equal(bounces[0].element.kind,'spring');
  let rebounded=false;
  for(let t=0;t<60;t++){
    if(step({}).some(e=>e.type==='bounce'))rebounded=true;
    const p=d.projectiles[0];
    if(p)assert.deepEqual({x:p.x,y:p.y},points[p.age]);
  }
  assert(rebounded&&b.hp<b.maxHp);
}
console.log('Recruit checks passed');
