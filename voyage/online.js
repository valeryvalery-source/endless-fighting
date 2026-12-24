// Sessions start only when a player chooses to host or join a PIN room.
(()=>{
'use strict';
// Lockstep peers must run the same combat rules.
const protocol='endless-relay-6';
const uint=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const between=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const keys=['left','right','jump','guard','light','heavy','special','ultimate',
 'parry','switchWeapon','aim','interact','drop','cancelBow','cancelHeavy'];
function encode(pad){
 const bits=keys.reduce((n,key,i)=>pad[key]?n|(1<<i):n,0);
 const angle=Number.isFinite(pad.aimAngle)?Math.min(25,Math.max(-55,Math.round(pad.aimAngle*360/Math.PI)/2)):null;
 return bits+32768*(angle===null?0:111+angle*2);
}
function decode(word){
 const p={};
 for(let i=0;i<keys.length;i++)p[keys[i]]=!!(word&(1<<i));
 p.down=p.guard;
 if(word>=32768)p.aimAngle=((word>>>15)-111)*Math.PI/360;
 return p;
}
// Both peers consume the same pair for every game tick. Delayed inputs
// wait in order, including across super cut-ins, hit stop and relay tags.
class InputStream{
 constructor(side,seed){
  this.side=side;this.seed=seed;this.frame=0;this.sent=0;this.received=0;
  this.inputs=[[],[]];this.checks=new Map();
 }
 local(read,lead=18){
  if(this.sent-this.frame>=lead)return null;
  const word=encode(read());
  this.inputs[this.side].push(word);
  return ['f',this.sent++,word];
 }
 remote(seq,word){
  if(seq!==this.received||this.received-this.frame>=72||!between(word,32768*162))return false;
  this.received++;this.inputs[1-this.side].push(word);return true;
 }
 take(){
  if(Math.min(this.sent,this.received)<=this.frame)return null;
  this.frame++;return this.inputs.map(q=>decode(q.shift()));
 }
 // The shared combat engine rolls for parries, elemental effects and
 // assists. Isolate those rolls from local audio and cosmetic particles.
 run(fn){
  const previous=Math.random;
  Math.random=()=>((this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0)/4294967296);
  try{return fn()}finally{Math.random=previous}
 }
 verify(n,digest,local){
  if(!Number.isInteger(n)||n%120!==0||Math.abs(n-this.frame)>60||
   typeof digest!=='string'||digest.length>230)return false;
  const current=this.checks.get(n);
  if(!current){this.checks.set(n,{local,digest});return true}
  this.checks.delete(n);
  return current.local!==local&&current.digest===digest;
 }
}
class Room{
 constructor(options){
  this.io=options;this.side=options.pin===undefined?0:1;
  this.pin=options.pin;this.teams=[null,null];this.ready=[false,false];
  this.stage=2;this.teams[this.side]=options.line.slice();
  this.state='opening';this.closed=false;
 }
 open(){
  if(this.side&&!/^\d{4}$/.test(this.pin)){this.fail('pin');return}
  this.limit(18000,'signal');
  this.link=new RoomLink(this);
  this.link.start().catch(()=>this.fail('signal'));
 }
 greet(){
  this.send(['hello',protocol,this.teams[this.side].slice()]);
 }
 limit(ms,reason){
  clearTimeout(this.timer);
  this.timer=setTimeout(()=>this.fail(reason),ms);
 }
 send(data){
  if(!this.closed)this.link?.send(data);
 }
 valid(line){
  return Array.isArray(line)&&line.length===3&&new Set(line).size===3&&line.every(i=>between(i,this.io.count));
 }
 accept(data){
  if(!Array.isArray(data)||data.length>5)return false;
  const [type,a,b,c]=data,other=1-this.side;
  if(type==='leave'){this.fail('left');return true}
  if(type==='hello'&&this.state==='connecting'){
   if(typeof a!=='string')return false;
   if(a!==protocol){this.fail('version');return true}
   if(!this.valid(b))return false;
   clearTimeout(this.timer);
   this.state='select';this.teams[other]=b;
   this.lastRx=performance.now();
   this.watch=setInterval(()=>{
    if(performance.now()-this.lastRx>15000)this.fail('lost');
    else this.send(['ping']);
   },2500);
   this.io.changed();return true;
  }
  this.lastRx=performance.now();
  if(type==='ping')return true;
  if(this.state==='select'){
   if(type==='line'&&!this.ready[other]&&this.valid(a)&&between(b,this.io.stages)&&typeof c==='boolean'){
    this.teams[other]=a;this.ready[other]=c;
    if(this.side)this.stage=b;
    this.io.changed();this.tryStart();return true;
   }
   if(type==='start'&&this.side&&this.ready.every(Boolean)&&between(a,4294967296)){
    this.begin(a);return true;
   }
   return false;
  }
  if(this.state!=='playing'&&this.state!=='done')return false;
  if(type==='done'){this.otherDone=true;return true}
  if(this.state==='done')return true;
  if(type==='f'){
   if(!this.stream.remote(a,b))return false;
   this.lastFrame=performance.now();return true;
  }
  if(type==='check'){
   if(!this.stream.verify(a,b,false))this.fail('sync');
   return true;
  }
  return false;
 }
 update(line,stage,ready=false){
  if(this.state!=='select'||this.ready[this.side]||!this.valid(line))return;
  if(!this.side)this.stage=stage;
  this.teams[this.side]=line.slice();this.ready[this.side]=ready;
  this.send(['line',line.slice(),this.stage,ready]);this.tryStart();
 }
 tryStart(){
  if(this.side||!this.ready.every(Boolean)||this.closed)return;
  const seed=uint();this.send(['start',seed]);this.begin(seed);
 }
 begin(seed){
  if(this.closed)return;
  this.state='playing';this.stream=new InputStream(this.side,seed);
  this.lastFrame=performance.now();
  this.io.start(this);
 }
 step(read){
  if(this.closed||this.state!=='playing')return null;
  if(performance.now()-this.lastFrame>15000){this.fail('lost');return null}
  // The HTTP path delivers inputs in batches and may span more than 18 ticks.
  // Bound queued inputs on short routes, with extra headroom for jitter.
  const region=this.link&&!this.link.direct&&this.link.lanes?.best;
  const lead=region?Math.min(32,Math.ceil((region.ms+region.jitter)*.06)+5):
   this.link&&!this.link.direct?32:18;
  const packet=this.stream.local(read,lead);
  if(packet)this.send(packet);
  return this.stream.take();
 }
 check(make){
  const n=this.stream.frame;
  if(this.closed||n%120!==0)return;
  const digest=JSON.stringify([this.stream.seed,...make()]);
  if(!this.stream.verify(n,digest,true)){this.fail('sync');return}
  this.send(['check',n,digest]);
 }
 finish(){
  this.state='done';this.send(['done']);
  // Keep the last inputs available until the slower player also sees the KO.
  clearInterval(this.watch);
  this.watch=setInterval(()=>{
   if(this.otherDone||performance.now()-this.lastFrame>16000)this.close();
  },500);
 }
 fail(reason){
  if(this.closed)return;
  this.close();
  if(this.state!=='done')this.io.error(reason);
 }
 close(){
  if(this.closed)return;
  this.closed=true;clearTimeout(this.timer);clearInterval(this.watch);
  this.link?.close();
 }
}
window.RelayNet={Room,InputStream,encode,decode};
})();
