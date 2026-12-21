// Midnight interchange. The choice is committed only when the shuttle docks.
// This scene keeps its own clock and draws no random numbers from the run.
(() => {
'use strict';
const {pick}=I18n;
const {round,floor,sin,cos,sqrt,abs,max,min}=Math;
const W=516,H=156,DOCK=103;
const ink='#080921',paper='#fffade',yellow='#ffdc53',cyan='#71faff';
const tone={sam:'#ffbb5f',mystery:'#f9a0ff',arcade:'#58edff',risk:'#ff786c',safe:'#77ffbe'};
function box(c,color,x,y,w=1,h=1){
 c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
}
function bevel(c,col,x,y,w,h,k=2){
 box(c,col,x+k,y,w-2*k,h);box(c,col,x,y+k,w,h-2*k);
}
function line(c,col,x,y,u,v,k=1){
 const n=max(1,round(max(abs(u-x),abs(v-y))));
 for(let i=0;i<=n;i++)box(c,col,x+(u-x)*i/n,y+(v-y)*i/n,k,k);
}
function disc(c,col,x,y,r){
 for(let i=-r;i<=r;i++){
   const w=floor(sqrt(r*r-i*i));box(c,col,x-w,y+i,2*w+1);
 }
}
function glint(c,x,y,col,n=2){
 box(c,col,x-n,y,n*2+1);box(c,col,x,y-n,1,n*2+1);box(c,paper,x,y);
}
function glow(c,x,y,size,col){
 const g=c.createRadialGradient(x,y,0,x,y,size);
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
 box(c,g,x-size,y-size,size*2,size*2);
}
function layer(w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 paint(canvas.getContext('2d'));return canvas;
}
function skyline(c){
 let seed=62;
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return floor(seed*n/4294967296)};
 // Stepped violet dusk. Moon and orbital ring sit behind two rows of towers.
 const sky=['#080e2b','#11133f','#201954','#342063','#492775','#683785','#904480','#b45181','#e76b79','#ff967e'];
 for(let i=0;i<sky.length;i++)box(c,sky[i],0,i*8,W,8);
 for(let i=0;i<96;i++){
   const x=rand(W),y=rand(52);
   if(i%9)box(c,i%4?'#746fa4':'#e899ba',x,y);
   else glint(c,x,y,'#9085b8',1);
 }
 const mx=166,my=36;
 glow(c,mx,my,61,'#7cadff70');
 const band=(side)=>{
   for(let i=-47;i<=47;i++){
     const dy=-i*.27+side*sqrt(47*47-i*i)*.15;
     box(c,side===1?'#efb7ed':'#ae82e4',mx+i,my+dy,1,2);
     box(c,'#916dc0',mx+i,my+dy+3);
   }
 };
 band(-1);
 disc(c,'#e9fbff',mx,my,23);
 for(let i=-22;i<=22;i++){
   const w=floor(sqrt(22*22-i*i)),color=i<-6?'#c2efff':i<4?'#9ddbf8':i<10?'#82baf1':'#7782e0';
   box(c,color,mx-w+1,my+i+1,2*w);
   if(i%3===0)box(c,'#eafcff60',mx-w+4,my+i,rand(w+1));
 }
 band(1);
 for(let i=0;i<31;i++)box(c,'#e775ab55',rand(W),28+rand(41),12+rand(49),1+rand(2));
 for(let layer=0;layer<3;layer++)for(let x=-4;x<W;){
   const w=7+rand(16),h=10+rand(34)+layer*4,y=80+layer*10-h;
   const color=['#4d396e','#262351','#141639'][layer],rim=['#975684','#674481','#353774'][layer];
   box(c,color,x,y,w,h);box(c,rim,x,y,w);box(c,rim,x,y,1,h);
   if(rand(2)){
     box(c,color,x+2,y-4,w-4,5);box(c,rim,x+2,y-4,w-4);
     box(c,color,x+4,y-11,1,8);box(c,'#ff648c',x+4,y-11);
   }
   for(let u=x+3;u<x+w-1;u+=4)for(let v=y+3;v<y+h-2;v+=4){
     const k=rand(12);
     if(k<6)box(c,k<4?rim:k===4?'#da8199':'#7c9aca',u,v,2,2);
   }
   if(layer&&rand(4)===0)box(c,'#b961b9',x+w-3,y+2,1,6+rand(19));
   x+=w-1;
 }
 for(let x=0;x<=W;x+=26){
   box(c,'#0c1031',x+1,81,3,20);box(c,'#8b4877',x,81,4);
   line(c,'#0d1434',x,84,x+14,97,2);line(c,'#0d1434',x+14,97,x+26,84,2);
   box(c,'#fbcc93',x+1,81);
 }
 for(const y of [84,91,98])box(c,'#121536',0,y,W,2);
 box(c,'#101835',0,100,W,56);
 for(let y=101;y<H;y++){
   if(y%4===0)box(c,'#222855',0,y,W);
   for(let i=0;i<24;i++)box(c,['#323865','#744a76','#161d41','#2a2956'][rand(4)],rand(W),y,2+rand(14));
 }
}
const glyph={
 S:'111100111001111',A:'010101111101101',M:'1000111011101011000110001',
 1:'010110010010111',2:'111001111100111',3:'111001111001111'
};
function letters(c,str,color,x,y,k=1){
 for(const ch of str){
   const a=glyph[ch],w=a.length/5;
   for(let i=0;i<a.length;i++)if(a[i]==='1')box(c,color,x+i%w*k,y+floor(i/w)*k,k,k);
   x+=(w+1)*k;
 }
}
function sam(c){
 // Hat sign, gold star and diner awning above the gun counter.
 bevel(c,ink,-43,-44,86,44,4);box(c,'#32336b',-40,-41,80,39);
 box(c,'#ff8648',-39,-39,78,3);
 for(const d of [-1,1]){
   const x=d*34;
   box(c,'#181b39',x-5,-31,10,28);
   box(c,'#ffbb5b',x-3,-29,6,24);
   for(let i=0;i<4;i++)box(c,'#9e4341',x-3,-26+i*6,6,2);
   box(c,paper,x-3,-27,1,20);
   bevel(c,ink,x-5,-53,10,14);box(c,'#9c4949',x-3,-51,6,10);
   box(c,'#ffcb58',x-3,-50,6);box(c,'#ff7041',x-1,-57,2,4);
 }
 bevel(c,ink,-25,-72,50,34,3);box(c,'#bf3144',-22,-69,44,26);
 for(let x=-16;x<=16;x+=12)box(c,paper,x,-69,6,26);
 box(c,'#ff8971',-21,-69,42,2);
 box(c,'#283f88',-22,-56,44,13);
 for(const d of [-1,1]){
   glint(c,d*15,-50,paper,2);glint(c,d*9,-50,cyan,1);
 }
 for(let i=0;i<5;i++){
   const a=i*Math.PI*.4,b=a+Math.PI*.8;
   line(c,yellow,5*sin(a)-1,-51-5*cos(a),5*sin(b)-1,-51-5*cos(b),2);
 }
 bevel(c,ink,-34,-44,68,23,3);bevel(c,'#f66c39',-32,-42,64,18);
 bevel(c,'#6d243f',-30,-40,60,14);letters(c,'SAM','#ff813b',-12,-37,2);letters(c,'SAM','#fff19c',-13,-38,2);
 for(const d of [-1,1])glint(c,d*22,-33,yellow,3);
 box(c,'#272044',-27,-23,54,21);box(c,'#ffad60',-25,-22,50,18);
 for(let i=0;i<6;i++){
   box(c,i%2?'#ff6751':'#ffeed3',-27+i*9,-23,9,5);
   box(c,i%2?'#cd3743':'#e5ac6e',-26+i*9,-18,7,2);
 }
 for(let i=0;i<2;i++){
   const x=i?8:-24;
   box(c,'#182044',x,-14,16,9);box(c,'#684363',x+1,-13,14,7);
   box(c,'#ffe294',x+2,-11,11,2);box(c,'#ffe294',x+4,-10,2,3);
 }
 box(c,ink,-6,-15,12,15);box(c,yellow,-4,-13,8,13);box(c,paper,-3,-11,5,11);
}
function mystery(c){
 // A violet silk pavilion held aloft by the blinking oracle.
 for(const s of [-1,1]){
   line(c,ink,s*37,-54,s*37,-1,2);glint(c,s*37,-54,'#f1aaec',3);
   for(let i=0;i<27;i++)box(c,'#aa6fc7',s*(37-i),-52+sin(i/27*Math.PI)*10);
   for(let i=0;i<3;i++){
     const x=s*(17+i*7),y=-39+3*(i%2);
     box(c,'#d09cdc',x,y-3,1,7);
     bevel(c,'#6c367f',x-2,y+2,5,9,1);box(c,'#fb8bca',x-1,y+3,3,5);
   }
 }
 bevel(c,ink,-34,-36,68,36);
 for(let i=0;i<21;i++){
   const w=3+i*i/11;
   box(c,ink,-w-2,-47+i,w*2+4,3);
   box(c,'#583599',-w,-48+i,w*2);
   box(c,'#bc75ea',-w,-48+i,w*.21+2);
   box(c,'#382369',w*.53,-48+i,w*.45);
   box(c,'#f0bdff',w-2,-48+i,2);
 }
 box(c,'#ffc45f',-42,-26,84,2);
 for(const s of [-1,1]){
   for(let i=0;i<22;i++){
     const x=18+i*.5,w=35-x;
     box(c,'#4c2274',s*(x+w*.5)-w*.5,-24+i,w);
     box(c,'#a846af',s*x-1,-24+i,3);
   }
   bevel(c,'#c180db',s*28-4,-9,8,8);
   box(c,'#ffe6ff',s*28-3,-8,3,2);
 }
 bevel(c,'#513079',-10,-23,20,18,4);bevel(c,ink,-7,-19,14,11);
 box(c,'#d976e3',-21,-9,42,9);box(c,'#472b75',-20,-7,40,7);
 for(let x=-16;x<=16;x+=8)glint(c,x,-5,'#ffbd67');
 disc(c,ink,0,-58,15);disc(c,'#dd83f8',0,-58,13);disc(c,'#482c7d',0,-58,11);
 for(let i=-5;i<=5;i++){
   const w=10-abs(i)*1.5;
   box(c,'#ffe4ff',-w,-58+i,2*w+1);
 }
 disc(c,'#ac52dc',0,-58,5);disc(c,ink,0,-58,3);box(c,paper,-2,-61,2,2);
}
function arcade(c){
 // Twin upright cabinets and an oversized joystick.
 for(const d of [-1,1]){
   bevel(c,ink,d*26-13,-43,26,43,3);
   bevel(c,'#4363bb',d*26-11,-41,22,38);
   box(c,'#e85cb4',d*26-10,-39,20,4);
   box(c,ink,d*26-10,-33,20,28);box(c,'#27bdc9',d*26-8,-31,16,10);
   for(let i=0;i<3;i++)box(c,'#90feff',d*26-7+i*6,-17,3,2);
 }
 box(c,ink,-5,-66,10,20);box(c,'#b5f9ff',-3,-65,6,17);box(c,'#527ec2',1,-65,2,17);
 disc(c,ink,0,-67,10);disc(c,'#f94279',0,-67,8);disc(c,'#ff9c7a',-2,-70,4);
 box(c,paper,-4,-72,3,2);
 bevel(c,ink,-27,-56,54,38,4);bevel(c,'#29e0f8',-25,-54,50,33);
 bevel(c,'#20449f',-23,-52,46,30);bevel(c,'#0d1740',-20,-50,40,25);
 for(let i=0;i<8;i++)box(c,'#171f55',-18,-48+i*3,36);
 bevel(c,ink,-24,-22,48,22);box(c,'#4a68cb',-22,-20,44,18);
 for(let i=0;i<7;i++)box(c,i%2?'#75f5ff':'#fa64b9',-20+i*6,-19,4,3);
 box(c,ink,-19,-14,38,13);
 for(let x=-16;x<=16;x+=7)box(c,'#70d9ff',x,-11,4,10);
}
function safe(c){
 for(let i=0;i<3;i++){
   const x=30*(i-1),y=i===1?-55:-36;
   bevel(c,ink,x-14,y,28,-y,4);
   bevel(c,'#e3faff',x-12,y+2,24,-y-5,4);
   box(c,'#46b9b1',x-12,y+12,24,-y-19);
   for(let j=y+13;j<-7;j+=7){
     box(c,'#184872',x-12,j,24,5);box(c,'#6afed1',x-10,j,4,4);box(c,'#49bbab',x+4,j,5,4);
   }
   box(c,'#bfe9e9',x-12,y+10,24,2);box(c,'#fafde5',x-11,y+13,1,-y-20);
 }
 bevel(c,ink,-29,-51,58,51,6);
 bevel(c,'#94d6ec',-26,-49,52,47,5);
 bevel(c,'#ecfcfb',-26,-49,52,39,5);
 box(c,'#258585',-26,-31,52,10);box(c,'#174372',-25,-29,50,6);
 bevel(c,ink,-16,-73,32,33,4);bevel(c,'#32968c',-14,-71,28,29,3);bevel(c,'#00c790',-12,-69,24,25,3);
 box(c,paper,-9,-60,18,7);box(c,paper,-3,-66,7,19);
 box(c,'#26507b',-17,-18,34,18);box(c,'#79feda',-14,-16,28,16);
 box(c,'#bdffeb',-12,-14,24,14);box(c,'#349591',-1,-16,2,16);
}
function risk(c){
 for(let i=0;i<2;i++){
   const x=i?30:-30;
   box(c,ink,x-7,-67,14,67);box(c,'#904054',x-5,-65,10,65);
   box(c,'#421e3b',x-1,-65,6,64);box(c,'#f67350',x-5,-65,2,64);
   for(let j=0;j<4;j++)box(c,'#ffc068',x-5,-59+j*11,10,3);
 }
 bevel(c,ink,-43,-31,86,31);box(c,'#5b2747',-41,-29,82,29);box(c,'#bd454d',-41,-28,82,2);
 bevel(c,ink,-26,-51,52,51,5);bevel(c,'#bd464d',-24,-49,48,49,5);
 bevel(c,'#56213e',-21,-47,42,47,5);bevel(c,ink,-18,-29,36,29,5);
 for(let d of [-1,1]){
   for(let i=0;i<3;i++){
     line(c,yellow,d*36,-22+7*i,d*30,-18+7*i,2);
     line(c,yellow,d*30,-18+7*i,d*36,-14+7*i,2);
   }
   box(c,'#e84348',d*15,-22,2,21);
 }
 // Skull warning plate.
 bevel(c,ink,-21,-66,42,39,5);
 bevel(c,'#ff693e',-19,-64,38,35,5);bevel(c,'#642447',-17,-62,34,31,5);
 bevel(c,'#ffd999',-12,-59,24,17,4);box(c,'#ffd999',-7,-42,14,7);
 for(let i=0;i<4;i++)box(c,'#642447',-6+i*4,-38,1,4);
 for(let i=0;i<2;i++)bevel(c,ink,-9+i*11,-52,7,8,1);
 box(c,'#843146',-2,-44,4,4);
}
const buildings={sam,mystery,arcade,safe,risk};
function destination(id){
 return layer(112,96,c=>{
   c.translate(56,90);
   glow(c,0,-37,54,tone[id]+'52');
   bevel(c,ink,-53,-3,106,9);box(c,'#686393',-51,-1,102,2);
   box(c,tone[id],-44,3,88);box(c,'#eeefff',-14,1,28);
   buildings[id](c);
 });
}
function animate(c,id,t){
 const col=tone[id];
 if(id==='mystery'){
   for(const s of [-1,1])box(c,yellow,3*s-1,-16,2,2);
   if(t%132<8){bevel(c,'#482c7d',-10,-64,21,13);box(c,'#ffdeff',-9,-58,19)}
   for(let i=0;i<7;i++)glint(c,39*sin(i*15+t*.012),-24-(i*11+t*.28)%50,'#efcaff',1);
 }else if(id==='arcade'){
   const y=-43+sin(t*.12)*2;
   // Keyhole on a floating animated chip.
   box(c,yellow,-5,y-3,10,7);box(c,ink,-3,y-1,6,5);
   bevel(c,cyan,-9,y+2,18,11);box(c,'#6099ff',-7,y+10,14);
   box(c,ink,-2,y+4,4,4);box(c,ink,-1,y+7,2,3);
   for(let i=0;i<2;i++)glint(c,i?13:-13,-39+sin(t*.08+i*3)*4,paper,1);
 }else if(id==='safe'){
   const n=floor(t/5)%10;
   for(let x=-24;x<=24;x++){
     const p=[0,0,0,-1,2,-2,0,0,0,0][(x+30-n)%10];
     box(c,col,x,-26+p);
   }
   glow(c,0,-56,24,'#3affae50');
 }else if(id==='risk'){
   for(const s of [-1,1]){
     const x=s*30;
     for(let i=0;i<5;i++){
       const a=(floor(t*.6)+i*5)%25;
       box(c,a<12?'#ff7540':'#ffaf56',x+5*sin(t*.12+i*7),-66-a,2,2);
     }
     box(c,t%60<28?'#ff593e':yellow,s*5-1,-49,3,3);
   }
   const y=-2-(t*.5%24);
   box(c,'#ff5442',-13,y,27);glow(c,0,y,15,'#ff322060');
 }else{
   for(let i=0;i<7;i++){
     const x=(i*10)-30;
     box(c,(i+floor(t/9))%3?'#ff8c46':paper,x-1,-25,3,2);
   }
   glint(c,-17,-66,paper,t%70<15?3:1);
 }
}
function path(c,x,lit,t,col){
 for(let y=DOCK;y<H;y++){
   const f=(y-DOCK)/(H-DOCK),u=x+(W/2-x)*f;
   const w=10+f*25;
   box(c,ink,u-w-5,y,2*w+10);
   box(c,lit?'#393764':'#252748',u-w-2,y,2*w+4);
   box(c,lit?'#191d40':'#12162c',u-w+4,y,2*w-8);
   const light=lit&&floor(y+t*.38)%15<4;
   for(const s of [-1,1])box(c,light?paper:lit?col:'#4a5178',u+s*w-2,y,4);
   if(y%8<4)box(c,lit?col:'#3b4163',u-3,y,6);
 }
}
function shuttle(c,x,y,r,t,thrust,steer){
 c.save();c.translate(round(x),round(y));c.scale(r,r);
 // Single-seat hover shuttle. The rudders pivot toward the selected lane.
 const nose=steer*3;
 for(const s of [-1,1]){
   const x=s*12;
   bevel(c,ink,x-6,-3,12,9);box(c,'#3d4d86',x-5,-2,10,5);
   box(c,'#d34b3e',x-4,-7,7,7);box(c,'#ffac5e',x-4,-8,7,2);
   box(c,ink,x-4,1,8,3);box(c,cyan,x-3,2,6);
   glow(c,x,4,10,'#36cfffb0');
   const n=(thrust?14:4)+2*sin(t*.4);
   box(c,'#375ffe',x-2,4,5,n);box(c,cyan,x-1,3,3,n*.7);box(c,paper,x,3,1,n*.43);
 }
 bevel(c,ink,-11,-9,22,15,3);bevel(c,'#cabfee',-10,-8,20,12);
 bevel(c,ink,nose-6,-13,12,10,2);bevel(c,'#34b5dd',nose-5,-12,10,8);
 box(c,cyan,nose-3,-11,6,2);box(c,'#1667a6',nose-4,-7,8,3);
 bevel(c,'#e96338',-8,-4,16,8);box(c,'#ffbe52',-6,-4,12,3);
 box(c,paper,-2,-3,4,2);box(c,ink,-5,1,10,4);box(c,'#ff4f33',-4,2,8,2);
 c.restore();
}
function marker(c,x,n,y,lit){
 const col=lit?yellow:'#aeb7ed';
 bevel(c,ink,x-7,y-7,15,13);bevel(c,col,x-6,y-6,13,11);
 letters(c,''+(n+1),ink,x-1,y-3);
 for(let i=0;i<5;i++)box(c,col,x-4+i,y+5+i,9-i*2);
}
function panorama(c,scene){
 const {options,t,selected:i,travel,motion,reduce}=scene;
 const lanes=options.map((o,j)=>round((j+.5)*W/options.length));
 c.drawImage(scene.sky,0,0);
 if(!reduce){
   for(let j=0;j<7;j++)glint(c,19+j*64,7+j%3*12,'#bdabed',1+sin(t*.06+j));
   for(let j=0;j<4;j++){
     const x=(t*(j%2?.94:.56)+j*138)%(W+40)-10,y=20+j*13;
     box(c,'#aeefff70',x-16,y,16);box(c,cyan,x-2,y-1,6,2);box(c,paper,x+2,y);
   }
 }
 const id=options[i].id,col=tone[id],x=lanes[i];
 for(let j=0;j<lanes.length;j++)if(j!==i)path(c,lanes[j],false,t,col);
 path(c,x,true,t,col);
 for(let j=0;j<lanes.length;j++){
   const a=lanes[j],key=options[j].id;
   c.save();c.translate(a,DOCK);
   if(j!==i)c.globalAlpha=.79;
   else glow(c,0,-34,62,col+'66');
   c.drawImage(scene.tiles[j],-56,-90);
   animate(c,key,t);
   c.restore();
   if(!motion||i!==j)marker(c,a,j,j===i?11+round(1.5*sin(t*.15)):11,j===i);
 }
 const v=travel*travel,s=reduce?0:sin(t*.12);
 const u=W/2+(x-W/2)*v+(scene.steer*10)*(1-v);
 if(v<1)shuttle(c,u,143-(143-DOCK)*v+s,1-v*.55,t,motion,scene.steer);
 if(v>.68)glow(c,x,DOCK-7,round(10+v*30),col+'d0');
}
function text(value){
 const s=String(value);
 return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
class Junction {
 constructor(container,{options,level,index,reduce,cash,coins,onPick}){
   this.options=options;this.onPick=onPick;this.reduce=!!reduce;
   this.t=24;this.travel=this.selected=0;this.motion=this.dead=false;
   this.steer=-1;
   this.sky=layer(W,H,skyline);
   this.tiles=options.map(o=>destination(o.id));
   const pad=n=>String(n).padStart(2,'0');
   const s=this.root=document.createElement('section');
   s.className='jn-shell'+(this.reduce?' jn-still':'');
   s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');s.setAttribute('aria-labelledby','jn-title');
   s.innerHTML=`<div class="jn-board">
    <header class="jn-bar"><h2 id="jn-title">${pick('选择路线','Choose route')}</h2>
     <span>${pick('下一站','Next')}　${pad(level)}–${pad(index)}</span>
     <b>$${cash}</b><b><i aria-label="${pick('金币','Gold')}"></i>${coins}</b>
    </header>
    <canvas class="jn-map" width="${W}" height="${H}" aria-hidden="true"></canvas>
    <div class="jn-choices" style="--jn-n:${options.length}">${options.map((o,j)=>`
     <button type="button" data-junction="${o.id}" style="--jn-tone:${tone[o.id]}">
       <canvas width="112" height="96" aria-hidden="true"></canvas>
       <span class="jn-tag"><b>0${j+1}</b> ${text(o.badge)}</span>
       <strong>${text(o.title)}</strong>
       <span class="jn-desc">${text(o.description)}</span>
     </button>`).join('')}</div>
    <footer><span>${pick('方向键选择　回车出发','Arrows to select　Enter to depart')}</span>
    <button type="button" data-junction="go" class="jn-go"></button></footer>
   </div>`;
   container.append(s);
   this.buttons=[...s.querySelectorAll('.jn-choices button')];
   this.confirm=s.querySelector('.jn-go');this.c=s.querySelector('.jn-map').getContext('2d');
   for(const [j,b] of this.buttons.entries())b.querySelector('canvas').getContext('2d').drawImage(this.tiles[j],0,0);
   s.addEventListener('click',e=>{
     if(this.motion||this.dead)return;
     // Tap the destination itself or its card. Only Go commits the route.
     if(e.target===this.c.canvas){
       const r=e.target.getBoundingClientRect();
       const x=(e.clientX-r.left)/r.width*this.options.length;
       if(e.clientY<r.top+r.height*.7&&abs(x-floor(x)-.5)<.43)this.choose(floor(x));
       return;
     }
     const b=e.target.closest('[data-junction]');
     if(!b)return;
     if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-junction]')!==b)return;
     if(b===this.confirm)this.launch();
     else this.choose(this.buttons.indexOf(b));
   });
   this.choose(0,true);
 }
 choose(n,init=false){
   this.selected=n;
   const a=this.options[n],target=2*n/(this.options.length-1)-1;
   this.target=target;
   if(this.reduce)this.steer=target;
   this.buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===n)));
   this.confirm.textContent=pick('前往 '+a.title+'  ▶','Go to '+a.title+'  ▶');
   if(!init)window.sound?.play('move');
   panorama(this.c,this);
 }
 launch(){
   if(this.motion||this.dead)return;
   this.motion=true;this.travel=0;
   this.confirm.textContent=pick('出发！','Departing!');
   this.root.classList.add('jn-moving');
   window.sound?.play('launch');
   if(this.reduce)this.commit();
 }
 commit(){
   if(this.dead)return;
   const id=this.options[this.selected].id;
   this.destroy();this.onPick(id);
 }
 key(e){
   if(this.motion||this.dead||e.repeat)return true;
   const k=e.code;
   let n=this.selected;
   if(['ArrowLeft','ArrowUp','KeyW','KeyA'].includes(k))n--;
   else if(['ArrowRight','ArrowDown','KeyS','KeyD'].includes(k))n++;
   else if(/^Digit[1-3]$/.test(k)){n=Number(k.slice(-1))-1;if(n>=this.options.length)return true}
   else if(k==='Tab'){
     const all=[...this.buttons,this.confirm];
     all[(all.indexOf(document.activeElement)+(e.shiftKey?-1:1)+all.length)%all.length].focus();return true;
   }else if(['Enter','NumpadEnter','KeyJ','Space'].includes(k)){
     const active=this.buttons.indexOf(document.activeElement);
     if(active<0||active===this.selected)this.launch();
     else this.choose(active);
     return true;
   }else return false;
   this.choose((n+this.options.length)%this.options.length);
   this.buttons[this.selected].focus({preventScroll:true});
   return true;
 }
 up(){}
 blur(){}
 tick(t,ms){
   if(this.dead||this.reduce)return;
   this.t+=min(100,max(0,ms))/16.667;
   this.steer+=(this.target-this.steer)*min(1,ms/80);
   if(this.motion){
     this.travel+=min(100,max(0,ms))/500;
     if(this.travel>=1){this.commit();return}
   }
   if(this.last===floor(this.t/2))return;
   this.last=floor(this.t/2);panorama(this.c,this);
 }
 destroy(){this.dead=true;this.root.remove()}
}
window.MugenJunction=Junction;
})();
