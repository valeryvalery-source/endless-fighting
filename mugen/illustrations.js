// Mugen • station counter, card illustrations and field pickups.
// The pen works in native pixels, so small objects stay sharp on a cabinet.
(() => {
'use strict';
const {abs,sin,cos,round,floor,sqrt,min,max,PI}=Math;
const ink='08081d',navy='181632',dusk='28234e',steel='484873',rim='898ab5',silver='c7dcfa',snow='fffde9';
const pool='0c576d',teal='109cc2',ice='46eeff',mint='a4fff9',sea='13775f',green='62ffa8';
const wine='641f42',brick='a63a2e',fire='f24b30',coral='ff8050',peach='ffbea6',gold='ffa920',sun='ffec85';
const plum='511c69',rose='f44579',pink='ff7cc8',night='312579',violet='9659f9',lilac='d59eff';
const both=[-1,1],tau=2*PI;
function paint(c){
 const r=(s,x,y,w=1,h=1)=>{
   c.fillStyle='#'+s;c.fillRect(round(x),round(y),round(w),round(h));
 };
 function line(s,x,y,X,Y,w=1){
   const dx=X-x,dy=Y-y,n=max(1,round(abs(dx)),round(abs(dy))),a=floor(w/2);
   c.fillStyle='#'+s;
   for(let i=0;i<=n;i++)c.fillRect(round(x+dx*i/n)-a,round(y+dy*i/n)-a,w,w);
 }
 function slab(s,x,y,w,h,k=2){
   r(s,x+k,y,w-2*k,h);
   r(s,x,y+k,k,h-2*k);r(s,x+w-k,y+k,k,h-2*k);
 }
 function p(s,...xy){
   const rows=xy.filter((_,i)=>i%2);
   for(let y=floor(min(...rows));y<max(...rows);y++){
     const cuts=[];
     for(let i=0,j=xy.length-2;i<xy.length;j=i,i+=2){
       const a=xy[j+1],b=xy[i+1];
       if((y<a)!==(y<b))cuts.push(round(xy[j]+(xy[i]-xy[j])*(y-a)/(b-a)));
     }
     cuts.sort((a,b)=>a-b);
     for(let i=0;i<cuts.length;i+=2)r(s,cuts[i],y,cuts[i+1]-cuts[i]);
   }
 }
 function oval(s,x,y,a,b=a){
   for(let i=-floor(b);i<=b;i++){
     const w=round(a*sqrt(1-i*i/(b*b)));
     r(s,x-w,y+i,w*2+1);
   }
 }
 function arc(s,x,y,a,b,start=0,end=1,w=1){
   const n=max(1,round((end-start)*tau*max(a,b)));
   for(let i=0;i<=n;i++){
     const u=tau*(start+(end-start)*i/n);
     r(s,x+a*cos(u)-floor(w/2),y+b*sin(u)-floor(w/2),w,w);
   }
 }
 function star(s,x,y,size=4){
   r(s+'55',x-2,y-2,5,5);r(s,x-size,y,2*size+1,1);r(s,x,y-size,1,2*size+1);
   r(snow,x-1,y-1,3,3);
 }
 function beam(s,x,y,X,Y,w=2){
   line(s+'23',x,y,X,Y,w+8);line(s+'54',x,y,X,Y,w+4);
   line(s,x,y,X,Y,w+1);line(snow,x,y,X,Y,w-1);
 }
 function glow(s,x,y,k){
   const g=c.createRadialGradient(x,y,0,x,y,k);
   g.addColorStop(0,'#'+s);g.addColorStop(1,'#'+s.slice(0,6)+'00');
   c.fillStyle=g;c.fillRect(x-k,y-k,2*k,2*k);
 }
 return {c,r,line,slab,p,oval,arc,star,beam,glow};
}

// TB-7 magazines use aqua tape and an amber tracer stripe in the field.
function box(c,t=0){
 const {r,line,slab,star}=paint(c);
 c.save();
 slab(ink,-15,-18,30,18);slab(pool,-14,-17,28,16);r(ink,-14,-13,28,3);
 r(teal,-12,-17,24,2);r(ice,-10,-17,10);
 for(const d of both){
   const x=d*10;r(dusk,x-2,-18,4,16);r(rim,x-1,-17,2,12);r(silver,x-1,-16,2,3);r(ink,x-1,-10,2);
 }
 r(ink,-8,-20,16,17);r(steel,-7,-18,14,2);
 for(let i=0;i<3;i++){
   const x=i*5-6;
   r(gold,x,-13,3,8);r(coral,x+1,-15,1,2);r(sun,x,-12,1,6);
   r(brick,x,-7,3);r(peach,x,-5,3);
 }
 r(ice,-8,-2,16);
 for(const d of both)line(ice,d*4,-22,0,-20);
 if(t%90<14)star(mint,10,-17,3);
 c.restore();
}

function roundCase(q,x,y,red=false){
 const {r,p,line}=q;
 p(ink,x,y+30,x,y+7,x+5,y,x+10,y+7,x+10,y+30);
 p(red?rose:coral,x+1,y+12,x+1,y+8,x+5,y+2,x+9,y+8,x+9,y+12);
 line(peach,x+3,y+7,x+5,y+3,2);
 r(brick,x+1,y+11,8,18);r(red?fire:gold,x+1,y+12,6,13);
 r(red?peach:sun,x+2,y+12,2,13);r(snow,x+2,y+13,1,5);
 r(gold,x+1,y+27,8,2);r(sun,x+1,y+27,3,2);
}

function gunSprite(q,id){
 const {r,line,p,slab,beam,star}=q;
 const command=id==='command',pistol=command||id==='tb7'||id==='nikolaos';
 const auto=id==='leo'||id==='court',rail=id==='rail',pump=id==='nova';
 const accent=rail?ice:pump?coral:auto?sun:command?pink:id==='nikolaos'?green:gold;
 if(pistol){
   // Chamfered slide, open trigger guard and a polymer grip.
   p(ink,22,11,27,7,34,7,35,10,74,10,76,7,81,7,81,11,88,11,88,22,79,22,76,28,57,28,53,36,43,36,39,47,43,49,40,52,19,52,26,30,30,26,22,25);
   p(steel,30,25,44,26,36,48,22,48);
   p(dusk,32,28,40,28,33,46,24,46);
   for(let k=0;k<4;k++)line(steel,30-k,31+k*4,37-k,31+k*4);
   p(rim,44,24,57,24,52,34,43,34);
   p(ink,46,26,54,26,51,32,43,32);
   line(silver,47,26,48,30,2);
   r(steel,23,49,16,2);r(accent,26,44,9,2);
   r(silver,27,9,5,3);r(accent,77,9,3,3);
   r(steel,76,12,10,8);r(silver,77,13,8);
   p(steel,24,13,27,11,80,11,80,20,74,26,43,26,39,23,24,23);
   r(silver,25,12,53,6);r(snow,28,12,46);r(rim,24,17,56,2);
   r(dusk,45,12,12,4);r(steel,46,13,8,2);r(ink,54,13,2,3);
   r(ink,55,20,20,4);r(accent,56,21,15,2);
   for(let x=29;x<42;x+=4)line(dusk,x,13,x-3,19,2);
   r(gold,30,23,3,2);r(snow,34,21,5);
   r(accent,64,14,12,2);
   if(command){
     p(rose,31,26,41,26,34,47,22,47);
     p(pink,31,26,37,26,30,47,22,47);
     line(snow,30,28,23,45,2);r(snow,22,48,17,2);
     r(pink,25,12,53,8);r(snow,25,12,54,5);r(rose,32,18,45,3);
     for(let i=0;i<4;i++)line(plum,31+5*i,14,27+5*i,20,2);
     r(plum,47,12,9,4);r(pink,49,13,4,2);
     slab(ink,70,21,18,10);r(rose,72,22,14,7);r(snow,72,22,14,3);
     r(ink,80,10,13,13);r(snow,81,12,8,9);r(pink,83,15,9,4);
     star(snow,62,16,6);star(mint,32,34,3);
   }
   return;
 }
 p(ink,4,15,24,17,31,14,54,14,66,18,69,30,51,33,39,33,31,46,21,46,26,30,12,32,10,37,3,37);
 p(steel,6,18,25,19,30,24,11,29,7,35);
 r(rim,5,18,2,16);r(silver,8,19,9,2);r(accent,9,22,10,2);
 p(steel,29,28,37,31,29,44,23,44);
 line(dusk,31,30,26,43,3);
 slab(ink,29,13,40,20);slab(steel,31,15,36,15);
 r(silver,31,16,28,3);r(snow,32,16,24);r(rim,34,19,20,3);
 r(ink,33,22,22,4);r(accent,36,23,12,2);r(rim,34,27,14);
 for(let i=0;i<3;i++)r(dusk,24+i*3,19,2,7);
 if(pump){
   r(ink,61,11,39,8);r(rim,64,13,34,5);r(silver,64,13,33);
   r(ink,88,10,18,16);r(steel,89,12,15,12);
   for(let i=0;i<3;i++)r(ink,91+i*5,14,2,7);
   slab(ink,53,16,36,17);slab(brick,55,18,32,12);r(coral,56,18,30,4);
   for(let i=0;i<7;i++)r(wine,58+i*4,21,2,8);
   for(let i=0;i<4;i++){r(ink,32+i*6,22,5,12);r(fire,33+i*6,23,3,9);r(sun,33+i*6,23,3,3)}
   line(accent,8,25,19,20,2);r(gold,79,14,5,2);
 }else{
   p(ink,44,32,56,31,64,44,50,49);
   p(steel,46,32,54,32,61,43,51,46);
   line(rim,49,34,54,44,2);
   line(accent,52,45,60,42);
   r(ink,54,15,53,12);r(steel,54,16,52,8);r(rim,56,16,46,2);
   r(ink,101,14,8,14);r(rim,102,16,5,10);
   if(rail){
     slab(ink,52,12,36,21);slab(pool,54,14,32,17);
     for(let i=0;i<6;i++){
       r(dusk,56+5*i,15,3,15);r(i%2?ice:teal,56+5*i,16,2,12);
     }
     r(silver,55,15,28,1);beam(ice,54,22,107,22);
   }else{
     slab(ink,54,15,31,14);slab(steel,56,17,26,10);
     for(let i=0;i<5;i++)r(ink,58+i*5,19,2,6);
     r(gold,54,26,26,2);r(sun,55,17,25);
   }
   r(ink,37,9,16,6);slab(ink,29,5,34,9);
   r(steel,31,7,29,5);r(silver,32,7,23,2);
   r(accent,59,6,3,7);r(rim,34,5,3,8);r(rim,50,5,3,8);
   if(id==='court'){
     p(gold,34,19,39,23,42,17,46,23,51,19,49,28,36,28);
     r(sun,36,26,13,2);r(rose,41,22,3,3);
     line(gold,46,33,51,45,3);r(gold,29,8,3,5);r(sun,66,16,32,2);
     r(gold,102,16,4,10);star(sun,60,9,4);
   }
 }
}

// Station Kiosk. Cool strip lights overhead, warm counter light below.
function market(q){
 const {c,r,line,p,slab,glow}=q;
 r('070b22',0,0,500,112);
 for(let i=0;i<38;i++)r(i<15?'13102f':i<22?'211842':i<29?'322355':'171638',0,i*3,300,3);
 glow('e66af238',238,70,83);
 for(let i=0;i<34;i++)r('acaedd',i*157%260,3+i*63%58);
 for(let i=0;i<24;i++){
   const x=i*14,y=51+i*i*7%30;
   r('0e1232',x,y,15,42);
   r(dusk,x+2,y-3,8,3);
   r('11112d',x+8,y-9,2,10);
   if(i%3===0)r(rose,x+8,y-9,2);
   for(let j=0;j<5;j++)r((i+j)%3?'3e3374':'508abb',x+2,y+3+5*j,3+j%2*4,2);
 }
 for(let i=0;i<14;i++){
   const x=i*21,y=70+i*13%24;
   r(ink,x,y,23,44);r(dusk,x,y,23,2);
   r(pool,x,y+3,2,13);r(i%3?plum:teal,x+5,y+6,10,2);
 }
 for(let j=0;j<5;j++){
   const x=j*54;
   r(ink,x,3,3,94);r(dusk,x,3,1,94);
 }
 r(ink,0,33,260,3);r(dusk,0,36,260);
 for(let k=0;k<22;k++)r('070824'+(k<14?'be':['bc','ae','9c','90','80','70','60','50'][k-14]),k*12,0,12,112);
 // Backlit pegboard and hardware rails.
 r(ink,246,0,254,112);
 for(const x of [251,329,408]){
   r('211c44',x,0,76,99);
   for(let j=0;j<16;j++)for(let i=0;i<14;i++)r('0d102a',x+4+i*5,6*j+4,2,2);
   for(const y of [0,34,66,91]){
     r(ink,x-1,y,79,5);r(steel,x,y+1,76);r(pool,x,y+4,76);
     if(y===34||y===66){r(teal,x+4,y+4,68);r(ice,x+11,y+4,38)}
   }
 }
 for(const [x,y,name] of [[251,1,'rail'],[251,33,'nova'],[409,3,'leo'],[409,35,'tb7']]){
   c.save();c.translate(x,y);c.scale(.66,.59);
   gunSprite(q,name);c.restore();
 }
 for(let i=0;i<3;i++){
   const x=271+i*23;
   r(ink,x-6,68,17,23);r(steel,x-5,69,15,3);r(dusk,x-5,74,15,15);
   r(rim,x,70,6);r(gold,x-2,77,4,8);
 }
 for(let i=0;i<4;i++){
   const x=416+i*18;
   slab(ink,x,70,17,23);r(steel,x+3,71,11,3);r(rim,x+4,72,4);
   r(i%2?wine:pool,x+2,76,12,12);r(i%2?coral:ice,x+4,76,3,11);
   r(ink,x+6,80,8,5);r(sun,x+8,81,3,2);
 }
 // Struts, insulated cable, light bar and striped safety edges.
 for(const x of [238,325,396,486]){
   r(ink,x,0,14,101);r(dusk,x+2,0,9,92);r(steel,x+3,0,2,92);
   for(const y of [7,32,59]){
     r(ink,x+1,y,11,8);r(rim,x+2,y,9,2);r(pool,x+3,y+4,7,2);
   }
   r(rose,x+7,14,2,11);
 }
 for(let x=170;x<403;x++)r(ink,x,-4+sin((x-170)*.073)*14,2,3);
 r(ink,261,0,137,8);r(steel,274,2,118,4);r(teal,278,5,101,3);
 beamLight(q,279,5,94);
 r('100d29a6',245,0,255,97);
 glow('11f1ff3a',346,12,47);glow('ff476338',474,46,45);
 r(silver,255,8,34,1);r(coral,439,2,41);
 p('102044',0,86,235,86,253,101,253,112,0,112);
 for(let i=0;i<10;i++)line('3b4276',i*23,92,i*23+7,85,3);
 r(ink,0,93,500,19);r('090824cb',0,83,228,12);
 r(dusk,221,93,279,19);r(rim,221,93,279,2);r('382747',227,96,273,6);
 r(ink,232,103,268,9);r(gold,242,103,258,1);
 for(let i=0;i<21;i++)line(i%4?brick:gold,244+i*12,111,249+i*12,106,3);
}
function beamLight({r},x,y,w){
 r(ice,x,y,w,2);r(mint,x+3,y,w-8);
}

// The jacket and face have a small, discrete set of poses. Only the tail
// needs to be animated continuously, even when the display refreshes at 120 Hz.
const poses=new Map();
function keeper(q,t){
 const {c,r,oval}=q;
 const drift=round(1.1*sin(t*.055)),blink=t%184>=174&&t%184<182;
 const twitch=t%161>150;
 // The raised, striped tail twitches independently from the torso.
 for(let i=0;i<59;i++){
   const u=i/59,x=48+19*sin(u*PI*.88)+round(4*sin(t*.06+u*4)*u),y=93-i*.69;
   r(ink,x-7,y,15,7);if(i===58)oval(ink,x,y,7,6);
 }
 for(let i=0;i<59;i++){
   const u=i/59,x=48+19*sin(u*PI*.88)+round(4*sin(t*.06+u*4)*u),y=93-i*.69;
   const s=i>48?peach:i%23<9?brick:gold;
   r(s,x-5,y,11,5);r(i>48?sun:coral,x+4,y,2,5);r(ice,x+6,y,1,3);
   if(i===58)oval(sun,x,y,5,4);
 }

 const tap=t%121>106,glint=t<=16?0:(t-16)%127<9?-1:(t+16)%127<9?1:0;
 const key=[drift,+blink,+twitch,+tap,glint].join('.');
 if(!poses.has(key)){
   const sprite=document.createElement('canvas');
   sprite.width=128;sprite.height=108;
   const ctx=sprite.getContext('2d');ctx.translate(64,0);
   figure(paint(ctx),blink,twitch,glint,tap,drift);
   if(poses.size>=18)poses.delete(poses.keys().next().value);
   poses.set(key,sprite);
 }
 c.drawImage(poses.get(key),-64,0);
}
function figure({c,r,p,slab,oval,line,arc,star},blink,twitch,glint,tap,drift){
 // Padded jacket with fur trim, shoulder straps and a brass insignia.
 p(ink,-56,94,-55,80,-46,67,-19,57,19,55,47,65,56,79,58,95);
 p('162448',-54,90,-51,77,-43,68,-20,62,18,60,43,67,55,80,55,94,-54,94);
 p('24527a',-49,79,-43,71,-22,64,37,67,49,75,51,86,42,82,45,87,31,93,-35,93);
 p('103050',-34,83,4,68,35,84,50,90,48,95,-36,95);
 for(const d of both){
   c.save();c.scale(d,1);
   p(ink,23,63,35,64,44,71,32,94,17,94);
   p(brick,26,65,35,66,40,72,29,94,21,94);
   line(gold,36,69,26,91,2);line(peach,36,70,33,76);
   slab(ink,25,79,10,9);slab(rim,26,80,8,7,1);r(steel,28,82,4,4);
   line(ice,37,65,47,70,2);line(teal,47,71,52,79,2);
   c.restore();
 }
 r(silver,-1,79,3,15);r(steel,0,80,2,12);
 for(let i=0;i<4;i++)r(ink,-1,81+3*i,2);
 oval(ink,14,85,7);oval(gold,14,85,6);oval(wine,14,85,4);
 star(sun,14,85,4);
 p(ink,-32,60,-35,72,-23,83,-9,75,16,78,31,66,28,59);
 p(brick,-31,60,-32,71,-24,80,-9,73,15,76,26,66,24,60);
 p(fire,-28,63,-30,71,-21,76,-9,70,12,74,22,65,16,62);
 line(coral,-24,74,-8,69,2);line(coral,29,64,9,74);
 c.save();c.translate(0,drift);
 // Ears and face. Both goggle lenses sit above the eyes.

 for(const d of both){
   c.save();c.scale(d,1);
   const ty=d>0&&twitch?9:2;
   p(ink,13,16,32,ty,37,ty,40,39,29,36);
   p(brick,16,17,33,ty+2,35,ty+2,37,35,24,34);
   p(gold,18,18,32,ty+5,34,ty+6,36,32,26,32);
   p(wine,21,22,31,ty+11,33,ty+11,35,33,24,30);
   p(rose,25,24,31,ty+14,32,ty+14,33,29);
   line(d<0?sun:mint,35,ty+5,37,28,2);
   c.restore();
 }
 p(ink,-39,32,-27,17,-17,12,12,11,29,18,37,33,44,38,40,39,46,49,39,49,43,55,33,56,23,65,4,70,-17,68,-33,60,-45,52,-40,50,-45,48,-40,42,-44,40);
 p(brick,-37,34,-27,20,24,16,36,36,40,38,36,39,42,46,36,46,39,52,29,54,20,63,5,67,-16,66,-31,59,-40,53,-36,51,-41,47,-37,43,-40,40);
 p('f58635',-36,34,-27,20,24,16,35,37,30,40,37,47,29,48,31,56,22,58,16,62,-14,64,-29,57,-38,53,-33,49,-39,47,-35,43,-38,40);
 p(gold,-30,32,-18,21,18,21,27,32,22,43,18,49,-22,48,-31,45);
 // Tabby markings and crescent cheeks.
 for(const d of both){
   c.save();c.scale(d,1);
   p(brick,22,38,35,36,38,40,26,42);
   p(brick,24,45,33,44,37,48,29,47);
   p(peach,3,51,22,51,33,49,30,52,37,54,19,63,9,65,-3,65);
   p('fff1bf',3,51,22,51,31,50,26,54,32,54,15,61,-3,62);
   c.restore();
 }
 p(sun,-1,31,4,38,4,44,12,51,-12,53,-5,44,-4,38);
 p(brick,-7,29,5,30,-1,42);
 for(const d of both) {
   c.save();c.translate(d*16-3,44);
   line(brick,d*-6,-4,d*5,-8,3);
   if(blink)line(ink,-5,1,5,1,2);
   else{
     oval(ink,0,0,5,6);oval('0d3950',-1,0,4,4);oval(ink,-2,-1,3,3);
     r(ice,-1,3,3,2);r(snow,-3,-4,3,3);r(mint,2,-2);
   }
   c.restore();
 }
 // Little muzzle and the three-point grin.
 p(ink,-9,50,2,50,-2,55,-5,55);r(brick,-7,51,6,1);r(peach,-6,50,3);
 line(ink,-4,54,-4,56);line(ink,-4,56,-9,58);line(ink,-9,58,-13,56);
 line(ink,-4,56,1,58);line(ink,1,58,5,56);
 for(const d of both){
   line(peach,19*d,53,45*d,49);line(peach,17*d,55,40*d,59);
   r(brick,14*d-4,53,2);r(brick,11*d-4,55,2);
 }
 // Brass goggles and a side-mounted communicator.
 line(ink,-38,27,37,28,10);line(steel,-37,24,37,25,3);
 r(gold,-6,21,12,6);r(dusk,-4,24,8,2);
 for(const d of both){
   c.save();c.translate(d*16-2,23);
   oval(ink,0,0,16,14);oval(gold,0,-1,14,12);oval(brick,0,1,14,11);
   oval(sun,0,-2,13,11);oval(ink,0,0,12,10);oval('073251',0,0,10,9);
   oval('0d6491',1,-2,9,6);oval(teal,-2,-3,7,5);
   arc(ice,0,-1,9,8,.54,.96,2);
   p('67faff',-7,3,-2,-7,4,-7,-3,5,-5,6);
   line(snow,-6,1,-2,-6,2);line(ice,1,3,5,-4,2);
   arc('582971',0,1,8,7,.04,.43,2);
   r(snow,5,3,2,2);r(sun,11,-6,2,3);
   if(d===glint)star(snow,-5,-7);
   c.restore();
 }
 slab(ink,33,22,12,24,3);r(steel,35,25,8,18);r(ice,40,25,2,13);
 line(ink,42,41,36,59,3);line(ink,36,59,20,63,3);
 slab(ink,12,59,12,7);r(rim,15,60,6);r(ice,16,62,5,2);
 c.restore();
 // Paws on the counter, left one drums its claws.
 for(const d of both){
   c.save();c.translate(37*d,d===-1&&tap?-3:0);
   oval(ink,0,91,13,10);oval('bf6141',0,91,11,8);oval(sun,0,89,10,6);
   for(let i=-1;i<=1;i++){
     oval(peach,6*i,93,5,5);oval(snow,6*i,92,4,4);
     if(i<1)r('cd7846',6*i+3,93,1,4);
   }
   c.restore();
 }
}
let counter;
function stall(c,t=0){
 c.save();c.imageSmoothingEnabled=false;
 if(!counter){
   counter=document.createElement('canvas');counter.width=500;counter.height=112;
   market(paint(counter.getContext('2d')));
 }
 c.drawImage(counter,0,0);
 const q=paint(c),{r,line,glow,star,slab}=q;
 for(let i=0;i<27;i++){
   const y=(i*29+t*2)%86,x=(i*131+260-floor(y/3))%244;
   line('75bde32a',x,y,x-1,y+3);
 }
 for(const x of [279,428]){
   r(pool,x,38,32,2);r(ice,x+t%20,38,13,2);
 }
 c.save();c.translate(357,0);keeper(q,t);c.restore();
 // Rounds, contact terminal and a neon charge reader sit on the counter.
 for(let i=0;i<3;i++){
   c.save();c.translate(277+i*9,73);c.scale(.78,.78);roundCase(q,0,0,i===2);c.restore();
 }
 slab(ink,433,76,43,23);r(steel,435,78,39,18);r(rim,437,79,33);
 r(ink,438,81,32,12);
 for(let i=0;i<12;i++){
   const h=2+round((1+sin(.1*t+2*i))*3);
   r(i===9?gold:ice,441+2*i,91-h,1,h);
 }
 for(let i=0;i<3;i++)r(floor(t*.05)%3===i?sun:brick,438+5*i,94,3);
 glow('fca44033',301,89,29);glow('3dfaea22',449,89,23);
 if(t%99<14)star(sun,283,83,3);
 c.restore();
}

function symbol(q,id){
 const {c,r,line,slab,p,oval,arc,star,beam,glow}=q;
 // Symmetric sprites use both passes, with the second drawn on the reflected grid.
 const pair=fn=>{
   c.save();fn();c.translate(112,0);c.scale(-1,1);fn();c.restore();
 };
 const plus=(x,y,k,s)=>{
   for(const d of [2,0]){
     const color=d?ink:s;
     r(color,x-3-d,y-k-d,6+d*2,k*2+d*2);
     r(color,x-k-d,y-3-d,2*k+d*2,6+d*2);
   }
   r(snow,x-2,y-k+1,2,k);r(snow,x-k+1,y-2,k*2-2,2);
 };
 const gem=(x,y,k,s,h)=>{
   p(ink,x,y-k-2,x+k+2,y,x,y+k+2,x-k-2,y);
   p(s,x,y-k,x+k,y,x,y+k,x-k,y);
   p(h,x,y-k,x+k,y,x-k,y);p(snow,x,y-k,x,y,x-k,y);
   p(ink+'66',x,y,x+k,y,x,y+k);
 };
 const burst=(s,k=12)=>{
   for(let i=0;i<k;i++){
     const a=tau*i/k,w=round(1.9+cos(4*a));
     line(s,56+19*cos(a),28+14*sin(a),56+34*cos(a),28+22*sin(a),w);
   }
 };
 switch(id){
 case 'ammo':
   for(let i=0;i<5;i++)roundCase(q,30+11*i,5+abs(i-2)*2);
   slab(ink,23,26,66,23);slab(pool,25,28,62,18);
   r(teal,26,28,60,4);r(ice,28,28,56);r(navy,26,34,60,2);
   pair(()=>{r(ink,31,26,7,22);r(rim,32,27,4,18);r(silver,32,27,4,5);r(ink,33,38,2,2)});
   for(let x=44;x<65;x+=7)line(sun,x+4,37,x,43,3);
   break;
 case 'med':
   slab(ink,41,5,30,15);slab(rim,43,7,26,10);r(navy,48,10,16,9);
   slab(ink,26,13,60,37,5);slab(sea,28,15,56,32,4);slab(green,28,15,56,12,4);
   r(mint,32,15,48,2);r(pool,28,29,56,3);
   pair(()=>{slab(ink,33,24,8,13);r(silver,35,26,4,8);r(rim,35,30,4,3);r(ice,31,40,10,3)});
   plus(56,31,12,snow);break;
 case 'expand':
   p(ink,30,6,59,6,59,22,66,45,38,51,31,29);
   p(steel,32,8,57,8,57,23,63,43,40,48,34,29);
   for(let x=36;x<57;x+=7){r(navy,x,13,4,12);line(navy,x+2,25,x+7,42,4);r(rim,x,13,1,12)}
   r(silver,32,9,25,2);line(ice,39,46,61,41,2);plus(73,25,12,green);break;
 case 'pierce':
   p(steel,63,4,74,12,74,44,63,52);r(rim,64,8,2,40);
   for(let y=12;y<48;y+=6)r(silver,69,y,3,2);
   for(let i=-1;i<=1;i++)line(i?fire:sun,11+i*6,28+i*8,48,28+i*6,2);
   slab(wine,31,17,35,23);r(gold,33,19,30,18);r(sun,33,21,30,5);r(snow,33,22,30,2);
   r(coral,33,33,30,4);r(brick,36,19,3,18);
   p(fire,60,17,88,23,100,28,88,33,60,39);p(peach,62,19,98,28,62,27);star(sun,74,23,7);break;
 case 'burn':
   p(wine,59,1,72,23,76,16,80,37,70,49,56,53,39,49,32,38,36,21,43,29,42,15,51,5,52,20);
   p(fire,59,3,67,19,66,30,75,20,77,37,67,47,56,51,42,47,34,38,36,25,44,34,44,17,49,10,51,23);
   p(gold,59,14,64,27,63,36,72,31,68,43,58,50,46,46,39,37,49,40,50,28);
   p(sun,59,25,59,43,65,39,60,48,52,48,47,39,53,40);star(snow,55,44,3);
   r(coral,33,15,3,5);r(gold,72,8,3,5);break;
 case 'ice':
   for(let i=0;i<6;i++){
     const a=i*PI/3-PI/2,ray=(x,y,X,Y,s,k)=>line(s,56+x*cos(a)-y*sin(a),28+x*sin(a)+y*cos(a),56+X*cos(a)-Y*sin(a),28+X*sin(a)+Y*cos(a),k);
     for(const k of [5,3,1]){
       const s=k===5?pool:k===3?ice:snow;
       ray(0,0,23,0,s,k);
       for(const d of both)ray(12,0,18,7*d,s,k);
     }
   }
   gem(56,28,8,teal,mint);star(mint,29,21);star(ice,84,38);break;
 case 'chain':
   for(const d of both){
     const x=56+29*d;
     oval(teal,x,28,7);oval(ice,x,28,5);star(snow,x,28,6);
     beam(ice,x,28,x-9*d,21);beam(ice,x-9*d,21,x-13*d,31);beam(ice,x-13*d,31,56,28);
   }
   p(brick,56,4,77,4,61,23,76,23,39,53,49,32,35,32);
   p(gold,57,5,73,5,57,25,70,25,43,48,54,29,39,29);
   p(sun,57,5,66,5,48,27,40,27);line(snow,58,6,42,26,2);break;
 case 'echo':
   pair(()=>{
     for(let i=0;i<3;i++){
       const x=58-9*i;
       arc(pool,x,28,20,25,.35,.65,6);arc(i?ice:mint,x,28,20,25,.35,.65,3);
     }
     for(let i=0;i<3;i++){const k=[15,10,6][i];r(ice,54-i*5,28-k,3,2*k);r(snow,54-i*5,28-k,1,k)}
   });break;
 case 'fury':
   burst(fire);
   p(brick,56,14,78,6,75,24,69,42,56,49,43,42,37,24,34,6);
   pair(()=>{
     p(fire,56,16,37,9,45,21,39,20,43,34,56,45);
     p(ink,55,28,41,21,46,33,55,34);line(sun,45,25,52,30,3);
     p(sun,56,37,48,34,51,40,56,44);
   });star(sun,56,16);break;
 case 'blood':
   pair(()=>{
     p(wine,56,13,47,6,35,7,28,14,28,26,56,51);
     p(rose,56,16,46,9,37,9,30,16,30,24,56,47);
     line(pink,34,16,39,11,3);r(peach,35,15,5,3);
     p(ink,56,24,38,21,43,39,47,29,56,34);
     p(snow,39,22,46,24,43,35);
   });r(fire,67,39,3,7);oval(coral,68,46,2,3);break;
 case 'focus':
   arc(gold,56,28,29,21,.1,.9,2);arc(sun,56,28,30,20,.45,.72,2);
   for(const y of [6,46]){slab(brick,36,y,40,6);r(gold,38,y,36,3);r(sun,39,y,29)}
   for(const d of both){
     const y=28+16*d;
     p(pool,40,y,72,y,56,29-3*d);
     line(ice,41,y,56,28,2);line(mint,71,y,56,28,2);
   }
   p(gold,45,15,67,15,56,26);r(sun,55,23,2,18);p(sun,44,44,56,37,68,44);
   star(snow,69,13);break;
 case 'relay':
   for(let i=0;i<2;i++){
     c.save();if(i){c.translate(112,56);c.scale(-1,-1)}
     p(i?teal:sea,20,27,36,14,64,14,59,4,90,19,61,32,65,24,39,24);
     p(i?ice:green,24,24,37,14,67,14,61,6,87,18,35,18);
     r(mint,38,14,30,2);c.restore();
   }
   break;
 case 'ult':
   burst(rose,20);
   pair(()=>{
     p(rose,56,3,62,17,76,9,66,22,90,28,66,34,76,46,62,39,56,53);
     p(pink,56,6,61,23,85,28,61,33,56,50);
     p(snow,56,11,59,25,77,28,59,31,56,46);
   });gem(56,28,7,gold,sun);break;
 case 'gun':
   for(let k=0;k<3;k++){
     const x=29+k*11;
     p(k?gold:coral,x,13,x+10,13,x+21,27,x+10,41,x,41,x+11,27);
     line(sun,x+10,14,x+20,27,2);
   }
   roundCase(q,71,10);star(sun,78,15);break;
 case 'skill':
   pair(()=>{
     p(night,56,22,44,16,26,14,26,42,44,44,56,50);
     p(lilac,56,20,45,15,30,11,30,38,46,41,56,46);
     p(snow,54,20,34,13,34,36,54,42);
     for(let i=0;i<3;i++)line(violet,36,21+5*i,47,24+5*i,2);
   });gem(56,18,13,violet,lilac);star(sun,54,14);break;
 case 'luck':
   for(let i=0;i<4;i++){
     const x=[33,78,71,51][i],y=[35,36,20,27][i],k=i===3?18:11;
     oval(brick,x,y+3,k);oval(gold,x,y,k);arc(sun,x,y,k-2,k-2,.4,.9,2);arc(brick,x,y,k-4,k-4);
     gem(x,y,k/2,gold,sun);
   }
   star(sun,35,15,6);star(sun,76,31);break;
 case 'arcade':
   slab(ink,24,32,64,19);slab(violet,26,33,60,15);slab(lilac,26,33,60,8);
   r(night,28,41,56,5);r(ice,34,42,17,2);
   for(let i=0;i<2;i++){const x=65+12*i;oval(brick,x,35,5,3);oval(i?gold:fire,x,32,5,3);r(sun,x-3,30,4,2)}
   oval(ink,43,36,11,4);r(steel,39,13,8,23);r(silver,40,13,3,21);
   oval(wine,43,16,12);oval(rose,43,14,10);oval(pink,40,12,6,5);star(peach,39,11);break;
 case 'shield':
   pair(()=>{
     p(teal,56,4,80,10,76,32,69,44,56,52);
     p(mint,56,4,80,10,74,30,71,14,56,10);
     p(pool,56,11,73,16,69,35,56,46);
     p(ice,56,11,68,15,62,35,56,46);
   });gem(56,25,8,teal,mint);star(snow,74,12);break;
 case 'shock':
   for(let k=0;k<3;k++){arc(k?gold:fire,56,40,41-10*k,10-k*3,0,1,2)}
   pair(()=>{
     p(fire,56,39,56,8,64,27,83,14,72,32,92,29,66,40);
     p(sun,56,42,56,14,61,33,74,23,66,37,80,34);
   });star(snow,56,36,7);break;
 case 'river':case 'james':case 'zoe':case 'lee':{
   const color={river:silver,james:gold,zoe:violet,lee:fire}[id];
   if(id==='zoe'){arc(lilac,56,26,34,20,.28,.83,2);star(lilac,25,19)}
   if(id==='james')burst(coral);
   slab(ink,39,19,39,31,4);slab(steel,41,20,35,28);
   r(dusk,41,40,35,7);r(color,41,42,35,3);
   for(let i=0;i<4;i++){
     const x=34+11*i,y=[12,7,8,13][i];
     slab(ink,x,y,13,24,3);slab(color,x+2,y+2,9,20);
     r(snow,x+3,y+3,5,2);r(navy+'75',x+2,y+13,9,9);r(navy,x+2,y+16,9);
   }
   slab(ink,28,23,28,15,4);slab(color,30,25,24,10,3);r(snow,34,26,16,2);
   gem(61,35,7,color,silver);break;
 }
 case 'sample':
   p(steel,16,34,89,6,96,21,23,49);
   p(silver,16,34,89,6,93,17,21,45);
   line(snow,16,34,89,6,2);
   for(let i=0;i<18;i++)line(steel,20+i*4,34-i*1.55,21+i*4,37-i*1.55+(i%4===0?5:0),2);
   line(ice,25,48,93,22,2);star(ice,81,10);break;
 case 'jessie':
   line(steel,21,45,81,10,10);
   line(silver,20,42,80,7,3);line(ink,23,45,37,37,5);
   for(let i=0;i<6;i++)line(i%2?ice:teal,41+i*7,27-i*4,48+i*7,39-i*4,3);
   beam(ice,67,10,79,6);beam(ice,79,6,76,16);beam(ice,76,16,94,11);break;
 case 'scarlett7':
   for(let i=0;i<3;i++){
     c.save();c.translate(56,28);c.rotate((i-1)*.65);
     arc(i?pink:gold,0,0,34,10,0,1,2);oval(sun,34,0,3);c.restore();
   }
   oval(violet,56,28,13);gem(56,28,11,pink,sun);star(snow,51,23);break;
 case 'jessieBolt':
   // Fletching and an electric wake distinguish the bolt from the baton.
   for(const d of both){
     p(teal,34,28,22,28+d*10,7,28+d*10,16,28);
     line(ice,28,28,17,28+d*8,2);
     line(ice,44,28+d*13,62,28+d*11,2);
     line(ice,62,28+d*11,57,28+d*18,2);
     beam(ice,57,28+d*18,82,28+d*9);
     p(pool,72,28,63,28+d*18,101,28);
     p(ice,76,28,68,28+d*14,101,28);
     line(mint,69,28+d*13,100,28,2);
   }
   line(teal,15,28,93,28,6);line(snow,15,28,97,28,2);
   gem(79,28,7,gold,sun);star(sun,79,26);break;
 case 'yangRapier':
   arc(violet,53,26,35,18,.08,.45,2);arc(pink,52,29,36,19,.59,.87,2);
   p(violet,42,29,102,5,46,37);p(silver,42,29,102,5,43,34);
   line(snow,43,30,102,5,2);line(lilac,42,34,97,8);
   line(ink,16,47,43,32,8);line(rose,16,47,43,32,4);
   for(let i=0;i<5;i++)line(silver,20+4*i,43-2*i,22+4*i,46-2*i,2);
   arc(rim,30,34,15,14,.29,.98,4);arc(silver,30,34,15,14,.29,.98,2);
   arc(lilac,39,36,12,10,-.18,.59,3);arc(snow,39,35,12,10,-.18,.59);
   line(rim,33,17,51,46,4);line(snow,32,17,50,46,2);
   gem(44,32,6,rose,pink);gem(15,48,4,violet,lilac);star(snow,76,16,5);break;
 case 'yang':
   for(const d of both){
     arc(lilac,31,28+d*12,12,8,0,1,4);arc(silver,31,27+d*12,12,8);
     line(violet,42,28+d*10,53,28,5);
     p(rim,48,28,74,28-d*14,97,28-d*21,84,28-d*8,58,28+d*2);
     line(snow,54,28,95,28-d*20,2);
   }
   gem(53,28,6,rose,pink);break;
 case 'tony':
   line(ice,15,43,95,9,2);line(steel,29,37,72,18,15);line(mint,28,34,71,15,4);
   line(green,30,38,62,24,5);line(silver,21,29,30,49,5);line(rim,68,13,74,25,6);
   for(let i=0;i<4;i++)line(pool,41+i*6,29-i*2.6,43+i*6,33-i*2.6,2);
   star(green,93,10);break;
 case 'seer':
   pair(()=>{
     p(night,56,13,29,24,21,9,30,40,56,38);
     p(violet,56,12,30,22,23,12,31,34,56,30);
     line(lilac,33,22,55,13,3);
     p(fire,31,21,23,17,19,6,24,10,26,4);line(gold,26,12,29,18,3);
     gem(42,34,6,fire,sun);
   });gem(56,27,13,rose,peach);star(snow,52,23);break;
 case 'lily':
   for(const d of both){
     line(mint,35,28,39,28+d*23);
     p(sea,72,28,65,28+d*15,35,28+d*24,54,28+d*11,65,28);
     line(green,69,28,59,28+d*15,3);line(coral,62,28+d*13,38,28+d*22,4);
     line(rose,54,28+d*16,60,28+d*23,3);
   }
   line(sun,25,28,87,28,2);p(green,82,22,95,28,82,34);gem(69,28,5,rose,sun);break;
 case 'fei':
   arc(brick,34,35,20,12,.45,.94,5);
   arc(gold,34,33,20,12,.45,.94,2);
   arc(steel,52,28,9,8,0,1,6);arc(silver,52,27,9,8,0,1,2);
   arc(rim,75,22,15,15,-.16,.46,9);arc(snow,75,21,17,17,-.16,.46,3);
   p(silver,78,7,90,7,90,18,74,24,81,14);
   line(gold,57,29,66,36,7);gem(54,27,6,fire,sun);break;
 case 'zenith':
   pair(()=>{
     line(ink,23,46,83,8,8);line(brick,23,46,83,8,5);line(peach,22,44,82,6);
     line(gold,23,46,37,37,5);line(sun,22,44,36,35,2);
     line(silver,37,34,40,39,2);star(sun,78,10);
   });break;
 case 'steve':
   slab(ink,39,21,34,10);r(silver,41,22,29,4);
   p(steel,41,30,71,30,66,51,46,51);p(silver,41,28,62,28,59,49,46,49);
   p(ice,51,29,57,29,55,49,51,49);line(snow,44,30,48,47,3);r(navy,45,46,22,2);
   p(rim,41,21,56,3,71,21);p(snow,42,21,56,3,53,21);p(ice,54,20,56,6,60,20);
   star(mint,56,7);star(ice,76,32,5);star(gold,32,17,4);break;
 default:{ // Swords and the crossed blades of the mastery card.
   const great=id==='x',plasma=id==='pan'||id==='panCut';
   const s=plasma?green:great?fire:id==='leoni'?violet:ice;
   if(id==='panCut'){
     arc(sea,46,34,44,22,.49,.96,7);
     arc(green,46,34,44,24,.55,.96,3);arc(mint,46,34,44,25,.61,.95,2);
     arc(green,46,33,35,16,.5,.83,2);
     for(let i=0;i<3;i++)line(green,69+7*i,35-4*i,81+7*i,25-4*i,2);
     star(mint,34,10,5);
   }
   if(id==='blade'){
     line(steel,23,7,84,46,6);line(silver,22,6,83,45,3);line(gold,78,31,65,48,3);
   }
   line(ink,20,47,44,32,10);line(steel,20,47,44,32,6);line(s,18,45,21,50,3);
   if(plasma)beam(green,44,32,84,7,6);
   else{
     const h=great?9:4;
     p(ink,38-h,34-h,71,6,95,3,80,23,41+h,36+h);
     p(steel,39-h,34-h,71,8,92,5,78,22,41+h,34+h);
     p(silver,39-h,34-h,71,8,92,5,40,34);
     line(snow,39-h,34-h,71,8,2);line(s,43+h,34+h,78,21,2);
   }
   line(navy,31,20,50,48,8);line(gold,31,20,50,48,4);line(sun,30,18,49,46,2);
   gem(40,34,6,s,silver);star(s,73,9);break;
 }
 }
}

const glyphs=new Map();
const inks={ammo:gold,med:green,expand:green,pierce:coral,burn:fire,ice,chain:sun,echo:ice,
 fury:coral,blood:rose,focus:gold,relay:green,ult:pink,gun:gold,blade:ice,skill:lilac,
 luck:sun,arcade:rose,shield:ice,shock:gold,nova:coral,rail:ice,tb7:gold,
 command:pink,court:sun,panCut:green,jessieBolt:ice,yangRapier:lilac};
function card(c,id,t=0){
 c.save();c.imageSmoothingEnabled=false;
 const {glow,star}=paint(c);
 if(!glyphs.has(id)){
   const sprite=document.createElement('canvas');
   sprite.width=112;sprite.height=56;
   const q=paint(sprite.getContext('2d'));
   if(['tb7','nikolaos','nova','rail','leo','command','court'].includes(id))gunSprite(q,id);
   else symbol(q,id);
   glyphs.set(id,sprite);
 }
 const col=inks[id]||ice;
 glow(col+'36',56,28,28);
 c.drawImage(glyphs.get(id),0,0);
 if(t%88<12)star(col,96,12,3);
 if((t+46)%88<12)star(col,13,40,3);
 c.restore();
}
window.MugenInk={box,stall,card};
})();
