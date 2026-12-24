// Both routes share a 300×240 arena. Their last leg follows the vehicle
// from behind. Targeting and collisions stay in world units.
(()=>{
'use strict';
const {min,max,floor,round,sin,cos,abs,atan2,hypot,PI}=Math;
const clamp=(x,a,b)=>max(a,min(b,x));
const pick=(zh,en)=>window.I18n?.en?en:zh;
const navy='#0f1026',white='#fffde1',aqua='#6bfcff',gold='#ffcf53',red='#fc4164';
const magazine=12,charge=38,cooldown=96;
const bikeMag=8,bikeLoad=60,heatLock=90;
const marks=['#66fcff','#ffd45c','#f69dff'];
const roleLabels={
 driver:['驾驶员','Driver'],gunner:['机枪手','Gunner'],bike:['摩托手','Rider'],pilot:['飞行员','Pilot']
};
const roleName=k=>pick(...roleLabels[k]);
function vehicleRoles(car,players,roles){
 if(!car)return Array(players).fill('pilot');
 if(players===1)return ['driver'];
 if(!Array.isArray(roles)||roles.length!==players||new Set(roles).size!==players||
    !roles.every(r=>['driver','gunner','bike'].includes(r)))throw Error('Choose distinct road roles before launching');
 return [...roles];
}
function vehicle(seat,x,kind,final){
 const truck=kind==='car',bike=kind==='bike';
 return {seat,x,bike,y:194,hp:5,inv:0,barrel:-1,
   mag:truck?Infinity:bike?bikeMag:magazine,reserve:truck||bike?Infinity:ammoCap(final),
   reload:0,fire:0,lean:0,cd:0,dash:0,power:1,wingTime:0,pierce:0,shield:0,
   heat:0,overheat:0,lock:null,kills:0,hits:0,flare:null};
}
const name=car=>car?pick('公路突袭','Road Raid'):pick('深空截击','Star Intercept');
const rival=car=>car?pick('装甲堡垒 · 山崩','LANDSLIDE'):pick('母舰 · 红巨星','RED GIANT');
const pad=n=>String(n).padStart(2,'0');
// Air and road approaches are both 2/3 of 960 + 60 * (i % 4).
// Keep checkpoints and the separate 39-second boss timer intact.
const legFrames=i=>640+40*(i%4);
const ammoCap=final=>magazine*(final?15:8);
// 25% longer gaps = 80% of the former road encounter / volley rate.
const roadGap=frames=>round(frames*1.25);

// The carrier supplies its squad with a local interceptor. Q always grants
// the same invulnerable dash, but the module it powers belongs to the hull.
const wings=[
 {color:'#70e8ff',name:['白隼','Gyrfalcon'],power:['磁盾','Shield'],tip:['获得一层磁盾，抵挡下一击。','Arm a shield against the next hit.']},
 {color:'#ffcd46',name:['金矛','Gold Lance'],power:['贯穿','Pierce'],tip:['接下来 3 发穿透敌机，命中伤害加倍。','Double damage and pierce on the next 3 rounds.']},
 {color:'#adfa6f',name:['雨燕','Swift'],power:['僚机','Wingmen'],tip:['僚机协同射击 1.5 秒，不额外耗弹。','Wingmen mirror your fire for 1.5s without spending ammo.']},
 {color:'#ff9a48',name:['日冕','Corona'],power:['耀斑','Flare'],tip:['引爆日轮，消除附近弹幕并灼伤敌机。','Flash-burn nearby enemies and clear bullets.']},
 {color:'#e99aff',name:['萤蝶','Firewing'],power:['寻踪','Seek'],tip:['释放四枚会转向的追踪光弹。','Release four guided plasma orbs.']}
];
const factionName=i=>I18n.t(Factions.fullNames[i]);
const patterns=[['追猎','Pursuit'],['夹击','Pincer'],['横扫','Crossfire']];
const laserX=(l,y)=>l.x+(l.slope||0)*(y-170);
class Convoy {
 constructor({kind,stage=1,index=0,count=5,theme=0,seed=0,faction=0,pressure=0,onSegment,coop,roles}){
   this.car=kind==='car';
   this.players=coop?.names.length||1;
   this.roles=vehicleRoles(this.car,this.players,roles);
   this.strength=this.car?1:1+(this.players-1)*.5;
   // With a rider and one crew member, the latter runs both car controls.
   this.rider=this.roles.indexOf('bike');
   this.driver=this.roles.indexOf('driver');
   this.gunner=this.roles.indexOf('gunner');
   if(this.driver<0)this.driver=this.gunner;
   if(this.gunner<0)this.gunner=this.driver;
   this.faction=wings[faction]?faction:0;
   this.wing=wings[this.faction];
   this.formation=((seed>>>0)+stage+theme)%3;
   this.stage=stage;this.count=count;this.onSegment=onSegment;
   this.pressure=pressure-index/count;
   this.f=0;this.bank=0;
   this.startLeg(index);
   // A single clock and progress meter through all road / flight sectors.
   // A continued run starts at the original position of its checkpoint.
   this.highway=0;
   for(let i=0;i<count-1;i++){
     this.highway+=legFrames(i);
     if(i<index)this.f+=legFrames(i);
   }
   this.start=this.f;
   this.theme=(theme+index)&7;
   this.variant=(index*3+theme+(seed>>>0))%5;
   // Seed the encounter independently of cosmetic effects and frame rate.
   let state=((seed>>>0)^Math.imul(index+1,1597334677)^Math.imul(stage,3266489917))>>>0;
   this.roll=n=>floor((state=(Math.imul(state,1664525)+1013904223)>>>0)*n/4294967296);
   if(this.car)this.roll(1); // Decorrelate the first flank roll for adjacent route seeds.
   if(this.car){
     this.units=[vehicle(this.driver,150,kind,this.final)];
     if(this.rider>=0)this.units.push(vehicle(this.rider,72,'bike',this.final));
   }else this.units=Array.from({length:this.players},(_,i)=>
     vehicle(i,150+(i-(this.players-1)/2)*78,kind,this.final));
   this.p=this.units[0];
   this.beacons=0;this.rings=[];this.strike=0;
   this.ramps=[];
   this.enemies=[];this.bullets=[];this.fx=[];this.lasers=[];
   this.lock=null;this.kills=0;this.score=0;
   this.done=false;this.won=false;this.serial=0;this.cue=()=>{};
 }
 startLeg(index){
   this.index=index;this.start=this.f;
   this.final=index+1===this.count;
   this.heat=min(8,index*.56+max(0,this.stage-1)*.95);
   this.duration=this.final?2340:legFrames(index);
   this.pattern=(this.formation+index)%3;
   this.sectorKills=0;
   this.quota=this.car?0:this.final?1:min(12,7+floor(index/2)+floor((this.stage-1)/3));
 }
 unit(side){return this.car?this.units[side===this.rider?1:0]:this.units[side]}
 target(i){
   const live=this.units.filter(p=>p.hp);
   return live[i%live.length]||this.p;
 }
 get legTime(){return this.f-this.start}
 get remaining(){return this.duration-this.legTime}
 get meters(){return max(0,Math.ceil((this.highway-this.f)*.5))}
 get payout(){return this.score-this.bank}
 // Warn every seat before the 42-frame camera push. Reduced motion cuts
 // straight to the rear view at the same checkpoint.
 get cameraCue(){
   if(this.final)return this.legTime<90?pick('尾随视角 · 操作不变','Chase view · Same controls'):'';
   if(this.index!==this.count-2||this.remaining>180)return '';
   const sec=Math.ceil(this.remaining/60);
   return pick('首领倒计时 '+sec+' 秒 · 切换尾随视角','Boss in '+sec+'s · Chase view');
 }
 spawn(type,lane){
   const boss=type===3,id=++this.serial;
   const base=boss?round((108+round(this.heat*4))/3):[3,5,8,0,2,6,4][type]+floor(this.heat*.28);
   const health=round(base*this.strength);
   const e={id,type,boss,health,hp:health,lane,x:lane,y:this.car?0:-22,age:0,
     hurt:0,size:[11,15,20,41,9,16,13][type],next:boss?(this.car?110:78):(this.car?96:65)+(id%3)*14};
   this.enemies.push(e);
   if(boss)this.boss=e;
 }
 wave(){
   const {legTime:f,final,variant:v}=this;
   if(final){
     if(f===1)this.spawn(3,150);
     if(this.car){
       if(f%roadGap(228)===40)for(const x of [28,272])this.spawn(f<800?0:1,x);
     }else if(f%177===32)for(const x of [36,264])this.spawn(this.roll(2),x);
     return;
   }
   // Each route shuffles formations from a distinct pool. Early convoys
   // have a center lead so the player can learn the lock cue immediately.
   const beat=this.car?roadGap(135-floor(this.heat*4)):119-floor(this.heat*4);
   if((f-1)%beat||this.duration-f<95)return;
   const i=floor(f/beat),dir=i%2===0?1:-1;
   const lines=[
     [[0,150],[0,72],[0,228]],
     [[1,68],[0,227]],
     [[0,43],[1,151],[0,257]],
     [[2,148],[0,245]],
     [[0,58],[0,130],[1,220]],
     [[1,104],[1,203]],
     [[0,57],[2,185]]
   ];
   const line=lines[i?(i*3+v+this.roll(4))%lines.length:0];
   const offset=i?this.roll(31)-15:0;
   for(const [type,x] of line){
     // Keep a teachable lead vehicle. Roll the flanks independently.
     let rig=type;
     if(this.car){
       if(!i)rig=x===228?4+this.roll(3):type;
       else if(this.roll(5)<2)rig=4+this.roll(3);
       else if(type===2&&i%2)rig=1;
     }
     this.spawn(rig,clamp(150+dir*(x-150)+offset,32,268));
   }
 }
 sparks(o,n,col){
   for(let i=0;i<n;i++){
     const a=i*2.4+o.x,r=.57+(i%6)*.48;
     this.fx.push({x:o.x,y:o.y,vx:r*cos(a),vy:r*sin(a)+.86,life:9+i%14,col:i%4?col:white});
   }
 }
 reload(p=this.p){
   if((this.car&&!p.bike)||p.reload||p.mag===(p.bike?bikeMag:magazine)||!p.reserve)return;
   p.reload=p.bike?bikeLoad:charge;this.cue('reload');
 }
 hurt(p=this.p){
   if(!p.hp||p.inv)return;
   if(p.shield){
     p.shield=0;p.inv=40;this.sparks(p,22,aqua);this.cue('block');return;
   }
   p.hp--;p.inv=this.car?115:78;this.sparks(p,25,red);
   this.cue('hit');
   if(!p.hp){this.sparks(p,40,gold);p.flare=null;p.lock=null}
 }
 repair(){
   for(const p of this.units)if(p.hp&&p.hp<5){
     p.hp++;this.sparks(p,14,'#72ff9a');
   }
   this.cue('heal');
 }
 damage(e,v,p=this.p){
   if(!e.hp)return;
   const old=e.hp;
   e.hp=max(0,e.hp-v);e.hurt=5;p.hits+=old-e.hp;
   if(e.boss&&old>e.health*.5&&e.hp<=e.health*.5)this.repair();
   this.sparks(e,4,gold);
   if(e.hp)return;
   this.kills++;p.kills++;this.score+=e.boss?700:[60,90,120,0,70,110,90][e.type];
   if(!this.car&&!this.final&&++this.sectorKills===this.quota){
     // Squadron targets earn a bonus without interrupting the approach.
     this.score+=300;this.repair();
   }
   this.sparks(e,e.boss?60:22,'#ff7c32');
   this.cue(e.boss?'pulse':'smash');
   // Kill-driven upgrades are mounted to the vehicle for this sortie.
   if(p.kills===3||p.kills===6){
     p.power++;this.cue('charge');this.sparks(p,22,aqua);
   }
   if(this.kills%(this.car?5:7)===0&&this.units.some(u=>u.hp&&u.hp<5))this.repair();
 }
 shoot(p=this.p){
   const mg=this.car&&!p.bike;
   if(mg){
     p.heat+=5;
     if(p.heat>=100){
       p.heat=100;p.overheat=heatLock;this.sparks(p,15,'#ff952b');this.cue('chargeStart');
     }
   }else p.mag--;
   p.fire=p.bike?8:6;
   p.barrel=mg?-p.barrel:p.mag%2?1:-1;
   const side=p.barrel,v=7;
   const x=p.x+side*(p.bike?3:5),y=p.y-8,e=p.lock;
   // The gunner can slew the gun while the driver dodges. Solo
   // tracking and a centred co-op turret keep the original firing arc.
   const arc=p.aim?5.4:2.9;
   const vx=e?clamp((e.x-x)*v/max(16,y-e.y),-arc,arc):(p.aim||0)*arc;
   const charged=p.pierce>0;
   this.bullets.push({x,y,vx,vy:-v,owner:p.seat,friend:true,damage:p.power*(charged?2:1),life:42,
     pierced:charged?new Set():null});
   if(charged)p.pierce--;
   if(p.wingTime)for(const side of [-1,1]){
     this.bullets.push({x:p.x+side*19,y:p.y-3,vx:vx*.8-side*.65,vy:-v,owner:p.seat,friend:true,damage:1,life:42,wing:true});
   }
   this.cue(this.car?'rifle':'needle');
   this.sparks({x,y},3,aqua);
 }
 enemyFire(e,p=this.p){
   const {heat}=this,speed=(this.car?1.76:1.86)+heat*.06;
   const a=atan2(p.y-e.y,p.x-e.x);
   const bullet=(angle,v=1,kind=0)=>this.bullets.push({
     x:e.x,y:e.y+6,vx:cos(angle)*speed*v,vy:sin(angle)*speed*v,kind,life:226
   });
   if(e.boss){
     const pattern=e.volley=(e.volley||0)+1;
     if(pattern%3===0){
       const gap=clamp(p.x,55,245);
       const lanes=pattern%2?[gap]:[gap-36,gap+36];
       for(const x of lanes)this.lasers.push({x,t:69});
       this.cue('chargeStart');
     }else if(pattern%3===1){
       const n=e.hp>e.health*.5?2:3;
       for(let i=-n;i<=n;i++)bullet(a+i*.19,1,1);
     }else{
       for(let i=0;i<12;i++)bullet(.12+i*.263,.8);
     }
   }else if(e.type===4){
     // Outriders fire once before cutting through the pack.
     bullet(a,1.45);
   }else if(e.type===5){
     // The minelayer leaves a slow, spreading pair in the slipstream.
     for(const d of [-.25,.25])bullet(PI/2+d,.58,2);
   }else if(e.type===6){
     // Interceptors salvo three staggered rockets down a single lane.
     for(const v of [.78,1.07,1.38])bullet(PI/2,v,3);
   }else if(e.type===2){
     for(let i=-2;i<=2;i++)bullet(a+i*.23,.85,1);
   }else if(e.type===1){
     for(const d of [-.11,.11])bullet(a+d);
   }else{
     bullet(a,1.2);
     if(!this.car&&this.heat>=2)bullet(a+.23*(e.id%2===1?1:-1),1.08);
   }
   const gap=e.boss?(e.hp>e.health*.5?68:50)-floor(heat)-(this.car?0:10):(this.car?112:92)-round(heat*3);
   e.next=round((this.car?roadGap(gap):gap)/(1+min(.55,.018*max(0,this.pressure+this.index/this.count))));
 }
 advance(){
   for(const e of this.enemies){
     const {type,lane}=e,age=++e.age,boss=e.boss;
     if(e.hurt)e.hurt--;
     const phase=age*.028+lane+this.variant;
     const y=boss?52:63+e.id%3*20,enter=boss?105:54;
     e.y=min(1,age/enter)*(this.car?y:y+22)-(this.car?0:22)+sin(phase)*5;
     if(boss)e.x=150+69*sin(age*.012+this.variant);
     else {
       const bike=type===4;
       e.x=clamp(lane+(bike?46:type===1?31:type===6?4:13)*sin(phase),14,286);
       if(bike)e.y+=2.56*max(0,age-130);
       else if(age>188)e.y+=1.94*(age-188);
     }
     if(--e.next===0){
       const target=this.target(e.id+(e.volley||0));
       if(e.y<target.y-(boss?7:28))this.enemyFire(e,target);
       else e.next=12;
     }
     if(!boss)for(const p of this.units)if(p.hp&&e.hp&&hypot(e.x-p.x,e.y-p.y)<e.size+(p.bike?1:4)){
       if(p.dash||p.boost)this.damage(e,12,p);
       else{this.hurt(p);e.hp=0}
     }
   }
   this.enemies=this.enemies.filter(e=>e.hp&&e.y<269);
   this.lasers=this.lasers.filter(b=>{
     if(--b.t===20)this.cue('laserLand');
     if(b.t<=20)for(const p of this.units)if(abs(p.x-laserX(b,p.y))<11)this.hurt(p);
     return b.t>0;
   });
 }
 track(p=this.p){
   let best=Infinity;p.lock=null;
   for(const e of this.enemies){
     const dy=p.y-e.y;
     const dx=abs(e.x-p.x-(p.aim||0)*max(0,dy-8)*5.4/7);
     if(dy<=7||e.y<7||dx>e.size+(this.car?25:20))continue;
     const d=dx+.16*dy;
     if(d<best){best=d;p.lock=e}
   }
   if(p===this.p)this.lock=p.lock;
 }
 impacts(){
   this.bullets=this.bullets.filter(a=>{
     if(a.orb){
       let nearest,dist=Infinity;
       for(const e of this.enemies){
         const d=hypot(e.x-a.x,e.y-a.y);
         if(e.hp&&d<dist){dist=d;nearest=e}
       }
       if(nearest){
         const k=5.2/max(1,dist);
         a.vx=a.vx*.67+(nearest.x-a.x)*k*.33;
         a.vy=a.vy*.67+(nearest.y-a.y)*k*.33;
       }
     }
     a.x+=a.vx;a.y+=a.vy;
     if(--a.life<1||a.y< -12||a.y>254||a.x< -12||a.x>312)return false;
     if(a.friend){
       for(const e of this.enemies){
         if(e.hp&&abs(e.x-a.x)<=e.size+3&&abs(e.y-a.y)<(e.boss?14:e.size)){
           if(a.pierced?.has(e.id))continue;
           // Boss armour absorbs the MG upgrade but retains faction bonuses.
           this.damage(e,e.boss&&!a.orb?(a.pierced?2:1):a.damage,this.unit(a.owner??0));
           if(!a.pierced)return false;
           a.pierced.add(e.id);
         }
       }
     }else{
       for(const {flare} of this.units)if(flare&&hypot(a.x-flare.x,a.y-flare.y)<flare.r){
         this.sparks(a,3,gold);this.score+=5;return false;
       }
       for(const p of this.units)if(p.hp&&hypot(a.x-p.x,a.y-p.y)<(p.bike?5:this.car?8:6)){
         this.hurt(p);return false;
       }
     }
     return true;
   });
   this.fx=this.fx.filter(a=>{
     a.x+=a.vx;a.y+=a.vy;a.vx*=.91;
     return --a.life>0;
   });
 }
 engage(p=this.p){
   switch(this.faction){
    case 0:p.shield=1;break;
    case 1:p.pierce=3;break;
    case 2:p.wingTime=90;break;
    case 3:p.flare={x:p.x,y:p.y,r:0,hits:new Set()};break;
    case 4:
     for(const vx of [-4,-2,2,4])this.bullets.push({x:p.x,y:p.y,vx,vy:-2,
       owner:p.seat,friend:true,life:66,damage:2,orb:true});
     break;
   }
   this.sparks(p,14,this.wing.color);
 }
 airRaid(){
   // Fixed target lanes after lock-on. The aircraft remains visible for the
   // entire warning, fires for 20 frames, then banks out of the skyline.
   if(!this.final&&this.legTime===108){
     this.gunship={age:0,side:this.roll(2)?1:-1,twin:!!this.roll(2)};
   }
   const a=this.gunship;
   if(!a)return;
   if(++a.age===54){
     const x=this.target(this.index).x;
     this.lasers.push({x,t:69,raid:true});
     if(a.twin)this.lasers.push({x:x+(x<150?72:-72),t:69,raid:true});
     this.cue('chargeStart');
   }
   if(a.age>=174)this.gunship=null;
 }
 orbit(){
   const {legTime:f}=this;
   for(const p of this.units)if(p.flare){
     const a=p.flare;a.r+=4;
     for(const e of this.enemies)if(!a.hits.has(e.id)&&hypot(e.x-a.x,e.y-a.y)<a.r+e.size){
       a.hits.add(e.id);this.damage(e,4,p);
     }
     if(a.r>=115)p.flare=null;
   }
   // A fixed path is visible for 49 frames before the orbital cannon fires.
   // The pilot can choose safe space or go for the gate to reset the dash.
   const period=189-floor(this.heat*3);
   if(f%period===112){
     const phase=(this.pattern+this.strike++%2)%3;
     const center=clamp(this.target(this.strike-1).x,38,262);
     const beam=(x,slope)=>this.lasers.push({x,slope,t:69});
     if(phase===0){
       beam(center,0);beam(clamp(center+(center<150?68:-68),20,280),0);
     }else if(phase===1){
       beam(center-24,.36);beam(center+24,-.36);
     }else{
       const sign=center<150?1:-1;
       for(const d of [-65,0,65])beam(center+d,sign*.52);
     }
     this.cue('chargeStart');
   }
   if(f%219===44)this.rings.push({x:48+this.roll(5)*51,y:-8});
   this.rings=this.rings.filter(o=>{
     o.y+=1.48;
     for(const p of this.units)if(p.hp&&hypot(o.x-p.x,o.y-p.y)<19){
       p.cd=0;this.beacons++;this.score+=150;
       p.reserve=min(ammoCap(this.final),p.reserve+magazine);
       if(this.beacons===2){this.score+=300;this.cue('charge')}else this.cue('beacon');
       this.sparks(p,24,aqua);return false;
     }
     return o.y<253;
   });
 }
 controls(pads){
   // Packets always stay in player order. Only the simulation folds the
   // driver's steering and separate gunner's trigger into one vehicle.
   const seat=i=>{
     const [x,y,b]=pads[i];
     return {x:x/100,y:y/100,fire:b&1,reload:b&2,dash:b&4};
   };
   if(!this.car)return this.units.map(p=>seat(p.seat));
   const car=seat(this.driver);
   if(this.gunner!==this.driver){
     const gun=seat(this.gunner);car.aim=gun.x;car.fire=gun.fire;
   }
   return this.rider<0?[car]:[car,seat(this.rider)];
 }
 move(p,{x=0,y=0,reload=false,dash=false,aim=0,fire=false}){
   for(const key of ['cd','dash','fire','inv','wingTime'])if(p[key])p[key]--;
   if(aim||p.aim)p.aim=clamp((p.aim||0)+clamp(aim-(p.aim||0),-.085,.085),-1,1);
   if(p.overheat){
     p.heat=100*(--p.overheat)/heatLock;
     if(!p.overheat)this.cue('reload');
   }else if(!fire&&!p.fire)p.heat=max(0,p.heat-1);
   if(p.reload&&!--p.reload){
     const n=min((p.bike?bikeMag:magazine)-p.mag,p.reserve);
     p.reserve-=n;p.mag+=n;
   }
   if(reload||(!p.mag&&!p.fire))this.reload(p);
   const scale=max(1,hypot(x,y));
   if(dash&&!p.cd){
     p.cd=cooldown;p.inv=max(p.inv,28);p.dash=10;
     p.dx=x/scale*4.05;p.dy=y/scale*4.05;
     this.sparks(p,15,aqua);this.cue(this.car?'flightThrust':'blink');
     if(!this.car)this.engage(p);
   }
   const edge=p.bike?9:17;
   p.x=clamp(p.x+(p.dash?p.dx:x/scale*(p.bike?3.24:2.47)),edge,300-edge);
   p.y=clamp(p.y+(p.dash?p.dy:y/scale*(p.bike?2.8:2.25)),p.bike?74:this.car?141:91,218);
   p.lean+=(clamp(x,-1,1)-p.lean)*.28;
 }
 step(input={}){
   if(this.done)return;
   const actions=Array.isArray(input)?input:[input];
   this.f++;
   this.units.forEach((p,i)=>{if(p.hp)this.move(p,actions[i]||{})});
   this.wave();this.advance();
   for(const p of this.units)if(p.hp)this.track(p);
   if(this.car){
     this.airRaid();
     if(this.f%197===66)this.ramps.push({x:58+this.roll(4)*61,y:0,
       repair:this.f>235&&this.roll(3)===0});
     this.ramps=this.ramps.filter(r=>{
       r.y+=1.72;
       for(const p of this.units)if(p.hp&&abs(p.x-r.x)<25&&abs(p.y-r.y)<14){
         p.inv=max(p.inv,98);p.boost=98;p.cd=0;
         if(r.repair)p.hp=min(5,p.hp+1);
         this.score+=50;this.sparks(p,20,r.repair?'#84ff87':aqua);
         this.cue(r.repair?'heal':'flightThrust');return false;
       }
       return r.y<251;
     });
     for(const p of this.units)if(p.boost)p.boost--;
   }else this.orbit();
   this.units.forEach((p,i)=>{
     if(p.hp&&actions[i]?.fire&&p.mag&&!p.fire&&!p.reload&&!p.overheat){
       this.shoot(p);
       if(!p.mag)this.reload(p);
     }
   });
   this.impacts();
   // Only a total wipe ends a multiplayer route. A surviving crew brings
   // destroyed vehicles back at the next marker, never mid-boss.
   const hp=max(...this.units.map(p=>p.hp));
   if(!this.final&&hp&&this.remaining<=0){
     this.score+=hp*40;
     this.startLeg(this.index+1);
     for(const p of this.units){
       if(!p.hp){
         p.hp=1;p.inv=90;p.y=194;p.dash=p.boost=0;
         this.sparks(p,22,aqua);this.cue('heal');
       }
       if(!this.car)p.reserve=ammoCap(this.final);
     }
     if(this.onSegment){
       this.onSegment(this.payout);
       this.bank=this.score;
     }
     this.cue(this.final?'chargeStart':'beacon');
     return;
   }
   this.won=!!hp&&this.final&&!this.boss.hp;
   this.done=this.won||!hp||this.remaining<=0;
   if(this.won)this.score+=hp*40+floor(this.remaining/12);
 }
}


const palette=[
 ['201952','8d3890','ff944b','ffe583','49205f','281d50','54deef'],
 ['100e32','284382','cd4b9e','f6a7d3','273960','1a2448','87c6ff'],
 ['2c102a','ba2e50','ff9740','ffe176','7e243d','38152c','fec559'],
 ['151541','315484','31d4ac','ebff8f','20445c','10263d','76fed8'],
 ['202952','5158b0','77cdc8','ebffff','395584','22335b','affaff'],
 ['27105d','ba3674','ff9974','ffdb76','59264f','2c1e43','fc9c43'],
 ['310a2c','8b2340','ff515a','fdd779','5a1b3e','270f2c','f46b86'],
 ['2a1954','6c50c7','ae9aff','fff7ea','3e3373','211637','bb97ff']
].map(row=>row.map(c=>'#'+c));
function box(c,color,x,y,w=1,h=1){
 c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
}
function disk(c,color,x,y,r){
 for(let j=-r;j<=r;j++){
   const n=floor(Math.sqrt(r*r-j*j));box(c,color,x-n,y+j,2*n+1);
 }
}
function city(w,h,theme){
 const tile=document.createElement('canvas');
 const top=floor(h*.28),[dusk,mid,haze,sun,far,near,light]=palette[theme];
 tile.width=w;tile.height=top+1;
 const c=tile.getContext('2d'),b=(...args)=>box(c,...args);
 let state=104327+255*theme;
 const rand=n=>floor((state=48271*state%2147483647)/2147483647*n);
 const sky=c.createLinearGradient(0,0,0,top);
 sky.addColorStop(0,dusk);sky.addColorStop(.5,mid);sky.addColorStop(.84,haze);sky.addColorStop(1,sun);
 for(let y=0;y<top;y+=3)b(sky,0,y,w,3);
 for(let j=0;j<46;j++)b(sun,rand(w),rand(top*.45));
 const cx=round(w*(.33+(theme%4)*.105)),cy=top*.57,r=round(top*.37);
 disk(c,sun+'21',cx,cy,r+7);disk(c,sun+'2d',cx,cy,r+3);
 for(let i=-r;i<=r;i++){
   const n=floor(Math.sqrt(r*r-i*i));
   if(i>0&&i%5===0)continue;
   b(i<-r*.33?white:sun,cx-n,cy+i,n*2+1);
 }
 for(let j=0;j<24;j++)b(haze+'75',rand(w),top*.3+rand(top*.45),8+rand(51),1+rand(2));
 for(let i=0;i<2;i++){
   const col=i?near:far;
   for(let x=-2;x<w;){
     const width=5+rand(13),bias=abs(x-w*.5)/w*2;
     const y=round(top*(1-bias*(rand(35)+30)*.01)-rand(11)+i*7);
     b(col,x,y,width,top-y+1);
     b(col,x+width*.25,y-2,width*.6,3);
     if(rand(3)===0){
       b(col,x+width*.45,y-8,2,7);b(red,x+width*.45,y-9,2);
       b(haze,x+1,y+2,2,min(12,top-y));
     }
     for(let v=y+2;v<top;v+=3)for(let u=x+2;u<x+width-2;u+=4){
       if(rand(3))b(rand(2)?light+'a0':sun+'91',u,v,2);
     }
     x+=width+rand(3);
   }
 }
 return tile;
}
function approach(g,x,y){
 if(!g.car)return {x:x*g.w/300,y:y*g.h/240,k:1};
 const z=clamp(y/240,0,1.1),k=.19+z*.86;
 return {x:g.w*.5+g.bend*(1-z)+(x-150)*g.w/300*k,
         y:g.h*(.28+.72*z**1.32),k};
}
// The final pursuit puts the camera behind the crew. The same perspective
// projection places every tyre, laser edge and shot, even while steering or
// pushing forward. World y increases towards the camera.
function follow(g,reduce,p=g.p){
 const blend=g.final?1:reduce||g.index!==g.count-2?0:clamp(1-g.remaining/42,0,1);
 if(!blend)return null;
 const {w,h}=g,near=p.y*.72;
 // Widen the field of view at close range to keep both boss hardpoints
 // on screen even when the pilot is steering along the opposite rail.
 const zoom=1.36-.20*clamp((141-p.y)/50,0,1);
 return {
   mix:blend*blend*(3-2*blend),near,origin:p.x,
   x:w*(.5+(p.x-150)*.39/300),y:h*.09,
   drop:h*(.70+(p.y-194)*.0008),
   depth:p.y+near,width:w*zoom/300
 };
}
function chase(g,x,y){
 const a=g.camera;
 // Clip things that have passed the vehicle before reaching the near plane.
 const perspective=a.near/max(a.depth-y,a.near*.42),k=a.width*perspective;
 return {x:a.x+(x-a.origin)*k,y:a.y+perspective*a.drop,k};
}
function at(g,x,y){
 const mix=g.camera?.mix||0;
 if(mix===1)return chase(g,x,y);
 const a=approach(g,x,y);
 if(!mix)return a;
 const b=chase(g,x,y);
 return {x:a.x+(b.x-a.x)*mix,y:a.y+(b.y-a.y)*mix,k:a.k+(b.k-a.k)*mix};
}
// A distant planet rises behind the flight lanes. Cache all the still
// scenery; only the parallax, rails and gate lights change each frame.
function skyline(g){
 const {w,h,theme}=g;
 if(g.car)return city(w+96,h,theme);
 const tile=document.createElement('canvas'),width=w+96,top=floor(h*.28);
 tile.width=width;tile.height=top+1;
 const c=tile.getContext('2d'),[sky,mid,haze,sun,far,,rim]=palette[theme];
 const b=(...a)=>box(c,...a),fill=c.createLinearGradient(0,0,0,top);
 fill.addColorStop(0,'#070821');fill.addColorStop(.65,sky);fill.addColorStop(1,mid);
 b(fill,0,0,width,top+1);
 for(let i=0;i<134;i++){
   const x=(i*103+11)%width,y=(i*39+i*i*7+23)%top;
   b(i%3?rim+'92':white,x,y);
   if(!(i%32)){b(rim,x-1,y,3);b(white,x,y-1,1,3)}
 }
 const x=width*.5+w*(theme%2?-.22:.22),y=top*.72,r=floor(top*.50);
 disk(c,rim+'1d',x,y,r+5);disk(c,sun+'2d',x,y,r+2);
 disk(c,white,x,y,r);
 for(let i=-r+1;i<r;i++){
   const d=floor(Math.sqrt(r*r-i*i));
   b(i<-r*.75?sun:i<-r*.53?haze:i>r*.23?far:mid,x-d+1,y+i,2*d-1);
   if(i%7===0)b(haze+'75',x-d+1,y+i,d*(1.2+sin(i*.25)*.7));
   b(sky+'8c',x+d*.12-i*.23,y+i,d*.84+i*.23);
 }
 for(let i=-r*2;i<=r*2;i++){
   const v=round(y-i*.23+r*.17*Math.sqrt(4-(i/r)**2));
   b(rim+'84',x+i,v-2,1,6);b(white,x+i,v,1,2);
 }
 for(let j=0;j<2;j++)for(let i=0;i<width;i+=9){
   const height=round((.5+sin(i*.64)*.3+sin(i*.22+j)*.19)*(j?6:12));
   b(j?navy:far,i,top-height,10,height+1);
   if(j&&i%5===0){
     b(navy,i,top-10,2,11);b(haze,i,top-10,2,2);
   }
 }
 return tile;
}
function pursuit(c,g,t){
 const {car,w,h,camera:a,theme}=g;
 const top=floor(h*.28),col=palette[theme],light=car?col[6]:'#63d8ff';
 const b=(...args)=>box(c,...args);
 if(!g.skyline)g.skyline=skyline(g);
 c.drawImage(g.skyline,round(-48-(a.origin-150)*.16),0);
 const travel=t*(car?2.4:3.2);
 // Cast one ray per scanline onto the lane surface. Changes of pace and
 // steering move the entire road under the vehicle, including its verges.
 for(let y=top;y<h;y++){
   const q=(y-a.y)/a.drop,k=q*a.width;
   const z=a.depth-a.near/q;
   const row=floor(z-travel),stripe=(row%72+72)%72;
   const x=a.x+(150-a.origin)*k,d=150*k;
   const lit=stripe<32;
   if(car){
     b(lit?col[5]:col[4],0,y,w);
     b(lit?'#292842':'#2b2c46',x-d,y,2*d);
     b('#322f4d',x-d*.65,y,d*1.3);
     b('#3a3553',x-d*.22,y,d*.44);
   }else{
     b('#080c27',0,y,w);
     b(lit?'#101837':'#121a3b',x-d,y,2*d);
     if(stripe===0||stripe===36)b('#304573',x-d,y,2*d);
   }
   for(const side of [-1,1]){
     const edge=x+side*d;
     b(navy,edge-7*k,y,14*k);
     b(lit?light:car?gold:'#374e8c',edge-3*k,y,6*k);
     b(lit?white:light,edge-k,y,max(1,2*k));
     b(car?'#756d8c':'#1d3559',x+side*d*.85,y,max(1,k));
     if(!car||lit)b(car?'#b8b8ca':'#253967',x+side*d*.34,y,max(1,2*k));
     if(!car)b('#253967',x+side*d*.68,y,max(1,k));
   }
 }
 b(light+'5c',0,top,w,1);
 // Towers pass on both sides. Each row shares the roadway's perspective.
 for(let j=8;j>=0;j--){
   const z=210+(travel%68)-j*68;
   for(const side of [-1,1]){
     const {x,y,k}=chase(g,150+side*164,z);
     if(y<top||y>h+50||x<-40||x>w+40)continue;
     const d=max(1,round(4*k)),u=round((car?45:62)*k);
     b(navy,x-d,y-u,d*2,u+1);b('#544e75',x,y-u,d,u);
     b(light,x-d*.5,y-u,d,u*.48);
     if(car){
       const start=side>0?x-17*k:x;
       b(navy,start,y-u,17*k+1,5*k);
       b(light,start,y-u+2*k,17*k,2*k);b(white,start,y-u+2*k,15*k);
     }else{
       for(let n=0;n<3;n++)b(n?light:white,x-2*d,y-u+n*3*k,4*d,max(1,k));
     }
   }
 }
}
// Render a laser as the projection of the same two boundaries used by
// collision, including oblique crossfire and the final 20 damaging frames.
function warning(c,g,l,t){
 const hot=l.t<=20,a=g.camera;
 const far=a.mix===1?a.depth-a.near*a.drop/(g.h*.28-a.y):0;
 const near=a.mix===1?a.depth-a.near*a.drop/(g.h-a.y):240;
 const edge=(d,y)=>at(g,laserX(l,y)+d,y),b=(...args)=>box(c,...args);
 const ribbon=(d,col)=>{
   c.fillStyle=col;c.beginPath();
   for(const p of [edge(-d,far),edge(d,far),edge(d,near),edge(-d,near)])c.lineTo(p.x,p.y);
   c.fill();
 };
 ribbon(11,hot?'#ff326cbc':'#ff446548');
 if(hot){ribbon(5,'#ffd34d');ribbon(2,white)}
 for(const sign of [-1,1]){
   const end=edge(sign*11,near),start=edge(sign*11,far);
   for(let y=round(start.y);y<end.y;y++){
     const u=(y-start.y)/(end.y-start.y);
     if(!hot&&((y-t)%13+13)%13>8)continue;
     b(hot?white:red,start.x+(end.x-start.x)*u,y,2);
   }
 }
}
function mileposts(c,g){
 // An odometer across the skyline replaces per-room countdowns.
 const b=(...args)=>box(c,...args),span=round(g.w*.58);
 const x=floor((g.w-span)/2),y=10,car=x+round(span*g.f/g.highway);
 b(navy,x-5,y-3,span+11,7);b('#47577d',x-3,y-1,span+6,3);
 b(aqua,x,y-1,car-x,3);b(white,x,y,car-x);
 let at=0;
 for(let i=0;i<g.count-2;i++){
   at+=legFrames(i,g.car);
   const post=x+round(span*at/g.highway);
   b(navy,post-2,y-4,5,9);b(at<=g.f?aqua:gold,post-1,y-2,3,5);
 }
 if(!g.car){
   // Wing-shaped marker and the carrier at the far end of the route.
   for(const sign of [-1,1]){
     b(navy,car-4,y+sign*4-2,5,5);b(g.wing.color,car-3,y+sign*4-1,3,3);
     b(navy,x+span-5,y+sign*3-3,11,6);b(red,x+span-4,y+sign*4-1,9,3);
   }
   b(navy,car-6,y-3,14,7);b(g.wing.color,car-4,y-1,11,3);b(white,car+4,y,4);
   b(gold,car-8,y,4);b(white,x+span-2,y,5);
   return;
 }
 // Checker flag at the end and an amber coupe tracked to the current metre.
 b(navy,x+span-1,y-9,11,8);b(navy,x+span-1,y-3,3,7);
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)
   if((i+j)%2===0)b(g.meters<160?red:white,x+span+i*2,y-8+j*2,2,2);
 b(navy,car-7,y-2,15,7);b(navy,car-4,y-5,8,5);
 b(gold,car-3,y-4,6,4);b('#554875',car-1,y-3,3,2);
 b(gold,car-6,y-1,13,4);b(white,car+4,y,3,2);b(red,car-6,y,2,2);
 for(const side of [-1,1]){
   b(navy,car-2+side*4,y+2,5,4);b('#adbbe1',car-1+side*4,y+3,3,2);
 }
}
function road(c,g,t){
 const {theme,w,h}=g,top=floor(h*.28),col=palette[theme],light=col[6];
 if(!g.sky)g.sky=city(w,h,theme);
 c.drawImage(g.sky,0,0);
 const b=(...args)=>box(c,...args);
 for(let y=top;y<h;y++){
   const z=((y-top)/(h-top))**.76,m=round(w*.5+g.bend*(1-z)),half=round(w*.5*(.19+.86*z));
   const v=floor((210/(.37+z)+t*3.6)%180),stripe=v%90<36;
   b(v%60<30?col[5]:col[4],0,y,w);
   b(v<90?'#21243a':'#23273f',m-half,y,half*2);
   b('#34344b',m-half*.56,y,half*1.12);
   b('#2f3045',m-half*.25,y,half*.5);
   const n=1+floor(z*3);
   for(const d of [-1,1]){
     const x=m+d*half;
     b('#12162a',x-n*2,y,n*4);
     b(stripe?(v>90?light:gold):'#65718d',x-n,y,n*2);
     b(col[6]+'7c',m+d*half*.88,y,n);
     if(v%68<31)b('#8789a0',m+d*half*.32,y,n);
     if(v%90<4)b(light,x-n*4,y,8*n);
   }
 }
 // Receding lamp posts and rails share a vanishing point with the asphalt.
 for(let n=0;n<12;n++){
   const u=((n+t*.044)%12)/12,z=u**2;
   for(const side of [-1,1]){
     const {x,y,k}=approach(g,150+side*160,z*240);
     const scale=round(3*k)+1,height=round((n%3?13:53)*k);
     b(navy,x-scale,y-height,scale*2,height+1);
     b('#626078',x-scale,y-height,1,height);
     if(n%3===0){
       const x2=x-side*17*k;
       b(navy,min(x,x2)-2,y-height,17*k+4,scale+1);
       b(light,min(x,x2),y-height+scale,17*k,scale);
       b(white,min(x,x2)+1,y-height+scale,15*k);
     }else b(n%2?light:gold,x-scale,y-height,scale*2,scale*2);
   }
 }
}
const bodies=[
 [white,'#bbcce4','#5974a2',red],
 ['#fff7b8','#f0ab35','#a4532c','#fb2d4f'],
 ['#ecf796','#88c161','#34756a','#fa8537'],
 ['#ffe181','#e58535','#733061','#fffece'],
 ['#efd9ff','#b588ef','#6153a2','#ff693e']
];
function coupe(c,g,t){
 const p=g.p,[a,b,d,r]=bodies[g.faction]||bodies[0],turn=round(p.lean*3);
 const q=(...args)=>box(c,...args);
 q('#05081d7c',-20,3,41,9);
 q(navy,-16,-6,33,16);q(navy,-12,-11,25,15);
 q(d,-13,-6,27,13);q(b,-10+turn,-10,21,9);
 q(a,-9+turn,-10,19,2);
 q(navy,-8+turn,-8,17,6);q('#17466d',-7+turn,-7,15,4);
 q('#47dbf9',-5+turn,-7,3,3);q('#4a92b2',-3+turn,-6,10);
 q(navy,-4,-12,9,4);q(b,-3,-13,7,4);
 for(const i of [-1,1]){
   const x=i*13;
   q(navy,x-4,-1,9,12);q('#30334a',x-3,8,7,2);
   q(navy,x-6,-6,13,13);q(d,x-4,-5,9,11);q(b,x-5,-4,11,7);
   q(a,x-4,-5,9,2);q(a,x-6,-3,13,2);
   q(r,x-3,-3,5,2);q(navy,x-5,0,11,5);
   q('#b52246',x-4,1,9,3);q('#ff435e',x-4,1,9,2);
   q('#fff295',x-3,1,5);
   q(navy,x-4,-9,3,5);q(r,x-4,-8,3);
   q(navy,i*4-1,-18,3,8);q('#7789b6',i*4,-17,1,6);
   q(d,i*4-1,-13,3,4);
   const e=i*8,flame=(p.dash||p.boost?12:3)+floor(t%5);
   q(navy,e-3,5,7,5);q('#556c9e',e-2,6,5,3);
   q('#1b68bf',e-2,8,5,flame);q(aqua,e-1,8,3,flame*.7);q(white,e,8,1,flame*.5);
 }
 q(navy,-9,-2,19,9);q(a,-9,-2,19,2);q(b,-8,0,17,4);q(d,-8,3,17,3);
 q(r,-2,-2,5,8);q(navy,-4,2,9,5);q(gold,-3,3,7,2);
 q(navy,-17,5,6,2);q(navy,12,5,6,2);
}
// A banking gunship stays above the skyline. Its emitter and the two
// edges of the danger lane share the same lock so bends never shift a hit.
function gunship(c,g,t){
 const {gunship:a,w,h}=g;
 const k=min(w/300,h/244),bank=a.age<54?1-a.age/54:-max(0,a.age-122)/52;
 const x=round(w*(.5+a.side*(.12+(bank>0?.54:.78)*bank*abs(bank)))),y=round(.17*h+sin(t*.09)*2);
 const b=(...args)=>box(c,...args);
 for(const l of g.lasers)if(l.raid){
   const tip=at(g,l.x,0),hot=l.t<=20;
   for(let j=0;j<tip.y-y;j++){
     const u=x+(tip.x-x)*j/(tip.y-y);
     if(hot){b(red,u-3,y+j,7,2);b(white,u-1,y+j,3,2)}
     else if((j+t)%5<3)b(red,u-1,y+j,3,2);
   }
   // A contracting targeting reticle is visible even with a busy horizon.
   const spot=at(g,l.x,g.p.y),r=round((hot?12:14+(l.t-20)*.18)*k);
   for(const d of [-1,1])for(const s of [-1,1]){
     const u=spot.x+d*r,v=spot.y+s*r;
     b(navy,u-1,v-1,-d*7,4);b(navy,u-1,v-1,4,-s*7);
     b(hot?white:red,u,v,-d*6,2);b(hot?white:red,u,v,2,-s*6);
   }
 }
 c.save();c.translate(x,y);c.scale(k,k);
 const hull=a.twin?'#9c4781':'#a52c50',rim=a.twin?'#f78fcf':'#ff7760';
 b(navy,-34,-5,69,10);b(hull,-33,-4,67,6);
 for(const d of [-1,1]){
   const u=d*23,v=round(d*bank*7);
   b(navy,u-7,v-9,15,17);b(navy,u-4,v-14,8,8);
   b(hull,u-3,v-13,6,6);b(rim,u-3,v-13,6);
   b(hull,u-6,v-8,13,15);b(rim,u-6,v-7,13,2);
   b(navy,u-5,v-4,11,10);b('#563957',u-3,v-2,7,7);
   for(let j=0;j<3;j++)b('#291938',u-4,v-3+j*3,9);
   b(navy,u-5,v+6,11,3);b('#ff6829',u-4,v+8,9,4+t%4);
   b(gold,u-3,v+8,7,4);b(white,u-2,v+8,5,2);
   b(navy,u+d*12-3,v-5,7,5);b(gold,u+d*12-2,v-4,5,2);
   b(navy,d*13-2,3,5,6);b(rim,d*13-1,5,3,2);
 }
 b(navy,-14,-7,29,13);b(navy,-9,-11,19,21);b(navy,-6,-13,13,25);
 b(hull,-12,-6,25,10);b(hull,-8,-10,17,18);b(rim,-6,-12,13,4);
 b(navy,-9,-8,19,7);b('#5e3751',-7,-7,15,4);
 b('#ff942f',-6,-6,13,3);b('#ffe396',-4,-6,8,2);
 disk(c,navy,0,6,7);
 const charge=clamp((a.age-54)/49,0,1);
 disk(c,red,0,6,5);disk(c,white,0,6,round(1+4*charge));
 if(a.age>=103&&a.age<=122){b(white,-10,6,21);b(white,0,-3,1,17)}
 c.restore();
}
function raider(c,e,t){
 const b=(...args)=>box(c,...args),lamp=e.next<=20?white:gold;
 b('#07071caa',-e.size-2,6,2*e.size+5,6);
 if(e.type===4){
   // Single rear wheel, leaning rider and a pair of green exhausts.
   const lean=round((e.x-e.lane)*.08);
   b(navy,-4,-2,9,14);b('#524862',-2,5+t%4,5,2);
   b(navy,-8,-6,17,10);b('#29b792',-7,-4,15,6);
   b(navy,lean-5,-15,11,12);b('#437e80',lean-4,-14,9,5);
   b('#9dff81',lean-3,-14,7,2);b('#9dff81',lean-2,-7,5,5);
   for(const d of [-1,1]){
     b(navy,d*7-2,-2,5,8);b(aqua,d*7-1,4,3,3+t%4);
   }
   b(navy,-4,0,9,4);b(lamp,-3,1,7,2);
 }else if(e.type===5){
   // Tracked layer, hazard stripes and two magnetic mine cradles.
   b(navy,-17,-10,35,18);b('#937339',-16,-9,33,13);
   b(navy,-12,-15,25,7);b(gold,-11,-14,23,3);
   for(let i=-10;i<12;i+=5)b(navy,i,-14,3,3);
   for(const d of [-1,1]){
     b(navy,d*13-4,-4,9,14);
     for(let j=0;j<3;j++)b('#504859',d*13-3,-4+t%4+j*4,7,2);
     disk(c,navy,d*6,-1,6);disk(c,'#9b447c',d*6,-1,4);disk(c,lamp,d*6,-1,2);
   }
 }else{
   // Low interceptor with swept fins and the central rocket rack.
   b(navy,-13,-5,27,12);b(navy,-9,-10,19,7);
   b('#7561dd',-12,-4,25,8);b('#cd9ffa',-8,-9,17,3);
   for(const d of [-1,1]){
     const x=d*10;
     b(navy,x-3,-10,7,20);b('#7561dd',x-2,-9,5,11);b('#cd9ffa',x-2,-9,5,3);
     b(red,x-2,3,5,3);b(white,x-1,3,3);
   }
   b(navy,-7,-3,15,7);for(let i=-1;i<=1;i++)b(lamp,i*4-1,-1,3,3);
 }
}
function truck(c,e,t){
 if(e.type>=4)return raider(c,e,t);
 const q=(...args)=>box(c,...args);
 const strong=e.type>=2,high=strong?15:10,w=strong?19:e.type===1?14:11;
 const a=strong?'#d77b46':'#d33561',b=strong?'#783d3b':'#902c53';
 q('#07071caa',-w-3,4,w*2+7,7);
 q(navy,-w,-high,2*w+1,high+7);
 q(navy,-w+3,-high-3,2*w-5,5);
 q(a,-w+2,-high+1,2*w-3,high+3);
 q(b,-w+1,0,w*2-1,4);
 q('#68506a',-w+3,-high+2,2*w-5,3);
 q(navy,-w+3,-high+2,2*w-5,2);
 if(strong){
   for(let x=-w+4;x<w-3;x+=5)q('#502b46',x,-high+6,3,9);
   q(gold,-w+4,-high,2*w-7,1);
 }
 for(const i of [-1,1]){
   const x=i*(w-3);
   q(navy,x-3,3,7,7);
   q('#524862',x-2,6+t%2,5);
   q(navy,x-4,0,9,5);q(red,x-3,1,7,3);q(white,x-2,2,5);
 }
 q(navy,-6,-6,13,9);q('#5d475e',-5,-7,11,6);
 q('#b47a86',-4,-7,9);q(navy,-3,-5,7,8);
 q(e.next<18?gold:red,-2,-3,5,5);q(e.next<10?white:'#782436',-1,-2,3,3);
}
function boss(c,car,t,e){
 const q=(...args)=>box(c,...args),burn=e.hp<e.health*.5;
 const accent=burn?'#ff9926':'#fc3c6b',pale=burn?'#ffea94':'#ffc48b';
 q('#050623ad',-45,5,91,12);
 q(navy,-36,-13,73,27);q('#512d56',-34,-11,69,21);q('#ca404b',-33,-10,67,4);
 for(const i of [-1,1]){
   const x=i*32,y=car?0:round(3*sin(t/17));
   if(!car){
     // Swept fins and twin iris engines distinguish the Red Giant from
     // the wheeled fortress, while retaining the common vulnerable core.
     c.save();c.scale(i,1);
     for(let j=0;j<=27;j++){
       const v=y-7-round(j*.76),h=round((27-j)*.67)+4;
       q(navy,17+j,v,2,h+3);q('#942d5f',17+j,v+1,1,h);
       q(j%6?accent:pale,17+j,v+1,1,2);
     }
     q(navy,35,y-9,10,24);q(accent,36,y-7,7,20);
     q(pale,40,y+1,2,12);q(white,38,y+11,4,3);
     disk(c,navy,30,y,13);disk(c,'#bd4678',30,y,11);
     disk(c,'#3a214c',30,y,9);disk(c,accent,30,y,6);
     disk(c,pale,30,y,4);disk(c,white,30,y,round(2+sin(t*.38)));
     for(let j=0;j<6;j++){
       const a=j*PI/3+t*.06;
       q(pale,29+10*cos(a),y+10*sin(a)-1,3,3);
     }
     c.restore();
     continue;
   }
   q(navy,x-11,-18+y,23,33);q('#d7444d',x-9,-16+y,19,28);
   q('#753353',x-9,-9+y,19,14);q(pale,x-9,-15+y,19,3);
   q(navy,x-6,-13+y,13,19);q('#442f52',x-4,-12+y,9,16);
   for(let j=0;j<4;j++)q(accent,x-3,-10+y+j*4,7,2);
   q(navy,x-8,6+y,17,5);q(accent,x-7,7+y,15,2);
   q(white,x-4,7+y,9);
   q(navy,x-8,11,17,11);
   for(let j=0;j<4;j++)q('#564667',x-7,11+(t+j*3)%11,15);
   q(navy,x-4,-29,9,13);q('#7b6680',x-3,-27,7,11);
   q('#fffddba6',x-2,-27,2,11);
   q(navy,i*17-3,-9,7,27);q('#786583',i*17-2,-7,5,23);
   q('#e7ca96',i*17-1,11,3,7);
 }
 disk(c,navy,0,0,18);disk(c,'#653857',0,0,16);disk(c,navy,0,0,13);
 for(let i=0;i<12;i++){
   const a=i*PI/6+t*.02;
   q(i%3?accent:pale,14*cos(a)-1,14*sin(a)-1,3,3);
 }
 disk(c,accent,0,0,10);disk(c,'#932643',0,0,8);
 disk(c,e.next<=16?white:gold,0,0,4);q(white,-2,-2,5,4);
 // Aperture opens before the next volley. Orange lugs signal the
 // high-pressure second half of the fight.
 if(e.next<=29){
   const radius=round(19+10*e.next/29);
   for(let i=0;i<28;i++){
     const a=i*PI/14+t*.06;
     q(i%2?gold:white,radius*cos(a)-1,radius*sin(a)-1,3,2);
   }
   q(white,-1,-8,3,17);q(white,-8,-1,17,3);
 }
}


// Each air wing inherits the silhouette of its carrier and mounts a
// distinct set of articulated hardpoints around the pilot's cockpit.
function interceptor(c,g,t,p=g.p){
 const {wing,faction:i}=g;
 const b=(...a)=>box(c,...a),bank=round(p.lean*2);
 const pulse=sin(t*.23)>.35?white:wing.color;
 for(const dir of [-1,1]){
   c.save();c.scale(dir,1);
   const y=dir*bank;
   switch(i){
    case 0: // Forward fuselage, red swept wings and shield vanes.
     for(let j=0;j<12;j++){
       const v=round(y+(j-7)*.7);
       b(navy,j+6,v-1,2,7);b(white,j+6,v,1,4);
       b(j>6?red:'#95b4d4',j+6,v+2,1,3);
     }
     b(navy,15,y-3,4,13);b('#c1dbed',16,y-2,2,8);
     b(red,16,y+3,2,4);b(pulse,16,y+8,2,2);
     if(p.shield)for(let j=-12;j<=12;j++){
       b(j%3?aqua:white,round(Math.sqrt(22*22-j*j)),j,1,2);
     }
     break;
    case 1: // Gold outriggers project two piercing lances.
     b(navy,7,-5,9,10);b('#e06d28',7,-4,8,7);b('#ffcf47',7,-2,8,2);
     for(let j=-14;j<8;j++){
       const a=j<-10?0:j<5?2:1;
       b(navy,13-a,y+j,a*2+3);
       b(j%6===0?'#fd494a':'#ffbb34',14-a,y+j,a*2+1);
       b(j<-10?pulse:white,14,y+j);
     }
     if(p.pierce){b('#fd9638bb',12,y-19,5,12);b(white,14,y-19,1,12)}
     b('#ff652f',13,y+8,3,4);b(white,14,y+8,1,3);
     break;
    case 2: { // Two detachable green wingmen.
     const x=p.wingTime?19:15,j=round(1+sin(t*.13)*1.6)+(p.wingTime?0:4)+y;
     if(!p.wingTime){b(navy,7,j-4,8,7);b('#638140',9,j-3,6,4)}
     b(navy,x-3,j-5,7,11);b(navy,x-1,j-8,3,17);
     b('#83b344',x-2,j-4,5,9);b('#f8ffad',x-1,j-6,3,7);
     b('#31534b',x-1,j,3,3);b(pulse,x,j);
     b('#fc7620',x-1,j+5,3,4);b('#fff5a2',x,j+5,1,3);
     break;
    }
    case 3: // Sunlight solar collector, a broken annular wing.
     for(let j=0;j<37;j++){
       const a=PI*(j/36-.5),x=round(15*cos(a)),v=round(12*sin(a));
       if(x<4)continue;
       b(navy,x-1,v-2,4,5);b('#f37234',x,v-1,2,3);b(gold,x,v,2);
       if(j%9===0){b(gold,x+2,v,4);b(pulse,x+2,v-1,2,3)}
     }
     b(white,16,y-1,2,3);b('#ffce62',18,y,3);
     break;
    case 4: // Pulsating four-lobed alien wings.
     for(let j=0;j<13;j++){
       const a=round(y-2-j*(.79+.15*sin(t*.18))),s=round(2+5*sin(j*.25));
       b(navy,6+j,a-1,2,s+3);b('#7551c9',6+j,a,1,s+1);
       b(wing.color,6+j,a+1,1,s-1);b('#fbdefb',6+j,a);
       b(navy,5+j,y+j,2,5);b('#ba76ef',5+j,y+j+1,1,3);b('#ffb9fb',5+j,y+j+1);
     }
     b(pulse,17,y-10,2,2);b(white,19,y-12);
     break;
   }
   c.restore();
 }
 MugenSquadron.pilot(c,i,t,p.lean);
 // The white dot always indicates the vulnerable center of the fighter.
 b(navy,-3,-3,7,7);b(wing.color,-2,-2,5,5);b(white,-1,-1,3,3);
}
// Aft view of the five squad hulls. Tail geometry, hardpoints and thruster
// positions are distinct, with the white engine core marking the hurtbox.
function stern(c,g,t,p=g.p){
 const {wing,faction:i}=g,[hull,metal,dark,mark]=bodies[i];
 const b=(...args)=>box(c,...args),bank=p.lean;
 const jet=(x,y,size)=>{
   const u=(p.dash?14:5)+round(2*sin(t*.46+x));
   b(navy,x-size-1,y-2,2*size+3,6);
   b(wing.color,x-size,y,2*size+1,3);b(white,x-size+1,y+1,2*size-1);
   b(wing.color+'76',x-size+1,y+3,2*size-1,u);
   b(wing.color,x-1,y+3,3,u*.62);b(white,x,y+3,1,u*.46);
 };
 c.save();c.rotate(bank*.19);
 for(const d of [-1,1]){
   c.save();c.scale(d,1);
   for(let n=4;n<=22;n++){
     const y=i===4?3-abs(sin(n*.21))*7:i===3?1+sin(n*.16)*3:round((n-10)*.16);
     const h=round(3+(22-n)*.23);
     b(navy,n,y-h+1,2,h+2);b(dark,n,y-h+2,1,h);
     b(metal,n,y-h+2,1,2);b(hull,n,y-h+2);
     if(n>16)b(mark,n,y,1,2);
   }
   if(i===0){
     for(let j=0;j<10;j++){
       b(navy,11+floor(j*.45),-3-j,7-floor(j*.36),2);
       b(j<4?metal:red,12+floor(j*.45),-3-j,5-floor(j*.36));
     }
     if(p.shield)for(let n=-19;n<20;n++)b(n%3?white:aqua,28*cos(n*.08),18*sin(n*.08),1,2);
   }else if(i===1){
     b(navy,15,-13,6,20);b(gold,16,-12,4,16);b(white,17,-11,1,14);
     b(p.pierce?white:red,15,-5,6,3);jet(18,3,2);
   }else if(i===2){
     const x=p.wingTime?26:16,y=round(sin(t*.14)*2)-(p.wingTime?6:1);
     b(navy,x-4,y-4,9,8);b(metal,x-3,y-3,7,6);
     b(navy,x-1,y-7,3,6);b(white,x,y-5,1,4);jet(x,y+1,2);
   }else if(i===3){
     for(let n=0;n<=26;n++){
       const a=(n-13)*.106,x=23*cos(a),y=10*sin(a);
       b(navy,x-2,y-2,5,5);b('#f97838',x-1,y-1,3,3);b(n%5?gold:white,x,y);
     }
   }else{
     for(let n=0;n<13;n++){
       const y=round(n*(.79+sin(t*.14)*.13)),h=round(2+4*sin(n*.27));
       b(navy,10+n,-y-h,2,h+2);b(wing.color,10+n,-y-h+1,1,h);
       b(hull,10+n,-y-1);b('#9853d7',11+n,y*.8,2,3);
     }
   }
   jet(9,3,3);c.restore();
 }
 b(navy,-6,-6,13,14);b(navy,-4,-10,9,19);
 b(hull,-5,-5,11,9);b(metal,-3,-9,7,11);
 b(navy,-3,-7,7,6);b('#367b9c',-2,-6,5,3);b(aqua,-2,-6,3);
 b(navy,-3,0,7,7);b(dark,-3,3,7,3);b(mark,-1,3,3,3);
 disk(c,navy,0,0,4);disk(c,wing.color,0,0,3);disk(c,white,0,0,1);
 c.restore();
}
// The bike leans into a turn. Its twin fork, helmet and moving tread
// stay distinct from the road's green, single-gun enemy riders.
function bike(c,p,t){
 const b=(...a)=>box(c,...a),accent=marks[p.seat],lean=round(p.lean*4);
 b('#09062091',-12,8,24,6);
 for(const d of [-1,1]){
   const x=d*7;
   b(navy,x-2,-13,5,17);b('#8489b0',x-1,-12,3,12);b(white,x-1,-11,1,8);
   b(navy,x-3,-3,7,9);b('#4c4d85',x-2,-2,5,7);b(accent,x-2,-2,5,2);
   b('#288ae5',x-1,5,3,(p.dash||p.boost?11:4)+t%3);b(aqua,x,5,1,3+t%3);
 }
 b(navy,-4,3,9,13);b('#49567c',-2,5+t%4,5,2);b('#49567c',-2,9+t%4,5,2);
 b(navy,-6,-5,13,14);b(accent,-5,-4,11,7);b('#922e57',-4,4,9,3);b(red,-3,4,7,2);
 b(white,-2,4,5,1);
 b(navy,lean-5,-11,11,11);b('#464073',lean-4,-10,9,8);b(white,lean-4,-10,9,2);
 b(accent,lean-3,-6,7,3);b(white,lean-3,-6,2,2);
}
function render(c,g,t,reduce=false,viewer=g.p){
 const {w,h,car}=g,p=viewer.hp?viewer:g.target(0);
 const scale=min(w/300,h/230);
 g.bend=reduce||!car?0:w*.078*sin(t/147+g.variant);
 const camera=g.camera=follow(g,reduce,p),mix=camera?.mix||0;
 c.imageSmoothingEnabled=false;
 if(mix<1){
   if(car)road(c,g,reduce?0:t);
   else MugenFlyover.draw(c,w,h,t,g.theme,reduce);
 }
 if(mix===1)pursuit(c,g,reduce?0:t);
 else if(mix){
   // Continuous camera push-in, with no input or simulation interruption.
   if(!g.backdrop){
     const tile=document.createElement('canvas');
     tile.width=w;tile.height=h;g.backdrop=tile.getContext('2d');
   }
   pursuit(g.backdrop,g,reduce?0:t);
   c.save();c.globalAlpha=mix;c.drawImage(g.backdrop.canvas,0,0);c.restore();
 }
 const b=(...args)=>box(c,...args),point=o=>at(g,o.x,o.y);
 const sprite=(o,fn)=>{
   const a=point(o);
   // Only the approach sprites have a minimum size. Blend out the
   // correction as the perspective projection takes over.
   let size=a.k;
   if(mix<1){
     const base=car?((mix?approach(g,o.x,o.y):a).k*.79+.21)*scale:scale;
     size=mix?base+(chase(g,o.x,o.y).k-base)*mix:base;
   }
   c.save();c.translate(round(a.x),round(a.y));c.scale(size,size);fn();c.restore();
 };
 for(const r of g.ramps){
   const a=point(r);
   const width=round(a.k*(1+(w/300-1)*(1-mix))*(19+6*mix));
   b(r.repair?'#155449':'#045d78',a.x-width,a.y-width*.6,width*2,width*1.2);
   if(r.repair){
     b('#7bff7c',a.x-width*.9,a.y-width*.08,width*1.8,width*.16+1);
     b(white,a.x-width*.1,a.y-width*.45,width*.2,width*.9+1);
     continue;
   }
   for(let j=-width;j<=width;j++){
     const y=a.y+abs(j)*.24;
     for(let n=-1;n<2;n++)b(n?aqua:white,a.x+j,y+width*(n*.33-.17),1,2);
   }
 }
 for(const o of g.rings)sprite(o,()=>{
   for(let j=0;j<32;j++){
     const a=j*PI/16+t*.04;
     b(j%4?aqua:white,14*cos(a)-1,14*sin(a)-1,2,2);
   }
   disk(c,navy,0,0,8);
   b(aqua,-4,-3,9,2);b(aqua,-2,1,5,2);b(white,-1,4,3);
 });
 for(const unit of g.units)if(unit.flare){
   const a=unit.flare;
   for(let j=0;j<240;j++){
     const u=j*PI/120,v=point({x:a.x+a.r*cos(u),y:a.y+a.r*sin(u)});
     b(j%4?gold:white,v.x,v.y,2,2);
   }
 }
 for(const l of g.lasers){
   if(camera){warning(c,g,l,t);continue}
   const hot=l.t<=20;
   for(let i=0;i<240;i++){
     const {x,y,k}=at(g,laserX(l,i),i);
     b(hot?'#ff22649c':'#ff406640',x-10*k,y,20*k,2);
     if(hot)b('#ffeca8',x-4*k,y,8*k,2);
     if(hot||(i+t)%12<8)for(const d of [-1,1])b(hot?white:red,x+d*10*k,y,2,2);
   }
 }
 for(const e of g.enemies){
   if(!e.hp)continue;
   sprite(e,()=>{
     if(e.boss)boss(c,car,t,e);
     else if(car)truck(c,e,t);
     else MugenSquadron.drone(c,e.type,t,clamp(1-e.next/28,0,1));
     const r=e.size;
     if(e.hurt){
       b(white,-6,-1,13,3);b(white,-1,-6,3,13);
     }
     if(e===p.lock)for(const i of [-1,1])for(const j of [-1,1]){
       const x=(r+6)*i,y=(e.boss?21:16)*j;
       b(aqua,x,y,-5*i);b(aqua,x,y,1,-5*j);
     }
     if(!e.boss&&e.hp<e.health){
       b(navy,-r,-21,r*2,3);b(red,1-r,-20,(2*r-2)*e.hp/e.health);
     }
   });
 }
 if(g.gunship)gunship(c,g,reduce?0:t);
 if(!g.final)mileposts(c,g);
 if(g.boss){
   const span=round(w*.58),x=floor((w-span)/2);
   b(navy,x,6,span,6);b(red,x+1,7,(span-2)*g.boss.hp/g.boss.health,4);
   b('#ffb671',x+1,7,(span-2)*g.boss.hp/g.boss.health);
   for(let i=1;i<9;i++)b(navy,x+i*span/9,6,1,6);
 }
 if(p.aim)for(let d=22;d<p.y-10;d+=10){
   const x=p.x+(d-8)*p.aim*5.4/7;
   if(x<0||x>300)break;
   const a=at(g,x,p.y-d);b(gold,a.x-1,a.y,3,2);
 }
 // Draw the local vehicle last so a wingmate can never hide its hurtbox.
 const craft=u=>{
   if(!u.hp)return;
   const mark=marks[u.seat],own=u===p;
   sprite(u,()=>{
     if(!own)c.globalAlpha=.78;
     if(u.inv){
       const radius=u.bike?14:car?23:16;
       for(let i=0;i<18;i++){
         const a=i*PI/9+(reduce?0:t/15);
         b(u.inv>75&&!u.boost?red:aqua,radius*cos(a)-1,radius*sin(a)-1,2,2);
       }
       if(!reduce&&u.inv%8<4)c.globalAlpha*=.58;
     }
     if(u.dash&&!reduce)for(let i=-1;i<=1;i++){
       b(mark+'75',i*6-1,4,3,6+u.dash*2);
       b(white,i*6,7,1,4+u.dash);
     }
     if(u.bike)bike(c,u,reduce?0:t);
     else if(car)coupe(c,g,t);
     else if(mix===1)stern(c,g,reduce?0:t,u);
     else if(!mix)interceptor(c,g,t,u);
     else{
       const alpha=c.globalAlpha;
       c.globalAlpha=alpha*(1-mix);interceptor(c,g,t,u);
       c.globalAlpha=alpha*mix;stern(c,g,t,u);
       c.globalAlpha=alpha;
     }
     if(u.fire>=4){
       const x=u.barrel*4,y=car?-19:-12;
       b(gold,x-1,y-5,3,8);b(white,x-2,y,5);b(white,x,y-6,1,9);
     }
     if(u.reload){
       const pct=1-u.reload/(u.bike?bikeLoad:charge);
       b(navy,-16,16,33,4);b(gold,-15,17,31*pct,2);
       if(u.bike&&!reduce){
         const y=round(9-12*pct);b(navy,7,y,6,8);b(white,8,y+1,4,6);b(gold,8,y+1,4,2);
       }
     }
     if(u.heat){
       b(navy,-16,16,33,4);b(u.heat>75||u.overheat?red:gold,-15,17,31*u.heat/100,2);
       if(u.overheat&&!reduce)for(const sign of [-1,1])for(let j=0;j<3;j++){
         const rise=(t+j*9)%27;
         disk(c,'#dfdfef8a',sign*(4+rise*.2)+sin(rise*.4),-16-rise,2+floor(rise/8));
       }
     }
   });
   if(g.units.length>1){
     const duo=car&&!u.bike&&g.driver!==g.gunner,r=duo?16:10;
     const a=point(u),x=clamp(round(a.x),r+1,w-r-2),y=clamp(round(a.y-26*a.k),17,h-10);
     // The compact number/armour strip remains pinned at the edge when
     // another pilot falls behind the local chase camera.
     b(navy,x-r,y-5,2*r+1,12);b(mark,x-r+2,y+4,(2*r-4)*u.hp/5,2);
     c.save();c.fillStyle=own?white:mark;c.font='9px Pixel,monospace';c.textAlign='center';
     c.fillText('P'+(u.seat+1)+(duo?'/P'+(g.gunner+1):''),x,y+2);c.restore();
     if(own){b(mark,x-r-1,y-4,2,10);b(mark,x+r,y-4,2,10)}
   }
 };
 for(const u of g.units)if(u!==p)craft(u);
 craft(p);
 for(const a of g.fx){
   const {x,y}=point(a);b(a.col,x,y,a.life>8?2:1,2);
 }
 for(const a of g.bullets){
   const {x,y,k}=point(a);
   if(a.friend){
     const u=point({x:a.x-a.vx*.92,y:a.y+7});
     if(a.orb){
       disk(c,'#9641b8',x,y,5);disk(c,g.wing.color,x,y,4);disk(c,white,x,y,2);continue;
     }
     const source=g.unit(a.owner??0);
     c.strokeStyle=g.units.length>1?marks[source.seat]:car?[navy,aqua,'#78ff94',gold][source.power]:g.wing.color;
     c.lineWidth=(a.pierced?7:a.wing?2:source.power+2)*k;
     c.beginPath();c.moveTo(x,y);c.lineTo(u.x,u.y);c.stroke();
     b(white,x-1,y-3,2,5);
   }else{
     const r=round(2+2*k);
     if(a.kind===2){
       disk(c,navy,x,y,r+3);disk(c,'#ef60d8',x,y,r+1);
       b(navy,x-r,y-1,2*r+1,3);b(navy,x-1,y-r,3,2*r+1);
       disk(c,t%20<10?white:gold,x,y,2);continue;
     }
     if(a.kind===3){
       b(gold,x-1,y-10,3,8);b(navy,x-3,y-5,7,11);
       b(red,x-2,y-4,5,8);b(white,x-1,y,3,5);continue;
     }
     disk(c,navy,x,y,r+1);disk(c,a.kind?'#f37a14':red,x,y,r);disk(c,white,x,y,r-2);
   }
 }
 if(p.inv>87&&!p.boost&&!reduce)for(const y of [0,h-3])b(red,0,y,w,3);
}

class Vehicle{
 constructor(parent,opt){
   this.opt=opt;
   const g=this.g=new Convoy(opt);
   g.cue=id=>sound.play(id);
   this.mode='ready';this.keys=new Set();this.taps=new Set();this.acc=0;this.time=0;
   const el=this.el=document.createElement('div');
   el.className='vh-screen '+(g.car?'vh-road':'vh-air');
   el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
   el.setAttribute('aria-label',name(g.car));
   const side=this.side=opt.coop?.side??0;
   const mounted=g.unit(side);
   const controls=i=>!g.car?pick('WASD 飞行 · J 扫射 · R 换弹 · Q 闪避','WASD fly · J fire · R reload · Q dash'):
     i===g.rider?pick('WASD 绕行 · J 开火 · R 换弹 · Q 闪避','WASD ride · J fire · R reload · Q dash'):
     g.driver===g.gunner?pick('WASD 驾驶 · J 机枪 · Q 闪避','WASD drive · J fire · Q dash'):
     i===g.driver?pick('WASD 驾驶 · Q 闪避','WASD drive · Q dash'):
     pick('← → 瞄准 · 按住 J 扫射','← → aim · Hold J to fire');
   this.roles=g.roles.map((k,i)=>roleName(k)+' · '+controls(i));
   this.keysHint=controls(side);
   this.turret=g.car&&g.driver!==g.gunner&&side===g.gunner;
   this.isMG=g.car&&!mounted.bike;
   const button=(key,label,hotkey='')=>'<button type="button" data-vh="'+key+'">'+label+(hotkey?'<small>'+hotkey+'</small>':'')+'</button>';
   el.classList.toggle('vh-rider',mounted.bike);
   el.innerHTML=`<div class="vh-panel">
    <header><span class="vh-hull"></span><span class="vh-quota"></span><span class="vh-timer"></span>${button('pause','Ⅱ')}</header>
    <canvas></canvas>
    <div class="vh-comms"><span role="status"></span></div>
    <div class="vh-dash"><span class="vh-mag"></span><span class="vh-level"></span><span class="vh-score"></span></div>
    <footer>${this.isMG?'':button('reload',pick('换弹','Reload'),'R')}${button('dash',pick('闪避','Dash'),'Q')}${button('fire',pick('扫射','Fire'),'J')}</footer>
   </div><div class="vh-overlay"></div>
   ${opt.coop?`<div class="vh-overlay vh-quit" role="alertdialog" aria-modal="true" aria-labelledby="vh-quit-title" aria-describedby="vh-quit-body" hidden>
    <section><h2 id="vh-quit-title">${pick('退出组队？','Leave crew?')}</h2>
    <p id="vh-quit-body">${pick('确认后全队将结束本次联机。确认期间战斗继续。','Leaving ends this session for everyone. Combat continues while you decide.')}</p>
    <nav>${button('cancel',pick('取消','Cancel'))}${button('confirm',pick('全队退出','End session'))}</nav></section>
   </div>`:''}`;
   parent.append(el);
   const q=k=>el.querySelector(k);
   this.canvas=q('canvas');this.c=this.canvas.getContext('2d');
   this.panel=q('.vh-overlay');this.dashButton=q('[data-vh=dash]');
   this.fireButton=q('[data-vh=fire]');
   this.comms=q('.vh-comms span');
   if(!g.car){
     this.dashButton.firstChild.nodeValue=pick(...g.wing.power);
     this.dashButton.title='Q · '+pick(...g.wing.tip);
   }
   const pause=q('[data-vh=pause]');
   pause.setAttribute('aria-label',pick('暂停','Pause'));
   if(opt.coop){
     this.el.classList.add('vh-crew');
     const badge=Object.assign(document.createElement('b'),{textContent:'P'+(side+1)+' '+roleName(g.roles[side])});
     badge.style.color=marks[side];
     pause.before(badge);pause.textContent='×';
     pause.dataset.vh='exit';
     pause.title=pick('退出组队 (Esc)','Leave crew (Esc)');
     pause.setAttribute('aria-label',pause.title);
     this.exitButton=pause;
     this.prompt=q('.vh-quit');
     this.dashButton.disabled=this.turret;
     this.fireButton.disabled=this.isMG&&side!==g.gunner;
   }
   this.fields=['hull','quota','timer','mag','level','score'].map(k=>q('.vh-'+k));
   this.resize();
   el.oncontextmenu=e=>e.preventDefault();
   el.onclick=e=>{
     const b=e.target.closest('[data-vh]')?.dataset.vh;
     if(this.asking){
       if(b==='confirm')this.exit();
       else if(b==='cancel')this.askExit(false);
       return;
     }
     if(b==='go')this.play();
     else if(b==='pause')this.pause();
     else if(b==='exit')this.askExit(true);
   };
   el.onpointerdown=e=>{
     if(this.mode!=='play'||this.asking||e.button!==0)return;
     const button=e.target.closest('button');
     if(button?.disabled)return;
     const b=button?.dataset.vh;
     if(b==='dash')this.dash=true;
     else if(b==='reload')this.reload=true;
     else if(b==='fire'){this.trigger=e.pointerId;this.tapFire=true}
     else if(b||this.drag)return;
     else{
       this.drag={id:e.pointerId,x:e.clientX,y:e.clientY};
       if(this.turret)this.drag.aim=0;
       // A tap between shared input samples still fires once.
       if(!this.fireButton.disabled&&e.target===this.canvas)this.tapFire=true;
     }
     el.setPointerCapture(e.pointerId);e.preventDefault();
   };
   el.onpointermove=e=>{
     const d=this.drag;
     if(d?.id!==e.pointerId)return;
     const r=this.canvas.getBoundingClientRect();
     if(d.aim!=null){
       // Keep the turret deflected while the gunner holds a steady finger.
       d.aim=clamp((e.clientX-d.x)*5/r.width,-1,1);return;
     }
     this.dx=clamp(this.dx+(e.clientX-d.x)*350/r.width,-44,44);
     this.dy=clamp(this.dy+(e.clientY-d.y)*290/r.height,-40,40);
     d.x=e.clientX;d.y=e.clientY;
   };
   el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{
     if(this.drag?.id===e.pointerId){
       this.drag=null;
       if(e.type==='pointercancel')this.dx=this.dy=0;
     }
     if(this.trigger===e.pointerId)this.trigger=null;
   };
   this.overlay();this.draw();
 }
 resize(){
   const g=this.g,portrait=this.portrait=innerWidth<innerHeight;
   this.el.classList.toggle('vh-tall',portrait);
   g.w=this.canvas.width=portrait?288:400;
   g.h=this.canvas.height=portrait?332:244;
   g.sky=g.skyline=g.backdrop=null;this.dx=this.dy=0;
 }
 overlay(){
   const {mode,g,panel}=this,end=mode==='result',ready=mode==='ready';
   const title=end?g.won?pick('突破封锁','Sector clear'):pick('拦截失败','Intercept failed'):
     ready?name(g.car):pick('已暂停','Paused');
   const goal=pick('击毁','Destroy ')+rival(g.car);
   const objective=end?pick('击毁 ','Kills ')+g.kills+'　·　'+g.score+' PTS':goal;
   const coop=this.opt.coop;
   const info=end?g.won?pick('航道畅通，下一程准备出发。','Route clear. Ready to move on.'):
     g.units.some(p=>p.hp)?pick('目标逃脱。对准青色锁定框开火。','Target escaped. Fire when the cyan lock appears.'):
     pick('装甲损毁。用闪避穿过弹幕。','Hull down. Dash through enemy fire.'):
     g.car?(g.driver===g.gunner?pick('驾驶兼管机枪。拖动驾驶并扫射。','Driver also fires. Drag to steer and fire.'):
       pick('驾驶员拖动转向，机枪手左右拖住瞄准扫射。','Driver drags to steer. Gunner drags sideways and holds to aim and fire.'))+
       pick('机枪连射 20 发后冷却 1.5 秒，松手散热。',' After 20 rounds the MG cools for 1.5s. Release to vent.')+
       (g.rider<0?'':pick('摩托可绕行，8 发后自动换弹。',' Bike can flank. Reloads after 8 shots.')):
     (coop?pick('敌机生命 ×'+g.strength+'。每人一机，独立装甲、弹药和闪避。','Enemy HP ×'+g.strength+'. One jet per pilot. Separate armour, ammo and dash. '):'')+
       pick('拖动飞行并扫射，青环补备弹并刷新闪避。','Drag to fly and fire. Cyan gates refill reserves and reset dash.');
   const tip=pick('避开红线。首领战切到尾随视角，操作不变。','Dodge red lines. Same controls in boss chase view.');
   const wing=g.car?'':`<div class="vh-craft" style="--paint:${g.wing.color}"><canvas width="54" height="48"></canvas>
     <div><b>${factionName(g.faction)}　·　${pick(...g.wing.name)}</b>
     <span>Q　${pick(...g.wing.tip)}</span></div></div>`;
   const keys=this.keysHint;
   const results=end&&g.units.length>1?'<div class="vh-totals">'+g.units.map(u=>{
     const tag=g.car&&!u.bike?pick('战车','Car'):'P'+(u.seat+1);
     return '<span>'+tag+pick(' 伤害 ',' DMG ')+u.hits+'</span>';
   }).join('')+'</div>':'';
   panel.hidden=false;
   panel.innerHTML=`<section><small>${g.car?'HIGHWAY':'ORBIT　·　'+pick(...patterns[g.pattern])}　//　${pad(g.index+1)} – ${pad(g.count)}</small>
     <h2>${title}</h2>${wing}<strong>${objective}</strong>${results}
     <p>${info}${end?'':' '+tip}</p>${end?'':'<div class="vh-keys">'+keys+'</div>'}
     <nav>${end?'':'<button data-vh="exit">'+(coop?pick('全队退出','End session'):pick('退出','Exit'))+'</button>'}
      <button data-vh="go">${ready?pick('出发','Launch'):pick('继续','Continue')} ▶</button></nav></section>`;
   if(coop&&!end&&g.car){
     const list=panel.querySelector('.vh-keys');list.replaceChildren();
     coop.names.forEach((name,i)=>{
       const row=document.createElement('div');
       row.textContent='P'+(i+1)+' '+name+' · '+this.roles[i];
       row.classList.toggle('vh-mine',i===coop.side);list.append(row);
     });
   }
   this.preview=panel.querySelector('canvas')?.getContext('2d');
   this.model();
   panel.querySelector('[data-vh=go]').focus({preventScroll:true});
 }
 model(){
   const c=this.preview;
   if(!c)return;
   c.clearRect(0,0,54,48);
   c.save();c.translate(27,19);
   interceptor(c,this.g,this.opt.reduce?0:floor(this.time));
   c.restore();
 }
 play(){
   if(this.mode==='play'||this.closed)return;
   if(this.mode==='result'){
     this.closed=true;
     this.opt.onFinish(this.g.won,this.g.payout);return;
   }
   sound.play(this.mode==='ready'?'flightLaunch':'select');
   this.mode='play';this.acc=0;this.panel.hidden=true;
 }
 pause(){
   if(this.mode!=='play')return;
   this.keys.clear();this.taps.clear();this.dx=this.dy=0;
   this.drag=this.trigger=null;this.reload=this.dash=this.tapFire=false;
   if(this.opt.coop)return;
   this.mode='pause';this.overlay();
 }
 askExit(show){
   if(!this.opt.coop){this.exit();return}
   // Never pause or change the shared simulation epoch for a local dialog.
   // Release held controls; the party keeps exchanging neutral frames.
   if(show)this.pause();
   this.asking=show;
   this.prompt.hidden=!show;
   const focus=show?this.prompt.querySelector('[data-vh=cancel]'):
     this.mode==='play'?this.exitButton:this.panel.querySelector('[data-vh=go]');
   focus.focus({preventScroll:true});
 }
 exit(){
   if(this.closed)return;
   this.closed=true;this.opt.onExit();
 }
 destroy(){this.closed=true;this.el.remove()}
 blur(){this.pause()}
 key(e){
   if(this.closed||e.repeat)return true;
   const k=e.code;
   if(this.asking){
     if(k==='Escape'||k==='KeyP')this.askExit(false);
     else if(['Tab','ArrowLeft','ArrowRight'].includes(k)){
       const confirm=this.prompt.querySelector('[data-vh=confirm]');
       (document.activeElement===confirm?this.prompt.querySelector('[data-vh=cancel]'):confirm).focus();
     }else if(['Enter','NumpadEnter','Space'].includes(k)){
       if(document.activeElement===this.prompt.querySelector('[data-vh=confirm]'))this.exit();
       else this.askExit(false);
     }
     return true;
   }
   if(k==='Escape'&&this.opt.coop&&this.mode!=='result'){
     this.askExit(true);return true;
   }
   if(this.mode==='play'){
     if(k==='Escape'||k==='KeyP')this.pause();
     else if(k==='KeyQ')this.dash=true;
     else if(k==='KeyR'&&!this.isMG)this.reload=true;
     else{this.keys.add(k);if(this.opt.coop)this.taps.add(k);if(k==='KeyJ'||k==='Space')this.tapFire=true}
   }else if(['Enter','NumpadEnter','Space'].includes(k)){
     if(document.activeElement===this.panel.querySelector('[data-vh=exit]'))this.askExit(true);
     else this.play();
   }else if(k==='Escape'||k==='KeyP'){
     if(this.mode==='ready')this.askExit(true);else this.play();
   }else if(['Tab','ArrowLeft','ArrowRight'].includes(k)){
     const q=this.panel.querySelector('[data-vh=exit]');
     (q&&q!==document.activeElement?q:this.panel.querySelector('[data-vh=go]')).focus();
   }
   return true;
 }
 up(k){this.keys.delete(k)}
 read(){
   const k=(a,b)=>this.keys.has(a)||this.keys.has(b)||this.taps.has(a)||this.taps.has(b);
   let x=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),y=k('KeyS','ArrowDown')-k('KeyW','ArrowUp');
   if(this.drag?.aim!=null){x=this.drag.aim;y=0}
   else if(this.dx||this.dy){
     const d=max(1,hypot(this.dx/2.47,this.dy/2.25));
     x=this.dx/2.47/d;y=this.dy/2.25/d;
     this.dx=d===1?0:this.dx-x*2.47;this.dy=d===1?0:this.dy-y*2.25;
   }
   const fire=!!(this.tapFire||this.drag||this.trigger!=null||k('KeyJ','Space'));
   const input={x,y,fire,reload:!!this.reload,dash:!!this.dash};
   this.taps.clear();this.reload=this.dash=this.tapFire=false;
   return input;
 }
 netInput(){
   const {x,y,fire,reload,dash}=this.read();
   return [round(x*100),round(y*100),+fire+2*reload+4*dash];
 }
 netValid(p){
   return Array.isArray(p)&&p.length===3&&p.every(Number.isInteger)&&abs(p[0])<=100&&abs(p[1])<=100&&p[2]>=0&&p[2]<=7;
 }
 netStep(pads){
   if(this.closed||this.mode!=='play')return;
   if(this.portrait!==(innerWidth<innerHeight))this.resize();
   this.step(this.g.controls(pads));
   this.draw();
 }
 step(input=this.read()){
   this.g.step(input);
   const active=Array.isArray(input)?input[this.g.units.indexOf(this.g.unit(this.opt.coop.side))]:input;
   this.fireButton.classList.toggle('active',!!active?.fire&&!this.fireButton.disabled);
   if(this.g.done){
     if(this.asking)this.askExit(false);
     this.mode='result';sound.play(this.g.won?'win':'lose');this.overlay();
   }
 }
 draw(){
   const {g}=this,p=g.unit(this.side);
   render(this.c,g,this.mode==='ready'?floor(this.time):g.f,this.opt.reduce,p);
   const stats=[
     '◆'.repeat(p.hp)+'◇'.repeat(5-p.hp),
     g.final?pick('首领 ','BOSS ')+round((g.boss?g.boss.hp/g.boss.health:1)*100)+'%':
       g.car?pick('击毁 ','K.O. ')+g.kills:pick('击毁 ','K.O. ')+g.sectorKills+'/'+g.quota+(g.sectorKills>=g.quota?' ✓':''),
     g.car&&!g.final?g.meters+' m':(g.remaining/60).toFixed(1)+'s',
     this.isMG?p.overheat?pick('冷却 ','VENT ')+(p.overheat/60).toFixed(1)+'s':pick('热量 ','HEAT ')+round(p.heat)+'%':
       p.reload?pick('装填中','Reloading'):pad(p.mag)+' / '+(p.bike?'∞':pad(p.reserve)),
     'MG '+['','I','II','III'][p.power]+(g.car?'':'   ◎ '+g.beacons),g.score+' PTS'
   ];
   this.fields.forEach((el,i)=>{if(stats[i]!==el.textContent)el.textContent=stats[i]});
   const cue=!p.hp?(g.final?pick('载具损毁 · 观战中','Hull down · Spectating'):pick('载具损毁 · 下一路标归队','Hull down · Rejoin at next marker')):
     g.cameraCue||(p.overheat?pick('机枪过热 · 暂停射击散热','Overheat · Cooling down'):'');
   const hint=cue||this.keysHint;
   if(this.comms.textContent!==hint){
     this.comms.textContent=hint;
     this.comms.classList.toggle('vh-alert',!!cue);
   }
   this.dashButton.style.setProperty('--cool',100-100*p.cd/cooldown+'%');
   if(this.isMG){
     this.fireButton.classList.toggle('vh-hot',!!p.overheat);
     this.fireButton.style.setProperty('--heat',p.heat+'%');
   }
 }
 tick(t,ms){
   if(this.closed||this.opt.coop&&this.mode==='play')return;
   const rotate=this.portrait!==(innerWidth<innerHeight);
   if(rotate){this.resize();this.pause()}
   if(this.mode==='play'){
     this.acc+=min(ms,100)*.06;
     while(this.acc>=1&&this.mode==='play'){this.acc--;this.step()}
   }else if(this.mode==='ready'){
     this.time+=ms*.06;this.model();
   }
   else if(!rotate)return;
   this.draw();
 }
}
Vehicle.Convoy=Convoy;
Vehicle.projection={follow,at};
Vehicle.art={boss,coupe,bike,truck,pursuit};
window.MugenVehicle=Vehicle;
})();
