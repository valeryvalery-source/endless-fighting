// Shoulder camera, projected ground markings, rear-view combat rigs.
(()=>{
'use strict';
const {sin,cos,round,min,max,abs,PI}=Math,tau=PI*2;
const ink='#08091e',sun='#ffd478',ice='#9afffd',white='#fffdeb',danger='#ff4e58';
const pick=(zh,en)=>window.I18n?.en?en:zh;
function px(c,col,x,y,w=2,h=w){
 c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));
}
function line(c,col,x,y,u,v,w=1){
 c.beginPath();c.moveTo(round(x),round(y));c.lineTo(round(u),round(v));c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
function text(c,txt,x,y,col,size=12,limit=144){
 c.font=size+'px Pixel, sans-serif';c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
 c.strokeStyle=ink;c.lineWidth=4;c.strokeText(txt,x,y,limit);c.fillStyle=col;c.fillText(txt,x,y,limit);
}
function poly(c,points,color,edge,width=1){
 c.beginPath();
 points.forEach(({x,y},i)=>c[i?'lineTo':'moveTo'](round(x),round(y)));
 c.closePath();
 if(color){c.fillStyle=color;c.fill()}
 if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function core(c,t){
 const y=round(-22+sin(t*.08)*3);
 for(let i=0;i<8;i++){
   const a=t*.04+i*.785;
   px(c,sun,cos(a)*14,y+sin(a)*14,2,2);
 }
 for(let i=-10;i<=10;i++){
   const w=round((11-abs(i))*.75);
   px(c,ink,-w-1,y+i,w*2+3,1);px(c,sun,-w,y+i,w*2+1,1);
   px(c,'#d46327',0,y+i,w,1);
   if(w>4)px(c,white,-w+4,y+i,w-3,1);
 }
 px(c,sun,-10,-2,21,2);px(c,white,-6,-3,12,1);
}
function armor(c,t){
 for(let i=0;i<12;i++){
   const u=(i*17+t)%62/62;
   px(c,i%2?sun:white,(i%2?1:-1)*(19+7*sin(i*3+u*6)),-u*77,2,8-6*u);
 }
}
// Sample the same contact clock as the simulation. Between consecutive beats
// the wrist follows through on the first and winds up for the opposite stroke.
const unit=k=>max(0,min(1,k)),ease=k=>unit(k)**2*(3-2*unit(k));
const stripes={nova:sun,tb7:'#7fffb8',court:'#ffd762',command:'#ff83e8',rail:ice};
function pose(h,t){
 const a=h.action,id=h.id,key=a?.key,special=key==='U';
 const heavy=key==='K'||h.charging,skill=special||key==='L';
 const held=special?a.held:null;
 const side=held?held.id==='side':key==='L'||!h.knife&&!h.primary;
 const rifle=held?held.gun:h.primary?h.model:null;
 const tool=held?held.tool:side?null:h.rulerMode?'ruler':!rifle?h.meleeId:null;
 const nativeGun=h.system==='gun'&&(!heavy||id==='sample');
 const gun=side?(nativeGun?({sample:'command',nikolaos:'tb7'})[id]||'court':null):rifle;
 const bow=side&&h.system==='bow'&&(key==='L'||id==='jessie'&&heavy);
 const fist=side&&!gun&&(h.system==='fist'||h.system==='gun');
 const orb=side&&h.system==='orbit',twirl=id==='zenith'&&side&&!heavy&&key!=='L';
 const color=stripes[gun]||MugenGear.blades[tool]?.color||(tool==='ruler'?'#e7d8ff':MugenSquad.stats(id).color);
 const charge=heavy?h.charge:0,tick=a?.time||0,end=max(1,(a?.def?.length||1)-1);
 const mass=tool==='great'||tool==='axe';
 let hit=a?.start||0,next=end,prev=0,index=0,final=true;
 if(a){
   const beats=special?MugenSquad.superBeats(h):a.def.fencing?a.def.hits.map(b=>b.start):[hit,...(a.arm==='command'?[hit+5]:[])];
   // Do not count a rapid second shot while still finishing the first.
   for(let i=1;i<beats.length&&tick>(beats[i-1]+beats[i])/2;i++)index=i;
   hit=beats[index]??hit;final=index===beats.length-1;
   if(index)prev=(beats[index-1]+hit)/2;
   if(!final)next=(beats[index+1]+hit)/2;
 }
 const strike=tick-hit,age=tick/end,smash=heavy||special&&final;
 const reach=max(1,hit-prev),recovery=max(1,next-hit);
 const ready=ease((tick-prev)/(.63*reach));
 const snap=ease(1+strike/min(reach,mass?6:4));
 const stretch=unit(strike/recovery);
 const hitWeight=a?snap*(1-ease(strike/min(6,recovery))):0;
 const follow=a?ease(stretch*4)*(1-ease((stretch-.27)/.73)):0;
 const wind=h.charging?.28+.72*charge:a?(charge+(1-charge)*ready)*(1-snap):0;
 // A held heavy still climbs through its anticipation after releasing K.
 const pull=wind*(h.charging?.82:a&&heavy?.82+.25*ready:1);
 const drive=a?snap*(1-ease((stretch-.12)/.88)):0;
 const power=special?ease(tick/6)*ease((end-tick)/7):0;
 // Fei turns through one half-revolution between shots. The reverse
 // pass faces the camera and the off shoulder takes the lead.
 const spin=special&&id==='fei'&&tick>=6&&tick<=58?(tick-8)*PI/6:
   h.variant==='gravityUpper'?ease((tick-1)/9)*tau:
   h.variant==='spiralUpper'?ease((tick-2)/10)*tau:null;
 const front=spin!=null&&cos(spin)<-.02;
 const volley=special&&MugenSquad.volleyGun(h);
 const live=!volley||hit===a.lastFire;
 const fire=gun&&a&&!a.butt&&live&&!(special&&(id==='pan'||id==='sample'));
 const kick=fire&&strike>=0?max(0,1-strike/5):0;
 const brace=gun||bow?max(h.charging?min(1,charge*4):0,a?max(ready,charge*.7,power*.95)*unit((end-tick)/5):0):0;
 const reload=h.reload?sin(PI*h.reload/h.reloadLength):0;
 const reverse=special?!!(index%2):a?.def.fencing?(a.hand<0)!==!!(index%2):!!(a?.reverse||h.route==='JJ');
 const hand=reverse?-1:1,impact=h.stun?min(1,h.stun/6):0;
 const rush=h.rush?1:0,block=h.guard?1:0;
 const kickback=kick*(gun==='nova'?1.65:1);
 const twist=gun?brace*1.65-kickback*2.4+reload*1.4-impact*4:
    hand*(-pull*(mass?4:2.7)+drive*(mass?5.4:3.6)+follow*1.65)+rush*3-impact*4+block;
 const drop=round(block*4+pull*(mass?4:2)+drive*(mass?5:2)+rush*6+impact*2+follow*1.5);
 const breathing=sin(t*.105+id.length*2);
 return {charge,color,side,tool,gun,bow,orb,fist,twirl,heavy,reverse,skill,age,fire,kickback,
   reload,brace,mass,drive,pull,impact,twist,drop,block,rush,breathing,t,strike,
   special,power,smash,wind,follow,hand,hitWeight,spin,front};
}
// Rotate a small local weapon lattice in integer sprite space. The rods use
// the same rasterizer as the hand and cuff, even on a subpixel camera pan.
function weapon(x,y,h,p,art,d){
 const {rod,box,cut,dot}=art;
 const {id,action:a}=h;
 const {tool,gun,bow,orb,heavy,reverse,drive,pull,rush,charge,block,mass,brace,twirl,kickback,reload,color,t}=p;
 const staff=twirl||id==='zenith'&&p.side&&a?.key!=='L';
 const axe=tool==='axe',great=tool==='great',knife=tool==='knife';
 const rapier=p.side&&(a?a.def.fencing:YangRapier.active(h));
 const thrust=rapier||heavy&&(knife||tool==='plasma'||staff);
 const spark=block?ice:color;
 const ready=mass?1.06:staff?.87:knife?.95:.63;
 let angle=ready-(ready+.35)*pull+(2.1-ready)*drive;
 if(reverse&&!mass)angle=ready+1.52*pull-(ready+.34)*drive;
 if(thrust)angle=.64+.56*pull-.44*drive;
 if(staff&&a&&!heavy)angle=ready+p.age*tau;
 // Connect on the forward diagonal at the strike marker. The rest of
 // the downstroke and the low recovery happen *after* that frame.
 if(mass)angle=ready-1.12*pull-.76*drive+1.5*p.follow;
 else if(a&&!thrust&&!staff&&!reverse)angle-=.98*p.hitWeight;
 // Fire along the shoulder sightline. The barrel rises a little after
 // discharge, never up over the head during a close shotgun blast.
 if(gun)angle=.76+.53*brace-.145*kickback-1.02*reload;
 if(orb)angle=.58-.2*drive+.18*pull;
 if(bow)angle=.13+.13*pull-.15*drive;
 if(!gun&&!orb&&!bow&&!staff&&!thrust)angle+=p.hand*.38*p.follow;
 if(mass&&reverse)angle=ready+.94*pull-.66*drive-.56*p.follow;
 if(p.spin!=null)angle=(p.front?1.79:.93)+.53*sin(p.spin)-.15*kickback;
 if(rapier)angle=h.charging?PI/2:1.05+.52*drive+p.hand*.24*(1-drive);
 if(block)angle=.15;
 if(rush)angle=gun?.22:mass?1.7:1.93;
 // The tips foreshorten in depth while moving through the floor plane.
 const margin=axe?16:great?6:2;
 const project=cos(angle)<0?min(1,max(0,-y-margin)/max(1,-cos(angle)*(great?41:axe?39:staff?38:37))):1;
 const sn=sin(angle),cs=cos(angle);
 // u runs along the shaft, v across it.
 const X=(u,v=0)=>x+d*(sn*u+cs*v),Y=(u,v=0)=>y-cs*u*project+sn*v;
 const bar=(u,v,z,w,col,n=1)=>rod(X(u,v),Y(u,v),X(z,w),Y(z,w),col,n);
 const tip=(u,v,col,n=1)=>bar(u,v,u,v,col,n);
 const shaft=(u,v,w,col,lit=white)=>{
   bar(u,0,v,0,ink,w+2);bar(u,0,v,0,col,w);bar(u,-(w>>1),v,-(w>>1),lit);
 };
 const shine=(u,v,col)=>{
   const i=X(u,v),j=Y(u,v);
   box(i-3,j,7,1,col);box(i,j-4,1,9,col);box(i-1,j-1,3,3,white);
 };
 if(gun){
   const pistol=gun==='tb7'||gun==='command',wide=gun==='nova';
   const len=pistol?14:wide?20:23;
   const stripe=stripes[gun];
   shaft(-4,len,wide?7:5,'#414b73','#94b0de');
   bar(3,1,len-3,1,ink,3);bar(3,1,len-3,1,stripe);
   bar(len-3,-2,len-3,2,ink,3);bar(len-2,-2,len-2,2,'#bac8df');
   if(!pistol){
     bar(4,2,7,5,ink,5);bar(4,2,7,5,'#7785b0',3);
     bar(6,-4,12,-4,ink,4);bar(6,-4,11,-4,'#546399',2);tip(12,-4,stripe,2);
     if(wide)bar(8,3,len-4,3,'#ca693c',2);
   }
   for(let j=4;j<10;j+=2)tip(j,-1,white);
   if(p.fire&&kickback){
     const flare=kickback*(p.smash||p.special?1.4:1);
     for(const s of [-1,1]){
       bar(len,0,len+11*flare,s*3,stripe,3);
       bar(len+2,s,len+8*flare,s*6,sun,2);
     }
     bar(len,0,len+13*flare,0,white,2);
     shine(len+3,0,white);
     for(const v of [-1,1])bar(len+3,0,len+8,5*v,sun);
     tip(8,5+9*(1-kickback),sun,2);
   }
   return;
 }
 if(p.fist){
   if(drive>.4){
     for(const v of [-1,1])bar(3,v*4,8+6*drive,v*6,spark,2);
     shine(9+drive*3,0,spark);
   }
   return;
 }
 if(bow){
   const v=5+round(charge*5);
   for(const k of [-1,1]){
     bar(0,0,k*11,6,ink,5);bar(k*10,6,k*21,3,ink,4);
     bar(0,0,k*11,6,spark,3);bar(k*10,6,k*21,3,spark,2);
     bar(0,-v,k*21,3,white);
     bar(k*13,6,k*16,5,sun,2);
   }
   if(!a||p.strike<0){
     for(let j=0;j<(heavy?1+Math.floor(charge*2.99):1);j++){
       const u=j*4-3;bar(u,-v,u,12,white);tip(u,12,spark,3);
     }
   }else if(drive>.65)shine(0,8,spark);
   return;
 }
 if(orb){
   if(id==='zoe'&&['gravityUpper','gloveJab'].includes(h.variant)){
     shaft(-3,5,8,ink);shaft(-2,4,6,'#77478f');
     bar(0,-3,0,3,spark,2);bar(3,-2,3,2,white,2);
     if(drive>.5)shine(7,0,spark);
   }else if(id==='steve'){
     shaft(1,13,5,'#4d5881');shaft(6,11,7,'#91bed0');
     bar(9,-3,9,3,spark,2);shaft(12,16,3,'#80dcff');tip(17,0,white);
     if(drive>.42)for(let j=0;j<7;j++)tip(19+j%3*3,(j-3)*1.6,j%2?spark:white,2);
   }else{
     const u=9+drive*5+sin(t*.18),r=7+charge*4;
     const a=t*.09;
     for(let j=0;j<8;j++)tip(u+cos(j*PI/4+a)*r,sin(j*PI/4+a)*r*.83,j%3?spark:white,j%3?1:2);
     for(let i=-5;i<=5;i++)bar(u+i,-5+abs(i),u+i,5-abs(i),spark,2);
     shine(u,0,white);
   }
   return;
 }
 const len=great?39:axe?31:knife?15+round(charge*12):staff?28+round(10*drive):id==='jessie'&&p.side?18:tool==='ruler'?25:31+round(charge*6);
 // A fading, tapered arc trails a cut. Thrust weapons leave parallel streaks.
 if(drive>.16&&a){
   for(let j=0;j<24;j++){
     const v=j/24;
     if(thrust){
       for(const s of [-1,1])tip(len*(1-v),s*(4+v*4),j<8?white:spark,1);
     }else{
       const theta=angle-(reverse?-1:1)*v*drive*1.8;
       const u=len*(1-v*.55);
       box(x+d*sin(theta)*u,min(0,y-cos(theta)*u*project),j<13?3:2,2,j<5?white:spark);
       if(j%3===0)dot(x+d*sin(theta)*(u+4),min(0,y-cos(theta)*(u+4)*project),white);
     }
   }
 }
 if(staff){
   shaft(-12,len,3,'#6c3427','#d88a56');bar(-11,0,1,0,'#ffba4f',3);tip(len,0,'#ffdca1',2);
 }else if(p.side&&id==='fei'){
   shaft(-5,17,3,'#4f5c85');bar(8,-1,14,-1,sun,2);
   const hook=[[16,0],[23,0],[26,4],[25,10],[20,13],[16,10],[19,8]];
   for(const [col,n] of [[ink,5],['#84a3c8',3],[white,1]])for(let i=1;i<hook.length;i++)bar(...hook[i-1],...hook[i],col,n);
 }else if(axe){
   shaft(-7,len,3,'#655581');
   for(let pass=0;pass<2;pass++)for(let i=-8;i<=9;i++){
     const u=len-5+i,w=round(12+3*cos(i*.36)),back=round(-4+abs(i)*.78);
     if(!pass){bar(u,back,u,w,ink,4);continue}
     bar(u,back,u,w-1,'#66496b',2);
     bar(u,back,u,back+2,'#bc8796',2);
     bar(u,w-5,u,w-1,spark,2);tip(u,w,white,2);
     if(abs(i)<5)tip(u,2,sun,2);
   }
   shaft(len-11,len+1,2,'#994951',sun);shine(len-5,1,sun);
 }else if(tool==='ruler'){
   shaft(-3,len,5,'#9aa9c5');for(let j=5;j<len;j+=2)tip(j,1,j%4===1?ink:white,2);
 }else if(p.side&&id==='jessie'){
   shaft(-3,len,4,'#237aaa');for(let j=8;j<=len;j+=4)bar(j,-2,j,2,white);
   for(let j=1;j<=4;j++)bar(len-j*2,2,len-j*2+1,4+(j%2)*2,ice);
 }else if(p.side&&id==='yang'){
   if(!rapier){
     for(const s of [-1,1]){
       const open=s*(1-drive)*8;
       bar(0,0,len,open,ink,5);bar(0,0,len,open,'#b9cee7',3);bar(2,0,len,open,white);
       for(let j=0;j<=12;j++)tip(-4+5*cos(j*PI/6),s*3+3*sin(j*PI/6),spark,2);
     }
     return;
   }
   shaft(-6,len,2,'#b9cee7');bar(3,-7,3,7,ink,4);bar(3,-7,3,7,'#dad4ff',2);
   for(let j=0;j<=12;j++)tip(3-8*sin(j*PI/12),7*cos(j*PI/12),'#dad4ff',2);
   tip(4,0,spark,3);
 }else{
   shaft(-5,6,3,'#79789a');
   const w=great?9:knife?3:5;
   shaft(5,len-3,w,spark);
   if(great){
     bar(7,0,len-3,0,'#351f52',6);
     for(let i=9;i<len-6;i+=5)tip(i,0,spark,2);
   }else bar(7,0,len-3,0,white,2);
   bar(4,-w*.77,4,w*.77,ink,4);bar(4,-w*.77,4,w*.77,sun,2);
   tip(len-1,0,white,2);
 }
 if((h.charging&&charge>.4)||drive>.85)shine(len-1,0,spark);
}
function hero(c,h,t,p=pose(h,t)){
 const roll=h.rollT!=null,slide=h.slideT!=null;
 if(!h.hp){px(c,ink,-11,-6,22,6);px(c,ice,-2,-18,4,14);px(c,ice,-7,-14,14,4);return}
 c.save();
 const spin=roll?sin(PI*h.rollT):0;
 const dir=Math.sign(h.dodgeSide)||1;
 if(h.guard){
   // The opening parry window has a white edge. The dimmer outer plates
   // remain visible throughout the held guard without covering the caster.
   const perfect=h.guardAge<=9,r=perfect?25:22;
   const hull=[[-1,-.44],[-.52,-.89],[0,-1],[.52,-.89],[1,-.44],[.91,.41],[.48,.74],[0,.91],[-.48,.74],[-.91,.41]];
   poly(c,hull.map(([x,y])=>({x:r*x,y:-21+r*y})),perfect?'#74ffff55':'#296ea440',perfect?white:ice,1);
   for(const d of [-1,1]){
     px(c,ice,d*r-1,-29,2,12);
     px(c,white,d*r-1,round(-25+sin(t*.2)*4),2,3);
     if(perfect)px(c,sun,d*(r+2)-1,-28,2,7);
   }
 }
 if(h.hyper){c.save();c.scale(.79,.66);armor(c,t);c.restore()}
 if(roll||slide){
   const progress=roll?h.rollT:h.slideT;
   const side=Math.sign(h.dodgeSide)||1;
   for(let i=0;i<6;i++){
     const f=(i*.16+progress)%1;
     px(c,i%2?ice:white,-side*(12+f*17),-1-round(6*sin(PI*f)+i*.3),1+round((1-f)*5),1);
   }
   if(roll){
     // Plant, tuck the shoulders beneath the hips and open out into a
     // crouched landing. Rotation eases at entry and exit.
     p.tuck=spin;
     const turn=progress*progress*(3-2*progress);
     c.translate(0,-21+spin*3);
     c.rotate(dir*turn*tau);
     c.translate(0,21-9*spin);
     for(let i=0;i<12&&spin>.4;i++){
       const a=-dir*i*.1,r=16+3*spin;
       px(c,i<4?white:p.color,cos(a)*r,-12+sin(a)*r,i<4?2:1,1);
     }
   }else if(dir<0)c.scale(-1,1);
 }
 if(h.blink%3===1)c.globalAlpha*=.55;
 MugenStride(c,{x:0,y:-13,hero:h.id,duel:h,pose:p,weapon,f:h.stride,bank:h.bank||0,
   slide:slide||spin>.72?1:0,land:h.guard||h.rush?3:0,impact:h.stun?7:0},t);
 if(h.id==='lee'&&p.side&&!p.special&&(h.variant==='catchBar'||h.barbell)&&!spin&&!slide&&window.drawBarbell){
   const drop=h.variant==='catchBar'?1-unit(h.action.time/16)**2:0;
   c.save();c.scale(.54,.54);
   window.drawBarbell(c,0,-81-101*drop,-.29*drop);
   c.restore();
 }
 if(h.charging){px(c,ink,-15,1,30,4);px(c,sun,-14,2,h.charge*28,2)}
 if(p.special||h.orbitBlade||h.lounge){
   const glow=p.special?p.color:h.elementColor||ice;
   for(let j=0;j<9;j++){
     const a=j*tau/9+t*.095,f=(t*.05+j*.67)%1;
     px(c,j%3?glow:white,cos(a)*(25+f*4),sin(a)*8-7-f*26,1,1+round(4*(1-f)));
   }
 }
 c.restore();
}
// Keep authored super effects attached to their world targets while the
// shoulder camera moves. Only the paint coordinates are projected.
function fields(c,h,q,at,t){
 const special=h.action?.key==='U';
 if(!special&&!h.orbitBlade&&!h.beast&&!h.lounge&&!h.steveAssist)return;
 const place=b=>{
   const s=at(b,308-b.y);
   return {...b,x:s.x,y:s.y};
 };
 const cast={...h,x:q.x,y:q.y,face:1};
 if(special){
   const a=h.action;
   cast.action={...a,mark:a.mark&&place(a.mark),targets:a.targets?.map(place),squad:a.squad?.map(place)};
 }
 if(h.lounge)cast.lounge=place(h.lounge);
 c.save();c.translate(q.x,q.y);c.scale(.73,.73);
 MugenSquad.field(c,cast,t);
 if(special)MugenSquad.setPiece(c,cast,t);
 if(h.steveAssist){
   const guest=h.steveAssist,b=at(guest.target||h,24),f=min(1,max(0,(guest.age-15)/12));
   cast.steveAssist={...guest,x:q.x-69,y:q.y,face:1,
    bx:q.x-69+(b.x-q.x+69)*f,by:q.y-34+(b.y-q.y+34)*f-132*f*(1-f)};
   MugenSquad.drawGuest(c,cast);
 }
 c.restore();
}
function stage(c,g,camera,t){
 const a=g.arena;
 // Cache the level's skyline and pan across its layers as the player turns.
 if(!a.sky){
   a.sky=document.createElement('canvas');a.sky.width=640;a.sky.height=360;
   MugenScene.draw(a.sky.getContext('2d'),g.room,128,0);
 }
 const pan=round((1+sin(camera.yaw)) * 32);
 c.drawImage(a.sky,pan,4,576,277,0,0,640,168);
 px(c,'#090f3052',0,0,640,168);
 const theme=g.room.theme,lit=['#62ccff','#64e8fa','#ff804a','#78ffc0','#bdfaff','#ffac56','#ff5479','#ba94ff'][theme];
 const {point}=camera;
 px(c,'#131635',0,150,640,210);
 for(let i=0;i<30;i++){
   const f=i*tau/30,x=520+360*cos(f),z=360*sin(f),b=point(x,z);
   if(b.depth<210||b.x< -40||b.x>680)continue;
   const h=b.s*(i%3===0?120:38),w=max(6,round(b.s*17));
   px(c,'#101329',b.x-w,b.y-h,w*2,h);px(c,'#2b3259',b.x-w+3,b.y-h+4,w,h-4);
   px(c,lit,b.x-w,b.y-h,w*2,3);
   if(i%3===0){
     px(c,lit,b.x-2,b.y-h+10,4,h*.53);
     px(c,white,b.x-1,b.y-h,2,8);
   }
 }
 // Textured rings and individually projected spokes rotate with the camera.
 // Near-plane clipping caps long edges when a fighter is against the rail.
 function disk(r,y=0){
   const p=[];
   for(let i=0;i<80;i++){const u=i*tau/80;p.push(point(520+r*cos(u),r*sin(u),y))}
   return p;
 }
 const edge=disk(332);
 poly(c,edge,'#242840',lit,3);
 c.save();c.clip();
 for(let j=0;j<10;j++){
   px(c,'rgba(5,6,29,'+(j*.042)+')',0,150+j*21,640,22);
 }
 for(const radius of [329,317,309,265,192,186,118,65,53]){
   poly(c,disk(radius),null,radius===317?lit:radius===186?'#c49a67':'#515574',radius===317?3:1);
 }
 for(let i=0;i<36;i++){
   const u=i*tau/36;
   const radial=(r,v=0)=>point(520+r*cos(u+v),r*sin(u+v));
   const b=radial(64),e=radial(328);
   line(c,'#10132c',b.x,b.y,e.x,e.y,1);
   if(i%3===0){
     poly(c,[radial(69),radial(137,.044),radial(179),radial(137,-.044)],'#383a56','#64688a');
     poly(c,[radial(268),radial(297,.026),radial(308),radial(297,-.026)],lit);
   }
   const u1=radial(191),v=radial(198+i%2*8);
   line(c,lit,u1.x,u1.y,v.x,v.y,2);
 }
 for(let i=0;i<180;i++){
   const r=(i*73%303),q=point(520+cos(i)*r,sin(i)*r);
   px(c,i%3?'#464767':'#12172e',q.x,q.y,max(1,q.s*4),1);
 }
 c.restore();
 for(let i=0;i<40;i++){
   px(c,i%3?'#ffffff70':lit,(i*233+12*sin(t*.024+i))%640,292-((t*.28+i*45)%180),1,2);
 }
}
// Keep the floor seals in world space while the player circles the boss.
function drawRifts(c,call,point,t){
 if(!call)return;
 const progress=1-call.left/call.duration;
 const tint='#f096ff',hot=call.left<16?white:tint;
 for(const {x,z} of call.pads){
   const q=point(x,z);
   if(q.depth<135||q.x<14||q.x>626){
     const d=q.x<320?-1:1;
     c.save();c.translate(d<0?24:616,183);c.scale(d,1);
     for(let i=0;i<2;i++){
       line(c,hot,-10*i,-7,7-10*i,0,3);
       line(c,hot,-10*i,7,7-10*i,0,3);
     }
     c.restore();continue;
   }
   const ring=(r,h=1)=>Array.from({length:24},(_,i)=>{
     const u=t*.025+tau*i/24;
     return point(x+cos(u)*r,z+sin(u)*r,h);
   });
   poly(c,ring(35),'#310b4ac9','#9d47e9',3);
   poly(c,ring(32-progress*23),'#bf54f54d',hot,2);
   const rim=ring(31),tips=ring(43);
   for(let i=0;i<24;i+=4){
     poly(c,[rim[i],tips[i+1],rim[i+2]],tint);
     const b=rim[i],rise=1+(t?(t*1.35+i*4)%50:27);
     px(c,i%8?tint:white,b.x,b.y-rise*q.s,2,max(2,q.s*5));
   }
   const y=q.y-(34+progress*13)*q.s;
   for(let i=0;i<2;i++){
     const v=y+i*7;
     line(c,hot,q.x-8,v,q.x,v+5,3);
     line(c,hot,q.x+8,v,q.x,v+5,3);
   }
 }
}
// Draw both ends of the fold in world space. The exit and attack lane
// are the simulation's locked coordinates, even as the camera turns.
function fold(c,a,left,point,t,reduce){
 const before=left>a.arrival,phase=before?(a.wind-left)/(a.wind-a.arrival):1-left/a.arrival;
 const purple='#eb83ff',col=before?purple:ice;
 const portal=(o,k)=>{
   const q=point(o.x,o.z);
   if(q.depth<96||q.x< -70||q.x>710||q.y>390)return;
   const s=q.s,wide=reduce?40:38+22*k;
   const edge=(p,f=1)=>({x:q.x+cos(p)*wide*s*f,y:q.y-(58+58*sin(p)*f)*s});
   c.save();
   poly(c,Array.from({length:24},(_,i)=>edge(tau*i/24)),'#220d4bb0','#8530d5',3);
   for(let i=0;i<4;i++){
     const start=i*PI/2+t*.08;
     ribbon(c,u=>edge(start+u*1.32,1.1),3*s,col);
     const v=edge(start,1.16);
     px(c,white,v.x-1,v.y-2,3,5);
   }
   if(!reduce)for(let i=0;i<13;i++){
     const u=(i*.31+t*.037)%1,sign=i%2?1:-1;
     const x=q.x+sign*(wide+22*(1-u))*s;
     const y=q.y-(10+u*78)*s;
     px(c,i%3?col:white,x,y,2,round(s*5));
   }
   c.restore();
 };
 if(before)portal(a.source,phase);
 if(phase<.78||before)portal(a,before?.45:1-phase*1.25);
 const project=(reach,side,height=2)=>point(a.x+cos(a.yaw)*reach-sin(a.yaw)*side,
   a.z+sin(a.yaw)*reach+cos(a.yaw)*side,height);
 // Moving bars converge on the hurt corridor, then a locked line burns in.
 for(let i=0;i<4;i++){
   const x=16+i*32+((t*2)%32);
   const tip=project(x,0);
   for(const sign of [-1,1]){
     const tail=project(x-12,sign*19);
     if(min(tip.depth,tail.depth)>95)line(c,left<12?white:col,tail.x,tail.y,tip.x,tip.y,2);
   }
 }
}
function riftCut(c,wave,point){
 const v=1-wave.life/16;
 const path=u=>{
   const d=wave.reach*u,s=(u-.5)*43;
   return point(wave.x+cos(wave.yaw)*d-sin(wave.yaw)*s,
     wave.z+sin(wave.yaw)*d+cos(wave.yaw)*s,82*(1-u)+9+v*24);
 };
 if(min(path(0).depth,path(1).depth)<82)return;
 c.save();c.globalAlpha=1-v;
 ribbon(c,path,22*(1-v),'#db49ff9e');ribbon(c,path,11*(1-v),ice);ribbon(c,path,5*(1-v),white);
 for(let i=1;i<16;i++){
   const q=path(i/16);
   px(c,i%2?ice:white,q.x+sin(i*32)*46*v,q.y-cos(i*13)*45*v,2,4);
 }
 c.restore();
}
function foldCue(c,m,p,compact,coop,reduce,banner){
 const a=m.plan,before=m.tell>a.arrival;
 const hot=m.tell<12?white:before?'#f2a1ff':ice;
 const y=banner?116:92,bar=round(110*(1-m.tell/m.wind));
 const tag=coop?'P'+(1+a.target)+'  ':'';
 const msg=before?pick('背后折跃','BEHIND'):pick('折跃斩','RIFT CUT');
 const action=p.kit===a.target?pick(' · 左右绕行',' · SIDESTEP'):pick(' · 避开红线',' · KEEP CLEAR');
 c.save();
 px(c,'#140e36ef',208,y-11,224,24);
 for(const side of [-1,1]){
   px(c,hot,320+side*110,y-9,2,20);
   const x=320+side*(116+(reduce?0:sin(m.tell*.24)*3));
   for(const j of [-1,1])line(c,hot,x+side*6,y+j*6,x,y,3);
   px(c,hot,320+side*110,y+11,-side*bar,2);
 }
 text(c,tag+msg+action,320,y,hot,compact?16:14,208);
 c.restore();
}
// Tapered strips, with a separate inner edge. Endpoints are rounded by
// poly() on the native 640 x 360 grid like the fighter sprites.
function ribbon(c,path,w,color){
 const outer=[],inner=[];
 for(let i=0;i<=19;i++){
   const u=i/19,a=path(u),b=path(u+.002);
   const dx=b.x-a.x,dy=b.y-a.y;
   const k=w*sin(PI*u)/max(.001,Math.hypot(dx,dy));
   outer.push({x:a.x+dy*k,y:a.y-dx*k});
   inner.push({x:a.x-dy*k,y:a.y+dx*k});
 }
 poly(c,outer.concat(inner.reverse()),color);
}
// The weapon path exists on whiffs too. Only the victim can create sparks.
function actionTrail(c,b,q,p,at,t,reduce){
 const {charge,power,hand,hitWeight,follow,color}=p;
 const x=q.x,y=q.y,s=q.s;
 c.save();
 if(b.charging||power){
   const w=charge||power,r=(26+w*11)*s;
   c.globalAlpha=.41+.35*w;c.strokeStyle=color;
   c.lineWidth=2;
   for(let d=0;d<3;d++){
     const a=(reduce?0:t*.077)+d*tau/3;
     c.beginPath();c.ellipse(x,y,r,.29*r,0,a,a+.49+w*1.36);c.stroke();
     const f=a+.49+w*1.36;
     px(c,white,x+cos(f)*r-1,y+sin(f)*.29*r-1,3,3);
   }
   if(!reduce)for(let i=0;i<9;i++){
     const v=(i*.43+t*.04)%1,u=t*.036+i*2.4;
     px(c,i%3?color:white,x+r*cos(u)*(1-.5*v),y+r*.29*sin(u)-v*v*48*s,2,2+5*v);
   }
 }
 if(p.spin!=null&&!reduce){
   for(let i=0;i<2;i++){
     c.globalAlpha=i?.6:.94;
     ribbon(c,u=>{
       const a=p.spin-2.7+u*2.7+i*PI;
       return {x:x+cos(a)*57*s,y:y-25*s+sin(a)*10*s};
     },i?1.4:3,i?white:color);
   }
 }
 // K carries a narrow thrust on a light blade and a descending wedge
 // on a heavy one. A reversed J travels on the opposite diagonal.
 const strength=max(hitWeight,follow*.78);
 if(b.action&&strength>.04&&!p.gun&&!p.bow&&!p.orb&&!p.fist&&!b.action.butt&&p.spin==null){
   const mass=p.mass&&p.smash;
   const thrust=p.heavy&&!p.mass;
   const reach=p.tool==='knife'?49:mass?89:71;
   const dir=b.heading;
   const path=(u,offset=0)=>{
     const k=u-.5,turn=hand*(k*1.76+.4*follow);
     const side=thrust?offset:mass?(.32*turn*reach+offset):sin(turn)*reach+offset;
     const advance=thrust?u*reach:reach*(1-.78*k*k);
     const lift=thrust?30+u*4:mass?max(3,85-81*u-18*follow):33-24*k*hand+9*cos(turn*2);
     return at({x:b.x+cos(dir)*advance-sin(dir)*side,z:b.z+sin(dir)*advance+cos(dir)*side},lift);
   };
   c.globalAlpha=(reduce?.3:.68)*strength;
   ribbon(c,path,mass?9:thrust?4:6,color);
   c.globalAlpha=strength*.86;
   ribbon(c,path,mass?3:1.8,white);
   if(!reduce)ribbon(c,u=>path(u,thrust?5:10),1,color);
 }
 if((p.rush||p.follow>.25||p.kickback>.85)&&!reduce){
   const w=p.rush?1:p.follow||.5;c.globalAlpha=.74*w;
   for(let i=0;i<8;i++){
     const f=(t*.072+i*.38)%1,dx=i%2?1:-1;
     const v=sin(PI*f);
     px(c,i%3?'#a8aada':white,x+dx*(17+f*26)*s,y-8*s*v+(2*i)%5,(2+5*v)*s,2);
   }
 }
 c.restore();
}
function floorShock(c,e,age,at,reduce){
 const big=e.kind==='finish';
 if(reduce||!big&&e.kind!=='slam'&&e.kind!=='break')return;
 const f=age/22,r=(big?124:67)*(.21+.79*Math.sqrt(f));
 const ground=(angle,d)=>at({x:e.x+cos(angle)*d,z:e.z+sin(angle)*d},1);
 c.save();
 c.globalAlpha=(1-f)*.78;
 for(let i=0;i<8;i++){
   const a=i*tau/8+e.t*.67;
   const v=ground(a,5),w=ground(a-.13,r*.41),u=ground(a+.09,r*.56),end=ground(a,r*(.81+.18*sin(i*19)));
   if(min(v.depth,w.depth,u.depth,end.depth)<96)continue;
   poly(c,[v,w,u,end,ground(a+.04,r*.54),ground(a-.2,r*.39)],ink);
   line(c,e.color,v.x,v.y,w.x,w.y,2);
   line(c,e.color,w.x,w.y,u.x,u.y);
   line(c,e.color,u.x,u.y,end.x,end.y);
   const mid=ground(a+.32,r);
   if(mid.depth>100)line(c,white,end.x,end.y,mid.x,mid.y,2);
 }
 c.restore();
}
function contactFX(c,e,age,at,reduce){
 const q=at(e,e.alt),x=q.x,y=q.y;
 if(q.depth<93||age>=17)return;
 const f=age/17,pop=e.force*min(1.25,q.s*.75);
 const r=pop*(20+42*Math.sqrt(f)),parry=e.kind==='parry',hard=e.force>=1;
 const gold=parry?ice:hard?sun:e.color,fade=1-f;
 c.save();c.translate(x,y);
 if(parry||hard||e.kind==='guard'){
   c.globalAlpha=fade*.8;
   const radius=r*.9;
   for(let j=0;j<3;j++){
     const a=j*tau/3+f*.55;
     c.strokeStyle=j===1?white:gold;c.lineWidth=max(1,round(fade*3));
     c.beginPath();c.arc(0,0,radius,a,a+1.87);c.stroke();
   }
 }
 if(reduce){c.restore();return}
 // Short starburst on the first frame, then ballistic sparks travelling
 // out of its centre. The numbers and lock reticle are drawn over these.
 const count=hard?14:8;
 for(let j=0;j<count;j++){
   const a=j*tau/count+sin(j*76+e.t)*.31;
   const dx=cos(a),dy=sin(a);
   const travel=r*(1.29+cos(j*37)*.36),fall=34*f*f;
   const start=travel*f*.97,stop=travel*(f+.79*fade**3);
   const w=(j%3?2:5)*pop*fade;
   const color=j%3?gold:white;
   c.globalAlpha=fade;
   poly(c,[{x:dx*start-dy*w,y:dy*start+dx*w+fall},{x:dx*stop,y:dy*stop+fall},
     {x:dx*start+dy*w,y:dy*start-dx*w+fall}],color);
   px(c,j%2?e.color:white,dx*travel,dy*travel+fall,j%3?2:3);
 }
 if(age<8&&e.kind!=='shot'){
   const len=pop*(hard?62:38)*(1+.3*f),side=e.side;
   const path=u=>({x:len*(2*u-1)*side,y:-len*(u-.5)*1.45-9*sin(u*PI)});
   c.globalAlpha=(8-age)*.10;
   ribbon(c,path,6*pop,e.color);ribbon(c,path,2.2*pop,white);
 }
 c.restore();
}

// Joint positions below use [lateral, height, forward] in each guardian's
// frame. Faces are transformed into world space before perspective projection.
// Sort only the guardian's opaque faces, keeping the rest of the scene on the
// same integer canvas as the players. No WebGL or off-site model assets.
const metal=['#191937','#313355','#4a5278','#7686a3','#b3c5dd','#e9ffff'];
const brass=['#482335','#88373c','#b3593f','#e09a54','#ffcf72','#fff3bd'];
const bone=['#43344b','#876a66','#b49479','#d9ba94','#ffdfb5','#fffce6'];
const shadow=['#0b0b21','#15162f','#282944','#343658','#475175','#666291'];
const enamel=[
 ['#132f51','#134975','#176384','#219dad','#50e0ed','#d5ffff'],
 ['#362035','#5d2631','#aa433a','#e57037','#ffbb51','#ffeda9'],
 ['#5b1e31','#852638','#bf3e37','#e8663e','#ff9355','#ffe29b'],
 ['#421a42','#7e234b','#bd3872','#e66295','#ff9fbd','#ffdddc'],
 ['#26325d','#37568b','#467eba','#6caada','#a2ebff','#eaffff'],
 ['#153544','#19514d','#167461','#31a880','#74e5a3','#ddffde'],
 ['#251b44','#4e246e','#743288','#af55c0','#ed8df3','#ffe8ff'],
 ['#1a2052','#302575','#3936bb','#556ada','#98b9ff','#e1f4ff'],
 ['#3a2946','#65435b','#986869','#d5a460','#ffdf84','#fffacc'],
 ['#23313b','#2e4d3e','#4d7352','#83b04d','#beed65','#f5ffbc']
];
const sides=[-1,1];
const V=(a,x=0,y=0,z=0)=>[a[0]+x,a[1]+y,a[2]+z];
const mid=(a,b,f=.5)=>a.map((v,i)=>v+(b[i]-v)*f);
function model(c,m,q,point,t,reduce){
 const idx=m.lord,coat=enamel[idx],light=m.enraged?'#ff543b':m.color;
 const faces=[],yaw=m.heading,cs=cos(yaw),sn=sin(yaw);
 const impact=!reduce&&m.reaction?m.reaction.force*unit(1-(m.age-m.reaction.age)/12)**2:0;
 const wd=m.plan?ease((1-m.tell/m.wind)*1.17):0;
 const fire=m.swing?ease(m.swing/15):0;
 const plan=m.plan||m.recent,spin=plan?.move===2?1:plan?.move===1?-1:0;
 const march=m.vx&&!(m.plan||m.exposed||m.stun)?1:0;
 const step=t*.18*m.speed,idle=sin(t*.069+idx),breath=idle*1.9;
 const gait=sin(step)*march;
 const fall=m.stun?ease(min(m.stun/11,(62-m.stun)/8)):0;
 const recoil=(m.recoilYaw??yaw+PI)-yaw;
 const sway=spin*(wd*6-fire*12)+impact*(sin(recoil)*10+(m.reaction?.side||1)*3);
 const lift=breath-abs(gait)*2-fall*12-wd*4-fire*3;
 const thrust=fire*27-wd*9;
 const shine=!!(!reduce&&m.flash>=5);
 const origin=[0,52+lift,0];
 const project=([x,y,z])=>{
   const lean=y/74;
   x+=sway*lean;
   z+=lean*(thrust*.59+cos(recoil)*10*impact);
   const b=point(m.x+z*cs-x*sn,m.z+z*sn+x*cs,y);
   return {x:b.x-q.x,y:b.y-q.y,d:b.depth};
 };
 function face(pts,col,edge,bias=0){
   const v=pts.map(project);
   const d=v.reduce((r,u)=>r+u.d,0)/v.length;
   if(d>55)faces.push({v,d:d+bias,col:shine?white:col,edge});
 }
 function rod(a,b,r,p=metal,end=r,n=5){
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len=Math.hypot(x,y,z);
   if(len<.1)return;
   const u=Math.hypot(x,z),ux=u?z/u:1,uz=u?-x/u:0;
   const vx=uz*y/len,vy=u/len,vz=-ux*y/len;
   const top=[],bot=[];
   for(let j=0;j<n;j++){
     const f=(j+.5)*tau/n,h=cos(f),k=sin(f);
     const dx=h*ux+k*vx,dy=k*vy,dz=h*uz+k*vz;
     top.push(V(a,r*dx,r*dy,r*dz));bot.push(V(b,end*dx,end*dy,end*dz));
   }
   if(r>2)face(top,p[2],ink);
   if(end>2)face(bot,p[4],ink);
   for(let i=0;i<n;i++){
     const j=(i+1)%n;
     const f=(i+1)*tau/n;
     const lit=cos(f)*ux*.55+sin(f)*(vy*.84+vx*.55);
     face(end<.2?[top[i],top[j],b]:[top[i],top[j],bot[j],bot[i]],
       p[round(2.35+lit*1.8)],r>=6?ink:null);
   }
 }
 function orb(a,rx,ry,rz,p=coat,n=6){
   const belt=[],cap=V(a,0,ry,0),foot=V(a,0,-ry,0);
   for(let i=0;i<n;i++){
     const f=(i+.5)*tau/n;
     belt.push(V(a,cos(f)*rx,0,sin(f)*rz));
   }
   for(let j=0;j<n;j++){
     const u=belt[j],v=belt[(j+1)%n],l=round(cos((j+1)*tau/n));
     face([u,v,cap],p[4+l],p[2]);
     face([u,v,foot],p[2+l],p[0]);
   }
 }
 // Taper a blade or a feather down a faceted spine. Its width is in
 // the local rig, not in screen pixels, so its edge foreshortens on turn.
 function edge(a,b,w,p=bone,ridge=[0,0,4]){
   const knot=mid(a,b,.4),left=V(knot,...w),right=V(knot,-w[0],-w[1],-w[2]);
   const crest=V(knot,...ridge);
   face([a,left,crest],p[2],p[0]);face([crest,left,b],p[3],p[1]);
   face([a,right,crest],p[3],p[0]);face([crest,right,b],p[5],p[1]);
 }
 function eye(a,r=7,col=light){
   const dot=(f,z,c1)=>face([V(a,-f*r,0,z),V(a,0,f*r*.74,z),V(a,f*r,0,z),V(a,0,-f*r*.74,z)],c1,null,-.8);
   dot(1.5,0,ink);dot(1,1,col);dot(.45,2,white);
 }
 function legs(x,h,z,n=2){
   for(const i of sides)for(let j=0;j<n;j++){
     const start=z-j*19,stride=step+PI*j+(i===1?PI:0);
     const up=march*max(0,sin(stride))*11,walk=march*cos(stride)*11;
     const foot=[i*(x+7),4+up,start+walk],knee=[i*(x+5),h*.53+lift*.6,start+9-walk*.4];
     const hip=[i*x,h+lift,start-5];
     rod(hip,knee,8,shadow,6);
     orb(knee,8,9,8,coat,5);
     rod(knee,foot,8,metal,4);rod(foot,V(foot,0,-1,10),5,shadow,4);
   }
 }
 const animate=t*.052,beacon=wd>.68?white:light;
 switch(idx){
   case 0:{ // Lantern fish. The spine and two rows of vanes swim out of phase.
     const a=V(origin,0,5*sin(t*.06),-1);
     let joint=a;
     for(let j=1;j<=6;j++){
       const b=V(a,(j+j*j)*.73*sin(t*.08-j*.62),j*1.2-9*sin(j*.6),-j*14);
       rod(joint,b,26-j*3,j%2?metal:coat,23-j*3,6);joint=b;
     }
     for(const i of sides){
       edge(joint,V(joint,0,23*i,-31),[9,0,0],coat);
       const fin=V(a,i*20,0,0);
       for(let j=0;j<3;j++)edge(fin,V(fin,i*(49-7*j),13*sin(animate)+wd*15-j*6,9-j*16),
         [0,3,9],j===1?bone:coat,[0,6,0]);
       rod(V(a,i*17,-3,22),V(a,i*21,2,61+thrust*.66),4,bone,0);
     }
     orb(a,32,22,38,coat,8);
     orb(V(a,0,-10,16),27,12,25,metal);
     edge(V(a,0,8,-16),V(a,0,43,-18),[0,0,16],coat,[3,0,0]);
     for(const i of sides)eye(V(a,i*14,3,31),5);
     rod(V(a,0,11,7),V(a,0,33,26),2,brass);
     orb(V(a,0,33,26),6,7,6,coat);
     rod(V(a,0,0,26),V(a,0,0,76+thrust),6,coat,0);
     break;
   }
   case 1:{ // Six walking stilts, two articulated pincers.
     const a=V(origin,0,-15,0);
     for(const i of sides){
       for(let j=0;j<3;j++){
         const f=step+PI*j+i*PI/2;
         const knee=V(a,i*(34+j*4),3+8*march*sin(f),13-j*17);
         rod(a,knee,5,shadow);orb(knee,7,7,6,brass,4);
         rod(knee,[i*(55+j*3),max(0,8*march*sin(f)),22-j*25+march*cos(f)*9],6,coat,1);
       }
       const arm=V(a,i*(46+wd*14-fire*19),15+wd*19,19+thrust);
       rod(V(a,i*8,-1,0),arm,10,metal,7);
       orb(arm,16,18,21,coat,7);
       for(const k of sides)edge(V(arm,i*9*k,1,9),V(arm,-i*7+k*i*(5+wd*12),12*k,39),
         [0,8,0],k>0?brass:bone);
     }
     orb(a,33,27,28,coat,8);orb(V(a,0,20,0),17,13,22,shadow);
     for(const i of sides)eye(V(a,i*9,12,20),7);
     eye(V(a,0,1,29),6,white);
     break;
   }
   case 2:{ // Furnace jack. Vertical piston travel then both hammers fall.
     legs(13,40,0,1);
     const a=V(origin,0,4,0);
     rod(V(a,0,-22,0),V(a,0,19,0),23,metal,27,8);
     rod(V(a,0,-14,0),V(a,0,-8,0),26,coat,26,8);
     for(const i of sides){
       const elbow=V(a,i*33,8,0),hand=V(a,i*43,-17+wd*40-15*fire,25+thrust);
       orb(elbow,12,14,14,brass);rod(elbow,hand,10,shadow,7);
       const head=V(hand,0,17,0),base=V(hand,0,-15,0);
       rod(base,head,16,metal,13,7);
       rod(base,V(base,0,7,0),17,coat,17,7);
       rod(head,V(head,0,9,0),7,brass);
       eye(V(hand,0,0,15),6,'#ffb234');
       const chimney=V(a,i*17,15,-9);
       rod(chimney,V(chimney,0,26,0),6,shadow);
       rod(V(chimney,0,24,0),V(chimney,0,28,0),7,brass);
     }
     orb(V(a,0,22,3),15,13,14,shadow);eye(V(a,0,22,15),10);
     for(let j=-1;j<=1;j++)rod(V(a,j*8,7,26),V(a,j*8,-6,26),2.2,brass,2.2,4);
     break;
   }
   case 3:{ // Articulated roots and a fan of rotating petals.
     const a=V(origin,gait*4,7+breath+wd*12,0);
     for(let j=0;j<6;j++){
       const f=j*tau/6;
       const root=[cos(f)*34,14+sin(t*.16+j)*5,sin(f)*34];
       rod(V(a,0,-19,0),root,6,shadow,4);
       rod(root,[cos(f)*53,0,sin(f)*53],5,coat,1);
     }
     for(let i=0;i<11;i++){
       const f=i*tau/11+.24*sin(t*.08),dx=cos(f),dy=sin(f);
       const d=(i%2?48:40)+wd*5-fire*13;
       edge(V(a,dx*6,dy*6,0),V(a,dx*d*1.28,dy*d,10*sin(f*3+t*.08)+fire*36),
         [dy*13,-dx*13,0],i%3?coat:bone,[0,0,11]);
     }
     orb(a,19,20,15,shadow,8);
     for(const i of sides)rod(V(a,12*i,9,8),V(a,26*i,33,22),3.5,brass,0);
     eye(V(a,0,0,16),12);
     break;
   }
   case 4:{ // Hoarfrost, an ice stag. A heavy attack tips the antlers forward.
     legs(12,46,13);
     orb(origin,21,15,27,coat);
     const neck=V(origin,0,15+wd*7-fire*23,25+thrust*.25);
     rod(V(origin,0,0,9),neck,14,shadow,10,6);
     orb(neck,14,15,17,bone);
     edge(V(neck,0,9,10),V(neck,0,-19,28),[9,0,0],coat);
     for(const i of sides){
       eye(V(neck,i*9,1,13),4);
       const fork=V(neck,30*i,19,fire*24),tip=V(neck,47*i,39,4+fire*30);
       rod(V(neck,6*i,8,0),fork,5,coat,4);rod(fork,tip,4,coat,0);
       for(let j=0;j<3;j++){
         const b=V(fork,i*(10-9*j),8-6*j,j*2);
         rod(b,V(b,2*i,16+j*4,6+fire*17),3,bone,0);
       }
       edge(V(origin,8*i,0,11),V(origin,25*i,24,-17),[7,6,0],coat);
     }
     break;
   }
   case 5:{ // Wing blades close around the pilot. Primary feathers flex in sequence.
     const a=V(origin,0,5+6*sin(t*.1),0);
     orb(a,17,23,24,coat);
     for(const i of sides){
       const wing=V(a,i*(39-fire*17),10+14*sin(t*.1)+wd*14,2+thrust);
       rod(V(a,i*7,3,0),wing,10,metal,6);
       for(let j=0;j<6;j++){
         const tilt=t*.1-j*.18;
         edge(V(wing,-4*j*i,0,0),V(wing,i*(46-j*4),17-10*j+12*sin(tilt),-j*4+thrust*.5),
           [1,7,5],j%2?coat:metal,[0,0,8]);
       }
       const claw=V(a,i*10,-27,14+thrust);
       rod(V(a,i*8,-10,-2),claw,6,shadow,4);
       for(const k of sides)rod(claw,V(claw,k*4,-8,10),3,brass,0);
     }
     const helm=V(a,0,14,17);
     orb(helm,17,13,17,metal);
     for(const i of sides)eye(V(helm,i*8,1,13),5);
     edge(V(helm,0,5,10),V(helm,0,-14,30),[6,0,0],brass);
     break;
   }
   case 6:{ // Tall mitre and a suspended mantle, censer and staff.
     const a=V(origin,0,3+breath,0);
     rod(V(a,0,-46,0),V(a,0,5,0),29,shadow,13,8);
     rod(V(a,0,-43,0),V(a,0,-39,0),29,brass,28,8);
     for(let j=-2;j<=2;j++){
       const k=j*.57;
       edge(V(a,0,8,0),V(a,sin(k)*34,-44,cos(k)*34),
         [cos(k)*10,0,-sin(k)*10],j===0?brass:coat,[sin(k)*6,0,cos(k)*6]);
     }
     for(const i of sides){
       const fist=V(a,i*34,wd*21,19+fire*19);
       rod(V(a,0,6,0),fist,14,coat,7);orb(fist,8,8,8,metal);
       if(i===1){
         rod(V(fist,0,-51,0),V(fist,0,33,0),3,brass);
         rod(V(fist,-11,28,0),V(fist,11,28,0),3,brass);
         orb(V(fist,0,39,0),8,13,8,coat,4);
       }else{
         rod(V(fist,0,-21,0),fist,1.7,brass);
         orb(V(fist,0,-27,0),11,11,10,brass);
         eye(V(fist,0,-27,10),5);
       }
       edge(V(a,i*8,7,0),V(a,i*29,25,-8),[9,4,0],bone);
     }
     orb(V(a,0,21,3),13,17,12,bone);
     rod(V(a,0,30,0),V(a,0,54,0),14,coat,8,6);
     eye(V(a,0,22,14),8);eye(V(a,0,2,22),8,white);
     break;
   }
   case 7:{ // Three interlocking rings on independent spin axes.
     const a=V(origin,0,1+breath,0);
     orb(a,23,24,24,shadow,8);
     eye(V(a,0,0,24),13);
     for(let j=0;j<3;j++){
       const phase=animate*(j%2?1:-1)+j*tau/3;
       const d=35+j*6+wd*3-fire*11;
       let prev;
       for(let i=0;i<=16;i++){
         const u=i*tau/16;
         const x=cos(u)*d,y=sin(u)*d;
         const cur=V(a,x*cos(phase)+y*sin(phase)*.22,y*.92,x*sin(phase)-y*cos(phase)*.22);
         if(i%8===0&&i<16)orb(cur,7,9,7,coat,4);
         if(i)rod(prev,cur,1.7,j%2?brass:coat,1.7,3);
         prev=cur;
       }
     }
     break;
   }
   case 8:{ // The left arm brings a kite shield forward as the lance winds up.
     legs(11,42,0,1);
     rod(V(origin,0,-19,0),V(origin,0,14,0),15,metal,23,7);
     for(const i of sides){
       const hand=V(origin,i*27,-7+wd*5,20+(i<0?thrust:wd*10));
       rod(V(origin,12*i,7,0),hand,10,shadow,6);
       orb(V(origin,23*i,10,0),16,13,15,coat);
       if(i<0){
         const tip=V(hand,1,28+wd*16-fire*25,54);
         rod(V(hand,0,-19,-32),tip,3,brass);
         edge(mid(hand,tip,.51),V(tip,0,6,21),[8,0,0],bone,[0,8,0]);
         for(const s of sides)rod(hand,V(hand,8*s,9,0),3,metal,1);
       }else{
         edge(V(hand,0,26,2),V(hand,0,-29,2),[20,2,0],coat,[0,0,9]);
         edge(V(hand,0,13,7),V(hand,0,-22,7),[12,2,0],metal,[0,0,7]);
         eye(V(hand,0,6,17),7);
       }
     }
     const helm=V(origin,0,27,2);
     orb(helm,14,15,15,metal);eye(V(helm,0,0,14),9);
     rod(V(helm,0,9,1),V(helm,0,25,-8),6,coat,2);
     edge(V(helm,0,25,-8),V(helm,0,9,-47),[0,7,0],coat);
     break;
   }
   case 9:{ // Segmented tail sweeps over the carapace before stabbing.
     const a=V(origin,0,-29,0);
     for(const i of sides){
       for(let j=0;j<4;j++){
         const tilt=.5*PI*j+step+i;
         const knee=V(a,i*(28-5*sin(tilt)*march),5,j*12-21);
         rod(a,knee,4,metal,3);
         rod(knee,[i*(52+abs(j-2)*6),max(0,march*10*cos(tilt)),j*18-28],4,coat,0);
       }
       const claw=V(a,i*32,0,29+thrust*.38);
       rod(V(a,i*14,0,7),claw,7,brass,5);
       orb(claw,13,9,13,metal);
       for(const k of sides)rod(V(claw,i*6*k,0,2),V(claw,i*3*k,0,21),4,coat,0);
     }
     orb(a,25,17,36,shadow,8);
     for(let j=-1;j<=1;j++)orb(V(a,0,11,j*13),17,8,12,coat);
     for(const i of sides)eye(V(a,i*8,3,34),5);
     let joint=V(a,0,11,-22);
     for(let j=1;j<=8;j++){
       const phase=j*.41;
       const k=V(a,(14+5*wd)*sin(animate+phase),11+34*(1-cos(phase))-fire*j*j*.67,
          -22-30*sin(phase)+j*j*(.65-wd*.3+fire*.68));
       rod(joint,k,10-j*.6,j%2?brass:coat,8-j*.6);
       joint=k;
     }
     orb(joint,11,9,9,coat);
     rod(joint,V(joint,0,-26,23),7,bone,0);
     break;
   }
 }
 faces.sort((l,r)=>r.d-l.d);
 c.save();c.lineJoin='round';
 for(const f of faces)poly(c,f.v,f.col,f.edge);
 // A small pilot light on the guard core telegraphs the last ten ticks.
 if(m.tell&&m.tell<11){
   const v=project([0,55+lift,30]);
   px(c,beacon,v.x-7,v.y-1,15,2);px(c,white,v.x,v.y-8,2,18);
 }
 c.restore();
}
function draw(c,g,reduce,compact){
 const {arena:a,viewer:p,t}=g,motion=reduce?0:t,stance=pose(p,motion);
 // Change focal length around the planted foot. On contact a short impulse
 // travels toward the lock, followed by a smaller return along the same axis.
 const e=reduce?null:a.kick,age=e?t-e.t:0;
 const kick=e?e.force*(1-age/16)**2*cos(age*.49):0;
 const lean=reduce?0:p.viewDolly??a.dolly;
 const yaw=p.viewYaw??a.yaw,angle=yaw-.38-lean*.024;
 const dx=cos(angle),dz=sin(angle),boom=171-8*lean;
 const focal=329+7*lean+12*kick,height=194*boom/focal;
 const point=(x,z=0,alt=0)=>{
   const u=x-p.x,v=z-p.z,depth=boom+u*dx+v*dz;
   const s=focal/max(40,depth);
   return {x:round(364+s*(v*dx-u*dz-79)),y:round(107+s*(height-alt)),s,depth};
 };
 const at=(b,alt=0)=>point(b.x,b.z,alt);
 c.save();c.imageSmoothingEnabled=false;
 if(!reduce){
   c.translate(round(sin(t)*g.shake*.42-3*kick*(e?.side||1)),round(cos(t)*g.shake*.3+kick*3));
 }
 stage(c,g,{point,yaw},motion);
 MugenSquad.drawSignals(c,g,motion,point);
 function footprint(a,amount,col,iceWave=false){
   if(a.zones){
     for(const f of a.zones)footprint(f,amount,col,a.kind==='ice');
     return;
   }
   const {yaw,width,reach,x,z,inner=0}=a;
   const ray=(v,r,side=0)=>point(x+cos(yaw+v)*r-sin(yaw)*side,z+sin(yaw+v)*r+cos(yaw)*side);
   const points=[],radius=inner+(reach-inner)*amount;
   const count=iceWave?16:44;
   if(width>PI)points.push(ray(0,0,-width),ray(0,radius,-width),ray(0,radius,width),ray(0,0,width));
   else{
     if(width<PI)points.push(point(x,z));
     for(let i=0;i<=count;i++)points.push(ray(width*(2*i/count-1),radius));
     if(inner)for(let i=count;i>=0;i--)points.push(ray(width*(2*i/count-1),inner));
   }
   if(points.every(v=>v.depth<64||v.x<0)||points.every(v=>v.x>640))return;
   poly(c,points,col+(iceWave?'24':'2d'),col,iceWave?1:2);
 }
 function shards(a,u,hit){
   for(const [i,b] of a.zones.entries()){
     const q=point(b.x,b.z);
     if(q.depth<118||q.x< -20||q.x>666||q.y>371)continue;
     const d=(hit?1:.32+u*.68)*q.s,r=6*d;
     c.save();c.globalAlpha=hit?(1-u)*.76:.32+.63*u;
     if(!hit&&u<.61){
       // Guides precede the dive. Their bases stay fixed to the floor.
       const top=point(b.x,b.z,36+(reduce?0:7*sin(t*.15+i)));
       line(c,'#87dfff',top.x,top.y,q.x,q.y,1);
       px(c,white,q.x-2,q.y-1,4,2);
     }else{
       const alt=hit?0:(1-ease((u-.61)/.39))*123;
       const tip=point(b.x,b.z,alt),head=point(b.x,b.z,alt+38*(hit?1-u:1));
       const crest={x:head.x,y:head.y-8*d};
       const left={x:head.x-r,y:head.y},right={x:head.x+r,y:head.y};
       poly(c,[tip,left,crest,right],'#407bda','#c1fcff',1);
       poly(c,[tip,left,crest],ice);
       line(c,white,crest.x,crest.y,tip.x,tip.y,1);
       if(hit&&!reduce){
         for(let j=0;j<4;j++){
           const r=(7+22*u)*d,ang=j*1.57+i;
           px(c,j%2?ice:white,q.x+r*cos(ang),q.y+r*.3*sin(ang)-r*3*(1-u),2,4);
         }
       }
     }
     c.restore();
   }
 }
 for(const m of g.mobs)if(m.plan){
   const frozen=m.plan.kind==='ice',f=1-m.tell/m.wind;
   footprint(m.plan,1,frozen?'#60cfff':danger);
   footprint(m.plan,f,m.tell<13?white:frozen?ice:sun);
   if(frozen)shards(m.plan,f,false);
   if(m.plan.kind==='blink')fold(c,m.plan,m.tell,point,motion,reduce);
 }
 for(const wave of a.pulses){
   c.save();c.globalAlpha=wave.life/16;footprint(wave,1,wave.kind==='ice'?ice:'#ffed9b');c.restore();
   if(wave.kind==='ice')shards(wave,1-wave.life/16,true);
   if(wave.zones&&!reduce&&wave.kind!=='ice'){
     const v=1-wave.life/16;
     for(const zone of wave.zones){
       const {x,z,yaw,reach,width}=zone;
       c.save();c.globalAlpha=(1-v)*.76;
       if(width>PI){
         const end=point(x+cos(yaw)*reach,z+sin(yaw)*reach,8+16*v),start=point(x,z,6);
         if(min(start.depth,end.depth)>96){
           line(c,danger,start.x,start.y,end.x,end.y,7);
           line(c,white,start.x,start.y,end.x,end.y,2);
         }
       }else{
         for(let i=0;i<14;i++){
           const u=yaw+(2*i/14-1)*width,r=reach*(.7+.3*v);
           const w=point(x+cos(u)*r,z+sin(u)*r,3+22*sin(v*PI)*sin(i*43)**2);
           if(w.depth>95)px(c,i%3?sun:white,w.x,w.y,3,4+w.s*7);
         }
       }
       c.restore();
     }
   }
 }
 for(const h of g.heroes)if(h.rushTrail?.length){
   // A pair of bright tracks in perspective. The target and warning stay
   // visible between the rails even with the camera at point blank.
   c.save();
   for(const [i,v] of h.rushTrail.entries()){
     const next=h.rushTrail[i+1]||h,age=h.age-v.age;
     c.globalAlpha=(1-age/7)*(reduce?.55:1);
     for(const side of [-1,1]){
       const left=side*12,track=o=>point(o.x-dz*left,o.z+dx*left,2);
       const u=track(v),w=track(next);
       if(u.depth<66||w.depth<66)continue;
       line(c,h.rushColor,u.x,u.y,w.x,w.y,3);
       if(!reduce){
         const height=side===1?17:28;
         const b=at(v,height),e=at(next,height);
         line(c,i%2?white:h.rushColor,b.x+side*17*b.s,b.y,e.x+side*17*e.s,e.y,2);
       }
     }
   }
   c.restore();
 }
 for(const mark of a.impacts)floorShock(c,mark,t-mark.t,at,reduce);
 drawRifts(c,a.call,point,motion);
 const actors=[...g.objects.filter(o=>!o.active),...g.mobs,...g.heroes].map(b=>({b,...at(b)}));
 actors.sort((l,r)=>r.depth-l.depth);
 for(const q of actors){
   const {b,x,y,s}=q;
   if(q.depth<104||x< -90||x>730||y>383)continue;
   c.save();c.translate(x,y);
   const heroUnit=b.kit!=null&&g.heroes.includes(b);
   const radius=(b.boss?37:heroUnit?16:10)*s;
   c.fillStyle='#08091ea6';c.beginPath();c.ellipse(0,0,radius,round(radius*.22),0,0,tau);c.fill();
    if((heroUnit||b.type!=null)&&b.y<308)c.translate(0,round((b.y-308)*s));
   if(heroUnit){
     const size=s*(b===p?1.28:1.08);
     if(b!==p&&s>1.65)c.globalAlpha=.53;
     if(b===p){
       c.save();c.translate(-x,-y);actionTrail(c,b,q,stance,at,t,reduce);c.restore();
     }
     c.scale(size,size);hero(c,b,motion,b===p?stance:undefined);
     MugenSquad.badge(c,g,b,motion);
   }else if(b.type!=null){
     const size=s*(b.boss?(b.rival?1.17:1.08):1);
     c.save();
     // Telegraph on the back foot, then carry the shoulder through the
     // strike. Recoil is visual: the damage volume stays on the floor mark.
     if(!reduce&&b.lord==null){
       const r=b.reaction,dt=r?t-r.t:100;
       const flinch=dt<11?(1-dt/11)**2*r.force:0;
       const wind=b.plan?ease(1-b.tell/b.wind):0;
       const swing=b.swing?sin(PI*b.swing/18):0;
       const side=x>at(p).x?1:-1;
       c.translate(round((7*flinch+5*wind-7*swing)*side*size),round(-3*flinch*size));
       c.rotate(side*(.105*flinch+.08*wind-.11*swing));
     }
     if(!reduce&&b.plan?.kind==='blink'){
       const frame=b.tell-b.plan.arrival;
       if(abs(frame)<8)c.globalAlpha=.35+.65*abs(frame)/8;
     }
     if(b.lord!=null)model(c,b,q,point,motion,reduce);
     else{c.scale(b.face*size,size);MugenBeasts.draw(c,b,t)}
     c.restore();
     c.save();c.scale(size,size);MugenSquad.badge(c,g,b,motion);c.restore();
     if(b.boss){
       const y1=-min(60*size,88);
       for(const d of [-1,1])for(const k of [-1,1]){
         px(c,ice,d*31*size,y1+11*k,2,-k*5);
         px(c,ice,d*31*size,y1+11*k,-d*6,2);
       }
       if(b.broken||b.exposed||b.plan){
         const tip=b.broken?pick('破势  ×1.35','STAGGER ×1.35'):b.exposed?pick('反击！','PUNISH'):pick(b.plan.zh,b.plan.en);
         const wide=b.lord!=null||b.plan?.zones,dx=wide?max(100,round(size*72)):round(37*size)+27;
         const face=x+dx>575?-1:1;
         text(c,tip,dx*face,-24*size,b.plan?sun:ice,compact?17:13,wide?118:100);
         if(wide&&b.plan){
           const progress=1-b.tell/b.wind;
           px(c,ink,dx*face-37,13-24*size,74,5);
           px(c,b.tell<11?white:b.plan.kind==='ice'?ice:danger,dx*face-36,14-24*size,72*progress,3);
         }
       }
     }else{px(c,ink,-18,-57*s,36,4);px(c,danger,-17,-57*s,34*b.hp/b.maxHp,3)}
   }else if(b.kind==='valor'){
     c.scale(s,s);core(c,motion);
   }else{
     c.scale(s,s);px(c,ink,-8,-17,16,16);px(c,b.kind==='cell'?ice:'#ff7295',-6,-15,12,12);
     px(c,white,-4,-10,8,2);px(c,white,-1,-13,2,8);
   }
   c.restore();
 }
 for(const h of g.heroes){
   const q=at(h);
   if(q.depth>92)fields(c,h,q,at,t);
 }
 let marker;
 if(p.hp&&!g.coop){
   const q=at(p);
   const clear=stance.mass||stance.twirl?18:0;
   marker=MugenView.leader(c,q.x-clear,g.prompt?139:max(119,q.y-55*q.s*1.28),motion,g.prompt?1:1.35);
 }
 for(const shot of g.shots){
   const q=at(shot,308-shot.y);if(q.depth<60)continue;
   const l=point(shot.x-shot.vx,shot.z-shot.vz,308-shot.y+shot.vy);
   if(MugenSquad.drawShot(c,{...shot,x:q.x,y:q.y,vx:q.x-l.x,vy:q.y-l.y},t))continue;
   line(c,shot.color,q.x,q.y,l.x,l.y,5);px(c,white,q.x-2,q.y-2,4,4);
 }
 for(const item of g.itemEffects){
   const q=item.follow?at(item.h):point(item.x,item.z);
   if(q.depth<100)continue;
   c.save();c.translate(q.x,q.y);c.scale(q.s*.82,q.s*.82);
   MugenItemFX.single(c,item,t,reduce);c.restore();
 }
 for(const mark of a.impacts)contactFX(c,mark,t-mark.t,at,reduce);
 if(!reduce)for(const wave of a.pulses)if(wave.kind==='blink')riftCut(c,wave,point);
 // Combine simultaneous pellets in the overlay only. Keep separate lanes
 // for allies so their chip damage doesn't cover the boss's wind-up.
 const hits=new Map();
 for(const e of g.effects){
   if(e.damage){
     const d=e.damage,key=d.victim+'/'+Number(d.cpu)+'/'+e.life+'/'+d.feedback;
     hits.set(key,{e,total:(hits.get(key)?.total||0)+d.amount});
     continue;
   }
   const q=at(e,308-e.y);
   if(q.depth<84)continue;
   c.save();c.globalAlpha=min(1,e.life/10);
   if(e.kind==='label')text(c,e.text,q.x,max(105,MugenView.labelY(marker,q.x,q.y)),e.color,compact?16:13);
    else if(e.kind==='shout')text(c,e.text,max(90,min(q.x,550)),max(116,q.y),e.color,e.life>28?39:33,190);
   else if(e.kind==='spark')px(c,e.color,q.x,q.y,3,4);
   else if(e.kind==='arc'){
     const dst=point(e.tx,e.tz??a.lane(e.tx),308-e.ty);
     if(dst.depth>84)line(c,e.color,q.x,q.y,dst.x,dst.y,2);
   }
   else{
     const r=q.s*(e.r||34)*(1-e.life/e.total);
     c.beginPath();c.strokeStyle=e.color;c.lineWidth=2;c.ellipse(q.x,q.y,r,r*.25,0,0,tau);c.stroke();
   }
   c.restore();
 }
 const lanes=new Map();
 for(const {e,total} of Array.from(hits.values()).reverse()){
   const {victim,cpu,feedback}=e.damage;
   const q=at(e,308-e.y);
   if(q.depth<84)continue;
   const lane=victim+'/'+Number(cpu),i=lanes.get(lane)||0;
   if(i>=3)continue;
   lanes.set(lane,i+1);
   const size=(compact?16:14)-(cpu?3:0);
   const dir=q.x<104?1:q.x>536?-1:cpu?-1:1;
   const x=min(615,max(25,q.x+dir*(min(65,26+q.s*21)+i*4)));
   const y=min(285,max(105,MugenView.labelY(marker,x,q.y))+(i+(cpu?1:0))*(size+3));
   c.save();c.globalAlpha=min(1,e.life/10)*(cpu?.78:1)*(1-i*.17);
   text(c,total+feedback,x,y,e.color,size,50);c.restore();
 }
 if(g.coop)MugenView.nameplates(c,g,h=>{
   const q=at(h),off=q.depth<104||q.y>383;
   return {x:off?(q.x<320?-1:641):q.x,y:q.y-55*q.s*(h===p?1.28:1.08)-14};
 },compact);
 for(const m of g.mobs)if(m.plan?.kind==='blink')foldCue(c,m,p,compact,g.coop,reduce,g.banner);
 if(!compact)text(c,pick('W S  进退    A D  绕行','W S  MOVE    A D  CIRCLE'),549,303,ice,12,159);
 c.restore();
}
window.MugenArenaView={draw,core,armor,pose,model};
})();
