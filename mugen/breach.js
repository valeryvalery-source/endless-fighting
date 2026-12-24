// Boarding party. A short, self-contained raycast encounter between two
// platform rooms. Simulation uses the same 60 Hz clock as the cabinet.
(() => {
'use strict';
const {PI,sin,cos,sqrt,min,max,hypot,abs,floor,round,atan2}=Math;
const W=416,H=234,F=218,MW=17,MH=13,mid=H/2;
const clamp=(n,a,b)=>max(a,min(b,n)),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const angle=d=>atan2(sin(d),cos(d)),pick=(a,b)=>window.I18n?.en?b:a;
const areas=[
 ['蓝湾船坞','Bluewater','54ecff','4882b7','132039'],
 ['熔炉环廊','Furnace','ffb244','ab575a','271838'],
 ['极光甲板','Aurora','64ffc4','4c848f','141b3a'],
 ['红移机库','Redshift','ed9dff','8359ae','271531']
];
const enemyTypes=[
 {hp:2,armor:'#dc3455',trim:'#ff7662',eye:'#fff192',height:.92,rate:125,damage:11},
 {hp:3,armor:'#8134ca',trim:'#ce89ff',eye:'#b8fbff',height:.87,rate:164,damage:9},
 {hp:4,armor:'#ef7835',trim:'#ffc338',eye:'#fff5c3',height:1.13,rate:195,damage:16}
];
// Wind-up is in ticks. Each attack snapshots the player's position just once.
const heavyAttacks=[
 {name:['磁轨炮','RAIL'],wind:66,speed:.185,dmg:26,angles:[0],color:'#ff5263',sound:'chargedRelease'},
 {name:['扇形齐射','FAN'],wind:90,speed:.106,dmg:19,angles:[-.24,-.12,0,.12,.24],color:'#ef80ff',sound:'mindfire'},
 {name:['爆破弹','MORTAR'],wind:84,speed:.098,dmg:34,angles:[0],radius:1.35,color:'#ffb129',sound:'heavy'}
];
function map(rand,layout){
 const wall=new Uint8Array(MW*MH);
 const block=(x,y,t=1)=>wall[x+MW*y]=t;
 for(let x=0;x<MW;x++)for(let y=0;y<MH;y++){
  if(!x||!y||x===MW-1||y===MH-1)block(x,y,(x+y)%4<2?1:2);
 }
 for(const sign of [-1,1]){
  const bar=(x,y,w,h,type)=>{
   for(let a=0;a<w;a++)for(let b=0;b<h;b++)block(x+a,6+sign*(y+b),type);
  };
  bar(5,2,1,2,3);bar(11,2,1,2,3);
  if(layout===0){bar(7,4,3,1,2);bar(3,2,2,1,1);bar(12,2,2,1,1)}
  if(layout===1){bar(8,1,1,3,2);bar(3,4,3,1,1);bar(11,4,3,1,1)}
  if(layout===2){bar(8,2,2,2,1);bar(4,3,1,1,2);bar(12,3,1,1,2)}
  if(rand()>.5)bar(14,4,1,1,3);
  else bar(2,4,1,1,3);
 }
 block(16,6,4);
 return wall;
}
class Boarding{
 constructor(opt){
  this.opt=opt;this.rand=MugenRoute.random(opt.seed^0x1e7f2a);
  this.layout=floor(this.rand()*3);this.area=(opt.theme+this.layout)%areas.length;
  this.walls=map(this.rand,this.layout);
  // Every seat owns its aim, body, magazine and cooldowns. Simulation order
  // is always P1..P3. Render views below never switch the simulation's seat.
  this.slot=0;
  this.team=Array.from({length:opt.coop?.names.length||1},(_,slot)=>({
   slot,hero:opt.crew?.[slot]?.hero||opt.hero||'pan',
   p:{x:2.1,y:6.5+[0,-.82,.82][slot],a:0,pitch:0},
   hp:100,mag:10,reserve:40,ads:0,hit:0,damaged:0,recoil:0,cool:0,reload:0,pulse:0,ring:0,bob:0,kills:0
  }));
  this.door={x:15.62,y:6.5};
  this.tick=0;this.heat=min(10,opt.stage-1);
  this.danger=min(.65,(opt.pressure||0)*.02);
  this.score=0;this.done=false;this.won=false;
  this.foes=[];this.shots=[];this.fx=[];this.sfx=opt.sfx||(()=>{});
  this.nextHeavy=0;
  this.batch=6+min(4,floor(opt.stage/2)+floor(opt.index/5));
  this.total=this.batch*3;this.kills=this.wave=this.intermission=0;
  this.deploy();
  this.radar=new Int16Array(MW*MH);
  this.queue=new Int16Array(MW*MH);
 }
 deploy(){
  this.wave++;
  const pool=[[5.9,6.15],[8.6,6.95],[3.6,1.7],[13.7,10.6],[12.5,3.55],[5.4,11.42],[9.5,1.5],[14,6.7],[3.5,9.6],[7.5,8.6]];
  for(let i=0;i<this.batch;i++){
   const [x,y]=pool.splice(i<2?0:floor(this.rand()*pool.length),1)[0];
   const at=this.empty(x,y)?{x,y}:{x:clamp(x,2.5,14),y:y<6?1.5:11.5};
   // Avoid a reinforcement spawning on top of someone who moved forward.
   if(this.wave>1&&this.team.some(h=>h.hp&&dist(h.p,at)<2)){
    for(let k=0;k<MW*MH;k++){
     const x=k%MW+.5,y=floor(k/MW)+.5;
     if(this.empty(x,y)&&!this.team.some(h=>h.hp&&dist(h.p,{x,y})<3)&&
        !this.foes.some(m=>dist(m,{x,y})<1.5)){at.x=x;at.y=y;break}
    }
   }
   const type=i===0?0:(i+this.layout)%3;
   this.foes.push({...at,type,hp:enemyTypes[type].hp,phase:this.rand()*6,charge:0,cool:66+i*28,flash:0,stun:0});
  }
  if(this.wave>1)this.sfx('round');
 }
 tile(x,y){return this.walls[floor(x)+MW*floor(y)]}
 empty(x,y,r=.24){
  return x>r&&x<MW-r&&y>r&&y<MH-r&&!this.tile(x-r,y-r)&&!this.tile(x+r,y+r)&&!this.tile(x-r,y+r)&&!this.tile(x+r,y-r);
 }
 move(p,x,y){
  if(this.empty(p.x+x,p.y))p.x+=x;
  if(this.empty(p.x,p.y+y))p.y+=y;
 }
 visible(a,b){
  const n=Math.ceil(max(abs(b.x-a.x),abs(b.y-a.y))*14);
  for(let i=1;i<n;i++)if(this.tile(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;
  return true;
 }
 // All robots share a distance field. No aiming or attacks through walls.
 flood(){
  const d=this.radar,q=this.queue;d.fill(-1);
  let end=0;
  for(const {hp,p} of this.team)if(hp){
   const index=floor(p.x)+floor(p.y)*MW;
   if(d[index]<0){q[end++]=index;d[index]=0}
  }
  for(let i=0;i<end;i++)for(const k of [q[i]+1,q[i]-1,q[i]+MW,q[i]-MW]){
   if(!this.walls[k]&&d[k]<0){q[end++]=k;d[k]=d[q[i]]+1}
  }
 }
 height(e){return e.type===2?.56:.78+.07*sin(this.tick*.06+e.phase)}
 aim(assist=false,p=this.p){
  let best=Infinity,target=null;
  for(const e of this.foes){
   if(!e.hp)continue;
   const d=dist(p,e),a=angle(atan2(e.y-p.y,e.x-p.x)-p.a);
   const cross=abs(sin(a)*d),v=abs(p.pitch*d-(this.height(e)-.68));
   if(d>=best||abs(a)>1||cross>.37+(assist?.045:.012)*d||v>.42||!this.visible(p,e))continue;
   target={e,crit:cross<.18&&v<.23};best=d;
  }
  return target;
 }
 hurt(e,n,h){
  if(!e.hp)return;
  e.hp=max(0,e.hp-n);e.flash=6;h.hit=8;
  if(!e.hp){
   this.score+=120;h.hit=13;h.kills++;this.kills++;
   if(this.foes.every(m=>!m.hp)){this.shots=[];this.sfx('beacon')}
   else this.sfx('smash');
  }else this.sfx('hit');
  for(let i=0;i<(e.hp?5:17);i++)this.fx.push({x:e.x,y:e.y,z:this.height(e),a:this.rand()*2*PI,t:16+round(this.rand()*5)});
 }
 load(h){
  if(h.reload||!h.reserve||h.mag===10)return;
  h.reload=57;this.sfx('reload');
 }
 windUp(e,a,h){
  // One warning at a time. A lone survivor alternates with regular fire.
  const heavy=this.tick>=this.nextHeavy&&!e.lastHeavy;
  e.lastHeavy=heavy;
  e.aim=a;e.target=h.slot;
  if(heavy){
   e.heavy=heavyAttacks[e.type];
   e.mark={x:h.p.x,y:h.p.y};
   e.charge=e.heavy.wind;
   this.nextHeavy=this.tick+e.charge+100;
   this.sfx('chargeStart');
  }else e.charge=e.type===2?50:34;
 }
 cancel(e,stun){
  e.charge=0;e.cool=max(e.cool,32);e.heavy=e.mark=null;e.stun=stun;
 }
 fire(e,d){
  const stats=enemyTypes[e.type],heavy=e.heavy;
  const speed=heavy?.speed??(.053+.002*this.heat+(e.type===2?.011:0));
  const burst=heavy?.angles??(e.type===1?[-.165,0,.165]:[0]);
  for(const off of burst)this.shots.push({
   x:e.x,y:e.y,dx:speed*cos(e.aim+off),dy:speed*sin(e.aim+off),
   dmg:round((heavy?.dmg??stats.damage)*(1+this.danger)),heavy,mark:e.mark
  });
  e.cool=round((stats.rate-3*this.heat+floor(this.rand()*24))/(1+this.danger));
  if(heavy)this.sfx(heavy.sound);
  else if(d<5)this.sfx('needle');
  e.heavy=e.mark=null;
 }
 impact(s,h){
  if(h.damaged)return;
  h.damaged=33;h.hp=max(0,h.hp-s.dmg);this.sfx('smash');
  h.bearing=atan2(-s.dy,-s.dx);
 }
 advance(s){
  const radius=s.heavy?.radius;
  if(radius&&dist(s,s.mark)<=s.heavy.speed){
   // The shell lands at the original mark, never on an updated aim point.
   for(const h of this.team)if(h.hp&&dist(h.p,s.mark)<=radius&&this.visible(h.p,s.mark))this.impact(s,h);
   this.sfx('sunquake');
   for(let i=0;i<32;i++)this.fx.push({...s.mark,z:.07,a:i*PI/16,t:18,blast:true});
   return false;
  }
  s.x+=s.dx;s.y+=s.dy;
  if(this.tile(s.x,s.y))return false;
  if(!radius)for(const h of this.team)if(h.hp&&dist(h.p,s)<=.285&&this.visible(h.p,s)){
   this.impact(s,h);return false;
  }
  return true;
 }
 enemy(e){
  let target=e.charge?this.team[e.target]:null;
  if(!target?.hp){
   if(e.charge){this.cancel(e,0);return}
   let best=Infinity;
   for(const h of this.team)if(h.hp){
    const cost=dist(h.p,e)+(this.visible(h.p,e)?0:100);
    if(cost<best){target=h;best=cost}
   }
   if(!target)return;
  }
  const p=target.p,d=dist(p,e),a=atan2(p.y-e.y,p.x-e.x);
  if(e.flash)e.flash--;
  if(e.stun){e.stun--;return}
  const see=this.visible(p,e);
  if(e.charge){
   if(!see){this.cancel(e,0);return}
   if(!--e.charge)this.fire(e,d);
   else if(e.heavy)return; // Hold position so the telegraph stays accurate.
  }else if(see){
   if(e.cool>0)e.cool--;
   if(d<8.5&&e.cool===0){this.windUp(e,a,target);return}
   const f=d>4?.021:d<1.8?-.024:0,side=sin(this.tick*.026+e.phase)*.019;
   this.move(e,cos(a)*f-sin(a)*side,sin(a)*f+cos(a)*side);
  }else if(this.tick>60){
   const i=floor(e.x)+MW*floor(e.y),d=this.radar;
   const j=[i+1,i-1,i+MW,i-MW].find(k=>d[k]>=0&&d[k]<d[i]);
   if(j!=null){
    const dir=atan2(floor(j/MW)+.5-e.y,j%MW+.5-e.x);
    this.move(e,.018*cos(dir),.018*sin(dir));
   }
  }
  for(const m of this.foes){
   if(e===m||!m.hp||dist(e,m)>.79)continue;
   this.move(e,(e.x-m.x)*.028,(e.y-m.y)*.028);
  }
 }
 control(h,k){
  const p=h.p;
  const scale=1/(1+h.ads*.58);
  p.a=angle(p.a+clamp((k.turn||0)*.044+(k.pan||0),-.65,.65)*scale);
  p.pitch=clamp(p.pitch+(k.tilt||0)*scale,-.22,.22);
  if(!k.tilt)p.pitch*=.935;
  h.ads+=(Number(!!k.scope)-h.ads)*.24;
  const x=k.side||0,y=k.forward||0,speed=.063*scale/max(1,hypot(x,y));
  this.move(p,(cos(p.a)*y-sin(p.a)*x)*speed,(sin(p.a)*y+cos(p.a)*x)*speed);
  h.moving=!!(x||y);
  h.bob+=hypot(x,y)*.16;
  for(const key of ['hit','damaged','cool','recoil','pulse','ring'])if(h[key])h[key]--;
  if(h.reload&&!--h.reload){
   const n=min(10-h.mag,h.reserve);
   h.mag+=n;h.reserve-=n;
   this.sfx('beacon');
  }
  if(k.q&&!h.pulse){
   h.ring=19;h.pulse=195;this.sfx('blink');
   for(const e of this.foes)if(e.hp&&dist(e,p)<4.3&&this.visible(p,e)){
    h.crit=false;this.hurt(e,3,h);this.cancel(e,70);
   }
   this.shots=this.shots.filter(s=>dist(s,p)>4.3);
  }
  if(k.reload||!h.mag)this.load(h);
  if(k.fire&&!h.reload&&!h.cool&&h.mag){
   h.cool=9;h.mag--;h.recoil=7;this.sfx('rifle');
   const target=this.aim(k.assist,p);
   if(target){
    const {e,crit}=target;h.crit=crit;
    this.hurt(e,crit?2:1,h);
    if(crit&&e.heavy&&e.hp){this.cancel(e,45);this.sfx('reloadCancel')}
    if(crit)this.score+=25;
   }
   if(!h.mag)this.load(h);
  }
 }
 step(...pads){
  if(this.done)return;
  this.tick++;
  for(const h of this.team)if(h.hp)this.control(h,pads[h.slot]||{});
  if(this.tick%12===1)this.flood();
  this.fx=this.fx.filter(s=>{
   const speed=s.blast ? .075 : .035;
   s.x+=speed*cos(s.a);s.y+=speed*sin(s.a);s.z+=(s.t-10)*.006;
   return --s.t>0&&!this.tile(s.x,s.y);
  });
  this.foes=this.foes.filter(e=>e.hp);
  for(const e of this.foes)this.enemy(e);
  this.shots=this.shots.filter(s=>this.advance(s));
  const alive=this.team.filter(h=>h.hp>0);
  if(!alive.length){this.done=true;return}
  if(!this.foes.length&&this.kills===this.wave*this.batch&&this.kills<this.total){
   if(!this.intermission){
    this.intermission=48;
    for(const h of this.team){
     h.hp=h.hp?min(100,h.hp+20):40;
     h.reserve+=20;h.damaged=0;
    }
   }else if(!--this.intermission)this.deploy();
  }else if(this.kills===this.total&&alive.some(h=>dist(h.p,this.door)<1.15)){
   this.done=this.won=true;
   this.score+=round(this.team.reduce((s,h)=>s+h.hp,0)*3/this.team.length)+max(0,840-floor(this.tick/3));
   this.sfx('win');
  }
 }
 // View state is local. Enemy logic never reads which human owns the screen.
 view(slot){
  const follow=()=>this.team[slot].hp?slot:(this.team.find(h=>h.hp)?.slot??slot);
  return Object.create(this,{slot:{get:follow}});
 }
}
for(const key of ['p','hp','ads','mag','reserve','reload','recoil','damaged','bearing','bob','hit','crit','pulse','ring','cool']){
 Object.defineProperty(Boarding.prototype,key,{
  get(){return this.team[this.slot][key]},
  set(v){this.team[this.slot][key]=v}
 });
}
window.MugenBoarding=Boarding;

// Procedural steel panels, glass, hazard markings and barrel lights sampled
// at native resolution. The same grid is used for occlusion and projectiles.
function surface(w,h){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 const c=el.getContext('2d');c.imageSmoothingEnabled=false;
 return c;
}
const ink='#090c20',pearl='#f4fcff',hot='#ff5b4c',gold='#ffd369',ice='#80f6ff';
function pens(c){
 function b(color,x,y,w=1,h=1){
  c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
 }
 function p(col,...pts){
  c.fillStyle=col;c.beginPath();c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.closePath();c.fill();
 }
 function dot(col,x,y,r){
  for(let j=-r;j<=r;j++){const dx=round(sqrt(r*r-j*j));b(col,x-dx,y+j,2*dx+1)}
 }
 return {b,p,dot};
}
function texture(index,pal){
 const c=surface(64,64),{b,p,dot}=pens(c);
 const [glow,metal,shade]=pal.slice(2).map(s=>'#'+s);
 b(shade,0,0,64,64);
 const steel='#425377',mid='#27365a',edge='#7688ae',deep='#101830';
 if(index===0||index===6){
  const ceiling=index===6;
  b(ceiling?deep:'#212d4b',1,1,62,62);b(ink,0,0,64);b(ink,0,0,1,64);
  for(let x=0;x<2;x++)for(let y=0;y<2;y++){
   const u=x*32,v=y*32;
   b(ceiling?shade:'#34415a',u+2,v+2,29,29);b(ceiling?mid:steel,u+2,v+2,29);
   b('#ffffff28',u+4,v+4,2,1);b('#ffffff28',u+27,v+27,2);
   if(ceiling){
    b(ink,u+5,v+4,22,25);
    for(let n=0;n<6;n++)b(mid,u+6,v+5+n*4,20,2);
   }
  }
  for(const x of [5,55]){
   b(ink,x,0,4,64);
   if(ceiling){b(metal,x+1,4,2,56);b(glow,x+1,11,2,43);b(pearl,x+1,14,1,37)}
   else{b(steel,x,0,2,64);b(glow,x+1,22,1,7)}
  }
  if(!ceiling)for(let k=0;k<3;k++)b('#65799b',27,26+k*4,10);
 }else if(index===4||index===5){
  const open=index===5,tint=open?ice:hot;
  b(steel,1,1,62,62);
  b(ink,4,3,56,60);b(tint,13,5,38,3);
  for(const x of [5,33]){
   b(shade,x,11,26,52);b(mid,x+1,13,24,48);
   for(let j=0;j<5;j++)b(steel,x+2,14+j*9,22,6);
   b(tint,x+9,31,8,3);
  }
  for(const x of [3,58]){
   b(ink,x,4,3,56);b(tint,x+1,6,1,53);
  }
  b(ink,19,21,26,12);c.fillStyle=tint;c.font='bold 9px monospace';c.fillText(open?'EXIT':'LOCK',21,30);
 }else{
  b(ink,1,1,62,62);b(steel,2,2,60,60);b(mid,3,3,58,58);b(edge,3,3,57);
  for(const x of [4,55]){
   b(shade,x,4,5,55);b(steel,x+1,5,3,52);
   for(const y of [6,49])b(edge,x+1,y,3,2);
  }
  if(index===1){
   p(metal,10,8,54,8,54,43,47,50,17,50,10,43);
   p(steel,11,10,53,10,53,42,46,49,18,49,11,42);
   b(mid,12,15,39,21);b(ink,18,17,27,16);
   for(let n=0;n<5;n++){b(steel,19,18+n*3,25);b('#65779d',19,18+n*3,11)}
   b(glow,12,11,14,2);b(glow,42,11,8,2);
   for(let n=0;n<4;n++)b(ink,17+n*7,40,4,2);
  }else if(index===2){
   b(ink,7,7,50,42);
   const g=c.createLinearGradient(0,8,0,44);
   g.addColorStop(0,'#161747');g.addColorStop(.65,'#713990');g.addColorStop(1,'#f37690');
   b(g,9,9,46,37);
   for(let i=1;i<50;i++)b('#ffe6ff',10+(i*i%43),9+i*13%34);
   dot('#f58c6b',36,26,11);dot('#b85374',34,28,10);
   for(let i=0;i<35;i++)b('#ffd694',18+i,31-i*.32,1,2);
   for(const x of [9,50])b('#80ebff55',x,9,5,35);
   b(deep,18,7,2,41);b(steel,18,9,1,36);
   b('#9bdef1',11,46,42,1);
  }else{
   b(ink,11,5,42,50);b(mid,14,6,36,47);
   b(metal,18,8,28,40);
   for(let i=0;i<5;i++){
    const y=10+i*7;
    p(shade,18,y,32,y+4,46,y,46,y+4,32,y+8,18,y+4);
   }
   b(glow,12,9,2,32);b(glow,50,9,2,32);
  }
  b(ink,3,52,58,9);
  for(let x=5;x<58;x+=8)p(index===3?gold:metal,x,54,x+4,54,x+1,59,x-3,59);
  b(glow,0,62,64);b(ink,0,63,64);
 }
 // Pre-shade 16 levels rather than touching RGB components per ray sample.
 const pixels=new Uint32Array(c.getImageData(0,0,64,64).data.buffer);
 return Array.from({length:16},(_,i)=>pixels.map(col=>{
  const t=1-i*.049;
  const r=col&255,g=col>>>8&255,b=col>>>16&255;
  const u=max(r,g,b)>223?max(.74,t):t;
  return (255<<24)|((b*u+34*(1-u))<<16)|((g*u+14*(1-u))<<8)|floor(r*u+12*(1-u));
 }));
}
function drone(kind,charged,flash){
 const c=surface(64,64),{b,p,dot}=pens(c),a=enemyTypes[kind];
 const armor=flash?'#fff':a.armor,lit=flash?'#fffbc4':a.trim;
 const dark='#302044',metal='#596086';
 for(let i=0;i<2;i++){
  c.save();if(i){c.translate(64,0);c.scale(-1,1)}
  if(kind===2){
   b(ink,8,37,20,18);b(dark,10,40,15,11);
   b(ink,6,50,21,9);b(metal,8,52,16,3);
   b(armor,11,42,12,8);b(lit,11,44,12,1);
   b(ink,2,19,15,23);b(armor,4,20,11,15);b(lit,5,20,8,3);b(ink,5,30,10,8);
   b(a.eye,6,32,2,4);
  }else{
   const y=kind?13:18;
   p(ink,20,20,3,y-13,3,y+12,13,42,21,39);
   p(armor,20,23,5,y-8,6,y+9,13,38,19,36);
   b(lit,5,y-7,2,15);
   b(ink,7,y+4,8,9);b(metal,8,y+5,5,3);b(a.eye,8,y+10,4,2);
   b(ice,11,40,5,5);b('#349bff',12,45,3,6);b('#abeaff',13,52,1,3);
   if(kind===1){b(ink,11,4,4,15);b(gold,11,4,4,4)}
  }
  c.restore();
 }
 p(ink,12,16,20,7,44,7,52,16,51,37,41,46,23,46,13,36);
 p(armor,15,17,22,10,42,10,49,17,48,35,39,43,25,43,16,35);
 b(lit,22,10,20,3);b(lit,16,16,31,4);
 b(ink,16,21,32,12);b(dark,19,23,26,8);
 b('#962343',21,25,22,4);
 dot('#fc4735',32,26,charged?10:6);dot(a.eye,32,26,charged?7:4);dot(pearl,32,25,charged?5:2);
 for(let j=0;j<3;j++)b(ink,25+j*5,36,3,5);
 if(charged){b('#ffecd6',2,26,60);b('#ffdf8388',30,1,3,50)}
 return c.canvas;
}
class Render{
 constructor(c,g){
  this.c=c;this.g=g;this.pal=areas[g.area];this.tint='#'+this.pal[2];c.imageSmoothingEnabled=false;
  this.buffer=c.createImageData(W,H);this.pixels=new Uint32Array(this.buffer.data.buffer);
  this.depth=new Float32Array(W);
  this.panels=Array.from({length:7},(_,i)=>texture(i,this.pal));
  this.sprites=Array.from({length:3},(_,i)=>[drone(i),drone(i,true),drone(i,false,true)]);
  this.pilots=g.team.map(()=>surface(104,94));
 }
 soldier(c,h){
  const g=this.g,frame=g.opt.reduce?0:g.tick;
  const pose=h.damaged>25?'hurt':h.recoil?'light':h.moving?'walk':'idle';
  c.clearRect(0,0,104,94);
  c.save();c.translate(40,91);
  const suit={id:h.hero,face:1,ground:true,charge:0,fieldGun:'court',ammo:h.mag,maxAmmo:10,
   vx:h.moving?2:0,action:h.recoil?{start:3,time:3+7-h.recoil,pitch:-h.p.pitch}:null};
  drawFighter(c,h.hero,pose,frame,h.recoil?(7-h.recoil)/8:0,suit);
  c.restore();
 }
 draw(){
  const {c,g,pixels,depth,panels}=this,p=g.p,f=F*(1+g.ads*.58),jolt=g.opt.reduce?0:g.recoil*.48+min(6,g.damaged>26?g.damaged%6:0);
  const horizon=round(mid+p.pitch*f+jolt),dx=cos(p.a),dy=sin(p.a);
  // Floor and ceiling scanlines share endpoints with the wall rays.
  for(let y=0;y<H;y++){
   const k=y-horizon,ceiling=k<0,z=min(65,(ceiling?.93:.68)*f/max(1,abs(k)));
   const u=dy*z/f,v=-dx*z/f;
   const tex=panels[ceiling?6:0][min(15,floor(z*1.35))];
   let a=p.x+z*dx+W*.5*u,b=p.y+z*dy+W*.5*v;
   for(let x=0,n=y*W;x<W;x++,n++,a-=u,b-=v)pixels[n]=tex[(((b*64)|0)&63)*64+(((a*64)|0)&63)];
  }
  for(let x=0;x<W;x++){
   const t=(x-W*.5)/f,rx=dx-dy*t,ry=dy+dx*t;
   let a=floor(p.x),b=floor(p.y),side,wall;
   const sx=rx<0?-1:1,sy=ry<0?-1:1,ix=1/(abs(rx)||1e-8),iy=1/(abs(ry)||1e-8);
   let tx=(rx<0?p.x-a:1+a-p.x)*ix,ty=(ry<0?p.y-b:1+b-p.y)*iy;
   do{
    if(tx<ty){a+=sx;tx+=ix;side=0}
    else{b+=sy;ty+=iy;side=1}
    wall=g.walls[a+b*MW];
   }while(!wall);
   const z=depth[x]=side?ty-iy:tx-ix;
   const top=horizon-.93*f/z,step=64*z/(f*1.61),bottom=min(H,horizon+.68*f/z);
   const col=floor(64*(side?p.x+rx*z:p.y+ry*z))&63;
   const tex=panels[wall===4&&!g.foes.length?5:wall][min(15,floor(z*1.23)+side*3)];
   for(let y=max(0,Math.ceil(top));y<bottom;y++)pixels[y*W+x]=tex[min(63,floor((y-top)*step))*64+col];
  }
  c.putImageData(this.buffer,0,0);
  const {b,dot}=pens(c);
  const list=[];
  function project(s,z,r,kind){
   const a=s.x-p.x,v=s.y-p.y,d=dx*a+dy*v;
   if(d<=.085)return;
   const x=round(W/2+f*(dx*v-dy*a)/d),size=round(r*f/d);
   if(x+size<0||x-size>W)return;
   list.push({x,y:round(horizon+(.68-z)*f/d),size,d,s,kind});
  }
  // Ground beacons follow the locked trajectories, including in a scope.
  // Sample them against the wall buffer before drawing enemies and the gun.
  const beacon=(a,v,tint)=>{
   a-=p.x;v-=p.y;
   const d=dx*a+dy*v;
   if(d<=.2)return;
   const x=round(W/2+f*(dx*v-dy*a)/d),y=round(horizon+.64*f/d);
   if(y>H||x<0||x>=W||d>=depth[x])return;
   const r=clamp(round(9/d),1,6);
   b(tint+'65',x-r-1,y-1,2*r+3,3);b(tint,x-r,y,2*r+1);
  };
  const heavy=g.foes.find(e=>e.heavy)||g.shots.find(s=>s.heavy?.radius);
  if(heavy){
   const {color,radius,angles}=heavy.heavy;
   if(radius){
    for(let i=0;i<120;i++){
     const a=i*PI/60;
     if(i%10<8)beacon(heavy.mark.x+radius*cos(a),heavy.mark.y+radius*sin(a),color);
    }
   }else for(const off of angles){
    const u=cos(heavy.aim+off),v=sin(heavy.aim+off);
    const phase=g.opt.reduce?0:g.tick*.2%4;
    for(let i=0;i<120;i++){
     const d=(i+phase)*.1,a=heavy.x+u*d,h=heavy.y+v*d;
     if(g.tile(a,h))break;
     if(i%4<3)beacon(a,h,color);
    }
   }
  }
  for(const ally of g.team){
   if(!ally.hp)continue;
   this.soldier(this.pilots[ally.slot],ally);
   if(ally.slot!==g.slot&&dist(ally.p,g.p)>.7)project(ally.p,.58,1.2,ally);
  }
  for(const e of g.foes)project(e,g.height(e),enemyTypes[e.type].height,'bot');
  for(const s of g.shots)project(s,s.heavy?.radius ? .84 : .69,s.heavy ? .104 : .064,'orb');
  for(const s of g.fx)project(s,s.z,s.blast ? .052 : .022,'spark');
  for(const {x,y,size,d,s,kind} of list.sort((a,b)=>b.d-a.d)){
   if(typeof kind==='object'){
    const h=kind,w=round(size*104/94),left=x-(w>>1),top=y-(size>>1);
    const dir=sin(h.p.a-p.a)<0?-1:1;
    c.save();c.beginPath();
    for(let i=max(0,left);i<min(W,left+w);i++)if(depth[i]>=d)c.rect(i,0,1,H);
    c.clip();c.translate(x,top);c.scale(dir,1);
    c.globalAlpha=d<2?.48:.9;
    c.drawImage(this.pilots[h.slot].canvas,-round(w/2),0,w,size);
    if(h.ring){
     c.strokeStyle=ice;c.lineWidth=2;c.globalAlpha=h.ring/20;
     c.beginPath();c.ellipse(0,size*.87,size*(1-h.ring/20),size*.18,0,0,2*PI);c.stroke();
    }
    c.restore();
    if(depth[x]>=d){
     b(ink,x-11,top-5,22,4);b(ice,x-10,top-4,round(h.hp/5),2);
     c.fillStyle=ice;c.textAlign='center';c.font='bold 10px monospace';c.fillText('P'+(h.slot+1),x,top-7);
    }
    continue;
   }
   if(kind!=='bot'){
    if(d>depth[x])continue;
    const rad=clamp(size,1,14);
    if(s.heavy){
     const col=s.heavy.color;
     dot(col+'5c',x,y,rad+6);dot(col,x,y,rad+1);dot(pearl,x,y,max(1,round(rad*.55)));
     b(col+'bb',x-2*rad-3,y,4*rad+7);b(pearl,x-rad-1,y,2*rad+3);
    }else if(kind==='orb'){dot('#ff4a49a8',x,y,rad+3);dot(gold,x,y,rad);dot(pearl,x,y,max(1,rad-2))}
    else if(s.blast){dot('#ff732c88',x,y,rad+2);b(gold,x-1,y-1,rad,rad)}
    else b(s.t%2?gold:pearl,x,y,rad,rad);
    continue;
   }
   const left=x-(size>>1),top=y-(size>>1);
   const spr=this.sprites[s.type][s.flash?2:s.charge?1:0];
   let l=max(0,left),r=min(W,left+size);
   while(l<r&&depth[l]<d)l++;
   while(r>l&&depth[r-1]<d)r--;
   if(r<=l)continue;
   c.save();c.beginPath();c.rect(l,0,r-l,H);c.clip();
   c.drawImage(spr,left,top,size,size);
   if(s.heavy){
    const {wind,color}=s.heavy,t=1-s.charge/wind,cy=y-size*.09;
    const r=size*(.49-.28*t);
    for(let i=0;i<12;i++){
     const a=i*PI/6+(g.opt.reduce?0:t*PI),u=x+r*cos(a),v=cy+r*sin(a);
     dot(color+'90',u,v,3);b(i%3?color:pearl,u-1,v-1,3,3);
    }
    b(color+'88',left,cy-2,size,5);b(pearl,x-size*.24,cy,size*.48,1);
   }else if(s.charge){b(ink,x-13,top-5,26,4);b(gold,x-12,top-4,round(24*(1-s.charge/(s.type===2?50:34))),2)}
   if(s.stun)for(let i=0;i<3;i++)b(ice,x-7+i*6,top+3*sin(i+g.tick*.2),3,3);
   c.restore();
  }
  this.gun();this.hud(heavy);
 }
 gun(){
  const {g,c,tint}=this,{b,p,dot}=pens(c);
  const steel='#607294',dim='#293450',blue='#364c6e',silver='#bad0de';
  const kick=g.opt.reduce?0:g.recoil,swap=sin(g.reload*PI/57),scope=g.ads*(1-swap);
  const sway=g.opt.reduce?0:sin(g.bob)*2;
  c.save();c.translate(round(234+sway+kick-26*scope+24*swap),round(146+abs(sway)-kick-3*scope+28*swap));
  c.rotate(.9*scope-.44*swap);
  if(g.recoil>=4){
   p('#ff751ee0',-30,-2,-6,-5,-26,-35,-5,-15,4,-29,5,-8,26,-9,5,3,-5,17,-7,3);
   p('#ffe449',-25,-23,-4,-8,-1,-16,4,-5,17,-5,1,4,-15,1,-8,-3);
   dot(pearl,-1,-3,6);
  }
  // Muzzle brake, heat sink, glove and split receiver.
  p(ink,-4,2,0,-7,12,-6,47,10,32,39,2,16);
  p(steel,0,-4,10,-4,31,5,24,9);
  for(let i=0;i<4;i++){
   c.save();c.translate(2+i*5,i*3);
   p(i%2?dim:blue,-3,10,-1,2,3,-3,8,-1,2,5,1,13);
   c.restore();
  }
  p(ink,12,23,21,6,41,2,96,32,76,76,35,63);
  p(blue,16,22,25,8,44,8,29,14,22,32);
  p(tint,16,22,24,8,28,8,20,24);
  p(ink,7,95,14,63,7,47,10,30,17,23,28,24,43,39,54,67,51,94);
  p(dim,12,40,15,29,22,26,38,38,41,55,28,62,14,53);
  for(let j=0;j<4;j++)b(steel,12+j,31+j*6,6+j*2,3);
  p(blue,11,93,17,67,39,60,43,68,28,89);
  p(tint,16,76,17,70,39,63,39,66);
  p(ink,28,38,40,13,64,9,190,50,205,120,75,124);
  p('#192440',34,39,44,17,61,17,90,63,73,95);
  for(let i=0;i<4;i++)p(steel,38+i*5,36+i*6,45+i*5,23+i*6,48+i*5,26+i*6,41+i*5,39+i*6);
  p(steel,44,15,65,13,183,52,108,64);
  p(silver,61,14,67,14,173,49,166,51);
  p(ink,83,40,154,43,183,57,142,105,65,105,61,75);
  p(dim,84,45,143,47,173,56,143,94,66,94,66,74);
  p(blue,82,52,129,51,143,65,74,69);
  p('#7395bb',84,45,146,48,138,56,80,53);
  p(tint,102,81,153,79,147,85,99,87);
  for(let j=0;j<4;j++)p(ink,120+j*8,61,126+j*8,61,121+j*8,73,115+j*8,73);
  // Illuminated round count and aperture sight.
  b(ink,74,57,39,25);b(blue,76,59,35,20);b(ink,78,60,31,17);
  c.font='bold 15px monospace';c.fillStyle=g.mag<4?hot:tint;c.fillText(String(g.mag).padStart(2,'0'),84,74);
  b(ink,42,-5,39,30);b(blue,45,-4,33,26);b(ink,46,0,29,22);
  dot(ink,55,-8,19);dot(steel,55,-8,16);dot(ink,55,-8,14);dot('#154065',55,-8,11);
  p('#317698',46,-11,53,-18,63,-14,49,-6);
  b(hot,50,-8,10);b(hot,55,-13,1,10);b(pearl,54,-9,3,3);
  b(tint,46,11,6,3);b(tint,60,11,6,3);
  c.restore();
 }
 hud(heavy){
  const {g,c,tint}=this,{b,p,dot}=pens(c),me=g.p,x=W/2,y=mid;
  const active=g.kills<g.total;
  if(g.damaged){
   const angle=g.bearing-me.a;
   c.save();c.globalAlpha=g.damaged/34;
   for(let i=0;i<6;i++){
    c.strokeStyle='#ff374c80';c.lineWidth=2;c.strokeRect(i,i,W-2*i,H-2*i);
   }
   c.translate(x,y);c.rotate(angle);
   p(hot,-13,-42,0,-49,13,-42,0,-44);c.restore();
  }
  if(g.intermission){
   b(ink,x-70,9,140,21);b(ice,x-70,28,140*(1-g.intermission/48),2);
   c.fillStyle=pearl;c.textAlign='center';c.font='bold 12px monospace';
   c.fillText(pick('补给 +20 · 增援接近','SUPPLY +20 · INCOMING'),x,23);
  }
  if(g.ring){
   c.save();c.globalAlpha=g.ring/20;c.strokeStyle=ice;c.lineWidth=4;
   c.beginPath();c.arc(x,y,(20-g.ring)*12,0,PI*2);c.stroke();c.restore();
  }
  const color=active&&g.aim(true)?hot:pearl;
  for(let i=0;i<4;i++){
   c.save();c.translate(x,y);c.rotate(PI*i/2);
   b(ink,5+g.recoil,-1,7,3);b(color,6+g.recoil,0,5);
   if(g.hit)for(let j=0;j<5;j++)b(g.crit?gold:ice,5+j,5+j,2,2);
   c.restore();
  }
  b(ink,x-1,y-1,3,3);b(pearl,x,y);
  // Radar tracks remaining drones even when occluded.
  b('#030c28cb',6,6,57,45);b(tint,6,6,18);b(tint,62,43,1,8);
  g.walls.forEach((w,i)=>{if(w)b(w===4?ice:'#456089',9+(i%MW)*3,9+floor(i/MW)*3,3,3)});
  const px=9+me.x*3,py=9+me.y*3;
  if(heavy){
   const {name,wind,radius}=heavy.heavy;
   const clear=radius&&dist(me,heavy.mark)>radius;
   const color=clear?ice:heavy.heavy.color;
   // A shot from the side is best avoided by moving forward or backward.
   const hint=radius?(clear?pick('已脱离','CLEAR'):pick('离开落点','MOVE')):
    abs(cos(heavy.aim-me.a))<.707?pick('前后移','FWD / BACK'):pick('横移','STRAFE');
   c.save();
   c.fillStyle=ink;c.globalAlpha=.91;c.fillRect(x-79,7,158,23);c.globalAlpha=1;
   b(color,x-79,7,3,23);b(color,x+76,7,3,23);
   for(let i=0;i<3;i++){
    const u=68-i*4;
    p(color,x-u-3,11,x-u+3,17,x-u-3,23,x-u,17);
    p(color,x+u+3,11,x+u-3,17,x+u+3,23,x+u,17);
   }
   c.fillStyle=pearl;c.textAlign='center';c.font='bold 12px monospace';
   c.fillText(pick(...name)+pick(' · ',' / ')+hint,x,21,105);
   b('#485176',x-53,25,106,2);
   b(color,x-53,25,106*(1-(heavy.charge||0)/wind),2);
   const mx=9+heavy.mark.x*3,my=9+heavy.mark.y*3;
   if(radius){
    c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.arc(mx,my,radius*3,0,2*PI);c.stroke();
    if(!clear){
     // At zero distance most of the blast radius is below the camera.
     // Four converging arcs around the reticle keep the warning in view.
     const r=22+17*(heavy.charge||0)/wind;
     for(let i=0;i<4;i++){
      const a=i*PI/2;
      c.lineWidth=2;c.beginPath();c.arc(x,y,r,a+.44,a+1.13);c.stroke();
     }
    }
   }
   if(heavy.charge)dot(color,9+heavy.x*3,9+heavy.y*3,3);
   c.restore();
  }
  for(const e of g.foes)b(e.charge?gold:hot,8+e.x*3,8+e.y*3,3,3);
  for(const h of g.team)if(h.hp&&h.slot!==g.slot)b(ice,8+h.p.x*3,8+h.p.y*3,3,3);
  // Keep your own animated, armed fighter in view even in first person.
  b('#07132edc',5,H-58,59,54);b(tint,5,H-58,16,1);
  c.drawImage(this.pilots[g.slot].canvas,7,H-56,55,49);
  b(tint,6,H-5,round(57*g.hp/100),2);
  c.save();c.translate(px,py);c.rotate(me.a);p(pearl,5,0,-2,-2,-1,0,-2,2);c.restore();
  // Highlight wind-ups outside the viewport before the first shot.
  for(const e of g.foes){
   if(!e.charge)continue;
   const a=angle(atan2(e.y-me.y,e.x-me.x)-me.a);
   if(abs(a)<.76-g.ads*.22)continue;
   c.save();c.translate(x,y);c.rotate(a);
   if(e.heavy){p(ink,-13,-49,0,-61,13,-49,0,-53);p(e.heavy.color,-10,-50,0,-59,10,-50,0,-54)}
   else{p(ink,-9,-50,0,-56,9,-50,0,-52);p(gold,-6,-51,0,-55,6,-51,0,-53)}
   c.restore();
  }
  if(!active){
   const a=angle(atan2(g.door.y-me.y,g.door.x-me.x)-me.a);
   c.save();c.translate(x,26);c.rotate(a);p(ink,-9,4,0,-9,9,4,0,1);p(ice,-6,2,0,-7,6,2,0,-1);c.restore();
  }
  if(g.reload){
   b(ink,x-24,y+20,48,5);b(gold,x-23,y+21,46*(1-g.reload/57),3);
  }
 }
}

class Breach{
 constructor(root,opt){
  this.opt=opt;this.g=new Boarding({...opt,sfx:k=>sound.play(k)});
  const el=this.el=document.createElement('section');
  el.className='br-screen';
  const area=areas[this.g.area];
  el.style.setProperty('--glint','#'+area[2]);
  el.innerHTML=`<div class="br-board">
   <div class="br-bar"><b>FPS / ${pick(area[0],area[1])}</b><strong></strong><button data-br="pause" aria-label="${pick('暂停','Pause')}">Ⅱ</button></div>
   <canvas width="${W}" height="${H}"></canvas>
   <div class="br-stats"><b></b><span>VX-10</span><em></em></div>
   <div class="br-move" data-br="move"><i></i></div>
   <div class="br-actions">
   <button data-br="q"></button>
   <button data-br="r">${pick('换弹','LOAD')} <small>R</small></button>
   <button data-br="fire">${pick('开火','FIRE')} <small>J</small></button></div>
   </div>
   <section class="br-overlay"></section>`;
  root.append(el);
  this.context=el.querySelector('canvas');
  this.render=new Render(this.context.getContext('2d',{alpha:false}),this.g.view(opt.coop?.side||0));
  this.hp=el.querySelector('.br-stats b');this.rounds=el.querySelector('em');
  this.count=el.querySelector('.br-bar strong');this.stick=el.querySelector('.br-move i');
  this.power=el.querySelector('[data-br=q]');this.panel=el.querySelector('.br-overlay');
  this.me=this.g.team[opt.coop?.side||0];
  if(opt.coop){
   this.el.classList.add('br-crew');
   el.querySelector('[data-br=pause]').textContent='×';
   el.querySelector('[data-br=pause]').ariaLabel=pick('退出组队','Leave crew');
  }
  this.identity=el.querySelector('.br-stats span');
  this.keys=new Set();this.taps=new Set();this.mode='ready';this.clear();
  this.el.addEventListener('contextmenu',e=>e.preventDefault());
  this.el.addEventListener('click',e=>{
   const k=e.target.closest('[data-br]')?.dataset.br;
   if(k==='go')this.play();
   if(k==='exit')this.askExit();
   if(k==='pause')this.pause();
  });
  const down=e=>{
   if(this.mode!=='play')return;
   const button=e.target.closest('[data-br]');
   if(button?.disabled||button?.classList.contains('br-off'))return;
   const a=button?.dataset.br;
   const id=e.pointerId;
   if(a==='q')this.pulse=true;
   else if(a==='r')this.load=true;
   else if(a==='move'){
    const r=this.stick.parentElement.getBoundingClientRect();
    this.joy={id,x:r.x+r.width/2,y:r.y+r.height/2,size:r.width*.36};
   }else if(e.target===this.context||a==='fire'){
    const scope=e.button===2;this.hover=null;
    this.look={id,x:e.clientX,y:e.clientY,scope,fire:!scope&&(a==='fire'||e.pointerType==='mouse')};
    this.tap=this.look.fire;
   }else return;
   e.preventDefault();this.el.setPointerCapture(id);move(e);
  };
  const move=e=>{
   if(this.mode!=='play')return;
   const j=this.joy,l=this.look;
   if(!l&&e.pointerType==='mouse'&&e.target===this.context){
    const last=this.hover;
    this.hover={x:e.clientX,y:e.clientY};
    if(last){
     const rate=3.2/max(1,this.context.clientWidth);
     this.pan+=(e.clientX-last.x)*rate;this.tilt-=(e.clientY-last.y)*rate*.37;
    }
   }
   if(e.pointerId===j?.id){
    const x=e.clientX-j.x,y=e.clientY-j.y,r=max(j.size,hypot(x,y));
    this.dx=x/r;this.dy=-y/r;
    this.stick.style.transform='translate('+round(this.dx*j.size)+'px,'+round(-this.dy*j.size)+'px)';
   }
   if(e.pointerId===l?.id){
    const rate=3.75/max(1,this.context.clientWidth);
    this.pan+=(e.clientX-l.x)*rate;
    this.tilt-=(e.clientY-l.y)*rate*.37;
    l.x=e.clientX;l.y=e.clientY;
   }
  };
  const up=e=>{
   if(e.pointerId===this.joy?.id){this.joy=null;this.dx=this.dy=0;this.stick.style.transform=''}
   if(e.pointerId===this.look?.id)this.look=null;
  };
  this.context.addEventListener('pointerleave',()=>{this.hover=null});
  el.addEventListener('pointerdown',down);
  el.addEventListener('pointermove',move);
  for(const type of ['lostpointercapture','pointercancel','pointerup'])el.addEventListener(type,up);
  this.draw();this.overlay();
 }
 clear(){
  this.keys.clear();this.taps.clear();this.hover=this.look=this.joy=null;this.acc=this.pan=this.tilt=this.dx=this.dy=0;
  this.stick.style.transform='';this.pulse=this.tap=this.load=false;
 }
 overlay(){
  const {g,opt}=this,end=this.mode==='result',ready=this.mode==='ready';
  const title=end?(g.won?pick('通道已清空','Deck clear'):pick('突入受阻','Breach failed')):ready?pick('破舱突入','Breach'):opt.coop?pick('全队等待中 · 退出会结束组队','Leave and end the session?'):pick('已暂停','Paused');
  const text=end?(g.won?'+'+g.score+' PT':(opt.coop?'P'+(opt.lead+1):pick('当前队员','Active hero'))+' −'+(opt.loss??24)+' HP'):
   pick('每人一枪，清除三批巡逻机。任一生还者抵达青色舱门即可撤离。','Each pilot has a rifle. Clear three squads. Any survivor can reach the cyan exit.');
  this.panel.innerHTML=`<div><small>BREACH &nbsp; // &nbsp; ${opt.index+1} / ${opt.count}</small>
   <h2>${title}</h2><p>${text}</p>
   ${end?'':`<aside>${pick('WASD 移动 · 鼠标或 ← → 转向 · J 开火 · Shift 聚焦','WASD move · mouse or ← → turn · J fire · Shift focus')}<br>${pick('左摇杆移动，右手拖动画面瞄准，按住开火也能转向。','Move with the pad. Drag the view or FIRE to aim.')}<br>${pick('R 换弹 · Q 清弹震晕 · 每批结束补 20 弹、回血、救回队友','R reload · Q stun & clear shots · Regroup for ammo, health and revives')}<br>${pick('强攻预警时横移躲避，射击发光核心可打断蓄力。','Strafe on warning. Shoot the glowing core to interrupt.')}</aside>`}
   <footer>${end?'':'<button data-br="exit">'+(opt.coop?pick('全队退出','End session'):pick('保存离开','Save & exit'))+'</button>'}<button data-br="go">${ready?pick('进入战斗','Engage'):pick('继续','Continue')}</button></footer></div>`;
  if(!end){
   const list=this.panel.querySelector('aside');
   const roster=document.createElement('div');roster.className='br-lineup';
   for(const h of g.team){
    const item=document.createElement('span'),cv=document.createElement('canvas');
    cv.width=104;cv.height=94;item.append(cv);
    const name=window.I18n?.cast?.find(a=>a.id===h.hero)?.name||h.hero;
    item.append('P'+(h.slot+1)+' '+name);
    item.classList.toggle('br-mine',h===this.me);
    this.render.soldier(cv.getContext('2d'),h);roster.append(item);
   }
   list.before(roster);
  }
  this.panel.hidden=false;
 }
 draw(){
  const g=this.g;
  this.render.draw();
  const put=(e,s)=>{if(e.textContent!==s)e.textContent=s};
  const h=this.me;
  put(this.count,g.kills<g.total?pick('第 ','WAVE ')+g.wave+' / 3   '+g.kills+' / '+g.total:pick('前往青色舱门','REACH EXIT'));
  put(this.identity,'P'+(h.slot+1)+' · '+(h.hp?'VX-10':pick('观战 P','Watching P')+(this.render.g.slot+1)));
  put(this.hp,'+ '+h.hp+' HP');this.hp.style.color=h.hp<=30?hot:ice;
  put(this.rounds,h.reload?pick('装填中','LOADING'):h.reserve||h.mag?h.mag+' / '+h.reserve:pick('使用脉冲','USE Q'));
  put(this.power,h.pulse?(h.pulse/60).toFixed(1)+'s':pick('脉冲 Q','EMP Q'));
  this.power.classList.toggle('spent',!!h.pulse);
 }
 play(){
  if(this.closed)return;
  if(this.mode==='confirm'){this.mode='ready';this.overlay();return}
  if(this.mode==='result'){this.leave(false);return}
  this.clear();this.mode='play';this.panel.hidden=true;sound.play('reload');
 }
 askExit(){
  if(this.opt.coop&&this.mode==='ready'){
   this.mode='confirm';this.overlay();
   this.panel.querySelector('[data-br=go]').focus();
   return;
  }
  this.leave(true);
 }
 leave(save){
  if(this.closed)return;
  this.closed=true;
  if(save)this.opt.onExit();else this.opt.onFinish(this.g.won,this.g.score);
 }
 destroy(){this.closed=true;this.el.remove()}
 pause(){if(this.mode==='play'){this.clear();this.mode='pause';this.overlay()}}
 blur(){this.pause()}
 key(e){
  if(this.closed||e.repeat)return true;
  const k=e.code;
  if(this.mode==='play'){
   if(k==='Escape'||k==='KeyP')this.pause();
   else if(k==='KeyQ')this.pulse=true;
   else if(k==='KeyR')this.load=true;
   else{this.keys.add(k);if(this.opt.coop)this.taps.add(k);if(k==='KeyJ'||k==='Space')this.tap=true}
  }else if(['Enter','NumpadEnter','KeyJ','Space'].includes(k)){
   if(document.activeElement?.dataset.br==='exit')this.askExit();else this.play();
  }else if(['Escape','KeyP'].includes(k)){
   if(this.mode==='ready')this.askExit();else this.play();
  }else if(k==='Tab'&&this.mode!=='result'){
   this.panel.querySelector(document.activeElement?.dataset.br==='exit'?'[data-br=go]':'[data-br=exit]').focus();
  }
  return true;
 }
 up(code){this.keys.delete(code)}
 read(){
  const key=k=>Number(this.keys.has(k)||this.taps.has(k));
  const input={forward:clamp(this.dy+key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown'),-1,1),
   side:clamp(this.dx+key('KeyD')-key('KeyA'),-1,1),turn:key('ArrowRight')-key('ArrowLeft'),pan:this.pan,tilt:this.tilt,
   scope:this.look?.scope||key('ShiftLeft')||key('ShiftRight'),assist:true,fire:this.look?.fire||this.tap||key('KeyJ')||key('Space'),
   reload:this.load,q:this.pulse};
  this.taps.clear();this.pan=this.tilt=0;this.pulse=this.load=this.tap=false;
  return input;
 }
 netInput(){
  const k=this.read();
  // Quantize relative mouse deltas before simulation on every client.
  return [round(100*k.forward),round(100*k.side),k.turn,round(10000*clamp(k.pan,-1,1)),round(10000*clamp(k.tilt,-1,1)),
   +k.fire+2*k.scope+4*k.reload+8*k.q];
 }
 netValid(p){
  return Array.isArray(p)&&p.length===6&&p.every(Number.isInteger)&&abs(p[0])<=100&&abs(p[1])<=100&&abs(p[2])<=1&&
   abs(p[3])<=10000&&abs(p[4])<=10000&&p[5]>=0&&p[5]<=15;
 }
 netStep(pads){
  if(this.closed||this.mode!=='play')return;
  this.g.step(...pads.map(([forward,side,turn,pan,tilt,b])=>({
   forward:forward/100,side:side/100,turn,pan:pan/10000,tilt:tilt/10000,
   fire:b&1,scope:b&2,assist:true,reload:b&4,q:b&8
  })));
  this.update();
 }
 update(){
  this.draw();
  if(this.g.done){this.clear();this.mode='result';this.overlay()}
 }
 tick(t,ms){
  if(this.closed||this.mode!=='play'||this.opt.coop)return;
  this.acc+=min(ms,100)*.06;
  if(this.acc<1)return;
  while(this.acc>=1&&!this.g.done){
   this.acc--;this.g.step(this.read());
  }
  this.update();
 }
}
window.MugenBreach=Breach;
})();
