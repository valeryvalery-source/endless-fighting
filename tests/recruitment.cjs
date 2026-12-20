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
const deployable=I18n.cast.map(h=>h.id).filter(id=>id!=='x');
const recruitCount=deployable.length-captains.length;
assert.equal(recruitCount,13);
function storage(old){
 let data=JSON.stringify(old);
 const get=(key,def)=>key==='voyage'?data??def:def;
 const put=(key,value)=>{assert.equal(key,'voyage');data=value};
 return ()=>new VoyageManifest({cast:I18n.cast,get,put});
}

function campaign(){
 const v=storage()();
 assert.deepEqual(v.routes.map(r=>r.captain),captains);
 assert.equal(v.cast.length,19);
 assert.equal(v.rosterSize,18);
 assert.equal(v.hero('x').id,'x');
 assert.equal(v.unlocked('x'),false);
 assert.deepEqual(v.routes.flatMap(r=>r.members).sort(),deployable.slice().sort());
 assert.deepEqual(v.routes.find(r=>r.captain==='seer').members,['yang','seer']);
 assert.deepEqual(v.routes.find(r=>r.captain==='leoni').members,['leoni','james','fei']);
 assert.deepEqual(v.routes.find(r=>r.captain==='lily').members,['nikolaos','lily','zenith','steve']);
 assert.equal(v.collectionSize,5);
 assert.equal(v.packs,0);
 assert.equal(v.openPack(),undefined);
 return v.routes.map((route,i)=>{
  v.routeIndex=i;
  assert.deepEqual(v.save,{wins:0,owned:[captains[i]],crew:[captains[i]]});
  assert.equal(v.limit,0);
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

// Probe the same evenly spaced rolls on every route. All possible first
// draws must each land on one distinct fighter regardless of the current ship.
const random=Math.random;
try{
 const missing=deployable.filter(id=>!captains.includes(id));
 for(let route=0;route<captains.length;route++){
  const rolls=missing.map((_,i)=>{
   const load=storage({route,records:[{wins:1}]}),v=load();
   Math.random=()=>(i+.5)/missing.length;
   const {hero,index}=v.openPack();
   const restored=load();
   assert.equal(restored.routeIndex,route);
   assert(restored.routes[index].members.includes(hero.id));
   assert(restored.records[index].crew.includes(hero.id));
   assert(!restored.pool.includes(hero.id));
   assert.equal(restored.packs,0);
   return hero.id;
  });
  assert.deepEqual(rolls,missing);
 }
}finally{Math.random=random}

// Each ship starts a separate run. Newly recruited fighters leave the global pool.
for(let start=0;start<5;start++){
 const load=storage(),seen=new Set(captains);
 let v=load();
 for(let win=0;win<35;win++){
  v.routeIndex=(start+Math.floor(win/7))%5;
  v.target=win%7;
  assert.equal(v.finish(),win<recruitCount);
  assert.equal(v.finish(),false,'a replay gave a pack');
  assert.equal(v.save.wins,v.target+1);
  assert.equal(v.packs,win<recruitCount?1:0);
  v=load();
  if(win>=recruitCount){
   assert.equal(v.openPack(),undefined);
   continue;
  }
  const missing=deployable.filter(id=>!seen.has(id));
  assert.deepEqual(v.pool,missing);
  const {hero,index,joined}=v.openPack();
  assert.equal(v.routes[index].faction,hero.faction);
  assert(!seen.has(hero.id));
  seen.add(hero.id);
  v=load();
  v.target=v.save.wins-1;
  assert.equal(v.finish(),false,'a spent pack was restored by replaying');
  assert(v.records[index].owned.includes(hero.id));
  assert.equal(joined,v.records[index].crew.includes(hero.id));
  assert.equal(v.records[index].crew.length,Math.min(3,v.records[index].owned.length));
  assert.equal(v.packs,0);
  assert.equal(v.collectionSize,seen.size);
 }
 assert.equal(seen.size,v.rosterSize);
 assert(!seen.has('x'));
 assert.deepEqual(v.records.map(r=>r.wins),[7,7,7,7,7]);
 assert.deepEqual(v.pool,[]);
}

// Legacy mixed parties keep stage clears as unopened packs, without importing
// visiting fighters or locked recruits into a ship's permanent roster.
const migrate=storage({route:1,records:[
 {wins:3,crew:['x','sample','pan']},{wins:2,crew:['river','x','x']},
 {wins:-1,crew:['missing']}
]});
let v=migrate();
assert.equal(v.routeIndex,1);
assert.equal(v.packs,5);
assert.deepEqual(v.records.map(r=>r.crew),captains.map(id=>[id]));
assert.deepEqual(v.records.map(r=>r.wins),[3,2,0,0,0]);
const legacyDraw=v.openPack();
v=migrate();
assert(v.records[legacyDraw.index].owned.includes(legacyDraw.hero.id));
assert.equal(v.packs,4);
const full=storage({records:captains.map(()=>({wins:99}))})();
assert.equal(full.packs,recruitCount);
assert(full.records.every(r=>r.wins===7));

// The new slots belong to two separate crews. Existing first clears
// count once, even if the old version already displayed a full collection.
{
 const route=full.routes.findIndex(r=>r.captain==='leoni');
 const records=full.routes.map(r=>{
  const owned=[r.captain,...r.members.filter(id=>id!==r.captain&&full.hero(id).i<16)];
  return {wins:7,owned,crew:owned.slice(0,3)};
 });
 const reload=storage({version:2,route,records});
 const older=reload();
 assert.equal(older.collectionSize,15);
 assert.deepEqual(older.pool,['fei','zenith','steve']);
 assert.equal(older.packs,3);
 assert.deepEqual(older.crew,['leoni','james']);
 older.toggleFree();
 older.crew=['fei','leoni','james'];
 older.persist();
 const practice=reload();
 assert.deepEqual(practice.crew,['fei','leoni','james']);
 practice.toggleFree();
 assert.deepEqual(reload().records,records);
 const recruits=reload().pool.map(()=>reload().openPack());
 assert.deepEqual(recruits.map(r=>r.hero.id).sort(),['fei','steve','zenith']);
 const [first,reserve]=recruits.filter(r=>r.hero.faction==='起义军');
 assert(first.joined&&!reserve.joined);
 const updated=reload();
 assert.deepEqual(updated.crew,['leoni','james','fei']);
 assert.deepEqual(updated.records.map(r=>r.wins),records.map(r=>r.wins));
 updated.routeIndex=reserve.index;
 assert.deepEqual(updated.crew,['lily','nikolaos',first.hero.id]);
 assert(updated.owned.includes(reserve.hero.id));
 assert.equal(updated.collectionSize,18);
 updated.crew=['steve','zenith','fei','lily'];
 updated.persist();
 assert.deepEqual(reload().crew,['steve','zenith','lily']);
 assert.equal(updated.packs,0);
 assert.equal(updated.openPack(),undefined);
}
const mixed=storage({version:2,route:42,records:[
 {wins:1,owned:['x','lee','lee','unknown'],crew:['x','lee','sample','lee']}
]})();
assert.equal(mixed.routeIndex,0);
assert.deepEqual(mixed.save,{wins:1,owned:['pan','lee'],crew:['lee']});
assert.equal(mixed.packs,0);

// X was formerly a random recruit. Preserve that card's history, return
// its spent draw once and sanitize both lineups, even on an all-access save.
for(const all of [false,true]){
 const route=4;
 const old={version:2,route,all,records:[],practiceTeams:[]};
 old.records[route]={wins:1,owned:['seer','x'],crew:['x']};
 old.practiceTeams[route]=['x','yang','seer'];
 const load=storage(old);
 let game=load();
 assert(game.legacyX);
 assert.deepEqual(game.save,{wins:1,owned:['seer'],crew:['seer']});
 assert.deepEqual(game.practiceTeams[route],['yang','seer']);
 assert.equal(game.packs,1);
 assert(!game.unlocked('x'));
 assert(!game.pool.includes('x'));
 assert(!game.owned.includes('x'));
 game.crew=['x'];
 assert.deepEqual(game.crew,['seer']);
 game.pilot=0;
 assert.equal(game.active,'seer');
 game.toggleFree();
 game=load();
 assert(game.legacyX&&!game.unlocked('x'));
 game.crew=['x','yang','seer'];
 assert.deepEqual(game.crew,game.all?['yang','seer']:['seer']);
 if(game.all)game.toggleFree();
 const replacement=game.openPack();
 assert(replacement&&replacement.hero.id!=='x');
 game=load();
 assert(game.legacyX&&game.unlocked(replacement.hero.id));
 assert.equal(game.packs,0);
 assert.equal(game.openPack(),undefined);
 assert.equal(game.save.wins,1);
}
// A formerly full 19-card save has nobody left to draw. Preserve both
// remaining allies in order and keep the album complete after a reload.
{
 const route=4,records=full.routes.map(r=>({wins:7,owned:r.members,crew:[r.captain]}));
 records[route]={wins:7,owned:['seer','x','yang'],crew:['x','yang','seer']};
 const load=storage({version:2,route,records});
 const v=load();
 assert.equal(v.packs,0);
 assert.equal(v.openPack(),undefined);
 assert.deepEqual(v.pool,[]);
 assert.equal(v.collectionSize,v.rosterSize);
 assert.deepEqual(v.crew,['yang','seer']);
 v.persist();
 assert.deepEqual(load().crew,['yang','seer']);
}

// A pending pack, a squad and locked chapters survive free mode, including a
// reload while the switch is on. Only the separate practice lineup can change.
const saved=structuredClone(v.records);
v.target=v.save.wins;
v.toggleFree();
assert(VoyageManifest.free(v.get));
assert.equal(v.limit,6);
assert.equal(v.finish(),false);
assert.equal(v.openPack(),undefined);
assert.deepEqual(v.owned,v.route.members);
v.crew=['river','leo','river','pan','tony','zoe'];
assert.deepEqual(v.crew,['river','leo','tony']);
v.persist();
v=migrate();
assert(v.all);
assert.deepEqual(v.crew,['river','leo','tony']);
v.target=6;
v.toggleFree();
assert.equal(v.target,2);
v=migrate();
assert.equal(VoyageManifest.free(v.get),false);
assert.deepEqual(v.records,saved);
assert.deepEqual(v.crew,saved[1].crew);
assert.equal(v.packs,4);
assert.equal(v.limit,2);
console.log('Five starting captains, '+recruitCount+' recruits, save migration, free mode and 35 bilingual encounters passed');

// A first clear in Arcade contributes to the very same pool. Switching
// language or launching again cannot double-count either kind of clear.
const arcadeData={cleared:'1',campusCleared:'1'};
const arcade=()=>new VoyageManifest({cast:I18n.cast,get:(key,def)=>arcadeData[key]??def,put:(key,v)=>arcadeData[key]=v});
const shared=arcade();
assert.equal(shared.packs,2);
const draw=shared.openPack().hero;
assert(arcade().unlocked(draw.id));
assert.equal(arcade().packs,1);
arcadeData.cleared='2';
assert.equal(arcade().packs,2);
const locked=shared.pool[0];
shared.toggleFree();
assert(arcade().unlocked(locked));
assert.equal(arcade().openPack(),undefined);
arcade().toggleFree();
assert.equal(arcade().unlocked(locked),false);
assert.equal(arcade().packs,2);
