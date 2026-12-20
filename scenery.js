// Ambient details on the 640×360 arcade plates. World space only, behind play.
// Animation keys off the match clock so pausing and reduced motion freeze it.
(() => {
  'use strict';
  const {sin,cos,round,floor,PI} = Math;
  function box(c, ink, x, y, w=1, h=1) {
    c.fillStyle=ink;
    c.fillRect(round(x),round(y),w,h);
  }
  function spark(c,x,y,halo,core,r=2) {
    box(c,halo,x-r,y,r*2+1);
    box(c,halo,x,y-r,1,r*2+1);
    box(c,core,x,y);
  }
  function ark(c,t) {
    for(const [x,y] of [[38,64],[98,122],[153,43],[483,44],[595,146],[563,228],[148,266]]){
      c.globalAlpha=.44+.21*sin(x+t*.036);
      box(c,'#ef672a',x-7,y-8,15,16);
      box(c,'#ffe6ac',x-3,y-4,7,7);
      box(c,'#ffb748',x-12,y,25);
    }
    c.globalAlpha=1;
    // Frayed wire ends above the dry dock.
    for(const x of [162,523]){
      const phase=(t+x)%181, y=x===162?169:197;
      if(phase>38)continue;
      if(phase<13)spark(c,x,y,'#fb9257','#fff7ba',4);
      for(let i=0;i<12;i++){
        const a=phase-i*.8;
        if(a>0&&a<19+i%6)
          box(c,i%3?'#ffc058':'#fffbb4',x+sin(i*13)*a*.58,y+a*(.122*a-i%4*.45),1,2);
      }
    }
    for(let i=0;i<6;i++){
      if((i*31+t)%174<20)spark(c,215+i*37,143-i*6,'#ff6536','#fff4ca');
    }
  }
  function trench(c,t) {
    // The tendrils follow the direction changes of the bells with a delay.
    for(let i=0;i<4;i++){
      const u=t*.062+i, x=[98,131,527,567][i]+6*cos(u*.3), y=[104,84,94,69][i]+4*sin(u*.5);
      const r=4+i%2+round(sin(u));
      for(let k=-1;k<=1;k++)for(let j=0;j<6;j++){
        box(c,j<3?'#df8eca':'#9569bb',x+k*2+1.5*sin(u-j*.8+k),y+1+j*2,1,2);
      }
      box(c,'#ab62b6',x-r,y-2,2*r+1,4);
      box(c,'#df88d0',x-r+1,y-4,r*2-1,3);
      box(c,'#ffcbde',x-r+2,y-5,2*r-3,2);
      box(c,'#ffcbde',x-r,y+1,r*2+1);
    }
    for(let i=0;i<44;i++){
      const y=252-(i*79+t*(i%7+4)*.045)%240;
      const x=[81,172,221,401,512,568][i%6]+9*sin(t*.036+i)+17*cos(i*7);
      box(c,'#97ffff',x,y);
      if(i%4===0){
        box(c,'#69cde1',x-1,y+1,1,2);
        box(c,'#69cde1',x+2,y+1,1,2);
        box(c,'#3078a5',x,y+3,2);
      }
    }
  }
  function industries(c,t) {
    for(const x of [54,117,191,362,574,616]){
      const y=({54:82,117:43,191:145,362:194,574:109,616:61})[x];
      if((t+x)%87<30)spark(c,x,y-1,'#fa7649','#fff386');
    }
    for(const delay of [0,84]){
      const x=(t*.88+delay+97)%1100-46,y=round(112-x*.147+delay*.16);
      if(x>690)continue;
      c.save();c.translate(round(x),y);
      box(c,'#563058',-11,-1,24,5);
      box(c,'#281935',-10,-3,17,7);
      box(c,'#281935',-9,-6,4,4);
      box(c,'#281935',-5,3,9,3);
      box(c,'#bd5c5b',-5,-3,11,1);
      box(c,'#fbc386',3,-2,5,2);
      box(c,'#8f8df1',-19,1,9,2);
      box(c,'#ffdebc',-14,1,5);
      c.restore();
    }
  }
  function arc(c,t,x,y,u,v) {
    // Nine segments per spark. Keep both ends fixed at severed contacts.
    let a=x,b=y;
    for(let k=1;k<=9;k++){
      const phase=2.37*k+floor(t/5);
      const end=k===9, h=x+(u-x)*k/9+(end?0:sin(phase*8)*5);
      const l=y+(v-y)*k/9+(end?0:cos(phase*3)*8);
      const length=Math.max(Math.abs(h-a),Math.abs(l-b));
      c.fillStyle='#2164c5';
      for(let j=0;j<length;j++){
        const px=a+(h-a)*j/length, py=b+(l-b)*j/length;
        c.fillRect(round(px)-1,round(py)-1,3,3);
      }
      c.fillStyle='#8fe7ff';
      for(let j=0;j<length;j++){
        c.fillRect(round(a+(h-a)*j/length),round(b+(l-b)*j/length),1,1);
      }
      if(k%4===0)spark(c,h,l,'#7cceff','#eefcff',3);
      a=h;b=l;
    }
  }
  function gate(c,t) {
    c.globalAlpha=.82+.13*sin(t*.15);
    arc(c,t,148,53,223,36);
    arc(c,t+19,429,98,466,174);
    if((t+120)%231<49){
      c.globalAlpha*=.62;
      arc(c,t,429,98,323,135);
      arc(c,t+137,323,135,227,69);
      arc(c,t+17,323,135,353,184);
      spark(c,323,135,'#7aeaff','#fff',6);
    }
  }
  function orbits(c,t) {
    for(const [a,rx,ry] of [[-23,114,29],[37,86,24],[0,97,17]]){
      const k=t*(rx===86?.024:.016)+a;
      if(sin(k)<-.56)continue;
      const u=rx*cos(k),v=ry*sin(k),r=a*PI/180;
      const x=320+u*cos(r)-v*sin(r),y=125+u*sin(r)+v*cos(r);
      box(c,'#0a7554',x-4,y-3,9,7);
      box(c,'#45dfa1',x-3,y-3,7,6);
      box(c,'#c3ffd5',x-2,y-2,4,3);
    }
    for(let i=0;i<27;i++){
      const x=273+i*53%96;
      box(c,'#95fbb5',x,47+(t*(.3+i%5*.17)+i*19)%150,1,3+i%6);
    }
    const y=(t*.9%124)-62,r=round(Math.sqrt(62*62-y*y));
    c.globalAlpha=.58;
    box(c,'#c7ffd7',320-r,125+y,2*r);
  }
  function whiteHole(c,t) {
    for(let i=0;i<22;i++){
      const theta=t*.002+i*1.94;
      const u=(128+i*6)*cos(theta),v=(32+i*1.5)*sin(theta);
      const x=339+u*.958+v*.287,y=131+v*.958-u*.287;
      c.globalAlpha=.54+.44*sin(i+t*.09);
      spark(c,x,y,'#ff995c','#fff0b9',i%3===0?3:1);
    }
    c.globalAlpha=1;
    if(t%119<23)spark(c,144,144,'#ffc143','#fff7da',3);
  }
  function campus(c,t) {
    // The elevated train follows the exact slope of the painted guideway.
    for(let i=0;i<4;i++){
      const x=round((t*1.13)%984)-52-24*i;
      if(x>650||x<-24)continue;
      const y=round(96-x*.059);
      box(c,'#2d427c',x,y,24,7);
      box(c,'#fff5db',x+1,y-2,20,7);
      box(c,'#7195bd',x+2,y+4,20,2);
      box(c,'#2c589b',x+3,y,18,3);
      for(let k=0;k<3;k++)box(c,'#65bddd',x+4+k*5,y,3,2);
      if(!i){
        box(c,'#2d427c',x+21,y+1,6,5);
        box(c,'#fff5db',x+22,y+3,6,2);
        box(c,'#74daff',x+25,y+3,3);
      }
    }
    for(const x of [235,405]){
      for(let k=0;k<6;k++){
        const a=t*.05+k*PI/3;
        box(c,'#9effff',x+5*cos(a),217+14*sin(a),2,2);
      }
    }
    for(let i=0;i<19;i++){
      const a=(t*.33+i*43)%99;
      const x=(i%2?420:16)+(i*37%158)+a*.42+7*sin(a*.13+i);
      box(c,i%3?'#7eb345':'#dfd571',x,167+a,i%2?2:3,1);
    }
  }
  const scenes=[ark,trench,industries,gate,orbits,whiteHole,campus];
  window.drawScenery=(ctx,stage,clock,reduceMotion)=>{
    const draw=scenes[stage];
    if(!draw)return;
    ctx.save();
    draw(ctx,reduceMotion?0:clock);
    ctx.restore();
  };
})();
