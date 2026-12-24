// Use a generated mystery node, the real Duel contacts and the same input
// packets as a live crew. No network or timers are needed.
const assert=require('node:assert/strict');
global.window=global;
global.I18n={pick:zh=>zh,t:s=>s};
global.Image=class {};
global.sound={unlock(){}};
require('../roster.js');
require('../combat.js');
for(const file of ['route','bestiary','predators','squad','supply','locker','styles','melee','ranged','core','arena','phantom','run','atlas','legends','party','cabinet','view'])
  require('../mugen/'+file+'.js');
const trio=['zoe','scarlett7','river'];
function encounter(count=1,side=0,ids=trio,gear=false){
  const g=new MugenRun(ids);
  g.seed=6;
  g.path=g.chart.slice(0,3).map(row=>row[0].id);
  if(count>1)g.coop={side,names:['One','Two','Three'].slice(0,count)};
  if(gear){g.depot.give(0,'court');assert(g.depot.draw(0,'court'))}
  const node=g.chart[3][3];
  assert.equal(node.kind,'mystery');assert(g.selectNode(node));
  assert.equal(g.stop,'reveal');assert.equal(g.room.rival,'x');
  assert(!g.arena&&g.phantom instanceof MugenPhantom);
  g.step({j:true});assert.equal(g.phantom.age,0);
  g.reveal();g.step({skip:true});assert.equal(g.phantom.age,92);
  return g;
}
function cabinet(g){
  return Object.assign(Object.create(MugenCabinet.prototype),{
    run:g,mode:'game',keys:new Set(),points:new Map(),taps:new Set(),pressed(){},
    clear(){this.keys.clear();this.taps.clear()},root:{classList:{toggle(){}}}
  });
}
function send(party,commands){
  commands.forEach((k,i)=>assert(party.accept(i,['f',party.epoch,MugenParty.encode(k)])));
  return party.step(null);
}
function describe(g){
  const p=g.phantom;
  return [g.t,g.state,g.slot,g.score,g.kills,p.focus?.i,p.winner,p.freeze,p.foe.hp,
    ...p.team.map(q=>q.d.projectiles.map(e=>[e.owner,e.x,e.y,e.age])),
    ...[p.x,...p.team.map(q=>q.f)].map(f=>[f.hp,f.energy,f.x,f.y,f.variant,f.action?.time,f.stun])];
}
for(const n of [1,2,3]){
  const g=encounter(n,0,trio,true),p=g.phantom,held=g.depot.snapshot().kits[0];
  assert.equal(p.field().length,n);
  assert(p.field().every(q=>q.d.fighters[1]===p.x));
  assert.equal(p.x.hp,Math.round(157*[0,1.4,2.25,3.1][n]));
  const painted=[];
  global.FightingStageArt={naturalWidth:1280};
  global.drawFighter=(c,id)=>painted.push(id);
  const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{})});
  MugenView.draw(ctx,g,false,false);
  assert.deepEqual(painted,[...trio.slice(0,n),'x']);
  g.step({j:true},{k:true},{l:true});
  assert.equal(p.team[0].f.variant,'gloveJab');
  if(n>=2)assert(p.team[1].f.charging);
  if(n===3)assert.equal(p.team[2].f.variant,'spiralUpper');
  assert.equal(p.x.clock,1,'one CPU update regardless of pilot count');
  // Force a legal final hit, then confirm a single payout and return.
  p.team[0].f.x=410;p.x.x=443;p.x.hp=1;p.x.stun=70;
  for(let i=0;i<80&&p.winner===null;i++)g.step({j:true});
  assert.equal(p.winner,0);assert(g.open&&g.bossDown);assert.equal(g.kills,1);
  for(let i=0;i<90&&g.state==='run';i++)g.step({skip:true});
  assert.equal(g.state,'transit');assert.equal(g.rooms,1);
  for(let i=0;i<140&&g.state==='transit';i++)g.step({skip:true});
  assert.equal(g.stop,'atlas');assert.equal(g.path.at(-1),'1-3-3');
  assert(!g.phantom&&g.kills===1);
  const after=g.depot.snapshot().kits[0];
  assert.deepEqual(after.slots,held.slots);
  assert.equal(held.armory.held,'court');
  assert.equal(after.armory.held,held.armory.held);
  assert.deepEqual(after.armory.mags,held.armory.mags);
}
{
  const g=encounter(),p=g.phantom,cab=cabinet(g);
  for(const [code,field] of [['KeyE','weapon'],['KeyI','reload'],['KeyH','use'],['KeyQ','dash'],['Tab','tag']]){
    assert(cab.key({code}));const input=cab.sample();
    assert(input[field]);assert.equal(input.tag,field==='tag');
    cab.up(code);
  }
  assert(!cab.key({code:'KeyF'}));
  g.step({tag:true});assert.equal(g.slot,1);
  g.step({j:true});assert(p.team[1].f.action&&!p.team[0].f.action);
  g.step({tag:true});assert.equal(g.slot,1,'respect tag cooldown');
  const resumed=new MugenRun(g.ids,g.entry);
  assert(resumed.phantom&&resumed.phantom.age===0&&!resumed.arena);
  resumed.step({skip:true});assert.equal(resumed.phantom.field()[0].f.id,'zoe');
  const stopped=[];
  cab.net={stop(){stopped.push('net')}};cab.ac={abort(){stopped.push('listeners')}};
  cab.root.replaceChildren=()=>stopped.push('canvas');
  cab.leave();assert.deepEqual(stopped,['net','listeners','canvas']);
}
for(const count of [2,3]){
  const runs=Array.from({length:count},(_,side)=>encounter(count,side));
  const peers=runs.map(g=>new MugenParty({cab:cabinet(g),fail(){assert.fail('invalid frame')}},g.coop));
  const previous=Math.random;
  for(let t=0;t<400;t++){
    const pads=[{right:t<92,j:t%31<16,l:t===144},{k:t%47<23,dash:t===203},{left:t<11,l:t===180,u:t===280}].slice(0,count);
    for(const p of peers)assert(send(p,pads));
    for(const g of runs.slice(1))assert.deepEqual(describe(g),describe(runs[0]));
    assert.equal(Math.random,previous,'never replace RNG outside simulation');
  }
  for(const g of runs)g.phantom.team[0].f.hp=0;
  for(const p of peers)send(p,Array(count).fill({}));
  for(const g of runs){
    assert.equal(g.slot,1);assert.equal(g.phantom.field().length,count-1);
    assert.equal(g.state,'run');
    for(const p of g.phantom.team)p.f.hp=0;
  }
  for(let i=0;i<40&&runs[0].state==='run';i++)for(const p of peers)send(p,Array(count).fill({skip:true}));
  assert(runs.every(g=>g.state==='over'&&!g.kills&&g.phantom.winner===1));
}
{
  const g=new MugenRun(trio);g.seed=6;
  assert(g.selectNode(g.chart[0][0]));g.index=g.room.count-1;g.enter();
  assert(g.arena&&!g.phantom&&g.mobs[0].rival==='zhou');
  const cab=cabinet(g);
  assert.equal(cab.binding('KeyF'),'weapon');assert.equal(cab.binding('KeyE'),'tag');
}
const ids=endlessCast.filter(h=>!h.versusOnly&&h.id!=='x').map(h=>h.id);
for(let i=0;i<ids.length;i+=3){
  const g=encounter(3,1,ids.slice(i,i+3)),p=g.phantom,rand=MugenRoute.random(i+12);
  for(const q of p.team)q.f.energy=100;
  for(let t=0;t<800&&p.winner===null;t++){
    g.step(...p.team.map(({f})=>({
      dir:f.x>p.x.x?-1:1,j:rand()<.19,k:rand()<.12,l:rand()<.06,dash:rand()<.04,
      u:t===68||rand()<.06,weapon:rand()<.02,use:rand()<.03,jump:rand()<.02,drop:rand()<.04
    })));
    assert(p.team.every(({f})=>Number.isFinite(f.x+f.y+f.hp+f.energy)));
  }
  assert(p.x.hp<p.x.maxHp,'real contacts: '+g.ids.join('/'));
}
console.log('Phantom X: mystery trigger, 1/2/3 pilots, all 18 fighters, shared clock, packets, inputs, gear, KOs, route and exit passed.');
