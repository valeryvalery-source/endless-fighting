// Zhou's assist. All timing and foot placement come from the duel.
(() => {
  'use strict';
  const {abs, max, min, sin, cos, PI, round, floor} = Math;
  const ink='#080621', white='#fffef3', sun='#ffcd3c', gold='#ff8436', sky='#64eaff';
  const hair=['#0c0920','#181333','#2d2750','#574a77','#a899cc'];
  const hood=['#271448','#4f1b85','#8137c8','#ba70fb','#f3cfff'];
  const jeans=['#10102a','#27244f','#433978','#8271bd','#c2c6ff'];
  const skin=['#723052','#b64b5a','#e78676','#ffbf9f','#ffe9c8'];
  const clamp=t=>max(0,min(1,t));
  const rect=(c,color,x,y,w=1,h=1)=>{
    c.fillStyle=color;
    c.fillRect(round(x),round(y),round(w),round(h));
  };
  function line(c,color,x,y,u,v,w=1) {
    const n=max(1,round(max(abs(u-x),abs(v-y)))),r=w>>1;
    c.fillStyle=color;
    for(let i=0;i<=n;i++)c.fillRect(round(x+(u-x)*i/n)-r,round(y+(v-y)*i/n)-r,w,w);
  }
  function oval(c,color,x,y,w,h=w) {
    h=max(1,round(h));c.fillStyle=color;
    for(let i=-h;i<=h;i++){
      const r=round(w*Math.sqrt(1-(i/(h+.25))**2));
      c.fillRect(round(x)-r,round(y)+i,2*r+1,1);
    }
  }
  function shape(c,color,...points){
    const edges=[],n=points.length;
    let top=Infinity,bottom=-Infinity;
    for(let i=0;i<n;i+=2){
      const j=(i+2)%n,x=points[i],y=points[i+1],u=points[j],v=points[j+1];
      top=min(top,y);bottom=max(bottom,y);
      if(y!==v)edges.push([min(y,v),max(y,v),x,y,(u-x)/(v-y)]);
    }
    c.fillStyle=color;
    const cuts=[];
    for(let row=Math.ceil(top);row<bottom;row++){
      cuts.length=0;
      for(const [lo,hi,x,y,s] of edges)if(row>=lo&&row<hi)cuts.push(round(x+(row-y)*s));
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)c.fillRect(cuts[i],row,cuts[i+1]-cuts[i]+1,1);
    }
  }
  function gleam(c,x,y,r){
    line(c,'#924483',x-r-1,y,x+r+1,y,2);
    line(c,'#924483',x,y-r-1,x,y+r+1,2);
    oval(c,sun,x,y,max(1,r*.55));
    line(c,white,x-r,y,x+r,y);
    line(c,white,x,y-r,x,y+r);
    rect(c,white,x-1,y-1,3,3);
  }

  function head(c,x,y,t,wind,reduced,laughing=false){
    c.save();c.translate(x,y);
    const box=(...a)=>rect(c,...a),p=(...a)=>shape(c,...a),o=(...a)=>oval(c,...a),l=(...a)=>line(c,...a);
    const d=round(wind),lift=reduced?0:round(2*sin(t*.71));
    // Broad wavy silhouette first, with three offset locks that trail a turn.
    o(ink,-2,-2,16,16);
    o(ink,-5,4,14,15);
    p(ink,-14,-10,-18-d,-3+lift,-19-d,3+lift,-22-d,6+lift,-25-d,6+lift,
      -22-d,10+lift,-18-d,10+lift,-22-d,15+lift,-27-d,15+lift,-23-d,19+lift,
      -17-d,19+lift,-14-d,16+lift,-17-d,23+lift,-10,21,-3,15,7,13,16,16,13,8,13,-7);
    o(hair[1],-2,-3,15,13);
    p(hair[1],-12,-9,-17-d,1+lift,-21-d,7+lift,-23-d,7+lift,-19-d,9+lift,
      -15-d,7+lift,-17-d,12+lift,-22-d,17+lift,-17-d,17+lift,-12,11,-6,13,-2,-4);
    p(hair[2],-9,-11,-14-d,-3+lift,-15-d,3+lift,-20-d,7+lift,-16-d,6+lift,
      -12,1,-12,7,-15-d,12+lift,-10,10,-7,2);
    p(hair[0],-9,-7,-12,3,-10,7,-13,14,-7,10,-12,18,-2,16,3,10);
    l(hair[3],-19-d,5+lift,-16-d,1+lift);
    l(hair[3],-20-d,15+lift,-17-d,13+lift);
    l(hair[2],-12,17,-9,14);
    // A small cheek plane and smoked round lenses beneath the fringe.
    o(ink,6,3,8,10);
    o(skin[2],6,3,7,9);
    o(skin[3],7,4,6,7);
    l(ink,-5,1,13,2,2);
    for(const u of [3,11]){
      const r=u===3?4:3;
      o(ink,u,3,r,4);
      o('#927b9b',u,3,r-1,3);
      o('#ecb3a7',u,4,r-1,2);
      box('#d7d4ff',u-r+2,1,2);
      box('#aca8d7',u-r+1,2);
      if(laughing||t>=9&&t<=11)box(hair[1],u,3,2);
      else box(hair[1],u+1,3,1,2);
    }
    if(laughing){
      box(skin[0],7,8,4,2);box(white,7,8,3);box('#ff8685',8,10,2);
    }else box(skin[0],8,9,3);
    // The outside curl turns at the collar. Keep the brightest pixels on hair.
    p(hair[1],-16,0,-15,-10,-10,-14,-1,-17,9,-12,13,-6,13,0,10,-4,9,0,6,-5,
      5,-1,4,-4,1,1,-1,-2,-3,5,0,11,-1,15,3,17,-3,17,-7,13,-10,11,-13,6);
    p(hair[2],-15,0,-13,-9,-6,-14,2,-14,8,-10,0,-12,-4,-11,-7,-6,-6,-11,-10,-8);
    p(hair[2],-3,-11,5,-10,10,-7,12,-3,7,-7,4,-7,3,-3,1,-6,-2,-5);
    p(hair[2],-9,-3,-7,-7,-8,2,-4,9,-4,13,-9,8,-10,3);
    p(ink,-6,-1,-3,-4,-4,4,-1,10,-3,9,-5,5);
    l(hair[3],-7,5,-5,9);l(hair[3],-4,13,-2,15);
    p(hair[1],0,-8,2,-6,-1,1,-2,4,-4,0,-3,-4);
    l(hair[3],-15,-6,-10,-12);l(hair[3],-8,-13,-2,-14);
    l(hair[3],3,-13,8,-10);
    box(hair[4],-7,-15,5);box(sky,-3,-16,6);box(hair[4],4,-15,3);
    l(hair[4],-14,-7,-12,-9);box(hair[3],-4,-11,2);
    l(ink,-17-d,1+lift,-16-d,-4+lift);l(ink,-16-d,-4+lift,-13,-9);
    l(ink,-4,-14,-8,-18);l(ink,-8,-18,-12,-17);
    l(hair[3],-7,-16,-5,-14);
    l(hair[3],1,-9,4,-8);l(hair[3],-3,-4,-4,-1);
    if(!reduced&&t>=-5&&t<=-1)gleam(c,-1,0,5-abs(t+3)*2);
    c.restore();
  }

  // A band with round ends. Edge colours follow the upper side of each limb.
  function segment(c,a,b,r,pal,far){
    const [x,y]=a,[u,v]=b;
    const len=max(1,Math.hypot(x-u,y-v)),s=(v-y)/len,k=(x-u)/len;
    const dir=k>0?-1:1;
    function band(color,radius,d){
      const dx=s*d*dir,dy=k*d*dir,m=s*radius,n=k*radius;
      shape(c,color,x+dx-m,y+dy-n,u+dx-m,v+dy-n,u+dx+m,v+dy+n,x+dx+m,y+dy+n);
      oval(c,color,x+dx,y+dy,radius);
      oval(c,color,u+dx,v+dy,radius);
    }
    band(ink,r+1,0);band(pal[0],r,0);
    band(pal[far?1:2],r-1,1);
    band(pal[far?0:1],r-2,0);
    line(c,pal[far?2:3],x+s*r*dir,y+k*r*dir,u+s*(r-1)*dir,v+k*(r-1)*dir);
  }
  function leg(c,hip,knee,ankle,far){
    segment(c,hip,knee,5,jeans,far);
    segment(c,knee,ankle,4,jeans,far);
    const [u,v]=knee,[x,y]=ankle;
    line(c,jeans[far?2:3],u+1,v-4,u+3,v-3);
    line(c,jeans[0],u-2,v+2,u+1,v+1);
    rect(c,jeans[far?2:3],x-3,y-3,6,2);
    // High-top shoes with a white sole and gold heel tab.
    shape(c,ink,x-6,y-3,x+4,y-3,x+5,y,x+10,y+2,x+11,y+6,x-6,y+6);
    rect(c,hood[1],x-4,y-2,8,6);
    shape(c,hood[far?1:2],x-2,y-2,x+3,y-2,x+5,y+1,x+9,y+2,x+9,y+4,x-1,y+4);
    rect(c,far?hood[3]:hood[4],x-5,y+3,15,2);
    if(!far)rect(c,white,x+2,y+3,7);
    rect(c,far?gold:sun,x-5,y-2,2,4);
    line(c,far?hood[3]:white,x+3,y,x+1,y+1);
    line(c,far?hood[3]:white,x+5,y+1,x+3,y+2);
  }
  function arm(c,shoulder,elbow,fist,far,power=0){
    const [u,v]=elbow,[x,y]=fist,dx=x-u,dy=y-v,r=max(1,Math.hypot(dx,dy));
    const cuff=[round(x-5*dx/r),round(y-5*dy/r)];
    segment(c,shoulder,elbow,5,hood,far);
    segment(c,elbow,cuff,5,hood,far);
    line(c,hood[0],u-3,v+3,u+1,v+1);
    line(c,hood[far?2:3],u-3,v-2,u,v-4);
    const [a,b]=cuff;
    for(let j=0;j<3;j++)
      line(c,[ink,hood[3],hood[1]][j],a+(-j*dx-4*dy)/r,b+(-j*dy+4*dx)/r,a+(-j*dx+4*dy)/r,b+(-j*dy-4*dx)/r);
    c.save();
    c.translate(x,y);c.scale(1+.38*power,1+.38*power);c.translate(-x,-y);
    oval(c,ink,x,y,5,5);oval(c,skin[1],x,y,4,4);
    rect(c,skin[2],x-3,y-3,7,6);rect(c,skin[3],x-3,y-3,7,4);
    rect(c,skin[4],x-2,y-4,5,2);rect(c,skin[4],x+3,y-2,1,2);
    rect(c,skin[1],x-2,y+1,4);rect(c,skin[2],x-1,y+2,3);
    rect(c,skin[3],x-2,y+2,2);rect(c,skin[1],x+1,y-2,1,2);
    rect(c,skin[0],x+3,y+1);
    c.restore();
  }
  // The lower half of the coat trails momentum. The split at the belt
  // leaves room for the front leg to pass over the lining on a stride.
  function tails(c,x,y,wind){
    const dx=round(wind),tip=x-18-dx*2,hem=y+21-round(abs(dx)*.8);
    shape(c,ink,x-11,y-7,x+10,y-3,x+16-dx,y+18,x+3,y+20,x-3,y+12,tip+9,hem+3,tip-8,hem,tip-2,hem-7);
    shape(c,hood[0],x-10,y-5,x+9,y-2,x+14-dx,y+16,x+4,y+18,x-2,y+8,tip+8,hem,tip-5,hem-1);
    shape(c,hood[1],x-10,y-6,x+4,y-3,x-1,y+12,tip+7,hem+1,tip-5,hem-1,tip+2,hem-5);
    shape(c,hood[2],x-10,y-4,x-4,y,x-10,y+11,tip+2,hem-1,tip-2,hem-1);
    line(c,hood[3],x-10,y+1,tip+3,hem-6);
    line(c,hood[3],tip-4,hem-2,tip+7,hem-1);
    line(c,sun,tip-3,hem-3,tip+5,hem-2);
    line(c,hood[2],x+8,y+1,x+13-dx,y+16,3);
    line(c,hood[4],x+7,y+2,x+10-dx,y+14);
  }
  function jacket(c,x,y,a,b,bend){
    const p=(...s)=>shape(c,...s),l=(...s)=>line(c,...s);
    p(ink,x-12,y+4,x-11,y-6,a-12,b-1,a+6,b-5,a+12,b+4,x+10,y-6,x+13,y+4);
    p(hood[1],x-10,y+3,x-9,y-5,a-10,b,a+5,b-4,a+10,b+4,x+9,y-5,x+11,y+3);
    p(hood[2],a+3,b-3,a+10,b+3,x+7,y-6,x+10,y,x+3,y-3,x+6,y-14,x+2,y-7);
    p(hood[0],x-7,y-13,x-6,y-8,x+7,y-5,x-3,y-4,x+2,y-2,x-10,y-1);
    l(hood[3],x-9,y-6,a-10,b+5);
    l(hood[3],x+2,y-4,x+7,y-3);l(hood[3],x-3,y-7,x+6,y-6);
    rect(c,hood[0],x-10,y,21,3);
    rect(c,hood[3],x-8,y,6);rect(c,hood[2],x+1,y,9);
    // Lapels, braided piping, brass clasps and a broad waist cinch.
    p(hood[0],a-6,b+1,a+7,b+1,x+7,y-3,x+1,y-2);
    p(hood[3],a-10,b+1,a-7,b+8,a-3,b+8,x+2,y-5,a-2,b+2);
    l(hood[4],a-7,b+3,x+1,y-5);
    p(hood[3],a+8,b+2,a+10,b+8,a+7,b+10,x+4,y-6);
    l(hood[4],a+9,b+4,x+5,y-7);
    for(let n=0;n<2;n++){
      rect(c,gold,x-4,y-8-5*n,2,3);rect(c,sun,x-4,y-8-5*n,2,1);
    }
    rect(c,ink,x-11,y-3,22,4);rect(c,hood[1],x-9,y-2,17,2);
    rect(c,sun,x+1,y-3,6,4);rect(c,ink,x+2,y-2,4,2);rect(c,white,x+1,y-3,4);
    // Hood and loose drawstrings.
    p(ink,a-3,b-6,a-16,b-9,a-20,b-2,a-16,b+7,a-9,b+10,a+5,b);
    p(hood[2],a-4,b-4,a-16,b-7,a-18,b-2,a-15,b+6,a-9,b+7,a+1,b);
    p(hood[1],a-17,b-3,a-14,b+4,a-7,b+6,a-12,b+7,a-16,b+4);
    l(hood[3],a-18,b-2,a-15,b+4);l(hood[0],a-13,b,a-7,b+3,2);
    l(hood[3],a-17,b-1,a-12,b);l(hood[4],a-18,b-2,a-17,b);
    l(hood[4],a+4,b+1,a+3-bend,b+13);l(hood[3],a+7,b+1,a+7-bend,b+10);
    rect(c,sun,a+3-bend,b+13,1,3);rect(c,gold,a+7-bend,b+10,1,3);
  }

  // Pose keys: hip, shoulders, far knee + ankle, near knee + ankle,
  // far elbow + fist, near elbow + fist, trailing hair, head tilt.
  const sprint=[
    [0, -4,-32, 5,-52,  13,-29, 2,-13,  -13,-17,-27,-9,  0,-36,14,-31, 10,-38,20,-50, 7,3],
    [2, -2,-30, 7,-49,  15,-21,15,-6,   -9,-18,-25,-22, -1,-37,12,-27, 3,-34,18,-40, 5,3],
    [4, -3,-31, 5,-51,   7,-17, 0,-6,    9,-24, -8,-16, 15,-36,28,-43, -9,-40, 0,-26, 5,3],
    [6, -4,-32, 5,-52, -11,-17,-26,-9,  12,-29, 2,-13,  15,-38,26,-51,-12,-40,-3,-29, 7,3],
    [8, -2,-30, 7,-49,  -9,-18,-25,-22, 14,-21,15,-6,   23,-41,30,-54,-13,-44,-9,-29, 5,3],
    [10,-3,-31, 5,-51,   9,-24,-8,-16,   6,-17, 0,-6,   12,-37,26,-42,-6,-35, 7,-28, 5,3]
  ];
  sprint.push([12,...sprint[0].slice(1)]);
  const dive=[
    [-20,-3,-39, 1,-61,   16,-32,19,-16, -11,-22,-17,-9,   20,-56,32,-49,-17,-62,-24,-77,-3,1],
    [-12, 0,-34, 6,-55,   18,-28,19,-10,  -5,-17,-21,-16,  22,-50,33,-58,-16,-53,-21,-68, 0,2],
    [ -8,-2,-31, 6,-50,   14,-22,19,-6,  -13,-19,-25,-10,  20,-41,32,-50,-16,-43,-24,-56, 2,2]
  ];
  const punch=[
    [-6,-3,-28,  4,-47, 14,-22, 15,-6, -12,-16,-23,-6,  21,-40,30,-48,-17,-42,-9,-30, 4,3],
    [-3,-7,-27, -5,-46, 10,-20, 15,-6, -17,-16,-23,-6,  15,-42,23,-52,-25,-43,-15,-34,0,1],
    [-2,-5,-28, -1,-48, 13,-20, 15,-6, -16,-16,-23,-6,  17,-40,20,-53,-20,-39,-8,-31, 1,1],
    [-1,-1,-26,  6,-45, 16,-20, 16,-6, -13,-16,-23,-6,  17,-32,23,-43, -5,-33,10,-36, 4,2],
    [ 0, 3,-25, 13,-44, 19,-20, 16,-6,  -9,-14,-23,-6,   5,-31,15,-25, 24,-41,42,-44, 8,1],
    [ 3, 4,-25, 14,-44, 20,-20, 16,-6,  -8,-14,-23,-6,   5,-31,16,-25, 25,-43,42,-44, 5,1],
    [ 6, 1,-27,  8,-46, 17,-20, 16,-6, -11,-15,-23,-6,   5,-31,16,-25, 14,-36,30,-42, 0,2],
    [ 8,-1,-26,  3,-45, 15,-20, 16,-6, -12,-15,-23,-6,  14,-33,20,-45, -2,-31,13,-35,-1,1],
    [12,-1,-32, -6,-54, 16,-23, 14,-7,  -7,-15,-17,-6,  14,-43,24,-54,-14,-41,-1,-32,-2,0],
    [17, 1,-36, -8,-57, 18,-29, 18,-12,  4,-18,-10,-8,  12,-52,24,-61,-15,-44,-3,-36,-3,0],
    [24,-2,-30,  0,-51, 15,-23, 17,-7,  -7,-14,-19,-6,  16,-43,25,-54,-11,-38, 3,-34,-1,1]
  ];
  sprint.push(...punch.map(row=>[row[0]+20,...row.slice(1)]));
  // Stay tucked until the last frame of descent, then stamp both feet down.
  for(const row of punch){
    const key=row.slice();
    if(key[0]<0){
      key[6]-=5;key[7]-=8;key[8]-=3;
      key[10]-=3;key[12]-=7;
    }
    dive.push(key);
  }
  function pose(keys,t){
    let i=1;
    while(i<keys.length-1&&keys[i][0]<t)i++;
    const a=keys[i-1],b=keys[i],p=clamp((t-a[0])/(b[0]-a[0]));
    return a.map((n,j)=>round(n+(b[j]-n)*p));
  }
  const punchPower=t=>clamp(min((t+3)/3,(8-t)/6));
  function body(c,t,drop,reduced){
    const [,x,y,a,b,k,l,u,v,m,n,w,h,e,f,g,j,r,s,i,o,wind,tilt]=pose(drop?dive:sprint,drop?t:t+20);
    leg(c,[x+3,y],[k,l],[u,v],true);
    tails(c,x,y,wind);
    leg(c,[x-3,y],[m,n],[w,h],false);
    arm(c,[a+5,b],[e,f],[g,j],true);
    jacket(c,x,y,a,b,wind);
    head(c,a+3+tilt,b-15+tilt,t,wind,reduced);
    // Keep the punch centred on the simulation contact through the impact zoom.
    const power=reduced?0:punchPower(t);
    const offset=round(44-44/(1+.2*power)),reach=round(11*power);
    arm(c,[a-5,b+2],[r+round(reach*.5),s+round(offset*.55)],[i+reach,o+offset],false,power);
    rect(c,hood[3],a-8,b-2,5);
    rect(c,hood[4],a-8,b-2,2);
  }

  function whirl(c,t,front,hit,reduced){
    if(t< -3||t>10)return;
    const fade=clamp((11-t)/7);
    const size=clamp((t+3)/4),radius=25+size*17+max(0,t)*2;
    // Two passes put the back of the pressure wave behind Zhou's head.
    const start=front?0:PI;
    const end=front?PI:2*PI;
    c.save();
    c.globalAlpha*=fade*(reduced?.58:1);
    for(let j=0;j<(reduced?1:3);j++){
      const r=radius+j*5,h=(10+size*5+j)*.85;
      for(let step=0;step<96;step++){
        const a=start+(end-start)*step/96;
        const phase=(a/PI+2+(t+3)*.14+j*.32)%1;
        if(phase>.8||phase>size+.22)continue;
        const x=4+r*cos(a),y=-41+h*sin(a)-x*.1;
        const w=max(1,round((j?2:4)*phase*fade));
        if(!j)rect(c,'#fd5044',x,y-w,2,w+1);
        rect(c,j===2?sky:sun,x,y-w-1,2,w);
        if(!j&&w>1)rect(c,white,x,y-w,2,w-1);
      }
    }
    if(!front&&t>=0&&t<9&&hit){
      const r=1+t*3;
      for(let n=0;n<10;n++){
        const a=n*.628+.28,b=r+((n*17)%15+3)*fade;
        const x=42+r*cos(a),y=-44+r*sin(a),u=42+b*cos(a),v=-44+b*sin(a);
        if(!reduced)line(c,n%2?sky:gold,x,y,u,v,2);
        line(c,n%2?white:sun,x,y,u,v);
      }
    }
    if(front&&hit&&t>=0&&t<4&&!reduced)gleam(c,42,-44,9-2*t);
    c.restore();
  }

  function trail(c,t,drop){
    if(t>=0||t< -18)return;
    for(let j=0;j<6;j++){
      const d=(t*3+j*17+60)%23,offset=(j*37)%42-22;
      const color=[sky,'#e9faff',sun][j%3],w=j%2?1:2;
      if(drop)rect(c,color,offset,-82-d,w,8+j);
      else rect(c,color,-40-d,offset-43,14+j,w);
    }
  }
  const frames=new Map(),titles=new Map();
  function layer(width,height){
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    return canvas.getContext('2d');
  }
  function sprite(t,drop,reduced){
    const key=t+'/'+drop+'/'+reduced;
    if(!frames.has(key)){
      const c=layer(120,104);
      c.translate(54,103);body(c,t,drop,reduced);
      frames.set(key,c.canvas);
    }
    return frames.get(key);
  }
  function stand(c,z,dt,reduced){
    // Hands on hips, then two shoulder lifts in sync with the two syllables.
    const t=z.age-z.impact,beat=max(0,1-abs(dt-6)/6,1-abs(dt-21)/10);
    const grin=beat>.23,breathe=round(sin(t*.135));
    const bob=reduced?0:breathe-round(beat*3),lean=round(beat*(reduced?1:4));
    const shoulder=-57+bob,x=-2-lean;
    const phase=reduced?0:floor(t/6)%8;
    const key=['stand',bob,lean,grin,t%80<3,phase].join('/');
    if(!frames.has(key)){
      const art=layer(100,102);
      art.translate(50,101);
      leg(art,[3,-35],[11,-21],[13,-6],true);
      tails(art,0,-35,round(2*sin(phase*PI/4)));
      leg(art,[-4,-35],[-7,-21],[-12,-6],false);
      arm(art,[x+5,shoulder],[19,-42+bob],[10,-34],true);
      jacket(art,0,-35,x,shoulder,1);
      head(art,x+3,shoulder-15-lean,t%80<3?10:14+phase,round(sin(phase*PI/4)),reduced,grin);
      arm(art,[x-5,shoulder+3],[-19,-41+bob],[-8,-32],false);
      frames.set(key,art.canvas);
    }
    c.drawImage(frames.get(key),-50,-101);
    if(dt<0||dt>=42)return;
    c.save();
    c.scale(z.face,1); // Never mirror lettering on the right.
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    for(const delay of [0,14]){
      const age=dt-delay;
      if(age<0||age>=27)continue;
      c.save();
      const x=delay?16:-16,y=-101-(delay?10:0)-(reduced?0:round(age*.5));
      c.translate(x,y);
      c.globalAlpha*=clamp((27-age)/9);
      c.font=(delay?'bold 18px':'bold 16px')+' Pixel, sans-serif';
      c.strokeStyle=ink;c.lineWidth=4;c.strokeText('HA',0,1);
      c.fillStyle='#be2751';c.fillText('HA',0,2);
      c.fillStyle=delay?sun:white;c.fillText('HA',0,0);
      if(!reduced&&age<12)gleam(c,delay?16:-16,-3,3);
      c.restore();
    }
    c.restore();
  }
  const scarlet='#f32641',navy='#151543',ember='#ff7822',blue='#0571db';
  // A long taper, one column (or row) at a time, even when the camera zooms.
  function spike(c,color,x,y,u,v,r){
    const dx=u-x,dy=v-y,horizontal=abs(dx)>abs(dy),steps=max(1,round(max(abs(dx),abs(dy))));
    c.fillStyle=color;
    for(let i=0;i<=steps;i++){
      const p=i/steps,w=round(r*(1-p)),a=round(x+dx*p),b=round(y+dy*p);
      if(horizontal)c.fillRect(a,b-w,1,2*w+1);
      else c.fillRect(a-w,b,2*w+1,1);
    }
  }
  function speedLines(c,x,y,t,hit){
    if(t< -9||t>13)return;
    const pulse=hit&&t>=0?clamp(1-t/14):clamp((t+10)/12)*clamp((4-t)/5)*.48;
    c.save();
    c.globalAlpha*=pulse;
    // Leave an open window around both fighters.
    const vignette=c.createRadialGradient(x,y,54,x,y,305);
    vignette.addColorStop(0,'#0b063a00');vignette.addColorStop(.5,'#210a5b72');
    vignette.addColorStop(1,'#070022ca');
    rect(c,vignette,0,0,640,360);
    for(let j=0;j<68;j++){
      const k=(j*103+21)%100/100;
      const angle=2*PI*(j+k*.52)/68,dx=cos(angle),dy=sin(angle);
      const edge=min(((dx>0?640:0)-x)/dx,((dy>0?360:0)-y)/dy);
      if(edge<91)continue;
      const distance=max(71,edge*(.34+.52*k)),travel=((t+10)*(j%3+2)+j*19)%37/37;
      const start=distance+(edge-distance)*travel*.6,end=min(edge,start+45+edge*(1-k)*.4);
      const u=x+end*dx,v=y+end*dy,a=x+start*dx,b=y+start*dy;
      const thickness=j%4===0?6:j%3===0?3:1;
      spike(c,[scarlet,sky,white,sun,blue,white][j%6],u,v,a,b,thickness);
      if(thickness>=3)spike(c,j%2?white:sun,u,v,a+dx*12,b+dy*12,thickness*.5);
      if(!(j%3))line(c,white,a-dx*9,b-dy*9,a-dx*21,b-dy*21);
    }
    c.restore();
  }
  function shock(c,t){
    if(t<0||t>14)return;
    c.save();
    const fade=clamp((15-t)/9),r=18+7*t;
    c.globalAlpha*=fade;
    // Broken concentric arcs fling out from the fist, leaving the core clear.
    for(let k=0;k<3;k++){
      const w=r+k*6,h=w*.73;
      const steps=round(w*3.6),weight=max(1,round((k?2:4)*fade));
      for(let j=0;j<steps;j++){
        const a=j*2*PI/steps;
        if(sin(a*4+k*4+t*.49)>(k?.27:.68))continue;
        const dx=cos(a)*w,dy=sin(a)*h;
        rect(c,[sun,sky,white][k],42+dx,-44+dy-.18*dx,weight,weight);
        if(!k)rect(c,white,42+dx,-44+dy-.18*dx,weight,1);
      }
    }
    for(let j=0;j<22;j++){
      const a=j*2*PI/22+.16*sin(j*7),dx=cos(a),dy=sin(a);
      const d=(j%3?15:36)+r+(j*29)%17,b=d+(26+(j*31)%46)*fade;
      const px=42+dx*d,py=-44+dy*d;
      spike(c,[ember,sun,sky][j%3],px,py,42+dx*b,-44+dy*b,j%3?2:4);
      if(!(j%3))spike(c,white,px,py,42+dx*b,-44+dy*b,1);
    }
    // A flash floor and angular chunks fall back on parabolic paths.
    const spread=58+t*8;
    for(const s of [-1,1]){
      spike(c,ember,12,-2,12+s*spread,-5,5*fade);
      spike(c,white,9,-3,9+s*(spread+16),-3,3*fade);
      spike(c,sun,12+s*23,-3,12+s*(spread+7),-16-2*t,4*fade);
      spike(c,white,12+s*26,-2,12+s*(spread-3),-13-2*t,2*fade);
      for(let i=0;i<8;i++){
        const q=t+1+i%4,dy=(i*7)%9+3;
        const x=11+s*(28+q*(5+(i*7)%6)),y=min(0,round(q*(.52*q-dy)-2));
        const size=round((i%3+2)*fade);
        if(y===0||size===0)continue;
        shape(c,ink,x-size,y,x-1,y-size-2,x+size+1,y-1,x+size,y+size,x-size,y+size-1);
        shape(c,i%2?hood[3]:hair[3],x-size+1,y,x,y-size-1,x+size,y,x+1,y+size-1);
        line(c,i%2?sun:sky,x-size,y,x,y-size-1);
        rect(c,white,x,y-size-1,2);
      }
    }
    c.restore();
  }
  function lettering(tone){
    const en=window.I18n?.en;
    const text=en?'ZHOU CRASHES IN!!':'【周姐轰入！！】';
    const font=(en?22:24)+'px Pixel, sans-serif';
    const key=text+tone+document.fonts?.check(font,text);
    if(titles.has(key))return titles.get(key);
    const c=layer(492,128);
    c.scale(2,2);c.translate(123,31);
    c.font=font;c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';
    const [edge,base,hue,lit]=tone===0?[blue,navy,sky,'#d7ffff']:
      tone===1?[scarlet,'#9b103b',sun,white]:[ember,'#a91236','#ffb616','#fff3a4'];
    // Layered sawtooth banner. The two slashes cross behind the lettering.
    shape(c,ink,-119,13,-88,-3,-107,-19,-72,-12,-83,-27,-35,-14,
      -54,-23,1,-17,56,-22,44,-15,108,-24,94,-9,122,-5,94,6,111,14,
      63,15,82,23,17,17,-43,23,-35,17,-109,25,-89,13);
    shape(c,edge,-109,11,-76,-3,-103,-16,-62,-10,-71,-21,-18,-11,
      -24,-16,18,-13,98,-20,87,-5,113,-4,89,4,103,12,51,12,60,18,
      -3,13,-45,20,-36,14,-98,21,-84,11);
    shape(c,base,-106,18,-65,-14,-50,-11,109,-23,79,-5,98,2,69,11,-9,15);
    shape(c,ink,-100,11,-77,-11,98,-15,69,11,-17,14,-10,11,-74,17);
    shape(c,hue,-106,21,-49,14,-75,21,-70,18);
    shape(c,hue,70,-16,109,-23,82,-15,90,-18);
    spike(c,white,97,-17,122,-22,1);
    spike(c,white,-93,16,-118,20,1);
    // Keep the type upright relative to the reader when Fei fights on the right.
    c.transform(1,-.028,-.18,1,0,-1);
    c.lineWidth=6;c.strokeStyle=ink;c.strokeText(text,-1,2,170);
    c.lineWidth=3;c.strokeStyle=edge;c.strokeText(text,-1,2,170);
    c.lineWidth=2;c.strokeStyle=ink;c.strokeText(text,0,0,170);
    c.fillStyle=base;c.fillText(text,0,2,170);
    c.fillStyle=edge;c.fillText(text,0,1,170);
    const color=c.createLinearGradient(0,-9,0,10);
    color.addColorStop(0,white);color.addColorStop(.45,lit);
    color.addColorStop(.46,hue);color.addColorStop(1,tone===0?'#389aff':'#ff7d20');
    c.fillStyle=color;c.fillText(text,0,0,170);
    titles.set(key,c.canvas);
    return c.canvas;
  }
  function caption(c,z,t,reduced,split){
    if(t< -17||t>19)return;
    const a=c.getTransform();
    const landing=z.startX??z.dest??z.x;
    const x=round(a.a*landing+a.e),y=round(a.d*(z.ground??z.y)+a.f);
    const side=landing<320?1:-1;
    const high=z.mode==='drop'||y<250;
    const initial=high?320+side*min(136,max(0,208-abs(x-320))):
      max(211,min(429,round(320+(x-320)*.55)));
    const open=clamp(min((t+18)/4,(20-t)/6));
    const rush=reduced?1:clamp((t+6)/5);
    const anchor=round(320*rush+initial*(1-rush));
    const peak=z.hit&&t>=0?clamp(1-t/5):0;
    const bounce=sin((t+16)*.55);
    const width=reduced?386:round((334+24*bounce+(154+63*peak)*rush)*(.6+.4*open));
    const height=reduced?91:round((85+5*bounce+(44+25*peak)*rush)*(.65+.35*open));
    const top=round(max(113,min(135,y-133))+(reduced?0:-4*bounce));
    c.save();
    c.setTransform(1,0,0,1,0,0);
    if(!reduced){
      c.save();
      if(split)c.globalAlpha*=.25;
      speedLines(c,max(2,min(638,round(a.a*(z.x+42*z.face)+a.e))),
        max(2,min(358,round(a.d*(z.y-44)+a.f))),t,z.hit);
      c.restore();
    }
    c.globalAlpha*=open;
    c.translate(split?480:anchor,split?121:top);
    if(split)c.scale(.53,.53);
    const tone=reduced?2:t< -5?0:t<4?1:2;
    c.drawImage(lettering(tone),-round(width/2),-round(height/2),width,height);
    if(!reduced){
      for(const s of [-1,1]){
        const d=s*width*.382;
        const q=round(height*.18);
        gleam(c,d,s>0?q:-q,round(7+2*bounce+4*peak));
        gleam(c,d*.91,-s*q,4);
        for(let i=0;i<5;i++){
          const r=abs(d)+14+i*7,dy=sin(i*5+t*.5);
          spike(c,[white,sky,sun][i%3],r*s,dy*16,r*s+s*(i*5+18),dy*27,1);
        }
      }
    }
    c.restore();
  }
  function draw(c,z,reduced=false,showText=true,split=false){
    const t=round(z.age-z.impact),drop=z.mode==='drop';
    if(z.age<0||z.age>=z.length)return;
    c.save();
    c.imageSmoothingEnabled=false;
    if(showText&&c.canvas.width===640&&c.canvas.height===360)caption(c,z,t,reduced,split);
    c.translate(round(z.x),round(z.y));c.scale(z.face,1);
    c.globalAlpha*=min(clamp((z.age+1)/4),clamp((z.length-z.age)/9));
    if(z.crowded)c.globalAlpha*=.36;
    if(z.y>=301)oval(c,'#0a092955',-2,1,23,3);
    if(t>=22&&z.age<z.depart){
      stand(c,z,z.age-z.laugh,reduced);
      c.restore();
      return;
    }
    if(!reduced)trail(c,t,drop);
    whirl(c,t,false,z.hit,reduced);
    if(!reduced&&z.hit)shock(c,t);
    c.save();
    if(!reduced&&t>=-2&&t<=7){
      const power=punchPower(t);
      c.translate(round(42-(42+round(11*power))*(1+.24*power)),0);
      c.scale(1+.24*power,1+.2*power);
    }
    const poseFrame=z.age>=z.depart?8+z.age-z.depart:t;
    c.drawImage(sprite(poseFrame,drop,reduced),-54,-103);
    c.restore();
    whirl(c,t,true,z.hit,reduced);
    c.restore();
  }
  // The gatekeeper uses the same silhouette as Fei's support, but her
  // windup, contact and recovery frames are driven by the monster clock.
  function boss(c,m){
    const age=m.age||0,up=m.tell>0,flight=m.travel>0,attack=m.swing>0;
    const running=abs(m.vx||0)>.3;
    const leap=m.skill==='leap';
    c.save();c.imageSmoothingEnabled=false;
    if(!up&&!attack&&!flight&&!running){
      stand(c,{face:1,impact:0,age},-1,false);
    }else{
      const t=up ? -max(2,round(m.tell/(m.wind||30)*6))
        : flight&&leap ? -max(1,round(m.travel*.7))
        : flight ? -1 : attack ? (leap||m.skill==='dash'?8:16)-m.swing : -20+floor(age*.7)%12;
      const hit=attack&&!flight;
      if(hit)whirl(c,t,false,true,false);
      c.drawImage(sprite(t,leap,false),-54,-103);
      if(hit)whirl(c,t,true,true,false);
      if(up){
        const v=1-m.tell/(m.wind||30);
        gleam(c,-14,-34,round(2+v*4));
        if(v>.63)gleam(c,6,-58,round(2+v*2));
      }
    }
    c.restore();
  }
  window.ZhouArt={draw,boss};
})();
