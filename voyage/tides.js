// Transparent, native-resolution layer between the port painting and the actors.
// All cues have a readable still frame and are deterministic when replayed.
(() => {
'use strict';
const ships = typeof Image === 'undefined' ? null : new Image();
if (ships) ships.src = window.shipAssets?.ships || 'voyage/ships.png?v=2';
const {sin, cos, PI, round, floor, min, max} = Math;
const cycle = x => x - floor(x);
const clamp = x => min(1, max(0, x));
const fade = (f, edge = .12) => clamp(min(f, 1-f)/edge);
const silver = '#c6ffff', gold = '#fff5a2';
function px(c, color, x, y, w = 1, h = 1) {
  c.fillStyle = color;
  c.fillRect(round(x), round(y), round(w), round(h));
}
function line(c, color, x, y, u, v) {
  x=round(x); y=round(y); u=round(u); v=round(v);
  const n=max(1, Math.abs(u-x), Math.abs(v-y));
  c.fillStyle=color;
  for (let i=0; i<=n; i++) c.fillRect(round(x+(u-x)*i/n), round(y+(v-y)*i/n), 1, 1);
}
function light(c, x, y, color, power=1) {
  const alpha=c.globalAlpha;
  c.globalAlpha=alpha*.12*power;
  px(c,color,x-3,y-1,7,3); px(c,color,x-1,y-3,3,7);
  c.globalAlpha=alpha*.44*power;
  px(c,color,x-2,y,5); px(c,color,x,y-2,1,5);
  c.globalAlpha=alpha*power;
  px(c,'#fffde7',x,y);
  c.globalAlpha=alpha;
}
function ripples(c, x, y, color, t, width=34) {
  for (let i=0; i<8; i++) {
    const f=cycle(t*.54+i*.382), dx=width*sin(i*31+t*.57)*.55;
    c.globalAlpha=fade(f,.4)*.64;
    px(c,color,x+dx,y+i*2+f,1+5*fade(f,.45));
  }
  c.globalAlpha=1;
}
function birds(c, x, y, t, color) {
  for (let i=0; i<4; i++) {
    const f=cycle(t*.075+.43-i*.046);
    const u=x+(f-.5)*94, v=y-4*sin(PI*f)+[0,4,-2,7][i];
    const wing=round(1.15*sin(t*7-i));
    c.globalAlpha=.82*fade(f);
    px(c,color,u,v);
    for (const side of [-1,1]) {
      px(c,color,u+side,v+wing);
      px(c,color,u+side*2,v+min(0,wing*2));
    }
  }
  c.globalAlpha=1;
}
function embers(c, x, y, t, color) {
  for (let i=0; i<10; i++) {
    const f=cycle(t*(.26+i*.022)+i*.383);
    c.globalAlpha=fade(f,.35);
    px(c,i%3?color:gold,x+6*sin(i*27+f*3)+f*8,y-f*28,1,i%4?1:2);
  }
  c.globalAlpha=1;
}
function harbor(c,t) {
  // A low searchlight sweeps from the customs tower over the truce line.
  const aim=.78*sin(.55*t);
  for(let j=2; j<44; j++) {
    const r=floor(.17*j);
    c.globalAlpha=(1-j/44)*.32;
    px(c,'#b4e7fc',165+j*aim-r,91-j,1+2*r);
  }
  c.globalAlpha=1;
  light(c,165,91,silver,.85);
  light(c,106,72,'#ff8562',.64+.32*sin(2*t));
  ripples(c,152,104,'#acc5ff',t,97);
}
function aquarium(c,t) {
  for(let i=0; i<6; i++) {
    const f=cycle(t*.09+i*.034+.4);
    const x=round(207-f*107), y=round(77+7*sin(i*47+t*.7));
    c.globalAlpha=.85*fade(f,.15);
    px(c,'#082740',x,y,6);
    px(c,'#13415a',x+1,y-1,3);
    px(c,'#97f5d7',x+2,y-1);
    px(c,'#052f4a',x+5,y+round(sin(t*9+i)));
  }
  for(let i=0; i<12; i++) {
    const f=cycle(.2*t+i*.382), x=(i%2?86:210)+6*sin(6*f+i), y=91-54*f;
    c.globalAlpha=.68*fade(f);
    px(c,silver,x,y);
    if(i%3===0) px(c,'#72cece',x+1,y+1);
  }
  c.globalAlpha=1;
}
function orbit(c,t) {
  // Match the diagonal of the accretion disc. Bodies disappear behind the core.
  for(let i=0; i<4; i++) {
    const a=t*.62+PI*.5*i;
    if(sin(a)<0 && Math.abs(cos(a))<.35) continue;
    const x=152+91*cos(a), y=52-28*cos(a)+7*sin(a);
    px(c,'#270f4b',x-1,y-1,3,3);
    light(c,x,y,'#fcbeff',.91);
  }
}
function stelae(c,t) {
  // The reflected stones slip out of phase while the shore stays still.
  const slip=sin(t*1.57);
  for(const [x,y,w,h] of [[107,81,6,27],[136,80,8,34],[191,86,7,28],[215,77,4,24]]) {
    const dx=round(slip*4);
    c.globalAlpha=.16+.09*slip;
    px(c,'#88d8ff',x+dx,y,w,h);
    c.globalAlpha=.61;
    px(c,'#bcfaff',x+dx,y,w);
    px(c,'#acc9ff',x+dx+(dx<0?0:w-1),y,1,h-5);
  }
  for(let i=0; i<6; i++) {
    const f=cycle(t*.115+i*.34);
    c.globalAlpha=.21*fade(f,.33);
    px(c,'#c6eaff',61+128*f,87+3*i,29+i*4,i%2?1:2);
  }
  c.globalAlpha=1;
  // A strip of silver on the near bank ties the moving hull to the water.
  for(let i=0; i<10; i++) {
    const w=57+i*2;
    c.globalAlpha=.4-i*.035;
    px(c,i%3?'#22476f':'#7499bb',160-w,99+i*2,w*2,2);
  }
  ripples(c,166,101,'#b4c7ef',t,68);
}
function ambient(c,port,t) {
  switch(port) {
    case 0: harbor(c,t); break;
    case 1: aquarium(c,t); break;
    case 2:
      birds(c,164,31,t,'#24324d');
      for(let i=0; i<5; i++) {
        const f=cycle(.16*t+i*.354);
        const x=86+130*f, y=55+35*f+6*sin(t*2+i*41);
        c.globalAlpha=.89*fade(f,.25);
        px(c,'#699139',x,y,2);
        px(c,'#d3d95d',x,y+round(sin(t*4+i)));
      }
      break;
    case 3: embers(c,278,93,t,'#ff8540'); birds(c,156,58,t,'#1a112d'); break;
    case 4: orbit(c,t); break;
    case 5:
      birds(c,188,52,t,'#893b3e');
      for(let i=0; i<8; i++) {
        const f=cycle(.2*t+i*.618);
        c.globalAlpha=fade(f)*.32;
        px(c,'#f9b56b',235-152*f,87+i*3,4+i*2);
      }
      break;
    case 6:
      for(let i=0; i<13; i++) {
        const f=cycle(t*.14+i*.382);
        c.globalAlpha=.8*fade(f,.3);
        px(c,i%2?'#f9ff92':'#aed963',112+i*8-29*f+5*sin(f*11+i),49+73*f,1+i%2);
      }
      break;
    case 7:
      ripples(c,133,93,'#9efaff',t,49);
      light(c,120,88,silver,.78+.21*sin(t*1.98));
      break;
    case 8: embers(c,169,85,t,'#ff9742'); break;
    case 9:
      for(let i=0; i<8; i++) {
        const f=cycle(t*.62+i*.38);
        c.globalAlpha=.78*fade(f);
        px(c,silver,151+(i*17)%18,110-59*f,1,2+i%5);
      }
      break;
    case 10:
      birds(c,149,67,t,'#532744');
      light(c,239,63,gold,.7+.14*sin(t*3));
      break;
    case 11: stelae(c,t); break;
  }
  c.globalAlpha=1;
}
function fleet(c,port,t) {
  if(!ships?.naturalWidth) return;
  for(let i=0; i<2; i++) {
    const dir=i?-1:1;
    const x=160-dir*round(26+1.4*sin(.54*t+i)), y=round((port===10?66:58)+i*6+1.5*sin(t+i*2));
    c.save();
    c.translate(x,y);
    c.scale(dir,1);
    for(const dy of (i?[0]:[-7,7])) {
      const len=round(8+sin(t*5)*1.7);
      px(c,'#a5eaff55',-13-len,dy-1,len,3);
      px(c,'#cbffff',-10-len,dy,len-4);
    }
    c.drawImage(ships,64*i,0,64,48,-16,-12,32,24);
    light(c,i?12:10,0,i?gold:silver,.81+.18*sin(t*3+i*PI));
    c.restore();
  }
}
function ark(c,t) {
  // Tilted starboard side of the Pennsylvania. A few portholes light up aft to bow.
  const hull='#522435', ash='#793240', rim='#f6965a';
  for(let x=94; x<=212; x++) {
    const top=76-round((x-94)*.119);
    const bottom=min(102,76+(x-94)*1.18,63+(212-x)*1.24);
    const h=round(bottom-top);
    if(h<1) continue;
    px(c,hull,x,top,1,h);
    px(c,ash,x,top,1,min(5,h));
    if(h>18) px(c,'#3b1e30',x,top+18,1,h-18);
  }
  line(c,'#ffc16d',94,76,212,62);
  line(c,'#3b1e30',104,83,208,70);
  for(let i=0; i<8; i++) {
    const x=103+i*13, y=76-round(i*1.54);
    const depth=i===7?10:i===0?15:19;
    line(c,'#421f30',x,y,x+7,y+depth);
    line(c,'#b6503c',x+1,y,x+8,y+depth);
    px(c,ash,x+3,y+9,3,i===7?2:5);
    px(c,hull,x+3,y+8,5,2);
    if(i===2||i===6) {
      px(c,hull,x,y-9,7,10);
      px(c,ash,x-2,y-10,11,3);
      px(c,rim,x-1,y-11,8);
      px(c,hull,x+5,y-17,1,8);
    }
    for(let k=0;k<3;k++) {
      const p=clamp((t-.12*i-.03*k)*3);
      px(c,'#251627',x+3+3*k,y+1,2,2);
      c.globalAlpha=.88*p;
      px(c,gold,x+3+3*k,y+1,2);
      c.globalAlpha=1;
    }
  }
  c.globalAlpha=1;
  light(c,186,50,'#ffb275',.7+.23*sin(t*3));
  // Blowing sand reveals the rubble up against the keel.
  for(let i=0;i<8;i++) {
    const f=cycle(t*.14+i*.16);
    c.globalAlpha=.4*fade(f)*clamp((3-t)*.4);
    px(c,'#f4a553',190-116*f,84+i*2,38,2);
  }
  c.globalAlpha=1;
}
function ferry(c,port,t) {
  const cave=port===7;
  const f=cycle(t/(cave?13:26)+.39);
  const x=round(cave?103+f*66:85+f*149), y=(cave?98:99)+round(.66*sin(2*t));
  const hull='#17172c', wood='#734034', straw='#df9953';
  c.save();
  c.translate(x,y);
  c.globalAlpha=fade(f,.21);
  // Wake and paddle. The blade spends most of the stroke pushing astern.
  for(let i=0;i<4;i++) {
    const w=cycle(t*.58+i*.25);
    px(c,'#a6dbf59c',-14-w*16,1+i,3+8*w);
    px(c,'#c3f8fc8f',12-w*6,1+i,5);
  }
  const a=cycle(.65*t), push=min(1,a/.68), lift=max(0,(a-.68)/.32);
  const lean=round(1-2*push+2*lift);
  const pole=-10-11*push+11*lift;
  line(c,hull,-6+lean,-13,pole,2-6*sin(lift*PI));
  if(!lift) px(c,'#bdedff',pole-1,2,4);
  line(c,wood,-5+lean,-12,-10+lean,-6);
  // Boatman in a straw hat, and two seated passengers.
  line(c,hull,-11,-3,-10+lean,-9);
  line(c,hull,-8,-3,-10+lean,-9);
  px(c,hull,-11+lean,-10,3,6);
  line(c,hull,-10+lean,-8,-7+lean,-10);
  px(c,'#dc956b',-9+lean,-10);
  px(c,hull,-13+lean,-11,7);
  px(c,straw,-12+lean,-12,5);
  px(c,'#ffd886',-11+lean,-13,3);
  for(let i=0; i<2; i++) {
    const u=-2+6*i;
    px(c,hull,u,-8+i,3,3);
    px(c,hull,u-1,-5+i,5,4);
    px(c,i?'#7e95a4':'#c35d47',u,-5+i,3,2);
  }
  px(c,hull,-14,-3,29,4);
  px(c,wood,-13,-2,27);
  px(c,straw,-15,-4,31);
  for(const d of [-1,1]) {
    line(c,hull,d*13,0,d*18,-5);
    line(c,hull,d*13,-3,d*18,-6);
  }
  px(c,hull,11,-10,1,7);
  px(c,hull,11,-10,4);
  px(c,'#ce4c30',13,-9,3,4);
  light(c,14,-7,gold);
  for(let i=0; i<5; i++) px(c,'#ffc969a3',12+sin(i*5+t*4)*2,2+i*2,4-i*.5);
  c.restore();
}
function signal(c,t) {
  // Two shared views. Thin glints travel in opposite directions.
  for(let j=0; j<2; j++) {
    const a=cycle(t*.48+.5*j), target=round(86*(j?1-a:a));
    for(let k=0;k<=86;k++) {
      const x=117+k, y=65+sin(PI*k/86)*(7*sin(k*.11+t*1.7+j*PI)+4);
      px(c,'#122b5199',x,y-1,1,3);
      px(c,j?'#85d7ff':'#eaffff',x,y);
      if(k===target) light(c,x,y,silver);
    }
    const u=117+86*j;
    for(let r=-3; r<=3; r++) {
      const w=round(7-1.7*Math.abs(r));
      px(c,'#233658',u-w,65+r,2*w+1);
    }
    for(let d=-1; d<=1;d+=2) {
      line(c,silver,u-7,65,u,65+4*d);
      line(c,silver,u+7,65,u,65+4*d);
    }
    light(c,u,65,silver);
  }
}
function ring(c,x,y,r,color) {
  const n=round(r*.707);
  for(let i=0; i<=n; i++) {
    const j=round(Math.sqrt(r*r-i*i));
    for(const a of [-1,1]) for(const b of [-1,1]) {
      px(c,color,x+a*i,y+b*j);
      px(c,color,x+a*j,y+b*i);
    }
  }
}
function bell(c,t,still) {
  for(let i=0; i<3; i++) {
    const a=still ? .84-.30*i : (t-.62*i)/1.75;
    if(a<0||a>=1) continue;
    const r=round(6+47*a);
    c.globalAlpha=(1-a)*.27;
    ring(c,160,66,r+1,'#4e0b39');
    c.globalAlpha=(1-a)*.91;
    ring(c,160,66,r,'#ff6150');
    if(r>7) {
      c.globalAlpha=(1-a)*.47;
      ring(c,160,66,r-3,'#ffcb9b');
    }
  }
  c.globalAlpha=clamp((3.8-t)*.9);
  if(still) c.globalAlpha=1;
  const red='#ba1735', black='#4d1233';
  px(c,black,157,62,7,9);
  px(c,red,158,61,5,11);
  for(const d of [-1,1]) {
    line(c,black,160,57,160+6*d,66);
    line(c,black,160,75,160+6*d,66);
    line(c,'#ff7b61',160,58,160+5*d,66);
    line(c,'#ff7b61',160,74,160+5*d,66);
  }
  light(c,160,66,gold);
  px(c,'#ffe49a',160,63,1,7);
  c.globalAlpha=1;
}
function battle(c,t) {
  if(t>=.81) return;
  const burst=clamp((t-.13)/.68);
  for(let i=0; i<12; i++) {
    const dir=i%2?-1:1, extent=(1-(1-burst)**2)*(27+(i*29)%41);
    const dy=dir*(.52*sin(i*71)-.18);
    const x=160+dir*extent, y=67+dy*extent+burst*burst*8;
    const len=(1-burst)*9;
    c.globalAlpha=.83*(1-burst);
    line(c,'#331932ac',x,y+1,x+dir*len,y+dy*len+1);
    line(c,i%3?'#ffbd62':silver,x,y,x+dir*len,y+dy*len);
  }
  c.globalAlpha=1;
  for (let d=-1;d<2;d+=2) {
    const l=round(44*(1-burst));
    const stop=round(47*clamp(1-t/.14));
    c.globalAlpha=.78*(1-burst);
    const start=160+d*stop, end=160+d*(stop+l);
    line(c,'#361938',start,66-d*stop*.53,end,66-d*(stop+l)*.53);
    line(c,d>0?gold:silver,start,67-d*stop*.53,end,67-d*(stop+l)*.53);
    line(c,'#ffffff',start,68-d*stop*.53,end,68-d*(stop+l)*.53);
  }
  c.globalAlpha=1;
  light(c,160,67,gold,1-burst);
}
function draw(c, port, cue, t, reduced) {
  c.save();
  c.clearRect(0,0,320,180);
  c.imageSmoothingEnabled=false;
  const age=reduced?1.4:max(0,t);
  ambient(c,port,age);
  switch(cue) {
    case 'fleet': fleet(c,port,age); break;
    case 'ark': if(port===5) ark(c,age); break;
    case 'ferry': if(port===7||port===11) ferry(c,port,age); break;
    case 'signal': signal(c,age); break;
    case 'bell': bell(c,age,reduced); break;
    case 'battle': battle(c,reduced ? .31 : age); break;
  }
  c.restore();
}
window.TideArt={draw};
})();
