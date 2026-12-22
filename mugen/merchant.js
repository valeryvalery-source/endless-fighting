// Two resident shopkeepers. The back wall is cached at its native resolution.
// All moving pieces are composed on the same pixel grid as the inventory.
(()=>{
'use strict';
const {round,min,max,sin,abs,floor}=Math;
const ink='#1b1229',umber='#522233',wood='#793747',brass='#d47846',gold='#ffb748',sun='#ffe9a7',white='#fff8e5',
 teal='#59f8e2',jade='#2497a7',denim='#31445f',lilac='#9281e2',grape='#492f72';
const sets={};
function tools(c){
 const b=(x,y,w=1,h=1,col=white)=>{c.fillStyle=col;c.fillRect(round(x),round(y),w,h)};
 const pane=(x,y,w,h,col,border=ink)=>{
   b(x+1,y,w-2,h,border);b(x,y+1,w,h-2,border);b(x+1,y+1,w-2,h-2,col);
 };
 const oval=(x,y,a,h,col)=>{
   for(let i=-h;i<=h;i++){
     const q=round(a*Math.sqrt(1-i*i/h/h));
     b(x-q,y+i,q*2+1,1,col);
   }
 };
 const line=(x,y,u,v,col,n=1)=>{
   const d=max(abs(u-x),abs(v-y),1);
   for(let i=0;i<=d;i++)b(x+(u-x)*i/d,y+(v-y)*i/d,n,n,col);
 };
 const star=(x,y,r,col=white)=>{b(x-r,y,r*2+1,1,col);b(x,y-r,1,2*r+1,col);b(x,y)};
 const orb=(x,y,r,color)=>{
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+'87');g.addColorStop(1,color+'00');
   b(x-r,y-r,2*r,2*r,g);
 };
 return {b,pane,oval,line,star,orb};
}
function backdrop(magic){
 const a=document.createElement('canvas');a.width=160;a.height=126;
 const c=a.getContext('2d'),{b,pane,oval,line,orb}=tools(c);
 b(0,0,160,126,ink);
 const light=magic?teal:gold;
 for(let j=0;j<2;j++){
   c.save();if(j){c.translate(160,0);c.scale(-1,1)}
   for(let x=2;x<81;x+=9){
     b(x,0,8,108,magic?'#282043':'#492135');
     b(x,0,1,108,magic?'#3c2b66':'#743349');
   }
   for(let k=0;k<3;k++){
     const y=k*26+45;
     for(let z=0;z<6;z++){
       const x=4+9*z,h=6+(z*23+j*19+k*5)%8;
       if((k+j)%2){
         const hue=[gold,teal,lilac,'#f2706c'][(k+z)%4];
         pane(x+1,y-h,5,h,denim);pane(x,y-h+4,8,h-3,grape);
         b(x+1,y-4,6,4,hue);b(x+2,y-h,3,2,brass);b(x+2,y-6,1,4,'#fffbda');
       }else{
         pane(x,y-h,8,h,magic?grape:wood);
         b(x+2,y-h+2,4,2,brass);b(x+2,y-3,4,1,sun);
       }
     }
     pane(-1,y,55,6,magic?'#543c7a':'#8b4146');b(0,y+1,53,1,magic?lilac:brass);
     b(0,y+6,53,5,'#160f3377');
   }
   pane(0,0,7,108,magic?grape:wood);b(1,1,1,100,brass);
   // Scalloped canvas awning and an oil lamp on each side.
   for(let i=0;i<6;i++){
     const x=i*14-4,h=11+(5-i)*2;
     const color=magic?(i%2?'#352469':'#61459c'):(i%2?'#9f3242':'#f19e57');
     b(x,0,15,h,color);b(x+1,0,2,h,'#ffffda36');b(x+12,0,2,h,'#35112942');
     b(x+1,h,12,2,color);b(x+2,h+2,10,2,gold);b(x+1,h+4,12,2,ink);
     if(i!==5)b(x+7,h+5,1,3,brass);
   }
   const x=25,y=j?22:29;
   b(x,4,2,y,ink);b(x,6,1,y,brass);
   pane(x-5,y-1,12,4,wood);pane(x-7,y+2,16,15,brass);
   b(x-5,y+4,12,11,light);b(x-3,y+4,8,10,white);b(x-5,y+16,12,2,ink);
   for(let k=-4;k<7;k+=4)b(x+k,y+3,1,13,magic?jade:wood);
   b(x,y+18,2,3,gold);orb(x,y+9,23,light);
   for(let i=0;i<5;i++){
     line(45+6*i,0,49+6*i,5,brass);line(49+6*i,5,53+6*i,0,brass);
   }
   c.restore();
 }
 return a;
}
function trader(c,t,magic,mood='idle',age=0){
 c.save();c.imageSmoothingEnabled=false;
 c.drawImage(sets[magic]??=backdrop(magic),0,0);
 const {b,pane,oval,line,star,orb}=tools(c),shine=magic?teal:gold;
 const sale=mood==='sale'?sin(Math.PI*min(1,age/48)):0;
 const inspect=mood==='show'?sin(Math.PI*min(1,age/50)):0;
 const call=mood==='talk'?sin(Math.PI*min(1,age/72)):0;
 const roll=mood==='roll'?sin(Math.PI*min(1,age/45)):0;
 const bob=round(1.6*sin(t/20)-4*sale+1.6*inspect);
 const nod=round(2*sin(t/26)+3*inspect-5*sale);
 const blink=t%217<9||sale>.97;
 const gaze=inspect>.28?2:0;
 const coat=magic?grape:'#294963',trim=magic?'#9761cf':'#59889c';
 // A standing pilot behind the counter, or a floating owl in layered robes.
 c.save();c.translate(79,65+bob);
 oval(0,23,37,33,ink);oval(0,23,35,30,coat);
 for(const dir of [-1,1]){
   c.save();c.scale(dir,1);
   line(6,9,29,25,trim,6);line(5,6,29,23,ink,3);
   line(3,7,25,28,gold,2);
   if(magic)for(let i=0;i<4;i++)line(19+3*i,23,22+3*i,31,lilac);
   else{
     line(13,12,17,35,umber,6);line(14,12,18,36,brass,3);
     pane(14,21,8,7,wood);b(15,22,6,1,gold);
   }
   c.restore();
 }
 if(!magic){
   pane(-17,28,35,14,'#91413b');b(-16,29,33,2,brass);b(-5,30,10,2,sun);
 }else{
   oval(0,25,8,9,ink);oval(0,25,6,7,gold);oval(0,25,4,6,jade);
   b(-1,21,2,8,teal);star(-1,23,2);
 }
 c.save();c.translate(round(sin(t/27)+inspect*3+roll*2*sin(age/2)),nod);
 if(magic){
   // Broad star-cloak hood, beak, brass rim and a pair of feather tufts.
   oval(0,-11,29,28,ink);oval(0,-11,27,26,'#50347c');
   for(const d of [-1,1]){
     c.save();c.scale(d,1);
     for(let j=0;j<17;j++){
       const x=31-floor(j*1.2),y=j-41;
       b(x,y,5+floor(j*.58),3,ink);b(x+1,y+1,2+floor(j*.6),2,trim);b(x+2,y+1,1,1,sun);
     }
     line(6,-36,22,-24,lilac,3);line(2,-33,20,-21,gold,2);
     line(21,-20,25,8,brass,2);line(22,-16,23,3,sun);
     c.restore();
   }
   oval(0,-4,23,21,ink);oval(0,-4,21,18,'#282041');
   for(const d of [-1,1]){
     c.save();c.scale(d,1);
     oval(10,-5,10,11,'#7962a4');oval(10,-5,9,10,'#d1b0de');
     oval(10,-5,7,8,ink);
     if(!blink){
       oval(10+d*gaze,-5,4,5,teal);b(9+d*gaze,-9,2,8,ink);b(7,-9,2,2);
     }else b(5,-5,10,2,teal);
     line(2,-11,21,-19,ink,3);line(4,-13,19,-19,lilac,2);
     for(let i=0;i<4;i++)line(4+i*4,10-i,7+i*4,14-i*2,trim,2);
     b(24,5,2,10,gold);oval(25,15,3,4,ink);oval(25,15,2,3,teal);
     c.restore();
   }
   oval(0,-27,7,8,ink);oval(0,-27,6,7,brass);oval(0,-27,4,6,jade);
   star(0,-28,3);orb(0,-27,10,teal);
   for(let n=0;n<10;n++){
     const w=4-floor(n*.45);
     b(-w,0+n,2*w+1,1,n<4?gold:brass);
   }
 }else{
   // Flame-coloured fox with pale whiskers, ear notches and flight goggles.
   oval(0,-6,26,23,ink);oval(0,-6,24,22,'#cd5233');
   for(const d of [-1,1]){
     c.save();c.scale(d,1);
     for(let k=0;k<25;k++){
       const x=27-floor(k*.76);
       b(x,k-37,round(k*.78)+4,3,ink);if(k>2)b(x+2,k-37,floor(k*.74),2,k<8?wood:'#df5f31');
       if(k>9)b(x+5,k-36,max(1,floor(k*.62)-5),2,'#ffab80');
     }
     for(let k=0;k<14;k++){
       const w=28-abs(5-k);
       b(0,-7+k,w+2,2,ink);b(0,-7+k,w,1,'#f47636');
       b(2,2+k,round(24-k*1.08),1,sun);
     }
     oval(11,-3,7,7,'#ffaf5e');
     b(5,-9,10,2,umber);
     if(!blink){oval(10+d*gaze,-3,3,4,ink);b(9+d*gaze,-5,2,2)}
     else b(6,-3,10,2,ink);
     line(16,6,29,2,ink);line(14,8,26,8,ink);
     c.restore();
   }
   oval(0,8,12,8,'#fff0bd');oval(0,4,5,3,ink);b(-3,2,3);
   b(0,7,1,4,umber);b(-4,10,9,2,umber);
   if(mood!=='idle'&&age<72&&age%16<8){b(-4,11,9,4,ink);b(-2,13,6,2,'#ee6569')}
   // Copper pilot goggles on the brow.
   oval(0,-20,23,12,ink);oval(0,-20,21,10,'#803638');
   b(-22,-20,44,6,wood);b(-22,-20,44,2,ink);
   for(const x of [-10,10]){
     oval(x,-20,10,10,ink);oval(x,-20,8,8,brass);oval(x,-20,7,7,gold);
     oval(x,-20,6,6,denim);oval(x+1,-19,5,5,jade);b(x-3,-24,4,3,teal);b(x-4,-21,2,2);
   }
   b(-4,-20,9,3,gold);line(-11,16,7,19,'#bf2d40',5);line(4,21,10,27,'#ef4735',4);
 }
 c.restore();c.restore();
 // The dealer turns to the customer and holds up a sample.
 const hx=116+round(4*sin(t/30)+12*call*sin(age/3)),hy=84-round(8*inspect+20*call+13*sale+7*roll)+bob;
 line(97,89,hx-7,hy-3,ink,15);line(99,91,hx-6,hy-2,coat,11);line(104,91,hx-3,hy,trim,3);
 pane(hx-8,hy,17,13,magic?'#9182c3':'#c85138');
 for(let k=0;k<3;k++){pane(hx-6+5*k,hy-4,6,9,magic?'#fcad48':'#ffe3ae')}
 if(magic||inspect||call||roll||sale||mood==='bid'){
   const r=magic?7:6,cy=hy-15+sin(t/9)*2,crystal=magic?teal:gold;
   for(let i=-r;i<=r;i++){
     const w=round((r-abs(i))*.76);
     b(hx-w-1,cy+i,2*w+3,1,ink);b(hx-w,cy+i,2*w+1,1,crystal);
     b(hx,cy+i,w,1,magic?jade:brass);
   }
   orb(hx,cy,16,crystal);star(hx-2,cy-3,3);
 }
 // Counter top, second paw, cash register and gold till.
 b(0,97,160,29,ink);b(0,99,160,10,brass);b(0,100,160,3,'#ffa451');
 for(let i=0;i<10;i++)b(i*16,111,15,15,i%2?wood:umber);
 b(0,112,160,2,brass);b(0,117,160,1,wood);
 pane(50,90+bob,20,13,magic?lilac:'#df693c');
 for(let k=0;k<3;k++)pane(52+k*5,95+bob,6,8,magic?gold:'#ffeeab');
 pane(8,75,31,27,denim);pane(6,91,35,13,denim);pane(11,78,24,10,ink);
 for(let j=0;j<4;j++){
   const scale=12+4*j;
   b(scale,81,3,4,sale?gold:teal);b(scale+1,82,1,2,ink);
 }
 b(31,81,2,4,teal);
 for(let i=0;i<7;i++)b(10+i*4,94,3,3,i%3===0?'#f97c56':sun);
 pane(10,98+sale*5,28,5,wood);b(19,99+sale*5,10,2,gold);
 for(let j=0;j<3;j++)for(let k=0;k<2+j;k++)pane(124+j*10,98-k*3,12,5,gold,brass);
 if(sale){
   for(let i=0;i<12;i++){
     const u=age/48;
     const x=121-i*2-u*74,y=89-sale*(20+(i*17)%39);
     if(i%3)star(x,y,2,white);else{oval(x,y,3,5,brass);oval(x,y,2,4,gold);b(x,y-3,1,5)}
   }
 }
 for(let i=0;i<3;i++){
   const y=116+round(2*sin(t/9+i*2)),x=73+i*8;
   b(x,y,5,2,shine);b(x+1,y+2,3,2,shine);b(x+2,y+4,1,1,shine);
 }
 c.restore();
}
window.MugenMerchant={draw:trader};
})();
