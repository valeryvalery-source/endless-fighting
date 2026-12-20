// Native voyage sprites. All edges are rasterised on the source pixel grid.
(() => {
  'use strict';
  const palette = hex => hex.split(' ').map(n=>'#'+n);
  const ink='#0b0920', white='#fffdf1';
  const gold=palette('422034 873c29 c9732d f6ad3f ffd875 fff6b4');
  const foils=[
    '320f31 651337 9b163a d3243d ff4245 ff8968 ffccb0',
    '3f2030 743421 ad551d db8320 ffb82e ffe071 fff9bc',
    '062134 00403e 00604b 008461 0ac684 5af6ac b3fff1',
    '40132b 73202d ab3025 e14b20 ff701d ffa559 ffe1a7',
    '2e1145 53145d 82217b b6248c e535a3 ff79d7 ffd1fa'
  ].map(palette);
  function brush(c){
    function box(color,x,y,w=1,h=1){
      c.fillStyle=color;
      c.fillRect(x,y,w,h);
    }
    function line(color,...xy){
      c.fillStyle=color;
      for(let i=2;i<xy.length;i+=2){
        const x=xy[i-2],y=xy[i-1],dx=xy[i]-x,dy=xy[i+1]-y;
        const len=Math.max(1,Math.abs(dx),Math.abs(dy));
        for(let j=0;j<=len;j++)c.fillRect(Math.round(x+j*dx/len),Math.round(y+j*dy/len),1,1);
      }
    }
    function poly(color,...xy){
      let top=xy[1],bottom=top;
      for(let i=3;i<xy.length;i+=2){
        top=Math.min(top,xy[i]);
        bottom=Math.max(bottom,xy[i]);
      }
      const cross=[];
      for(let y=top;y<bottom;y++){
        cross.length=0;
        for(let i=0,j=xy.length-2;i<xy.length;j=i,i+=2){
          const a=xy[i+1],b=xy[j+1];
          if((a>y)!==(b>y))cross.push(Math.round(xy[i]+(y-a)*(xy[j]-xy[i])/(b-a)));
        }
        cross.sort((a,b)=>a-b);
        for(let j=1;j<cross.length;j+=2)box(color,cross[j-1],y,cross[j]-cross[j-1]+1);
      }
      line(color,...xy,xy[0],xy[1]);
    }
    function disc(color,x,y,rx,ry=rx){
      for(let j=-ry;j<=ry;j++){
        const d=Math.round(rx*Math.sqrt(1-j*j/(ry*ry)));
        box(color,x-d,y+j,d*2+1);
      }
    }
    function gleam(x,y,r){
      box(gold[4],x-r,y,2*r+1,1);
      box(gold[4],x,y-r-1,1,2*r+3);
      box(white,x-r+2,y,2*r-3);
      box(white,x,y-r+1,1,2*r-1);
      box(white,x-1,y-1,3,3);
      if(r>=5)for(const u of [-2,2])for(const v of [-2,2])box(gold[5],x+u,y+v);
    }
    return {box,line,poly,disc,gleam};
  }

  const wordmark={
    E:[31,16,16,30,16,16,31],N:[17,25,25,21,19,19,17],
    D:[30,17,17,17,17,17,30],L:[16,16,16,16,16,16,31],S:[15,16,16,14,1,1,30]
  };
  function wrapper(c,index){
    const {box,line,poly,disc,gleam}=brush(c);
    const g=gold,f=foils[index];
    // The narrow return fold at the right is in shadow.
    poly(ink,8,12,86,12,88,21,88,99,86,107,8,107,6,97,6,23);
    box(f[0],8,15,79,90);
    poly(f[1],81,16,85,20,86,97,81,104);
    line(f[3],84,20,85,96);
    line(f[5],85,41,85,67);
    line(ink,82,18,82,101);
    box(f[3],8,22,4,75);
    box(f[5],8,24,2,67);
    box(f[6],8,32,1,27);
    box(f[2],11,26,1,68);
    box(g[1],13,16,68,89);
    box(g[4],13,16,66,87);
    box(f[1],15,17,63,85);
    box(f[3],16,18,61,83);
    box(f[0],18,20,57,79);
    // Long alternating facets in the foil, broken by a field of stars.
    poly(f[2],16,20,27,24,44,58,16,89);
    poly(f[4],16,20,22,30,35,66,16,85);
    poly(f[5],16,29,19,39,24,64,16,77);
    poly(f[3],16,37,29,70,16,81);
    poly(f[4],76,27,76,81,54,73);
    poly(f[3],76,42,76,95,58,86);
    poly(f[5],76,35,76,54,66,76);
    poly(f[1],17,34,62,21,75,39,17,78);
    poly(f[2],16,59,73,24,16,68);
    poly(f[4],16,62,70,29,16,65);
    line(f[6],17,65,73,29);
    poly(f[2],19,96,76,53,76,85,44,98);
    poly(f[4],29,98,76,63,76,70);
    line(f[5],35,98,76,67);
    for(let i=0;i<72;i++){
      const x=18+(i*37)%57,y=30+(i*23+i*i*7)%61;
      box(i%4?f[5]:white,x,y);
    }
    for(const side of [-1,1]){
      const x=n=>46+n*side;
      line(g[4],x(31),40,x(31),52,x(19),64);
      line(g[4],x(31),83,x(31),71,x(19),59);
      line(g[1],x(32),41,x(32),53,x(19),66);
      for(let i=0;i<3;i++)line(g[5],x(30),56+i*4,x(27),59+i*4);
      line(g[3],x(31),36,x(17),36,x(12),31);
      line(g[5],x(31),85,x(18),85,x(12),91);
      line(g[2],x(31),88,x(20),88,x(16),92);
    }

    // A dark enamel seal between two narrow, faceted gold bezels.
    const bezel=(color,r,k)=>poly(color,46-k,60-r,46+k,60-r,46+r,60-k,46+r,60+k,
      46+k,60+r,46-k,60+r,46-r,60+k,46-r,60-k);
    bezel(ink,26,11);
    bezel(g[1],25,10);
    bezel(g[4],24,10);
    bezel(f[1],23,9);
    bezel(ink,22,9);
    line(g[5],21,59,21,50,36,35,48,35);
    line(white,24,47,34,37);
    line(g[2],47,84,56,84,70,70,70,62);
    disc(f[0],46,60,21);
    disc('#191534',46,60,19);
    for(let i=0;i<24;i++){
      const a=Math.PI*i/12;
      box(i%3?f[4]:g[4],46+Math.round(21*Math.cos(a)),60+Math.round(21*Math.sin(a)));
    }
    if(window.Factions?.draw){
      const stamp=document.createElement('canvas');
      stamp.width=stamp.height=64;
      window.Factions.draw(stamp.getContext('2d'),index);
      c.drawImage(stamp,25,39,43,43);
    }else gleam(46,60,10);

    // Foil-stamped masthead with a dark registration shadow.
    poly(ink,16,18,76,18,76,27,70,33,22,33,16,27);
    line(g[4],16,27,22,33,34,33);
    line(g[4],58,33,70,33,76,27);
    for(let dy=1;dy>=0;dy--)for(const [i,ch] of [...'ENDLESS'].entries()){
      wordmark[ch].forEach((row,y)=>{
        for(let j=0;j<5;j++)if(row&(16>>j))box(dy?g[1]:y<4?g[5]:g[3],23+i*7+j,22+y+dy);
      });
    }
    poly(f[1],16,90,24,96,68,96,76,90,76,100,16,100);
    line(ink,16,91,23,98,69,98,76,91);
    line(g[5],16,92,23,99,69,99,76,92);
    for(const x of [27,34,58,65]){
      box(g[3],x-1,93,3);
      box(g[5],x,92,1,3);
    }
    poly(g[1],40,93,46,87,52,93,46,99);
    poly(g[4],41,93,46,88,51,93,46,98);
    poly(g[5],41,93,46,88,46,93);
    disc(f[3],46,93,2);
    line(white,45,92,46,92);
    // Heat-sealed crimping, with a sawtooth edge on both ends.
    for(const bottom of [false,true]){
      const y=n=>bottom?119-n:n;
      for(let x=8;x<=86;x++){
        const rib=(x-8)%4,tip=4+Math.abs(rib-2);
        const k=x<13||x>78?1:x<24||x>58&&x<68?4:x<36?3:2;
        const shine=Math.min(5,k+[0,-1,1,0][rib]);
        line(ink,x,y(tip-2),x,y(17));
        line(g[shine],x,y(tip),x,y(12));
        box(g[Math.min(5,shine+1)],x,y(tip));
        box(g[shine],x,y(14));
        box(f[shine],x,y(15));
        box(f[Math.max(0,shine-2)],x,y(16));
      }
      line(g[1],9,y(12),85,y(12));
      line(g[5],14,y(12),33,y(12));
      line(f[6],14,y(16),47,y(16));
      // Tension folds where each crimp pinches the convex face flat.
      poly(f[1],8,y(15),13,y(17),9,y(33));
      poly(f[4],8,y(16),12,y(18),8,y(27));
      line(f[6],8,y(19),8,y(26),12,y(18));
      line(f[4],12,y(20),11,y(29),9,y(33));
      poly(f[2],79,y(16),86,y(15),86,y(28),82,y(20));
      poly(f[5],81,y(16),85,y(16),85,y(22));
      line(f[4],81,y(21),85,y(28),85,y(39));
      line(g[5],78,y(19),78,y(23),80,y(26));
      line(g[2],78,y(31),78,y(39));
      line(g[5],13,y(35),13,y(46));
      for(const x of [17,22,66,75]){
        const dir=x<48?1:-1;
        line(f[0],x,y(15),x+dir*2,y(19));
        line(f[5],x+dir,y(15),x+dir*2,y(18));
      }
    }
    line(f[4],10,42,10,59,9,67);
    line(f[6],9,39,9,53);
    line(g[5],79,59,79,72);
    line(f[6],84,46,85,38);
    line(f[5],83,58,86,51);
    line(g[2],13,62,13,71);
    gleam(13,18,7);
    gleam(76,81,5);
    gleam(58,37,3);
    gleam(25,107,3);
  }

  function escort(c){
    const {box,line,poly,disc}=brush(c);
    const [black,deep,graphite,shadow,steel,silver,ice,light]=
      palette('090818 19162c 312b4a 51496c 807e9c b4b4d0 d9e3f4 f9ffff');
    const [wine,ruby,red,flare]=palette('5e112f b92343 ff3341 ff9778');
    // Coiled neck actuator and the two shoulders, viewed from port.
    poly(black,1,63,1,53,7,47,18,43,19,34,42,31,48,42,59,46,63,52,63,63);
    poly(graphite,5,56,19,45,23,32,45,37,41,52,34,62,7,62);
    for(let j=0;j<4;j++){
      line(steel,19,40+j*4,33,47+j*4,39,45+j*4);
      line(black,17,42+j*4,34,50+j*4,40,47+j*4);
    }
    line(ruby,15,34,15,44,21,52,24,52);
    line(red,16,36,16,44,20,49);
    poly(shadow,42,40,56,46,62,51,62,61,48,59);
    poly(silver,44,40,56,45,62,51,48,50);
    poly(ice,46,42,55,45,58,48,50,47);
    line(red,49,50,58,52,62,55);
    poly(black,3,63,3,50,10,43,18,42,36,55,46,49,60,54,63,63);
    poly(steel,2,62,2,53,9,46,16,44,35,56,31,62);
    poly(ice,2,56,2,53,9,46,16,44,31,54,18,56);
    poly(light,4,52,10,46,15,45,20,48);
    poly(shadow,2,57,17,53,31,57,28,62,2,62);
    poly(graphite,3,59,16,55,25,57,18,62,3,62);
    poly(wine,5,61,13,55,22,55,15,62);
    poly(red,4,61,11,55,18,55,11,61);
    line(flare,5,60,11,55,15,55);
    line(black,10,50,16,48,28,55);
    box(shadow,13,49,2,2);
    box(light,13,49);
    poly(steel,31,62,36,55,46,52,59,55,62,62);
    poly(ice,34,60,37,55,46,52,58,55,52,57,42,57);
    line(light,37,55,46,52,55,54);
    poly(graphite,36,62,41,58,56,58,60,62);
    for(let i=0;i<3;i++)line(red,44+i*4,61,46+i*4,59);

    // Receiver mast, rear fairing and dark visor shell.
    box(black,7,5,4,29);
    box(black,6,7,6,6);
    box(steel,8,7,2,21);
    box(light,8,7,1,15);
    box(deep,8,8,3,3);
    box(red,8,8,3);
    box(flare,8,8);
    poly(black,9,32,9,17,14,10,26,4,42,4,52,9,56,17,56,32,51,40,47,48,
      42,51,31,49,18,42);
    poly(graphite,11,29,11,18,19,11,44,9,53,16,54,33,46,46,27,44);
    poly(deep,17,20,24,14,52,19,55,28,48,41,34,43,22,36);
    poly(black,17,25,48,19,55,21,55,31,50,39,34,40,25,35);
    line(shadow,21,29,32,36,48,35,53,31);
    line(wine,24,26,53,23);

    // Far cheek, jaw vents and chin skirt.
    poly(shadow,46,37,55,31,54,37,48,45,45,44);
    poly(silver,48,37,54,33,53,37,49,42);
    poly(black,22,29,34,35,46,36,51,34,50,43,45,50,36,51,25,45);
    poly(steel,23,31,34,36,42,38,50,36,48,44,44,49,37,49,27,44);
    poly(ice,23,31,35,36,41,38,36,45,28,42);
    poly(light,25,33,36,37,33,39);
    poly(shadow,27,42,36,45,42,48,44,49,37,49,27,44);
    poly(graphite,39,45,42,39,49,37,47,43,44,47);
    for(let j=0;j<3;j++)line(black,42,40+j*2,47-j,39+j*2);
    line(ice,38,47,42,49,44,49);
    line(ruby,29,36,35,39,33,41,29,39);
    line(red,29,37,34,39);

    // Recessed single optic, with a red reflection across the visor.
    disc(graphite,39,27,10,9);
    disc(black,39,27,9,9);
    disc(wine,39,27,8);
    disc(ruby,39,27,7);
    disc(black,39,27,6);
    disc(red,39,27,5);
    disc(ruby,39,26,4);
    line(ruby,24,28,34,27,45,27,54,26);
    line(red,28,27,50,27);
    disc(flare,39,27,3);
    disc(white,39,27,2);
    box(light,36,24,2,2);
    box(light,44,29);
    line(flare,37,33,41,33,44,31);

    // Faceted silver helmet, raised brow and twin signal-red stripes.
    poly(black,10,22,10,16,16,9,26,3,41,3,50,7,56,15,57,20,50,23,43,21,
      35,22,27,26,15,25);
    poly(steel,11,21,11,17,17,10,27,4,41,4,49,8,55,16,56,19,50,21,43,19,34,20,27,24);
    poly(silver,12,17,17,10,27,4,41,4,49,8,52,13,35,13,24,19);
    poly(ice,15,15,19,10,27,5,41,4,47,8,45,11,31,11,22,16);
    poly(light,18,12,27,5,39,5,30,8,24,12);
    line(light,15,14,20,9,27,5,41,5);
    poly(shadow,39,12,45,7,49,9,54,15,49,18,44,16);
    line(graphite,42,5,46,8,40,13);
    line(ice,46,8,49,10,53,15);
    line(light,42,9,40,11,35,11);
    box(shadow,47,12,3);
    poly(wine,22,19,30,6,34,5,26,21);
    poly(red,22,18,30,6,33,6,25,19);
    line(flare,30,6,32,6);
    poly(ruby,28,18,36,5,38,5,31,18);
    line(red,30,16,36,6);
    poly(graphite,22,23,35,15,46,14,54,17,56,19,49,21,43,19,34,20,27,24);
    line(ice,24,21,35,15,46,14,54,17);
    line(light,31,17,35,15,43,15);
    line(shadow,26,22,35,17,46,16,53,18);
    line(ruby,33,21,39,20,45,20);
    line(light,14,17,17,16,20,17);

    // The near-side hinge and blast shield sit in front of the cheek.
    disc(black,16,27,10,11);
    disc(shadow,16,27,9,10);
    disc(silver,15,26,8,9);
    disc(deep,15,27,7,8);
    disc(steel,15,27,6,7);
    disc(graphite,15,27,5,6);
    disc(black,15,27,4,5);
    box(shadow,13,24,4,7);
    box(steel,13,24,1,7);
    for(let j=0;j<3;j++)box(black,14,25+j*2,4);
    line(light,8,25,9,22,13,18,17,18);
    line(ruby,8,30,11,34,15,36);
    line(red,8,30,11,34);
    poly(black,18,36,23,23,26,22,29,28,28,35,31,41,25,43);
    poly(steel,20,36,24,24,27,28,27,35,30,40,25,41);
    poly(ice,20,35,24,25,25,31,23,37);
    line(light,20,35,24,25);
    box(deep,24,36,3,3);
    box(silver,24,36,2);
    line('#a794ee',47,6,50,8,55,15);
    line('#9586dd',57,47,61,51);
    line('#a7ccff',3,52,8,47);
    line('#ffa997',52,34,54,32);
  }

  function ferryKeeper(c){
    const {box,line,poly,disc}=brush(c);
    const [edge,umber,shade,rose,tan,skin,sun,shine]=
      palette('211424 65333b 9b504b c87259 df936a f5b983 ffd39e ffe7bd');
    const [ash,grey,mid,salt,snow]=palette('514255 83798c b0abbb d9d8df fff9ec');
    const [night,pine,sea,jade,mint]=palette('112037 164449 157471 41ab96 91d2af');
    const [straw,wheat,grain]=palette('a15c28 e6a640 ffea8c');

    // Work coat, nape and the back of the scarf.
    poly(ink,1,63,2,57,9,52,15,49,17,43,25,40,43,42,49,48,59,54,63,60,63,63);
    poly(ash,3,62,4,57,15,51,26,51,42,48,52,51,60,56,62,62);
    poly(grey,3,62,4,58,12,53,18,52,10,56,6,62);
    poly(mid,5,57,11,53,15,53);
    line(ink,9,62,13,57,21,53);
    poly(night,13,62,17,44,24,40,44,42,52,51,58,62);
    poly(sea,35,42,46,45,49,49,51,55,45,52);
    line(jade,43,44,47,46,51,53);
    poly(edge,20,32,39,32,42,53,35,56,20,47);
    poly(shade,21,37,39,41,41,52,36,54,22,47);
    poly(tan,23,39,29,46,37,53,31,51,23,46);

    // Silver coil gathered high behind the temple.
    disc(ink,16,15,12,13);
    disc(ash,16,14,11,11);
    disc(mid,15,13,10);
    disc(salt,15,12,9);
    line(snow,7,12,9,8,14,5,18,5,21,7);
    line(grey,7,16,10,10,14,8,19,8,22,11);
    line(snow,8,16,12,11,16,10);
    line(ash,8,19,12,21,17,20,21,14);
    line(grey,6,13,7,17,11,20,16,19);
    line(salt,8,17,11,18,15,17);
    poly(ink,11,26,13,16,21,9,29,5,39,5,47,8,52,13,55,21,
      53,30,49,35,27,44,21,43,15,38,12,32);
    poly(grey,12,26,14,17,22,10,31,6,39,6,46,9,51,14,54,21,52,28,
      48,31,27,43,20,41,15,36);
    poly(ash,13,25,29,19,28,42,21,41,16,37);
    line(mid,13,28,16,34,20,37);
    line(grey,13,32,16,38,19,40);

    // Three-quarter view, with the far cheek foreshortened.
    poly(edge,21,26,29,16,41,11,49,16,52,21,52,27,51,30,52,33,51,36,51,39,
      49,42,48,45,44,48,39,48,31,45,25,40,22,36);
    poly(tan,22,27,31,16,41,12,48,17,51,21,51,27,50,30,51,33,50,36,50,39,
      48,42,47,45,44,47,39,47,31,44,25,39);
    poly(skin,26,26,34,16,41,13,48,18,50,22,49,29,50,34,49,39,46,44,39,45,
      32,42,28,38);
    poly(sun,28,24,36,15,42,14,47,18,48,22,43,26,33,24);
    poly(sun,34,33,40,30,43,31,40,35,36,36,31,35);
    poly(rose,25,30,28,35,30,40,28,39,25,36);
    line(rose,31,42,36,44,39,45);
    line(sun,38,43,43,43,45,42);
    line(shine,39,43,41,43);

    // Ear and a small copper stud.
    disc(edge,22,33,4,6);
    disc(tan,22,33,3,5);
    line(shade,20,33,21,30,23,30,24,32,22,33,23,35);
    line(sun,20,31,21,29,23,29);
    disc(umber,22,38,2);
    disc(wheat,22,38,1);
    box(grain,22,37);

    // Cheek creases, eyelids and a steady gaze.
    line(tan,34,20,38,19,44,19);
    line(tan,38,17,42,17);
    line(shade,29,26,33,24,37,24,40,25);
    line(shade,45,25,47,24,50,24);
    line(ash,29,25,33,23,36,23,40,24);
    line(ash,45,24,48,23,50,23);
    line(salt,31,23,34,22,38,23);
    line(salt,46,23,49,22);
    poly(shine,31,28,34,27,39,28,37,30,33,30);
    box(shine,46,27,4,3);
    disc(umber,36,28,2,2);
    box(edge,35,27,3,3);
    box(edge,47,27,3,3);
    line(edge,30,27,31,28,34,26,37,26,40,28);
    line(edge,45,28,47,26,50,26,51,27);
    box(white,37,27);box(white,49,27);
    line(shade,32,30,35,31,38,30);
    line(shade,46,30,49,30);
    line(rose,31,31,34,33,37,33);
    line(rose,28,28,30,29);
    line(rose,28,31,31,29);
    box(rose,39,31);
    // Warm light on the bridge of the nose and the lifted corner of a smile.
    poly(sun,43,26,45,30,49,34,45,35,42,34);
    line(rose,45,29,46,31,49,34);
    line(shine,44,29,45,32,47,33);
    line(shade,42,35,45,36,48,35);
    box(umber,43,35,2);
    line(rose,40,35,38,37,37,40);
    line(rose,49,36,49,38);
    line(umber,39,38,41,39,46,39,48,38);
    line(rose,41,40,45,41,47,40);
    line(sun,43,40,45,40);
    line(tan,39,41,40,42);

    // Soft swept hairline and a few loose strands at the temple.
    poly(ash,14,21,20,13,33,8,41,9,44,14,38,17,33,21,28,24,26,32,23,28,17,29);
    poly(mid,13,23,15,16,22,11,30,7,40,7,47,10,51,15,54,21,52,24,49,19,
      43,13,39,14,33,19,27,23,25,29,22,26,17,27);
    poly(salt,14,21,16,16,23,11,31,7,40,7,46,10,50,14,52,19,45,14,
      42,11,37,14,28,20,20,23);
    poly(snow,19,16,24,11,31,7,39,7,32,10,25,15);
    line(grey,14,24,21,24,30,20,36,15);
    line(snow,16,21,22,19,31,14,37,9);
    line(mid,21,16,26,14,31,10);
    line(snow,40,8,44,9,48,12);
    line(grey,42,11,47,15,51,21);
    line(salt,43,12,46,16,49,18);
    line(salt,19,26,25,24,28,22);
    line(snow,29,21,26,26,26,32);
    line(mid,28,27,27,31,29,36);
    line(salt,24,19,19,21,14,20,12,18);

    // A bronze hairpin tipped with a ripe ear of wheat.
    line(umber,4,6,15,18,23,21);
    line(wheat,4,5,16,17,22,20);
    for(let i=0;i<3;i++){
      const x=6+i*3,y=7+i*3;
      poly(straw,x,y+1,x-4,y,x-2,y+3,x+1,y+3);
      line(grain,x-3,y+1,x,y+2);
      poly(straw,x+1,y,x,y-4,x+3,y-2,x+3,y+1);
      line(grain,x+1,y-3,x+2,y);
    }
    line(grain,2,2,6,6);
    line(wheat,3,2,6,5);
    box(grain,16,17,2,2);

    // Coarse woven shawl, with a short line of hand-stitching on the selvedge.
    poly(ink,10,51,12,44,17,41,25,44,34,49,43,50,49,47,53,51,52,58,57,63,17,63);
    poly(pine,12,51,14,45,18,42,27,46,35,50,44,51,49,48,52,52,50,58,55,62,19,62);
    poly(sea,13,50,14,45,18,43,26,46,34,51,42,53,35,56,25,55,18,52);
    poly(jade,14,47,18,43,24,46,33,52,38,53,27,52,18,48);
    line(mint,15,45,18,43,24,46,27,48);
    line(pine,15,49,23,53,32,55);
    poly(night,16,53,29,57,37,56,48,50,53,54,50,59,39,62,25,62);
    poly(sea,18,54,30,59,41,55,49,50,52,54,43,60,36,62,26,62);
    line(jade,29,58,36,57,48,51);
    line(mint,37,57,42,54);
    line(pine,39,60,48,56,51,53);
    for(let i=0;i<5;i++)line(mint,17+i*3,48+i,18+i*3,49+i);
    line(jade,45,61,50,59,53,61);
    box(grain,47,60);
  }

  const packs=[];
  let machine,keeper;
  function sprite(w,h,paint){
    const sheet=document.createElement('canvas');
    sheet.width=w;sheet.height=h;
    const c=sheet.getContext('2d');
    c.imageSmoothingEnabled=false;
    paint(c);
    return sheet;
  }
  function show(canvas,image){
    const c=canvas.getContext('2d');
    c.save();
    c.setTransform(1,0,0,1,0,0);
    c.imageSmoothingEnabled=false;
    c.clearRect(0,0,canvas.width,canvas.height);
    c.drawImage(image,0,0,canvas.width,canvas.height);
    c.restore();
  }
  window.RelicArt={
    pack(canvas,index){
      const i=Number.isInteger(index)&&foils[index]?index:0;
      const image=packs[i]||sprite(96,120,c=>wrapper(c,i));
      if(window.Factions?.draw)packs[i]=image;
      show(canvas,image);
    },
    machine(canvas){
      machine??=sprite(64,64,escort);
      show(canvas,machine);
    },
    keeper(canvas){
      keeper??=sprite(64,64,ferryKeeper);
      show(canvas,keeper);
    }
  };
})();
