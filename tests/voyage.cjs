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
const flight=create(),visited=new Set();
assert.equal(flight.routes.length,5);
const firstShips=v=>v.routes.slice(0,2).map(({name,ship})=>[name,ship]);
assert.deepEqual(firstShips(flight),[['联合体','东方号'],['艾克努阿斯皇朝','帝王引擎']]);
I18n.toggle();
const english=create(),routesEN=english.routes;
assert.deepEqual(firstShips(english),[['Union','Vostok'],['Aknuas Dynasty','Imperial Engine']]);
assert.deepEqual(routesEN.slice(3).map(r=>r.name),['The Brotherhood of Sunlight','Intergalactic Alliance']);
assert.equal(routesEN[3].shortName,'Brotherhood');
assert.deepEqual(routesEN.map(r=>r.members),flight.routes.map(r=>r.members));
I18n.toggle();
assert.deepEqual(firstShips(create()),firstShips(flight));
for(let r=0;r<5;r++){
 flight.setCourse(r);
 assert.equal(flight.target,0);
 const {stops,chapters}=flight.route;
 const crew=flight.crew;
 assert.ok(crew.every(k=>flight.hero(k)));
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
  flight.finish();
  assert.equal(create().save.wins,i+1);
  flight.advance();
 }
}
assert.equal(visited.size,12);
assert.equal(records.size,1);
records.set('voyage','{"route":99,"records":[{"wins":-1,"crew":["x","x","unknown"]}]}');
assert.deepEqual(create().save,{wins:0,crew:['pan'],owned:['pan']});
records.set('voyage','{');
assert.equal(create().routeIndex,0);
console.log('Ship names, flight, drag, recharge, chapter gates and campaign saves passed');
