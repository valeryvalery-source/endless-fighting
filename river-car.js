// Cairns' slipstream. The road, hazard lights, rims and exhaust all run
// from the collision clock, including during freezes and online play.
(() => {
  'use strict';
  const ink='#090c22',night='#1a2147',steel='#58638b',chrome='#a6c5e6';
  const rust='#812545',red='#cc3332',flame='#ff6828',orange='#ff9e17';
  const gold='#ffd34c',lemon='#fff29a',white='#fffdeb',cyan='#84fcff';
  const {sin,cos,PI,round}=Math;

  window.createRiverCar=({box,line,oval,shard,glow,star,reduced})=>{
    // Native scanlines keep the sloping glass and roof crisp at 640 px.
    function body(c) {
      const r=(x,y,w,h,color)=>box(c,x,y,w,h,color);
      const l=(x,y,u,v,color)=>line(c,x,y,u,v,color);
      function panel(color,...v){
        let lo=0,hi=-48;
        for(let i=1;i<v.length;i+=2){lo=Math.min(lo,v[i]);hi=Math.max(hi,v[i])}
        for(let y=lo;y<hi;y++){
          const cuts=[];
          for(let i=0,k=v.length-2;i<v.length;k=i,i+=2){
            const a=v[i+1],b=v[k+1];
            if(y<Math.min(a,b)||y>=Math.max(a,b))continue;
            cuts.push(round(v[i]+(y+.5-a)*(v[k]-v[i])/(b-a)));
          }
          cuts.sort((a,b)=>a-b);
          for(let i=0;i<cuts.length;i+=2)
            r(cuts[i],y,Math.max(1,cuts[i+1]-cuts[i]),1,color);
        }
      }
      // Raised rear wing and two independent mounts.
      r(-65,-35,5,13,ink);r(-53,-34,4,13,ink);
      panel(ink,-72,-38,-45,-38,-40,-32,-70,-32);
      r(-70,-37,24,1,lemon);r(-68,-36,21,2,orange);
      panel(ink,-70,-25,-65,-31,-45,-31,-20,-44,6,-44,32,-30,57,-26,
        69,-18,71,-6,57,-4,-59,-4,-70,-11);
      // Canopy, roof and reflected skyline.
      panel(orange,-54,-26,-20,-43,6,-43,35,-27);
      panel(ink,-41,-27,-16,-41,5,-41,30,-26);
      panel('#264372',-32,-28,-15,-40,3,-40,19,-28);
      panel('#438ab2',-26,-32,-15,-40,3,-40,-3,-37,-10,-36,-14,-32);
      panel('#2e608b',8,-38,25,-29,19,-29);
      l(4,-40,19,-28,ink);l(13,-36,25,-30,cyan);
      l(-19,-42,6,-42,lemon);l(-14,-39,0,-39,white);
      l(-20,-35,-9,-35,cyan);l(-24,-33,-16,-33,'#98d9e8');
      l(-20,-29,-19,-38,ink);l(-18,-29,-17,-39,ink);
      // Wedge nose, sill, diagonal metallic flake and rear side intake.
      panel(rust,-68,-28,-40,-29,25,-29,57,-24,67,-17,69,-7,-58,-7,-68,-14);
      panel(flame,-68,-27,-43,-29,26,-28,57,-24,67,-17,69,-12,-50,-12,-68,-19);
      panel(orange,-63,-29,24,-28,53,-25,65,-19,36,-19,-50,-14,-60,-17);
      panel(gold,-66,-28,-45,-30,24,-28,56,-24,59,-21,37,-24,2,-24,-56,-22);
      panel(white,-45,-29,-11,-29,28,-28,39,-26,3,-27,-38,-26);
      l(-65,-28,-53,-29,lemon);l(39,-26,55,-24,lemon);
      panel(red,-28,-21,-12,-21,-22,-10,-31,-10);
      panel(ink,-31,-22,-16,-22,-25,-13,-30,-13);
      l(-27,-20,-20,-20,chrome);l(-28,-18,-23,-18,steel);
      l(-18,-25,-15,-11,rust);l(23,-24,19,-11,rust);
      r(-13,-24,6,2,rust);r(-12,-24,5,1,white);
      r(12,-32,9,4,ink);r(13,-32,6,2,flame);r(14,-32,4,1,lemon);
      r(-29,-9,58,3,night);r(-24,-9,52,1,cyan);
      r(-20,-11,40,1,red);r(9,-14,14,1,gold);
      panel(ink,-9,-24,10,-24,7,-12,-12,-12);
      // Race number 07.
      r(-6,-22,5,8,white);r(-5,-20,3,4,night);
      r(1,-22,6,2,white);l(5,-20,2,-14,white);l(6,-20,3,-14,white);
      for(let i=0;i<3;i++)l(13+3*i,-16,15+3*i,-21,white);
      // Front splitter, lamps and four incandescent rear segments.
      panel(ink,54,-21,64,-21,68,-17,57,-16);
      r(56,-20,8,2,white);r(60,-18,6,1,cyan);
      r(59,-13,10,5,ink);r(60,-12,7,1,steel);r(63,-9,6,1,chrome);
      r(56,-7,16,2,ink);r(59,-7,13,1,lemon);
      r(-69,-26,13,6,ink);
      for(let i=0;i<4;i++){
        r(-68+3*i,-25,2,4,'#ff3356');r(-68+3*i,-25,2,1,white);
      }
      r(-68,-17,7,5,night);r(-68,-16,6,2,cyan);
      for(const x of [-44,42]){
        oval(c,x,-12,15,14,ink);
        oval(c,x,-12,13,12,steel);
        oval(c,x,-12,12,12,ink);
      }
    }
    let shell;
    function paintBody(c) {
      if(!shell){
        shell=document.createElement('canvas');
        shell.width=150;shell.height=48;
        const paint=shell.getContext('2d');
        paint.translate(75,46);
        body(paint);
      }
      c.drawImage(shell,-75,-46);
    }

    function warning(c,p) {
      const t=p.age;
      c.translate(p.face===1?0:640,303);c.scale(p.face,1);
      const alpha=c.globalAlpha;
      c.globalAlpha*=.36;
      box(c,0,-3,640,2,orange);
      for(let x=0;x<640;x+=38)box(c,x+(reduced?0:2*t)%38,-5,16,2,lemon);
      c.globalAlpha=alpha;
      glow(c,18,-24,48,22,flame);
      // A triangle in the entry lane. Countdown chevrons fill in order.
      for(let y=0;y<26;y++){
        const w=round(y*.58);
        box(c,23-w,-39+y,w*2+1,1,ink);
        if(w>=3&&y<24)box(c,26-w,-39+y,w*2-5,1,gold);
      }
      box(c,22,-30,3,9,ink);box(c,22,-19,3,3,ink);
      for(let i=0;i<3;i++){
        const x=44+i*15;
        for(const s of [-1,1]){
          line(c,x,-25+8*s,x+8,-25,ink,8);
          line(c,x,-25+8*s,x+8,-25,t>=p.delay*(i+1)/4?white:orange,4);
        }
      }
    }

    return (c,p,front)=>{
      if(front)return;
      c.save();
      if(!p.launched){warning(c,p);c.restore();return}
      const t=reduced?0:p.age-p.delay;
      c.translate(round(p.x),round(p.y+20));c.scale(p.face,1);
      const alpha=c.globalAlpha;
      c.globalAlpha*=.55;
      oval(c,0,0,74,4,ink);
      for(let i=0;i<5;i++)
        box(c,-63-i*9,-9-i*4,31+i*6+((t*7+i)%11),2,i<3?flame:red);
      c.globalAlpha=alpha;
      glow(c,68,-18,28,7,cyan);
      glow(c,-69,-22,24,11,red);
      glow(c,-14,-3,45,4,cyan);
      shard(c,-61,-15,-48-7*sin(t),2,7,'#278fff');
      shard(c,-61,-15,-34-6*cos(t),0,4,cyan);
      shard(c,-62,-15,-16-6*sin(t),0,3,white);
      box(c,-124,-24,58,2,red);
      box(c,62,-19,35,1,cyan);
      paintBody(c);
      for(const x of [-44,42]){
        oval(c,x,-12,10,10,night);
        oval(c,x,-12,8,8,chrome);
        oval(c,x,-12,7,7,ink);
        for(let i=0;i<5;i++){
          const a=i*PI*2/5+t*.52;
          line(c,x,-12,x+7*cos(a),-12+7*sin(a),i%2?steel:chrome,2);
        }
        oval(c,x,-12,3,3,night);oval(c,x,-12,2,2,gold);
        if(!reduced)for(let i=0;i<5;i++){
          const n=(i*7+t*4)%24;
          box(c,x-9-n,-1-round(4*sin(n*PI/24)),3,1,i%2?gold:orange);
        }
      }
      star(c,63,-19,7,3,white);
      c.restore();
    };
  };
})();
