// Rear camera for the three-lane sprint. Joint coordinates are native pixels
// relative to the soles. Air height and bank come from the collision simulation.
(()=>{
'use strict';
const {PI,sin,cos,min,max,round,abs}=Math;
const ink='#08091d',ice='#e5ffff',hot='#fe4058';
const ramp=s=>s.split(' ').map(h=>'#'+h);
const coal=ramp('0c1026 1c2340 3b4262 7387ae');
const steel=ramp('1c1d41 475781 89add6 d5faff');
const pearl=ramp('473d70 918dbb ccd6ef fffef6');
const ivory=ramp('543146 a6705e edc9a2 fffbe5');
const sky=ramp('0e2659 0a549f 0dbeef b1ffff');
const copper=ramp('45162a 9d351e f5691a ffee8a');
const honey=ramp('572338 b26024 fdb140 fff9a0');
const amethyst=ramp('3b2159 784bb2 d498f6 fce5ff');
const indigo=ramp('250c43 451469 8c38c9 ff7cd6');
const leaf=ramp('103546 0d666a 1bb196 7cf9ce');
const forest=ramp('102132 244456 497267 81bca4');
const cinnamon=ramp('361635 70332d b76436 ffad56');
const rose=ramp('612859 b4627a ffccc9 fff2d5');
const ruby=ramp('540e36 ac063e f92d55 ffaf7e');
const day=ramp('42132b a23134 f6753f ffe8ae');
const night=ramp('14173e 362f86 7662ea c1daff');

// Hair, jacket, ornament, pace in frames per stride, extra shoulder width.
const dress={
 pan:[coal,coal,'#4dfdff',21,1],yang:[coal,pearl,'#ff7ca1',20,-1],
 zoe:[indigo,indigo,'#ff51dc',21,-1],scarlett7:[copper,rose,'#61f6ff',23,-1],
 river:[honey,pearl,'#ffbd44',21,1],lee:[sky,pearl,'#44fff4',19,1],
 sample:[amethyst,pearl,'#c7a0ff',19,-1],nikolaos:[forest,coal,'#5affc1',25,3],
 jessie:[cinnamon,coal,'#53eaff',21,0],leo:[coal,coal,'#ffca58',24,1],
 tony:[coal,pearl,'#ff2759',23,0],seer:[copper,coal,'#ff7c21',22,0],
 leoni:[steel,forest,'#54f2ff',19,0],lily:[leaf,leaf,'#c8ff5c',20,-1],
 steve:[coal,coal,'#42e4ff',22,0],zenith:[cinnamon,cinnamon,'#ff3849',21,-1],
 fei:[coal,ivory,'#ffb435',22,1],james:[coal,coal,'#ffc646',26,4]
};

function draw(c,g,t=g.f){
 const id=g.hero;
 const [hair,jacket,trim,period,bulk]=dress[id]||dress.pan;
 const skin=window.Skins?.active(id);
 const coat=skin==='dawn'?day:skin==='dusk'?night:jacket;
 const light=skin==='dawn'?'#ffcd58':skin==='dusk'?'#59fcff':trim;
 const soles=id==='lee'||id==='yang'?pearl:id==='lily'?leaf:coal;
 const pan=id==='pan',yang=id==='yang',lily=id==='lily',james=id==='james';
 const bow=lily||id==='jessie';
 const glow=g.inv>0&&g.inv%9<4;
 const time=g.f,phase=2*PI*(g.duel?time:time+time*time/7800)/period;
 const wave=sin(phase),aisle=g.bank||0;
 const crouch=g.slide>0;
 const air=g.air>0?sin(PI*g.air/34):0;
 const lead=['river','nikolaos','lily','zenith','fei','tony','james'].includes(id)?1:-1;
 const landing=g.land?sin(PI*g.land/7):0;
 const bump=g.impact?sin(PI*(g.impact+.5)/14):0;
 const step=g.duel&&!g.duel.marching?0:(1-air)*wave;
 const hip=round(crouch?-6:-18+abs(step)*2+landing*4+bump*2);
 const sway=round((crouch?1.5:2.5)*aisle+step*1.2);
 const spine=sway+round(aisle*3.5-step*1.7+(crouch?3:bump*5)+air*lead);
 const chest=hip+(crouch?-5:-12)+round(landing+bump*3);
 const hx=spine+round(aisle*1.5+(crouch?1:0)),hy=chest-(crouch?6:8)+round(bump*2);
 const trail=round(2*sin(phase-.8)-aisle*6),width=6+bulk;
 const flare=t?sin(t*.27):0;
 c.save();c.translate(round(g.x),round(g.y)+13);
 if(glow)c.globalAlpha=.73;

 function box(x,y,w,h,col){
   c.fillStyle=col;c.fillRect(round(x),round(y),w,h);
 }
 function dot(x,y,col){box(x,y,1,1,col)}
 function cut(x,y,w,h,col){
   box(x+1,y,w-2,h,col);box(x,y+1,w,h-2,col);
 }
 function rod(x,y,u,v,col,n=1){
   const len=max(1,round(max(abs(u-x),abs(v-y)))),off=n>>1;
   c.fillStyle=col;
   for(let i=0;i<=len;i++)
     c.fillRect(round(x+i*(u-x)/len)-off,round(y+i*(v-y)/len)-off,n,n);
 }
 function limb(x,y,u,v,r,cloth){
   rod(x,y,u,v,ink,2*r+3);rod(x,y,u,v,cloth[0],2*r+1);
   rod(x-1,y-1,u-1,v-1,cloth[1],2*r-1);
   rod(x-1,y-r,u-1,v-r,cloth[2]);
   box(x-r,y-r,2,1,cloth[3]);
 }
 function orb(x,y,col){
   cut(x-3,y-3,7,7,ink);cut(x-2,y-2,5,5,col);box(x-1,y-1,2,2,ice);
   if(flare>.45){box(x-4,y,9,1,ice);box(x,y-4,1,9,ice)}
 }
 function tuft(x,y,u,v,n,p){
   rod(x,y,u,v,ink,n+2);rod(x,y,u,v,p[1],n);
   rod(x-1,y-1,u-1,v-1,p[2],max(1,n-2));dot(u-1,v-1,p[3]);
 }
 // The foot coming towards the camera shows the tread. On the other
 // half-cycle it plants and the opposite heel lifts, with a tucked knee in air.
 for(const d of [-1,1]){
   const reach=d*step;
   const back=max(0,reach);
   const raised=(d===lead?.86:.28)*air;
   const kx=round(sway+d*(4+abs(step)+raised*7)+aisle);
   const ky=hip+round(crouch?1:7-back*4-raised*9+min(0,reach)*4);
   const x=round(d*(crouch?(d<0?12:5):5+back*2+raised*4)-aisle*3);
   const y=crouch?-3:round(-3-back*9+min(0,reach)*4-raised*13-bump*3);
   limb(sway+d*3,hip,kx,ky,2,coal);
   limb(kx,ky,x,y,2,soles);
   rod(kx+d*3,ky,x+d*3,y,soles[2]);
   cut(x-4,y-3,8,6,ink);box(x-3,y-2,6,4,soles[1]);
   if(back>.32||raised>.36||crouch){
     box(x-3,y-3,6,5,ink);box(x-2,y-2,4,1,steel[2]);box(x-2,y,4,1,steel[1]);
   }else box(x-3,y-2,6,2,soles[2]);
   box(x-3,y+2,6,1,light);
   if(back<.1&&air===0&&t&&time%4===0)box(x-2,1,4,1,ice);
 }
 // Jackets are built around the shoulder and hip lines, leaving the legs
 // independent. Cloth, hair and accessories lag behind lane changes.
 const low=hip+2;
 for(let y=chest;y<=low;y++){
   const s=(y-chest)/(low-chest),x=round(spine+(sway-spine)*s);
   const r=round(width*(1-s)+4*s)+(s<.25?1:0);
   box(x-r-1,y,2*r+3,1,ink);box(x-r,y,r*2+1,1,coat[0]);
   box(x-r,y,r+2,1,coat[1]);box(x-r,y,2,1,coat[2]);
   if(s<.42)box(x-r,y,r*2,1,coat[2]);
   if(s<.24)box(x-r,y,2*r+1,1,coat[3]);
 }
 box(sway-5,hip-1,11,3,ink);box(sway-3,hip,6,1,steel[1]);dot(sway+3,hip,light);
 function tails(p,length,edge){
   const end=crouch?-3:min(-5,hip+length-round(air*4+landing*5));
   for(const d of [-1,1]){
     const start=crouch?chest+3:hip-4;
     for(let y=start;y<=end;y++){
       const q=(y-start)/max(1,end-start),x=round(sway+trail*q+d*(3+q*3));
       const n=round(3+q*1.6);
       box(x-n-1,y,2*n+3,1,ink);
       box(x-n,y,2*n+1,1,p[0]);box(x-n,y,n+2,1,p[1]);box(x-n,y,2,1,p[2]);
       if(y===end-1)box(x-n,y,2*n+1,1,edge);
     }
   }
 }
 if(['sample','tony','fei','lee','zoe','jessie'].includes(id))tails(coat,id==='zoe'?11:7,light);
 if(yang||id==='scarlett7'){
   tails(coat,yang?7:12,pearl[3]);
   if(yang)for(const d of [-1,1]){
     cut(sway+(d<0?-6:0),hip-3,6,5,pearl[3]);
     box(sway-1,hip-2,3,3,ruby[2]);
     rod(sway,hip,d*5+trail,hip+4,pearl[3],2);
   }
 }
 // Opposed arm and leg swings. Near-side hand comes back into view, the
 // far-side hand rises past the shoulder. On a slide one hand skims the deck.
 for(const d of [-1,1]){
   const ahead=d*step;
   const x=spine+d*(width+1);
   const y=chest+round(1+ahead*2-aisle*d*2);
   // Some runners pull their leading arm up, others guard the bow on their
   // back or spread both arms. The opposite knee rises to counterbalance.
   const fist=james||id==='lee'||id==='river';
   const drive=fist||pan||id==='fei'||id==='zenith';
   const lift=drive?(d===lead?0:11):bow?(d===1?9:2):5;
   const span=drive?1:bow&&d===1?-3:id==='zoe'||id==='scarlett7'?6:4;
   const ex=x+round(d*(3+air*span+bump*2+(crouch?2:0)));
   const ey=y+round(crouch?3:5-ahead*5-air*lift-bump*7);
   let px=crouch?spine+d*(d<0?18:10):ex+round(d*(air*(span+1)+ahead*2+bump*3));
   let py=crouch?(d<0?-3:-9):ey+round(1-ahead*6-air*(lift-2)+bump*2);
   if(g.duel&&!crouch){
     const h=g.duel,a=h.action;
     const cut=a?min(1,a.time/max(1,a.start)):0;
     const pull=h.charging?1:sin(PI*cut);
     const force=sin(PI/2*cut)*(a?min(1,(a.length-a.time)/8):1);
     if(h.guard){px=x+4*d;py=y-7}
     else if(d>0){
       px=x+6+round(4*pull-9*force);py=y+round(9-16*pull-9*force);
       if(h.primary||h.system==='gun'&&!h.knife&&!h.rulerMode){px=x+5;py=y+1-round(3*force)}
     }else if(a||h.charging){px=x-6;py=y-round(6*force)}
     if(d===1&&g.weapon)g.weapon(c,px,py,h);
   }
   const cuff=id==='tony'?ruby:bow?steel:coal;
   limb(x,y,ex,ey,2+Number(bulk>2),coat);limb(ex,ey,px,py,james?4:2,cuff);
   rod(x+3*d,y-2,ex+3*d,ey,coat[3]);
   rod(ex+3*d,ey,px+3*d,py,steel[2]);
   const r=james?5:id==='river'||id==='lee'?4:3;
   cut(px-r-1,py-r-1,2*r+3,2*r+3,ink);
   cut(px-r,py-r,2*r+1,2*r+1,cuff[1]);box(px-r+1,py-r,r+1,2,cuff[2]);
   box(px-r+1,py+r-1,2*r-1,1,light);
   box(px+(r+1)*d,py-r+1,1,r+1,steel[2]);
   if(id==='lee')orb(px,py,light);
   if(id==='river')cut(px-2,py-3,5,5,cinnamon[2]);
   if(id==='leo'||pan||james||id==='lee'){
     cut(x-4,y-3,9,5,ink);cut(x-3,y-3,7,4,honey[2]);box(x-2,y-3,5,1,honey[3]);
     for(let i=-2;i<=2;i+=2)box(x+i,y+1,1,2,honey[1]);
   }
   if(crouch&&d<0&&t){
     for(let i=0;i<4;i++){
       const a=(t+i*4)%13;
       box(px-round(a*(.48+i*.25)),py+round(a*(.28+i*.15)),2,2,i%2?ice:honey[2]);
     }
   }
 }
 const x=spine,y=chest;
 const end=crouch?-3:hip+5;
 switch(id){
 case 'pan':
   rod(x-9,y-4,sway+7,end,ink,5);rod(x-9,y-4,sway+7,end,steel[1],3);
   rod(x-8,y-3,sway+5,end-2,light);rod(x-6,y+2,x-3,y-2,honey[2],2);
   box(x+2,y+4,4,2,ruby[2]);break;
 case 'yang':
   for(const d of [-1,1]){
     const u=sway+d*10;
     rod(x,y+6,u,end,ink,4);rod(x,y+6,u,end,steel[2],2);rod(x,y+5,u,end-1,ice);
     cut(x+3*d-3,y-1,6,6,ink);box(x+3*d-1,y+1,2,2,pearl[1]);
   }
   break;
 case 'zoe':
 case 'scarlett7':
 case 'seer':{
   const a=flare*2;
   orb(x+13+round(a),hy-3+round(2*flare),light);
   for(let i=0;i<3;i++)dot(x+9+i*3,hy+3+round(4*sin(i+t*.12)),light);
   if(id==='seer')box(x-5,y+6,11,2,honey[2]);
   break;
 }
 case 'lee':
 case 'river':
   box(x-4,y+4,9,3,coal[0]);
   for(let i=0;i<3;i++)box(x-3+3*i,y+5,2,1,light);
   break;
 case 'sample':
   rod(x+8,y-5,sway-8,end,ink,4);rod(x+8,y-5,sway-8,end,steel[2],2);
   for(let i=0;i<6;i++)dot(x+7-i*2,y-4+3*i,ice);
   break;
 case 'nikolaos':
   cut(x-8,y-1,17,14,ink);cut(x-7,y,15,11,forest[1]);
   box(x-7,y+1,2,8,leaf[2]);box(x+6,y+1,2,8,leaf[2]);box(x-4,y,9,1,steel[2]);
   box(x-3,y+5,7,2,light);box(x-1,y+3,3,6,ice);break;
 case 'jessie':
 case 'lily':{
   const color=lily?copper:sky;
   for(const d of [-1,1]){
     const u=d<0?x-7:sway+8,v=d<0?y-7:end;
     rod(u,v,x+6,y+1,ink,5);rod(u,v,x+6,y+1,color[2],3);
     rod(u,v,x+6,y+1,color[3]);
   }
   rod(x-7,y-7,sway+8,end,light);
   for(let i=0;i<3;i++){
     const u=x-9+i*3,v=y-4+i%2*2;
     rod(u,v,x-4,y+5,coal[0],2);box(u-1,v,3,4,light);dot(u,v,ice);
   }
   if(lily)for(const d of [-1,1])tuft(sway,hip,sway+trail+d*8,end+3,3,leaf);
   break;
 }
 case 'leo':
   const length=crouch?8:20-round(air*5);
   for(let v=0;v<length;v++){
     const n=5+round(v*.24),u=x+round(trail*v/16);
     box(u-n-1,y+v,n*2+3,1,ink);box(u-n,y+v,2*n+1,1,coal[1]);
     box(u-n,y+v,n,1,coal[2]);dot(u-n,y+v,honey[3]);dot(u+n,y+v,honey[2]);
     if(v===length-1)box(u-n,y+v,n*2+1,1,light);
   }
   for(const d of [-1,1]){rod(x+d*4,y+4,x,y+7,honey[2],2);dot(x+4*d,y+6,light)}
   break;
 case 'tony':
   rod(x,y+3,sway,hip,steel[1]);
   for(const d of [-1,1])box(x+d*5-1,y+4,2,4,light);
   break;
 case 'leoni':
   rod(x-7,y+6,x-9,y-9,ink,2);box(x-10,y-10,3,2,light);
   for(const d of [-1,1])rod(x-4*d,y+1,sway+4*d,end,steel[1],2);
   break;
 case 'steve':
   for(const d of [-1,1]){
     rod(x+5*d,y+3,x,y+8,light,2);dot(x+d*4,y+3,ice);
   }
   box(x-4,y+8,2,2,ruby[2]);break;
 case 'zenith':
   rod(x+10,y-9,sway-9,end,ink,5);rod(x+10,y-9,sway-9,end,cinnamon[1],3);
   rod(x+10,y-9,sway-9,end,cinnamon[2]);rod(sway-5,end-5,sway-9,end,honey[2],3);
   break;
 case 'fei':
   rod(x-9,y-6,sway+7,end,ink,6);rod(x-9,y-6,sway+7,end,coal[2],3);
   rod(x-9,y-6,x-5,y+1,cinnamon[2],3);rod(x-4,y+3,x+1,y+8,steel[3]);
   orb(x+4,y+2,light);break;
 case 'james':
   for(const d of [-1,1])rod(x+d*7,y+1,x,y+7,cinnamon[2],3);
   box(x-3,y+5,7,2,light);box(x-1,y+3,3,7,light);box(x-1,y+5,2,2,ice);break;
 }
 // Distinct crowns and hair silhouettes are readable even on a narrow phone.
 const u=hx,v=hy;
 const tall=id==='tony'?4:0;
 const hwidth=james?7:6;
 cut(u-hwidth-1,v-6-tall,2*hwidth+3,14+tall,ink);
 cut(u-hwidth,v-5-tall,2*hwidth+1,12+tall,hair[0]);
 cut(u-hwidth,v-5-tall,hwidth*2,9+tall,hair[1]);
 cut(u-hwidth+1,v-5-tall,hwidth+2,6,hair[2]);
 box(u-4,v-6-tall,9,1,hair[3]);
 box(u-hwidth+2,v-5-tall,6,1,hair[3]);box(u+hwidth-2,v-3,2,4,hair[2]);
 for(let i=0;i<4;i++)box(u-5+3*i,v+2-(i%2),2,3+i%3,hair[1]);
 if(pan){
   for(const d of [-1,1]){
     tuft(u+4*d,v-1,u+6*d,v-10,3,coal);rod(u+5*d,v-4,u+6*d,v-8,light);
   }
   box(u-5,v+3,11,2,ruby[2]);
 }else if(yang){
   for(const d of [-1,1]){
     cut(u+d*7-4,v-4,9,9,ink);cut(u+d*7-3,v-3,7,7,coal[2]);
     cut(u+d*7-2,v-2,5,5,coal[0]);dot(u+d*8,v,ruby[1]);
   }
   for(let i=-2;i<=2;i++)cut(u+3*i-2,v-8+abs(i),5,5,pearl[3]);
   box(u-2,v-7,4,2,ruby[2]);
 }else if(id==='seer'||lily){
   for(const d of [-1,1]){
     rod(u+d*4,v-4,u+d*7,v-11,ruby[1],2);
     if(lily)rod(u+d*7,v-11,u+d*6,v-13,ruby[2],2);
     else{
       box(u+d*7-1,v-13,3,5,honey[2]);box(u+d*7,v-13-round(flare),1,4,ice);
     }
     tuft(u+d*5,v+2,u+d*10,v-2,2,lily?ruby:copper);
   }
   if(lily)rod(u,v-5,u-2,v-13,ruby[2],2);
   else box(u-6,v,13,3,sky[1]);
 }else if(id==='steve'||id==='nikolaos'){
   cut(u-7,v-5,15,7,ink);cut(u-6,v-5,13,5,hair[1]);
   box(u-4,v-5,8,1,hair[3]);box(u-8,v,17,2,ink);
   box(u-2,v,5,2,hair[2]);dot(u-1,v,ice);
   if(id==='steve')box(u-7,v+5,15,2,light);
 }else if(id==='tony'||james||id==='river'){
   box(u-hwidth-1,v,2*hwidth+3,2,ink);
   for(const d of [-1,1])box(u+d*(hwidth+1)-1,v-1,3,4,honey[2]);
   if(james)box(u-hwidth,v+1,hwidth*2+1,1,ruby[2]);
 }else if(id==='jessie'){
   cut(u-3,v-10,8,8,ink);cut(u-2,v-9,6,6,hair[2]);box(u-3,v-4,8,1,light);
 }else if(id==='lee'||id==='fei'){
   for(let i=0;i<3;i++)tuft(u-4+i*3,v-2,u-2+i*3,v-6-i%2,1,hair);
   if(id==='fei'){
     box(u-7,v+4,15,3,sky[1]);tuft(u-6,v+5,u-11+trail,v+10,2,sky);
   }
 }
 if(['zoe','scarlett7','sample','lily','zenith'].includes(id)){
   const len=id==='scarlett7'?19:id==='zoe'?16:13;
   const bottom=min(crouch?-3:-6,v+len+round(air*3+2*wave));
   const side=lily?-7:id==='zenith'?2:-4;
   for(let k=0;k<3;k++){
     const tail=u+side+trail+(k-1)*4;
     tuft(u+k*3-3,v+2,tail,bottom-abs(k-1)*3,3,hair);
   }
   if(id==='zenith')for(const d of [-1,1]){
     cut(u+2*d-7,v-5,6,5,ruby[1]);box(u+2*d-6,v-5,3,3,ruby[2]);
   }
 }
 if(id==='leoni')box(u-6,v-1,13,2,coal[0]);
 if(g.impact)for(const d of [-1,1]){
   const a=u+d*(11+round(bump*4));
   rod(a,v-4,a+d*3,v-8,hot,2);box(a-1,v-4,2,2,ice);
 }
 c.restore();
}
window.MugenStride=draw;
})();
