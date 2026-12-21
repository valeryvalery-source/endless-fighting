// One discipline per fighter. The draft and its team growth survive room
// checkpoints. Short-lived gauges and live effects end with the current room.
(() => {
'use strict';
const specs=new Map();
class Styles {
 static register(system,spec){specs.set(system,spec)}
 static get(h){return specs.get(h.system)}
 constructor(g,saved={}){
   this.g=g;
   this.rank=Number.isSafeInteger(saved.rank)&&saved.rank>=0?saved.rank:0;
   this.pending=saved.pending===true;
   this.slots=g.ids.map((id,i)=>{
     const a=saved.slots?.[i];
     return new Set(a?.id===id&&Array.isArray(a.traits)?a.traits:[]);
   });
 }
 snapshot(){
   return {rank:this.rank,pending:this.pending,slots:this.slots.map((t,i)=>({id:this.g.ids[i],traits:[...t]}))};
 }
 bind(){
   this.g.heroes.forEach((h,i)=>{
     const spec=Styles.get(h);
     for(const key of this.slots[i])if(!spec?.cards.some(c=>c.id===key))this.slots[i].delete(key);
     h.traits=this.slots[i];h.style={};
     spec?.init?.(this.g,h);
   });
   if(this.pending&&!this.available())this.pending=false;
 }
 get growth(){
   return (100+20*Math.min(this.rank,5)+4*Math.max(0,this.rank-5))/100;
 }
 // The same packet is offered on reload. Tab switches never spend a roll.
 offers(i){
   const h=this.g.heroes[i];
   if(!h||!this.pending)return [];
   const pool=(Styles.get(h)?.cards||[]).filter(c=>!h.traits.has(c.id));
   const rng=MugenRoute.random(this.g.seed^Math.imul(28411,this.rank)^Math.imul(95087,i+1));
   const hand=[];
   while(pool.length&&hand.length<3)hand.push(pool.splice(Math.floor(rng()*pool.length),1)[0]);
   return hand;
 }
 available(){return this.g.heroes.some((_,i)=>this.offers(i).length>0)}
 earn(){
   if(this.pending)return;
   this.rank++;
   this.pending=true;
   if(!this.available())this.pending=false;
 }
 choose(i,id){
   if(!this.pending||!Number.isInteger(i)||!this.offers(i).some(c=>c.id===id))return false;
   this.slots[i].add(id);
   this.pending=false;
   this.g.sfx('chargedRelease');
   this.g.checkpoint();
   return true;
 }
 // Only direct attacks get style effects. Triggered hits, DOT and breakable
 // objects cannot recurse through the same effects or earn free procs.
 on(h,event,...args){
   if(!h?.hp||!h.style)return;
   return Styles.get(h)?.[event]?.(this.g,h,...args);
 }
 prepare(h,opt,x,y){
   if(!opt.environment&&!opt.proc&&!opt.dot)this.on(h,'shot',opt,x,y);
 }
}
window.MugenStyles=Styles;
})();
