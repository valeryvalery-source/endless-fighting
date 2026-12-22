// World-coordinate hazards, including controls typed by the captain only.
const assert=require('node:assert/strict');
global.window=global;
require('../combat.js');
for(const mod of ['route','bestiary','squad','predators','supply','cabin','run'])
 require('../mugen/'+mod+'.js');
function setup(type='train',kind='cargo'){
 const g=new MugenRun(['pan','jessie','sample']);
 g.node={seed:136,index:0,count:5,theme:0,depth:2,event:'battle',scenes:Array(5).fill('fight'),cabins:{1:type,2:'plane',4:'train'}};
 g.index=1;g.enter();g.stop='';
 const c=g.cabin,p=g.player;
 assert(c instanceof MugenCabin);assert.equal(c.type,type);
 Object.assign(p,{x:274,y:308,ground:true,inv:0,hp:100,energy:25,stamina:51});
 g.objects=[];
 c.deck=[kind];c.start();
 const tick=k=>{g.t++;c.step(k??{})};
 return {g,p,c,tick};
}
{
 const {g,c}=setup();
 assert.equal(MugenRoute.make(1,4,g.node).cabin,null);
 assert.equal(MugenRoute.make(1,0,g.node).cabin,null);
 const copy=new MugenRun(g.ids,g.snapshot());
 assert.equal(copy.cabin.type,'train');
 const order=a=>{
   a.deck=[];
   return Array.from({length:16},()=>{a.start();return a.event.kind});
 };
 copy.cabin.deck=['cargo'];copy.cabin.start();
 const events=order(c);
 assert.deepEqual(events,order(copy.cabin));
 for(let i=0;i<16;i+=4)assert.equal(new Set(events.slice(i,i+4)).size,4);
 for(let i=1;i<16;i++)assert.notEqual(events[i-1],events[i]);
 g.index=3;g.enter();assert(!g.cabin);
}
for(const type of ['plane','train']){
 const {p,c,tick}=setup(type);
 c.event.sign=1;
 for(let i=0;i<c.event.duration-1;i++)tick();
 assert.equal(c.event.phase,'warning');
 assert.equal(p.hp,100);
 for(let i=0;i<70&&c.event;i++)tick();
 assert(!c.event&&p.hp<100);assert.equal(c.feedback.won,false);
}
{
 const {p,c,tick}=setup();
 p.y=228;
 for(let i=0;i<250&&c.event;i++)tick();
 assert.equal(p.hp,100);assert(c.feedback.won);assert.equal(p.energy,37);
}
{
 const {g,p,c,tick}=setup();
 c.event.sign=1;
 p.face=-1;p.guard=true;
 const m=g.mobs[0];Object.assign(m,{hp:100,x:155,y:308});
 for(let i=0;i<250&&c.event;i++)tick();
 assert.equal(p.hp,100);assert(c.feedback.won);
 assert.equal(m.hp,67,'reflected cargo can hit one enemy only once');
}
{
 const {g,p,c,tick}=setup('plane','brace');
 g.heroes[1].guard=true;
 for(let i=0;i<26;i++)tick();
 assert.equal(c.event.done,0);
 for(let i=0;i<22;i++)tick({guard:true});
 tick();assert.equal(c.event.done,0);
 for(let i=0;i<23;i++)tick({guard:true});
 assert(c.feedback.won);assert.equal(p.stamina,75);
}
{
 const {g,c,p,tick}=setup('train','release');
 for(let i=0;i<56;i++)tick({j:true});
 assert.equal(c.event.done,1,'held fire is not a second tap');
 g.swap(1,true);
 tick({jPress:true});
 assert(c.feedback.won);assert.equal(p.energy,25,'bonus follows active player');
 assert.equal(g.player.energy,52);
}
{
 const {g,c,p,tick}=setup('plane','steer');
 const d=c.event.sign;
 tick({dir:-d});assert.equal(c.event.done,0);
 tick({dir:d});assert.equal(c.event.done,1);
 tick({dir:-d});assert(c.feedback.won);
 g.t=c.next;g.open=true;tick();
 assert(!c.event&&p.hp===100);
}
{
 const {g,c,tick,p}=setup('train','release');
 const n=c.event.time;
 g.freeze=1;g.step({jPress:true});assert.equal(c.event.time,n);
 g.step({});assert.equal(c.event.done,1,'hit stop preserves a queued tap');
 for(let i=1;i<n;i++)tick();
 assert.equal(c.feedback.won,false);assert(p.hp<100);
}
console.log('Cabin event bags, in-room lifecycle, object collisions, guard return, captain-only QTE and hit stop passed.');
