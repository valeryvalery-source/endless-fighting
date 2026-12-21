// node tests/mugen-arms.cjs
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const name of ['route','bestiary','predators','squad','supply','run'])require('../mugen/'+name+'.js');
const {make,tick,arms,signature}=MugenSquad;
const models=['tb7','nova','rail','command','court'];
const skillCost={leo:8,nikolaos:3,sample:3};
const superCost={leo:7,nikolaos:3,pan:6,fei:9};
function game(id='pan'){
  const {faction}=endlessCast.find(c=>c.id===id);
  const peers=endlessCast.filter(c=>c.id!==id&&c.faction===faction);
  const g=new MugenRun([id,peers[0].id,peers[1].id]);
  g.mobs=[];g.objects=[];g.player.x=300;g.player.y=228;
  return g;
}
function gun(h,model){
  h.primary=true;h.knife=false;h.model=model;h.slots=[model,'side','knife'];
}
function advance(g,h,keys,frames){
  for(let t=0;t<frames;t++)tick(g,h,keys);
}

for(const {id} of endlessCast){
  const h=make(id),g=game();
  for(const model of models){
    gun(h,model);
    const spec=arms(h),interval={tb7:14,nova:25,rail:27,command:18,court:9}[model];
    assert.equal(spec.interval,h.system==='gun'?Math.round(interval*.84):interval);
    for(const key of ['j','k']){
      const ammo=h.ammo;
      g.shots=[];
      if(key==='k')advance(g,h,{k:true},36);
      assert.equal(h.ammo,ammo);
      advance(g,h,{j:key==='j'},spec.interval);
      assert.equal(h.action.key,key.toUpperCase());
      assert.equal(h.ammo,ammo-(key==='k'?2:1),id+' '+model+' '+key);
      assert.equal(g.shots.length,spec.pellets);
      assert(g.shots.every(p=>p.opt.primary&&p.opt.model===model&&p.damage===spec[key==='k'?'heavy':'light']));
      tick(g,h);
      assert.equal(h.action,null);
    }
  }
  // L and U on the primary use the full hero animation. Only firearm
  // volleys consume rounds, including when initiated with a knife in hand.
  h.ammo=18;
  h.cdMax=123;h.energy=100;
  tick(g,h,{l:true});
  assert.equal(h.action.key,'L');assert.equal(h.cd,123);
  advance(g,h,{},140);
  assert.equal(h.ammo,18-(skillCost[id]||0),id+' L');
  tick(g,h,{u:true});
  assert.equal(h.action.key,'U');assert.equal(h.energy,0);
  advance(g,h,{},140);
  assert(h.primary);
  assert.equal(h.ammo,18-(skillCost[id]||0)-(superCost[id]||0),id+' U');

  // Compare signature figures against the real, unmodified opening volley.
  const hero=make(id),spec=signature(hero);
  let total=0,hits=0;
  g.shoot=g.strike=(h,x,y,a,b,damage)=>{total+=damage;hits++;return 1};
  tick(g,hero,{weapon:true});
  assert.equal(hero.primary,false);
  advance(g,hero,{j:true},spec.interval);
  assert.equal(total,spec.light,id+' light');
  assert.equal(hits,spec.lightHits,id+' light hits');
  total=hits=0;
  advance(g,hero,{k:true},36);
  advance(g,hero,{},100);
  assert.equal(total,spec.heavy,id+' heavy');
  assert.equal(hits,spec.heavyHits,id+' heavy hits');
  assert.equal(hero.ammo,hero.system==='gun'?(id==='sample'?15:17):18,id+' signature');
}

// Every muzzle should still touch a target already inside it, including an
// airborne target, and cover its displayed range in both directions.
for(const model of models)for(const face of [-1,1])for(const dy of [-35,0,35]){
  for(const dx of [0,30,50,arms(make('pan'),model).range]){
    const g=game(),h=g.player;
    h.x=500;gun(h,model);h.face=face;
    const m=g.spawn(0,h.x+dx*face,h.y+dy);
    m.hp=m.maxHp=1000;
    for(let i=0;i<45;i++){
      tick(g,h,{j:i===0});g.missiles();
    }
    assert(m.hp<m.maxHp,[model,face,dx,dy].join(' '));
    assert.equal(h.ammo,17);
  }
}
for(const model of models){
  const g=game(),h=g.player;
  gun(h,model);
  const row=[50,95].map(x=>g.spawn(0,h.x+x,h.y));
  for(let i=0;i<45;i++){
    tick(g,h,{j:i===0});g.missiles();
  }
  assert.equal(row[1].hp<row[1].maxHp,model==='rail',model);
}

{
  const g=game(),h=g.player;
  advance(g,h,{weapon:true},20);
  assert.equal(MugenGear.current(h),'side'); // holding is a single switch
  tick(g,h);tick(g,h,{weapon:true});
  assert.equal(MugenGear.current(h),'knife');
  tick(g,h);tick(g,h,{weapon:true});
  assert(h.primary);
  advance(g,h,{k:true},35);
  tick(g,h,{k:true,weapon:true});
  assert(h.primary&&h.charging);
  advance(g,h,{},arms(h).interval);
  assert(h.primary&&h.ammo===16);
  tick(g,h);
  assert(!h.primary&&!h.swapPending);
  h.ammo=1;
  tick(g,h,{weapon:true});
  assert(h.knife);
  tick(g,h);tick(g,h,{weapon:true});
  assert(h.primary);
  advance(g,h,{k:true},35);advance(g,h,{},20);
  assert(!h.primary&&!h.ammo);
  tick(g,h,{weapon:true});
  assert(h.knife);
  h.ammo=3;
  advance(g,h,{j:true},MugenSquad.knife.interval);
  assert(!h.primary&&h.ammo===3); // a pickup does not interrupt the secondary
  tick(g,h,{weapon:true});
  assert(h.primary);
  tick(g,h,{j:true});
  h.stun=4;
  advance(g,h,{},4);
  assert.equal(h.ammo,3); // interrupted wind-up
}
// Every gun, including the two-stage burst, fires a full K on one round.
for(const model of models){
  const g=game(),h=g.player;
  gun(h,model);h.ammo=1;
  const spec=arms(h);
  advance(g,h,{k:true},36);
  advance(g,h,{},spec.interval+1);
  assert(!h.primary&&!h.ammo);
  assert.equal(g.shots.length,spec.pellets,model);
  assert(g.shots.every(p=>p.damage===spec.heavy));
}

// A burst is two distinct muzzle flashes. Neither needs a second trigger
// press, both ignite the target, and each can benefit from both ammo cards.
for(const upgraded of [false,true]){
  const g=game(),h=g.player;
  gun(h,'command');
  if(upgraded)Object.assign(h.book,{burn:1,pierce:1});
  const row=[60,120].map(x=>g.spawn(0,h.x+x,h.y));
  for(const m of row)m.hp=m.maxHp=1000;
  const fired=[],seen=new Set();
  for(let t=0;t<24;t++){
    tick(g,h,{j:t===0});
    for(const p of g.shots)if(!seen.has(p)){seen.add(p);fired.push(t)}
    g.missiles();
  }
  assert.deepEqual(fired,[3,8]);
  assert.equal(h.ammo,17);
  assert.equal(row[0].hp,986);
  assert.equal(row[0].burn,upgraded?120:60);
  assert.equal(row[1].hp,upgraded?986:1000);
}
{
  const g=game(),h=g.player;
  gun(h,'court');
  advance(g,h,{j:true},27);
  assert.equal(g.shots.length,3);
  assert.equal(h.ammo,15);
  Object.assign(h.book,{burn:1,pierce:1});
  advance(g,h,{k:true},36);
  advance(g,h,{},10);
  const {opt}=g.shots.at(-1);
  assert(opt.charged&&opt.pierce&&opt.burn===60);
  assert(opt.stun===18&&opt.push===8);
}
for(const {id} of endlessCast){
  const g=game(id),h=g.player;
  const model={blade:'tb7',fist:'nova',bow:'rail',gun:'court',orbit:'command'}[h.system];
  assert.deepEqual([h.primary,h.model,h.ammo,h.maxAmmo],[true,model,18,h.system==='gun'?40:30],id);
  assert.deepEqual(h.slots,[model,'side','knife']);
  assert(g.depot.move(0,'knife',1));
  tick(g,h,{weapon:true});
  assert(h.knife&&!h.primary);
  const spec=g.depot.weapon(0,'knife');
  const m=g.spawn(0,h.x+spec.range,h.y);
  m.hp=m.maxHp=1000;
  advance(g,h,{j:true},spec.interval);
  assert.equal(1000-m.hp,spec.light,id+' quick slash');
  const next=m.hp;
  advance(g,h,{k:true},36);
  assert(h.charging&&h.charge===1);
  assert.equal(next,m.hp);
  advance(g,h,{},23);
  assert.equal(next-m.hp,spec.heavy,id+' charged thrust');
  assert.equal(h.ammo,18);
  h.energy=100;
  tick(g,h,{l:true});assert.equal(h.action.key,'L');
  advance(g,h,{},140);
  tick(g,h,{u:true});assert.equal(h.action.key,'U');
  advance(g,h,{},140);
  assert(h.knife);
  assert.equal(h.ammo,18-(skillCost[id]||0)-(superCost[id]||0),id+' knife skills');
  tick(g,h,{weapon:true});assert.equal(MugenGear.current(h),'side');
  tick(g,h);tick(g,h,{weapon:true});assert(h.primary);
  h.ammo=1;
  advance(g,h,{j:true},arms(h).interval);
  assert(h.knife&&!h.ammo,'empty skips to the correct reordered slot');
}
console.log('Mugen: all 19 class loadouts, knives, signature moves and five gun models, firing arcs, burst timing, charge and custom swaps passed.');
