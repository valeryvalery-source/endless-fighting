// Chart physics and per-ship saves. Run with node tests/voyage.cjs.
const assert=require('node:assert/strict');
global.window=global;
global.Image=class {};
global.sound={play(){},unlock(){}};
global.document={};
require('../roster.js');
require('../i18n.js');
for(const part of ['orders','witness','embers','log','manifest'])require('../voyage/'+part+'.js');
require('../voyage/pilot.js');

const records=new Map();
function create(){
 const v=new Voyage({
   cast:endlessCast,get:(key,fallback)=>records.get(key)??fallback,
   put:(key,value)=>records.set(key,value),toast(){},reduce:false
 });
 v.feedback=()=>{};
 v.updateUI=()=>{v.inRange=false};
 return v;
}
function size(v,w,h){
 v.canvas={clientWidth:w,clientHeight:h,getBoundingClientRect:()=>({top:0,width:w,height:h,left:0}),setPointerCapture(){}};
 v.ctx={};
 v.$=()=>({getBoundingClientRect:()=>({bottom:h*.22,top:h*.73})});
 v.resetPosition=true;
 v.resize();
}
const account=create();
assert.equal(account.started,false);
assert.deepEqual(account.crew,[]);
assert.equal(account.limit,-1);
for(let i=0;i<5;i++)assert.equal(account.setCourse(i),false);
const starter=account.startFaction(2);
assert.ok(starter&&starter.id!=='x');
assert.equal(account.crew[0],starter.id);
assert.equal(account.setCourse(2),true);
assert.equal(account.adjacentCourse(1),2);
assert.equal(account.setCourse(4),false);
assert.equal(account.routeIndex,2);
account.earn(300000);
account.buyRandom(4);
assert.equal(account.adjacentCourse(1),4);
assert.equal(account.adjacentCourse(-1),4);
account.toggleFree();
assert.equal(account.setCourse(1),true);
assert.equal(account.limit,6);
account.target=6;
assert.equal(account.finish(),false);
account.toggleFree();
assert.equal(account.lit(account.routeIndex),true);
assert.equal(account.lit(1),false);
assert.equal(account.limit,0);
assert.equal(account.target,0);
for(const i of [0,1,3])assert.equal(account.buyRandom(i).index,i);
const flight=create(),visited=new Set();
assert.equal(flight.routes.length,5);
const firstShips=v=>v.routes.slice(0,2).map(({name,ship})=>[name,ship]);
assert.deepEqual(firstShips(flight),[['联合体','东方号'],['艾克努阿思皇朝','帝王引擎']]);
I18n.toggle();
const english=create(),routesEN=english.routes;
assert.deepEqual(firstShips(english),[['Union','Vostok'],['Aknuas Dynasty','Imperial Engine']]);
assert.deepEqual(routesEN.slice(3).map(r=>r.name),['The Brotherhood of Sunlight','Intergalactic Alliance']);
assert.equal(routesEN[3].shortName,'Brotherhood');
assert.deepEqual(routesEN.map(r=>r.members),flight.routes.map(r=>r.members));
I18n.toggle();
assert.deepEqual(firstShips(create()),firstShips(flight));
for(let r=0;r<5;r++){
 assert.equal(flight.setCourse(r),true);
 assert.equal(flight.routeIndex,r);
 assert.equal(flight.target,0);
 const {stops,chapters}=flight.route;
 const crew=flight.crew;
 assert.equal(crew.length,1);
 assert.ok(crew.every(k=>flight.hero(k)&&k!=='x'));
 assert.equal(stops.length,7);
 assert.equal(chapters.length,7);
 for(let i=0;i<7;i++){
  assert.equal(flight.save.wins,i);
  assert.equal(flight.target,i);
  visited.add(flight.at);
  assert.ok(flight.hero(flight.chapter.foe));
  assert.ok(flight.port.terrain>=0&&flight.port.terrain<7);
  if(i<6){
   flight.navigate(i+1);
   assert.equal(flight.target,i,'a locked chapter was selected');
  }
  for(const [width,height] of [[1280,720],[844,390],[390,844],[320,568]]){
   size(flight,width,height);
   const {ship,cx,cy,canvas}=flight;
   flight.point({pointerId:1,isPrimary:true,clientX:(ship.x-cx)*width/canvas.width,
    clientY:(ship.y-cy)*height/canvas.height},true);
   assert.equal(flight.pointer,1,'a hidden port took a drag');
   assert.equal(flight.target,i);
   flight.inRange=flight.bonus=false;
   flight.navigate(i);
   for(let frame=0;frame<300&&!flight.inRange;frame++)flight.fly(1/60);
   assert.ok(flight.inRange&&!flight.auto);
   assert.ok(flight.bonus,'missed crystal on cruise');
  }
  const boss=i===3||i===6,packs=flight.packs;
  assert.equal(flight.isBoss(),boss);
  assert.equal(flight.bossLabel(i).includes('首胜卡包'),boss);
  assert.equal(flight.finish(),boss);
  assert.equal(flight.finish(),false);
  assert.equal(flight.bossLabel(i).includes('已领卡包'),boss);
  const saved=create();
  assert.equal(saved.save.wins,i+1);
  assert.equal(saved.packs,packs+Number(boss));
  flight.advance();
 }
}
assert.equal(visited.size,12);
assert.equal(flight.packs,10);
assert.ok(create().xReady);
assert.equal(records.size,1);
records.set('voyage','{"route":99,"records":[{"wins":-1,"crew":["x","x","unknown"]}]}');
assert.deepEqual(create().save,{wins:0,crew:[],owned:[]});
records.set('voyage','{');
assert.equal(create().routeIndex,0);
console.log('Ship names, flight, drag, recharge, chapter gates and campaign saves passed');
