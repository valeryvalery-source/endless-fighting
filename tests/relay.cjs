// Every possible winning order in a three-fighter local or CPU relay.
const assert=require('node:assert/strict');
global.window=global;
global.I18n={pick:a=>a};
require('../voyage/relay.js');
require('../roster.js');
require('../combat.js');
for(const hero of endlessCast){
 const d=new Duel(hero.id,hero.id);
 const base=d.fighters[0].maxHp;
 const rate=({nikolaos:135,leo:135,tony:130,lily:130,steve:125,scarlett7:125})[hero.id]||120;
 d.prepareVersus();
 for(const f of d.fighters){
  assert.equal(f.maxHp,Math.round(base*rate/100),hero.id);
  assert.equal(f.hp,f.maxHp);
 }
 assert.equal(new Duel(hero.id,'pan').fighters[0].maxHp,base);
}
const teams=[[0,17,18],[3,5,2]];
assert.throws(()=>new RelayTeams([[0,0,1],teams[1]],true));
let counts=[0,0,0,0,0,0];
for(const cpu of [false,true])for(let path=0;path<32;path++){
 const r=new RelayTeams(teams,cpu);
 assert.deepEqual(r.current,r.leads);
 assert.equal(r.advance(-1),true);
 const lost=[0,0];
 for(let n=0;n<5;n++){
  assert.deepEqual(r.current,teams.map((t,p)=>t[lost[p]]));
  const w=(path>>n)&1,ids=r.current.map(i=>endlessCast[i].id);
  const old=new Duel(...ids).fighters;
  old[w].hp=31+n;old[w].energy=34+n;old[w].stun=29;
  const again=r.advance(w,old);
  lost[1-w]++;
  assert.equal(again,lost[1-w]<3);
  assert.deepEqual(r.slot,lost);
  if(!again){counts[n+1]++;break}
  const next=new Duel(...r.current.map(i=>endlessCast[i].id));
  next.prepareVersus();
  const fighters=next.fighters;
  r.restore(fighters);
  assert.equal(fighters[w].hp,31+n);
  assert.equal(fighters[w].energy,34+n);
  assert.equal(fighters[w].stun,0);
  assert.equal(fighters[1-w].hp,fighters[1-w].maxHp);
 }
 r.reset();
 assert.deepEqual(r.current,teams.map(t=>t[0]));
 assert.deepEqual(r.carry,[null,null]);
}
assert.deepEqual(counts,[0,0,0,16,24,24]);
console.log('64 solo and local relay sequences, persistent HP and meter, draws and rematches OK');
