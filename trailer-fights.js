// Opening reel. Stage the real moves in a private duel, including startup,
// contact freeze, projectile trajectories, rebound and recovery. Keys on the
// dolly track are [reel frame, simulation tick, focus X, magnification, floor Y].
(() => {
  'use strict';
  const shots={
    duel:{
      cast:['pan','lee'],stage:2,x:[217,478],tint:'#ff9251',
      pads:t=>[{right:t<18,guard:t>=18&&t<=28,light:t===35||t===48,heavy:t===62,special:t===108,ultimate:t===147},
        {left:t<28,parry:t===1,light:t===21}],
      track:[[0,0,345,1.84,283],[18,16,274,2.22,288],[33,26,270,3.14,319],
        [54,43,273,2.77,304],[69,56,277,2.91,306],[83,69,285,2.34,308],
        [109,93,303,1.96,299],[130,120,335,2.12,295],[160,149,367,2.5,301],
        [193,183,375,2.82,305],[210,197,381,2.1,294],[240,217,398,1.76,277]]
    },
    gravity:{
      cast:['zoe','jessie'],stage:5,x:[188,472],tint:'#c776ff',
      pads:t=>[{ultimate:t===9,heavy:t>95&&t<142},{left:t<12}],
      track:[[0,0,218,3.26,326],[21,17,224,2.88,308],[43,30,304,1.51,276],
        [77,52,322,1.65,273],[113,85,381,2.14,287],[147,114,311,1.8,284],
        [177,141,237,2.86,308],[196,153,274,2.25,299],[211,159,356,2.19,300],
        [240,175,360,1.55,277]]
    },
    blade:{
      cast:['x','scarlett7'],stage:3,x:[178,434],tint:'#77a6ff',
      pads:t=>[{switchWeapon:t===0,light:t===2||t===22||t===42},{left:t<23}],
      track:[[0,0,207,3.22,320],[24,20,283,2.0,292],[49,43,265,1.83,287],
        [69,60,249,1.59,281],[93,78,244,1.55,282],[110,93,330,2.15,304],
        [124,100,345,2.39,314],[147,115,343,1.98,311],[163,126,345,1.88,307],
        [181,134,353,2.12,313],[210,151,384,1.78,291]]
    },
    buddha:{
      cast:['jiahui','nikolaos'],stage:1,x:[224,438],tint:'#ffe483',
      pads:t=>[{ultimate:t===4,light:t===64,heavy:t===92},{}],
      track:[[0,0,241,3.05,321],[18,11,231,1.93,301],[45,18,258,1.27,288],
        [87,38,290,1.24,297],[107,50,302,1.36,294],[134,73,357,1.64,277],
        [151,87,437,2.1,291],[173,102,338,1.59,278],[193,115,365,1.69,280],
        [216,133,396,1.52,284]]
    },
    finish:{
      cast:['river','pan'],stage:0,x:[178,441],tint:'#ffb734',
      pads:t=>[{parry:t===1,light:t===28||t===38,heavy:t===51,left:t>66&&t<116,ultimate:t===116},
        {left:t<27}],
      track:[[0,0,295,1.8,282],[22,17,381,2.25,295],[40,32,377,3.15,322],
        [60,47,378,2.77,315],[79,58,383,2.48,305],[103,80,398,2.07,302],
        [129,116,338,1.81,282],[153,127,304,2.41,311],[181,138,304,2.15,300],
        [192,142,412,2.57,322],[211,151,440,2.11,307],[240,170,457,1.89,295]]
    }
  };
  let current;
  const {round,min,max,sin,cos}=Math;
  function begin(shot){
    const scene=new Duel(...shot.cast);
    scene.fighters.forEach((f,i)=>{f.x=shot.x[i];f.energy=100});
    const colors=shot.cast.map(id=>endlessCast.find(h=>h.id===id).color);
    return {shot,scene,fx:new BattleFX(colors),tick:-1,impact:0};
  }
  function advance(s,tick,audible){
    while(s.tick<tick){
      const events=s.scene.step(...s.shot.pads(++s.tick));
      s.impact*=.76;
      for(const e of events){
        if(audible&&['hit','block','fire','attack','parry'].includes(e.type))
          sound.battleEvent(e,s.scene.fighters[e.owner]);
        if(e.type==='xAssist'){
          // Cast Zoe for this take. The engine still handles her actual
          // deployment, bind and the automatic four-hit greatsword rush.
          const ally=s.scene.fighters[e.owner].supports[0];
          ally.kind=e.hero='zoe';ally.length=154;
        }
        if(e.type==='hit'||e.type==='block'){
          s.impact=max(s.impact,e.finisher?1:e.damage>=7?.65:e.damage>2?.38:.14);
        }
      }
      s.fx.update(s.scene,events);
      s.fx.xWords.length=0;
    }
  }
  function sample(track,frame){
    let i=1;
    while(i<track.length-1&&track[i][0]<frame)i++;
    const lo=track[i-1],hi=track[i],u=max(0,min(1,(frame-lo[0])/(hi[0]-lo[0])));
    const smooth=u*u*(3-2*u);
    const at=k=>lo[k]+(hi[k]-lo[k])*(k===1?u:smooth);
    return [Math.floor(at(1)),at(2),at(3),at(4)];
  }
  function backdrop(c,shot,t,focus,z,floor){
    const art=window.FightingStageArt;
    const stage=shot.stage;
    // The far wall travels more slowly than the action. Pin the floor
    // seam in both planes, even for the tightest punch close-up.
    const scale=max(1.04+(z-1)*.41,(362-floor)/57,floor/303);
    const dx=min(0,max(640-scale*640,320-(320+.52*(focus-320))*scale));
    c.save();
    c.translate(round(dx),round(floor-303*scale));
    c.scale(scale,scale);
    if(art?.naturalWidth){
      c.drawImage(art,stage%2*640,Math.floor(stage/2)*360,640,360,0,0,640,360);
    }else{
      const sky=c.createLinearGradient(0,0,0,316);
      sky.addColorStop(0,'#0d0c2c');sky.addColorStop(.83,shot.tint);sky.addColorStop(1,'#191938');
      c.fillStyle=sky;c.fillRect(0,0,640,360);
      for(let j=0;j<40;j++){
        c.fillStyle='#13132b';c.fillRect(j*16,195+(j*51%81),16,108);
        c.fillStyle=shot.tint;c.fillRect(j*16+2,200+(j*51%81),7,1);
      }
      c.fillStyle='#25213c';c.fillRect(0,303,640,57);
    }
    window.drawScenery?.(c,stage,t,false);
    c.restore();
    c.fillStyle='#0e0b2538';c.fillRect(0,0,640,360);
  }
  function draw(c,id,frame,audible=false){
    const shot=shots[id];
    if(!shot)return;
    const [tick,x,z,floor]=sample(shot.track,frame);
    if(current?.shot!==shot||current.tick>tick)current=begin(shot);
    // Reconstruct a skipped scene without playing its old hits in a burst.
    advance(current,tick,audible&&tick-current.tick<9);
    const {scene,fx,impact}=current;
    const focus=x+impact*2.2*sin(frame*2.2);
    const level=round(floor+impact*3.2*cos(frame*2.8));
    const zoom=z*(1+impact*.035);
    c.save();
    c.imageSmoothingEnabled=false;
    backdrop(c,shot,frame,focus,zoom,level);
    c.save();c.translate(round(320-focus*zoom),round(level-303*zoom));c.scale(zoom,zoom);
    for(const f of scene.fighters){
      c.fillStyle='#080621ad';c.beginPath();c.ellipse(round(f.x),304,26-(303-f.y)*.09,4,0,0,2*Math.PI);c.fill();
    }
    fx.draw(c,scene,false);
    for(const f of scene.fighters)if(f.supports.length)SupportFX.draw(c,f,scene.fighters[1-f.side]);
    for(const f of scene.fighters){
      c.save();c.translate(round(f.x),round(f.y));c.scale(f.face,1);
      drawFighter(c,f.id,f.pose,tick,f.progress,f);
      c.restore();
    }
    fx.draw(c,scene,true);c.restore();
    // A few out-of-focus sparks pass closer to the lens than the stage.
    c.fillStyle=shot.tint;
    for(let n=0;n<20;n++){
      const y=(791+47*n-(1+n%4)*frame*.45)%395;
      const u=(669+97*n+sin(tick*.01+n)*13-focus*.14)%700;
      c.globalAlpha=(.18+.25*sin(n*5+frame*.032)**2)*min(1,Math.abs(u-320)/190);
      c.fillRect(round(u),round(y),1+n%3,2+n%4);
    }
    if(impact>.34){c.globalAlpha=impact*.125;c.fillStyle=shot.tint;c.fillRect(0,0,640,360)}
    c.restore();
  }
  window.TrailerFights={draw,reset(){current=null}};
})();
