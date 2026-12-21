// Persistent runs, recovery, tag chains and the tie-break order.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
for(const file of ['route','bestiary','squad','predators','supply','run'])require('../mugen/'+file+'.js');
const ids=['pan','jessie','sample'];
const game=()=>new MugenRun(ids);
const basic=game().record;
const records=[
 {...basic,cleared:1,rooms:7,score:1e6},
 {...basic,cleared:2,rooms:14,score:20,elapsed:99},
 {...basic,cleared:2,rooms:14,score:20,elapsed:91},
 {...basic,cleared:2,rooms:13,score:500},
 {...basic,cleared:2,rooms:14,score:11}
].sort(MugenRun.compare);
assert.deepEqual(records.map(r=>r.score),[20,20,11,500,1e6]);
assert.equal(records[0].elapsed,91);
{
 const g=game();
 const victim=g.mobs[0];
 victim.hp=1000;
 g.damage(g.player,victim,1);
 g.damage(g.heroes[1],victim,1);
 assert.equal(g.score,0);
 g.swap(1);g.damage(g.player,victim,1);
 assert.equal(g.score,100);
 g.tagCD=0;g.swap(2);g.damage(g.player,victim,1);
 assert.equal(g.score,500);
 g.tagCD=0;g.swap(1);g.damage(g.player,victim,1);
 assert.equal(g.score,500);
 g.player.inv=0;g.hurt(g.player,4,victim.x);
 assert.equal(g.relay,0);
}
{
 const g=game(),b=g.heroes[1];
 b.x=g.player.x;b.hp=0;
 g.devices({use:true});
 assert(!b.hp&&b.rescue>0);
 for(let t=0;t<90;t++)g.devices({use:true});
 assert(b.hp>0&&b.hp<b.maxHp);
 let ended;
 g.events.end=r=>ended=r;
 for(const a of g.heroes)a.hp=0;
 g.step({});
 assert.equal(g.state,'over');
 assert.deepEqual(ended,g.record);
}
{
 const g=game();
 g.level=10;g.index=MugenRoute.make(10,0).count-1;g.enter();
 g.score=2000;g.bestCombo=15;g.kills=17;g.slot=2;
 g.heroes[0].hp=0;g.player.energy=91;
 let saved;
 g.events.save=s=>saved=JSON.parse(JSON.stringify(s));
 g.open=true;g.depart();
 for(let t=0;t<130;t++)g.step();
 assert(saved.upgrade&&saved.level===11);
 const resumed=new MugenRun(ids,saved);
 assert.equal(resumed.rank,2);
 assert.equal(resumed.state,'upgrade');
 assert.equal(resumed.heroes[2].energy,91);
 assert(resumed.heroes[0].hp>0);
 assert.deepEqual(resumed.record,g.record);
 assert.deepEqual(resumed.choices,g.choices);
 resumed.choose(resumed.choices[0]);
 resumed.choose(resumed.choices[1]);
 assert.equal(resumed.perks.reduce((s,x)=>s+x),1);
 assert.equal(resumed.state,'run');
}
for(let n=1;n<500;n++){
 const perks=MugenRoute.traits.map(()=>n);
 const offers=MugenRoute.deal(n,perks);
 assert.equal(new Set(offers).size,3);
 assert(offers.every(i=>MugenRoute.traits[i]));
}
{
 const g=game();
 for(let i=0;i<1600;i++)g.step();
 assert(!g.open,'A squad standing at the spawn should not clear the entire map');
}
console.log('Mugen saves, scoring, tag chains, defeat, recovery and deep upgrades passed.');
