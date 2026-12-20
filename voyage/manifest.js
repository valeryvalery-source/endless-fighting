// Save one roster for each ship, using IDs instead of translated labels.
// Packs are accounted for by first wins minus distinct recruits, not by retries.
window.VoyageManifest=class VoyageManifest {
 static read(get){
  try{return JSON.parse(get('voyage','{}'))||{}}catch{return {}}
 }
 static free(get){return this.read(get).all===true}
 // Keep X in the cast for the Keeper encounter, dialogue and free fights.
 static canDeploy(id){return id!=='x'}
 constructor(options){
  Object.assign(this,options,VoyageLog());
  const old=VoyageManifest.read(this.get);
  this.roster=this.cast.filter(h=>VoyageManifest.canDeploy(h.id));
  // An archived X card retains its ownership history but no longer spends
  // a draw. Existing first clears can immediately fund a replacement.
  this.legacyX=old.legacyX===true;
  const cleared=parseInt(this.get('cleared','0'),10)||0;
  this.arcade=Math.max(0,Math.min(6,cleared))+(this.get('campusCleared','0')==='1'?1:0);
  this.routeIndex=Number.isInteger(old.route)&&this.routes[old.route]?old.route:0;
  this.all=old.all===true;
  this.records=this.routes.map((r,i)=>{
   r.faction=this.hero(r.captain).faction;
   r.members=this.roster.filter(h=>h.faction===r.faction).map(h=>h.id);
   if(!r.members.includes(r.captain)||r.chapters.length!==r.stops.length||
      r.chapters.some(ch=>!this.hero(ch.foe)||this.hero(ch.foe).faction===r.faction))
    throw new Error('Conflicting opponent on '+r.ship);
   const prev=old.records?.[i];
   if(r.captain==='seer'&&Array.isArray(prev?.owned)&&prev.owned.includes('x'))this.legacyX=true;
   const wins=Number.isInteger(prev?.wins)?Math.max(0,Math.min(r.stops.length,prev.wins)):0;
   // Older releases offered unrestricted mixed squads. Convert their wins
   // to unclaimed packs, with the captain always on duty.
   const owned=[...new Set([r.captain,...r.members.filter(id=>Array.isArray(prev?.owned)&&prev.owned.includes(id))])];
   const crew=this.squad(prev?.crew,owned,r.captain);
   return {wins,owned,crew};
  });
  this.practiceTeams=this.records.map(({crew},i)=>this.squad(old.practiceTeams?.[i]||crew,this.routes[i].members,this.routes[i].captain));
 }
 squad(ids,allowed,first){
  const good=Array.isArray(ids)?[...new Set(ids.filter(id=>VoyageManifest.canDeploy(id)&&allowed.includes(id)))].slice(0,3):[];
  return good.length?good:[first];
 }
 hero(id){return this.cast.find(h=>h.id===id)}
 get route(){return this.routes[this.routeIndex]}
 get save(){return this.records[this.routeIndex]}
 get active(){const crew=this.crew;return crew[this.pilot]||crew[0]}
 get chapter(){return this.route.chapters[this.target]}
 get port(){return this.ports[this.at]}
 get at(){return this.route.stops[this.target]}
 get boss(){return this.at===11}
 get foe(){
  const h=this.hero(this.chapter.foe);
  if(!this.boss&&h.id==='x')return {...h,riverbound:true,name:I18n.pick('X · 守碑者','X · Keeper'),color:'#9dfff4'};
  return this.boss?{...h,escort:true,line:I18n.pick('执行押运指令。','Escort order confirmed.'),name:I18n.pick('押运机','Escort Unit'),color:'#ff6557'}:h;
 }
 get crew(){
  return this.squad(this.all?this.practiceTeams[this.routeIndex]:this.save.crew,this.owned,this.route.captain);
 }
 set crew(ids){
  const checked=this.squad(ids,this.owned,this.route.captain);
  if(this.all)this.practiceTeams[this.routeIndex]=checked;
  else this.save.crew=checked;
 }
 get owned(){return this.all?this.route.members:this.save.owned}
 get limit(){return this.all?this.route.stops.length-1:Math.min(this.route.stops.length-1,this.save.wins)}
 unlocked(id){return this.roster.some(h=>h.id===id)&&(this.all||this.records.some(r=>r.owned.includes(id)))}
 get rosterSize(){return this.roster.length}
 get collectionSize(){return this.records.reduce((s,r)=>s+r.owned.length,0)}
 get packs(){
  const wins=this.records.reduce((s,r)=>s+r.wins,this.arcade);
  return Math.max(0,Math.min(this.rosterSize-this.collectionSize,wins-(this.collectionSize-this.routes.length)));
 }
 get pool(){
  // One entry per unowned fighter, independent of the selected ship.
  return this.roster.filter(h=>!this.unlocked(h.id)).map(h=>h.id);
 }
 openPack(){
  if(this.all||!this.packs)return;
  const pool=this.pool;
  if(!pool.length)return;
  const id=pool[Math.floor(Math.random()*pool.length)];
  const i=this.routes.findIndex(r=>r.members.includes(id)),slot=this.records[i];
  slot.owned.push(id);
  const joined=slot.crew.length<3;
  if(joined)slot.crew.push(id);
  this.persist();
  return {hero:this.hero(id),index:i,joined};
 }
 toggleFree(){
  this.all=!this.all;
  if(this.target>this.limit){this.target=this.limit;this.resetPosition=true;this.bonus=false}
  this.pilot=0;
  this.persist();
 }
 persist(){this.put('voyage',JSON.stringify({version:2,route:this.routeIndex,all:this.all,
  records:this.records,practiceTeams:this.practiceTeams,legacyX:this.legacyX}))}
 finish(){
  if(this.all||this.target!==this.save.wins)return false;
  const pending=this.packs;
  this.save.wins++;
  this.persist();
  return this.packs>pending;
 }
};
