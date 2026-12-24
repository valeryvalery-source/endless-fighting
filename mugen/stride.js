// Rear rigs for the sprint and the shoulder camera. Joint coordinates are
// native pixels relative to the soles, with the action clock driving contact.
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
 const p=g.pose,h=g.duel,tuck=p?.tuck||0;
 const step=g.duel&&!g.duel.marching?0:(1-air)*wave;
 // Compress over the trailing leg, plant the lead foot, and let the
 // shoulders carry the weapon past contact while the hips brake first.
 const wind=p?.wind??p?.pull??0,follow=p?.follow||0,contact=p?.hitWeight||0;
 const drive=p?.drive||0,cast=p?.power||0,kick=p?.kickback||0;
 const hand=p?.hand??(p?.reverse?-1:1);
 const large=p?.smash||p?.mass,aim=p?.gun||p?.bow;
 // Keep the pelvis over both feet for a flurry. Only the final beat
 // commits to a full lunge, even if the weapon changes direction rapidly.
 const flurry=p?.special&&!p.smash?cast:0;
 const lean=p?p.twist*(1-.48*flurry):0,breath=p?p.breathing:0;
 const plant=aim?p.brace:max(drive,.8*follow);
 const turn=aim?p.brace*.48-kick*.33:hand*(drive+.45*follow-wind)*(1-.56*flurry);
 const shift=aim?1.8*p.brace-2.5*kick:(large?2.7:2)*turn+cast*drive;
 const sink=aim?1.5*p.brace+kick:(large?2.3:1.25)*plant+contact+cast;
 const hip=round(crouch?-6:-18+abs(step)*2+(p?p.drop*.46+tuck*13+sink:landing*4+bump*2));
 const sway=round((crouch?1.5:2.5)*aisle+step*1.2+lean*.55+shift);
 const spine=sway+round(aisle*3.5-step*1.7+(crouch?3:p?lean*.53+turn*1.8:bump*5)+air*lead);
 const chest=hip+(crouch?-5:-12)+round(p?p.drop*.35+breath*.62+tuck*4+contact-wind:landing+bump*3);
 const hx=spine+round(aisle*1.5+(crouch?1:0)+(p?1+p.impact*3+p.rush*2-turn:0)),hy=chest-(crouch?6:8)+round(p?p.block+p.impact*2+contact-wind:bump*2);
 const trail=round(2*sin(phase-.8)-aisle*6+(p?breath*1.7-lean*1.22-turn*2.3+hand*follow*4:0)),width=6+bulk;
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
   // In the arena a planted toe stays on the floor through windup and
   // recoil. The rear knee collapses first, then extends into the lunge.
   if(p&&!crouch){
     const front=d===hand,lift=max(0,reach),toe=d>0?0:-3;
     const stance=7+max(0,bulk*.6)+p.block*2+(p.fist?1:0);
     const stepOut=flurry*2+(front&&!aim?plant*(large?6:4)*(1-flurry):0);
     const heelLift=aim?0:(front?wind*(large?3:2):plant*1.5)*(1-flurry);
     const x=round(d*(stance+stepOut+lift*3+p.rush*2-tuck*3)-lift*aisle*6);
     const y=round(-3+toe-lift*(p.rush?9:6)-heelLift+p.impact*(d<0?2:-2));
     const bend=p.drop*.48+(front?plant:wind)*(large?5:3)+cast*1.5;
     const kx=round(.38*(sway+d*3)+.62*x+d*(1+lift*2+bend*.64)+aisle);
     const ky=round((hip+y)/2-bend*.55-lift*3);
     const pants=id==='lee'||id==='yang'?pearl:id==='tony'?steel:id==='lily'?leaf:coal;
     limb(sway+d*3,hip,kx,ky,2,pants);
     rod(sway+d*4,hip+1,kx+2*d,ky,pants[2]);
     limb(kx,ky,x,y,2,soles);
     rod(kx+2*d,ky,x+2*d,y,soles[2]);
     cut(kx-3,ky-2,7,5,ink);cut(kx-2,ky-2,5,4,soles[1]);
     box(kx-2,ky-2,4,1,soles[3]);dot(kx+d*2,ky,light);
     const heel=x+(d>0?1:-1);
     cut(heel-4,y-3,9,7,ink);cut(heel-3,y-2,7,4,soles[1]);
     box(heel-2,y-2,4,1,soles[2]);box(heel-3,y+1,7,1,soles[0]);
     if(lift>.34||heelLift>1.3){
       cut(heel-3,y-2,7,6,ink);
       for(let i=0;i<3;i++)box(heel-2,y-2+i*2,5,1,i?steel[1]:steel[2]);
     }else{
       box(heel-3,y+2,7,1,soles[2]);box(heel+d-2,y+2,4,1,light);
       if((p.rush||front&&contact>.25)&&t)for(let i=0;i<3;i++){
         const u=(i*3+t)%9;
         box(heel+d*(5+u),y+2-round(sin(u*.36)*i*(large?3:2)),2,1,i?p.color:ice);
       }
     }
     continue;
   }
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
 const shoulders=width-round(abs(turn)*1.35),tilt=round(turn*(large?3:2));
 for(let y=chest;y<=low;y++){
   const s=(y-chest)/(low-chest),x=round(spine+(sway-spine)*s-turn*3*s*(1-s));
   const r=round(shoulders*(1-s)+4*s)+(s<.25?1:0);
   box(x-r-1,y,2*r+3,1,ink);box(x-r,y,r*2+1,1,coat[0]);
   box(x-r,y,r+2,1,coat[1]);box(x-r,y,2,1,coat[2]);
   if(s<.42)box(x-r,y,r*2,1,coat[2]);
   if(s<.24)box(x-r,y,2*r+1,1,coat[3]);
   if(contact>.42&&s<.6)box(x+hand*r,y,1,1,contact>.76?ice:p.color);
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
   const x=spine+d*(shoulders+1);
   const y=chest+round(1+ahead*2-aisle*d*2+d*tilt);
   // Some runners pull their leading arm up, others guard the bow on their
   // back or spread both arms. The opposite knee rises to counterbalance.
   const fist=james||id==='lee'||id==='river';
   const drive=fist||pan||id==='fei'||id==='zenith';
   const lift=drive?(d===lead?0:11):bow?(d===1?9:2):5;
   const span=drive?1:bow&&d===1?-3:id==='zoe'||id==='scarlett7'?6:4;
   let ex=x+round(d*(3+air*span+bump*2+(crouch?2:0)));
   let ey=y+round(crouch?3:5-ahead*5-air*lift-bump*7);
   let px=crouch?spine+d*(d<0?18:10):ex+round(d*(air*(span+1)+ahead*2+bump*3));
   let py=crouch?(d<0?-3:-9):ey+round(1-ahead*6-air*(lift-2)+bump*2);
   if(p&&crouch){
     if(tuck){
       ex=spine+9*d;ey=chest+3;px=spine+6*d;py=chest-2;
     }else if(d>0){
       // A quickstep leaves the knife extended alongside the lead hand.
       rod(px,py,px+15,py-4,ink,5);rod(px,py,px+15,py-4,p.color,3);
       rod(px+2,py,px+15,py-4,ice);
     }
   }
   if(p&&!crouch){
     const {drive,block,impact,brace,rush,reload}=p;
     // The armed hand stays on its own side even for a return cut. Transfer
     // the motion to the opposite shoulder and free hand to counterbalance it.
     const active=d===(p.front?-1:1)||h.twinStaff&&p.side;
     const bounce=round(p.breathing*.7);
     let reach,lift;
     if(p.gun){
       reach=active?6+4*brace-2.4*kick:4-3*brace+5*reload;
       lift=active?4-8*brace-3*kick+6*reload:4-8*brace+2*kick+3*reload;
     }else if(p.bow){
       reach=active?6+5*brace+drive:3+3*wind+6*drive;
       lift=active?4-5*brace-4*drive+2*follow:3-9*brace+6*drive+5*follow;
     }else if(p.fist){
       reach=active?5+4*wind+4*drive-3*follow:4+6*drive-2*wind;
       lift=active?-2+10*wind-8*drive+7*follow:-4-3*wind+8*drive;
     }else if(p.orb){
       reach=active?7-3*wind+4*drive:5-2*wind+6*drive;
       lift=active?4-10*wind-9*drive+5*follow-3*cast:4-9*wind-2*drive-6*cast;
     }else if(active){
       reach=6+(large?1:4)*wind+7*drive-4*follow;
       lift=7-(large?19:14)*wind-8*drive+6*follow;
       if(p.reverse&&!p.mass)lift=6+3*wind-13*drive-2*follow;
       if(p.tool==='axe')lift=6-18*wind-4*drive+3*follow;
       if(p.tool==='knife'&&p.heavy)lift=5+wind-10*drive+5*follow;
     }else{
       reach=4-2*wind+6*drive+2*cast;
       lift=3-(large?12:8)*wind+5*drive-4*follow;
     }
     if(p.spin!=null){
       const arc=sin(p.spin);
       reach=active?11-5*abs(arc):5+3*abs(arc);
       lift=active?-3+6*arc-2*kick:4-5*arc;
     }
     if(h.variant==='spiralUpper'&&h.action.time>=15&&h.action.time<24){
       const tilt=(h.action.time-15)/9;
       reach=7-16*tilt;lift=-9-5*sin(tilt*Math.PI);
     }else if(h.variant==='gravityUpper'||h.variant==='spiralUpper'){
       reach=active?7+4*drive:4;lift=active?10*wind-16*drive:2;
     }else if(h.variant==='gloveJab'){
       reach=active?5+10*drive:5;lift=active?1-4*drive:-3;
     }else if(h.variant==='diveCannon'){
       reach=active?6+5*drive:3;lift=active?5+8*drive-9*wind:2-7*drive;
     }else if(p.side&&!p.special&&(h.variant==='catchBar'||h.barbell)){
       reach=7;lift=-12;
     }
     const loose=1-max(drive,wind,brace,follow);
     lift+=loose*(bounce-ahead*4);reach+=loose*ahead*2;
     if(block){reach=3;lift=-5}
     if(impact){reach+=impact*5;lift-=impact*6}
     if(rush){reach=active?7:5;lift=active?5:-4}
     // Allow enough clearance for the entire axe head, not just its haft.
     if(active&&p.tool==='axe')lift=min(lift,-17-y);
     // Bend the elbow using the projected hand span. At full extension the
     // arm straightens, then folds again when absorbing recoil or recovering.
     const span=Math.hypot(reach,lift),limit=15+Number(bulk>2);
     const scale=limit/max(limit,span);
     reach*=scale;lift*=scale;
     const bend=Math.sqrt(max(0,limit*limit-min(limit,span)**2))*.5;
     px=round(x+d*reach);py=round(y+lift);
     ex=round(x+d*(reach*.5+bend*(.48-.041*lift)+kick*.9));
     ey=round(y+lift*.5+bend*(.46+.033*reach)+kick*.9);
     if(!tuck&&active)g.weapon(px,py,h,p,{rod,box,cut,dot},d);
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
   if(p&&!crouch&&contact>.25){
     const edge=contact>.68?ice:p.color;
     rod(x+d*2,y-3,ex+d*2,ey-3,edge);
     rod(px-2,py-r,px+2,py-r,edge);
     if(d>0)rod(px+r,py-r+1,px+r,py+1,p.color);
   }
   if(crouch&&!tuck&&d<0&&t){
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
   if(h?.rulerMode)break;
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
   if(p?.side)break;
   rod(x+10,y-9,sway-9,end,ink,5);rod(x+10,y-9,sway-9,end,cinnamon[1],3);
   rod(x+10,y-9,sway-9,end,cinnamon[2]);rod(sway-5,end-5,sway-9,end,honey[2],3);
   break;
 case 'fei':
   if(p?.front){
     for(const d of [-1,1])rod(x+d*6,y,sway+d*4,hip,coal[0],3);
     box(x-3,y,7,8,coal[1]);box(x,y+1,1,7,steel[1]);
     box(x-1,y,3,3,light);break;
   }
   rod(x-9,y-6,sway+7,end,ink,6);rod(x-9,y-6,sway+7,end,coal[2],3);
   rod(x-9,y-6,x-5,y+1,cinnamon[2],3);rod(x-4,y+3,x+1,y+8,steel[3]);
   orb(x+4,y+2,light);break;
 case 'james':
   for(const d of [-1,1])rod(x+d*7,y+1,x,y+7,cinnamon[2],3);
   box(x-3,y+5,7,2,light);box(x-1,y+3,3,7,light);box(x-1,y+5,2,2,ice);break;
 }
 // Shoulder-camera close-ups expose the seams, illuminated insignia and
 // loose kit on each uniform. Keep these off the smaller sprint sprites.
 if(p&&!crouch){
   const ox=x,oy=y+4;
   function wing(d,n,col){
     for(let i=0;i<n;i++){
       const a=x+d*(3+i),b=oy+round((n-i)*.5);
       box(a,b,1,2,col);dot(a,b+2,ink);
     }
   }
   function star(x,y,c){
     box(x-3,y,7,1,c);box(x,y-3,1,7,c);
     for(const d of [-1,1]){dot(x+d,y+1,c);dot(x+d,y-1,c)}
     dot(x,y,ice);
   }
   function canister(x,y,p){
     cut(x-2,y-1,5,8,ink);box(x-1,y,3,5,p[1]);box(x-1,y,1,4,p[2]);
     box(x-1,y+1,3,2,p[3]);dot(x,y+5,light);
   }
   switch(id){
   case 'pan':
     for(const d of [-1,1]){
       rod(ox+d*9,y-3,ox+d*10,y+1,honey[2],2);
       box(ox+d*8-1,y-3,4,1,honey[3]);dot(ox+d*9,y,honey[1]);
     }
     rod(x-5,y+6,sway-3,hip-2,steel[1],2);
     box(x+2,oy,4,1,ruby[2]);box(x+3,oy-1,2,3,ruby[2]);
     rod(x-6,y,sway+4,end-1,ice);dot(x-7,y-2,copper[3]);break;
   case 'zoe':
     for(const d of [-1,1])wing(d,5,amethyst[2]);
     star(sway+2,hip-1,light);rod(sway+3,hip+1,sway+trail+6,end+2,amethyst[2]);break;
   case 'river':
     for(const d of [-1,1]){
       rod(x+5*d,oy,x+2*d,hip-1,cinnamon[1],2);dot(x+4*d,oy+1,honey[3]);
     }
     box(x-2,oy,5,3,coal[0]);box(x-1,oy,3,1,honey[2]);dot(x,oy+1,honey[3]);break;
   case 'lee':
     for(const d of [-1,1])wing(d,4,sky[1]);
     box(x-2,oy-1,5,5,sky[0]);star(x,oy+1,light);
     rod(x-4,hip,sway+trail-8,end+1,sky[1],2);break;
   case 'james':
     for(const d of [-1,1]){
       cut(x+8*d-3,y-2,7,6,cinnamon[2]);box(x+8*d-2,y-2,5,1,honey[2]);
       box(x+8*d-1,y,3,1,cinnamon[1]);
       rod(x+6*d,oy+1,sway+d*5,hip-1,cinnamon[1],2);
     }
     star(x,oy+2,honey[2]);break;
   case 'sample':
     for(const d of [-1,1])canister(sway+d*5,hip-2,d>0?amethyst:sky);
     if(!h.rulerMode)for(let j=0;j<=4;j++)box(x+7-j*3,y-3+j*4,2,1,ice);break;
   case 'jessie':
   case 'lily':
     for(let i=0;i<3;i++){
       const u=x-10+i*3,v=y-6+i%2*2;
       rod(u,v,x-4,oy+3,ink,2);rod(u,v,x-4,oy+3,steel[2]);
       box(u-1,v-1,3,4,lily?ruby[2]:sky[2]);box(u,v-2,1,4,ice);
     }
     break;
   case 'nikolaos':
     for(const d of [-1,1]){
       canister(x+8*d,oy-2,forest);
       rod(x+7*d,oy+6,sway+d*4,hip+2,steel[1],2);
       dot(x+6*d,y+1,ice);
     }
     box(x-4,oy,8,3,forest[0]);box(x-3,oy+1,7,1,leaf[3]);
     box(x-2,hip-3,5,1,forest[0]);box(x-2,hip-1,5,1,forest[0]);break;
   case 'scarlett7':
     for(const d of [-1,1])wing(d,4,rose[0]);
     star(sway+3,hip,ice);rod(sway-2,hip+2,sway-5+trail,end+4,rose[3],2);break;
   case 'yang':
     for(const d of [-1,1]){
       rod(x+d*5,oy-2,sway+d*2,hip-2,pearl[3],2);
       box(x+6*d-1,y+1,3,2,pearl[2]);dot(x+7*d,y+2,ice);
       rod(sway,hip,sway+d*4,hip-2,ruby[1],2);
     }
     dot(sway,hip-1,rose[3]);break;
   case 'leo':
     for(let i=4;i<20;i++){
       const u=x+round(trail*i/16);
       dot(u+round(i*.22),y+i,coal[0]);dot(u-2-round(i*.22),y+i,steel[1]);
     }
     for(const d of [-1,1])wing(d,4,honey[2]);
     star(x,oy+3,honey[2]);break;
   case 'tony':
     for(let i=-3;i<=3;i++)box(x+i,oy+2,1,abs(i)%2+1,ruby[2]);
     canister(sway-4,hip-3,ruby);canister(sway+4,hip-3,leaf);break;
   case 'seer':
     for(const d of [-1,1])wing(d,4,copper[2]);
     cut(x-3,oy,7,6,sky[0]);star(x,oy+2,light);break;
   case 'leoni':
     for(const d of [-1,1]){wing(d,5,forest[2]);canister(sway+d*5,hip-3,forest)}
     star(x,oy+3,honey[2]);break;
   case 'fei':
     for(const d of [-1,1]){
       box(sway+d*5-1,hip-1,3,4,coal[1]);box(sway+d*5-1,hip,3,1,cinnamon[2]);
     }
     star(x+5,oy,light);
     rod(x-8,y-6,x-4,y,ivory[2]);break;
   case 'zenith':
     for(const d of [-1,1]){
       wing(d,5,ivory[2]);box(sway+d*5-1,hip-2,3,3,cinnamon[2]);
     }
     box(sway-4,hip,9,1,cinnamon[3]);dot(sway,hip,ruby[2]);break;
   case 'steve':
     for(const d of [-1,1]){
       wing(d,5,sky[2]);rod(x+6*d,y-2,x+7*d,y+1,light,2);
       rod(x+4*d,oy+3,sway+5*d,hip+2,steel[1]);dot(x+6*d,y-2,ice);
     }
     box(x-2,oy+6,5,1,light);canister(sway+6,hip-2,sky);break;
   }
 }
 // Distinct crowns and hair silhouettes are readable even on a narrow phone.
 const u=hx,v=hy;
 const tall=id==='tony'?4:0;
 const hwidth=james?7:6;
 if(p){
   // Crown silhouette in stepped rows, with a cool key light on the left
   // and a reflected rim on the right. Napes overlap the collar.
   const crown=[2,4,5,6,6,6,6,6,6,6,5,5,4,3];
   for(let j=0;j<crown.length+tall;j++){
     const k=j<3?j:max(3,j-tall);
     const r=crown[k]+Number(james),b=v-6-tall+j;
     box(u-r-1,b,2*r+3,1,ink);
     if(j===0||k===13)continue;
     const level=k<=3?2:k<9?1:0;
     box(u-r,b,2*r+1,1,hair[0]);box(u-r,b,2*r-(k%2),1,hair[level]);
     if(k<9)box(u-r,b,1+(k<5),1,hair[2]);
     if(j<4)box(u-r+1,b,5-j,1,hair[3]);
     if(k>=4&&k<9)dot(u+r,b,hair[2]);
     if(k>6&&k<13)for(let m=-1;m<=1;m++)box(u+m*3-round((k-8)*.27),b,2,1,hair[k<10?1:0]);
   }
   for(const d of [-1,1]){
     const b=u+5*d;
     if(['tony','james','fei','lee','leo','river'].includes(id)){
       box(b+(d<0?-1:0),v+1,2,3,cinnamon[2]);dot(b,v+1,ivory[2]);
     }
   }
   if(id==='leo'||id==='fei'||james||id==='river'){
     for(let k=-1;k<=1;k++){
       const a=u+k*3-2;
       rod(a,v-3,a+2,v-6+(k===1?1:0),hair[2],2);dot(a+2,v-6,hair[3]);
       rod(a+1,v-1,a+3,v-4,hair[1]);
     }
   }
 }else{
 cut(u-hwidth-1,v-6-tall,2*hwidth+3,14+tall,ink);
 cut(u-hwidth,v-5-tall,2*hwidth+1,12+tall,hair[0]);
 cut(u-hwidth,v-5-tall,hwidth*2,9+tall,hair[1]);
 cut(u-hwidth+1,v-5-tall,hwidth+2,6,hair[2]);
 box(u-4,v-6-tall,9,1,hair[3]);
 box(u-hwidth+2,v-5-tall,6,1,hair[3]);box(u+hwidth-2,v-3,2,4,hair[2]);
 for(let i=0;i<4;i++)box(u-5+3*i,v+2-(i%2),2,3+i%3,hair[1]);
 }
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
     if(p?.front){
       const face=u+round(sin(p.spin)*2);
       cut(face-5,v-2,11,8,ink);cut(face-4,v-2,9,8,cinnamon[2]);
       box(face-3,v-1,7,5,'#efab78');
       for(const d of [-1,1]){
         box(face+2*d-1,v,3,1,ink);dot(face+2*d,v+1,ink);
         rod(face+2*d,v-3,face+3*d,v-1,hair[1],2);
       }
       box(face-1,v+3,3,1,cinnamon[1]);
     }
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
 if(p){
   if(pan){
     // Split pointed ears, cheek tufts and a scarf trailing the turn.
     for(const d of [-1,1]){
       for(let j=0;j<7;j++){
         const u1=u+(6+round((6-j)*.45))*d;
         box(u1-1,v-10+j,3,1,ink);dot(u1,v-10+j,j>2?cinnamon[2]:coal[2]);
       }
       rod(u+4*d,v+2,u+7*d,v+4,coal[2],2);dot(u+7*d,v+3,steel[2]);
     }
     box(u-6,v+5,13,2,ruby[1]);box(u-5,v+5,8,1,ruby[2]);
     const tip=u-13+trail;
     rod(u-4,v+5,tip,v+9,ink,4);rod(u-4,v+5,tip,v+9,ruby[1],2);
     rod(u-4,v+4,tip,v+8,ruby[2]);dot(tip,v+8,rose[3]);
   }else if(yang){
     for(const d of [-1,1]){
       const a=u+d*7;
       rod(a-2,v-2,a+1,v-3,steel[2]);
       rod(a+d*3,v+2,a+d*2+trail,v+7,ruby[1],2);dot(a+d*2+trail,v+8,rose[2]);
     }
     for(let i=-2;i<=2;i++)box(u+3*i-1,v-7+abs(i),2,2,i%2?pearl[2]:ruby[1]);
   }else if(id==='steve'){
     box(u-5,v-1,11,1,steel[1]);box(u-2,v,5,2,ink);box(u-1,v+1,3,1,steel[2]);
     box(u+5,v,5,1,steel[2]);box(u+8,v+1,3,1,ink);
     box(u-6,v+5,13,1,ice);
   }else if(id==='nikolaos'){
     for(const d of [-1,1]){
       cut(u+6*d-2,v-1,5,6,ink);box(u+6*d-1,v,3,3,forest[2]);dot(u+6*d,v,ice);
     }
     box(u-4,v+2,9,1,forest[2]);box(u-2,v+3,5,1,light);
   }else if(id==='jessie'){
     for(const d of [-1,1]){
       rod(u+d*4,v,u+d*9,v-3,ink,3);rod(u+d*4,v,u+d*9,v-3,ivory[2]);
     }
     box(u-3,v-8,5,1,cinnamon[3]);dot(u-3,v-7,ice);
   }else if(id==='zoe'||id==='scarlett7'||id==='sample'||id==='zenith'||lily){
     for(let k=0;k<3;k++){
       const side=lily?-7:id==='zenith'?2:-4;
       const a=u-4+3*k,b=a+side+round(trail*.64);
       rod(a,v+2,b,v+9-k%2*2,hair[2]);dot(a,v+3,hair[3]);
     }
     if(id==='sample'||id==='zoe'){
       cut(u+4,v,4,5,ink);box(u+5,v+1,2,3,light);dot(u+5,v+1,ice);
     }
     if(id==='zenith'){
       rod(u-7,v-2,u+5,v-2,ruby[1],2);dot(u-6,v-4,rose[2]);
       box(u+5,v+1,2,4,pearl[3]);
     }
   }
 }
 if(g.impact)for(const d of [-1,1]){
   const a=u+d*(11+round(bump*4));
   rod(a,v-4,a+d*3,v-8,hot,2);box(a-1,v-4,2,2,ice);
 }
 c.restore();
}
window.MugenStride=draw;
})();
