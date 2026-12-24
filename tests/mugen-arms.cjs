// node tests/mugen-arms.cjs
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const name of ['route','bestiary','predators','squad','supply','run'])require('../mugen/'+name+'.js');
const {make,tick,arms,signature}=MugenSquad;
const base={tb7:[12,34],nova:[5,10],rail:[9,54],command:[7,18],court:[9,25]};
const models=Object.keys(base);
const skillCost={leo:8,nikolaos:3,sample:3};
const superCost={leo:7,nikolaos:3,pan:0,fei:9};
function game(id='pan'){
  const {faction}=endlessCast.find(c=>c.id===id);
  const peers=endlessCast.filter(c=>!c.versusOnly&&c.id!==id&&c.faction===faction);
  if(faction==='异星')peers.push(endlessCast.find(h=>h.id==='jessie'));
  const g=new MugenRun([id,peers[0].id,peers[1].id]);
  g.mobs=[];g.objects=[];g.player.x=300;g.player.y=228;
  return g;
}
function gun(g,model){
  const d=g.depot;
  d.give(0,model);
  assert(d.draw(0,model));
  assert(MugenGear.usesAmmo(g.player));
}
function advance(g,h,keys,frames){
  for(let t=0;t<frames;t++)tick(g,h,keys);
}

for(const {id} of endlessCast.filter(h=>!h.versusOnly&&h.id!=='x')){
  const g=game(id),h=g.player;
  for(const model of models){
    gun(g,model);
    const spec=arms(h),interval={tb7:14,nova:25,rail:7,command:18,court:9}[model];
    assert.deepEqual([spec.light,spec.heavy],base[model].map(n=>n*.62));
    assert.equal(spec.interval,h.system==='gun'?Math.round(interval*.84):interval);
    for(const key of ['j','k']){
      const ammo=h.ammo;
      g.shots=[];
      if(key==='k')advance(g,h,{k:true},36);
      assert.equal(h.ammo,ammo);
      advance(g,h,{j:key==='j'},spec.interval);
      assert.equal(h.action.key,key.toUpperCase());
      const spent=model==='rail'?(key==='k'?14:4):key==='k'?2:1;
      assert.equal(h.ammo,Math.max(0,ammo-spent),id+' '+model+' '+key);
      assert.equal(g.shots.length,spec.pellets);
      assert(g.shots.every(p=>p.opt.primary&&p.opt.model===model&&p.damage===spec[key==='k'?'heavy':'light']));
      tick(g,h);
      assert.equal(h.action,null);
    }
  }
  // L uses the hero's native gun. U volleys consume the equipped one.
  const fresh=game(id),helper=fresh.player;
  gun(fresh,'court');
  helper.cdMax=123;helper.energy=100;
  tick(fresh,helper,{l:true});
  assert.equal(helper.action.key,'L');assert.equal(helper.cd,id==='lee'?0:123);
  if(id==='lee'){
    advance(fresh,helper,{},36);assert(helper.barbell&&!helper.cd);
    tick(fresh,helper,{l:true});advance(fresh,helper,{},10);
    assert(!helper.barbell&&helper.cd===123);
  }
  advance(fresh,helper,{},140);
  assert.equal(helper.ammo,12,id+' L');
  tick(fresh,helper,{u:true});
  assert.equal(helper.action.key,'U');assert.equal(helper.energy,0);
  advance(fresh,helper,{},140);
  assert(helper.primary);
  assert.equal(helper.ammo,12-(superCost[id]||0),id+' U');

  // Compare signature figures against the real, unmodified opening volley.
  const hero=make(id),spec=signature(hero);
  if(hero.system==='gun'){
    // Gunfire on J and JJJ, but Leo's headbutt and Nikolaos's knee keep full damage.
    assert.equal(spec.light,9*.62);
    assert.equal(spec.heavy,id==='sample'?33*.62:33);
    const finish=game(id),shooter=finish.player;
    shooter.chain=2;shooter.chainLeft=40;
    tick(finish,shooter,{j:true});advance(finish,shooter,{},18);
    assert.equal(finish.shots[0].damage,13*.62);
  }
  let total=0,hits=0;
  g.shoot=g.strike=(h,x,y,a,b,damage)=>{total+=damage;hits++;return 1};
  const ammo=hero.ammo;
  assert.equal(hero.primary,false);
  advance(g,hero,{j:true},spec.interval);
  assert.equal(total,spec.light,id+' light');
  assert.equal(hits,spec.lightHits,id+' light hits');
  total=hits=0;
  advance(g,hero,{k:true},36);
  advance(g,hero,{},100);
  assert.equal(total,spec.heavy,id+' heavy');
  assert.equal(hits,spec.heavyHits,id+' heavy hits');
  assert.equal(hero.ammo,ammo-(hero.system==='gun'?(id==='sample'?3:1):0),id+' signature');
}

// Every muzzle should still touch a target already inside it, including an
// airborne target, and cover its displayed range in both directions.
for(const model of models)for(const face of [-1,1])for(const dy of [-35,0,35]){
  for(const dx of [0,30,50,arms(make('pan'),model).range]){
    const g=game(),h=g.player;
    // Leave enough room for the maximum-range shot in either direction.
    h.x=g.room.width/2;gun(g,model);h.face=face;
    const m=g.spawn(0,h.x+dx*face,h.y+dy);
    m.hp=m.maxHp=1000;
    for(let i=0;i<45;i++){
      tick(g,h,{j:i===0});g.missiles();
    }
    assert(m.hp<m.maxHp,[model,face,dx,dy].join(' '));
    assert.equal(h.ammo,h.maxAmmo-(model==='rail'?4:1));
  }
}
for(const model of models){
  const g=game(),h=g.player;
  gun(g,model);
  const row=[50,95].map(x=>g.spawn(0,h.x+x,h.y));
  for(let i=0;i<45;i++){
    tick(g,h,{j:i===0});g.missiles();
  }
  assert.equal(row[1].hp<row[1].maxHp,model==='rail',model);
}

{
  const g=game(),h=g.player;
  advance(g,h,{weapon:true},20);
  assert.equal(MugenGear.current(h),'tb7'); // holding is a single switch
  tick(g,h);tick(g,h,{weapon:true});
  assert.equal(MugenGear.current(h),'knife');assert.equal(h.meleeId,'plasma');
  tick(g,h);tick(g,h,{weapon:true});
  assert(h.primary);
  advance(g,h,{k:true},35);
  tick(g,h,{k:true,weapon:true});
  assert(h.primary&&h.charging);
  advance(g,h,{},arms(h).interval);
  assert(h.primary&&h.ammo===6);
  tick(g,h);
  assert(!h.primary&&!h.swapPending);
  tick(g,h,{weapon:true});
  assert(h.primary&&h.ammo===6);
  tick(g,h,{j:true});
  h.stun=4;
  advance(g,h,{},4);
  assert.equal(h.ammo,6); // interrupted wind-up
}
// Every gun, including the two-stage burst, fires a full K on one round.
for(const model of models){
  const g=game(),h=g.player;
  gun(g,model);h.armory.mags[model]=1;MugenGear.sync(h);
  const spec=arms(h);
  advance(g,h,{k:true},36);
  advance(g,h,{},spec.interval+1);
  assert(h.primary&&!h.ammo);
  assert.equal(g.shots.length,spec.pellets,model);
  assert(g.shots.every(p=>p.damage===spec.heavy));
}

// A burst is two distinct muzzle flashes. Neither needs a second trigger
// press, both ignite the target, and each can benefit from both ammo cards.
for(const upgraded of [false,true]){
  const g=game(),h=g.player;
  gun(g,'command');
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
  assert.equal(h.ammo,5);
  const remaining=1000-2*Math.round(7*.62);
  assert.equal(row[0].hp,remaining);
  assert.equal(row[0].burn,upgraded?120:60);
  assert.equal(row[1].hp,upgraded?remaining:1000);
}
{
  const g=game(),h=g.player;
  gun(g,'court');
  advance(g,h,{j:true},27);
  assert.equal(g.shots.length,3);
  assert.equal(h.ammo,9);
  Object.assign(h.book,{burn:1,pierce:1});
  advance(g,h,{k:true},36);
  advance(g,h,{},10);
  const {opt}=g.shots.at(-1);
  assert(opt.charged&&opt.pierce&&opt.burn===60);
  assert(opt.stun===18&&opt.push===8);
}
for(const {id} of endlessCast.filter(h=>!h.versusOnly&&h.id!=='x')){
  const g=game(id),h=g.player;
  const second={sample:'ruler',pan:'tb7',fei:'nova',leoni:'empty'}[id]||'knife';
  const first=id==='pan'||id==='leoni'?'knife':'side';
  assert.equal(MugenGear.current(h),first);
  assert.deepEqual(h.slots,[first,second,'empty']);
  if(first==='side'&&second!=='knife')assert(g.depot.move(0,'knife',1));
  const native=MugenGear.nativeGun(h);
  const cap=native?h.armory.mags[native]:0;
  if(first==='side')tick(g,h,{weapon:true});
  else assert(g.depot.armBlade(0,'knife'));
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
  if(native)assert.equal(h.ammo,cap);
  h.armory.rounds=0; // Never auto-fill between these two casts.
  h.energy=100;
  tick(g,h,{l:true});assert.equal(h.action.key,'L');
  advance(g,h,{},140);
  tick(g,h,{u:true});assert.equal(h.action.key,'U');
  advance(g,h,{},140);
  assert(h.knife);
  if(native)assert.equal(h.ammo,Math.max(0,cap-(skillCost[id]||0)),id+' knife skills');
  tick(g,h,{weapon:true});
  assert.equal(MugenGear.current(h),first==='side'?'side':id==='pan'?'tb7':'knife');
  tick(g,h);tick(g,h,{weapon:true});assert(h.knife);
}
// Samplè's second weapon is a long ruler. Both attacks reach farther
// than a generic knife and neither drains her holstered pistol.
{
  const g=game('sample'),h=g.player;
  assert(g.depot.draw(0,'ruler')&&h.rulerMode);
  const m=g.spawn(0,h.x+84,h.y);m.hp=m.maxHp=200;
  advance(g,h,{j:true},MugenSquad.ruler.interval);
  assert.equal(m.hp,190);
  advance(g,h,{k:true},36);advance(g,h,{},26);
  assert.equal(m.hp,156);
  assert.equal(h.armory.mags.side,8);
}
// The pre-map X slot becomes Jessica while purchased equipment survives.
{
 const ids=['x','seer','yang'];
 const old=game('yang').snapshot();old.ids=ids;
 old.depot.kits[0]={model:'command',slots:['command','knife','side'],book:{gun:1}};
 const g=new MugenRun(ids,old);
 assert.equal(g.player.id,'jessie');
 assert.equal(g.player.system,'bow');
 assert.equal(g.player.armory.arrows,9);
 assert.equal(g.player.book.gun,1);
 assert.equal(MugenGear.current(g.player),'side');
 assert(g.depot.draw(0,'command'));
}
// Guaranteed service for a direct knife hit, even on a boss. The same
// guest stays until the 180th frame instead of stacking on piercing hits.
for(const type of [0,32]){
 const g=game('zenith'),h=g.player;
 const m=g.spawn(type,h.x+180,h.y);m.hp=m.maxHp=2000;
 g.spawn(0,h.x+230,h.y);
 for(let i=0;i<80&&!h.steveAssist;i++){
   tick(g,h,{l:i===0});g.missiles();
 }
 const guest=h.steveAssist;
 assert(guest&&guest.target===m);
 for(let n=1;n<=179;n++){
   tick(g,h);g.missiles();
   assert.equal(h.steveAssist,guest);
   if(n===27)assert(m.stun>=30&&m.freeze>=30);
   if(n===39)assert.equal(m.x,h.x+43);
 }
 tick(g,h);assert(!h.steveAssist);
}
console.log('Mugen: all 18 playable loadouts, knives, signature moves and five gun models, firing arcs, burst timing, charge and custom swaps passed.');
