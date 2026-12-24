// The original save keeps campaign progress and the default credit balance.
// Named wallets are local profiles. Only the active ID is tab-scoped.
(() => {
'use strict';
const count=value=>Number.isSafeInteger(value)&&value>0?value:0;
const skins=['dawn','dusk'];
const roll=ids=>ids[Math.floor(Math.random()*ids.length)];
const walletID=id=>typeof id==='string'&&/^[\p{Script=Han}A-Za-z0-9_-]{1,12}$/u.test(id);
let activeID='';
try{
 const saved=sessionStorage.getItem('endless.creditID');
 if(walletID(saved))activeID=saved;
}catch{}
window.VoyageManifest=class VoyageManifest {
 static get creditID(){return activeID}
 static useWallet(id){
  if(id!==''&&!walletID(id))return false;
  activeID=id;
  try{sessionStorage.setItem('endless.creditID',id)}catch{}
  return true;
 }
 static read(get){
  try{return JSON.parse(get('voyage','{}'))||{}}catch{return {}}
 }
 static free(get){return this.read(get).all===true}
 // X is purchasable and Jiahui is free. Neither boards campaign ships.
 static canDeploy(id){return id!=='x'&&id!=='jiahui'}
 constructor(options){
  Object.assign(this,options,VoyageLog());
  this.creditID=activeID;
  this.roster=this.cast.filter(h=>VoyageManifest.canDeploy(h.id));
  for(const r of this.routes){
   r.faction=this.hero(r.captain).faction;
   r.members=this.roster.filter(h=>h.faction===r.faction).map(h=>h.id);
   if(!r.members.includes(r.captain)||r.chapters.length!==r.stops.length||
      r.chapters.some(ch=>!this.hero(ch.foe)||this.hero(ch.foe).faction===r.faction))
    throw new Error('Conflicting opponent on '+r.ship);
  }
  this.restore(VoyageManifest.read(this.get));
 }
 restore(old){
  const legacy=old.version!==3;
  this.revision=count(old.revision);
  this.all=old.all===true;
  this.legacyX=old.legacyX===true;
  this.records=this.routes.map((r,i)=>{
   const prev=old.records?.[i];
   const wins=Math.min(r.stops.length,count(prev?.wins));
   const saved=Array.isArray(prev?.owned)?prev.owned:
    Array.isArray(prev?.crew)&&(!legacy||!wins)?prev.crew:[];
   if(saved.includes('x'))this.legacyX=true;
   const owned=[...new Set(saved.filter(id=>r.members.includes(id)))];
   // V2 granted all five captains for free. Retain every earned card and
   // keep a captain for any campaign already in progress.
   if(legacy){
    const i=owned.indexOf(r.captain);
    if(i>=0)owned.splice(i,1);
    if(wins)owned.unshift(r.captain);
   }
   return {wins,owned,crew:this.squad(prev?.crew,owned)};
  });
  this.practiceTeams=this.records.map(({crew},i)=>this.squad(old.practiceTeams?.[i]||crew,this.routes[i].members,this.routes[i].captain));
  this.routeIndex=Number.isInteger(old.route)&&this.routes[old.route]?old.route:0;
  // An older save may have a complete crew but no original recruit marker.
  // Retain a single existing captain when only V2's free captains survive.
  if(legacy&&!this.collectionSize){
   const captainAt=i=>{
    const entry=old.records?.[i],members=entry?.owned??entry?.crew;
    return Array.isArray(members)&&members.includes(this.routes[i].captain);
   };
   const i=captainAt(this.routeIndex)?this.routeIndex:this.records.findIndex((_,j)=>captainAt(j));
   if(i>=0){
    const id=this.routes[i].captain;
    this.records[i].owned.push(id);this.records[i].crew.push(id);
   }
  }
  this.starter=this.records.some(r=>r.owned.includes(old.starter))?old.starter:
   this.save.crew[0]||this.records.find(r=>r.owned.length)?.crew[0]||'';
  this.ensureRoute();
  if(legacy){
   // Previously every cleared stop (including Arcade) funded a draw.
   // Carry over the remaining balance once. Old X cards cost no draw now.
   const arcade=Math.min(6,Math.max(0,parseInt(this.get('cleared','0'),10)||0))+(this.get('campusCleared','0')==='1'?1:0);
   const paid=this.records.reduce((n,r,i)=>n+r.owned.filter(id=>id!==this.routes[i].captain).length,0);
   const wins=this.records.reduce((n,r)=>n+r.wins,arcade);
   this.packs=Math.max(0,Math.min(this.rosterSize-this.routes.length-paid,wins-paid));
  }else this.packs=count(old.packs);
  this.defaultCredits=count(old.credits);
  this.credits=this.savedCredits=this.creditID?this.walletBalance():this.defaultCredits;
  this.xOwned=!legacy&&old.xOwned===true&&this.xReady;
  this.tutorialDone=!legacy&&old.tutorialDone===true;
  this.choices=this.tutorialDone?Math.min(1,count(old.choices)):0;
  this.skins={};
  this.equipped={};
  for(const {id} of this.cast){
   const valid=skins.filter(key=>Array.isArray(old.skins?.[id])&&old.skins[id].includes(key));
   if(valid.length)this.skins[id]=valid;
   if(valid.includes(old.equipped?.[id]))this.equipped[id]=old.equipped[id];
  }
 }
 // Two tabs finishing the same mission must never overwrite each other's
 // payouts. A named credit award only writes that ID's key.
 walletBalance(){return count(Number(this.get('credits.'+this.creditID,'0')))}
 saveWallet(){
  if(this.creditID&&this.credits!==this.savedCredits){
   this.put('credits.'+this.creditID,String(this.credits));
   this.savedCredits=this.credits;
  }
 }
 // A menu may have paid a reward since the cockpit was opened. Refresh
 // before mutating balances, and never overwrite a newer save with stale UI.
 sync(){
  const latest=VoyageManifest.read(this.get);
  if(count(latest.revision)===this.revision&&(!this.creditID||this.walletBalance()===this.savedCredits))return false;
  const index=this.routeIndex;
  this.restore(latest);
  if(this.lit(index))this.routeIndex=index;
  return true;
 }
 persist(){
  if(this.sync())return false;
  this.put('voyage',JSON.stringify({version:3,revision:++this.revision,
   route:this.routeIndex,starter:this.starter,all:this.all,records:this.records,practiceTeams:this.practiceTeams,
   legacyX:this.legacyX,xOwned:this.xOwned,credits:this.creditID?this.defaultCredits:this.credits,packs:this.packs,choices:this.choices,
   tutorialDone:this.tutorialDone,skins:this.skins,equipped:this.equipped}));
  this.saveWallet();
  return true;
 }
 squad(ids,allowed,first){
  const good=Array.isArray(ids)?[...new Set(ids.filter(id=>VoyageManifest.canDeploy(id)&&allowed.includes(id)))].slice(0,3):[];
  if(good.length||!allowed.length)return good;
  return [allowed.includes(first)?first:allowed[0]];
 }
 hero(id){return this.cast.find(h=>h.id===id)}
 get route(){return this.routes[this.routeIndex]}
 get save(){return this.records[this.routeIndex]}
 get active(){const crew=this.crew;return crew[this.pilot]||crew[0]}
 get chapter(){return this.route.chapters[this.target]}
 get port(){return this.ports[this.at]}
 get at(){return this.route.stops[this.target]}
 get boss(){return this.at===11}
 isBoss(i=this.target){return i===3||i===this.route.stops.length-1}
 get foe(){
  const h=this.hero(this.chapter.foe);
  if(!this.boss&&h.id==='x')return {...h,riverbound:true,name:I18n.pick('X · 守碑者','X · Keeper'),color:'#9dfff4'};
  return this.boss?{...h,escort:true,line:I18n.pick('执行押运指令。','Escort order confirmed.'),name:I18n.pick('押运机','Escort Unit'),color:'#ff6557'}:h;
 }
 get crew(){
  return this.squad(this.all?this.practiceTeams[this.routeIndex]:this.save.crew,this.owned);
 }
 set crew(ids){
  const checked=this.squad(ids,this.owned);
  if(this.all)this.practiceTeams[this.routeIndex]=checked;
  else this.save.crew=checked;
 }
 get owned(){return this.all?this.route.members:this.save.owned}
 get limit(){return !this.lit(this.routeIndex)?-1:this.all?this.route.stops.length-1:Math.min(this.route.stops.length-1,this.save.wins)}
 get rosterSize(){return this.roster.length}
 get collectionSize(){return this.records.reduce((s,r)=>s+r.owned.length,0)}
 get started(){return !!this.starter}
 get xReady(){return this.records.every((r,i)=>r.wins===this.routes[i].stops.length)}
 lit(i){return Number.isInteger(i)&&!!this.records[i]&&(this.all||this.records[i].owned.length>0)}
 ensureRoute(){
  if(this.lit(this.routeIndex))return;
  this.routeIndex=Math.max(0,this.records.findIndex((_,i)=>this.lit(i)));
 }
 unlocked(id){
  if(id==='jiahui')return true;
  if(id==='x')return this.all||this.xOwned;
  return this.roster.some(h=>h.id===id)&&(this.all||this.records.some(r=>r.owned.includes(id)));
 }
 get pool(){return this.roster.filter(h=>!this.unlocked(h.id)).map(h=>h.id)}
 startFaction(index){
  this.sync();
  if(this.all||this.started||!Number.isInteger(index)||!this.routes[index])return;
  const r=this.routes[index],slot=this.records[index];
  const missing=r.members.filter(id=>!slot.owned.includes(id));
  const id=roll(missing.length?missing:r.members);
  this.routeIndex=index;
  this.starter=id;
  if(!slot.owned.includes(id))slot.owned.push(id);
  slot.crew=this.squad([id,...slot.crew],slot.owned);
  this.pilot=0;
  this.persist();
  return this.hero(id);
 }
 toggleFree(){
  this.sync();
  this.all=!this.all;
  const prev=this.routeIndex;
  this.ensureRoute();
  if(prev!==this.routeIndex||this.target>this.limit){
   this.target=Math.max(0,this.limit);this.resetPosition=true;this.bonus=false;
  }
  this.pilot=0;
  this.persist();
 }
 // Explicit test grant, independent of the paused all-access reward loop.
 grantTestCredits(){
  this.sync();
  const amount=99999999;
  if(!Number.isSafeInteger(this.credits+amount))return false;
  return this.#deposit(amount);
 }
 earn(amount){
  this.sync();
  if(this.all||!this.started||!count(amount)||!Number.isSafeInteger(this.credits+amount))return 0;
  return this.#deposit(amount)?amount:0;
 }
 #deposit(amount){
  this.credits+=amount;
  if(!this.creditID)return this.persist();
  this.saveWallet();return true;
 }
 finish(){
  const practice=this.all,route=this.routeIndex;
  this.sync();
  if(practice||this.all||!this.started||route!==this.routeIndex||this.target!==this.save.wins||this.target>this.limit)return false;
  // Sequential chapter unlocks make wins the unique first-clear marker.
  this.save.wins++;
  const award=this.isBoss();
  if(award)this.packs++;
  this.persist();
  return award;
 }
 tutorialComplete(){
  this.sync();
  if(this.all||!this.started||this.tutorialDone)return false;
  this.tutorialDone=true;
  this.choices=1;
  this.persist();
  return true;
 }
 // All random offers exclude duplicates. A restriction is optional: a
 // global pack never weights the player's current faction more heavily.
 // All-access previews cannot draw X, spend packs or affect career saves.
 previewPack(index,id){
  if(!this.all)return;
  const pool=index==null?this.roster.map(h=>h.id):this.routes[index]?.members;
  if(!pool?.length||id&&!pool.includes(id))return;
  const hero=this.hero(id||roll(pool));
  return {hero,index:this.routes.findIndex(r=>r.members.includes(hero.id)),preview:true};
 }
 openPack(){return this.#order('pack')}
 redeem(id){return this.#order('choice',id)}
 buyRandom(index){return this.#order(index==null?'random':'faction',undefined,index)}
 buyHero(id){return this.#order('hero',id)}
 #order(kind,id,index){
  this.sync();
  if(this.all||!this.started||kind==='pack'&&!this.packs||kind==='choice'&&!this.choices)return;
  // Full collection: only previously earned packs can roll an outfit.
  if(this.collectionSize===this.rosterSize&&(kind==='choice'||kind==='pack')){
   const available=this.roster.filter(h=>skins.some(k=>!this.ownsSkin(h.id,k)));
   const hero=kind==='choice'?this.roster.find(h=>h.id===id):roll(available.length?available:this.roster);
   if(!hero)return;
   const skin=roll(skins.filter(k=>!this.ownsSkin(hero.id,k)));
   if(skin)(this.skins[hero.id]??=[]).push(skin);
   else if(Number.isSafeInteger(this.credits+6000))this.credits+=6000;
   else return;
   if(kind==='choice')this.choices--;else this.packs--;
   if(!this.persist())return;
   return {hero,index:this.routes.findIndex(r=>r.members.includes(hero.id)),bonus:skin||'credits'};
  }
  const price={pack:0,choice:0,random:10000,faction:30000,hero:id==='x'?100000:50000}[kind];
  if(this.credits<price)return;
  if(kind==='faction'){
   if(!Number.isInteger(index)||!this.routes[index])return;
   id=roll(this.routes[index].members.filter(k=>!this.unlocked(k)));
  }else if(kind==='random'||kind==='pack')id=roll(this.pool);
  if(!id||this.unlocked(id))return;
  let joined=false;
  if(id==='x'){
   if(kind!=='hero'||!this.xReady)return;
   index=-1;
   this.xOwned=true;
  }else{
   index=this.routes.findIndex(r=>r.members.includes(id));
   if(index<0)return;
   const slot=this.records[index];
   slot.owned.push(id);
   joined=slot.crew.length<3;
   if(joined)slot.crew.push(id);
  }
  this.credits-=price;
  if(kind==='pack')this.packs--;
  if(kind==='choice')this.choices--;
  if(!this.persist())return;
  return {hero:this.hero(id),index,joined};
 }
 ownsSkin(id,key){return !!this.hero(id)&&(key===''||!!this.skins[id]?.includes(key))}
 skin(id){return this.equipped[id]||''}
 buySkin(id,key){
  this.sync();
  if(this.all||!this.started||!this.unlocked(id)||!skins.includes(key)||this.ownsSkin(id,key)||this.credits<6000)return false;
  this.credits-=6000;
  (this.skins[id]??=[]).push(key);
  this.equipped[id]=key;
  return this.persist();
 }
 equipSkin(id,key){
  this.sync();
  if(this.all||!this.started||!this.unlocked(id)||!this.ownsSkin(id,key))return false;
  this.equipped[id]=key;
  return this.persist();
 }
};
})();
