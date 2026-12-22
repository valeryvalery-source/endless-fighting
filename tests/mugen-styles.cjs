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
const elite=g.mobs.find(m=>m.elite),ordinary=g.mobs.find(m=>!m.elite);
assert(elite&&ordinary);
assert(!g.styles.earn(ordinary));
assert(!g.styles.earn(elite),'a living elite does not issue talents');
assert.equal(ordinary.maxHp,Math.round(MugenBeasts.list[ordinary.type].hp*36*1.5));
g.damage(g.player,ordinary,10000);
assert(!g.styles.pending);
g.damage(g.heroes[2],elite,10000);
assert(g.styles.pending);
assert.equal(g.styles.rank,0);
g=draft(g);
assert.equal(g.styles.rank,1);assert.equal(g.styles.growth,1.02);
// A room replay cannot farm another draft from the same elite, even when
// a summoner changes the serial before its wave arrives.
const replay=g.mobs.find(m=>m.elite);replay.serial+=16;
g.damage(g.player,replay,10000);assert(!g.styles.pending);
for(let i=0;i<5;i++){
 applyRoom();
 assert(!g.styles.pending,'no travel or automatic boss draft');
}
assert.equal(g.path.length,1);assert.equal(g.styles.rank,1);
for(let i=1;i<=3;i++){
 const node=MugenAtlas.choices(g.chart,g.path)[0];
 assert(g.selectNode(node));
 g.completeNode();
 assert(!g.styles.pending,'no waypoint draft');
}
assert.equal(g.styles.rank,1);assert.equal(g.state,'upgrade');
g.choose(g.choices[0]);
assert(g.selectNode(g.chart[0][0]));
const traits=new Set();
for(const name of ['blade','bow','orbit','gun','fist']){
 const spec=MugenStyles.get({system:name});
 assert.equal(spec.cards.length,18);
 assert.equal(new Set(spec.cards.map(c=>c.id)).size,18);
 for(const c of spec.cards){
   assert(c.desc[0]&&c.desc[1]);traits.add(c.id);
   if(c.family==='signature')assert(c.up?.length===2);
   for(const txt of [...c.desc,...spec.base,...c.up||[]]){
     assert(!/(?:^|[^a-zA-Z])[JKLUQ](?![a-zA-Z])/.test(txt),txt);
   }
 }
}
assert.equal(traits.size,50);
const observed=new Set(),dealt=new Set();
for(let n=1;n<=500;n++){
 const m=g.spawn(0,180,308,true);
 g.damage(g.player,m,100000);
 assert(g.styles.pending);
 const cards=g.styles.offers(0),list=cards.map(c=>c.id);
 assert.equal(new Set(list).size,3);
 assert(cards.some(c=>c.family==='signature'||c.id.startsWith('iron')));
 assert(!g.styles.earn(m));
 observed.add(list.join('/'));list.forEach(id=>dealt.add(id));
 const id=list.includes('opening')?'opening':list[0];
 const before=g.player.talents[id]||0;
 assert(g.styles.choose(0,id));
 assert.equal(g.player.talents[id],before+1);
 assert.equal(g.styles.growth,1+(n+1)*.02);
}
assert.equal(dealt.size,18);assert(observed.size>150);
assert(g.player.talents.opening>30);
assert.equal(g.styles.total(0),501);
const restored=copy(g);
assert.deepEqual(restored.player.talents,g.player.talents);
assert.equal(restored.styles.total(0),501);
// A multi-kill still awards each elite once. No extra actions while drafting.
const mult=new MugenRun(ids);mult.selectNode(mult.chart[0][0]);
const victims=[mult.spawn(0,125,308,true),mult.spawn(0,135,308,true)];
mult.strike(mult.player,130,284,80,60,5000);
assert.equal(mult.styles.queue,2);
for(const target of victims)assert(!mult.styles.earn(target));
const saved=copy(mult);
for(let remaining=1;remaining>=0;remaining--){
 assert(saved.styles.choose(1,saved.styles.offers(1)[0].id));
 assert.equal(saved.styles.queue,remaining);
}
assert.equal(saved.styles.total(1),2);
const old=structuredClone(mult.entry);
old.styles={rank:4,pending:true,slots:[{id:'river',traits:['ironBreak','ironGuard']}]};
const migrated=new MugenRun(ids,old);
assert.equal(migrated.styles.total(0),2);
assert.equal(migrated.player.talents.ironBreak,1);
assert(!migrated.styles.pending);
// Explicit flat bonuses are additive at every level.
const fixed=new MugenRun(ids);fixed.selectNode(fixed.chart[0][0]);
const f=fixed.player,b=fixed.mobs[0];b.x=f.x+53;
for(const n of [1,5,100]){
 f.talents.ironRally=n;
 assert.equal(fixed.styles.bonus(f,b,{light:true}),2*n);
}
f.talents.ironRally=0;
f.talents.ironHeal=3;f.guard=true;f.guardAge=1;f.hp=30;f.inv=0;
fixed.hurt(f,5,f.x+f.face*50);
assert.equal(f.hp,42);
f.talents.fieldAid=2;fixed.open=true;fixed.depart();fixed.arrive();
assert.equal(fixed.player.hp,55);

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
console.log('Draft, all 50 talents, infinite growth, three holsters, cycling and two-slot migration passed.');
