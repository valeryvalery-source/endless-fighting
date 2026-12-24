// Mugen runs at the same 60 Hz as Duel. A room entry, not a live physics
// frame, is the persistence boundary. Death and rewards are separate states.
(() => {
'use strict';
const R=MugenRoute,clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),sgn=v=>v<0?-1:1;
const pick=(zh,en)=>window.I18n?.en?en:zh;
const dist=(h,m)=>Math.hypot(h.x-m.x,(h.y-m.y)*1.35,(h.z||0)-(m.z||0));
const gold='#ffe275',cyan='#72ffff',red='#ff765f',mint='#77ff9c';
const dec=(a,k)=>{if(a[k]>0)a[k]--};
class Run {
 constructor(ids,save,events={}){
   this.events=events;
   // A seconded Union scholar fills the third alien berth in pre-chart saves.
   this.ids=ids.map(id=>id==='x'?'jessie':id);
   this.seed=save?.seed??Math.floor(Math.random()*0x100000000);
   this.path=save?.path?.slice()||[];
   this.routeLength=save?.routeLength===4||(!save?.routeLength&&(this.path.length||save?.node))?4:8;
   this.node=save?.node?structuredClone(save.node):null;
   this.depot=new MugenDepot(this,save?.depot);
   this.locker=window.MugenLocker?new MugenLocker(this,save?.locker):null;
   this.styles=window.MugenStyles?new MugenStyles(this,save?.styles):null;
   this.perks=save?.perks.slice()||R.traits.map(()=>0);
   this.t=0;this.freeze=0;this.shake=0;this.lastSound={};
   this.slot=save?.slot??0;
   this.level=save?.level||1;this.index=save?.index||0;
   this.score=save?.score||0;this.kills=save?.kills||0;
   this.rooms=save?.rooms||0;this.bestCombo=save?.combo||0;
   this.elapsed=save?.elapsed||0;this.state='run';
   this.risk=save?.risk===1?1:0;
   this.stop=save?.path?save.stop:window.MugenAtlas?'atlas':'';
   if(this.stop==='atlas')this.index=0;
   this.enter(save?.party,true);
   if(this.depot.ticket)this.depot.finish(0);
   if(this.depot.gift||this.depot.receipt)this.stop='arcade';
   else if(this.stop==='arcade'&&this.node&&this.depot.used[this.node.game]===this.level)this.leaveStop();
   if(save?.upgrade){this.reward();this.entry.upgrade=true}
 }
 static compare(a,b){
   return b.cleared-a.cleared||b.rooms-a.rooms||b.score-a.score||a.elapsed-b.elapsed;
 }
 // The shared lead drives AI formations. The local slot is for rendering,
 // controls and payouts. It must never influence combat or the random stream.
 get player(){return this.heroes[this.slot]}
 get localSlot(){return this.coop?.side??this.slot}
 get localPlayer(){return this.heroes[this.localSlot]}
 get viewer(){return this.localPlayer.hp?this.localPlayer:this.player}
 get viewCam(){return this.viewer.cam??this.cam}
 get prompt(){return this.prompts[this.localSlot]}
 controlled(h){return this.coop?!!this.coop.names[h.kit]:h===this.player}
 livingSlot(){return this.heroes.findIndex(h=>h.hp&&(!this.coop||this.controlled(h)))}
 get record(){
   return {cleared:this.level-1,rooms:this.rooms,index:this.index,score:this.score,kills:this.kills,
    combo:this.bestCombo,elapsed:this.elapsed,ids:this.ids.slice()};
 }
 party(){return this.heroes.map(({hp,energy,cd,primary,ammo,knife})=>({hp,energy,cd,primary,ammo,knife}))}
 snapshot(){
   return {...this.record,seed:this.seed,routeLength:this.routeLength,path:this.path.slice(),node:this.node?structuredClone(this.node):null,
     styles:this.styles?.snapshot(),locker:this.locker?.snapshot(),slot:this.slot,level:this.level,party:this.party(),perks:this.perks.slice(),depot:this.depot.snapshot(),stop:this.stop,risk:this.risk,upgrade:this.state==='upgrade'};
 }
 checkpoint(){this.entry=this.snapshot();this.events.save?.(this.entry)}
 // Purchases are permanent within a run but never checkpoint mid-fight
 // kills or score. The room receipt set prevents double-paying on reload.
 bankKit(){
   this.entry.depot=this.depot.snapshot();
   this.entry.locker=this.locker?.snapshot();
   this.events.save?.(this.entry);
 }
 enter(party,restoring=false){
   if(!restoring)this.depot.paid.clear();
   this.arena=null;this.phantom=null;this.queued=null;this.serial=0;this.bossDown=false;this.itemEffects=[];
   const room=this.room=R.make(this.level,this.index,this.node);
   this.intel=room.scene==='fight'?R.intel(this.level,this.node,this.seed):null;
   this.rank=room.rank;
   // Continuous within a crossing. No difficulty reset on the page boundary.
   const depth=this.node?.depth??this.path.length;
   const progress=this.pressure=(this.level-1)*8+depth+this.index/room.count;
   this.attackRate=1+Math.min(.8,.03*progress);
   this.threat=1+.04*progress;
   this.buffFactor=Math.max(.5,1-.02*progress);
   this.penalty=1+Math.min(1.5,.035*progress);
   this.heat=Math.min(1,(this.level-1)/12+this.index*.012);
   this.rand=R.random(room.seed+2813);
   this.t=0;this.freeze=this.shake=this.cam=this.wave=this.nextWave=this.tagCD=this.door=0;
   this.approachUntil=0;
   this.chain=this.chainDamage=this.comboTime=this.roomHits=this.roomPoints=this.relay=0;
   this.lastSound={};this.effects=[];this.mobs=[];this.shots=[];
   this.prompts=[];this.open=false;this.banner=null;this.state='run';
   this.heroes=this.ids.map((id,i)=>{
     const h=MugenSquad.make(id),s=party?.[i];
     h.maxHp+=this.perks[3]*20;
     return this.depot.bind(Object.assign(h,{x:i===this.slot?160:i===(this.slot+1)%3?95:43,
       hp:s?clamp(s.hp,0,h.maxHp):h.maxHp,energy:s?s.energy:40,cd:s?s.cd:0,
       stamina:100,rest:0,hyper:0,rollT:null,slideT:null,
       rush:null,rushCD:0,rushMax:120,rushTrail:[],
       jumpCount:0,bufferJump:0,dash:0,dashCD:0,drop:0,coyote:0,pad:0,rescue:0,blink:0,
       inv:30,guardAge:0,stun:0,poison:0,dizzy:0,drift:0,prev:{},wasGround:true,
       ammo:s?.ammo??18,primary:s?.primary??true,knife:s?.knife||false}),i);
   });
   this.objects=room.objects;
   if(!room.boss&&room.scene==='fight'){
     // Preserve the seeded pickup when possible. In short rooms check the
     // full saw sweep, not just the blade's position at the start of a frame.
     const preferred=310+room.seed%172;
     const clear={saw:135,spikes:76,laser:61,vent:67,pad:44,barrel:32,belt:89};
     const near=this.objects.filter(o=>o.y===308&&clear[o.kind]);
     let x=preferred;
     for(const margin of [0,20,36]){
       let best=Infinity;
       for(let at=204;at<=room.width-70;at++){
         if(Math.abs(at-preferred)>=best||near.some(o=>Math.abs(at-o.x)<clear[o.kind]-(o.origin?margin:0)))continue;
         best=Math.abs(at-preferred);x=at;
         if(!best)break;
       }
       if(best<Infinity)break;
     }
     this.objects.push({kind:'valor',x,y:308,active:false});
   }
   this.locker?.bind();this.styles?.bind();
   this.cabin=room.cabin&&window.MugenCabin?new MugenCabin(this):null;
   this.charges=[];
   if(room.shift)this.notice(pick(...R.shifts[room.shift]),room.shift<=2?red:mint);
   this.waveIn();
   if(room.boss&&room.scene==='fight'){
     const b=this.mobs[0];
     this.notice(pick(b.zh+'   ·   背包强化',b.en+'   ·   Backpack upgrades'),gold);
     this.banner.life=138;
     if(room.rival==='x'&&window.MugenPhantom)this.phantom=new MugenPhantom(this);
     else if(window.MugenArena)this.arena=new MugenArena(this);
   }
   this.entry=this.snapshot();
 }
 waveIn(){
   const wave=this.room.waves[this.wave++],normal=!this.room.boss&&this.room.scene==='fight';
   const rand=R.random(this.room.seed^Math.imul(1777,this.wave));
   const squad=wave.map(a=>this.spawn(a.type,a.x,a.y,a.elite));
   if(normal){
     // Only the field squad gets an approach window. Do not freeze movement,
     // grant extra i-frames or change the clocks of bosses and their summons.
     this.approachUntil=this.t+(this.wave===1?48:24);
     for(const m of squad)m.openingAt=this.approachUntil;
     const count=wave.length>4&&rand()<.58?2:1;
     const arms=['rifle','shotgun','cannon'];
     for(let k=0;k<count&&squad.length;k++){
       const pick=Math.floor(rand()*squad.length);
       const m=squad.splice(pick,1)[0];
       m.weapon=arms.splice(Math.floor(rand()*arms.length),1)[0];
     }
   }
   if(this.wave>1){
     this.notice(pick('增援抵达','Reinforcements'),red);
     this.sfx('round');
   }
 }
 spawn(type,x,y,elite=false){
   const boss=type>=32,def=boss&&this.room.rival?MugenBeasts.rival(this.room.rival):MugenBeasts.list[type];
   const scale=1+Math.min(1.2,(this.level-1)*.069)+Math.sqrt(this.rank-1)*.42+Math.max(0,this.rank-2)*.26;
   const ordinary=!boss&&!this.room.boss&&this.room.scene==='fight';
   const hp=Math.round(def.hp*scale*(boss?3*(this.room.major?665:448):elite?95:36)*(ordinary?1.5:1));
   const maxPoise=boss?156+this.rank*8:elite?70:34;
   const m={...def,maxPoise,poise:maxPoise,poiseWait:0,serial:++this.serial,type,boss,x,y,elite,face:-1,hp,maxHp:hp,vx:0,vy:0,age:0,freeze:0,
     tell:0,swing:0,flash:0,stun:0,burn:0,awake:this.wave>1,shield:0};
   if(!boss&&this.node&&ordinary)MugenBeasts.adapt?.(m,this.room,this.wave);
   this.mobs.push(m);
   if(this.t>0)this.ring(m.x,m.y-24,red,40);
   return m;
 }
 ground(x,y){
   if(this.arena)return 308;
   let floor=308;
   for(const p of this.room.platforms)
     if(p.y>=y-.001&&p.y<floor&&x>=p.x-5&&x<=p.x+p.w+5)floor=p.y;
   return floor;
 }
 nearest(h){
   let best=null,dd=Infinity;
   for(const m of this.mobs)if(m.hp>0&&m.awake){
     const x=dist(m,h);if(x<dd){dd=x;best=m}
   }
   return best;
 }
 sfx(key,source){
   if(this.lastSound[key]>this.t-4)return;
   this.lastSound[key]=this.t;
   this.events.sfx?.(key,source);
 }
 notice(text,color=gold){this.banner={text,color,life:78}}
 fx(kind,x,y,color,life,extra={}){
   this.effects.push({kind,x,y,z:extra.z??this.arena?.lane(x),color,life,total:life,vx:0,vy:0,...extra});
 }
 ring(x,y,color,r,z=this.arena?.lane(x)){this.fx('ring',x,y,color,17,{r,z})}
 label(x,y,text,color=gold,z=this.arena?.lane(x),damage){this.fx('label',x,y,color,43,{vy:-.54,text:String(text),z,damage})}
 burst(x,y,color,n=10,z=this.arena?.lane(x)){
   for(let i=0;i<Math.min(n,22);i++){
     const a=this.rand()*Math.PI*2,s=1+this.rand()*4;
     this.fx('spark',x,y,i%4?color:'#fffdea',9+Math.floor(this.rand()*11),{vx:s*Math.cos(a),vy:s*Math.sin(a)-1.4,z});
   }
 }
 gain(h,n){if(this.noMeter)return;h.energy=Math.min(100,h.energy+n*(1+.25*this.perks[1]))}
 heal(h,n){
   if(h.hp<=0)return;
   n=Math.min(h.maxHp-h.hp,Math.ceil(n));
   if(n>0){h.hp+=n;this.label(h.x,h.y-59,'+'+n,mint,h.z);this.ring(h.x,h.y-24,mint,26,h.z)}
 }
 swap(i,forced=false){
   const h=this.heroes[i];
   if(!h||h.hp<=0||i===this.slot||(!forced&&this.tagCD))return;
   if(this.coop){
     // A KO reassigns the formation lead without interrupting another
     // pilot's action, changing their input history, or granting immunity.
     if(forced&&this.controlled(h))this.slot=i;
     return;
   }
   if(!forced&&(this.player.stun||this.player.dash||this.player.rush))return;
   this.player.guard=false;this.slot=i;
   this.tagCD=forced?0:42;
   if(!forced&&this.room.shift===4)h.cd=0;
   if(!forced&&h.book.relay&&!(h.reloadAt>this.t)){
     MugenGear.relay(h,2*h.book.relay);h.reloadAt=this.t+360;
   }
   h.inv=Math.max(h.inv,20);
   h.stun=h.dash=0;h.rush=h.rollT=h.slideT=null;h.prev={};
   this.ring(h.x,h.y-28,cyan,56);this.sfx('switch');this.sfx('blink');
   if(!forced&&h.talents){
     h.style.draw=!!h.talents.bladeDraw;
     if(h.talents.relayArc){
       this.ring(h.x,h.y-26,cyan,102);
       this.strike(h,h.x,h.y-26,204,108,8*h.talents.relayArc,{proc:true,super:true,color:cyan});
     }
   }
   if(!forced&&this.perks[7]){
     this.ring(h.x,h.y-25,gold,93);this.strike(h,h.x,h.y-25,178,115,11*this.perks[7],{color:gold,stun:7,push:3});
   }
   this.events.swap?.(h);
 }
 spend(h,n){
   if(h.stamina<n){
     if(this.controlled(h)&&!(h.tired>0)){
       this.label(h.x,h.y-73,pick('耐力不足','EXHAUSTED'),gold);
       h.tired=38;
     }
     return false;
   }
   h.stamina-=n;h.rest=31;return true;
 }
 get quickStep(){return MugenGear.current(this.localPlayer)==='knife'&&this.localPlayer.meleeId==='knife'}
 hurt(h,damage,sourceX,opt={}){
   if(h.hp<=0||h.inv||h.invincible||this.open)return false;
   if(h.grimoire&&opt.attacker&&!opt.dot&&!opt.environment){
     const page=h.grimoire;
     page.flash=10;
     this.ring(h.x,h.y-33,'#ffc16b',37,h.z);this.sfx('block');
     // A defensive L has no direct hit. Link the first successful block
     // to its own siphon token without proccing an unrelated weapon hit.
     if(page.coreCast&&!page.coreCast.used&&opt.attacker.hp){
       MugenStyles.get(h).hit(this,h,opt.attacker,page);
       page.coreCast.used=true;
     }
     return false;
   }
   let blocked=h.guard&&(opt.frontal??((sourceX-h.x)*h.face>=-5));
   if(!blocked&&h.orbitBlade&&MugenSquad.intercept(this,h,sourceX))return false;
   const counter=blocked&&h.guardAge<=9;
   const broken=blocked&&!counter&&!this.spend(h,opt.heavy?39:19);
   if(broken){
     h.stamina=0;h.rest=50;h.guard=blocked=false;
     this.label(h.x,h.y-60,pick('破防','GUARD BREAK'),gold);
   }
   const mult=1.55*this.threat*(this.risk?1.18:1);
   const shield=!blocked&&h.book.shield&&!h.protectedOnce?h.book.shield:0;
   if(shield){h.protectedOnce=true;this.ring(h.x,h.y-26,cyan,44)}
   const direct=Math.round(damage*MugenSquad.hurtScale(this,h,opt.attacker)*(opt.attacker?.attackScale??1)*mult*(1-.3*shield)*(1-(h.load?.defense||0)));
   let loss=blocked?0:Math.max(1,this.controlled(h)?direct:Math.round(direct*.8));
   if(loss&&h.ward){
     const absorbed=Math.min(h.ward,loss);
     loss-=absorbed;h.ward-=absorbed;
     this.ring(h.x,h.y-29,cyan,38,h.z);
     if(!loss){h.inv=16;this.sfx('block');return false}
   }
   if(!blocked&&this.styles){
     loss=this.styles.on(h,'hurt',loss,opt)??loss;
     if(loss<=0){h.inv=16;return false}
   }
   h.hp=Math.max(0,h.hp-loss);
   h.inv=blocked?8:27;
   if(this.arena&&this.controlled(h))this.arena.defend(h,blocked,counter,broken,!!opt.heavy);
   if(blocked){
     this.burst(h.x+15*h.face,h.y-36,cyan);this.sfx(counter?'parry':'block');
     if(counter){
       this.label(h.x,h.y-57,pick('弹反','PARRY'),cyan);
       h.stamina=Math.min(100,h.stamina+18);h.rest=0;
       this.gain(h,14);this.ring(h.x,h.y-32,cyan,68);
       if(h.talents?.ironHeal)this.heal(h,4*h.talents.ironHeal);
       this.strike(h,h.x,h.y-26,134,78,14+6*(h.talents?.rebound||0),{stun:35,push:4,color:cyan,poiseDamage:58,parry:true});
     }
     return false;
   }
   const poise=h.hyper?0:1-(h.load?.poise||0);
   h.stun=Math.ceil((broken?38:opt.stun??10)*poise);
   if(h.stun||!h.hp){h.dash=0;h.rush=h.slideT=h.rollT=null}
   const enemy=opt.attacker;
   if(enemy){
     const toxin=opt.poison||['heal','summon','lob'].includes(enemy.style)||[5,7,12,14,15].includes(enemy.type);
     const heavy=opt.dizzy||['leap','dash','pull','nova'].includes(enemy.style)||enemy.boss&&enemy.enraged;
     if(toxin){
       h.poison=Math.round(240*this.penalty);this.label(h.x,h.y-72,pick('中毒','POISON'),'#b2fc63');
     }else if(!h.hyper&&heavy&&(opt.dizzy||this.rand()<Math.min(.65,.34*this.penalty))){
       h.dizzy=h.stun=Math.ceil(42*poise*Math.min(1.5,this.penalty));
       this.label(h.x,h.y-72,pick('眩晕','STUN'),gold);
     }
   }
   h.drift=(opt.push??3)*poise;
   if(this.arena)h.knockYaw=Math.atan2(h.z-(enemy?.z??0),h.x-sourceX);
   else h.drift*=sgn(h.x-sourceX);
   h.blink=9;
   this.label(h.x,h.y-50,'−'+loss,red);this.sfx('hit');
   this.burst(h.x,h.y-30,red,6);
   this.gain(h,loss*.68);
   this.roomHits++;
   if(this.controlled(h)){
     this.chain=this.chainDamage=this.comboTime=this.relay=0;
     this.shake=5;this.freeze=3;
   }
   if(!h.hp){
     h.vx=h.vy=h.drive=0;h.stun=h.inv=h.taunt=h.ward=0;h.signal=null;h.y=this.ground(h.x,h.y);
     h.grimoire=h.well=null;h.barbell=false;
     if(this.coop){
       MugenSquad.reset(h);
       h.reload=h.bufferLife=h.guardAge=h.rescue=0;h.buffer='';
       h.swapPending=h.reloadPending=h.guard=false;h.previous={};h.prev={};
       if(this.controlled(h))this.notice(pick('队友倒地 · 靠近按住互动救援','Ally down · Hold Use nearby to revive'),red);
     }
     this.sfx('ko');this.ring(h.x,h.y-33,red,48);
   }
   return true;
 }
 damage(h,m,base,opt={}){
   if(m.hp<=0)return;
   // Resolve the shot by its source even if the shooter swapped weapons.
   // Damage triggered by the same hit (volts, talents) inherits its meter rule.
   const saved=this.noMeter;
   if(h.system!=='gun'&&(opt.primary||opt.channel==='gun'||opt.kind==='bullet'||opt.noMeter))this.noMeter=true;
   try{this.resolveHit(h,m,base,opt)}finally{this.noMeter=saved}
 }
 resolveHit(h,m,base,opt){
   const cpu=!this.controlled(h);
   const guard=!opt.well&&m.shield>0&&(h.x-m.x)*m.face>0;
   const direct=this.styles&&!opt.proc&&!opt.environment&&!opt.dot;
   const wasBroken=m.broken,burning=m.burn;
   const before=m.hp,stylePower=direct?this.styles.on(h,'power',m,opt)??1:1;
   const growth=!opt.environment&&this.styles?this.styles.growth:1;
   const flat=direct?this.styles.bonus(h,m,opt):0;
   const match=R.response(this.intel,h,opt);
   const team=MugenSquad.teamPower(this,h,m,opt);
   const n=Math.max(1,Math.round((base*stylePower*growth+flat)*team*(m.broken&&!opt.dot&&!opt.proc&&!opt.environment?1.35:1)*(opt.environment?1:h.load?.attack??1)*(m.venom?1.25:1)*(opt.boost||1)*(1+match/100)*(guard?.35*(opt.vsShield||1):1)*(cpu?.58*(1+.2*this.perks[6]):1)*(1+.15*this.perks[0])));
   const direction=sgn(m.x-h.x);
   m.hp=Math.max(0,m.hp-n);m.flash=5;m.awake=true;
   const melee=opt.poiseDamage||opt.knife||opt.channel==='blade'&&!opt.kind;
   const impact=opt.poiseDamage||(opt.super?9:melee?12:0);
   const swing=melee&&h.action?.coreHit;
   if(!opt.dot&&impact&&m.hp&&!m.broken&&(!swing||m.lastSwing!==swing)){
     if(swing)m.lastSwing=swing;
     const flank=m.face===direction&&(m.shield||m.tell);
     const bonus=m.exposed?1.3:flank?1.5:1;
     m.poise=Math.max(0,m.poise-Math.round(impact*bonus*(guard?.62:1)));m.poiseWait=90;
     if(!m.poise){
       m.broken=true;m.stun=m.boss?61:36;m.tell=m.swing=m.shield=0;
       m.vx=m.vy=0;this.arena?.cancel(m);
       this.label(m.x,m.y-(m.elite?106:81),pick('破势','STAGGER'),gold);
       this.burst(m.x,m.y-30,gold,16);this.sfx('smash');this.freeze=5;
     }
   }
   if(!m.boss&&!guard&&!opt.dot&&(!m.broken||opt.pull)){
     // A committed windup must be parried or broken. Small hits do not stun-lock.
     const resist=m.tell&&!opt.parry&&!opt.super;
     if(!resist){
       const stun=melee&&opt.poiseDamage&&!opt.parry&&!opt.knife?Math.min(7,opt.stun??5):opt.stun??7;
       m.stun=Math.max(m.stun,Math.round(stun*(m.elite?.5:1)));
       m.vx=(opt.pull?-5.7:opt.push??2.3)*direction;
     }
   }
   if(!opt.dot){
     m.freeze=Math.max(m.freeze,Math.round((opt.freeze||0)*(m.boss?.15:1)));
     if(opt.burn){m.burn=opt.burn;m.burner=h;m.noBurnMeter=this.noMeter}
     if(!opt.super)this.gain(h,Math.min(n*.48,8));
     this.comboTime=96;this.chain++;this.bestCombo=Math.max(this.chain,this.bestCombo);
     this.chainDamage+=before-m.hp;
     // Only heroes actually driven by the player can extend a tag chain.
     if(!cpu&&!(this.relay&(1<<h.kit))){
       const first=!this.relay;
       this.relay|=1<<h.kit;
       if(!first){
         const trio=this.relay===7;
         this.score+=trio?400:100;
         if(trio&&!this.noMeter)for(const ally of this.heroes)if(ally.hp)this.gain(ally,10);
         this.notice(trio&&this.noMeter?pick('三人合击 +400','TRIPLE TAG +400'):trio?pick('三人合击 +400  ·  充能','TRIPLE TAG +400  ·  METER'):
           pick('换人连击 +100','TAG CHAIN +100'),trio?gold:cyan);
         this.sfx(trio?'chargedRelease':'charge');
       }
     }
     this.sfx(guard?'block':n>=20?'smash':'hit');
     if(!cpu){
       this.freeze=Math.max(this.freeze,n>=22?4:1);
       this.shake=Math.max(this.shake,n>=22?5:2);
     }
   }
   if(this.arena)this.arena.impact(h,m,opt,n,guard,!wasBroken&&m.broken);
   const y=m.y-(m.boss?45:24);
   const feedback=cpu||!match?'':match>0?'↑':'↓';
   this.label(m.x+Math.floor(this.rand()*14)-7,y-18,feedback?n+feedback:n,
     feedback?(match>0?gold:'#7accff'):guard?cyan:cpu?'#d5d1ff':n>=20?gold:'#fff',m.z,
     this.arena?{victim:m.serial,amount:n,cpu,feedback}:null);
   this.burst(m.x,y,opt.color||gold,opt.dot?2:7,m.z);
   if(!m.hp){
     this.kills++;
     if(m.boss&&this.room.boss)this.bossDown=true;
     if(h.talents?.reserve)this.gain(h,3*h.talents.reserve);
     if(h.talents?.bladeTithe&&MugenStyles.range(h,m)<=120)this.heal(h,4*h.talents.bladeTithe);
     const cash=(m.boss?75:m.elite?22:6)+2*(h.book.luck||0);
     if(this.depot.credit('k'+m.serial,cash,m.boss?1:0,h.kit))
       this.label(m.x,y-31,'+$'+cash+(m.boss?'  +0.4 ◆':''),gold);
     if(opt.channel==='blade'&&h.book.blood)this.heal(h,3*h.book.blood);
     if(this.room.shift===2&&!m.boss&&this.kills%2===0)
       this.charges.push({x:m.x,y:m.y-18,r:62,life:49,max:49});
     const points=(m.boss?1500:m.elite?360:100)+10*Math.min(20,this.chain);
     this.score+=points;
     this.burst(m.x,y,m.color,20,m.z);this.ring(m.x,y,m.color,m.boss?90:36,m.z);
     this.sfx(m.boss?'finisher':'detonate');
     this.shake=Math.max(this.shake,m.boss?10:3);
     if(m.boss)this.freeze=12;
     if(this.rand()<.18||m.elite)this.objects.push({kind:m.elite?'med':'cell',x:m.x,y:this.ground(m.x,m.y)});
   }
   MugenSquad.contact(this,h,m,opt,Math.min(n,before),burning);
   if(direct)this.styles.on(h,'hit',m,opt,Math.min(n,before));
   if(opt.channel)MugenDepot.hit(this,h,m,opt);
 }
 strike(h,x,y,w,height,damage,opt={}){
   opt=MugenDepot.stamp(h,opt);this.styles?.prepare(h,opt,x,y);
   let hits=0;
   for(const m of this.mobs){
     const r=m.boss?42:25;
     if(m.hp>0&&(this.arena?this.arena.contact(h,m,x,w,r,opt):Math.abs(x-m.x)<=w/2+r*.7)&&Math.abs(y-m.y+r)<=height/2+r){
       this.damage(h,m,damage,opt);hits++;
     }
   }
   for(const o of this.objects){
     if(o.kind==='barrel'&&!o.active&&Math.abs(x-o.x)<w/2+15&&Math.abs(y-o.y+18)<height/2+18)this.explode(o,h);
   }
   return hits;
 }
 explode(o,h){
   o.active=true;
   this.sfx('detonate');this.shake=6;
   this.burst(o.x,o.y-19,'#ff933b',21);this.ring(o.x,o.y-19,gold,110);
   this.strike(h,o.x,o.y-21,217,136,32,{push:6,stun:27,burn:90,environment:true,color:'#ff8334'});
 }
 shoot(h,x,y,vx,vy,damage,opt={}){
   opt=MugenDepot.stamp(h,{...opt,projectile:true});this.styles?.prepare(h,opt,x,y);
   if(this.arena&&h.action)opt.attackKey=h.action.key;
   this.shots.push({h,x,y,vx,vy,damage,kind:opt.kind,life:opt.life??85,r:opt.r??5,color:opt.color||cyan,opt,touched:new Set()});
   this.arena?.aim(this.shots.at(-1));
 }
 enemyShot(m,x,y,vx,vy,damage,opt={}){
   this.shots.push({m,x,y,vx,vy,damage,life:opt.life??142,r:opt.r??5,color:opt.color||red,opt});
 }
 missiles(){
   for(const p of this.shots){
     p.x+=p.vx;if(p.vz)p.z+=p.vz;p.y+=p.vy;p.vy+=p.opt.gravity||0;
     if(--p.life<=0||p.x<0||p.x>this.room.width||p.y>315) {p.life=0;continue}
     if(p.m){
       for(const h of this.heroes){
         if(!h.hp||h.inv||Math.abs(h.x-p.x)>p.r+12||Math.abs(p.y-h.y+31)>p.r+30)continue;
         if(!h.inv&&h.guard&&h.guardAge<=9&&(p.m.x-h.x)*h.face>=0){
           this.shoot(h,p.x,p.y,-p.vx*1.4,-p.vy*1.4,p.damage*3,{color:cyan,r:p.r+1});
         }
         this.hurt(h,p.damage,p.m.x,{...p.opt,attacker:p.m});p.life=0;break;
       }
     }else{
       for(const m of this.mobs){
         const r=m.boss?43:25;
         if(!m.hp||p.touched.has(m)||Math.hypot(m.x-p.x,(m.z||0)-(p.z||0))>p.r+r*.69||Math.abs(m.y-p.y-r)>p.r+r)continue;
         p.touched.add(m);this.damage(p.h,m,p.damage,p.opt);
         if(!p.opt.pierce){p.life=0;break}
       }
       if(p.life)for(const o of this.objects){
         if(o.kind==='barrel'&&!o.active&&Math.abs(o.x-p.x)<=15+p.r&&Math.abs(o.y-18-p.y)<=18+p.r){
           this.explode(o,p.h);p.life=0;break;
         }
       }
     }
   }
   this.shots=this.shots.filter(p=>p.life>0);
 }
 follow(h,i){
   // Each ally selects a task independently. Scouts screen the next pack,
   // while the rear guard favours snipers, medics and the current objective.
   const p=this.player,scout=(i-this.slot+3)%3===1;
   const goal=this.objective;
   const mate=this.heroes.find(a=>!a.hp&&dist(h,a)<395);
   let m=null,best=Infinity,nearby=0;
   for(const enemy of this.mobs){
     if(!enemy.hp||(!enemy.awake&&dist(enemy,p)>455))continue;
     if(Math.abs(enemy.y-h.y)<70&&Math.abs(enemy.x-h.x)<220)nearby++;
     const contested=this.heroes.some(a=>a!==h&&a.hp&&a.focus===enemy.serial);
     const priority=['heal','sniper','summon','gun'].includes(enemy.style);
     const cost=dist(enemy,h)+.22*dist(enemy,p)+(contested?105:0)-(priority&&!scout?197:0);
     if(cost<best){best=cost;m=enemy}
   }
   if(m&&dist(m,p)>550)m=null;
   h.focus=m?.serial;
   const res=mate&&(!m||dist(m,h)>108||dist(h,mate)<39);
   const work=!res&&goal&&!goal.active&&!scout&&(!m||dist(h,m)>165)&&Math.abs(goal.x-p.x)<398;
   const target=res?mate:work?goal:m;
   const gear=MugenGear,id=gear.current(h);
   const armed=gear.usesAmmo(h),usable=gear.usable(h),ranged=armed&&usable;
   const range=!usable?46:h.primary?MugenSquad.arms(h).range:h.rulerMode?MugenSquad.ruler.range:
     h.knife?(MugenGear.blades?.[h.meleeId]||MugenSquad.knife).range:MugenSquad.stats(h.id).range;
   const dx=m?m.x-h.x:0,d=Math.abs(dx),inBattle=m&&!work&&!res;
   // Save the final magazine for elites. Between volleys close with a
   // free weapon, even when the next slot in the cycle holds another gun.
   const tough=m?.boss||m?.elite;
   const free=h.slots.find(k=>k!=='empty'&&!gear.usesAmmo(h,k));
   const plenty=k=>k==='rail'?h.armory.coils>0||h.armory.mags.rail>40:
     h.armory.rounds+h.armory.mags[k]>Math.max(6,gear.capacity(h,k));
   const stocked=armed&&plenty(id);
   const close=armed&&free&&(!usable||d<96||!tough&&!stocked);
   const reach=close?36:Math.max(20,Math.min(range*.52,ranged?175:75));
   let x=target?target.x:p.x+(scout?115:-68)*p.face,y=target?.y??p.y;
   if(inBattle)x=d<=reach?h.x:m.x-sgn(dx)*reach;
   if(Math.abs(p.x-h.x)>650&&!inBattle&&!res){
     h.x=clamp(p.x-(scout?43:83)*p.face,20,this.room.width-20);
     h.y=p.y;h.vy=0;this.ring(h.x,h.y-31,cyan,25);
   }
   const k={dir:Math.abs(x-h.x)>10?sgn(x-h.x):0,jump:y<h.y-50&&Math.abs(x-h.x)<138&&(h.ground||h.jumpCount<2&&h.vy<=1&&h.vy>=-.6),
     drop:y>h.y+56&&h.ground};
   if(res&&dist(h,mate)<44&&!h.stun){
     if((h.aidTime=(h.aidTime||0)+1)>=100){
       mate.hp=Math.ceil(mate.maxHp*.29);mate.inv=88;mate.stun=0;mate.poison=0;
       h.aidTime=0;this.label(mate.x,mate.y-45,pick('救援','RESCUE'),mint);this.sfx('heal');
     }
   }else h.aidTime=0;
   if(work&&h.ground&&Math.abs(h.y-goal.y)<22&&Math.abs(h.x-goal.x)<32&&!h.stun){
     if(goal.kind==='beacon')goal.pulse=Math.min(1,goal.pulse+1/230);
     if(goal.kind==='switch'||goal.pulse===1){
       goal.active=true;this.score+=300;this.sfx('charge');this.depot.credit('switch'+goal.x,22,0,h.kit);
       this.label(h.x,h.y-68,pick('接通','ONLINE'),gold);
     }
   }
   if(!inBattle)return k;
   const line=Math.abs(m.y-h.y)<(range>105?89:55);
   if(!h.busy&&!h.charging&&!h.reload){
     let draw=close?free:null;
     const rangedSide=id==='side'&&(h.system==='bow'||h.system==='orbit');
     if(!draw&&(!usable||(!armed&&!rangedSide&&d>184&&line&&!(h.nextGear>this.t)))){
       draw=h.slots.find(k=>gear.usesAmmo(h,k)&&gear.usable(h,k)&&(tough||!free||plenty(k)));
     }
     if(draw&&draw!==id){
       k.weaponSlot=h.slots.indexOf(draw);h.nextGear=this.t+90;
       return k;
     }
   }
   k.face=sgn(dx);
   const crowd=nearby>=3,burst=tough||crowd&&h.armory.rounds>=12;
   const bulletSuper=MugenSquad.volleyGun(h);
   k.u=h.energy>=100&&line&&d<159&&(bulletSuper?burst:tough||crowd);
   k.arrowShot=tough||h.armory.arrows>2&&(crowd||d>180);
   const canSpecial=h.system==='bow'?k.arrowShot:h.system==='gun'?burst&&!close:true;
   k.l=canSpecial&&d<(h.system==='bow'||h.system==='gun'?224:110)&&line&&!h.cd;
   const cadence=tough?14:stocked?30:45;
   k.j=!close&&d<range+9&&line&&(!armed||h.age-(h.lastSupportShot??-60)>=cadence);
   if(h.charging||(!h.busy&&k.j&&!armed&&h.age%75<10)){
     k.k=h.charge<.62;k.j=false;
   }
   const threat=this.shots.some(a=>a.m&&(h.x-a.x)*a.vx>0&&Math.abs(h.x-a.x)<58&&Math.abs(h.y-30-a.y)<41);
   if((threat||m.tell>0&&m.tell<=8&&d<123)&&!h.busy&&!h.charging&&!h.reload){
     if(h.ground)k.guard=true;
     else if(!h.dashCD)k.dash=true;
   }
   if(h.talents?.pursuit&&line&&d>range+17&&!k.guard&&!k.l&&!k.u&&!k.k&&h.age%20===i)
     k.jPress=true;
   return line&&!k.guard&&!k.dash?MugenSquad.supportAI(this,h,d,k):k;
 }

 canRush(h=this.player){return !!MugenSquad.rushKey(h)}
 rushCost(h=this.player){
   const key=MugenSquad.rushKey(h);
   return key?12+MugenSquad.rushProfile(h,key).cost:0;
 }
 rushDistance(h){
   const rank=h.talents?.pursuit||0;
   return rank?240+12*(rank-1):180;
 }
 // A tap may acquire a single target on this floor. In the arena, use the
 // camera's lock even if an add happens to be nearer on the screen.
 acquireRush(h,k,manual){
   const key=MugenSquad.rushKey(h);
   const warn=(zh,en)=>{
     if(manual&&this.controlled(h))this.label(h.x,h.y-70,pick(zh,en),gold);
   };
   if(!key){warn('需要近战武器','MELEE ONLY');return}
   if(!manual&&key!=='J')return;
   if(h.rushCD||!h.ground||h.charging||h.guard||h.stun||h.dash||h.busy||h.reload||
      h.swapPending||k.weapon||k.weaponSlot!=null||k.reload||k.k||k.l||k.u||this.open)return;
   const plan=MugenSquad.rushProfile(h,key);
   let target=this.arena?.target(h),d=Infinity;
   if(target)d=Math.hypot(target.x-h.x,target.z-h.z);
   else if(!this.arena)for(const m of this.mobs){
     const dx=m.x-h.x;
     if(m.hp<=0||Math.abs(m.y-h.y)>40||dx*(k.dir||0)<0||Math.abs(dx)>=d)continue;
     target=m;d=Math.abs(dx);
   }
   const budget=this.rushDistance(h);
   const stop=Math.max(this.arena?43:31,Math.min(56,Math.round(plan.reach*.67)));
   if(!target||d>budget+stop){warn('距离过远','OUT OF REACH');return}
   if(!manual){
     if(d<=plan.reach+(target.boss?29:17))return;
     if(!this.controlled(h)&&(target.plan||target.tell||target.swing||h.stamina<plan.cost+34))return;
   }
   if(h.stamina<plan.cost+12&&d>stop+3){
     if(manual)warn('耐力不足','EXHAUSTED');
     return;
   }
   h.face=this.arena?k.face:sgn(target.x-h.x);
   h.sprintDir=h.tapDir=h.bufferJump=0;h.sprinting=false;
   h.buffer='';h.action=null;
   // At point blank G just starts the same strike, without taxing movement.
   if(d<=stop+3)return key;
   this.spend(h,12);
   h.rushCD=h.rushMax;
   h.rush={...plan,target,stop,remaining:budget,age:0,dir:h.face,
     weapon:MugenGear.current(h),steel:h.meleeId};
   h.rushColor=h.talents?.pursuit?'#ffda72':plan.color;
   h.rushTrail.length=0;
   this.burst(h.x,h.y-4,h.rushColor,6);this.sfx('blink');
 }
 approach(h,k){
   const r=h.rush,m=r.target;
   if(!m.hp||h.stun||h.dash||!h.ground||Math.abs(m.y-h.y)>46||
      r.weapon!==MugenGear.current(h)||r.steel!==h.meleeId){
     h.rush=null;return;
   }
   const d=this.arena?Math.hypot(m.x-h.x,m.z-h.z):(m.x-h.x)*r.dir;
   const gap=d-r.stop;
   h.face=this.arena?k.face:r.dir;
   if(gap<=1||r.remaining<1){
     h.rush=null;h.vx=0;
     if(d<0||d>r.reach+(m.boss?29:17))return;
     this.burst(h.x,h.y-8,h.rushColor,6);
     return r.key;
   }
   // Weighted launch and deceleration keep the landing inside melee range,
   // even if the target steps toward us. Never follow a retreat indefinitely.
   const speed=(25-r.weight*.8)*(r.age===0?.64:1);
   const step=Math.min(gap,r.remaining,speed,Math.max(7,gap*.65));
   h.vx=step*h.face;r.remaining-=step;r.age++;
   h.rushTrail.push({x:h.x,y:h.y,z:h.z,age:h.age,dir:h.face});
 }
 move(h,k){
   const mine=this.controlled(h);
   h.age++;this.locker?.tick(h);dec(h,'dizzy');
   dec(h,'rest');dec(h,'tired');dec(h,'hyper');dec(h,'rushCD');
   while(h.rushTrail.length&&h.age-h.rushTrail[0].age>=7)h.rushTrail.shift();
   if(h.rush){
     if(k.weapon||k.weaponSlot!=null||k.dash||k.guard||h.stun)h.rush=null;
     else k={...k,jump:false,drop:false};
   }
   if(!h.rest&&!h.dash&&!h.charging&&!h.busy)h.stamina=Math.min(100,h.stamina+(h.guard?.26:1.04));
   if(h.poison>0&&!h.invincible&&(--h.poison)%40===0&&h.hp>1){
     const venom=Math.min(h.hp-1,Math.max(1,Math.round((mine?3:2.4)*(1-(h.load?.defense||0)))));
     h.hp-=venom;this.label(h.x,h.y-45,'−'+venom,'#adfc56');
   }
   for(const key of ['stun','inv','drop','blink','pad','dash','dashCD','bufferJump','coyote'])dec(h,key);
   this.styles?.on(h,'tick',k);
   const dir=k.dir||0;
   // Only two distinct presses in the same direction can latch a sprint.
   if(h.load?.heavy){h.sprintDir=h.tapDir=0}
   else if(mine&&dir&&(k.dirPress||dir!==h.prev.dir)){
     h.sprintDir=h.tapDir===dir&&this.t-h.tapTime<=16?dir:0;
     h.tapDir=h.sprintDir?0:dir;h.tapTime=this.t;
   }
   if(!mine||dir!==h.sprintDir||h.stun||h.guard||k.guard)h.sprintDir=0;
   h.sprinting=!!(h.sprintDir&&!h.dash&&!h.busy&&!h.charging);
   if(!h.busy&&!h.dash&&!h.stun){
     const m=this.nearest(h);
     if(k.face||dir)h.face=k.face||dir;
     else if(m&&Math.abs(m.x-h.x)<250)h.face=sgn(m.x-h.x);
   }
   const tap=b=>k[b]&&!h.prev[b];
   if(h.ground){h.coyote=6;h.jumpCount=0}
   if(tap('jump'))h.bufferJump=7;
   h.guard=!!(k.guard&&h.ground&&!h.stun&&!h.dash&&!h.busy);
   h.guardAge=h.guard?h.guardAge+1:0;
   const steel=MugenGear.current(h)==='knife'?MugenGear.blades?.[h.meleeId]:null;
   const weight=steel?.weight||0;
   if(!h.stun){
     if((tap('drop')||k.guard&&tap('jump'))&&h.ground&&h.y<308){
       h.drop=10;h.y+=3;h.ground=false;h.coyote=h.bufferJump=0;h.guard=false;
     }else if(h.bufferJump&&(h.coyote||h.jumpCount<2)&&!h.dash){
       h.jumpCount=h.coyote?1:2;h.ground=h.guard=false;h.coyote=h.bufferJump=0;
       h.vy=h.jumpCount===1?-10:-9.1;
       if(mine)this.sfx('jump');
       this.burst(h.x,h.y,cyan,4);
     }
     const slide=!!steel&&h.meleeId==='knife';
     if(tap('dash')&&!h.dash&&!h.dashCD&&!h.busy&&this.spend(h,slide?14:23+Math.floor(weight*.6))){
       const burden=Math.floor((h.load?.weight||0)/5+weight*.42);
       h.sliding=slide;h.dash=h.evasion=slide?12:24+burden;
       h.dodgeDir=dir||h.face;h.dodgeSide=k.strafe||0;
       h.dashCD=h.recover=Math.max(h.evasion+4,Math.round((slide?29:44+burden)*(h.system==='fist'?.8:1)*.82**this.perks[4]));
       h.inv=Math.max(h.inv,slide?8:14);h.guard=false;
       this.sfx(slide?'blink':'jump');this.styles?.on(h,'dash');
       if(h.book.shock){
         this.ring(h.x,h.y-33,cyan,90);
         this.strike(h,h.x,h.y-33,180,96,h.book.shock*8,{color:cyan,environment:true});
       }
     }
   }
   // Keep the launch arc shared. Route ledges are spaced for a normal jump.
   const pace=(1-weight*.016)*(h.load?.speed||1)*(MugenGear.usesAmmo(h)&&h.ground?.88:1)*(h.sprinting?1.68:1);
   if(h.sprinting&&h.ground&&this.t%4===0)
     this.fx('spark',h.x-dir*9,h.y-3,h.elementColor,9,{vx:-dir*1.5,vy:-1.25});
   const evade=h.dash?(1-h.dash/h.evasion):0;
   h.rollT=h.dash&&!h.sliding?evade:null;h.slideT=h.dash&&h.sliding?evade:null;
   h.vx=(h.stun||h.guard?0:h.dash?h.dodgeDir*(h.sliding?11*(1-evade*.62):(1+5.7*Math.sin(Math.PI*evade))*(24/h.evasion)):
    dir*pace*(mine?3.45:dist(h,this.player)>160?4.5:3.4)*(h.charging?.6:h.busy?.35:1));
   if(!h.dash&&this.styles)h.vx*=this.styles.on(h,'pace',k)??1;
   const manual=tap('rush'),light=k.jPress||tap('j');
   let strike;
   if(!h.rush&&(manual||light&&h.talents?.pursuit))strike=this.acquireRush(h,k,manual);
   if(h.rush)strike=this.approach(h,k);
   const action=h.action;
   MugenSquad.tick(this,h,h.dash?{weaponSlot:k.weaponSlot}:strike?{...k,rushStrike:strike}:k);
   if(h.action!==action&&h.action?.key==='U'&&h.book.ult)this.heal(h,h.book.ult*5);
   if(h.dash)this.burst(h.x-12*h.face,h.y-23,cyan,2);
   h.x=clamp(h.x+h.vx+h.drift+(h.drive||0)*h.face,18,this.room.width-18);
   h.drift*=.71;
   const floor=this.ground(h.x,h.y+(h.drop?2:0));
   h.vy=h.dash&&h.ground?0:Math.min(13,h.vy+.46);
   h.y+=h.vy;
   if(h.y<122){h.y=122;h.vy=Math.max(0,h.vy)}
   h.ground=h.y>=floor&&h.vy>=0;
   if(h.ground){
     if(!h.wasGround&&h.vy>7){this.burst(h.x,floor,'#adccff',4);if(mine)this.sfx('land')}
     h.vy=0;h.y=floor;
   }
   h.wasGround=h.ground;h.prev={...k};
 }
 device(o,k,h=this.player,first=true){
   if(o.field)return MugenRoute.field(this,o,k,h);
   const dx=h.x-o.x,dy=h.y-o.y;
   const close=Math.abs(dx)<44&&Math.abs(dy)<35&&(!this.arena||Math.abs(o.z-h.z)<37);
   const interact=(zh,en)=>{
     if(!close||o.active)return false;
     this.prompts[h.kit]={text:pick(zh,en),x:o.x,y:o.y-62};
     return k.use&&!h.stun;
   };
   const cycle=(this.t+(o.offset||0))%172;
   switch(o.kind){
    case 'switch':
     if(interact('接通电闸','Power on')){
       o.active=true;this.score+=300;
       this.depot.credit('switch'+o.x,22,0,h.kit);this.label(o.x,o.y-40,'+300');
       this.burst(o.x,o.y-18,gold);this.sfx('charge');
     }
     break;
    case 'beacon':
     if(!o.active&&Math.abs(dx)<69&&Math.abs(dy)<44&&h.ground){
       o.pulse=Math.min(1,o.pulse+1/211);
       if(o.pulse>=1){o.active=true;this.score+=400;this.ring(o.x,o.y-25,cyan,91);this.sfx('charge')}
     }
     break;
    case 'valor':
     if(!o.active&&close){
       o.active=true;h.hyper=300;h.stun=h.dizzy=h.drift=0;
       this.label(h.x,h.y-66,pick('霸体 5 秒','POISE 5s'),gold);
       this.ring(h.x,h.y-29,gold,72);this.sfx('chargedRelease');
     }
     break;
    case 'coin':case 'med':case 'cell':
     if(close&&!o.active){
       if(o.kind==='med'&&this.heroes.every(a=>!a.hp||a.hp>=a.maxHp))break;
       o.active=true;
       if(o.kind==='coin'){const paid=this.depot.credit('token'+o.x,55,1,h.kit);this.score+=750;this.label(o.x,o.y-45,paid?'+750  +$55  +0.4 ◆':'+750');this.sfx('charge')}
       else if(o.kind==='cell'){this.gain(h,24);this.sfx('heal');this.label(o.x,o.y-45,'U +24',cyan)}
       else {for(const a of this.heroes)this.heal(a,22);this.sfx('heal')}
       this.burst(o.x,o.y-16,cyan);
     }
     break;
    case 'barrel':break;
    case 'pad':
     if(Math.abs(dx)<20&&dy>=-3&&dy<=0&&!h.pad&&h.vy>=0&&!k.guard){
       h.ground=false;h.pad=28;h.vy=-13.7;h.jumpCount=1;h.y-=3;
       this.sfx('spring');this.ring(o.x,o.y,cyan,30);
     }
     o.active=h.pad>13||(!first&&o.active);break;
    case 'belt':
     if(Math.abs(dx)<o.w/2&&dy===0)h.x+=o.dir*1.42;
     break;
    default:{
      if(this.open){o.active=false;o.pulse=0;break}
      const saw=o.kind==='saw',laser=o.kind==='laser';
      o.pulse=clamp((cycle-72)/54,0,1);
      o.active=saw||cycle>=126;
      if(saw)o.x=o.origin+67*Math.sin((this.t+o.offset)/45);
      const w=saw?24:laser?17:o.kind==='vent'?23:32;
      const height=saw?28:laser?319:o.kind==='vent'?65:25;
      if(o.active&&Math.abs(h.x-o.x)<w&&-dy<height&&dy<=4)this.hurt(h,laser?10:7,o.x);
      if(first&&o.active)for(const m of this.mobs)if(!m.boss&&m.hp>0&&m.awake&&m.y>o.y-height&&Math.abs(m.x-o.x)<w&&!m.flash)
        this.damage(h,m,3,{dot:true});
    }
   }
 }
 // Starting in tier two, each transit leads into one announced anomaly.
 anomaly(){
   const shift=this.room.shift;
   if(!shift||this.open)return;
   if(shift===1&&this.t%228===150){
     this.charges.push({x:this.player.x,y:308,r:32,life:62,max:62,sky:true});
     this.sfx('chargeStart');
   }
   if(shift===3&&this.t===300){
     const x=clamp(this.player.x+this.player.face*88,45,this.room.width-66);
     this.objects.push({kind:'med',x,y:this.ground(x,150)});
     this.ring(x,this.ground(x,150)-20,mint,46);
     this.sfx('heal');
   }
   this.charges=this.charges.filter(a=>{
     if(--a.life)return true;
     this.burst(a.x,a.y,red,18);this.ring(a.x,a.y,red,a.r);this.sfx('detonate');
     const hit=b=>Math.abs(a.x-b.x)<a.r&&(a.sky||Math.abs(b.y-22-a.y)<a.r);
     for(const h of this.heroes)if(hit(h))this.hurt(h,8,a.x);
     if(a.sky)for(const m of this.mobs)if(hit(m))this.damage(this.player,m,25,{dot:true});
     return false;
   });
 }
 devices(k,pilots=[{h:this.player,k}]){
   this.prompts=[];
   const live=pilots.filter(({h})=>h.hp);
   for(const o of this.objects){
     // An active field has one owner and one clock, even with three users.
     if(o.field&&o.active){
       this.device(o,{},this.heroes[o.owner]||this.player);
       continue;
     }
     for(const [i,{h,k}] of live.entries()){
       if(h.hp)this.device(o,k,h,i===0);
       if(o.field&&o.active)break;
     }
   }
   for(const a of this.heroes)if(!a.hp){
     let nearby=false,help=false;
     for(const {h,k} of live)if(h.hp&&dist(a,h)<49){
       this.prompts[h.kit]={text:pick('按住救援','Hold to revive'),x:a.x,y:a.y-65};
       nearby=true;
       if(k.use&&!h.stun)help=true;
     }
     if(!help)a.rescue=nearby?Math.max(0,a.rescue-2):0;
     else if(++a.rescue>=75){
       a.hp=Math.round(a.maxHp*.38);a.rescue=0;a.inv=88;
       this.ring(a.x,a.y-25,mint,52,a.z);this.sfx('heal');
     }
   }
 }
 get objective(){return this.objects.find(o=>o.key||o.kind==='beacon')}
 progress(k,pilots=[{h:this.player,k}]){
   const room=this.room,goal=this.objective;
   if(!this.mobs.length&&this.wave<room.waves.length){
     if(++this.nextWave===54){this.nextWave=0;this.waveIn()}
   }
   if(!this.open&&(!goal||goal.active)&&this.wave===room.waves.length&&this.mobs.length===0){
     this.open=true;this.shots=this.shots.filter(p=>!p.m);
     this.charges=[];this.sfx('select');
     this.notice(this.roomHits?pick('出口开启','Exit open'):pick('无伤！出口开启','Flawless! Exit open'),mint);
   }
   const atExit=pilots.filter(({h})=>this.open&&h.hp&&Math.abs(h.x-room.exit)<57&&h.ground&&h.y>300);
   for(const {h} of atExit)this.prompts[h.kit]={text:pick('出发','Depart'),x:room.exit,y:202};
   if(!atExit.length)this.door=0;
   else if(atExit.some(({k})=>k.use)||atExit.some(({k})=>k.dir===1)&&++this.door>=12)this.depart();
 }
 // A human pilot must remain alive to direct the squad and use the exit.
 checkLead(){
   if(this.player.hp&&this.controlled(this.player))return true;
   const next=this.livingSlot();
   if(next<0){
     this.state='over';this.events.end?.(this.record);return false;
   }
   this.swap(next,true);
   this.notice(pick('队友倒地 · 靠近按住互动救援','Ally down · Hold Use nearby to revive'),red);
   return true;
 }
 depart(){
   if(this.state!=='run'||this.stop||this.styles?.pending||!this.open)return;
   this.state='transit';this.travel=0;this.skipTrip=false;
   this.roomPoints=500+(this.roomHits?0:300)+Math.max(0,300-Math.floor(this.t/6))+(this.room.boss?2500:0);
   this.score+=this.roomPoints;this.rooms++;
   this.depot.credit('clear',this.room.boss?190:72);
   if(this.risk)this.depot.credit('risk',240,2);
   if(!['car','flight'].includes(this.room.scene)||this.room.boss)this.sfx('launch');
 }
 // The map, events and combat each have a separate random stream. Reloads
 // retain the chosen lane, the encounter roster and the result of a '?' roll.
 get chart(){return MugenAtlas.make(this.seed,this.level,this.routeLength)}
 selectNode(node){
   if(this.stop!=='atlas'||this.state!=='run'||this.styles?.pending)return false;
   const options=MugenAtlas.choices(this.chart,this.path);
   const selected=options.find(n=>n.id===node.id);
   if(!selected)return false;
   this.depot.sealBlades?.();
   const seed=(this.seed+Math.imul(139021,this.level)+selected.depth*5521+selected.lane*379)>>>0;
   const n=this.node={...selected,seed};
   const rand=R.random(seed),any=list=>list[Math.floor(rand()*list.length)];
   this.index=0;
   this.risk=0;
   let kind=n.kind==='boss'?'battle':n.kind;
   if(kind==='mystery'){
     const draw=rand();
     kind=draw<.46?'arcade':draw<.47?'chest':draw<.55?'shop':'duel';
     if(kind==='duel'){
       const roster=window.I18n?.cast||window.endlessCast||[];
       const home=roster.find(a=>a.id===this.ids.find(id=>id!=='jessie'))?.faction;
       const rivals=roster.filter(a=>!a.versusOnly&&a.faction!==home&&!this.ids.includes(a.id)&&a.id!=='x');
       n.boss=draw<.74?'x':draw<.84?'zhou':any(rivals)?.id||'x';
       this.risk=1;
     }else if(kind==='arcade'){
       n.game=Math.floor(rand()*4);
       this.depot.used[n.game]=0;
     }
   }
   n.event=kind;
   n.scenes=Array(n.count).fill(kind==='car'||kind==='flight'?kind:'fight');
   if(kind==='battle'){
     const shuffle=['runner','swarm','maze','breach'];
     // Keep most of the route on foot. Vary the position of each detour.
     const opening=this.level===1&&!this.path.length;
     const at=opening?1:1+Math.floor(rand()*(n.count-2));
     // Keep one special encounter between the entry and the boss. Short
     // three-scene runs don't have another interior slot for a cabin.
     if(n.count>2)n.scenes[at]=opening?'breach':!n.depth?any(['breach','swarm']):any(shuffle);
     // Keep travel hazards inside ordinary fights, separate from vehicle modes.
     const slots=n.scenes.flatMap((s,i)=>s==='fight'&&i!==0&&i<n.count-1?[i]:[]);
     n.cabins={};
     if(slots.length){
       const first=any(slots),train=rand()<.5;
       n.cabins[first]=train?'train':'plane';
       if(slots.length>=4)n.cabins[any(slots.filter(k=>k!==first))]=train?'plane':'train';
     }
   }
   this.stop=n.kind==='mystery'?'reveal':kind==='chest'?'chest':kind==='shop'?'sam':'';
   this.enter(this.party());
   if(!this.stop)this.nextScene();
   this.checkpoint();
   return true;
 }
 reveal(){
   if(this.stop!=='reveal')return;
   const event=this.node.event;
   this.stop=event==='duel'?'':event==='shop'?'mystery':event;
   this.checkpoint();
 }
 nextScene(){
   const scene=this.room.scene;
   this.stop=scene==='fight'?'':scene;
   if(scene==='runner'){
     const ready=this.heroes.map((h,i)=>h.hp?i:-1).filter(i=>i>=0);
     this.node.runner=ready[this.room.seed%ready.length];
   }
 }
 finishScene(won,score,frames){
   if(!['car','flight','runner','maze','swarm','breach'].includes(this.stop))return;
   this.elapsed+=Math.max(0,Math.floor(frames));
   if(!won){
     const all=this.stop==='car'||this.stop==='flight';
     const i=this.stop==='runner'?this.node.runner:this.slot;
     for(const [j,h] of this.heroes.entries())if(h.hp&&(all||j===i))
       h.hp=Math.max(0,h.hp-Math.round((all?(j===this.slot?16:13):24)*this.penalty));
     if(!this.player.hp)this.slot=this.livingSlot();
     if(this.slot<0){this.slot=0;this.state='over';this.events.end?.(this.record);return}
     this.nextScene();this.checkpoint();return;
   }
   this.stop='';this.open=true;
   this.roomHits=1;
   const extra=clamp(Math.floor(score||0),0,9999);
   this.score+=extra;
   if(this.room.boss){this.bossDown=['car','flight'].includes(this.room.scene);this.kills++;this.depot.credit('convoy',170,1)}
   this.depart();
   this.roomPoints+=extra;
 }
 completeNode(party=this.party()){
   const combat=['battle','car','flight','duel'].includes(this.node.event);
   this.styles?.awardBoss();
   // A legacy save may still be inside an event on the old fourth fork.
   // Resolve that event, then offer the new final boss before advancing.
   if(this.path.length<this.routeLength-1||this.node.kind==='boss')this.path.push(this.node.id);
   this.index=0;this.node=null;this.risk=0;
   const cleared=this.path.length===this.routeLength;
   if(cleared){this.level++;this.path=[];this.routeLength=8}
   this.stop='atlas';
   this.enter(party);
   if(cleared)this.reward();
   this.checkpoint();
   if(cleared||combat)this.events.credits?.((cleared?500:0)+(combat?600:0));
 }
 leaveStop(){
   if(!['sam','mystery','arcade','chest'].includes(this.stop)||this.depot.gift||this.depot.ticket)return false;
   this.depot.receipt=null;
   if(!this.node){this.stop=window.MugenAtlas?'atlas':'';this.checkpoint();return true}
   this.completeNode();
   return true;
 }
 arrive(){
   if(this.state!=='transit')return;
   const boss=this.room.boss;
   const party=this.party();
   for(const [i,a] of party.entries()){
     if(!a.hp&&boss)a.hp=Math.round(this.heroes[i].maxHp*.35);
     if(a.hp)a.hp=Math.min(this.heroes[i].maxHp,a.hp+Math.round((7+this.perks[2]*5+3*(this.heroes[i].talents?.fieldAid||0)+(boss?18:0))*this.buffFactor));
     a.cd=Math.max(0,a.cd-120);
   }
   if(this.node&&boss){this.completeNode(party);return}
   if(boss){this.level++;this.index=0}else this.index++;
   this.enter(party);
   if(this.node){
     this.nextScene();
   }else{this.risk=0;if(boss)this.reward()}
   this.checkpoint();
 }

 reward(){
   this.state='upgrade';this.choices=R.deal(this.level-1,this.perks);
 }
 choose(i){
   if(this.styles?.pending||this.state!=='upgrade'||!this.choices.includes(i))return;
   this.perks[i]++;
   for(const h of this.heroes){
     if(i===3){h.maxHp+=20;if(h.hp)h.hp+=20}
     if(i===5)h.hp=h.maxHp;
   }
   this.state='run';this.checkpoint();
 }
 step(host={},guest={},third={}){
   const pads=this.coop?this.coop.names.map((name,i)=>name&&[host,guest,third][i]||{}):[host];
   if(this.state==='transit'){
     this.travel++;
     if(pads.some(k=>k.skip))this.skipTrip=true;
     if(this.travel>=126||this.travel>16&&this.skipTrip)this.arrive();
     return;
   }
   if(this.state!=='run'||this.stop||this.styles?.pending)return;
   if(this.phantom){this.phantom.step(pads);return}
   if(this.freeze){
     // Each pilot has a separate queue for short taps during hit-stop.
     this.queued??=pads.map(()=>({}));
     for(const [i,k] of pads.entries()){
       for(const name of ['item','tag','slot','weaponSlot','rush','jPress','weapon','reload','dash','jump','drop','j','k','l','u','dirPress']){
         if(k[name]!=null&&k[name]!==false)this.queued[i][name]=k[name];
       }
     }
     this.freeze--;return;
   }
   if(this.queued){
     for(const [i,q] of this.queued.entries()){
       const k=pads[i]={...pads[i]};
       for(const name in q)if(k[name]==null||k[name]===false)k[name]=q[name];
     }
     this.queued=null;
   }
   this.t++;this.elapsed++;
   if(this.itemEffects.length)this.itemEffects=this.itemEffects.filter(e=>this.t-e.start<e.duration);
   if(this.banner&&!--this.banner.life)this.banner=null;
   if(this.comboTime&&!--this.comboTime)this.chain=this.chainDamage=this.relay=0;
   dec(this,'shake');dec(this,'tagCD');
   this.effects=this.effects.slice(-180).filter(e=>{
     e.x+=e.vx;e.y+=e.vy;if(e.kind==='spark')e.vy+=.24;
     return --e.life>0;
   });
   if(!this.coop){
     const k=pads[0];
     if(k.tag)this.swap((this.slot+(this.heroes[(this.slot+1)%3].hp?1:2))%3);
     else if(k.slot!=null)this.swap(k.slot);
   }
   const pilots=pads.map((k,i)=>({h:this.coop?this.heroes[i]:this.player,k})).filter(({h})=>this.controlled(h));
   const k=this.coop?pads[this.slot]:pads[0];
   for(const {h,k} of pilots){
     const cam=h.cam??this.cam;
     if(h.hp)for(const m of this.mobs)if(Math.abs(h.x-m.x)<359||m.x>=cam&&m.x<cam+640)m.awake=true;
     if(k.item!=null)this.locker?.use(h.kit,k.item);
   }
   for(const m of this.mobs){
     dec(m,'marked');dec(m,'weakened');dec(m,'scorched');
     const wave=m.repulsion;
     if(wave){
       const d=wave.left*2/(wave.time+1);
       m.x=clamp(m.x+wave.x*d,20,this.room.width-20);
       if(this.arena){
         m.z+=wave.z*d;
         const r=Math.hypot(m.x-520,m.z);
         if(r>314){m.x=520+(m.x-520)*314/r;m.z*=314/r}
       }
       wave.left-=d;
       if(!--wave.time)m.repulsion=null;
     }
     if(m.broken&&m.stun<=1){m.broken=false;m.poise=m.maxPoise}
     if(m.poiseWait)dec(m,'poiseWait');
     else if(!m.broken)m.poise=Math.min(m.maxPoise,m.poise+.5);
   }
   if(this.arena){this.arena.step(k,pilots);return}
   for(const {h,k} of pilots)if(h.hp)this.move(h,k);
   for(const [i,h] of this.heroes.entries()){
     if(!h.hp&&h.steveAssist)MugenSquad.guest(this,h);
     if(h.hp&&!this.controlled(h))this.move(h,this.follow(h,i));
   }
   // Track every human viewport on every peer. Enemy visibility is the
   // union of these viewports, independent of whose screen is rendering.
   for(const {h} of pilots){
     const aim=clamp(h.x-284+h.face*26,0,this.room.width-640);
     const last=h.cam??this.cam;
     const cam=clamp(clamp(last+(aim-last)*.139,h.x-562,h.x-78),0,this.room.width-640);
     if(this.coop)h.cam=cam;
     if(h===this.player)this.cam=cam;
   }
   for(const m of this.mobs.slice()){
     if(!m.hp||!m.awake)continue;
     m.age++;dec(m,'venom');dec(m,'stun');dec(m,'flash');dec(m,'freeze');
     if(m.burn&&!(--m.burn%24))this.damage(m.burner,m,3,{dot:true,noMeter:m.noBurnMeter,color:'#ff6d34'});
     if(m.hp>0)MugenAI.tick(this,m);
   }
   this.missiles();this.anomaly();this.cabin?.step(k,pilots);
   if(this.player.hp||this.coop)this.devices(k,pilots);
   this.mobs=this.mobs.filter(m=>m.hp>0);
   if(!this.player.hp||!this.controlled(this.player))this.checkLead();
   else this.progress(k,pilots);
 }
}
window.MugenRun=Run;
})();
