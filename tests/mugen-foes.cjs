// Run with node tests/mugen-foes.cjs. Use the real spawn, ground, collision,
// projectiles and damage rules, but keep the training target stationary.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
for(const file of ['route','bestiary','squad','predators','supply','run'])require('../mugen/'+file+'.js');
const {list}=MugenBeasts;
const styles=new Set(),guardians=new Set(),openingPatterns=new Set();
const actor=style=>list.findIndex(spec=>spec.style===style);

function setup(type,raised=false){
  const g=new MugenRun(['pan','jessie','sample']),h=g.player;
  g.mobs.length=0;
  g.heroes=[h];
  h.inv=0;
  const shelf=g.room.platforms.reduce((a,b)=>a.y<b.y?a:b);
  // Start outside the camera on opposite sides. The creature must chase
  // back into view before attacking, even against a higher target.
  h.x=raised?shelf.x+shelf.w/2:g.room.exit;
  h.y=raised?shelf.y:g.ground(h.x,h.y);
  g.cam=Math.max(0,Math.min(h.x-300,g.room.width-640));
  const m=g.spawn(type,raised?g.room.width-40:40,308);
  m.awake=true;
  const label=m.en+(raised?' on upper deck':' on ground');
  function tick(){
    g.t++;m.age++;
    g.effects.length=0;
    if(h.inv)h.inv--;
    MugenAI.tick(g,m);
    g.missiles();
    for(const a of [m,...g.shots])
      assert([a.x,a.y,a.vx,a.vy].every(Number.isFinite),label+' invalid motion');
    assert(m.x>=0&&m.x<=g.room.width&&m.y<=308,label+' left room');
  }
  // Bounds catch deadlocks, not exact attack or recovery frame counts.
  function until(test,reason){
    for(let n=0;n<1800;n++){
      if(test())return;
      tick();
    }
    assert.fail(label+' '+reason);
  }
  function attack(){
    until(()=>m.tell>0,'never signalled intent');
    assert(m.x>=g.cam&&m.x<=g.cam+640,label+' offscreen ambush');
    const intent=m.skill;
    styles.add(intent);
    until(()=>m.swing>0,'did not complete '+intent);
    assert.equal(m.tell,0,label+' active and winding up at once');
    until(()=>!m.swing&&!m.travel,'never recovered from '+intent);
    return intent;
  }
  return {g,h,m,label,tick,until,attack};
}

for(const type of list.keys())for(const raised of [false,true]){
  const {g,m,h,label,tick,attack,until}=setup(type,raised);
  const hp=h.hp;
  const opening=attack();
  assert(!m.enraged,label+' started in phase two');
  if(opening==='summon'){
    assert(g.mobs.some(child=>child!==m&&child.hp>0&&!child.boss),label+' empty summon');
  }else{
    // Empty-room healers have to fight instead of waiting forever.
    assert.notEqual(opening,'heal',label+' healing nobody');
    until(()=>h.hp<hp,'cannot hit a stationary target');
  }
  if(!m.boss)continue;
  guardians.add(type);
  const first=[opening,attack()];
  m.hp=Math.floor(m.maxHp/2);
  tick();
  assert(m.enraged,label+' did not change phase');
  const second=[attack(),attack()];
  assert.notDeepEqual(first,second,label+' repeated the same opening after enrage');
  assert(m.enraged,label+' lost its phase change');
  openingPatterns.add([...first,...second].join('/'));
}

// A healer supports wounded allies and cannot resurrect a defeated one.
for(const [type,spec] of list.entries())if(spec.style==='heal'){
  const {g,h,m,attack}=setup(type);
  m.x=h.x-120;
  const ally=g.spawn(actor('bite'),h.x-85,h.y);
  const damaged=ally.hp=Math.ceil(ally.maxHp/3);
  assert.equal(attack(),'heal');
  assert(ally.hp>damaged&&ally.hp<=ally.maxHp);
  ally.hp=0;
  assert.notEqual(attack(),'heal');
  assert.equal(ally.hp,0);
}

// Freeze pauses a tell. Chip damage alone can't interrupt a committed strike,
// but breaking the attacker's posture does.
{
  const {g,m,h,until,tick,attack}=setup(actor('bite'));
  until(()=>m.tell>0,'missing warning');
  const left=m.tell;
  m.freeze=1;
  tick();
  assert.equal(m.tell,left);
  m.freeze=0;
  g.damage(h,m,1,{stun:1});
  tick();
  assert.equal(m.tell,left-1);
  g.damage(h,m,1,{poiseDamage:m.maxPoise});
  assert(m.broken&&m.stun>0);
  tick();
  assert(!m.tell&&!m.swing);
  assert.equal(h.hp,h.maxHp);
  m.stun=0;m.broken=false;m.poise=m.maxPoise;
  attack();
}

// The warning locks onto a lane, not the fighter. Sidestepping before
// impact avoids it. No hidden guarantee of damage on the original target.
{
  const {h,m,until}=setup(actor('drop'));
  until(()=>m.tell>0,'missing warning');
  h.x-=150;
  until(()=>m.swing>0,'missing drop');
  assert.equal(h.hp,h.maxHp);
  until(()=>h.hp<h.maxHp,'did not reacquire the target');
}

// Frontal armor protects the bearer, while rear strikes bypass it.
{
  const {g,h,m,until}=setup(actor('shield'));
  until(()=>m.shield>0,'never raised shield');
  const start=m.hp;
  g.damage(h,m,6);
  const chipped=start-m.hp;
  h.x=m.x-m.face*18;
  const after=m.hp;
  g.damage(h,m,6);
  assert(after-m.hp>chipped);
}

assert.deepEqual(styles,new Set(list.map(s=>s.style)));
assert.equal(openingPatterns.size,guardians.size,'guardians sharing both openings');
console.log('Mugen: '+list.length+' creatures, '+styles.size+' attacks, '+guardians.size+' two-phase bosses passed');
