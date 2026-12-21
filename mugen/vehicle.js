// The two convoy routes use the same 300×240 airspace. Road runs project
// that space into a chase camera. Targeting and collisions stay in world units.
(()=>{
'use strict';
const {min,max,floor,round,sin,cos,abs,atan2,hypot,PI}=Math;
const clamp=(x,a,b)=>max(a,min(b,x));
const pick=(zh,en)=>window.I18n?.en?en:zh;
const navy='#0f1026',white='#fffde1',aqua='#6bfcff',gold='#ffcf53',red='#fc4164';
const magazine=12,charge=38,cooldown=96;
const name=car=>car?pick('公路突袭','Road Raid'):pick('深空截击','Star Intercept');
const rival=car=>car?pick('装甲堡垒 · 山崩','LANDSLIDE'):pick('母舰 · 红巨星','RED GIANT');
const pad=n=>String(n).padStart(2,'0');

class Convoy {
 constructor({kind,stage=1,index=0,count=5,theme=0,seed=0}){
   this.car=kind==='car';
   this.final=index+1===count;
   this.theme=(theme+index)&7;
   this.variant=(index*3+theme+(seed>>>0))%5;
   this.heat=min(8,index*.56+max(0,stage-1)*.95);
   this.duration=this.final?2340:960+60*(index%4);
   this.quota=this.final?1:min(10,5+floor(index/2)+floor((stage-1)/3));
   this.p={x:150,y:194,hp:5,inv:0,mag:magazine,reserve:magazine*(this.final?15:8),
    reload:0,fire:0,lean:0,cd:0,dash:0,power:1};
   this.ramps=[];
   this.enemies=[];this.bullets=[];this.fx=[];this.lasers=[];
   this.lock=null;this.f=0;this.kills=0;this.score=0;
   this.done=false;this.won=false;this.serial=0;this.cue=()=>{};
 }
 spawn(type,lane){
   const boss=type===3,id=++this.serial;
   const health=boss?108+round(this.heat*4):[3,5,8][type]+floor(this.heat*.28);
   const e={id,type,boss,health,hp:health,lane,x:lane,y:this.car?0:-22,age:0,
     hurt:0,size:[11,15,20,41][type],next:boss?110:84+(id%3)*14};
   this.enemies.push(e);
   if(boss)this.boss=e;
 }
 wave(){
   const {f,final,variant:v}=this;
   if(final){
     if(f===1)this.spawn(3,150);
     if(f%228===40)for(const x of [28,272])this.spawn(f<800?0:1,x);
     return;
   }
   // Each route shuffles formations from a distinct pool. Early convoys
   // have a center lead so the player can learn the lock cue immediately.
   const beat=135-floor(this.heat*4);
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
   const line=lines[i?(i*3+v)%lines.length:0];
   for(const [type,x] of line)this.spawn(type,150+dir*(x-150));
 }
 sparks(o,n,col){
   for(let i=0;i<n;i++){
     const a=i*2.4+o.x,r=.57+(i%6)*.48;
     this.fx.push({x:o.x,y:o.y,vx:r*cos(a),vy:r*sin(a)+.86,life:9+i%14,col:i%4?col:white});
   }
 }
 reload(){
   const p=this.p;
   if(p.reload||p.mag===magazine||!p.reserve)return;
   p.reload=charge;this.cue('reload');
 }
 hurt(){
   const p=this.p;
   if(p.inv)return;
   p.hp--;p.inv=99;this.sparks(p,25,red);
   this.cue('hit');
 }
 damage(e,v){
   if(!e.hp)return;
   const old=e.hp;
   e.hp=max(0,e.hp-v);e.hurt=5;
   if(e.boss&&old>e.health*.5&&e.hp<=e.health*.5){
     this.p.hp=min(5,this.p.hp+1);
     this.sparks(this.p,14,'#72ff9a');this.cue('heal');
   }
   this.sparks(e,4,gold);
   if(e.hp)return;
   this.kills++;this.score+=e.boss?700:60+30*e.type;
   this.sparks(e,e.boss?60:22,'#ff7c32');
   this.cue(e.boss?'pulse':'smash');
   // Kill-driven upgrades are mounted to the vehicle for this sortie.
   if(this.kills===3||this.kills===6){
     this.p.power++;this.cue('charge');this.sparks(this.p,22,aqua);
   }
   if(this.kills%5===0&&this.p.hp<5){
     this.p.hp++;this.sparks(this.p,16,'#82ff80');this.cue('heal');
   }
 }
 shoot(){
   const p=this.p;
   p.mag--;p.fire=6;
   const side=p.mag%2?1:-1,v=7;
   const x=p.x+side*5,y=p.y-8,e=this.lock;
   // The turret tracks in a narrow arc. The driver has to line up first.
   const vx=e?clamp((e.x-x)*v/max(16,y-e.y),-2.9,2.9):0;
   this.bullets.push({x,y,vx,vy:-v,friend:true,damage:p.power,life:42});
   this.cue(this.car?'rifle':'needle');
   this.sparks({x,y},3,aqua);
 }
 enemyFire(e){
   const {p,heat}=this,speed=(this.car?1.82:1.53)+heat*.06;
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
   }else if(e.type===2){
     for(let i=-2;i<=2;i++)bullet(a+i*.23,.85,1);
   }else if(e.type===1){
     for(const d of [-.11,.11])bullet(a+d);
   }else bullet(a,1.2);
   e.next=e.boss?(e.hp>e.health*.5?68:50)-floor(heat):112-round(heat*3);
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
       e.x=lane+(type===1?31:13)*sin(phase);
       if(age>188)e.y+=1.94*(age-188);
     }
     if(--e.next===0&&e.y<this.p.y-28)this.enemyFire(e);
     if(!boss&&hypot(e.x-this.p.x,e.y-this.p.y)<e.size+4){
       if(this.p.dash||this.p.boost)this.damage(e,12);
       else{this.hurt();e.hp=0}
     }
   }
   this.enemies=this.enemies.filter(e=>e.hp&&e.y<269);
   this.lasers=this.lasers.filter(b=>{
     if(--b.t===20)this.cue('laserLand');
     if(b.t<=20&&abs(this.p.x-b.x)<11)this.hurt();
     return b.t>0;
   });
 }
 track(){
   const p=this.p;
   let best=Infinity;this.lock=null;
   for(const e of this.enemies){
     const dx=abs(e.x-p.x),dy=p.y-e.y;
     if(dy<=7||e.y<7||dx>e.size+20)continue;
     const d=dx+.16*dy;
     if(d<best){best=d;this.lock=e}
   }
 }
 impacts(){
   const p=this.p;
   this.bullets=this.bullets.filter(a=>{
     a.x+=a.vx;a.y+=a.vy;
     if(--a.life<1||a.y< -12||a.y>254||a.x< -12||a.x>312)return false;
     if(a.friend){
       for(const e of this.enemies){
         if(e.hp&&abs(e.x-a.x)<=e.size+3&&abs(e.y-a.y)<(e.boss?14:e.size)){
           this.damage(e,a.damage);return false;
         }
       }
     }else if(hypot(a.x-p.x,a.y-p.y)<(this.car?8:6)){
       this.hurt();return false;
     }
     return true;
   });
   this.fx=this.fx.filter(a=>{
     a.x+=a.vx;a.y+=a.vy;a.vx*=.91;
     return --a.life>0;
   });
 }
 step({x=0,y=0,fire=false,reload=false,dash=false}={}){
   if(this.done)return;
   const p=this.p;
   this.f++;
   for(const key of ['cd','dash','fire','inv'])if(p[key])p[key]--;
   if(p.reload&&!--p.reload){
     const n=min(magazine-p.mag,p.reserve);
     p.reserve-=n;p.mag+=n;
   }
   if(reload||(!p.mag&&!p.fire))this.reload();
   const scale=max(1,hypot(x,y));
   if(dash&&!p.cd){
     p.cd=cooldown;p.inv=max(p.inv,28);p.dash=10;
     p.dx=x/scale*4.05;p.dy=y/scale*4.05;
     this.sparks(p,15,aqua);this.cue(this.car?'flightThrust':'blink');
   }
   p.x=clamp(p.x+(p.dash?p.dx:x/scale*2.47),17,283);
   p.y=clamp(p.y+(p.dash?p.dy:y/scale*2.25),this.car?141:91,218);
   p.lean+=(clamp(x,-1,1)-p.lean)*.28;
   this.wave();this.advance();this.track();
   if(this.car){
     // Hit the luminous chevrons to ram traffic during an overdrive.
     if(this.f%206===66)this.ramps.push({x:75+((this.variant+floor(this.f/206))%3)*75,y:0});
     this.ramps=this.ramps.filter(r=>{
       r.y+=1.72;
       if(abs(p.x-r.x)<22&&abs(p.y-r.y)<12){
         p.inv=max(p.inv,90);p.boost=90;p.cd=0;
         this.score+=50;this.sparks(p,20,aqua);this.cue('flightThrust');return false;
       }
       return r.y<251;
     });
     if(p.boost)p.boost--;
   }else if(!this.final&&this.f%299===218){
     // A flyover must break its line of attack when orbital fire locks on.
     this.lasers.push({x:p.x,t:69});this.cue('chargeStart');
   }
   if(fire&&p.mag&&!p.fire&&!p.reload)this.shoot();
   this.impacts();
   this.won=!!p.hp&&(this.final?!this.boss.hp:this.f>=this.duration&&this.kills>=this.quota);
   this.done=this.won||!p.hp||this.f>=this.duration;
   if(this.done&&this.won)this.score+=p.hp*40+floor((this.duration-this.f)/12);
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
function at(g,x,y){
 if(!g.car)return {x:x*g.w/300,y:y*g.h/240,k:1};
 const z=clamp(y/240,0,1.1),k=.19+z*.86;
 return {x:g.w*.5+g.bend*(1-z)+(x-150)*g.w/300*k,
         y:g.h*(.28+.72*z**1.32),k};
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
     const {x,y,k}=at(g,150+side*160,z*240);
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
function truck(c,e,t){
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
   q(navy,x-11,-18+y,23,33);q('#d7444d',x-9,-16+y,19,28);
   q('#753353',x-9,-9+y,19,14);q(pale,x-9,-15+y,19,3);
   q(navy,x-6,-13+y,13,19);q('#442f52',x-4,-12+y,9,16);
   for(let j=0;j<4;j++)q(accent,x-3,-10+y+j*4,7,2);
   q(navy,x-8,6+y,17,5);q(accent,x-7,7+y,15,2);
   q(white,x-4,7+y,9);
   if(car){
     q(navy,x-8,11,17,11);
     for(let j=0;j<4;j++)q('#564667',x-7,11+(t+j*3)%11,15);
     q(navy,x-4,-29,9,13);q('#7b6680',x-3,-27,7,11);
     q('#fffddba6',x-2,-27,2,11);
   }else{
     q('#bd4678',x-7,-20+y,15,-9);
     q(white,x-3,-19+y,7,-17*(.8+sin(t*.4)*.2));
     q(navy,i*47-3,-5+y,7,16);q(pale,i*47-1,-5+y,3,13);
   }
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
 if(!car)MugenSquadron.drone(c,0,t,clamp(1-e.next/26,0,1));
}


function render(c,g,t,reduce=false){
 const {w,h,p,car}=g;
 const scale=min(w/300,h/230);
 g.bend=reduce||!car?0:w*.078*sin(t/147+g.variant);
 if(car)road(c,g,reduce?0:t);
 else MugenFlyover.draw(c,w,h,t,g.theme,reduce);
 c.imageSmoothingEnabled=false;
 const b=(...args)=>box(c,...args),point=o=>at(g,o.x,o.y);
 const sprite=(o,fn)=>{
   const a=point(o),k=car?(a.k*.79+.21)*scale:scale;
   c.save();c.translate(round(a.x),round(a.y));c.scale(k,k);fn();c.restore();
 };
 for(const r of g.ramps){
   const a=point(r);
   const width=round(a.k*w/300*19);
   b('#045d78',a.x-width,a.y-width*.6,width*2,width*1.2);
   for(let j=-width;j<=width;j++){
     const y=a.y+abs(j)*.24;
     for(let n=-1;n<2;n++)b(n?aqua:white,a.x+j,y+width*(n*.33-.17),1,2);
   }
 }
 for(const l of g.lasers){
   const hot=l.t<=20;
   for(let i=0;i<240;i++){
     const {x,y,k}=at(g,l.x,i);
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
     if(e===g.lock)for(const i of [-1,1])for(const j of [-1,1]){
       const x=(r+6)*i,y=(e.boss?21:16)*j;
       b(aqua,x,y,-5*i);b(aqua,x,y,1,-5*j);
     }
     if(!e.boss&&e.hp<e.health){
       b(navy,-r,-21,r*2,3);b(red,1-r,-20,(2*r-2)*e.hp/e.health);
     }
   });
 }
 if(g.boss){
   const span=round(w*.58),x=floor((w-span)/2);
   b(navy,x,6,span,6);b(red,x+1,7,(span-2)*g.boss.hp/g.boss.health,4);
   b('#ffb671',x+1,7,(span-2)*g.boss.hp/g.boss.health);
   for(let i=1;i<9;i++)b(navy,x+i*span/9,6,1,6);
 }
 sprite(p,()=>{
   if(p.inv){
     const radius=car?23:16;
     for(let i=0;i<18;i++){
       const a=i*PI/9+t/15;
       b(p.inv>75&&!p.boost?red:aqua,radius*cos(a)-1,radius*sin(a)-1,2,2);
     }
     if(!reduce&&p.inv%8<4)c.globalAlpha=.58;
   }
   if(car)coupe(c,g,t);
   else{
     MugenSquadron.pilot(c,g.faction,t,p.lean);
     b(navy,-3,-3,7,7);b(aqua,-2,-2,5,5);b(white,-1,-1,3,3);
   }
   if(p.fire>=4){
     const x=p.mag%2?4:-4,y=car?-19:-12;
     b(gold,x-1,y-5,3,8);b(white,x-2,y,5);b(white,x,y-6,1,9);
   }
   if(p.reload){
     b(navy,-16,16,33,4);b(gold,-15,17,31*(1-p.reload/charge),2);
   }
 });
 for(const a of g.fx){
   const {x,y}=point(a);b(a.col,x,y,a.life>8?2:1,2);
 }
 for(const a of g.bullets){
   const {x,y,k}=point(a);
   if(a.friend){
     const u=point({x:a.x-a.vx*.92,y:a.y+7});
     c.strokeStyle=[navy,aqua,'#78ff94',gold][p.power];c.lineWidth=(p.power+2)*k;
     c.beginPath();c.moveTo(x,y);c.lineTo(u.x,u.y);c.stroke();
     b(white,x-1,y-3,2,5);
   }else{
     const r=round(2+2*k);
     disk(c,navy,x,y,r+1);disk(c,a.kind?'#f37a14':red,x,y,r);disk(c,white,x,y,r-2);
   }
 }
 if(p.inv>87&&!p.boost&&!reduce)for(const y of [0,h-3])b(red,0,y,w,3);
}

class Vehicle{
 constructor(parent,opt){
   this.opt=opt;
   const g=this.g=new Convoy(opt);g.faction=opt.faction;
   g.cue=id=>sound.play(id);
   this.mode='ready';this.keys=new Set();this.acc=0;this.time=0;
   const el=this.el=document.createElement('div');
   el.className='vh-screen '+(g.car?'vh-road':'vh-air');
   el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
   el.setAttribute('aria-label',name(g.car));
   const button=(key,label,hotkey='')=>'<button type="button" data-vh="'+key+'">'+label+(hotkey?'<small>'+hotkey+'</small>':'')+'</button>';
   el.innerHTML=`<div class="vh-panel">
    <header><span class="vh-hull"></span><span class="vh-quota"></span><span class="vh-timer"></span>${button('pause','Ⅱ')}</header>
    <canvas></canvas>
    <div class="vh-dash"><span class="vh-mag"></span><span class="vh-level"></span><span class="vh-score"></span></div>
    <footer>${button('reload',pick('换弹','Reload'),'R')}${button('dash',pick('闪避','Dash'),'Q')}${button('fire',pick('扫射','Fire'),'J')}</footer>
   </div><div class="vh-overlay"></div>`;
   parent.append(el);
   const q=k=>el.querySelector(k);
   this.canvas=q('canvas');this.c=this.canvas.getContext('2d');
   this.panel=q('.vh-overlay');this.dashButton=q('[data-vh=dash]');
   this.fireButton=q('[data-vh=fire]');
   q('[data-vh=pause]').setAttribute('aria-label',pick('暂停','Pause'));
   this.fields=['hull','quota','timer','mag','level','score'].map(k=>q('.vh-'+k));
   this.resize();
   el.oncontextmenu=e=>e.preventDefault();
   el.onclick=e=>{
     const b=e.target.closest('[data-vh]')?.dataset.vh;
     if(b==='go')this.play();
     else if(b==='pause')this.pause();
     else if(b==='exit'&&this.mode!=='play')this.exit();
   };
   el.onpointerdown=e=>{
     if(this.mode!=='play'||e.button!==0)return;
     const b=e.target.closest('button')?.dataset.vh;
     if(b==='dash')this.dash=true;
     else if(b==='reload')this.reload=true;
     else if(b==='fire'){this.trigger=e.pointerId;this.tapFire=true}
     else if(b||this.drag)return;
     else this.drag={id:e.pointerId,x:e.clientX,y:e.clientY};
     el.setPointerCapture(e.pointerId);e.preventDefault();
   };
   el.onpointermove=e=>{
     const d=this.drag;
     if(d?.id!==e.pointerId)return;
     const r=this.canvas.getBoundingClientRect();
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
   g.sky=null;this.dx=this.dy=0;
 }
 overlay(){
   const {mode,g,opt,panel}=this,end=mode==='result',ready=mode==='ready';
   const title=end?g.won?pick('突破封锁','Sector clear'):pick('拦截失败','Intercept failed'):
     ready?name(g.car):pick('已暂停','Paused');
   const goal=g.final?pick('击毁','Destroy ')+rival(g.car):
     pick('击毁至少 '+g.quota+' 个目标，坚持到终点','Destroy '+g.quota+' targets and survive the run');
   const objective=end?pick('击毁 ','Kills ')+g.kills+'　·　'+g.score+' PTS':goal;
   const info=end?g.won?pick('航道畅通，下一程准备出发。','Route clear. Ready to move on.'):
     g.p.hp?pick('目标逃脱。对准青色锁定框开火。','Target escaped. Fire when the cyan lock appears.'):
     pick('装甲损毁。用闪避穿过弹幕。','Hull down. Dash through enemy fire.'):
     pick('拖动即移动并扫射，或用方向键移动、按住 J 开火。击毁 3 和 6 个目标强化火力，击毁 5 个修复一格。','Drag to steer and fire, or move with arrows and hold J. Power up at 3 and 6 kills. Repair at 5.');
   const tip=g.car?pick('驶过蓝色加速带，无敌撞击敌车。','Cross cyan strips to ram cars safely.'):
     pick('避开红色轨道炮预警带。','Leave the red orbital strike lanes.');
   panel.hidden=false;
   panel.innerHTML=`<section><small>${g.car?'HIGHWAY':'ORBIT'}　//　${pad(opt.index+1)} – ${pad(opt.count)}</small>
     <h2>${title}</h2><strong>${objective}</strong>
     <p>${info}${end?'':' '+tip}</p>${end?'':'<div>R '+pick('换弹','Reload')+'　·　Q '+pick('闪避','Dash')+'</div>'}
     <nav>${end?'':'<button data-vh="exit">'+pick('退出','Exit')+'</button>'}
      <button data-vh="go">${ready?pick('出发','Launch'):pick('继续','Continue')} ▶</button></nav></section>`;
   panel.querySelector('[data-vh=go]').focus({preventScroll:true});
 }
 play(){
   if(this.mode==='play'||this.closed)return;
   if(this.mode==='result'){
     this.closed=true;
     this.opt.onFinish(this.g.won,this.g.score);return;
   }
   sound.play(this.mode==='ready'?'flightLaunch':'select');
   this.mode='play';this.acc=0;this.panel.hidden=true;
 }
 pause(){
   if(this.mode!=='play')return;
   this.mode='pause';this.keys.clear();this.dx=this.dy=0;
   this.drag=this.trigger=null;this.reload=this.dash=this.tapFire=false;
   this.overlay();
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
   if(this.mode==='play'){
     if(k==='Escape'||k==='KeyP')this.pause();
     else if(k==='KeyQ')this.dash=true;
     else if(k==='KeyR')this.reload=true;
     else{this.keys.add(k);if(k==='KeyJ'||k==='Space')this.tapFire=true}
   }else if(['Enter','NumpadEnter','Space'].includes(k)){
     if(document.activeElement===this.panel.querySelector('[data-vh=exit]'))this.exit();
     else this.play();
   }else if(k==='Escape'||k==='KeyP'){
     if(this.mode==='ready')this.exit();else this.play();
   }else if(['Tab','ArrowLeft','ArrowRight'].includes(k)){
     const q=this.panel.querySelector('[data-vh=exit]');
     (q&&q!==document.activeElement?q:this.panel.querySelector('[data-vh=go]')).focus();
   }
   return true;
 }
 up(k){this.keys.delete(k)}
 step(){
   const k=(a,b)=>this.keys.has(a)||this.keys.has(b);
   let x=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),y=k('KeyS','ArrowDown')-k('KeyW','ArrowUp');
   if(this.dx||this.dy){
     const d=max(1,hypot(this.dx/2.47,this.dy/2.25));
     x=this.dx/2.47/d;y=this.dy/2.25/d;
     this.dx=d===1?0:this.dx-x*2.47;this.dy=d===1?0:this.dy-y*2.25;
   }
   const fire=!!(this.tapFire||this.drag||this.trigger!=null||k('KeyJ','Space'));
   this.g.step({x,y,fire,reload:this.reload,dash:this.dash});
   this.reload=this.dash=this.tapFire=false;
   this.fireButton.classList.toggle('active',fire);
   if(this.g.done){this.mode='result';sound.play(this.g.won?'win':'lose');this.overlay()}
 }
 draw(){
   const {g}=this,{p}=g;
   render(this.c,g,this.mode==='ready'?floor(this.time):g.f,this.opt.reduce);
   const stats=[
     '◆'.repeat(p.hp)+'◇'.repeat(5-p.hp),
     g.final?pick('首领 ','BOSS ')+round((g.boss?g.boss.hp/g.boss.health:1)*100)+'%':
       pick('击毁 ','K.O. ')+g.kills+'/'+g.quota,
     ((g.duration-g.f)/60).toFixed(1)+'s',
     p.reload?pick('装填中','Reloading'):pad(p.mag)+' / '+pad(p.reserve),
     'MG '+['','I','II','III'][p.power],g.score+' PTS'
   ];
   this.fields.forEach((el,i)=>{if(stats[i]!==el.textContent)el.textContent=stats[i]});
   this.dashButton.style.setProperty('--cool',100-100*p.cd/cooldown+'%');
 }
 tick(t,ms){
   if(this.closed)return;
   const rotate=this.portrait!==(innerWidth<innerHeight);
   if(rotate){this.resize();this.pause()}
   if(this.mode==='play'){
     this.acc+=min(ms,100)*.06;
     while(this.acc>=1&&this.mode==='play'){this.acc--;this.step()}
   }else if(this.mode==='ready')this.time+=ms*.06;
   else if(!rotate)return;
   this.draw();
 }
}
Vehicle.Convoy=Convoy;
window.MugenVehicle=Vehicle;
})();
