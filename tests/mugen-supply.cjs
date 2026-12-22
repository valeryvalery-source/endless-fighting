// node tests/mugen-supply.cjs
// Exercise the same purchases, shots and entrance saves used by the cabinet.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
for(const file of ['route','bestiary','predators','squad','supply','run'])require('../mugen/'+file+'.js');
const ids=['pan','jessie','sample'];
const copy=x=>JSON.parse(JSON.stringify(x));
function game(first='pan'){
 const g=new MugenRun([first,...ids.slice(1)]);
 g.depot.seed=713;
 return g;
}
function buy(d,k,i=0,shop='sam'){
 // Find a real listing instead of substituting a mock inventory.
 for(let n=0;n<60;n++){
  d.open(shop);
  const j=d.stock[i].findIndex(o=>o.id===k);
  if(j<0)continue;
  const {price,currency}=d.info(i,k),balance=d[currency];
  assert.equal(currency,shop==='mystery'?'coins':'cash');
  assert(d.buy(i,j),k);
  assert.equal(d[currency],balance-price);
  assert(d.stock[i][j].sold);
  assert(!d.buy(i,j),'an offer sells only once');
  assert.equal(d[currency],balance-price);
  return;
 }
 assert.fail('Missing listing: '+k);
}
{
 const g=game(),d=g.depot,seen=new Set();
 let previous=[];
 for(let n=0;n<80;n++){
  d.open();
  assert.equal(d.stock.length,3);
  d.stock.forEach((row,i)=>{
   const names=row.map(o=>o.id),types=names.map(k=>d.info(i,k).type);
   assert.equal(new Set(names).size,6);
   assert.notDeepEqual(names,previous[i]);
   assert(names.some(k=>k in MugenDepot.models));
   assert(types.includes('main')&&types.includes('side')&&types.includes('tech'));
   assert(types.includes('skill')||types.includes('ult'));
   for(const k of names){
    const c=d.info(i,k);
    assert(c.name&&c.description&&c.price>0&&!c.capped);
    assert.equal(c.currency,'cash');
    seen.add(k);
   }
   previous[i]=names;
  });
 }
 assert.deepEqual([...seen].sort(),Object.keys(MugenDepot.cards).filter(k=>MugenDepot.cards[k].max&&MugenDepot.cards[k].type!=='element').sort());
 d.cash=0;
 assert(!d.buy(0,0)&&!d.stock[0][0].sold);
 assert(!d.supplies(0,'ammo')&&!d.equip(0,'rail'));
 assert.equal(d.cash,0);
 d.cash=5000;
 buy(d,'nova',2);
 assert.deepEqual(g.heroes.map(h=>h.model),['tb7','rail','nova']);
 assert.equal(d.stats(2,true).pellets,5);
 assert(d.stats(2,true).interval<d.stats(0,true,'nova').interval);
 assert(d.give(2,'tb7'));
 assert(d.equip(2,'tb7')&&d.equip(2,'nova'));
 buy(d,'rail',2);
 assert.equal(d.stats(2,true).range,416);
 assert(d.equip(2,'nova'));
 for(let n=1;n<=3;n++){
  const before=d.info(2,'gun');
  buy(d,'gun',2);
  assert.equal(before.level,n);
  assert.equal(d.info(2,'gun').current,n);
  assert(d.info(2,'gun').price>before.price);
 }
 assert(d.info(2,'gun').capped&&!g.player.book.gun);
 for(let n=0;n<20;n++){
  d.open();
  assert(!d.stock[2].some(o=>['gun','nova','rail'].includes(o.id)));
 }
 const restored=new MugenRun(ids,copy(g.entry));
 assert.equal(restored.heroes[2].model,'nova');
 assert.deepEqual(restored.depot.snapshot(),d.snapshot());
 restored.depot.open();d.open();
 assert.deepEqual(restored.depot.stock,d.stock,'seed and visit count survive a restart');
 assert(game().heroes.every(h=>!Object.keys(h.book).length));
}
{
 // Old saves did not have a depot, ammunition, or a selected weapon.
 const old=game().snapshot();
 delete old.depot;
 for(const h of old.party){delete h.ammo;delete h.primary}
 old.party[0].hp=20;old.score=920;old.perks[0]=1;
 const g=new MugenRun(ids,old),d=g.depot;
 assert.equal(g.score,920);
 assert.equal(g.perks[0],1);
 assert.deepEqual(g.heroes.map(h=>MugenGear.current(h)),['knife','side','side']);
 assert.deepEqual(g.heroes.map(h=>h.ammo),[8,9,8]);
 assert.deepEqual(g.heroes.map(h=>h.model),['tb7','rail','court']);
 let saved;
 g.events.save=s=>saved=copy(s);
 const target=g.mobs[0],start=d.cash;
 g.damage(g.player,target,1e4);
 assert.equal(d.cash,start+6);assert.equal(d.coins,0);
 g.player.hp=8;
 d.credit('supply funds',400);
 buy(d,'expand');
 assert.equal(g.player.maxAmmo,8);
 assert(d.supplies(0,'med')&&d.supplies(0,'ammo'));
 assert.deepEqual([g.player.hp,g.player.ammo,g.player.armory.rounds],[44,8,35]);
 assert(!d.supplies(1,'med'),'full health');
 assert.deepEqual([saved.score,saved.kills],[920,0]);
 const replay=new MugenRun(ids,saved);
 assert.deepEqual([replay.player.hp,replay.player.ammo,replay.player.armory.rounds],[56,8,35]);
 replay.damage(replay.player,replay.mobs[0],1e4);
 assert.equal(replay.depot.cash,d.cash,'same enemy cannot pay twice on reload');
 replay.open=true;replay.depart();replay.arrive();
 assert(replay.depot.cash>d.cash);
 assert.equal(replay.depot.paid.size,0);
 assert.equal(replay.player.maxAmmo,8);
}
{
 // Arcade attempts belong to the team and level, including failed games.
 const g=game(),d=g.depot,start=d.cash;
 d.open();
 assert(d.start(1,0));
 assert(!d.buy(1,0)&&!d.supplies(0,'ammo')&&!d.start(1,1));
 assert(d.finish(0)&&!d.gift&&!d.finish(3));
 assert.equal(d.cash,start);
 assert(!d.start(2,0));
 assert(d.start(2,1)&&d.finish(3));
 assert.equal(d.cash,start+600);assert.equal(d.coins,1.2);
 assert(!d.finish(3)&&!d.buy(2,1)&&!d.take('unknown'));
 const replay=new MugenRun(ids,copy(g.entry)),r=replay.depot;
 assert.deepEqual(r.gift,d.gift);
 const {options}=r.gift;
 assert.equal(new Set(options).size,3);
 assert(options.some(k=>r.info(2,k).tier>=2));
 assert(r.take(options[0])&&!r.take(options[0]));
 assert.equal(replay.heroes[2].book[options[0]],1);
 assert.equal(r.cash,start+600);assert.equal(r.coins,1.2);
 assert(!r.start(2,1)&&!r.start(0,0));
 assert.equal(replay.stop,'arcade');
 assert(replay.leaveStop());
 for(let i=0;i<MugenRoute.make(1,0).count;i++){
  replay.open=true;replay.depart();replay.arrive();
  if(replay.level===1)assert(!r.start(0,0));
 }
 assert.equal(replay.state,'upgrade');
 replay.choose(replay.choices[0]);
 assert.equal(replay.level,2);
 assert(r.start(0,0)&&r.finish(1));
 assert.equal(r.gift.credit,200);assert.equal(r.coins,1.6);
}
{
 // An interrupted attempt spends the ticket. In deep runs the card pool
 // can run out, in which case a full supply can be cashed in instead.
 const g=game(),d=g.depot;
 assert(d.start(0,0));
 const resumed=new MugenRun(ids,copy(g.entry)),r=resumed.depot;
 assert(!r.start(0,0)&&!r.finish(3));
 const h=resumed.player;
 for(const c of Object.values(MugenDepot.cards))if(c.max)h.book[c.id]=c.max;
 r.bind(h,0);
 h.armory.rounds=999;
 r.open();
 assert.deepEqual(r.stock[0].map(o=>o.id).sort(),['ammo','med']);
 assert(r.start(0,1)&&r.finish(2));
 const before=r.cash;
 assert(r.take('ammo'));
 assert.equal(r.cash,before+50);
}
{
 // The old one-currency shop stored unspent credits in "coins". Legacy
 // gun purchases and Ice sidearm levels must survive without owning a core.
 const old=game().snapshot();
 old.depot={coins:127,used:[1,0],kits:[
  {model:'nova',book:{nova:1,ice:2,gun:1}},
  {model:'tb7',book:{}},
  {model:'rail',book:{rail:1}}
 ]};
 const g=new MugenRun(ids,old),d=g.depot;
 assert.deepEqual([d.cash,d.coins],[487,0]);
 assert.deepEqual(g.heroes.map(h=>h.model),['nova','tb7','rail']);
 assert.deepEqual(g.heroes.map(h=>h.element),['fire','toxin','volt']);
 assert.equal(d.info(0,'ice').current,2);
 assert.equal(d.info(0,'ice').type,'side');
 assert(!d.attune(0,'ice')&&!d.start(0,0));
 assert.equal(new MugenRun(ids,copy(g.entry)).depot.cash,487,'legacy starter cash applies only once');
}
{
 const g=game(),d=g.depot;
 assert.deepEqual([d.cash,d.coins],[360,0]);
 assert.equal(new Set(ids.map((_,i)=>d.pack(i).role)).size,3);
 assert.deepEqual(d.pack(0).reserve,[]);
 assert(!d.draw(0,'side')&&!d.move(0,'side',2));
 assert.deepEqual(d.pack(1).reserve,[]);
 assert.deepEqual(d.pack(2).reserve,['knife']);
 assert(!d.move(0,'rail',2)&&!d.move(0,'side',3)&&!d.draw(0,'nova'));
 assert(d.give(0,'command')&&d.move(0,'command',1));
 assert.deepEqual(d.pack(0).slots,['knife','command','empty']);
 assert.equal(d.pack(0).current,'knife');
 assert.deepEqual(d.pack(1).slots,['side','knife','empty'],'other kits stay independent');
 const reloaded=new MugenRun(ids,copy(g.entry));
 assert.deepEqual(reloaded.depot.pack(0),d.pack(0));
 assert(reloaded.player.knife&&!reloaded.player.primary);
 const ammo=g.player.ammo;
 assert(d.draw(0,'tb7')&&d.move(0,'tb7',1));
 assert.equal(g.player.ammo,ammo,'no refill from switching weapons');
 assert.deepEqual(d.pack(0).slots,['knife','tb7','command']);
 assert(d.draw(0,'knife')&&d.draw(0,'command'));
 assert.equal(d.pack(0).current,'command');
 assert.equal(g.player.ammo,6);
 assert.equal(g.player.armory.mags.tb7,8);
}
{
 const g=game(),d=g.depot;
 d.open('mystery');
 assert.equal(d.shop,'mystery');
 for(const [i,row] of d.stock.entries()){
  assert.equal(new Set(row.map(o=>o.id)).size,6);
  const items=row.map(o=>d.info(i,o.id));
  assert(items.filter(c=>c.type==='element').length>=3);
  assert(items.every(c=>c.currency==='coins'&&[5,10].includes(c.price)&&!c.capped));
 }
 assert(!d.buy(0,0),'cash cannot replace missing gold');
 d.credit('cache',0,100);d.credit('cache',0,100);
 assert.equal(d.coins,40);
 d.credit('supply funds',400);
 const fund=d.cash;
 buy(d,'core-ice',0,'mystery');
 assert.equal(d.cash,fund);
 assert.equal(d.coins,30);
 assert.equal(d.pack(0).element,'ice');
 assert.equal(g.player.book.ice,undefined);
 assert(!d.attune(2,'ice')&&!d.attune(0,'toxin'));
 assert(d.attune(0,'fire')&&d.attune(0,'ice'));
 assert(d.supplies(0,'ammo'));
 assert.equal(d.cash,fund-200);
 assert.equal(d.coins,30);
 const replay=new MugenRun(ids,copy(g.entry));
 assert.equal(replay.player.element,'ice');
 assert.equal(replay.depot.shop,'mystery');
 assert.deepEqual(replay.depot.snapshot(),d.snapshot());
 buy(d,'ice');
 assert.equal(d.info(0,'ice').current,1);
 assert.equal(d.info(0,'core-ice').current,1);
 assert.equal(d.coins,30);
 for(const id of ['toxin','volt','void'])buy(d,'core-'+id,0,'mystery');
 assert.equal(d.coins,0);
 assert(d.pack(0).elements.every(e=>e.owned));
 d.open('mystery');
 assert(!d.stock[0].some(o=>o.id.startsWith('core-')));
}
{
 // A paid loss, a failed low-funds attempt, and an abandoned session must
 // each settle once. Knocked-out allies stay down. Heroes cannot die here.
 const g=game(),d=g.depot;
 const hp=g.heroes.map(h=>h.hp);
 assert(d.start(0,2)&&d.finish(0));
 assert.equal(d.cash,260);
 assert.deepEqual(g.heroes.map(h=>h.hp),hp);
 assert(!d.start(1,2)&&!d.finish(0));
 const broke=game();
 broke.depot.cash=17;
 [7,26,0].forEach((hp,i)=>{broke.heroes[i].hp=hp});
 broke.checkpoint();
 assert(broke.depot.start(0,2)&&broke.depot.finish(0));
 assert.deepEqual([broke.depot.cash,broke.depot.coins],[0,0]);
 assert.deepEqual(broke.heroes.map(h=>h.hp),[1,16,0]);
 assert.deepEqual(broke.entry.party.map(h=>h.hp),[1,16,0]);
 const abandoned=game();
 assert(abandoned.depot.start(0,2));
 const resumed=new MugenRun(ids,copy(abandoned.entry));
 assert(!resumed.depot.ticket&&!resumed.depot.start(2,2)&&!resumed.depot.finish(3));
 assert.equal(resumed.depot.cash,260);
 assert.equal(new MugenRun(ids,copy(resumed.entry)).depot.cash,260);
 const win=game().depot;
 assert(win.start(1,2)&&win.finish(3));
 assert.deepEqual([win.cash,win.coins,win.gift.i,win.gift.stars],[960,1.2,1,3]);
 assert(win.take(win.gift.options[0]));
 assert(!win.start(0,2));
}
function training(id,cards){
 const g=game(id);
 g.objects=[];g.mobs=[];g.depot.cash=5000;
 for(const k of cards)buy(g.depot,k);
 const add=dx=>{
  const m=g.spawn(0,g.player.x+dx,g.player.y);
  // Measure weapon card base damage on a target that won't break stance.
  return Object.assign(m,{hp:1000,maxHp:1000,poise:1000,maxPoise:1000});
 };
 return {g,h:g.player,m:add(37),add};
}
// Tick only the hero and shots so the enemies stay still and never retaliate.
function attack(g,key){
 if(key==='k')for(let n=0;n<36;n++)MugenSquad.tick(g,g.player,{k:true});
 for(let n=0;n<100;n++){
  MugenSquad.tick(g,g.player,{[key]:n===0&&key!=='k'});
  g.missiles();
 }
}
{
 const {g,h,m,add}=training('pan',['gun','burn','pierce','blade','ice']);
 const rear=add(125);
 assert(g.depot.draw(0,'tb7'));
 attack(g,'j');
 assert.equal(h.ammo,7);
 assert.equal(1000-m.hp,g.depot.stats(0,true).light);
 assert.equal(m.hp,rear.hp,'penetration');
 assert.equal(m.burn,60);
 const before=m.hp;
 assert(g.depot.draw(0,'knife'));
 attack(g,'k');
 assert.equal(m.freeze,24);
 assert.equal(m.burn,0);
 assert.equal(before-m.hp,g.depot.stats(0,false).heavy+14,'frozen signature detonates tracer');
}
{
 const {g,h,m,add}=training('pan',['skill','focus','echo','ult','shield']);
 const other=add(60);
 attack(g,'l');
 assert.equal(h.cdMax,Math.round(240*.88));
 assert.equal(h.cd,h.cdMax-99);
 for(const target of [m,other])assert.equal(1000-target.hp,Math.round(44*1.2)+12,'one echo per cast');
 const hp=h.hp;
 h.inv=0;g.hurt(h,10,m.x);
 assert.equal(h.hp,hp-3); // 11 after reactive plate, then Pan’s 8 HP barrier.
 assert.equal(h.ward,0);
 h.inv=0;g.hurt(h,10,m.x);
 assert.equal(h.hp,hp-19);
 h.stun=0;h.energy=100;g.move(h,{u:true});
 assert.equal(h.hp,hp-14);
 const before=m.hp;
 for(let t=0;t<90;t++){MugenSquad.tick(g,h);g.missiles()}
 assert.equal(before-m.hp,Math.round(24*1.15));
}
{
 const {g,h,m,add}=training('pan',['chain','luck','blood','shock','relay']);
 const rear=add(140),before=g.depot.cash;
 h.hp-=12;h.primary=false;
 g.move(h,{dash:true});
 assert.equal(m.hp,992);
 const recovery=h.evasion;
 assert(recovery>=24);
 for(let i=0;i<recovery;i++)g.move(h,{});
 h.x=160;h.face=1;m.hp=1;
 attack(g,'j');
 assert.equal(h.hp,h.maxHp-9);
 assert.equal(rear.hp,994);
 assert.equal(g.depot.cash,before+8);
 const tag=()=>{g.tagCD=0;g.swap(1);g.tagCD=0;g.swap(0)};
 h.armory.mags.tb7=4;
 tag();tag();
 assert.equal(h.ammo,6);
 g.t+=360;tag();
 assert.equal(h.ammo,8);assert.equal(h.armory.rounds,8);
}
for(const [id,key] of [['steve','k'],['zoe','j'],['jessie','k']]){
 const {g,h,m}=training(id,['blade']);
 h.primary=false;
 attack(g,key);
 assert.equal(1000-m.hp,g.depot.stats(0,false)[key==='j'?'light':'heavy'],id+' volley on the stat panel');
}
{
 const {g,h,m,add}=training('pan',['panCut','yangRapier','jessieBolt']);
 const next=add(120);
 assert(g.depot.draw(0,'tb7'));
 attack(g,'j');
 assert(h.cutReady);
 assert(g.depot.draw(0,'knife'));
 const before=m.hp;
 attack(g,'j');
 assert.equal(before-m.hp,19+13);
 assert.equal(1000-next.hp,13);
 assert.equal(h.cutReady,false);
 const start=m.hp;
 attack(g,'k');
 assert.equal(start-m.hp,54+3*4);
 attack(g,'j');
 assert.equal(h.boltHits,0);
 assert.equal(1000-next.hp,13+14);
}
{
 const {g,h,m}=training('steve',['yangRapier']);
 h.primary=false;
 attack(g,'k');
 assert.equal(1000-m.hp,35+3*4,'all pellets share a single link');
}
{
 const g=game(),p=g.player;
 assert(!g.objects.some(o=>o.kind==='ammo'),'battle floors never supply ammunition');
 assert(g.depot.draw(0,'tb7'));
 assert.equal(p.ammo,8);
 assert(g.depot.supplies(0,'ammo'));
 assert.equal(p.armory.rounds,27);
 MugenSquad.tick(g,p,{weapon:true});
 assert(p.knife&&p.meleeId==='plasma'&&!p.primary);
 MugenSquad.tick(g,p,{});
 MugenSquad.tick(g,p,{weapon:true});
 assert(p.primary&&!p.knife);
 for(let t=0;t<17;t++)MugenSquad.tick(g,p,{k:true});
 assert(p.charging);
 MugenSquad.cancelCharge(p);
 for(let t=0;t<17;t++)MugenSquad.tick(g,p,{});
 assert(!p.charging&&!p.busy);
 assert.equal(p.ammo,8);
}
{
 const g=game(),d=g.depot,h=g.player;
 const award=(cash,gold,task)=>{
  const old=[d.cash,d.coins];
  task();
  assert.deepEqual([d.cash,d.coins],[old[0]+cash,old[1]+gold]);
 };
 const ko=m=>g.damage(h,m,1e5);
 award(6,0,()=>ko(g.mobs[0]));
 award(22,0,()=>ko(g.spawn(0,208,308,true)));
 award(75,.4,()=>ko(g.spawn(32,208,308)));
 const token={kind:'coin',x:h.x,y:h.y};
 award(55,.4,()=>g.device(token,{}));
 award(0,0,()=>g.device({...token,active:false},{}));
 g.open=true;g.depart();g.arrive();
 assert.equal(g.stop,'');
 g.risk=1;g.checkpoint();
 const resumed=new MugenRun(ids,copy(g.entry));
 assert.equal(resumed.risk,1);
 const before=resumed.depot.cash,gold=resumed.depot.coins;
 resumed.open=true;resumed.depart();resumed.arrive();
 assert.equal(resumed.risk,0);
 assert.equal(resumed.depot.cash,before+72+240);
 assert.equal(resumed.depot.coins,gold+.8);
}
for(const id of ['fire','ice','void','toxin','volt']){
 const {g,h,m,add}=training('pan',[]),d=g.depot;
 d.coins=10;
 if(id!=='fire')buy(d,'core-'+id,0,'mystery');
 const neighbor=add(127);
 h.hp-=10;
 attack(g,'j');attack(g,'j');
 assert.equal(h.elementHits,2);
 assert(!m.burn&&!m.freeze&&!m.venom);
 assert.equal(neighbor.hp,1000);
 assert.equal(h.hp,h.maxHp-10);
 attack(g,'j');
 assert.equal(h.elementHits,0);
 if(id==='fire'){assert.equal(m.burn,120);assert.equal(m.burner,h)}
 if(id==='ice')assert.equal(m.freeze,42);
 if(id==='void'){assert.equal(m.vx,-6);assert.equal(h.hp,h.maxHp-6)}
 if(id==='toxin'){
  assert.equal(m.venom,240);
  const before=m.hp;
  g.damage(g.heroes[1],m,80);
  assert.equal(before-m.hp,58,'ally damage includes venom');
 }
 if(id==='volt')assert.equal(neighbor.hp,988);
}
{
 const {g,h,m,add}=training('pan',['blade','blade','blade','pierce']);
 const second=add(115);
 assert(g.depot.armBlade(0,'knife'));
 attack(g,'j');
 assert.equal(1000-m.hp,15,'Pan’s melee slot combines class bonus with signature mastery');
 assert.equal(h.elementHits,1);
 assert(g.depot.draw(0,'tb7'));
 attack(g,'j');
 assert.equal(h.elementHits,2,'piercing a row counts as one move');
 assert(!m.burn&&!second.burn);
 attack(g,'j');
 assert.equal(h.elementHits,0);
 assert.equal(m.burn,120);
 assert(!second.burn);
}
{
 // Only merged blades inherit the signature card channel.
 for(const id of ['leoni','pan','yang']){
  const {g,m}=training(id,['blade','blade','blade','ice']);
  assert(g.depot.armBlade(0,'knife'));
  attack(g,'j');
  assert.equal(1000-m.hp,id==='yang'?10:15);
  attack(g,'k');
  assert.equal(m.freeze,id==='yang'?0:24);
 }
}
{
 const {g,h,m}=training('lee',[]);
 assert(g.depot.give(0,'nova')&&g.depot.draw(0,'nova'));
 assert.equal(h.model,'nova');
 attack(g,'j');
 assert.equal(h.elementHits,1,'all five pellets advance the core by one');
 assert.equal(m.hp,1000-5*Math.round(5*.62));
}
{
 // The elemental arrow rotation and the passive core must stay independent.
 const {g,h,m}=training('jessie',[]);
 const start=h.element;
 for(let shot=0;shot<3;shot++){
   h.cd=0;attack(g,'l');
   assert.equal(h.element,start);
   assert.equal(h.arrowCycle,(shot+1)%3);
 }
 assert.equal(m.venom,240);
}
console.log('Mugen: stores, migration, class packs, cash and gold, decryption payouts, weapon and elemental effects passed.');
