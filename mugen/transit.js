// Mugen transfer reels. All motion comes from normalized journey progress.
// The six station silhouettes reappear in the corresponding shots.
(() => {
'use strict';
const names = [
  ['消防梯','Fire stairs'], ['升降井','Shaft lift'], ['接驳艇','Orbital shuttle'],
  ['矿车','Ore carts'], ['高架快车','Sky express'], ['折跃门','Warp gate']
];
const {PI, round, floor, ceil, abs, min, max, sin, cos, sqrt}=Math;
const tau=2*PI, frac=x=>x-floor(x), clamp=x=>min(1,max(0,x)), ease=x=>clamp(x)**2*(3-2*clamp(x));
const noise=i=>frac(sin(i*17.03+74.3)*43758.5453);
const ink='#080821', hull='#171837', violet='#343562', blue='#606fb2', sky='#94c6f4';
const gold='#ffb33f', amber='#eb522f', pink='#ff4396', teal='#27dfee', frost='#b6fffa', white='#ffffe8';
const still=typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const glyph=['#f86dbc','#50dffd','#ff9345','#7ef799','#ccfaff','#ffee84','#f9426e','#b3a7ff'];
function box(c,col,x,y,w=1,h=1) {
  c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));
}
function fade(c,a,fn) {
  if(a<=0)return;
  const alpha=c.globalAlpha;c.globalAlpha*=clamp(a);fn();c.globalAlpha=alpha;
}
function at(c,x,y,fn) {
  c.save();c.translate(round(x),round(y));fn();c.restore();
}
function line(c,col,x,y,X,Y,w=1) {
  const n=max(1,ceil(max(abs(X-x),abs(Y-y))));
  c.fillStyle=col;
  for(let i=0;i<=n;i++)c.fillRect(round(x+(X-x)*i/n),round(y+(Y-y)*i/n),w,w);
}
// Convex polygons on integer scanlines keep the diagonal facets crisp.
function plate(c,col,...p) {
  let top=Infinity,btm=-Infinity;
  for(let i=1;i<p.length;i+=2){top=min(top,p[i]);btm=max(btm,p[i])}
  c.fillStyle=col;
  for(let y=ceil(top);y<btm;y++){
    let l=Infinity,r=-Infinity;
    for(let i=0;i<p.length;i+=2){
      const j=(i+2)%p.length,Y=p[j+1];
      if((y<p[i+1])===(y<Y))continue;
      const x=p[i]+(y-p[i+1])*(p[j]-p[i])/(Y-p[i+1]);
      l=min(l,x);r=max(r,x);
    }
    if(r>=l)c.fillRect(round(l),y,max(1,round(r)-round(l)),1);
  }
}
function disk(c,col,x,y,rx,ry=rx) {
  c.fillStyle=col;
  for(let i=-floor(ry);i<=ry;i++){
    const w=round(rx*sqrt(max(0,1-i*i/ry/ry)));
    c.fillRect(round(x)-w,round(y)+i,2*w+1,1);
  }
}
function glow(c,col,x,y,r) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function spark(c,col,x,y,k) {
  box(c,col,x-k,y,2*k+1);box(c,col,x,y-k,1,2*k+1);
  box(c,white,x-1,y,3);box(c,white,x,y-1,1,3);
}
function bands(c,colors,step=32) {
  const h=360/step;
  for(let i=0;i<step;i++) {
    const n=i/step*(colors.length-1);
    const a=colors[floor(n)],b=colors[floor(n)+1];
    const col='rgb('+a.map((x,k)=>round(x+(b[k]-x)*frac(n))).join(',')+')';
    box(c,col,0,i*h,640,h+1);
  }
}
function stripes(c,x,y,w,h,col=gold) {
  box(c,ink,x,y,w,h);
  for(let i=0;i<h;i++)for(let j=x+h;j<x+w-4;j+=9)box(c,col,j-i,y+i,4);
}
function vents(c,x,y,n) {
  for(let i=0;i<n;i++){box(c,ink,x+i*5,y,3,8);box(c,blue,x+i*5,y+8,3)}
}
// Only the heaviest repeating tilework is cached. The foreground and
// riders retain independent clocks and integer positions on every frame.
const layers = new Map();
function tile(name,w,h,paint) {
  if(!layers.has(name)) {
    const page=document.createElement('canvas');
    page.width=w;page.height=h;
    paint(page.getContext('2d'));
    layers.set(name,page);
  }
  return layers.get(name);
}
function actor(c,id,x,y,s,t,pose='idle') {
  at(c,x,y,()=>{c.scale(s,s);drawFighter(c,id,pose,floor(t),.45,{face:1})});
}
function stars(c,v,t) {
  for(let i=0;i<138;i++){
    const x=frac(noise(i)-v/640)*640,y=340*noise(i+220);
    if(i%20===0)spark(c,sky,x,y,round(2+sin(t*.1+i)));
    else box(c,[sky,blue,'#5758a4'][i%3],x,y);
  }
}
function city(c,v,y,k,sunset=false) {
  const step=[27,44,72][k],idx=floor(v/step);
  const color=(sunset?['#ac5263','#692f61','#241a48']:['#483d86','#29245d','#111537'])[k];
  for(let i=idx-1;i<=idx+ceil(640/step);i++){
    const x=round(i*step-v),h=y+floor(noise(i+42*k)*118),w=round(step*(.75+.9*noise(i*7)));
    box(c,color,x,h,w,430);
    box(c,color,x+5,h-9,w*.52,11);
    if(i%3===0){box(c,color,x+9,h-37,2,37);box(c,pink,x+9,h-38,2,2)}
    if(k===0)continue;
    for(let j=0;j<w-12;j+=10)for(let l=9;l<min(360-h,116);l+=11){
      const n=noise(11*i+j+l*61);
      if(n<.49)continue;
      box(c,n>.95?(sunset?gold:teal):sunset?'#be595f':'#54459c',x+j+4,h+l,5,3);
    }
    if(k===2){
      box(c,'#231d50',x+w-11,h+14,8,320);
      box(c,i%2?pink:teal,x+w-11,h+18,2,39);
    }
  }
}

// A long exterior fire escape. The camera follows one landing behind.
function stairs(c,u,team,room,t) {
  const v=442*u,s=sin(PI*u),hot=room.theme===2;
  bands(c,hot?[[27,14,40],[133,41,71],[255,111,57],[209,63,62]]:[[9,9,35],[55,44,120],[193,68,149],[80,62,152]]);
  stars(c,v*.11,t);
  disk(c,'#f0acbd',493-v*.11,110-v*.07,46);
  disk(c,'#ffe5c0',495-v*.11,107-v*.07,42);
  for(let k=0;k<3;k++)city(c,v*[.15,.31,.54][k],135+82*k-v*[.07,.16,.26][k],k,hot);
  for(let i=0;i<3;i++){
    const x=round(391+i*288-v*.7);
    for(let j=0;j<3;j++){
      box(c,'#23183f',x+j*4,-8,3,406);
      box(c,blue,x+j*4,-8,1,406);
    }
  }
  for(let i=0;i<3;i++){
    const x=round(46+465*i-212*u);
    box(c,ink,x,0,23,360);box(c,violet,x+20,0,2,360);box(c,hot?gold:pink,x+16,0,2,101);
    for(let k=0;k<6;k++)box(c,violet,x+4,72*k,8,60);
  }
  const x0=round(160+284*ease(u)),y0=round(195+7*s+12*u),phase=round(v);
  const offset=x0-phase,dy=y0-phase*.5;
  // Stair stringer, riveted risers and beams.
  line(c,ink,0,dy-offset*.5+10,640,dy+(640-offset)*.5+10,25);
  line(c,'#ad4888',0,dy-offset*.5+19,640,dy+(640-offset)*.5+19,2);
  for(let i=-14;i<56;i++) {
    const x=offset+i*16,y=dy+i*8;
    if(x< -30||x>650)continue;
    if(i%5===0){
      box(c,hull,x,y-16,8,410);box(c,blue,x+1,y+6,1,390);
      line(c,hull,x+4,y+93,x+72,y+61,6);box(c,teal,x+1,y+35,2,20);
    }
    box(c,ink,x,y,17,16);box(c,blue,x,y,16,2);box(c,sky,x+10,y,6,2);
    box(c,'#554372',x+1,y+4,14,4);box(c,pink,x+4,y+11,6);
  }
  for(let i=team.length-1;i>=0;i--){
    const k=(1+2*i-team.length)*43,x=x0-k,j=phase-k;
    const y=dy+floor(j/16)*8;
    actor(c,team[i],x,y+1,1.02,t*1.18+i*5,'walk');
  }
  // Open-spaced handrail, low enough to keep faces unobscured.
  for(let i=-2;i<11;i++){
    const x=i*94+offset%94,y=dy+(x-offset)*.5;
    box(c,ink,x,y-22,5,51);box(c,blue,x,y-20,1,28);
  }
  const rail=dy-offset*.5-22;
  line(c,ink,0,rail,640,rail+320,5);line(c,sky,0,rail,640,rail+320);
  for(let i=0;i<104;i++){
    const x=frac(noise(28*i)-t*.002)*640,y=frac(noise(i+45)+t*(hot?-.006:.019))*374;
    if(hot)box(c,i%3?gold:'#f25a37',x+sin(i+t*.2)*2,y,1,2);
    else line(c,'#9ceaff75',x,y,x-3,y+8);
  }
}

const digits=['1110111','0010010','1011101','1011011','0111010','1101011','1101111','1010010','1111111','1111011'];
function segment(c,x,y,n,col) {
  const bars=[[1,0,10,2],[0,2,2,8],[11,2,2,8],[1,10,10,2],[0,12,2,8],[11,12,2,8],[1,20,10,2]];
  bars.forEach((b,i)=>box(c,digits[n][i]==='1'?col:'#2d2445',x+b[0],y+b[1],b[2],b[3]));
}
function lift(c,u,team,room,t) {
  const v=1150*ease(u),power=sin(u*PI),y=247-round(power*8);
  box(c,'#0d0e27',0,0,640,360);
  const lattice=tile('lift',80,104,g=>{
    box(g,hull,0,0,72,104);
    box(g,'#2c2856',2,0,67,98);box(g,hull,4,1,62,91);
    line(g,'#312c57',3,5,61,84,5);
    line(g,'#312c57',62,5,3,84,5);
    for(const x of [8,59])for(const dy of [8,86])box(g,blue,x,dy,2,2);
  });
  for(let x=0;x<640;x+=80)
    for(let a=-(round(v*.48)%104);a<360;a+=104)c.drawImage(lattice,x,a);
  for(let i=0;i<4;i++){
    const a=i*184-round(v)%184;
    box(c,ink,0,a,640,25);box(c,blue,0,a+23,640,2);
    for(let j=0;j<4;j++){
      box(c,violet,153*j+56,a+4,79,13);
      box(c,amber,153*j+65,a+11,60,6);
      box(c,white,153*j+67,a+13,56,3);
      fade(c,.34,()=>glow(c,amber,153*j+92,a+11,63));
    }
  }
  for(const x of [99,122,507,530]){
    box(c,ink,x,0,14,360);box(c,blue,x+1,0,2,360);box(c,violet,x+5,0,6,360);
    box(c,sky,x+5,0,1,360);
    for(let j=0;j<4;j++)box(c,ink,x+3,j*116-round(v)%116,10,9);
  }
  for(let i=0;i<10;i++)box(c,ink,167+(i%5)*6+279*floor(i/5),0,4,96);
  at(c,0,y,()=>{
    box(c,ink,137,-164,366,26);box(c,blue,139,-164,362,3);
    for(const x of [148,469]){
      box(c,ink,x,-164,23,185);box(c,blue,x+1,-158,17,168);
      box(c,hull,x+2,-157,15,166);stripes(c,x-5,-123,33,7);
      box(c,teal,x+7,-97,5,65);box(c,white,x+7,-94,2,56);
      box(c,ink,x-12,-13,42,34);vents(c,x-4,-5,6);
    }
    box(c,ink,284,-170,72,39);
    const floorIndex=(room.level*10+room.index+floor(ease(u)*6))%100;
    segment(c,313,-162,floor(floorIndex/10),gold);segment(c,330,-162,floorIndex%10,gold);
    for(let j=0;j<2;j++)for(let k=0;k<6;k++)box(c,gold,291+k,-160+k+j*8,12-2*k,2);
    for(const x of [188,376]){
      box(c,teal,x,-141,76,4);box(c,white,x+4,-139,68,3);
      fade(c,.11,()=>plate(c,teal,x,-136,x+76,-136,x+117,0,x-40,0));
    }
    for(let i=0;i<team.length;i++)actor(c,team[i],320+(1+2*i-team.length)*49,0,1.22,t+i*9);
    box(c,ink,124,0,392,29);box(c,blue,129,0,382,3);box(c,violet,134,6,372,17);
    stripes(c,260,8,120,8);vents(c,162,9,15);vents(c,404,9,15);
    for(const x of [176,427]){
      for(let j=0;j<4;j++)box(c,ink,x+j*9,28,6,120);
    }
    for(let j=0;j<22;j++){
      const a=frac(noise(j)+t*.035),x=j%2?511:127;
      line(c,j%3?gold:white,x,9-a*72*power,x+(j%2?1:-1)*noise(j+1)*a*43,13-a*91*power,2);
    }
  });
  for(const x of [0,572]){
    box(c,ink,x,0,68,360);box(c,hull,x+9,0,38,360);
    for(let i=0;i<5;i++){
      const sy=i*134-round(v*1.45)%134;
      box(c,violet,x+10,sy,34,55);box(c,pink,x+22,sy+13,6,30);box(c,white,x+22,sy+13,2,30);
    }
  }
}

// Ship and train share the same cutaway convention. Shoulder-height glass
// conceals the actors' legs, so they read as riders rather than runners.
function cabin(c,team,t,train=false) {
  const w=train?120:78;
  for(let i=0;i<team.length;i++){
    const x=round((1+2*i-team.length)*w*.5),s=train?1:.88;
    box(c,ink,x-w*.5+1,-44,w-2,87);
    box(c,train?'#aa5559':'#194978',x-w*.5+5,-40,w-10,76);
    box(c,train?'#633453':'#24355d',x-w*.5+5,8,w-10,27);
    box(c,train?'#ffdb8c':teal,x-w*.5+7,-40,w-14,4);
    c.save();c.beginPath();c.rect(x-w*.5+4,-39,w-8,72);c.clip();
    box(c,hull,x-28,-5,34,49);box(c,violet,x-27,-4,32,7);
    actor(c,team[i],x,train?54:46,s,t+i*7);
    fade(c,.2,()=>{
      plate(c,frost,x+w*.5-20,-39,x+w*.5-7,-39,x+w*.5-34,33,x+w*.5-47,33);
    });
    c.restore();
    box(c,sky,x-w*.5+5,34,w-10,2);
  }
}
function shuttle(c,u,team,room,t) {
  const speed=sin(PI*u)**2,travel=ease((u-.14)/.72),v=780*travel;
  bands(c,[[6,9,42],[35,18,74],[69,62,139],[221,125,195]]);
  stars(c,v*.17,t);
  at(c,514-366*travel,89+36*speed,()=>{
    fade(c,.62,()=>glow(c,'#af7aeb',0,0,176));
    disk(c,'#afc3fc',0,0,77);
    disk(c,'#797ddb',-3,4,74);
    disk(c,'#5540a4',-14,11,61);
    disk(c,'#403991',-24,15,49);
    plate(c,'#f494d4',-140,36,41,-21,137,-42,-36,13);
    plate(c,'#ffd3c6',-130,29,19,-16,140,-46,20,-8);
  });
  // Tether towers at the two separate airlocks.
  const padY=276+round(270*speed),dock=round(-(travel<.5?travel:travel-1)*2300);
  city(c,v,223+round(speed*144),1);
  for(let j=0;j<4;j++)at(c,dock+81+155*j,padY,()=>{
    box(c,ink,-38,-182,56,220);box(c,hull,-32,-174,44,182);
    box(c,blue,7,-170,4,156);box(c,teal,-25,-177,36,4);
    for(let i=0;i<6;i++)box(c,violet,-26,-154+i*24,28,11);
    box(c,ink,-85,0,170,102);box(c,blue,-85,0,170,6);
    stripes(c,-68,10,136,7);
  });
  for(let j=0;j<86;j++){
    const y=noise(j+13)*360,x=frac(noise(j)-travel*(2+noise(j+5)*2))*640;
    box(c,j%5===0?'#8afcffee':'#bfacf76e',x,y,2+speed*noise(j+1)*80);
  }
  const py=212-52*(ease(u*5)-ease((u-.8)*5))+3*speed*sin(t*.11);
  at(c,300+53*travel,py,()=>{
    // Retro thrusters flare during final braking; main plumes contract.
    const boost=clamp(speed+sin(t*.45)*.04),size=18+161*boost;
    for(const i of [-1,1]){
      const y=i*26;
      box(c,ink,-206,y-16,127,37);box(c,blue,-203,y-15,111,3);
      for(let j=0;j<6;j++)box(c,violet,-199+j*6,y-9,4,23);
      plate(c,'#3565f4',-198,y-12,-198,y+13,-211-size,y+7,-230-size,y-3);
      plate(c,teal,-202,y-10,-202,y+9,-224-size*.92,y+1);
      plate(c,white,-203,y-7,-203,y+8,-212-size*.73,y+1);
      fade(c,.43,()=>glow(c,teal,-220,y,62));
    }
    plate(c,ink,-180,-44,-220,-84,-136,-84,-61,-20,-182,0);
    plate(c,blue,-158,-32,-210,-81,-151,-81,-84,-36);
    plate(c,amber,-166,-44,-197,-74,-155,-74,-119,-47);
    plate(c,ink,-172,-36,-116,-56,110,-56,224,7,224,30,138,59,-139,59,-173,33);
    plate(c,'#4769ac',-168,-32,-116,-52,108,-52,220,9,219,28,134,54,-139,54,-168,27);
    plate(c,sky,-165,-30,-114,-52,106,-52,216,9,174,5,-140,-11);
    plate(c,frost,-139,-42,-114,-52,108,-52,125,-42);
    plate(c,hull,126,-30,193,6,139,6);
    line(c,frost,132,-34,205,6,2);
    plate(c,teal,145,-14,176,3,151,3);
    plate(c,hull,-152,18,221,14,210,28,124,47,-153,47);
    box(c,teal,146,22,61,3);spark(c,white,210,22,6);
    cabin(c,team,t);
    plate(c,ink,-196,43,-110,14,-42,14,-114,49);
    plate(c,sky,-184,42,-107,19,-59,19,-114,44);
    box(c,amber,-166,37,55,5);vents(c,-65,42,10);vents(c,49,42,8);
    for(const x of [-102,89]){
      box(c,ink,x-19,52,38,11);
      box(c,blue,x-16,54,32,3);box(c,teal,x-14,61,28,2);
      const jet=30*clamp(1-speed*2)*(1+.25*sin(t*.6+x));
      plate(c,teal,x-11,63,x+11,63,x,63+jet);
      plate(c,white,x-7,63,x+7,63,x,63+jet*.73);
    }
    // Wing registration and maintenance ports.
    for(let i=0;i<3;i++){
      line(c,white,-184+i*9,-69,-173+i*9,-58,3);
      line(c,ink,-152+i*9,32,-142+i*9,27,2);
    }
    box(c,ink,-155,-8,25,17);box(c,violet,-153,-6,21,13);vents(c,-151,-4,4);
    box(c,ink,151,14,35,3);box(c,teal,13,43,14,2);
    spark(c,pink,-207,-80,6);
  });
}
function crystal(c,x,y,s,angle,shade) {
  const tip=x+angle*s,point=y-s;
  plate(c,'#101028',x-.3*s,y,tip-.11*s,point+12,tip,point,tip+.16*s,point+15,x+.31*s,y);
  plate(c,shade[0],x-.24*s,y,tip-.095*s,point+15,tip,point+4,x-.045*s,y);
  plate(c,shade[1],tip,point+4,tip+.14*s,point+17,x+.26*s,y,x-.045*s,y);
  line(c,shade[2],tip,point+4,x-.045*s,y);
  line(c,shade[2],tip-.095*s,point+15,tip,point+4);
}
function carts(c,u,team,room,t) {
  const d=1150*ease(u),v=sin(PI*u);
  const hue=['#22d9cc','#2455ad',frost],vio=['#9252fa','#492697','#ff9dec'];
  bands(c,[[9,8,30],[39,18,68],[53,72,136],[15,22,51]]);
  const ceiling=tile('cave',730,202,g=>{
    for(let j=0;j<=17;j++){
      const x=j*730/17,h=45+noise(j%17)*145;
      plate(g,'#241641',x-55,0,x+36,0,x+19,h*.65,x-9,h);
      plate(g,'#130f32',x-21,0,x-43,h*.71,x-51,0);
    }
  });
  const mine=tile('mine',989,300,g=>{
    for(let j=-1;j<=8;j++){
      const x=j*989/8,i=(j+8)%8;
      box(g,hull,x,0,38,291);box(g,violet,x+33,0,3,267);
      const y=246+noise(i)*52;
      fade(g,.36,()=>glow(g,i%2?teal:'#8947ff',x+41,y-100,124));
      for(let k=0;k<4;k++)crystal(g,x+15*k,y,54+noise(i*9+k)*98,(k-2)*.36,i%2?hue:vio);
    }
  });
  for(let x=-round(d*730/1750)%730;x<640;x+=730)c.drawImage(ceiling,x,0);
  for(let x=-round(d*989/1290)%989;x<640;x+=989)c.drawImage(mine,x,0);
  for(let j=0;j<65;j++){
    box(c,j%2?teal:vio[0],frac(noise(j)-d/700)*640,frac(noise(j+8)-u*.36)*360,2,2);
  }
  const grade=sin(tau*u)*.13,mid=254+v*17*cos(u*PI*4);
  const track=x=>mid+grade*(x-320);
  for(let i=0;i<26;i++){
    const x=round(i*29-d%29),y=track(x);
    box(c,ink,x,y,9,130);
    line(c,hull,x,y+51,x+48,y+4,4);
  }
  line(c,ink,0,track(0),640,track(640),9);
  line(c,blue,0,track(0),640,track(640),2);
  line(c,sky,0,track(0),640,track(640));
  for(let i=team.length-1;i>=0;i--){
    const x=320+176*(u-.5)+(team.length-1-2*i)*55;
    const y=track(x)-12+v*1.6*sin(t*.88+i);
    at(c,x,y,()=>{
      // Each bogie follows the grade, but the rider stays upright.
      if(i)line(c,ink,37,-6,72,-6+grade*35,5);
      actor(c,team[i],0,-19,.99,t+i*5);
      for(const side of [-1,1]){
        const a=side*25,b=12+grade*a;
        disk(c,ink,a,b-11,12);disk(c,blue,a,b-11,9);disk(c,hull,a,b-11,7);
        line(c,sky,a,b-11,a+7*cos(d*.1),b-11+7*sin(d*.1),2);
        disk(c,ink,a,b-11,3);
      }
      plate(c,ink,-50,-53,50,-53,36,-6,-37,-6);
      plate(c,'#994421',-46,-49,46,-49,33,-10,-34,-10);
      plate(c,'#df7532',-42,-45,42,-45,36,-25,-37,-25);
      box(c,ink,-51,-54,102,9);box(c,gold,-49,-53,98,3);
      stripes(c,-38,-40,76,7);
      box(c,ink,-13,-28,26,15);box(c,gold,-8,-25,16,7);
      box(c,frost,39,-43,5,11);spark(c,frost,42,-38,7);
      if(i===0)fade(c,.17,()=>plate(c,frost,43,-41,208,-99,208,-10,43,-34));
      for(let j=0;j<10;j++){
        const q=frac(noise(i*32+j)+t*.065);
        line(c,j%3?gold:white,-27-q*v*65,11-12*sin(PI*q),-30-q*v*70,11-13*sin(PI*q));
      }
    });
  }
  for(let j=0;j<9;j++){
    const x=frac(j/9-d/580)*990-117;
    crystal(c,x,390,76+noise(j+2)*68,noise(j)-.5,j%2?hue:vio);
  }
}
function express(c,u,team,room,t) {
  const v=ease(u)*1320,y=210+2*sin(t*.25);
  bands(c,[[54,22,78],[239,85,79],[255,170,67],[92,30,83]]);
  const sunX=490-v*.16;
  disk(c,'#ffcd57',sunX,136,71);disk(c,'#fff0a1',sunX,136,65);
  for(let i=0;i<52;i++){
    const x=frac(noise(i)-v/3460)*940-191,h=58+noise(i+18)*117;
    box(c,i%3?'#ff9366':'#ea674f',x,h,noise(i+8)*167,i%4+1);
  }
  city(c,v*.18,143,0,true);city(c,v*.38,179,1,true);
  // Raised catenary with glints at the collector.
  for(let j=0;j<6;j++){
    const x=j*195-round(v*.74)%195;
    box(c,hull,x,0,7,360);box(c,hull,x-10,67,80,5);
    line(c,hull,x,119,x+61,68,4);
  }
  box(c,ink,0,86,640,4);
  box(c,ink,0,286,640,74);box(c,blue,0,286,640,3);
  for(let i=0;i<16;i++)box(c,violet,47*i-round(v)%47,291,37,17);
  at(c,312+140*(u-.5),y,()=>{
    line(c,ink,-122,-73,-187,-93,6);line(c,ink,-187,-93,-134,-121,6);
    box(c,ink,-165,-122,69,6);
    spark(c,teal,-139,-122,4+round(noise(t)*8));
    for(let i=0;i<14;i++)box(c,gold,-146-150*frac(t*.04+noise(i)),-137+noise(i+5)*37,7);
    plate(c,ink,-430,-72,165,-72,258,-16,301,23,301,43,240,73,-430,73);
    plate(c,'#b65e5f',-430,-65,164,-65,258,-10,294,23,294,38,232,65,-430,65);
    plate(c,'#ffc786',-430,-66,161,-66,283,15,212,15,165,-47,-430,-47);
    plate(c,'#ffeed3',-430,-67,164,-67,179,-56,-430,-56);
    plate(c,hull,-430,-48,162,-48,243,13,195,38,-430,38);
    plate(c,ink,194,-36,255,5,274,25,221,25);
    plate(c,'#885c80',205,-24,246,5,263,21,225,21);
    box(c,'#ef2635',-430,37,660,11);box(c,gold,-430,38,684,3);
    box(c,'#633454',-430,54,647,6);
    for(const x of [-387,-316,-245]){
      box(c,ink,x,-39,58,74);box(c,'#c16b54',x+4,-35,50,64);
      box(c,'#ffe484',x+5,-34,48,5);box(c,hull,x+7,13,42,17);
    }
    for(const x of [-404,-333,-262,-190]){
      box(c,ink,x,-49,9,104);box(c,blue,x+1,-48,2,101);box(c,gold,x+4,40,2,9);
    }
    // Coupler, side stripe and the roof conductor.
    for(let i=0;i<3;i++)line(c,gold,-117+i*9,-60,-111+i*9,-53,3);
    box(c,ink,40,-81,78,10);box(c,'#b45861',42,-79,74,5);
    for(let i=0;i<7;i++)box(c,gold,46+i*10,-78,7,2);
    cabin(c,team,t,true);
    for(let i=0;i<10;i++)box(c,ink,67+i*6,48,4,7);
    for(let i=0;i<4;i++)box(c,'#fece79',-157+i*9,48,6,6);
    box(c,ink,166,45,25,13);box(c,gold,170,49,16,4);
    box(c,ink,235,28,43,12);box(c,white,237,30,39,5);
    spark(c,white,273,33,12);fade(c,.64,()=>glow(c,gold,274,33,42));
    for(const x of [-192,132]){
      box(c,hull,x-49,63,98,11);
      for(let j=0;j<2;j++)disk(c,ink,x+48*j-24,67,12);
    }
  });
  for(let j=0;j<4;j++){
    const k=j*489-round(v*1.7)%489;
    box(c,ink,k,0,21,106);box(c,'#442449',k+3,0,2,96);
    box(c,ink,k,265,21,86);box(c,amber,k+4,283,5,30);
  }
}

function warp(c,u,team,room,t) {
  const rush=ease((u-.62)/.38),start=ease(u/.2),center=442-round(rush*122),col=glyph[room.theme%8]||teal;
  bands(c,[[8,8,26],[37,17,75],[92,43,122],[12,11,29]]);
  stars(c,29*u,t);
  for(let j=0;j<7;j++){
    const x=j*112-40;
    box(c,hull,x,0,51,263);box(c,violet,x+3,0,42,257);
    box(c,hull,x+8,0,35,258);box(c,col,x+16,67,2,124);
    box(c,ink,x-11,205,76,10);
    box(c,violet,x-2,227,60,24);
    for(let i=0;i<5;i++)box(c,blue,x+3+i*9,230,4,21);
  }
  box(c,ink,0,260,640,100);box(c,blue,0,261,640,3);box(c,col,0,267,640);
  for(let j=-5;j<7;j++){
    const x=center+j*121;
    line(c,violet,x,273,x+(x-center)*.48,360,3);
  }
  const w=26+25*start+320*rush,h=64+39*start+149*rush;
  fade(c,.54,()=>glow(c,col,center,170,h*1.55));
  disk(c,ink,center,170,w+22,h+23);
  disk(c,blue,center,170,w+19,h+20);
  disk(c,'#36205b',center,170,w+14,h+13);
  disk(c,col,center,170,w+3,h+5);
  disk(c,white,center,170,w,h);
  disk(c,'#124aa6',center,170,w-4,h-6);
  disk(c,'#151648',center,170,w-9,h-11);
  for(let j=0;j<27;j++){
    const k=j*tau/27+t*.028;
    const x=center+(w+12)*cos(k),y=170+(h+11)*sin(k);
    disk(c,ink,x,y,6);disk(c,j%3?col:teal,x,y,4);box(c,white,x-1,y-1,3,3);
  }
  for(let j=0;j<186;j++){
    const a=noise(17*j)*tau,r=frac(noise(8*j)+t*.014),l=1+rush*.6;
    const dx=(w-10)*cos(a),dy=(h-9)*sin(a);
    line(c,[teal,col,'#c890ff',blue][j%4],center+r*dx,170+r*dy,center+r*l*dx+1,170+r*l*dy+1);
  }
  disk(c,'#c4ebfe',center,170,4+36*rush);
  spark(c,white,center,170,12+round(8*sin(.19*t)));
  // Timed jumps converge on the same aperture in the order of the squad.
  for(let i=team.length-1;i>=0;i--){
    const q=clamp((u-.116*i)/.50);
    if(q===1)continue;
    const walk=clamp(q/.49),jump=ease((q-.49)/.51);
    const x=192-77*i+112*walk+(138+77*i)*jump;
    const y=258-jump*56-sin(jump*PI)*55;
    const s=1.12-.86*jump;
    fade(c,.42,()=>disk(c,col,x,261,22*s,2));
    if(jump>0)for(let j=1;j<=3;j++){
      fade(c,.19/j,()=>actor(c,team[i],x-11*j,y+j*3,s,t-i*5-j,'jump'));
    }
    fade(c,1-jump**4,()=>actor(c,team[i],x,y,s,t-i*4,jump>0?'jump':'walk'));
    if(jump>0)fade(c,sin(jump*PI),()=>glow(c,teal,x,y-28*s,43));
  }
  for(let i=0;i<36;i++){
    const a=i*tau/36+t*.011,k=frac(t*.022+noise(i));
    const x=cos(a)*(w+124),y=sin(a)*(h+83);
    line(c,i%2?teal:col,center+x*k,170+y*k,center+x*k*1.17,170+y*k*1.17);
  }
  fade(c,ease((u-.87)/.13)*.88,()=>box(c,frost,0,0,640,360));
}

// Native size floor fixtures. Their status is encoded both as color and shape.
function gate(c,kind,open,t) {
  if(still)t=0;
  c.save();
  c.imageSmoothingEnabled=false;
  const lit=open?teal:'#fa385f',bright=open?frost:'#ff9a68';
  const pulse=.54+.18*sin(t*.11);
  box(c,ink,-45,-5,90,5);box(c,blue,-43,-5,86,2);
  if(kind===5){
    disk(c,ink,0,-46,35,44);disk(c,blue,0,-46,32,41);
    disk(c,hull,0,-46,30,39);disk(c,lit,0,-46,26,35);
    disk(c,ink,0,-46,24,33);
    if(open)disk(c,'#133286',0,-46,23,32);
    for(let j=0;j<14;j++){
      const k=j*tau/14+(open?t*.024:0);
      disk(c,j%3?lit:bright,29*cos(k),-46+38*sin(k),2);
      if(open)box(c,frost,19*cos(k*2),-46+23*sin(k*3),1,2);
    }
    box(c,ink,-29,-10,58,9);box(c,blue,-28,-9,56,3);box(c,lit,-16,-6,32,2);
  } else if(kind===3) {
    for(const x of [-25,25]){
      disk(c,ink,x,-10,10);disk(c,blue,x,-10,7);disk(c,hull,x,-10,5);disk(c,gold,x,-10,2);
    }
    plate(c,ink,-43,-53,43,-53,33,-15,-33,-15);
    plate(c,'#914722',-40,-49,40,-49,30,-18,-30,-18);
    plate(c,'#d9732f',-38,-49,38,-49,32,-33,-32,-33);
    box(c,ink,-44,-58,88,8);box(c,gold,-42,-56,84,3);
    for(const x of [-34,20])stripes(c,x,-47,14,6);
    box(c,blue,-44,-12,88,2);box(c,ink,-46,-11,92,3);
    box(c,lit,39,-48,4,13);spark(c,bright,42,-41,3);
    box(c,ink,-25,-73,50,18);box(c,lit,-22,-70,44,4);box(c,white,-20,-68,40,2);
  } else if(kind===2||kind===4){
    const ship=kind===2;
    plate(c,ink,-41,-68,-31,-80,16,-80,46,-41,46,-14,32,-7,-43,-7);
    const base=ship?blue:'#b44c58';
    plate(c,base,-39,-67,-30,-77,15,-77,43,-40,43,-15,-39,-15);
    plate(c,ship?sky:'#ffd787',-39,-67,-29,-77,14,-77,23,-65,-39,-65);
    plate(c,ink,15,-62,40,-40,42,-27,15,-27);
    plate(c,'#248db1',18,-56,36,-39,39,-31,18,-31);
    plate(c,frost,21,-51,26,-47,33,-33,28,-33);
    box(c,ink,-32,-65,33,57);box(c,hull,-30,-60,29,53);box(c,lit,-29,-63,26,3);
    box(c,lit,16,-24,28,3);box(c,white,33,-24,10,2);
    stripes(c,-29,-11,26,4);
    if(ship){
      box(c,ink,-45,-55,9,39);box(c,sky,-43,-53,5,35);
      box(c,lit,-49,-44,5,17);box(c,white,-46,-42,2,13);
    } else {
      line(c,ink,-27,-81,4,-95,3);box(c,ink,-16,-96,42,3);
      box(c,gold,-14,-96,38);box(c,amber,-36,-17,77,3);
    }
  } else {
    const lift=kind===1;
    box(c,ink,-36,-88,72,85);box(c,violet,-33,-84,66,81);
    box(c,blue,-33,-84,66,3);box(c,hull,-30,-78,60,69);
    box(c,ink,-25,-77,50,70);stripes(c,-25,-76,50,5);
    if(lift){
      box(c,ink,-12,-97,24,12);box(c,lit,-8,-93,16,5);
      for(const x of [-29,26])box(c,lit,x,-64,3,52);
      for(const side of [-1,1]){
        const w=open?6:23,x=side>0?24-w:-24;
        box(c,violet,x,-69,w,60);box(c,blue,x,-69,2,60);
      }
    } else {
      for(let i=0;i<7;i++){
        const x=-23+i*6,y=-61+i*8;
        box(c,violet,x,y,8,10);box(c,blue,x,y,8,2);
        box(c,lit,x,y+4,4);
      }
      line(c,lit,-18,-69,20,-22,2);
    }
    for(const x of [-35,29]){
      box(c,ink,x,-72,7,12);box(c,lit,x+1,-70,5,6);box(c,white,x+2,-69,3,3);
    }
  }
  fade(c,pulse,()=>glow(c,lit,0,-42,42));
  const x=kind===2||kind===4?-16:0;
  at(c,x,-40,()=>{
    box(c,ink,-14,-11,28,22);box(c,lit,-11,-12,22);box(c,lit,-11,11,22);
    if(open){
      for(let j=0;j<2;j++)fade(c,.6+.4*sin(t*.12-j),()=>{
        for(let i=-7;i<=7;i++)box(c,bright,-6+j*9-abs(i)+4,i,4);
      });
    } else {
      box(c,bright,-5,-8,10,8);box(c,ink,-3,-6,6,6);box(c,lit,-7,-2,14,10);
      box(c,ink,-1,1,3,4);
    }
  });
  c.restore();
}

const reels=[stairs,lift,shuttle,carts,express,warp];
function draw(c,kind,u,team,room,t) {
  c.save();c.beginPath();c.rect(0,0,640,360);c.clip();
  c.imageSmoothingEnabled=false;
  // Choose a frame with all surviving riders visible in reduced motion.
  if(still){u=[.5,.5,.46,.34,.42,.26][kind];t=round(u*126)}
  reels[kind](c,clamp(u),team,room,t);
  c.restore();
}
window.MugenTransit={draw,gate,names};
})();
