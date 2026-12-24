// Use the actual expedition move clock, damage and collision paths. Keep target
// AI stationary for frame assertions. Arena cases attack along Z, not X.
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const name of ['route','bestiary','predators','squad','supply','locker','styles','melee','ranged','core','arena','run','atlas'])
  require('../mugen/'+name+'.js');

function match(id,range=44,arena=false){
  const g=new MugenRun([id,'pan','jessie']),h=g.player;
  g.room.platforms=[];g.mobs=[];g.objects=[];g.shots=[];g.room.shift=0;
  Object.assign(h,{x:266,y:308,energy:100,inv:0,face:1});
  const add=d=>{
    const m=g.spawn(0,h.x+d,308);
    if(arena){m.x=h.x;m.z=h.z+d}
    return Object.assign(m,{hp:10000,maxHp:10000,awake:true,shield:0});
  };
  const m=add(range);
  if(arena){
    g.arena=new MugenArena(g);
    Object.assign(m,{x:h.x,z:h.z+range});
    g.objects=[];
  }
  const hits=[],shots=[],damage=g.damage.bind(g),shoot=g.shoot.bind(g);
  g.damage=(f,b,power,opt)=>{
    if(f===h&&b===m)hits.push({power,opt,t:g.t,frame:h.action?.time});
    damage(f,b,power,opt);
  };
  g.shoot=(...args)=>{
    shoot(...args);
    shots.push({...g.shots.at(-1),frame:h.action?.time});
  };
  function play(n,key=''){
    for(let i=0;i<n;i++){
      const keys=key?{[key]:true}:{};
      g.t++;
      if(arena)g.arena.fighter(h,keys);else g.move(h,keys);
      g.missiles();
    }
  }
  const gap=(a=h,b=m)=>arena?b.z-a.z:b.x-a.x;
  return {g,h,m,add,play,hits,shots,gap};
}

for(const arena of [false,true]){
  {
    const {h,m,play,hits,shots}=match('zoe',44,arena);
    play(28,'j');
    assert.deepEqual(hits.map(x=>x.frame),[4,5]);
    assert.equal(h.variant,'gloveJab');
    play(1,'k');play(8);
    assert.equal(h.route,'JJK');assert.equal(h.variant,'gravityUpper');
    assert(m.vy<0&&m.repulsion&&hits.at(-1).frame===7);
    assert.equal(shots.length,0);
  }
  {
    const {h,m,play,shots}=match('zoe',68,arena);
    play(1,'k');play(8);
    assert.equal(h.variant,'gravityUpper');assert(m.vy<0&&!shots.length);
  }
  let tap;
  for(const [distance,duration] of [[69,1],[302,36]]){
    const {h,m,play,shots}=match('zoe',distance,arena);
    play(duration,'k');assert.equal(m.hp,m.maxHp);
    play(11);assert.equal(h.variant,'cannon');
    assert.equal(shots.length,1);assert.equal(shots[0].frame,10);
    assert.equal(shots[0].kind,'orb');
    if(duration===1)tap=shots[0].damage;else assert(shots[0].damage>tap);
    play(26);assert(m.hp<m.maxHp);
  }
  {
    const {h,m,play,shots,gap}=match('zoe',204,arena);
    play(7,'l');assert.equal(gap(),204);
    play(1);assert.equal(gap(),56);
    play(11);assert.equal(shots[0].frame,11);
    assert(m.hp<m.maxHp&&m.freeze>0&&h.cd>0);
  }
  {
    const {h,m,g,play,add,hits,gap}=match('zoe',90,arena);
    const inside=add(218),outside=add(219);
    m.shield=200;g.rand=()=>.6;
    play(1,'u');play(14);
    assert.equal(h.well.age,0);
    play(11);assert.equal(m.hp,m.maxHp);
    assert.equal(gap(m,inside),128);
    play(1);assert.equal(h.well.age,12);
    assert.equal(m.hp,inside.hp,'guard cannot reduce the well');
    assert(m.hp<m.maxHp&&gap(m,inside)<128);
    play(84);
    assert.equal(hits.length,15);assert(hits.every((hit,i)=>hit.t===27+i*6&&hit.power===6&&hit.opt.well));
    assert(m.shield&&!h.action&&h.well);
    assert.equal(outside.hp,outside.maxHp);
    play(18);assert(!h.well&&h.ward===9);
  }
  {
    const {h,m,g,play}=match('zoe',91,arena);
    g.rand=()=>.099;m.shield=90;play(1,'u');play(26);
    assert(!m.shield&&m.stun===24&&h.well.broken.has(m));
    m.shield=40;play(6);assert.equal(m.shield,40,'no repeat break on the same foe');
  }
  {
    const {h,m,play,shots}=match('scarlett7',53,arena);
    play(1,'l');play(3);assert.equal(h.y,308);
    play(1);assert(h.y<308&&!h.ground);
    play(9);assert.equal(h.variant,'diveCannon');
    assert.equal(shots[0].frame,13);assert(shots[0].vy>0);
    play(24);assert(m.hp<m.maxHp&&m.repulsion&&h.ground);
  }
  {
    const {h,m,g,play}=match('seer',52,arena);
    play(8,'l');assert(!h.grimoire);
    play(1);assert.equal(h.grimoire.left,180);
    const hp=h.hp;
    for(const d of [-1,1])assert.equal(g.hurt(h,9,h.x+40*d,{attacker:m}),false);
    assert(h.grimoire.flash&&hp===h.hp);
    assert(g.hurt(h,9,h.x,{environment:true}));
    play(179);assert.equal(h.grimoire.left,1);
    play(1);assert(!h.grimoire);
    assert(g.hurt(h,9,m.x,{attacker:m}));
  }
  {
    const {h,m,play,add,g}=match('seer',52,arena);
    const boss=add(116);boss.boss=true;
    play(1,'u');play(14);assert.equal(h.variant,'mindLift');
    const a=h.action;
    assert(m.freeze&&boss.y===308&&!boss.freeze);
    for(let i=1;i<=3;i++){play(8);assert.equal(a.pyres.length,i)}
    assert.equal(m.y,221);assert.equal(m.hp,m.maxHp);
    play(18);assert.equal(m.y,308);assert.equal(boss.y,308);
    assert(m.burn===180&&m.scorched===180&&boss.scorched===180);
    for(const channel of ['blade','knife','gun','skill','ult']){
      const k=MugenSquad.teamPower(g,g.heroes[1],m,{channel});
      assert.equal(k,['skill','ult'].includes(channel)?1:1.5);
    }
    assert.equal(MugenSquad.teamPower(g,h,m,{channel:'blade',dot:true}),1);
  }
  {
    const {g,h,m,play,gap}=match('river',49,arena);
    play(1,'l');play(11);assert(h.y<308&&h.action.toss?.m===m);
    play(5);assert(m.y<h.y&&gap()>0);
    play(7);assert(gap()<0&&!m.freeze&&m.hp<m.maxHp);
    assert(g.effects.some(e=>e.kind==='shout'&&e.text==='娘个冬菜'));
  }
  {
    const {h,m,play}=match('river',49,arena);
    m.boss=true;play(1,'l');play(24);
    assert(!h.action.toss&&m.hp<m.maxHp&&!m.vy&&!m.freeze&&m.y===308);
  }
  {
    const {g,h,m,play,shots}=match('lee',50,arena);
    play(16,'l');assert(!h.barbell&&!h.cd);
    play(52,'l');assert(h.barbell&&!h.cd&&!shots.length);
    assert.equal(MugenSquad.teamPower(g,h,m,{channel:'blade'}),1.3);
    for(const channel of ['gun','knife','skill','ult'])assert.equal(MugenSquad.teamPower(g,h,m,{channel}),1);
    play(1);play(10,'l');assert(h.barbell&&!h.cd);
    play(1);assert(!h.barbell&&h.cd===h.cdMax);
    assert.equal(shots[0].kind,'barbell');assert.equal(shots[0].vy,0);
    assert(g.effects.some(e=>e.kind==='shout'&&e.text==='SUPER'));
  }
}
for(const [id,t] of [['river',4],['lee',5]]){
  const {play,hits}=match(id);
  play(1,'j');play(t);
  assert.equal(hits[0].frame,t);assert.equal(hits[0].power,10);
}
console.log('Side and arena: Zoe glove/charge/gate/15 pulses, Scarlett dive, Seer book/lift/pyres, River toss and Lee catch/throw passed.');
