// World-space machinery. Every anchor is the centre of the device's footprint.
// Warning bars fill from amber to red before the damaging part appears.
(() => {
 'use strict';
 const {sin,cos,round,floor,min,max,atan2,hypot,PI}=Math;
 const still=typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ink='#0c0a20',seam='#282044',steel='#4a4b74',rim='#8088b1',chrome='#cadbfa',white='#fffdeb';
 const pool='#14617c',teal='#13b5c7',cyan='#5cf9ff',mint='#7dffbc',jade='#15cc88';
 const ochre='#ad521d',gold='#ffae2c',sun='#ffef80',wine='#761e3b',red='#f43e3e',heat='#ff8121';
 const sides=[-1,1];

 // Rotate the saw in pixel space. Reuse horizontal runs instead of resampling
 // a rotating canvas and losing the alternating steel and carbide teeth.
 const rotors=Array.from({length:12},(_,f)=>{
  const runs=[];
  for(let y=-15;y<=15;y++){
   let last=null;
   for(let x=-15;x<=15;x++){
    const radius=hypot(x,y),angle=atan2(y,x)/PI*.5+1-f/48;
    const tooth=angle*12%1;
    const edge=tooth<.24?12+tooth*15:16-(tooth-.24)*6;
    if(radius>edge)continue;
    const lit=cos(angle*8*PI);
    const tone=radius<2?white:radius<3?heat:radius<4?wine:radius<5?ink:
     radius<6?(y<0?sun:heat):radius<8?(lit<-.4?ink:red):
     radius<9?seam:radius>edge-1.2?ink:radius>edge-2.2?white:
     radius<10?steel:tooth<.31?chrome:lit<0?rim:steel;
    if(last && last[0]+last[2]===x && last[3]===tone)last[2]++;
    else runs.push(last=[x,y-15,1,tone]);
   }
  }
  return runs;
 });

 function draw(c,o,t){
  const clock=still?0:floor(t),phase=clock*.085;
  const active=!!o.active,p=min(1,max(0,o.pulse||0));
  const w=max(8,round(o.w||56)),x0=-floor(w/2);
  const flash=p>.7 && (still||clock%12<6);
  const alarm=active?heat:p?(flash?sun:red):wine;
  c.save();
  function b(x,y,w,h,color){
   c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
  }
  function glow(x,y,w,h,color){
   b(x-6,y-6,w+12,h+12,color+'10');
   b(x-3,y-3,w+6,h+6,color+'19');
   b(x-1,y-1,w+2,h+2,color+'48');
  }
  function gleam(x,y,r,tone=white){
   b(x-r,y,2*r+1,1,tone);b(x,y-r,1,2*r+1,tone);
   b(x-1,y-1,3,3,tone+'88');
  }
  function dust(y,n,spread,lift,color){
   for(let i=0;i<n;i++){
    const k=(clock+i*13)%36/36;
    const x=round((.77*sin(i*17+1)+.22*cos(i+k*8))*spread);
    b(x,y-k*lift,k<.58?2:1,k<.6?3:1,k<.4?white:color);
   }
  }
  function shadow(radius){
   b(-radius,0,radius*2,2,'#07061b80');
   b(-radius+4,2,radius*2-8,1,'#07061b45');
  }
  function bolt(x,y,s=1,color=white){
   b(x,y-5*s,3*s,2*s,color);b(x-s,y-3*s,3*s,2*s,color);
   b(x-2*s,y-s,5*s,2*s,color);b(x,y+s,2*s,2*s,color);b(x-s,y+3*s,2*s,s,color);
  }
  function plus(y,s,face,shade){
   b(-3*s-1,y-s-1,6*s+2,2*s+2,shade);b(-s-1,y-3*s-1,2*s+2,6*s+2,shade);
   b(-3*s,y-s,6*s,2*s,face);b(-s,y-3*s,2*s,6*s,face);
  }
  function base(width,height,light){
   const left=-floor(width/2);
   shadow(-left+3);
   b(left,-height+2,width,height-2,ink);b(left+2,-height,width-4,2,ink);
   b(left+2,-height+2,width-4,height-4,steel);b(left+2,-height+2,width-4,1,rim);
   b(left+4,-height+3,width-8,height-5,seam);
   for(const x of [left+3,-left-6])b(x,-4,3,2,light);
  }
  function progress(x,y,w,value,color){
   b(x-1,y-1,w+2,5,ink);
   for(let j=0;j<w-1;j+=4){
    const lit=j+.5<w*value;
    b(x+j,y,3,3,lit?color:steel);
    if(lit)b(x+j,y,3,1,white);
   }
  }
  function warning(width,h){
   if(!p || active)return;
   const left=-floor(width/2);
   b(left,-h,width,h,flash?'#ff5a2026':'#ff2b180e');
   for(let i=0;i<h;i+=6){
    const y=-i-3;
    b(left,y,1,3,alarm);b(left+width-1,y,1,3,alarm);
   }
   // Keep the countdown visible even with reduced-motion enabled.
   progress(-12,-10,24,p,alarm);
   b(-4,-h-12,8,11,ink);b(-1,-h-11,2,5,sun);b(-1,-h-5,2,2,sun);
  }

  switch(o.kind){
   case 'switch': {
    const led=active?mint:cyan;
    base(34,8,led);
    b(-10,-35,20,29,ink);b(-8,-31,16,23,steel);b(-6,-25,12,18,seam);
    b(-14,-42,28,27,ink);b(-11,-45,22,3,ink);
    b(-12,-41,24,24,rim);b(-10,-43,20,2,chrome);
    b(-11,-40,22,22,steel);b(-9,-39,18,20,ink);b(-7,-38,14,17,pool);
    b(-6,-36,12,14,seam);
    if(active){
     for(let j=0;j<4;j++)b(-5+j,-31+j,2,2,mint);
     for(let j=0;j<7;j++)b(-2+j,-28-j,2,2,mint);
    }else{
     glow(-4,-33,8,10,cyan);bolt(0,-28,1,white);
     b(-8,-44,16,1,led);
    }
    for(const dir of sides){
     const x=dir*11-1;
     b(x,-38,2,6,led);b(x,-31,2,6,active?pool:teal);
     b(x-1,-18,4,13,ink);b(x,-15,2,8,rim);
     b(x-1,-23,4,5,ink);b(x,-22,2,3,chrome);
     b(x-1,-21,4,active?10:-16,ochre);
     b(x,-21,1,active?10:-16,sun);
    }
    const y=active?-13:-37;
    b(-15,y-3,30,6,ink);b(-13,y-2,26,4,active?pool:ochre);
    b(-11,y-2,22,2,active?jade:gold);
    for(let j=-9;j<=8;j+=4)b(j,y-2,1,3,active?teal:sun);
    progress(-8,-6,16,active?1:p,led);
    break;
   }
   case 'chest': {
    shadow(23);
    const lid=active?-31:-23;
    b(-17,lid-4,34,6,ink);b(-20,lid,40,14,ink);
    b(-16,lid-2,32,3,active?rim:sun);b(-18,lid+1,36,8,active?steel:ochre);
    b(-17,lid+1,34,4,active?seam:gold);
    if(active){
     b(-15,-30,30,13,ink);b(-13,-29,26,10,seam);
     b(-18,-17,36,6,ink);b(-14,-15,28,3,'#131324');
    }
    b(-20,-13,40,12,ink);b(-17,-12,34,10,seam);
    for(const dir of sides){
     const x=dir<0?-18:13;
     b(x,lid+1,5,9,ink);b(x+1,lid+1,3,8,rim);
     b(x+1,lid+1,2,4,chrome);
     b(x,-12,5,12,ink);b(x+1,-12,3,9,active?steel:gold);b(x+1,-5,3,2,active?rim:sun);
     b(x+2,-9,1,2,seam);
    }
    b(-12,-11,24,3,active?steel:ochre);
    if(!active){
     const light=o.key?cyan:gold;
     glow(-17,-15,34,2,light);b(-17,-15,34,2,o.key?white:sun);
     b(-6,-18,12,13,ink);b(-5,-17,10,10,ochre);b(-4,-17,8,9,gold);
     b(-4,-17,8,2,sun);b(-2,-14,4,3,seam);b(-1,-12,2,3,seam);
     if(clock%110<34)gleam(-12+clock%110*.7,-24,3);
     if(o.key){
      for(const dir of sides){
       const x=dir*23-1;
       b(x,-20,2,13,cyan);b(x+dir*3,-17,1,7,teal);
       gleam(x,-19+sin(phase)*3,2);
      }
     }
     dust(-29,3,17,12,o.key?cyan:sun);
    }else b(-4,-13,8,4,rim);
    break;
   }
   case 'pad': {
    base(42,7,cyan);
    const up=active?3:0;
    for(const x of [-13,7]){
     b(x,-9-up,6,5+up,ink);b(x+1,-8-up,4,3+up,teal);
     b(x+1,-7-up,4,1,white);
    }
    b(-19,-11-up,38,6,ink);b(-17,-10-up,34,3,teal);
    glow(-15,-10-up,30,2,cyan);b(-15,-10-up,30,2,white);
    for(let i=0;i<2;i++){
     const y=-16-i*7-round((clock%24)/6);
     for(let j=-8;j<=8;j+=2){
      const yy=y+Math.abs(j)*.5-4;
      b(j-1,yy,2,4,pool);b(j-1,yy,2,3,i?cyan:white);
     }
    }
    break;
   }
   case 'barrel': {
    shadow(15);
    b(-12,-35,24,34,ink);b(-10,-34,20,31,wine);b(-8,-32,13,29,red);
    b(-8,-33,3,28,heat);b(6,-33,2,28,'#a52230');
    for(const y of [-36,-30,-10,-5]){
     b(-13,y,26,5,ink);b(-11,y+1,22,2,steel);b(-10,y+1,12,1,rim);
     b(-8,y+1,4,1,chrome);
    }
    b(3,-38,7,3,ink);b(4,-37,5,1,rim);
    for(let i=-8;i<=8;i++){
     const r=9-Math.abs(i);
     b(-r,i-18,r*2,1,sun);
     if(r>2)b(2-r,i-18,r*2-4,1,wine);
    }
    b(-4,-18,8,3,heat);b(-3,-20,5,6,gold);b(0,-23,2,5,gold);b(-1,-18,2,3,white);
    if(clock%90<16)gleam(8,-32,2,sun);
    break;
   }
   case 'med':
   case 'cell':
   case 'coin': {
    const med=o.kind==='med',card=o.kind==='coin';
    const hue=med?jade:card?gold:cyan,y=-17+round(sin(phase)*2);
    shadow(10);glow(-8,y-7,16,14,hue);
    b(-5,-3,10,1,hue);b(-2,-4,4,1,white);
    if(med){
     b(-5,y-12,10,5,ink);b(-3,y-11,6,3,mint);b(-2,y-10,4,2,ink);
     b(-12,y-7,24,14,ink);b(-10,y-9,20,18,ink);
     b(-10,y-6,20,12,pool);b(-9,y-7,18,14,jade);b(-9,y-7,18,2,mint);
     b(-9,y+5,18,2,pool);plus(y,1.6,white,'#08836e');
    }else if(card){
     b(-10,y-6,20,14,ink);b(-9,y-8,15,2,ink);b(6,y-7,2,2,ink);
     b(-8,y-6,14,12,ochre);b(6,y-4,2,10,ochre);
     b(-8,y-6,13,10,sun);b(5,y-4,3,8,gold);b(-7,y-5,12,8,gold);
     b(-6,y-3,6,5,wine);b(-5,y-2,4,3,sun);b(2,y-2,4,1,ochre);b(2,y,3,1,ochre);
     for(let i=-6;i<7;i+=3)b(i,y+4,2,2,sun);
     if(clock%64<20)gleam(5,y-6,4);
    }else{
     b(-7,y-10,14,20,ink);b(-9,y-7,18,14,ink);
     b(-7,y-7,14,14,pool);b(-6,y-6,12,12,teal);
     for(const dy of [-9,7]){
      b(-5,y+dy,10,2,chrome);b(-2,y+dy,4,1,white);
     }
     b(-6,y-5,1,9,cyan);b(5,y-5,1,9,cyan);
     bolt(0,y,1,white);
    }
    dust(y-2,4,13,19,card?sun:hue);
    break;
   }
   case 'saw': {
    glow(-12,-27,24,24,red);
    for(const [x,y,width,color] of rotors[clock%12])b(x,y,width,1,color);
    if(clock%14<8){
     for(let i=1;i<4;i++)b(-6-i*(clock%14),-3-i*(clock%14)*.3,3,1,i===2?sun:heat);
    }
    break;
   }
   case 'spikes': {
    const n=max(1,floor(w/10));
    b(x0,-5,w,6,ink);b(x0,-4,w,2,rim);
    for(let j=0;j<n;j++){
     const x=round((j+.5)*w/n)+x0;
     b(x-4,-6,8,5,seam);b(x-3,-4,6,2,alarm);
     const height=active?25:p?7:6;
     for(let r=0;r<5;r++){
      const y=3+round((height-3)*(5-r)/5);
      b(x-r-1,-y,2*r+2,y-4,ink);
      b(x-r,-y,2*r,y-5,r<2?white:chrome);
      b(x,-y+1,r,y-6,r<2?sun:r<4?heat:red);
     }
     if(active)b(x-2,-11,1,5,white);
    }
    warning(w,25);
    break;
   }
   case 'laser': {
    base(34,7,alarm);
    b(-9,-8,18,4,ink);b(-7,-7,14,2,red);
    if(!active){
     if(p){
      b(-1,-310,2,304,alarm+'91');
      for(let j=0;j<10;j++)b(-2,-310+j*30+clock%30,4,6,sun);
      warning(22,70);
     }
     break;
    }
    const size=6+round(2*sin(clock*.64));
    glow(-11,-310,22,306,red);
    b(-11,-310,22,306,red);b(-9,-310,18,306,heat);
    b(-size,-310,size*2,306,sun);b(-4,-310,8,306,white);
    for(let i=0;i<15;i++){
     const x=i%2?11:-15;
     b(x,-310+(clock*11+i*83)%286,4,15,i%3?heat:white);
    }
    dust(-5,12,25,48,sun);b(-18,-6,36,3,sun);b(-12,-10,24,5,white);
    break;
   }
   case 'vent': {
    base(42,9,alarm);
    for(let i=-16;i<16;i+=4)b(i,-7,2,5,alarm);
    if(!active){
     warning(38,65);
     if(p)dust(-9,7,17,30,heat);
     break;
    }
    glow(-15,-46,30,39,heat);
    // Three staggered tongues lean apart, exposing the bright core at the base.
    for(const k of [-1,1,0]){
     const phase=clock*.26+k*2,top=round(63-8*Math.abs(k)+sin(phase)*3);
     for(let j=0;j<5;j++){
      const r=1+2*j;
      const x=round(k*(12-j)+sin(phase-j*.47)*(4-j));
      const y=-top+j*(6+Math.abs(k));
      b(x-r,y,r*2,-5-y,red);
      b(x-r,y+5,r*2,-10-y,heat);
      b(x-r,y+14,r*2,-19-y,sun);
      if(j<4)b(x-r,y+25,r*2,-30-y,white);
     }
    }
    dust(-30,9,20,42,sun);
    break;
   }
   case 'belt': {
    const dir=o.dir<0?-1:1;
    b(x0,-7,w,10,ink);b(x0+1,-6,w-2,7,seam);
    for(let i=0;i<w-6;i+=10){
     b(x0+i+2,-5,5,5,steel);b(x0+i+3,-4,3,3,rim);
     b(x0+i+4,-3,1,1,seam);
    }
    for(let j=0;j<w-5;j+=8)b(x0+j,-7,5,1,chrome);
    const start=(18+dir*(floor(clock*.9)%18))%18;
    for(let i=start;i<w-10;i+=18){
     const x=x0+4+i;
     for(let j=-3;j<=3;j++)b(x+dir*(3-Math.abs(j)),-3+j,3,1,cyan);
    }
    break;
   }
   case 'altar': {
    const y=-30+2*sin(phase);
    for(let j=0;j<40;j++){
     const a=j*PI/20;
     b(22*cos(a)-1,5*sin(a)-2,3,2,j<40*p?mint:teal);
     if((j+floor(clock/7))%10===0)b(17*cos(a)-2,4*sin(a)-2,4,2,white);
    }
    glow(-6,y-6,12,12,jade);plus(y,2.5,white,pool);
    for(let i=0;i<24;i++){
     const a=i*PI/12;
     b(14*cos(a)-1,y+14*sin(a)-1,2,2,i<24*p?white:mint);
    }
    dust(-3,6,16,28,mint);
    break;
   }
   case 'beacon': {
    const led=active?mint:cyan;
    base(42,9,led);
    b(-5,-34,10,27,ink);b(-3,-32,6,24,steel);b(-2,-32,2,23,rim);
    for(const s of sides){
     const x=s*14;
     b(x-3,-32,6,25,ink);b(x-2,-30,4,22,steel);b(x-1,-28,2,18,pool);
     const h=round(18*(active?1:p));
     b(x-1,-10-h,2,h,led);
     b(x-2,-32,4,2,chrome);b(x-1,-35,2,3,led);
    }
    const y=active?-33:round(-40+2*sin(phase));
    glow(-7,y-8,14,16,led);
    for(let j=-12;j<=12;j++){
     const r=13-Math.abs(j);
     b(-r,y+j,r*2,1,ink);
     if(r>1)b(1-r,y+j,r*2-2,1,led);
     if(r>3)b(3-r,y+j,r*2-6,1,active?pool:seam);
     if(r>7)b(7-r,y+j,r*2-14,1,j<1?white:led);
    }
    progress(-10,-7,20,active?1:p,led);
    if(!active)dust(-13,5,17,35,cyan);
    break;
   }
  }
  c.restore();
 }

 window.MugenDevices={draw};
})();
