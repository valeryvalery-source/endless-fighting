// Boss encounters use an X/Z floor. Y remains the combat rig's height so
// weapons, item use, meter and hero casts share one simulation in both views.
(()=>{
'use strict';
const {abs,min,max,sin,cos,atan2,hypot,PI,round}=Math;
const angle=(a,b)=>atan2(b.z-a.z,b.x-a.x);
const range=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const turn=a=>atan2(sin(a),cos(a));
const pick=(z,e)=>window.I18n?.en?e:z;
const center={x:520,z:0};
const blue='#75ffff',gold='#ffdc68';
// One light reinforcement at 70%, then a pincer at 35%. Use local
// ground creatures and never replace permanent stage guards.
const waves=[.70,.35],guards=[[0,1],[6,4],[8,9],[13,12],[16,17],[20,22],[24,25],[28,31]];
const sets=[
 ['rush','sweep','blast'],['cleave','lunge','sweep'],['blast','cleave','rush'],
 ['rain','sweep','blast'],['rush','lunge','cleave'],['rain','lunge','rush'],
 ['cleave','rain','sweep'],['blast','rain','rush']
];
// Startup, recovery, reach, half angle (or corridor radius), power.
const moves={
 sweep:[39,42,125,1.52,10,'横扫','Sweep'],
 cleave:[62,61,137,.68,17,'重斩','Cleave'],
 lunge:[31,38,184,29,11,'直刺','Lunge'],
 rush:[48,54,256,37,13,'突进','Rush'],
 blast:[64,56,146,PI,15,'震地','Quake'],
 rain:[56,46,73,PI,13,'落雷','Storm']
};
function advance(a,yaw,dist){a.x+=cos(yaw)*dist;a.z+=sin(yaw)*dist}
function bound(a){
 const r=range(center,a);
 if(r>314)advance(a,angle(a,center),r-314);
 if(!a.vy&&!a.freeze)a.y=308;
}
// A card has an approach + opener and a follow-up with its own targeting
// rule. All 64 cards start in each boss's hand. Played cards stay out until
// exhaustion. Taunt overrides both target selections. A parry or posture
// break discards the rest of the card, leaving a full punish window.
const lords=[
 ['深渊引航鱼','Lantern Maw','#54eaff','fan',1.17,0,4,'三叉潮','Trident'],
 ['碎岩螯将','Basalt Claw','#ffad48','shield',.93,1,2,'断层钳','Vice'],
 ['锻炉双锤','Piston Jack','#ff694e','shell',.86,5,5,'双锤砸落','Twin hammers'],
 ['食梦兰','Dream Orchid','#ff8ec2','heal',.94,6,6,'孢子风暴','Bloom'],
 ['霜枝鹿王','Hoarfrost Stag','#9de6ff','dash',1.19,4,1,'冰棱冠','Ice crown'],
 ['风切猎隼','Gale Falcon','#91ffbc','gun',1.28,2,0,'剪翼','Scissors'],
 ['空心教宗','Hollow Pontiff','#f688ff','beam',.96,3,3,'十字裁决','Verdict'],
 ['黑日星仪','Black Orrery','#71acff','nova',.81,7,2,'双重食相','Eclipse'],
 ['缄默重骑','Mute Lancer','#fff286','dash',1.09,5,0,'破阵长矛','Lance charge'],
 ['沙漏毒蝎','Hourglass Scorpion','#c0fa5b','lob',1.08,6,3,'尾针追猎','Stinger']
].map(([zh,en,color,style,speed,opening,finish,art,artEn],lord)=>
 Object.freeze({zh,en,color,style,speed,opening,finish,art,artEn,lord}));
const hands=lords.map(b=>Array.from({length:64},(_,id)=>Object.freeze({
 id,lord:b.lord,open:id>>3,finish:id%8
})));
const first=[
 ['突袭','Dash',35,8],['左镰','Left hook',34,8],['右镰','Right hook',34,8],
 ['分流','Fork',43,9],['猎杀','Ambush',44,9],['重劈','Breaker',49,12],
 ['地雷','Mine',38,9],['蓄势','Channel',53,11]
];
const second=[
 ['穿刺','Stab',29,11],['回身斩','Backswing',34,10],['地裂','Quake',45,13],
 ['交叉锁定','Crossfire',41,11],['三连炮','Battery',42,11],['陨石','Meteor',52,13],
 ['涟漪','Ripple',47,12],['绝式','Finisher',55,14]
];
function scoreCard(m,h,live,card,random){
 const {open:i,finish:j}=card,d=range(m,h);
 const low=live.some(v=>v.hp<v.maxHp*.4);
 const knot=live.some(v=>v!==h&&range(h,v)<96);
 // Weights change as the squad rushes, scatters, camps behind a guard,
 // or spends its stamina. Retained low weights keep all routes playable.
 let score=random()*6;
 if(i===m.opening)score+=1.6;
 if(j===m.finish)score+=1.6;
 if(i===m.lastOpen)score-=5;
 if(j===m.lastFinish)score-=4;
 const opener=[d>165,d<115&&h.bank>=0,d<115&&h.bank<0,d>200,low,h.guard,h.charging,m.enraged];
 const closer=[d>120,d<94,knot,h.dash,h.primary,!knot,h.stamina<34,m.enraged];
 if(opener[i])score+=2.4;
 if(closer[j])score+=2;
 if(i===7||j===7)score+=1.6;
 return score;
}
// The simulation and floor painter consume these exact shapes. Position,
// facing and range are locked at telegraph time, even against a moving party.
function disk(o,r,inner=0){return {x:o.x,z:o.z,reach:r,width:PI,inner,yaw:0}}
function offset(o,yaw,d,side=0){
 return {x:o.x+cos(yaw)*d-sin(yaw)*side,z:o.z+sin(yaw)*d+cos(yaw)*side};
}
function geometry(m,h,live,slot,finish){
 const yaw=angle(m,h),distance=range(m,h),zones=[];
 const spec=(finish?second:first)[slot];
 const a={zh:spec[0],en:spec[1],delay:spec[2],power:spec[3],zones,yaw,
  kind:'arc',hard:finish||slot===5||slot===7,rest:finish?54:12};
 const beam=(reach,width,theta=0,side=0)=>zones.push({
   ...offset(m,yaw,0,side),yaw:yaw+theta,reach,width
 });
 const fan=(reach,width,theta=0)=>beam(reach,width,theta);
 const cross=(p,reach,width,rot)=>{
   for(let i=0;i<2;i++){
     const dir=yaw+rot+i*PI/2;
     zones.push({...offset(p,dir,-reach),yaw:dir,reach:reach*2,width});
   }
 };
 const rush=d=>{a.travel=min(d,max(0,distance-38));a.kind='rush'};
 const point=(forward,side=0)=>offset(m,yaw,forward,side);
 if(slot===7){
   a.zh=m.art;a.en=m.artEn;a.kind='art';
   const k=finish?1:.83;
   // A different silhouette on the floor for every weapon rig.
   switch(m.lord){
     case 0: // Three converging tidal spears.
       for(const i of [-1,0,1])beam(366*k,19,-i*.18,i*60);
       rush(148);break;
     case 1: // Pincers close toward the centre. The rear is open.
       for(const i of [-1,1])zones.push({...point(54,78*i),yaw:yaw-i*1.07,reach:156*k,width:.91});
       break;
     case 2:
       for(const i of [-1,1])zones.push(disk(point(92,58*i),86*k));
       zones.push(disk(m,52*k));break;
     case 3:
       zones.push(disk(m,65));
       for(let i=0;i<6;i++)zones.push(disk(offset(m,yaw+i*PI/3,124),54*k));
       break;
     case 4:
       for(let i=-2;i<=2;i++)beam((270-abs(i)*35)*k,19,i*.34);
       rush(172);break;
     case 5:
       for(const i of [-1,1])beam(258*k,25,-i*.62,i*101);
       fan(124,1.1);rush(181);break;
     case 6:cross(h,171*k,22,0);zones.push(disk(h,66*k));break;
     case 7:zones.push(disk(m,125*k,49),disk(m,291*k,205*k));break;
     case 8:beam(398*k,39);fan(93,1.38);rush(294);break;
     case 9:
       for(const d of [-1,0,1])zones.push(disk(offset(h,yaw,d*80),53*k));
       a.poison=true;break;
   }
 }else if(!finish){
   switch(slot){
     case 0:beam(230,32);rush(192);break;
     case 1:fan(147,1.31,-.69);break;
     case 2:fan(147,1.31,.69);break;
     case 3:for(const i of [-1,1])beam(415,24,i*.15);break;
     case 4:zones.push(disk(h,68));rush(160);break;
     case 5:fan(174,.64);break;
     case 6:zones.push(disk(h,49),disk(m,74));break;
   }
 }else{
   switch(slot){
     case 0:beam(276,22);rush(155);break;
     case 1:fan(159,2.31,.2);break;
     case 2:zones.push(disk(m,162));break;
     case 3:cross(h,142,20,PI/4);break;
     case 4:for(const i of [-1,0,1])beam(411,18,i*.37);break;
     case 5:for(const v of live)zones.push(disk(v,56));break;
     case 6:zones.push(disk(m,214,72));break;
   }
   // Each weapon leaves a second, readable threat on ordinary finishers.
   // This is part of the same contact: overlapping shapes never multi-hit.
   const anchor=m.lure||h;
   switch(m.lord){
     case 0:zones.push(disk(m.wake||m,49));break;             // Decoy at departure
     case 1:fan(129,.64,1.55);break;                          // Right claw
     case 2:zones.push(disk(point(93,-72),59));break;         // Offset piston
     case 3:zones.push(disk(anchor,51));break;                 // Planted seed
     case 4:beam(168,19,.38,-46);break;                       // Crossing antler
     case 5:fan(150,.54,-1.47);break;                         // Wingtip
     case 6:zones.push(disk(live.reduce((l,v)=>range(m,l)>range(m,v)?l:v),41));break;
     case 7:zones.push(disk(m,116,68));break;                  // Inner orbit
     case 8:beam(104,30,PI);break;                            // Spear butt
     case 9:zones.push(disk(offset(h,yaw,47,h.bank<0?-47:47),46));break;
   }
 }
 return a;
}
// Three staggered ice curtains cover the arena. Centres are frozen when
// a curtain appears, leaving paths between adjacent impact circles.
function iceField(h,wave){
 const zones=[],pitch=97,phase=wave===1?pitch/2:0;
 for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){
   const v={x:h.x+i*pitch+phase,z:h.z+j*pitch+phase};
   if(range(v,center)<=348)zones.push(disk(v,32));
 }
 return zones;
}
class Arena{
 constructor(g){
   this.g=g;this.yaw=0;this.pulses=[];this.victory=0;
   this.impacts=[];this.dolly=0;this.kick=null;
   this.theme=g.room.theme;this.call=null;this.calls=0;this.nextCall=0;
   this.random=MugenRoute.random((g.room.seed^g.seed^0x79d35bf)>>>0);
   g.room.platforms=[];
   g.objects=[{kind:'valor',x:444,y:308,z:-71,active:false},{kind:'med',x:564,y:308,z:175,active:false}];
   for(const [i,h] of g.heroes.entries()){
     const d=(i+3-g.slot)%3;
     Object.assign(h,{x:d?378:352,z:d===0?0:d===1?-84:95,y:308,ground:true,face:1,heading:0,stride:0});
   }
   for(const [i,m] of g.mobs.entries()){
     if(m.boss&&!m.rival){
       // The route rotates through ten bodies without repeating a regular
       // boss on the same page, and retrying the room keeps its guardian.
       const shift=((g.seed>>>0)%10+7*(g.level-1)+(g.node?.depth||0))%10;
       Object.assign(m,lords[shift]);
     }
     Object.assign(m,{x:i?575:628,z:i===1?-123:i===2?123:0,y:308,awake:true,
       heading:PI,rethink:m.boss?38:48+i*29,cycle:0,face:-1,nextBlink:142});
   }
   g.notice(pick('自动锁定　·　前后移动，左右绕行','LOCK ON   ·   Advance, retreat or circle'),blue);
   g.banner.life=136;
 }
 lane(x){
   const g=this.g;
   let v=g.player;
   for(const a of [...g.heroes,...g.mobs])if(abs(x-a.x)<abs(x-v.x))v=a;
   return v.z||0;
 }
 target(h){
   const live=this.g.mobs.filter(m=>m.hp);
   const nearest=live.sort((a,b)=>range(a,h)-range(b,h))[0];
   // CPU teammates can peel a nearby attacker without jerking the player's camera.
   if(!this.g.controlled(h)&&nearest?.summoned&&range(nearest,h)<156)return nearest;
   return live.find(m=>m.boss)||nearest;
 }
 contact(h,m,x,w,r,opt){
   const d=range(m,h),forward=(x-h.x)*h.face;
   const delta=abs(turn(angle(h,m)-h.heading));
   if(opt.fieldZ!=null)return hypot(m.x-x,m.z-opt.fieldZ)<=w/2+r*.7;
   if(opt.environment||opt.proc||opt.super&&!opt.meleeSweep){
     // Remote fields are anchored on their target, melee pulses on the caster.
     if(abs(forward)>46&&!opt.knife)return hypot(m.x-x,m.z-this.lane(x))<=w/2+r*.7;
     return d<=abs(forward)+w/2+r*.7;
   }
   if(forward<2)return d<=w/2+r*.7;
   return d<=forward+w/2+r*.7&&(delta<1.22||d<39);
 }
 aim(p){
   if(p.opt.bank){Object.assign(p,p.opt.bank);return}
   const h=p.h,m=this.target(h);
   const dir=Math.sign(p.vx)||h.face,offset=(p.x-h.x)*dir;
   if(m&&!p.vx&&p.vy){p.z=h.action?.mark?.z??m.z;p.vz=0;return}
   if(m&&p.opt.art==='shaker'&&p.opt.pull){
     p.x=m.x;p.z=m.z;p.vx=(h.x-p.x)/12;p.vz=(h.z-p.z)/12;return;
   }
   if(abs(offset)>58&&m){p.z=h.action?.mark?.z??m.z;p.vz=0;return}
   const a=(m?angle(h,m):h.heading)+(dir===h.face?0:PI);
   const speed=abs(p.vx);
   p.x=h.x+offset*cos(a);p.z=h.z+offset*sin(a);p.vx=cos(a)*speed;p.vz=sin(a)*speed;
   if(m&&(p.opt.kind==='bullet'||p.opt.kind==='edgeWave')&&!p.opt.gravity)p.vy=(p.vy||0)*.35;
 }
 // Store strikes in floor coordinates. The camera can turn or tag while
 // the effect is still visible. One flash per victim per tick, even on a spread.
 record(b,kind,color,force,side,alt,hero=true){
   const g=this.g,t=g.t;
   const previous=this.impacts.find(e=>e.t===t&&e.b===b);
   if(previous&&previous.force>=force)return;
   const e={b,t,x:b.x,z:b.z,alt,kind,color,force,side};
   if(previous)this.impacts.splice(this.impacts.indexOf(previous),1);
   this.impacts.push(e);
   if(this.impacts.length>16)this.impacts.shift();
   if(hero&&(!this.kick||this.kick.t!==t||force>this.kick.force))this.kick=e;
   if(b.type!=null)b.reaction={t,age:b.age,side,force};
 }
 impact(h,m,o,damage,guard,broken){
   const g=this.g,player=g.controlled(h),ko=m.boss&&!m.hp;
   if(m.boss){
     m.chip=Math.max(m.chip||0,m.hp+damage);
     m.chipAt=g.t;
   }
   if(!ko&&(o.dot||o.environment||o.proc||!player&&!broken))return;
   const cast=o.attackKey||h.action?.key;
   const heavy=cast==='K',superHit=o.super&&damage>=26;
   const slam=o.meleeSweep&&heavy&&(h.meleeId==='axe'||h.meleeId==='great')&&o.knife;
   const side=h.action?.reverse||h.route==='JJ'?-1:1;
   const kind=ko?'finish':o.parry?'parry':broken?'break':guard?'guard':
     slam?'slam':o.projectile?'shot':o.meleeSweep&&!o.knife&&h.system==='fist'?'fist':'cut';
   const force=ko?1.65:broken||o.parry?1.25:guard?.42:slam||superHit?1:heavy?.84:o.projectile?.38:.61;
   if(player&&m.hp&&!guard&&!o.projectile&&o.meleeSweep){
     // A planted strike has a brief contact pause and a weak-point pulse.
     // Cap repeated mini-stops on a continuous multi-hit animation.
     if(g.t-(this.lastContact??-30)>=9){
       g.freeze=max(g.freeze,heavy?4:2);this.lastContact=g.t;
     }
   }
   if(m.lord!=null)m.recoilYaw=angle(h,m);
   this.record(m,kind,ko?gold:o.parry?blue:o.color||gold,force,side,m.boss?38:23,player||ko);
   if(ko||!player)return;
   if(slam||broken||o.parry||superHit){
     g.freeze=max(g.freeze,broken?7:slam||o.parry?6:5);
     if(!o.parry&&(slam||broken))g.sfx(broken?'arenaBreak':'arenaSlam');
   }
 }
 defend(h,blocked,counter,broken,heavy){
   const force=counter?1.25:blocked?.5:broken?1.15:heavy?.95:.63;
   this.record(h,counter?'parry':blocked?'guard':'hurt',blocked?blue:'#ff7662',force,-1,29);
   if(counter)this.g.freeze=max(this.g.freeze,6);
 }
 cancel(m){m.plan=m.card=null;m.follow=false;m.tell=m.swing=0;m.exposed=0;m.rethink=14}
 // The same world-space shape is drawn on the floor and tested on impact.
 inside(a,h){
   if(a.zones)return a.zones.some(v=>this.inside(v,h));
   const d=range(a,h),da=abs(turn(angle(a,h)-a.yaw));
   if(a.width>PI)return d*cos(da)>=-12&&d*cos(da)<=a.reach+10&&abs(d*sin(da))<a.width+7;
   return (!a.inner||d+8>=a.inner)&&d<a.reach+8&&(da<=a.width||d<19);
 }
 // All actions can be read from the first frame. Heat accelerates the
 // recovery more than the tell, preserving at least 22 frames to respond.
 // Only human seats add pressure. AI substitutes, a downed player or
 // a different local camera must not change the rules mid-attack.
 get extraPilots(){return max(0,(this.g.coop?.names.filter(Boolean).length||1)-1)}
 pace(m){return m.boss?1.16+.06*this.extraPilots:1}
 tempo(t,limit=22,m){
   return max(limit,round(t/((this.g.attackRate||1)*(m?this.pace(m):1))));
 }
 power(m,base){return m.boss?round(base*(1.10+.04*this.extraPilots)):round(base*.59)}
 // Lock the exit and the entire danger lane before moving. At the rail
 // try a rear flank instead. Never put the boss on top of a squad member.
 blink(m,live){
   const g=this.g,players=g.heroes.filter(h=>h.hp&&g.controlled(h));
   if(!players.length)return false;
   const i=m.blinks||0,h=MugenSquad.taunt(g,m)||players[i%players.length];
   const away=angle(m,h);
   m.nextBlink=m.age+32;
   for(const side of [0,.66,-.66,1.14,-1.14]){
     const exit=offset(h,away+side,90);
     if(range(center,exit)>309||live.some(f=>range(exit,f)<48))continue;
     const yaw=angle(exit,h),before=18,after=this.tempo(47,34,m);
     const a={...exit,yaw,kind:'blink',zh:'折跃斩',en:'Rift cut',source:{x:m.x,z:m.z},
       target:h.kit,reach:154,width:29,power:11,hard:true,rest:58,arrival:after,wind:before+after};
     m.plan=a;m.tell=m.wind=a.wind;m.vx=0;m.skill='leap';m.blinks=i+1;
     m.nextBlink=m.age+this.tempo(420,258,m);
     g.sfx('chargeStart');
     return true;
   }
   return false;
 }
 arrive(m){
   const a=m.plan,g=this.g;
   g.ring(m.x,299,'#ef8aff',67,m.z);
   m.x=a.x;m.z=a.z;m.heading=a.yaw;m.face=cos(a.yaw)<0?-1:1;
   g.ring(m.x,299,blue,61,m.z);g.sfx('blink');
 }
 declare(m,plan){
   m.wind=m.tell=plan.wind=this.tempo(plan.delay*(m.enraged?.89:1),22,m);
   m.plan=plan;
   m.skill=plan.kind==='rush'?'leap':plan.kind==='arc'?'slash':'nova';
   m.heading=plan.yaw;m.face=cos(m.heading)<0?-1:1;m.vx=0;
   this.g.sfx('chargeStart');
 }
 blizzard(m,h,wave=0){
   if(!wave){
     m.iceOrigin={x:h.x,z:h.z};m.icePhase=!!m.enraged;
     this.g.notice(pick('周姐 · 冰锥暴雨　躲开蓝圈！','ICE STORM   ·   EVADE THE BLUE CIRCLES'),'#88f8ff');
     this.g.banner.life=54;this.g.sfx('zhouDrop');
   }
   this.declare(m,{x:m.x,z:m.z,zones:iceField(m.iceOrigin,wave),kind:'ice',wave,
     zh:'冰锥暴雨 '+(wave+1)+'/3',en:'Icicles '+(wave+1)+'/3',
     delay:wave?47:78,power:6,hard:true,rest:72,yaw:m.heading});
 }
 choose(m,h,live){
   if(!m.hand?.length)m.hand=hands[m.lord].slice();
   let chosen=0,best=-Infinity;
   for(const [i,card] of m.hand.entries()){
     const score=scoreCard(m,h,live,card,this.random);
     if(score>best){best=score;chosen=i}
   }
   return m.hand.splice(chosen,1)[0];
 }
 pattern(m,h,live){
   const g=this.g;
   if(!m.card){
     m.card=this.choose(m,h,live);
     m.lastOpen=m.card.open;m.lastFinish=m.card.finish;
     m.approach=0;m.follow=false;m.cycle++;
   }
   const {open,finish}=m.card;
   const taunt=MugenSquad.taunt(g,m);
   if(!taunt){
     if(m.follow&&finish===4||!m.follow&&open===3)
       h=live.reduce((a,b)=>range(m,a)>range(m,b)?a:b);
     else if(m.follow&&finish===0||!m.follow&&open===4)
       h=live.reduce((a,b)=>a.hp/a.maxHp<b.hp/b.maxHp?a:b);
     else if(m.follow&&finish===3||!m.follow&&open===6)h=live.find(b=>b.charging)||h;
   }else h=taunt;
   const yaw=m.heading=angle(m,h),d=range(m,h);
   m.face=cos(yaw)<0?-1:1;
   // Eight movement policies: charge, two flanks, retreat, leap on the
   // weakest, close for a guard break, bait a cast and the weapon stance.
   if(!m.follow){
     const n=m.approach++,tight=d<112,flank=open===1||open===2;
     const limit=[193,118,118,310,202,123,265,127][open];
     if(n<142&&(d>limit||flank&&n<25||open===3&&d<164&&n<21||open===6&&n<14)){
       const v=(m.enraged?2.5:2.04)*m.speed*(g.attackRate||1)*this.pace(m);
       const side=flank?(open===2?-1:1)*(tight?1.5:.52):
         open===3&&d<164?PI:open===6&&n<14?1.75:open===7?sin(m.age*.09)*.45:0;
       advance(m,yaw+side,v*(open===0||open===4?1.35:1));
       m.vx=m.face*v;bound(m);return;
     }
   }
   if(!m.follow){m.lure={x:h.x,z:h.z};m.wake={x:m.x,z:m.z}}
   this.declare(m,{...geometry(m,h,live,m.follow?finish:open,m.follow),
     x:m.x,z:m.z,card:m.card.id,follow:m.follow,move:m.follow?finish:open});
 }
 wind(m,h,kind){
   const [delay,rest,reach,width,power,zh,en]=moves[kind];
   const wind=this.tempo((delay+(m.boss?0:5))*(m.enraged?.88:1),22,m);
   const yaw=angle(m,h),spot=kind==='rain'?h:m;
   m.wind=m.tell=wind;
   m.plan={x:spot.x,z:spot.z,yaw,kind,reach,width,rest,power,wind,zh,en};
   m.skill=kind==='blast'||kind==='rain'?'nova':kind==='cleave'||kind==='rush'?'leap':'slash';
   m.heading=yaw;m.vx=0;this.g.sfx('chargeStart');
 }
 hit(m){
   const a=m.plan,g=this.g;
   m.plan=null;
   const hard=a.hard||['blast','cleave','rush'].includes(a.kind);
   m.swing=15;m.exposed=this.tempo(a.rest*(m.enraged?.8:1),8,m);m.rethink=9;
   m.recent=a;
   this.pulses.push({...a,life:16});
   let parried=false,evaded=false;
   for(const h of g.heroes){
     if(!h.hp||!this.inside(a,h))continue;
     // A late dodge must cross a real strike. Existing invulnerability,
     // standing outside the mark and the tail of a roll do not qualify.
     if(m.boss&&g.controlled(h)&&h.inv&&h.dash&&h.evasion-h.dash<6){
       evaded=true;h.stamina=min(100,h.stamina+12);h.rushCD=0;
       g.ring(h.x,304,blue,58,h.z);g.sfx('blink');
       g.notice(pick('精准闪避 · 突击就绪','PERFECT EVADE  ·  RUSH READY'),blue);
       g.banner.life=44;
     }
     const frontal=a.kind==='ice'||abs(turn(angle(h,m)-h.heading))<1.5;
     if(frontal&&h.guard&&h.guardAge<=9&&!h.inv)parried=true;
     g.hurt(h,this.power(m,a.power),m.x,{attacker:m,frontal,heavy:hard,push:hard?6:3,poison:a.poison});
   }
   if(!parried&&a.kind==='rush')advance(m,a.yaw,a.travel??a.reach*.72);
   if(a.kind==='ice'){
     for(const z of a.zones)if(range(z,g.player)<180)g.burst(z.x,302,'#8ffaff',3,z.z);
     if(!parried&&!m.broken&&m.hp&&a.wave<2){
       this.blizzard(m,g.player,a.wave+1);m.exposed=0;
     }
   }
   if(m.card){
     if(m.follow||parried||evaded||m.broken||!m.hp){m.card=null;m.follow=false}
     else{m.follow=true;m.rethink=0}
   }
   if(evaded&&a.kind!=='ice')m.exposed=max(m.exposed,48);
   if(parried){m.exposed=max(m.exposed,66);g.ring(m.x,265,blue,55)}
   bound(m);
   g.burst(m.x,288,m.color,11);g.sfx(parried?'parry':hard?'sunquake':'cleave');
   if(hard)g.shake=max(g.shake,4);
 }
 reinforce(boss){
   const g=this.g;
   if(!boss){
     this.call=null;
     for(const m of g.mobs)if(m.summoned&&m.hp){
       m.hp=0;
       g.burst(m.x,m.y-22,'#c89aff',10);
     }
     return;
   }
   if(this.call){
     const {pads}=this.call;
     if(--this.call.left)return;
     this.call=null;
     for(const [i,pad] of pads.entries()){
       const m=g.spawn(pad.type,pad.x,308);
       const yaw=angle(pad,g.player);
       Object.assign(m,{z:pad.z,heading:yaw,awake:true,summoned:true,
         face:cos(yaw)<0?-1:1,rethink:29+i*18,cycle:i});
       g.burst(m.x,288,m.color,9);
     }
     g.sfx('launch');
     return;
   }
   if(this.calls>=waves.length||g.t<this.nextCall||boss.hp>boss.maxHp*waves[this.calls]||
      boss.stun||boss.freeze||boss.tell)return;
   const companions=g.mobs.filter(m=>!m.boss&&m.hp);
   const count=min(this.calls+1,2-companions.filter(m=>m.summoned).length,3-companions.length);
   if(count<=0)return;
   const pads=[],p=g.player,dir=angle(p,boss);
   for(let i=0;i<count;i++){
     // Project onto the player's forward flanks, then find clear footing even
     // when the party has the boss pinned against the outer rail.
     const side=(i===0?1:-1)*(this.calls===0?1:-1);
     let best,score=-Infinity;
     for(const a of [.72,1.04,.42,1.42,1.84,2.18]){
       const v={x:p.x,z:p.z};
       advance(v,dir+side*a,min(235,max(157,range(p,boss)+33)));
       bound(v);
       const d=min(...[...g.heroes,...g.mobs,...pads].filter(t=>t.hp!==0).map(t=>range(v,t)));
       const quality=min(94,d)-abs(.72-a)*19;
       if(quality>score){best=v;score=quality}
     }
     best.type=guards[this.theme][(i+this.calls)%2];
     pads.push(best);
   }
   this.call={pads,left:72,duration:72};this.calls++;this.nextCall=g.t+252;
   boss.vx=0;
   g.notice(pick('首领召援  ·  留意光圈','REINFORCEMENTS  ·  WATCH THE RIFTS'),'#efacff');
   g.banner.life=72;g.sfx('chargeStart');
 }
 enemy(m){
   const g=this.g;
   m.age++;
   for(const k of ['flash','venom','stun','freeze','swing'])if(m[k])m[k]--;
   if(!m.boss&&!m.freeze&&(m.vy||m.y<308)){
     m.vy+=.46;m.y=Math.min(308,m.y+m.vy);
     if(m.y===308)m.vy=0;
   }
   if(m.burn&&!(--m.burn%24))g.damage(m.burner,m,3,{dot:true,noMeter:m.noBurnMeter,color:'#ff6d34'});
   if(!m.hp||m.freeze||m.stun||MugenSquad.inSignal(g,m)&&m.age%5<2)return;
   if(m.boss&&!m.enraged&&m.hp<m.maxHp*.48){
     m.enraged=true;g.notice(pick('二阶段 · 攻势加速','PHASE II  ·  FASTER STRIKES'),'#ff8178');
     g.sfx('finisher');g.ring(m.x,275,'#ff623c',100);
   }
   if(m.boss&&this.call)return;
   if(m.tell){
     if(!--m.tell)this.hit(m);
     else if(m.plan?.kind==='blink'&&m.tell===m.plan.arrival)this.arrive(m);
     return;
   }
   if(m.exposed){m.exposed--;return}
   const living=g.heroes.filter(h=>h.hp);
   if(!living.length)return;
   const nearest=living.sort((a,b)=>range(a,m)-range(b,m))[0];
   const aim=MugenSquad.taunt(g,m)||(range(g.player,m)<164&&g.player.hp&&m.cycle%3!==1?g.player:nearest);
   const d=range(m,aim),yaw=m.heading=angle(m,aim);
   m.face=cos(yaw)<0?-1:1;
   if(m.rethink){m.rethink--;m.vx=0;return}
   if(m.rival==='zhou'&&(m.cycle%5===2||m.enraged&&!m.icePhase)){
     this.blizzard(m,aim);m.cycle++;return;
   }
   if(m.boss&&!m.card&&m.cycle&&m.age>=m.nextBlink&&this.blink(m,living))return;
   if(m.lord!=null){this.pattern(m,aim,living);return}
   const deck=m.rival==='zhou'?['rush','sweep','blast','cleave']:m.rival==='x'?['lunge','rush','cleave','rain']:sets[m.type-32];
   const skill=m.boss?deck[m.cycle%deck.length]:m.cycle%2?'lunge':'sweep';
   if(skill==='rain'||d<moves[skill][2]*.84){
     this.wind(m,aim,skill);m.cycle++;
   }else{
     const v=(m.enraged?1.82:1.37)*(m.speed||1)*this.pace(m);
     advance(m,yaw+sin(m.age*.044)*.45,v);m.vx=m.face*v;bound(m);
   }
 }
 ally(h,i,m){
   if(!m)return {};
   const d=range(m,h),a=h.age+i*37,g=this.g;
   const ranged=MugenGear.usesAmmo(h)&&MugenGear.usable(h);
   if(m.plan&&m.tell<=12&&this.inside(m.plan,h)&&!h.busy&&a%4!==1)
     return {guard:true};
   const reach=ranged?170:h.knife?MugenGear.blades[h.meleeId].range*.82:59;
   const hold=d<reach+15;
   const kit=h.slots.findIndex(key=>key!=='empty'&&!MugenGear.usesAmmo(h,key));
   if(kit>=0&&MugenGear.usesAmmo(h)&&(!ranged||d<70))return {weaponSlot:kit};
   if(!hold&&range(h,g.player)>390)advance(h,angle(h,g.player),1.4);
   return MugenSquad.supportAI(g,h,d,{jPress:!!h.talents?.pursuit&&!hold&&a%20===0,
    advance:d>reach?1:0,strafe:d<reach*.7?(i%2?1:-1):0,j:hold&&a%58<9,
    k:hold&&!ranged&&a%170>=136,l:hold&&!h.cd&&a%93<4,u:d<147&&h.energy>=100});
 }
 fighter(h,keys){
   const g=this.g,m=this.target(h);
   const yaw=m?angle(h,m):h.viewYaw??this.yaw;
   const face=cos(yaw)<0?-1:1;
   const u=keys.advance||0,v=keys.strafe||0;
   const prev=h.x,push=h.drift;
   h.drift=0;
   h.heading=yaw;
   const was=h.dash;
   // Reuse the side-view move clock, then resolve its displacement in
   // the aiming frame. Dodge direction is fixed until the feet land.
   g.move(h,{...keys,jump:false,drop:false,dir:u*face,face});
   const step=(h.x-prev)*face;
   h.x=prev;
   if(h.dash){
     if(!was)h.evadeYaw=yaw+atan2(v,u||(!v?-1:0));
     advance(h,h.evadeYaw,abs(step));
   }else if(h.rush){
     // The lock already accounts for both axes. A diagonal input should
     // neither divide the approach speed nor add a strafe term.
     advance(h,yaw,step);
   }else{
     const f=max(1,hypot(u,v));
     const weight=h.knife&&!h.rulerMode?MugenGear.blades[h.meleeId].weight:0;
     const pace=(1-weight*.016)*(h.load?.speed||1)*(h.charging?.6:h.busy?.32:1)*(h.guard?.3:1);
     advance(h,yaw,step/f);if(!h.stun)advance(h,yaw+PI/2,3.12*pace*v/f);
   }
   if(push){
     advance(h,h.knockYaw??(yaw+PI),push);
     h.drift=push*.71;
   }
   if(m&&range(h,m)<42&&h.action?.toss?.m!==m)advance(h,angle(m,h),42-range(h,m));
   bound(h);
   h.marching=!!(u||v||h.rush)&&!h.stun&&!h.busy;h.bank=h.rush?0:v*.55;
   if(h.marching)h.stride+=h.rush?2.42:u<0?-.68:.74;
 }
 step(k,pilots=[{h:this.g.player,k}]){
   const g=this.g;
   this.pulses=this.pulses.filter(a=>--a.life>0);
   this.impacts=this.impacts.filter(e=>g.t-e.t<22);
   if(this.kick&&g.t-this.kick.t>=16)this.kick=null;
   for(const m of g.mobs)if(m.chip>m.hp&&g.t-m.chipAt>13)
     m.chip=max(m.hp,m.chip-m.maxHp*.012);
   for(const {h,k} of pilots)if(h.hp){
     const aim=h.dash||h.rush?-1:h.action?.key==='U'?.85:h.charging?.85*h.charge:h.guard?.32:0;
     const prev=g.coop?h.viewDolly||0:this.dolly;
     const dolly=prev+(aim-prev)*.14;
     if(g.coop)h.viewDolly=dolly;
     if(h===g.player)this.dolly=dolly;
     this.fighter(h,{...k,advance:Number(!!k.jump)-Number(!!k.drop),strafe:k.dir||0});
   }
   for(const [i,h] of g.heroes.entries()){
     if(!h.hp&&h.steveAssist)MugenSquad.guest(g,h);
     if(h.hp&&!g.controlled(h))this.fighter(h,this.ally(h,i,this.target(h)));
   }
   for(const m of g.mobs)if(m.hp&&(!m.summoned||!g.bossDown))this.enemy(m);
   g.missiles();
   for(const o of g.objects)if(!o.active&&o.z===undefined)o.z=this.lane(o.x);
   if(g.player.hp||g.coop)g.devices(k,pilots);
   this.reinforce(g.mobs.find(m=>m.boss&&m.hp>0));
   g.mobs=g.mobs.filter(m=>m.hp>0);
   if(!g.checkLead())return;
   const target=this.target(g.player);
   if(target){
     // Each pilot orbits the same lock from their own shoulder camera.
     for(const {h} of g.coop?pilots:[{h:g.player}]){
       const prev=g.coop?h.viewYaw||0:this.yaw;
       const diff=turn(angle(h,target)-prev);
       const yaw=prev+Math.sign(diff)*min(abs(diff)*.32,.21);
       if(g.coop)h.viewYaw=yaw;
       if(h===g.player)this.yaw=yaw;
     }
   }else{
     if(!this.victory){g.sfx('win');g.open=true;g.notice(pick('首领击破','BOSS DOWN'),gold)}
     if(++this.victory>=83||this.victory>=26&&pilots.some(({h,k})=>h.hp&&k.use))g.depart();
   }
 }
}
Object.assign(Arena,{lords,hands,geometry});
window.MugenArena=Arena;
})();
