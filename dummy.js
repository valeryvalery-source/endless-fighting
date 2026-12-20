// Training station. All pivots are relative to the dummy's feet. The
// renderer only samples the fight clock, including during hit stop.
(() => {
  'use strict';
  const {sin,cos,round,min,max,abs,sqrt}=Math;
  const clamp=n=>min(1,max(0,n));
  const reduced=typeof matchMedia==='function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ink='#0c0920',steel='#30365e',rim='#7897c5',ice='#d1ffff',blue='#1373ed',cyan='#44f4ff';
  const bark='#4b1931',oak='#853027',grain='#ba5027',cedar='#f28c39',honey='#ffce69';
  const wine='#7d0c37',red='#eb2342',light='#ff8070',cloth='#ffefc5',white='#fffcf5';
  const box=(c,x,y,w,h,color)=>{
    c.fillStyle=color;
    c.fillRect(round(x),round(y),w,h);
  };
  function tile(c,x,y,w,h,cut,color) {
    for(let i=0;i<h;i++){
      const n=max(0,cut-min(i,h-1-i));
      box(c,x+n,y+i,w-2*n,1,color);
    }
  }
  function disk(c,x,y,r,color) {
    for(let i=-r;i<=r;i++){
      const n=round(sqrt(r*r-i*i));
      box(c,x-n,y+i,n*2+1,1,color);
    }
  }
  // Build the woodwork and fittings once. Rotating these small parts
  // independently keeps the grain and bindings aligned with their joints.
  function part(w,h,paint) {
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    paint(canvas.getContext('2d'));
    return canvas;
  }
  function parts() {
    const base=part(37,13,c=>{
      tile(c,0,0,37,13,4,ink);
      tile(c,1,1,35,11,4,steel);
      tile(c,3,1,31,6,2,rim);
      box(c,6,1,25,1,ice);
      box(c,2,6,33,4,ink);
      box(c,4,7,29,2,blue);
      box(c,6,7,25,1,cyan);
      for(const x of [4,25]){
        tile(c,x,2,8,5,1,steel);
        box(c,x+1,3,3,1,honey);
        box(c,x+4,3,3,1,cedar);
        box(c,x+2,10,5,1,rim);
      }
      tile(c,12,1,13,11,3,ink);
      tile(c,14,2,9,8,2,steel);
      disk(c,18,6,3,blue);disk(c,18,6,2,cyan);
      box(c,17,5,3,2,white);
    });
    const post=part(23,49,c=>{
      tile(c,1,0,21,49,4,ink);
      tile(c,2,1,19,47,3,bark);
      box(c,4,2,16,43,oak);
      box(c,7,2,12,43,grain);
      box(c,12,2,6,43,cedar);
      box(c,18,2,1,43,honey);
      for(const [x,y,h] of [[6,4,10],[10,8,8],[16,3,8],[14,29,9],[6,31,6]]){
        box(c,x,y,1,h,x>13?grain:oak);
        box(c,x+1,y+h,1,3,x>13?grain:oak);
      }
      for(const y of [2,39]){
        tile(c,0,y,23,7,1,ink);
        box(c,1,y+1,21,4,steel);box(c,3,y+1,17,1,rim);
        for(const x of [4,17]){
          box(c,x,y+2,2,3,bark);box(c,x,y+2,2,2,honey);
          box(c,x,y+2,1,1,white);
        }
      }
      for(let i=0;i<3;i++){
        box(c,2+i*6,35-i,6,3,['#ae6860','#e9b794',cloth][i]);
        box(c,2+i*6,35-i,6,1,cloth);
      }
    });
    const arm=part(26,12,c=>{
      tile(c,0,1,26,10,2,ink);
      box(c,2,2,19,8,bark);box(c,2,2,20,6,grain);
      box(c,2,2,19,3,cedar);box(c,7,2,15,1,honey);
      box(c,8,6,5,1,oak);box(c,12,5,5,1,oak);
      // Steel sleeve at the pivot, cloth wrap and end-grain at the tip.
      tile(c,1,0,7,12,1,ink);
      box(c,2,1,5,9,steel);box(c,2,2,5,2,rim);
      box(c,4,2,2,1,white);box(c,3,5,2,2,honey);
      for(let i=0;i<10;i++){
        const x=11+round(i*.27);
        box(c,x,1+i,7,1,i>6?'#b0605b':cloth);
        box(c,x+2,1+i,3,1,i>6?wine:red);
      }
      tile(c,19,1,7,10,2,bark);
      tile(c,20,2,5,8,1,honey);
      tile(c,21,3,3,6,1,grain);
      box(c,22,5,1,2,cedar);
    });
    const head=part(23,21,c=>{
      tile(c,0,0,23,21,4,ink);tile(c,1,1,21,19,3,bark);
      tile(c,3,1,18,18,2,grain);
      box(c,8,2,12,16,cedar);box(c,18,2,2,14,honey);
      box(c,12,2,1,16,grain);box(c,5,9,1,7,oak);
      tile(c,2,1,19,4,2,honey);tile(c,5,2,13,2,1,grain);
      box(c,8,2,6,1,cedar);
      tile(c,0,4,23,6,1,wine);
      box(c,4,5,18,3,red);box(c,7,5,13,1,light);
      box(c,15,4,3,5,cloth);box(c,14,5,5,3,cloth);
      box(c,16,6,1,1,red);
      tile(c,7,10,15,6,1,ink);
      box(c,9,10,11,1,bark);box(c,8,11,2,3,steel);
      box(c,12,17,5,1,oak);
    });
    const target=part(23,23,c=>{
      disk(c,11,11,11,ink);disk(c,11,11,10,bark);
      disk(c,11,10,10,honey);disk(c,11,10,9,wine);
      disk(c,11,9,8,red);disk(c,11,10,6,cloth);
      disk(c,11,10,4,red);disk(c,11,10,2,honey);
      box(c,10,9,2,2,white);
      box(c,6,3,4,1,light);box(c,5,4,2,1,light);
      for(const x of [2,19])box(c,x,10,2,1,white);
    });
    return {base,post,arm,head,target};
  }

  let art;
  // A small bitmap readout stays sharp even during the hit camera zoom.
  const digits=[0x7b6f,0x2c97,0x73e7,0x73cf,0x5bc9,0x79cf,0x79ef,0x7249,0x7bef,0x7bcf];
  window.drawPostDamage=function(c,hits,t){
    if(!hits.length)return;
    c.save();
    // Stack previous values above the latest blow during rapid barrages.
    const placed=[];
    for(let index=hits.length-1;index>=0;index--){
      const hit=hits[index];
      const a=t-hit.t, large=hit.value>=12, scale=large?3:2;
      if(a>=38)continue;
      const label=String(hit.value), w=scale*(label.length*4-1);
      const x=round(min(634-w,max(6,hit.x+hit.dir*(29+(reduced?0:a*.38))-w/2)));
      let y=round(max(72,hit.y-89-(reduced?0:sqrt(a)*6)));
      for(const p of placed){
        if(x<p.right+4&&x+w>p.x-4&&y<p.bottom+4&&y+5*scale>p.y-4)y=p.y-5*scale-4;
      }
      if(y<62)continue;
      placed.push({x,y,right:x+w,bottom:y+5*scale});
      c.globalAlpha=clamp((38-a)/12);
      for(const r of [1,0]){
        const color=r?'#100925':hit.block?'#89ffff':large?'#ffdd4a':'#fff5cb';
        for(let i=0;i<label.length;i++)for(let k=0;k<15;k++){
          if(digits[label[i]]&(1<<(14-k)))box(c,x+(i*4+k%3)*scale-r,y+Math.floor(k/3)*scale-r,scale+2*r,scale+2*r,color);
        }
      }
    }
    c.restore();
  };
  window.drawDummy=function drawDummy(c,f,tick) {
    art??=parts();
    const t=reduced?0:tick,guard=f.pose==='guard',daze=f.pose==='daze';
    const age=f.struckAt!=null?max(0,tick-f.struckAt):f.stun?f.stunMax-f.stun:100;
    const land=f.landedAt!=null?max(0,tick-f.landedAt):100;
    const shock=clamp(1-age/16)**2, force=clamp((f.impact??abs(f.vx||0)*2)/16);
    const recoil=shock*(.16+.25*force)*(guard ? .28 : 1);
    const air=f.grabbed?1:clamp((303-(f.y??303))/32);
    const bob=round(sin(t*.09));
    const flex=sin(land*.49)*clamp(1-land/12);
    const tilt=(reduced ? .3 : 1)*(
      -recoil*(.8+.4*cos(age*.47))-air*(.21-.025*(f.vy||0))+(f.grabbed?.43:0)+
      (daze ? .18*sin(t*.26) : .018*sin(t*.08))+.09*flex);
    const stagger=reduced?0:round((2+force*2)*shock*sin(age*2.4));
    const lift=round(4*flex+3*shock)+(daze?3:0);
    c.save();
    c.imageSmoothingEnabled=false;
    // An airborne strike rotates around the centre of mass. On the floor
    // only the spring-loaded post tilts, keeping the magnetic shoe level.
    c.translate(0,-39);c.rotate(air*tilt);c.translate(0,39);
    if(!air) {
      const r=round(14+11*clamp(1-land/10));
      box(c,-r,-1,2*r,1,blue);
      box(c,2-r,-2,2*r-4,1,cyan);
      for(const s of [-1,1]){
        box(c,s*10-3,-3,6,2,ice);
        if(!reduced&&land<10){
          const x=s*(13+1.8*land);
          box(c,x-2,-3-round(5*sin(land*.32)),4,1,ice);
          box(c,x-1,-1,2,1,cyan);
        }
      }
    }
    c.translate(stagger,bob-5+round(2*flex));
    c.drawImage(art.base,-18,-13);
    c.translate(0,-14+lift);c.rotate((1-air)*tilt);
    const droop=daze ? .48+.2*cos(t*.21) : 0;
    const peg=(x,y,dir,angle)=>{
      c.save();c.translate(x,y);c.scale(dir,1);c.rotate(angle);
      c.drawImage(art.arm,-3,-6);c.restore();
    };
    peg(-7,-33,-1,.11+droop-.34*recoil);
    peg(9,-35,1,guard?-1.12:-.17+droop+.88*recoil);
    peg(7,-13,1,guard?-.88:.13+droop-.63*recoil);
    c.drawImage(art.post,-11,-47);
    c.drawImage(art.target,-10,-36);
    if(age<5&&!reduced)disk(c,1,-26,age<2?6:3,guard?cyan:ice);
    // The head and loose ends of the red sash lag the post's motion.
    c.translate(0,-45);c.rotate((daze ? .18*sin(t*.25+.8) : 0)-.46*recoil);
    for(let n=0;n<2;n++)for(let i=0;i<16;i++) {
      const x=-9-i,y=-14+round(i*(n ? .57 : .12)+2*sin(t*.13-i*.25+n)-i*(air*.3+recoil*.8));
      box(c,x,y,2,5,ink);box(c,x,y+1,2,3,n?wine:red);box(c,x,y+1,2,1,n?red:light);
    }
    c.drawImage(art.head,-11,-20);
    for(const x of [1,7]) {
      if(daze) {
        for(const j of [-1,0,1])for(const s of [-1,1])box(c,x+j,-7+s*j,1,1,honey);
      } else {
        const blink=(t%126)>120||guard;
        box(c,x-1,-8,3,blink?1:3,shock>.3?red:cyan);
        if(!blink)box(c,x,-8,1,2,white);
      }
    }
    c.restore();
  };
})();
