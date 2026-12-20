// Five native 64-pixel emblems for Endless. Geometry, highlights and motion
// are authored on the same grid so they stay sharp at any integer scale.
(() => {
  'use strict';
  const names=['联邦','皇朝','起义军','兄弟会','异星'];
  // Keep roster keys stable. Profile headings use the formal names.
  const fullNames=['联合体','艾克努阿斯皇朝','起义军','太阳兄弟会','异星联盟'];
  const colors=['#746bff','#ffc34a','#24de89','#ff7342','#f24ead'];
  const {sin,cos,round,min,max,abs,PI}=Math;
  const TAU=2*PI;
  const rgb=s=>parseInt(s.slice(1),16);
  const pal=s=>s.split(' ').map(n=>parseInt(n,16));
  const blue=pal('110e50 211482 2a1cc8 3629ee 5545ff 7e7bff b7dcff');
  const gold=pal('532232 963626 cc641e f8a025 ffc444 ffe478 fff6c0');
  const jade=pal('042a39 015041 087043 109954 15c874 57f3a0 a6ffdd');
  const red=pal('501038 92163d c51434 ee2332 ff4331 ff8a46 ffe6ae');
  const pink=pal('360d47 641345 921157 b10c64 d82c81 fd63ad ffafd9');
  const rose=pal('34113f 742151 9b3e67 b75176 da7195 f49bc0 ffd7df');
  const black=0x080820,white=0xfffcf2;
  const art=new Uint32Array(4096), matte=new Uint8Array(4096);
  const still=[], scratch=[];
  function tint(a,b,k) {
    const j=1-k;
    return (round((a>>16)*j+(b>>16)*k)<<16)|
      (round(((a>>8)&255)*j+((b>>8)&255)*k)<<8)|round((a&255)*j+(b&255)*k);
  }
  function dot(c,x,y) {
    x=round(x);y=round(y);
    if(x>=0&&x<64&&y>=0&&y<64) art[y*64+x]=c;
  }
  function row(c,y,x,u) {
    if(y<0||y>=64||x>63||u<0)return;
    art.fill(c,64*y+max(x,0),64*y+min(64,u+1));
  }
  function line(c,x,y,u,v) {
    x=round(x);y=round(y);u=round(u);v=round(v);
    const d=max(abs(x-u),abs(y-v))||1;
    for(let i=0;i<=d;i++)dot(c,x+(u-x)*i/d,y+(v-y)*i/d);
  }
  function path(c,...a) {
    for(let i=2;i<a.length;i+=2)line(c,a[i-2],a[i-1],a[i],a[i+1]);
  }
  function poly(c,...a) {
    let low=63,high=0;
    for(let i=1;i<a.length;i+=2){low=min(low,a[i]);high=max(high,a[i]);}
    for(let y=max(0,round(low));y<=min(63,round(high));y++) {
      const scan=y+.1;
      scratch.length=0;
      for(let i=0,j=a.length-2;i<a.length;j=i,i+=2) {
        if((a[i+1]>scan)===(a[j+1]>scan))continue;
        scratch.push(round(a[j]+(a[i]-a[j])*(scan-a[j+1])/(a[i+1]-a[j+1])));
      }
      scratch.sort((a,b)=>a-b);
      for(let i=1;i<scratch.length;i+=2)row(c,y,scratch[i-1],scratch[i]);
    }
  }
  function disc(c,x,y,r) {
    x=round(x);y=round(y);r=round(r);
    for(let j=-r;j<=r;j++) {
      const width=round(Math.sqrt(r*r-j*j));
      row(c,y+j,x-width,x+width);
    }
  }
  function rotate(angle,x=31.5,y=31.5) {
    const co=cos(angle),si=sin(angle);
    return (draw,c,...points)=>{
      for(let i=0;i<points.length;i+=2) {
        const u=points[i],v=points[i+1];
        points[i]=x+u*co-v*si;points[i+1]=y+u*si+v*co;
      }
      draw(c,...points);
    };
  }
  function star(c,x,y,size) {
    line(c,x-size,y,x+size,y);
    line(c,x,y-size-1,x,y+size+1);
    dot(white,x,y);
    if(size>2)disc(white,x,y,1);
  }
  function union(t,on) {
    const b=blue;
    const y=22-round(on*sin(t*.082));
    // Sapphire crown, table and two pairs of opposing pavilion facets.
    poly(black,32,2,61,17,32,61,2,17);
    poly(b[3],31,3,5,16,16,18);
    poly(b[2],31,3,16,18,12,17);
    poly(b[4],31,3,58,16,48,18);
    poly(b[3],32,5,47,18,17,18);
    poly(b[4],32,4,36,11,20,17);
    path(b[5],5,16,30,3,33,3,49,11);
    path(b[6],20,9,29,4,32,4);
    line(b[5],17,17,26,9);
    poly(b[3],4,18,15,20,30,55);
    poly(b[2],4,18,10,21,22,43);
    poly(b[4],5,18,13,20,16,25);
    poly(b[2],59,18,48,20,34,55);
    poly(b[4],59,18,53,22,40,45);
    poly(b[3],50,21,57,19,42,39);
    line(b[5],58,18,49,20);
    poly(b[1],17,20,46,20,32,58);
    poly(b[2],18,20,31,21,32,54);
    poly(b[3],31,26,44,20,32,56);
    poly(b[4],32,29,39,28,32,49);
    line(b[5],18,21,25,39);line(b[4],43,24,34,51);
    if(on) {
      const h=(t*.35)%31;
      for(const d of [-1,1]) {
        line(b[6],32+d*(13-h*.36),20+h,32+d*(11-h*.36),23+h);
      }
    }
    disc(black,32,y,9);disc(b[1],32,y,8);
    disc(b[6],32,y,7);disc(white,32,y-1,6);
    const points=[];
    for(let i=0;i<10;i++) {
      const a=(i*.2-.5)*PI;
      const r=i%2?3.4:6.5;
      points.push(32+cos(a)*r,y+sin(a)*r);
    }
    poly(red[2],...points);
    poly(red[4],32,y-6,34,y-2,38,y-2,32,y+1,28,y+4,29,y,26,y-2,31,y-2);
    line(red[5],31,y-3,32,y-5);
    if(on&&sin(t*.057)>.3)star(b[6],16,16,2);
  }
  function dynasty(t,on) {
    const g=gold,h=round(on*(1+sin(t*.075)));
    // A rising coronet above a domed sallet.
    poly(g[2],12,8-h,21,8-h,28,6-h,32,3-h,36,6-h,44,8-h,52,8-h,45,19-h,19,19-h);
    poly(g[3],13,8-h,24,9-h,32,4-h,41,9-h,50,9-h,44,15-h,19,16-h);
    poly(g[4],17,9-h,25,9-h,32,5-h,32,13-h,21,15-h);
    path(g[5],12,8-h,22,8-h,28,6-h,32,3-h,37,7-h,47,9-h);
    poly(black,10,31,14,22,18,16,25,12,32,10,39,12,46,16,50,22,54,31,36,29);
    poly(g[3],12,30,15,22,20,16,27,13,33,12,41,15,47,20,52,30,32,25);
    poly(g[4],12,29,17,20,23,15,32,12,41,15,45,20,49,28,32,24);
    poly(g[5],13,29,17,21,23,16,31,13,37,14,29,16,23,20,19,28);
    path(g[6],15,26,17,21,22,16,28,14,33,14);
    path(g[5],31,14,34,14,35,23,32,22,32,15);
    poly(g[5],32,19,35,24,46,27,49,29,32,24,14,30,20,27);
    path(black,11,30,21,28,32,24,43,28,53,30);
    poly(g[2],11,33,20,31,32,27,43,31,53,33,52,39,53,46,43,50,32,51,21,50,11,46);
    poly(g[3],12,33,20,31,32,27,43,31,52,33,51,45,42,48,32,49,21,48,12,45);
    poly(g[4],12,33,20,31,32,27,32,48,22,47,13,44);
    path(g[5],12,33,21,31,32,27,41,31,51,33);
    path(g[6],12,44,23,47,32,48,42,47,51,45);
    for(let j=-2;j<=2;j++) {
      const x=32+j*7,v=30+abs(j)*2,w=46-abs(j)*2;
      line(g[5],x+2,v,x+2,w);
      for(let i=-1;i<=1;i++)line(i===-1?g[1]:black,x+i,v,x+i,w);
      if(on) {
        const glow=.5+.5*sin(t*.12+j);
        line(tint(g[1],g[5],glow*.66),x+1,w-2,x+1,w);
      }
    }
    poly(g[4],23,52,41,52,38,59,26,59);
    poly(g[5],24,52,31,53,33,59,26,58);
    line(g[6],27,58,36,59);
    for(const d of [-1,1]) {
      poly(black,32+d*8,51,32+d*12,51,32+d*8,59);
      poly(g[4],32+d*11,52,32+d*17,50,32+d*10,57);
      line(g[6],32+d*11,52,32+d*15,51);
    }
    if(on&&sin(t*.09)>.03)star(g[6],32,7-h,2);
  }
  function uprising(t,on) {
    const g=jade;
    disc(g[1],31,31,28);disc(g[2],31,31,27);
    disc(g[3],30,30,26);
    poly(g[4],6,24,11,14,17,9,25,6,35,6,41,8,32,8,24,11,15,20);
    path(g[5],6,26,8,19,12,13,21,7,29,5,37,6,42,8);
    path(g[4],52,13,57,23,58,34,55,43,49,51,40,56);
    path(g[5],46,53,51,49,55,43);
    // The flag is cut through the disc. Its free edge responds to the wind.
    // Sample the fabric backwards from each screen column. A row-wise
    // forward transform would leave pinholes on steeper parts of the wave.
    for(let x=5;x<=51;x++) {
      const wave=sin((x-11)*.146+t*.083);
      const ripple=sin((x-10)*.29+t*.052);
      const u=round(18+4.1*wave+1.25*ripple);
      const h=round(19+sin(x*.22+t*.1));
      for(let y=u;y<=u+h;y++) {
        if(x<round(16.9-y*.285)||x>round(56.5-y*.36))continue;
        dot(y===u?g[1]:y===u+h?g[4]:black,x,y);
      }
    }
    poly(g[1],50,16,53,16,37,59,31,59);
    poly(black,50,16,52,16,36,59,32,59);
    path(g[5],53,17,48,31,43,43);
    line(g[2],48,21,42,34);
    disc(black,51,16,2);dot(g[4],51,15);
    if(on) {
      for(let j=0;j<3;j++) {
        const x=round(48-(t*.67+11*j)%40);
        line(g[5],x,23+j*5,x-7,24+j*5);
        dot(g[6],x-9,24+j*5);
      }
    }
  }
  function brotherhood(t,on) {
    const g=gold;
    const angle=t*.0065+.10;
    for(let j=0;j<8;j++) {
      const a=rotate(angle+j*PI*.25);
      const p=j%2?red:g;
      const h=round(on*sin(t*.14+j*2)*1.2);
      a(poly,p[2],-6,-15,-3,-19,-1,-26,2,-29-h,6,-30-h,4,-28-h,4,-22,6,-15);
      a(poly,p[3],-4,-16,-1,-20,0,-26,4,-29-h,3,-26,3,-22,5,-16);
      a(poly,p[4],-3,-16,0,-21,0,-25,3,-29-h,2,-22,4,-18);
      a(path,p[5],-5,-16,-2,-20,0,-26,4,-29-h);
      a(line,p[1],-5,-15,5,-15);
    }
    disc(black,32,32,15);disc(g[2],32,32,14);disc(g[3],32,32,13);
    disc(g[4],31,31,12);
    for(let j=0;j<8;j++) {
      const a=rotate(angle+j*PI*.25);
      a(poly,black,-3,-15,0,-8,2,-15);
      a(path,g[5],1,-11,3,-13,6,-12);
    }
    disc(g[5],31,31,6);disc(g[4],32,32,6);
    disc(g[5],31,31,4);
    if(on) {
      disc(g[6],31,31,round(3+sin(t*.12)*2));
      for(let j=0;j<4;j++) {
        const a=rotate(angle+j*PI*.5+.28);
        a(line,g[6],0,-12,0,-18);
      }
    }
  }
  function alien(t,on) {
    const r=round(on*(2+sin(t*.1)*1.5));
    if(on) {
      disc(pink[2],32,32,6);disc(pink[5],32,32,4);
      poly(white,32,25,35,32,32,39,29,32);line(pink[1],32,29,32,35);
    }
    for(let j=0;j<4;j++) {
      const a=rotate(j*PI*.5);
      for(const d of [-1,1]) {
        const p=d>0?pink:rose;
        const h=round(on*(.5+.5*sin(t*.09+j*1.57)));
        a(poly,p[1],d*(1+r),-2-r,d*(1+r),-28-h,d*(14+h),-15);
        a(poly,p[3],d*(2+r),-5-r,d*(2+r),-27-h,d*(13+h),-15);
        a(poly,p[4],d*(2+r),-7-r,d*(2+r),-26-h,d*(7+r),-18);
        a(poly,p[2],d*(2+r),-5-r,d*(13+h),-15,d*(8+r),-16);
        a(line,p[5],d*(2+r),-27-h,d*(13+h),-15);
        a(line,p[4],d*(1+r),-26-h,d*(1+r),-6-r);
        if(on) {
          a(path,p[6],d*(2+r),-9-r,d*(2+r),-5-r,d*(6+r),-9-r);
          a(dot,p[6],d*(6+r),-16);
        }
      }
    }
  }

  const glyphs=[union,dynasty,uprising,brotherhood,alien];
  const accents=colors.map(rgb);
  let frame;
  function draw(ctx,index,t=0,active=false) {
    if(!Number.isInteger(index)||index<0||index>=glyphs.length)return;
    if(!active&&still[index]) {
      ctx.putImageData(still[index],0,0);
      return;
    }
    if(!active)t=0;
    art.fill(0);
    glyphs[index](t,active?1:0);
    // Native one-pixel ink border and a short stepped shadow.
    for(let i=0;i<4096;i++) {
      matte[i]=art[i]?2:
        art[i-64]||art[i+64]||(i%64&&art[i-1])||(i%64<63&&art[i+1])?1:0;
    }
    const color=accents[index];
    if(active) {
      // Each faction has its own particle path as well as its own body motion.
      for(let i=0;i<7;i++) {
        const a=t*.023+TAU*i/7;
        const age=(t+i*11)%74;
        const z=2*abs(sin(a));
        let x=31.5+cos(a)*29,y=31.5+sin(a)*30;
        if(index===1||index===3) {
          x=32+(i%2?-1:1)*(25+3*sin(a*3));
          y=57-age*.7;
        }
        if(index===2) {
          x=60-age*.8;
          y=31+(i%2?-1:1)*(24+sin(a*3)*4);
        }
        if(index===4) {
          x=32+(i%2?-1:1)*(17+7*cos(a*2));
          y=32+(i%4<2?-1:1)*(19+6*sin(a*2));
        }
        if(z>1.88)star(tint(color,white,.45),round(x),round(y),1);
        else if(z>.63)dot(color,x,y);
      }
    }
    const out=active?(frame??=ctx.createImageData(64,64)):ctx.createImageData(64,64);
    const data=out.data,phase=t%100, pulse=.055+.055*sin(t*.082);
    for(let i=0;i<4096;i++) {
      const x=i%64,y=i>>6;
      let c=art[i],alpha=255;
      if(c&&active&&c!==black) {
        const d=abs(x+y*.51-(phase*1.54-15));
        c=tint(c,white,pulse+(d<2?.65:d<5?.32:d<9?.12:0));
      } else if(!c) {
        if(matte[i])c=black;
        else if(matte[i-64]){c=black;alpha=118;}
        else if(active&&(matte[i+64]||matte[i+1]||matte[i-1])) {
          c=color;alpha=round(45+pulse*600);
        } else alpha=0;
      }
      const j=i*4;
      data[j]=c>>16;data[j+1]=c>>8&255;data[j+2]=c&255;data[j+3]=alpha;
    }
    if(!active)still[index]=out;
    ctx.putImageData(out,0,0);
  }
  window.Factions={names,fullNames,colors,draw};
})();
