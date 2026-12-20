// A low-orbit sparring deck, painted once at the game's native resolution.
(() => {
  'use strict';
  const {sin, cos, sqrt, abs, max, min, round, floor} = Math;
  const clamp = v => max(0,min(v,1));
  const still = typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W=640, H=360;
  let plate;

  // Repeatable, tileable value noise for the dust lanes, weather and metal.
  let seed=27477;
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const field=Float32Array.from({length:16384},random);
  function noise(x,y) {
    const i=floor(x),j=floor(y),a=i&127,b=(i+1)&127,c=(j&127)<<7,d=((j+1)&127)<<7;
    let u=x-i,v=y-j;
    u*=u*(3-2*u);v*=v*(3-2*v);
    return (field[a+c]*(1-u)+field[b+c]*u)*(1-v)+(field[a+d]*(1-u)+field[b+d]*u)*v;
  }
  function clouds(x,y) {
    return noise(x,y)*.47+noise(x*2.3+5,y*2.3)*.27+noise(x*5.6,y*5.6)*.16+
           noise(x*11.5,y*11.5)*.1;
  }

  const limb=x=>875-sqrt(748*748-(x-385)*(x-385));
  const sun=201, dawn=limb(sun)-2;
  function vista(c) {
    const image=c.createImageData(W,H),pixels=image.data;
    // Only the aperture is visible. The jambs and sill cover the rest.
    for(let x=61;x<W-61;x++) {
      const edge=limb(x),dx=x-sun;
      const top=max(0,floor(196-sqrt((min(x,W-1-x)-61)/.0047)));
      for(let y=top;y<243;y++) {
        const h=y-edge,dy=y-dawn,dist=sqrt(dx*dx+dy*dy);
        const bloom=1/(1+dist*dist*.0014);
        let r,g,b;
        if(h<0) {
          // Twist the dust lane before sampling its small filaments.
          const u=x/77,v=(y+x*.2)/46;
          const bend=clouds(u,v)*1.8,warp=clouds(v+11,u-4);
          const n=clouds(u+bend,v+warp);
          const band=clamp(1.2-abs(v-3.5+.54*sin(x*.015)+bend*.78)*.8);
          const density=clamp((n-.3)*2.4)*band;
          const w=density*density*1.4;
          const pink=clamp(1.1-abs(x-291)/150);
          const filaments=max(0,.11-abs(n-.54))*band*3.8;
          const halo=1/(1+h*h*.0025);
          r=7+15*n+w*(43+94*pink)+filaments*39+halo*25;
          g=9+13*n+w*(35+39*(1-pink))+filaments*18+halo*85;
          b=32+34*n+w*160+filaments*68+halo*133;
          if(random()<.012) {
            const star=random()**3*185+15;
            r+=star;g+=star;b+=star*1.3;
          }
          if(dist<13) {r=255;g=235;b=167}
        } else {
          // Foreshortening compresses the cloud belts towards the horizon.
          const u=x*.017,v=sqrt(h)*.82+x*.003;
          const w=clouds(u*.7,v*.7);
          const terrain=clouds(u+w*1.6,v-w*.94);
          const ice=clouds(u+terrain*2.7+4,v*1.44+w*1.6);
          const cloud=clamp((ice-.46)*5.4);
          const land=clamp((terrain-.48)*15);
          const light=clamp(1.06-h*.012-abs(dx)*.00072);
          const haze=clamp(1-h*.032);
          const twilight=.22+.78*light;
          r=12+(7+cloud*116+land*16)*twilight+22*haze;
          g=14+(58+cloud*118+land*21)*twilight+64*haze;
          b=44+(141+cloud*44-land*19)*twilight+47*haze;
          if(terrain>.5&&terrain<.56&&random()<.1&&h>38) {
            const lamp=random()*94;
            r+=lamp;g+=lamp*.76;b+=lamp*.52;
          }
        }
        const rim=1/(1+h*h*.16);
        const flare=clamp(1-abs(dy)*.49)*clamp(1-abs(dx)*.006);
        r+=rim*145+288*bloom+flare*112;
        g+=rim*142+137*bloom*bloom+flare*64;
        b+=rim*194+bloom*44+flare*49;
        if(abs(h)<.91){r=212+70*bloom;g=253;b=255}
        const shade=1-.44*clamp((y-184)/61)-.34*clamp((84-y)/60);
        const dither=(random()-.5)*7+((x+y)%2?1:-1)*2;
        const i=4*(x+W*y);
        pixels[i]=round((r*shade+dither)/5)*5;
        pixels[i+1]=round((g*shade+dither)/5)*5;
        pixels[i+2]=round((b*shade+dither)/5)*5;
        pixels[i+3]=255;
      }
    }
    c.putImageData(image,0,0);
  }

  const ink='#07081d', midnight='#10112c', plum='#211e42', navy='#161839';
  const steel='#393c70',lit='#686b9e',violet='#9794d1';
  const teal='#2a84ad',aqua='#65eeff',ice='#dcffff',amber='#ffaf62';
  function rect(c,x,y,w,h,col) {
    c.fillStyle=col;
    c.fillRect(round(x),round(y),round(w),round(h));
  }
  function line(c,x,y,x1,y1,col,size=1) {
    const n=max(1,round(max(abs(x1-x),abs(y1-y)))),d=floor(size/2);
    c.fillStyle=col;
    for(let i=0;i<=n;i++)
      c.fillRect(round(x+(x1-x)*i/n)-d,round(y+(y1-y)*i/n)-d,size,size);
  }
  function flare(c,x,y,col,n) {
    rect(c,x-n,y,2*n+1,1,col);rect(c,x,y-n,1,n*2+1,col);
    rect(c,x,y,1,1,ice);
  }

  // An orbital habitat. Draw the far wall of each tilted ring first so the
  // spindle, service decks and radial walkways correctly overlap one another.
  function habitat(c) {
    const X=449,Y=133;
    function point(x,y,w,h,col) {
      rect(c,X+x+y*.18,Y+y-x*.18,w,h,col);
    }
    function ring(r,front) {
      for(let i=-r;i<=r;i++) {
        const j=sqrt(r*r-i*i)*.24*(front?1:-1);
        point(i,j-1,2,8,ink);
        point(i,j,2,5,front?plum:steel);
        point(i,j,2,1,i<0?'#fcc0ad':'#908bd3');
        if(i%6!==0)point(i,j+1,2,1,i<0?lit:steel);
        if(front && i%3===0)point(i,j+4,2,1,i%2?aqua:amber);
        if(i%12===0) {
          point(i,j-2,3,9,ink);point(i,j-2,2,3,lit);
        }
      }
    }
    ring(61,false);
    for(const s of [-1,1]) {
      for(let i=0;i<46;i++) {
        point(s*i,6+i*.09,2,3,ink);
        point(s*i,6+i*.09,2,1,lit);
        point(s*i,-4-i*.11,2,3,midnight);
      }
      for(let i=0;i<15;i++)point(s*(39+i),-1,2,7,ink);
      point(s*44,-14,1,17,midnight);point(s*44,-14,1,1,amber);
    }
    for(let j=-42;j<=43;j++){
      const w=abs(j),r=w>32?1:w>24?3:w>15?6:w>10?9:12;
      point(-r,j,r*2+1,2,ink);
      point(-r,j,r*.64,1,j%4?lit:plum);
      if(w<27)point(-r+1,j,1,1,'#eeab9b');
      if(w<22&&j%5===1)point(2,j,2,1,aqua);
      if(w===28||w===18||w===10||w===6) {
        for(let x=-r-4;x<=r+4;x++) {
          const y=j+2*cos(x*.12);
          point(x,y,2,4,ink);point(x,y,2,1,x<0?'#ffd1bd':lit);
          if(x%3===0)point(x,y+2,1,1,teal);
        }
      }
    }
    ring(61,true);
    for(const x of [-38,-29,25,34]) {
      const y=sqrt(61*61-x*x)*.24;
      point(x,y,6,8,ink);
      point(x,y,6,2,lit);point(x,y,1,6,violet);
      point(x+3,y+4,2,1,amber);
    }
    point(-7,-31,1,10,ink);
    point(6,-26,1,9,ink);
    point(6,22,1,12,ink);
    point(-1,-43,2,2,amber);
  }

  function windowFrame(c) {
    // One side of the curved pressure seal and the angled braces above it.
    for(let y=0;y<=250;y++) {
      const x=62+.0047*max(0,197-y)**2;
      const edge=y<65?navy:steel;
      const u=round(y-.0024*(197-y)**2)+146;
      rect(c,0,y,x+1,1,ink);
      if(x>75) {
        rect(c,18,y,x-69,1,midnight);
        rect(c,21,y,x-76,1,y%9<2?ink:navy);
        rect(c,x-57,y,4,1,steel);rect(c,x-60,y,2,1,ink);
      }
      rect(c,x-50,y,37,1,midnight);rect(c,x-47,y,31,1,plum);
      rect(c,x-41,y,14,1,navy);rect(c,x-35,y,6,1,ink);
      rect(c,x-25,y,4,1,edge);
      rect(c,x-15,y,4,1,edge);rect(c,x-4,y,4,1,edge);
      rect(c,x,y,1,1,lit);
      if(u%51<42) {
        rect(c,x-12,y,4,1,teal);rect(c,x-11,y,2,1,y<65?'#3784b6':aqua);
        rect(c,x-8,y,12,1,'#49bbff24');
      } else {
        rect(c,x-42,y,37,1,ink);
        rect(c,x-38,y,20,1,u%51===43?lit:steel);
        rect(c,x-20,y,11,1,u%51===43?lit:plum);
        if(u%51===46||u%51===47) {
          rect(c,x-25,y,3,2,violet);
          rect(c,x-17,y,5,2,amber);
        }
      }
      if(y<70&&u%51===1)rect(c,x-18,y,2,1,lit);
    }
    // Reflection on the two outer panes.
    for(let j=0;j<33;j++) {
      const x=177+j;
      line(c,x,52,x-97,227,j<4||j>11?'#99e5ff0d':'#99e5ff02');
    }
    // Bundled conduits terminate behind the side columns.
    for(let i=0;i<3;i++) {
      for(let y=0;y<=122;y++) {
        const x=8+i*7+71*(1-y/122)**2;
        rect(c,x,y,5,1,ink);
        rect(c,x+2,y,2,1,plum);
        if(y%9<2)rect(c,x,y,4,1,steel);
      }
    }
    for(let j=0;j<3;j++) {
      const y=71+j*7;
      line(c,30,y,117,y-66,ink,6);
      line(c,30,y,117,y-66,steel,2);
      line(c,30,y+2,117,y-64,navy);
    }
    rect(c,112,0,13,24,ink);rect(c,114,0,8,20,steel);
    rect(c,115,0,5,18,navy);
    rect(c,0,0,31,47,navy);
    rect(c,9,0,13,46,ink);
    for(let n=0;n<5;n++)rect(c,11,9*n,8,7,plum);
    rect(c,25,0,1,48,steel);
    // Tapered armored columns and recessed cooling fins.
    for(let y=44;y<=269;y++) {
      const a=clamp((129-y)/34),b=clamp((y-194)/28);
      const x=21+14*a+25*b-max(0,56-y);
      rect(c,0,y,x+5,1,ink);rect(c,0,y,x,1,plum);
      rect(c,x-3,y,3,1,steel);rect(c,x,y,1,1,lit);
      rect(c,x-14,y,8,1,navy);rect(c,x-7,y,1,1,ink);
      if((y+7)%42<4) {
        rect(c,0,y,x,1,ink);rect(c,x-9,y,10,1,steel);
      }
    }
    rect(c,0,50,25,25,midnight);rect(c,1,52,22,22,steel);
    rect(c,3,53,18,20,ink);
    for(let i=0;i<6;i++)rect(c,5,55+i*3,14,2,plum);
    for(let i=0;i<3;i++)rect(c,6,56+i*3,10-i*3,1,i?teal:amber);
    rect(c,3,82,25,13,ink);rect(c,4,83,23,3,lit);
    rect(c,7,88,16,4,'#7d3a48');rect(c,9,89,12,2,amber);
    rect(c,5,96,17,1,steel);
    for(let i=0;i<11;i++) {
      const x=i<2?6:1;
      rect(c,x,107+i*7,12,6,ink);
      line(c,x,111+i*7,x+10,108+i*7,steel);
    }
    rect(c,4,188,9,26,ink);rect(c,7,190,4,22,'#884536');
    rect(c,8,190,2,22,amber);
    for(let i=0;i<4;i++)rect(c,5,192+i*5,7,1,midnight);
    for(let i=0;i<3;i++) {
      rect(c,23+i*5,226,4,17,ink);rect(c,24+i*5,227,1,15,lit);
    }
    for(let n=0;n<3;n++){
      rect(c,2,222+n*8,16,7,midnight);
      rect(c,3,223+n*8,14,1,steel);
      rect(c,5,224+n*8,9,2,plum);
    }
    for(let i=0;i<4;i++)line(c,3+i*8,259,11+i*8,249,i%2?'#9f6046':midnight,5);
    rect(c,0,261,59,10,ink);rect(c,0,261,55,2,steel);
    rect(c,25,265,21,2,teal);rect(c,27,265,17,1,ice);
  }
  function sill(c) {
    rect(c,0,243,W,29,ink);
    rect(c,0,243,W,1,steel);
    rect(c,0,245,W,2,'#272c54');
    for(let x=0;x<W;x+=32) {
      rect(c,x,251,30,16,midnight);
      rect(c,x+2,251,26,1,steel);
      rect(c,x+5,254,21,8,ink);
      for(let j=0;j<5;j++)line(c,x+6+j*4,260,x+8+j*4,255,plum,2);
      rect(c,x,264,30,1,steel);
    }
    for(let x=0;x<W;x+=80) {
      rect(c,x+2,247,76,1,teal);
      rect(c,x+7,247,6,1,'#7ddcfb');
      rect(c,x-4,240,8,30,ink);
      rect(c,x-4,240,8,2,lit);
      rect(c,x-3,244,6,17,plum);
      rect(c,x-3,244,2,14,steel);
      rect(c,x-1,245,2,4,amber);
    }
    rect(c,0,268,W,1,lit);
    rect(c,0,269,W,1,steel);
  }

  function deck(c) {
    // Brushed steel, with soft reflection pools under the two arches.
    const panel=c.createImageData(W,53);
    for(let y=0;y<53;y++) {
      const v=(y/53),brushed=random()*6;
      for(let x=0;x<W;x++) {
        const i=(x+y*W)*4;
        const h=(1-v)*10+brushed+noise(x*.03,y*.35)*13+random()*6;
        const seam=floor((x-320)/(48+v*49));
        const t=h+(seam&1?2:0);
        const side=1/(1+((abs(x-320)-266-55*v)/31)**2);
        const mid=1/(1+((x-320)/115)**2);
        panel.data[i]=23+t+mid*11;
        panel.data[i+1]=20+t+side*27+mid*8;
        panel.data[i+2]=50+t*1.12+side*38+mid*15;
        panel.data[i+3]=255;
      }
    }
    c.putImageData(panel,0,271);
    for(let i=-7;i<=7;i++) {
      const x=320+48*i,X=320+97*i;
      line(c,x+2,271,X+2,324,lit);
      line(c,x,271,X,324,'#13122e',2);
    }
    for(const y of [274,281,294,314]) {
      rect(c,0,y,640,1,ink);
      rect(c,0,y+1,640,1,'#79719d');
      const pitch=48+49*(y-271)/53;
      for(let i=-6;i<=6;i++){
        const x=320+pitch*i;
        for(const s of [-1,1]) {
          rect(c,x+s*6,y+3,2,2,navy);
          rect(c,x+s*6,y+3,1,1,violet);
        }
      }
    }
    for(let i=0;i<465;i++) {
      const x=random()*W,y=271+random()*43;
      rect(c,x,y,1+random()*5,1,random()>.58?'#c5bded38':'#13132650');
    }
    // A recessed orbital emblem around the central sparring mark.
    for(let x=-147;x<=147;x++){
      const h=sqrt(1-(x/147)**2);
      for(const s of [-1,1]) {
        rect(c,320+x,301+s*h*12,1,2,'#272449');
        rect(c,320+x,301+s*h*12,1,1,'#8381ad');
        if(abs(x)<133&&abs(x)>25)rect(c,320+x,301+s*h*10,1,1,'#5b73a7');
      }
    }
    for(const s of [-1,1]){
      line(c,320,292,320+s*42,301,'#8c8ab3');
      line(c,320,310,320+s*42,301,'#8c8ab3');
      line(c,320,295,320+s*21,301,'#5595b9');
      line(c,320,307,320+s*21,301,'#5595b9');
    }
    rect(c,0,316,W,8,navy);rect(c,0,323,W,1,lit);
    for(let i=0;i<=80;i++) {
      const x=8*i;
      rect(c,x,317,i%5?1:2,i%5?2:5,i%5?'#555987':'#749fc8');
    }
    rect(c,318,316,5,7,amber);
    // Reinforced front lip. Staggered bays repeat below the measuring strip.
    rect(c,0,324,W,36,ink);
    for(let i=0;i<8;i++){
      const x=i*80;
      rect(c,x+2,325,76,26,navy);
      rect(c,x+2,325,76,1,violet);
      rect(c,x+5,327,70,4,steel);
      rect(c,x+6,331,68,1,lit);
      rect(c,x+9,333,62,13,ink);
      for(let n=0;n<12;n++) {
        const x0=x+12+5*n;
        rect(c,x0,336,3,19,midnight);rect(c,x0,336,1,13,plum);
      }
      for(let n=0;n<3;n++) {
        const x0=x+(i%2?15:55)+4*n;
        line(c,x0,353,x0+4,346,steel,2);
      }
      for(const side of [-1,1]) {
        const x0=x+40+33*side;
        rect(c,x0-3,332,7,25,ink);
        rect(c,x0-2,332,5,20,plum);
        rect(c,x0+1,333,1,14,steel);
        rect(c,x0-1,335,2,2,lit);
        rect(c,x0-1,342,2,2,lit);
      }
      rect(c,x+20,327,40,7,ink);
      rect(c,x+23,328,34,4,teal);
      rect(c,x+25,329,30,2,aqua);
      rect(c,x+27,329,26,1,ice);
      rect(c,x+13,325,54,11,'#429bfc16');
      rect(c,x+29,343,22,7,ink);
      rect(c,x+32,345,16,2,'#844344');
      rect(c,x+36,345,8,1,amber);
      rect(c,x+3,357,74,1,plum);
      rect(c,x-1,332,3,14,plum);
      rect(c,x,333,1,6,lit);
    }
  }

  function paint() {
    const layer=document.createElement('canvas');
    layer.width=W;layer.height=H;
    const c=layer.getContext('2d');
    vista(c);
    habitat(c);
    sill(c);
    windowFrame(c);
    c.save();c.translate(W,0);c.scale(-1,1);windowFrame(c);c.restore();
    deck(c);
    return layer;
  }

  const stars=[[96,141],[143,101],[152,157],[192,112],[228,93],[249,130],
    [275,97],[316,111],[371,88],[409,104],[467,95],[507,85],[534,128],[562,144]];
  function flyby(c,x,y) {
    line(c,x-24,y+4,x-4,y,'#84dfff66');
    rect(c,x-7,y,10,2,midnight);
    rect(c,x-2,y-1,9,2,midnight);
    rect(c,x-3,y-2,4,1,lit);
    rect(c,x+1,y-1,4,1,ice);
    rect(c,x-6,y-2,2,3,plum);
    rect(c,x-9,y,3,1,aqua);
    rect(c,x-7,y,1,1,ice);
  }
  window.drawStation=function(c,tick=0) {
    if(!plate)plate=paint();
    c.save();
    c.imageSmoothingEnabled=false;
    c.drawImage(plate,0,0);
    const t=still?0:floor(tick);
    for(const [x,y] of stars) {
      const k=sin(t*.029+x*7);
      c.globalAlpha=.56+k*.38;
      flare(c,x,y,x%2?'#88b7ff':'#f7b7fe',k>.89?2:1);
    }
    const x=round((t*.31+153)%750);
    if(x>=94&&x<404) {
      c.globalAlpha=.84*min(1,(x-94)/38,(404-x)/38);
      flyby(c,x,round(173-x*.19));
    }
    c.globalAlpha=.55+.3*sin(t*.045);
    for(let i=0;i<8;i++){
      rect(c,26+i*80,329,28,2,ice);
      const blink=(floor(t/14)+i)%8;
      if(blink<3)rect(c,39+i*80,345,3,1,ice);
    }
    if(t%130<10||t%130>17&&t%130<25)flare(c,441,90,'#ff697b',2);
    c.restore();
  };
})();
