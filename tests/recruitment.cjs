// Fleet progress, first-clear rewards and chapter opponents. No UI required.
const assert=require('node:assert/strict');
global.window=global;
global.document={};
require('../roster.js');
require('../i18n.js');
require('../voyage/orders.js');
require('../voyage/witness.js');
require('../voyage/embers.js');
require('../voyage/log.js');
require('../voyage/manifest.js');

const captains=['pan','zoe','lily','leoni','seer'];
assert.deepEqual(I18n.cast.filter(h=>h.versusOnly).map(h=>h.id),['jiahui']);
const deployable=I18n.cast.filter(h=>!h.versusOnly&&h.id!=='x').map(h=>h.id);
assert.equal(deployable.length,18);
function storage(old){
 let data=JSON.stringify(old);
 const get=(key,def)=>key==='voyage'?data??def:def;
 const put=(key,value)=>{assert.equal(key,'voyage');data=value};
 return ()=>new VoyageManifest({cast:I18n.cast,get,put});
}

function campaign(){
 const v=storage()();
 assert.deepEqual(v.routes.map(r=>r.captain),captains);
 assert.equal(v.cast.length,20);
 assert.equal(v.cast.filter(h=>!h.versusOnly).length,19);
 assert.equal(v.unlocked('jiahui'),true);
 assert.equal(VoyageManifest.canDeploy('jiahui'),false);
 assert.ok(v.routes.every(r=>!r.members.includes('jiahui')));
 assert.equal(v.rosterSize,18);
 assert.equal(v.hero('x').id,'x');
 assert.equal(v.unlocked('x'),false);
 assert.deepEqual(v.routes.flatMap(r=>r.members).sort(),deployable.slice().sort());
 assert.deepEqual(v.routes.find(r=>r.captain==='seer').members,['yang','seer']);
 assert.deepEqual(v.routes.find(r=>r.captain==='leoni').members,['leoni','james','fei']);
 assert.deepEqual(v.routes.find(r=>r.captain==='lily').members,['nikolaos','lily','zenith','steve']);
 assert.equal(v.collectionSize,0);
 assert.equal(v.started,false);
 assert.equal(v.packs,0);
 assert.equal(v.openPack(),undefined);
 return v.routes.map((route,i)=>{
  v.routeIndex=i;
  assert.deepEqual(v.save,{wins:0,owned:[],crew:[]});
  assert.equal(v.lit(i),false);
  assert.equal(v.limit,-1);
  v.target=0;
  assert.equal(v.finish(),false);
  v.target=1;
  assert.equal(v.finish(),false,'a locked chapter gave a pack');
  assert.equal(v.save.wins,0);
  assert.equal(route.chapters.length,7);
  const ids=route.chapters.map((chapter,j)=>{
   v.target=j;
   const label=route.ship+' #'+(j+1);
   assert.equal(v.foe.id,chapter.foe,label);
   assert.notEqual(v.foe.faction,v.hero(route.captain).faction,label);
   assert.equal(!!v.foe.escort,j===6,label);
   assert.ok(chapter.before.length&&chapter.after.length,label);
   for(const text of [chapter.goal,...chapter.before.map(d=>d[1]),...chapter.after.map(d=>d[1])]){
    assert.ok(text?.trim(),label);
    assert.equal(/\p{Script=Han}/u.test(text),!I18n.en,label+' '+text);
   }
   // An escort copies a fighter's moves but is a separate opponent.
   return v.foe.escort?'escort':v.foe.id;
  });
  assert.equal(new Set(ids).size,7,route.ship+' repeats an opponent');
  return ids;
 });
}
const zh=campaign();
I18n.toggle();
assert.deepEqual(campaign(),zh);
I18n.toggle();

// Testing currency works in either mode without unlocking cards or routes.
{
 const load=storage({}),m=load();
 m.startFaction(0);assert(m.grantTestCredits());
 m.toggleFree();assert(m.grantTestCredits());
 assert.equal(load().credits,199999998);assert.equal(load().collectionSize,1);
 assert.equal(load().xReady,false);
}
// Each member of each faction is an equally likely starter. Every other
// recruit is an equal candidate for a global draw, even on a different ship.
const random=Math.random;
try{
 const routes=storage()().routes;
 for(const bad of [-1,null,undefined,'1',NaN,5,3.1]){
  const m=storage()();
  assert.equal(m.startFaction(bad),undefined);
  assert.equal(m.collectionSize,0);
 }
 for(const [i,route] of routes.entries()){
  for(const [j,id] of route.members.entries()){
   const load=storage(),v=load();
   Math.random=()=>(j+.5)/route.members.length;
   assert.equal(v.startFaction(i).id,id);
   assert.equal(v.startFaction((i+1)%5),undefined);
   const m=load();
   assert.equal(m.starter,id);
   assert(m.started&&m.lit(i));
   assert.equal(m.routeIndex,i);
   assert.deepEqual(m.crew,[id]);
   assert.deepEqual(m.owned,[id]);
   assert.equal(m.limit,0);
   assert.equal(m.collectionSize,1);
   const missing=deployable.filter(k=>k!==id);
   assert.deepEqual(m.pool,missing);
   assert.deepEqual(m.routes.map((_,k)=>m.lit(k)),m.routes.map((_,k)=>k===i));
   const rolls=missing.map((_,k)=>{
    const save=storage(VoyageManifest.read(m.get)),test=save();
    assert.equal(test.earn(10000),10000);
    Math.random=()=>(k+.5)/missing.length;
    const {hero,index,joined}=test.buyRandom();
    assert(joined&&save().lit(index));
    assert(save().records[index].crew.includes(hero.id));
    assert.equal(save().credits,0);
    return hero.id;
   });
   assert.deepEqual(rolls,missing);
  }
 }
}finally{Math.random=random}

// Complete each of the 35 unique encounters, relaunch and replay every
// single stop, and check the actual per-boss payout, including the 10th.
for(let start=0;start<5;start++){
 const load=storage();
 let v=load();
 v.startFaction(start);
 v.earn(190000);
 assert.equal(v.redeem('steve'),undefined);
 assert.equal(v.tutorialComplete(),true);
 v=load();
 assert.equal(v.choices,1);
 assert.equal(v.redeem('x'),undefined);
 assert.equal(v.redeem('bogus'),undefined);
 assert.equal(v.redeem(v.starter),undefined);
 const chosen=(start+1)%5;
 assert.equal(v.redeem(v.routes[chosen].captain).index,chosen);
 assert.equal(v.tutorialComplete(),false);
 assert.equal(v.choices,0);
 assert.equal(v.credits,190000);
 for(let i=2;i<5;i++){
  const ship=(start+i)%5;
  assert(!v.lit(ship));
  v.routeIndex=ship;v.target=0;
  assert.equal(v.finish(),false,'no clearing a dark route');
  assert.equal(v.save.wins,0);
  assert.deepEqual(v.crew,[]);
  assert.equal(v.buyRandom(ship).index,ship);
  assert(v.lit(ship));
 }
 assert.equal(v.credits,100000);
 assert.equal(v.collectionSize,5);
 assert.equal(v.choices,0);
 assert.equal(load().tutorialComplete(),false);
 let won=0;
 for(let win=0;win<35;win++){
  v.routeIndex=(start+Math.floor(win/7))%5;
  v.target=win%7;
  const boss=v.target===3||v.target===6;
  assert.equal(v.isBoss(),boss);
  assert.equal(v.xReady,false);
  assert.equal(v.buyHero('x'),undefined);
  assert.equal(v.credits,100000);
  assert.equal(v.finish(),boss);
  assert.equal(v.save.wins,v.target+1);
  v=load();v.target=win%7;
  assert.equal(v.finish(),false,'a replay gave a pack');
  assert.equal(v.packs,boss?1:0);
  if(!boss)continue;
  const card=v.openPack();
  assert(card&&card.hero.id!=='x');
  assert.equal(v.records[card.index].crew.includes(card.hero.id),card.joined);
  assert.equal(v.records[card.index].crew.length,Math.min(3,v.records[card.index].owned.length));
  assert.equal(v.collectionSize,5+(++won));
  v=load();v.target=win%7;
  assert.equal(v.finish(),false,'a spent pack was restored by a replay');
  assert.equal(v.packs,0);
  assert(v.unlocked(card.hero.id)&&!v.pool.includes(card.hero.id));
 }
 assert.equal(won,10);
 assert.deepEqual(v.records.map(r=>r.wins),[7,7,7,7,7]);
 assert(v.xReady&&!v.unlocked('x'));
 assert.equal(v.buyHero('x').hero.id,'x');
 v=load();
 assert(v.unlocked('x')&&v.xOwned);
 v.toggleFree();
 assert(v.unlocked('x')&&v.xOwned);
 v.toggleFree();
 assert(load().unlocked('x')&&load().xOwned);
 assert.equal(v.credits,0);
 assert.equal(v.collectionSize,15);
 assert(!v.records.some(r=>r.owned.includes('x')));
 assert(!v.pool.includes('x'));
 assert.equal(v.earn(100000),100000);
 assert.equal(v.buyHero('x'),undefined);
 assert.equal(v.credits,100000);
 for(const i of [0,1,2,3,4]){
  v.routeIndex=i;
  v.crew=['x'];
  assert(v.crew.length&&!v.crew.includes('x'));
 }
}

// A second cockpit and a wallet opened before a win cannot overwrite it.
// An unrelated credit change also must not suppress the first-clear payout.
{
 const load=storage(),v=load();
 v.startFaction(3);
 for(v.target=0;v.target<3;v.target++)v.finish();
 const other=load(),wallet=load();
 other.target=v.target;
 wallet.earn(400);
 assert.equal(v.finish(),true);
 assert.equal(other.finish(),false);
 assert.equal(load().packs,1);
 assert.equal(load().credits,400);
 assert(wallet.openPack());
 assert.equal(v.openPack(),undefined);
 assert.equal(load().packs,0);
}

// Shop authorization, prices, duplicate protection and skin persistence.
{
 const load=storage(),m=load(),stale=load();
 for(const amount of [500,10000])assert.equal(m.earn(amount),0);
 m.startFaction(4);
 assert.equal(stale.startFaction(2),undefined);
 assert.equal(stale.starter,m.starter);
 for(const amount of [-1,NaN,Infinity,1.5,'10000',Number.MAX_SAFE_INTEGER+1])assert.equal(m.earn(amount),0);
 assert.equal(m.earn(9999),9999);
 assert.equal(m.buyRandom(),undefined);
 assert.equal(m.buySkin('fei','dawn'),false);
 assert.equal(m.buySkin(m.starter,'bogus'),false);
 m.earn(40000);
 assert.equal(m.buyHero('fei'),undefined);
 assert.equal(m.buyHero('x'),undefined);
 m.earn(1);
 assert.equal(m.buyHero('fei').index,3);
 assert.equal(m.credits,0);
 assert.equal(m.buySkin('fei','dawn'),false);
 assert.equal(stale.earn(100000),100000);
 assert.equal(m.buyHero('fei'),undefined);
 assert.equal(m.buyHero('unknown'),undefined);
 assert.equal(m.buyRandom('x'),undefined);
 assert.equal(m.buyRandom(5),undefined);
 assert.equal(m.buyRandom(-1),undefined);
 assert.equal(m.credits,100000);
 assert.equal(m.buyRandom(4).index,4);
 assert.equal(m.buyRandom(4),undefined);
 assert.equal(m.credits,70000);
 assert(m.buySkin('fei','dawn'));
 assert(!m.buySkin('fei','dawn'));
 assert(!m.equipSkin('fei','dusk'));
 assert.equal(load().skin('fei'),'dawn');
 assert(load().ownsSkin('fei','dawn'));
 assert(m.equipSkin('fei',''));
 assert.equal(load().skin('fei'),'');
 assert(m.buySkin('fei','dusk'));
 assert.equal(load().skin('fei'),'dusk');
 assert(m.equipSkin('fei','dawn'));
 assert.equal(load().credits,58000);
 assert.equal(load().skin('fei'),'dawn');
 assert.equal(m.buyHero('zenith').index,2);
 assert.equal(load().credits,8000);
 m.earn(1e6);
 for(const id of m.pool)assert.equal(m.buyHero(id).hero.id,id);
 assert.equal(m.collectionSize,m.rosterSize);
 assert.equal(m.buyRandom(),undefined);
 assert.equal(load().credits,1008000-(18-4)*50000);
 m.crew=['x','yang','seer','seer'];
 assert.deepEqual(m.crew,['yang','seer']);
 m.routeIndex=2;
 m.crew=['steve','zenith','fei','lily','nikolaos'];
 assert.deepEqual(m.crew,['steve','zenith','lily']);
}

// Free access includes X without changing ownership and can be started
// before enlistment. Return to a real ship when leaving a borrowed one.
{
 const load=storage();
 let v=load();
 v.toggleFree();
 assert(!v.started&&v.all&&v.unlocked('x')&&!v.xOwned);
 assert(load().unlocked('x')&&!load().xOwned);
 assert(!v.pool.includes('x')&&!VoyageManifest.canDeploy('x'));
 assert.equal(v.startFaction(2),undefined);
 assert.equal(v.earn(10000),0);
 v.toggleFree();
 assert(!load().unlocked('x'));
 assert.equal(load().collectionSize,0);
 v.startFaction(1);
 v.tutorialComplete();
 v.earn(150000);
 for(v.target=0;v.target<4;v.target++)v.finish();
 const saved=structuredClone(v.records);
 v.toggleFree();
 assert(VoyageManifest.free(v.get));
 assert.equal(v.limit,6);
 assert.equal(v.finish(),false);
 assert.equal(v.openPack(),undefined);
 assert.equal(v.redeem('steve'),undefined);
 assert.equal(v.earn(10000),0);
 assert.equal(v.buySkin(v.starter,'dawn'),false);
 assert.equal(v.buyRandom(),undefined);
 assert.equal(v.buyHero('x'),undefined);
 assert.deepEqual(v.owned,v.route.members);
 v.crew=['river','leo','river','pan','tony','zoe'];
 v.persist();
 v=load();
 assert(v.all&&v.unlocked('x')&&!v.xOwned&&!v.xReady);
 assert.deepEqual(v.crew,['river','leo','tony']);
 v.routeIndex=4;v.target=6;
 v.crew=['x','yang','seer'];
 assert.deepEqual(v.crew,['yang','seer']);
 v.toggleFree();
 assert.equal(v.routeIndex,1);
 assert.equal(v.target,4);
 v=load();
 assert.equal(VoyageManifest.free(v.get),false);
 assert(!v.unlocked('x')&&!v.xOwned);
 assert.deepEqual(v.records,saved);
 assert.deepEqual(v.crew,saved[1].crew);
 assert.equal(v.packs,1);
 assert.equal(v.choices,1);
 assert.equal(v.credits,150000);
 assert.equal(v.limit,4);
}

// All-access rolls can preview every non-boss fighter, including heroes
// already owned. They do not alter the career or consume earned rewards.
{
 const load=storage({version:3,records:[{owned:['pan']}],credits:10000,
   packs:1,tutorialDone:true,choices:1});
 const m=load();
 assert.equal(m.previewPack(),undefined);
 m.toggleFree();
 const before=VoyageManifest.read(m.get);
 try{
  for(const [i,id] of deployable.entries()){
   Math.random=()=>(i+.5)/deployable.length;
   const card=m.previewPack();
   assert.equal(card.preview,true);
   assert.equal(card.hero.id,id);
   assert(m.routes[card.index].members.includes(id));
   assert.equal(m.previewPack(null,id).hero.id,id);
  }
  for(const [index,{members}] of m.routes.entries()){
   for(const [j,id] of members.entries()){
    Math.random=()=>(j+.5)/members.length;
    const card=m.previewPack(index);
    assert.equal(card.index,index);
    assert.equal(card.hero.id,id);
   }
  }
 }finally{Math.random=random}
 assert.equal(m.previewPack(1,'pan'),undefined);
 assert.equal(m.previewPack(-1),undefined);
 assert.equal(m.previewPack(null,'x'),undefined);
 assert.equal(m.previewPack(null,'unknown'),undefined);
 assert.deepEqual(VoyageManifest.read(m.get),before);
 assert.equal(m.collectionSize,1);
 assert.equal(m.packs,1);assert.equal(m.choices,1);assert.equal(m.credits,10000);
 m.toggleFree();
 assert.equal(load().previewPack(),undefined);
}

// A complete roster still has a use for boss and tutorial rewards. Prefer
// missing outfits, then grant the outfit price. Never reroll X or pay twice.
{
 const records=storage()().routes.map(r=>({owned:r.members,crew:[r.captain],wins:7}));
 const skins=Object.fromEntries(deployable.map(id=>[id,['dawn','dusk']]));
 skins.fei=['dawn'];skins.steve=['dusk'];
 const data={version:3,records,skins,equipped:{fei:'dawn'},packs:2,
   tutorialDone:true,choices:1,credits:100000,xOwned:true};
 const load=storage(data),m=load(),stale=load();
 assert.equal(m.pool.length,0);
 assert.equal(m.buyRandom(),undefined);
 assert.equal(m.buyRandom(1),undefined);
 assert.equal(m.redeem('x'),undefined);
 assert.equal(m.redeem('unknown'),undefined);
 assert.equal(load().choices,1);
 const chosen=m.redeem('steve');
 assert.equal(chosen.hero.id,'steve');assert.equal(chosen.index,2);
 assert.equal(chosen.bonus,'dawn');
 assert.equal(load().choices,0);assert(load().ownsSkin('steve','dawn'));
 assert.equal(stale.redeem('steve'),undefined);
 const earned=stale.openPack();
 assert.equal(earned.hero.id,'fei');assert.equal(earned.index,3);
 assert.equal(earned.bonus,'dusk');
 assert(load().ownsSkin('fei','dusk'));assert.equal(load().skin('fei'),'dawn');
 assert.equal(load().packs,1);assert.equal(load().credits,100000);
 const last=m.openPack();
 assert.equal(last.bonus,'credits');assert.notEqual(last.hero.id,'x');
 assert.equal(stale.openPack(),undefined);
 assert.equal(load().packs,0);assert.equal(load().credits,106000);
 assert.equal(load().collectionSize,18);assert.deepEqual(load().records,records);
 assert(!load().ownsSkin('x','dawn')&&!load().ownsSkin('x','dusk'));
 // A choice pack honours the selected fighter even if others need outfits.
 const full=storage(data);
 assert.equal(full().redeem('pan').bonus,'credits');
 assert.equal(full().credits,106000);assert.equal(full().choices,0);
 assert.equal(full().packs,2);
}

// V2 migration retains paid draws and wins; a captain with no prior
// victories no longer activates an entire route for free.
for(const all of [false,true]){
 const old={version:2,route:4,all,records:captains.map(id=>({wins:0,owned:[id],crew:[id]})),practiceTeams:[]};
 old.records[0]={wins:3,owned:['pan','sample','sample','bogus'],crew:['sample','lee']};
 old.records[2]={wins:0,owned:['lily','steve'],crew:['lily','steve']};
 old.records[4]={wins:1,owned:['seer','x'],crew:['x']};
 old.practiceTeams[4]=['x','yang','seer'];
 const load=storage(old);
 let v=load();
 assert(v.legacyX&&v.started&&!v.xOwned);
 assert.equal(v.unlocked('x'),all);
 assert.equal(v.starter,'seer');
 assert.equal(v.packs,2);
 assert.equal(v.collectionSize,4);
 assert.deepEqual(v.records[0],{wins:3,owned:['pan','sample'],crew:['sample']});
 assert.deepEqual(v.records[2],{wins:0,owned:['steve'],crew:['steve']});
 assert.deepEqual(v.save,{wins:1,owned:['seer'],crew:['seer']});
 assert.deepEqual(v.practiceTeams[4],['yang','seer']);
 if(v.all)v.toggleFree();
 assert(!v.lit(1)&&!v.lit(3));
 assert.equal(v.startFaction(4),undefined);
 assert.equal(v.openPack().hero.id==='x',false);
 v=load();
 assert.equal(v.packs,1);
 assert.equal(v.started,true);
 assert(v.legacyX&&!v.unlocked('x'));
 assert.equal(v.collectionSize,5);
 assert.deepEqual(v.records.map(r=>r.wins),[3,0,0,0,1]);
}
{
 const old=storage({route:1,records:[{wins:3,crew:['x','sample','pan']},{wins:2,crew:['river','x']},{wins:-1}]})();
 assert.deepEqual(old.records.map(r=>r.crew),[['pan'],['zoe'],[],[],[]]);
 assert.equal(old.packs,5);
 const records=old.routes.map(r=>({wins:7,owned:r.members,crew:[r.captain]}));
 records[4]={wins:7,owned:['seer','x','yang'],crew:['x','yang','seer']};
 const load=storage({version:2,route:4,records});
 const v=load();
 assert.equal(v.packs,0);
 assert.deepEqual(v.pool,[]);
 assert(v.started&&!v.startFaction(4));
 assert(v.xReady&&!v.unlocked('x'));
 assert.equal(v.collectionSize,v.rosterSize);
 assert.equal(load().collectionSize,18);
 assert(!v.crew.includes('x'));
 assert(v.tutorialComplete());
 assert.equal(v.redeem('x'),undefined);
 assert.equal(v.choices,1);
}

// A recruit survives an absent/corrupt starter marker without a bonus draw.
for(const starter of [null,'x','not-a-hero']){
 const load=storage({version:3,starter,route:0,credits:4800,records:[{}, {}, {owned:['steve'],crew:['steve']}]});
 const v=load();
 assert(v.started);assert.equal(v.starter,'steve');
 assert.equal(v.routeIndex,2);assert.equal(v.startFaction(1),undefined);
 assert.equal(v.earn(1),1);assert.equal(load().credits,4801);
 assert.equal(load().collectionSize,1);
}
{
 const v=storage({version:2,route:2,records:captains.map(id=>({owned:[id],crew:[id]}))})();
 assert(v.started);assert.equal(v.starter,captains[2]);assert.equal(v.collectionSize,1);
}
// Only old Arcade first clears convert into packs. Later tutorial victories
// can grant the chosen card once, independent of subsequent language changes.
const arcadeData={cleared:'1',campusCleared:'1'};
const game=()=>new VoyageManifest({cast:I18n.cast,get:(key,def)=>arcadeData[key]??def,put:(key,v)=>arcadeData[key]=v});
const profile=game();
assert.equal(profile.packs,2);
profile.startFaction(3);
profile.openPack();
arcadeData.cleared='6';
assert.equal(game().packs,1);
assert.equal(game().choices,0);
assert(game().tutorialComplete());
I18n.toggle();
assert.equal(game().choices,1);
assert.equal(game().tutorialComplete(),false);
assert.equal(game().packs,1);
I18n.toggle();
console.log('18 starters, 306 random draws, 35 chapters, 10 single-use bosses, credits, X, previews, skin rewards and legacy saves passed');
