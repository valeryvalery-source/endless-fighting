// X's air support. All clocks and anchors come from the duel so hit stops,
// pauses and replays stop both the visitors and their weapons together.
(() => {
  'use strict';
  const {abs,cos,sin,min,max,round,PI}=Math,turn=2*PI;
  const clamp=v=>max(0,min(1,v)),mix=(a,b,k)=>a+(b-a)*k;
  const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
  const ink='#100b26',ice='#8cffff',sun='#ffce54',white='#fffbea';
  const violet='#6938df',pink='#ff5ebc',lilac='#ffcdff';
  function line(c,x,y,u,v,hue,w=1){
    c.strokeStyle=hue;c.lineWidth=w;
    c.beginPath();c.moveTo(round(x),round(y));c.lineTo(round(u),round(v));c.stroke();
  }
  function ring(c,x,y,r,h,hue,w=0,rotate=0,start=0,sweep=turn){
    c.beginPath();c.ellipse(round(x),round(y),r,h,rotate,start,start+sweep);
    if(w){c.lineWidth=w;c.strokeStyle=hue;c.stroke();}
    else {c.fillStyle=hue;c.fill();}
  }
  function star(c,x,y,r,hue){
    line(c,x-r,y,x+r,y,hue,2);line(c,x,y-r,x,y+r,hue,2);
    c.fillStyle=white;c.fillRect(round(x)-1,round(y)-1,3,3);
  }
  function overlapped(x,y,f,target){
    return [f,target].some(actor=>abs(x-actor.x)<30&&abs(y-actor.y)<64);
  }
  // The regular Zhou pose laughs. Use her hands-on-hips hold without
  // that caption. The two visitors share their own speech cue instead.
  function huff(c,x,y,face,t,hue,still){
    if(t<0||t>=62)return;
    c.save();
    c.globalAlpha*=clamp((62-t)/9);
    const en=window.I18n?.en,w=en?24:17;
    c.translate(round(x+face*9),round(y-108-(still?0:sin(t*.22)*1.8)));
    const scale=still?1:.7+.3*ease(t/4)+.15*sin(clamp(t/9)*PI);
    c.scale(scale,scale);
    c.beginPath();
    for(const [u,v] of [[-w+5,-13],[w-5,-13],[w,-8],[w,7],[w-5,12],
      [5,12],[-4,19],[-3,12],[-w+5,12],[-w,7],[-w,-8]])c.lineTo(u*face,v);
    c.closePath();c.lineJoin='round';
    c.lineWidth=5;c.strokeStyle=ink;c.stroke();
    c.lineWidth=2;c.strokeStyle=hue;c.stroke();c.fillStyle=white;c.fill();
    c.textBaseline='middle';c.textAlign='center';
    c.font='bold '+(en?13:17)+'px Pixel,sans-serif';
    c.fillStyle=ink;c.fillText(en?'HMPH!':'哼',0,0,w*2-5);
    c.restore();
  }
  function landing(c,g,still,fei){
    const {x,y,age:t,face,length}=g,out=clamp((t-length+16)/15),into=clamp(1-t/10);
    const offset=still?0:round(47*into*into+64*out*out);
    const lift=still?0:round(20*into+22*sin(PI*out));
    const hue=fei?ice:pink;
    c.globalAlpha*=min(clamp((t+1)/5),clamp((length-t)/9));
    c.translate(round(x)-face*offset,round(y)-lift);c.scale(face,1);
    if(y>=301)ring(c,0,lift,22,3,'#07091d88');
    if(!still&&(offset||t<19)){
      for(let i=0;i<5;i++){
        const u=-14-(t*7+19*i)%42;
        line(c,u,-16-i*12,u-4-offset*.5,-16-i*12-lift*.3,i%2?hue:white);
      }
    }
    ring(c,0,0,21,3,hue,1);
    if(!still&&t>=10&&t<22){
      c.save();c.globalAlpha*=(22-t)/12;
      ring(c,0,0,21+2*(t-10),4,hue,2);c.restore();
    }
  }
  function boarding(c,g,target,still){
    const t=g.age;
    if(t<6||t>=49){
      const jump=t<6||t>=216;
      drawFighter(c,'fei',jump?'jump':'idle',t);
      return;
    }
    // Match the regular L's hand path, slowing the haul section so the
    // chain stays taut until the opponent reaches the landing mark.
    const k=t<10?t-6:t<18?4+round(5*(t-10)/8):t<34?9+round(9*(t-18)/16):t-16;
    drawFighter(c,'fei','special',t,k/33,{variant:'hook',route:'L',action:{time:k,tether:true}});
    if(k<4||k>=20)return;
    const hand=window.feiHook(k,true);
    const reach=clamp((t-9)/9)*clamp((36-t)/2)*(g.missed?clamp((26-t)/8):1);
    const x=mix(hand.x,(target.x-g.x)*g.face,reach);
    const y=mix(hand.y,target.y-g.y-42,reach);
    window.drawGrapnel(c,hand,x,y,t,still?0:9*sin(PI*reach));
    if(!g.missed&&!still&&t>=18&&t<25)star(c,x,y,25-t,sun);
  }
  function partner(c,g,f,target,still){
    const t=g.age,face=-g.face;
    if(t<18||g.missed)return;
    const drop=clamp((36-t)/18),exit=clamp((t-216)/16);
    const x=g.mark-face*42-face*(still?0:26*drop+75*exit*exit);
    const y=g.ground-(still?0:164*drop*(2-drop)+28*sin(exit*PI));
    window.ZhouArt.draw(c,{
      mode:'drop',x,y,face,age:t-18,impact:18,depart:198,laugh:g.length,
      length:g.length-18,hit:g.hit,crowded:t>55&&overlapped(x,y,f,target)
    },still,false);
    huff(c,x,y,face,t-66,pink,still);
    huff(c,g.x,g.y,g.face,t-66,sun,still);
  }
  // A dense centre, counter-rotating tongues of plasma and two inclined
  // rings. Draw behind the actual fighters so the target stays readable.
  function gravity(c,x,y,r,t,still){
    if(r<1)return;
    c.save();c.translate(round(x),round(y));
    const phase=still?0:t*.084;
    ring(c,0,0,r*1.07,r*1.07,'#540b9190');
    ring(c,0,0,r,r,'#120529ec');
    ring(c,0,0,r*.96,r*.96,violet,max(2,r*.1));
    for(let i=0;i<3;i++){
      ring(c,0,0,r*.98,r*.98,i%2?lilac:pink,2,0,phase+i*turn/3,1.51);
      ring(c,0,0,r*.82,r*.82,'#a97dff',1,0,-phase*1.5+i*turn/3,1.18);
    }
    for(const side of [-1,1]){
      const tilt=side*.45;
      ring(c,0,0,r*1.34,r*.27,side===1?'#9f8bff':pink,2,tilt);
      const a=phase*1.7*side;
      const u=r*1.34*cos(a),v=r*.27*sin(a);
      star(c,u*cos(tilt)-v*sin(tilt),u*sin(tilt)+v*cos(tilt),min(4,r*.2),lilac);
    }
    if(!still&&r>20)for(let i=0;i<16;i++){
      const k=((t+99+i*7)%27)/27,d=r*(1.5-k*.65);
      const a=i*2.4+phase+k*.45;
      line(c,d*cos(a),d*sin(a),(d-4)*cos(a+.06),(d-4)*sin(a+.06),i%2?pink:lilac,i%3?1:2);
    }
    c.restore();
  }
  function gravityCast(c,g,target,still){
    const t=g.age;
    const p=t<10 ? .34*t/10 : .34+.66*ease((t-10)/21);
    if(t>=138)drawFighter(c,'zoe','jump',t);
    else drawFighter(c,'zoe',t<31?'special':'idle',t,p);
    if(t<10||g.missed)return;
    const x=(target.x-g.x)*g.face,y=target.y-g.y-42;
    if(t<18){
      const a=(t-10)/8;
      for(let i=still?0:3;i>=0;i--){
        const k=max(0,a-i*.063);
        const u=mix(39,x,k),v=mix(-42,y,k)-21*sin(PI*k);
        if(i)ring(c,u,v,10-i*2,10-i*2,'#e45cff88');
        else gravity(c,u,v,9+5*a,t,still);
      }
      return;
    }
    const swell=still?1:1+.14*sin(clamp((t-18)/11)*PI)+.035*sin(t*.3);
    const r=(14+29*ease((t-18)/4))*swell;
    gravity(c,x,y,r,t,still);
    if(!still){
      const drift=(t-18)%24;
      ring(c,x,y+39-drift*2,33,6,'#fba4ff88',1);
    }
  }
  function draw(c,f,target,still=false){
    for(const g of f.supports||[]){
      if(g.age<0||g.age>=g.length)continue;
      const fei=g.kind==='fei';
      // A second three-hit streak can call Zoe while Fei is watching.
      // Let the fresh cast take the foreground without hiding its orb.
      const covered=fei&&f.supports.some(o=>o.kind==='zoe'&&abs(o.x-g.x)<36&&abs(o.y-g.y)<62);
      c.save();c.imageSmoothingEnabled=false;
      landing(c,g,still,fei);
      if(fei){
        if(covered)c.globalAlpha*=.18;
        else if(g.age>49&&overlapped(g.x,g.y,f,target))c.globalAlpha*=.38;
        boarding(c,g,target,still);
      }else gravityCast(c,g,target,still);
      c.restore();
      if(fei)partner(c,g,f,target,still);
    }
  }
  window.SupportFX={draw};
})();
