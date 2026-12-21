// Recruitment illustrations. The crew retain their articulated combat rigs
// and equipped livery. The stage below is a separate native-pixel layer for
// each fighter's entrance props, choreographed flourish and held portrait.
(() => {
'use strict';
const {round:R,cos:C,sin:S,PI,abs}=Math;
const tau=PI*2,night='#120e31',white='#ffffea',gold='#ffd169',blue='#60cdff';
const sat=v=>Math.max(0,Math.min(1,v)),ease=v=>(v=sat(v),v*v*(3-2*v));
// Native silhouette height, horizontal framing, pose, held pose clock,
// accent, time to reach the portrait, individual gesture options.
const poses={
 pan:[92,2,'win',.77,'#59faff',.60],
 zoe:[85,0,'win',.75,'#ff4bbb',.88],
 river:[84,5,'win',.56,'#ffbb62',.47],
 sample:[86,2,'win',.72,'#e6acff',.66],
 jessie:[87,-12,'ultimate',.57,'#53d9ff',.90],
 lee:[84,0,'ultimate',.25,'#76f4ff',.57],
 nikolaos:[89,1,'win',.83,'#5bffae',.53],
 scarlett7:[86,-1,'win',.77,'#ffbd59',.93],
 x:[88,8,'idle',0,'#60c7ff',.84,{riverbound:true}],
 yang:[87,0,'ultimate',.27,'#f3bfff',.67],
 leo:[87,-4,'win',.79,gold,.86],
 tony:[89,0,'win',.71,'#ff5469',.59],
 seer:[94,-4,'special',.42,'#ff893d',.86],
 leoni:[83,-2,'light',.42,'#4de7dc',.56],
 lily:[88,-8,'special',.32,'#8dff89',.76],
 james:[92,0,'win',.72,'#ffbf4d',.62],
 fei:[91,0,'win',.76,'#ffc551',.66],
 zenith:[92,-1,'win',.85,'#ff7a81',.87,{twinStaff:180}],
 steve:[89,0,'win',.71,'#56ffe2',.86]
};
let layer,c;
function box(x,y,w,h,col){
 c.fillStyle=col;c.fillRect(R(x),R(y),w,h);
}
function line(x,y,u,v,col,w=1){
 const n=Math.ceil(Math.max(abs(u-x),abs(v-y)))||1;
 c.fillStyle=col;
 for(let i=0;i<=n;i++)c.fillRect(R(x+(u-x)*i/n)-(w>>1),R(y+(v-y)*i/n)-(w>>1),w,w);
}
function circle(x,y,r,col){
 c.fillStyle=col;
 for(let i=-r;i<=r;i++){
  const w=R(Math.sqrt(r*r-i*i));
  c.fillRect(R(x)-w,R(y)+i,2*w+1,1);
 }
}
function poly(col,...a){
 c.beginPath();c.moveTo(R(a[0]),R(a[1]));
 for(let i=2;i<a.length;i+=2)c.lineTo(R(a[i]),R(a[i+1]));
 c.fillStyle=col;c.closePath();c.fill();
}
function star(x,y,r,col){
 box(x-r,y,2*r+1,1,col);box(x,y-r,1,2*r+1,col);
 if(r>=4)box(x-1,y-1,3,3,col);
 box(x,y,1,1,white);
}
function ellipse(x,y,rx,ry,rot,col,start=0,arc=tau,w=1){
 const a=C(rot),b=S(rot),n=Math.ceil(Math.max(rx,ry)*abs(arc)*1.2);
 c.fillStyle=col;
 for(let i=0;i<=n;i++){
  const q=start+arc*i/n,u=rx*C(q),v=ry*S(q);
  c.fillRect(R(x+a*u-b*v),R(y+a*v+b*u),w,w);
 }
}
function shine(x,y,r,col){
 const glow=c.createRadialGradient(x,y,0,x,y,r);
 glow.addColorStop(0,col+'bb');glow.addColorStop(1,col+'00');
 c.fillStyle=glow;c.fillRect(x-r,y-r,r*2,r*2);
}
function blade(x,y,a,len,col,rapier=false){
 const dx=C(a),dy=S(a);
 const edge=(i,j,k,l,color,w)=>line(x+i*dx-j*dy,y+i*dy+j*dx,x+k*dx-l*dy,y+k*dy+l*dx,color,w);
 edge(-8,0,len,0,night,4);edge(-7,0,0,0,gold,2);
 edge(0,-5,0,5,night,4);edge(0,-5,0,5,col,2);
 edge(2,0,len,0,col,rapier?2:4);edge(4,0,len+2,0,white,rapier?1:2);
 circle(x,y,2,night);circle(x,y,1,rapier?'#ff4f90':gold);
}
function wheel(x,y,r,t,col,gear){
 const n=gear?12:8;
 for(let i=0;i<n;i++){
  const a=i*tau/n+t,u=C(a),v=S(a);
  line(x+r*u*.7,y+r*v*.7,x+(r+7)*u,y+(r+7)*v,night,7);
  line(x+r*u*.38,y+r*v*.38,x+(r+6)*u,y+(r+6)*v,col,4);
  line(x+r*u*.75,y+r*v*.75,x+(r+5)*u,y+(r+5)*v,white);
 }
 for(const [m,k,w] of [[-3,night,6],[-2,col,3],[-1,white,1],[-8,col,1]])
  ellipse(x,y,r+m,r+m,0,k,0,tau,w);
}
// A single beat opens the ornament behind the fighter. Individual elements
// keep moving after the body reaches the flourish's hold frame.
function motif(id,t,q,col){
 const rise=1-q,drift=S(t*2.3);
 c.save();c.globalAlpha=q;
 c.translate(0,R(17*rise));
 switch(id){
 case 'pan':
  for(let i=0;i<3;i++){
   const x=-22+5*i,y=-44+10*i+2*S(t*2+i),a=PI+q*(.57-.31*i);
   blade(x,y,a,[36,42,32][i],col);
   star(x+36*C(a),y+36*S(a),2+R(C(t*6+i)),white);
  }
  ellipse(2,-50,45,31,-.68,col,t*1.7,1.43);
  break;
 case 'zoe':{
  const x=-26,y=-68+drift;
  shine(x,y,32,col);circle(x,y,19,'#a82093');circle(x,y,17,'#ff72f4');circle(x,y,16,'#190c35');
  for(let j=0;j<3;j++)ellipse(x,y,34+j*2,5+j,-.36,j?col:white,t*2+j,5.55);
  for(let j=0;j<4;j++){
   const a=t*1.4+j*1.57;
   circle(x+26*C(a),y+23*S(a),j===1?3:2,j===1?white:col);
  }
  break;
 }
 case 'river':
  wheel(-15,-53,33,t*.26,col,true);
  wheel(-37,-27,15,-t*.56,'#df7557',true);
  for(let j=0;j<6;j++){
   const a=j*.08+t*.7;
   line(-9,-49+j*4,-62-6*C(a),-49+j*3,j%2?col:white);
  }
  break;
 case 'sample':
  for(let j=0;j<3;j++){
   const x=-16-j*5,y=-30+j*5,a=-.24-j*.37;
   c.save();c.translate(x,y);c.rotate(a);
   box(-4,-60,8,60,night);box(-3,-59,6,58,j===1?col:'#a8c1fb');box(-3,-59,1,56,white);
   for(let k=0;k<13;k++)box(1-k%2,-55+k*4,2+k%2,1,'#433e91');
   c.restore();
  }
  for(let i=0;i<56;i++){
   const a=3.59+i*.068;box(-5+C(a)*48,-44+S(a)*27+S(a*9+t)*3,3,2+i%5,['#ff808f','#ffd146','#6afaff',col][i>>4]);
  }
  break;
 case 'jessie':
  for(let i=0;i<6;i++){
   const a=PI+1.14-i*.27,dx=C(a),dy=S(a),r=49-abs(i-2)*3;
   const u=-13+dx*(r+3*rise),v=-46+dy*r;
   poly('#1744b0',-7,-37,u,v,u-dx*18+dy*8,v-dy*18-dx*8);
   line(-8,-39,u,v,col,2);line(u,v,u-dx*16+dy*5,v-dy*16-dx*5,white);
   if(i===R(t*3)%6)star(u,v,4,col);
  }
  break;
 case 'lee':
  for(const s of [-1,1]){
   c.save();c.scale(s,1);c.translate(43,-68+R(4*S(t*3+s)));
   c.rotate(.38);shine(0,3,24,col);
   poly('#167bb7',-9,21,-12,-6,-8,-12,9,-11,14,3,8,21);
   for(let i=0;i<4;i++){
    box(-12+i*6,-10+i%2,6,12,night);box(-11+i*6,-9+i%2,5,10,col);
    box(-11+i*6,-8+i%2,4,2,white);
   }
   line(-9,7,10,7,col,4);line(-8,14,8,14,col,2);line(-10,5,0,0,white,4);
   c.restore();
  }
  break;
 case 'nikolaos':{
  const x=-37,y=-74+3*drift;
  for(const s of [-1,1]){
   box(x+14*s-4,y-4,9,9,night);box(x+14*s-3,y-3,7,5,'#85aab7');
   box(x+14*s-6,y-6,13,2,white);box(x+14*s-3,y+4,6,4,col);
   line(x+14*s,y+8,x+14*s,y+13+3*S(t*12+s),col);
  }
  box(x-11,y-9,22,18,night);box(x-9,y-7,18,14,'#236665');
  box(x-6,y-2,13,5,col);box(x-2,y-6,5,13,white);
  let last=0;
  for(let i=0;i<98;i++){
   const a=(i+R(t*19))%38,k=[-1,-3,0,4,15,-11,3,0,-3][a]||0;
   line(i-49,-30-last,i-48,-30-k,col,2);last=k;
  }
  break;
 }
 case 'scarlett7':
  for(let j=0;j<3;j++){
   const a=t*.27+j*PI/3;
   ellipse(0,-49,48,19,a,j===1?white:col);
   const u=C(t*1.6+j*2)*48,v=19*S(t*1.6+j*2);
   const x=C(a)*u-S(a)*v,y=-49+S(a)*u+C(a)*v;
   circle(x,y,4,'#a54741');circle(x-1,y-1,3,col);star(x-2,y-2,4,white);
  }
  break;
 case 'x':
  for(const j of [-3,-2,-1,1,2,3]){
   const x=j*17,y=-94+abs(j)*11+5*S(t+j),w=5;
   poly('#182660',x-w,-9,x-w,y,x+1,y-7,x+w,y-3,x+w,-9);
   line(x-w,y,x-w,-11,col);line(x-w,y,x+1,y-7,white);
   for(let i=0;i<4;i++)box(x-2,y+9*i+7,i%2+2,4,col);
  }
  ellipse(0,-55,48,36,.26,col,0,tau,2);
  break;
 case 'yang':
  for(let j=0;j<10;j++){
   const a=PI-.15+j*(PI+.3)/9;
   const d=35+3*S(j+t*2);
   blade(C(a)*d,-44+S(a)*d*.86,a,j%2?21:27,j%2?col:'#8bb5ff',true);
  }
  break;
 case 'leo':
  for(const s of [-1,1])for(let j=0;j<6;j++){
   const x=s*(56-4*j),y=-91+9*j;
   poly(j%2?'#d68543':'#efb24d',0,-57,x,y,x-6*s,y+12,0,-37+j*3);
   line(0,-54+j*4,x,y,white);
   line(0,-51+j*4,x-5*s,y+6,col,2);
  }
  break;
 case 'tony':{
  const x=-38,y=-61+2*drift;
  box(x-14,y-27,27,51,night);box(x-12,y-25,23,47,'#54243d');
  for(const j of [-1,1]){
   box(x-14,y+j*24-3,28,6,'#6772a1');box(x-12,y+j*24-1,24,2,col);
   line(x+j*11,y-20,x+j*11,y+20,white);
  }
  for(let i=0;i<32;i++){
   const u=x+5*S(i*.28+t*2),v=y+i-15;
   box(u-2,v,i<14?5:3,2,col);if(i<4)box(u,v,1,1,white);
   if(!(i%4))line(u,v,u-5,v+3,'#df345d');
  }
  for(let i=0;i<4;i++)box(x-7+i*4,y+19-((i*17+t*14)%38),2,2,white);
  for(let i=0;i<12;i++)line(x+10+i*5,-54+S(i*4+R(t*10))*7,x+15+i*5,-54+S(i*4+4+R(t*10))*7,col,2);
  break;
 }
 case 'seer':{
  const x=-32,y=-66+2*drift;
  shine(x,y,27,'#ff492c');
  for(let i=-15;i<=15;i++){
   const h=21+S(t*4+i*.36)*4+S(t*6-i*.7)*3-abs(i)*.85;
   box(x+i,y+9-R(h),1,R(h),'#f8481d');
  }
  poly('#ffdb4f',x-22,y,x,y-11,x+22,y,x,y+11);
  poly(white,x-17,y,x,y-8,x+17,y,x,y+8);
  circle(x,y,7,'#ea521e');circle(x+1,y,4,night);circle(x+2,y-2,1,white);
  break;
 }
 case 'leoni':{
  // Blue marlin breaks the surface behind the cook's blade.
  c.save();c.translate(-39,-53+R(drift*3));c.rotate(.28);
  poly('#077692',0,-21,-17,1,-9,23,-2,28,12,0,8,-13);
  poly('#57f1f4',0,-21,-5,3,-2,26,10,4,9,-10);
  line(0,-34,1,-17,white,2);line(6,-13,8,4,white);
  poly('#087d95',-9,21,-21,33,-5,28,6,37,1,23);
  poly('#052448',-12,-6,-23,15,-12,10);
  circle(2,-11,3,night);box(2,-12,2,2,white);
  line(-3,-6,-13,11,blue,2);c.restore();
  for(let i=0;i<19;i++)box(-50+3*i,-12-abs(S(t+i*.36))*14,2,3,col);
  break;
 }
 case 'lily':
  for(const s of [-1,1]){
   for(let j=0;j<12;j++){
    const x=s*(36+7*S(.5*j+t)),y=-10-j*6;
    const u=s*(36+7*S(.5*j+t+.5));
    line(x,y,u,y-7,'#12ac83',4);
    if(!(j%2)){
     const v=x+s*14;
     poly('#ff6448',x,y,v,y-11,v-4*s,y-3);
     line(x,y,v,y-11,'#ffae72',2);
    }
   }
   for(let i=0;i<5;i++)ellipse(s*(25+6*i),-8-(i*21+t*12)%82,2+i%2,2+i%2,0,col);
  }
  break;
 case 'james':
  ellipse(0,-52,43,43,0,gold,0,tau,2);
  for(let j=0;j<16;j++){
   const a=j*PI/8+t*.32;
   line(37*C(a),-52+37*S(a),50*C(a),-52+50*S(a),gold,j%2?1:3);
  }
  box(-3,-102,6,98,col);box(-26,-83,52,6,col);box(-1,-102,2,98,white);box(-26,-81,52,2,white);
  break;
 case 'fei':
  wheel(-18,-48,35,t*.32,col,false);
  for(let j=0;j<10;j++)ellipse(43+S(t*2+j*.2)*4,-87+6*j,j%2?1:3,5,0,j%2?gold:white);
  line(44,-31,44,-12,blue,4);line(33,-27,54,-27,white,2);
  poly(blue,28,-22,44,-15,60,-22,53,-11,44,-8,35,-11);
  break;
 case 'zenith':
  circle(-11,-62,31,'#af274a');circle(-5,-67,29,'#581941');
  for(let i=0;i<8;i++){
   const a=t*.52+i*PI/4,x=50*C(a),y=-50+43*S(a);
   for(let j=0;j<3;j++){
    const b=a+j*PI/3;
    line(x-5*C(b),y-5*S(b),x+5*C(b),y+5*S(b),j?white:col);
   }
   circle(x,y,1,col);
  }
  break;
 case 'steve':
  for(let j=0;j<5;j++){
   const x=[-48,-32,-17,35,50][j],y=[-50,-74,-93,-85,-63][j]+3*S(t*2+j);
   const drink=['#ef527d','#ffb846',blue,'#5bffa5','#c467ff'][j];
   line(x,y,x,y+13,white,2);box(x-6,y+13,11,1,white);
   poly(drink,x-8,y-5,x+8,y-5,x,y+4);
   line(x-10,y-8,x,y+4,white);line(x,y+4,x+10,y-8,white);line(x-10,y-8,x+10,y-8,white);
   circle(x+5,y-9,2,drink);star(x-7,y-7,2,white);
  }
  break;
 }
 c.restore();
}
function draw(ctx,hero,x,y,height,seconds){
 const id=hero.id;
 if(!poses[id])return;
 if(!layer){
  layer=document.createElement('canvas');layer.width=202;layer.height=166;
  c=layer.getContext('2d');c.translate(101,152);c.imageSmoothingEnabled=false;
 }
 const [size,dx,pose,hold,col,length,params]=poses[id];
 const t=Math.floor(seconds*30)/30,age=t-.45;
 const q=ease((age-.085)/length),float=S(t*2.4);
 c.clearRect(-101,-152,202,166);
 motif(id,t,ease((age-.12)/.39),col);
 const state={x:0,y:303,face:1,hp:100,...params};
 const tick=Math.floor(t*42);
 let move=pose,p=hold*q;
 if(age<0){move='jump';p=ease(seconds/.45)}
 else if(age<.105){move='guard';p=age*4}
 else if(id==='x'&&q<.54){
  move='special';p=.44+q*.87;
 }else if(id==='james'&&age<.30){
  move='ultimate';p=ease((age-.105)/.20)*.4;
 }else if(q===1&&['steve','fei','zenith'].includes(id)){
  p+=float*(id==='steve'?.019:.027);
 }
 c.save();
 const recoil=id==='x'?17*S(PI*ease(q/.6)):0;
 c.translate(R(dx*q-recoil),0);
 drawFighter(c,id,move,tick,p,state);
 c.restore();
 if(age>=0&&age<.36){
  const u=age/.36;
  for(let i=0;i<14;i++){
   const n=1+i%4;
   const px=(1-i%2*2)*(14+u*(15+n*12)),py=-2-S(PI*u)*(4+n*4);
   box(px,py,4-R(u*3),2,i%3?col:white);
  }
 }
 if(q>.8){
  // A glint travels the outline, clear of faces and equipment silhouettes.
  for(let i=0;i<4;i++){
   const a=i*1.64+S(t+i)*.19;
   const px=R(51*C(a)),py=R(-51+40*S(a));
   const r=R(4*Math.pow(abs(C(t*2.6+i*2)),5));
   if(r>0)star(px,py,r,col);
  }
 }
 const k=height/size;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.translate(R(x),R(y));ctx.scale(k,k);
 ctx.drawImage(layer,-101,-152);
 ctx.restore();
}
window.SummonArt={draw};
})();
