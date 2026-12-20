// Generate the title backdrop at native resolution. Run from the project root
// with Node and @napi-rs/canvas; the actors use the same poses as in matches.
const {createCanvas,Image}=require('@napi-rs/canvas');
const fs=require('node:fs');
global.window=global;global.Image=Image;global.document={createElement:()=>createCanvas(1,1)};
require('../combat.js');require('../sprites.js');
let seed=72819;
const rnd=n=>(seed=(Math.imul(1103515245,seed)+12345)>>>0)%n;
const image=createCanvas(640,360),c=image.getContext('2d');
c.imageSmoothingEnabled=false;
const {sqrt,abs,sin,cos,round,floor,max,min}=Math;
function b(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
function line(x,y,X,Y,color,r=1){
 const d=max(1,abs(X-x),abs(Y-y));
 for(let i=0;i<=d;i++)b(x+(X-x)*i/d,y+(Y-y)*i/d,r,r,color);
}
function disc(x,y,r,color){for(let i=-r;i<=r;i++){let w=floor(sqrt(r*r-i*i));b(x-w,y+i,2*w+1,1,color)}}
const sky=['#080d25','#0d1131','#10173c','#171e50','#1c255f','#2b286b','#423076','#56317e','#7b396d','#af4064','#df5f53','#ef865a','#ffb75c'];
const tiles=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
const navy='#09112b',dark='#151535',steel='#31345e',gold='#ffbc68',mint='#86e6ee';
for(let y=0;y<300;y++)for(let x=0;x<640;x++){
 const a=min(12,(y+22*cos((x-320)/133))*.048);
 b(x,y,1,1,sky[max(0,floor(a+tiles[y%4][x%4]/16*.99))]);
}
for(let i=0;i<610;i++){
 let x=rnd(641),y=rnd(209);
 let color=['#737dab','#9badde','#c7d3db','#49517f'][i%4];
 if(i%43===0){b(x-2,y,5,1,color);b(x,y-3,1,7,color);color='#fffbe3'}
 b(x,y,1,1,color);
}
// A partially eclipsed ice planet, seen from the edge of the launch gantry.
let px=423,py=-36;
const planet=['#151c47','#202657','#2a326a','#39427a','#565087','#8a68a1','#cf94a6'];
function ring(near){
 for(let j=0;j<16;j++)for(let i=0;i<=1300;i++){
  let a=i*Math.PI/1300+(near?0:Math.PI),r=176+j*1.8;
  let x=r*cos(a),y=.188*r*sin(a);
  if(j===3||j===9||j===11||j===12)continue;
  b(px+x,py+y-x*.32,2,1,planet[j===10||j===14?6:j%3+2]);
 }
}
ring(false);
for(let y=0;y<104;y++)for(let x=px-131;x<=px+131;x++){
 let u=x-px,v=y-py,r=Math.hypot(u,v);
 if(r>130)continue;
 let stripe=floor((v+u*.32+u*u*.0018+sin(x*.062)+sin(x*.17+y*.3)*.9)/4);
 let k=round(2.4-u*.02+(stripe%4===0?.6:0)+.23*sin(stripe*2)+(r>124?.8:0));
 b(x,y,1,1,r>128?'#eec8ad':planet[min(6,max(0,k))]);
}
ring(true);
for(let i=0;i<32;i++){
 let x=rnd(651),y=104+rnd(129);
 for(let z=0;z<13;z++){
  let w=3+rnd(39),Y=y+rnd(11);
  b(x+rnd(73)-w,Y,w,1+rnd(3),Y<165?'#352453':Y<195?'#743554':'#ab4052');
 }
}
for(let i=0;i<5;i++){
 const x=52+i*128+rnd(39),y=32+rnd(66);
 for(let j=0;j<33;j++)b(x+j*2,y-j,3,1,j<9?'#fbf4e7':j<19?'#89bacf':'#58609b');
}
// Three depths of port architecture with discrete window clusters.
for(let layer=0;layer<3;layer++){
 for(let x=-5;x<644;){
  let w=5+rnd(9)+layer*4,y=217+layer*27-rnd(40)-floor(abs(x-320)*.12);
  const col=['#733751','#48274f','#252049'][layer];
  b(x,y,w,330-y,col);b(x+2,y-3,w*.68,4,col);b(x,y,2,75,['#a95259','#693a66','#363161'][layer]);
  if(rnd(5)<2){b(x+4,y-18,1,20,col);b(x+4,y-18,1,2,gold)}
  for(let j=y+4;j<279;j+=5)for(let a=x+3;a<x+w-2;a+=4)if(rnd(5)<2)b(a,j,2,2,rnd(7)<4?'#ce615f':gold);
  x+=w+1;
 }
}
for(let i=0;i<6;i++){
 let x=i*118,y=153+rnd(30);
 line(x,y,x+14,y+88,navy,5);b(x,y,2,76,navy);b(x-15,y+7,59,4,dark);b(x-9,y+6,41,1,gold);
 line(x,y-6,x+36,y+7,dark);b(x+36,y+8,1,15,dark);b(x+34,y+23,5,5,navy);
}
for(let i=0;i<32;i++){
 let x=i*21;
 line(x,252,x+21,269,navy,3);line(x+21,252,x,269,navy,2);
 b(x,251,21,3,navy);b(x,269,21,4,dark);b(x,250,18,1,'#ff8163');
 if(i%3===0)b(x,239,3,38,navy);
}
b(0,281,640,80,navy);
for(let i=0;i<20;i++){
 let x=i*34;
 b(x,282,31,20,steel);b(x+2,284,28,17,dark);b(x,281,29,1,gold);
 b(x,304,33,2,steel);b(x+3,306,28,4,'#151b34');b(x+4,307,15,2,i%2?gold:mint);
 line(x,312,x-16,360,steel,2);
}
for(let s of [0,1]){
 c.save();if(s){c.translate(640,0);c.scale(-1,1)}
 for(let i=0;i<6;i++){
  b(i*21,308+i*3,24,54,navy);b(i*21,307+i*3,24,2,steel);
 }
 for(let y=-6;y<350;y+=36){
  b(0,y,12,34,navy);b(2,y+3,5,22,steel);b(7,y+27,3,3,gold);
  if(y<115)line(11,y,85,y-95,navy,7);
 }
 for(let j=0;j<2;j++)for(let x=0;x<149;x++)b(x,8+j*12+27*sin((x+29)*.018)-x*.23,2,j+1,navy);
 b(0,0,111,7,navy);c.restore();
}
const fighters=new Duel('pan','x').fighters;
for(const i of [0,1]){
 const s=i?-1:1,x=i?501:96,scale=2.5;
 c.save();c.translate(x,296);c.scale(s*scale,scale);
 drawFighter(c,fighters[i].id,'idle',28,0,fighters[i]);c.restore();
}
fs.writeFileSync('cover.webp',image.toBuffer('image/webp',100));
