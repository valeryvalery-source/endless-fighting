// Attract reel. The campaign painters only read these poses. Every trajectory
// is a function of shot time, including projectiles still in flight after a cut.
(() => {
'use strict';
const {sin,cos,PI,min,max,round,floor,abs}=Math;
const ink='#0d0921',gold='#ffbf2b',white='#ffffe9',red='#fc345b',ice='#57eaff';
const clamp=t=>min(1,max(0,t));
function ease(t,a,b){
 const p=clamp((t-a)/(b-a));
 return p*p*(3-2*p);
}
function rect(c,color,x,y,w=1,h=1){
 c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
}
function streak(c,color,x,y,u,v,width){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(round(x),round(y));c.lineTo(round(u),round(v));c.stroke();
}
function star(c,x,y,r,color){
 rect(c,color,x-r,y-2,2*r,4);rect(c,color,x-2,y-r*.7,4,r*1.4);
 rect(c,white,x-r*.65,y-1,r*1.3,2);rect(c,white,x-3,y-3,6,6);
}
function flares(c,x,y,t,size){
 for(let i=0;i<7;i++){
   const a=i*2.4+t*.1,r=size*(.48+.5*cos(i+t*.3));
   rect(c,i%2?gold:white,x+r*cos(a),y+r*sin(a),3,3);
 }
 star(c,x,y,size*.68,gold);
}
// Pixel lobes use the same 2px grid as the scenery. The atlas stays small
// because a secondary hit and the final detonation share the same frames.
let fire,road;
function burst(c,x,y,t,k){
 if(t<0||t>=32)return;
 if(!fire)fire=[];
 const n=floor(t);
 if(!fire[n]){
   const tile=document.createElement('canvas');
   tile.width=tile.height=128;
   const b=tile.getContext('2d'),p=n/32;
   const disc=(color,x,y,r)=>{
     r=round(r);
     for(let j=-r;j<=r;j++){
       const d=floor(Math.sqrt(r*r-j*j));rect(b,color,x-d,y+j,2*d+1);
     }
   };
   const hot=1-ease(n,6,24),size=(1-(1-p)**3)*42;
   b.translate(64,64);
   for(let j=0;j<65;j++){
     const a=j*PI*2/65,r=round((1-(1-p)**4)*56);
     if(j%6<2&&n>8)continue;
     if(n<14)rect(b,n<7?white:gold,r*cos(a),r*sin(a),3,2);
     if(j%3===0){
       const d=size*(.8+.62*abs(sin(j*5.23)));
       rect(b,j%2?gold:red,d*cos(a),d*sin(a)+8*p*p,2,3);
     }
   }
   for(let j=0;j<10;j++){
     const a=j*2.4,r=size*(.4+.45*abs(sin(j*4.1)));
     const u=r*cos(a),v=.86*r*sin(a)+p*p*11;
     const s=(.78+.16*cos(j))*(19+4*sin(j*6.4+n*.31))*(1-ease(n,10,32));
     disc('#371339',u,v,s+1);
     disc(hot>.5?'#c92b33':'#5c2546',u,v-1,s);
     disc(hot>.38?'#ff5d21':'#972f36',u,v+2,s*.78);
     if(hot>.1)disc(hot>.75?white:gold,u+1,v+3,s*hot*.86);
   }
   if(n<14){
     disc(gold,0,0,22*hot);disc(white,0,0,17*hot);
     star(b,0,0,63*hot,'#ffef9d');
   }
   fire[n]=tile;
 }
 c.save();
 c.globalAlpha*=1-ease(t,22,32);
 c.drawImage(fire[n],round(x-64*k),round(y-64*k),round(k*128),round(k*128));
 c.restore();
}
function bolt(c,x,y,u,v,p,color){
 if(p<0||p>1)return;
 const a=max(0,p-.28),dx=u-x,dy=v-y;
 c.save();c.translate(round(x+dx*p),round(y+dy*p));
 streak(c,color+'61',0,0,dx*(a-p),dy*(a-p),10);
 streak(c,color,0,0,dx*(a-p),dy*(a-p),5);
 streak(c,white,0,0,dx*(a-p)*.82,dy*(a-p)*.82,2);
 c.restore();
}
function beam(c,x,y,u,v,width,color){
 streak(c,color+'31',x,y,u,v,width*2.05);
 streak(c,color,x,y,u,v,width);
 streak(c,white,x,y,u,v,width*.55);
 star(c,x,y,width*1.5,color);
}
const flights=[{side:-1,id:1,color:'#ffc441'},{side:1,id:4,color:'#f47dff'},{side:0,id:0,color:ice}];
function squad(t,side){
 // Break to the outside of the two lances; the lead banks clear of the
 // centreline before the follow-up. Regroup to fire the final salvo.
 const dodge=ease(t,29,59)-ease(t,84,116);
 const slip=ease(t,93,119)-ease(t,146,167);
 const v=side?120+92*dodge+29*slip:0;
 const x=320+side*v+(side?22:94)*slip+20*sin(t*.046+side);
 const y=side?277-62*dodge-18*slip:223+44*dodge+16*slip;
 return {x,y:y+6*sin(t*.082+side)+48*(1-ease(t,0,24))-55*ease(t,213,237)};
}
function flagship(t){
 return {x:320+34*sin(t*.034),y:92+7*cos(t*.083)-25*(1-ease(t,0,24))+12*ease(t,185,207)};
}
function wake(c,t,side,color,scale){
 // Follow the previous flight path instead of scrolling a fixed exhaust.
 const jet=squad(t,side);
 for(let i=1;i<=15;i++){
   const q=squad(t-i,side),u=1-i/16;
   for(const sign of [-1,1]){
     const y=q.y+scale*7+i*5;
     const x=q.x+sign*(scale*5+2*sin(.65*i+.52*t));
     rect(c,'#1481ff24',x-6*u,y,12*u,9);
     rect(c,color+(i<6?'aa':i<11?'67':'2b'),x-2*u,y,4*u,5);
     if((i+t)%5===0)rect(c,ice,x+4*sign,y,2,2);
   }
 }
 const charge=ease(t,147,166)-ease(t,167,175);
 if(charge>0)for(let i=0;i<22;i++){
   const angle=2*i*PI/22+t*.08,r=(37-24*charge)*scale;
   rect(c,i%3?color:white,jet.x+cos(angle)*r,jet.y-7*scale+sin(angle)*r,3,3);
 }
}
function flight(c,t){
 c.save();c.scale(2,2);MugenFlyover.draw(c,320,180,t*2.1+100,7);c.restore();
 rect(c,'#0b062449',0,0,640,360);
 for(let i=0;i<42;i++){
   const x=(i*137+67)%640,y=(i*i*23+t*(2+i%5))%400;
   rect(c,i%3?'#94beff3b':'#b4d3ff63',x,y-6,2,3+i%9);
   if(i%5===0)rect(c,'#d9feff91',x,y,2,2);
 }
 const {x,y}=flagship(t);
 if(t<210){
   const next=t<58?58-t:t<125?125-t:88;
   c.save();c.translate(round(x),round(y));c.scale(3,3);
   MugenVehicle.art.boss(c,false,t,{hp:t<127?2:.5,health:2,next});
   c.restore();
   // Warning rails converge before the laser discharges.
   for(const side of [-1,0,1]){
     const f=t-(side?58:125);
     if(f<-26||f>19)continue;
     const u=x+side*90,v=y+(side?9*sin(t/17):0),end=320+side*176;
     if(f<0){
       const gap=5-f*.6;
       for(const s of [-1,1])streak(c,'#ff417aa5',u,v,end+s*gap,362,2);
       star(c,u,v,22+f*.65,red);
     }else beam(c,u,v,end,362,(side?24:40)*(1-ease(f,13,20)),red);
   }
   // Two waves of plasma pass between the outer planes and the lead.
   for(const at of [3,15,75,85]){
     const p=(t-at)/47;
     if(p<0||p>1)continue;
     const source=flagship(at);
     for(const d of [-1,1]){
       const u=source.x+d*(at<30?103:at===85?147:122)*p,v=source.y+290*p;
       rect(c,'#ff104e66',u-7,v-9,15,17);rect(c,red,u-5,v-6,11,12);
       rect(c,white,u-2,v-3,5,7);
     }
   }
 }
 for(let i=0;i<3;i++){
   const {side,id,color}=flights[i],p=squad(t,side),scale=side?2:3;
   for(let at=floor((t-i*3)/10)*10+i*3;at>=t-18;at-=10){
     if(at>158)continue;
     const src=squad(at,side),dst=flagship(at+12),age=t-at;
     const u=dst.x+side*89+sin(at)*19,v=dst.y+24+cos(at)*13;
     bolt(c,src.x,src.y-10*scale,u,v,age/12,color);
     if(age>=12)flares(c,u,v,age,17-(age-12)*2);
   }
   if(t>=167&&t<206){
     const k=ease(t,167,176)-ease(t,199,206);
     beam(c,p.x,p.y-8*scale,x+side*84,y+10,(12+4*sin(t*.61))*k,color);
   }
   wake(c,t,side,color,scale);
   c.save();c.translate(round(p.x),round(p.y));c.scale(scale,scale);
   MugenSquadron.pilot(c,id,t,(p.x-squad(t-1,side).x)*.2);c.restore();
 }
 for(const [at,dx,dy,k] of [[181,90,3,1.1],[191,-86,-8,1.5],[202,0,5,2.5],[211,72,-11,1.3],[214,-71,26,1.1]]){
   const q=flagship(at);burst(c,q.x+dx,q.y+dy+(t-at)*.74,t-at,k);
 }
}
function tank(c,t){
 if(!road)road={w:320,h:180,theme:0,car:true,final:true,faction:0,p:{y:194}};
 const g=road,p=g.p,art=MugenVehicle.art;
 p.x=114+28*sin(t*.057);p.lean=cos(t*.057);p.boost=t>64;
 g.camera=MugenVehicle.projection.follow(g,false);
 const at=(u,v)=>{
   const q=MugenVehicle.projection.at(g,u,v);
   return {x:2*q.x,y:2*q.y,k:2*q.k};
 };
 c.save();c.scale(2,2);art.pursuit(c,g,t*1.65);c.restore();
 const car=at(p.x,p.y),bike=at(209+15*sin(t*.083),195-51*ease(t,12,69));
 // The grooved surface and spent cartridges give the short road cut a
 // parallax layer between the crew and the high-speed scenery.
 for(let i=0;i<34;i++){
   const u=i*97%300,v=(i*71+t*4)%230;
   const a=at(u,v),b=at(u,v+7+floor(i%4));
   streak(c,i%4?'#0706205e':'#fdddf049',a.x,a.y,b.x,b.y,max(1,a.k*.67));
 }
 const target=(i,n)=>at(i?194:54,(i?-29:39)+n*(i?1.31:1.5));
 for(const i of [0,1]){
   const death=i?68:27;
   if(t>=death)continue;
   const q=target(i,t);
   c.save();c.translate(round(q.x),round(q.y));c.scale(q.k*1.38,q.k*1.38);
   art.truck(c,{type:i?2:1,next:20},t);c.restore();
 }
 for(const side of [-1,1]){
   const x=car.x+side*47;
   streak(c,'#fd3b592c',x,car.y+10,x+side*12,car.y+64,18);
   streak(c,'#ff63604d',x,car.y+10,x+side*12,car.y+64,6);
   for(let i=0;i<5;i++){
     const n=(t+i*4)%17;
     rect(c,i%2?gold:white,x+side*12-8*n*p.lean,car.y+29+3*n,3,2);
   }
 }
 c.save();c.translate(round(bike.x),round(bike.y));c.scale(bike.k*1.22,bike.k*1.22);
 art.bike(c,{seat:2,lean:cos(t*.083),dash:t>12&&t<64},t);c.restore();
 c.save();c.translate(round(car.x),round(car.y));c.scale(3.6,3.6);
 art.coupe(c,g,t);c.restore();
 for(const i of [0,1]){
   const q=target(i,t),age=t-(i?68:27);
   burst(c,q.x,q.y,age,1.31);
   if(i===1&&t>=22&&age<0){
     const x=bike.x+(t%10<5?1:-1)*22,y=bike.y-bike.k*15;
     bolt(c,x,y,q.x,q.y,t%5/4,'#ed8bff');
     if(t%5<2)star(c,x,y,13,'#ed8bff');
   }
 }
 // Twin gun barrels recoil in alternation and slew from left to right.
 const aim=ease(t,26,38)-ease(t,69,91),mx=car.x,my=car.y-51;
 const a=target(0,t),b=target(1,t);
 const dx=(a.x*(1-aim)+b.x*aim-mx)*(1-ease(t,69,80)),dy=min(-14,a.y*(1-aim)+b.y*aim-my);
 const length=Math.hypot(dx,dy),shoot=t<28||t>37&&t<69;
 for(const side of [-1,1]){
   const fired=shoot&&(t%8<4)===(side>0);
   const k=(fired?29:35)/length,x=mx+side*10,y=my+8,u=x+dx*k,v=y+dy*k;
   streak(c,ink,x,y,u,v,10);streak(c,'#83a8c6',x,y,u,v,5);
   streak(c,white,x,y,u,v,2);
   if(fired){
     star(c,u,v,18-2*(t%4),gold);
     bolt(c,u,v,mx+dx,my+dy,(t%4+1)/4,gold);
     flares(c,mx+dx,my+dy,t,9);
   }
 }
 if(shoot)for(let j=0;j<3;j++){
   const v=(t+j*5)%15;
   rect(c,gold,mx+4*v,my-v*(9-.7*v),6,3);
   rect(c,white,mx+4*v,my-v*(9-.7*v),3);
 }
 rect(c,ink,mx-17,my,34,14);rect(c,'#6090ae',mx-13,my+2,26,9);
 rect(c,white,mx-11,my+2,22,3);rect(c,red,mx-6,my+7,12,3);
}
window.TrailerSortie={
 draw(c,id,frame){
   c.save();c.imageSmoothingEnabled=false;
   if(id==='tank')tank(c,floor(frame));else flight(c,floor(frame));
   c.restore();
 },
 reset(){fire=road=null}
};
})();
