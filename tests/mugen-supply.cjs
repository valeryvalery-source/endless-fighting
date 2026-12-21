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
function buy(d,k,i=0){
 // Find a real listing instead of substituting a mock inventory.
 for(let n=0;n<60;n++){
  d.open();
  const j=d.stock[i].findIndex(o=>o.id===k);
  if(j<0)continue;
  const {price}=d.info(i,k),balance=d.coins;
  assert(d.buy(i,j),k);
  assert.equal(d.coins,balance-price);
  assert(d.stock[i][j].sold);
  assert(!d.buy(i,j),'an offer sells only once');
  assert.equal(d.coins,balance-price);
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
    seen.add(k);
   }
   previous[i]=names;
  });
 }
 assert.deepEqual([...seen].sort(),Object.keys(MugenDepot.cards).filter(k=>MugenDepot.cards[k].max).sort());
 d.coins=0;
 assert(!d.buy(0,0)&&!d.stock[0][0].sold);
 assert(!d.supplies(0,'ammo')&&!d.equip(0,'rail'));
 assert.equal(d.coins,0);
 d.coins=5000;
 buy(d,'nova',2);
 assert.deepEqual(g.heroes.map(h=>h.model),['tb7','tb7','nova']);
 assert.equal(d.stats(2,true).pellets,5);
 assert(d.stats(2,true).interval<d.stats(0,true,'nova').interval);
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
 assert(game().heroes.every(h=>h.model==='tb7'&&!Object.keys(h.book).length));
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
 assert(g.heroes.every(h=>h.primary&&h.ammo===18&&h.model==='tb7'));
 let saved;
 g.events.save=s=>saved=copy(s);
 const target=g.mobs[0],start=d.coins;
 g.damage(g.player,target,1e4);
 assert(d.coins>start);
 g.player.hp=8;g.player.ammo=4;
 buy(d,'expand');
 assert.equal(g.player.maxAmmo,38);
 assert(d.supplies(0,'med')&&d.supplies(0,'ammo'));
 assert.deepEqual([g.player.hp,g.player.ammo],[44,27]);
 assert(!d.supplies(1,'med'),'full health');
 assert.deepEqual([saved.score,saved.kills],[920,0]);
 const replay=new MugenRun(ids,saved);
 assert.deepEqual([replay.player.hp,replay.player.ammo],[56,38]);
 assert(!replay.depot.supplies(0,'ammo'),'full magazine');
 replay.damage(replay.player,replay.mobs[0],1e4);
 assert.equal(replay.depot.coins,d.coins,'same enemy cannot pay twice on reload');
 replay.open=true;replay.depart();replay.arrive();
 assert(replay.depot.coins>d.coins);
 assert.equal(replay.depot.paid.size,0);
 assert.equal(replay.player.maxAmmo,38);
}
{
 // Arcade attempts belong to the team and level, including failed games.
 const g=game(),d=g.depot,start=d.coins;
 d.open();
 assert(d.start(1,0));
 assert(!d.buy(1,0)&&!d.supplies(0,'ammo')&&!d.start(1,1));
 assert(d.finish(0)&&!d.gift&&!d.finish(3));
 assert.equal(d.coins,start);
 assert(!d.start(2,0));
 assert(d.start(2,1)&&d.finish(3));
 assert.equal(d.coins,start+60);
 assert(!d.finish(3)&&!d.buy(2,1)&&!d.take('unknown'));
 const replay=new MugenRun(ids,copy(g.entry)),r=replay.depot;
 assert.deepEqual(r.gift,d.gift);
 const {options}=r.gift;
 assert.equal(new Set(options).size,3);
 assert(options.some(k=>r.info(2,k).tier>=2));
 assert(r.take(options[0])&&!r.take(options[0]));
 assert.equal(replay.heroes[2].book[options[0]],1);
 assert.equal(r.coins,start+60);
 assert(!r.start(2,1)&&!r.start(0,0));
 for(let i=0;i<MugenRoute.make(1,0).count;i++){
  replay.open=true;replay.depart();replay.arrive();
  if(replay.level===1)assert(!r.start(0,0));
 }
 assert.equal(replay.state,'upgrade');
 replay.choose(replay.choices[0]);
 assert(r.start(0,0)&&r.finish(1));
 assert.equal(r.gift.credit,20);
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
 h.ammo=h.maxAmmo;
 r.open();
 assert.deepEqual(r.stock[0].map(o=>o.id).sort(),['ammo','med']);
 assert(r.start(0,1)&&r.finish(2));
 const before=r.coins;
 assert(r.take('ammo'));
 assert.equal(r.coins,before+20);
}
function training(id,cards){
 const g=game(id);
 g.objects=[];g.mobs=[];g.depot.coins=5000;
 for(const k of cards)buy(g.depot,k);
 const add=dx=>{
  const m=g.spawn(0,g.player.x+dx,g.player.y);
  return Object.assign(m,{hp:1000,maxHp:1000});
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
 const rear=add(96);
 attack(g,'j');
 assert.equal(h.ammo,17);
 assert.equal(1000-m.hp,g.depot.stats(0,true).light);
 assert.equal(m.hp,rear.hp,'penetration');
 assert.equal(m.burn,60);
 const before=m.hp;
 h.primary=false;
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
 assert.equal(h.hp,hp-7);
 h.inv=0;g.hurt(h,10,m.x);
 assert.equal(h.hp,hp-17);
 h.stun=0;h.energy=100;g.move(h,{u:true});
 assert.equal(h.hp,hp-12);
 const before=m.hp;
 for(let t=0;t<90;t++){MugenSquad.tick(g,h);g.missiles()}
 assert.equal(before-m.hp,6*Math.round(8*1.15)+Math.round(55*1.15));
}
{
 const {g,h,m,add}=training('pan',['chain','luck','blood','shock','relay']);
 const rear=add(140),before=g.depot.coins;
 h.hp-=12;h.primary=false;
 g.move(h,{dash:true});
 assert.equal(m.hp,992);
 for(let i=0;i<12;i++)g.move(h,{});
 h.x=160;h.face=1;m.hp=1;
 attack(g,'j');
 assert.equal(h.hp,h.maxHp-9);
 assert.equal(rear.hp,994);
 assert.equal(g.depot.coins,before+6);
 const tag=()=>{g.tagCD=0;g.swap(1);g.tagCD=0;g.swap(0)};
 tag();tag();
 assert.equal(h.ammo,20);
 g.t+=360;tag();
 assert.equal(h.ammo,22);
}
for(const [id,key] of [['steve','k'],['zoe','j'],['jessie','k']]){
 const {g,h,m}=training(id,['blade']);
 h.primary=false;
 attack(g,key);
 assert.equal(1000-m.hp,g.depot.stats(0,false)[key==='j'?'light':'heavy'],id+' volley on the stat panel');
}
{
 const {g,h,m,add}=training('pan',['panCut','yangRapier','jessieBolt']);
 const next=add(96);
 attack(g,'j');
 assert(h.cutReady);
 h.primary=false;
 const before=m.hp;
 attack(g,'j');
 assert.equal(before-m.hp,9+13);
 assert.equal(1000-next.hp,13);
 assert.equal(h.cutReady,false);
 const start=m.hp;
 attack(g,'k');
 assert.equal(start-m.hp,33+3*4);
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
 const box=g.objects.find(o=>o.kind==='ammo');
 p.x=box.x;p.y=box.y;p.ammo=0;p.primary=false;
 g.device(box,{});
 assert.deepEqual(g.heroes.map(h=>h.ammo),[10,23,23]);
 assert(!p.primary);
 g.device(box,{});
 assert.equal(p.ammo,10);
 MugenSquad.tick(g,p,{weapon:true});
 assert(p.primary);
 for(let t=0;t<17;t++)MugenSquad.tick(g,p,{k:true});
 assert(p.charging);
 MugenSquad.cancelCharge(p);
 for(let t=0;t<17;t++)MugenSquad.tick(g,p,{});
 assert(!p.charging&&!p.busy);
 assert.equal(p.ammo,10);
}
console.log('Mugen: store rotation, purchases, saves, rewards, stat panel and card effects passed.');
