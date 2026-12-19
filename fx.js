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


  // Signature attacks read the simulation clock. A paused game or a preview
  // stepped by a single frame will always render the same phase of a move.
  const ink='#08071d',violet='#7f37ff',rose='#ff3188',ember='#ff3821';
  const aqua='#20fcd0',mint='#b7ff5c',indigo='#2245dd';
  const colors={
    pan:cyan,zoe:'#ff5dff',river:'#ffba26',sample:'#ef87ff',lee:aqua,
    nikolaos:mint,scarlett7:'#fff244',jessie:'#57efff',x:'#828bff'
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

  function cinematic(c,f,foe,front) {
    const {id,action,face}=f, t=action.time, k=pulse(t+1,0,action.def.length,7);
    if(!k) return;
    const color=colors[id]||cyan;
    c.save();
    c.translate(round(f.x),round(f.y)-42);
    c.scale(face,1);
    c.globalAlpha*=k;
    const tx=round((foe.x-f.x)*face), ty=round(foe.y-f.y);
    // Each hero has a different anticipation silhouette and a follow-through.
    if(id==='pan') {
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
      } else if(t<13 || t>36&&t<47) {
        const x=36,y=t<13?-9:17;
        flare(c,x,y,12+5*cos(t*.5),color,t*.2,6);
      }
    } else if(id==='river') {
      if(t<14 && !front) {
        for(let i=0;i<5;i++) shard(c,-9,i*7-15,-56+i*7,i*2-4,6,i%2?ember:gold);
      } else if(t>=14 && t<51) {
        const s=clamp((t-14)/7)*clamp((51-t)/8), a=t*.34;
        c.globalAlpha*=s;
        if(!front) {
          arc(c,3,0,58,58,ember,0,TAU,6);
          for(let i=0;i<14;i++) {
            const q=a+i*TAU/14;
            line(c,7+45*cos(q),45*sin(q),7+61*cos(q),61*sin(q),i%2?gold:white,4);
          }
          arc(c,7,0,48,48,gold,0,TAU,3);
        } else {
          for(let i=0;i<2;i++) {
            const q=i*PI-a;
            arc(c,5,0,60,58,gold,q,1.47,7);
            arc(c,5,0,62,60,white,q,.88,3);
            shard(c,5+60*cos(q),58*sin(q),-30*sin(q),30*cos(q),10,flame);
          }
          if(t>=38) {
            const u=(t-38)/13;
            crescent(c,4,0,70,66,-1.5,2.91,13,u,flame,white);
            flare(c,56,4,23*(1-u),gold,.1);
          }
        }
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
          shard(c,23,-57,0,-185,10*q,color);
          line(c,23,-57,23,-226,white,2);
        }
        flare(c,23,-57,19*q,color,t*.1);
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
      if(!front && t>=6&&t<36) {
        for(let i=0;i<6;i++) {
          const a=((t+i*4)%11)/11;
          c.save(); c.globalAlpha*=sin(PI*a)*.92;
          spectralFist(c,20+70*a,(i%2?-1:1)*(18+(i>>1)*15),.85,aqua);
          c.restore();
        }
      }
      if(t>=33&&t<53) {
        const u=clamp((t-38)/5),w=pulse(t,33,53,6),x=32+u*41;
        c.globalAlpha*=w;
        if(!front) {
          for(let i=0;i<4;i++) arc(c,x-i*14,0,11+i*3,30+i*7,i%2?aqua:white,0,TAU,3);
        } else {
          spectralFist(c,x,-1,1.8,aqua);
          if(t>=42) flare(c,x,0,24*w,white,t*.12,6);
        }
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

  function eventHorizon(c,p,front) {
    const age=p.age, u=clamp((age-6)/18), drop=clamp((age-25)/7)**2;
    const y=-44*u+50*drop, r=round(p.r*(.63+.32*ease(age/12))*(1-drop*.38));
    if(!front) {
      glow(c,0,y,r*1.6,r*1.5,rose);
      oval(c,0,y,r,r,'#50158b');
      oval(c,0,y,r-7,r-7,ink);
      for(let i=0;i<4;i++) {
        const a=i*PI/2+age*.19;
        arc(c,0,y,r,r,'#ff3fde',a,1.36,6);
        arc(c,0,y,r-2,r-2,white,a,.97,2);
        arc(c,0,y,r*.72,r*.72,violet,-a,1.25,5);
      }
      for(let j=0;j<26;j++) {
        const a=j*2.4+age*.067,z=1-((age+j*17)%37)/37;
        const dx=r*cos(a),dy=r*sin(a),rad=.2+1.5*z;
        shard(c,dx*rad,dy*rad+y,-dy*.14,dx*.14,3,j%2?rose:white);
      }
      for(let j=0;j<7;j++) {
        const x=(j-3)*12;
        box(c,x,y+20,4,26-y,j%2?rose:violet);
      }
    } else {
      const slope=.26*cos(age*.17);
      arc(c,0,y,r*1.47,r*.23,rose,0,PI,5,slope);
      arc(c,0,y,r*1.44,r*.21,white,0,PI,2,slope);
      if(age>=24) {
        for(const side of [-1,1]) {
          shard(c,side*r,35-74*(1-drop),0,-82,9,'#fc89ff');
          shard(c,side*r,35-74*(1-drop),0,-52,4,white);
        }
      }
    }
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
    if(id==='nikolaos') {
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
  function projectile(c,p,pal,front,t,id) {
    const {kind,r}=p;
    if(!front && kind!=='singularity' && kind!=='gravity' && kind!=='beacon') return;
    c.save();
    c.translate(round(p.x),round(p.y));
    c.scale(p.face||1,1);
    switch(kind) {
      case 'arrow':
        if(p.effect==='giant'||p.finisher) gateArrow(c,0,0,93);
        else arrow(c,p,pal,t);
        break;
      case 'gravity': eventHorizon(c,p,front); break;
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
      const portals=[];
      for(const e of events) {
        const {x,y,face,move,owner,type,kind}=e, f=duel.fighters[owner];
        if(!f) continue;
        const {color,light}=this.palettes[owner],ultra=move==='ultimate',id=f.id;
        const finisher=e.finisher||e.route?.length>=3;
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
            if(move==='special') this.add('cast',x,y,10,color,{...pos,front:false,ultra:false});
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
            if(ultra&&id==='x')this.add('tear',x+face*33,y,13,color,{...pos,angle:f.action?.time<16 ? .61 : f.action?.time<24?-.7:.04});
            this.add('arc',x,y,e.variant==='rapid'?6:ultra?12:move==='light'?8:10,color,{
              ...pos,move,reach:e.reach,variant:e.variant||f.variant,foot:f.y,flurry:f.flurry||0,finisher,final:e.finisher||f.action?.time>35,
              up:move==='light'&&e.variant!=='cross'||ultra&&f.progress>.41||
                finisher&&f.action?.hitIndex===1
            });
            break;
          case 'fire': {
            if(kind==='gravity'||kind==='beacon') break;
            if(e.finisher&&['arrow','blast','rift'].includes(kind))
              this.add('release',x,y,11,color,{...pos,kind});
            this.scatter(x,y,kind==='bullet'?3:6,[color,white,gold],3);
            const muzzle=kind==='bullet'||kind==='shell';
            if(muzzle) {
              this.add('muzzle',x,y,5,color,{...pos,heavy:kind==='shell'});
              this.add('case',f.x+face*17,y,25,gold,{dx:-face*(.9+random()),dy:-2-random()*2});
            } else if(kind==='arrow') {
              this.add('gate',x,y,ultra?17:13,color,{...pos,portal:ultra});
            } else {
              this.add('flash',x,y,6,color,{radius:kind==='star'?9:15});
            }
            break;
          }
          case 'hit':
          case 'block':
          case 'ko': {
            const blocked=type==='block', hard=type==='ko'||e.damage>=12||finisher&&!blocked;
            const tint=blocked?blue:hard?gold:color, radius=blocked?12:hard?25:17;
            if(e.finisher&&!blocked) {
              this.add('impact',x,y,22,colors[id]||color,{...pos,front:false});
              this.add('finish',x,y,12,colors[id]||color,pos);
            } else this.add('flash',x,y,hard?11:7,tint,{radius});
            this.scatter(x,y,hard?16:blocked?7:10,blocked?[blue,ice,white]:[tint,color,white,gold,red],hard?7:4.7);
            if(!blocked&&(hard||ultra)) this.add('shock',x,y,14,color,{...pos,front:false});
            break;
          }
        }
      }
    }

    draw(c,duel,front) {
      const t=this.time;
      let shaded=false;
      for(const f of duel.fighters) {
        if(f.action?.name!=='ultimate') continue;
        if(!front&&!shaded) {
          const k=pulse(f.action.time+1,0,f.action.def.length,9);
          speedLines(c,f,f.action.time,k,colors[f.id]);
          shaded=true;
        }
        cinematic(c,f,duel.fighters[1-f.side],front);
      }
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
          case 'impact': impact(c,e,k); break;
          case 'finish':
            flare(c,0,0,round(38*fade),color,.25,10);
            break;
          case 'tear':
            fracture(c,0,0,e.angle,88*fade+16,round(7*fade),a%4<2?cyan:rose);
            break;
          case 'release': {
            c.scale(e.face,1);
            c.globalAlpha*=.77*fade;
            if(e.kind==='arrow') gateArrow(c,36*ease(k),0,70);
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
            if(e.portal) {
              lens(c,0,0,15+11*ease(k),a,cyan);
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
    }
  }
  window.BattleFX=BattleFX;
})();
