// MUGEN field missions, isolated 60 Hz simulations. Each room seed determines the
// route, the hazard schedule and the backdrop independently of render timing.
(()=>{
'use strict';
const {max,min,round,floor,ceil,hypot,abs,sin,cos,atan2,PI}=Math;
const W=352,H=264,T=2*PI;
const clamp=(v,a,b)=>max(a,min(v,b));
const pick=(a,b)=>window.I18n?.en?b:a;
const ink='#07091f',white='#fffde7',cyan='#5dfaff',green='#75ffaf',gold='#ffdc5d',red='#ff546c',purple='#ae83ff';
function random(seed){
 let n=seed>>>0;
 return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296};
}
function common(opt,seconds,hp){
 const seed=((opt.seed||0)+Math.imul((opt.index||0)+1,3943)+Math.imul(opt.stage||1,9173))>>>0;
 return {kind:opt.kind,hero:opt.hero||'pan',theme:opt.theme||0,seed,rand:random(seed),
  heat:clamp(opt.pressure!=null?opt.pressure*.026:(opt.stage-1||0)*.09+(opt.index||0)*.022,0,1),power:clamp(opt.power||.55,.25,5),
  hp,maxHp:hp,f:0,limit:60*seconds,done:false,won:false,score:0,x:W/2,y:H/2,face:1,
  j:0,q:0,inv:0,fx:[],sound(){},
  burst(x,y,color,n=10){
    for(let i=0;i<n;i++){
      const a=i*T/n+this.f*.11,v=1.25+sin(i*31);
      this.fx.push({x,y,vx:v*cos(a),vy:v*sin(a),life:11+i%9,color});
    }
  },
  hurt(){
    if(this.inv)return false;
    if(this.ward){
      this.inv=35;this.ward=false;this.sound('block');this.burst(this.x,this.y,gold);
      return false;
    }
    this.hp--;this.inv=73;this.impact=13;
    this.burst(this.x,this.y,red,18);this.sound('hit');
    return true;
  },
  elapse(){
    this.f++;if(this.impact)this.impact--;
    this.inv=max(0,this.inv-1);this.j=max(0,this.j-1);this.q=max(0,this.q-1);
    this.fx=this.fx.filter(p=>{p.x+=p.vx;p.y+=p.vy;return --p.life>0});
  },
  step(input={}){
    if(this.done)return;
    this.elapse();this.advance(input);
    if(!this.hp||this.f>=this.limit||this.cleared){
      this.done=true;
      this.won=this.hp>0&&(this.kind!=='maze'||this.cleared===true);
      if(this.won)this.score+=100+this.hp*50+floor((this.limit-this.f)/12);
    }
  }
 };
}

// A ring of vents continuously delivers runners, gunners and charging beasts.
// Contact and bullets share one hurt window.
// A deck fight uses five hearts and automatic targeting. Translate the
// platform loadout to that scale, retaining J for the burst and Q to evade.
// Build the frame's impacts before removing enemies: a piercing shot and
// its secondary effects must not grant a second KO on the same target.
const deckCopy={
 blade:['近战三连吸血并爆发血环。','Three melee hits drain a heart and release a nova.'],
 fist:['出拳、闪避蓄劲，满劲时用震退击飞近敌。','Hits and dashes build force. Burst at three for a shockwave.'],
 gun:['边跑边射，移动时射速翻倍。','Keep moving for double fire rate.'],
 bow:['拉开距离，远射伤害翻倍并刷新震退。','Long shots deal double damage and refresh Burst.'],
 orbit:['自动攻击补充核心，震退消耗储能虹吸回血。','Auto hits charge your Core. Burst spends cells to siphon HP.']
};
const deckColor={blade:'#ff6496',fist:gold,gun:'#ffba49',bow:green,orbit:'#d798ff'};
function deckShots(g,fire,target){
 const {system:s,traits:t,x,y}=g;
 const has=id=>t.has(id),dash=g.dash===9,color=deckColor[s];
 const near=(m,o=g)=>hypot(m.x-o.x,m.y-o.y);
 const hit=(m,v)=>{m.hit+=v};
 const heal=()=>{
   if(g.hp<g.maxHp){g.hp++;g.sound('heal');g.burst(x,y,green)}
   else if(has('bloodWard'))g.ward=true;
 };
 function beam(m,v,col=color,o=g){
   hit(m,v);
   g.traces.push({x:o.x,y:o.y,X:m.x,Y:m.y,color:col,life:7,direct:o===g});
 }
 function wave(o,r,v,pull=false,col=color){
   g.traces.push({x:o.x,y:o.y,r,color:col,life:13});
   for(const m of g.mobs)if(near(m,o)<r){
     hit(m,v);
     if(pull){m.x+=(o.x-m.x)*.48;m.y+=(o.y-m.y)*.48}
   }
 }
 if(g.echo&&g.f===g.echo.due){
   wave(g.echo,83,2.5);g.echo=null;
 }
 if(s==='blade'||s==='fist'){
   const low=has('bloodOath')&&g.hp*2<=g.maxHp;
   if(fire)for(const m of g.mobs){
     if(near(m)<54&&cos(g.angle)*(m.x-x)+sin(g.angle)*(m.y-y)>-.25*near(m))hit(m,low?2:1);
   }
   if(s==='blade'){
     const cut=dash&&has('bloodDash')&&g.mobs.some(m=>near(m)<70);
     if(cut)wave(g,70,1.3);
     if(fire||cut){
       g.pips+=low?2:1;
       if(g.pips>=3){
         g.pips-=3;heal();wave(g,has('bloodWell')?108:76,1.75,has('bloodWell'));
         if(has('bloodWell'))g.echo={x,y,due:g.f+16};
       }
     }
     if(g.pulse===20&&has('bloodEcho')&&g.hp>1&&g.mobs.some(m=>near(m)<104)){
       g.hp--;wave(g,132,4);
     }
   }else{
     if(fire||dash)g.pips=min(3,g.pips+1);
     if(g.dash&&has('ironCounter'))g.bullets=g.bullets.filter(o=>{
       if(near(o)>42)return true;
       if(target)beam(target,1.4,gold,o);
       return false;
     });
     if(g.dash===1&&has('ironQuake')){
       g.bullets=g.bullets.filter(o=>near(o)>82);
       wave(g,82,1.4);
     }
     if(g.pulse===20&&g.pips){
       const full=g.pips===3;
       wave(g,86+g.pips*20,.93*g.pips);
       if(has('ironBreak')&&full){g.q=0;wave(g,166,2.5)}
       if(has('ironEcho'))g.echo={x,y,due:g.f+15};
       if(has('ironGuard')&&full)g.ward=true;
       g.pips=0;
     }
   }
 }else if(s==='orbit'){
   if(fire){beam(target,.53);g.pips=min(3,g.pips+1)}
   if(g.pulse===20&&g.pips&&!g.drain){
     g.drain=g.pips*2;
     if(has('coreEcho')&&g.pips===3)g.sentry=180;
     g.pips=0;g.nextDrain=g.f;
   }
   if(g.sentry&&!--g.sentry)g.burst(x,y,color,4);
   if(g.sentry&&g.sentry%30===29&&target)beam(target,1.2,cyan,{x:x+25*cos(g.f*.08),y:y+25*sin(g.f*.08)});
   if(g.drain&&target){
     const phase=dash&&has('corePhase');
     if(phase||g.f>=g.nextDrain){
       beam(target,phase?g.drain:1,green);
       if(has('coreLink'))for(const m of g.mobs.filter(m=>m!==target&&near(m,target)<82).slice(0,2))beam(m,.75,color,target);
       if(phase){g.pips=min(3,g.pips+1);g.drain=0}
       else {
         g.drain--;g.nextDrain=g.f+30;
         if(!g.drain||has('coreReflux')&&g.drain===3)heal();
       }
       if(!g.drain&&has('coreCollapse'))wave(target,72,1.9,true);
     }
   }
 }else if(s==='bow'){
   if(dash&&has('froststep'))g.ice=true;
   if(fire){
     const far=g.ice||near(target)>100;
     const sun=has('sunpiercer')&&far;
     const damage=far?2:1;
     if(far)g.j=0;
     const aim=atan2(target.y-y,target.x-x);
     for(const m of g.mobs){
       const cross=(m.x-x)*sin(aim)-(m.y-y)*cos(aim);
       const dot=(m.x-x)*cos(aim)+(m.y-y)*sin(aim);
       if(m===target||((g.ice||sun)&&abs(cross)<12&&dot>0)){
         beam(m,sun?damage*2:damage,g.ice?cyan:sun?gold:color);
         if(g.ice)m.slow=58;
       }
     }
     if(has('prism'))for(const m of g.mobs.filter(m=>m!==target&&near(m,target)<95).slice(0,2))beam(m,.75,cyan,target);
     if(has('downpour')&&far){
       for(let k=-2;k<=2;k++){
         const u=target.x+k*17;
         g.traces.push({x:u,y:target.y-68,X:u,Y:target.y+20,color,life:7});
       }
       wave(target,48,1);
     }
     if(has('heartmark')&&(target.marks=(target.marks||0)+1)===3){
       wave(target,68,3);target.marks=0;
     }
     g.ice=false;
   }
 }else if(s==='gun'){
   if(dash&&has('slide')){
     g.cd=g.rounds=0;if(has('vent'))wave(g,78,1.35);
   }
   if(fire){
     beam(target,.64);
     if(has('wing')&&g.walk)beam(target,.65,cyan,{x:x-16,y:y-20});
     if(!(++g.volley%4)&&has('salvo'))wave(target,52,1.5);
     g.rounds=(g.rounds||0)+1;
     if(g.rounds===8){
       if(has('lastshot'))wave(target,72,2.3,false,red);
       if(has('vent'))wave(g,78,1.35);
       g.rounds=0;g.cd+=18;
     }
   }
 }
}

// Scale the ground lunge to the 352px deck. J is a defensive blast here,
// so Pursuit responds to two deliberate directional taps, never held movement.
function deckRush(g,dx,dy,tap){
 const direction=Math.sign(dx)+Math.sign(dy)*3;
 if(direction&&direction!==g.lastMove){
   if(g.pursuit&&direction===g.tapDir&&g.f-g.tapAt<=16){
     tap=true;g.tapDir=0;
   }else{g.tapDir=direction;g.tapAt=g.f}
 }
 g.lastMove=direction;
 if(g.rushCD)g.rushCD--;
 if(g.dash||g.impact>5){g.rush=null;return}
 if(!g.rush&&tap&&!g.rushCD){
   let target,range=g.rushRange+31;
   for(const m of g.mobs){
     const x=m.x-g.x,y=m.y-g.y,d=hypot(x,y);
     if(m.hp<=0||d>range||direction&&x*dx+y*dy<d*.66)continue;
     target=m;range=d;
   }
   if(!target||range<50)return;
   g.rush={target,left:g.rushRange};
   g.rushCD=g.rushMax;g.trail.length=0;
   g.attack=0;g.rushCut=false;
   g.sound('blink');g.burst(g.x,g.y,gold,6);
 }
 if(!g.rush)return;
 const {target,left}=g.rush;
 if(target.hp<=0){g.rush=null;return}
 const x=target.x-g.x,y=target.y-g.y,d=hypot(x,y);
 const step=min(left,11,max(0,d-31));
 g.sx=x/(d||1);g.sy=y/(d||1);
 if(x)g.face=Math.sign(x);
 g.trail.push({x:g.x,y:g.y});
 g.x=clamp(g.x+g.sx*step,15,W-15);
 g.y=clamp(g.y+g.sy*step,31,H-18);
 g.rush.left-=step;
 if(d-step<=31||g.rush.left<=0){
   g.rush=null;
   if(hypot(g.x-target.x,g.y-target.y)<50)return target;
 }
}
function swarm(opt){
 const g=common(opt,24,5);
 Object.assign(g,{mobs:[],bullets:[],kills:0,next:12,serial:0,attack:0,cd:0,pulse:0,dash:0,jMax:162,qMax:96});
 g.system=deckCopy[opt.system]?opt.system:null;g.quickStep=!!opt.quickStep;
 g.meleeRush=!!opt.meleeRush||g.system==='blade'||g.system==='fist';
 g.pursuit=opt.pursuit||0;
 g.rushRange=round((180+(g.pursuit?60+12*(g.pursuit-1):0))*W/640);
 g.rushBlade=opt.rushBlade;
 g.rushCD=0;g.rushMax=120;g.rush=null;
 if(g.quickStep)g.qMax=68;
 g.traits=new Set(opt.traits||[]);
 g.pips=g.system==='orbit'?2:0;g.traces=[];g.volley=0;g.beat=0;g.trail=[];
 const speed=g.system==='gun'?2:1.74;
 const reach={gun:111,orbit:106,bow:182}[g.system]||50;
 g.spawn=function(){
   const i=this.serial++,side=(i+this.seed)%4,r=this.rand(),u=25+this.rand()*(W-50),v=24+this.rand()*(H-48);
   const mode=i<3?0:r<.17?1:r<.35?2:0;
   const hp=(mode===2?1.45:mode===1?.84:.72)+this.heat*.7+(this.f/this.limit)*.28;
   this.mobs.push({x:[u,W+4,u,-4][side],y:[-5,v,H+5,v][side],age:0,hp,maxHp:hp,mode,
    type:(this.theme*4+mode+(i%5===0?1:0))%32,speed:.45+this.rand()*.25+this.heat*.26,
    vx:0,vy:0,delay:42+floor(this.rand()*60),tell:0,flash:0,rush:0,stun:0});
 };
 g.waves=function(){
   if(this.f>=this.next){
     const wave=floor(this.f/480);
     const count=(this.serial?wave+1:4)+(this.team?.length||1)-1;
     for(let i=0;i<count&&this.mobs.length<32;i++)this.spawn();
     this.next=this.f+round(38-this.heat*8-wave*2);
   }
 };
 g.advance=function({dx=0,dy=0,j,q,rush}){
   const n=hypot(dx,dy);
   if(n>1){dx/=n;dy/=n}
   this.walk=n>.1;
   if(dx)this.face=Math.sign(dx);
   if(q&&!this.q){
     this.q=this.qMax;this.dash=10;this.trail.length=0;this.inv=max(this.inv,this.quickStep?8:14);
     this.sx=n?dx:this.face;this.sy=dy;this.sound('blink');
   }
   const arrival=this.meleeRush&&deckRush(this,dx,dy,rush);
   if(arrival||this.rush){
     dx=dy=0;
   }else if(this.dash){
     this.trail.push({x:this.x,y:this.y});
     this.dash--;this.burst(this.x,this.y,cyan,2);
     const speed=this.quickStep?4.1:2+1.6*sin(PI*this.dash/10);
     dx=this.sx*speed;dy=this.sy*speed;
   }
   this.x=clamp(this.x+dx*speed,15,W-15);
   this.y=clamp(this.y+dy*speed,31,H-18);
   // The reactor discharges every six seconds. Standing under automatic
   // strikes in the exact centre is safe only until the warning ring closes.
   if(this.f%360===340){
     this.burst(W/2,H/2,red,28);this.sound('chargedRelease');
     if(hypot(this.x-W/2,this.y-H/2)<44)this.hurt();
   }
   if(!this.crewMember)this.waves();
   if(this.pulse)this.pulse--;
   if(this.cd)this.cd--;
   if(this.attack&&!--this.attack)this.rushCut=false;
   this.traces=this.traces.filter(a=>--a.life>0);
   let nearest=null,range=reach;
   for(const m of this.mobs){
     const d=hypot(m.x-this.x,m.y-this.y);
     m.hit=0;
     if(d<range){nearest=m;range=d}
   }
   if(arrival)nearest=arrival;
   if(arrival||nearest&&!this.cd&&!this.rush){
     this.angle=atan2(nearest.y-this.y,nearest.x-this.x);this.face=cos(this.angle)<0?-1:1;
     const gap={gun:this.walk?10:20,bow:30,orbit:18,fist:16};
     this.rushCut=!!arrival;
     const style=arrival&&this.system!=='fist'?'blade':this.system;
     this.cd=gap[style]||21;this.attack=12;this.beat=this.beat%3+1;
     this.sound(({gun:'rifle',bow:'railBow',orbit:'pulse',fist:'light'})[style]||'blade');
     if(arrival)this.burst(nearest.x,nearest.y,gold,8);
   }
   if(j&&!this.j){
     this.j=this.jMax;this.pulse=20;
     this.sound('pulse');this.burst(this.x,this.y,cyan,18);
     this.bullets=this.bullets.filter(b=>hypot(b.x-this.x,b.y-this.y)>85);
   }
   // A non-melee pilot carrying an armament gets one sword swing on
   // arrival. Do not also trigger a volley, grant ammo, or fill a Core.
   const meleeFallback=!this.system||this.rushCut&&this.system!=='blade'&&this.system!=='fist';
   if(this.system)deckShots(this,this.attack===12&&!meleeFallback,nearest);
   this.mobs=this.mobs.filter(m=>{
     const x=this.x-m.x,y=this.y-m.y,d=max(.5,hypot(x,y)),u=x/d,v=y/d;
     const sweep=meleeFallback&&this.attack===12&&d<54&&(cos(this.angle)*u+sin(this.angle)*v<.25);
     const blast=this.pulse===20&&d<86;
     if(blast||sweep||m.hit){
       m.hp-=((blast?2.32:sweep?1:0)+m.hit)*(.52+this.power);
       m.flash=6;m.stun=max(m.stun,m.slow||0,blast?27:9);m.slow=0;
       const push=blast||sweep||reach===50?10:2;
       m.tell=m.rush=0;m.delay=50;m.x-=u*push;m.y-=v*push;
       this.burst(m.x,m.y,blast?cyan:gold,5);
       if(m.hp<=0){
         this.score+=m.mode?30:15;this.kills++;
         if(!(this.kills%18)&&this.hp<this.maxHp){
           this.hp++;this.sound('heal');this.burst(this.x,this.y,green,10);
         }
         return false;
       }
     }
     return true;
   });
   if(!this.crewMember)this.threats([this]);
 };
 // Resolve each enemy and bullet once after every pilot has acted. An enemy
 // picks the closest live pilot and holds that aim through the wind-up.
 g.threats=function(pilots){
   this.mobs.forEach((m,i)=>{
     const target=pilots.reduce((a,b)=>!a.hp||b.hp&&hypot(b.x-m.x,b.y-m.y)<hypot(a.x-m.x,a.y-m.y)?b:a);
     const x=target.x-m.x,y=target.y-m.y,d=max(.5,hypot(x,y)),u=x/d,v=y/d;
     m.age++;
     if(m.flash)m.flash--;
     if(m.stun){m.stun--;return}
     if(m.rush){
       m.rush--;m.swing=m.rush;m.vx=m.aimX*3.6;m.vy=m.aimY*3.6;
     }else if(m.tell){
       if(!--m.tell){
         if(m.mode===1)this.bullets.push({x:m.x,y:m.y,vx:m.aimX*1.68,vy:m.aimY*1.68});
         else m.rush=18;
         m.delay=105;
       }
       m.vx=m.vy=0;
     }else{
       const speed=m.mode===1&&d<113?.05:m.speed;
       m.vx=u*speed;m.vy=v*speed;
       if(m.mode&&--m.delay<1&&d<158){
         m.aimX=u;m.aimY=v;m.tell=38;m.wind=38;
       }
     }
     // Keep wings from stacking into one invisible, damaging point.
     for(let k=0;k<i;k++){
       const b=this.mobs[k],a=m.x-b.x,l=m.y-b.y,dist=hypot(a,l);
       if(dist<15&&dist>.01){m.vx+=a*.026;m.vy+=l*.026}
     }
     m.x=clamp(m.x+m.vx,-8,W+8);m.y=clamp(m.y+m.vy,-8,H+8);
     if(d<13&&target.hp&&target.hurt()){m.x-=u*14;m.y-=v*14;m.stun=12}
   });
   this.bullets=this.bullets.filter(b=>{
     b.x+=b.vx;b.y+=b.vy;
     for(const h of pilots)if(h.hp&&hypot(h.x-b.x,h.y-b.y)<9){h.hurt();return false}
     return b.x>0&&b.x<W&&b.y>0&&b.y<H;
   });
 };
 return g;
}

// The maze is a spanning tree with a handful of extra loops. Both power cells
// are chosen by walking distance, so no generated objective is inside a wall.
const cols=17,rows=13,pitch=20,dirs=[1,-1,cols,-cols];
const mazeSeconds=38,rescueFrames=18*60;
const mx=i=>16+i%cols*pitch,my=i=>12+floor(i/cols)*pitch;
function maze(opt){
 const g=common(opt,mazeSeconds,4),start=cols+1,exit=cols*(rows-1)-2;
 const grid=Array(cols*rows).fill(false),stack=[start],r=g.rand;
 grid[start]=true;
 while(stack.length){
   const i=stack.at(-1),x=i%cols,y=floor(i/cols),pool=[];
   if(x>1)pool.push(-1);
   if(x<cols-2)pool.push(1);
   if(y>1)pool.push(-cols);
   if(y<rows-2)pool.push(cols);
   const available=pool.filter(d=>!grid[i+2*d]);
   if(!available.length){stack.pop();continue}
   const d=available[floor(r()*available.length)];
   grid[i+d]=grid[i+2*d]=true;stack.push(i+2*d);
 }
 for(let i=0;i<grid.length;i++){
   const x=i%cols,y=floor(i/cols);
   if(!x||!y||x>=cols-1||y>=rows-1||grid[i]||r()>.18)continue;
   if((grid[i-1]&&grid[i+1])||(grid[i-cols]&&grid[i+cols]))grid[i]=true;
 }
 function trace(from){
   const queue=[from],steps={[from]:[from]};
   for(let n=0;n<queue.length;n++)for(const d of dirs){
     const p=queue[n],v=p+d;
     if(!grid[v]||steps[v])continue;
     steps[v]=[...steps[p],v];queue.push(v);
   }
   return steps;
 }
 const cells=grid.map((v,i)=>i).filter(i=>grid[i]&&i!==start&&i!==exit);
 const home=trace(start),end=trace(exit);
 const farthest=distances=>cells.reduce((a,b)=>distances(a)>distances(b)?a:b);
 const one=farthest(i=>min(home[i].length,end[i].length));
 const route=trace(one);
 const two=farthest(i=>min(home[i].length,end[i].length,route[i].length));
 const traps=[];
 for(const cell of [...cells].sort((a,b)=>home[a].length-home[b].length)){
   if(cell===one||cell===two||home[cell].length<5||end[cell].length<2||r()>.18+g.heat*.1)continue;
   if(traps.some(t=>abs(mx(t.cell)-mx(cell))+abs(my(t.cell)-my(cell))<60))continue;
   traps.push({cell,offset:floor(r()*140)});
 }
 const responders=[...new Set(opt.squad||[])].filter(id=>id&&id!==g.hero);
 const distances={[one]:route,[two]:trace(two),[exit]:end};
 const best={[one]:route[start].length,[two]:distances[two][start].length};
 Object.assign(g,{grid,traps,keys:[one,two],exit,cell:start,x:mx(start),y:my(start),
   goal:start,walk:0,scan:0,path:[],buffer:0,jMax:275,qMax:159,
   responders,rescue:null,reunited:false,lastProgress:0,warning:0});
 g.trail=function(){
   const paths=trace(this.cell);
   if(this.rescue){
     const {route,next}=this.rescue;
     // Missing a turn leaves that exact segment unlit, even if a shortcut
     // reaches the far end. The scanner always points back to the break.
     if(this.cell!==route[next-1])return paths[route[next]];
     return route.slice(next-1);
   }
   if(!this.keys.length)return paths[this.exit];
   return this.keys.map(k=>paths[k]).sort((a,b)=>a.length-b.length)[0];
 };
 // In a loop, oscillating between two squares must not reset the signal.
 // Advancing toward either live cell counts, regardless of scan preference.
 function progress(){
   const objectives=g.keys.length?g.keys:[exit];
   for(const id of objectives){
     const n=distances[id][g.cell].length;
     if(n<(best[id]??Infinity)){best[id]=n;g.lastProgress=g.f}
   }
 }
 function loseSignal(){
   // Put the service hatch a fixed walking distance from the casualty. Even
   // a loss on the entry tile has a real rescue route through this same maze.
   const paths=trace(g.cell),span=16+g.seed%5;
   const safe=i=>!traps.some(t=>t.cell===i);
   const choices=cells.filter(i=>safe(i)&&!g.keys.includes(i)&&i!==g.cell);
   const hatch=choices.reduce((a,b)=>abs(paths[a].length-span)<=abs(paths[b].length-span)?a:b);
   const route=paths[hatch].slice().reverse();
   // Traps are spaced three tiles apart. Shift a marker one tile so its
   // diamond never hides a live beam, even on a late-stage route.
   const relays=[floor(route.length/3),floor(route.length*2/3)]
     .map(i=>safe(route[i])?i:i-1);
   g.rescue={lost:g.hero,cell:g.cell,route,relays,next:1,lit:0,remaining:g.limit-g.f};
   g.warning=0;g.hero=responders[0];
   // The rescue has its own clock. Finishing early cannot be farmed for time.
   g.limit=g.f+rescueFrames;
   g.cell=g.goal=hatch;g.x=mx(hatch);g.y=my(hatch);
   g.scan=g.buffer=g.j=g.q=0;g.inv=60;g.path=g.trail();
   g.burst(g.x,g.y,green,22);g.sound('beacon');
 }
 function rescueStep(){
   const r=g.rescue;
   if(g.cell===r.route[r.next]){
     if(r.next===r.relays[r.lit]){
       r.lit++;
       g.hero=responders[r.lit%responders.length];
       g.q=0;g.inv=max(g.inv,38);
       g.sound('charge');g.burst(g.x,g.y,green,16);
     }
     if(++r.next===r.route.length){
       g.hero=r.lost;g.limit=g.f+r.remaining;
       g.reunited=true;g.reunion=g.f;g.rescue=null;
       g.inv=80;g.scan=155;g.j=g.q=0;
       g.sound('win');g.burst(g.x,g.y,gold,26);
     }
   }
   g.path=g.trail();
 }
 g.hazard=function(t){return (this.f+t.offset)%140};
 g.advance=function({dx=0,dy=0,j,q}){
   if(q&&!this.q){this.q=this.qMax;this.inv=max(this.inv,68);this.sound('blink');this.burst(this.x,this.y,cyan)}
   if(this.scan)this.scan--;
   if(j&&!this.j){
     this.j=this.jMax;this.scan=190;this.path=this.trail();this.sound('beacon');
   }
   const d=dx&&abs(dx)>abs(dy)?Math.sign(dx):Math.sign(dy)*cols;
   // Queue a turn, but never take one extra forward step after releasing.
   if(d&&(!this.walk||d!==this.goal-this.cell)){this.request=d;this.buffer=10}
   else if(this.buffer)this.buffer--;
   if(!this.walk&&this.buffer){
     if(this.grid[this.cell+this.request]){
       this.goal=this.cell+this.request;this.walk=10;
       if(abs(this.request)===1)this.face=this.request;
     }
     this.buffer=0;
   }
   if(this.walk){
     this.walk--;
     this.x=mx(this.goal)+(mx(this.cell)-mx(this.goal))*this.walk/10;
     this.y=my(this.goal)+(my(this.cell)-my(this.goal))*this.walk/10;
     if(!this.walk){
       this.cell=this.goal;
       if(this.rescue)rescueStep();
       else{
         progress();
         if(this.keys.includes(this.cell)){
           this.keys=this.keys.filter(c=>c!==this.cell);
           this.lastProgress=this.f;
           this.score+=220;this.burst(this.x,this.y,gold,18);this.sound('charge');
         }
         if(this.scan)this.path=this.trail();
         if(!this.keys.length&&this.cell===this.exit){this.cleared=true;if(!this.crewMember)this.score+=200}
       }
     }
   }
   for(const t of this.traps){
     if(this.hazard(t)<44&&hypot(this.x-mx(t.cell),this.y-my(t.cell))<9)this.hurt();
   }
   if(responders.length&&!this.reunited&&!this.rescue&&!this.cleared&&this.hp&&this.f<this.limit){
     const left=9*60-(this.f-this.lastProgress);
     if(left===3*60){this.scan=190;this.path=this.trail();this.sound('beacon')}
     this.warning=left<=3*60?max(1,ceil(left/60)):0;
     if(left<=0&&!this.walk)loseSignal();
   }
 };
 return g;
}

// Obstacle times are in simulation frames, never in screen coordinates.
// Each row has a reachable unblocked lane marked with a shard.
function runner(opt){
 const g=common(opt,16,3);
 Object.assign(g,{lane:0,track:0,bank:0,lift:0,slide:0,air:0,land:0,rows:[],chips:0,jMax:34,qMax:33,y:211});
 let gap=0;
 for(let at=105;at<937;at+=round(70-23*at/960-7*g.heat)){
   const next=clamp(gap+Math.floor(g.rand()*3)-1,-1,1);
   gap=next;
   const lanes=[0,0,0];
   for(let i=-1;i<=1;i++){
     if(i===gap)continue;
     const r=g.rand();
     lanes[i+1]=r<.42?1:r<.77?2:3;
   }
   g.rows.push({at,lanes,gap,length:round(121-at*.032)});
 }
 g.advance=function({dx=0,dy=0,j,q}){
   if(dx){
     const next=clamp(this.lane+Math.sign(dx),-1,1);
     if(next!==this.lane){
       this.lane=next;this.face=Math.sign(dx);
       this.sound('move');this.burst(this.x,220,cyan,4);
     }
   }
   const turn=clamp(this.lane-this.track,-.145,.145);
   this.bank+=.37*(turn/.145-this.bank);
   this.track+=turn;
   this.x=176+this.track*81;
   if(this.land)this.land--;
   // A jump can interrupt a duck. A tap slides through one gate; a held
   // button keeps the runner down without replaying the slide sound.
   if((j||dy<0)&&!this.air){
     this.q=this.slide=this.land=0;
     this.j=this.air=34;this.sound('jump');
   }else if((q||dy>0)&&!this.air){
     if(!this.slide){this.q=this.slide=33;this.sound('blink')}
     this.slide=max(2,this.slide);
   }
   if(this.air&&!--this.air){this.land=7;this.burst(this.x,224,gold,6)}
   if(this.slide)this.slide--;
   this.lift=round(54*sin(PI*this.air/34));
   this.y=211-this.lift;
   for(const row of this.rows)if(row.at===this.f){
     const lane=round(this.track),type=row.lanes[1+lane];
     if(!type){
       this.chips++;this.score+=60;this.sound('beacon');this.burst(this.x,this.y,gold,14);
     }else if((type===1&&this.lift>17)||(type===2&&this.slide)){
       this.score+=40;this.burst(this.x,this.y,cyan);
     }else{
       row.crash=lane;this.hurt();
     }
   }
 };
 return g;
}
// Only the world owns the clock, waves, route objectives and result. Crew
// members keep their own moves, equipment, cooldowns and hit protection.
// Slot order resolves simultaneous pickups, regardless of the local seat.
function make(opt){
 const build=opt.kind==='swarm'?swarm:opt.kind==='maze'?maze:runner;
 if(!opt.coop)return build(opt);
 const g=build({...opt,squad:[]});
 const team=g.team=opt.coop.names.map((_,slot)=>{
   const spec=opt.crew?.[slot];
   const h=build({...opt,hero:opt.squad?.[slot]||opt.hero,...spec,squad:[]});
   h.crewMember=true;h.slot=slot;
   if(g.kind==='swarm')h.x+=(slot-(opt.coop.names.length-1)/2)*48;
   if(g.kind==='runner')h.rows=g.rows;
   return h;
 });
 g.advance=function(inputs){
   const deck=this.kind==='swarm',grid=this.kind==='maze';
   if(deck)this.waves();
   const prior=this.chips;
   for(const h of team){
     h.elapse();h.sound=this.sound;
     if(!h.hp)continue;
     if(deck){h.mobs=this.mobs;h.bullets=this.bullets}
     if(grid)h.keys=this.keys;
     h.advance(inputs[h.slot]);
     if(deck){this.mobs=h.mobs;this.bullets=h.bullets}
     if(grid)this.keys=h.keys;
   }
   if(deck){
     this.threats(team);
     this.kills=team.reduce((n,h)=>n+h.kills,0);
   }else if(grid){
     for(const h of team){
       if(h.keys!==this.keys&&h.scan){h.keys=this.keys;h.path=h.trail()}
       h.keys=this.keys;
       if(h.hp&&!this.keys.length&&h.cell===this.exit)this.cleared=true;
     }
   }else this.chips=team.reduce((n,h)=>n+h.chips,0);
   // Reach a downed ally to get them back on their feet. Runners can't
   // turn around, so the next two shards count as the rescue instead.
   for(const h of team)if(!h.hp){
     if(this.kind==='runner'){
       h.saved=(h.saved||0)+this.chips-prior;
       if(h.saved<2)continue;
       h.saved=0;
     }else if(!team.some(a=>a.hp&&hypot(a.x-h.x,a.y-h.y)<18))continue;
     h.hp=1;h.inv=100;h.sound('heal');h.burst(h.x,h.y,green,16);
   }
   this.hp=max(...team.map(h=>h.hp));
   this.score=team.reduce((n,h)=>n+h.score,0)+(this.cleared?200:0);
 };
 return g;
}


// Drawing uses the game's native pixel rigs and a cached static plate per room.
const themes=[
 ['#0b1331','#142349','#233863','#47618b','#56effc'],
 ['#101235','#181945','#2b3571','#5545af','#8f9aff'],
 ['#210f24','#331a2d','#492439','#864457','#ff9858'],
 ['#081d2a','#123139','#1d4554','#296d77','#68ffc7'],
 ['#0d1832','#11294a','#274765','#427199','#77dcff'],
 ['#21122f','#311945','#402756','#784d72','#ffab79'],
 ['#180b29','#291033','#421641','#85224e','#ff5175'],
 ['#100c25','#1a1638','#30275a','#594483','#b795ff']
];
function b(c,color,x,y,w=1,h=1){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
function tile(c,color,x,y,w,h,k=2){
 b(c,color,x+k,y,w-k*2,h);b(c,color,x,y+k,w,h-k*2);
}
function line(c,color,x,y,u,v,width=1){
 const n=ceil(max(1,abs(u-x),abs(v-y)));
 c.fillStyle=color;
 for(let i=0;i<=n;i++)c.fillRect(round(x+(u-x)*i/n),round(y+(v-y)*i/n),width,width);
}
function arc(c,color,x,y,r,a=0,span=T,size=1,step=1){
 const n=max(6,ceil(abs(span)*r));
 c.fillStyle=color;
 for(let i=0;i<=n;i+=step){
   const t=a+span*i/n;
   c.fillRect(round(x+r*cos(t)),round(y+r*sin(t)),size,size);
 }
}
function diamond(c,color,x,y,r){
 for(let i=-r;i<=r;i++)b(c,color,x-(r-abs(i)),y+i,2*(r-abs(i))+1,1);
}
function spark(c,x,y,r,color){
 b(c,color,x-r,y,2*r+1,1);b(c,color,x,y-r,1,2*r+1);b(c,white,x-1,y-1,3,3);
}
function shutter(c,x,y,p){
 tile(c,ink,x-27,y-5,54,10);tile(c,p[3],x-24,y-5,48,8);
 b(c,p[1],x-22,y-5,44,6);
 for(let i=-18;i<=18;i+=6){b(c,p[0],x+i-1,y-5,4,5);b(c,p[2],x+i-1,y-5,1,4)}
 b(c,p[4],x-13,y+2,26);b(c,white,x-5,y+2,10);
}
function deck(c,g,p){
 const rand=random(g.seed);
 b(c,p[0],0,0,W,H);
 for(let j=0;j<6;j++)for(let i=0;i<8;i++){
   const x=i*44,y=j*44;
   tile(c,p[2],x+1,y+1,43,43,3);
   tile(c,p[1],x+1,y+2,43,42,3);
   b(c,p[0],x+4,y+42,38);
   for(const d of [4,38])for(const e of [4,38])b(c,p[2],x+d,y+e,2,2);
   if((j===1||j===4)&&(i===1||i===6)){
     tile(c,p[0],x+8,y+11,28,22);
     for(let a=14;a<30;a+=4){b(c,ink,x+11,y+a,22,2);b(c,p[2],x+11,y+a+2,22)}
   }
   for(let n=0;n<7;n++)b(c,p[0]+'66',x+4+rand()*30,y+5+rand()*33,rand()*5+1);
 }
 for(const r of [90,85,63,60,31,28]){
   arc(c,p[2],175,131,r,0,T,1,r===85?5:1);
 }
 for(let a=0;a<T;a+=PI/4){
   line(c,p[2],176+32*cos(a),132+32*sin(a),176+84*cos(a),132+84*sin(a));
   diamond(c,p[2],176+90*cos(a),132+90*sin(a),4);
   diamond(c,p[4],176+90*cos(a),132+90*sin(a),1);
 }
 diamond(c,p[2],176,132,21);diamond(c,p[0],176,132,18);
 for(let n=0;n<4;n++)diamond(c,p[2],166+n*7,132,3);
 for(const side of [-1,1]){
   c.save();c.translate(0,side===1?0:H);c.scale(1,side);
   b(c,ink,0,0,W,9);
   for(let x=7;x<W;x+=21){
     tile(c,p[2],x,0,20,7);
     b(c,p[3],x+3,6,14);b(c,p[4],x+9,5,3);
   }
   shutter(c,176,5,p);
   for(const x of [33,279]){
     b(c,p[0],x,8,43,7);
     for(let k=0;k<6;k++)line(c,'#a87644',x+4+6*k,9,x+1+6*k,12,2);
   }
   c.restore();
   c.save();c.translate(side===1?0:W,0);c.scale(side,1);
   b(c,ink,0,0,8,H);
   for(let y=10;y<260;y+=18){
     b(c,p[2],0,y,7,16);b(c,p[3],6,y+2,1,13);b(c,p[4],5,y+6,1,6);
   }
   for(const y of [17,H-17]){
     tile(c,ink,0,y-16,33,32,6);arc(c,p[3],15,y,13);arc(c,p[2],15,y,11);
     for(let a=0;a<T;a+=PI/3)line(c,p[2],15,y,15+8*cos(a),y+8*sin(a),2);
     diamond(c,p[4],15,y,2);
   }
   c.translate(5,132);c.rotate(-PI/2);shutter(c,0,0,p);c.restore();
 }
}
function fighter(c,g,t,x,y,z,pose){
 const striking=g.attack>0;
 pose=pose||(striking?'light':g.walk?'walk':'idle');
 const frame=pose==='walk'?floor(t*1.5):floor(t);
 const actor={face:g.face,fieldKnife:cyan,ground:!g.air,vx:pose==='walk'?g.face*2:0,
   sprinting:g.kind==='runner',variant:'rise',route:'J',id:g.hero};
 c.save();c.translate(round(x),round(y));
 c.scale(g.face*z,z*(g.slide?.54:1));
 if(g.inv&&g.inv%10<4)c.globalAlpha=.57;
 drawFighter(c,g.hero,pose,frame,striking?(12-g.attack)/12:0,actor);c.restore();
}
function ring(c,g,t){
 if(!g.inv)return;
 const r=g.kind==='runner'?22:14,color=g.impact?red:cyan;
 for(let k=0;k<4;k++)arc(c,color,g.x,g.y,r,k*PI/2+t*.04,1.15);
}

// The deck uses each hero's own duel rig. A hit resolves on the first
// simulation tick, so the animation opens on contact and follows through.
// These are render samples only, with no extra damage or gameplay RNG.
function deckPose(g,t){
 const {hero:id}=g;
 const s=g.rushCut&&g.system!=='fist'?'blade':g.system;
 const attack=g.attack>0,cast=g.pulse>4,dash=g.dash>0,hit=g.impact>5;
 const side=attack?cos(g.angle)<0?-1:1:g.face;
 const face=dash?Math.sign(g.sx)||g.face:side;
 const a=attack?atan2(sin(g.angle),abs(cos(g.angle))):0;
 const actor={id,face,ground:true,vx:g.walk?face*2:0,y:308,charge:0};
 let pose=g.walk?'walk':'idle',progress=0,hop=0;
 let frame=pose==='walk'?floor(t*1.5):floor(t);
 if(s==='gun'){
   actor.fieldGun=({sample:'command',leo:'court'})[id]||'tb7';
   actor.maxAmmo=8;actor.ammo=8-(g.rounds||0);
 }
 if(hit){pose='hurt';progress=(13-g.impact)/8}
 else if(dash){
   progress=1-g.dash/10;frame=floor(progress*14);
   actor.hp=1;
   if(g.quickStep)actor.slideT=progress;else actor.rollT=progress;
   if(g.quickStep){
     actor.vx=face*4;actor.sprinting=true;pose='walk';
   }else{
     actor.ground=false;pose='jump';
     hop=round(sin(progress*PI)*5);
   }
 }else if(g.rush){
   pose='walk';actor.vx=6*face;actor.sprinting=true;frame=t*3;
 }else if(cast||attack){
   const heavy=cast||g.beat===3;
   progress=cast?(20-g.pulse)/16:(12-g.attack)/12;
   pose=heavy?'heavy':'light';
   actor.route=heavy?'K':'J';
   actor.variant=heavy?'sweep':g.beat===2?'cross':'jab';
   if(s==='blade'){
     if(id==='fei'&&heavy)actor.variant='hookHeavy';
     if(id==='zenith')actor.variant=heavy?'poleThrust':'twirl';
   }else if(s==='fist'){
     if(heavy)actor.variant='rising';
     if(cast)hop=round(sin(progress*PI)*5);
   }else if(s==='gun'){
     if(cast)pose='guard';
     else actor.action={time:15-g.attack,start:3,pitch:a};
   }else if(s==='bow'){
     actor.variant='shot';actor.route='L';actor.aim=a;pose='special';
   }else if(s==='orbit'){
     actor.variant=id==='steve'?(heavy?'pour':'snap'):heavy?'cast':'particle';
     if(cast)hop=round(sin(progress*PI)*6);
   }
   if(!cast)progress=.25+.75*progress;
 }
 if((g.rush||g.rushCut)&&!dash&&!hit&&(g.rushBlade||!['fist','blade'].includes(g.system))){
   delete actor.fieldGun;
   actor.meleeId=g.rushBlade||'knife';
   actor.fieldKnife=window.MugenGear?.blades[actor.meleeId]?.color||cyan;
   if(g.rushCut){
     pose='light';actor.action={key:'J',time:15-g.attack,start:3,length:15,reverse:g.beat===2};
   }
 }
 return {pose,face,progress,actor,hop,frame};
}
function deckPilot(c,g,t,color,reduce){
 const {pose,face,progress,actor,hop,frame}=deckPose(g,t);
 const x=g.x,y=g.y;
 const shadow=hop?7:10;
 tile(c,ink,x-shadow-2,y+9,shadow*2+4,6);
 tile(c,color,x-shadow,y+10,shadow*2,4,1);
 tile(c,ink,x-shadow+2,y+10,shadow*2-4,3,1);
 const draw=(u,v,alpha)=>{
   c.save();
   c.translate(round(u),round(v+13-hop));
   c.scale(face*.46,.46);
   if(actor.rollT!=null){c.translate(0,-33);c.rotate(actor.rollT*2*PI);c.translate(0,34)}
   c.globalAlpha=alpha;
   drawFighter(c,g.hero,pose,frame,progress,actor);
   c.restore();
 };
 if((g.dash||g.rush)&&!reduce){
   const {sx,sy}=g;
   for(const i of [-12,-4,7,11]){
     const length=17+(abs(i)*5)%16,dist=8+abs(i)*.6;
     const X=x-sx*dist-sy*i,Y=y-sy*dist+sx*i;
     line(c,abs(i)>9?(g.rush?gold:cyan):color,X,Y,X-sx*length,Y-sy*length);
   }
   for(const age of [5,3,1]){
     const prev=g.trail.at(-age);
     if(prev)draw(prev.x,prev.y,.43-age*.06);
   }
 }
 draw(x,y,1);
 if(g.sentry){
   const X=x+25*cos(g.f*.08),Y=y+25*sin(g.f*.08);
   diamond(c,ink,X,Y,6);diamond(c,purple,X,Y,4);diamond(c,white,X,Y,2);
 }
 if(g.inv){
   const col=g.impact?red:cyan;
   for(let k=0;k<4;k++)arc(c,col,x,y-5,20,k*PI/2+t*.04,1.12);
 }
 if(g.ward)arc(c,g.system==='blade'?deckColor.blade:gold,x,y-5,22,0,T,1,2);
 if(['blade','fist','orbit'].includes(g.system)){
   for(let i=0;i<3;i++){
     b(c,ink,x-9+i*6,y+15,6,4);
     b(c,i<g.pips?deckColor[g.system]:'#493f63',x-8+i*6,y+16,4,2);
   }
 }
 if(g.crewMember)return;
 if(y-hop<47){
   const side=x<44?1:-1;
   window.MugenView?.leader?.(c,x+side*20,y-4-hop,t,.67,side*PI/2);
 }else window.MugenView?.leader?.(c,x,y-30-hop,t,.67);
}
function meleeArc(c,g,color,reduce){
 if(!g.attack)return;
 const {angle:a,x,y}=g,u=1-g.attack/12;
 const side=g.beat===2?-1:1;
 if(g.system==='fist'&&!(g.rushCut&&g.rushBlade)){
   // Stagger three distinct knuckle smears behind the impact star.
   const reach=22+21*sin((.3+.7*u)*PI);
   const headX=x+reach*cos(a),headY=y+reach*sin(a);
   for(let i=-1;i<=1;i++){
     const Y=headY+cos(a)*i*4,X=headX-sin(a)*i*4;
     line(c,color,X,Y,X-20*cos(a),Y-20*sin(a),i?1:3);
   }
   if(u<.6)spark(c,headX,headY,round(8-8*u),white);
   const r=16+14*u;
   arc(c,gold,x,y,r,a-.6,1.2,2);
   return;
 }
 if(g.system&&g.system!=='blade'&&!g.rushCut)return;
 const d=a+side*(reduce?.92:-1.75+min(1,u*1.42)*3.54);
 const r=g.beat===3?48:43;
 for(let i=0;i<24;i++){
   const angle=d-side*i*.117,w=sin(PI*i/24);
   const col=i<8?white:i<16?color:color+'ad';
   arc(c,col,x,y,r-round(w*4),angle,-side*.14,1+round(w*2));
   arc(c,color,x,y,r+1,angle,-side*.13);
   if(i<13)arc(c,white,x,y,r-7,angle,-side*.12);
 }
 if(!reduce&&u<.77){
   const X=x+r*cos(d),Y=y+r*sin(d);
   spark(c,X,Y,4,white);
   if(g.hero==='fei'){
     line(c,gold,x+18*cos(d),y+18*sin(d),X,Y);
     arc(c,gold,X,Y,4,d-2,4.4,2);
   }else if(g.hero==='yang'){
     arc(c,white,x,y,38,a-(d-a),side*1.74,2);
   }
 }
}
function deckBurst(c,g,color,reduce){
 const {x,y,pulse}=g;
 if(!pulse)return;
 const k=pulse/20,r=84*(1-k**3);
 if(r<8)return;
 const alpha=clamp(k*2,0,1);
 c.save();c.globalAlpha=alpha;
 arc(c,cyan,x,y,r,0,T,2,2);
 arc(c,white,x,y,r*.94,0,T,1,3);
 if(!reduce)for(let i=0;i<8;i++){
   const a=T*i/8,dx=cos(a),dy=sin(a);
   const X=x+r*dx,Y=y+r*dy;
   switch(g.system){
    case 'fist':{
     const len=r*.52;
     const m=X-dx*len*.6+dy*6,n=Y-dy*len*.6-dx*6;
     for(const offset of [2,0]){
       const col=offset?ink:gold;
       line(c,col,X,Y+offset,m,n+offset,2);
       line(c,col,m,n+offset,X-dx*len,Y-dy*len+offset);
     }
     break;
    }
    case 'bow':
     line(c,color,X-dx*17,Y-dy*17,X,Y,2);
     for(const d of [-1,1])line(c,white,X,Y,X-dx*7+dy*d*4,Y-dy*7-dx*d*4,2);
     break;
    case 'orbit':
     line(c,color+'ac',X,Y,x+r*cos(a+3*PI/4),y+r*sin(a+3*PI/4));
     diamond(c,color,X,Y,4);diamond(c,white,X,Y,2);
     break;
    case 'gun':
     arc(c,gold,x,y,r-4,a-.21,.42,3);
     line(c,white,X,Y,X-dx*8,Y-dy*8,2);
     break;
    default:
     arc(c,color,x,y,r*.78,a-3*k,.47,3);
     arc(c,white,x,y,r*.78-2,a-3*k,.36);
     spark(c,X,Y,3,color);
   }
 }
 c.restore();
}
function deckBeams(c,g,color,reduce){
 for(const z of g.traces){
   if(z.r){
     const r=z.r*(1-z.life/14);
     arc(c,z.color,z.x,z.y,r,0,T,2,2);
     if(!reduce)arc(c,white,z.x,z.y,r*.94,0,T,1,5);
     continue;
   }
   // Aiming is measured centre-to-centre for collision. The visible
   // tracer departs at shoulder height and strikes the raised enemy torso.
   const base=z.y-(z.direct?(g.system==='gun'?10:8):0);
   const end=z.Y-(z.direct?4:0);
   const a=atan2(end-base,z.X-z.x),u=cos(a),v=sin(a);
   const d=hypot(z.X-z.x,end-base);
   const muzzle=g.system==='gun'?(g.hero==='leo'?24:18):14;
   const start=max(z.direct?min(d,muzzle):0,d*(1-z.life/7));
   const col=z.direct&&z.color===deckColor[g.system]?color:z.color;
   const x=z.x+start*u,y=base+start*v;
   line(c,col+'7f',x-1,y-1,z.X-1,end-1,3);
   line(c,z.life>5?white:col,x,y,z.X,end);
   if(!reduce&&z.direct){
     if(g.system==='gun'&&z.life>4)spark(c,x,y,z.life-2,white);
     if(g.system==='bow'){
       for(const dir of [-1,1])line(c,white,z.X,end,z.X-6*u+dir*3*v,end-6*v-dir*3*u);
       if(g.hero==='jessie')for(let i=9;i<d-start;i+=17){
         line(c,cyan,x+i*u,y+i*v,x+i*u+4*v,y+i*v-4*u);
         line(c,white,x+i*u+4*v,y+i*v-4*u,x+(i+6)*u,y+(i+6)*v);
       }
     }
     if(g.system==='orbit')for(let i=0;i<4;i++){
       const j=(d-start)*i/4,w=4*sin(i*1.4+z.life*.7);
       diamond(c,col,x+j*u+w*v,y+j*v-w*u,4-i);
       diamond(c,white,x+j*u+w*v,y+j*v-w*u,1);
     }
   }
   spark(c,z.X,end,ceil(z.life*.67),white);
 }
}

function drawSwarm(c,g,t,p,reduce){
 for(const d of [0,1,2,3]){
   const phase=d*PI/2+t*.007;
   arc(c,p[3],176,132,85,phase,.4,1,4);
   arc(c,p[3],176,132,29,-phase*2,.38,2,3);
   arc(c,p[4]+'80',176,132,63,-phase,.135,2,2);
   for(const r of [65,82])line(c,p[3],176+r*cos(phase),132+r*sin(phase),176+(r+4)*cos(phase),132+(r+4)*sin(phase));
 }
 diamond(c,p[4]+'66',176,132,9+round(sin(t*.09)*3));
 diamond(c,p[0],176,132,6);
 diamond(c,p[4],176,132,2);
 const cycle=g.f%360;
 if(cycle>=265){
   const hot=cycle>=340;
   const near=clamp((340-cycle)/75,0,1)*44;
   for(let k=-44;k<=44;k+=3){
     const w=round(Math.sqrt(44*44-k*k));
     b(c,hot?'#ff445479':'#ff31501e',176-w,132+k,2*w+1,hot?3:2);
   }
   arc(c,hot?white:red,176,132,44,0,T,2,3);
   arc(c,hot?gold:'#ff9170',176,132,hot?(cycle-340)*2:near,0,T);
   b(c,ink,172,121,8,16);b(c,red,174,123,4,7);b(c,white,174,132,4,3);
 }
 for(const m of g.mobs)if(m.tell){
   const n=m.mode===1?156:67;
   for(let i=14;i<n;i+=7)b(c,m.tell<10?white:red,m.x+m.aimX*i,m.y+m.aimY*i,3,2);
 }
 const foe=(m)=>{
   tile(c,'#05051eaa',m.x-9,m.y+6,19,6);
   c.save();c.translate(round(m.x),round(m.y+8));
   const scale=m.mode===2?.595:.48;
   c.scale((m.x>g.x?-1:1)*scale,scale);
   MugenBeasts.draw(c,m,t);c.restore();
   if(m.mode||m.hp<m.maxHp){
     b(c,ink,m.x-9,m.y+11,18,4);b(c,m.mode===1?gold:red,m.x-8,m.y+12,16*m.hp/m.maxHp,2);
   }
 };
 const pilots=g.team||[g];
 const tint=h=>window.MugenSquad?.stats(h.hero)?.color||deckColor[h.system]||cyan;
 for(const h of pilots)if(h.hp){
   deckBurst(c,h,tint(h),reduce);
   if(h.rush){
     const {x,y}=h.rush.target;
     for(let i=0;i<4;i++)arc(c,gold,x,y-5,17,i*PI/2+.46,.64,2);
   }
 }
 for(const m of g.mobs.slice().sort((a,b)=>a.y-b.y))foe(m);
 for(const h of pilots){
   if(h.hp){
     const color=tint(h);
     deckBeams(c,h,color,reduce);
     meleeArc(c,h,color,reduce);
     deckPilot(c,h,t,color,reduce);
   }
   if(g.team)crewTag(c,h,h.x+spacing(g.team,h,20),max(6,h.y-31));
 }
 for(const o of g.bullets){
   diamond(c,ink,o.x,o.y,6);diamond(c,red,o.x,o.y,5);diamond(c,white,o.x,o.y,2);
 }
}

function mazePlate(c,g,p){
 const rand=random(g.seed);
 b(c,p[0],0,0,W,H);
 for(let i=0;i<g.grid.length;i++){
   const x=mx(i)-10,y=my(i)-10;
   if(g.grid[i]){
     b(c,p[1],x+1,y+1,19,19);
     b(c,p[0],x+9,y+8,3,3);b(c,p[2],x+10,y+9,2);
     for(let k=0;k<4;k++)b(c,p[0]+'7f',x+2+rand()*15,y+rand()*17,1+rand()*2);
     continue;
   }
   tile(c,ink,x,y,20,20);
   tile(c,p[3],x,y,20,16);
   tile(c,p[2],x+1,y+1,18,14);
   b(c,p[0],x+2,y+14,16,2);b(c,p[2],x+2,y+16,16);
   if(rand()<.25){
     for(let k=0;k<3;k++)b(c,p[0],x+4,y+4+3*k,12,2);
   }else{
     tile(c,p[1],x+3,y+3,14,8,1);
     b(c,p[3],x+5,y+5,5,2);b(c,p[3],x+13,y+6,2,3);
   }
   if(g.grid[i+cols])b(c,p[4],x+6,y+16,8);
   if(g.grid[i-1])b(c,p[4],x,y+5,1,4);
 }
}
function rescueMarkers(c,g,t){
 const {route,cell,lit,relays,lost}=g.rescue;
 for(let i=0;i<2;i++){
   const x=mx(route[relays[i]]),y=my(route[relays[i]]);
   if(i<lit){
     line(c,green,x-4,y,x-1,y+3,2);line(c,green,x-1,y+3,x+4,y-2,2);
     continue;
   }
   const color=i===lit?gold:'#a6b4db';
   if(i===lit)arc(c,color,x,y,9+t%30/9,0,T,1,5);
   diamond(c,ink,x,y,9);diamond(c,color,x,y,8);diamond(c,ink,x,y,6);
   if(i===0){
     b(c,color,x,y-3,2,7);b(c,color,x-1,y-2);b(c,color,x-1,y+3,4);
   }else{
     for(const d of [-1,0,1])b(c,color,x-2,y+d*3,5);
     b(c,color,x+1,y-2,2,2);b(c,color,x-2,y+1,2,2);
   }
 }
 const x=mx(cell),y=my(cell);
 tile(c,ink,x-9,y-9,19,19);
 fighter(c,{hero:lost,face:-1},t,x,y+7,.25,'guard');
 for(let i=0;i<4;i++)arc(c,red,x,y,10,t*.04+i*PI/2,1,2);
 // 3 × 5 signal lettering stays legible regardless of operating-system fonts.
 tile(c,t%44<22?'#ae1438':'#77133c',x-9,y-21,19,9,1);
 for(const d of [-4,0,4]){
   const u=x+d-1;
   b(c,white,u,y-19,3);b(c,white,u,y-15,3);
   b(c,white,u,y-18);b(c,white,u+2,y-16);
   if(d)b(c,white,u,y-17,3);
   else{b(c,white,u+2,y-18,1,2);b(c,white,u,y-17,1,2)}
 }
}
const seats=[cyan,gold,'#ff8dc5'];
// Spread labels only when the corresponding heroes overlap.
function spacing(team,h,width){
 const near=team.filter(a=>abs(a.x-h.x)<width&&abs(a.y-h.y)<12);
 return (near.indexOf(h)-(near.length-1)/2)*width;
}
function crewTag(c,h,x,y){
 x=clamp(x,10,W-10);
 if(!h.hp){
   diskCross(c,h.x,h.y);
   y=h.y-12;
 }
 const col=seats[h.slot];
 tile(c,ink,x-9,y-5,19,11,2);
 b(c,col,x-6,y+4,13,1);
 c.save();c.fillStyle=col;c.textAlign='center';c.font='bold 9px monospace';
 c.fillText('P'+(h.slot+1),round(x),round(y)+3);c.restore();
}
function diskCross(c,x,y){
 tile(c,ink,x-7,y-7,15,15,3);b(c,green,x-1,y-5,3,11);b(c,green,x-5,y-1,11,3);
}
function drawMaze(c,g,t,p,reduce,local){
 if(g.team&&local.scan){
   for(let i=1;i<local.path.length;i++){
     const a=local.path[i-1],z=local.path[i];
     line(c,seats[local.slot],mx(a),my(a),mx(z),my(z),2);
   }
 }
 if(g.scan||g.rescue)for(let i=1;i<g.path.length;i++){
   const a=g.path[i-1],z=g.path[i],q=(t%24)/24;
   if(g.rescue){
     line(c,'#412637',mx(a)-1,my(a)-1,mx(z)-1,my(z)-1,3);
     line(c,g.scan?white:'#ff952f',mx(a),my(a),mx(z),my(z));
     const dx=(mx(z)-mx(a))/pitch,dy=(my(z)-my(a))/pitch;
     const x=mx(a)+dx*(8+q*5),y=my(a)+dy*(8+q*5);
     for(const side of [-3,3])line(c,i===1?white:gold,x-dx*3+side*dy,y-dy*3+side*dx,x,y,2);
   }else{
     line(c,'#2da0c3',mx(a),my(a),mx(z),my(z));
     diamond(c,cyan,mx(a)+(mx(z)-mx(a))*q,my(a)+(my(z)-my(a))*q,2);
   }
 }
 for(const trap of g.traps){
   const phase=g.hazard(trap),x=mx(trap.cell),y=my(trap.cell);
   const col=phase<44?red:phase>109?gold:'#6c576f';
   b(c,ink,x-10,y-6,4,12);b(c,ink,x+6,y-6,4,12);
   b(c,col,x-9,y-4,2,8);b(c,col,x+7,y-4,2,8);
   if(phase<44){
     b(c,'#ff204756',x-8,y-6,16,12);b(c,red,x-8,y-2,16,5);b(c,white,x-8,y,16);
   }else if(phase>109){
     for(let k=-4;k<6;k+=4)b(c,gold,x+k,y,2,2);
   }
 }
 if(g.rescue){c.save();c.globalAlpha=.27}
 const x=mx(g.exit),y=my(g.exit),color=g.keys.length?red:green;
 tile(c,ink,x-10,y-10,20,20);
 for(const q of [-1,1])b(c,color,x+8*q,y-8,1,16);
 for(let i=0;i<2;i++)for(const q of [-1,1])line(c,color,x-6+6*i,y+q*4,x-2+6*i,y,2);
 for(const k of g.keys){
   const u=mx(k),v=my(k)+round(sin(t*.09)*2);
   diamond(c,ink,u,v,10);diamond(c,gold,u,v,8);diamond(c,'#d65a1f',u,v,5);
   b(c,white,u-1,v-4,4,3);b(c,white,u-2,v-1,4,2);b(c,white,u,v+1,1,3);
   if(!(t%30))spark(c,u+7,v-6,2,white);
 }
 if(g.rescue){c.restore();rescueMarkers(c,g,t)}
 if(g.team){
   for(const h of g.team.filter(a=>a!==local).concat(local)){
     const col=seats[h.slot];
     if(h.hp){
       tile(c,ink,h.x-7,h.y+5,14,4,1);b(c,col,h.x-5,h.y+7,10,2);
       fighter(c,h,t,h.x,h.y+7,.283);ring(c,h,t);
     }
     crewTag(c,h,h.x+spacing(g.team,h,20),h.y-17);
   }
   return;
 }
 tile(c,ink,g.x-7,g.y+5,14,4,1);
 tile(c,'#57faff33',g.x-9,g.y-10,19,19);
 b(c,cyan,g.x-5,g.y+7,10,2);
 fighter(c,g,t,g.x,g.y+7,.283);
 window.MugenView?.leader?.(c,g.x,g.y-18,t,.55);
 for(const d of [-1,1]){
   b(c,cyan,g.x+9*d,g.y-5,1,9);
   b(c,cyan,g.x+(d<0?-9:6),g.y-6,4);
 }
 ring(c,g,t);
}


function skyline(c,g,p){
 const rand=random(g.seed);
 b(c,p[0],0,0,W,H);
 for(let y=0;y<76;y+=4)b(c,p[3]+floor(y*2.9+18).toString(16),0,y,W,4);
 for(let n=0;n<87;n++)b(c,n%2?white:cyan,rand()*W,rand()*48);
 const sun=232-101*(g.seed%2);
 for(let j=-27;j<=26;j++){
   const w=round(Math.sqrt(27*27-j*j));
   if(j<4||j%4!==0)b(c,j<-12?white:j<0?gold:j<12?'#ff9958':red,sun-w,j+34,w*2);
 }
 for(let k=0;k<3;k++){
   for(let x=-12;x<W;){
     const w=round(7+rand()*19),h=round(rand()*33)+6+abs(x-176)/6-k*7;
     const y=75-h;
     const col=k===0?p[2]:k===1?p[1]:p[0];
     b(c,col,x,y,w,h+7);
     b(c,col,x+2,y-5,w*.55,5);
     if(rand()>.61){
       b(c,col,x+4,y-18,1,15);b(c,red,x+3,y-19,2,2);
     }
     b(c,p[3],x,y,1,h);
     for(let j=y+3;j<72;j+=4)for(let i=x+3;i<x+w-2;i+=4){
       if(rand()>.5)b(c,rand()<.4?gold:p[3],i,j,2);
     }
     if(k===2&&w>18)b(c,p[4],x+2,y+1,w-4,2);
     x+=w+1;
   }
 }
 for(const d of [-1,1]){
   c.save();if(d<0){c.translate(W,0);c.scale(-1,1)}
   for(const x of [0,24,51,92]){
     const h=x*.59+rand()*20+7;
     b(c,ink,x,h,21,H);
     b(c,p[2],x+16,h+2,4,105);b(c,p[4],x+20,h+2,1,83);
     for(let i=0;i<9;i++)b(c,p[3],x+5,h+4+i*7,8,3);
   }
   b(c,red,12,17,16,42);b(c,ink,13,18,14,40);
   for(let i=0;i<3;i++){
     line(c,'#ff7890',15,26+i*12,19,22+i*12,2);
     line(c,'#ff7890',19,22+i*12,23,26+i*12,2);
   }
   c.restore();
 }
 // Perspective: the lane width, hazards and rail ties share this projection.
 for(let y=73;y<H;y++){
   const z=(y-73)/151,w=round((19+62*z)*1.5);
   b(c,ink,0,y,W,1);
   b(c,p[1],176-w,y,w*2,1);
   for(const d of [-1,1]){
     b(c,p[2],176+round(d*w)-4,y,8);
     b(c,p[3],176+round(d*w),y,2);
     b(c,p[4],176+round(d*w)-1,y);
     for(let k=0;k<4;k++)b(c,p[2],176+d*(w+5+(6+k*6)*(z+.2)),y,2);
   }
 }
}
function barrier(c,x,y,size,type,t){
 c.save();c.translate(round(x),round(y));c.scale(size,size);
 if(!type){
   diamond(c,ink,0,-13,12);diamond(c,'#ed8c26',0,-13,10);diamond(c,gold,0,-14,8);
   diamond(c,'#ec782c',0,-13,5);b(c,white,-1,-16,3,7);
   spark(c,6,-19,t%20<10?4:2,white);
 }else if(type===1){
   tile(c,ink,-27,-21,54,24);tile(c,'#e4543d',-25,-19,50,18);
   b(c,'#ffab60',-23,-18,46,3);
   b(c,'#632a3e',-24,-11,48,9);
   for(let i=-19;i<20;i+=8)line(c,gold,i,-10,i-4,-4,3);
   for(const d of [-1,1])line(c,white,0,-29,d*7,-22,3);
 }else if(type===2){
   tile(c,ink,-28,-47,56,22);tile(c,'#672478',-26,-45,52,18);
   for(let i=0;i<3;i++)b(c,i%2?white:'#ff6dca',-27,-43+i*5,54,3);
   for(const d of [-1,1]){
     b(c,ink,d*25-3,-43,6,44);b(c,'#f878ed',d*25-1,-43,2,44);
     line(c,white,0,-14,d*7,-21,3);
   }
 }else{
   tile(c,ink,-27,-47,54,50,4);tile(c,'#895076',-25,-45,50,46,3);
   tile(c,'#492744',-21,-39,42,36);
   b(c,'#cc8f92',-22,-44,44,3);
   for(const d of [-1,1]){
     line(c,'#7b3551',-19,-22+d*15,17,-22-d*15,4);
     line(c,red,-9,-22+d*8,7,-22-d*8,3);
   }
   b(c,'#f75d67',-19,-41,38,2);
 }
 c.restore();
}
function depth(q){return (1-q)/(1+1.25*q)}
function drawRoad(c,g,t,p,reduce,local){
 const moving=t*.015+t*t*.000004;
 for(let k=0;k<16;k++){
   const q=(k+1-(moving%1))/14;
   if(q>1.02)continue;
   const z=depth(q),next=depth(q-.041),w=(19+62*z)*1.5,y=73+z*151;
   b(c,p[0],176-w+5,y,2*w-10,z>.65?2:1);
   for(const d of [-1,1]){
     const u=176+d*w,ny=73+151*next;
     line(c,p[2],u-d*5,y,u-d*9,ny,1+floor(z*2));
     line(c,'#becfe7' ,176+d*w/3,y,176+d*(19+62*next)/2,73+next*151,1+floor(z*2));
     if(k%3===0){
       const u=176+d*(w+8+17*z),h=9+56*z;
       b(c,p[3],u-2,y-h,3+z*5,h);
       tile(c,ink,u-3,y-h-4,7+z*6,10+z*22);
       b(c,p[4],u-2,y-h-3,4+z*5,7+z*19);
       b(c,white,u,y-h-3,2,7+z*19);
     }
   }
 }
 // A finish arch rises before the final row has passed.
 if(g.f>g.limit-94){
   const z=depth((g.limit-g.f)/94),w=28+93*z,y=73+151*z,h=26+57*z;
   for(const d of [-1,1])b(c,green,176+d*w,y-h,3,h);
   for(let i=0;i<24;i++)for(let j=0;j<2;j++)
     b(c,(i+j)%2?ink:green,176-w+i*w/12,y-h+j*w/12,w/12+1,w/12+1);
 }
 const drawRow=row=>{
   const n=row.at-g.f;
   if(n>row.length||n< -9)return;
   const z=depth(n/row.length);
   for(let k=-1;k<=1;k++){
     if(n<=0&&(k===row.crash||k===row.gap))continue;
     const x=176+k*(19+62*z),y=73+151*z;
     barrier(c,x,y,.24+.76*z,row.lanes[k+1],t);
   }
 };
 for(let i=g.rows.length-1;i>=0;i--)if(g.rows[i].at>=g.f)drawRow(g.rows[i]);
 function drawRunner(g){
 tile(c,'#030617bc',g.x-17,220,34,7);
 if(!g.air)for(let i=0;i<4;i++){
   const a=(t+i*5)%19;
   b(c,i%2?cyan:white,g.x-10+i*6,222+a*2,2,4+a*.32);
 }
 if(window.MugenStride)MugenStride(c,g,t);
 else fighter(c,g,t,g.x,g.y+13,.55,g.air?'jump':g.slide?'guard':'walk');
 ring(c,g,t);
 if(g.crewMember)crewTag(c,g,g.x,g.y-(g.slide?22:41));
 else window.MugenView?.leader?.(c,g.x,g.y-(g.slide?22:41),t,.7);
 }
 if(g.team){
   for(const h of g.team.filter(a=>a!==local).concat(local)){
     if(!h.hp)continue;
     c.save();
     c.translate(h.x+spacing(g.team,h,22),224);c.scale(.76,.76);c.translate(-h.x,-224);
     if(h!==local)c.globalAlpha=.7;
     drawRunner(h);c.restore();
   }
 }else drawRunner(g);
 for(const row of g.rows)if(row.at<g.f)drawRow(row);
}
function plate(g){
 const sheet=document.createElement('canvas');sheet.width=W;sheet.height=H;
 const c=sheet.getContext('2d'),p=themes[g.theme];
 ({runner:skyline,maze:mazePlate,swarm:deck})[g.kind](c,g,p);
 return sheet;
}
function paint(c,back,g,t,reduce,local=g){
 c.drawImage(back,0,0);
 const clock=reduce?0:t;
 ({runner:drawRoad,maze:drawMaze,swarm:drawSwarm})[g.kind](c,g,clock,themes[g.theme],reduce,local);
 for(const o of g.fx)b(c,o.color,o.x,o.y,o.life>10?3:1,2);
 if(g.team)for(const h of g.team)for(const o of h.fx)b(c,o.color,o.x,o.y,o.life>10?3:1,2);
 if(!reduce&&local.impact){
   b(c,red,0,0,W,2);b(c,red,0,H-2,W,2);
 }
}


// The same four-direction pad can be rolled under one thumb while the other
// holds an ability. A completed swipe changes exactly one lane in the runner.
const commands={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',
 KeyD:'right',ArrowRight:'right',KeyJ:'j',Space:'j',KeyQ:'q',KeyK:'q',KeyG:'rush'};
const button=(k,s,name=s)=>'<button type="button" data-sortie="'+k+'" aria-label="'+name+'">'+s+'</button>';
const copy={
 swarm:[
  ['四面来袭','Hold the Deck'],
  ['坚持 24 秒，避开红圈。自动近战，每击败 18 只怪物回一格血。','Survive 24s. Dodge red rings. Auto-attack nearby foes. Heal every 18 kills.'],
  ['震退','Burst'],['翻滚','Roll'],['甲板已守住','Deck secured']],
 maze:[
  ['断电迷宫','Grid Blackout'],
  ['拿到两枚金色电芯，赶到右下角出口。红色电网会伤人，扫描可指路。','Grab both gold cells and reach the exit at bottom right. Scan for a route. Phase through red beams.'],
  ['扫描','Scan'],['相移','Phase'],['供电已恢复','Grid online']],
 runner:[
  ['分散了！','Split up!'],
  ['跟着金色晶片跑 16 秒。跳过路障，按住下蹲穿过光束，换道避开货箱。','Follow gold shards for 16s. Jump barriers, hold duck under beams and dodge crates.'],
  ['跳跃','Jump'],['下蹲','Duck'],['小队已会合','Reunited']]
};
class Sortie{
 constructor(parent,opt){
   this.opt=opt;
   this.g=make(opt);
   this.g.sound=cue=>sound.play(cue);
   const me=this.me=this.g.team?.[opt.coop?.side]||this.g;
   const {hero,kind}=me;
   const info=this.info=copy[kind].map(pair=>pick(...pair));
   if(kind==='swarm'&&me.quickStep)info[3]=pick('滑步','Quickstep');
   if(kind==='swarm'&&deckCopy[me.system])info[1]=pick('坚持 24 秒，避开红圈。','Survive 24s. Dodge red rings. ')+pick(...deckCopy[me.system]);
   if(me.meleeRush){
     info[1]+=pick(' 突击贴近敌人并挥击，途中可受伤。',' Rush closes in and strikes. You can still take damage.');
     if(me.pursuit)info[1]+=pick(' 追身可双击方向键突击。',' Pursuit lets you double-tap a direction to rush.');
   }
   if(kind==='maze'&&me.responders.length)info[1]=pick(
     '集齐两枚电芯，从右下角撤离。扫描指路，相移穿电网。9 秒没靠近目标就会失联，队友须沿黄线经过 1、2 号站赶到 SOS。',
     'Scan for two cells, then exit bottom right. Phase through beams. No progress for 9s? Teammates must follow the gold line through 1 and 2 to SOS.');
   if(opt.coop){
     if(kind==='maze')info[1]=pick('分头收集两枚电芯。扫描指路，相移穿过电网。任一人抵达右下出口即可通关。','Split up for both cells. Scan for a route and phase through beams. One player must reach the exit.');
     info[1]+=kind==='runner'?pick(' 队友集齐两枚晶片能救回倒地的你。',' Allies can revive you by collecting two shards.'):pick(' 靠近绿色十字救起队友。',' Reach a green cross to revive a teammate.');
   }
   this.heroName=I18n.cast.find(h=>h.id===hero)?.name||hero;
   this.parent=parent;this.runner=kind==='runner';this.mode='ready';
   this.keys=new Set();this.touch=new Map();this.pending=new Set();
   this.af=0;this.acc=0;
   const el=this.el=document.createElement('div');
   el.className='sf-root sf-'+kind;
   el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
   el.setAttribute('aria-label',info[0]);
   const rush=pick('突击','Rush');
   const actions=(me.meleeRush?button('rush',rush+'<small>G</small>',rush):'')+
     button('j',info[2]+'<small>'+(this.runner?'W':'J')+'</small>',info[2])+
     button('q',info[3]+'<small>'+(this.runner?'S':'Q')+'</small>',info[3]);
   el.innerHTML=`<div class="sf-board">
    <header><b></b><strong></strong><span></span>${button('pause','Ⅱ',pick('暂停','Pause'))}</header>
    <canvas width="${W}" height="${H}"></canvas><div class="sf-track"><div></div></div>
    <div class="sf-chin"><b>${this.heroName}</b><span></span></div>
    <div class="sf-input">
     <div class="sf-dpad">${button('left','◀',pick('左','Left'))}${button('right','▶',pick('右','Right'))}
       ${this.runner?'':button('up','▲',pick('上','Up'))+button('down','▼',pick('下','Down'))}</div>
     <div class="sf-actions${me.meleeRush?' sf-rush':''}">${actions}</div>
    </div>
   </div><div class="sf-shade"></div>`;
   parent.append(el);
   const select=s=>el.querySelector(s);
   this.shade=select('.sf-shade');
   if(opt.coop){
     el.classList.add('sf-crew');
     const leave=select('[data-sortie=pause]');
     leave.textContent='×';leave.ariaLabel=pick('退出组队','Leave crew');
     this.crewHud=select('.sf-chin b');
     this.crewHud.style.color=seats[me.slot];
   }
   this.hp=select('header b');this.timer=select('header strong');this.infoLine=select('header span');
   this.score=select('.sf-chin span');this.progress=select('.sf-track div');
   if(kind==='maze')this.callsign=select('.sf-chin b');
   this.canvas=select('canvas');this.ctx=this.canvas.getContext('2d');this.ctx.imageSmoothingEnabled=false;
   this.back=plate(this.g);this.pad=select('.sf-dpad');this.controls={};
   for(const key of ['left','right','up','down','j','q','rush'])this.controls[key]=select('[data-sortie='+key+']');
   el.oncontextmenu=e=>e.preventDefault();
   el.onclick=e=>{
     const b=e.target.closest('[data-sortie]')?.dataset.sortie;
     if(b==='go')this.play();
     if(b==='quit'&&this.mode!=='play')this.askExit();
     if(b==='pause'&&this.mode==='play')this.pause();
   };
   el.onpointerdown=e=>{
     if(e.button!==0||this.mode!=='play')return;
     const k=e.target.closest('[data-sortie]')?.dataset.sortie;
     if(k==='pause')return;
     if(k&&this.controls[k]){
       this.touch.set(e.pointerId,{key:k,pad:this.pad.contains(e.target)});
       this.pending.add(k);
     }else if(e.target===this.canvas){
       this.touch.set(e.pointerId,{x:e.clientX,y:e.clientY,drag:true});
     }else return;
     el.setPointerCapture(e.pointerId);e.preventDefault();
   };
   el.onpointermove=e=>{
     const tap=this.touch.get(e.pointerId);
     if(!tap||!tap.pad&&!tap.drag)return;
     let x,y;
     if(tap.pad){
       const r=this.pad.getBoundingClientRect();
       x=e.clientX-r.left-r.width/2;y=e.clientY-r.top-r.height/2;
       if(hypot(x,y)>r.width*.9||hypot(x,y)<8){tap.key='';return}
     }else{
       x=e.clientX-tap.x;y=e.clientY-tap.y;
       if(hypot(x,y)<(this.runner?18:9)){
         tap.key='';return;
       }
     }
     const next=abs(x)>abs(y)?x<0?'left':'right':y<0?'up':'down';
     if(next!==tap.key)this.pending.add(next);
     tap.key=next;
     if(tap.drag&&this.runner){tap.x=e.clientX;tap.y=e.clientY;tap.drag=false}
   };
   el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>this.touch.delete(e.pointerId);
   this.portrait=innerWidth<innerHeight;
   this.panel();this.render();
 }
 panel(){
   const {mode,g,info,shade}=this,end=mode==='result';
   const help=g.rescue?pick('沿黄线走，依次点亮 1、2 号中继站，再到 SOS 信标救回队友。','Follow the gold line to light relays 1 and 2 in order, then reach the SOS beacon.'):info[1];
   const title=end?g.won?info[4]:g.hp?pick('时间耗尽','Time up'):pick('失去联络','Signal lost'):
     mode==='ready'?info[0]:this.opt.coop?pick('退出会结束组队','End the session for all?'):pick('已暂停','Paused');
   const touch=matchMedia('(pointer:coarse)').matches;
   let controls=touch?this.runner?pick('划动换道 · 点跳跃或按住下蹲','Swipe lanes. Tap Jump or hold Duck.'):
     pick('左手移动，右手点','Move on left, tap ')+info[2]+pick('或',' or ')+info[3]:
     this.runner?pick('A / D 换道　W 跳跃　S 下蹲','A / D lanes　W jump　S duck'):
     pick('方向键移动','Move with arrows')+'　J '+info[2]+'　Q '+info[3];
   if(this.me.meleeRush)controls=touch?
     pick('左手移动　右手突击、震退或','Move with your left thumb. Tap Rush, Burst or ')+info[3]:
     controls+'　G '+pick('突击','Rush');
   shade.hidden=false;
   shade.innerHTML=`<section>
    <div class="sf-lead"><canvas width="110" height="110"></canvas>
    <div><small>${this.heroName}</small><h2>${title}</h2></div></div>
    <p>${end?this.caption()+'　·　'+((g.f/60).toFixed(1))+'s':help}</p>
    <div class="sf-help">${end?pick('战斗得分 ','Score ')+g.score:controls}</div>
    <nav>${end?'':button('quit',g.team?pick('全队退出','End session'):pick('返回机库','Hangar'))}${button('go',end?pick('继续','Continue'):mode==='ready'?pick('出发','Start'):pick('继续','Resume'))}</nav>
   </section>`;
   if(g.team)shade.querySelector('small').textContent='P'+(this.me.slot+1)+' · '+this.opt.coop.names[this.me.slot]+' / '+this.heroName;
   this.intro=shade.querySelector('canvas').getContext('2d');
   shade.querySelector('[data-sortie=go]').focus({preventScroll:true});
   this.drawIntro();
 }
 drawIntro(){
   const c=this.intro;
   c.clearRect(0,0,110,110);c.save();c.translate(43,103);
   drawFighter(c,this.me.hero,this.mode==='result'?(this.g.won?'win':'idle'):'idle',this.opt.reduce?0:floor(this.af),0,{});
   c.restore();
 }
 play(){
   if(this.mode==='result'){this.close();return}
   if(this.mode==='confirm'){this.mode='ready';this.panel();return}
   if(this.mode==='play'||this.closed)return;
   sound.play(this.mode==='ready'?'launch':'select');
   this.mode='play';this.shade.hidden=true;this.acc=0;
 }
 pause(){
   if(this.mode!=='play')return;
   this.keys.clear();this.touch.clear();this.pending.clear();
   this.mode='pause';this.panel();
 }
 askExit(){
   if(this.opt.coop&&this.mode==='ready'){this.mode='confirm';this.panel();return}
   this.close(true);
 }
 blur(){this.pause()}
 key(e){
   const code=e.code;
   if(this.closed||e.repeat)return true;
   if(code==='Escape'||code==='KeyP'){
     if(this.mode==='play')this.pause();
     else if(this.mode==='result')this.close();
     else if(this.mode==='ready')this.askExit();
     else this.play();
   }else if(this.mode==='play'){
     if(commands[code]){this.keys.add(code);this.pending.add(commands[code])}
   }else if(['Enter','NumpadEnter','KeyJ','Space'].includes(code)){
     if(this.shade.querySelector('[data-sortie=quit]')===document.activeElement)this.askExit();
     else this.play();
   }else if(['Tab','ArrowLeft','ArrowRight'].includes(code)){
     const back=this.shade.querySelector('[data-sortie=quit]');
     (back&&document.activeElement!==back?back:this.shade.querySelector('[data-sortie=go]')).focus();
   }
   return true;
 }
 up(code){this.keys.delete(code)}
 close(exit=false){
   if(this.closed)return;
   this.closed=true;
   if(exit)this.opt.onExit();
   else this.opt.onFinish(this.g.won,this.g.score);
 }
 destroy(){this.closed=true;this.el.remove()}
 netInput(){
   const active=new Set(this.pending);
   for(const code of this.keys)active.add(commands[code]);
   for(const t of this.touch.values())if(t.key)active.add(t.key);
   const press=this.runner?this.pending:active;
   if(this.runner){
     // Vertical keys are aliases of the on-screen buttons. Lane changes and
     // jumps use edges, so a held key never skips a lane or auto-jumps.
     if(active.has('up'))active.add('j');
     if(active.has('down'))active.add('q');
   }
   const pad=[press.has('right')-press.has('left'),press.has('down')-press.has('up'),
     +press.has('j')+2*active.has('q')+4*this.pending.has('rush')];
   for(const [k,b] of Object.entries(this.controls))if(b)b.classList.toggle('sf-down',active.has(k));
   this.pending.clear();
   return pad;
 }
 netValid(p){
   return Array.isArray(p)&&p.length===3&&p.every(Number.isInteger)&&abs(p[0])<=1&&abs(p[1])<=1&&p[2]>=0&&p[2]<=7;
 }
 unpack([dx,dy,k]){
   return {dx,dy,j:k&1,q:k&2,rush:k&4};
 }
 netStep(pads){
   if(this.closed||this.mode!=='play')return;
   this.step(pads.map(p=>this.unpack(p)));this.render();
 }
 step(input=this.unpack(this.netInput())){
   this.g.step(input);
   if(this.g.done){
     this.mode='result';this.panel();sound.play(this.g.won?'win':'lose');
   }
 }
 caption(){
   const g=this.g;
   if(g.kind==='runner')return pick('晶片 ','Shards ')+g.chips;
   if(g.rescue)return pick('搜救 ','Rescue ')+g.rescue.lit+'/2';
   if(g.kind==='maze')return pick('电芯 ','Cells ')+(2-g.keys.length)+'/2';
   return pick('击败 ','KOs ')+g.kills;
 }
 render(){
   const g=this.g;
   const me=this.me||g;
   paint(this.ctx,this.back,g,this.mode==='ready'?floor(this.af):g.f,this.opt.reduce,me);
   if(g.team){
     this.hp.textContent=g.team.map(h=>'P'+(h.slot+1)+'♥'+h.hp).join(' ');
     this.hp.style.fontSize='.82em';
     this.crewHud.textContent='P'+(me.slot+1)+' · '+(me.hp?this.heroName:pick('等待救援','Down'));
   }else this.hp.textContent='♥'.repeat(g.hp)+'♡'.repeat(g.maxHp-g.hp);
   this.timer.textContent=((g.limit-g.f)/60).toFixed(1)+'s';
   this.timer.classList.toggle('sf-hurry',g.limit-g.f<=300);
   this.infoLine.textContent=this.caption();
   const duration=g.kind==='maze'?(g.rescue?rescueFrames:mazeSeconds*60):g.limit;
   this.progress.style.width=(g.limit-g.f)/duration*100+'%';
   this.score.textContent=pick('得分 ','Score ')+g.score;
   if(g.kind==='maze'&&!g.team){
     this.heroName=I18n.cast.find(h=>h.id===g.hero)?.name||g.hero;
     this.callsign.textContent=this.heroName;
     this.el.classList.toggle('sf-sos',!!(g.warning||g.rescue));
     if(g.warning)this.score.textContent=pick('即将失联 ','Signal loss in ')+g.warning+'s';
     if(g.rescue){
       const r=g.rescue;
       const lost=I18n.cast.find(h=>h.id===r.lost)?.name||r.lost;
       this.score.textContent=g.cell!==r.route[r.next-1]?pick('返回黄线','Rejoin path'):
         g.limit-g.f>15*60&&!r.lit?pick('失联 ','Lost ')+lost:
         pick('沿黄线 ','Follow ')+['1 → 2 → SOS','2 → SOS','SOS'][r.lit];
     }else if(g.reunited&&g.f-g.reunion<150)this.score.textContent=pick('营救成功','Reunited');
   }
   for(const k of ['j','q','rush']){
     const button=this.controls[k];
     if(!button)continue;
     const cooldown=k==='rush'?me.rushCD:me[k];
     button.style.setProperty('--charge',(1-cooldown/me[k+'Max'])*100+'%');
     button.classList.toggle('sf-cooling',!!cooldown);
   }
 }
 tick(t,ms){
   if(this.closed||this.opt.coop&&this.mode==='play')return;
   if(this.portrait!==(innerWidth<innerHeight)){
     this.portrait=innerWidth<innerHeight;this.pause();
   }
   const frames=clamp(ms,0,100)*.06;
   if(this.mode==='play'){
     this.acc+=frames;
     while(this.acc>=1&&this.mode==='play'){
       this.acc--;this.step();
     }
     this.render();
   }else if(!this.opt.reduce){
     this.af+=frames;
     this.drawIntro();
     if(this.mode==='ready')this.render();
   }
 }
}
Sortie.make=make;
window.MugenSortie=Sortie;
})();
