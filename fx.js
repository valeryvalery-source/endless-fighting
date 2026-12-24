// Native-resolution combat effects. Drawing never advances the simulation.
(() => {
  'use strict';
  const { sin, cos, round, abs, min, max, PI, random } = Math;
  const TAU = PI * 2, white = '#fffef5', gold = '#ffcc48', blue = '#51deff';
  const ice = '#b9faff', shadow = '#26164e', red = '#ff6644';
  const pick = a => a[Math.floor(random() * a.length)];
  function palette(color) {
    const n=parseInt(color.slice(1),16);
    const shade=(a,b)=>'rgb('+[n>>16,n>>8&255,n&255].map((v,i)=>round(v*a+b[i])).join(',')+')';
    return {color,dim:shade(.48,[18,5,34]),light:shade(.44,[139,141,132])};
  }
  // All curves are built from whole pixels to match the character sprites.
  function box(c,x,y,w,h,color) {
    c.fillStyle = color;
    c.fillRect(round(x),round(y),round(w),round(h));
  }
  function line(c,x,y,u,v,color,size=1) {
    const n = max(1, round(max(abs(u-x), abs(v-y)))), off = Math.floor(size/2);
    c.fillStyle=color;
    for(let i=0;i<=n;i++) {
      c.fillRect(round(x+(u-x)*i/n)-off,round(y+(v-y)*i/n)-off,size,size);
    }
  }
  function oval(c,x,y,w,h,color) {
    h=max(1,round(h));
    c.fillStyle=color;
    for(let i=-h;i<=h;i++) {
      const r=round(w*Math.sqrt(1-(i/(h+.25))**2));
      c.fillRect(round(x)-r,round(y)+i,r*2+1,1);
    }
  }
  function arc(c,x,y,w,h,color,start=0,len=TAU,size=1,tilt=0) {
    const n=max(2,Math.ceil(max(w,h)*abs(len)*1.15)), off=Math.floor(size/2);
    c.fillStyle=color;
    for(let i=0;i<=n;i++) {
      const a=start+len*i/n, u=w*cos(a);
      c.fillRect(round(x+u)-off,round(y+h*sin(a)+u*tilt)-off,size,size);
    }
  }
  function glow(c,x,y,w,h,color) {
    const alpha=c.globalAlpha;
    c.globalAlpha=alpha*.045;
    oval(c,x,y,w,h,color);
    oval(c,x,y,w*.87,h*.87,color);
    c.globalAlpha=alpha*.08;
    oval(c,x,y,w*.74,h*.74,color);
    oval(c,x,y,w*.6,h*.6,color);
    c.globalAlpha=alpha;
  }
  function star(c,x,y,w,h,color) {
    box(c,x-w,y,w*2+1,1,color);
    box(c,x,y-h,1,h*2+1,color);
    box(c,x-1,y-1,3,3,color);
  }
  function shard(c,x,y,dx,dy,width,color) {
    const n=round(max(abs(dx),abs(dy)))||1;
    c.fillStyle=color;
    for(let i=0;i<=n;i++) {
      const k=i/n, size=1+Math.floor(width*(1-k)), off=size>>1;
      c.fillRect(round(x+dx*k)-off,round(y+dy*k)-off,size,size);
    }
  }


  const floor=303, cyan='#71f7ff', flame='#ff7929', lilac='#b1a2ff';
  const clamp=n=>min(1,max(0,n));
  const ease=n=>1-(1-clamp(n))**3;
  const reduced=typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function diamond(c,x,y,r,color,fill=white) {
    for(let i=-r;i<=r;i++) {
      const w=r-abs(i);
      box(c,x-w,y+i,w*2+1,1,color);
      if(w>1) box(c,x-w+2,y+i,2*w-3,1,fill);
    }
  }
  function reticle(c,x,y,r,color,spin=0) {
    for(let i=0;i<4;i++) {
      const a=PI*.5*i+spin, u=cos(a), v=sin(a);
      arc(c,x,y,r,r,color,a-.41,.82,2);
      line(c,x+(r-4)*u,y+(r-4)*v,x+(r+5)*u,y+(r+5)*v,white);
    }
  }

  // Three-bit rows, doubled for legibility at 640 × 360. Keep the label
  // upright even when the weapon, player and ballistic path are mirrored.
  const aimDigits=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717'];
  function pixelDigit(c,x,y,digit){
    const glyph=aimDigits[digit];
    for(let j=0;j<5;j++)for(let k=0;k<3;k++)
      if(glyph[j]&(4>>k))box(c,x+2*k,y+2*j,2,2,white);
  }
  function aimLabel(c,x,y,angle,color,charge) {
    const n=round(-angle*1800/PI)/10;
    const digits=String(abs(n));
    const decimal=digits.includes('.');
    const width=decimal?47:35;
    x=max((width+1)/2,min(640-(width+1)/2,x));
    const left=x-(width-1)/2, top=y-8, h=charge===null?16:21;
    box(c,left+2,top,width-4,h,ink);
    box(c,left,top+2,width,h-4,ink);
    box(c,left+3,top,width-6,1,color);
    let u=x-(digits.length*4+(decimal?4:6));
    if(n)box(c,u,top+7,6,2,color);
    if(n>0)box(c,u+2,top+5,2,6,color);
    u+=n?8:4;
    for(const d of digits) {
      if(d==='.'){box(c,u,top+11,2,2,white);u+=4;continue}
      pixelDigit(c,u,top+3,d);
      u+=8;
    }
    box(c,u,top+3,4,4,white);
    box(c,u+1,top+4,2,2,ink);
    if(charge!==null)for(let j=0;j<10;j++)
      box(c,x-14+j*3,top+15,2,3,charge*10>=j+1?color:'#444271');
  }

  function sight(c,f,t,alternate,elements) {
    const {points,melee,bounces=[]}=window.aimGuide(f);
    if(!points.length)return;
    const charge=f.system==='bow'||f.charge>0?clamp(f.charge||0):null;
    const color=charge===1?gold:f.side?'#ff6cb0':'#65efff';
    // Select a real point on the trajectory, including curved arrows. Keep
    // the sight below the life bars, even on a steep shot near a corner.
    let target, best=Infinity;
    for(const p of points) {
      if(p.x<14||p.x>625||p.y<98||p.y>floor)continue;
      const dist=Math.hypot(p.x-f.x,p.y-f.y+42);
      const nearHit=bounces.some(b=>Math.hypot(p.x-b.x,p.y-b.y)<23);
      const error=melee?-dist:abs(150-dist)+(nearHit?50:0);
      if(error<best){target=p;best=error}
    }
    if(!target)return;
    const x=round(target.x), y=round(target.y);
    const beat=reduced?0:Math.floor(t/5);
    const reflected=[charge===1?'#64fff1':'#ffe85b','#ff91e4'];
    let next=0, tint=color;
    for(let i=1;i<points.length;i++) {
      const p=points[i];
      if(next<bounces.length&&i>=bounces[next].index){
        tint=reflected[next];
        next++;
      }
      if(p.y<84||p.y>floor||Math.hypot(p.x-x,p.y-y)<16)continue;
      const lit=(i-beat)%5===0;
      diamond(c,p.x,p.y,lit?3:2,ink);
      diamond(c,p.x,p.y,lit?2:1,lit?white:tint);
    }
    for(const [i,b] of bounces.entries()) {
      diamond(c,b.x,b.y,7,ink);
      diamond(c,b.x,b.y,5,reflected[i],ink);
      star(c,b.x,b.y,2,2,white);
    }
    // Four cut-out quadrants leave the sprite and point of contact visible.
    for(let i=0;i<4;i++) {
      const a=i*PI/2,u=cos(a),v=sin(a);
      arc(c,x,y,9,9,ink,a+.26,1.06,4);
      arc(c,x,y,9,9,color,a+.26,1.06,2);
      line(c,x+5*u,y+5*v,x+13*u,y+13*v,ink,3);
      line(c,x+5*u,y+5*v,x+12*u,y+12*v,white);
    }
    diamond(c,x,y,2,ink);
    diamond(c,x,y,1,color);
    const tip=points[points.length-1];
    if(f.system==='bow'&&tip.y===floor) {
      const bottom=abs(tip.x-x)<16&&floor-y<16?floor+18:floor;
      for(const s of [-1,1]) {
        line(c,tip.x+6*s,bottom-6,tip.x,bottom,ink,4);
        line(c,tip.x+6*s,bottom-6,tip.x,bottom,tint,2);
      }
    }
    let side=y<128||alternate&&y<275?-1:1;
    const dx=round(34*sin(f.aim))*f.face, dy=-round(34*cos(f.aim));
    // Flip the label across the flight path to leave a nearby surface visible.
    const overlaps=s=>elements?.some(p=>{
      const w=p.vertical?0:p.half,h=p.vertical?p.half:0;
      return abs(p.x-x-s*dx)<w+27&&abs(p.y-y-s*dy)<h+23;
    });
    if(overlaps(side)&&!overlaps(-side)&&y-side*dy>94&&y-side*dy<309)side=-side;
    const margin=elements?.some(p=>p.vertical)?49:24;
    aimLabel(c,max(margin,min(640-margin,x+side*dx)),y+side*dy,f.aim,color,charge);
  }

  // A ring is cut in half at its depth plane, so a star travels behind the
  // player and back into view. Only the filled stars count as stored charges.
  function satellites(c,f,t,front) {
    const scar=f.id==='scarlett7', count=f.orbits??0;
    const charged=scar&&f.phiOrbs>0;
    if(!scar && !count) return;
    const w=scar?43:34, h=scar?14:11;
    const radius=w+(f.pose==='ultimate'?6*sin(f.progress*PI):0);
    const start=front?PI:0, alpha=c.globalAlpha;
    for(let j=0;j<(scar?3:1);j++) {
      const roll=scar?t*.006+j*PI/3:-.25;
      const u=cos(roll), v=sin(roll);
      const color=scar?(j===1?gold:cyan):f.id==='zoe'?'#ff98ef':colors[f.id];
      c.fillStyle=color;
      c.globalAlpha=alpha*(charged?(front?.13:.27):scar?(front ? .39:.72):.34);
      for(let i=0;i<160;i++) {
        const a=start+PI*i/160, x=radius*cos(a), y=h*sin(a);
        c.fillRect(round(x*u-y*v),round(x*v+y*u),1,1);
      }
      for(let q=j;q<count;q+=scar?3:1) {
        const a=(t*(scar ? .07:.062)+q*TAU/3)%TAU;
        if((a>=PI)!==front) continue;
        for(let i=5;i>=0;i--) {
          const x=radius*cos(a-.085*i), y=h*sin(a-.085*i);
          const px=x*u-y*v,py=x*v+y*u;
          c.globalAlpha=alpha*(1-i*.15)*(charged?.76:1);
          if(i) box(c,px,py,2,2,color);
          else {
            glow(c,px,py,9,9,color);
            if(scar) {
              diamond(c,px,py,4,charged?cyan:gold);
              star(c,px,py,charged?3:5,charged?4:6,white);
            } else if(f.id==='tony')cross(c,px,py,4,color);
            else if(f.id==='seer') {
              shard(c,px,py,2,-8,5,flame);
              diamond(c,px,py,3,gold);
            } else {
              oval(c,px,py,4,4,'#47205f');
              arc(c,px,py,3,3,color);
              star(c,px,py,2,2,white);
            }
          }
        }
      }
    }
    c.globalAlpha=alpha;
  }

  // Five-point stars share the same golden ratio as the super's spiral.
  // Cyan charge diamonds still belong to the ordinary three-orbit meter.
  function phiStar(c,x,y,r,angle) {
    glow(c,x,y,r+6,r+6,gold);
    // The inner vertices of a regular pentagram are 1/phi² of its radius.
    for(let i=0;i<10;i++){
      const a=angle+i*PI/5,b=a+PI/5;
      const u=i%2?r*.382:r,v=i%2?r:r*.382;
      line(c,x+cos(a)*u,y+sin(a)*u,x+cos(b)*v,y+sin(b)*v,ink,3);
    }
    for(let i=0;i<5;i++){
      const a=angle+i*TAU/5;
      shard(c,x,y,cos(a)*r,sin(a)*r,4,gold);
    }
    diamond(c,x,y,3,flame,white);
    star(c,x,y,2,2,'#fffad9');
  }
  function phiHalo(c,f,front){
    const t=f.phiAge,phase=reduced?0:t*TAU/100;
    // World-space slots are shared with the firing code. Facing changes
    // must neither swap the next star nor mirror its launch position.
    c.save();
    const alpha=c.globalAlpha;
    for(let i=0;i<f.phiOrbs;i++){
      const p=window.phiPoint(f,i);
      if((p.depth>0)!==front)continue;
      const x=round(p.x),y=round(p.y);
      const r=6+Number(front),angle=phase+i*TAU/5;
      const bloom=reduced||f.action?.name!=='ultimate'?0:1-clamp((t-i)/13);
      if(!reduced){
        let u=x,v=y;
        for(let j=1;j<=6;j++){
          const trail=window.phiPoint(f,i-j*.072);
          c.globalAlpha=alpha*(1-j/7)*.85;
          line(c,u,v,trail.x,trail.y,j>3?flame:gold,j>2?1:2);
          u=trail.x;v=trail.y;
        }
      }
      c.globalAlpha=alpha;
      if(bloom>0){
        const w=7+10*(1-bloom);
        c.globalAlpha=alpha*bloom;
        for(let j=0;j<3;j++)arc(c,x,y,w,w,gold,angle+j*TAU/3,1.25);
        c.globalAlpha=alpha;
      }
      phiStar(c,x,y,r,angle);
      if(i===f.phiOrbs-1){
        // Brackets mark the next projectile, even with motion reduced.
        for(const s of [-1,1])arc(c,x,y,r+2,r+2,'#fff7ca',phase+s*PI/2,1.22);
      }
    }
    c.restore();
  }
  function phiShot(c,p){
    const r=p.r,phase=reduced?0:p.age*.29;
    c.save();
    c.translate(round(p.x),round(p.y));
    c.rotate(Math.atan2(p.vy,p.vx));
    const length=min(32,p.age*11);
    if(length>0){
      shard(c,0,0,-length,0,7,flame);
      shard(c,0,0,-length*.82,0,4,gold);
      shard(c,0,0,-length*.62,0,2,white);
      for(const s of [-1,1])shard(c,-4,s*5,-length*.62,s*sin(phase)*3,1,gold);
    }
    phiStar(c,0,0,r,phase);
    arc(c,0,0,r+2,r+2,white,-.95,1.9);
    c.restore();
  }

  function shield(c,f,t,color) {
    const ready=f.parry>0, flash=f.block>0;
    c.save();
    c.translate(f.beast?43:18,f.beast?-10:0);
    c.globalAlpha*=ready||flash ? .95:.55+.12*sin(t*.16);
    for(let y=-30;y<=30;y++) {
      const u=round(9-abs(y)*.5);
      box(c,u,y,2,1,ready||flash?white:color);
      if(y%3===0) {
        c.globalAlpha*=.42;
        box(c,u-7,y,7,1,blue);
        c.globalAlpha/=.42;
      }
    }
    if(flash||ready) arc(c,-3,0,17,32,ready?gold:ice,-1.3,2.6,2);
    if(ready) star(c,14,f.parry*6-26,7,12,white);
    c.restore();
  }
  // The two shield states share their outline. A moving jagged seam
  // separates the halves on a break. A successful bullet guard stays whole.
  function guardSigil(c,e,k) {
    const broken=e.type==='guardBreak',phase=ease(k),s=broken?1:-e.face;
    const gap=broken?2+round(12*phase):0;
    const y=broken?-7+round(24*k*k-13*sin(k*PI)):-3;
    c.translate(broken?-e.face*7:s*9,y);
    glow(c,0,0,25,28,broken?crimson:blue);
    if(!broken){
      for(const d of [-1,1]){
        const a=d*1.09+(s<0?PI:0),r=12+24*phase;
        shard(c,r*cos(a),r*sin(a),-9*cos(a),-9*sin(a),3,gold);
        star(c,r*cos(a),r*sin(a),3,4,white);
      }
    }
    for(let j=-15;j<=16;j++) {
      const r=j<-10?3+(15+j)*2:j<5?13:13-round((j-5)**1.32*.54);
      const crack=broken?round(2*sin(.39*j)+1.6*sin(.9*j)):0;
      for(const side of [-1,1]) {
        const u=side*gap, v=j+side*round(gap*.42);
        const len=r-side*crack;
        if(len<0)continue;
        const x=u+(side<0?-r:crack);
        box(c,x,v,len+1,1,ink);
        if(len<2||j<=-14||j>=15)continue;
        box(c,x+(side<0?1:0),v,len,1,side<0?white:cyan);
        if(len<5||j<=-12||j>=13)continue;
        box(c,x+(side<0?3:0),v,len-2,1,side<0?'#167ce4':'#3341ae');
        if(broken)box(c,u+crack,v,2,1,side<0?gold:flame);
      }
    }
    if(broken) {
      if(k<.6)fracture(c,0,0,-1.37,37*(1-k),5*(1-k),crimson);
      for(let i=0;i<10;i++) {
        const a=i*2.4,r=18+(15+i)*phase;
        shard(c,r*cos(a),r*sin(a),8*cos(a+1),8*sin(a+1),4*(1-k),i%2?cyan:gold);
      }
    } else {
      line(c,-6,-2,-2,3,white,3);
      line(c,-2,3,6,-6,white,3);
      star(c,s*12,-8,4,5,ice);
    }
  }
  function interrupt(c,e,k) {
    // Ruptured halo with a crossed-out centre. Both casters share one
    // colour on a simultaneous clash, distinct from a single interruption.
    const hot=e.tie?lilac:crimson,light=e.tie?cyan:gold;
    const r=14+27*ease(k),w=29*(1-k*.5);
    for(let i=0;i<6;i++){
      const a=i*PI/3+.65*k;
      const x=cos(a),y=sin(a);
      arc(c,0,0,r,r,hot,a,.57,3);
      arc(c,0,0,r,r,white,a,.39);
      shard(c,x*r,y*r,11*x,11*y,5*(1-k),light);
    }
    for(const s of [-1,1]){
      const x=w*s,y=w*.78;
      line(c,-x,-y,x,y,ink,7);
      line(c,-x,-y,x,y,hot,5);
      line(c,-x,-y,x,y,light,2);
    }
    if(k<.55)flare(c,0,0,21*(1-k*1.8),white,.12,6);
  }
  const dizzyStar=[
    '.....k.....',
    '....kwk....',
    '....kwk....',
    'kkkkgggkkkk',
    'kwwwwggggak',
    '.kggggggak.',
    '..kggggak..',
    '..kggggak..',
    '.kgggkggak.',
    '.kgak.kgak.',
    '.kkk...kkk.'
  ];
  const starlight={k:'#251132',a:'#ff8820',g:'#ffdf31',w:'#fffdeb'};
  function durationBar(c,y,ratio,color) {
    box(c,-9,y-1,19,4,ink);
    box(c,-8,y,17,2,'#554471');
    box(c,-8,y,17*clamp(ratio),2,color);
  }
  // Arrow ailments attach to the target, even after a return. The ice
  // surrounds the feet, fire hugs the flanks and venom has a stack counter.
  const venom='#bdff57';
  function arrowsOnTarget(c,f,t,span){
    const tick=reduced?0:t, w=f.beast?36:19;
    c.save();
    c.translate(round(f.x),round(f.y));
    if(f.burn){
      c.save();
      c.globalAlpha*=clamp(f.burn/8);
      for(const s of [-1,1]){
        const x=s*w;
        glow(c,x,-17,17,23,ember);
        for(let i=0;i<3;i++){
          const z=tick*.19+i*2+s,u=x+s*(i-1)*6;
          const height=(i===1?31:16)+7*sin(z);
          const dx=5*sin(z*.7);
          // Bend each tongue independently. The yellow cores dart upward
          // from the base while the tips drift with the fighter's gait.
          for(let j=0;j<height;j++){
            const q=j/height,px=u+q*(dx+4*sin(z-7*q)),py=-5-j;
            const r=round((i===1?6:4)*clamp(1-q)*(.63+.37*sin(6*q)));
            box(c,px-r-1,py,2*r+3,1,ember);
            box(c,px-r,py,2*r+1,1,q<.33?gold:flame);
            if(q<.47)box(c,px-1,py,3,1,q<.15?white:gold);
          }
          const age=(tick*1.25+i*13+4*s+40)%40;
          box(c,u+dx,-height*.6-age,2,3,i?gold:flame);
        }
      }
      c.restore();
    }
    if(f.frozen){
      c.save();
      c.globalAlpha*=clamp(f.frozen/5);
      // Keep the blade and the eyes readable through a pair of broken facets.
      arc(c,0,0,w+8,5,blue,PI*.04,PI*.92,2);
      for(const s of [-1,1])for(let j=0;j<2;j++){
        const x=s*(w-11*j), y=-1-j, h=(j?21:44)*(f.beast?1.27:1);
        const u=x+(j?-4:7)*s;
        shard(c,x,y,u-x,-h,11,indigo);
        shard(c,x,y-1,u-x,-h+1,8,blue);
        line(c,x-3*s,y-4,u,y-h,ice,2);
        line(c,x+4*s,y-9,u,y-h,white);
        star(c,u,y-h,2+round(sin(.23*tick+s+j)),4,white);
      }
      durationBar(c,2,f.frozen/(span.frozen||f.frozen),ice);
      c.restore();
    }
    if(f.poison){
      const edge=w+13;
      const side=f.x<edge+14?1:f.x>626-edge?-1:-f.face;
      c.translate(side*edge,-(f.beast?71:47));
      for(let i=0;i<4;i++){
        const a=(tick*.61+9*i)%37,r=1+i%3;
        const u=sin(a*.19+i)*5+side*(i%2?6:-6),v=46-a;
        oval(c,u,v,r+1,r+1,ink);
        oval(c,u,v,r,r,venom);
        box(c,u-1,v-1,2,1,white);
      }
      // Skull and count use whole pixels and stay upright on both sides.
      const digits=String(f.poisonStacks||1),x=-4*digits.length;
      box(c,x-9,-7,19+8*digits.length,15,ink);
      oval(c,x-2,-2,5,4,venom);
      box(c,x-5,1,7,4,venom);
      for(const u of [-5,-1]){
        box(c,x+u,-2,3,3,ink);
        box(c,x+u+1,3,1,2,ink);
      }
      for(let i=0;i<digits.length;i++)pixelDigit(c,x+6+8*i,-5,digits[i]);
      durationBar(c,7,f.poison/(span.poison||f.poison),venom);
    }
    c.restore();
  }
  function arrowBurst(c,e,k){
    const frost=e.type==='frozen',toxic=e.type==='poison';
    if(!toxic&&!reduced)c.scale(1.23,1.23);
    const r=6+(reduced?13:27)*ease(k),len=(frost?12:9)*(1-k);
    for(let i=0;i<6;i++){
      const a=i*PI/3-PI/2,x=cos(a),y=sin(a);
      if(toxic){
        const v=r*y-k*11;
        arc(c,r*x,v,len*.55+1,len*.55+1,venom,0,TAU,2);
        star(c,r*x-2,v-2,1,1,white);
      }else if(frost){
        line(c,x*r*.6,y*r*.6,x*r,y*r,blue,3);
        for(const s of [-1,1]){
          line(c,x*r,y*r,x*r-cos(a+s*.72)*len,y*r-sin(a+s*.72)*len,ice,2);
        }
        star(c,x*r,y*r,3,3,white);
      }else{
        const v=r*y-k*21;
        shard(c,r*x,v,-x*8,-2*len,6,ember);
        shard(c,r*x,v,-x*6,-1.55*len,4,flame);
        shard(c,r*x,v,-x*4,-len,2,gold);
      }
    }
  }
  function dazed(c,f,age,duration) {
    if(!f.daze||f.pose==='ko'||f.pose==='win')return;
    // Keep the orbit and its timer just below the player marker in either form.
    const fade=clamp(f.daze/5),phase=age*(reduced ? .08:.225);
    const radius=18+3*fade+4*clamp(1-age/6);
    c.save();
    c.translate(round(f.x),round(f.y)-(f.beast?111:84));
    c.globalAlpha*=fade;
    for(let i=0;i<3;i++) {
      const a=phase+i*TAU/3;
      arc(c,0,0,radius,4,ink,a-1.51,1.33,3);
      arc(c,0,0,radius,4,gold,a-1.51,1.33);
      arc(c,0,0,radius,4,white,a-.82,.49);
    }
    for(const near of [false,true]) for(let i=0;i<3;i++) {
      const a=phase+i*TAU/3,y=sin(a);
      if((y>=0)!==near)continue;
      const x=round(radius*cos(a)),h=round(4*y);
      const lit=!reduced && (age+i*5)%16<3;
      for(let j=0;j<11;j++) for(let k=0;k<11;k++) {
        const p=dizzyStar[j][k];
        if(p!=='.')box(c,x+k-5,h+j-5,1,1,lit&&p==='g'?white:starlight[p]);
      }
      if(lit)star(c,x+5,h-3,2,2,white);
    }
    if(age<8&&!reduced)for(const side of [-1,1]) {
      const x=side*(24+age),y=side*3;
      star(c,x,y,8-age,7-age,gold);
      star(c,x,y,5-age*.6,5-age*.6,white);
    }
    durationBar(c,-10,f.daze/(duration||f.daze+age),gold);
    c.restore();
  }
  function quiet(c,x,y) {
    box(c,x-7,y-5,15,10,white);
    box(c,x-6,y-4,13,8,ink);
    box(c,x+3,y+5,3,2,white);
    box(c,x-5,y-2,2,2,white);box(c,x+3,y,2,2,white);
    line(c,x-7,y+6,x+7,y-6,ink,4);
    line(c,x-7,y+6,x+7,y-6,crimson,3);
    line(c,x-7,y+5,x+7,y-7,'#ff9f6a');
  }
  function silence(c,f,span) {
    // A barred speech bubble is a spell lock. Long Talk keeps its heart.
    const d=f.beast?45:f.daze?35:24,x=f.x<d+10?d:f.x>630-d?-d:-d*f.face;
    c.save();
    c.translate(round(f.x)+x,round(f.y)-(f.beast?111:78));
    box(c,-10,-8,21,16,ink);
    box(c,-8,-9,17,18,ink);
    if(f.mute||f.barLocked&&!f.silence) {
      quiet(c,0,-1);
      if(f.mute)durationBar(c,7,f.mute/(span.mute||120),crimson);
      c.restore();
      return;
    }
    box(c,-8,-7,17,11,gold);
    box(c,-7,-6,15,9,ink);
    box(c,-5,-5,4,2,crimson);box(c,1,-5,4,2,crimson);
    for(let j=0;j<6;j++)box(c,j-5,j-3,11-2*j,1,crimson);
    box(c,-4,-4,2,2,white);
    shard(c,-4,8,-2,4,3,ink);
    durationBar(c,6,f.silence/120,gold);
    c.restore();
  }
  function bound(c,f,span,t) {
    // Animated shackles stay on the ankles, clear of the face and weapon.
    const left=f.bind/(span.bind||90),swing=reduced?0:sin(t*.13);
    const w=21+12*clamp((f.bind-(span.bind||90)+6)/6);
    c.save();c.translate(round(f.x),round(f.y)-16);
    c.globalAlpha*=clamp(f.bind/5);
    for(const s of [-1,1]){
      const x=w*s,y=s*3*swing;
      line(c,x,y,0,0,ink,6);
      line(c,x,y,0,0,rose,2);
      for(let i=1;i<4;i++) {
        const u=x*i/3,v=y*i/3;
        box(c,u-4,v-3,8,6,ink);box(c,u-3,v-2,6,4,lilac);
        box(c,u-2,v-1,4,2,ink);box(c,u-3,v-2,3,1,white);
      }
    }
    for(const col of [ink,white])arc(c,0,-3,4,5,col,PI,PI,col===ink?6:2);
    box(c,-7,-4,15,11,ink);box(c,-5,-3,11,8,rose);box(c,-5,-3,11,1,white);
    box(c,-1,-1,3,3,ink);box(c,0,2,1,2,ink);
    durationBar(c,7,left,rose);
    c.restore();
  }
  // The feet anchor the meter, even on moving platforms. The rear half
  // recedes behind the boots. The filled arc closes at full strength.
  function charging(c,f,pal,t,front) {
    const q=clamp(f.charge||0),full=q>=1;
    if(q<=.07)return;
    const w=(f.beast?48:29)+q*8,h=6+q*3,spin=reduced?0:t*.077;
    const tint=full?gold:pal.color;
    c.save();
    c.translate(0,41);
    c.globalAlpha*=clamp(q*5-.35);
    const start=front?0:PI;
    arc(c,0,0,w,h,ink,start,PI,3);
    arc(c,0,0,w,h,pal.dim,start,PI);
    // Both halves fill in parallel, so the level reads at either edge.
    const a=start+PI*q;
    arc(c,0,0,w,h,tint,start,PI*q,2);
    if(!full)diamond(c,w*cos(a),h*sin(a),3,ink,pal.light);
    if(!front){
      glow(c,0,-14,w+10,18+20*q,pal.color);
      const count=reduced?3:8;
      for(let i=0;i<count;i++){
        const u=(i/count+spin*.42)%1,side=i%2?1:-1;
        const x=side*(w-3+11*cos(6*i+3*u));
        const y=-5-u*(26+q*42);
        c.save();c.globalAlpha*=sin(u*PI);
        shard(c,x,y,2*side,5+q*14,full?3:2,i%3?pal.color:tint);
        box(c,x-1,y-1,2,3,full?white:pal.light);
        c.restore();
      }
    }
    if(full){
      arc(c,0,0,w+4,h+3,pal.color,start+.18,PI-.36);
      for(let i=0;i<4;i++) {
        const a=(spin+i*PI/2)%TAU;
        if((a<PI)!==front)continue;
        const x=w*cos(a),y=h*sin(a);
        diamond(c,x,y,4,ink,gold);
        star(c,x,y,2,5,white);
      }
    }
    c.restore();
  }
  function chargedRelease(c,e,k){
    const q=e.charge,w=(12+36*ease(k))*q,r=22+38*ease(k);
    c.scale(e.face,1);
    c.globalAlpha*=(1-k)*q;
    arc(c,0,37,w*1.65,w*.25,e.color,0,TAU,3);
    arc(c,0,37,w*1.65,w*.25,q>=1?gold:white,.14,PI-.28);
    if(!reduced)for(const s of [-1,1]){
      const y=s*(14+19*ease(k)),x=15-r*.73;
      shard(c,x,y,-r*.42,s*8,5,e.color);
      shard(c,x,y,-r*.38,s*7,2,white);
      for(let i=0;i<3;i++)diamond(c,x-6*i,y+s*(i-1)*8,2,q>=1?gold:e.color);
    }
  }
  function actor(c,f,pal,t,front) {
    if(f.pose==='ko') return;
    if(f.phiOrbs>0)phiHalo(c,f,front);
    if(!front&&f.beast&&f.route!=='U')beastAura(c,f);
    c.save();
    c.translate(round(f.x),round(f.y)-42);
    c.scale(f.face,1);
    const {color,light}=pal;
    if(f.charging)charging(c,f,pal,t,front);
    if(f.waterShield)waterShield(c,f,t,front);
    if(f.sodaStun&&front)sodaStun(c,f,t);
    if(f.id==='x'&&f.redRush)redAura(c,f,t,front);
    if(f.panArmor)armorField(c,f,front);
    if(f.zoeDrain&&!front){
      const clock=reduced?0:180-f.zoeDrain;
      arc(c,0,36,25,7,ink,0,TAU,4);
      arc(c,0,36,25,7,aqua,-PI/2,TAU*f.zoeDrain/180,2);
      for(let i=0;i<5;i++){
        const v=(clock+13*i)%48;
        cross(c,(i%2?1:-1)*(21+5*sin(.16*v+i)),35-v,3,i%2?ice:aqua);
      }
    }
    if(front&&f.charging&&window.YangRapier?.active(f)&&f.variant==='charge'&&(f.y===303||f.platform))
      chargeRapier(c,f.charge,t);
    if(front&&f.id==='jessie'&&f.charging&&!f.drawing&&f.drawFrames>=8){
      const tier=1+Number(f.charge>=1/3)+Number(f.charge>=2/3);
      // One chevron per live lane, centered on the straight shot.
      for(let j=0;j<tier;j++){
        const y=(j-(tier-1)*.5)*10,x=50+(reduced?0:round(sin(t*.31)));
        for(const s of [-1,1]){
          line(c,x-6,y+s*3,x,y,ink,4);
          line(c,x-6,y+s*3,x,y,railColor[tier],2);
        }
        box(c,x-1,y-1,2,2,white);
      }
    }
    if(f.system==='orbit')satellites(c,f,t,front);
    if(front && f.pose==='guard') shield(c,f,t,color);
    if(f.variant==='draw') {
      c.save();
      if(f.aim)c.rotate(f.aim);
      const charge=clamp(f.charge||0), w=5+7*charge, h=10+14*charge;
      const x=44-3*charge;
      glow(c,x,0,w+6,h,color);
      arc(c,x,0,w,h,color,front?-PI/2:PI/2,PI,charge>.85?2:1);
      if(front) {
        for(let i=0;i<6;i++) {
          const a=t*.09+i*PI/3;
          box(c,x+(w+3)*cos(a),(h+3)*sin(a),2,2,light);
        }
        star(c,x,0,4+7*charge,4+5*charge,white);
      }
      if(charge>.96) arc(c,x+4,0,w+2,h+4,white,t*.14,4);
      c.restore();
    }
    if(front && f.reload>0) {
      // Tiny segmented loading arc, kept off the face and primary weapon.
      const k=clamp(1-f.reload/72);
      arc(c,-16,21,9,9,shadow,0,TAU,3);
      arc(c,-16,21,9,9,color,-PI/2,k*TAU,2);
      for(let i=0;i<3;i++) box(c,-20+3*i,18,2,6,i<k*3?white:gold);
    }
    if(!front && f.flurry>0 && f.system==='fist') {
      for(let j=0;j<min(f.flurry,6);j++) {
        const y=20-j*8+2*sin(t*.19+j), x=-19-2*cos(t*.14+j);
        shard(c,x,y,-8-j*2,3,2,j>3?white:color);
      }
    }
    c.restore();
  }


  // Signature attacks read the simulation clock. A paused game or a preview
  // stepped by a single frame will always render the same phase of a move.
  const ink='#08071d',violet='#7f37ff',rose='#ff3188',ember='#ff3821';
  const aqua='#20fcd0',mint='#b7ff5c',indigo='#2245dd',crimson='#ff3863';
  const colors={
    pan:cyan,zoe:'#ff5dff',river:'#ffba26',sample:'#ef87ff',lee:aqua,
    nikolaos:mint,scarlett7:'#fff244',jessie:'#57efff',x:'#828bff',yang:'#9bbdff',
    leo:'#ffcf58',tony:'#ff6479',seer:'#ff914c',leoni:'#73bbff',lily:'#67ffcd',james:'#ffb55c',fei:'#ffb547',zenith:'#ff626a',steve:'#6bf5e1',jiahui:'#ff6658'
  };
  function pulse(t,start,end,edge=5) {
    return clamp(min(t-start,end-t)/edge);
  }
  function flare(c,x,y,r,color,phase=0,n=8) {
    for(let i=0;i<n;i++) {
      const a=phase+i*TAU/n,w=r*(i%2 ? .53 : 1);
      shard(c,x,y,cos(a)*w,sin(a)*w,max(2,r*.24),color);
      shard(c,x,y,cos(a)*w*.74,sin(a)*w*.74,max(1,r*.13),white);
    }
    diamond(c,x,y,round(r*.18),white);
  }
  function speedLines(c,f,t,k,color) {
    // Leave the character cards' transparent canvas untouched.
    if(c.canvas.width!==640 || c.canvas.height!==360) return;
    c.save();
    c.globalAlpha*=k*(reduced ? .24 : .52);
    box(c,-90,-80,820,520,'#010215');
    if(!reduced) {
      c.globalAlpha*=.72;
      for(let i=0;i<38;i++) {
        const x=(89*i+t*(8+i%12))%880-130,y=86+(i*37)%251;
        if(abs(y-242)<60) continue;
        const w=16+((i*73)%94);
        if(f.id==='zoe'||f.id==='sample'||f.id==='scarlett7') {
          box(c,(i*113)%650,((i*73+f.face*t*6)%380+380)%380,1+i%3,round(w*.6),i%3?color:white);
        } else {
          box(c,f.face>0?x:640-x,y,w,1+(i%3),i%3?color:white);
        }
      }
    }
    c.restore();
  }
  function plume(c,x,y,k,color,w=70) {
    const radius=w*ease(k);
    c.save();
    c.globalAlpha*=1-k;
    arc(c,x,y,radius,radius*.18,color,0,TAU,4);
    arc(c,x,y,radius*.79,radius*.22,white,0,TAU,2);
    for(let i=0;i<18;i++) {
      const s=i%2?1:-1, u=s*(9+(i*19)%54),v=20+i*43%75;
      const px=x+u*ease(k),py=y-v*sin(PI*k);
      if(i%3===1) {
        box(c,px,py,6,5,ink);
        box(c,px,py,6,2,color);
        continue;
      }
      shard(c,px,py,s*9,-(8+i*7%22),4,i%4?color:white);
    }
    c.restore();
  }
  function lens(c,x,y,r,t,color) {
    // A stargate seen almost edge-on.
    arc(c,x,y,.33*r,r,indigo,0,TAU,7);
    arc(c,x,y,.33*r,r,color,0,TAU,3);
    arc(c,x,y,.26*r,.86*r,white,t*.11,4.2,2);
    for(let i=0;i<6;i++) {
      const a=i*PI/3+t*.083;
      diamond(c,x+.38*r*cos(a),y+1.08*r*sin(a),3,i%2?white:gold);
    }
  }
  function spectralFist(c,x,y,u,color) {
    // Folded thumb, four knuckles, wrist plating and a tapering wake.
    const p=(a,b,w,h,tone)=>box(c,x+a*u,y+b*u,w*u,h*u,tone);
    shard(c,x-10*u,y,-42*u,-2*u,11*u,'#068c99');
    shard(c,x-12*u,y-3*u,-49*u,-3*u,5*u,color);
    p(-23,-7,18,15,'#10618c');p(-22,-6,11,13,color);
    p(-20,-6,3,13,white);p(-14,-7,2,15,ink);
    for(let i=0;i<4;i++) {
      const a=-11-abs(i-1),b=-10+i*5;
      p(a-2,b,14,6,ink);p(a,b+1,11,4,color);p(a+6,b+1,4,2,white);
    }
    p(-15,4,12,7,ink);p(-14,5,10,5,color);p(-13,7,7,2,white);
  }
  function fracture(c,x,y,angle,r,width,color) {
    const dx=cos(angle),dy=sin(angle);
    for(const s of [-1,1]) {
      const u=dx*r*s,v=dy*r*s;
      shard(c,x,y,u,v,width+5,ink);
      shard(c,x,y,u,v,width,color);
      shard(c,x,y,u*.9,v*.9,max(1,width*.4),white);
    }
  }
  function cross(c,x,y,r,color) {
    const w=round(r*.34);
    box(c,x-w-2,y-r-2,w*2+4,r*2+4,ink);
    box(c,x-r-2,y-w-2,r*2+4,w*2+4,ink);
    box(c,x-w,y-r,w*2,r*2,color);
    box(c,x-r,y-w,r*2,w*2,color);
    box(c,x-1,y-r+2,2,r*2-4,white);
    box(c,x-r+2,y-1,r*2-4,2,white);
  }
  function skyfall(c,x,y,r,t) {
    for(let i=-4;i<=4;i++) {
      const a=2+i*7, h=80+18*sin(i+t*.47)-abs(i)*9;
      shard(c,x+a,y,a*.8,-h,15,i%2?flame:gold);
      shard(c,x+a,y,a*.5,-h*.78,9,i%2?white:'#fff183');
    }
    oval(c,x,y,r,r,'#fe6820');
    oval(c,x,y,r-4,r-4,gold);
    oval(c,x,y,r-8,r-8,ink);
    flare(c,x,y,r*.91,cyan,t*.13,10);
    arc(c,x,y,r*1.39,r*.42,cyan,0,TAU,3,.31);
    arc(c,x,y,r*1.39,r*.42,white,t*.13,3,2,-.31);
  }
  function gateArrow(c,x,y,w) {
    const tip=x+14;
    shard(c,x-8,y,-w,0,14,indigo);
    line(c,x-w,y,x,y,cyan,6);line(c,x-w,y,x,y,white,2);
    for(const s of [-1,1]) {
      shard(c,tip,y,-40,22*s,11,indigo);
      shard(c,tip,y,-42,21*s,7,cyan);
      line(c,tip,y,x-20,y+16*s,white,3);
      shard(c,x-14,y+6*s,-w*.65,10*s,4,cyan);
      line(c,x-w*.72,y,x-w*.86,y+8*s,gold,4);
    }
    diamond(c,x-5,y,8,gold);
    star(c,x-5,y,23,16,white);
  }

  // The freight rig is painted at 1:1 only once. The suspension, running
  // lights, turbine and speed wake are animated over the cached body.
  let rig;
  function surface(w,h) {
    const can=document.createElement('canvas');
    can.width=w;can.height=h;
    return can.getContext('2d');
  }
  function freightRig() {
    const g=surface(158,76);
    const b=(x,y,w,h,col)=>box(g,x,y,w,h,col);
    const l=(x,y,u,v,col,s=1)=>line(g,x,y,u,v,col,s);
    const steel='#647ba3',silver='#bfd4ee',night='#10122a',dark='#282846',rust='#9c2833';
    const paint='#f54132',light='#ff9653',glint='#fff5be';
    // Trailer body, cooling fins, locking ribs and reflective edge trim.
    b(1,4,94,54,ink); b(4,2,91,55,ink); b(3,4,90,51,steel);
    b(5,6,86,46,night);b(7,8,82,43,'#254881');
    for(let x=9;x<89;x+=7) {
      b(x,9,2,41,'#1b3062');b(x+2,9,1,40,'#416397');
      b(x+2,9,1,17,steel);b(x+5,9,1,40,dark);
    }
    b(5,4,86,1,silver);b(7,7,81,1,'#6092b7');
    for(const x of [5,84]) {
      b(x,7,4,45,ink);b(x+1,9,2,40,steel);
      for(const y of [9,27,45]) b(x,y,4,2,silver);
    }
    b(8,47,76,2,night);b(8,48,76,1,cyan);
    for(let x=4;x<92;x+=8)b(x,53,6,2,x%16===4?paint:silver);
    // Three speed vanes bracket the lightning insignia on the box.
    for(let i=0;i<3;i++) {
      const x=18+i*8;
      for(const s of [-1,1]) {
        l(x,29,x-7,29+s*9,ink,6);
        l(x,29,x-7,29+s*9,i===2?white:cyan,3);
      }
    }
    for(let i=0;i<15;i++) {
      const x=56-i;
      b(x-4,13+i,20,1,night);b(x-2,13+i,15,1,gold);
      b(x+1,13+i,10,1,white);
      b(x-5,28+i,20,1,night);b(x-3,28+i,15-i*.64,1,flame);
      b(x-1,28+i,11-i*.68,1,gold);
    }
    b(39,26,27,4,night);b(41,26,22,2,gold);b(42,28,20,2,flame);
    for(const y of [16,19,22])b(70,y,9,1,silver);
    b(72,37,6,6,night);b(73,38,4,2,gold);
    // Rear lamps and a pair of chimney stacks between the bed and cab.
    b(0,43,4,18,ink);b(1,46,2,5,red);b(1,53,2,3,gold);
    for(const x of [95,101]) {
      b(x,3,6,48,ink);b(x+1,7,4,41,steel);b(x+1,6,1,31,silver);
      b(x+1,4,4,2,night);
      for(const y of [12,15,30,33])b(x,y,5,1,night);
    }
    // Reinforced chassis, struts, a low belly plate and fuel tank.
    b(3,56,151,11,ink);b(5,58,143,3,steel);b(6,59,110,1,silver);
    b(48,61,69,8,ink);b(56,66,41,9,ink);b(60,69,33,4,steel);
    b(53,61,24,9,night);b(54,62,22,6,silver);b(54,65,22,3,steel);
    for(const x of [56,71])b(x,61,3,8,dark);
    for(let x=60;x<91;x+=6)l(x,72,x+3,69,night,2);
    b(104,6,24,51,ink);b(107,2,19,12,ink);
    b(106,8,21,45,rust);b(108,4,17,9,paint);b(108,5,16,1,light);
    for(let i=0;i<5;i++)b(108,15+i*4,6,2,night);
    // Stepped windscreen, side glass, cowl and sun visor.
    for(let i=0;i<23;i++) {
      const x=133+round(i*.65);
      b(115,10+i,x-111,1,ink);b(116,10+i,x-114,1,paint);
      if(i>3) {
        b(118,10+i,x-118,1,night);
        b(120,10+i,x-121,1,i>14?'#164677':'#36bced');
        if(i<16) b(121+(i%3===1?2:0),10+i,3,1,'#7ddfff');
        b(x-8,10+i,2,1,night);b(x-5,10+i,2,1,ice);
      }
    }
    b(112,8,25,6,ink);b(113,9,23,3,paint);b(113,9,23,1,light);
    for(let x=115;x<136;x+=6)b(x,10,3,2,gold);
    b(109,31,39,25,ink);b(110,33,36,21,paint);
    b(111,33,31,2,light);b(112,36,20,16,rust);b(113,36,18,14,paint);
    b(115,37,6,2,ink);b(116,37,4,1,silver);
    b(110,43,28,4,glint);b(110,47,27,2,gold);
    l(124,48,132,40,paint,3);b(132,34,2,15,night);
    b(144,23,5,9,ink);b(145,24,2,6,silver);
    // Grille, armored bumper and headlamp cluster.
    b(136,35,17,23,ink);b(137,37,14,18,rust);b(137,37,13,4,paint);
    b(137,37,13,1,light);b(140,42,12,12,ink);
    for(let i=0;i<4;i++)b(141,43+i*3,10,1,steel);
    b(145,48,3,3,glint);b(135,44,5,5,gold);b(135,44,4,3,white);
    b(147,53,10,12,ink);b(146,55,9,7,steel);b(146,55,9,2,silver);
    b(150,59,5,2,glint);b(107,55,14,12,ink);
    for(let y=57;y<66;y+=4)b(109,y,10,2,steel);
    // Four steel hubs, tread blocks, wheel wells and luminous lug nuts.
    for(const x of [16,39,92,132]) {
      const y=63;
      oval(g,x,y,13,13,ink);oval(g,x,y,11,11,dark);
      for(let i=0;i<12;i++) b(x+10*cos(i*PI/6)-1,y+10*sin(i*PI/6)-1,2,2,night);
      oval(g,x,y,8,8,ink);oval(g,x,y,7,7,steel);oval(g,x,y-1,6,5,silver);
      oval(g,x,y,5,5,night);oval(g,x,y,2,2,x===132?paint:cyan);
      for(let i=0;i<6;i++) b(x+4*cos(i*PI/3),y+4*sin(i*PI/3),1,1,ice);
      arc(g,x,y,13,13,x===132?red:steel,3.41,2.54,2);
    }
    return g.canvas;
  }
  function truck(c,p,t) {
    const flight=p.launched, frame=p.source?.time??p.age;
    if(!flight && frame>=21 && typeof window.truckLift==='function')
      c.translate(0,round(window.truckLift(frame)+78));
    if(!flight && frame<24) {
      for(let j=-4;j<=4;j++) {
        const u=j*17+4*sin(t+j);
        shard(c,u,9,0,-95+18*cos(j+t*.3),5,j%2?aqua:ice);
      }
    }
    if(flight) {
      const u=clamp((p.age-39)/(p.flightTime||13));
      const vy=p.reflected||!p.flightTime ? 0 : (300*u-72)/p.flightTime;
      const tilt=Math.atan2(vy,abs(p.vx)||15);
      c.rotate(tilt*.52);
      for(let i=-3;i<=3;i++) {
        const len=98+27*cos(i*8+t*.6);
        shard(c,-43,9*i,-len,2*i,13,i%2?'#1264b9':aqua);
        shard(c,-52,9*i,-len*.76,2*i,6,i%2?cyan:white);
      }
      for(const s of [-1,1]) arc(c,35,0,48,50,s===1?aqua:ice,s*.48,.55,4);
    }
    c.imageSmoothingEnabled=false;
    c.drawImage(rig||(rig=freightRig()),-79,-39);
    for(const x of [-74,7,32]) {
      if((t+x)%9<4) star(c,x,-34,4,5,x===32?gold:ice);
    }
    star(c,61,7,flight?12:5,4,white);
    if(flight) {
      shard(c,69,6,38,2,5,gold);
      shard(c,69,6,27,1,3,white);
      arc(c,55,0,28,43,aqua,-1.31,2.62,4);
      arc(c,61,0,27,39,white,-1.23,2.46,2);
    }
  }

  // Intersect a sphere with the 12 pentagon and 20 hexagon face planes
  // of a truncated icosahedron. Cache the native 59px rotation cycle.
  const ballFrames=[],planes=[];
  function forgeBall(frame) {
    if(!planes.length) {
      const v=[[0,0,1],[0,0,-1]];
      for(let i=0;i<10;i++) {
        const a=TAU*i/10;
        v.push([cos(a)*2/Math.sqrt(5),sin(a)*2/Math.sqrt(5),(i%2?-1:1)/Math.sqrt(5)]);
      }
      const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
      for(let i=0;i<12;i++) {
        planes.push([...v[i],true]);
        for(let j=i+1;j<12;j++) for(let k=j+1;k<12;k++) {
          if(dot(v[i],v[j])<.4||dot(v[j],v[k])<.4||dot(v[k],v[i])<.4)continue;
          planes.push(v[i].map((u,m)=>(u+v[j][m]+v[k][m])/Math.sqrt(3+6/Math.sqrt(5))));
        }
      }
    }
    const g=surface(59,59),a=frame*TAU/24,u=cos(a),v=sin(a),tilt=.28*sin(a)+.21;
    const b=sin(tilt),d=cos(tilt),dark=['#10122a','#18264c','#253956','#425884','#49688e'];
    const metal=['#3a4768','#657390','#a0b3d1','#d6e4ee','#fffde9'];
    for(let y=-29;y<=29;y++) for(let x=-29;x<=29;x++) {
      const s=(x*x+y*y)/841;
      if(s>1)continue;
      const z=Math.sqrt(1-s),vx=(x*u+y*v)/29,vy=(y*u-x*v)/29;
      const nx=vx*d-z*b,nz=vx*b+z*d;
      let best=-1,second=-1,pent=false;
      for(const n of planes) {
        const v=(n[0]*nx+n[1]*vy+n[2]*nz)*(n[3] ? .974:1);
        if(v>best){second=best;best=v;pent=n[3]}
        else if(v>second)second=v;
      }
      const line=best-second,lum=clamp(z*.64-x*.017-y*.019);
      let col=(pent?dark:metal)[min(4,Math.floor(lum*5))];
      if(line<.016||s>.917)col=ink;
      else if(pent&&best>.965)col=best>.971?white:gold;
      else if(pent&&line>.027&&line<.045)col=lum>.58?gold:flame;
      else if(line<.026)col=lum>.43?white:'#4e617b';
      else if(s>.84&&x+y>0)col=flame;
      g.fillStyle=col;g.fillRect(x+29,y+29,1,1);
    }
    return g.canvas;
  }
  function ironBall(c,p,t) {
    const small=p.r<25,kick=p.launched||small,age=p.age;
    if(small)c.scale(p.r/29,p.r/29);
    const frame=round((kick?4+(age-17)*1.87+48:age*.23))%24;
    if(kick) {
      for(let j=-3;j<=3;j++) {
        const len=85-abs(j)*14+11*cos(t*.6+j);
        shard(c,-13,j*7,-len,j,13,ember);
        shard(c,-17,j*7,-len*.8,j,8,gold);
        shard(c,-18,j*7,-len*.53,j,4,white);
      }
      arc(c,-4,0,37,32,flame,-1.48,2.96,5);
      arc(c,-4,0,38,32,white,-1.17,2.34,2);
    } else {
      const r=47-15*ease(age/10);
      arc(c,0,27,r,6,gold,0,TAU,2);
      for(let i=0;i<3;i++) {
        const a=age*.15+i*TAU/3;
        arc(c,0,0,r,r,i===1?white:gold,a,1.4,2);
      }
      if(age<5)c.globalAlpha*=.25+.15*age;
    }
    c.drawImage(ballFrames[frame]||(ballFrames[frame]=forgeBall(frame)),-29,-29);
    star(c,-14,-17,kick?7:5,6,white);
    if(kick)arc(c,-3,2,37,10,gold,0,PI,2,.34);
  }

  // The dense smoke conceals River's blink, then splits at the centre as
  // he reappears. The cab, tyres and locking bars scatter on truck impact.
  function detonation(c,e,k) {
    const truck=e.kind==='truck',age=e.age,span=truck?89:60;
    const burst=ease(age/7), hot=clamp(1-age/14), ground=floor-e.y;
    c.scale(e.face,1);
    if(!e.front) {
      plume(c,0,ground,k,truck?aqua:gold,span*1.55);
      for(let j=0;j<(truck?16:9);j++) {
        const sign=j%2?1:-1,x=sign*(16+j%5*15+age*(2+j%3));
        const y=min(ground-4,age*(-5-j%6)+age*age*.3);
        if(j<2&&truck) {
          oval(c,x,y,11,11,ink);oval(c,x,y,7,7,'#475778');
          oval(c,x,y,5,5,ink);oval(c,x,y,2,2,cyan);
          line(c,x+3*cos(age),y+3*sin(age),x+6*cos(age),y+6*sin(age),white,2);
        } else {
          const a=age*.36+j*2.4,u=cos(a)*10,v=sin(a)*10;
          line(c,x,y,x+u,y+v,ink,6);
          line(c,x,y-1,x+u,y+v-1,truck?(j%3?red:aqua):ice,3);
        }
      }
      return;
    }
    const radius=span*(.31+.69*burst);
    // After the first blast, a second fireball runs through the engine at
    // the front of the cab. It reaches the opponent below the chassis.
    if(truck&&age<14) {
      const x=46+16*burst,y=24+13*burst;
      const radius=19+21*ease(age/5);
      for(let j=0;j<6;j++) {
        const a=TAU*j/6+.34,dx=x+radius*.58*cos(a),dy=y+radius*.58*sin(a);
        const r=radius*.56*(1-age/22);
        oval(c,dx,dy,r+3,r+3,ink);
        oval(c,dx,dy,r,r,age<9?'#e34425':'#44384e');
        if(age<9)oval(c,dx,dy,r*.72,r*.72,gold);
      }
      if(age<8)flare(c,x,y,radius*1.49,white,.22);
    }
    c.save();
    if(age>13)c.globalAlpha*=clamp(1-(age-13)/15);
    // A separate rim-light pass keeps the smoke mass continuous.
    for(let pass=0;pass<3;pass++) for(let j=0;j<13;j++) {
      const a=TAU*j/13+k*.61;
      const x=radius*(.74*cos(a)+.18)+(j%3-1)*8;
      const r=(truck?24:19)*(1.1+.18*cos(j*8+k*9))*(.5+.5*burst)*(1-.33*k);
      const y=min(ground-r,-13-35*k+radius*.48*sin(a)+8*cos(5*j));
      if(!pass)oval(c,x,y,r+3,r+3,'#0e0f26');
      else if(pass===1)oval(c,x,y,r,r,'#696585');
      else oval(c,x-(x<0?-2:2),y+3,r-1,r-1,'#353248');
    }
    oval(c,radius*.17,-11-35*k,radius*.47,radius*.31,'#28233a');
    for(let j=0;j<8;j++) {
      const a=TAU*j/8-.6*k,x=radius*(.36*cos(a)+.17),y=-11-35*k+radius*.28*sin(a);
      const r=(truck?27:23)*(1-.48*k);
      oval(c,x,y,r,r,'#28233a');
      if(hot>.06) {
        const f=r*hot*(1+.3*cos(j+age*.41));
        oval(c,x,y,f+5,f+4,'#b2212f');oval(c,x,y,f,f,flame);
        oval(c,x,y+3,f*.78,f*.77,gold);
      }
    }
    c.restore();
    if(hot>.12) {
      for(let i=0;i<13;i++) {
        const a=i*TAU/13+.48,dx=cos(a),dy=sin(a);
        const len=24+(span+34*(i%3))*(.51+.49*burst);
        const h=hot*len*.37;
        const x=dx*len*(1-hot*.72),y=min(ground-3,dy*len*.88*(1-hot*.57));
        shard(c,x,y,h*dx,min(ground-y,h*dy),10*hot,flame);
        shard(c,x,y,h*dx*.71,min(ground-y,h*dy*.71),6*hot,white);
      }
      flare(c,4,-6,64*hot,gold,.11,10);
    }
    for(let i=0;i<17;i++) {
      const x=(sin(i*13)*span+.12*span)*burst,y=ground-(i*21+age*3)%122;
      box(c,x,y,i%2?2:3,4,i%3?flame:gold);
    }
  }
  function vanish(c,e,k) {
    const fade=1-k;
    c.scale(e.face,1);
    if(!e.arrive) {
      for(let j=-4;j<=4;j++) {
        const x=j*3+26*k,y=j*8+4*cos(j);
        shard(c,x,y,41*fade,-4,5,j%2?gold:white);
      }
    } else {
      for(let i=0;i<8;i++) {
        const a=i*PI/4+.29, r=16+49*ease(k);
        const x=r*cos(a),y=r*sin(a);
        shard(c,x,y,-x*.71,-y*.71,6*fade,i%2?gold:flame);
        if(i%2)star(c,x,y,5,4,white);
      }
      arc(c,1,0,18+31*ease(k),40,gold,-1.56,3.12,3);
    }
    for(let j=-2;j<=2;j++) {
      const h=(41-abs(j)*5)*fade;
      shard(c,j*7,h,0,-2*h,6*fade,j?flame:gold);
      box(c,j*7,-h,2,2*h,white);
    }
  }
  // Consecutive returns warm from ice blue to gold and then white-hot.
  const rallyTints=[cyan,'#fff184','#ff8585','#ffeaff'];
  const rallyTint=n=>rallyTints[min(3,max(0,(n||1)-1))];
  function deflect(c,e,k) {
    const x=e.id==='x',base=x?indigo:blue,hot=e.returns>1?rallyTint(e.returns):x?rose:cyan;
    const fade=1-k,r=14+47*ease(k),ready=e.type==='prime';
    c.scale(e.face,1);
    if(ready) {
      for(let s=0;s<3;s++) {
        const a=s*TAU/3+1.1*k,w=44-23*ease(k);
        arc(c,0,0,w*.61,w,s?hot:white,a,1.63,2);
        diamond(c,w*.61*cos(a),w*sin(a),3,s===2?gold:hot);
      }
      line(c,-9,24,10,-27,hot,4);
      line(c,-9,24,10,-27,white,2);
      return;
    }
    // Successful contact bursts into two-tone mirror facets. Keep the
    // opening over the defender's face clear, including during hitstop.
    glow(c,0,0,41,42,hot);
    if(e.returns>1)for(let i=1;i<min(e.returns,5);i++){
      const w=r+7*i;
      arc(c,0,0,w*.82,w,hot,-1.14+k*.9,1.81,2,-.4);
      diamond(c,w*.82,9*i-29,3,ink,hot);
    }
    for(const s of [-1,1]){
      const a=s<0?PI+.24:.24;
      arc(c,0,0,r*.65,r,ink,a,2.47,5,-.44);
      arc(c,0,0,r*.65,r,s<0?hot:gold,a,2.47,3,-.44);
      arc(c,0,0,r*.65,r,white,a+.15,1.71,1,-.44);
    }
    for(let j=0;j<(reduced?6:13);j++){
      const a=j*2.4+.15,b=a+.6+2*k;
      const d=(19+11*(j%5))*ease(k+.14),u=d*cos(a),v=d*sin(a);
      const dx=cos(b),dy=sin(b),len=(10+(j%3)*5)*fade;
      const w=3+(j%3),tint=j%3?hot:gold;
      shard(c,u,v,-dx*len,-dy*len,w+2,ink);
      shard(c,u,v,-dx*len,-dy*len,w,j%3?base:flame);
      shard(c,u,v,-dx*len,-dy*len+2,w*.65,tint);
      shard(c,u,v,-dx*len*.81,-dy*len*.81,1,white);
      if(j%3===0)star(c,u,v,3*fade,5*fade,white);
    }
    if(k<.55){
      const s=1-k/.55;
      fracture(c,0,0,-1.06,45*s,7*s,gold);
      fracture(c,0,0,.52,30*s,5*s,hot);
      star(c,0,0,22*s,15*s,white);
    }
  }
  // A second parry sends the same object forward along its recorded path.
  // Mark upcoming turns on the correct side of its fractional cursor.
  function returnPath(c,p){
    const path=p.path;
    if(!path?.length)return;
    const dir=p.direction,first=dir>0?Math.floor(p.cursor)+1:Math.ceil(p.cursor)-1;
    const tint=rallyTint(p.returns);
    for(let i=0;i<(reduced?3:7);i++){
      const q=path[first+i*dir];
      if(!q)break;
      if(q.element)diamond(c,q.x,q.y,4,gold,white);
      else {
        box(c,q.x-1,q.y-1,3,3,ink);
        box(c,q.x,q.y,1,1,i%2?tint:white);
      }
    }
  }
  function reflected(c,p){
    const a=Math.atan2(p.vy,p.vx);
    c.save();c.translate(round(p.x),round(p.y));c.rotate(a);
    const r=min(27,(p.r||p.size*.5||5)+7);
    const n=min(4,p.returns||1),tint=rallyTint(n);
    if(n>1)glow(c,-3,0,r+5*n,r+4*n,tint);
    for(const s of [-1,1]){
      shard(c,r,0,-r,s*r,4,indigo);
      shard(c,r,0,-r,s*r,2,tint);
      shard(c,r-1,0,-r*.8,s*r*.8,1,white);
      for(let j=1;j<n;j++)
        shard(c,-6*j,s*r*.72,-r,s*5,3,j%2?tint:white);
    }
    star(c,r,0,4,4,white);
    c.restore();
  }
  function rush(c,f,t,front) {
    const warm=f.id==='river'||f.id==='james',col=warm?gold:aqua,base=warm?ember:'#186bb9';
    const k=pulse(t+1,0,16,4);
    c.save();c.translate(round(f.x),round(f.y)-30);c.scale(f.action.def.retreat?-f.face:f.face,1);
    c.globalAlpha*=k;
    if(front) {
      arc(c,-5,0,42,38,col,-1.23,2.35,3);
      arc(c,-4,0,46,42,white,-1.01,1.46,2);
      arc(c,-3,4,50,39,col,-.11,.47,2);
      for(let i=0;i<3;i++) {
        const x=-7-((t*7+i*19)%48);
        shard(c,x,27,-19,-7,3,i%2?col:white);
      }
    } else for(let i=-3;i<=3;i++) {
      const x=-5-(t*9+i*31+96)%47,y=8*i;
      shard(c,x,y,-58-19*cos(t+i),-y*.27,8,base);
      shard(c,x,y,-39-14*cos(t+i),-y*.22,4,col);
    }
    c.restore();
  }
  // The spell gestures and their preparation effects share the action clock.
  // Capture the impact separately so the lock stays where it was cast.
  function gravityLock(c,t) {
    const r=t<12?41+18*(1-ease(t/12)):41*(1-ease((t-12)/16));
    glow(c,0,0,r+10,r+10,violet);
    for(let i=0;i<4;i++) {
      const a=i*PI/2+.04*t;
      arc(c,0,0,r,r,ink,a,.91,5);
      arc(c,0,0,r,r,rose,a,.91,3);
      arc(c,0,0,r,r,white,a,.53);
      const u=r*cos(a),v=r*sin(a);
      diamond(c,u,v,5,ink);
      diamond(c,u,v,4,rose);
    }
    for(const s of [-1,1]){
      arc(c,0,0,r*1.19,r*.31,lilac,.2,TAU,2,s*.49);
      star(c,s*r*1.19,s*r*.58,5,5,white);
    }
  }
  function orbitPower(c,f,enemy) {
    const {id,action,face}=f,t=action.time;
    c.save();
    c.translate(round(f.x),round(f.y)-42);
    c.scale(face,1);
    if(id==='steve'){
      c.globalAlpha*=pulse(t,0,20,5);
      for(let i=0;i<4;i++){
        const k=((t+3*i)%12)/12,x=150-112*k;
        arc(c,x,0,5,7+18*(1-k),i%2?aqua:white,1.75,2.78,2);
        if(!reduced)shard(c,x,0,22,0,3,blue);
      }
      star(c,29,0,8,10,white);
    }else if(id==='zoe') {
      c.globalAlpha*=pulse(t+1,0,24,5);
      if(t<12){
        c.save();
        const x=max(22,min(618,enemy.x+36*Math.sign(enemy.x-f.x)));
        c.translate(round((x-f.x)*face),round(enemy.y-f.y));
        gravityLock(c,t);
        c.restore();
      }
      const r=41-31*ease(t/12);
      for(let i=0;i<6;i++){
        const a=t*.19+i*PI/3;
        shard(c,26+r*cos(a),-26+r*sin(a),10*cos(a-.8),10*sin(a-.8),4,i%2?rose:lilac);
      }
    } else if(id==='scarlett7') {
      c.globalAlpha*=pulse(t+1,0,33,6);
      const r=round(54*ease(t/8));
      arc(c,0,-6,r,r*.86,cyan,PI,PI,2);
      arc(c,0,-6,r+5,r*.86+5,gold,PI+.25,PI-.5);
      for(const s of [-1,1]){
        for(let j=0;j<4;j++) {
          const u=s*(22+j*6),v=-37+j*13;
          shard(c,u,v,s*(19-j*2),-11,4,j%2?cyan:gold);
          diamond(c,u+s*(19-j*2),v-11,3,ice);
        }
      }
      for(let i=0;i<3;i++){
        const k=clamp((t-6-i*6)/4);
        if(k===1)continue;
        const x=34*k+42*(i-1)*(1-k),y=(i===1?-69:-51)*(1-k);
        flare(c,x,y,10,gold,.27*t,6);
      }
    } else if(id==='tony') {
      c.globalAlpha*=pulse(t+1,0,26,6);
      const r=10+29*ease(t/14);
      for(let i=0;i<9;i++){
        const a=t*.21+i*TAU/9;
        sodaBubble(c,r*cos(a),r*1.23*sin(a),3+i%4,t);
      }
    } else if(id==='seer') {
      c.globalAlpha*=pulse(t+1,0,20,5);
      const r=51-27*ease(t/9);
      for(let i=0;i<8;i++){
        const a=i*PI/4+t*.12;
        arc(c,11,-7,r,r,indigo,a,.54,4);
        arc(c,11,-7,r-1,r-1,gold,a,.38,2);
        shard(c,11+r*cos(a),-7+r*sin(a),6*sin(a),-11,4,cyan);
      }
      for(let i=0;i<3;i++)arc(c,23,-14,8+i*6,10+i*8,blue,-.87,1.74,2);
    }
    c.restore();
  }
  // Motion-input launchers share one upward trajectory, but the source of
  // the lift follows each weapon. Horizontal rings then mark aerial cancels.
  function launcher(c,e,k) {
    c.scale(e.face,1);
    const {id,reach:r}=e,col=colors[id],a=ease(k),h=34+21*a;
    if(id==='tony') {
      bolt(c,14,20,r-12,-h,e.age,crimson);
      cross(c,r-15,22-68*a,9,col);
    } else if(id==='seer') {
      for(let i=-1;i<=1;i++) {
        const x=r-18+10*i;
        shard(c,x,22,i*12,-h-21,10,ember);
        shard(c,x,20,i*9,-h-8,6,gold);
        diamond(c,x+i*17,20-h-3-i*5,3,flame);
      }
      eye(c,r-17,11-h*a,10,0);
    } else if(id==='leoni') {
      fracture(c,r-23,0,-.86,44+18*a,7*(1-k),col);
      crescent(c,4,-4,r-6,h,1.25,-2.7,5,k,blue,white);
    } else if(id==='james') {
      plume(c,r-13,36,k,col,43);
      for(let i=0;i<3;i++) {
        const x=r-8-i*9,y=21-68*a;
        shard(c,x,y,4,43,9-i*2,i?gold:ember);
        diamond(c,x+9-i*4,y-7-5*i,4,'#74333a',gold);
      }
    } else if(id==='lily') {
      coral(c,r-13,26,h+14,1);
      crescent(c,6,3,r-7,h,1.3,-2.68,7,k,col,white);
    } else if(id==='x') {
      fracture(c,r-17,0,-.97,47+26*a,8*(1-k),rose);
      for(let i=-2;i<=2;i++)box(c,r-24+7*i,i*11-33*a,21,3,cyan);
    } else if(id==='yang') {
      crescent(c,8,0,r-9,h,1.6,-3.13,9,k,col,white);
      crescent(c,15,0,r-22,h+8,1.42,-2.97,5,k,crimson,white);
      star(c,r-19,26-70*a,7,10,white);
    } else if(id==='zoe'||id==='scarlett7') {
      for(let j=0;j<3;j++) {
        const x=r-17,y=24-65*((k+j/3)%1),w=26-j*3;
        arc(c,x,y,w,9,col,0,TAU,3);
        arc(c,x,y,w,9,id==='zoe'?rose:cyan,e.age*.41,3.8,2);
        diamond(c,x+w*cos(j+e.age*.31),y+9*sin(j+e.age*.31),4,col);
      }
    } else if(id==='leo') {
      const x=r-9,y=-6-64*a;
      line(c,x-5,23,x,y,ember,5);
      line(c,x-5,23,x,y,gold,3);
      for(let i=0;i<25;i++) {
        const top=y+3+2*sin(.19*i+5*k),h=i>15?13+abs(20-i):18;
        box(c,x+i,top,1,h,gold);
        box(c,x+i,top+2,1,h-4,'#b8312a');
      }
      diamond(c,x+11,y+12,4,gold);
      diamond(c,x,y,5,gold);
      star(c,x,y,7,9,white);
    } else if(id==='sample') {
      for(let i=0;i<3;i++) {
        const x=36+i*8,y=-7-i*13-15*a;
        shard(c,x,y,-13,24,6,col);
        star(c,x,y,5,7,white);
      }
      flare(c,31,-7,17*(1-k),lilac,.4,6);
    } else if(id==='lee'||id==='nikolaos') {
      const x=r-13,y=18-42*a;
      if(id==='lee')spectralFist(c,x,y,1.15,aqua);
      else cross(c,x,y,11,mint);
      for(let j=-1;j<=1;j++) {
        shard(c,x+j*13,y-17,-8,58,8,id==='lee'?aqua:flame);
        shard(c,x+j*13,y-17,-5,35,4,white);
      }
    } else {
      const river=id==='river',bow=id==='jessie';
      crescent(c,5,1,r-4,h,1.54,-3.1,12,k,col,white);
      arc(c,7,1,r+2,h+5,river?flame:bow?gold:ice,-1.38,2.79,3);
      if(bow) {
        line(c,22,-h,56,0,gold,2);line(c,22,h,56,0,gold,2);
        diamond(c,56,0,4,cyan);
      } else if(river)arc(c,7,1,r-7,h-12,flame,-1.42,2.8,3);
      else line(c,22,16,r,-h*.91,cyan,4);
    }
  }
  function lift(c,e,k) {
    const {color}=e,h=12+74*ease(k);
    for(let i=-2;i<=2;i++) {
      const x=i*10,y=26-h+abs(i)*8;
      shard(c,x,y,-i*3,h*.76,i?4:8,i?color:white);
      if(i%2) diamond(c,x,y,4,color);
    }
    arc(c,0,28-h,32,9,color,0,TAU,3);
    arc(c,0,26-h,34,10,white,k*4,3,2);
    arc(c,0,35,39,7,color,0,TAU,2);
  }

  // Moon Court. One 1:1 sprite is shared by the fan, the satellite and
  // the title art. Origin is the ruby on the cup; tip is 60 px along +x.
  let rapierArt;
  function makeRapier() {
    const sheet=document.createElement('canvas');
    sheet.width=86;sheet.height=29;
    const c=sheet.getContext('2d');
    const dark='#282345',low='#574e81',steel='#8988b6',silver='#ccd6f7';
    c.translate(24,14);
    // Thin triangular blade with a raised ridge and a shaded fuller.
    for(let i=1;i<=60;i++){
      const w=i<13?3:i<40?2:i<56?1:0;
      box(c,i,-w,1,2*w+1,dark);
      if(w>1)box(c,i,1-w,1,2*w-1,steel);
      if(w===3)box(c,i,2,1,1,low);
      if(i<40)box(c,i,-1,1,1,silver);
      box(c,i,0,1,1,i<59?white:ice);
    }
    // Wired grip, fluted bead, single knuckle bow.
    box(c,-18,-2,16,5,ink);
    box(c,-17,-1,15,3,low);
    for(let x=-15;x<-4;x+=2)line(c,x,-1,x-1,1,silver);
    for(const size of [3,1]){
      const col=size===3?dark:silver;
      line(c,-19,1,-15,6,col,size);line(c,-15,6,-9,8,col,size);
      line(c,-9,8,-2,8,col,size);
      arc(c,-1,0,4,9,col,-1.7,3.23,size);
    }
    line(c,-14,6,-10,7,white);
    oval(c,-19,0,4,4,ink);oval(c,-19,0,3,3,steel);
    arc(c,-19,0,2,3,silver,PI*.5,PI);
    box(c,-19,-3,1,7,low);box(c,-19,-2,1,4,white);
    box(c,-22,0,1,2,white);
    // Opposing, open quillon scrolls behind the shell.
    for(const w of [3,1])for(const s of [-1,1]){
      const col=w===3?dark:silver;
      const x=4*s,y=-9*s;
      line(c,0,0,-s,-s*5,col,w);line(c,-s,-s*5,x-3*s,y,col,w);
      arc(c,x,y,3,3,col,s===1?PI:0,PI*1.6,w);
      line(c,x+s,y+3*s,x-2*s,y+s,col,w);
      if(w===1)box(c,x-s,y-3,3,1,white);
    }
    for(const s of [-1,1]){
      line(c,-6,0,-4,s*6,dark,3);line(c,-4,s*6,1,s*8,dark,3);
      line(c,-6,0,-4,s*6,steel);line(c,-4,s*6,1,s*8,white);
      line(c,-3,s*5,4,s*2,silver,2);
      line(c,2,s*7,5,s*3,dark,3);line(c,2,s*7,5,s*3,white);
      box(c,1,s*8-1,2,2,silver);
    }
    diamond(c,0,0,5,dark,silver);
    diamond(c,0,0,3,'#9f1047',crimson);
    box(c,-1,-1,2,1,'#ffb3cc');box(c,0,-1,1,1,white);
    return sheet;
  }
  function rapierSword(c,x,y,angle,scale=1) {
    if(!rapierArt)rapierArt=makeRapier();
    c.save();
    c.imageSmoothingEnabled=false;
    c.translate(round(x),round(y));
    c.rotate(angle);c.scale(scale,scale);
    c.drawImage(rapierArt,-24,-14);
    c.restore();
  }
  window.RapierFX={sword:rapierSword};

  const mix=(a,b,k)=>a+(b-a)*k;
  const smooth=k=>clamp(k)**2*(3-2*clamp(k));
  const turn=(a,b,k)=>a+Math.atan2(sin(b-a),cos(b-a))*k;
  function rapierStreak(c,x,y,a,d,hot=false) {
    const ux=cos(a),uy=sin(a),col=hot?crimson:colors.yang;
    const len=min(125,d)*(reduced?.42:1);
    if(len<2)return;
    c.save();
    c.globalAlpha*=reduced?.28:.63;
    shard(c,x,y,-ux*len,-uy*len,hot?9:6,col);
    shard(c,x,y,-ux*len*.76,-uy*len*.76,3,white);
    if(!reduced)for(const s of [-1,1]){
      const u=x-uy*6*s,v=y+ux*6*s;
      line(c,u,v,u-ux*len*.7,v-uy*len*.7,s>0?ice:crimson);
    }
    c.restore();
  }
  // Expand to a quarter ellipse at the walls, keeping all ten blades
  // in the viewport without piling the clipped ones on a single point.
  function rapierFan(c,f,foe,front) {
    const {hits}=window.YangRapier,t=f.action.time,end=hits[hits.length-1];
    if(!foe||t>end+12)return;
    const tx=foe.x,ty=foe.y-42;
    const m=c.canvas.width===640&&c.getTransform?.();
    const k=m?.a>0?m.a:1,dx=m?.e||0,dy=m?.f||0;
    const air=clamp((227-ty)/55),screenX=tx*k+dx;
    const edge=204/k;
    const left=clamp((edge-tx-dx/k)/edge),right=clamp((edge+tx-(640-dx)/k)/edge);
    const reach=max(82,(246-(88-dy)/k-26));
    const lift=ease((t+1)/10);
    const order=[0,9,2,7,1,8,3,6,4,5];
    const anchor=i=>{
      const s=i/9,a=(s-.5)*2.8;
      const q=s*(.72+.28*s)*PI/2,h=(1-s)*(1-.28*s)*PI/2;
      const middle=1-left-right;
      let u=middle*175*sin(a)+left*(22+295*sin(q))-right*(22+295*sin(h));
      let v=middle*(.22+.78*cos(a))+left*(.35+.65*cos(q))+right*(.35+.65*cos(h));
      if(air){
        // Leave a gap for a jumping target. Near the edge, the entire
        // fan shifts to the open side instead of hiding the outer blades.
        const side=screenX<249?1:screenX>391?-1:0;
        const angle=side>0?q:h;
        const open=side?side*(86+279*sin(angle)):145*sin(a)+71*max(-1,min(1,a*7));
        u=mix(u,open,air);
        if(side)v=mix(v,.25+.75*cos(angle),air);
      }
      return [tx+u/k,244-reach*v];
    };
    c.save();
    c.globalAlpha*=clamp((t+1)/5)*clamp((end+12-t)/11);
    if(!front) {
      // A moonlit strand joining the sockets. Each pearl goes dark
      // when its weapon has flown.
      const phase=clamp((end-t+2)/12);
      c.save();c.globalAlpha*=phase*.76;
      let [x,y]=anchor(0);
      for(let i=1;i<=36;i++){
        const [u,v]=anchor(i/4);
        line(c,x,y,u,v,'#201947',3);
        line(c,x,y,u,v,i%4===0?crimson:colors.yang);
        x=u;y=v;
      }
      c.restore();
      // A glancing crescent remains behind the target's body.
      const r=round(54+11*lift),cy=max(ty,155);
      c.save();c.globalAlpha*=.74;
      glow(c,tx,cy,r+16,r+16,'#6659bd');
      arc(c,tx,cy,r,r,colors.yang,2.31,3.15,2);
      arc(c,tx+7,cy+7,r+6,r+6,'#635cd0',2.51,2.87);
      for(let j=0;j<10;j++){
        const a=PI*.2*j+(reduced?0:t*.012),x=tx+cos(a)*r,y=cy+sin(a)*r;
        diamond(c,x,y,t<hits[j]?3:2,t<hits[j]?crimson:'#5d5a99',white);
      }
      c.restore();
    }
    for(let j=0;j<10;j++){
      const dt=t-hits[j],last=j===9,hot=last||j%2===1;
      const [u,v]=anchor(order[j]);
      if(!front && t<=end){
        const lit=dt<=0;
        diamond(c,u,v,lit?6:3,lit?'#726aab':'#352657',lit?crimson:colors.yang);
      }
      if(dt>(last?10:6))continue;
      const approach=clamp((dt+7)/7);
      if(front!==(approach>0))continue;
      const aim=smooth((dt+10)/5),flight=approach*approach;
      const a=Math.atan2(mix(max(ty,244),ty,aim)-v,tx-u);
      const ux=cos(a),uy=sin(a),charge=pulse(dt,-11,-2,4);
      const scale=(last?.99+.38*aim:.94)*(.83+.17*lift);
      const length=60*scale;
      const pull=reduced?0:11*(1-lift)-5*charge;
      const stop=length-(last?10:5)+max(0,dt)*1.9;
      const x=mix(u+ux*pull,tx-ux*stop,flight),y=mix(v+uy*pull,ty-uy*stop,flight);
      c.save();
      c.globalAlpha*=1-clamp(dt/(last?11:7));
      if(approach){
        rapierStreak(c,x,y,a,Math.hypot(x-u,y-v),hot);
        glow(c,x,y,20,20,hot?crimson:blue);
      }else{
        glow(c,x,y,18,18,charge?crimson:'#716af9');
        c.save();
        c.globalAlpha*=.21;
        shard(c,x+ux*7,y+uy*7,ux*(length-7),uy*(length-7),7,colors.yang);
        c.restore();
      }
      rapierSword(c,x,y,a,scale);
      if(charge||!reduced&&t<10){
        const q=charge||clamp(1-t/10),d=length*(charge?.98:lift);
        star(c,x+ux*d,y+uy*d,round(5*q),round(8*q),white);
      }else if(!reduced&&dt<0){
        const q=(t+order[j]*3)%26;
        if(q<9)star(c,x+ux*(10+5*q),y+uy*(10+5*q),2,4,white);
      }
      if(last&&dt>=-9&&dt<0) {
        for(const s of [-1,1]){
          const h=16*(1-flight);
          line(c,x-uy*h*s,y+ux*h*s,x+ux*length,y+uy*length,s===1?ice:crimson);
        }
      }
      c.restore();
    }
    c.restore();
  }

  // Use the combat clock for the whole orbit (including hit stop).
  // The travelling weapon replaces the orbit sprite, never a second copy.
  function orbitRapier(c,f,foe,front,blade,i) {
    const cfg=window.YangRapier;
    const count=f.rapiers.length,age=cfg.duration-blade.life;
    const phase=(reduced?-.35:f.rapierAge*TAU/110)+TAU*i/count;
    const ux=cos(phase),uy=sin(phase),strike=blade.strike,block=i===count-1&&f.rapierBlock;
    if(front!==(!!(strike||block)||uy>0))return;
    const radius=min(52,max(8,min(f.x,640-f.x)-12));
    const cx=max(48,min(592,f.x)),cy=f.y-64;
    let a=-PI/2+1.27*uy+.16*ux;
    let x=cx+radius*ux-18*cos(a),y=cy+32*uy-18*sin(a);
    const hand=f.face||1;
    c.save();
    c.globalAlpha*=clamp(blade.life/14);
    if(block){
      const elapsed=cfg.flash-block, guard=smooth(block/6);
      const gx=f.x+36*hand,gy=f.y-43;
      x=mix(x,gx,guard);y=mix(y,gy+25,guard);
      a=turn(a,-PI/2+.12*hand,guard);
      c.save();c.translate(round(gx),round(gy));c.scale(hand,1);
      c.globalAlpha*=guard;
      glow(c,1,0,24,52,blue);
      for(let i=0;i<3;i++){
        const r=12+i*5+(reduced?0:elapsed*.5);
        arc(c,-4,0,r,38+i*4,i?colors.yang:white,-1.41,2.82,i?1:3);
      }
      for(const s of [-1,1]){
        line(c,10,0,-5,s*38,ice);
        diamond(c,-5,s*38,5,'#352456',crimson);
      }
      const r=round((reduced?6:15)*clamp(1-elapsed/10));
      if(r)star(c,10,0,r,round(1.3*r),white);
      c.restore();
    } else if(strike&&foe){
      const idleX=x,idleY=y,idleA=a, dt=cfg.impact-strike;
      const p=clamp(dt<0?1+dt/(cfg.strike-cfg.impact):1-dt/cfg.impact);
      const q=dt<0?p*p:smooth(p);
      const tx=foe.x,ty=foe.y-42;
      const attack=Math.atan2(ty-cy+24,tx-f.x||hand);
      const reach=53;
      x=mix(x,tx-reach*cos(attack),q);
      y=mix(y,ty-reach*sin(attack),q)-(reduced?0:sin(q*PI)*(dt>0?36:19));
      a=turn(idleA,attack,smooth(p*2));
      if(dt<=0){
        rapierStreak(c,x,y,a,Math.hypot(x-idleX,y-idleY));
      }else{
        const dx=tx-x-reach*cos(a),dy=ty-y-reach*sin(a);
        rapierStreak(c,x,y,Math.atan2(-dy,-dx),min(95*p,Math.hypot(dx,dy)),true);
      }
      if(p<.5)star(c,x,y,4,6,white);
    } else {
      if(!reduced){
        for(let i=1;i<=9;i++){
          const q=phase-i*.074,u=cos(q),v=sin(q),a0=-PI/2+1.27*v+.16*u;
          box(c,cx+radius*u-18*cos(a0),cy+32*v-18*sin(a0),i<4?2:1,1,i<4?ice:colors.yang);
        }
      }
      if(age<16||blade.life<15) {
        const r=round(16*clamp((age+1)/16)*clamp(blade.life/14));
        arc(c,x,y,r,r,colors.yang);star(c,x,y,5,7,white);
      }
    }
    glow(c,x,y,16,16,block?blue:crimson);
    rapierSword(c,x,y,a,strike||block||count<2?1:.74);
    c.restore();
  }
  // A spinning basket of light collapses along the blade as K charges.
  // Five gems on the outside correspond to the five thrusts on release.
  function chargeRapier(c,q,t) {
    const spin=reduced?0:t*.095;
    c.save();c.translate(71,-4);
    glow(c,0,0,12+14*q,18+13*q,lilac);
    for(let i=0;i<5;i++){
      const a=TAU*i/5+spin,w=8+6*q,h=14+11*q;
      const col=i%2?ice:crimson;
      arc(c,0,0,w,h,col,a-.38,.76,2);
      diamond(c,w*cos(a),h*sin(a),3,'#4b285b',q*5>=i+1?gold:white);
      if(!reduced){
        const p=(t*.055+i*.2)%1;
        shard(c,-(1-p)*43,h*sin(a)*(1-p),-9,0,2,col);
      }
    }
    star(c,0,0,6+8*q,3+10*q,white);
    c.restore();
  }
  function needleTrail(c,e,k){
    const side=e.hand*(e.index%2?-1:1);
    const end=e.last&&e.variant==='flurry',hot=side<0;
    const u=ease(k),fade=1-k,r=e.reach,x=r-8+12*u;
    const col=end?gold:hot?crimson:lilac;
    c.save();
    c.globalAlpha*=fade;
    glow(c,x,0,end?30:16,15,col);
    for(const s of [-1,1]){
      const y=s*(end?18:12)*fade;
      const trail=(r-(end?43:26))*fade;
      shard(c,x,0,-trail,y+side*6,5,col);
      shard(c,x,0,-trail-4*fade,y+side*5,2,white);
      arc(c,x-13,0,8+u*8,11+19*u,s<0?col:ice,s<0?.14:PI+.14,PI-.28,2);
    }
    if(!reduced)for(let i=0;i<(end?10:5);i++){
      const a=i*2.4+side*PI*k;
      diamond(c,x-i*6+11*cos(a),sin(a)*(8+24*u),round(3*fade),col);
    }
    star(c,x,0,(end?25:12)*fade,(end?23:9)*fade,white);
    c.restore();
  }
  function armorField(c,f,front) {
    const left=f.panArmor,t=180-left;
    c.save();c.globalAlpha*=clamp(left/18);
    const start=front?0:PI;
    arc(c,0,41,33,7,cyan,start,PI*clamp(left/90-(front?0:1)),2);
    if(!front)glow(c,0,-2,40,52,blue);
    for(let j=0;j<6;j++){
      const a=TAU*j/6+(reduced?0:t*.034);
      if((sin(a)>0)!==front)continue;
      const p=reduced?.4:(t+j*21)%56/56;
      const x=35*cos(a),y=31+8*sin(a)-p*67;
      c.save();c.globalAlpha*=sin(p*PI);
      const w=4+6*abs(sin(a));
      for(const s of [-1,1]){
        line(c,x+s*w,y,x,y-5,cyan,3);
        line(c,x+s*w,y-1,x,y-6,white);
      }
      c.restore();
    }
    c.restore();
  }
  function rapierImpact(c,e,k) {
    const r=e.final?56:e.auto?26:18;
    const edge=e.blocked?blue:e.final?crimson:colors.yang;
    const q=1-k;
    const u=ease(k);
    const a=.44+(e.index%4)*.67;
    c.globalAlpha*=reduced?.66:1;
    if(e.final){
      glow(c,0,0,62*q,62*q,crimson);
      for(const s of [-1,1]){
        arc(c,0,0,18+55*u,18+55*u,s===1?ice:crimson,a+s*u,PI*.97,round(3*q)+1);
        line(c,0,0,61*u*s,-42*u*s,white,2);
      }
    }
    for(let i=0;i<(e.final?10:4);i++){
      const t=i*TAU/(e.final?10:4)+a,dx=cos(t),dy=sin(t);
      const start=r*u*.7,length=r*q*(i%2?.56:1);
      shard(c,dx*start,dy*start,dx*length,dy*length,e.final?5:3,edge);
      shard(c,dx*start,dy*start,dx*length*.8,dy*length*.8,1,white);
      if(!reduced&&e.final)diamond(c,dx*82*u,dy*82*u,round(4*q),i%2?crimson:colors.yang);
    }
    const size=round(q*(e.final?21:8));
    star(c,0,0,size,round(size*1.5),white);
  }

  // Branches are drawn in two passes so the hot center stays connected.
  function bolt(c,x,y,u,v,t,color) {
    const dx=u-x,dy=v-y,n=max(3,round(Math.hypot(dx,dy)/8));
    const phase=reduced?0:Math.floor(t/3);
    for(const width of [3,1]) {
      let a=x,b=y;
      for(let i=1;i<=n;i++) {
        const bend=i===n?0:sin(phase*2.33+i*11.7)*.82/n;
        const px=x+dx*i/n-dy*bend,py=y+dy*i/n+dx*bend;
        line(c,a,b,px,py,width===1?white:color,width);
        a=px;b=py;
      }
    }
  }
  function eye(c,x,y,r,blink) {
    const h=max(1,round(.54*r*(1-blink)));
    for(let i=-r;i<=r;i++){
      const v=round(h*cos(i*1.57/r));
      box(c,x+i,y-v-2,1,2*v+5,ink);
      box(c,x+i,y-v,1,2*v+1,abs(i)>r*.5?flame:gold);
      box(c,x+i,y-v,1,1,white);
    }
    oval(c,x,y,h*.86,h,ember);
    arc(c,x,y,h*.74,h*.77,gold,.17,2.43);
    diamond(c,x,y,h,ink,ink);
    diamond(c,x,y,max(1,round(h*.47)),crimson);
    box(c,x-1,y-h*.6,2,h,white);
  }
  // Tattooed vellum, gilded boards and one turning leaf. Columns follow
  // the binding so the pages bow independently rather than scaling a sprite.
  function grimoire(c,t,opened,flash){
    const w=round(3+19*opened), curl=round(4*opened);
    glow(c,0,1,w+14,26,flash?gold:flame);
    for(const s of [-1,1]){
      for(let j=0;j<=w;j++){
        const k=j/w,x=s*j,top=round(-10-curl*sin(2.15*k)-k*3);
        box(c,x,top-2,1,31,ink);
        box(c,x,top,1,27,j===w?gold:crimson);
        if(j>=w-1)continue;
        box(c,x,top,1,26,'#8c314a');
        box(c,x,top,1,24,'#cf804f');
        box(c,x,top+1,1,21,j<4||j===w-2?'#ffbf76':'#ffe4b3');
        box(c,x,top,1,1,white);
        if(j>4&&j<w-4){
          const h=s>0?4:10;
          box(c,x,top+h,1,2,'#ab372c');
          for(let i=0;i<3;i++)
            if((j*3+i+s+3)%7>0)box(c,x,top+h+4+i*3,1,1,'#753042');
        }
      }
      box(c,s*w-1,-15,3,4,gold);box(c,s*w-1,8,3,4,gold);
    }
    if(w>16){
      diamond(c,-11,-8,4,crimson,gold);
      line(c,12,4,12+sin(t*.28)*3,17,ink,5);
      line(c,12,4,12+sin(t*.28)*3,17,crimson,3);
      const turn=clamp((t%29-15)/14);
      if(turn>0){
        const end=cos(turn*PI),height=sin(turn*PI);
        for(let j=0;j<w-2;j++){
          const x=round(j*end),y=round(-9-5*sin(j*.12)-height*j*.72);
          box(c,x,y,1,21,abs(end)>.17?'#fff4cf':gold);
          if(j>4&&j<w-6&&j%6)for(let i=0;i<4;i++)box(c,x,y+4+3*i,1,1,'#dc9856');
          box(c,x,y,1,2,white);
        }
      }
    }
    box(c,-1,-9,3,25,ink);box(c,0,-8,1,24,gold);
    diamond(c,0,15,4,'#701f47',gold);
    if(flash)eye(c,0,-2,9,0);
  }
  function seerAura(c,f,front){
    const {bookTime,bookFlash,goldTime}=f;
    if(!bookTime&&!goldTime&&!bookFlash)return;
    c.save();c.translate(round(f.x),round(f.y));c.scale(f.face,1);
    if(goldTime>0){
      const t=reduced?0:180-goldTime;
      const strong=f.action?.gold||f.action?.name==='light'||f.action?.name==='heavy';
      if(!front){
        glow(c,0,-42,strong?48:39,53,gold);
        arc(c,0,-3,26,5,gold,t*.1,4.76,2);
        for(let i=0;i<14;i++){
          const k=((t+i*13)%47)/47,x=(i%2?1:-1)*(15+12*sin(i*2+k)),y=-k*88;
          shard(c,x,y,1,8+10*k,2,i%3?gold:white);
        }
      }else{
        durationBar(c,7,goldTime/180,gold);
        if(strong)for(let i=0;i<3;i++)
          star(c,24+i*8,-42+11*sin(t*.4+i*2),3,5,i===1?white:gold);
      }
    }
    const direction=f.bookSide*f.face||1;
    if(bookTime>0&&!front){
      const age=180-bookTime, t=reduced?0:age;
      const open=reduced?1:ease(min((age+1)/11,bookTime/11));
      // Pull the book above the rear shoulder when backed into a corner.
      const back=min(35+18*open,(f.face===1?f.x:640-f.x)-25);
      const x=-back,y=round(-52-9*open+3*sin(t*.15)-max(0,47-back)*.95);
      c.save();c.translate(round(x),y);
      arc(c,0,0,30,29,'#ac3b40',t*.04,5.8);
      for(let i=0;i<7;i++){
        const a=i*TAU/7+t*.035, u=32*cos(a),v=30*sin(a);
        arc(c,0,0,33,32,gold,a+.13,.49);
        diamond(c,u,v,3,ink,gold);
        if(i%2===0)box(c,u,v-4,1,9,white);
      }
      grimoire(c,t,open,bookFlash);
      durationBar(c,22,bookTime/180,flame);
      c.restore();
      if(bookFlash){
        for(const s of [-1,1]){
          const y1=y+s*8;
          line(c,x+19,y1,29*direction,-40+s*25,gold,2);
          line(c,x+19,y1,29*direction,-40+s*25,white);
        }
      }
    }
    if(front&&bookFlash){
      c.scale(direction,1);
      const k=1-bookFlash/10;
      c.globalAlpha*=1-k;
      const px=22+ease(k)*8;
      glow(c,px,-42,27,54,gold);
      for(let i=0;i<3;i++)
        arc(c,px,-42,10+3*i,38+i*3,[crimson,gold,white][i],-PI*.5,PI,i===2?1:3);
      eye(c,px+8,-42,11,k*k);
      if(!reduced)for(let i=-3;i<=3;i++)
        shard(c,px+13,-42+10*i,16*(1-k),5*i,2,gold);
    }
    c.restore();
  }
  // Chains follow the lifted target while the lower seal remains on the
  // platform where the spell started.
  function lifted(c,f,front) {
    const lift=f.mindLift, t=lift.age, y=lift.floor-f.y, phi=reduced?0:t*.15;
    const radius=f.beast?43:26, height=f.beast?75:48;
    c.save();c.translate(round(f.x),round(f.y));
    c.globalAlpha*=clamp(min((t+3)/6,(43-t)/6));
    if(!front){
      glow(c,0,y-4,47,10,flame);
      for(let i=0;i<4;i++){
        const a=phi+i*PI/2;
        arc(c,0,y-1,42,8,crimson,a,1.27,3);
        arc(c,0,y-1,40,7,gold,a,1.19);
        diamond(c,40*cos(a),y+8*sin(a)-1,3,ink,gold);
      }
      for(const sign of [-1,1]){
        const n=max(1,Math.floor((y+height)/8));
        for(let i=0;i<n;i++){
          const u=i/n, dx=sign*(radius+5*sin(u*PI+phi));
          const dy=y-6-u*(y+height);
          arc(c,dx,dy,i%2?1:3,5,ink,0,TAU,3);
          arc(c,dx,dy,i%2?1:3,5,i%2?flame:gold);
        }
      }
      eye(c,0,-2*height-5,11,.19*sin(phi));
    }
    for(const s of [-1,1]){
      const r=radius+2, start=front?0:PI;
      const cy=-height+s*16;
      arc(c,0,cy,r,7,crimson,start,PI,3,s*.32);
      arc(c,0,cy,r,7,gold,start,PI,1,s*.32);
      const a=phi+s*PI/2;
      if((sin(a)>=0)===front)
        diamond(c,r*cos(a),cy+7*sin(a)+s*.32*r*cos(a),4,ink,white);
    }
    c.restore();
  }
  function pyre(c,p,front) {
    const t=reduced?0:p.age, r=p.r;
    const strength=clamp(min((p.age+3)/8,(p.life-p.age)/12));
    c.save();c.globalAlpha*=strength;
    if(!front){
      glow(c,0,-13,r+9,37,ember);
      oval(c,0,1,r,6,ink);
      arc(c,0,1,r,6,crimson,0,TAU,2);
      arc(c,0,0,r-4,4,gold);
      for(let j=-4;j<=4;j++){
        const x=j*r*.2,h=(18-abs(j))*strength*(1+.32*sin(t*.22+j*2))*(j%2?1.34:1);
        const dx=5*sin(j+t*.16);
        shard(c,x,-2,dx,-h-8,12,'#ab183c');
        shard(c,x,-3,dx,-h-7,9,ember);
        shard(c,x,-3,dx,-h,7,flame);
        shard(c,x,-3,dx*.6,-h*.65,5,gold);
        shard(c,x,-3,dx*.3,-h*.41,3,white);
      }
    }else{
      for(let j=0;j<11;j++){
        const k=(t+j*13)%41/41;
        const x=(j*17%(2*r))-r+4*sin(j+5*k);
        box(c,x,-4-43*k,2,j%2?2:4,j%3?gold:crimson);
      }
      for(const side of [-1,1])diamond(c,side*r,0,3,ink,gold);
    }
    c.restore();
  }
  function scorchMark(c,f){
    const d=f.beast?53:32,x=f.x<d+10?d:f.x>630-d?-d:-d*f.face;
    c.save();c.translate(round(f.x),round(f.y));
    if(!reduced)for(let i=0;i<7;i++){
      const k=(f.scorchSpan-f.scorch+i*5)%29/29;
      const u=(i%2?1:-1)*(12+6*sin(i+9*k));
      box(c,u,-7-42*k,2,3,i%3?flame:gold);
    }
    c.translate(x,f.beast?-78:-54);
    diamond(c,0,0,10,ink,ink);
    // A cracked, descending shield denotes vulnerability, not ordinary burn.
    for(const s of [-1,1]){
      line(c,0,6,6*s,1,crimson,3);
      box(c,s*6-1,-5,3,7,crimson);box(c,s*4-2,-6,5,2,flame);
    }
    box(c,-1,-5,2,6,gold);
    line(c,-3,-1,0,2,white);line(c,3,-1,0,2,white);
    durationBar(c,10,f.scorch/f.scorchSpan,crimson);
    c.restore();
  }
  function coral(c,x,y,h,s) {
    const col=colors.lily;
    const branch=(u,v,a,b,w)=>{
      line(c,x+s*u*h,y-v*h,x+s*a*h,y-b*h,'#026b86',w+2);
      line(c,x+s*u*h,y-v*h,x+s*a*h,y-b*h,col,w);
      diamond(c,x+s*a*h,y-b*h,3,'#ff8f97');
    };
    branch(0,0,.16,.58,5);
    branch(.16,.58,.12,1,3);
    branch(.14,.82,.02,.93,2);
    branch(.16,.58,.38,.74,3);
    branch(.38,.74,.38,.88,2);
    branch(.38,.74,.5,.77,2);
    branch(.08,.33,-.14,.54,3);
    branch(-.14,.54,-.13,.74,2);
    branch(-.14,.54,-.26,.59,2);
  }
  function royalSalvo(c,t,front,tx,ty) {
    if(!front) {
      // Seven crown jewels extinguish in the rifle's firing order.
      const lift=22*ease(t/10);
      for(let i=-3;i<=3;i++){
        const x=i*13,y=-48-lift+abs(i)*4;
        const lit=t<24+i*4;
        const base=-42+abs(i)*2;
        shard(c,x*.79,base,.21*x,y-base,11,lit?'#ad4110':'#412244');
        line(c,x*.79,base,x,y,lit?gold:'#87424d',3);
        if(lit)line(c,x*.79,base-3,x,y,white);
        diamond(c,x,y,5,lit?gold:flame,lit?white:ink);
      }
      for(let j=0;j<2;j++)arc(c,0,-34+j*6,35,8,gold,PI,PI,3);
      for(const s of [-1,1])for(let j=0;j<4;j++){
        const x=s*(26+j*5),y=-25+j*8;
        shard(c,x,y,s*(28-4*j),-17,7,'#bf5024');
        shard(c,x,y-1,s*(24-4*j),-15,4,gold);
      }
      if(t<49)reticle(c,tx,ty,28+20*clamp(1-t/12),gold,t*.036);
    } else if(t>=37&&t<=49) {
      const k=(t-37)/12;
      arc(c,52,-2,14-9*k,39-26*k,gold,t*.2,5.2,3);
      star(c,52,-2,k*22,k*17,white);
    }
  }
  // A cyan outer rim and lemon highlights distinguish soda from the doctor's
  // red needles. Small travelling bubbles have a true-to-hitbox silhouette.
  function sodaBubble(c,x,y,r,t){
    const w=r*(1+.06*sin(t*.22)),h=r*r/w;
    oval(c,x,y,w,h,'#0a93d764');
    arc(c,x,y,w,h,blue,0,TAU,2);
    arc(c,x,y,w,h,white,3.51,1.55,2);
    arc(c,x,y,w,h,rose,.36,1.08,2);
    arc(c,x,y,w*.7,h*.73,gold,.53,1.13);
    box(c,x-.48*w-1,y-.49*h-1,3,3,white);
    box(c,x+.34*w,y-.57*h,1,2,ice);
  }
  window.drawSodaBubble=sodaBubble;
  function sodaBottle(c,p){
    const t=p.age||0,phase=t*.16;
    c.save();c.globalAlpha*=clamp((300-t)/18);
    const rx=14+round(2*sin(phase));
    glow(c,0,-9,21,24,blue);
    arc(c,0,-2,rx,3,cyan,phase,4.7);
    arc(c,0,-2,rx-3,2,gold,phase+PI,2.5);
    if(t>246&&t%12<5&&!reduced)c.globalAlpha*=.58;
    box(c,-6,-17,13,17,ink);box(c,-5,-18,11,17,blue);
    box(c,-4,-20,9,19,'#1762be');box(c,-3,-24,7,7,cyan);
    box(c,-4,-25,9,3,crimson);box(c,-3,-25,7,1,white);
    box(c,-4,-17,9,14,'#37ecc7');box(c,3,-17,2,14,'#16afb9');
    box(c,-5,-14,11,9,'#d12f54');box(c,-4,-13,8,6,crimson);
    box(c,-3,-18,1,15,ice);box(c,-2,-4,5,1,white);
    box(c,-2,-10,6,2,white);box(c,0,-12,2,6,white);
    for(let i=0;i<3;i++){
      const age=(t+7*i)%22;
      box(c,sin(t*.17+i)*4,-26-age*.6,i===0?2:1,2,i===1?white:cyan);
    }
    c.restore();
  }
  function sodaBurst(c,t,front){
    if(!front||t<12||t>76)return;
    c.save();c.translate(45,-8);c.globalAlpha*=pulse(t,12,76,7);
    glow(c,0,0,23,21,blue);
    for(let i=0;i<(reduced?4:12);i++){
      const a=(t+11*i)%16,k=a/16,s=i%2?1:-1;
      const x=6+(16+i%4*6)*k,y=s*(2+k*(8+i%5*3))+9*k*k;
      if(i%3===0)sodaBubble(c,x,y,round(2+3*(1-k)),t+i);
      else shard(c,x,y,-6,-s*4,2,i%2?white:cyan);
    }
    arc(c,1,0,4,10+2*sin(t),cyan,1.57,3.14,2);
    c.restore();
  }
  function waterShield(c,f,t,front){
    const hit=clamp((f.shieldFlash||0)/10),life=f.waterShield||0;
    const r=38+3*sin(t*.087)+hit*6,h=49+2*sin(t*.11);
    c.save();c.globalAlpha*=clamp(life/12);
    if(!front){
      glow(c,0,0,r+9,h+6,blue);
      oval(c,0,0,r,h,'#1bb2ee29');
      arc(c,0,0,r,h,'#1666db',0,TAU,3);
      arc(c,0,0,r,h,cyan,0,TAU);
      for(let j=0;j<12;j++){
        const phase=t*.032+TAU*j/12;
        box(c,r*cos(phase),h*sin(phase),j%3?2:4,2,white);
      }
    }else{
      for(const s of [-1,1]){
        arc(c,0,0,r,h,ice,s*PI/2+t*.044,1.05,2);
        arc(c,0,0,r-2,h-2,aqua,s*PI/2+t*.044+.23,.9);
        const age=(t+15*(s+1))%53;
        box(c,s*(r-7)+sin(t*.21)*3,25-age,2,3,white);
      }
      for(let j=0;j<3;j++)arc(c,0,32+j*4,r*.84,7,cyan,t*.1+j*.5,.9);
      if(hit){
        const u=1-hit;
        glow(c,r,0,24*hit,35*hit,ice);
        arc(c,0,0,r+2,h,white,-1.21,2.42,round(1+4*hit));
        for(let i=-4;i<=4;i++){
          const a=i*.38,x=r+24*u*cos(a),y=38*u*sin(a);
          shard(c,x,y,-9*cos(a),-9*sin(a),2,i%2?blue:white);
        }
      }
    }
    c.restore();
  }
  function sodaStun(c,f,t){
    const k=clamp(f.sodaStun/10);
    c.save();c.globalAlpha*=k;
    sodaBubble(c,0,0,41,t);
    for(let i=0;i<3;i++){
      const a=t*.135+TAU*i/3;
      star(c,23*cos(a),-49+5*sin(a),4,5,i?gold:white);
      box(c,33*sin(2*a),11*sin(a)-12,2,2,white);
    }
    c.restore();
  }
  function mindFire(c,t,front) {
    if(front)return;
    const r=round(33*ease(t/11)),y=-57-9*sin(.055*t);
    glow(c,0,y,53,38,flame);
    for(let i=0;i<12;i++){
      const a=i*PI/6+t*.031;
      shard(c,r*cos(a),y+.77*r*sin(a),13*cos(a),13*sin(a),4,i%2?flame:gold);
    }
    if(r)eye(c,0,y,r,pulse(t,31,37,3));
    for(const s of [-1,1]) {
      const u=s*(35+6*sin(t*.14));
      shard(c,u,36,s*8,-58,15,ember);
      shard(c,u,36,s*8,-43,8,gold);
      for(let j=0;j<6;j++){
        const dy=(t*3+j*17)%101;
        diamond(c,u+7*cos(j+dy*.1),28-dy,2,flame);
      }
    }
  }
  // Leoni holds the caudal peduncle at (0,0). Animate the fins and
  // whiskers independently while the combat rig drives the whole swing.
  const kunFrames=[];
  function skyFish(frame){
    if(kunFrames[frame])return kunFrames[frame];
    const g=surface(147,81);
    g.translate(28,41);
    const navy='#132563',lapis='#1564aa',jade='#00babc',foam='#84ecea';
    const fin='#ff6731',ochre='#853132',light='#fff3ad';
    const flick=round(3*sin(frame*PI/3));
    function sail(x,y,dx,dy,breadth){
      shard(g,x,y,dx,dy,breadth+3,ink);
      shard(g,x,y,dx,dy,breadth,ochre);
      shard(g,x,y-1,dx,dy,breadth*.74,fin);
      shard(g,x,y-2,dx,dy,breadth*.43,gold);
      line(g,x,y-2,x+dx,y+dy,light);
    }
    for(const s of [-1,1]){
      sail(3,0,-22,s*21+flick,10);
      sail(0,s*2,-22,s*13+flick,8);
      sail(1,s*1,-16,s*7+flick,6);
    }
    for(let i=0;i<6;i++){
      const x=36+6*i;
      sail(x,-10,-17,-11-i*2+flick,11);
    }
    sail(38,9,-18,12+flick,7);
    sail(62,10,-19,17-flick,10);
    // Dark dorsal band, overlapping scales and a pale silver belly.
    for(let x=-2;x<=104;x++){
      const h=x<68?6+15*sin(max(x,0)*PI/136)**2:
        21*Math.sqrt(max(0,1-((x-68)/37)**2));
      const b=round(-2*sin(x*PI/98)),r=round(h);
      const band=(top,bottom,col)=>box(g,x,b+round(top*r),1,1+round(bottom*r)-round(top*r),col);
      box(g,x,b-r-1,1,r*2+3,ink);
      band(-1,1,navy);band(-.87,.92,lapis);
      band(-.73,-.57,blue);band(-.35,.67,jade);
      band(.18,.89,foam);band(.4,.75,white);
      if(x>7&&x<68){
        for(let row=0;row<4;row++){
          const u=(x+row*4)%8;
          const v=b+round((row-2.1)*r*.26)+round(2*cos(u*PI/4));
          box(g,x,v,1,2,row>1?'#128eaa':navy);
          if(u<5)box(g,x,v+2,1,1,row===2?light:ice);
        }
      }
    }
    for(let i=0;i<3;i++){
      sail(68,6+i*2,-31+i*5,7+i*5+flick,7);
    }
    arc(g,69,-2,6,16,navy,-1.17,2.55,3,.04);
    arc(g,71,-2,6,16,gold,-1.17,2.55,2,.04);
    line(g,72,-16,88,-15,ice,2);
    oval(g,87,-6,8,8,ink);oval(g,87,-6,7,7,ochre);
    oval(g,87,-6,6,6,gold);oval(g,89,-6,4,5,ink);
    box(g,87,-10,3,3,white);box(g,91,-5,1,2,cyan);
    line(g,84,-14,94,-10,navy,3);line(g,84,-15,94,-11,white);
    // A raised lower lip, three gold cheek spots, two flowing barbels.
    for(let j=0;j<3;j++)box(g,79+4*j,3+j,2,2,gold);
    line(g,94,4,105,1,ink,4);line(g,94,5,104,4,fin,2);
    line(g,99,7,103,6,white,2);box(g,100,-6,2,2,ink);
    for(const width of [3,1])for(let i=0;i<31;i++){
      const y=6+i*.59+4*sin(i*.24+frame*.45);
      box(g,101-i-width*.5,y-width*.5,width,width,width===3?navy:light);
      if(i<19)box(g,98-i,y+1,width,width,width===3?navy:gold);
    }
    for(const x of [14,38,54,69])star(g,x,-4-round(x*.16),2,3,white);
    kunFrames[frame]=g.canvas;
    return g.canvas;
  }
  function giantKun(c,t,front,tx,ty,action){
    if(t<16&&!front){
      const r=42-18*ease(t/12);
      reticle(c,tx,ty,r,cyan,t*.1);
      return;
    }
    if(!action.haul)return;
    if(t>=18&&t<90&&!front){
      const s=(action.haul.travel||action.haul.dir)*action.haul.face;
      const at=tx+24;
      for(let j=0;j<(reduced?3:8);j++){
        const d=(t*7+17*j)%67;
        shard(c,at-s*d,37-j*2,-s*(14+d*.45),-j,3,j%2?cyan:gold);
        box(c,at-s*d,38-j*3,2,2,white);
      }
    }
    if(t<100||!window.leoniFish)return;
    const fish=window.leoniFish(t);
    if(!fish?.size)return;
    c.translate(0,42);
    if(!front){
      if(t>=110&&t<=125){
        let prev=null;
        const samples=reduced?3:15;
        for(let i=0;i<=samples;i++){
          const p=window.leoniFish(t-5+5*i/samples);
          const x=p.x+93*p.size*cos(p.angle),y=p.y+93*p.size*sin(p.angle);
          if(prev){
            line(c,prev.x,prev.y,x,y,indigo,round(3+i*15/samples));
            line(c,prev.x,prev.y,x,y,cyan,round(2+i*9/samples));
            line(c,prev.x,prev.y,x,y,white,2);
            if(i%2===1)arc(c,x+6,y+8,3,3,ice);
          }
          prev={x,y};
        }
      }
    }
    // He raises the fish behind his head, then brings it across the
    // opponent. Keep the gripping hands and eyes visible on the windup.
    if(front!==(t>=116&&t<130))return;
    c.translate(round(fish.x),round(fish.y));c.rotate(fish.angle);
    c.scale(fish.size,fish.size);
    glow(c,53,0,64,34,cyan);
    c.imageSmoothingEnabled=false;
    c.drawImage(skyFish(reduced?0:Math.floor(t/2)%6),-28,-41);
    if(!reduced)for(let i=0;i<6;i++){
      const x=(i*23-t*3+900)%116;
      const y=(i%2?1:-1)*(21+7*sin(t*.36+i));
      arc(c,x,y,2,2,ice);box(c,x-1,y-2,2,1,white);
    }
  }
  function haulBeat(c,e,k){
    const u=ease(k),v=1-k;
    c.scale(e.face,1);
    if(e.phase==='seize'){
      for(const s of [-1,1]){
        const x=s*(16+11*v),h=19*(1-.28*u);
        line(c,x,-h,x,h,indigo,4);
        line(c,x,-h,x,h,cyan,2);
        for(const j of [-1,1])line(c,x,h*j,x-s*8,h*j,white,2);
      }
      star(c,0,0,19*v,9*v,white);
    }else if(e.phase==='scrape'){
      arc(c,0,0,46*u+5,6,blue,0,TAU,2);
      for(let j=0;j<(reduced?4:10);j++){
        const d=j*9%19,h=6+j*7%29,x=8+j*17%54;
        const y=-d-h*4*k*v;
        shard(c,x*u,y,-13*v,8*v,4*v,j%2?gold:ice);
        if(j%3===0)star(c,x*u,y,3*v,5*v,white);
      }
    }else if(e.phase==='toss'){
      const y=-120*u;
      for(let i=-1;i<=1;i++){
        shard(c,17+i*19,y+i*15,-17,104*v,9*v,indigo);
        shard(c,17+i*19,y+i*15,-17,98*v,5*v,cyan);
        shard(c,17+i*19,y+i*15,-17,94*v,2*v,white);
      }
      arc(c,0,-19,58*u,10*u,ice,0,TAU,2);
    }else if(e.phase==='fish'){
      const r=18+u*47;
      arc(c,0,0,r*.8,r,blue,.4+u,4.83,3,-.23);
      for(let i=0;i<10;i++){
        const a=TAU*i/10-.88*u;
        arc(c,cos(a)*r,sin(a)*r,2+i%3,2+i%3,white);
      }
    }else{
      // The crest travels outward as droplets fall back under gravity.
      for(const s of [-1,1])for(let j=0;j<(reduced?4:10);j++){
        const x=s*(14+u*(14+12*j)),h=99-7*j;
        const y=-h*4*k*v;
        if(j%2===0){
          shard(c,x,y,-s*36*u,-y,17*v,indigo);
          shard(c,x,y,-s*35*u,-y*.94,12*v,blue);
          shard(c,x,y,-s*32*u,-y*.84,6*v,ice);
        }
        const r=round(2+4*v);
        oval(c,x,y-j%3*10,r,r,cyan);
        oval(c,x-1,y-j%3*10-1,2,2,white);
      }
    }
  }
  function coralRain(c,t,front) {
    if(!front) {
      const h=85*ease(t/17);
      for(const s of [-1,1])coral(c,s*28,40,h,s);
      for(let i=0;i<18;i++){
        const x=51*sin(i*2.4+t*.025),y=34-(i*47+t*2)%112,r=i%4+1;
        arc(c,x,y,r,r,colors.lily);
        box(c,x-1,y-r,2,1,white);
      }
    } else if(t>=35&&t<51) {
      const k=pulse(t,35,51,6);
      for(let i=0;i<3;i++)arc(c,43,0,9+i*2,(20+i*8)*k,colors.lily,t*.17+i*2,2,2);
      star(c,43,0,14*k,23*k,white);
    }
  }
  const ruby='#a01657',sunlight='#fff29b';
  function reliquary(c,x,y,r) {
    for(const [w,col] of [[5,ruby],[3,gold],[1,white]]){
      line(c,x,y-r,x,y+1.6*r,col,w);
      line(c,x-.74*r,y-.29*r,x+.74*r,y-.29*r,col,w);
    }
    diamond(c,x,y-.29*r,3,crimson,sunlight);
  }
  function awakening(c,t,front) {
    // A circular rosary rises behind the monk, expanding as the form changes.
    const rise=ease(t/12),burst=ease((t-14)/10);
    const r=20+22*rise+18*burst,y=-6-5*rise-9*burst;
    if(!front) {
      glow(c,0,y,r+20,r+18,crimson);
      arc(c,0,y,r,r,ruby,0,TAU,6);
      arc(c,0,y,r,r,gold,0,TAU,2);
      arc(c,0,y,r-6,r-6,sunlight);
      for(let i=0;i<24;i++){
        const a=i*PI/12,u=cos(a),v=sin(a),x=r*u,h=y+r*v;
        if(i%6===0){
          if(i===0||i===12)reliquary(c,x,h,9);
          else if(i===18)diamond(c,x,h,4,ruby,sunlight);
        } else {
          const scale=(t<14?rise:1-burst*.75)*(i%2?11:26);
          shard(c,x,h,scale*u,scale*v,5,i%2?gold:crimson);
          diamond(c,x,h,i%2?3:5,ruby,i%2?sunlight:gold);
        }
      }
      if(t>=14)for(const s of [-1,1])for(let i=0;i<4;i++) {
        const x=s*(41+9*i),h=(91-i*8)*(1-burst*.54);
        shard(c,x,40,s*18,-h,13,ruby);
        shard(c,x,40,s*16,-h*.92,9,flame);
        shard(c,x,40,s*12,-h*.77,5,sunlight);
      }
    } else if(t<14) {
      const h=36-24*rise;
      for(const s of [-1,1])arc(c,0,-2,h+10,h*.63,gold,.04,PI-.08,2,s*.42);
      if(t>=7)reliquary(c,10+(t-7),3+.68*(t-7),4+3*rise);
    } else if(t<20){
      star(c,4,-17,round(35*(1-burst)),round(31*(1-burst)),sunlight);
    }
  }
  function beastAura(c,f) {
    // The persistent effect sits behind the fighter, freeing both arms
    // and the face for guard, throw and hit animations.
    const t=reduced?0:f.beast,breath=sin(t*.09);
    c.save();
    c.translate(round(f.x),round(f.y));
    c.globalAlpha*=f.pose==='hurt' ? .47 : .81;
    glow(c,0,-54,59+4*breath,56+5*breath,crimson);
    for(const s of [-1,1]){
      for(let i=0;i<5;i++){
        const h=(i*21+t*1.4)%106,x=s*(36+7*cos(t*.08+i)+h*.16),y=-9-h;
        if(i%2===0) {
          shard(c,x,y,s*5,-14,5,ruby);
          shard(c,x,y,s*5,-11,2,flame);
        }
        diamond(c,x,y,i%2?2:3,gold,sunlight);
      }
      arc(c,0,-2,43+4*breath,7,gold,t*.04+s*PI*.5,1.98,2);
    }
    c.restore();
  }
  function beastBurst(c,e,k) {
    const r=e.radius*ease(k*1.6),fade=1-k;
    c.scale(e.face,1);
    arc(c,0,0,r,r*.15,crimson,0,TAU,5);
    arc(c,0,0,r,r*.15,gold,0,TAU,2);
    arc(c,0,-46,r,63,gold,-1.26,2.31,5);
    arc(c,0,-46,r,63,white,-1.26,2.31,2);
    for(let i=0;i<(reduced?4:10);i++){
      const x=(i%2?1:-1)*r*(.47+i*.06),h=(54+i*2)*sin(k*PI);
      shard(c,x,0,x*.09,-h,10*fade,ruby);
      shard(c,x,0,x*.09,-h*.82,6*fade,gold);
      diamond(c,x,-h-9,4,flame,sunlight);
    }
  }
  function beastDrain(c,e,k) {
    // Use the actual drain amount, including a partial final HP tick.
    const d=aimDigits[e.amount],u=reduced?0:ease(k);
    c.translate(0,-round(15*u));
    const drop=['....k....','...krk...','...krk...','..krrrk..','.kwrrrrk.',
      '.kwwrrrk.','kwwrrrrrk','kwrrrrrrk','krrrrrrrk','.krrrrrk.','..kkkkk..'];
    stamp(c,-13,-6,drop,{k:ink,r:crimson,w:white});
    box(c,-3,-2,7,4,ink);box(c,-2,-1,5,2,'#ff8b90');
    for(const offset of [1,0])for(let j=0;j<5;j++)for(let i=0;i<3;i++){
      if(d[j]&(4>>i))box(c,5+2*i-offset,2*j-5-offset,2+2*offset,2+2*offset,offset?ink:'#ff8b90');
    }
  }
  // Fei's rope is sampled in screen pixels. Side-on links alternate with
  // open ones, so shortening the chain doesn't stretch the metal parts.
  const ocean='#145393',brass='#be5a16';
  function grapnel(c,hand,x,y,t,sag=0) {
    const dx=x-hand.x,dy=y-hand.y,d=Math.hypot(dx,dy);
    if(d<2)return;
    const u=dx/d,v=dy/d;
    const n=max(0,round((d-10)/5));
    for(let i=0;i<n;i++){
      const k=i/n,h=(i+1)/n;
      const a=hand.x+(dx-10*u)*k,b=hand.y+(dy-10*v)*k+sag*4*k*(1-k);
      const ex=hand.x+(dx-10*u)*h,ey=hand.y+(dy-10*v)*h+sag*4*h*(1-h);
      const shine=(t+i)%9<2,wide=i%2===0;
      line(c,a,b,ex,ey,ink,wide?5:3);
      line(c,a,b,ex,ey,shine?gold:blue,wide?3:1);
      if(wide){
        line(c,a+u,b+v,ex-u,ey-v,ocean);
        line(c,a+u,b+v-1,ex-u,ey-v-1,shine?white:ice);
      }
    }
    // Twin barbs point back down the shank, away from the nose.
    const stroke=(a,b,h,k,col,w)=>line(c,x+u*a-v*b,y+v*a+u*b,x+u*h-v*k,y+v*h+u*k,col,w);
    for(let pass=0;pass<2;pass++){
      const edge=pass?ocean:ink,steel=pass?ice:ink,r=pass?3:5;
      stroke(-11,0,4,0,edge,r+1);
      for(const s of [-1,1]){
        stroke(4,0,1,6*s,edge,r);
        stroke(1,6*s,-5,8*s,steel,r);
        stroke(-5,8*s,-11,6*s,steel,r-1);
        stroke(-7,7*s,-6,4*s,edge,r-1);
      }
    }
    stroke(-10,-1,4,-1,white,1);
    for(const s of [-1,1])stroke(3,0,1,5*s,ice,1);
    stroke(1,0,6,0,gold,2);
    stroke(-10,-2,-10,2,brass,3);
    stroke(-10,-2,-10,1,gold,2);
    star(c,x+4*u,y+4*v,2,2,white);
  }

  window.drawGrapnel=grapnel;
  function hookFlight(c,f,foe) {
    const t=f.action.time,tether=f.action.tether,end=tether?20:18;
    if(t<4||t>=end||!window.feiHook)return;
    const grip=window.feiHook(t,!!tether);
    const reach=f.action.def.hits[0].reach;
    const gap=(foe.x-f.x)*f.face;
    const inLane=foe.y-f.y>=-54&&foe.y-f.y<=48&&gap>=0;
    const dx=tether?(tether.x-f.x)*f.face:inLane?min(gap,reach):reach;
    const dy=tether?tether.y-f.y:-42;
    const k=tether?clamp((end-t)/3):t<9?(t-3)/6:1-smooth((t-9)/(end-9));
    const x=mix(grip.x,dx,k),y=mix(grip.y,dy,k);
    c.save();c.translate(round(f.x),round(f.y));c.scale(f.face,1);
    if(t<=9&&x>grip.x+8){
      const w=min(55,max(0,x-grip.x));
      shard(c,x-5,y-6,-w,2,3,ocean);
      shard(c,x-5,y-6,-w,1,1,ice);
      shard(c,x-6,y+7,-w*.68,-2,2,gold);
      if(!reduced&&w>32)arc(c,x-25,y,6,15,blue,-1.42,2.84);
    }else if(t>9&&tether&&!reduced){
      for(let i=0;i<4;i++){
        const j=(t*7+19*i)%41;
        shard(c,-8-j,-64+i*17,-(42-j),2,2,i%2?ice:gold);
      }
    }
    grapnel(c,grip,x,y,t,tether?0:12*k*sin(PI*(t-4)/14));
    c.restore();
  }

  // Cut the sweep at the horizontal axis: near and far halves pass on
  // opposite sides of the coat, including when the fighter turns left.
  function wakeRing(c,a,span,r,h,tilt,front,col,width) {
    for(let j=0;j<=2;j++){
      const start=PI*(front?0:1)+TAU*j;
      const lo=max(start,a-span),hi=min(start+PI,a);
      if(hi<=lo)continue;
      const d=hi-lo;
      arc(c,0,0,r,h,col,lo,d,width,tilt);
      if(width>1)arc(c,0,0,r,h,white,lo,d,1,tilt);
    }
  }
  function hookOrbit(c,f,front) {
    const t=24-f.hookSpin;
    const a=TAU*(1+t/24),r=26+68*pulse(t+2,0,26,5),tilt=-.078;
    const hand={x:8,y:0},x=r*cos(a),y=17*sin(a)+x*tilt;
    c.save();c.translate(round(f.x),round(f.y)-43);c.scale(f.face,1);
    c.globalAlpha*=clamp(f.hookSpin/4);
    const span=min(2.91,(t+1)*TAU/24);
    wakeRing(c,a,span,r,17,tilt,front,gold,3);
    if(!reduced){
      wakeRing(c,a-.12,span*.76,r+6,22,tilt,front,blue,2);
      wakeRing(c,a-.25,span*.45,r-6,13,tilt,front,flame,1);
    }
    if((t<12)===front){
      grapnel(c,hand,x,y,t);
      star(c,x,y,6,8,white);
    }
    c.restore();
  }

  // Three callouts share the same baseline, never the player's facing.
  // Tiny mirrored roster canvases keep their transparent margins.
  function flyBy(c,t,beats,end,assist) {
    if(c.canvas.width!==640||c.canvas.height!==360)return;
    const baseline=!assist?141:assist.y<245?164:101;
    c.save();c.setTransform(1,0,0,1,0,0);
    for(let i=0;i<3;i++){
      const a=t-beats[i];
      if(a<0||t>=end)continue;
      const pop=reduced?0:sin(PI*clamp(a/9));
      const k=1+.27*pop+.09*i;
      const col=i===1?blue:gold,edge=i===1?ocean:flame;
      const x=320+(i-1)*88,y=baseline-4*i-round(pop*8);
      c.save();c.translate(x,y);c.scale(k,k);
      c.globalAlpha*=clamp((end-t)/9);
      c.font='24px Pixel, sans-serif';
      c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
      const word=window.I18n?.en?'FLY!':i===2?'飞吧':'飞吧！';
      for(const s of [-1,1]){
        shard(c,0,8,41*s,-s*7,6,ink);
        shard(c,0,9,38*s,-s*7,3,col);
        if(pop>0){
          shard(c,20*s,-5,17*s*pop,-17*pop,4,edge);
          star(c,round((30+4*pop)*s),s*8,round(5*pop),round(8*pop),white);
        }
      }
      c.transform(1,-.11,-.19,1,0,0);
      c.strokeStyle=ink;c.lineWidth=6;c.strokeText(word,0,1);
      c.strokeStyle=edge;c.lineWidth=2;c.strokeText(word,0,1);
      c.fillStyle=col;c.fillText(word,0,0);
      c.beginPath();c.rect(-40,-20,80,18);c.clip();
      c.fillStyle=white;c.fillText(word,0,0);
      c.restore();
    }
    c.restore();
  }

  function broadside(c,gun,t,power) {
    const {x,y,dx,dy}=gun;
    const size=power*(reduced?.6:1);
    const length=(40+4*sin(t))*size;
    glow(c,x+dx*9,y+dy*9,27*size,20*size,flame);
    // A short fan blooms beyond the barrel. The outer tongues die
    // before the gun swings across Fei's silhouette.
    for(let j=-2;j<=2;j++){
      const spread=j*.29,r=length*(1-.18*abs(j));
      const u=r*(dx-dy*spread),v=r*(dy+dx*spread);
      const w=(j?7:11)*size;
      shard(c,x+dx*3,y+dy*3,u,v,w,ember);
      shard(c,x+dx*3,y+dy*3,u*.9,v*.9,w*.72,gold);
      shard(c,x,y,u*.78,v*.78,w*.4,white);
      if(!reduced&&j)box(c,x+u*1.26,y+v*1.26,2,2,gold);
    }
    star(c,x+dx*3,y+dy*3,6*size,9*size,white);
  }
  function spentShell(c,e){
    const t=e.age,ground=floor-e.y-2,g=.3;
    const landing=(Math.sqrt(e.dy*e.dy+4*g*ground)-e.dy)/(2*g);
    const after=max(0,t-landing),a=t-after;
    const x=e.dx*(a+.43*after);
    const y=after?ground+min(0,after*(g*after-2.05)):a*(e.dy+g*a);
    const angle=(reduced?.6:min(t,landing+9)*.73)*Math.sign(e.dx);
    const dx=cos(angle),dy=sin(angle);
    line(c,x-3*dx,y-3*dy,x+3*dx,y+3*dy,ink,5);
    line(c,x-3*dx,y-3*dy,x+3*dx,y+3*dy,crimson,3);
    line(c,x-2*dx,y-2*dy-1,x+dx,y+dy-1,peach);
    box(c,x+3*dx-1,y+3*dy-1,3,3,gold);
    box(c,x+3*dx-1,y+3*dy-1,2,1,white);
  }

  function gunWhirl(c,f,foe,front) {
    const t=f.action.time,k=pulse(t,0,67,9);
    if(!k)return;
    if(!front)flyBy(c,t,[8,26,44],67,f.zhou||foe.zhou);
    c.save();c.translate(round(f.x),round(f.y));c.scale(f.face,1);
    c.globalAlpha*=k;
    const phase=min(48,t-8)*PI/6,angle=TAU+(phase+TAU)%TAU;
    const burst=t>=8&&t<59?clamp(1-((t-8)%6)/3):0;
    if(!front){
      const r=reduced?50:41+28*(t<8?1-k:burst);
      glow(c,0,-42,78,67,flame);
      for(let i=0;i<12;i++){
        const p=PI*i/6+(reduced?0:phase*.16),d=r*(i%2?.14:.44);
        const x=cos(p),y=sin(p);
        shard(c,x*r,-42+y*r,d*x,d*y,3,gold);
      }
    }
    if(t>8&&t<61){
      c.save();c.translate(0,-27);
      c.globalAlpha*=clamp((61-t)/5);
      const span=min(phase,2.36),radius=(reduced?68:69+7*burst)*k;
      wakeRing(c,angle,span,radius,14,-.05,front,gold,2);
      if(!reduced)wakeRing(c,angle-.22,span*.66,radius+7,17,-.05,front,flame,1);
      c.restore();
    }
    if(burst){
      const gun=window.feiGuns?.(t)?.[0];
      if(gun&&(gun.z>=0)===front)broadside(c,gun,t,burst);
    }
    c.restore();
  }

  // Zenith. The rear hand writes an amber trail, the lead a red one.
  // Both sample the actual staff tips, including the extended thrust.
  const carmine='#960d42',peach='#ffb598';
  function butterfly(c,x,y,t,col=crimson) {
    const w=reduced?5:round(4+2*sin(t*.71));
    for(const s of [-1,1]){
      shard(c,x+s*w,y-4,-s*w,4,4,carmine);
      shard(c,x+s*w,y-4,-s*w,4,3,col);
      shard(c,x+s*(w-1),y+3,-s*(w-1),-3,3,col);
      box(c,x+s*w,y-5,1,2,white);
    }
    line(c,x,y-1,x,y+2,gold);
  }

  // Local +x follows the actual projectile, including each parry.
  // Grow a fresh wake from the new origin when its direction reverses.
  function laserKnife(c,p,t) {
    const length=min(reduced?36:78,p.age*abs(p.vx));
    const edge=p.reflected?rallyTint(p.returns):rose;
    if(reduced)t=0;
    glow(c,0,0,33,14,edge);
    if(length>0){
      if(!reduced)for(const i of [2,1]){
        if(length<30*i)continue;
        c.save();
        c.globalAlpha*=i===2?.23:.4;
        window.drawLaserKnife(c,-30*i,-4*i,.09*i,t-2*i);
        c.restore();
      }
      shard(c,-15,0,-length,0,4,carmine);
      shard(c,-15,0,-length*.91,0,2,edge);
      shard(c,-15,0,-length*.62,0,1,peach);
      for(const s of [-1,1]){
        const u=length*(s>0?.85:.69);
        shard(c,0,s*5,-u,s*3,2,edge);
        shard(c,0,s*5,-u*.72,s*2,1,s>0?gold:white);
        if(!reduced)star(c,-u,s*8,3,3,white);
      }
    }
    window.drawLaserKnife(c,0,0,0,t);
    const phase=reduced?.72:p.age%12/12;
    const x=round(-4+23*phase),r=reduced?4:round(3+6*sin(phase*PI));
    star(c,x,-2,r,r+3,gold);
    star(c,x,-2,r-1,r+1,white);
  }

  function knifeBurst(c,e,k){
    const u=ease(k),v=1-k;
    const color=e.blocked?cyan:rose;
    const size=(e.blocked?.68:1)*(reduced?.68:1);
    c.scale(e.face,1);
    if(k<.45){
      const length=(1-k/.45)*size;
      glow(c,0,0,36*length,20*length,color);
      for(const s of [-1,1]){
        shard(c,0,0,55*s*length,0,5*length,color);
        shard(c,0,0,50*s*length,0,2*length,white);
        shard(c,0,0,9*s*length,-34*s*length,4*length,gold);
        shard(c,0,0,8*s*length,-31*s*length,2*length,white);
      }
    }
    const count=reduced?6:12;
    for(let i=0;i<count;i++){
      const a=.34+i*TAU/count;
      const d=(22+11*(i%3))*size*u,dx=cos(a),dy=sin(a);
      const x=dx*d,y=dy*d*.83+9*k*k;
      const h=(9+4*(i%3))*size*v;
      shard(c,x,y,-dx*h,-dy*h,4*v,i%2?color:gold);
      shard(c,x,y,-dx*h*.68,-dy*h*.68,2*v,white);
      if(i%3===0&&k>.2)star(c,x,y,4*v,6*v,white);
    }
  }

  function knifeSeal(c,f) {
    const d=f.beast?44:30,side=f.x<d+10?1:f.x>630-d?-1:-f.face;
    const t=f.lLock,bob=reduced?0:round(sin(t*.12)*2);
    c.save();
    c.translate(round(f.x)+side*d,round(f.y)-(f.beast?56:41)+bob);
    c.globalAlpha*=clamp(t/8);
    glow(c,0,0,14,14,rose);
    arc(c,0,-3,4,5,ink,PI,PI,4);
    arc(c,0,-3,4,5,gold,PI,PI,2);
    box(c,-7,-4,15,12,ink);
    box(c,-6,-3,13,10,carmine);
    box(c,-6,-3,13,7,rose);
    box(c,-6,-3,13,1,peach);
    box(c,-2,-1,5,4,ink);
    box(c,-1,2,3,3,ink);
    if(!reduced&&t%72<12)star(c,4,-4,3,4,white);
    c.restore();
  }

  function staffRibbon(c,path,index,wide,reverse) {
    const points=path.map(pair=>pair[index]).filter(Boolean);
    if(points.length<2)return;
    const layers=reduced?2:3,amber=!!index!==reverse;
    if(wide&&!reduced){
      const p=points[2];
      if(p){
        c.save();c.globalAlpha*=.38;
        line(c,p.x0,p.y0,p.x,p.y,amber?gold:crimson,3);
        line(c,p.x-6*cos(p.angle),p.y-6*sin(p.angle),p.x,p.y,white,3);
        c.restore();
      }
    }
    for(let band=0;band<layers;band++){
      const color=band===0?carmine:band===1?(amber?gold:crimson):white;
      for(let i=1;i<points.length;i++){
        const p=points[i-1],q=points[i],u=i/points.length;
        const width=1+round(u*(wide?8:5)*[1,.63,.17][band]);
        line(c,p.x,p.y,q.x,q.y,color,width);
        if(!reduced&&!band){
          const d=wide?12:8;
          line(c,p.x-d*cos(p.angle),p.y-d*sin(p.angle),
            q.x-d*cos(q.angle),q.y-d*sin(q.angle),amber?peach:gold);
        }
      }
    }
  }

  function thrustWake(c,p,t,power) {
    const reach=Math.hypot(p.x-p.x0,p.y-p.y0);
    if(reach<20)return;
    c.save();c.translate(round(p.x),round(p.y));c.rotate(p.angle);
    for(const s of [-1,1]){
      const d=min(reach,48+power*49),h=5+power*4;
      shard(c,0,s*3,-d,s*h,5,carmine);
      shard(c,0,s*3,-d*.9,s*h,3,crimson);
      shard(c,0,s*3,-d*.72,s*h,1,white);
    }
    if(!reduced)for(let i=0;i<2;i++){
      const x=-reach*(.1+.8*((t*.12+i*.5)%1)),r=13+power*7;
      arc(c,x,0,6,r,i?gold:peach,-1.48,2.96,2,-.26);
    }
    c.restore();
  }
  function staffSwing(c,f,front) {
    if(!window.staffTips||!f.action?.def?.hits?.length)return;
    const a=f.action,t=a.time,ultra=f.route==='U';
    const catching=ultra&&a.staffCatch,twins=f.variant==='twinSpin';
    const thrust=f.variant==='poleThrust'||ultra&&t<=24;
    const first=a.def.hits[0].start,last=catching?95:a.def.hits.at(-1).start;
    const strength=pulse(t,first-6,last+8,4);
    if(!strength||ultra&&!catching&&t>15)return;
    const tips=window.staffTips(f,t);
    if(!tips?.length)return;
    const flourish=twins||f.route==='JJ'||f.route==='JJJ'||f.variant==='rapid';
    c.save();c.translate(round(f.x),round(f.y));c.scale(f.face,1);
    c.globalAlpha*=strength;
    if(front){
      for(const [i,p] of tips.entries()){
        const r=thrust?7:flourish?5:4;
        glow(c,p.x,p.y,r*2,r*2,i?gold:crimson);
        star(c,p.x,p.y,r,r+2,white);
      }
    }else if(thrust){
      thrustWake(c,tips[0],t,ultra||a.linked?1:f.charge||0);
    }else{
      const steps=reduced?4:10,span=ultra?2.6:flourish?4.3:3.6;
      const path=[];
      for(let j=0;j<steps;j++){
        const at=max(ultra?24:0,t-span*(1-j/steps));
        path.push(window.staffTips(f,at)||[]);
      }
      path.push(tips);
      const reverse=f.route==='JJ';
      for(let i=tips.length-1;i>=0;i--)staffRibbon(c,path,i,flourish||ultra,reverse);
      if(flourish&&!reduced)for(let i=0;i<tips.length;i++){
        const p=path[1][i];
        if(p)butterfly(c,p.x,p.y,t+i*5,i?gold:crimson);
      }
    }
    c.restore();
  }

  function staffStorm(c,f,foe,front) {
    const a=f.action,t=a.time;
    staffSwing(c,f,front);
    if(front||!a.staffCatch||t>=102)return;
    const x=(foe.x-f.x)*f.face,y=foe.y-f.y;
    c.save();c.translate(round(f.x),round(f.y));c.scale(f.face,1);
    if(t<25){
      // Close a pair of brackets around the captive as the staff retracts.
      const d=17+(24-t)*.8;
      for(const s of [-1,1]){
        arc(c,x,y-41,d,25,crimson,s>0?-.9:PI-.9,1.8,4);
        arc(c,x,y-41,d,25,white,s>0?-.9:PI-.9,1.8);
        diamond(c,x+s*d,y-41,4,carmine,gold);
      }
      if(!reduced)for(let i=0;i<4;i++)
        shard(c,x+17+i*7,y-67+i*18,36+(i%2)*19,0,2,i%2?gold:peach);
    }else if(t<33){
      const d=60-5*(t-25);
      for(const s of [-1,1]){
        arc(c,0,-45,d,d*.9,s>0?gold:crimson,s>0?t*.21:t*.21+PI,2.3,3);
        butterfly(c,d*s,-66,t,s>0?gold:crimson);
      }
    }else if(t<84){
      glow(c,56,-6,64,29,crimson);
      const k=clamp((t-33)/40);
      for(let i=0;i<6;i++){
        if(t<33+8*i)break;
        const dx=(i%2?-1:1)*(32+7*i),dy=3+i*4%11;
        line(c,56,0,56+dx*.5,dy,ink,3);
        line(c,56+dx*.5,dy,56+dx,dy-4,ink,2);
        line(c,56,0,56+dx*.5,dy,k>.6?gold:crimson);
      }
    }else{
      const k=clamp((t-83)/12);
      c.globalAlpha*=clamp((102-t)/8);
      for(const s of [-1,1]){
        const h=32+k*108;
        shard(c,56+s*14,-h,s*17,h,8,carmine);
        shard(c,56+s*14,-h,s*17,h,4,s>0?gold:crimson);
        shard(c,56+s*14,-h,s*17,h,1,white);
        butterfly(c,56+s*(27+k*13),-h,t,s>0?gold:crimson);
      }
    }
    c.restore();
  }
  function staffBlow(c,e,k) {
    const u=ease(k),v=1-k,r=6+(e.final?68:28)*u;
    if(k<.38){
      const h=(1-k/.38)*(e.final?23:13);
      star(c,0,0,round(h*1.5),h,gold);
      star(c,0,0,h,h*.8,white);
    }
    if(!e.final){
      arc(c,0,0,r+6,r*.27,crimson,0,TAU,3);
      arc(c,0,-1,r+6,r*.27,gold,0,TAU);
    }
    for(let i=0;i<(reduced?4:8);i++){
      const a=e.final?i*PI/4+.17:-PI+(i+.5)*PI/8;
      const x=r*cos(a),y=r*sin(a);
      if(!e.final)box(c,x,y*(1-k)*.8,3,2,ink);
      shard(c,x,y,-x*v,-y*v,6*v,i%2?gold:crimson);
      shard(c,x,y,-x*v,-y*v,2*v,white);
      if(e.final&&i%2)butterfly(c,x,y,e.age+i,i%3?crimson:gold);
    }
  }

  // Eight glasses share a silhouette and palette with Steve's hand-held
  // rack and his cut-in. Coordinates are the middle of an upright glass.
  const spirits=['#ff4375','#ff8b31','#ffde39','#a8f348','#40efb0','#51deff','#9684ff','#f566ea'];
  const lagoon='#126181';
  function cocktail(c,x,y,i=0,fill=1) {
    const tone=spirits[i%8],wide=i%2===0;
    const w=wide?7:5;
    c.save();c.translate(round(x),round(y));
    box(c,-1,-1,3,10,ink);box(c,-4,7,9,3,ink);
    box(c,0,0,1,9,ice);box(c,-3,8,7,1,blue);box(c,-2,8,4,1,white);
    for(let j=0;j<9;j++){
      const h=wide?max(1,7-round(j*.83)):5-max(0,j-5);
      const y=j-8;
      box(c,-h-1,y,2*h+3,1,ink);
      box(c,-h,y,2*h+1,1,blue);
      box(c,1-h,y,2*h-1,1,j>=9-round(8*fill)?tone:lagoon);
      if(j>1&&j<6)box(c,1-h,y,1,1,white);
    }
    box(c,-w-1,-9,2*w+3,1,ink);
    box(c,-w,-8,w*2+1,1,ice);
    if(fill>0){
      const h=max(1,round(w*fill)-1),y=1-round(8*fill);
      box(c,-h,y,2*h+1,1,white);
      if(fill>.67){
        if(wide){
          oval(c,w-1,-8,3,3,brass);oval(c,w-1,-8,2,2,gold);
          star(c,w-1,-8,1,1,white);
        }else{
          line(c,3,-6,6,-12,mint);
          oval(c,4,-8,2,2,crimson);box(c,4,-9,1,1,white);
        }
      }
    }
    c.restore();
  }
  window.drawCocktail=cocktail;

  function barCurtain(c,b,locked) {
    const {x,half,top,bottom,age,life}=b;
    const h=bottom-top,clock=reduced?0:age;
    const edge=locked?gold:ice;
    c.save();c.translate(round(x),top);
    // Every pane, drop and bracket ends at the same bounds as the lock.
    // The glass rack and its veil of droplets sit behind both fighters.
    for(let i=0;i<8;i++){
      const u=-half+i*half/4,w=half/4,col=spirits[i];
      c.save();
      c.globalAlpha*=locked?.15:.09;
      box(c,u,0,w,h,col);
      box(c,u+3,15,w-6,26,col);
      c.restore();
      for(let j=0;j<(reduced?1:3);j++){
        const k=((i*37+j*47+clock*(2+i%3))%122)/122;
        const px=u+w/2+5*sin(i*17+k*6+j),y=40+(h-43)*k;
        c.save();c.globalAlpha*=sin(PI*k)*.83;
        shard(c,px,y,0,-min(12,7+i%4),1,col);
        box(c,px,y,1,2,white);
        c.restore();
      }
      box(c,u,h-3,w,3,col);
      box(c,u+3,h-4,w-6,1,white);
    }
    for(const s of [-1,1]){
      const u=s*half;
      box(c,u-1,0,3,h,ink);
      box(c,u,0,1,h,edge);
      for(const y of [0,h-1]){
        const v=y?h-16:15;
        line(c,u,y,u,v,edge,3);
        line(c,u,y,u-11*s,y,edge,3);
        diamond(c,u,y,4,ink,locked?gold:aqua);
      }
      const d=24+(clock*3)%(h-48);
      if(!reduced)star(c,u,d,3,6,white);
    }
    // One notch per second; keep the hitbox bright down to the last tick.
    box(c,1-half,-1,half*2-2,5,ink);
    for(let j=0;j<10;j++){
      const w=half/5;
      box(c,1-half+j*w,0,(w-2)*clamp(10*(1-age/life)-j),2,edge);
    }
    c.restore();
  }

  function cocktails(c,f,foe) {
    const b=f.bar;
    if(!b)return;
    const t=b.age+84,active=b.age>=0,face=b.face||f.face;
    const slot=i=>({
      x:b.x+face*(i-3.5)*b.half/4,
      y:b.y+(reduced?0:3*sin(t*.13+i*.92))
    });
    if(active)barCurtain(c,b,foe.barLocked);
    const rack=t<31?window.shakerGlasses?.(10):null;
    for(let i=0;i<8;i++){
      const cup=slot(i),q=clamp((t-10)/(15+i*.8)),start=rack?.[i];
      if(start&&q<1){
        const h=reduced?0:(42+i%3*9)*4*q*(1-q);
        cup.x=mix(f.x+face*start.x,cup.x,smooth(q));
        cup.y=mix(f.y+start.y,cup.y,q)-h;
      }
      const fill=clamp((t-30-6*i)/4);
      c.save();c.translate(round(cup.x),round(cup.y));
      if(!reduced&&q<1)c.rotate((i%2?1:-1)*q*TAU);
      if(!active&&fill>0)glow(c,0,0,13,17,spirits[i]);
      cocktail(c,0,0,i,fill);
      if(!reduced&&fill>=1&&(t-i*6-34)%49<5)star(c,-6,-8,3,5,white);
      c.restore();
    }
    if(t<24||t>=83||!window.drawShaker)return;
    // Travel along the rack in six-tick beats. Each glass fills for
    // four ticks; the stream narrows while the spout crosses to the next.
    const phase=max(0,t-30),i=min(7,Math.floor(phase/6)),dt=phase-i*6;
    const cup=slot(i),next=slot(min(7,i+1)),u=smooth((dt-3)/3);
    const angle=.84+.23*sin(dt*PI/5);
    let x=mix(cup.x,next.x,u)-face*18,y=mix(cup.y,next.y,u)-49;
    let rotation=angle;
    if(t<30||t>=78){
      const back=t>=78,q=back?(83-t)/5:(t-24)/6;
      const hand=window.shakerTip(f,back?83:24);
      x=mix(f.x+hand.cx*face,x,smooth(q));
      y=mix(f.y+hand.cy,y,q)-sin(q*PI)*(reduced?0:31);
      rotation=mix(hand.angle,angle,q)+(reduced?0:q*TAU);
    }else if(dt<=4){
      const px=x+face*16*cos(angle),py=y+16*sin(angle),col=spirits[i];
      line(c,px,py,cup.x,cup.y-5,col,dt===4?2:4);
      line(c,px,py,cup.x,cup.y-5,white);
      for(let j=-1;j<=1;j++){
        const z=((dt+2*j+6)%5)/5;
        box(c,cup.x+10*j*z,cup.y-8-10*sin(PI*z),2,2,col);
      }
      star(c,cup.x,cup.y-7,4,3,white);
    }
    c.save();c.translate(round(x),round(y));c.scale(face,1);
    glow(c,0,0,26,16,spirits[i]);
    window.drawShaker(c,0,0,rotation,t);
    c.restore();
  }

  function shakerWake(c,f,front) {
    const a=f.action,t=a.time,snap=f.variant==='snap',pour=f.variant==='pour'||f.variant==='cannon';
    if(!window.shakerTip||!(snap||pour))return;
    const start=snap?a.def.hits[0].start:10;
    const q=pulse(t,start-5,start+8,4);
    if(!q)return;
    const p=window.shakerTip(f,t);
    if(!p)return;
    c.save();c.translate(round(f.x),round(f.y));c.scale(f.face,1);
    c.globalAlpha*=q;
    if(front){
      glow(c,p.x,p.y,14,12,aqua);
      star(c,p.x,p.y,4+q*3,6+q*4,white);
    }else if(snap){
      const back=t>start,w=Math.min(42,Math.hypot(p.x-p.x0,p.y-p.y0));
      const dx=back?w:-w;
      for(const s of [-1,1]){
        shard(c,p.x,p.y+s*4,dx,s*4,5,lagoon);
        shard(c,p.x,p.y+s*4,dx,s*4,3,back?gold:aqua);
        shard(c,p.x,p.y+s*4,dx*.7,s*3,1,white);
      }
      arc(c,p.x-9,p.y,5,14,back?gold:ice,back?1.86:-1.28,2.56,2);
    }else if(t>=start){
      const w=24+5*(t-start);
      for(let i=-2;i<=2;i++){
        shard(c,p.x,p.y,w,w*i*.21,3,i%2?aqua:ice);
      }
      arc(c,p.x+w,p.y,5,w*.46,aqua,-1.4,2.8,2);
    }
    c.restore();
  }
  function liquidShot(c,p){
    const col=p.item.index%2?blue:aqua;
    const dx=-min(28,max(3,(p.age-2)*9)),dy=dx*p.vy/max(1,abs(p.vx));
    shard(c,0,0,dx,dy,6,lagoon);
    shard(c,0,0,dx,dy,4,col);
    line(c,1,-1,dx*.55,dy*.55-1,white);
    if(!reduced)box(c,dx-4,dy-1,2,2,ice);
  }
  function flyingShaker(c,p){
    const a=Math.atan2(p.vy||0,abs(p.vx)),col=p.returning?gold:aqua;
    c.rotate(a);
    glow(c,0,0,23,14,col);
    for(const s of [-1,1]){
      const y=s*(5+sin(.41*p.age));
      shard(c,-6,y,-26,s*4,4,lagoon);
      shard(c,-6,y,-26,s*4,2,col);
      if(!reduced)shard(c,-11,y*1.6,-12,s*2,1,white);
    }
    if(p.returning){
      arc(c,-10,0,6,13,col,1.81,2.68,2);
      arc(c,-16,0,6,11,white,1.81,2.68);
    }
    window.drawShaker?.(c,0,0,p.returning?PI:0,p.age);
  }
  function barStrike(c,e,k) {
    const u=ease(k),v=1-k,r=e.interrupt?46:19;
    for(let i=0;i<8;i++){
      const angle=i*PI/4+.29,x=r*u*cos(angle),y=r*u*sin(angle);
      shard(c,x,y,-x*v,-y*v,5*v,spirits[i]);
      box(c,x,y,2,2,white);
    }
    if(e.interrupt){
      const d=64*v;
      shard(c,0,-d,0,2*d,10*v,lagoon);
      shard(c,0,-d,0,2*d,6*v,aqua);
      line(c,0,-d,0,d,white,2);
      star(c,0,0,25*v,6*v,white);
    }
  }

  // The support bottle has the same neck, label and seal in Steve's
  // palm and in flight. Its origin is always the centre of the bottle.
  function greenBottle(c,x,y,a) {
    c.save();c.translate(round(x),round(y));c.rotate(a);
    box(c,-12,-5,15,11,ink);box(c,2,-4,3,9,ink);box(c,5,-2,9,5,ink);
    box(c,-11,-4,13,9,'#09705f');box(c,0,-3,4,7,'#119a72');
    box(c,-10,-4,12,4,'#26cc83');box(c,3,-1,10,3,aqua);
    box(c,10,-2,3,5,brass);box(c,10,-2,2,4,gold);
    box(c,-8,-4,7,9,gold);box(c,-8,-3,7,7,'#fff1a7');
    diamond(c,-5,0,3,'#8b1640',crimson);
    box(c,-10,-3,11,1,white);box(c,5,-1,5,1,white);
    box(c,-11,3,12,1,aqua);
    c.restore();
  }
  function tossedBottle(c,p) {
    const t=p.age;
    for(const s of [-1,1]){
      shard(c,-5,s*4,-22,s*5-2,2,s>0?aqua:gold);
      if(!reduced)box(c,-25-t%6,s*(7+t%5),2,2,white);
    }
    glow(c,0,0,18,15,aqua);
    greenBottle(c,0,0,reduced?-.23:t*.46-.41);
  }
  // Ribbons of amber behind the fighters; glass, cap and label in front.
  // Both layers share the contact point and follow the incoming projectile.
  function spill(c,e,k) {
    const s=e.power, ground=floor-e.y;
    c.scale(e.face,1);
    if(!reduced&&e.age<11){
      const r=ease(e.age/11),v=1-r;
      glow(c,0,0,75*s,70*s,gold);
      for(let i=0;i<14;i++){
        const a=i*TAU/14+.12,d=(48+i*23%41)*s;
        shard(c,0,0,d*cos(a),d*sin(a)*.83,14*v,i%2?flame:white);
      }
      for(let i=0;i<3;i++){
        const a=i*TAU/3+.24+e.age*.12;
        arc(c,0,0,(19+58*r)*s,(13+41*r)*s,ice,a,1.78,1+round(3*v),-.18);
      }
    }
    // A short solid sheet separates into beads at the end of each arc.
    const u=1-(1-k)**2;
    for(let i=0;i<(reduced?6:14);i++){
      const dir=i%2?1:-1;
      const dx=dir*(32+i*47%88)*(dir<0?.8:1)*s;
      const dy=-(31+i*73%191)*s;
      const headY=dy*u+198*k*k;
      const size=(3+i%4)*s;
      if(headY>=ground){
        const x=dx*u;
        oval(c,x,ground,3+size,2,brass);
        oval(c,x,ground-1,2+size,1,gold);
        const bounce=clamp((headY-ground)/55);
        if(bounce<1&&!reduced)for(const side of [-1,1])
          oval(c,x+side*(4+12*bounce),ground-2-9*sin(PI*bounce),2,1,gold);
        continue;
      }
      const span=min(k,(.29+.04*(i%3))*(1-k));
      const n=round(span*46)+1;
      // Edge first so the liquid reads as a single continuous flare.
      for(let layer=0;layer<3;layer++)for(let j=0;j<=n;j++){
        const q=j/n,t=k-span*(1-q),progress=t*(2-t);
        const x=dx*progress,y=dy*progress+198*t*t;
        const radius=max(1,round(size*(1-k)*(.48+.48*q+.35*sin(7*q+i))));
        if((q>.7&&q<.94&&k>.17)||(q<.28&&k>.3))continue;
        if(!layer)oval(c,x,y,radius+1,radius+1,'#c23b18');
        else if(layer===1)oval(c,x,y-1,radius,radius,'#ff891a');
        else{
          oval(c,x,y-radius*.61,radius*.78,radius*.54,gold);
          if(j===n||j%5===1)box(c,x-1,y-radius,2,1,white);
        }
      }
      const x=dx*u*1.19,y=dy*u*1.16+184*k*k;
      if(y<ground){
        oval(c,x,y,2,2,flame);
        box(c,x-1,y-1,2,1,white);
      }
    }
  }
  function glassBreak(c,e,k) {
    const s=e.power, ground=floor-e.y-2;
    c.scale(e.face,1);
    if(e.age<6){
      const r=s*(1-e.age/6);
      star(c,0,0,47*r,38*r,white);
      if(!reduced)for(let i=0;i<8;i++){
        const a=i*PI/4+.39;
        shard(c,0,0,42*r*cos(a),33*r*sin(a),8*r,i%2?ice:white);
      }
    }
    const u=1-(1-k)**3;
    for(let i=0;i<(reduced?9:25);i++){
      const a=2.4*i,r=(38+i*31%80)*u*s;
      const x=r*(cos(a)+.19),y=r*sin(a)*.76-k*76*s+162*k*k;
      const bounce=clamp((y-ground)/70);
      const h=y>ground?ground-12*s*sin(PI*bounce):y;
      const b=a+(reduced?0:e.age*(i%2?.27:-.34));
      const d=(6+i*17%11)*s,w=(2+i%4)*s;
      c.save();c.translate(round(x),round(h));c.rotate(b);
      if(i===0){
        box(c,-3,-3,7,5,brass);box(c,-3,-3,6,3,gold);box(c,-3,-3,5,1,white);
      }else if(i===1){
        box(c,-3,-4,6,8,gold);diamond(c,0,0,3,white,crimson);
      }else{
        // Two faces and a polished rim keep the chips distinct from sparks.
        const glint=(e.age+i)%7===1;
        c.beginPath();c.moveTo(-w,-d*.3);c.lineTo(0,-d*.6);
        c.lineTo(w,d*.53);c.lineTo(0,d*.32);c.closePath();
        c.fillStyle=glint?white:i%2?'#058773':lagoon;c.fill();
        c.strokeStyle=ice;c.lineWidth=1;c.stroke();
        shard(c,-w*.6,-d*.25,w*1.52,d*.71,w*.82,glint?white:aqua);
        line(c,0,-d*.55,w,d*.48,white);
        if(glint&&!reduced)star(c,0,-d*.56,6,4,white);
      }
      c.restore();
    }
  }

  function steveGuest(c,z) {
    const age=z.age,depart=z.length-12,standing=age>=30&&age<depart;
    const k=age>=depart?30+age-depart:age;
    const actor={pose:'special',variant:'shaker',route:'assist',assistBottle:true,
      y:z.y,face:z.face,action:{time:k,def:{length:42}}};
    c.save();c.translate(round(z.x),round(z.y));c.scale(z.face,1);
    c.globalAlpha*=clamp((age+1)/5)*clamp((z.length-age)/8);
    if(z.crowded)c.globalAlpha*=.38;
    oval(c,0,1,23,3,'#0b082781');
    if(age<12||age>=depart){
      const s=age<12?-1:1;
      for(let i=0;i<5;i++){
        const w=9+(age*6+i*11)%24;
        shard(c,s*8,-63+i*12,s*w,1,2,i%2?aqua:gold);
      }
    }
    if(standing)drawFighter(c,'steve','idle',age+1500,0,{y:z.y,face:z.face});
    else drawFighter(c,'steve','special',age+1500,k/41,actor);
    if(age<15&&window.shakerTip){
      const p=window.shakerTip(actor,k);
      greenBottle(c,p.cx,p.cy,p.angle);
      c.translate(p.x0,p.y0);c.rotate(p.angle);
      box(c,-4,1,8,5,ink);
      for(let i=0;i<3;i++)box(c,-3+2*i,1-i%2,2,4,i===1?'#fff2c6':'#efa272');
    }
    c.restore();
  }
  window.drawSteveGuest=steveGuest;
  function bottleTether(c,from,to){
    const s=from.bottlePull,dx=to.x-from.x,dy=to.y-from.y;
    c.save();
    c.globalAlpha*=min(1,s*.35);
    for(let j=0;j<2;j++)for(let i=0;i<=36;i++){
      const u=i/36,arc=sin(u*PI)*(12+5*cos(u*TAU+s*.4))*(j?1:-1);
      const x=from.x+dx*u,y=from.y-39+dy*u+arc;
      line(c,x,y,x+dx*.028,y+dy*.028,i%6===s%6?white:j?gold:aqua,2);
    }
    c.restore();
  }
  // Pixel lettering at half resolution. One stamp per beat, with room
  // between the characters for their extrusion and the leading edge.
  let assistArt;
  function buildAssistArt() {
    function layer(w,h) {
      const tile=document.createElement('canvas');
      tile.width=w;tile.height=h;
      const c=tile.getContext('2d');
      c.translate(w/2,h/2);
      return c;
    }
    const back=layer(268,72);
    const cut=(col,...p)=>{
      back.fillStyle=col;back.beginPath();
      for(let i=0;i<p.length;i+=2)back.lineTo(p[i],p[i+1]);
      back.closePath();back.fill();
    };
    // The bottle-green crest is built from two opposing fans of broken glass.
    for(const s of [-1,1]){
      back.save();back.scale(s,s);
      cut(ink,-75,-19,-40,-31,-43,-24,68,-24,106,-33,92,-18,134,-20,
        101,-3,119,3,89,7,108,23,57,16,67,28,-34,16);
      cut(aqua,-94,-18,-44,-26,-50,-20,61,-20,98,-29,84,-15,123,-18,
        91,-1,112,2,81,6,99,19,36,9,-45,16);
      cut(lagoon,56,-15,96,-26,80,-13,117,-17,87,-6,66,13);
      cut(white,68,-17,98,-29,84,-17,89,-23);
      cut(ink,-75,-18,83,-20,77,-12,106,-14,79,-2,92,12,41,17,-86,18);
      cut(gold,77,9,118,17,96,16,108,21);
      cut(white,86,-7,131,-25,110,-14);
      cut(aqua,58,-25,85,-34,74,-27);
      cut(ice,105,6,129,5,115,8);
      back.restore();
    }
    const glyphs=[
      [-25,-16,-14,-16,-14,5,-12,7,-6,7,-4,5,-4,-16,7,-16,7,10,1,16,-19,16,-25,10],
      [7,-4,-4,-4,-4,-7,-13,-7,-15,-5,-15,5,-13,7,-4,7,-4,4,7,4,7,10,1,16,-20,16,-26,10,-26,-10,-20,-16,1,-16,7,-10],
      [-24,-16,-12,-16,-12,6,6,6,6,16,-24,16]
    ];
    const letters=glyphs.map(points=>{
      const c=layer(74,56);
      c.transform(1,0,-.19,1,0,-2);c.lineJoin='bevel';
      c.beginPath();
      for(const p of [points,[13,-16,25,-16,23,4,14,4],[13,8,23,8,23,16,13,16]]){
        c.moveTo(p[0],p[1]);
        for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
        c.closePath();
      }
      for(const [y,w,col] of [[3,9,ink],[2,7,aqua],[2,5,'#0b426d'],[0,5,ink],[1,1,brass]]){
        c.save();c.translate(0,y);c.lineWidth=w;c.strokeStyle=col;c.stroke();c.fillStyle=col;c.fill();c.restore();
      }
      const sheen=c.createLinearGradient(0,-16,0,16);
      for(const [stop,col] of [[0,white],[.38,'#fff8bd'],[.39,gold],[.72,'#ff9725'],[1,'#ff5423']])
        sheen.addColorStop(stop,col);
      c.fillStyle=sheen;c.fill();c.clip();
      box(c,-26,-16,52,2,white);
      box(c,-26,14,52,2,'#ffad2a');
      line(c,-24,1,25,-7,'#fffbe1',2);
      return c.canvas;
    });
    return {back:back.canvas,letters};
  }
  function guestCall(c,z,split) {
    const age=z.age;
    if(c.canvas.width!==640||c.canvas.height!==360||age>=40)return;
    const art=assistArt??=buildAssistArt();
    const beat=reduced?0:clamp(1-abs(age-9)/6),release=reduced?0:clamp(1-abs(age-15)/5);
    const scale=split?.53:reduced?.78:.94+.12*beat+.06*release;
    c.save();c.setTransform(1,0,0,1,split?160:320,split?121:132);
    c.imageSmoothingEnabled=false;
    c.globalAlpha*=clamp((40-age)/7);
    c.scale(scale,scale);c.transform(1,-.041,0,1,0,0);
    if(!reduced&&!split){
      for(const s of [-1,1])for(let i=0;i<9;i++){
        const d=175+(age*7+i*53)%128,v=i%2?1:-1,y=v*(i*7+8);
        shard(c,d*s,y,s*(32+i*7),y*.48,1+i%3,[white,gold,aqua][i%3]);
      }
    }
    c.drawImage(art.back,-268,-72,536,144);
    art.letters.forEach((img,i)=>{
      const dt=age-4*i;
      const queued=!reduced&&dt<0;
      const kick=reduced||queued?0:clamp(1-dt/4);
      const x=(i-1)*124,w=round(74*(1+.15*kick)),h=round(56*(1+.22*kick));
      c.save();
      if(queued)c.globalAlpha*=.16;
      c.drawImage(img,x-w,-h-5*kick,2*w,2*h);
      c.restore();
      if(!reduced){
        const light=clamp(1-abs(dt-10)/5);
        if(light)star(c,x+round(11*dt-112),-33,16*light,11*light,white);
      }
    });
    c.restore();
  }

  const finales={leo:royalSalvo,tony:sodaBurst,seer:mindFire,leoni:giantKun,lily:coralRain,james:awakening};

  // Keep the lettering on the HUD plane, behind fighters. Rapid calls
  // share the available width instead of covering an earlier caption.
  const xTitles={
    plunge:['猛男跳劈！！！','POWER DIVE!!!',gold,ember],
    phantom:['猛男空降','X FROM ABOVE!',ice,indigo],
    blink:['BLINK','BLINK',cyan,violet],
    fei:['狂暴轰入！','RAGE CRASH!',gold,crimson],
    zoe:['G.R.A.V.I.T.Y','G.R.A.V.I.T.Y',ice,rose]
  };
  function upperTitle(c,t){
    if(t<6||t>30||c.canvas.width!==640||c.canvas.height!==360)return;
    const pop=reduced?0:sin(PI*clamp((t-6)/10));
    const k=reduced?1:.78+.22*ease((t-6)/5)+.24*pop;
    c.save();c.setTransform(1,0,0,1,320,112);
    c.globalAlpha*=clamp(min((t-5)/3,(31-t)/6));
    c.scale(k,k);c.transform(1,-.046,-.14,1,0,0);
    for(const s of [-1,1]){
      shard(c,0,2,s*(163+21*pop),-9*s,39,ink);
      shard(c,0,2,s*(147+14*pop),-9*s,28,'#932535');
      for(let i=-1;i<=1;i++){
        const x=s*(98+8*i), y=i*13-2;
        shard(c,x,y,s*(45+28*pop),-6*s,6,flame);
        shard(c,x,y,s*(34+21*pop),-6*s,2,gold);
      }
    }
    const word='娘个冬菜';
    c.font='bold 48px Pixel, sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.strokeStyle=ink;c.lineJoin='round';c.lineWidth=8;
    c.strokeText(word,0,3);c.strokeText(word,0,-2);
    c.fillStyle='#ab4019';c.fillText(word,0,3);
    c.fillStyle=flame;c.fillText(word,0,0);
    c.fillStyle=gold;c.fillText(word,0,-2);
    if(!reduced){
      const x=round(-102+204*clamp((t-7)/18));
      star(c,x,-24,8,12,white);
    }
    c.beginPath();c.rect(-110,-32,220,25);c.clip();
    c.fillStyle='#fffaac';c.fillText(word,0,-2);
    c.restore();
  }
  function xTitlesDraw(c,words,busy){
    if(!words.length||c.canvas.width!==640||c.canvas.height!==360)return;
    for(const [i,w] of words.entries()){
      const [zh,en,col,edge]=xTitles[w.key],word=window.I18n?.en?en:zh;
      const t=w.age,blink=w.key==='blink',gravity=w.key==='zoe';
      const pop=reduced?0:sin(PI*clamp((t+1)/11));
      // Keep the phantom's falling blade clear of its title.
      const phantom=w.key==='phantom';
      const scale=(words.length>1?.53:busy?.65:phantom?.8:1)*(1+.17*pop);
      const x=words.length>1?160+320*(i%2):phantom?w.x:320;
      const y=words.length>2?100+54*(i>>1):busy?185:123;
      c.save();c.setTransform(1,0,0,1,x,y);
      c.globalAlpha*=clamp((w.life-t)/13);
      c.scale(scale,scale);c.transform(1,-.042,-.14,1,0,0);
      c.font='bold 48px Pixel, sans-serif';
      c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
      const width=min(386,c.measureText(word).width),d=width/2;
      if(gravity){
        for(const s of [-1,1]){
          arc(c,0,0,d+41,34,edge,0,TAU,3,.13*s);
          const a=s*(reduced?1:t*.093);
          const u=(d+41)*cos(a);
          diamond(c,u,34*sin(a)+u*.13*s,6,edge,white);
        }
      }
      for(const s of [-1,1]){
        shard(c,0,0,(d+68)*s,-10*s,48,ink);
        shard(c,0,24*s,(d+56)*s,-4*s,8,edge);
        shard(c,0,22*s,(d+34)*s,-4*s,3,col);
        if(!reduced)for(let j=0;j<5;j++){
          const x=(d+13+(t*3+17*j)%31)*s,y=11*(j-2);
          shard(c,x,y,s*(17+pop*31+(j%3)*11),blink?0:y*.61,3,j%2?edge:col);
        }
      }
      c.strokeStyle=ink;c.lineWidth=10;c.strokeText(word,0,2,width);
      c.strokeStyle=edge;c.lineWidth=5;c.strokeText(word,0,1,width);
      c.fillStyle=col;c.fillText(word,0,0,width);
      if(!reduced&&t<33){
        const x=round(-d+2*d*clamp(t/32));
        star(c,x,-22,10,15,white);
      }
      c.beginPath();c.rect(-d-5,-29,width+10,26);c.clip();
      c.fillStyle=white;c.fillText(word,0,0,width);
      c.restore();
    }
  }

  function xTunnel(c,e,k){
    const d=abs(e.width),fade=1-k,u=ease(k);
    c.scale(e.width<0?-1:1,1);
    for(const end of [0,d]){
      const h=20+25*fade,r=6+10*u;
      glow(c,end,0,19,h,blue);
      arc(c,end,0,r,h,indigo,0,TAU,5);
      arc(c,end,0,r,h,cyan,0,TAU,2);
      arc(c,end,0,r+3,h+6,white,k*5+end,3.4,1);
    }
    const count=reduced?8:32;
    for(let i=0;i<count;i++){
      const a=i*2.4+(reduced?0:k*4),z=(i*.618+u)%1;
      const x=d*z,y=sin(a)*(11+26*abs(2*z-1));
      const length=min(x,11+d*.14)*fade;
      shard(c,x,y,-length,3*cos(a),i%2?2:1,i%3?cyan:lilac);
      if(i%4===0)star(c,x,y,3,4,white);
    }
  }

  // Original cabinet-size projections. Local +x faces the target for both
  // figures. Their hands are rendered above the fighters, their bodies behind.
  function investigator(c,t,doctor,captured,front){
    const trim=doctor?'#ffbe63':'#59f7e9',coat=doctor?'#713449':'#174065';
    const shade=doctor?'#361e3b':'#162345',light=doctor?'#bc5b46':'#257d98';
    const skin=doctor?'#ffbd87':'#bcf7f8',hair=doctor?'#873733':'#18335c';
    const grip=captured?min(ease((t-22)/4),clamp((78-t)/4)):0;
    const hit=doctor&&captured&&t>=31&&t<73?max(0,1-abs((t-31)%6-3)/3):0;
    const swap=(Math.floor((t-31)/6)&1)===1;
    const upper=doctor&&captured?ease((t-72)/7)*clamp((89-t)/7):0;
    const hop=doctor&&captured?sin(PI*clamp((t-75)/13)):0;
    const land=sin(PI*clamp((t-(doctor?26:23))/6));
    const bend=doctor?hit*6+upper*5:grip*4;
    const x=round(bend),y=round(land*7-hit*2+sin(t*.23)*1.5-5*upper);
    const limb=(a,b,u,v,w,color)=>{
      line(c,a,b,u,v,ink,w+3);line(c,a,b,u,v,color,w);
      line(c,a,b-w*.38,u,v-w*.38,trim,1);
    };
    c.save();c.translate(0,-round(hop*18));
    if(!front){
      for(const s of [-1,1]){
        const toe=round(s*(13+2*hit)),knee=round(s*9+4+hop*s*4),heel=round(s<0?-5*hop:0);
        limb(s*4,-34+y,knee,-21+y/2,9,shade);
        limb(knee,-21+y/2,toe,-6+heel,7,coat);
        box(c,toe-4,-7+heel,9,7,ink);box(c,toe-3,-4+heel,13,4,ink);
        box(c,toe-4,-8+heel,8,1,trim);box(c,toe-3,-1+heel,13,1,light);
      }
      // Tailcoat, split lapels and watch chain.
      c.save();c.translate(x,y);
      for(let j=0;j<38;j++){
        const w=round(10+max(0,7-j)*.75+max(0,j-23)*.4);
        box(c,-w,-61+j,w*2,1,ink);box(c,-w+2,-61+j,w*2-4,1,coat);
        box(c,-w+2,-61+j,5,1,shade);box(c,-w+1,-61+j,1,1,trim);
      }
      line(c,1,-56,3,-32,light,6);
      for(let j=0;j<13;j++)box(c,-5+j/2,-61+j,14-j,1,white);
      line(c,-8,-60,2,-44,light,3);line(c,11,-60,3,-44,trim,2);
      box(c,0,-60,5,3,ink);line(c,2,-56,3,-50,shade,3);
      arc(c,6,-39,5,5,gold,0,3.1);
      for(let j=0;j<3;j++)box(c,0,-45+j*6,2,2,white);
      // Angular profiles, an original checked hunting cap and a round bowler.
      box(c,-9,-75,18,15,ink);box(c,-6,-74,15,12,skin);
      box(c,-8,-74,5,9,hair);box(c,-5,-69,3,5,hair);
      box(c,8,-68,3,3,skin);box(c,4,-70,5,1,ink);box(c,6,-69,2,2,ink);
      box(c,2,-62,6,2,skin);box(c,6,-63,3,1,ink);
      if(doctor){
        box(c,3,-65,7,2,hair);box(c,1,-64,3,2,hair);box(c,9,-64,2,2,hair);
        oval(c,-1,-76,10,8,ink);box(c,-10,-79,19,8,ink);
        box(c,-10,-76,19,3,light);box(c,-14,-73,28,2,ink);
        box(c,-13,-73,26,1,trim);box(c,-7,-82,8,1,trim);
      }else{
        oval(c,0,-76,12,7,ink);oval(c,0,-76,10,6,coat);
        for(let j=-6;j<=7;j+=4)box(c,j,-80,2,6,light);
        box(c,-9,-78,18,2,trim);box(c,-13,-75,27,3,ink);
        box(c,-13,-76,26,2,light);box(c,-2,-85,5,3,trim);
        box(c,-11,-74,6,7,coat);box(c,-10,-75,1,7,trim);
        line(c,-11,-61,5,-56,light,4);line(c,-11,-63,6,-57,trim,1);
      }
      c.restore();
      // Interrupted scan lines keep the projection distinct from real players.
      if(!reduced)for(let j=0;j<4;j++){
        const q=(t*3+j*22)%88;
        box(c,x-11,-q,22,1,'#b4edff45');
      }
    }
    for(const near of [false,true]){
      if(near!==front)continue;
      const s=near?-1:1,straight=near===swap?hit:0;
      const pull=near?upper:0;
      const u=doctor?15+4*s+straight*(34-4*s)+pull*26:14+grip*(near?33:27);
      const v=doctor?-48+s*6-straight*(2+s*6)-pull*37:-47+s*8-grip*2;
      const ex=x+3*s+12*straight+pull*8+grip*(doctor?0:12);
      const ey=y-34-16*straight-14*pull;
      limb(x+9*s,y-56,ex,ey,9,near?light:shade);
      limb(ex,ey,u-4,v+2,7,near?coat:shade);
      box(c,u-8,v-3,4,9,white);
      box(c,u-4,v-5,10,10,ink);box(c,u-3,v-4,8,7,doctor?skin:light);
      box(c,u-3,v-4,8,2,trim);box(c,u+3,v-2,2,4,white);
      if(straight>.6||pull>.3){
        const speed=straight||pull;
        shard(c,u-3,v-2,-34*speed,27*pull,3,trim);
        star(c,u+5,v,round(10*speed),round(7*speed),white);
      }
    }
    c.restore();
  }

  const jiahuiFX=window.createJiahuiFX?.({box,line,oval,arc,glow,star,shard,diamond,ease,clamp,reduced});
  function detectives(c,f,front){
    const {mark,time:t,captured}=f.action;
    const face=f.face,lensX=round(f.x+face*6),lensY=round(f.y)-63;
    if(t<=23&&front){
      c.save();c.globalAlpha*=pulse(t,1,23,5);
      glow(c,lensX,lensY,18,10,cyan);star(c,lensX,lensY,14,6,white);
      if(mark){
        const reach=ease((t-11)/4),x=lensX+(mark.x-lensX)*reach,y=lensY+(mark.y-lensY-3)*reach;
        for(const s of [-1,1])line(c,lensX,lensY,x+s*reach*21,y,'#5de9fa82',1);
        line(c,lensX,lensY,x,y,ice,1);
      }
      c.restore();
    }
    if(!mark||t<12)return;
    const end=captured||t<25?106:37,k=clamp((end-t)/13);
    if(!k)return;
    c.save();c.translate(round(mark.x),round(mark.y));c.scale(face,1);
    c.globalAlpha*=k;
    if(!front){
      const r=16+51*ease((t-12)/8);
      glow(c,0,-4,r,14,blue);
      for(let i=0;i<6;i++)arc(c,0,-2,r,10,i%2?cyan:gold,t*.07+i*PI/3,.83,2);
      arc(c,0,-2,r-5,8,white);
      if(!reduced)for(let i=0;i<16;i++){
        const a=(i*7+t)%29;
        box(c,cos(i*3.33)*r,-a,2,1+(i%3),i%2?cyan:gold);
      }
    }
    for(const doctor of [false,true]){
      const s=doctor?1:-1,born=doctor?15:12;
      if(t<born)continue;
      const arrival=clamp((t-born)/11),ramp=ease((t-22)/6);
      const dx=doctor?55:47,dy=round(206*(1-arrival*arrival));
      const x=-s*(dx+14*(1-ramp)+13*(1-k)),color=doctor?gold:cyan;
      c.save();c.translate(round(x),-dy);c.scale(s,1);
      if(!front){
        glow(c,0,-44,26,52,color);
        if(!reduced&&arrival<1)for(let i=-2;i<=2;i++)
          shard(c,i*9,-56,0,-78+13*sin(i*3+t),2,color);
        if(k<1)for(let i=-6;i<=6;i++)
          box(c,3*i+sin(i+t)*4,-49+35*cos(3*i)-60*(1-k),3,5,color);
      }
      c.globalAlpha*=.94;
      investigator(c,t,doctor,!!captured,front);
      c.restore();
    }
    if(front&&captured)jiahuiFX?.recoil(c,t);
    c.restore();
  }

  function cinematic(c,f,foe,front) {
    const {id,action,face}=f, t=action.time, k=pulse(t+1,0,action.def.length,7);
    if(!k) return;
    if(id==='jiahui')return f.variant==='detectives'&&detectives(c,f,front);
    if(id==='yang')return rapierFan(c,f,foe,front);
    if(id==='fei')return gunWhirl(c,f,foe,front);
    if(id==='zenith')return staffStorm(c,f,foe,front);
    const color=colors[id]||cyan;
    c.save();
    c.translate(round(f.x),round(f.y)-42);
    c.scale(face,1);
    c.globalAlpha*=k;
    const tx=round((foe.x-f.x)*face), ty=round(foe.y-f.y);
    // Each hero has a different anticipation silhouette and a follow-through.
    if(finales[id]) {
      finales[id](c,t,front,tx,ty,action);
    } else if(id==='pan') {
      if(!front && t<33) {
        for(let i=0;i<4;i++) {
          const y=-15+10*i,x=-13-(t*7+i*37)%63;
          shard(c,x,y,-42,0,3,i%2?cyan:white);
        }
        reticle(c,tx,ty,35+24*clamp(1-t/10),cyan,t*.04);
      }
      if(front && t>=32 && t<45) {
        const a=(t-32)/12;
        flare(c,34,-8,7+17*a,cyan,.38+t*.042);
        box(c,19-a*53,-7,40+a*125,2,white);
      }
      if(front && t>=43 && t<57) {
        const a=(t-43)/14;
        c.globalAlpha*=1-a;
        crescent(c,0,0,80,55,-1.84,3.61,14,a,blue,white);
        crescent(c,0,0,92,71,-1.43,2.93,6,a,indigo,cyan);
        shard(c,67,0,-137,-3,8,cyan);
      }
    } else if(id==='zoe') {
      if(!front) {
        for(let i=0;i<3;i++) {
          const y=-24+i*29+sin(.18*t+i*2)*8, r=46+i*9;
          arc(c,0,y,r,12,i===1?rose:color,i*2+t*.16,4,3,-.15);
        }
      } else if(t<23) {
        const lift=ease((t-3)/11),y=4-51*lift;
        glow(c,22,y,31,17,lilac);
        for(let i=0;i<2;i++){
          const x=14+i*17;
          flare(c,x,y+4*i,7+5*lift,color,t*.2,6);
          if(t>=13&&!reduced)shard(c,x,y+4*i,0,-42*(1-(t-13)/10),4,ice);
        }
      }
    } else if(id==='river') {
      if(t<24&&!front) {
        for(let j=0;j<4;j++) {
          const u=(j*23+t*4)%66-7;
          shard(c,-u,41,-8,-10-(j*19+t)%47,4,j%2?gold:flame);
        }
        if(t<16)arc(c,40,12,41,41,gold,-t*.24,3.76,2);
      }
      if(front&&t>=19&&t<33) {
        const u=(t-19)/14;
        crescent(c,-4,-4,66,49,2.18,-3.17,11,u,flame,white);
        if(t>=22)flare(c,41,11,21*(1-u),gold,.15);
      }
    } else if(id==='sample') {
      if(!front && t<49) {
        for(let i=0;i<4;i++) {
          const u=13+i*11, h=11+13*sin(.17*t+i);
          box(c,-u,-h,5,2*h,color);
          box(c,-u,26,5,3,white);
        }
      } else if(front && t>=6 && t<25) {
        const g=clamp((t-6)/9);
        line(c,25,-10,25+(tx-25)*g,-10+(ty+10)*g,color,2);
        flare(c,25,-10,10,color,t*.08);
      } else if(front && t>=25 && t<40) {
        const q=pulse(t,25,40,5);
        if(t>=30){
          shard(c,29,-44,0,-185,10*q,color);
          line(c,29,-44,29,-226,white,2);
        }
        flare(c,29,-44,19*q,color,t*.1);
      }
    } else if(id==='jessie') {
      if(!front && t<39) {
        for(let i=0;i<3;i++) {
          const u=16+i*5, y=-47+41*i;
          const r=18*pulse(t-i*2,0,39,6);
          if(r>1)lens(c,-u-19,y,r,t+i*5,color);
        }
      }
      if(t>=32&&t<57) {
        const q=pulse(t,32,57,9);
        if(!front) {
          lens(c,47,0,52*q,t,color);
          arc(c,5,0,67*q,67*q,blue,t*.14,4.5,3);
          for(let i=0;i<7;i++) {
            const a=t*.15+i*TAU/7;
            diamond(c,68*q*cos(a)+5,68*q*sin(a),4,gold);
          }
        } else if(t<47) {
          flare(c,43,0,24*q,cyan,t*.14);
          line(c,10,0,60,0,white,4);
        }
      }
    } else if(id==='lee') {
      if(!front && t<41) {
        if(t<21) {
          const w=83+24*(1-t/21);
          arc(c,0,40,w,10,aqua,0,TAU,3);
          for(const s of [-1,1]) {
            const x=w*s;
            for(let i=0;i<4;i++) {
              const y=-83+((t*6+i*20)%104);
              line(c,x-6,y,x,y+6,aqua,3);
              line(c,x+6,y,x,y+6,white,3);
            }
          }
        } else plume(c,0,41,(t-21)/20,aqua,94);
      }
      if(front&&t>=21&&t<42) {
        const h=(window.truckLift?.(min(t,40))??-78)+42;
        for(const s of [-1,1]) {
          const x=20*s;
          arc(c,x,h+6,16,8,aqua,0,PI,2);
          star(c,x,h,11,6,white);
          if(t>27)shard(c,x*1.23,34,s*11,h-23,4,aqua);
        }
      }
      if(!front&&t>=40&&t<55) {
        const q=(t-40)/15;
        for(let i=0;i<3;i++)arc(c,23+12*i+44*q,-31,14+q*7,42-7*i,i%2?white:aqua,-1.5,3,3);
      }
    } else if(id==='nikolaos') {
      if(t<22) {
        const q=pulse(t+1,1,22,5);
        c.globalAlpha*=q;
        if(!front) {
          cross(c,0,-6,49,'#1cd557');
          for(let i=0;i<3;i++) {
            const y=39-(t*4+i*26)%84;
            arc(c,0,y,47,10,mint,0,TAU,3);
          }
        } else for(const s of [-1,1])cross(c,s*35,-14+sin(.22*t)*23,8,mint);
      } else if(t<54 && !front) {
        const r=40+pulse(t,34,50,8)*12;
        reticle(c,tx,ty,r,mint);
        for(let i=0;i<5;i++) box(c,-19-i*7,-29+i*9,25,4,i%2?red:gold);
      }
      if(front&&t>=38&&t<51)flare(c,41,-1,23*pulse(t,38,51,5),gold,.16);
    } else if(id==='scarlett7') {
      if(!front&&t<52) {
        const r=42+20*sin(t*.065);
        arc(c,0,0,r,r,gold,t*.13,TAU,3);
        for(let i=0;i<12;i++) {
          const a=i*PI/6+t*.08;
          diamond(c,r*cos(a),r*sin(a),i%2?3:6,i%2?gold:cyan);
          if(i%2===0)line(c,r*cos(a),r*sin(a),r*cos(a+2.094),r*sin(a+2.094),gold);
        }
      }
      if(front&&t>=5&&t<47) {
        const q=clamp((t-40)/6);
        flare(c,8+32*q,-54+79*q,14+5*sin(.3*t),gold,t*.12,10);
      }
      if(!front&&t>=8&&t<36) {
        arc(c,tx,ty-112,68,16,gold,0,TAU,3);
        arc(c,tx,ty-112,59,12,cyan,t*.25,4,3);
      }
    } else if(id==='x') {
      if(!front&&t<43) {
        for(let i=0;i<3;i++) {
          const age=t-(10+i*8);
          if(age<0||age>18) continue;
          c.save(); c.globalAlpha*=1-age/19;
          fracture(c,tx*.56,ty,[.58,-.67,.04][i],115,9,i%2?rose:cyan);
          c.restore();
        }
      }
      if(t>=31&&t<55) {
        const q=pulse(t,31,55,9);
        if(front) {
          for(const s of [-1,1]) {
            const y=s*43*(1-q);
            line(c,-27,y,88,-y,s>0?rose:cyan,3);
          }
          flare(c,39,0,21*q,white,t*.08);
        } else {
          for(let i=0;i<14;i++) {
            const y=(i-7)*8,x=-((i*31+t*4)%92);
            box(c,x,y,20+i*2,3,i%2?rose:indigo);
          }
        }
      }
    }
    c.restore();
  }

  function phantomDive(c,p){
    const t=p.age,k=t-p.land,drop=clamp(t/p.land),sink=clamp((p.leave-t)/13);
    const height=(1-drop*drop)*min(p.y-73,220);
    c.save();c.translate(round(p.x),round(p.y));c.scale(p.face,1);
    c.globalAlpha*=sink;
    // The falling silhouette crosses the deck. Clip the buried tip only
    // at the actual surface where the knee lands.
    c.save();
    c.beginPath();c.rect(-134,-350,270,352);c.clip();
    c.translate(0,-round(height));
    if(k<0&&!reduced)for(let i=0;i<5;i++)shard(c,i*9-19,-22+4*i,-4,-32-(t*6+13*i)%49,2,blue);
    if(k>-6&&k<2){
      const a=(k+5)*PI/7-1.5;
      arc(c,8,-53,86,86,indigo,a-1.2,1.2,5);
      arc(c,8,-53,87,87,ice,a-.9,.9,2);
    }
    c.globalAlpha*=clamp((t+1)/4)*(k<6?1:.88);
    window.drawFighter?.(c,'x','idle',t,t/p.leave,{id:'x',variant:'xKneel',
      phantom:true,face:p.face,action:{time:t}});
    c.restore();
    if(k<0){
      arc(c,30,-2,33,7,cyan,.14*t,TAU,2);
      for(let i=-2;i<=2;i++)shard(c,30+i*10,-9,0,-18-10*cos(t*.33+i),2,ice);
    }else{
      const r=ease(k/18);
      oval(c,1,0,31,3,'#160e4166');
      arc(c,30,-1,17,3,cyan,0,TAU);
      star(c,30,0,11,6,ice);
      if(k<19){
        for(const sign of [-1,1]){
          shard(c,30,-4,sign*(20+76*r),-7,7*(1-r),blue);
          for(let i=0;i<4;i++)
            shard(c,30+sign*11*i,-6,sign*(12+i*8)*r,(14*i-80)*r,6*(1-r),i%2?ice:cyan);
        }
        c.globalAlpha*=1-k/19;
        arc(c,30,-2,18+64*r,8+r*6,ice,0,TAU,2);
        if(p.hit)star(c,44,-39,13,24,white);
      }else if(!reduced)for(let i=0;i<9;i++){
        const u=(k*2+i*11)%59;
        box(c,(i*17)%54-24,-u,2,2,i%3?cyan:white);
      }
    }
    c.restore();
  }

  function dieFace(c,n,col){
    box(c,-11,-10,23,24,ink);box(c,-10,-11,21,23,ink);
    box(c,-9,-9,19,21,col);box(c,-9,-9,19,18,white);
    box(c,-8,9,17,1,ice);
    for(const s of [-1,1]){
      if(n>1)box(c,s*5-1,s*5-1,3,3,ink);
      if(n>=4)box(c,s*5-1,-s*5-1,3,3,ink);
      if(n===6)box(c,s*5-1,-1,3,3,ink);
    }
    if(n%2)box(c,-2,-2,5,5,crimson);
  }

  // This is a visual assist only. The flask can cross platforms or
  // opponents and its last sample follows Zoe's chest on the drain tick.
  function drainBottle(c,p,t){
    const dx=(p.catchX-p.guestX)*p.guestFace,dy=p.catchY-p.guestY;
    if(t>=30){
      const u=clamp((t-30)/14);
      c.save();c.translate(round(dx),round(dy));c.globalAlpha*=1-u;
      glow(c,0,0,38,36,mint);
      arc(c,0,0,9+32*u,9+32*u,aqua,0,TAU,2);
      for(let i=0;i<8;i++){
        const a=TAU*i/8;
        cross(c,cos(a)*38*u,sin(a)*38*u,3,i%2?white:mint);
      }
      c.restore();return;
    }
    const [x,y]=window.xDieHand(min(20,t),true);
    const u=clamp((t-20)/10);
    const point=v=>[x+(dx-x)*v,y+(dy-y)*v-4*v*(1-v)*min(76,abs(dx)*.22+11)];
    const [uX,uY]=point(u);
    if(u>0&&!reduced)for(let i=1;i<=5;i++){
      const [sx,sy]=point(max(0,u-.028*i));
      const [ex,ey]=point(max(0,u-.028*(i-1)));
      line(c,sx,sy,ex,ey,i>2?aqua:white,6-i);
    }
    c.save();c.translate(round(uX),round(uY));c.rotate(-PI/2+u*TAU);
    const size=.75+.48*ease((t-16)/4);
    c.scale(size,size);
    glow(c,0,0,21,19,mint);
    greenBottle(c,0,0,0);
    box(c,-9,-4,10,9,'#10b784');
    box(c,-9,-4,9,4,'#80fa6e');
    box(c,-5,-3,2,7,white);box(c,-8,-1,8,2,white);
    line(c,-10,-4,-1,-4,ice);
    star(c,11,-1,4,3,white);
    c.restore();
  }

  function stormSword(c,t,front){
    const a=window.xStormAngle(t);
    const power=clamp(min((t-29)/6,(80-t)/10));
    c.save();c.globalAlpha*=power;
    if(front){
      // The visible edge crosses the target at 36, 44, 52, 60 and 68.
      const beat=clamp(1-abs((t-32)%8-4)/3);
      if(beat&&t<=70){
        c.globalAlpha*=beat;
        const dx=88*cos(a),dy=88*sin(a);
        shard(c,dx*.16,dy*.16,dx*.87,dy*.87,7,blue);
        shard(c,dx*.16,dy*.16,dx*.87,dy*.87,3,ice);
        star(c,dx,dy,8,16,white);
      }
    }else{
      for(let i=0;i<2;i++){
        const tail=a+i*PI;
        arc(c,0,0,88,88,indigo,tail-2.72,2.72,5);
        arc(c,0,0,88,88,i?blue:ice,tail-1.6,1.6,2);
        if(!reduced)for(let j=0;j<5;j++){
          const angle=tail-j*.31,r=90+7*sin(angle*4);
          diamond(c,cos(angle)*r,sin(angle)*r,3-j*.45,i?blue:gold);
        }
      }
    }
    c.restore();
  }

  function gamblersRift(c,p,front){
    const t=p.age-1,storm=p.die>3,col=storm?gold:aqua;
    if(t<0||t>=(storm?84:47))return;
    // Dice, scabbard and vial use a common guest coordinate frame. The
    // storm's whirlwind then carries X's grip to the world-space core.
    const side=p.guestFace*p.face;
    const entry=reduced?0:30*(1-ease(t/6));
    const x=(p.guestX-p.x)*p.face-side*entry,y=p.guestY-p.y;
    if(storm&&t>=30){
      c.save();c.scale(side,1);stormSword(c,t,front);c.restore();
    }
    const spin=storm&&t>=24;
    if(front===spin){
      const dash=spin?ease((t-24)/8):0;
      const dir=spin&&t>=32&&t<69&&cos(window.xStormAngle(t))<0?-1:1;
      c.save();
      c.translate(round(x*(1-dash)),round(y+(55-y)*dash));
      c.scale(dir*side,1);
      c.globalAlpha*=clamp((t+1)/5)*clamp(((storm?84:47)-t)/10)*(spin?.91:1);
      if(!spin)arc(c,0,-2,31,5,ice,0,TAU,2);
      if((t<8||dash>0&&dash<1)&&!reduced)
        for(let i=0;i<5;i++)shard(c,-13,-i*12,-30-i*3,-1,3,cyan);
      window.drawFighter?.(c,'x','idle',t,clamp(t/84),{
        variant:spin?'xStorm':storm?'xDie':'xVial',face:p.guestFace*dir,action:{time:t}});
      c.restore();
    }
    if(front){
      c.save();c.translate(round(x),round(y));c.scale(side,1);
      if(!storm&&t>=16&&t<=44)drainBottle(c,p,t);
      if(t<46){
        const [hx,hy]=window.xDieHand(min(15,t),!storm);
        const lift=sin(PI*clamp((t-5)/10)),up=ease((t-15)/6);
        c.translate(round(hx+lift*17-34*up),round(hy-13-lift*min(67,max(0,p.guestY-152))-52*up));
        const size=t<5?.56:t<15?.66+.38*lift:1+.16*sin(PI*clamp((t-15)/5));
        c.scale(size,size);
        c.globalAlpha*=clamp((46-t)/8);
        if(!reduced&&t>=5&&t<15)c.rotate((t-5)*TAU/10);
        if(t>=15){
          glow(c,0,0,25,25,col);
          for(let j=0;j<8;j++)shard(c,cos(j*PI/4)*15,sin(j*PI/4)*15,cos(j*PI/4)*6,sin(j*PI/4)*6,2,col);
        }
        dieFace(c,t>=15?p.die:1+Math.floor(t/3)%6,t>=15?col:blue);
      }
      c.restore();
    }
  }

  function phiMissile(c,p){
    const t=p.age-p.delay;
    if(t< -12)return;
    c.save();
    // The spiral expands by phi each quarter turn. Its outer tangent
    // unwinds into the missile trail at launch.
    if(t<0){
      c.translate(round(p.x),round(p.y));
      c.globalAlpha*=clamp((t+13)/6);
      const a=reduced?0:t*.14;
      let x=0,y=0;
      for(let i=0;i<=36;i++){
        const angle=i*PI/12,r=18*Math.pow(1.618034,(i-36)/6);
        const u=r*cos(angle+a),v=r*sin(angle+a);
        line(c,x,y,u,v,i>28?white:gold,2);x=u;y=v;
      }
      diamond(c,0,0,5,flame,white);
      c.restore();return;
    }
    const path=p.history;
    if(path&&!reduced){
      for(let i=max(0,path.length-9);i<path.length;i++){
        const point=path[i],end=path[i+1]||p;
        const strength=1-(path.length-i)/10;
        c.globalAlpha=strength;
        line(c,point.x,point.y,end.x,end.y,flame,1+round(4*strength));
        if(strength>.35)line(c,point.x,point.y,end.x,end.y,gold,2);
      }
    }
    c.globalAlpha=1;
    c.translate(round(p.x),round(p.y));c.rotate(Math.atan2(p.vy,p.vx));
    glow(c,-2,0,16,12,gold);
    shard(c,-7,0,-16,0,5,flame);
    shard(c,-8,0,reduced?-9:-10-4*sin(t),0,3,white);
    shard(c,-6,0,18,0,9,ink);
    shard(c,-6,0,17,0,6,gold);
    shard(c,-3,-1,12,0,2,white);
    for(const s of [-1,1])shard(c,-4,2*s,-5,5*s,3,flame);
    diamond(c,-3,0,3,ink,white);
    c.restore();
  }

  // Both wells use the projectile centre and radius. The bright rim marks the
  // actual damage boundary. The much smaller dark pupil is visual only.
  function eventHorizon(c,p,front) {
    const small=p.effect==='gravityWell', age=p.age, t=reduced?0:age;
    const prime=small?0:12, close=small?24:102, life=small?30:114;
    const active=age>=prime&&age<close;
    const opening=ease((age+1)/(small?5:12)), fade=clamp((life-age)/(life-close));
    const beat=active&&!reduced?1-(age-prime)%6/6:0;
    const r=max(1,round((small?17:35)*opening*fade+2*beat));
    const slope=-.22+.045*sin(t*.06);
    const col=colors.zoe, edge=small?cyan:col;
    c.save();
    c.globalAlpha*=fade;
    if(!front){
      const reach=p.r, spin=t*.008;
      // Broken, slowly rotating segments cue the area before the first pulse.
      c.save();c.globalAlpha*=active?.83:.45;
      for(let i=0;i<20;i++){
        const a=spin+i*TAU/20;
        arc(c,0,0,reach,reach,ink,a,.18,3);
        arc(c,0,0,reach,reach,i%5?edge:white,a,.18);
        if(!(i%5))diamond(c,reach*cos(a),reach*sin(a),3,violet,white);
      }
      c.restore();
      glow(c,0,0,r*2.9,r*2.8,violet);
      // The flecks accelerate on curved orbits into the core. A hit stop
      // holds every speck in place, and a replay never consumes random state.
      const n=small?17:37;
      for(let j=0;j<n;j++){
        const s=((j*19+t)%(small?23:37))/(small?23:37), d=r+(reach-r)*(1-s*s);
        const theta=j*2.4+s*(1.2+s*2.1), x=d*cos(theta),y=d*sin(theta);
        const color=j%4?j%3?edge:ice:white;
        if(!reduced&&j%3){
          const a=theta-.055-.11*s;
          shard(c,x,y,(d+5*s)*cos(a)-x,(d+5*s)*sin(a)-y,j%2?1:2,color);
        }else if(j%4)box(c,x,y,2,2,color);
        else star(c,x,y,2,s>.6?4:2,color);
      }
      // Behind the pupil the disk bends up into a luminous photon ring.
      for(const side of [-1,1]){
        const a=side>0?0:PI;
        arc(c,0,0,r*1.29,r*1.26,violet,a,PI,5);
        arc(c,0,0,r*1.18,r*1.16,edge,a,PI,3);
        arc(c,0,0,r*1.16,r*1.13,white,a+.17,2.49);
        for(let j=0;j<4;j++)
          arc(c,0,0,r*(1.54+j*.21),r*(.24+j*.03),j%2?lilac:violet,a,PI,2,slope);
      }
      oval(c,0,0,r+3,r+3,ink);
      arc(c,0,0,r+1,r+1,violet,0,TAU,5);
      arc(c,0,0,r,r,edge,0,TAU,3);
      arc(c,0,0,r,r,white,t*.15,3.7);
      oval(c,0,0,r-1,r-1,'#060319');
      for(let j=0;j<4;j++)
        arc(c,0,0,r*.85,r*.85,'#392073',j*PI/2+t*.12,.64);
      if(!small&&active){
        const u=clamp((age-12)/90);
        arc(c,0,0,r+7,r+7,cyan,-PI/2,TAU*(1-u),2);
      }
      if(!active&&!reduced){
        star(c,0,0,round((1-opening+1-fade)*45),round((1-opening+1-fade)*17),white);
      }
    }else{
      // A slim foreground band crosses the fighter without hiding their pose.
      const w=round(r*2.26),h=round(r*.34);
      arc(c,0,0,w,h,violet,0,PI,5,slope);
      arc(c,0,0,w,h,edge,0,PI,3,slope);
      arc(c,0,0,w-1,h-1,white,0,PI,1,slope);
      for(let j=0;j<6;j++){
        const angle=(j*PI/6+t*.08)%PI, u=w*cos(angle),v=h*sin(angle)+slope*u;
        if(j%3===0)star(c,u,v,3,4,white);
        else box(c,u,v,2,2,ice);
      }
      for(const s of [-1,1])star(c,w*s,slope*w*s,4+5*beat,3+4*beat,white);
    }
    c.restore();
  }
  function orbitalBeam(c,p,front) {
    const t=p.age, r=p.r, lock=clamp(t/16), firing=t>=22;
    if(!front) {
      arc(c,0,40,r+14,9,'#ff3dd0',0,TAU,4);
      arc(c,0,40,r+21,13,white,t*.12,4,2);
      if(!firing) {
        const w=8+round((1-lock)*80);
        for(const s of [-1,1]) {
          box(c,w*s,-270,2,303,'#fb69ff');
          shard(c,w*s,28,0,-69,6,lilac);
        }
        return;
      }
      // The orbital column swells once per pulse, not once per render frame.
      const width=24+14*(1-((t-22)%6)/6);
      for(const [extra,tint] of [[10,'#7319e0'],[3,'#fa4cf9'],[-4,'#ffc1ff'],[-11,white]]) {
        const w=round(width+extra);
        box(c,-w,-274,2*w,318,tint);
      }
      for(let i=0;i<11;i++) {
        const y=((i*57+t*17)%264)-240;
        const s=i%2?1:-1;
        box(c,(width+13+3*(i%4))*s,y,3,47,i%3?lilac:white);
      }
    } else if(!firing) {
      const radius=88-43*lock;
      reticle(c,0,0,radius,'#ff64d6',1.54*(1-lock));
      arc(c,0,0,radius-5,radius-5,lilac,0,TAU,2);
      for(let j=0;j<12;j++) {
        const a=j*PI/6;
        const w=radius+6;
        line(c,w*cos(a),w*sin(a),(w+6)*cos(a),(w+6)*sin(a),white,2);
      }
      box(c,-42,29*sin(t*.28),84,2,white);
    } else {
      for(const s of [-1,1]) {
        const x=s*(38+4*cos(t*1.4));
        let prev=x;
        for(let j=0;j<20;j++) {
          const next=x+s*(9+9*sin(j*17+t*1.1+s));
          line(c,prev,-245+j*14,next,-231+j*14,j%3?white:lilac,3);
          prev=next;
        }
        flare(c,x,37,18,lilac,t*.14);
      }
      for(let j=0;j<2;j++) {
        const y=((t*11+j*90)%180)-235;
        arc(c,0,y,56,9,'#ff56df',0,PI,5);
        arc(c,0,y-2,56,9,white,0,PI,3);
      }
      arc(c,0,37,67,11,white,0,PI,4);
    }
  }
  function rocket(c,t) {
    for(let j=-3;j<=3;j++) {
      const len=76-abs(j)*13+9*sin(t+j);
      shard(c,-8,j*4,-len,j*3,12,ember);
      shard(c,-12,j*4,-len*.72,j*2,7,gold);
      shard(c,-16,j*4,-len*.46,j,4,white);
    }
    oval(c,-2,0,23,19,ink);
    oval(c,0,0,18,15,'#962746');
    oval(c,5,0,12,12,flame);
    oval(c,8,0,8,8,gold);
    for(let i=0;i<3;i++) {
      const x=-16+5*i;
      box(c,x,-14,3,28,i===1?white:mint);
    }
    star(c,10,0,14,10,white);
    arc(c,1,0,22,29,gold,-1.43,2.86,3);
  }
  function swordWave(c,t,split) {
    const color=split?rose:cyan, sign=split?1:-1;
    if(split) {
      for(let i=-7;i<=7;i++) {
        const x=-23+11*cos(i*2+t*.44);
        box(c,x-25,i*6,35,4,i%2?rose:indigo);
      }
      fracture(c,0,0,.81,65,11,rose);
      fracture(c,0,0,-.81,65,11,cyan);
    } else {
      shard(c,10,0,-98,-4,20,indigo);
      shard(c,5,0,-80,-6,12,cyan);
      for(let j=-3;j<=3;j++) {
        box(c,-62+13*cos(t+j),j*8,49,2,j%2?cyan:white);
      }
    }
    for(const s of [sign,-sign]) {
      const side=s===sign?-9:3;
      arc(c,side-31,0,45,split?57:43,s===sign?indigo:color,-1.64,3.28,9);
      arc(c,side-29,0,45,split?57:43,s===sign?cyan:white,-1.59,3.18,3);
    }
    flare(c,12,0,19,color,t*.07);
  }
  function impact(c,e,k) {
    // The contact point is fixed even when the fighter is launched.
    const {id,color}=e, u=ease(k), r=14+66*u;
    c.scale(e.face,1);
    if(id==='sample'||id==='scarlett7'||id==='zoe'||id==='nikolaos') {
      plume(c,0,floor-e.y,k,id==='nikolaos'?flame:color,96);
    }
    if(id==='leo'||id==='seer') {
      plume(c,0,floor-e.y,k,color,88);
    } else if(id==='tony') {
      for(let i=0;i<6;i++)bolt(c,0,0,r*cos(i*PI/3),r*sin(i*PI/3),e.age+i,crimson);
    } else if(id==='leoni') {
      fracture(c,0,0,-.7,r*1.3,7*(1-k),cyan);
      fracture(c,0,0,.33,r*.88,4*(1-k),indigo);
    } else if(id==='lily') {
      for(const s of [-1,1])coral(c,27*s,floor-e.y,r,s);
    } else if(id==='yang') {
      for(const s of [-1,1])fracture(c,0,0,s*.61,1.4*r,round(10*(1-k)),s>0?crimson:color);
    } else if(id==='nikolaos') {
      for(let i=0;i<10;i++) {
        const a=i*TAU/10, x=r*.69*cos(a),y=r*.58*sin(a)-k*35;
        const radius=round((1-k)*(16+i%4*4));
        oval(c,x,y,radius+3,radius+3,ink);
        oval(c,x,y,radius,radius,'#fa3823');
        oval(c,x,y,round(radius*.7),round(radius*.7),gold);
      }
    } else if(id==='x') {
      for(let i=0;i<14;i++) {
        const a=i*2.4,r0=r*(.84+i%4*.14);
        const x=r0*cos(a),y=r0*sin(a);
        shard(c,x,y,-25*sin(a),21*cos(a),9,i%2?rose:blue);
        shard(c,x,y,-19*sin(a),17*cos(a),5,ink);
      }
    } else if(id==='lee'||id==='jessie'||id==='pan') {
      for(let j=0;j<3;j++) {
        const x=r*(.3-j*.18), ry=r*(.96-.18*j);
        arc(c,x,0,ry*.44,ry,j===1?white:color,-1.86,3.72,4);
      }
    } else if(id==='scarlett7'||id==='river') {
      for(let i=0;i<10;i++) {
        const a=i*PI/5+k;
        diamond(c,r*cos(a),r*sin(a),5,gold);
      }
    }
    if(k<.7) {
      const base=(1-k/.7);
      for(let j=0;j<11;j++) {
        const a=TAU*j/11+.26, length=(24+j*13%57)*base;
        shard(c,cos(a)*12,sin(a)*12,cos(a)*length,sin(a)*length,6,j%3?color:white);
      }
    }
  }

  const railColor=[null,cyan,'#b098ff',gold];
  function railArrow(c,p) {
    const tier=p.tier||1,col=railColor[tier],len=min(64,p.age*abs(p.vx));
    const edge=tier===3?ember:tier===2?violet:indigo;
    glow(c,-8,0,27,6,col);
    if(!reduced&&len>0)shard(c,-11,0,-len,0,3,edge);
    line(c,-19,0,5,0,ink,5);
    line(c,-19,0,5,0,col,3);
    line(c,-19,0,5,0,white);
    for(const s of [-1,1]){
      shard(c,-16,0,-7,s*3,3,col);
      line(c,-1,s*4,7,0,edge,3);
      line(c,-1,s*4,7,0,col,2);
      line(c,0,s*2,7,0,white);
    }
    if(!reduced&&len>24)star(c,-22-(p.age*6+9)%round(len*.58),0,4,2,col);
  }

  function railBurst(c,e,k) {
    const col=e.color,h=(e.tier-1)*5+8,u=ease(k),v=1-k;
    c.scale(e.face,1);
    const r=5+9*u;
    arc(c,0,0,r,h+14*u,col,0,TAU,3);
    arc(c,0,0,r-2,h+14*u,white);
    for(const s of [-1,1]){
      const y=s*(h+8*u);
      shard(c,3,y,-v*29,s*8*v,4*v,col);
      line(c,2,y,2-23*v,y+s*6*v,white);
    }
  }

  function elementHit(c,e,k){
    const u=ease(k),v=1-k,col=e.color;
    c.scale(e.face,1);
    const r=9+u*(reduced?16:32);
    glow(c,0,0,r,r,col);
    for(let i=0;i<3;i++){
      const a=TAU*i/3+u*.8;
      arc(c,0,0,r,r,col,a,1.53,3);
      arc(c,0,0,r-1,r-1,white,a,1.23);
      const x=r*cos(a),y=r*sin(a);
      diamond(c,x,y,round(3+2*v),ink,col);
      if(e.dazed)bolt(c,x*.26,y*.26,x,y,e.age+i*4,gold);
    }
    if(k<.4)flare(c,0,0,24*(1-2.5*k),col,.2,6);
  }

  function arrow(c,p,pal,t) {
    const {color,dim,light}=pal;
    const charge=clamp(p.charge||0), w=4+round(charge*4);
    glow(c,-10,0,25+12*charge,9+charge*7,color);
    const length=25+charge*23;
    for(const side of [-1,1]) {
      line(c,-15,0,-23,side*4,color,2);
      shard(c,-2,side*w,8,-side*w,2,light);
      if(charge>.3) {
        const y=side*(5+2*sin(t*.48));
        shard(c,-8,y,-length+10,y*.5,2,color);
        line(c,-13,y,-3,0,white);
      }
    }
    line(c,-length,0,4,0,dim,3);
    line(c,-length,0,5,0,light);
    shard(c,-2,0,9,0,w,color);
    shard(c,0,0,8,0,3,white);
    if(charge>.94) {
      arc(c,-4,0,6,14,light,-1.18,2.36);
      star(c,2,0,6,8,white);
    }
  }
  function bullet(c,p,pal,t,id) {
    const {color,dim,light}=pal, r=p.r;
    if(p.effect==='broadside'){
      // Each pellet keeps its actual slope, including after a parry.
      const w=min(26,max(0,(p.age-2)*12));
      const h=w*(p.vy||0)/max(1,abs(p.vx));
      if(w){
        shard(c,1,0,-w,-h,3,flame);
        shard(c,1,0,-w*.85,-h*.85,2,gold);
        line(c,-w*.44,-h*.44,2,0,white);
      }
      box(c,-1,-1,3,3,w?white:gold);
      return;
    }
    if(p.effect==='scatter'||p.effect==='pistol') {
      const fan=p.effect==='scatter',length=fan?min(42,8+p.age*7):37;
      const slope=p.aim?0:(p.vy||0)/max(1,abs(p.vx)),col=fan?rose:cyan;
      shard(c,0,0,-length,-length*slope,fan?4:6,indigo);
      shard(c,0,0,-length*.85,-length*slope*.85,fan?3:4,col);
      line(c,-7,-7*slope,4,4*slope,white,2);
      diamond(c,0,0,fan?3:5,col);
      if(!fan)arc(c,0,0,7,10,rose,-1.19,2.38,2);
      return;
    }
    const lavender=id==='sample', heavy=p.kind==='shell';
    glow(c,-7,0,heavy?25:19,r+5,color);
    if(heavy) {
      for(let i=-2;i<=2;i++) {
        const len=25-abs(i)*5+4*sin(t+i);
        box(c,-len,i*2,len,2,abs(i)>1?(lavender?dim:red):(lavender?color:gold));
      }
      oval(c,0,0,r+2,r,shadow);
      oval(c,1,0,r,r-1,color);
      oval(c,3,-1,r-3,r-3,lavender?light:gold);
      box(c,2,-3,5,3,white);
      box(c,-5,2-r,2,2*r-3,lavender?light:gold);
      if(!lavender) arc(c,-7,0,3,r+1,color);
    } else {
      box(c,-29,0,22,1,color);
      box(c,-17,-1,14,3,dim);
      box(c,-9,-2,12,5,color);
      box(c,-5,-1,10,3,white);
      star(c,1,0,6,r,white);
    }
    if(lavender) {
      for(const sign of [-1,1]) {
        const y=sign*(3+2*sin(t*.42));
        box(c,-18,y,9,1,color);
        line(c,-9,y,-5,0,light);
      }
      diamond(c,1,0,r,light);
    }
  }
  function starShot(c,p,pal,t,id) {
    const {color}=pal, r=p.r, a=t*.19;
    const scar=id==='scarlett7';
    glow(c,0,0,r*2,r*2,color);
    if(p.effect==='orbit'){
      shard(c,0,0,-29,-47,12,cyan);
      shard(c,0,0,-21,-35,6,gold);
      shard(c,0,0,-14,-24,3,white);
    } else for(let i=0;i<3;i++) {
      const y=sin(a+i*TAU/3)*r*.7;
      shard(c,-3,y,-18+4*cos(a+i),-y*.6,2,i===1&&scar?gold:color);
    }
    if(scar) {
      for(let i=0;i<6;i++) {
        const u=cos(a+i*PI/3), v=sin(a+i*PI/3);
        shard(c,0,0,u*r*1.4,v*r*1.4,4,i%2?gold:cyan);
      }
      diamond(c,0,0,round(r*.83),gold);
      star(c,0,0,r+1,r+2,white);
    } else {
      oval(c,0,0,r,r,'#351454');
      arc(c,0,0,r,r,color,0,TAU,2);
      arc(c,0,0,r*1.4,r*.54,white,a,4.3,1,.25);
      diamond(c,0,0,round(r*.64),color);
    }
  }
  function gravity(c,p,pal,t,front) {
    const {color,dim,light}=pal, hole=p.kind==='singularity';
    const r=p.r, a=t*.11, size=r*(.96+.04*sin(t*.4));

    if(!hole||!front) {
      glow(c,0,0,r*1.48,r*1.48,color);
      oval(c,0,0,size,size,dim);
      oval(c,0,0,size-3,size-3,'#240e56');
      oval(c,0,0,size*.64,size*.64,'#0d082a');
      for(let i=0;i<4;i++) {
        const k=i*PI/2+a;
        arc(c,0,0,size+1,size+1,color,k,1.15,2);
        arc(c,0,0,size*.7,size*.7,color,-k,.87,3);
        arc(c,0,0,size*.81,size*.81,white,k,.48,1);
      }
      if(!hole) star(c,0,0,10,10,white);
    }
    if(!front) return;
    const tilt=.27*sin(t*.06);
    arc(c,0,0,r*1.32,r*.29,color,0,PI,2,tilt);
    arc(c,0,0,r*1.26,r*.25,white,0,2.56,1,tilt);
    for(let i=0;i<(hole?15:6);i++) {
      const rad=r*(1.32-((i*7+t)%23)*.036), ang=i*2.4-a;
      const x=cos(ang)*rad,y=sin(ang)*rad;
      if(i%3===0) star(c,x,y,3,4,white);
      else box(c,x,y,2,2,color);
    }
  }
  function sulphur(c,p) {
    const {age,r}=p,t=reduced?0:age;
    const delay=p.item?.start,arming=age<delay;
    glow(c,0,-3,r+8,13,gold);
    oval(c,0,0,r,6,ink);
    arc(c,0,0,r,6,ember,0,TAU,2);
    arc(c,0,0,r-3,4,gold,t*.06,4.8,2);
    if(arming){
      // The bar empties at the first live tick. Use the actual arming
      // delay so the warning also pauses with hitstop and follows a deck.
      const left=1-age/delay,tint=left>.33?gold:crimson;
      for(const s of [-1,1]){
        const x=s*(r+(reduced?0:round(13*left)));
        for(const d of [-1,1]){
          line(c,x,-6,x+s*6,-6+d*6,ink,6);
          line(c,x,-6,x+s*6,-6+d*6,tint,4);
          line(c,x,-6,x+s*6,-6+d*6,white);
        }
      }
      box(c,-16,8,32,6,ink);
      for(let j=0;j<6;j++)box(c,-14+5*j,9,4,4,j*delay<6*(delay-age)?tint:'#572538');
    }else for(let j=0;j<6;j++){
      const a=t*.04+j*PI/3;
      diamond(c,r*cos(a),6*sin(a),2,gold);
      const rise=(j*11+t)%32;
      shard(c,(r-2)*cos(j*2.4)+2*sin(a),-rise*.54,1,-4,2-rise/17,j%2?flame:gold);
    }
    diamond(c,0,-8,9,ink);
    diamond(c,0,-8,7,arming?white:gold,arming?ember:ink);
    box(c,-1,-12,3,5,white);box(c,-1,-6,3,2,white);
  }
  function tidalArrow(c,t,giant,charge) {
    const r=giant?18:7,len=giant?80:28+16*charge,col=colors.lily;
    glow(c,0,0,2*r,r,col);
    shard(c,0,0,-len,0,r*.7,'#117faa');
    line(c,-len,0,6,0,col,giant?5:3);
    line(c,-len,0,6,0,white);
    for(const s of [-1,1]){
      line(c,7,0,7-r,s*r*.78,col,giant?5:3);
      line(c,7,0,7-r,s*r*.78,white);
      for(let i=0;i<3;i++) {
        const x=-len*.55-i*6;
        line(c,x,0,x-6,r*.55*s,i%2?'#ff9d99':col,2);
        arc(c,x-8,r*s+2*sin(t*.24+i),i+1,i+1,ice);
      }
    }
    diamond(c,-r*.45,0,giant?7:4,'#ff8578');
  }
  function discharge(c,p,t) {
    const r=p.r;
    glow(c,0,0,2*r,r*1.6,crimson);
    for(const s of [-1,1])bolt(c,0,0,-r*2.7,s*.7*r,t+s,crimson);
    oval(c,0,0,r,r,'#71134a');
    arc(c,0,0,r,r,colors.tony,t*.2,5.7,3);
    cross(c,0,0,round(r*.79),crimson);
  }

  // Use the same pixel art at the hand, release point and in flight.
  function stamp(c,x,y,rows,palette) {
    for(let j=0;j<rows.length;j++){
      const row=rows[j];
      for(let i=0;i<row.length;) {
        const start=i,token=row[i++];
        while(row[i]===token)i++;
        if(token!=='.')box(c,x+start,y+j,i-start,1,palette[token]);
      }
    }
  }
  const glaze={k:'#2c1122',s:'#671f22',r:'#a83618',a:'#dd5618',o:'#ff8b23',
    h:'#ffbd42',g:'#ffe788',w:white,b:'#eecda6'};
  const roast=[
    '.................kkk...........',
    '................kwwwkkk........',
    '................kbwwwwwk.......',
    '.................kbwwbbk.......',
    '..............kkkkbwkkk........',
    '............kkhhhakbk....kkk...',
    '.......kkkkkkhggohak....kwwwkk.',
    '.....kkghhhhkkhooak.....kbwwwk.',
    '....kghgghhhookkakk...kkkbwwbk.',
    '...kggwwghhoooaakkkkkkhhokbkk..',
    '..khgwgghhoooooaakkhhgghoakk...',
    '.khghhhoooohoooaakkhgwghooak...',
    '.khhhooooaoooaaarkohgghooaak...',
    'khooooahhoooaarrskohhoooaark...',
    'koooaashhhaaaarrskhoooaaarrk...',
    'koaarkoghhhaaarrskooaaarrsk....',
    'karaaskohhhoraaarsaaarrssk.....',
    'kararskohhoooarrrsrrrsskk......',
    '.kraarrkooaaarrsssssksk........',
    '.ksrrrsskkrrsssssrrssk.........',
    '..kssrrrsskkkssrrsssk..........',
    '...kksssssssssssskkk...........',
    '.....kkkkkkkkkkkk..............'
  ];
  const spotted={k:ink,n:'#0b1936',b:'#17365b',c:'#29618d',l:'#58c8d8',
    h:'#a0fff5',g:'#ffb539',y:'#ffe07a',w:white,r:'#7c2449',p:'#ff6a83'};
  const newt=[
    '......kkkkkkkk......',
    '....kkhhhllylckkk...',
    '..kkcllygbbbclllckk.',
    '.kclccggbnnnbcgybck.',
    '.klcbnbnkkkkbbybnnkk',
    'khcbnnbkwwkkbnnbnnbk',
    'kcgybbnkwwkkbnnnnnbk',
    'kbgbbnnkkkkbnnbbbbck',
    'kbnbbnnnbbnnnbcllhhk',
    'kbnnbbppbbblhhkkkkk.',
    '.kbnnnnbclhkkkrrpk..',
    '.kcbnbbckkkrrrpppk..',
    '..kccbbblckpppppk...',
    '...kccccllhkkkkkck..',
    '....kkcbcllllhhhk...',
    '......kkkkkkkkkk....'
  ];
  function salamander(c,t) {
    const wave=sin(t*.39),kick=round(wave*2);
    // The tail tapers away from the hips and bends progressively more
    // towards its tip. Each foot has an independent paddling stroke.
    const tail=i=>2+i*.47*sin(t*.39-i*.17);
    for(const [w,col] of [[5,ink],[4,spotted.b],[2,spotted.c]]) {
      for(let i=17;i>=0;i--){
        const r=max(0,round(w*(1-i/20)));
        box(c,-7-i,tail(i)-r,2,r*2+1,col);
      }
    }
    for(let i=8;i<17;i++)box(c,-7-i,tail(i)-round(3*(1-i/20)),2,1,spotted.l);
    for(const i of [10,14])box(c,-7-i,tail(i),2,2,gold);
    oval(c,-5,1,10,6,ink);oval(c,-5,1,9,5,spotted.b);
    arc(c,-5,1,9,5,spotted.l,PI,3.15);
    arc(c,-5,1,9,5,spotted.c,0,PI);
    for(let i=0;i<4;i++)box(c,-13+i*3,-1+i%2*3,2,2,i%2?gold:spotted.g);
    for(const s of [-1,1]){
      const x=-5+s*5,y=s>0?6:4,u=x+s*kick,v=y+4;
      line(c,x,y-2,u,v,ink,5);line(c,x,y-2,u,v,spotted.c,3);
      for(let j=-1;j<=1;j++)box(c,u+j*2-1,v,2,2-abs(j),spotted.h);
    }
    stamp(c,-3,-9+round(wave),newt,spotted);
  }
  const itemFrames=[];
  window.drawThrownItem=function(c,kind,x,y,age=0) {
    const frame=kind==='chicken'?0:1+(reduced?0:round(age)&15);
    if(!itemFrames[frame]){
      const layer=document.createElement('canvas');
      layer.width=44;layer.height=32;
      const b=layer.getContext('2d');
      b.translate(25,16);
      if(frame)salamander(b,frame-1);
      else stamp(b,-14,-12,roast,glaze);
      itemFrames[frame]=layer;
    }
    c.save();
    c.imageSmoothingEnabled=false;
    c.drawImage(itemFrames[frame],round(x)-25,round(y)-16);
    c.restore();
  };
  function tossed(c,p) {
    const fish=p.kind==='salamander',t=reduced?0:p.age;
    const tint=fish?blue:gold;
    glow(c,0,0,24,17,tint);
    for(const s of [-1,1]){
      const y=s*5;
      shard(c,-5,y,-30,3*s+2*sin(t*.3+s),4,fish?indigo:ember);
      shard(c,-5,y,-26,3*s+2*sin(t*.3+s),2,tint);
      const d=(t*2+12*s+34)%29;
      if(fish)arc(c,-19-d,s*(8+3*sin(t*.12)),2,2,ice);
      else diamond(c,-14-d,s*(8+2*sin(t*.24)),2,gold);
    }
    if(fish)c.rotate(Math.atan2(p.vy,abs(p.vx))*.55);
    else c.rotate(.35*sin(t*.31));
    window.drawThrownItem(c,p.kind,0,0,t);
  }
  // A single shot is only eight pixels across. Vary its core and trail
  // with the caster, leaving clear space between the three projectiles.
  function particle(c,p,id,t){
    const index=p.item?.index||0;
    const scar=id==='scarlett7',seer=id==='seer',doc=id==='tony';
    const col=scar?(index===1?gold:cyan):colors[id];
    const dark=seer?crimson:doc?rose:scar?indigo:violet;
    const tail=min(19,5+9*p.age),a=(reduced?0:t*.4)+index*2.1;
    glow(c,-2,0,11,8,col);
    shard(c,-2,0,-tail,0,5,dark);
    shard(c,-2,0,-tail+2,0,3,col);
    shard(c,-1,0,-tail*.7,0,1,white);
    if(!reduced)for(let j=0;j<3;j++){
      const x=-5-j*5;
      if(x>=-tail)box(c,x,round(4*cos(a-j)),2,2,j===1?white:col);
    }
    if(scar){
      diamond(c,0,0,6,ink,col);
      star(c,0,0,4,6,white);
    } else if(doc){
      oval(c,0,0,5,5,ink);oval(c,0,0,4,4,crimson);
      box(c,-3,-1,7,3,white);box(c,-1,-3,3,7,white);
    } else if(seer){
      oval(c,0,0,6,4,ink);oval(c,0,0,5,3,flame);
      oval(c,0,0,4,2,gold);box(c,0,-2,2,5,ink);box(c,-2,-2,2,2,white);
    } else {
      oval(c,0,0,5,5,ink);
      arc(c,0,0,4,4,col,0,TAU,2);
      arc(c,0,0,7,2,white,a,PI,1,-.37);
      diamond(c,0,0,2,col);
    }
  }
  // The projectile carries its original caster's glyph even after reflection.
  function cannonBall(c,p,id,t){
    const col=colors[id],a=reduced?0:t*.24,r=p.r,tail=min(53,10+11*p.age);
    if(id==='steve'){
      liquidShot(c,p);
      if(p.item.lane!==0)return; // only the centre stream carries the crest
      for(const s of [-1,1]){
        arc(c,-6,s*3,18,11,aqua,s>0?-.15:-1.5,1.65,3);
        arc(c,-6,s*3,17,10,white,s>0?-.15:-1.5,1.65);
        if(!reduced)for(let j=0;j<4;j++)
          box(c,-5-9*j,s*(13+3*sin(a-j)),2,2,j%2?white:blue);
      }
      return;
    }
    const edge=id==='tony'?crimson:id==='seer'?ember:id==='scarlett7'?indigo:violet;
    glow(c,-2,0,r*2,r*1.6,col);
    for(const s of [-1,1]){
      const y=s*(r-2);
      shard(c,0,y,-tail,-s*r*.6,5,edge);
      shard(c,0,y,-tail*.87,-s*r*.6,2,col);
      arc(c,0,0,r+1,r,col,a+s*PI/2,2.45,3);
      arc(c,0,0,r,r-1,white,a+s*PI/2,1.8);
    }
    if(id==='scarlett7'){
      for(let i=0;i<4;i++){
        const u=a+i*PI*.5;
        diamond(c,cos(u)*(r+2),sin(u)*(r+2),4,indigo,white);
      }
      star(c,0,0,r+9,r+5,gold);
    }else if(id==='tony'){
      const trace=[[-47,0],[-36,0],[-31,5],[-26,-10],[-21,4],[-18,0],[-9,0]];
      for(let i=1;i<trace.length;i++){
        line(c,...trace[i-1],...trace[i],crimson,3);
        line(c,...trace[i-1],...trace[i],white);
      }
    }else if(id==='seer'){
      for(let i=0;i<4;i++)
        shard(c,-r*.6,(i-1.5)*5,-17-8*sin(a+i),6*cos(a+i),4,i%2?gold:flame);
    }else{
      for(const s of [-1,1])arc(c,0,0,r+10,r/2,ice,a,PI*1.8,1,s*.64);
    }
    particle(c,p,id,t);
  }
  // The hand coordinates match Zoe's straight punch and rising gauntlet.
  function gloveWake(c,f,t,front){
    const upper=f.variant==='gravityUpper', second=f.route==='JJ'||f.route==='JJJ';
    const impact=upper?7:second?5:4, dt=t-impact;
    if(dt < -4||dt>8)return;
    const col=colors.zoe;
    const rad=upper?17:10, r=rad*ease((dt+5)/5);
    const hand=upper?clamp((dt+3)/6):clamp((dt+4)/4);
    const x=upper?24+19*sin(hand*2.8):16+(second?27:23)*hand;
    const y=upper?-21-65*hand*hand:second?-49:-47;
    c.save();c.translate(round(f.x),round(f.y));c.scale(f.face,1);
    c.globalAlpha*=clamp((8-dt)/6);
    if(!front){
      glow(c,x,y,r*1.7,r*1.7,col);
      if(!reduced&&upper){
        // The rotating body drags a wide horizontal ring before the fist rises.
        arc(c,0,-34,42,11,violet,t*.69,3.45,4,-.22);
        arc(c,0,-34,42,11,ice,t*.69+.38,2.65,2,-.22);
      }
      if(!upper)for(let j=-1;j<=1;j++)
        shard(c,x,y+j*4,-21,-j*2,3,j?col:white);
    }else{
      if(upper){
        const head=1.02-2.42*hand, span=1.7*ease(hand);
        for(let n=0;n<3;n++)
          arc(c,11,-54,34+n*4,35+n*4,[violet,col,white][n],head,span,[5,4,1][n]);
        if(!reduced)star(c,x,y,6,10,white);
      }
      for(const s of [-1,1])arc(c,x,y,r*.7,r,s>0?ice:col,PI*s/2+t*.22,2.48,2);
    }
    c.restore();
  }
  function diveWake(c,f,t,front){
    const dt=t-13;
    if(t>23)return;
    c.save();c.translate(round(f.x),round(f.y));c.scale(f.face,1);
    if(!front){
      const k=pulse(t,0,23,7);
      c.globalAlpha*=k;
      glow(c,0,-12,38,21,blue);
      for(let j=0;j<2;j++){
        const r=20+8*j+6*k;
        arc(c,-4,4+j*5,r,6,gold,t*.21+j*PI,4.6,2);
        arc(c,-4,4+j*5,r+2,6,cyan,t*.21+j*PI+.4,3.3);
      }
      if(!reduced&&t>=4)for(let i=0;i<7;i++){
        const v=((i*7+t-4)%17)/17;
        shard(c,-25+i*7,v*33,-2,9*(1-v),2,i%2?gold:blue);
      }
    }else if(dt>-7&&dt<8){
      const r=9+13*ease((dt+6)/7);
      c.globalAlpha*=clamp((8-dt)/6);
      arc(c,27,-29,r,6,cyan,t*.35,4.82,2,-.45);
      arc(c,27,-29,r-3,5,gold,-t*.35,4.5,2,-.45);
      if(dt>=0)flare(c,28,-28,r,gold,t*.18);
    }
    c.restore();
  }
  // Use simulation time so a hit pause freezes both the foot and its trail.
  // Project the extra reach from the wrist, in the same local coordinates
  // as collision. Foreshorten during windup and retract after contact.
  function orbitArc(c,f) {
    const a=f.action;
    if(!a?.def.arcReach)return;
    const h=a.def.hits.find(h=>a.time>=h.start-4 && a.time<h.start+h.frames+4);
    if(!h)return;
    const dt=a.time-h.start;
    const k=clamp((dt+4)/4)*clamp((h.frames+4-dt)/4);
    const color=f.id==='tony'?mint:colors[f.id];
    const end=26+(h.reach-26)*k;
    const phase=(dt+4)*.52,dy=4*sin(phase);
    c.save();
    c.translate(round(f.x),round(f.y)-(f.y<floor&&!f.platform&&!f.aim?30:42));
    c.scale(f.face,1);
    c.rotate(f.aim||0);
    c.globalAlpha*=k;
    line(c,22,1,end,0,color,3);
    line(c,22,1,end,0,white);
    arc(c,(end+20)/2,0,(end-20)/2,5,color,phase,3.8,1,.06);
    if(!reduced)glow(c,end,0,15,10,color);
    star(c,end,0,5,5,color);
    star(c,end,0,3,3,white);
    for(const sign of [-1,1]){
      const x=end+sign*4*cos(phase),y=sign*dy;
      box(c,x-1,y-1,3,3,color);
      box(c,x,y,1,1,white);
    }
    c.restore();
  }

  function goldenMark(c,f) {
    c.save();
    c.translate(round(f.x)+(f.x<45?32:f.x>595?-32:-32*f.face),round(f.y)-(f.beast?75:49));
    const a=(180-f.exposed)*.04;
    diamond(c,0,0,11,ink,ink);
    for(let i=0;i<5;i++){
      const u=a+i*TAU/5,v=u+2*TAU/5;
      line(c,7*cos(u),7*sin(u),7*cos(v),7*sin(v),gold);
    }
    star(c,0,0,2,2,white);
    durationBar(c,11,f.exposed/180,gold);
    c.restore();
  }

  function psycheMotion(c,f,front){
    if(front)orbitArc(c,f);
    const a=f.action,t=a?.time||0,v=f.variant,col=colors[f.id];
    if(a&&(v==='gravityUpper'||v==='gloveJab'))return gloveWake(c,f,t,front);
    if(a&&v==='diveCannon')return diveWake(c,f,t,front);
    const kick=v==='kickWave',charge=v==='charge'&&f.route==='K';
    if(!charge&&!(a&&(kick||v==='cannon'||v==='particle')))return;
    c.save();c.translate(round(f.x),round(f.y));c.scale(f.face,1);
    if(v==='particle'){
      if(front&&!reduced)for(const s of a.def.shots){
        const dt=s.start-t;
        if(dt>=0&&dt<5)diamond(c,34-dt*3,-42+s.lane,4-dt*.5,col);
      }
    }else{
      if(kick&&t>2&&t<12){
        const k=clamp((t-3)/5),q=pulse(t,2,12,4);
        const from=.87-1.95*ease(k),len=1.25*q;
        c.save();c.globalAlpha*=q;
        if(front){
          arc(c,14,-33,50,40,col,from,len,4);
          arc(c,14,-33,51,41,white,from,len*.81,2);
          star(c,14+50*cos(from),-33+40*sin(from),6,10,white);
        }else{
          arc(c,14,-33,45,34,col,from,len+.28,6);
          arc(c,14,-33,56,46,col,from+.36,len*.8,2);
        }
        c.restore();
      }
      const start=kick?12:10,dt=t-start,y=kick?-60:-42;
      const phase=reduced?0:(f.clock??t)*.21;
      const load=charge?f.charge:kick?pulse(t,8,14,3):pulse(t,0,13,5);
      if(load>0&&!front){
        const r=13+14*load;
        glow(c,16,y,r,r,col);
        for(let j=0;j<4;j++){
          const u=phase+j*PI*.5;
          arc(c,16,y,r,r,col,u,.84,2);
          diamond(c,16+r*cos(u),y+r*sin(u),3,col);
        }
      }
      if(!charge&&dt>=0&&dt<9){
        const k=dt/9,r=11+19*ease(k);
        c.globalAlpha*=1-k;
        arc(c,34,y,r*.38,r,front?white:col,front?-1.5:1.5,PI,front?2:4);
        if(front&&dt<4)star(c,35,y,19-dt*3,15-dt*3,white);
        if(!front&&!reduced)for(let j=0;j<7;j++){
          const angle=(j-3)*.38;
          shard(c,34+r*cos(angle),y+r*sin(angle),14*cos(angle),12*sin(angle),2,col);
        }
      }
    }
    c.restore();
  }
  function passShield(c,e,k){
    // The guard stays intact: a colored pinhole opens, the projectile
    // threads the barrier, then the two rims close behind it.
    c.scale(e.face,1);
    const x=e.edge,u=ease(k),r=6+7*sin(k*PI),y=0;
    glow(c,x,y,18,22,e.color);
    for(const s of [-1,1]){
      const edge=y+s*r;
      line(c,x,edge,x+6,edge+s*10,ink,4);
      line(c,x,edge,x+6,edge+s*10,blue,2);
      shard(c,x,edge,6,s*10,2,ice);
      diamond(c,x,edge,3,ink,cyan);
    }
    arc(c,x,y,5,r,ink,0,TAU,4);
    arc(c,x,y,5,r,e.color,0,TAU,2);
    const tip=1+25*u,tail=tip-x+12;
    shard(c,tip,y,-tail,0,5,e.color);
    shard(c,tip,y,-tail,0,2,white);
    arc(c,x,y,5,r,white,PI/2,PI);
    diamond(c,tip,y,4,ink,e.color);
    star(c,tip,y,5,4,white);
  }
  // Cool shadows, loaded middle tones and a narrow ridge of wet light.
  // Individual bristles run out of paint at slightly different distances.
  const pigment=[
    ['#17104e','#3136b5','#266aff','#00dafe','#30ffbd','#defbff'],
    ['#471340','#c61355','#fb3427','#ff872d','#ffe249','#fff4b2'],
    ['#340d51','#6823b7','#a347ed','#fd368a','#ff76bd','#fff0eb']
  ];
  function paintStroke(c,e,k){
    const hue=(e.paint+2)%3,inks=pigment[hue],accent=pigment[(hue+1)%3];
    const direction=hue===1?1:-1,wide=e.rulerMode||hue===2;
    const head=ease(k*3+.22),tail=.88*k*k;
    c.scale(e.face,1);
    const a=(wide ? .68:.46)*direction;
    const dx=cos(a),dy=sin(a),len=wide?82:69;
    const n=wide?19:14;
    // Lay down curved ribbons, then add skip marks, tiny ridges and the
    // beads thrown off by the advancing edge of the brush.
    for(let j=-n;j<=n;j++){
      const index=j+n;
      const bristle=sin(index*43.36);
      const edge=abs(j/n);
      const start=max(tail,.12*edge+.09*bristle);
      const end=head-.17*edge*edge+.12*sin(index*91.7);
      if(start>end||edge>.75&&bristle<-.73)continue;
      const stripe=j< -n*.55||j>n*.83?accent:inks;
      const depth=round(2.72+1.05*bristle-j/n*.7);
      const base=stripe[edge>.95?1:depth];
      const count=round((end-start)*len);
      for(let i=0;i<count;i++){
        const u=start+i/len;
        const thin=sin(u*PI),v=(u-.38)*len;
        const lift=(thin*8-3)*direction;
        const y=j*(.32+.37*thin)+lift;
        const tint=i===0||i===count-1?stripe[1]:
          (index%5===2&&i>4&&i<count*.68)||(i>count*.63&&i<count*.78&&j%4===1)?stripe[5]:base;
        box(c,v*dx-y*dy,v*dy+y*dx,2,2,tint);
      }
    }
    const amount=reduced?6:16;
    for(let j=0;j<amount;j++){
      const angle=j*2.4+a,h=ease(k+.06),r=(19+4*(j%8))*h;
      const x=r*cos(angle)+14*h,y=r*.73*sin(angle)+18*k*k;
      const shade=j%3?inks:accent,w=round((2+j%3)*(1-k*.7));
      shard(c,x,y,-cos(angle)*8*(1-k),-sin(angle)*8*(1-k),w+1,shade[2]);
      oval(c,x,y,w,w,shade[1]);oval(c,x,y-1,w*.77,w*.69,shade[3]);
      box(c,x,y-2,2,1,shade[5]);
    }
  }
  function rulerWarning(c,p) {
    const q=clamp(p.age/(p.delay||20)),w=29-11*q;
    const bottom=floor-2;
    c.save();c.translate(round(p.x),0);
    c.globalAlpha*=.65+.35*q;
    for(const s of [-1,1]){
      for(let y=95;y<bottom;y+=13){
        box(c,s*8-1,y,3,6,ink);
        box(c,s*8,y,1,5,s>0?gold:rose);
      }
      const y=93+(reduced?0:(p.age*3)%21);
      for(let i=0;i<2;i++){
        line(c,0,y+i*9,s*8,y+i*9-6,ink,5);
        line(c,0,y+i*9,s*8,y+i*9-6,i?rose:gold,3);
        line(c,0,y+i*9,s*8,y+i*9-6,white);
      }
    }
    glow(c,0,bottom,w*1.6,9,rose);
    arc(c,0,bottom,w,6,ink,0,TAU,5);
    arc(c,0,bottom,w,6,crimson,0,TAU,3);
    arc(c,0,bottom,w,6,gold,0,TAU,1);
    for(const s of [-1,1])diamond(c,s*w,bottom,4,ink,gold);
    c.restore();
  }
  function descendingRuler(c,p){
    if(!p.reflected&&p.age<(p.delay||0))return;
    const angle=Math.atan2(p.vy,p.vx);
    c.save();c.translate(round(p.x),round(p.y));
    c.rotate(angle-PI/2);
    glow(c,0,-34,16,50,p.reflected?cyan:rose);
    for(const s of [-1,1]){
      const col=s>0?gold:p.reflected?cyan:rose;
      shard(c,s*6,-1,s*6,-69,4,col);
      shard(c,s*6,-1,s*6,-48,1,white);
      if(!reduced)for(let j=0;j<3;j++){
        const y=(p.age*7+j*27)%81-88;
        box(c,s*(12+j*3),y,2,13-j*3,j===1?white:col);
      }
    }
    c.scale(1.5,1.5);
    window.drawSteelRuler?.(c,0,0,PI/2);
    c.restore();
  }
  function rulerImpact(c,e,k){
    const r=12+33*ease(k),h=24*(1-k);
    if(!e.blocked) {
      c.save();c.globalAlpha*=.67*(1-k);
      const y=-18*sin(k*PI),x=e.face*10*k;
      c.translate(round(x),round(y));c.scale(1.5,1.5);
      window.drawSteelRuler?.(c,0,0,PI/2+(reduced?0:e.face*.59*k));
      c.restore();
    }
    arc(c,0,0,r,r*.22,blue,0,TAU,3);
    arc(c,0,0,r,r*.22,white,0,TAU,1);
    for(let i=0;i<7;i++) {
      const a=PI+.26+i*.43;
      const x=cos(a),y=sin(a);
      shard(c,x*r*.44,y*r*.37,x*h,y*h,5*(1-k),i%2?gold:cyan);
      shard(c,x*r*.44,y*r*.37,x*h*.8,y*h*.8,2*(1-k),white);
    }
    if(!e.blocked&&k<.48)star(c,0,0,20-40*k,15-30*k,white);
  }
  function flyingBar(c,p){
    const t=reduced?0:p.age,angle=.13*sin(t*.46),a=23+5*cos(t*.43);
    glow(c,0,0,42,20,aqua);
    for(const s of [-1,1]){
      shard(c,-a,s*6,-37,2*s,4,'#186bb9');
      shard(c,-a,s*6,-30,2*s,2,aqua);
    }
    arc(c,-16,0,7,18,cyan,t*.43,3.1,2);
    window.drawBarbell(c,0,0,angle);
    star(c,a,-8,5,6,white);
  }
  const riverCar=window.createRiverCar?.({box,line,oval,shard,glow,star,reduced});
  function projectile(c,p,pal,front,t,id) {
    const {kind,r}=p;
    if(kind==='riverCar')return riverCar?.(c,p,front);
    if(!front&&p.reflected)returnPath(c,p);
    if(!front&&kind==='ruler'&&!p.reflected)rulerWarning(c,p);
    if(!front && kind!=='singularity' && kind!=='gravity' && kind!=='beacon' && kind!=='pyre') return;
    if(front&&p.reflected)reflected(c,p);
    if(kind==='ruler')return descendingRuler(c,p);
    if(kind==='phi')return phiMissile(c,p);
    if(p.effect==='phiOrb')return phiShot(c,p);
    if(jiahuiFX?.missile(c,p,t))return;
    c.save();
    c.translate(round(p.x),round(p.y));
    c.scale(p.face||1,1);
    // Face is already mirrored. The arrowhead and feathers follow the
    // instantaneous velocity, including on the descending part of the arc.
    if(kind==='arrow'||p.aim||p.effect==='diveCannon')c.rotate(Math.atan2(p.vy,abs(p.vx)));
    if(p.route==='K'&&p.charge>.25&&kind!=='arrow'&&kind!=='splash'){
      const q=p.charge,r=p.r+2+q*2;
      for(const s of [-1,1]){
        shard(c,-2,s*r,-17*q,s*2,2,q===1?gold:pal.color);
      }
      arc(c,0,0,r,r,q===1?gold:white,-1.1,2.2);
    }
    // Distinguish a coated skill arrow from a volley before it lands.
    if(kind==='arrow'&&p.item?.coating){
      const phase=reduced?0:t*.29;
      for(let i=0;i<3;i++){
        const y=9*sin(phase+i*TAU/3),x=-13-i*10;
        if(id==='lily'){
          oval(c,x,y,3,3,ink);
          oval(c,x,y,2,2,venom);
          box(c,x-1,y-1,2,1,white);
        }else{
          diamond(c,x,y,3,ink);
          diamond(c,x,y,2,[flame,cyan,gold][i]);
        }
      }
    }
    if(p.effect==='kickWave'&&!p.returning){
      const col=colors[id],r=p.r+5;
      arc(c,0,0,r*.8,r,col,-1.32,2.64,4,-.16);
      arc(c,0,0,r*.8+1,r+1,white,-1.19,2.38,2,-.16);
      for(const side of [-1,1])shard(c,4,side*r,-24,5,3,col);
    }
    if(front&&p.golden){
      glow(c,-6,0,r*2.2,r*2,gold);
      const spin=reduced?0:t*.12;
      for(const s of [-1,1]){
        shard(c,1,s*r,-37,-s*r*.3,5,flame);
        shard(c,1,s*r,-35,-s*r*.3,3,gold);
        arc(c,0,0,r+5,r+5,gold,spin+s*PI/2,2.43,2);
        star(c,-8,s*(r+2),4,3,white);
      }
    }
    if(kind==='sodaBottle'){
      sodaBottle(c,p);
    }else if(kind==='sodaBubble'){
      const age=p.age??t;
      glow(c,0,0,r+3,r+3,blue);
      sodaBubble(c,0,0,r,age);
      if(!reduced)for(let i=0;i<3;i++){
        const k=(age+4*i)%12;
        box(c,-r-k,4*sin(i*7+k*.23),2,2,i%2?cyan:white);
      }
    }else if(kind==='barbell'){
      flyingBar(c,p);
    }else if(kind==='pyre'){
      pyre(c,p,front);
    }else if(p.effect==='gravityWell'){
      eventHorizon(c,p,front);
    }else if(p.effect==='mindBall'){
      // The short comet tail follows the current velocity after each rebound.
      const speed=max(1,Math.hypot(p.vx,p.vy));
      const x=-27*p.vx*(p.face||1)/speed,y=-27*p.vy/speed;
      glow(c,0,0,r*2.4,r*2.4,blue);
      shard(c,0,0,x,y,11,indigo);
      shard(c,0,0,x,y,5,cyan);
      oval(c,0,0,r+2,r+2,ink);
      oval(c,0,0,r,r,indigo);
      arc(c,0,0,r,r,cyan,0,TAU,2);
      const a=reduced?0:p.age*.2;
      for(const s of [-1,1])arc(c,0,0,r+2,r+2,gold,a+s*PI/2,2,2);
      eye(c,0,0,r-3,0);
      star(c,-r*.64,-r*.7,4,4,white);
    }else if(p.effect==='diveCannon'){
      cannonBall(c,p,'scarlett7',t);
      for(let i=0;i<3;i++){
        const x=-14-i*8;
        arc(c,x,0,4,r+4-i*3,i%2?gold:cyan,1.57,PI,2);
      }
    }else if(p.effect==='cannon'){
      cannonBall(c,p,id,t);
    }else if(kind==='arrow'&&p.straight){
      railArrow(c,p);
    }else if(kind==='laserKnife'){
      laserKnife(c,p,t);
    }else if(kind==='bottle'){
      tossedBottle(c,p);
    }else if(kind==='splash'){
      liquidShot(c,p);
    }else if(kind==='shaker'){
      flyingShaker(c,p);
    }else if(kind==='particle'){
      particle(c,p,id,t);
    } else if(kind==='chicken'||kind==='salamander') {
      tossed(c,p);
    } else if(id==='leo'&&(kind==='bullet'||kind==='shell'||kind==='blast')) {
      const r=p.r;
      glow(c,-8,0,r*2+8,r,gold);
      shard(c,0,0,-22-2*r,0,r*1.24,flame);
      shard(c,2,0,-21-r,0,r*.84,gold);
      shard(c,2,0,-22,0,r*.48,white);
      if(kind==='blast')flare(c,0,0,r,gold,p.age*.09,6);
    } else if(id==='tony'&&['star','orb','blast'].includes(kind)) {
      discharge(c,p,t);
    } else if(id==='seer'&&['star','orb','singularity','meteor'].includes(kind)) {
      if(kind==='singularity'&&front) {
        arc(c,0,0,r,r*.32,flame,0,PI,3,.22);
        arc(c,0,0,r*.9,r*.39,white,.3,2.1,1,-.22);
      } else {
        if(kind==='meteor')skyfall(c,0,0,r,t);
        else {
          glow(c,0,0,r*1.6,r*1.6,ember);
          for(let i=0;i<9;i++){
            const a=i*TAU/9+t*.052;
            shard(c,.61*r*cos(a),.61*r*sin(a),r*.65*cos(a+.8),r*.65*sin(a+.8),r*.34,i%2?flame:ember);
          }
        }
        eye(c,0,0,round(r*.79),0);
      }
    } else if(id==='lily'&&kind==='arrow') {
      tidalArrow(c,t,p.finisher,p.charge);
    } else if(id==='james'&&kind==='wave') {
      for(let i=0;i<4;i++){
        const h=r*(1.65-i*.31),x=-16*i;
        shard(c,x,14,-14,-h,16,ember);
        shard(c,x,14,-9,-h*.84,11,gold);
        shard(c,x,14,-7,-h*.52,6,white);
        diamond(c,x+3,-h,5,'#5a2336',flame);
      }
    } else switch(kind) {
      case 'trap': sulphur(c,p); break;
      case 'truck': truck(c,p,t); break;
      case 'ball': ironBall(c,p,t); break;
      case 'arrow':
        if(p.effect==='giant'||p.finisher) gateArrow(c,0,0,93);
        else arrow(c,p,pal,t);
        break;
      case 'gravity':
        eventHorizon(c,p,front);
        if(p.die)gamblersRift(c,p,front);
        break;
      case 'beacon': orbitalBeam(c,p,front); break;
      case 'blast': rocket(c,t); break;
      case 'meteor': skyfall(c,0,0,r,t); break;
      case 'bullet': case 'shell': bullet(c,p,pal,t,id); break;
      case 'star': starShot(c,p,pal,t,id); break;
      case 'orb': case 'singularity': gravity(c,p,pal,t,front); break;
      case 'wave': {
        const {color,dim,light}=pal;
        glow(c,0,0,r*1.35,r*1.2,color);
        for(let i=3;i>=0;i--) {
          const x=r-6-i*7, h=round(2*r-5*i+2*cos(t*.74+i));
          if(id==='lee') {
            arc(c,x-9,0,9,h*.5,color,-1.43,2.86,3);
            arc(c,x-8,0,9,h*.5,white,-1.22,2.44);
          } else {
            shard(c,x,r-6,-6,-h+3,10,dim);
            shard(c,x+1,r-6,-5,-h+3,7,id==='nikolaos'?flame:color);
            shard(c,x+4,r-5,-7,-h+6,3,light);
          }
        }
        box(c,-24,r-2,38,2,white);
        break;
      }
      case 'rift': {
        if(p.finisher||p.effect==='split'||p.effect==='saber') {
          swordWave(c,t,p.effect==='split'||id==='x');
          break;
        }
        const {color,dim,light}=pal;
        glow(c,0,0,r,r*1.27,color);
        for(let i=-5;i<=5;i++) {
          const y=i*5, w=14+13*cos(i+t*.44);
          const u=6-abs(i)*2;
          box(c,u-w-7,y,w+5,2,dim);
          box(c,u-w*.55,y-1,w*.55+4,2,light);
        }
        for(let i=-r;i<=r;i++) {
          const u=13-i*i*.027,w=1+round(11*(1-abs(i)/r));
          box(c,u-w-5,i,w+6,1,'#131b4f');
          box(c,u-w,i,w,1,color);
          box(c,u-w*.55,i,w*.56,1,white);
        }
        arc(c,0,0,19,36,lilac,-1.13,2.24,2);
        star(c,11,0,19,12,white);
        break;
      }
      default: diamond(c,0,0,r,pal.color);
    }
    c.restore();
  }

  // A moving, tapered leading edge reveals the swing over its first frames.
  // Position is in attack space, +x toward the defender and +y downward.
  function crescent(c,x,y,rx,ry,start,length,thick,k,edge,inner) {
    const end=.51+.49*ease(k*2), tail=.96*k*k;
    const n=max(8,round(1.6*max(rx,ry)*abs(length)*(end-tail)));
    let u=0,v=0;
    for(let i=0;i<=n;i++) {
      const z=i/n,a=start+(tail+(end-tail)*z)*length;
      const w=thick*Math.pow(sin(z*PI),.75)*(1-k*.64);
      const dx=cos(a),dy=sin(a);
      u=x+rx*dx;v=y+ry*dy;
      line(c,u,v,u-w*dx,v-w*dy,edge,2);
      if(z>.12 && z<.96) line(c,u,v,u-w*.3*dx,v-w*.3*dy,inner);
    }
    if(k<.43) star(c,u,v,4,4,white);
  }
  // Use the very same hand / blade keyframes as the sprite. Sampling the
  // tip avoids a circular slash drifting off the sword when the hips move.
  function tesla(c,f,front){
    const a=f.action,t=a.time,h=a.def.hits[0];
    if(!h||!window.teslaTip)return;
    const strength=pulse(t,h.start-5,h.start+7,3);
    if(!strength)return;
    const tip=window.teslaTip(f,t);
    if(!tip)return;
    const {x,y,angle}=tip,strong=f.route==='JK'||f.route==='JJJ';
    c.save();c.translate(round(f.x),round(f.y));c.scale(f.face,1);
    c.globalAlpha*=strength;
    if(front){
      glow(c,x,y,15,15,blue);
      star(c,x,y,strong?6:4,strong?9:6,white);
      for(const s of [-1,1]){
        const p=angle+s*(.77+(reduced?0:.29*sin(t*1.7)));
        bolt(c,x,y,x+12*cos(p),y+12*sin(p),t+s,indigo);
      }
    }else{
      const prev=window.teslaTip(f,max(0,t-3));
      if(prev){
        let q=prev;
        for(let j=1;j<=6;j++){
          const p=window.teslaTip(f,max(0,t-3+j*.5));
          if(!p)continue;
          line(c,q.x,q.y,p.x,p.y,indigo,2+j);
          line(c,q.x,q.y,p.x,p.y,blue,1+round(j*.6));
          line(c,q.x,q.y,p.x,p.y,white);
          q=p;
        }
        if(!reduced)bolt(c,prev.x,prev.y,x,y,t,strong?violet:cyan);
      }
    }
    c.restore();
  }

  function teslaHit(c,e,k) {
    const r=(e.strong?36:26)*(reduced?.68:1)*ease(k+.09);
    for(let i=0;i<5;i++){
      const a=TAU*i/5+.31,u=r*cos(a),v=r*sin(a);
      bolt(c,u*k,v*k,u,v,e.age+3*i,i%2?violet:blue);
      if(!reduced)star(c,u,v,2,3,i%2?white:gold);
    }
    if(k<.54)flare(c,0,0,(e.strong?19:13)*(1-k),blue,.6,6);
  }

  function plungeColor(id,laser) {
    return laser?(id==='pan'?cyan:'#44caff'):colors[id];
  }

  function plungeLand(c,e,k) {
    const u=ease(k),v=1-k,tint=e.color;
    const w=15+u*(reduced?36:e.laser?71:56);
    if(e.deck)c.translate(round(e.deck.x-e.home),0);
    c.scale(e.face,1);
    arc(c,7,-1,w,w*.14,tint,0,TAU,4);
    arc(c,7,-2,w,w*.14,white);
    if(e.laser)arc(c,7,-5,w*.83,w*.19,blue,0,TAU,2);
    for(const s of [-1,1]){
      for(let i=0;i<(reduced?2:4);i++){
        const x=8+s*u*(i+1)*14,h=(i%2?25:41)*v;
        shard(c,x,-2,s*(i+1)*6*v,-h,8*v,tint);
        shard(c,x,-3,s*(i+1)*5*v,-h*.84,4*v,white);
      }
      if(e.laser&&k<.75)bolt(c,14,-4,7+w*s,-7,e.age,indigo);
    }
  }

  function spiralUpper(c,f,t,front){
    // A clockwise mechanical sweep lifts the target, pauses for the catch,
    // then reverses over the shoulder to show where the throw will land.
    if(t<4||t>30)return;
    const swing=clamp((t-8)/6),flip=clamp((t-18)/6);
    const angle=.9-swing*2.05-flip*2.04;
    const x=9+37*cos(angle),y=-51+37*sin(angle);
    c.save();c.translate(round(f.x),round(f.y));c.scale(f.face,1);
    c.globalAlpha*=pulse(t,4,30,5);
    if(!front){
      glow(c,x,y,25,26,flame);
      // Two horizontal traces at the hip describe the grounded rotation.
      if(t<16){
        const r=51-15*swing;
        arc(c,0,-29,r,11,ember,t*.61,4.6,5,-.19);
        arc(c,0,-29,r,11,gold,t*.61,3.8,2,-.19);
        arc(c,0,-31,r-4,8,white,t*.61+.4,2.7,1,-.19);
      }
      if(!reduced&&t>=10)for(let i=-2;i<=2;i++){
        const k=clamp((t-10)/13);
        shard(c,9*i,8-12*k,-4*i,26+8*cos(i),5-4*k,i%2?flame:gold);
      }
    }else if(t>=8){
      const len=clamp((t-8)/4)*(t<18?1.81:1.38);
      for(let i=0;i<3;i++)
        arc(c,9,-51,37+4*i,37+4*i,[ember,gold,white][i],angle,len,[6,3,1][i]);
      if(t>=16&&t<=22){
        // Mechanical catches lock above the shoulders.
        const p=clamp((t-16)/6),v=-83-14*sin(PI*p);
        for(const s of [-1,1]){
          const grip=30-53*p+s*15;
          line(c,grip,v-6,grip,v+6,crimson,4);
          line(c,grip,v-6,grip,v+6,white,2);
        }
      }else star(c,x,y,8,12,white);
    }
    c.restore();
  }
  const rushBeats=[23,31,40,51].map(start=>({start}));
  function redAura(c,f,t,front){
    const frame=f.variant==='redRush'?f.action?.time:0;
    if(!front){
      glow(c,-4,0,37,57,'#ff1937');
      const trail=frame?pulse(frame,0,23,4):0;
      for(let i=0;i<(reduced?4:13);i++){
        const k=(i*11+2*t)%39/39,x=round(27*sin(i*5.7)),y=40-87*k;
        const dx=trail?-(30+61*k)*trail:-6*sin(k*7+i);
        shard(c,x,y,dx,trail?0:11,3,i%3?crimson:flame);
        if(trail&&!reduced)shard(c,x,y,dx*.69,1,1,i%2?white:gold);
      }
    }else{
      const w=24+3*sin(t*.16);
      for(const s of [-1,1]){
        const phase=s*PI*.5+t*.14;
        arc(c,0,35,w+2,6,crimson,phase,1.35,3);
        arc(c,0,34,w,6,gold,phase+.23,.78);
      }
      if(frame>=51&&frame<61){
        // The fourth swing ends in a sharply rising fan of debris.
        const k=(frame-51)/10;
        c.save();c.globalAlpha*=1-k;
        for(let j=-4;j<=4;j++){
          const dx=j*11*k,dy=(57-abs(j)*7)*sin(k*PI*.73);
          shard(c,68+dx,38-dy,-dx*.41,dy*.61,5,j%2?flame:crimson);
          box(c,67+dx,37-dy,3,3,white);
        }
        c.restore();
      }
    }
  }
  function weaponWake(c,f,front){
    if(f.action&&f.variant==='spiralUpper')return spiralUpper(c,f,f.action.time,front);
    if(f.action&&f.variant==='tesla')return tesla(c,f,front);
    const a=f.action,rage=f.variant==='redRush'&&!!a;
    const x=a?.def?.greatsword||rage,ruler=f.id==='sample'&&f.rulerMode;
    const hook=f.id==='fei'&&f.route!=='U',dive=f.variant==='plunge';
    const beats=rage?rushBeats:a?.def?.hits;
    if(!x&&!ruler&&!hook&&!dive||!beats?.length)return;
    const tip=dive?window.plungeTip:x?window.greatswordTip:hook?window.feiTip:window.rulerTip;
    if(!tip)return;
    const t=a.time,thrust=f.variant==='thrust',cleave=f.variant==='cleave';
    const inWindow=q=>t>=q.start-5&&t<=q.start+(rage&&q.start!==51?4:8);
    const last=beats.at(-1);
    const beat=hook&&inWindow(last)?last:beats.find(inWindow);
    if(!beat)return;
    const frame=t-beat.start,point=tip(f,t);
    if(!point)return;
    const u=point.x,v=point.y,phase=pulse(frame,-5,8,4);
    const edge=rage?crimson:dive?plungeColor(f.id,a.def.laser):x?cyan:hook?gold:lilac;
    c.save();c.translate(round(f.x),round(f.y));c.scale(f.face,1);
    c.globalAlpha*=phase;
    if(front){
      if(frame<(dive?5:2)){
        glow(c,u,v,14,13,edge);
        star(c,u,v,frame<0?3:7,frame<0?6:11,white);
      }
    }else if(thrust){
      for(const s of [-1,1]){
        const y=v+s*13;
        shard(c,u,y,-51,-s*3,4,indigo);
        shard(c,u,y,-46,-s*2,2,cyan);
        shard(c,u,y,-35,-s*2,1,white);
        if(!reduced)shard(c,u-13,v+s*18,-38,s*3,2,blue);
      }
    }else{
      const depth=dive?17:x?42:hook&&f.route==='K'?27:18,span=cleave?6:4.5,steps=reduced?7:18;
      if(dive&&!reduced&&f.vy>1)for(let i=0;i<4;i++){
        const x=-22+i*14,y=-44-(i*21+t*6)%25;
        shard(c,x,y,-5,-26-(i%2)*18,3,edge);
      }
      const path=[];
      let prev;
      for(let i=0;i<=steps;i++){
        const q=i/steps,at=max(0,t-span*(1-q));
        const p=tip(f,at);
        if(!p)continue;
        // The tip is in actor space. Trail it upward by the distance
        // already dropped, so the slash keeps sweeping during descent.
        if(dive)p.y-=min(56,max(0,frame)*13,(t-at)*13);
        const w=depth*(.11+.89*q);
        const dx=cos(p.angle),dy=sin(p.angle);
        if(prev){
          const count=max(1,round(Math.hypot(p.x-prev.x,p.y-prev.y)));
          for(let j=1;j<=count;j++){
            const px=prev.x+(p.x-prev.x)*j/count,py=prev.y+(p.y-prev.y)*j/count;
            path.push({px,py,u:w*dx,v:w*dy});
          }
        }
        if(!reduced&&i%3===0) {
          const height=cleave?9:4;
          box(c,p.x+dx*height,p.y+dy*height,2,2,i%2?gold:edge);
        }
        prev=p;
      }
      // Draw each band in one pass. Adjacent samples overlap on the
      // inside of the bend and must not overwrite the brighter layers.
      const stripe=(from,to,color,width=2)=>{
        for(const {px,py,u,v} of path)
          line(c,px-u*from,py-v*from,px-u*to,py-v*to,color,width);
      };
      if(dive){
        stripe(0,1,a.def.laser?indigo:ink,3);
        stripe(0,.76,edge);
        stripe(0,.22,white);
        if(a.def.laser)stripe(1.2,1.27,blue,1);
        c.restore();
        return;
      }
      if(rage){
        stripe(0,1,'#510d35',3);
        stripe(0,.73,crimson);
        stripe(0,.28,flame);
        stripe(0,.11,white);
        stripe(.84,.91,gold);
        c.restore();
        return;
      }
      stripe(0,1,x||hook?'#172863':'#5733a5',3);
      stripe(0,.68,x?'#247fff':hook?ocean:'#e4408f');
      stripe(0,.32,x?cyan:gold);
      stripe(0,.09,white);
      stripe(.84,.89,x?blue:cyan);
    }
    c.restore();
  }
  // A spreading fault stays in the surface's frame of reference. Expelled
  // chips leave it, follow ballistic arcs and bounce once before settling.
  function fault(c,e){
    const a=e.age,q=e.power,deck=e.platform,w=56+67*q;
    const pulse=clamp(1-a/24),head=ease((a+2)/11);
    const tint=e.wet?cyan:q>.8?gold:blue;
    c.save();
    if(deck){
      c.translate(round(deck.x-e.home),0);
      c.beginPath();c.rect(round(e.home-e.x-deck.half),-1,deck.half*2,11);c.clip();
    }
    glow(c,0,3,w*(.25+.6*pulse),3+9*pulse,tint);
    oval(c,0,3,(13+18*q)*head,4,'#080820');
    for(let j=0;j<7;j++){
      let x=0,y=2;
      const dx=(j%2?-1:1)*w*(.13-.012*j),dy=(j%3)*1.4+.6;
      for(let i=0;i<8;i++){
        const t=clamp(head*8-i);
        if(!t)break;
        const u=x+dx*t*(1+cos(i*5+j)*.45),v=y+t*(dy+3*sin(i*3+j*4));
        const size=1+round((8-i)*(.28+.26*q));
        line(c,x,y+1,u,v+1,'#695f80',size+1);
        line(c,x,y,u,v,ink,size+1);
        if(a<32&&i<7){
          c.save();c.globalAlpha*=clamp(1-(a-i)/24);
          line(c,x,y,u,v,i<2?white:tint,max(1,size-2));
          c.restore();
        }
        if(i===2||i===5)shard(c,u,v,dx*1.2,7+3*sin(j),2,ink);
        x=u;y=v;
      }
    }
    c.restore();
    if(a>=20)return;
    c.globalAlpha*=pulse;
    const r=w*ease((a+1)/18);
    arc(c,0,-1,r,r*.1,tint,0,TAU,3);
    arc(c,0,-1,r+2,r*.11,white,0,TAU);
    for(const s of [-1,1]){
      for(let j=0;j<5;j++){
        const x=s*(j*6+12*head),h=(54-j*9)*pulse*(.76+q*.75);
        shard(c,x,1,s*h*(.13+j*.38),-h,9*pulse,e.wet?indigo:blue);
        shard(c,x,0,s*h*(.13+j*.38),-h*.82,6*pulse,tint);
        shard(c,x,0,s*h*(.13+j*.38),-h*.58,3*pulse,white);
      }
    }
  }
  function rubble(c,e){
    const q=e.power;
    for(let j=0;j<(reduced?6:12+9*q);j++){
      const t=e.age-(j%5);
      if(t<0)continue;
      const span=15+(j*13%17)+8*q;
      const landing=t/span,bounce=landing>1;
      const u=bounce?(landing-1)*3:landing;
      if(u>1)continue;
      const height=(bounce?7:17+(j*17%40)+28*q)*(reduced?.46:1);
      const x=(j%2?-1:1)*(6+landing*(16+(j*23%42)+38*q));
      const y=-3-height*4*u*(1-u);
      const r=round(1+(j%4)*(.8+.65*q));
      const a=t*(j%2?.29:-.19);
      c.save();c.translate(round(x),round(y));
      if(!reduced)c.rotate(a);
      box(c,-r-1,1-r,2*r+2,2*r,ink);
      box(c,-r,-r,2*r,2*r,e.wet?'#046599':'#455076');
      box(c,-r,-r,2*r,2,e.wet?cyan:'#bdccea');
      box(c,-r,0,r,1+r,e.wet?'#113a76':'#262747');
      if(j%3===0&&t<13)box(c,0,-r,r+1,2,e.wet?white:gold);
      c.restore();
    }
  }
  function steelContact(c,e,k){
    const thrust=e.variant==='thrust',q=1-k;
    const x=e.reach,y=thrust?(e.route==='JJ'?3:e.route==='JJJ'?-11:-5):-3;
    const tint=e.ruler?lilac:cyan;
    if(thrust){
      // A narrow, hollow shock cone leaves the blade's silhouette visible.
      const at=x+11*ease(k);
      for(const s of [-1,1]){
        shard(c,at,y,-31*q,s*19,4,indigo);
        shard(c,at,y,-29*q,s*18,2,cyan);
        shard(c,at,y,-22*q,s*14,1,white);
      }
      arc(c,x-14+8*k,y,6,16+11*k,blue,-1.34,2.68,2,.15);
      star(c,at,y,12*q,6*q,white);
    }else if(e.variant==='cleave'){
      const w=x+3,s=.4+ease(k*1.92)*.63;
      arc(c,24,-13,w-24,91,indigo,-1.37,1.87*s,6);
      arc(c,24,-13,w-24,91,tint,-1.37,1.87*s,3);
      arc(c,24,-13,w-22,91,white,-1.16,1.63*s);
    }else{
      const a=e.variant==='rising'?-1.26:e.up?-.45:.38;
      fracture(c,x-7,y,a,22*q,4*q,tint);
      for(let j=0;j<3;j++){
        const dx=(12+j*6)*q;
        shard(c,x-4,y-6+j*5,-dx,6-j*6,2,pigment[j][3]);
      }
    }
  }
  function sword(c,e,k) {
    const {id,color,variant,reach,move,finisher}=e;
    const x=id==='x', power=move!=='light'||finisher;
    const sweep=variant==='sweep', rise=variant==='rising';
    const h=sweep?17:rise?48:power?37:25;
    const len=sweep?2.95:power?2.69:2.28;
    const y=sweep?9:0;
    if(rise||(!sweep&&e.up)) c.scale(1,-1);
    if(x) {
      // Offset, dark spatial cuts preserve a bright beating edge at the tip.
      const w=1-k, dx=power?51:39, dy=sweep?9:power?35:23;
      const start=reach-dx;
      for(let i=-4;i<=4;i++) {
        const u=reach-dx*.5+i*dx/9;
        const a=(i+e.age)%5;
        box(c,u-10-a*2,y+i*dy/5,12+abs(a)*3,2,i%2?color:lilac);
      }
      line(c,start,y-dy,reach,y+dy,'#161240',round(8*w)+1);
      line(c,start+1,y-dy,reach+1,y+dy,color,round(5*w)+1);
      line(c,start+3,y-dy,reach+3,y+dy,white,2);
      if(finisher||move==='special') line(c,start,y+dy,reach,y-dy,lilac,2);
      star(c,reach-dx*.5,y,11*w,17*w,white);
    } else {
      const thick=power?8:4;
      if(move==='special'||finisher) {
        crescent(c,2,y,reach-11,h+6,-1.86,len,3,clamp(k+.09),blue,ice);
        arc(c,6,y,reach-8,h+8,color,-1.55+k,1.85);
      }
      crescent(c,7,y,reach-6,h,-1.52,len,thick,k,color,white);
      if(power) arc(c,7,y,reach,h+5,ice,-1.38+k,1.35);
    }
  }
  function strike(c,e,k) {
    const {id,color,variant,reach,finisher}=e;
    const power=e.move==='special'||e.move==='ultimate'||finisher;
    const lee=id==='lee', river=id==='river', quick=e.move==='light'&&!finisher;
    const rise=variant==='rising', sweep=variant==='sweep'||variant==='air';
    const w=quick?8:power?19:13, dx=reach-9;
    if(rise||sweep||(river&&e.move==='ultimate')) {
      const s=rise||river&&e.up?-1:1;
      const h=river?39:rise?32:21;
      c.save();
      c.scale(1,s);
      crescent(c,9,0,dx,h,-1.45,2.82,w*.43,k,river?flame:color,white);
      arc(c,9,0,dx+4,h+4,color,-1.18+k,1.8,2);
      c.restore();
    } else {
      const y=variant==='cross'?6:0;
      const u=dx+6*k;
      for(let i=-2;i<=2;i++) {
        const length=(power?45:24)*(1-k*.75);
        shard(c,u-abs(i)*3,y+w*i*.35,-length,i*3,power?4:2,i?color:white);
      }
      arc(c,u-6,y,w*.64,w*1.08,color,-1.35,2.7,power?3:2);
      arc(c,u-2,y,w*.65,w*1.08,white,-1.07,2.14);
    }
    if(river) {
      // Golden concentric pistons around the leading gauntlet.
      for(let i=0;i<(power?3:1);i++) {
        const u=dx-i*12-5+9*k,r=w*(1+i*.19);
        arc(c,u,0,r*.31,r,color,-1.7,3.4,2);
        if(power) arc(c,u-3,0,r*.31,r,flame,-1.1,2.2);
      }
      if(power) star(c,dx,0,15,11,white);
    }
    if(lee && (e.flurry>=2||power)) {
      // Repeated ghost knuckles widen the silhouette during a boxing string.
      c.save();
      c.globalAlpha*=.7;
      for(const side of [-1,1]) {
        const x=dx-20+(side+1)*5+11*k, y=side*(12+3*k);
        shard(c,x,y,-23,side*5,5,color);
        box(c,x-2,y-3,8,7,color);
        for(let i=-1;i<=1;i++) box(c,x+4,y+2*i,3,1,white);
      }
      c.restore();
    }
    if(lee && e.move==='ultimate' && e.variant==='drive' && e.final) {
      // Slam sends twin waves across the arena floor.
      for(const side of [-1,1]) for(let i=0;i<5;i++) {
        const x=dx+side*(5+i*7+12*k);
        const h=8+17*sin(PI*clamp(k+.11*i));
        shard(c,x,39,9*side,-h,6,i%2?color:ice);
      }
      arc(c,dx,40,46*ease(k*2),6,ice,0,PI,2);
    }
  }
  function celestialStrike(c,e,k) {
    const {color,reach,id}=e, scar=id==='scarlett7';
    const power=e.move==='ultimate'||e.finisher;
    const r=(power?29:16)*(.8+ease(k)*.36);
    const x=reach-r*.68;
    if(scar) {
      if(e.variant==='rising'||e.up) c.scale(1,-1);
      crescent(c,5,0,reach-4,r*1.38,-1.49,2.87,power?8:4,k,cyan,white);
      arc(c,5,0,reach+1,r*1.38+4,gold,-1.48+k,2.23,2);
    }
    for(let j=0;j<3;j++) {
      const a=j*TAU/3+2.4*k;
      arc(c,x,0,r*.82,r,scar?gold:color,a,1.25,2);
      if(scar) diamond(c,x+r*.82*cos(a),r*sin(a),3,gold);
      else {
        const u=x+r*.69*cos(a),v=r*.86*sin(a);
        oval(c,u,v,4,4,'#4e226a');
        arc(c,u,v,3,3,color);
      }
    }
    star(c,x,0,r*.69,r*.73,white);
  }
  function snip(c,e,k) {
    const {reach,variant,move,color}=e;
    const power=move==='special'||move==='ultimate'||e.finisher;
    const low=variant==='sweep'||variant==='air', rise=variant==='rising';
    const h=low?15:rise?40:power?34:22;
    const x=reach-8, y=low?6:rise?-8:0;
    // The two trails meet at the tips and peel away in opposite directions.
    for(const s of [-1,1]){
      const a=s*1.17;
      crescent(c,11,y,x-9,h,a,-a*1.26,power?7:4,k,s>0?crimson:color,white);
      if(power)shard(c,x,y,-31*(1-k),s*(h+4),3,s>0?crimson:ice);
    }
    star(c,x,y,(power?12:7)*(1-k),5*(1-k),white);
  }

  function archerCut(c,e,k){
    const lily=e.id==='lily',heavy=e.route?.endsWith('K')||e.finisher;
    const r=e.reach,down=heavy||(lily&&e.variant==='cross');
    if(!lily&&e.variant==='jab'){
      // Straight jab with the limbs of Jessica’s bow.
      const x=r-3+6*ease(k);
      for(const s of [-1,1]){
        line(c,x-9,s*15,x,0,blue,3);
        line(c,x-9,s*15,x,0,white);
        shard(c,x-6,s*7,-22*(1-k),s*3,3,cyan);
      }
      star(c,x,0,8*(1-k),6*(1-k),gold);
      return;
    }
    const dir=down?1:-1,h=heavy?39:27;
    const color=lily?colors.lily:cyan;
    crescent(c,10,0,r-6,h,-dir*1.28,dir*2.49,heavy?6:4,k,color,white);
    if(lily){
      crescent(c,10,0,r-11,h-5,-dir*1.38,dir*2.46,2,k,'#ff7879',ice);
      if(!reduced)for(let i=0;i<3;i++){
        const a=dir*(k*1.55-.96+i*.54);
        arc(c,7+(r+3)*cos(a),h*sin(a),i+1,i+1,aqua);
      }
    }else{
      // The gold bowstring trails the blue edge on the return swing.
      const a=dir*(ease(k*1.3)*2.19-1.18);
      const u=10+(r-7)*cos(a),v=h*sin(a);
      line(c,26,-dir*h*.45,u,v,gold);
      diamond(c,u,v,4,gold);
    }
  }

  function swing(c,e,k) {
    if(e.route==='M'&&!e.ruler)return launcher(c,e,k);
    c.scale(e.face,1);
    if(e.aim)c.rotate(e.aim);
    if(e.ruler||e.variant==='thrust'||e.variant==='cleave')return steelContact(c,e,k);
    if(e.variant==='headbutt'){
      const x=e.reach-7+9*ease(k);
      arc(c,x-8,-4,10,20,flame,-1.23,2.46,5);
      arc(c,x-8,-4,10,20,gold,-1.23,2.46,3);
      arc(c,x-8,-4,11,20,white,-1.05,2.1);
      for(const s of [-1,1]){
        shard(c,x-5,-4+s*15,-29*(1-k),s*4,4,gold);
        shard(c,x-7,-4+s*14,-19*(1-k),s*3,2,white);
      }
      star(c,x+3,-4,11*(1-k),7*(1-k),white);
      return;
    }
    if((e.id==='jessie'||e.id==='lily')&&e.route!=='AJ'&&e.route!=='AK')return archerCut(c,e,k);
    if(e.variant==='knee'){
      const x=48-4*ease(k),y=-11*ease(k*3);
      crescent(c,8,2,48,34,1.41,-2.03,4,k,mint,white);
      for(let i=0;i<2;i++) {
        const u=x-4*i,v=y+6+4*i;
        shard(c,u,v,-13,21,3,i?mint:gold);
      }
      star(c,x+3,y,10*(1-k),12*(1-k),white);
      return;
    }
    if(e.route==='P'&&e.id==='tony'){
      const r=16+(e.reach-16)*ease(k*2);
      for(let i=-2;i<=2;i++) {
        const a=i*.42;
        const x=r*cos(a),y=r*.68*sin(a);
        bolt(c,16,-7,x,y,e.age+i,crimson);
        if(i%2===0)cross(c,x,y,6,crimson);
      }
      arc(c,0,0,r,r*.68,crimson,-1.1,2.2,3);
      arc(c,0,0,r,r*.68,white,-1.1,2.2);
      return;
    }
    if(e.route==='AJ'||e.route==='AK') {
      const strong=e.route==='AK',col=colors[e.id];
      const a=strong?-1.73:1.65;
      crescent(c,9,0,e.reach-2,strong?40:32,a,strong?3.13:-3.02,strong?7:5,k,col,white);
      if(strong)arc(c,5,0,e.reach+7,46,white,-1.28,2.56,2);
    }
    if(e.id==='yang')e.fencing?needleTrail(c,e,k):snip(c,e,k);
    else if(e.id==='leoni') {
      const angle=e.variant==='rising' ? -.91 : e.up ? .38 : -.34;
      const dx=e.reach-17;
      fracture(c,dx,0,angle,26+8*k,4*(1-k),cyan);
      for(let j=-1;j<=1;j++)shard(c,dx+7,8*j,-29*(1-k),2*j,2,e.color);
    } else if(e.id==='james'&&e.variant==='drive') {
      for(let j=0;j<3;j++) {
        const w=e.reach-6*j;
        arc(c,w-16,0,17,36-6*j,j===1?flame:gold,-1.3+k,2.6-k,3);
        shard(c,w-10,11*j,-36,-3,4,e.color);
      }
    } else if(e.id==='tony'){
      bolt(c,16,0,e.reach,-7,e.age,crimson);
      cross(c,e.reach-5,-7,round(7*(1-k)),e.color);
    } else if(e.id==='seer'){
      crescent(c,0,0,e.reach,32,-1.61,3,9,k,ember,gold);
      eye(c,e.reach-10,0,10,k);
    }
    else if(e.id==='pan'||e.id==='x') sword(c,e,k);
    else if(e.id==='zoe'||e.id==='scarlett7') celestialStrike(c,e,k);
    else strike(c,e,k);
  }

  function windup(c,e,k) {
    const {ultra,id,color,age}=e;
    const r=(ultra?65:39)*(1-k)+8;
    glow(c,0,0,39,50,color);
    arc(c,0,39,50-22*k,9,color,age*.28,4.9,2);
    arc(c,0,40,45-22*k,7,white,-age*.28,2.18);
    if(ultra) {
      arc(c,0,0,r,r,color,0,TAU,2);
      arc(c,0,0,r+6,r+6,white,age*.28,2.1);
    }
    const gun=id==='sample'||id==='nikolaos'||id==='leo'||(id==='pan'&&ultra);
    if(gun) reticle(c,0,0,r+8,color,k*.7);
    if(id==='jessie') arc(c,32,0,r*.31,r,color,0,TAU,2);
    if(id==='lily')for(let j=0;j<4;j++)
      arc(c,19+j*8,22-age*4-j*7,j+2,j+2,color);
    if(id==='tony')bolt(c,-19,-27,34,0,age,crimson);
    if(id==='seer')eye(c,6,-56,16,1-k);
    if(id==='james')arc(c,0,0,r+8,r,gold,-1.3,2.6,3);
    if(id==='x') {
      for(let j=-4;j<=4;j++) {
        const dx=r*(j%2?-1:1);
        box(c,dx-9,j*9,18,2,color);
        box(c,dx-9,j*9-1,9,1,white);
      }
    }
    for(let j=0;j<(ultra?12:6);j++) {
      const a=j*2.4+.06*age, x=cos(a),y=sin(a);
      if(id==='zoe'||id==='scarlett7') diamond(c,r*x,r*y,3,id==='zoe'?color:gold);
      else if(gun) line(c,r*x,r*y,(r+5)*x,(r+5)*y,color,2);
      else shard(c,r*x,r*y,17*x,17*y,j%2?1:2,j%3?color:white);
    }
  }
  function flash(c,e,k) {
    const {radius,color}=e;
    const r=radius*(.38+.73*ease(k)), w=radius*(1-k);
    glow(c,0,0,r*1.23,r*1.23,color);
    arc(c,0,0,r,r,color,.52+k,1.9,2);
    arc(c,0,0,r,r,color,3.69+k,1.9,2);
    for(let i=0;i<8;i++) {
      const b=i*PI/4+.32, len=w*(i%2 ? .54:1);
      shard(c,0,0,cos(b)*len,sin(b)*len,round(w*.21),i%2?color:white);
    }
    if(k<.45) oval(c,0,0,w*.24,w*.24,white);
  }

  // The core line stays on the collision surface. Only emitter lights,
  // suspended particles and lift arrows move.
  const stageLights=[
    ['#ffb739','#d45413','#673e48'], ['#63ffff','#0099d9','#13508c'],
    ['#fff158','#f66a27','#863961'], ['#78caff','#425cf3','#304683'],
    ['#92ffad','#00bc82','#116452'], ['#ffc4ff','#cb49ff','#752882'],
    ['#72ffeb','#008abf','#25427d']
  ];
  function emitter(c,stage,t,pal) {
    const [light,core,metal]=pal;
    glow(c,0,0,12,11,core);
    if(stage===0||stage===2) {
      // Dock thrusters and steel mill hazard plates.
      for(let j=-5;j<=5;j++){
        const w=6-max(0,abs(j)-2);
        box(c,-w,j,2*w+1,1,ink);
        box(c,1-w,j,2*w-1,1,j<-2?'#c8bcac':metal);
      }
      box(c,-3,-2,6,5,ink);
      if(stage===0) {
        box(c,-2,-1,4,2,light);
        shard(c,0,6,0,3+sin(t*.19),3,core);
        box(c,-1,6,2,2,white);
      } else {
        for(let i=-1;i<=1;i++)line(c,3*i-1,2,3*i+1,-2,light);
      }
    } else if(stage===1) {
      // A pearl inside each submersible pod.
      oval(c,0,0,7,7,ink);
      oval(c,0,0,5,5,metal);
      arc(c,0,0,5,5,light,2.6,2.6);
      oval(c,0,0,3,3,core);
      box(c,-1,-2,3,3,white);
      const age=t%47;
      arc(c,1+2*cos(t*.14),-10-age*.27,1,1,light);
    } else if(stage===6) {
      // Mortarboard beacons against the bright campus sky.
      box(c,-6,-2,13,9,ink);box(c,-4,0,9,5,metal);
      box(c,-3,2,7,2,light);
      for(let j=-4;j<=4;j++) {
        const w=9-2*abs(j);
        box(c,-w,j-3,2*w+1,1,ink);
        if(w>2)box(c,2-w,j-3,2*w-3,1,j<0?light:core);
      }
      line(c,0,-3,7,-2,gold);line(c,7,-2,7,3,gold);
      box(c,6,3,4,5,ink);box(c,7,4,2,3,gold);
    } else {
      diamond(c,0,0,7,ink);
      diamond(c,0,0,5,core,light);
      if(stage===3) {
        for(const s of [-1,1])diamond(c,0,s*(10+sin(t*.09)),3,metal,ice);
      } else {
        const tilt=stage===4?0:-.46;
        arc(c,0,0,10,4,light,0,PI,1,tilt);
        const x=10*cos(t*.09);
        diamond(c,x,x*tilt+4*sin(t*.09),2,light);
      }
      star(c,0,0,2,3,white);
    }
  }
  // A rail and twin lift jets distinguish walkable decks from reflectors.
  function liftDeck(c,p,t,pal) {
    const [light,core,metal]=pal,r=p.half;
    if(p.travel) {
      const start=p.home-round(p.x)-p.travel,end=start+p.travel*2,alpha=c.globalAlpha;
      c.globalAlpha*=.56;
      for(let x=start;x<=end;x+=9) {
        box(c,x,3,5,3,ink);box(c,x+1,4,3,1,light);
      }
      for(const x of [start,end])diamond(c,x,4,3,ink,light);
      c.globalAlpha=alpha;
    }
    for(let y=-2;y<12;y++){
      const w=r-max(0,y-3);
      box(c,-w,y,w*2+1,1,ink);
      if(y>=2&&y<10)box(c,2-w,y,w*2-3,1,y<4?'#797a9b':metal);
    }
    box(c,1-r,0,r*2-1,2,core);
    box(c,1-r,0,r*2-1,1,light);
    for(const s of [-1,1]) {
      const x=(r-15)*s,jet=7+round(2*sin(t*.31+s));
      box(c,x-7,8,14,6,ink);box(c,x-5,10,10,2,light);
      glow(c,x,15,10,10,core);
      for(let i=-1;i<=1;i++)shard(c,x+3*i,14,0,jet-abs(i)*4,3,i?core:light);
      box(c,x-1,14,2,3,white);
      for(let i=0;i<3;i++) {
        const u=s*(r-8-i*5);
        line(c,u,5,u-2*s,8,ink,3);
        line(c,u,5,u-2*s,8,i===1?gold:light);
      }
      for(let i=0;i<2;i++)box(c,s*(r-4-i*7)-2,-1,4,2,white);
    }
  }
  function glove(c,x,y,col) {
    // Tiny upright fist for the light-attack button on both input schemes.
    box(c,x-4,y-1,9,4,col);box(c,x-2,y+3,6,1,col);
    for(let j=-1;j<=1;j++)box(c,x-1+3*j,y-4,2,3,col);
    const crease=col===ink?gold:ink;
    box(c,x-4,y,4,1,crease);box(c,x-1,y+1,1,1,crease);
    box(c,x+4,y-3,1,2,col);
  }
  function padIndicator(c,p,t,pal,fighters) {
    const [light,core,metal]=pal;
    const y=p.kind==='spring'?13:9;
    const standing=fighters.find(f=>f.pad===p&&f.padTimer)||fighters.find(f=>f.pad===p);
    const timer=standing?.padTimer||0,ready=!p.cd;
    const rim=ready&&standing?timer?gold:light:metal;
    box(c,-17,y-6,35,12,ink);
    box(c,-15,y-7,31,15,ink);
    box(c,-15,y-6,31,1,rim);
    if(ready) {
      const col=standing?white:light;
      if(timer)box(c,-13,y-4,11,9,gold);
      glove(c,-7,y,timer?ink:col);
      glove(c,8,y,timer&&t%10<5?gold:col);
      for(const s of [-1,1])line(c,-1,y+2*s,1,y,standing?gold:core,2);
      if(standing)for(const s of [-1,1]) {
        const x=s*(19+round(2+2*sin(t*.26)));
        for(const v of [-1,1]){
          line(c,x,y,x+s*4,y+v*3,ink,4);
          line(c,x,y,x+s*4,y+v*3,timer?gold:light,2);
        }
      }
    } else {
      arc(c,0,y,4,4,metal);
      arc(c,0,y,4,4,light,-PI/2,TAU*(1-p.cd/p.cdMax));
      line(c,0,y,0,y-2,white);box(c,0,y,3,1,white);
      for(const s of [-1,1])box(c,s*10-1,y,3,1,metal);
    }
    const progress=ready?(timer?timer/24:1):1-p.cd/p.cdMax;
    box(c,-14,y+5,29,2,metal);
    box(c,-14,y+5,29*progress,2,timer?gold:standing?light:core);
  }
  function stageElement(c,stage,p,t,fighters) {
    const pal=stageLights[stage]||stageLights[0], [light,core,metal]=pal;
    const r=p.half, w=r*2;
    c.save();
    c.translate(round(p.x),round(p.y));
    if(p.kind==='platform') {
      liftDeck(c,p,t,pal);
    } else if(p.kind==='spring') {
      // Recess the jump pad into the common deck, with a running light
      // on the lip and three upward chevrons visible beyond a fighter's feet.
      oval(c,0,3,r+5,6,'#08071dbb');
      for(let j=-3;j<=7;j++){
        const a=r-(j>4?j-4:abs(j)*.5);
        box(c,-a-1,j,2*a+3,1,ink);
        box(c,-a+1,j,2*a-1,1,j===-3?'#afafd3':j>4?metal:'#2c294d');
      }
      box(c,-r,-1,w,5,ink);
      box(c,-r,0,w,2,core);
      box(c,-r+1,0,w-2,1,light);
      for(const s of [-1,1]) {
        box(c,s*(r-4)-3,4,7,2,ink);
        box(c,s*(r-4)-2,4,5,1,light);
      }
      for(const x of [-round(r*.62),0,round(r*.62)]) {
        const y=-6+round(sin(t*.12));
        glow(c,x,y,10,9,core);
        for(const s of [-1,1]) {
          line(c,x,y-4,x+5*s,y,ink,4);
          line(c,x,y-4,x+5*s,y,light,2);
          line(c,x,y,x+4*s,y+3,core,2);
        }
        box(c,x-1,y-5,2,2,white);
      }
    } else {
      // Side mirrors use the same strip as overhead reflectors, with the
      // open side of the ricochet glyph facing the arena.
      if(p.vertical)c.rotate(p.x<320?PI/2:-PI/2);
      glow(c,0,0,r,9,core);
      box(c,-r,-3,w,7,ink);
      box(c,-r,-2,w,5,metal);
      box(c,-r,-1,w,3,core);
      box(c,-r,0,w,1,white);
      for(const s of [-1,1]) {
        const u=round((t*.58)%(r-10));
        line(c,s*u,-1,s*(u+9),-1,light);
        line(c,s*u,1,s*(u+9),1,light);
        c.save();c.translate(s*(r-3),0);c.scale(s,1);
        emitter(c,stage,t,pal);
        c.restore();
        if(p.vertical){
          const q=round(s*r*.58);
          box(c,q-5,-4,11,9,ink);
          box(c,q-4,-3,9,7,metal);
          line(c,q-3,-2,q,1,light,2);line(c,q,1,q+3,-2,light,2);
          box(c,q-1,0,2,2,white);
        }
      }
      // Miniature ricochet glyph, readable from either direction.
      for(const s of [-1,1]) {
        line(c,0,0,7*s,-6,ink,3);
        line(c,0,0,7*s,-6,white);
      }
      diamond(c,0,0,3,light);
    }
    if(p.cdMax)padIndicator(c,p,t,pal,fighters);
    c.restore();
  }

  // Cargo uses a cached 28-pixel silhouette so a spinning box keeps sharp
  // edges. The centre stays at the physical collision point in every pose.
  let cargoArt;
  function cargoPanel() {
    const layer=document.createElement('canvas');
    layer.width=layer.height=28;
    const c=layer.getContext('2d'),wood='#9c4626',light='#ffb249',rim='#8995b7';
    box(c,0,1,28,26,ink);box(c,1,0,26,28,ink);
    box(c,2,2,24,24,'#522437');
    for(let i=0;i<4;i++) {
      const x=3+6*i;
      box(c,x,4,5,20,wood);box(c,x,4,1,19,'#d47435');
      box(c,x+2,i%2?12:8,1,6,'#803123');
    }
    for(const s of [1,-1]) {
      const x=s>0?22:5;
      line(c,x,5,27-x,22,'#401f2f',5);
      line(c,x,5,27-x,22,'#e97927',3);
      line(c,x,4,27-x,21,light);
    }
    for(const y of [2,22]) {
      box(c,2,y,24,4,'#713538');box(c,2,y,24,3,'#d76322');
      box(c,3,y,22,1,light);
    }
    for(const x of [1,21])for(const y of [1,21]){
      box(c,x,y,6,6,ink);box(c,x,y,5,5,'#505477');
      box(c,x,y,5,2,rim);box(c,x,y,2,5,rim);
      box(c,x+2,y+2,2,2,ink);box(c,x+2,y+2,1,1,ice);
    }
    box(c,8,1,12,4,ink);box(c,10,2,8,2,blue);
    box(c,10,2,8,1,white);
    diamond(c,14,14,6,ink);diamond(c,14,14,4,gold,ink);
    box(c,13,13,3,3,light);
    for(let x=9;x<20;x+=4)box(c,x,24,2,1,ice);
    return layer;
  }
  function cargo(c,p,t) {
    const flying=p.state==='flying',ready=p.state==='ready';
    if(p.state==='cooldown'&&p.cd>36)return;
    c.save();
    c.translate(round(p.x),round(p.y));
    if(ready||flying) {
      const h=floor-p.y;
      oval(c,0,h,ready?19:max(7,18-h*.055),3,'#0504209c');
    }
    if(p.state==='cooldown') {
      const y=round(14-28*(1-p.cd/36));
      box(c,-14,y,28,1,cyan);
      for(let i=y+2;i<14;i+=3)box(c,-14,i,28,1,'#71f7ff66');
      c.restore();
      return;
    }
    if(flying) {
      const slope=Math.atan2(p.vy,p.vx);
      c.save();c.rotate(slope);
      for(let i=-1;i<=1;i++){
        const length=28+round(5*sin(t*.51+i));
        shard(c,-10,i*8,-length,2*i,4,i?flame:gold);
        shard(c,-9,i*8,-length*.77,2*i,2,i?gold:white);
      }
      c.restore();
      if(!reduced)c.rotate(p.face*p.age*.19);
    }
    c.imageSmoothingEnabled=false;
    c.drawImage(cargoArt||(cargoArt=cargoPanel()),-14,-14);
    if(ready){
      const y=-19+round(sin(t*.10));
      for(const s of [-1,1]){
        line(c,0,y,4*s,y-3,ink,4);
        line(c,0,y,4*s,y-3,gold,2);
      }
      if(t%80<8)star(c,-11,-12,3,3,white);
    }
    c.restore();
  }
  function splinters(c,e,k) {
    const fade=1-k;
    if(k<.46)flare(c,0,0,32*fade,gold,.33,9);
    for(let i=0;i<(reduced?6:15);i++) {
      const a=i*2.4,x=(18+i*3)*ease(k)*cos(a);
      const y=min(floor-e.y-3,(22+i*2)*sin(a)*ease(k)-36*sin(k*PI)+68*k*k);
      const u=cos(a+6*k),v=sin(a+6*k),w=round(fade*(5+i%5));
      if(i%4===0) {
        box(c,x-3,y-3,6,6,ink);box(c,x-2,y-2,4,4,lilac);box(c,x-1,y-1,2,2,ink);
      } else {
        line(c,x-u*w,y-v*w,x+u*w,y+v*w,ink,5);
        line(c,x-u*w,y-v*w,x+u*w,y+v*w,i%2?flame:'#b75021',3);
        line(c,x-u*w,y-v*w-1,x+u*w,y+v*w-1,gold);
      }
    }
  }
  function grip(c,e,k) {
    const d=(e.kind==='crate'?15:19)+(1-ease(k))*15;
    for(const s of [-1,1])for(const u of [-1,1]) {
      const x=s*d,y=u*d;
      for(const w of [4,2]) {
        const col=w===4?ink:e.color;
        box(c,x-(s>0?7:0),y-w/2,8,w,col);
        box(c,x-w/2,y-(u>0?7:0),w,8,col);
      }
    }
  }
  function launchWake(c,e,k) {
    c.scale(e.face,1);
    c.rotate(e.pitch*.52);
    const w=12*ease(k),h=13+23*ease(k);
    arc(c,w,0,11,h,e.color,PI*.52,PI*.96,4);
    arc(c,w,0,11,h,white,PI*.52,PI*.96);
    for(let j=-2;j<=2;j++){
      const x=3+18*ease(k),y=h*j*.44;
      shard(c,x,y,-27*(1-k),y*.26,3,j%2?white:e.color);
    }
  }
  function splash(c,e,k) {
    const wet=e.kind==='salamander',r=round(11+ease(k)*(wet?32:24));
    if(wet){
      arc(c,0,0,r,r*.72,blue,.55+k,4.7,3,-.25);
      arc(c,0,0,r*.83,r*.56,ice,3.7+k,3.9,2,.28);
    } else if(k<.6)flare(c,0,0,32*(1-k),flame,.18,9);
    for(let i=0;i<(reduced?5:11);i++) {
      const a=i*2.4,dist=r*(.71+i%3*.25);
      const x=dist*cos(a),y=dist*sin(a)-9*sin(PI*k)+13*k*k;
      if(wet) {
        const radius=i%3+2;
        if(i%2)shard(c,x,y,-12*cos(a),-12*sin(a),5,blue);
        oval(c,x,y,radius,radius,indigo);
        arc(c,x,y,radius,radius,cyan);
        box(c,x-1,y-1,2,2,white);
      } else {
        shard(c,x,y,-9*cos(a),-9*sin(a),5,ember);
        diamond(c,x,y,3,glaze.s,gold);
        if(i%3===1)star(c,x,y,5,6,glaze.g);
      }
    }
  }

  // A link draws its own weapon motif, distinct from the generic chain
  // counter. World-space contact markers stay put during a recoil or blink.
  function skillLink(c,e,k){
    const u=ease(k),v=1-k,t=e.age;
    c.scale(e.face,1);
    const r=16+28*u;
    switch(e.id){
      case 'steve':
        for(let j=0;j<5;j++){
          const a=j*TAU/5+u*.8;
          diamond(c,19*v*cos(a),19*v*sin(a),4,blue);
        }
        break;
      case 'zenith':
        for(const s of [-1,1]){
          const x=20*u,y=s*18*v;
          shard(c,x,y,-32*v,0,5,s>0?gold:crimson);
          butterfly(c,x,y,t,s>0?gold:crimson);
        }
        break;
      case 'fei':
        // The cable spools tight before the linked heavy hook.
        for(let j=0;j<3;j++){
          const a=TAU*j/3+u*2.6,d=9+24*v*v;
          arc(c,0,0,d,d,j===1?blue:gold,a,1.5,2);
          star(c,d*cos(a),d*sin(a),3,4,white);
        }
        break;
      case 'pan':
        // A shield folds into a short-lived fan of sword edges.
        for(let i=-1;i<=1;i++){
          const x=18+u*45,y=i*(7+15*u);
          shard(c,x,y,-48*v,-.44*y,7,indigo);
          shard(c,x,y,-44*v,-.44*y,4,cyan);
          shard(c,x,y,-38*v,-.44*y,2,white);
          diamond(c,x,y,3,blue);
        }
        arc(c,21,0,11,r,white,-1.32,2.64,2);
        break;
      case 'zoe':
        for(let i=0;i<4;i++){
          const radius=14+(1-u)*42,a=i*PI*.5-u*1.93;
          arc(c,22,0,radius,radius,violet,a,1.32,5);
          arc(c,22,0,radius,radius,e.color,a,1.32,2);
          diamond(c,22+radius*cos(a),radius*sin(a),4,rose);
        }
        arc(c,22,0,12,12,ink,0,TAU,5);
        arc(c,22,0,11,11,white,.23,4.58);
        break;
      case 'river':
        for(let j=0;j<3;j++){
          const x=23+j*18+18*u;
          arc(c,x,18,6,21,flame,-1.3,2.6,5,.54);
          arc(c,x,18,6,21,gold,-1.3,2.6,2,.54);
          for(const s of [-1,1])shard(c,x,18+s*16,-16,s*6,3,white);
        }
        break;
      case 'sample':
        for(const s of [-1,1]){
          const x=s*(18+12*u),y=-s*13;
          c.save();c.translate(x,y);c.rotate(s*.26);
          const col=s===1?rose:blue;
          box(c,-10,-11,21,23,ink);box(c,-9,-10,19,21,col);
          box(c,-7,-8,15,17,ink);
          for(let i=-1;i<=1;i++)line(c,5*i-1,-5,5*i+1,6,col,2);
          line(c,-6,-3,6,-3,white,2);line(c,-6,3,6,3,white,2);
          c.restore();
        }
        break;
      case 'jessie':
        lens(c,18,0,r,t,blue);
        for(let i=-1;i<=1;i++){
          const x=26+35*u-i*i*6;
          for(const s of [-1,1])shard(c,x,i*12,-14,s*5,3,i?cyan:white);
        }
        break;
      case 'lee':
        for(let j=0;j<3;j++){
          const a=clamp(k*1.6-j*.19);
          if(a>0&&a<1)spectralFist(c,18+47*ease(a),17*(1-j),.87*sin(a*PI),aqua);
        }
        break;
      case 'nikolaos':
        for(let i=0;i<3;i++){
          const x=15+i*10,y=12-i*6-33*sin(PI*k);
          box(c,x-1,y-2,8,19,ink);box(c,x,y,6,15,mint);
          box(c,x+1,y+2,2,11,white);box(c,x,y+12,6,2,gold);
          shard(c,x+3,y,0,-8,5,gold);
          line(c,x+3,y+20,x+3,y+23+15*v,mint);
        }
        break;
      case 'scarlett7':
        for(let i=-1;i<=1;i++){
          const x=35+i*24,y=24-86*v*v-abs(i)*12;
          shard(c,x,y,6,-46*v,5,i===0?gold:cyan);
          diamond(c,x,y,7,ink,i?cyan:gold);
          star(c,x,y,8,12,white);
        }
        break;
      case 'x':
        for(const s of [-1,1]){
          const a=s*.89,x=s*18*u;
          fracture(c,x,0,a,50*v+16,4*v,s>0?rose:cyan);
          for(let i=-3;i<=3;i++)
            box(c,x+i*9-5,i*12*s,7+round(sin(i+t)*4),2,i%2?lilac:white);
        }
        break;
      case 'yang':
        for(const s of [-1,1]){
          const a=s*(.63-u*.86);
          arc(c,-20,s*8,10,7,ink,0,TAU,5);
          arc(c,-20,s*8,10,7,gold,0,TAU,2);
          shard(c,-8,0,49*cos(a),49*sin(a),8,s>0?crimson:blue);
          shard(c,-7,0,48*cos(a),48*sin(a),4,white);
          for(let i=0;i<3;i++)diamond(c,s*(20+27*u),i*14-21-u*20,3,crimson);
        }
        diamond(c,-7,0,5,ink,gold);
        break;
      case 'leo':
        for(let i=-2;i<=2;i++){
          const x=i*16*u,y=-33*sin(k*PI)*(i%2?1:1.36);
          shard(c,i*8,9,x-i*8,y,15*v,ember);
          shard(c,i*8,9,x-i*8,y*.84,8*v,gold);
          diamond(c,x,y,5,gold);
        }
        arc(c,0,9,r,8,gold,0,TAU,2);
        break;
      case 'tony':
        for(let i=-2;i<2;i++){
          const y=[0,0,-18,11,0],x=i*16;
          line(c,x,y[i+2],x+16,y[i+3],crimson,5);
          line(c,x,y[i+2],x+16,y[i+3],white,2);
        }
        for(const s of [-1,1])cross(c,s*r,-28*u,6,mint);
        break;
      case 'seer':
        eye(c,0,-12,round(12+9*sin(k*PI)),k*k);
        for(let i=0;i<3;i++){
          const a=i*TAU/3+u*2.8,r=19+34*v;
          arc(c,0,-12,r,r*.8,flame,a,1.26,2);
          diamond(c,r*cos(a),-12+r*.8*sin(a),4,crimson,gold);
        }
        break;
      case 'leoni':
        for(let i=0;i<4;i++){
          const x=-32+58*u+i*10;
          shard(c,x,-16+i*6,-24,42,6,indigo);
          shard(c,x,-16+i*6,-24,42,3,cyan);
          line(c,x,-16+i*6,x-19,17+i*6,white);
        }
        break;
      case 'lily':
        for(const s of [-1,1]){
          const x=22+u*34,y=s*14;
          coral(c,-4,s*22+12,25*sin(k*PI),-1);
          line(c,x-52,y,x,y,'#07527f',6);
          line(c,x-52,y,x,y,aqua,3);
          diamond(c,x,y,6,'#ff8a8f');
          for(let i=0;i<4;i++)arc(c,x-11*i,y-18*u-i*4,2,2,ice);
        }
        break;
      case 'james':
        for(let i=0;i<12;i++){
          const a=i*PI/6+u*.5;
          diamond(c,r*cos(a),r*sin(a),4,ink,i%3?gold:crimson);
        }
        reliquary(c,0,-10,13+6*v);
        for(const s of [-1,1])line(c,7*s,25,7*s,9,gold,4);
        break;
    }
  }

  class BattleFX {
    static drawElements(c,stage,elements,t=0,fighters=[]) {
      for(const p of elements)stageElement(c,stage,p,reduced?0:t,fighters);
    }

    constructor(colors) {
      this.colors=colors;
      this.palettes=colors.map(palette);
      this.items=[];
      this.xWords=[];
      this.returnTips=new WeakMap();
      this.dazeAt=[0,0];
      this.controlSpan=[{},{}];
      this.time=0;
    }
    add(type,x,y,life,color,extra={}) {
      this.items.push({type,x,y,life,color,age:0,front:true,...extra});
    }
    xWord(key,x=320) {
      this.xWords=this.xWords.filter(w=>w.key!==key);
      this.xWords.push({key,x,age:0,life:key==='phantom'?42:key==='blink'?60:120});
    }
    shatter(x,y,face,strength) {
      const burst={face:face||1,power:strength*(reduced?.66:1)};
      this.add('spill',x,y,35,gold,{...burst,front:false});
      this.add('glassBreak',x,y,29,aqua,burst);
    }
    scatter(x,y,count,palette,speed,gravity=.18) {
      if(reduced) count=Math.ceil(count*.5);
      for(let i=0;i<count;i++) {
        const a=random()*TAU,v=(.38+random()*.62)*speed;
        this.add('spark',x,y,9+round(random()*10),pick(palette),{
          dx:v*cos(a),dy:v*sin(a)-speed*.17,gravity,size:random()<.35?2:1
        });
      }
    }
    update(duel,events=[]) {
      this.time++;
      if(this.xWords.length)this.xWords=this.xWords.filter(w=>++w.age<w.life);
      this.items=this.items.filter(e=>++e.age<e.life);
      if(!duel.freeze){
        for(const group of [duel.projectiles,duel.crates||[]])for(const p of group){
          if(!p.reflected){this.returnTips.delete(p);continue;}
          const prev=this.returnTips.get(p);
          if(prev&&(prev.x!==p.x||prev.y!==p.y)){
            const n=min(4,p.returns||1);
            const connect=point=>{
              this.add('returnWake',prev.x,prev.y,reduced?3:7+n,rallyTint(n),{
                dx:point.x-prev.x,dy:point.y-prev.y,front:false,level:n
              });
              prev.x=point.x;prev.y=point.y;
            };
            // High-speed returns can cross a mirror between two ticks.
            if(p.path&&Number.isFinite(prev.cursor)){
              const dir=p.cursor>prev.cursor?1:-1;
              const start=dir>0?Math.floor(prev.cursor)+1:Math.ceil(prev.cursor)-1;
              for(let i=start;(p.cursor-i)*dir>0;i+=dir)if(p.path[i]?.element)connect(p.path[i]);
            }
            connect(p);
          }
          this.returnTips.set(p,{x:p.x,y:p.y,cursor:p.cursor});
        }
      }
      for(const f of duel.fighters) {
        const dash=f.action?.def?.dash,t=f.action?.time;
        const color=this.colors[f.side];
        if(f.id==='leoni'&&f.action?.haul&&t>=18&&t<=91&&!duel.freeze){
          const h=f.action.haul,dir=h.travel||h.dir;
          if(!reduced||t%3===0){
            const x=f.x+f.face*68;
            this.add('dust',x,f.y-3,12,'#aeccfc',{dx:-dir*2,dy:-1,front:false});
            this.add('spark',x,f.y-6,10,t%2?gold:white,{
              dx:-dir*(3+random()*3),dy:-1-random()*3,gravity:.37,size:2
            });
          }
        }
        if(f.thrown&&!duel.freeze&&!reduced&&this.time%2===0) {
          this.add('spark',f.x,f.y-29+random()*30,9,gold,{
            dx:-f.vx*.4,dy:-f.vy*.3,gravity:.04,size:2,twinkle:true
          });
        }
        const moving=dash&&dash.speed>4&&t>=dash.start&&t<dash.end;
        const retreat=f.action?.def?.retreat&&t>=1&&t<14;
        if(!duel.freeze&&!reduced&&(moving||retreat)&&!(t%(f.route==='Q'?2:3))) {
          // Freeze variant-sensitive limbs at the time of the echo, not "now".
          this.add('echo',f.x,f.y,10,color,{
            front:false,id:f.id,pose:f.pose,face:f.face,progress:f.progress,owner:f.side,
            snapshot:{...f,action:f.action?{...f.action}:null}
          });
        }
        if(f.variant==='draw' && !duel.freeze && this.time%2===0) {
          const a=this.time*2.4;
          this.add('focus',f.x+f.face*41*cos(f.aim),f.y-42+41*sin(f.aim),10,color,{dx:32*cos(a),dy:30*sin(a)});
        }
      }
      for(const p of duel.projectiles) {
        const {color,light}=this.palettes[p.owner];
        if(p.launched===false||p.straight||p.kind==='riverCar') continue;
        if(p.kind==='chicken'||p.kind==='salamander'||p.kind==='particle'||p.kind==='splash'||p.kind==='laserKnife')continue;
        if(p.kind==='beacon' && p.age>=22) {
          this.add('spark',p.x+random()*84-42,p.y+29,20,pick([lilac,white,rose]),{
            dx:random()*2-1,dy:-random()*3-3,gravity:-.09,size:2
          });
        } else if(p.vx && !duel.freeze && p.age%2===0) {
          const trail=p.kind==='arrow'||p.kind==='star'||p.kind==='rift';
          this.add('spark',p.x,p.y+(random()-.5)*p.r*1.7,trail?14:9,trail?pick([color,light]):color,{
            dx:-p.face,dy:random()*2-1,gravity:-.04,size:1,twinkle:trail
          });
        }
      }
      const portals=[],salvo=[];
      for(const e of events) {
        const {x,y,face,move,owner,type,kind}=e, f=duel.fighters[owner];
        if(!f) continue;
        const {color,light}=this.palettes[owner],ultra=move==='ultimate',id=f.id;
        const finisher=e.finisher||e.route?.length>=3;
        const pos={id,owner,face};
        switch(type) {
          case 'link':
            // Leave the defender and the mine warning in front of the crown.
            this.add('synergy',x,y,id==='fei'?12:21,colors[id]||color,{...pos,front:id!=='leo'&&id!=='fei'});
            break;
          case 'hookLatch':
            this.add('flash',x,y,8,ice,{radius:12});
            this.scatter(x,y,7,[gold,ice,blue],5);
            break;
          case 'twinStaff':
            this.scatter(x,y,12,[gold,crimson,peach],5,.08);
            this.add('staffBlow',x,y,16,crimson,{final:true,front:false});
            break;
          case 'barLock':
            this.add('barStrike',x,y,e.interrupt?17:10,aqua,{...pos,interrupt:e.interrupt});
            break;
          case 'bottleBreak':
            this.shatter(x,y,face,.48);
            break;
          case 'haul':{
            if(id!=='leoni')break;
            const stage=e.phase,wet=stage==='quake';
            const bx=stage==='fish'?f.x:x+(stage==='scrape'?face*23:0);
            const by=stage==='seize'?y-40:stage==='fish'?f.y-78:stage==='toss'?f.y:y;
            this.add('haulBeat',bx,by,wet?26:stage==='toss'?17:12,blue,{
              ...pos,face:stage==='scrape'?e.dir:face,phase:stage,front:stage==='seize'||stage==='scrape'
            });
            if(wet){
              this.add('fault',x,y,83,blue,{power:.92,wet,front:false});
              this.add('rubble',x,y,54,blue,{power:.82,wet});
              this.scatter(x,y-4,22,[cyan,blue,ice],6,.24);
            }
            break;
          }
          case 'groundSmash': {
            const power=clamp(e.charge||0);
            this.add('fault',x,y,82+round(64*power),blue,{
              power,front:false,platform:e.platform,home:e.platform?.x
            });
            this.add('rubble',x,y,58,blue,{power});
            this.scatter(x,y-4,9+round(12*power),[white,gold,cyan],5+3*power,.34);
            break;
          }
          case 'plungeLand': {
            const deck=f.platform,col=plungeColor(id,e.laser);
            if(id==='x'){
              const power=reduced?.13:.56,at=x+face*21;
              this.add('fault',at,y,73,blue,{power,front:false,platform:deck,home:deck?.x});
              this.add('rubble',at,y,49,blue,{power,front:false});
            }else this.add('plungeLand',x,y,16,col,{...pos,laser:e.laser,deck,home:deck?.x,front:false});
            this.scatter(x,y-3,10,[white,col,e.laser?blue:gold],5,.35);
            break;
          }
          case 'beast':
            if(e.active){
              this.scatter(x,y,14,[crimson,flame,gold],5,-.17);
            } else if(e.reason!=='finish'){
              this.add('revert',x,y-12,16,gold,{front:false});
            }
            break;
          case 'drain':
            if(e.amount>0)this.add('drain',max(16,min(624,x-face*56)),max(106,y-5),28,crimson,{amount:e.amount});
            break;
          case 'interrupt':
            this.items=this.items.filter(item=>item.owner!==owner||item.move!=='ultimate');
            this.add(type,x,y,16,e.tie?lilac:crimson,{...pos,tie:e.tie});
            this.scatter(x,y,10,[e.tie?lilac:crimson,white,gold],5,.02);
            break;
          case 'guardBreak':
            this.add(type,x,y,17,crimson,pos);
            if(e.greatsword||e.panLaunch){
              this.add('shock',x,y,17,cyan,{...pos,face:-face,front:false});
              this.scatter(x,y,8,[lilac,blue,gold],6,.29);
            }
            this.scatter(x,y,9,[cyan,white,gold],4);
            break;
          case 'grab':
            this.add('grip',x,y,10,kind==='crate'?gold:color,{...pos,kind});
            this.scatter(x,y,5,[gold,white],2);
            break;
          case 'throw':
            this.add('launchWake',x,y,11,kind==='crate'?gold:color,{...pos,pitch:e.pitch,front:false});
            this.scatter(x,y,7,[white,gold],4,.12);
            break;
          case 'shatter':
            this.add('splinters',x,y,23,gold,pos);
            this.scatter(x,y,12,[gold,white,flame],5);
            break;
          case 'drop':
            if(kind==='fighter')this.scatter(x,y,5,[gold,white],3);
            break;
          case 'bounce': case 'spring': {
            const [light,core]=stageLights[duel.stage]||stageLights[0];
            this.add(type,x,y,reduced?6:14,light,{element:e.element,front:false});
            this.scatter(x,y,6,[light,core,white],3,.1);
            break;
          }
          case 'pulse': {
            const [light,core]=stageLights[duel.stage]||stageLights[0];
            this.add(type,x,y,19,light,{core,radius:e.radius,front:false});
            this.scatter(x,y,12,[light,white,gold],4,-.12);
            break;
          }
          case 'frozen':case 'burn':case 'poison':
            this.controlSpan[owner][type]=e.duration;
            this.add(type,x,y,reduced?9:18,type==='frozen'?ice:type==='burn'?flame:venom);
            break;
          case 'orbitCombo': {
            const tint=id==='tony'?mint:colors[id];
            this.add('flash',x,y,9,tint,{radius:19});
            this.scatter(x,y,reduced?4:11,[tint,white],4,.05);
            break;
          }
          case 'mindGold':
            this.add('flash',x,y,10,gold,{radius:23});
            this.scatter(x,y,12,[gold,white,cyan],4,-.07);
            break;
          case 'daze': case 'mute': case 'bind':
            this.controlSpan[owner][type]=e.duration;
            if(type==='daze')this.dazeAt[owner]=this.time;
            else this.scatter(f.x,f.y-(type==='mute'?74:15),7,[type==='mute'?crimson:rose,white],3,.04);
            break;
          case 'jump':
          case 'land':
            for(let i=0;i<(reduced?4:9);i++) {
              const dx=(i%2?-1:1)*(.6+random()*1.9);
              this.add('dust',x+dx*3,y-2,10+round(random()*8),pick(['#d2cefc','#b995bc','#fff6e4']),{
                dx,dy:-random()*(type==='land'?.6:1.2),front:i%3===0
              });
            }
            break;
          case 'xDrop':
            this.xWord('phantom',x<320?465:175);
            break;
          case 'tickDamage':
            if(e.status==='mindSlam'){
              this.add('shock',x,y+39,18,ember,{...pos,front:false});
              this.scatter(x,y+36,reduced?5:18,[flame,crimson,gold],6,.21);
            }else if(e.status==='goldSlam'){
              this.scatter(x,y+22,reduced?3:8,[gold,white,flame],4,.18);
            }else if(e.status==='bladeStorm'){
              this.add('flash',x,y,6,ice,{radius:14});
              this.scatter(x,y,6,[white,blue,ice],5,.11);
            }
            break;
          case 'phiBank':
            this.add('flash',x,y,7,gold,{radius:13});
            this.scatter(x,y,5,[white,gold,flame],3,.02);
            break;
          case 'xAssist':
            this.xWord(e.hero==='zoe'?'zoe':'fei');
            break;
          case 'attack':
            if(id==='x'&&e.variant==='plunge')this.xWord('plunge');
            if(e.route==='K'&&e.charge>=.25)
              this.add('chargedRelease',x,y,14,color,{...pos,charge:e.charge,front:false});
            if(move==='special'&&!['toss','openBook','diveCannon','spiralUpper','catchBar','throwBar'].includes(e.variant)&&e.route!=='Q'&&e.route!=='P')
              this.add('cast',x,y,10,color,{...pos,front:false,ultra:false});
            if(e.airSuper) this.add('lift',x,y,18,colors[id],{front:false});
            break;
          case 'slip':
            this.add('shock',x,y+10,11,colors[id],{...pos,face:e.retreat?face:-face,front:false});
            this.scatter(x,y+36,9,[colors[id],white,gold],4,.11);
            break;
          case 'switch':
            if(id==='sample'){
              this.add('swapRuler',x,y,16,lilac,{...pos,ruler:e.rulerMode});
              this.scatter(x+face*12,y,5,[gold,rose,cyan],3,.02);
              break;
            }
            this.add('shift',x,y,14,e.gunMode?rose:cyan,{...pos,gun:e.gunMode});
            this.scatter(x+face*20,y,7,[rose,cyan,white],4,0);
            break;
          case 'parryStart':
            this.add('prime',x+face*17,y,10,colors[id],pos);
            break;
          case 'heal':
            this.add('heal',f.x,f.y-12,28,mint);
            break;
          case 'chain':
            this.add('chain',f.x,f.y-42,14,color,{...pos,route:e.route||f.route||'',front:false});
            break;
          case 'orbit':
            this.add('orbit',f.x,f.y-42,15,color,{...pos,front:false});
            break;
          case 'charge':
            if(f.drawing)this.add('gate',f.x+face*42*cos(f.aim),f.y-42+42*sin(f.aim),12,color,{...pos,aim:f.aim});
            else {
              this.add('chargedRelease',x,y,12,gold,{...pos,charge:1,front:false});
              for(const s of [-1,1])this.scatter(x+s*29,y+32,5,[color,gold,white],3,-.1);
            }
            break;
          case 'reload':
            this.add('case',f.x+face*13,f.y-34,22,light,{dx:-face*1.15,dy:-1.3,mag:true});
            break;
          case 'parry':
            this.items=this.items.filter(q=>q.owner!==owner||q.type!=='prime');
            this.add('parry',x,y,20,colors[id],{...pos,returns:e.returns});
            this.scatter(x,y,11,[light,white,gold,color],5,.09);
            break;
          case 'blink':
            if(id==='x'&&e.route==='L'){
              const start=portals[owner];
              if(start!==undefined){
                this.xWord('blink');
                this.add('xTunnel',start,y,20,blue,{width:x-start,front:false});
              }
              portals[owner]=x;
              this.scatter(x,y,10,[lilac,cyan,white],5,.04);
              break;
            }
            if(id==='river') this.add('vanish',x,y,14,gold,{...pos,arrive:portals[owner]!==undefined});
            if(id==='leoni'&&!reduced)this.add('echo',x,f.y,12,color,{
              ...pos,pose:'idle',progress:0,front:false,snapshot:{...f}
            });
            if(portals[owner]!==undefined) {
              this.add('link',x,y,9,color,{width:portals[owner]-x,front:false});
            }
            portals[owner]=x;
            if(id==='zoe'&&e.route==='L')this.add('gate',x,y,15,color,{...pos,portal:true,front:false});
            else if(id!=='river'&&id!=='leoni') this.add(id==='jessie'?'gate':'warp',x,y,12,color,pos);
            this.scatter(x,y,10,[color,ice,white],4,0);
            break;
          case 'rapierReady':
            if(e.count===window.YangRapier.threshold){
              this.add('rapierImpact',f.x,f.y-42,16,colors.yang,{...pos,index:2,final:true,front:false});
              this.scatter(f.x,f.y-42,14,[white,gold,crimson,lilac],6,-.07);
            }
            break;
          case 'swing':
            if(['tesla','plunge','gloveJab','gravityUpper','spiralUpper','redRush','detectives'].includes(e.variant))break;
            if(ultra&&(id==='leoni'||id==='yang')||kind==='rapier')break;
            if(id==='jiahui'&&['dartHeavy','dartJab','lasso'].includes(e.variant))break;
            if(id==='fei'||id==='zenith')break;
            if(id==='steve'&&(e.variant==='snap'||e.route==='P'))break;
            if(e.route==='K'&&f.charge>=.5){
              const reach=e.reach*(f.variant==='knee' ? .82:.9);
              this.add('flash',x+face*reach,y,8,gold,{radius:round(12*f.charge)});
              this.scatter(x+face*reach,y,6,[color,gold,white],4);
            }
            if(ultra&&id==='james'){
              this.add('beastBurst',x,f.y,17,gold,{...pos,move,radius:e.reach,front:false});
              break;
            }
            if(ultra&&id==='x')this.add('tear',x+face*33,y,13,color,{...pos,angle:f.action?.time<16 ? .61 : f.action?.time<24?-.7:.04});
            this.add('arc',x,y,e.variant==='cleave'?16:e.variant==='rapid'?6:ultra?12:move==='light'?8:10,color,{
              fencing:e.fencing,index:e.index,last:e.last,hand:e.hand,
              ...pos,move,aim:e.aim,route:e.route,reach:e.reach,ruler:e.rulerMode??f.rulerMode,variant:e.variant||f.variant,foot:f.y,flurry:f.flurry||0,finisher,final:e.finisher||f.action?.time>35,
              up:move==='light'&&e.variant!=='cross'||ultra&&f.progress>.41||
                finisher&&f.action?.hitIndex===1
            });
            break;
          case 'fire': {
            if(e.effect==='phiOrb'){
              this.scatter(x,y,4,[white,gold,flame],2,-.06);
              break;
            }
            if(kind==='phi'){
              this.add('flash',x,y,9,gold,{radius:20});
              break;
            }
            if(kind==='goldWheel'){
              this.scatter(x,y,6,[gold,white,'#ffea82'],3,-.08);
              break;
            }
            if(kind==='sodaBottle'||kind==='sodaBubble')break;
            if(kind==='gravity'||kind==='pyre'||kind==='beacon'||kind==='ruler'||kind==='trap'||e.effect==='gravityWell') break;
            if(e.straight){
              if(salvo[owner])break;
              salvo[owner]=true;
              this.add('railBurst',x,f.y-42,10,railColor[e.tier],{...pos,tier:e.tier});
              break;
            }
            if(kind==='laserKnife'){
              this.add('flash',x,y,6,rose,{radius:11});
              this.scatter(x,y,5,[white,rose,gold],3,.02);
              break;
            }
            if(kind==='bottle'){
              this.scatter(x,y,6,[white,aqua,gold],3,.21);
              break;
            }
            if(kind==='splash'||kind==='shaker'){
              if(salvo[owner])break;
              salvo[owner]=true;
              this.scatter(x,y,7,[aqua,blue,white],4,.14);
              break;
            }
            if(e.effect==='broadside'){
              if(salvo[owner])break;
              salvo[owner]=true;
              const gun=window.feiGuns?.(f.action?.time??8)?.[0];
              if(Number.isFinite(gun?.portX)){
                const u=f.x+f.face*gun.portX,v=f.y+gun.portY;
                this.add('spentShell',u,v,39,gold,{
                  dx:-f.face*gun.dx*3.8,dy:-6.9+gun.dy,front:false
                });
                this.scatter(f.x+f.face*gun.x,f.y+gun.y,3,[gold,flame,ice],3.5);
              }
              break;
            }
            if(kind==='ball'&&e.route==='K'){
              this.scatter(x,y,6,[gold,white,flame],4);
              break;
            }
            if(kind==='particle'){
              this.add('flash',x,y,5,color,{radius:7});
              this.scatter(x,y,3,[color,white],2.5,0);
              break;
            }
            if(kind==='chicken'||kind==='salamander'){
              const wet=kind==='salamander';
              this.add('launchWake',x,y,10,wet?cyan:gold,{...pos,pitch:wet?-.17:-.78,front:false});
              this.scatter(x,y,7,wet?[cyan,blue,white]:[gold,flame,white],3);
              break;
            }
            if(e.route==='P'&&kind==='singularity'){
              this.add('gravityLock',x,y,15,rose,{front:false});
              break;
            }
            const aim=f.aim||0;
            const barrel=id==='leo'?53:41;
            const mx=f.x+face*barrel*cos(aim),my=f.y-42+barrel*sin(aim);
            if(e.effect==='scatter'||e.effect==='pistol') {
              if(salvo[owner])break;
              salvo[owner]=true;
              const fan=e.effect==='scatter';
              this.add(fan?'fan':'muzzle',mx,my,fan?11:5,fan?rose:cyan,{...pos,aim});
              this.scatter(mx,my,fan?9:4,[rose,cyan,white],4);
              this.add('case',f.x+face*17,f.y-42,24,gold,{dx:-face*1.48,dy:-3.2});
              break;
            }
            if(kind==='ball'||kind==='truck') {
              this.scatter(x,y,14,[colors[id],white,gold],6);
              this.add('flash',x,y,10,colors[id],{radius:kind==='truck'?45:32});
              break;
            }
            if(e.finisher&&['arrow','blast','rift'].includes(kind))
              this.add('release',x,y,11,color,{...pos,kind,aim});
            this.scatter(x,y,kind==='bullet'?3:6,[color,white,gold],3);
            const muzzle=kind==='bullet'||kind==='shell';
            if(muzzle) {
              const long=id==='leo',px=long||id==='sample'?mx:x;
              const py=long||(id==='sample'&&aim)?my:y;
              this.add('muzzle',px,py,5,color,{...pos,heavy:kind==='shell'||long,aim});
              this.add('case',f.x+face*17,y,25,gold,{dx:-face*(.9+random()),dy:-2-random()*2});
            } else if(kind==='arrow') {
              this.add('gate',x,y,ultra?17:13,color,{...pos,portal:ultra,aim});
            } else {
              this.add('flash',x,y,6,color,{radius:kind==='star'?9:15});
            }
            break;
          }
          case 'explode':
          case 'hit':
          case 'block':
          case 'ko': {
            if(e.effect==='phiOrb'&&type!=='ko'){
              const tint=type==='block'?cyan:gold;
              this.add('flash',x,y,6,tint,{radius:9});
              for(let i=0;i<5;i++){
                const a=i*TAU/5-PI/2;
                this.add('spark',x,y,9,i%2?tint:white,{dx:3*cos(a),dy:3*sin(a),gravity:0,size:2});
              }
              break;
            }
            if(kind==='gravity'&&type==='hit'){
              // Do not stack a full-screen shock on every six-frame pulse.
              this.add('flash',x,y,5,color,{radius:8});
              this.scatter(x,y,3,[lilac,white,rose],2,.07);
              break;
            }
            if(!kind&&e.variant==='tesla'&&type==='hit'){
              this.add('teslaHit',x,y,12,blue,{strong:e.route==='JK'||e.route==='JJJ'});
              break;
            }
            if(e.straight&&type!=='ko'){
              const col=type==='block'?blue:railColor[e.tier];
              this.add('flash',x,y,7,col,{radius:e.tier===1?14:9});
              this.scatter(x,y,4,[col,white,ice],4,.08);
              break;
            }
            if(type==='hit'&&e.coating==='element'){
              const status=events.find(q=>q.attacker===owner&&['burn','frozen'].includes(q.type));
              const col=e.dazed?gold:status?.type==='burn'?flame:status?ice:cyan;
              this.add('elementHit',x,y,16,col,{...pos,dazed:e.dazed});
              this.scatter(x,y,8,[col,white],6,.09);
              break;
            }
            if(kind==='laserKnife'&&type!=='ko'){
              this.add('knifeBurst',x,y,type==='block'?10:17,rose,{...pos,blocked:type==='block'});
              break;
            }
            if(kind==='bottle'&&type!=='ko'){
              this.shatter(x,y,face,type==='block'?.66:1);
              break;
            }
            if(kind==='splash'&&type!=='ko'){
              this.add('flash',x,y,5,aqua,{radius:6});
              this.scatter(x,y,2,[blue,ice,white],4,.26);
              break;
            }
            if(e.bladeStagger){
              this.add('flash',x,y,5,ice,{radius:e.bladeStagger+4});
              this.scatter(x,y,e.bladeStagger,[white,ice,cyan],5,.14);
            }
            if(ultra&&id==='leoni'&&type==='hit'&&f.action?.haul)break;
            if(ultra&&id==='zenith'&&type==='hit'&&f.action?.staffCatch&&f.action.time>=33){
              const final=!!e.finisher;
              this.add('staffBlow',x,final?y:floor,final?17:10,crimson,{final});
              this.scatter(x,y,final?14:6,[gold,crimson,peach,white],final?7:4,.29);
              break;
            }
            if(kind==='rapier'||e.fencing){
              const final=e.route==='U'&&e.index===9||e.fencing&&e.index===4;
              this.add('rapierImpact',x,y,final?17:7,colors.yang,{
                ...pos,index:e.index||0,final,auto:e.route==='rapier',blocked:type==='block'
              });
              this.scatter(x,y,final?13:4,[ice,white,crimson],final?7:3,.09);
              break;
            }
            if(kind==='ruler'){
              this.add('rulerImpact',x,y,15,blue,{...pos,blocked:type==='block'});
              this.scatter(x,y,8,[gold,cyan,white],4,.21);
              break;
            }
            if(kind==='particle'){
              if(e.throughGuard){
                const target=duel.fighters[1-owner];
                const old=this.items.find(q=>q.type==='passShield'&&q.owner===owner);
                const edge=target?.beast?-37:-12;
                if(old)Object.assign(old,{x,y,age:0,edge,face});
                else this.add('passShield',x,y,12,color,{...pos,edge});
              }else this.add('flash',x,y,6,color,{radius:10});
              this.scatter(x,y,4,[color,white,light],3,.04);
              break;
            }
            if(e.bulletGuard){
              // Keep a volley readable as one shield rather than a stack
              // of shield icons, while each bullet still sheds a spark.
              const guard=this.items.find(q=>q.type==='bulletGuard'&&q.owner===owner);
              if(guard)Object.assign(guard,{x,y,age:0,face});
              else this.add('bulletGuard',x,y,11,blue,pos);
              this.scatter(x,y,4,[blue,ice,white],3,.06);
              break;
            }
            if(e.guardBreak)break;
            if(id==='sample'&&type==='hit'&&!e.finisher&&!e.air&&!e.motion&&events.some(q=>q.type==='paint'&&q.owner===owner))break;
            if(id==='james'&&ultra&&e.finisher){
              this.add('flash',x,y,10,gold,{radius:26});
              this.scatter(x,y,8,[crimson,gold,white],5);
              break;
            }
            if(type==='explode'&&kind==='trap'){
              this.add('sulphur',x,y,20,gold,{front:false});
              this.scatter(x,y-16,12,[gold,flame,white],5,.15);
              break;
            }
            if(kind==='chicken'||kind==='salamander') {
              const wet=kind==='salamander';
              this.add('splash',x,y,16,wet?cyan:gold,{...pos,kind});
              this.scatter(x,y,10,wet?[cyan,blue,white]:[gold,flame,white],4);
              break;
            }
            if(kind==='crate') {
              if(type==='block')this.add('flash',x,y,7,blue,{radius:15});
              break;
            }
            const blocked=type==='block', hard=type==='ko'||e.damage>=12||finisher&&!blocked;
            const tint=blocked?blue:hard?gold:color, radius=blocked?12:hard?25:17;
            if(e.motion&&!blocked)this.add('lift',x,y,17,colors[id],{front:false});
            if(e.air&&!blocked)this.add('air',x,y,11,colors[id],{...pos,strong:e.route==='AK'});
            if((kind==='ball'&&e.route!=='K'||kind==='truck')&&type!=='ko') {
              for(const front of [false,true])this.add('detonate',e.projectileX??x,e.projectileY??y,
                kind==='ball'?31:26,colors[id],{...pos,front,kind});
            } else if(e.finisher&&!blocked) {
              this.add('impact',x,y,22,colors[id]||color,{...pos,front:false});
              this.add('finish',x,y,12,colors[id]||color,pos);
            } else this.add('flash',x,y,hard?11:7,tint,{radius});
            this.scatter(x,y,hard?16:blocked?7:10,blocked?[blue,ice,white]:[tint,color,white,gold,red],hard?7:4.7);
            if(!blocked&&(hard||ultra)) this.add('shock',x,y,14,color,{...pos,front:false});
            break;
          }
        }
      }
      // Leave the brush on the top layer even when a third hit triggers
      // the falling ruler in the same tick.
      for(const e of events)if(e.type==='paint'){
        this.add('paint',e.x,e.y,16,lilac,{
          face:e.face,paint:e.paint,rulerMode:e.rulerMode
        });
      }
    }

    draw(c,duel,front) {
      const t=this.time;
      if(!front&&duel.elements)BattleFX.drawElements(c,duel.stage,duel.elements,t,duel.fighters);
      if(duel.crates)for(const p of duel.crates) {
        if(p.reflected&&p.state==='flying'){
          if(front)reflected(c,p);else returnPath(c,p);
        }
        if((p.state==='held'||p.state==='flying')===front)cargo(c,p,reduced?0:t);
      }
      let shaded=false;
      for(const f of duel.fighters) {
        if(f.id==='jiahui'&&f.variant!=='buddhaSpin')jiahuiFX?.action(c,f,t,front);
        if(!front&&f.bottlePull)bottleTether(c,f,duel.fighters[1-f.side]);
        if(f.rapier)f.rapiers.forEach((blade,i)=>orbitRapier(c,f,duel.fighters[1-f.side],front,blade,i));
        if(f.id==='seer')seerAura(c,f,front);
        if(f.mindLift)lifted(c,f,front);
        if(f.system==='orbit')psycheMotion(c,f,front);
        if(f.id==='steve'&&f.action)shakerWake(c,f,front);
        if(f.id==='zenith'&&f.action&&f.route!=='U'&&f.variant!=='plunge')staffSwing(c,f,front);
        if(f.hookSpin)hookOrbit(c,f,front);
        if(front&&f.id==='fei'&&f.route==='L'&&f.action)hookFlight(c,f,duel.fighters[1-f.side]);
        weaponWake(c,f,front);
        if(f.route==='Q'&&f.action)rush(c,f,f.action.time,front);
        if(!front&&f.route==='P'&&f.action)orbitPower(c,f,duel.fighters[1-f.side]);
        if(f.action?.name!=='ultimate') continue;
        if(f.id==='james'&&f.action.time>=14&&!f.beast)continue;
        if(!front&&!shaded) {
          const k=pulse(f.action.time+1,0,f.action.def.length,9);
          speedLines(c,f,f.action.time,k,colors[f.id]);
          shaded=true;
        }
        if(f.id==='jiahui'&&f.variant==='buddhaSpin')jiahuiFX?.action(c,f,t,front);
        cinematic(c,f,duel.fighters[1-f.side],front);
      }
      if(!front)for(const f of duel.fighters)if(f.bar)cocktails(c,f,duel.fighters[1-f.side]);
      const guest=duel.fighters[0].steveAssist||duel.fighters[1].steveAssist;
      if(!front){
        xTitlesDraw(c,this.xWords,guest?.age<40||duel.fighters.some(h=>h.zhou||h.variant==='spray'));
        const rising=duel.fighters.find(h=>h.variant==='spiralUpper'&&h.action);
        if(rising)upperTitle(c,rising.action.time);
      }
      if(front)for(const h of duel.fighters)if(h.xDrop)phantomDive(c,h.xDrop);
      if(!front&&guest){
        const split=duel.fighters.some(h=>h.zhou&&h.zhou.age>=h.zhou.impact-17&&h.zhou.age<=h.zhou.impact+19);
        guestCall(c,guest,split);
        for(const h of duel.fighters)if(h.steveAssist)steveGuest(c,h.steveAssist);
      }
      for(const p of duel.projectiles){
        const caster=p.originalOwner??p.owner;
        projectile(c,p,this.palettes[caster],front,t,duel.fighters[caster].id);
      }
      for(const f of duel.fighters) actor(c,f,this.palettes[f.side],t,front);
      for(const e of this.items) {
        if(e.front!==front) continue;
        const {color,age:a,dx,dy}=e, k=a/e.life, fade=1-k;
        c.save();
        c.translate(round(e.x),round(e.y));
        c.globalAlpha*=min(1,fade*2.2);
        switch(e.type) {
          case 'frozen':case 'burn':case 'poison':arrowBurst(c,e,k);break;
          case 'railBurst':railBurst(c,e,k);break;
          case 'elementHit':elementHit(c,e,k);break;
          case 'teslaHit':teslaHit(c,e,k);break;
          case 'plungeLand':plungeLand(c,e,k);break;
          case 'xTunnel':xTunnel(c,e,k);break;
          case 'synergy':skillLink(c,e,k);break;
          case 'staffBlow':staffBlow(c,e,k);break;
          case 'knifeBurst':knifeBurst(c,e,k);break;
          case 'barStrike':barStrike(c,e,k);break;
          case 'spill':spill(c,e,k);break;
          case 'glassBreak':glassBreak(c,e,k);break;
          case 'rapierImpact':rapierImpact(c,e,k);break;
          case 'haulBeat':haulBeat(c,e,k);break;
          case 'fault':fault(c,e);break;
          case 'rubble':rubble(c,e);break;
          case 'paint':paintStroke(c,e,k);break;
          case 'rulerImpact':rulerImpact(c,e,k);break;
          case 'swapRuler': {
            c.scale(e.face,1);
            for(let i=0;i<3;i++){
              const t=i*.35+ease(k)*1.5;
              arc(c,0,0,31+3*i,33+2*i,pigment[i][3],t,2.1,2);
            }
            if(e.ruler){
              const r=43,u=-1.46+1.51*ease(k);
              for(let j=0;j<12;j++){
                const b=u-j*.105;
                const m=j%3?3:8;
                line(c,r*cos(b),r*sin(b),(r-m)*cos(b),(r-m)*sin(b),j%3?ice:gold,2);
              }
              star(c,r*cos(u),r*sin(u),6*fade,7*fade,white);
            } else reticle(c,32,0,24-13*ease(k),rose,.7*k);
            break;
          }
          case 'returnWake':
            c.globalAlpha*=fade;
            line(c,0,0,dx,dy,e.level>2?crimson:indigo,round((5+2*e.level)*fade)+1);
            line(c,0,0,dx,dy,color,round((2+2*e.level)*fade)+1);
            line(c,0,0,dx,dy,white,round(1+fade*(e.level-1)));
            break;
          case 'passShield':passShield(c,e,k);break;
          case 'chargedRelease':chargedRelease(c,e,k);break;
          case 'beastBurst': beastBurst(c,e,k); break;
          case 'drain': beastDrain(c,e,k); break;
          case 'revert':
            for(let i=0;i<10;i++){
              const angle=i*TAU/10+k*.77;
              diamond(c,54*fade*cos(angle),51*fade*sin(angle),3,ruby,gold);
            }
            arc(c,0,0,54*fade,56*fade,gold,0,TAU,2);
            break;
          case 'interrupt': interrupt(c,e,k); break;
          case 'guardBreak': case 'bulletGuard': guardSigil(c,e,k); break;
          case 'splinters': splinters(c,e,k); break;
          case 'grip': {
            const f=duel.fighters[e.owner],target=f.carry?.box||duel.fighters[1-e.owner];
            if(!f.carry)break;
            c.translate(round(target.x-e.x),round(target.y-e.y)-(e.kind==='crate'?0:46));
            grip(c,e,k);
            break;
          }
          case 'launchWake': launchWake(c,e,k); break;
          case 'splash': splash(c,e,k); break;
          case 'gravityLock': gravityLock(c,12+a); break;
          case 'pulse': {
            const r=e.radius*ease(k+.06);
            c.globalAlpha*=fade;
            arc(c,0,0,r,r*.19,e.core,0,TAU,5);
            arc(c,0,0,r,r*.19,white,0,TAU,2);
            for(const s of [-1,1]) {
              c.save();c.scale(s,1);
              arc(c,0,0,r,r*.69,color,-1.36,1.39,4);
              arc(c,0,0,r-2,r*.69,white,-1.28,1.19,2);
              if(!reduced)for(let j=0;j<4;j++) {
                const x=r*cos(j*.25),y=-r*.69*sin(j*.25);
                shard(c,x,y,-27*fade,7*j*fade,4,color);
              }
              c.restore();
            }
            break;
          }
          case 'bounce': case 'spring': {
            const jump=e.type==='spring',d=reduced?6:round(24*ease(k));
            const p=e.element;
            const offset=p.vertical?p.y-e.y:p.x-e.x;
            if(p.vertical)c.rotate(PI/2);
            const lo=max(-d,offset-p.half),hi=min(d,offset+p.half);
            box(c,lo,-1,hi-lo+1,3,white);
            if(!reduced)for(const s of [-1,1]) {
              if(jump)line(c,0,-d,s*10,7-d,color,3);
              else diamond(c,s>0?hi:lo,0,3,color);
            }
            if(!jump)star(c,0,0,5*fade,10*fade,white);
            break;
          }
          case 'impact': impact(c,e,k); break;
          case 'sulphur':
            plume(c,0,0,k,gold,45);
            for(let i=-2;i<=2;i++) {
              const h=(68-14*abs(i))*sin(k*PI);
              shard(c,i*9,0,i*5,-h,11*fade,ember);
              shard(c,i*9,0,i*5,-h*.8,7*fade,gold);
            }
            break;
          case 'finish':
            flare(c,0,0,round(38*fade),color,.25,10);
            break;
          case 'tear':
            fracture(c,0,0,e.angle,88*fade+16,round(7*fade),a%4<2?cyan:rose);
            break;
          case 'release': {
            c.scale(e.face,1);
            if(e.aim)c.rotate(e.aim);
            c.globalAlpha*=.77*fade;
            if(e.id==='lily')arc(c,4,0,12,18+8*k,color,-1.4,2.8,4);
            else if(e.kind==='arrow') gateArrow(c,36*ease(k),0,70);
            else if(e.kind==='blast') {
              for(let i=0;i<3;i++) arc(c,16+i*9,0,9,32-i*7,flame,0,TAU,3);
            } else if(e.id==='x') {
              fracture(c,28,0,.69,64,5,rose);
              fracture(c,28,0,-.69,64,5,cyan);
            } else {
              crescent(c,0,0,42,53,-1.5,3,8,k,cyan,white);
            }
            break;
          }
          case 'echo':
            c.scale(e.face,1);
            if(e.id===duel.fighters[0].id && e.id===duel.fighters[1].id && e.owner===1)
              c.filter='hue-rotate(140deg)';
            c.globalAlpha*=(e.snapshot?.variant==='slip' ? .48:.32)*fade;
            drawFighter(c,e.id,e.pose,t-a,e.progress,e.snapshot);
            for(let i=0;i<4;i++) box(c,e.snapshot?.action?.def?.retreat?-7+i*4:-25-i*4,-61+i*12,32,2,color);
            break;
          case 'spentShell':spentShell(c,e);break;
          case 'case': {
            const u=dx*a,v=min(floor-e.y,a*dy+.22*a*a), len=e.mag?8:3;
            const x=u+len*cos(a*.67),y=v+len*sin(a*.67);
            if(e.mag) line(c,u,v,x,y,shadow,5);
            line(c,u,v,x,y,color,2);
            box(c,u,v,2,1,white);
            break;
          }
          case 'spark': {
            const x=a*dx*(1-.25*k),y=a*dy+e.gravity*a*a*.5;
            line(c,x,y,x-dx*fade*1.9,y-(dy+a*e.gravity)*fade*1.9,color,e.size);
            if(e.size>1) box(c,x,y,1,1,white);
            if(e.twinkle&&a>=4&&a<=6) star(c,x,y,2,2,white);
            break;
          }
          case 'focus':
            line(c,dx*fade,dy*fade,dx*(fade+.13),dy*(fade+.13),color);
            break;
          case 'dust':
            c.globalAlpha*=.62*fade;
            oval(c,dx*a,dy*a,4+3*k,2+3*k,color);
            box(c,dx*a+dx*3,dy*a-5,2,2,white);
            break;
          case 'arc': {
            const f=duel.fighters[e.owner];
            // Follow the weapon through the lunge and stop when interrupted.
            if(f.pose==='ko'||f.pose==='hurt'&&k>.35) break;
            c.translate(round(f.x-e.x),round(f.y-e.foot));
            swing(c,e,k);
            break;
          }
          case 'chain': {
            const n=max(2,e.route.length),r=18+ease(k)*27;
            const rising=e.route.endsWith('K');
            c.scale(e.face,rising?-1:1);
            for(let i=0;i<n;i++) {
              const angle=i*TAU/n+k*.87;
              arc(c,0,0,r,r*.84,color,angle,TAU/n*.6,2);
              diamond(c,cos(angle)*r,sin(angle)*r*.84,3,e.route[i]==='J'?color:gold);
            }
            for(let i=0;i<3;i++) {
              const x=-28-i*9-24*ease(k),y=11*i-12;
              shard(c,x,y,-22*fade,8,3,i%2?white:color);
            }
            break;
          }
          case 'orbit': {
            const f=duel.fighters[e.owner];
            c.translate(round(f.x-e.x),round(f.y-e.y)-42);
            const r=36+21*fade*fade, a1=.6+2.1*k;
            arc(c,0,0,r,r*.46,color,a1,1.74,2,.27);
            diamond(c,r*cos(a1),r*(.46*sin(a1)+.27*cos(a1)),4,e.id==='scarlett7'?gold:color);
            break;
          }
          case 'prime': case 'parry': deflect(c,e,k); break;
          case 'shift': {
            const f=duel.fighters[e.owner],u=e.gun?ease(k):1-ease(k);
            c.translate(round(f.x-e.x),round(f.y-e.y)-42);
            c.scale(e.face,1);
            for(let i=-4;i<=4;i++) {
              const x=23-(1-u)*i*5,y=i*7*(1-u*.77);
              box(c,x-8,y,13+7*sin(i+2*a),2,i%2?color:white);
            }
            if(e.gun)reticle(c,33,-3,32-16*ease(k),rose,k*.78);
            else crescent(c,2,0,47,46,1.43,-3.1,8,k,cyan,white);
            break;
          }
          case 'fan': {
            // Match the five short-range pellets and end the wake at 8 ticks.
            c.scale(e.face,1);
            if(e.aim)c.rotate(e.aim);
            const w=min(89,a*12+7),h=w*.43;
            if(a<=5)flare(c,0,0,18*fade,rose,.22);
            for(let j=-2;j<=2;j++) {
              const y=j*h*.5;
              shard(c,0,j,w*.79,y*.79,4*fade,j%2?cyan:rose);
              line(c,w*.62,y*.62,w*.83,y*.83,white,1);
            }
            if(a>=5)arc(c,w-8,0,9,h,rose,-1.32,2.64,2);
            break;
          }
          case 'detonate': detonation(c,e,k); break;
          case 'vanish': vanish(c,e,k); break;
          case 'lift': lift(c,e,k); break;
          case 'air': {
            const r=12+27*ease(k);
            arc(c,0,0,r,r*.61,color,0,TAU,3,e.strong ? .56:-.56);
            if(e.strong)arc(c,0,0,r*.94,r*.4,white,0,TAU,2,-.58);
            for(let j=0;j<4;j++) {
              const a=j*PI/2+.7;
              diamond(c,r*cos(a),r*sin(a),4,j%2?gold:color);
            }
            break;
          }
          case 'shock': {
            const r=12+39*ease(k);
            c.scale(e.face,1);
            c.globalAlpha*=fade;
            arc(c,0,0,r,r,color,-1.49,2.85,2);
            arc(c,0,0,r+5,r+5,white,-.62,1.25);
            for(let j=-2;j<=2;j++) shard(c,r-6,j*9,24*fade,j*8,2,color);
            break;
          }
          case 'muzzle': {
            c.scale(e.face,1);
            if(e.aim)c.rotate(e.aim);
            const w=(e.id==='sample'?16:e.heavy?20:13)*fade;
            glow(c,4,0,18,13,color);
            for(const s of [-1,1]) shard(c,0,0,w*.54,s*w*.78,5,e.id==='sample'?lilac:gold);
            shard(c,1,0,w,0,7,color);
            shard(c,0,0,w*.84,0,4,white);
            break;
          }
          case 'link':
            c.globalAlpha*=.7*fade;
            box(c,0,-1,e.width,2,ice);
            for(let i=0;i<9;i++) {
              const x=e.width*((i*.37+k)%1);
              box(c,x,(i-4)*4,Math.sign(e.width)*min(24,abs(x)),1,color);
            }
            break;
          case 'gate': {
            if(e.aim)c.rotate(e.aim*e.face);
            if(e.portal) {
              lens(c,0,0,15+11*ease(k),a,e.id==='lily'?colors.lily:e.id==='zoe'?colors.zoe:cyan);
              break;
            }
            const h=12+20*ease(k),w=4+7*ease(k);
            arc(c,0,0,w,h,color,0,TAU,2);
            arc(c,0,0,w+3,h+3,white,a*.16,3.3);
            for(let i=0;i<4;i++) {
              const angle=a*.16+i*PI/2;
              diamond(c,w*cos(angle),h*sin(angle),2,white);
            }
            break;
          }
          case 'warp':
            glow(c,0,0,18,50,color);
            for(let i=-3;i<=3;i++) {
              const h=(46-abs(i)*6)*fade;
              box(c,i*(2+3*k),-h+4*sin(i+t),i?2:4,h*2,i?color:white);
            }
            break;
          case 'cast': {
            const f=duel.fighters[e.owner];
            c.translate(round(f.x-e.x),round(f.y-e.y)-42);
            c.scale(e.face,1);
            windup(c,e,k);
            break;
          }
          case 'heal':
            for(let i=-1;i<=1;i++) {
              const x=i*23,y=-a*2-8*sin(i*4);
              box(c,x-4,y-1,9,3,color);
              box(c,x-1,y-4,3,9,color);
              box(c,x-1,y-1,3,3,white);
            }
            break;
          case 'flash': flash(c,e,k); break;
        }
        c.restore();
      }
      if(front)for(const f of duel.fighters) {
        if(f.zhou)window.ZhouArt?.draw(c,f.zhou,reduced,!f.side||!duel.fighters[0].zhou,guest?.age<40);
        if(f.daze)dazed(c,f,t-this.dazeAt[f.side],this.controlSpan[f.side].daze);
        if(f.pose!=='ko'&&f.pose!=='win') {
          if(f.frozen||f.burn||f.poison)arrowsOnTarget(c,f,t,this.controlSpan[f.side]);
          if(f.bind)bound(c,f,this.controlSpan[f.side],t);
          if(f.mute||f.silence||f.barLocked)silence(c,f,this.controlSpan[f.side]);
          if(f.scorch>0)scorchMark(c,f);
          if(f.exposed>0)goldenMark(c,f);
          if(f.lLock>0)knifeSeal(c,f);
        }
        if(f.aiming)sight(c,f,t,f.side===1&&duel.fighters[0].aiming,duel.elements);
      }
    }
  }
  window.BattleFX=BattleFX;
})();
