// node tests/mugen-armory.cjs
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');
require('../combat.js');
for(const file of ['route','bestiary','predators','squad','supply','locker','run'])require('../mugen/'+file+'.js');
const {tick}=MugenSquad,{blades}=MugenGear;
function game(id='jessie'){
  const ids=[id,...['pan','zoe','jessie'].filter(k=>k!==id).slice(0,2)];
  const g=new MugenRun(ids);
  g.mobs=[];g.objects=[];g.player.x=300;g.player.y=308;
  return g;
}
const choices=Object.values(blades);
assert.deepEqual(Object.keys(blades),['knife','plasma','axe','great']);
for(const stat of ['weight','cost','start','heavyStart','poise','heavyPoise']){
  assert.equal(new Set(choices.map(b=>b[stat])).size,4,stat);
}
// Every fighter chooses one blade. Another choice needs a fresh expedition.
for(const {id} of endlessCast.filter(h=>!h.versusOnly&&h.id!=='x')){
  for(const b of choices){
    const g=game(id),h=g.player,d=g.depot;
    const cash=d.cash,mags={...h.armory.mags};
    assert(!d.armBlade(0,'constructor'));
    const initial=id==='pan'?'plasma':'knife',other=g.heroes[1].meleeId;
    assert.equal(h.meleeId,initial);
    assert(d.armBlade(0,b.id));
    assert(h.knife&&!h.rulerMode&&!h.primary);
    assert.equal(MugenGear.read(h).name,b.zh);
    assert.equal(g.quickStep,b.id==='knife');
    assert.equal(h.slots.length,3);
    const fitted=h.slots.filter(k=>k!=='empty');
    assert.equal(new Set(fitted).size,fitted.length);
    assert.equal(fitted.length,id==='leoni'?1:['sample','fei'].includes(id)?3:2);
    assert.equal(d.cash,cash);
    assert.deepEqual(h.armory.mags,mags);
    assert.equal(g.heroes[1].meleeId,other);
    assert.equal(d.weapon(0,'knife').range,b.range);
    const loaded=new MugenRun(g.ids,structuredClone(g.entry));
    assert.equal(loaded.player.meleeId,b.id);
    assert.equal(MugenGear.current(loaded.player),'knife');
    for(const other of choices.filter(x=>x!==b)){
      const before=d.snapshot();
      assert(!d.armBlade(0,other.id,2));
      assert.deepEqual(d.snapshot(),before);
      assert(!loaded.depot.armBlade(0,other.id));
    }
    assert(d.armBlade(0,b.id,2));
    assert.equal(h.slots[2],'knife');
    assert(d.armBlade(1,'axe'));
    const d2=loaded.depot;
    d2.sealBlades();
    assert(!d2.armBlade(1,other==='knife'?'plasma':'knife'));
    delete g.entry.depot.kits[0].meleeId;
    assert.equal(new MugenRun(g.ids,g.entry).player.meleeId,initial);
  }
}
{
  // Import real slot arrangements from before the two blades were unified.
  const ids=['pan','leoni','yang'];
  const old=new MugenRun(ids).snapshot();
  const [pan,leoni]=old.depot.kits;
  Object.assign(pan,{slots:['side','tb7','empty'],owned:['side','knife','tb7'],meleeId:'knife',book:{panCut:1,blade:2}});
  Object.assign(pan.armory,{held:'side',rounds:4,mags:{tb7:3}});
  Object.assign(leoni,{slots:['side','knife','empty'],owned:['side','knife'],meleeId:'knife'});
  leoni.armory.held='side';
  const first=new MugenRun(ids,old);
  assert.deepEqual(first.heroes.map(h=>h.slots),[
    ['knife','tb7','empty'],['knife','empty','empty'],['side','knife','empty']
  ]);
  assert.equal(first.player.meleeId,'plasma');
  assert.deepEqual(first.player.book,pan.book);
  assert.equal(first.player.armory.mags.tb7,3);
  assert.equal(first.player.armory.rounds,4);
  assert.equal(first.depot.pack(1).reserve.length,0);
  assert(first.depot.move(1,'knife',2));
  const resumed=new MugenRun(ids,structuredClone(first.entry));
  assert.deepEqual(resumed.heroes[1].slots,['empty','empty','knife']);
  assert.equal(MugenGear.current(resumed.heroes[1]),'knife');
  assert(!MugenGear.next(resumed.heroes[1]));
  // Preserve a purchased firearm's binding and a deliberately selected axe.
  Object.assign(pan,{slots:['tb7','side','knife'],meleeId:'axe'});
  pan.armory.held='knife';
  Object.assign(leoni,{slots:['rail','knife','side'],meleeId:'great',owned:['rail','side','knife']});
  Object.assign(leoni.armory,{held:'rail',mags:{rail:48},coils:2});
  const custom=new MugenRun(ids,old);
  assert.deepEqual(custom.player.slots,['tb7','empty','knife']);
  assert.equal(custom.player.meleeId,'axe');
  assert.deepEqual(custom.heroes[1].slots,['rail','knife','empty']);
  assert.equal(custom.heroes[1].meleeId,'great');
  assert.equal(custom.heroes[1].ammo,48);
  assert.equal(custom.heroes[1].armory.coils,2);
  for(let i=0;i<2;i++)assert(!custom.depot.kits[i].owned.includes('side'));
  assert.deepEqual(new MugenRun(ids,custom.snapshot()).depot.snapshot(),custom.depot.snapshot());
}
{
  const g=game('fei'),h=g.player,d=g.depot;
  d.give(0,'command');d.move(0,'command',2);
  assert.deepEqual(h.slots,['side','nova','command']);
  h.armory.mags.nova=1;
  assert(d.armBlade(0,'great'));
  assert.deepEqual(h.slots,['side','knife','command']);
  assert(d.draw(0,'nova'));
  assert.equal(h.ammo,1);
  assert(!d.armBlade(0,'plasma'));
  assert(d.armBlade(0,'great'));
  tick(g,h,{k:true});assert(h.charging);
  assert(!d.armBlade(0,'axe'));assert(h.charging);
  assert(d.armBlade(0,'great'));assert(!h.charging);
  tick(g,h,{});assert(!h.action);assert.equal(h.stamina,100);
}
// Record the real contact tick, stamina and guard interaction. Include
// a target behind the swing to distinguish a thrust from the wide cleave.
for(const b of choices){
  for(const heavy of [false,true]){
    const g=game(),h=g.player;
    g.depot.armBlade(0,b.id);
    const reach=b.range+(heavy?b.extension:0);
    const edge=g.spawn(0,h.x+reach,h.y),rear=g.spawn(0,h.x-62,h.y);
    const armored=g.spawn(0,h.x+46,h.y);
    armored.maxPoise=armored.poise=500;
    const damage=g.damage.bind(g),hits=[];
    g.damage=(hero,m,power,o)=>{hits.push({m,power,o,t:h.action.time});damage(hero,m,power,o)};
    if(heavy)for(let i=0;i<36;i++)tick(g,h,{k:true});
    assert.equal(h.stamina,100);
    const length=heavy?b.heavyInterval:b.interval,cost=heavy?b.heavyCost:b.cost;
    for(let i=0;i<length;i++)tick(g,h,{j:!heavy&&!i});
    assert.equal(h.stamina,100-cost,b.id);
    assert(hits[0].m===edge&&edge.hp<edge.maxHp);
    assert.equal(hits[0].t,heavy?b.heavyStart:b.start);
    assert.equal(hits[0].power,heavy?b.heavy:b.light);
    const impact=heavy?b.heavyPoise:b.poise;
    assert.equal(hits[0].o.poiseDamage,impact);
    assert.equal(edge.poise,Math.max(0,edge.maxPoise-impact));
    assert.equal(armored.stun,heavy?b.heavyStun:b.stun);
    if(heavy&&b.id==='axe')assert(hits[0].o.vsShield>2);
    assert.equal(rear.hp<rear.maxHp,heavy&&b.id==='great');
    tick(g,h,{});assert(!h.action);
    h.stamina=cost-1;
    if(heavy)for(let i=0;i<36;i++)tick(g,h,{k:true});
    tick(g,h,{j:!heavy});
    assert(!h.busy&&!h.charging&&!h.action);assert.equal(h.stamina,cost-1);
  }
  const g=game(),h=g.player,slide=b.id==='knife';
  g.depot.armBlade(0,b.id);
  g.move(h,{dash:true});
  assert.equal(h.slideT,slide?0:null);
  assert.equal(h.rollT,slide?null:0);
  assert.equal(h.sliding,slide);
  assert(h.stamina<100&&h.inv>0);
}
{
  const g=game('pan'),h=g.player;
  h.stamina=0;
  tick(g,h,{j:true});assert(!h.action);
  assert(g.depot.draw(0,'tb7'));
  tick(g,h,{j:true});assert.equal(h.action.key,'J');
}
console.log('Mugen: four melee choices on every hero, full holsters, saved loadouts, attack windows, poise, stamina and evasion passed.');
