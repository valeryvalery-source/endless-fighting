// Full browser load order. Test the draft across room transitions, including
// a concurrent stage-level squad upgrade, with all five disciplines present.
const assert=require('node:assert/strict');
global.window=global;
require('../roster.js');require('../combat.js');
for(const part of ['route','bestiary','predators','squad','supply','locker','styles','melee','ranged','core','run','atlas'])require('../mugen/'+part+'.js');
const copy=g=>new MugenRun(g.ids,structuredClone(g.entry));
const draft=g=>{
 const before=g.styles.rank;
 const next=copy(g);
 assert(next.styles.pending);
 assert.equal(next.styles.rank,before);
 const options=next.heroes.map((h,i)=>next.styles.offers(i).map(c=>c.id));
 assert.deepEqual(options,g.heroes.map((h,i)=>g.styles.offers(i).map(c=>c.id)));
 const i=options.findIndex(keys=>keys.length);
 assert(!next.styles.choose(i,'made-up'));
 const f=next.t;
 next.step({j:true});
 assert.equal(next.t,f);
 assert(next.styles.choose(i,options[i][0]));
 assert(!next.styles.choose(i,options[i][1]));
 const live=copy(next);
 assert(live.heroes[i].traits.has(options[i][0]));
 assert(!live.styles.pending);
 return live;
};
const ids=['river','leo','tony'];
let g=new MugenRun(ids);
assert.equal(g.styles.rank,0);
assert.equal(g.styles.growth,1);
const applyRoom=()=>{
 if(g.stop)g.finishScene(true,350,890);
 else{g.open=true;g.depart()}
 assert.equal(g.state,'transit');
 g.arrive();
};
assert(g.selectNode(g.chart[0][0]));
for(let i=0;i<5;i++){
 applyRoom();
 assert.equal(g.styles.pending,i===1||i===3);
 if(g.styles.pending)g=draft(g);
}
assert.equal(g.path.length,1);assert.equal(g.styles.rank,2);
for(let i=1;i<=3;i++){
 const node=MugenAtlas.choices(g.chart,g.path)[0];
 assert(g.selectNode(node));
 g.completeNode();
 assert.equal(g.styles.pending,i%2===1);
 if(g.styles.pending)g=draft(g);
}
assert.equal(g.styles.growth,1.8);
assert.equal(g.state,'upgrade');
g.choose(g.choices[0]);
for(let n=5;n<=24;n++){
 const mult=g.styles.growth;
 g.styles.earn();g.checkpoint();
 assert(g.styles.growth>mult);
 assert.equal(g.styles.pending,n<=15);
 if(g.styles.pending)g=draft(g);
}
assert(g.heroes.every(h=>h.traits.size===5));
assert.equal(g.styles.rank,24);
const traits=new Set();
for(const name of ['blade','bow','orbit','gun','fist']){
 const spec=MugenStyles.get({system:name});
 assert.equal(spec.cards.length,5);
 for(const c of spec.cards){assert(c.desc[0]&&c.desc[1]);traits.add(c.id)}
}
assert.equal(traits.size,25);
for(const id of ['river','james','lee']){
 const f=new MugenRun([id,'zoe','leo']),d=f.depot,h=f.player;
 assert.deepEqual(h.slots,['side','knife','empty']);
 assert.equal(d.weapon(0,'side').name,'手套');
 assert.equal(d.weapon(0,'knife').name,'激光短刀');
 assert.equal(d.weapon(1,'side').name,'核心');
 assert(!d.draw(0,'empty')&&!d.move(0,'empty',0));
 assert(d.move(0,'side',2));
 assert.deepEqual(h.slots,['empty','knife','side']);
 assert(MugenGear.next(h));assert.equal(MugenGear.current(h),'knife');
 assert(d.give(0,'tb7'));assert(d.draw(0,'tb7'));
 assert.deepEqual(h.slots,['tb7','knife','side']);
 for(const k of ['knife','side','tb7']){assert(MugenGear.next(h));assert.equal(MugenGear.current(h),k)}
 f.checkpoint();
 assert.deepEqual(copy(f).player.slots,h.slots);
 f.entry.depot.kits[0].slots=['tb7','knife'];
 assert.deepEqual(copy(f).player.slots,['tb7','knife','empty']);
}
console.log('Draft, all 25 keywords, infinite growth, three holsters, cycling and two-slot migration passed.');
