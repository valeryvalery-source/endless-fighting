// Mugen runs at the same 60 Hz as Duel. A room entry, not a live physics
// frame, is the persistence boundary. Death and rewards are separate states.
(() => {
'use strict';
const R=MugenRoute,clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),sgn=v=>v<0?-1:1;
const pick=(zh,en)=>window.I18n?.en?en:zh;
const dist=(h,m)=>Math.hypot(h.x-m.x,(h.y-m.y)*1.35);
const gold='#ffe275',cyan='#72ffff',red='#ff765f',mint='#77ff9c';
const dec=(a,k)=>{if(a[k]>0)a[k]--};
class Run {
 constructor(ids,save,events={}){
   this.events=events;
   this.ids=[...ids];
   this.depot=new MugenDepot(this,save?.depot);
   this.perks=save?.perks.slice()||R.traits.map(()=>0);
   this.t=0;this.freeze=0;this.shake=0;this.lastSound={};
   this.slot=save?.slot??0;
   this.level=save?.level||1;this.index=save?.index||0;
   this.score=save?.score||0;this.kills=save?.kills||0;
   this.rooms=save?.rooms||0;this.bestCombo=save?.combo||0;
   this.elapsed=save?.elapsed||0;this.state='run';
   this.risk=save?.risk===1?1:0;
   this.stop=save?.stop||'';
   this.enter(save?.party,true);
   if(this.depot.ticket)this.depot.finish(0);
   if(this.depot.gift||this.depot.receipt)this.stop='arcade';
   if(save?.upgrade)this.reward();
 }
 static compare(a,b){
   return b.cleared-a.cleared||b.rooms-a.rooms||b.score-a.score||a.elapsed-b.elapsed;
 }
 get player(){return this.heroes[this.slot]}
 get record(){
   return {cleared:this.level-1,rooms:this.rooms,index:this.index,score:this.score,kills:this.kills,
    combo:this.bestCombo,elapsed:this.elapsed,ids:this.ids.slice()};
 }
 party(){return this.heroes.map(({hp,energy,cd,primary,ammo,knife})=>({hp,energy,cd,primary,ammo,knife}))}
 snapshot(){
   return {...this.record,slot:this.slot,level:this.level,party:this.party(),perks:this.perks.slice(),depot:this.depot.snapshot(),stop:this.stop,risk:this.risk,upgrade:this.state==='upgrade'};
 }
 checkpoint(){this.entry=this.snapshot();this.events.save?.(this.entry)}
 // Purchases are permanent within a run but never checkpoint mid-fight
 // kills or score. The room receipt set prevents double-paying on reload.
 bankKit(){
   this.entry.depot=this.depot.snapshot();
   this.events.save?.(this.entry);
 }
 enter(party,restoring=false){
   if(!restoring)this.depot.paid.clear();
   this.serial=0;
   const room=this.room=R.make(this.level,this.index);
   this.rank=room.rank;
   this.heat=Math.min(1,(this.level-1)/12+this.index*.012);
   this.rand=R.random(room.seed+2813);
   this.t=0;this.freeze=this.shake=this.cam=this.wave=this.nextWave=this.tagCD=this.door=0;
   this.chain=this.comboTime=this.roomHits=this.roomPoints=this.relay=0;
   this.lastSound={};this.effects=[];this.mobs=[];this.shots=[];
   this.prompt=null;this.open=false;this.banner=null;this.state='run';
   this.heroes=this.ids.map((id,i)=>{
     const h=MugenSquad.make(id),s=party?.[i];
     h.maxHp+=this.perks[3]*20;
     return this.depot.bind(Object.assign(h,{x:i===this.slot?160:i===(this.slot+1)%3?95:43,
       hp:s?clamp(s.hp,0,h.maxHp):h.maxHp,energy:s?s.energy:40,cd:s?s.cd:0,
       jumpCount:0,bufferJump:0,dash:0,dashCD:0,drop:0,coyote:0,pad:0,rescue:0,blink:0,
       inv:30,guardAge:0,stun:0,drift:0,prev:{},wasGround:true,
       ammo:s?.ammo??18,primary:s?.primary??true,knife:s?.knife||false}),i);
   });
   this.objects=room.objects;
   const stash=room.platforms.filter(p=>!this.objects.some(o=>o.y===p.y&&o.x>=p.x&&o.x<=p.x+p.w));
   const shelf=stash.find(p=>p.y>195)||stash[0];
   const x=shelf?shelf.x+shelf.w/2:room.exit-92;
   this.objects.push({kind:'ammo',x,y:shelf?.y??308,active:false});
   this.charges=[];
   if(room.shift)this.notice(pick(...R.shifts[room.shift]),room.shift<=2?red:mint);
   this.waveIn();
   this.entry=this.snapshot();
 }
 waveIn(){
   for(const a of this.room.waves[this.wave++])this.spawn(a.type,a.x,a.y,a.elite);
   if(this.wave>1){
     this.notice(pick('增援抵达','Reinforcements'),red);
     this.sfx('round');
   }
 }
 spawn(type,x,y,elite=false){
   const def=MugenBeasts.list[type],boss=type>=32;
   const scale=1+Math.min(1.2,(this.level-1)*.069)+Math.sqrt(this.rank-1)*.42+Math.max(0,this.rank-2)*.26;
   const hp=Math.round(def.hp*scale*(boss?(this.room.major?665:448):elite?95:36));
   const m={...def,serial:++this.serial,type,boss,x,y,elite,face:-1,hp,maxHp:hp,vx:0,vy:0,age:0,freeze:0,
     tell:0,swing:0,flash:0,stun:0,burn:0,awake:this.wave>1,shield:0};
   this.mobs.push(m);
   if(this.t>0)this.ring(m.x,m.y-24,red,40);
   return m;
 }
 ground(x,y){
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
 sfx(key){
   if(this.lastSound[key]>this.t-4)return;
   this.lastSound[key]=this.t;
   this.events.sfx?.(key);
 }
 notice(text,color=gold){this.banner={text,color,life:78}}
 fx(kind,x,y,color,life,extra={}){
   this.effects.push({kind,x,y,color,life,total:life,vx:0,vy:0,...extra});
 }
 ring(x,y,color,r){this.fx('ring',x,y,color,17,{r})}
 label(x,y,text,color=gold){this.fx('label',x,y,color,43,{vy:-.54,text:String(text)})}
 burst(x,y,color,n=10){
   for(let i=0;i<Math.min(n,22);i++){
     const a=this.rand()*Math.PI*2,s=1+this.rand()*4;
     this.fx('spark',x,y,i%4?color:'#fffdea',9+Math.floor(this.rand()*11),{vx:s*Math.cos(a),vy:s*Math.sin(a)-1.4});
   }
 }
 gain(h,n){h.energy=Math.min(100,h.energy+n*(1+.25*this.perks[1]))}
 heal(h,n){
   if(h.hp<=0)return;
   n=Math.min(h.maxHp-h.hp,Math.ceil(n));
   if(n>0){h.hp+=n;this.label(h.x,h.y-59,'+'+n,mint);this.ring(h.x,h.y-24,mint,26)}
 }
 swap(i,forced=false){
   const h=this.heroes[i];
   if(!h||h.hp<=0||i===this.slot||(!forced&&this.tagCD))return;
   if(!forced&&(this.player.stun||this.player.dash))return;
   this.player.guard=false;this.slot=i;
   this.tagCD=forced?0:42;
   if(!forced&&this.room.shift===4)h.cd=0;
   if(!forced&&h.book.relay&&!(h.reloadAt>this.t)){
     h.ammo=Math.min(h.maxAmmo,h.ammo+2*h.book.relay);h.reloadAt=this.t+360;
   }
   h.inv=Math.max(h.inv,20);
   h.stun=h.dash=0;h.prev={};
   this.ring(h.x,h.y-28,cyan,56);this.sfx('switch');this.sfx('blink');
   this.label(h.x,h.y-73,'1P',cyan);
   if(!forced&&this.perks[7]){
     this.ring(h.x,h.y-25,gold,93);this.strike(h,h.x,h.y-25,178,115,11*this.perks[7],{color:gold,stun:7,push:3});
   }
   this.events.swap?.(h);
 }
 hurt(h,damage,sourceX,opt={}){
   if(h.hp<=0||h.inv||h.dash||this.open)return false;
   const blocked=h.guard&&(sourceX-h.x)*h.face>=-5;
   const counter=blocked&&h.guardAge<=10;
   const mult=(1.22+this.heat*.7+(this.rank-1)*.24)*(this.risk?1.18:1);
   const shield=!blocked&&h.book.shield&&!h.protectedOnce?h.book.shield:0;
   if(shield){h.protectedOnce=true;this.ring(h.x,h.y-26,cyan,44)}
   const loss=blocked?0:Math.max(1,Math.round(damage*mult*(h===this.player?1:.64)*(1-.3*shield)));
   h.hp=Math.max(0,h.hp-loss);
   h.inv=blocked?8:27;
   if(blocked){
     this.burst(h.x+15*h.face,h.y-36,cyan);this.sfx(counter?'parry':'block');
     if(counter){
       this.label(h.x,h.y-57,pick('弹反','PARRY'),cyan);
       this.gain(h,14);this.ring(h.x,h.y-32,cyan,68);
       this.strike(h,h.x,h.y-26,134,78,14,{stun:35,push:4,color:cyan});
     }
     return false;
   }
   h.stun=opt.stun??10;
   h.drift=sgn(h.x-sourceX)*(opt.push??3);
   h.blink=9;
   this.label(h.x,h.y-50,'−'+loss,red);this.sfx('hit');
   this.burst(h.x,h.y-30,red,6);
   this.gain(h,loss*.68);
   this.roomHits++;
   if(h===this.player){
     this.chain=this.comboTime=this.relay=0;
     this.shake=5;this.freeze=3;
   }
   if(!h.hp){
     h.vx=h.vy=h.drive=0;h.stun=h.inv=0;h.y=this.ground(h.x,h.y);
     this.sfx('ko');this.ring(h.x,h.y-33,red,48);
   }
   return true;
 }
 damage(h,m,base,opt={}){
   if(m.hp<=0)return;
   const cpu=h!==this.player;
   const guard=m.shield>0&&(h.x-m.x)*m.face>0;
   const n=Math.max(1,Math.round(base*(m.venom?1.25:1)*(opt.boost||1)*(guard?.35*(opt.vsShield||1):1)*(cpu?.58*(1+.2*this.perks[6]):1)*(1+.15*this.perks[0])));
   const direction=sgn(m.x-h.x);
   m.hp=Math.max(0,m.hp-n);m.flash=5;m.awake=true;
   if(!m.boss&&!guard&&!opt.dot){
     m.stun=Math.max(m.stun,Math.round((opt.stun??7)*(m.elite?.5:1)));
     m.vx=(opt.pull?-5.7:opt.push??2.3)*direction;
   }
   if(!opt.dot){
     m.freeze=Math.max(m.freeze,Math.round((opt.freeze||0)*(m.boss?.15:1)));
     if(opt.burn){m.burn=opt.burn;m.burner=h}
     if(!opt.super)this.gain(h,Math.min(n*.48,8));
     this.comboTime=96;this.chain++;this.bestCombo=Math.max(this.chain,this.bestCombo);
     // Only heroes actually driven by the player can extend a tag chain.
     if(!cpu&&!(this.relay&(1<<this.slot))){
       const first=!this.relay;
       this.relay|=1<<this.slot;
       if(!first){
         const trio=this.relay===7;
         this.score+=trio?400:100;
         if(trio)for(const ally of this.heroes)if(ally.hp)this.gain(ally,10);
         this.notice(trio?pick('三人合击 +400  ·  充能','TRIPLE TAG +400  ·  METER'):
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
   const y=m.y-(m.boss?45:24);
   this.label(m.x+Math.floor(this.rand()*14)-7,y-18,n,guard?cyan:cpu?'#d5d1ff':n>=20?gold:'#fff');
   this.burst(m.x,y,opt.color||gold,opt.dot?2:7);
   if(!m.hp){
     this.kills++;
     const cash=(m.boss?75:m.elite?22:6)+2*(h.book.luck||0);
     if(this.depot.credit('k'+m.serial,cash,m.boss?1:0))
       this.label(m.x,y-31,'+$'+cash+(m.boss?'  +1 ◆':''),gold);
     if(opt.channel==='blade'&&h.book.blood)this.heal(h,3*h.book.blood);
     if(m.serial%4===2&&!m.boss)
       this.objects.push({kind:'ammo',x:m.x,y:this.ground(m.x,m.y),active:false});
     if(this.room.shift===2&&!m.boss&&this.kills%2===0)
       this.charges.push({x:m.x,y:m.y-18,r:62,life:49,max:49});
     const points=(m.boss?1500:m.elite?360:100)+10*Math.min(20,this.chain);
     this.score+=points;
     this.burst(m.x,y,m.color,20);this.ring(m.x,y,m.color,m.boss?90:36);
     this.sfx(m.boss?'finisher':'detonate');
     this.shake=Math.max(this.shake,m.boss?10:3);
     if(m.boss)this.freeze=12;
     if(this.rand()<.18||m.elite)this.objects.push({kind:m.elite?'med':'cell',x:m.x,y:this.ground(m.x,m.y)});
   }
   if(opt.channel)MugenDepot.hit(this,h,m,opt);
 }
 strike(h,x,y,w,height,damage,opt={}){
   opt=MugenDepot.stamp(h,opt);
   let hits=0;
   for(const m of this.mobs){
     const r=m.boss?42:25;
     if(m.hp>0&&Math.abs(x-m.x)<=w/2+r*.7&&Math.abs(y-m.y+r)<=height/2+r){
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
   opt=MugenDepot.stamp(h,opt);
   this.shots.push({h,x,y,vx,vy,damage,kind:opt.kind,life:opt.life??85,r:opt.r??5,color:opt.color||cyan,opt,touched:new Set()});
 }
 enemyShot(m,x,y,vx,vy,damage,opt={}){
   this.shots.push({m,x,y,vx,vy,damage,life:opt.life??142,r:opt.r??5,color:opt.color||red,opt});
 }
 missiles(){
   for(const p of this.shots){
     p.x+=p.vx;p.y+=p.vy;p.vy+=p.opt.gravity||0;
     if(--p.life<=0||p.x<0||p.x>this.room.width||p.y>315) {p.life=0;continue}
     if(p.m){
       for(const h of this.heroes){
         if(!h.hp||h.dash||Math.abs(h.x-p.x)>p.r+12||Math.abs(p.y-h.y+31)>p.r+30)continue;
         if(!h.inv&&h.guard&&h.guardAge<=10&&(p.m.x-h.x)*h.face>=0){
           this.shoot(h,p.x,p.y,-p.vx*1.4,-p.vy*1.4,p.damage*3,{color:cyan,r:p.r+1});
         }
         this.hurt(h,p.damage,p.m.x,p.opt);p.life=0;break;
       }
     }else{
       for(const m of this.mobs){
         const r=m.boss?43:25;
         if(!m.hp||p.touched.has(m)||Math.abs(m.x-p.x)>p.r+r*.69||Math.abs(m.y-p.y-r)>p.r+r)continue;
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
   const p=this.player,s=h.primary?MugenSquad.arms(h):h.knife?MugenSquad.knife:MugenSquad.stats(h.id),m=this.nearest(h);
   const slot=(i-this.slot+3)%3;
   // Rejoin via a short warp only if separated by almost an entire viewport.
   if(Math.abs(p.x-h.x)>474){
     h.x=clamp(p.x-p.face*(slot*43),20,this.room.width-20);
     h.y=p.y;h.vy=0;this.ring(h.x,h.y-31,cyan,25);
   }
   const engage=m&&dist(h,m)<284&&Math.abs(p.x-m.x)<325;
   const dx=engage?m.x-h.x:0;
   let x=engage?m.x-sgn(dx)*Math.min(s.range*.72,slot===1?120:83):p.x-p.face*46*slot;
   if(engage&&Math.abs(dx)<s.range*.64)x=h.x;
   if(!engage)x=clamp(x,24,this.room.width-24);
   const y=engage?m.y:p.y;
   const jump=y<h.y-48&&Math.abs(x-h.x)<155&&(h.ground||(h.jumpCount<2&&h.vy>=-.35));
   const k={dir:Math.abs(x-h.x)>12?sgn(x-h.x):0,jump,drop:y>h.y+62&&h.ground};
   if(engage){
     if(!h.busy)h.face=sgn(dx);
     const line=Math.abs(m.y-h.y)<(s.range>105?95:66);
     const d=Math.abs(dx);
     // A companion conserves ammunition in close quarters and draws
     // their pistol again at range. Weapon choice remains manual for 1P.
     const far=d>140&&h.ammo>0,melee=d<54&&MugenSquad.stats(h.id).range<110;
     if(!h.busy&&!h.charging&&!h.swapPending&&((far&&!h.primary)||(melee&&h.primary)||(h.knife&&d>66&&(h.ammo||h.system!=='gun'))))k.weapon=true;
     k.u=h.energy>=100&&d<152&&(m.boss||m.elite||this.mobs.length>=3);
     k.l=d<(MugenSquad.stats(h.id).range>110?208:105)&&line&&h.cd<=0;
     k.j=d<s.range+9&&line;
     k.guard=!!m.tell&&m.tell<7&&d<62&&((h.age%5)+i)%3===0&&!h.busy;
     k.face=sgn(dx);
   }
   return k;
 }
 move(h,k){
   const mine=h===this.player;
   h.age++;
   for(const key of ['stun','inv','drop','blink','pad','dash','dashCD','bufferJump','coyote'])dec(h,key);
   const dir=k.dir||0;
   // Only two distinct presses in the same direction can latch a sprint.
   if(mine&&dir&&(k.dirPress||dir!==h.prev.dir)){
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
   if(!h.stun){
     if((tap('drop')||k.guard&&tap('jump'))&&h.ground&&h.y<308){
       h.drop=10;h.y+=3;h.ground=false;h.coyote=h.bufferJump=0;h.guard=false;
     }else if(h.bufferJump&&(h.coyote||h.jumpCount<2)&&!h.dash){
       h.jumpCount=h.coyote?1:2;h.ground=h.guard=false;h.coyote=h.bufferJump=0;
       h.vy=h.jumpCount===1?-10:-9.1;
       if(mine)this.sfx('jump');
       this.burst(h.x,h.y,cyan,4);
     }
     if(tap('dash')&&!h.dashCD&&!h.busy){
       h.dash=11;h.dashCD=Math.round(44*(h.system==='fist'?.8:1)*.82**this.perks[4]);h.inv=15;h.guard=false;
       this.sfx('blink');
       if(h.book.shock){
         this.ring(h.x,h.y-33,cyan,90);
         this.strike(h,h.x,h.y-33,180,96,h.book.shock*8,{color:cyan,environment:true});
       }
     }
   }
   // Keep the launch arc shared. Route ledges are spaced for a normal jump.
   const pace=(h.primary&&h.ground?.79:1)*(h.sprinting?1.68:1);
   if(h.sprinting&&h.ground&&this.t%4===0)
     this.fx('spark',h.x-dir*9,h.y-3,h.elementColor,9,{vx:-dir*1.5,vy:-1.25});
   h.vx=(h.stun||h.guard?0:h.dash?h.face*9.2:
    dir*pace*(mine?3.45:dist(h,this.player)>160?4.5:3.4)*(h.charging?.6:h.busy?.35:1));
   const action=h.action;
   MugenSquad.tick(this,h,h.dash?{}:k);
   if(h.action!==action&&h.action?.key==='U'&&h.book.ult)this.heal(h,h.book.ult*5);
   if(h.dash)this.burst(h.x-12*h.face,h.y-23,cyan,2);
   h.x=clamp(h.x+h.vx+h.drift+(h.drive||0)*h.face,18,this.room.width-18);
   h.drift*=.71;
   const floor=this.ground(h.x,h.y+(h.drop?2:0));
   h.vy=h.dash?0:Math.min(13,h.vy+.46);
   h.y+=h.vy;
   if(h.y<122){h.y=122;h.vy=Math.max(0,h.vy)}
   h.ground=h.y>=floor&&h.vy>=0;
   if(h.ground){
     if(!h.wasGround&&h.vy>7){this.burst(h.x,floor,'#adccff',4);if(mine)this.sfx('land')}
     h.vy=0;h.y=floor;
   }
   h.wasGround=h.ground;h.prev={...k};
 }
 device(o,k){
   const h=this.player,dx=h.x-o.x,dy=h.y-o.y;
   const close=Math.abs(dx)<44&&Math.abs(dy)<35;
   const interact=(zh,en)=>{
     if(!close||o.active)return false;
     this.prompt={text:pick(zh,en),x:o.x,y:o.y-62};
     return k.use&&!h.stun;
   };
   const cycle=(this.t+(o.offset||0))%172;
   switch(o.kind){
    case 'switch':case 'chest':
     if(interact(o.kind==='switch'?'接通电闸':'开箱',o.kind==='switch'?'Power on':'Open')){
       o.active=true;this.score+=o.key?300:500;
       this.depot.credit('cache'+o.x,o.kind==='chest'?48:22);
       if(o.kind==='chest'){
         for(const a of this.heroes)if(a.hp){this.gain(a,24);this.heal(a,12)}
         this.label(o.x,o.y-36,o.key?'+300':'+500');
       }else this.label(o.x,o.y-40,'+300');
       this.burst(o.x,o.y-18,gold);this.sfx('charge');
     }
     break;
    case 'beacon':
     if(!o.active&&Math.abs(dx)<69&&Math.abs(dy)<44&&h.ground){
       o.pulse=Math.min(1,o.pulse+1/211);
       if(o.pulse>=1){o.active=true;this.score+=400;this.ring(o.x,o.y-25,cyan,91);this.sfx('charge')}
     }
     break;
    case 'ammo':
     if(close&&!o.active&&this.heroes.some(a=>a.hp&&a.ammo<a.maxAmmo)){
       o.active=true;
       for(const a of this.heroes)if(a.hp){
         const amount=Math.min(a.maxAmmo-a.ammo,(a===h?10:5)+(a.system==='bow'?4:0));
         if(amount){a.ammo+=amount;this.label(a.x,a.y-67,'+'+amount,cyan)}
       }
       this.burst(o.x,o.y-14,gold);this.sfx('reload');
     }
     break;
    case 'coin':case 'med':case 'cell':
     if(close&&!o.active){
       if(o.kind==='med'&&this.heroes.every(a=>!a.hp||a.hp>=a.maxHp))break;
       o.active=true;
       if(o.kind==='coin'){this.depot.credit('token'+o.x,55,1);this.score+=750;this.label(o.x,o.y-45,'+750');this.sfx('charge')}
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
     o.active=h.pad>13;break;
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
      if(o.active)for(const m of this.mobs)if(!m.boss&&m.hp>0&&m.awake&&m.y>o.y-height&&Math.abs(m.x-o.x)<w&&!m.flash)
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
 devices(k){
   this.prompt=null;
   for(const o of this.objects)this.device(o,k);
   for(const a of this.heroes)if(!a.hp){
     if(dist(a,this.player)<49){
       this.prompt={text:pick('按住救援','Hold to revive'),x:a.x,y:a.y-65};
       if(k.use&&!this.player.stun){
         if(++a.rescue>=75){
           a.hp=Math.round(a.maxHp*.38);a.rescue=0;a.inv=88;
           this.ring(a.x,a.y-25,mint,52);this.sfx('heal');
         }
       }else a.rescue=Math.max(0,a.rescue-2);
     }else a.rescue=0;
   }
 }
 get objective(){return this.objects.find(o=>o.key||o.kind==='beacon')}
 progress(k){
   const room=this.room,goal=this.objective;
   if(!this.mobs.length&&this.wave<room.waves.length){
     if(++this.nextWave===54){this.nextWave=0;this.waveIn()}
   }
   if(!this.open&&(!goal||goal.active)&&this.wave===room.waves.length&&this.mobs.length===0){
     this.open=true;this.shots=this.shots.filter(p=>!p.m);
     this.charges=[];this.sfx('select');
     this.notice(this.roomHits?pick('出口开启','Exit open'):pick('无伤！出口开启','Flawless! Exit open'),mint);
   }
   if(Math.abs(this.player.x-room.exit)<57&&this.player.ground&&this.player.y>300&&this.open){
     this.prompt={text:pick('出发','Depart'),x:room.exit,y:202};
     if(k.use||k.dir===1&&++this.door>=12)this.depart();
   }else this.door=0;
 }
 depart(){
   if(this.state!=='run'||!this.open)return;
   this.state='transit';this.travel=0;this.skipTrip=false;
   this.roomPoints=500+(this.roomHits?0:300)+Math.max(0,300-Math.floor(this.t/6))+(this.room.boss?2500:0);
   this.score+=this.roomPoints;this.rooms++;
   this.depot.credit('clear',this.room.boss?80:32);
   if(this.risk)this.depot.credit('risk',240,2);
   this.sfx('launch');
 }
 arrive(){
   if(this.state!=='transit')return;
   const boss=this.room.boss;
   const party=this.party();
   for(const [i,a] of party.entries()){
     if(!a.hp&&boss)a.hp=Math.round(this.heroes[i].maxHp*.35);
     if(a.hp)a.hp=Math.min(this.heroes[i].maxHp,a.hp+5+this.perks[2]*5+(boss?18:0));
     a.cd=Math.max(0,a.cd-120);
   }
   if(boss){this.level++;this.index=0}else this.index++;
   this.risk=0;
   this.enter(party);
   // An early stop, a mid-stage fork and a final opportunity before the boss.
   this.stop=boss||[1,3,5].includes(this.index)?'fork':this.index===2?'barrage':'';
   if(boss)this.reward();
   this.checkpoint();
 }
 // Settle the crossing on the result frame. A reload then starts at the
 // next airlock without granting a second attempt or duplicating supplies.
 land(stars,graze){
   if(this.stop!=='barrage')return false;
   this.stop='';
   if(stars){
     for(const h of this.heroes)h.ammo=Math.min(h.maxAmmo,h.ammo+stars*2);
     this.score+=stars*100+graze*5;
   }
   this.checkpoint();
   return true;
 }
 roads(){
   if(this.stop!=='fork')return [];
   const gamesLeft=[0,1,2,3].some(k=>this.depot.used[k]!==this.level);
   if(this.index===1)return ['sam',gamesLeft?'arcade':'safe','risk'];
   if(this.index===3)return ['mystery','safe',gamesLeft?'arcade':'sam'];
   if(this.index===5)return ['sam','risk',this.depot.coins?'mystery':'safe'];
   return ['sam','mystery','arcade'];
 }
 routeTo(id){
   if(this.state!=='run'||!this.roads().includes(id))return false;
   this.stop=id;
   if(id==='risk'){
     this.risk=1;this.stop='';
     this.notice(pick('险路 · 通关 +$240  +2 金币','BOUNTY  +$240  +2 GOLD'),red);
   }else if(id==='safe'){
     for(const h of this.heroes){
       h.hp=Math.min(h.maxHp,h.hp+32);
       h.ammo=Math.min(h.maxAmmo,h.ammo+10);
     }
     this.stop='';this.notice(pick('医疗站 · 全队 +32 HP  +10 弹药','CLINIC  +32 HP  +10 AMMO'),mint);
   }else if(id!=='arcade')this.depot.open(id,false);
   this.checkpoint();
   return true;
 }
 leaveStop(){
   if(!['sam','mystery','arcade'].includes(this.stop)||this.depot.gift||this.depot.ticket)return false;
   this.depot.receipt=null;this.stop='';this.checkpoint();
   return true;
 }
 reward(){
   this.state='upgrade';this.choices=R.deal(this.level-1,this.perks);
 }
 choose(i){
   if(this.state!=='upgrade'||!this.choices.includes(i))return;
   this.perks[i]++;
   for(const h of this.heroes){
     if(i===3){h.maxHp+=20;if(h.hp)h.hp+=20}
     if(i===5)h.hp=h.maxHp;
   }
   this.state='run';this.checkpoint();
 }
 step(k={}){
   if(this.state==='transit'){
     this.travel++;
     if(k.skip)this.skipTrip=true;
     if(this.travel>=126||this.travel>16&&this.skipTrip)this.arrive();
     return;
   }
   if(this.state!=='run'||this.stop)return;
   if(this.freeze){this.freeze--;return}
   this.t++;this.elapsed++;
   if(this.banner&&!--this.banner.life)this.banner=null;
   if(this.comboTime&&!--this.comboTime)this.chain=this.relay=0;
   dec(this,'shake');dec(this,'tagCD');
   this.effects=this.effects.slice(-180).filter(e=>{
     e.x+=e.vx;e.y+=e.vy;if(e.kind==='spark')e.vy+=.24;
     return --e.life>0;
   });
   if(k.tag)this.swap((this.slot+(this.heroes[(this.slot+1)%3].hp?1:2))%3);
   else if(k.slot!=null)this.swap(k.slot);
   const p=this.player;
   for(const m of this.mobs)if(Math.abs(p.x-m.x)<359||m.x>=this.cam&&m.x<this.cam+640)m.awake=true;
   this.move(p,k);
   for(const [i,h] of this.heroes.entries())if(h.hp&&p!==h)this.move(h,this.follow(h,i));
   const aim=clamp(p.x-284+p.face*26,0,this.room.width-640);
   this.cam=clamp(this.cam+(aim-this.cam)*.139,p.x-562,p.x-78);
   this.cam=clamp(this.cam,0,this.room.width-640);
   for(const m of this.mobs.slice()){
     if(!m.hp||!m.awake)continue;
     m.age++;dec(m,'venom');dec(m,'stun');dec(m,'flash');dec(m,'freeze');
     if(m.burn&&!(--m.burn%24))this.damage(m.burner,m,3,{dot:true,color:'#ff6d34'});
     if(m.hp>0)MugenAI.tick(this,m);
   }
   this.missiles();this.anomaly();
   if(p.hp)this.devices(k);
   this.mobs=this.mobs.filter(m=>m.hp>0);
   if(!p.hp){
     const next=this.heroes.findIndex(h=>h.hp>0);
     if(next<0){
       this.state='over';this.events.end?.(this.record);return;
     }
     this.swap(next,true);
     this.notice(pick('队友倒地 · 靠近按住 H 救援','Ally down · Hold H nearby to revive'),red);
   }else this.progress(k);
 }
}
window.MugenRun=Run;
})();
