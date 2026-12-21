// First-person arrival deck. Neither skipping the descent nor resizing the
// viewport rolls another card. Recruitment is committed by the caller.
(()=>{
'use strict';
const {round,floor,sin,cos,min,max,abs,sqrt,PI,pow}=Math;
const T=PI*2,ink='#060821',ice='#8dfaff',sky='#35cbff',white='#fffce8',gold='#ffcd62';
const clamp=t=>min(1,max(0,t));
const smooth=t=>(t=clamp(t),t*t*(3-2*t));
const {pick}=I18n;
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function brush(c){
 function box(color,x,y,w=1,h=1){
  c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
 }
 function line(color,x,y,X,Y,r=1){
  const n=max(1,round(max(abs(X-x),abs(Y-y))));
  c.fillStyle=color;
  for(let i=0;i<=n;i++)c.fillRect(round(x+(X-x)*i/n),round(y+(Y-y)*i/n),r,r);
 }
 function ramp(color,x,y,w,h,d=3){
  box(color,x,y+d,w,h-2*d);
  for(let i=0;i<d;i++)for(const v of [i,h-1-i])box(color,x+d-i,y+v,w-2*(d-i));
 }
 function oval(color,x,y,r,h){
  h=max(1,round(h));
  for(let i=-h;i<=h;i++){
   const a=round(r*sqrt(1-i*i/h/h));
   box(color,x-a,y+i,2*a+1);
  }
 }
 function arc(color,x,y,r,h,from=0,len=T,width=1){
  const steps=max(1,round(len*r*1.2));
  c.fillStyle=color;
  for(let i=0;i<=steps;i++){
   const a=from+len*i/steps;
   c.fillRect(round(x+r*cos(a)),round(y+h*sin(a)),width,width);
  }
 }
 function star(color,x,y,r){
  box(color,x-r,y,r*2+1);box(color,x,y-r,1,2*r+1);
  if(r>2)box(color,x-1,y-1,3,3);box(white,x,y);
 }
 return {box,line,ramp,oval,arc,star};
}
function panorama(w,h){
 const paper=canvas(w,h),c=paper.getContext('2d'),{box,line,oval,arc,star}=brush(c);
 let seed=87;
 const rand=n=>floor((seed=Math.imul(seed,16807)>>>0)*n/4294967296);
 const x=w/2,hz=round(.505*h),y=round(.611*h),r=round(min(w*.331,h*.31));
 const dusk=['#080923','#0c0f32','#10143f','#151a4b','#1e205b','#25276a','#312c74','#43347f','#563b8b','#734692','#97599a','#c06a95','#e47f8d','#ff9b86','#ffd29e'];
 for(let i=0;i<hz;i++)box(dusk[floor(dusk.length*pow(i/hz,1.52))],0,i,w);
 for(let i=0;i<w*2;i++){
  const a=rand(w),b=floor(rand(hz)*.9);
  if(i%34===4)star('#79e6ff',a,b,rand(3)+1);
  else box(['#446595','#7577c9','#fac1d5','#9beafa'][rand(4)],a,b);
 }
 // Banding on a gas giant, with one half of the ring behind its limb.
 const rad=round(min(w*.21,h*.206)),px=round(x-min(w*.308,h*.416)),py=round(h*.21);
 function rings(front){
  for(let i=-rad*2;i<=rad*2;i++){
   const q=sqrt(1-i*i/(rad*rad*4)),cy=py-.29*i+(front?1:-1)*q*rad*.18;
   box('#362f74',px+i,cy,1,5);
   if(i%4)box('#baa0d9',px+i,cy+1);
   box(front?'#ffccba':'#afa7da',px+i,cy+2,1,front?2:1);
   if(abs(i)<1.84*rad)box('#947edb',px+i,cy-2);
  }
 }
 rings(false);oval('#76c4ff',px,py,rad+2,rad+2);
 const gas=['#11103a','#19174a','#232062','#33317a','#3f4595','#5464b6','#6177c8','#86a7e6','#a0e0ff','#dcffff'];
 for(let i=-rad;i<rad;i++){
  const dx=round(sqrt(rad*rad-i*i));
  for(let j=-dx;j<=dx;j++){
   const a=i/rad,b=j/rad;
   const cloud=sin(34*a+8*b+4*b*b)+sin(11*a-4*b)+sin(54*a+13*b)*.52;
   const lit=(b-a)*2+1.8+cloud*.59+pow(max(0,a*a+b*b),7)*3.35;
   box(gas[floor(min(9,max(0,lit)))],px+j,py+i);
  }
 }
 rings(true);
 oval('#ffe8c2',x+w*.273,.26*h,10,10);oval('#bc86cb',x+w*.273-3,.26*h-1,8,9);
 for(let i=0;i<62;i++){
  const a=rand(w),b=hz-rand(round(h*.18))-6,z=rand(63)+9;
  box('#ee75a348',a-z,b,z,rand(4)+1);box('#faafae77',a-z*.7,b,z*.8);
 }
 for(let k=0;k<3;k++)for(let p=0;p<w;){
  const a=rand(13)+5+3*k,b=hz-6-rand(27+10*k)+k*5;
  const d=['#845189','#443671','#211e4d'][k];
  box(d,p,b,a,hz-b+6);box(d,p+1,b-3,rand(a-2)+1,4);
  if(!rand(3)){box(d,p+2,b-11,1,12);box('#ff889a',p+2,b-12,1,2)}
  for(let j=p+1;j<p+a-2;j+=3)for(let v=b+2;v<hz;v+=4)if(rand(5)<2)
   box(rand(3)?'#a38cce':'#fabf8a',j,v,rand(2)+1);
  p+=a+rand(3);
 }
 box(ink,0,hz,w,h-hz);
 for(let i=0;i<h-hz;i++)box(['#2c2a5d','#272655','#201e48','#191a3c','#131631','#100f2c','#0a0c24'][floor(7*i/(h-hz))],0,hz+i,w);
 for(let i=0;i<=12;i++){
  const b=hz+6+round(i*i*1.6);
  box('#0a0b28',0,b,w,2);box('#69618c66',0,b+2,w);
 }
 for(let i=-9;i<=9;i++){
  const a=x+i*25;
  line(ink,a,hz,a+(a-x)*3.2,h,2);
  line('#53578177',a+2,hz,a+(a-x)*3.2+3,h);
 }
 for(const d of [-1,1]){
  c.save();c.translate(x,0);c.scale(d,1);
  const wing=r+round((x-r)*.49);
  for(let i=0;i<3;i++){
   const a=i===0?wing:i===1?x-16:r-5,b=hz-(i===0?round(h*.26):i===1?round(.32*h):34),n=i===2?6:13;
   box(ink,a-2,b+6,n+4,hz-b-4);box(ink,a+2,b,n-3,7);
   box('#484477',a,b+8,n-3,hz-b-6);box('#191738',a+3,b+10,n-4,hz-b-12);
   box('#fc7769',a+3,b-2,3,3);box('#7198ce',a,b+8,2,hz-b-10);
   if(i!==2){
    box('#0058a8',a-3,b+16,n+4,23);
    box('#174885',a,b+17,n-2,21);
    for(let j=0;j<3;j++){line(ice,a,b+20+j*6,a+4,b+23+j*6);line(ice,a+4,b+23+j*6,a+8,b+20+j*6)}
    for(let j=b+43;j<hz-13;j+=12){box('#5a5680',a-2,j,n+4,2);box(gold,a+3,j+4,2,3)}
   }
  }
  box(ink,r*.68,hz-7,x,8);box('#676590',r*.68,hz-7,x);
  for(let i=r*.68;i<x;i+=13)box(gold,i,hz-5,7,2);
  for(let j=0;j<8;j++){
   const v=j*j*2;
   box('#155799',r*.58+v*1.11,hz+7+v,5+j*2,1+j*.56);
   box(ice,r*.58+v*1.11,hz+7+v,4+j*2,1+j*.19);
  }
  c.restore();
 }
 const ry=round(r*.225);
 for(const [dr,col,v] of [[6,ink,8],[4,'#2c295d',6],[3,'#1c2258',4],[2,sky,2],[1,ink,1],[0,'#7775a6',0],[-2,'#3a4277',0],[-6,ink,0],[-8,'#303869',0],[-16,'#1d2450',0],[-18,'#33417b',0]])oval(col,x,y+v,r+dr,ry+dr*.22);
 for(let k=0;k<12;k++){
  const a=T*k/12;
  arc(k%3?ice:gold,x,y,r-3,ry-1,a,.26,2);
  line('#15173e',x+(r-5)*cos(a),y+(ry-1)*sin(a),x+(r-19)*cos(a),y+(ry-5)*sin(a),2);
 }
 arc(ice,x,y,r*.67,ry*.69);oval('#202652',x,y,r*.55,ry*.53);
 return {paper,x,y,r,ry};
}

// The two thumbs and the touch terminal share a native sprite grid. Dark
// palms tuck behind the case, while the gold cuff and thumb sit in front.
function terminal(){
 const pad=canvas(420,182),c=pad.getContext('2d'),{box,ramp,line,star}=brush(c);
 c.translate(210,52);
 const metal='#39537b',light='#81b1d5',glove='#212342',rust='#ab4928';
 for(const d of [-1,1]){
  c.save();c.scale(d,1);
  line(ink,54,-14,140,106,62);
  line(glove,57,-12,142,108,56);
  line(metal,63,-16,142,99,33);
  for(let n=0;n<3;n++){
   const a=66+n*8,b=-23+15*n;
   ramp(ink,a,b,38,22,6);ramp('#516384',a+3,b+3,32,16,5);
   ramp(glove,a+5,b+9,29,11,3);box(light,a+7,b+3,19,2);
   box('#9bf1f9',a+19,b+4,4,2);
  }
  for(let i=0;i<82;i++){
   const a=84+i,b=round(88-i*.48);
   box(ink,a,b,1,76);
   if(i<4||i>75)continue;
   box('#4c2b49',a,b+4,1,70);box(rust,a,b+9,1,62);
   box(i<45?'#e26a30':'#ff9c3e',a,b+12,1,56);
   box(gold,a,b+12,1,3);
   box(ink,a,b+32,1,44);box(metal,a,b+36,1,42);
   box('#232440',a,b+42,1,42);
   if((i+8)%22<10)box('#86323a',a,b+20,1,7);
  }
  line(ink,147,49,186,117,18);line('#59567b',149,52,188,117,11);
  line(ice,151,54,184,108,3);
  c.restore();
 }
 // Armored, backlit tablet.
 for(const [w,h,col] of [[91,47,ink],[88,44,'#6a85ae'],[86,42,'#344266'],[83,39,ink],[74,33,'#477ca5'],[72,31,'#0b1c42']])ramp(col,-w,-h,2*w,2*h,7);
 box('#9badd0',-76,-44,152,2);box('#111635',-70,39,140,2);
 for(const d of [-1,1]){
  c.save();c.scale(d,1);
  for(const side of [-1,1]){
   box(gold,63,side*39,13,2);box('#9cdefc',77,side*31,3,3);
   for(let i=0;i<3;i++)box('#5391b1',29+i*6,side*37,3,2);
   for(let i=0;i<4;i++)box(sky,54+i*3,side*23,2,3);
  }
  for(let i=0;i<7;i++)box(i<3?ice:'#496389',78,-15+i*5,4,3);
  for(let i=0;i<8;i++){
   const x=45+i*3;
   line('#23759a',x,-11,x+5,-6);line('#23759a',x+5,6,x,11);
  }
  for(let i=0;i<2;i++){
   const x=48+i*9;
   line(ice,x+7,-7,x,0,2);line(ice,x,0,x+7,7,2);
  }
  box('#224f7e',45,-20,17);box('#224f7e',45,21,17);
  star(ice,65,0,1);
  c.restore();
 }
 for(let i=0;i<5;i++)box('#4580a3',-6+3*i,37,2,2);
 // Left thumb rests against the bezel, edge-lit by the screen.
 for(const [a,b,w,col] of [[-120,38,28,ink],[-117,39,24,'#394f76'],[-114,44,20,'#202645'],[-114,47,13,'#111834']])
   line(col,a,b,a+30,b-42,w);
 ramp(ink,-95,-5,31,30,9);ramp(metal,-92,-3,26,26,7);ramp(light,-87,-2,21,15,5);
 ramp('#2c3b60',-86,2,18,16,5);box(ice,-82,-2,11,2);box('#4d6b8b',-88,13,16,3);
 line(ink,-103,29,-83,43,3);line(metal,-104,33,-84,47,2);
 return pad;
}
function pointer(){
 const finger=canvas(140,165),c=finger.getContext('2d'),{ramp,line,box}=brush(c);
 for(const [k,size,col] of [[0,32,ink],[2,28,'#344465'],[5,22,'#1c2444']]){
   line(col,k+4,k+12,k+62,k+94,size);
   line(col,k+42,k+64,k+78,k+115,size*1.5);
 }
 line('#46587e',18,19,66,87,14);line('#62779b',20,19,66,85,6);
 for(let i=0;i<2;i++){
   const a=i*18,y=i*26;
   ramp(ink,a,y,33,35,9);ramp('#6275a0',a+2,y+2,29,30,8);
   ramp('#343b65',a+4,y+5,26,25,6);
   ramp('#25284a',a+8,y+12,20,17,5);
   if(!i){ramp('#a5e2fa',a+6,y+3,20,8,3);box(white,12,2,9,2)}
   else line('#88d5ef',a+12,y+7,a+25,y+5,2);
 }
 for(let i=0;i<3;i++){
   const a=48+i*18,v=27+i*12;
   line(ink,a,v,a+30,v+56,26);
   line('#414f79',a+3,v+3,a+31,v+57,21);
   line('#242542',a+6,v+6,a+30,v+59,18);
   ramp(ink,a,v,27,28,6);ramp('#35446c',a+2,v+2,23,21,4);
   box('#7199bf',a+5,v+2,13,3);
   line('#243155',a+4,v+8,a+16,v+6,2);
 }
 return finger;
}

let active=false;
function show(hero,done){
 if(active)return;
 active=true;
 const previous=document.activeElement;
 const host=document.fullscreenElement||document.body,root=document.createElement('section');
 const controller=new AbortController(),capture={capture:true,signal:controller.signal};
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const index=Factions.names.indexOf(hero.faction),tone=hero.color||ice;
 const title=index<0?'BOSS':I18n.t(Factions.names[index]);
 root.className='arrival-bay';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
 root.setAttribute('aria-label',pick('召唤英雄','Summon a hero'));
 root.style.setProperty('--arrival-accent',tone);
 root.innerHTML='<canvas class="arrival-deck" aria-hidden="true"></canvas>'+
  '<button data-summon="call">'+pick('召唤','SUMMON')+'</button>'+
  '<button data-summon="skip" hidden>'+pick('跳过','Skip')+' ▸▸</button>'+
  '<div class="arrival-card" aria-live="polite" hidden>'+
   '<div class="arrival-title"><canvas width="64" height="64" aria-hidden="true"></canvas>'+
   '<div><small>'+title+'　/　'+hero.weapon+'</small><strong>'+hero.name+'</strong></div></div>'+
   '<button data-summon="go">'+pick('确认报到','Welcome aboard')+' ▸</button></div>';
 const siblings=[...host.children].filter(el=>!el.inert&&el.tagName!=='SCRIPT'&&el.tagName!=='STYLE');
 host.appendChild(root);
 const $=s=>root.querySelector(s),call=$('[data-summon=call]'),go=$('[data-summon=go]'),skip=$('[data-summon=skip]'),card=$('.arrival-card');
 const deck=$('.arrival-deck'),c=deck.getContext('2d'),{box,oval,arc,star}=brush(c);
 const crest=$('.arrival-title canvas');
 if(index<0)crest.hidden=true;else Factions.draw(crest.getContext('2d'),index,38,true);
 call.focus({preventScroll:true});
 for(const el of siblings)el.inert=true;
 const pad=terminal(),hand=pointer();
 let start=null,last=0,elapsed=0,ready=false,closed=false,sent=0,raf,back,w,h;
 function close(){
   if(closed)return;
   closed=true;controller.abort();cancelAnimationFrame(raf);
   for(const el of siblings)el.inert=false;
   root.remove();active=false;
   if(previous?.isConnected)previous.focus({preventScroll:true});
   done?.();
 }
 function activate(){
   if(closed)return;
   sound.unlock();
   if(ready){sound.play('select');close();return}
   if(start===null&&!reduce){
     start=last||performance.now();
     skip.hidden=false;
     skip.focus({preventScroll:true});call.disabled=true;sound.play('chargeStart');
   }else{
     elapsed=2;sent=3;reveal();
   }
 }
 function reveal(){
   if(ready)return;
   ready=true;call.hidden=true;skip.hidden=true;card.hidden=false;go.focus({preventScroll:true});
   sound.play('dock');
 }
 function block(e){e.stopImmediatePropagation();e.preventDefault()}
 for(const event of ['keydown','keyup'])window.addEventListener(event,e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   block(e);
   if(event==='keydown'&&!e.repeat&&['Enter','NumpadEnter','Space','KeyJ','Escape'].includes(e.code))activate();
 },capture);
 root.addEventListener('click',e=>{
   block(e);
   if(e.target.closest('button')||(!ready&&start===null&&e.target===deck))activate();
 });
 for(const name of ['pointerdown','pointerup','pointermove','touchstart','touchend','touchmove','contextmenu'])
   root.addEventListener(name,e=>e.stopPropagation());
 function frame(t){
   if(closed)return;
   raf=requestAnimationFrame(frame);
   if(t<last)last=t-16.67;
   if(t-last<16&&back)return;
   if(start!==null&&!reduce)elapsed+=max(0,t-last)*.001;
   last=t;
   const born=.65,land=born+.45,p=elapsed;
   const time=reduce?0:t*.001;
   const H=round(min(660,max(360,360*root.offsetHeight/root.offsetWidth)));
   const W=round(H*root.offsetWidth/root.offsetHeight/2)*2;
   if(!W||!H||!Number.isFinite(W))return;
   if(w!==W||h!==H){
     w=deck.width=W;h=deck.height=H;c.imageSmoothingEnabled=false;
     back=panorama(w,h);
   }
   const {paper,x,y,r,ry}=back;
   const readyTime=max(0,p-land),zoom=1+.13*smooth((p-.22)/.97);
   const shift=reduce?0:round((sin(100*p)*4+sin(151*p)*3)*max(0,1-readyTime*4)*(p>=land));
   if(p>.28&&sent===0){sound.play('launch');sent++}
   if(p>born&&sent===1){sound.play('chargedRelease');sent++}
   if(p>=land&&sent===2){sound.play('sunquake');sent++}
   if(p>=1.48)reveal();
   const feet=round(y+h*.073*smooth((p-.2)/.86));
   const height=round(min(w*.645,h*.55));
   c.save();
   c.translate(x,feet+shift);c.scale(zoom,zoom);c.translate(-x,-y);
   c.drawImage(paper,0,0);
   for(let i=0;i<21;i++){
     const u=(i*83+39)%w,v=(i*47+22)%round(h*.39);
     if(sin(i*32+time*2)>0.56)star(i%2?white:ice,u,v,2);
   }
   for(let k=0;k<4;k++){
     const a=k*PI/2+time*.56;
     arc(k%2?ice:gold,x,y,r*.83,ry*.87,a,.73,2);
     arc('#5bfdff',x,y,r*.47,ry*.43,-a,1,1);
   }
   for(let i=0;i<33;i++){
     const f=(i*.361+time*.38)%1;
     box(f<.65?ice:sky,x+sin(i*7.3)*r*.72,y+cos(i*7.3)*ry*.72-f*44,1,2);
   }
   if(p>0){
     const hot=smooth((p-.03)/.34),tip=y*smooth((p-.29)/.33),thick=1-smooth((p-.59)/.91);
     c.globalAlpha=hot*.51;box('#070928',0,0,w,h);
     c.globalAlpha=.4;oval(tone,x,y,r*.7,ry*.68);c.globalAlpha=1;
     for(let i=8;i>=0;i--){
       const size=r*(.12+i*.074)*thick*hot;
       if(size<1)continue;
       c.globalAlpha=i===0?1:.032+(8-i)*.02;
       box(i>3?'#45bbff':'#c0ffff',x-size,0,2*size,tip);
     }
     c.globalAlpha=1;
     if(thick>0&&tip>1){
       box('#fff',x-r*.115*thick,0,r*.23*thick,tip);
       star(ice,x,tip,round(25*thick));box(white,x-r*thick,tip,2*r*thick,2);
     }
     // Keep the light behind the silhouette once it becomes readable.
     if(p>=born){
       const drop=pow(1-clamp((p-born)/.45),1.45);
       oval(ink,x,y,height*.205/zoom,ry*.35);
       for(let i=0;i<16;i++){
        const f=(i/16+time*.23)%1;
        const u=x+sin(i*13.4)*height*.43;
        box(i%3?ice:tone,u,y-(1-f)*height,1,max(2,thick*h*.065));
       }
       c.save();c.translate(x,y);c.scale(1/zoom,1/zoom);
       if(window.SummonArt)SummonArt.draw(c,hero,0,round(-h*.78*drop),height,reduce&&ready?2:max(0,p-born));
       else{
         c.translate(0,-h*.78*drop);c.scale(height/82,height/82);drawFighter(c,hero.id,'idle',round(time*35),0,{});
       }
       c.restore();
     }
     if(p>=land&&readyTime<.8){
       const f=readyTime/.8;
       c.globalAlpha=(1-f)**2;arc(white,x,y,r*(.4+f*2),ry*(.5+f*2),0,T,4);
       arc(ice,x,y,r*(.32+f*2),ry*(.35+f*2),0,T,2);
       c.globalAlpha=1;
       for(let i=0;i<55;i++){
         const u=x+sin(i*2.4)*r*(.16+1.46*f);
         const v=y+cos(i*2.4)*ry*.52-abs(sin(i*41))*h*.58*f*(1.23-f);
         star(i%4?gold:ice,u,v,round(3*(1-f)));
       }
       if(!reduce){
        c.globalAlpha=.8*max(0,1-readyTime/.22);box(white,0,0,w,h);c.globalAlpha=1;
       }
     }
   }
   c.restore();
   // Animate the finger to the same physical key the player just pressed.
   if(p>.065)call.hidden=true;
   if(p<.6){
     const unit=min(h/360,w/288),dy=sin(time*2)*1.6;
     const py=round(.796*h+dy+smooth((p-.18)/.41)*h*.55);
     const d=smooth(p/.17)-smooth((p-.23)/.25);
     const px=round(49-55*d),hy=round(14-25*d+cos(time*2)*2);
     c.save();c.translate(x,py);c.scale(unit,unit);
     c.drawImage(pad,-210,-52);
     if(p>0)rampLit();
     c.drawImage(hand,px,hy);
     c.restore();
     call.style.top=py/h*100+'%';
     call.style.width=84*unit/w*100+'%';
     call.style.height=38*unit/h*100+'%';
     call.style.fontSize=round(unit*root.offsetHeight/h*(I18n.en?14:18))+'px';
     function rampLit(){
       box(d>.87?white:ice,-42,-19,84,38);
       if(d>.84)star(white,0,0,30);
     }
   }
 }
 frame(performance.now());
}
window.Summon={show};
})();
