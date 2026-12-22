// Item trails live in world space, independent of the short hit-spark budget.
(()=>{
'use strict';
const {round,cos,sin,PI,min}=Math,white='#fffde8',ink='#131029';
function px(c,col,x,y,w=2,h=w){
 c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));
}
function star(c,x,y,col,r){
 px(c,col,x-r,y-1,2*r,2);px(c,col,x-1,y-r,2,2*r);px(c,white,x-1,y-1);
}
function halo(c,col,r,t){
 for(let i=0;i<68;i++){
   const a=PI*i/34+t;
   if(i%17<3)continue;
   const x=cos(a)*r,y=sin(a)*r*.23;
   px(c,i%17===3?white:col,x-1,y,4,2);
   if(i%17===3)px(c,col,x,y-2,2,6);
 }
}
function blast(c,id,col,t){
 const frost=id==='cryo',fire=id==='flare';
 const r=80*min(1,.35+t/22);
 halo(c,col,r,t*.012);
 for(let i=-6;i<=6;i++){
   const x=i*r/6,base=4*sin(i*4),u=(t+17*(i+6))%51/51;
   if(frost){
     const height=(15+23*(.5+.5*sin(7*i+2)))*min(1,.2+t/14);
     for(let y=0;y<height;y+=3){
       const w=1+5*(1-y/height),v=x+y*i*.04;
       px(c,'#375fae',v-w,base-y,2*w+1,4);px(c,col,v-w,base-y,w+1,3);
       px(c,white,v-w,base-y,2,3);
     }
     star(c,x+sin(i*3+u*5)*6,-u*70,col,3);
   }else{
     const h=(fire?42:22)*(1-u);
     const v=x+sin(i*8+t*.18)*4;
     if(fire){
       for(let y=0;y<h;y+=4){
         const w=1+6*(1-y/h),a=v+3*sin(t*.16+y*.18);
         px(c,y<h*.5?'#ffb440':col,a-w,-y,2*w,4);
         if(y<h*.34)px(c,white,a-2,-y,4,4);
       }
     }else{
       px(c,ink,x-7,base,15,4);px(c,'#ef583d',x-3,base,8,2);
       const s=3+u*6;
       px(c,'#625264a0',v-s/2,-u*46,s,s);
     }
     const y=-h-12-13*sin(u*PI);
     px(c,col,v,y,3,5);px(c,'#ffed97',v,y,2,2);
   }
 }
}
function trail(c,e,t){
 const dx=e.x-e.fromX,dy=e.y-e.fromY;
 c.translate(e.fromX,e.fromY-29);c.rotate(Math.atan2(dy,dx));
 const length=Math.hypot(dx,dy)+66;
 for(let k=0;k<3;k++){
   const x=length*((t+k*20)%60/60);
   px(c,'#6ccb5066',x-34,-2,36,5);px(c,white,x-25,0,27,1);
   for(let j=0;j<6;j++)for(const d of [-1,1])
     px(c,j<2?white:e.color,x-j,d*j,3,2);
 }
}
function potion(c,id,col,t){
 halo(c,col,31+sin(t*.09)*3,t*.031);
 for(let i=0;i<8;i++){
   const u=(t+i*17)%67/67;
   const d=i%2?1:-1,x=d*(17+12*sin(i+u*3)),y=-5-u*70;
   if(id==='tonic'){
     px(c,col,x-5,y-2,11,5);px(c,col,x-2,y-5,5,11);
     px(c,white,x-2,y,6,1);px(c,white,x,y-2,1,6);
   }else if(id==='antidote'){
     for(let n=0;n<5;n++)px(c,n===2?white:col,x+n*d,y-n,3,n<3?4:2);
   }else if(id==='iron'){
     const a=t*.04+i*PI/4,v=34*sin(a),w=-29+10*cos(a);
     px(c,'#56439cea',v-6,w-7,13,13);px(c,col,v-5,w-6,11,3);
     for(let j=0;j<6;j++)px(c,col,v-5+j,w+3+j,11-2*j,2);
     px(c,white,v-1,w-3,3,6);
   }else if(id==='haste'){
     px(c,col,x-22,y,25,2);px(c,white,x-8,y,13,1);
     for(let j=0;j<5;j++)px(c,col,x+4-j,y+j,3,2);
   }else if(id==='fury'){
     for(let j=0;j<6;j++)px(c,j<2?white:j<4?col:'#fa5039',x+sin(u*8+j)*2,y+j*2,2+j,3);
   }else if(id==='rescue'){
     const a=i>>1;
     for(let j=0;j<11;j++){
       const v=d*(13+j*3+a*3),z=-28-j*(3+sin(t*.09)) + a*9;
       px(c,col,v-3,z,7,7);px(c,white,v-3,z,6,3);
     }
   }else star(c,x,y,col,4+2*sin(i+t*.11));
 }
}
function draw(c,g,reduce){
 for(const e of g.itemEffects){
   const age=g.t-e.start,t=reduce?24:age;
   const x=e.follow?e.h.x:e.x,y=e.follow?e.h.y:e.y;
   c.save();c.globalAlpha=min(1,(e.duration-age)/36);
   if(e.id==='dart')trail(c,e,t);
   else{
     c.translate(round(x),round(y));
     if(e.follow)potion(c,e.id,e.color,t);
     else blast(c,e.id,e.color,t);
   }
   c.restore();
 }
 // Keep small orbiting markers for the remaining duration of stat buffs.
 if(g.locker)g.heroes.forEach((h,i)=>{
   if(!h.hp)return;
   for(const [j,id] of Object.keys(g.locker.kits[i].buffs).entries()){
     const a=j*2.09+(reduce?0:g.t*.055);
     star(c,h.x+cos(a)*22,h.y-36+sin(a)*14,MugenLocker.stock[id].color,4);
   }
 });
}
function single(c,e,t,reduce){
 const age=t-e.start;
 c.globalAlpha=min(1,(e.duration-age)/36);
 if(e.id==='dart')trail(c,{...e,fromX:-46,fromY:0,x:0,y:0},reduce?24:age);
 else if(e.follow)potion(c,e.id,e.color,reduce?24:age);
 else blast(c,e.id,e.color,reduce?24:age);
}
window.MugenItemFX={draw,single};
})();
