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

  // A ring is cut in half at its depth plane, so a star travels behind the
  // player and back into view. Only the filled stars count as stored charges.
  function satellites(c,f,t,front) {
    const scar=f.id==='scarlett7', count=f.orbits??0;
    if(!scar && !count) return;
    const w=scar?43:34, h=scar?14:11;
    const radius=w+(f.pose==='ultimate'?6*sin(f.progress*PI):0);
    const start=front?PI:0, alpha=c.globalAlpha;
    for(let j=0;j<(scar?3:1);j++) {
      const roll=scar?t*.006+j*PI/3:-.25;
      const u=cos(roll), v=sin(roll);
      const color=scar?(j===1?gold:cyan):'#ff98ef';
      c.fillStyle=color;
      c.globalAlpha=alpha*(scar?(front ? .39:.72):.34);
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
          c.globalAlpha=alpha*(1-i*.15);
          if(i) box(c,px,py,2,2,color);
          else {
            glow(c,px,py,9,9,color);
            if(scar) {
              diamond(c,px,py,4,gold);
              star(c,px,py,5,6,white);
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

  function shield(c,f,t,color) {
    const ready=f.parry>0, flash=f.block>0;
    c.save();
    c.translate(18,0);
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
  function actor(c,f,pal,t,front) {
    if(f.pose==='ko') return;
    c.save();
    c.translate(round(f.x),round(f.y)-42);
    c.scale(f.face,1);
    const {color,light}=pal;
    if(f.id==='scarlett7'||f.id==='zoe') satellites(c,f,t,front);
    if(front && f.pose==='guard') shield(c,f,t,color);
    if(f.variant==='draw') {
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
    }
    if(front && f.reload>0) {
      // Tiny segmented loading arc, kept off the face and primary weapon.
      const k=clamp(1-f.reload/72);
      arc(c,-16,21,9,9,shadow,0,TAU,3);
      arc(c,-16,21,9,9,color,-PI/2,k*TAU,2);
      for(let i=0;i<3;i++) box(c,-20+3*i,18,2,6,i<k*3?white:gold);
    }
    if(!front && f.flurry>0 && (f.id==='lee'||f.id==='river')) {
      for(let j=0;j<min(f.flurry,6);j++) {
        const y=20-j*8+2*sin(t*.19+j), x=-19-2*cos(t*.14+j);
        shard(c,x,y,-8-j*2,3,2,j>3?white:color);
      }
    }
    c.restore();
  }

  function arrow(c,p,pal,t) {
    const {color,dim,light}=pal;
    const charge=clamp(p.charge||0), w=4+round(charge*4);
    const slope=(p.vy||0)/max(1,abs(p.vx));
    glow(c,-10,0,25+12*charge,9+charge*7,color);
    const length=25+charge*23;
    for(const side of [-1,1]) {
      line(c,-15,-15*slope,-23,-23*slope+side*4,color,2);
      shard(c,-2,side*w,8,-side*w,2,light);
      if(charge>.3) {
        const y=side*(5+2*sin(t*.48));
        shard(c,-8,y,-length+10,y*.5-slope*length,2,color);
        line(c,-13,y,-3,0,white);
      }
    }
    line(c,-length,-length*slope,4,0,dim,3);
    line(c,-length,-length*slope,5,0,light);
    shard(c,-2,0,9,0,w,color);
    shard(c,0,0,8,0,3,white);
    if(charge>.94) {
      arc(c,-4,0,6,14,light,-1.18,2.36);
      star(c,2,0,6,8,white);
    }
  }
  function bullet(c,p,pal,t,id) {
    const {color,dim,light}=pal, r=p.r;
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
    for(let i=0;i<3;i++) {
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
  function gravity(c,p,pal,t,id,front) {
    const {color,dim,light}=pal, hole=p.kind==='singularity';
    const r=p.r, a=t*.11, size=r*(.96+.04*sin(t*.4));
    const gate=hole&&id==='jessie', beacon=hole&&id==='sample';
    if(!hole||!front) {
      glow(c,0,0,r*1.48,r*1.48,color);
      oval(c,0,0,size,size,dim);
      oval(c,0,0,size-3,size-3,gate?'#19285e':beacon?'#332c5b':'#240e56');
      oval(c,0,0,size*.64,size*.64,beacon?'#493b76':'#0d082a');
      if(!beacon && !gate) {
        for(let i=0;i<4;i++) {
          const k=i*PI/2+a;
          arc(c,0,0,size+1,size+1,color,k,1.15,2);
          arc(c,0,0,size*.7,size*.7,color,-k,.87,3);
          arc(c,0,0,size*.81,size*.81,white,k,.48,1);
        }
      }
      if(!hole) star(c,0,0,10,10,white);
      if(gate) {
        // Nested vanishing hoops and a spinning bow gate.
        for(let i=0;i<4;i++) {
          const z=(i*.25+t*.031)%1;
          arc(c,0,0,r*.57*z,r*.57*z,i%2?blue:ice,a,4.1);
        }
        for(let i=0;i<8;i++) {
          const k=i*PI/4+a*.38;
          line(c,cos(k)*r,sin(k)*r,cos(k+PI*.75)*r,sin(k+PI*.75)*r,color);
        }
      }
      if(beacon) {
        for(let i=-3;i<=3;i++) {
          const h=Math.sqrt(r*r-i*i*121);
          box(c,i*11,-h,1,2*h,dim);
          box(c,-h,i*11,2*h,1,dim);
        }
        reticle(c,0,0,r,color,a*.33);
        arc(c,0,0,r*.74,r*.74,white);
      }
    }
    if(!front) return;
    if(beacon) {
      const y=r*.76*sin(t*.16);
      reticle(c,0,0,r+3,light);
      box(c,-39,y,78,1,white);
      box(c,-39,y+2,78,1,color);
      for(const side of [-1,1]) {
        for(let i=0;i<3;i++) box(c,side*(24+i*5),-r-8,2,19+i*8,i===1?white:color);
      }
      return;
    }
    if(gate) {
      for(let i=0;i<8;i++) {
        const k=i*PI/4+a*.38;
        diamond(c,(r+4)*cos(k),(r+4)*sin(k),4,i%2?light:gold);
      }
      arc(c,0,0,r+4,r+4,white,a,2.5);
      return;
    }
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
  function barrage(c,p,pal,t,front) {
    const {color}=pal,r=p.r;
    if(!front) {
      glow(c,0,-7,58,79,'#ff6022');
      oval(c,0,r-2,47,6,red);
      for(let i=0;i<5;i++) {
        const k=(t*12+i*43)%168;
        const x=round((i-2)*14);
        shard(c,x,k-143,-9,-21,4,gold);
        line(c,x,k-143,x-5,k-155,white);
      }
    }
    for(let i=-4;i<=4;i++) {
      if(front&&abs(i)<3) continue;
      const x=i*9, h=(front ? .45:1)*(95+23*sin(i+t*.47)-abs(i)*9);
      for(let j=0;j<h;j+=3) {
        const k=1-j/h,u=x+(1-k)*sin(i+j*.13-t*.67)*9;
        const y=r-j-4;
        box(c,u-9*k,y,18*k,4,'#ea3826');
        if(k>.21) box(c,u-6*k,y,12*k,4,'#ff951c');
        if(k>.49) box(c,u-4*k,y,8*k,4,'#ffe856');
      }
    }
    if(front) {
      arc(c,0,r-3,46,6,white,0,PI,2);
      reticle(c,0,0,46,color);
    }
  }
  function projectile(c,p,pal,front,t,id) {
    const {kind,r}=p;
    if(!front && kind!=='singularity' && kind!=='inferno') return;
    c.save();
    c.translate(round(p.x),round(p.y));
    c.scale(p.face||1,1);
    switch(kind) {
      case 'arrow': arrow(c,p,pal,t); break;
      case 'bullet': case 'shell': bullet(c,p,pal,t,id); break;
      case 'star': starShot(c,p,pal,t,id); break;
      case 'orb': case 'singularity': gravity(c,p,pal,t,id,front); break;
      case 'inferno': barrage(c,p,pal,t,front); break;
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
    if(lee && e.move==='ultimate') {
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
  function swing(c,e,k) {
    c.scale(e.face,1);
    if(e.id==='pan'||e.id==='x') sword(c,e,k);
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
    const gun=id==='sample'||id==='nikolaos'||(id==='pan'&&ultra);
    if(gun) reticle(c,0,0,r+8,color,k*.7);
    if(id==='jessie') arc(c,32,0,r*.31,r,color,0,TAU,2);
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

  class BattleFX {
    constructor(colors) {
      this.colors=colors;
      this.palettes=colors.map(palette);
      this.items=[];
      this.time=0;
    }
    add(type,x,y,life,color,extra={}) {
      this.items.push({type,x,y,life,color,age:0,front:true,...extra});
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
      this.items=this.items.filter(e=>++e.age<e.life);
      for(const f of duel.fighters) {
        const dash=f.action?.def?.dash,t=f.action?.time;
        const color=this.colors[f.side];
        if(!duel.freeze && !reduced && dash && dash.speed>4 && t>=dash.start && t<dash.end && !(t%3)) {
          // Freeze variant-sensitive limbs at the time of the echo, not "now".
          this.add('echo',f.x,f.y,10,color,{
            front:false,id:f.id,pose:f.pose,face:f.face,progress:f.progress,owner:f.side,
            snapshot:{...f,action:f.action?{...f.action}:null}
          });
        }
        if(f.variant==='draw' && !duel.freeze && this.time%2===0) {
          const a=this.time*2.4;
          this.add('focus',f.x+f.face*41,f.y-42,10,color,{dx:32*cos(a),dy:30*sin(a)});
        }
      }
      for(const p of duel.projectiles) {
        const {color,light}=this.palettes[p.owner];
        if(p.kind==='inferno') {
          this.add('spark',p.x+random()*84-42,p.y+29,20,pick([gold,white,red]),{
            dx:random()*2-1,dy:-random()*3-3,gravity:-.09,size:2
          });
        } else if(p.vx && !duel.freeze && p.age%2===0) {
          const trail=p.kind==='arrow'||p.kind==='star'||p.kind==='rift';
          this.add('spark',p.x,p.y+(random()-.5)*p.r*1.7,trail?14:9,trail?pick([color,light]):color,{
            dx:-p.face,dy:random()*2-1,gravity:-.04,size:1,twinkle:trail
          });
        }
      }
      const portals=[];
      for(const e of events) {
        const {x,y,face,move,owner,type,kind}=e, f=duel.fighters[owner];
        if(!f) continue;
        const {color,light}=this.palettes[owner],ultra=move==='ultimate',id=f.id;
        const finisher=e.route?.length>=3;
        const pos={id,owner,face};
        switch(type) {
          case 'jump':
          case 'land':
            for(let i=0;i<(reduced?4:9);i++) {
              const dx=(i%2?-1:1)*(.6+random()*1.9);
              this.add('dust',x+dx*3,y-2,10+round(random()*8),pick(['#d2cefc','#b995bc','#fff6e4']),{
                dx,dy:-random()*(type==='land'?.6:1.2),front:i%3===0
              });
            }
            break;
          case 'attack':
            if(ultra||move==='special') this.add('cast',x,y,ultra?17:10,color,{...pos,front:false,ultra});
            break;
          case 'chain':
            this.add('chain',f.x,f.y-42,14,color,{...pos,route:e.route||f.route||'',front:false});
            break;
          case 'orbit':
            this.add('orbit',f.x,f.y-42,15,color,{...pos,front:false});
            break;
          case 'charge':
            this.add('gate',f.x+face*42,f.y-42,12,color,pos);
            break;
          case 'reload':
            this.add('case',f.x+face*13,f.y-34,22,light,{dx:-face*1.15,dy:-1.3,mag:true});
            break;
          case 'parry':
            this.add('parry',x,y,16,color,pos);
            this.scatter(x,y,20,[light,white,gold,color],6,.09);
            break;
          case 'blink':
            if(portals[owner]!==undefined) {
              this.add('link',x,y,9,color,{width:portals[owner]-x,front:false});
            }
            portals[owner]=x;
            this.add(id==='jessie'?'gate':'warp',x,y,12,color,pos);
            this.scatter(x,y,10,[color,ice,white],4,0);
            break;
          case 'swing':
            this.add('arc',x,y,e.variant==='rapid'?6:ultra?12:move==='light'?8:10,color,{
              ...pos,move,reach:e.reach,variant:e.variant||f.variant,foot:f.y,flurry:f.flurry||0,finisher,
              up:move==='light'&&e.variant!=='cross'||ultra&&f.progress>.41||
                finisher&&f.action?.hitIndex===1
            });
            break;
          case 'fire': {
            this.scatter(x,y,kind==='bullet'?3:6,[color,white,gold],3);
            const muzzle=kind==='bullet'||kind==='shell';
            if(muzzle) {
              this.add('muzzle',x,y,5,color,{...pos,heavy:kind==='shell'});
              this.add('case',f.x+face*17,y,25,gold,{dx:-face*(.9+random()),dy:-2-random()*2});
            } else if(kind==='arrow') {
              this.add('gate',x,y,13,color,pos);
            } else {
              this.add('flash',x,y,6,color,{radius:kind==='star'?9:15});
            }
            if(kind==='inferno') this.add('heal',f.x,f.y-12,28,'#74ffa1');
            break;
          }
          case 'hit':
          case 'block':
          case 'ko': {
            const blocked=type==='block', hard=type==='ko'||e.damage>=12||finisher&&!blocked;
            const tint=blocked?blue:hard?gold:color, radius=blocked?12:hard?25:17;
            this.add('flash',x,y,hard?11:7,tint,{radius});
            this.scatter(x,y,hard?16:blocked?7:10,blocked?[blue,ice,white]:[tint,color,white,gold,red],hard?7:4.7);
            if(!blocked&&(hard||ultra)) this.add('shock',x,y,14,color,{...pos,front:false});
            break;
          }
        }
      }
    }

    draw(c,duel,front) {
      const t=this.time;
      for(const p of duel.projectiles)
        projectile(c,p,this.palettes[p.owner],front,t,duel.fighters[p.owner].id);
      for(const f of duel.fighters) actor(c,f,this.palettes[f.side],t,front);
      for(const e of this.items) {
        if(e.front!==front) continue;
        const {color,age:a,dx,dy}=e, k=a/e.life, fade=1-k;
        c.save();
        c.translate(round(e.x),round(e.y));
        c.globalAlpha*=min(1,fade*2.2);
        switch(e.type) {
          case 'echo':
            c.scale(e.face,1);
            if(e.id===duel.fighters[0].id && e.id===duel.fighters[1].id && e.owner===1)
              c.filter='hue-rotate(140deg)';
            c.globalAlpha*=.32*fade;
            drawFighter(c,e.id,e.pose,t-a,e.progress,e.snapshot);
            for(let i=0;i<4;i++) box(c,-25-i*4,-61+i*12,32,2,color);
            break;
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
          case 'parry': {
            const r=15+37*ease(k);
            glow(c,0,0,r*.82,r,cyan);
            for(const s of [-1,1]) {
              line(c,-21*fade,-33*s*fade,21*fade,33*s*fade,color,5);
              line(c,-21*fade,-33*s*fade,21*fade,33*s*fade,white,2);
              arc(c,0,0,r*.52,r,s>0?gold:ice,PI*(s-1)*.5-.88,1.76,2);
            }
            star(c,0,0,34*fade,41*fade,white);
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
            const w=(e.heavy?20:13)*fade;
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
    }
  }
  window.BattleFX=BattleFX;
})();
