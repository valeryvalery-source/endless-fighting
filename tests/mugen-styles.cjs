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
assert(!g.styles.awardBoss());
assert.equal(ordinary.baseHp,Math.round(MugenBeasts.list[ordinary.type].hp*36*1.5));
assert(ordinary.maxHp>=ordinary.baseHp*.8&&ordinary.maxHp<=ordinary.baseHp*1.25);
g.damage(g.player,ordinary,10000);
g.damage(g.heroes[2],elite,10000);
assert(!g.styles.pending&&!copy(g).styles.pending);
assert.equal(g.styles.rank,0);
for(let i=0;i<g.node.count-1;i++){
 applyRoom();
 assert(!g.styles.pending,'no talent at intermediate rooms');
}
assert(g.room.boss&&g.room.rival==='zhou');
g.damage(g.player,g.mobs.find(m=>m.boss),100000);
assert(!g.styles.pending,'finish route first');
applyRoom();
assert(g.styles.pending);
assert(!g.selectNode(MugenAtlas.choices(g.chart,g.path)[0]));
g=draft(g);
assert.equal(g.styles.growth,1.02);
assert.equal(g.path.length,1);assert.equal(g.styles.rank,1);
for(let i=1;i<7;i++){
 const node=MugenAtlas.choices(g.chart,g.path).find(n=>n.kind==='battle');
 assert(g.selectNode(node));
 g.completeNode();
 assert(!g.styles.pending,'no award without a real boss kill');
}
const [last]=MugenAtlas.choices(g.chart,g.path);
assert.equal(last.kind,'boss');
assert(g.selectNode(last));assert(g.room.boss);
g.damage(g.player,g.mobs.find(m=>m.boss),100000);
applyRoom();
assert(g.styles.pending);assert.equal(g.state,'upgrade');
g.choose(g.choices[0]);assert.equal(g.state,'upgrade');
g=draft(g);
assert.equal(g.styles.rank,2);assert.equal(g.state,'upgrade');
g.choose(g.choices[0]);
assert.equal(g.stop,'atlas');
g=new MugenRun(ids);
assert(g.selectNode(g.chart[0][0]));
const traits=new Set();
for(const name of ['blade','bow','orbit','gun','fist']){
 const spec=MugenStyles.get({system:name});
 assert.equal(spec.cards.length,19);
 assert.equal(new Set(spec.cards.map(c=>c.id)).size,19);
 for(const c of spec.cards){
   assert(c.desc[0]&&c.desc[1]);traits.add(c.id);
   if(c.family==='signature')assert(c.up?.length===2);
   for(const txt of [...c.desc,...spec.base,...c.up||[]]){
     assert(!/(?:^|[^a-zA-Z])[JKLUQ](?![a-zA-Z])/.test(txt),txt);
   }
 }
}
assert.equal(traits.size,51);
// Every school can roll, upgrade and save Pursuit. A draft on one
// fighter must not grant its auto-approach to the other two.
for(const id of ['pan','jessie','zoe','leo','lee']){
 let run=new MugenRun(['river',id,'tony']);
 run.seed=781;
 assert.equal(run.rushDistance(run.heroes[1]),180);
 for(let seed=1;seed<=120&&(run.heroes[1].talents.pursuit||0)<2;seed++){
   run.node={kind:'battle',event:'battle',count:1,seed,theme:seed%8};
   run.index=0;run.stop='';run.enter();
   run.damage(run.player,run.mobs[0],1e7);
   run.open=true;run.depart();
   assert(run.styles.awardBoss());run.checkpoint();
   const cards=run.styles.offers(1);
   const rush=cards.find(c=>c.id==='pursuit');
   if(!rush){assert(run.styles.choose(1,cards[0].id));continue}
   assert.deepEqual(rush.name,['追身','Pursuit']);
   assert(rush.desc.every(t=>t.includes('+60'))&&rush.up.every(t=>t.includes('+12')));
   run=copy(run);
   assert(run.styles.choose(1,'pursuit'));
   run=copy(run);
   assert(!run.styles.pending&&run.heroes[1].traits.has('pursuit'));
   assert(!run.heroes[0].talents.pursuit&&!run.heroes[2].talents.pursuit);
   assert.equal(run.rushDistance(run.heroes[1]),run.heroes[1].talents.pursuit===1?240:252);
   assert.equal(run.rushDistance(run.player),180);
 }
 assert.equal(run.heroes[1].talents.pursuit,2,id);
 assert.equal(run.heroes[1].extra('pursuit'),1);
}
g.seed=1250;
const observed=new Set(),dealt=new Set();
for(let n=1;n<=500;n++){
 g.node={kind:'battle',event:'battle',count:1,seed:n,theme:n%8};
 g.index=0;g.stop='';g.enter();
 g.damage(g.player,g.mobs[0],1e7);
 g.open=true;g.depart();
 assert(g.styles.awardBoss());assert(g.styles.pending);
 g.checkpoint();
 const cards=g.styles.offers(0),list=cards.map(c=>c.id);
 assert.equal(new Set(list).size,3);
 assert(cards.some(c=>c.family==='signature'||c.id.startsWith('iron')));
 assert(!g.styles.awardBoss());
 observed.add(list.join('/'));list.forEach(id=>dealt.add(id));
 const id=list.includes('opening')?'opening':list[0];
 const before=g.player.talents[id]||0;
 assert(g.styles.choose(0,id));
 assert.equal(g.player.talents[id],before+1);
 assert.equal(g.styles.growth,1+n*.02);
}
assert.equal(dealt.size,19);assert(observed.size>150);
assert(g.player.talents.opening>30);
assert.equal(g.styles.total(0),500);
const restored=copy(g);
assert.deepEqual(restored.player.talents,g.player.talents);
assert.equal(restored.styles.total(0),500);
// Even a group of elites must not pay out.
const mult=new MugenRun(ids);mult.selectNode(mult.chart[0][0]);
mult.spawn(0,125,308,true);mult.spawn(0,135,308,true);
mult.strike(mult.player,130,284,80,60,5000);
assert(!mult.styles.pending&&!copy(mult).styles.pending);
const old=structuredClone(mult.entry);
old.styles={rank:4,queue:2,pending:true,slots:[{id:'river',traits:['ironBreak','ironGuard']}]};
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
 assert.equal(d.weapon(0,'knife').name,'短激光刃');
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
// Primary shots remain damaging, including chained lightning, without
// filling a borrowed gun's owner's meter. Swapping after firing is safe.
for(const id of ['river','pan','jessie','zoe','leo']){
 const g=new MugenRun([id,'sample','lee']),h=g.player;
 g.selectNode(g.chart[0][0]);
 g.mobs=[];g.objects=[];h.energy=0;h.talents.reserve=2;
 const m=g.spawn(0,210,308),b=g.spawn(0,250,308);
 m.hp=1;h.elementHits=2;h.element='volt';h.action={key:'J'};
 g.shoot(h,200,283,10,0,20,{primary:true,kind:'bullet'});
 h.action=null;h.primary=false;g.missiles();
 assert(!m.hp&&b.hp<b.maxHp);assert.equal(h.energy>0,h.system==='gun',id);
 const prev=h.energy;
 g.damage(h,b,10,{});assert(h.energy>prev);
}
for(const kind of ['flight','car','duel']){
 const g=new MugenRun(ids);
 g.node={kind,event:kind,depth:1,theme:0,count:1,seed:12,scenes:[kind==='duel'?'fight':kind]};
 g.enter();g.nextScene();
 if(kind==='duel'){
   g.damage(g.player,g.mobs[0],1e6);g.open=true;g.depart();
 }else{
   g.finishScene(false,0,10);assert(!g.styles.pending);
   g.finishScene(true,400,200);
 }
 assert(!g.styles.pending);g.arrive();
 assert.equal(g.styles.pending,kind!=='duel');
}
console.log('Draft, all 51 talents, Pursuit ranks, infinite growth, three holsters, cycling and two-slot migration passed.');
