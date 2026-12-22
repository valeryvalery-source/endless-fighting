// Side-scrolling passenger and cargo decks. A cabin stays a normal battle
// room, with the same shelves, objectives, squad controls and exit.
(()=>{
'use strict';
const {round,floor,sin,min,max,abs}=Math;
const pick=(cn,en)=>window.I18n?.en?en:cn;
const ink='#090d23',ivory='#fff9dc',red='#ff7664',teal='#73f6e3',gold='#ffd170';
const drills=['cargo','brace','steer','release'];
const alerts={
 train:[['行李滑落','Loose luggage'],['紧急制动','Brake hard'],['切换道岔','Switch tracks'],['解开车钩','Uncouple']],
 plane:[['货箱脱轨','Loose cargo'],['强气流','Turbulence'],['修正航向','Level wings'],['关闭舱门','Seal hatch']]
};
class Cabin{
 constructor(g){
   this.g=g;this.type=g.room.cabin;
   this.rnd=MugenRoute.random(g.room.seed^0x8fc6cd);
   this.deck=[];this.event=null;this.last=null;this.feedback=null;
   this.next=90+floor(this.rnd()*48);
 }
 get pilots(){return this.g.heroes.filter(h=>h.hp&&this.g.controlled(h))}
 get title(){return this.type==='plane'?pick('高空运输机','Airlift'):pick('城际列车','Express')}
 // Draw a shuffled cycle without repeating the last event at the seam.
 start(){
   if(!this.deck.length)this.deck=drills.slice();
   const choices=this.deck.filter(a=>a!==this.last);
   const kind=this.last=choices[floor(this.rnd()*choices.length)];
   this.deck.splice(this.deck.indexOf(kind),1);
   const g=this.g,p=g.player;
   const sign=this.rnd()<.5?-1:1;
   const lane=g.ground(p.x,p.y)-17;
   const duration=(kind==='cargo'?67:kind==='brace'?104:130)-min(15,g.level-1);
   this.event={kind,sign,lane,duration,time:duration,done:0,phase:'warning',
     grip:false};
   g.sfx('chargeStart');
 }
 end(won,action){
   const g=this.g,a=this.event;
   this.event=null;
   this.next=g.t+166+floor(this.rnd()*78);
   this.feedback={won,action,until:g.t+48};
   if(won){
     for(const p of this.pilots){
       p.stamina=min(100,p.stamina+24);g.gain(p,12);
       g.ring(p.x,p.y-30,teal,44);
     }
     g.sfx('charge');
   }else if(a.kind!=='cargo'){
     for(const p of this.pilots){
       g.hurt(p,8,p.x-55*a.sign,{frontal:false,stun:17,push:6});
       g.burst(p.x,p.y-28,red,10);
     }
     g.shake=max(5,g.shake);g.sfx('smash');
   }
 }
 step(k,pilots=[{h:this.g.player,k}]){
   const g=this.g,p=g.player;
   if(this.feedback&&g.t>=this.feedback.until)this.feedback=null;
   if(g.open||!p.hp||!g.mobs.some(m=>m.hp>0)&&g.wave===g.room.waves.length){
     this.event=null;return;
   }
   // Independent input edges keep a held shot from hiding a teammate's tap.
   const inputs=pilots.filter(({h})=>h.hp).map(({h,k})=>{
     const i=g.coop?h.kit:0,dir=k.dir||0,prev=this.previous?.[i];
     (this.previous??=[])[i]={dir,j:k.j};
     return {guard:k.guard,light:k.jPress||k.j&&!prev?.j,turn:k.dirPress||dir!==prev?.dir?dir:0};
   });
   if(!this.event){
     if(g.t>=this.next&&!p.stun)this.start();
     return;
   }
   const a=this.event;
   if(a.kind==='cargo'){
     this.cargo(a);
     return;
   }
   // Shared drills advance once per frame, regardless of the pilot count.
   if(a.kind==='brace'){
     a.grip=inputs.some(i=>i.guard);
     a.done=a.grip?a.done+1:0;
   }else if(a.kind==='steer'){
     if(inputs.some(i=>i.turn===(a.done?-a.sign:a.sign)))a.done++;
   }else if(inputs.some(i=>i.light))a.done++;
   if(a.done===(a.kind==='brace'?23:2)){
     this.end(true,pick('应急成功','Stabilized'));return;
   }
   if(!--a.time)this.end(false,pick('应急失败','Missed'));
   else if(a.time===30||a.time===60)g.sfx('select');
 }
 cargo(a){
   const g=this.g,pilots=this.pilots;
   const cams=pilots.map(h=>h.cam??g.cam);
   const left=min(...cams),right=max(...cams)+640;
   if(a.phase==='warning'){
     if(--a.time>0)return;
     a.phase='incoming';
     a.x=a.sign>0?left-22:right+22;
     a.speed=a.sign*(6.3+min(2.4,(g.level-1)*.14));
     g.sfx('launch');
   }
   a.x+=a.speed;
   if(a.phase==='return'){
     for(const m of g.mobs)if(m.hp>0&&!a.hit.has(m)&&abs(m.x-a.x)<29&&abs(m.y-24-a.lane)<38){
       a.hit.add(m);g.damage(a.defender||g.player,m,33,{environment:true,stun:19,push:4,color:gold});
       g.burst(m.x,a.lane,gold,9);
     }
   }else for(const p of pilots)if(abs(p.x-a.x)<24&&abs(p.y-26-a.lane)<36){
     if(p.guard&&p.face===-a.sign&&!p.stun){
       a.phase='return';a.defender=p;a.hit=new Set();a.speed*=-1.45;
       g.ring(a.x,a.lane,teal,40);g.sfx('parry');return;
     }
     if(g.hurt(p,9,a.x,{heavy:true,stun:14,push:6})){
       g.burst(a.x,a.lane,gold,12);
       this.end(false,pick('被货物撞击','Impact'));return;
     }
   }
   if(a.x<max(-26,left-100)||a.x>min(g.room.width+26,right+100)){
     this.end(true,a.phase==='return'?pick('反弹成功','Reflected'):pick('闪避成功','Dodged'));
   }
 }
 // Three cached pixel planes. The window cutouts only expose the moving
 // layers. Fittings and traversable platforms track the true world camera.
 background(c,cam,t){
   if(!this.layers)this.layers=build(this.g.room,this.type==='plane');
   const air=this.type==='plane';
   const [horizon,near,deck]=this.layers;
   const tile=(layer,off)=>{
     const x=-round(off)%layer.width;
     c.drawImage(layer,x,0);if(x+layer.width<640)c.drawImage(layer,x+layer.width,0);
   };
   tile(horizon,t*(air?.11:.46)+cam*.15);
   tile(near,t*(air?.74:3.4)+cam*.53);
   const r=pen(c),alarm=!!this.event;
   if(air){
     // The near wing banks during course corrections. Use world positions
     // so the player can actually walk past the engine housing.
     const tilt=this.event?.kind==='steer'&&t?(this.event.done?-1:1)*this.event.sign*8:0;
     const x=round(this.g.room.width*.42)-cam;
     const y=round(168+3*sin(t*.042)+tilt);
     for(let i=0;i<69;i++){
       const dy=floor(i*(.52+tilt*.012));
       r('#435981',x-i*5,y+dy,5,7+i*.38);
       r('#99b2ce',x-i*5,y+dy,5,3+i*.29);
       r('#dddfee',x-i*5,y+dy,5,1);
       if(i%22===5)r('#5286a3',x-i*5,y+dy,2,3+i*.29);
       if(i<6)r('#d96370',x-i*5,y+dy,5,6+floor(i*.29));
     }
     for(let j=0;j<19;j++)r('#ac4d64',x-j,y-16+j,12+floor(j*.4),1);
     r('#f47072',x-3,y-16,15,3);
     if(t%45<7){r('#fb64465a',x+5,y-21,13,11);r('#ffffcc',x+9,y-17,5,3)}
     r('#2f446a',x-180,y+23,68,29);r('#b2c4d7',x-177,y+21,59,17);
     r('#849cc2',x-175,y+34,63,11);r('#435778',x-131,y+21,4,26);
     r('#e1dbd1',x-126,y+20,9,28);r('#27395b',x-121,y+23,8,22);
   }
   c.drawImage(deck,-cam,0);
   for(let x=-cam%(air?144:192);x<685;x+=air?144:192){
     r(alarm?red:teal,x+7,98,8,3);
     if(alarm&&t%26<13)r('#ff654644',x+2,94,18,11);
     if(air){
       r(teal,x+16+floor(t/24)%4*5,80,4,2);
     }else for(const d of [34,156]){
       const sway=round(sin(t*.068+x*.002)*(alarm?6:2));
       c.save();c.translate(x+d,89);c.rotate(sway*.055);
       r('#0a1026',-2,0,4,18);r('#c6ad90',-1,0,2,16);
       r('#10132c',-7,14,14,4);
       for(const v of [-6,4])r('#c9a685',v,16,2,8);
       r('#deb388',-4,23,8,2);c.restore();
     }
   }
 }
 hazard(c,cam,t){
   const a=this.event;if(a?.kind!=='cargo')return;
   const r=pen(c),y=a.lane;
   if(a.phase==='warning'){
     r('#f1464755',cam,y-11,640,26);
     for(const off of [-12,15])r('#ff8055',cam,y+off,640,1);
     for(let x=cam+(a.sign>0?t%46:46-t%46)-34;x<cam+680;x+=46)
       for(let j=-4;j<=4;j++)r('#ffbb6dba',x-abs(j)*a.sign*2,y+j*2,5,2);
     return;
   }
   const d=a.speed>0?1:-1,back=a.phase==='return',hot=back?teal:red;
   c.save();c.translate(round(a.x),y);c.scale(d,1);
   for(let i=0;i<5;i++)r(i%2?hot:ivory,-37-i*7,-9+5*i,25+i*6,1);
   r(hot,-19,-15,38,30);r(ink,-18,-14,36,28);
   if(this.type==='plane'){
     r('#c07b3b',-15,-12,30,24);r('#ffcd80',-15,-12,30,3);
     r('#744453',-13,-7,26,16);
     for(let j=-6;j<=6;j+=2)for(const s of [-1,1])r('#f5a755',s*j*1.55-2,j,5,2);
     for(const x of [-15,12])r('#c9d0e8',x,-11,3,22);
   }else{
     r(ink,-6,-19,12,7);r('#d8deec',-4,-17,8,3);
     r('#ac355a',-15,-11,30,21);r('#ee7161',-14,-10,28,3);
     r('#812854',-14,6,28,3);r(ivory,-7,-4,9,6);
     for(const x of [-12,9]){r('#642344',x,-12,3,24);r(gold,x,-4,3,4)}
   }
   for(const x of [-14,8]){r(ink,x,12,6,5);r('#aec5dd',x+2,13,2,2)}
   c.restore();
 }
 hud(c,touch,compact){
   if(this.g.open)return;
   const a=this.event,f=this.feedback;
   if(!a&&!f)return;
   const r=pen(c),color=f?f.won?teal:red:a.phase==='return'?teal:gold;
   const x=compact?93:273,w=compact?454:359,y=compact?313:322,h=compact?43:36;
   c.save();
   r(ink,x,y,w,h);r(color,x,y,4,h);r('#25234a',x+5,y,w-5,h-4);
   const write=(v,left,width,fg=ivory)=>{
     c.fillStyle=fg;c.textBaseline='middle';c.textAlign='center';
     c.font=(compact?20:15)+'px Pixel, sans-serif';
     c.fillText(v,round(x+left+width/2),round(y+h/2-2),width-8);
   };
   if(f){
     write(f.action+(f.won?pick('   耐力 +24    能量 +12','   STA +24    U +12'):''),5,w-7,color);
   }else{
     const title=pick(...alerts[this.type][drills.indexOf(a.kind)]),left=round(w*.36);
     r('#141735',x+5,y+1,left-5,h-7);write(title,6,left-6,color);
     let hint;
     switch(a.kind){
     case 'steer':{
       const key=d=>touch?(d<0?'◀':'▶'):(d<0?'A':'D');
       hint=pick('依次 ','Tap ')+(a.done?'✓':key(a.sign))+' → '+key(-a.sign);
       break;
     }
     case 'release':hint=(touch?pick('点轻击','Tap J'):pick('点按 J','Tap J'))+'   '+a.done+' / 2';break;
     case 'brace':hint=(a.grip?pick('保持','Hold'):pick('长按','Hold'))+(touch?pick(' 防',' Guard'):' C');break;
     case 'cargo':hint=a.phase==='return'?pick('货物反弹','Reflected'):
       touch?pick('跳起或迎面防御','Jump or face & guard'):pick('W 跳起  /  C 迎面防御','W jump / C face & block');
     }
     write(hint,left,w-left);
     const ratio=a.kind==='brace'&&a.grip?a.done/23:a.phase==='warning'?a.time/a.duration:1;
     r(a.grip?teal:a.time<30?red:color,x+4,y+h-4,(w-4)*ratio,4);
   }
   c.restore();
 }
}
function pen(c){
 return (color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))};
}
function build(room,air){
 const layers=[];
 const surface=w=>{
   const a=document.createElement('canvas');a.width=w;a.height=360;layers.push(a);
   const c=a.getContext('2d');c.imageSmoothingEnabled=false;return c;
 };
 const rand=MugenRoute.random(room.seed^0x402fb3);
 let c=surface(960),r=pen(c);
 const colors=air?['#2b417d','#345294','#40679e','#527fb6','#6692bf','#87b3cd','#c1d8d5']:
  ['#7b477f','#ac5379','#cc6170','#ef8062','#eb996b','#e5ad78','#ffd282'];
 colors.forEach((color,i)=>r(color,0,83+i*22,960,22));
 const disc=(x,y,radius,color)=>{
   for(let i=-radius;i<=radius;i+=2){
     const w=round(Math.sqrt(radius*radius-i*i));
     r(color,x-w,y+i,w*2,2);
   }
 };
 if(air){
   for(const x of [144]){
     disc(x,154,34,'#99c8df');disc(x+9,148,30,'#587ba8');
     for(let i=-53;i<54;i++)r('#aecbd7',x+i,157-i*.37,2,2);
   }
   for(let j=0;j<125;j++)r(j<9?'#fff4d7':'#9fd8f6',665-j,143+j*.19,j<9?5:1,j<9?3:1);
   for(let n=0;n<75;n++)r('#d2edf4ab',rand()*960,100+rand()*65,1,1);
 }else{
   for(const x of [120,653]){
     disc(x,171,43,'#ffc882');disc(x,171,36,'#fff1af');
     r('#e37966',x-41,179,84,3);r('#ed9965',x-42,186,80,2);
   }
   for(let i=0;i<66;i++){
     const x=i*15,h=19+rand()*47;
     r('#925075',x,224-h,14,h);
     r('#c96b71',x+1,224-h,3,h);
   }
 }
 c=surface(960);r=pen(c);
 if(air){
   // Strata drift at a separate speed from the moons above the cloud bank.
   for(let i=0;i<19;i++){
     const x=i*52,y=round(165+rand()*42),h=round(5+rand()*16);
     for(const u of [x-960,x,x+960]){
       disc(u,y,h,'#bbd1e3');disc(u+20,y-2,h*.8,'#bbd1e3');
       r('#bbd1e3',u-40,y,83,7);r('#849fc9',u-37,y+7,73,4);
       r('#dce9e7',u-14,y-h+4,25,3);
     }
   }
   r('#cee4ea',0,204,960,19);
   for(let j=0;j<43;j++)r('#88add0',rand()*960,203+rand()*15,42,2);
 }else{
   for(let i=0;i<32;i++){
     const x=i*30,y=141+floor(rand()*58);
     r('#452e58',x,y,28,224-y);r('#69375d',x+4,y-5,16,5);
     r('#432e53',x+5,y-9,1,9);r('#f49374',x,y,2,224-y);
     for(let n=0;n<3;n++)for(let j=y+5;j<220;j+=7)
       r(rand()<.72?'#603659':'#ffbb73',x+4+n*7,j,5,3);
   }
   for(let i=0;i<3;i++){
     const x=i*320;
     r('#221e40',x,104,6,151);r('#221e40',x+6,107,28,4);r('#221e40',x+21,111,3,24);
   }
   for(const y of [120,127,209,217])r('#231b42',0,y,960,2);
 }
 c=surface(room.width);r=pen(c);
 const shell=air?'#26385a':'#472a49',wall=air?'#435783':'#71354b',metal=air?'#748ab0':'#b06a5d';
 const trim=air?'#77ced9':'#f8b665',pitch=air?144:192;
 r(shell,0,0,room.width,360);
 for(let y=0;y<80;y+=12){
   r(ink,0,y,room.width,3);r(wall,0,y+4,room.width,2);
 }
 r(ink,0,61,room.width,8);r(metal,0,69,room.width,2);
 for(let x=0;x<room.width;x+=pitch){
   r(ink,x,38,7,54);r(wall,x+2,38,3,54);
   r(ink,x+17,51,pitch-33,13);r(metal,x+19,53,pitch-37,4);
   r(air?'#afe6f8':'#ffde9f',x+23,57,pitch-45,4);
   r(ink,x+1,76,pitch-2,14);r(wall,x+4,77,pitch-7,8);
   r(metal,x+5,77,pitch-11,2);r(ink,x+22,81,pitch-44,3);
   if(!air)r('#bfa696',x+1,86,pitch-2,2);
   r(ink,x,89,21,201);r(wall,x+3,90,15,181);r(metal,x+4,94,2,173);
   r('#161326',x+6,96,10,7);
   const pairs=air?2:1,w=(pitch-24)/pairs;
   for(let k=0;k<pairs;k++){
     const left=x+22+k*w,top=air?112:108,h=air?101:113,edge=air?13:5;
     r(ink,left-1,top-4,w-2,h+9);r(metal,left+1,top-2,w-6,h+5);r(ink,left+3,top,w-10,h+1);
     for(let j=0;j<h-6;j++){
       const cut=max(edge-min(j,h-7-j),0),d=round(cut*cut/edge);
       c.clearRect(left+5+d,top+3+j,w-14-2*d,1);
     }
     if(!air){
       r(ink,left+79,top,5,h);r('#a36d65',left+80,top+1,2,h-2);
       r(ink,left+4,top+24,w-11,5);r(metal,left+4,top+26,w-11,1);
     }
     // Scrim and reflected ceiling strips separate actors from scenery.
     r('#18153850',left+3,top,w-10,h);
     for(let j=0;j<18;j++)r('#ffe8ef18',left+12+j,top+40-j,7,3);
   }
   r(ink,x+17,223,pitch-13,8);r(wall,x+19,224,pitch-13,3);
   if(air){
     // Oxygen panels and the curved luggage compartment over the seats.
     const a=x+20;
     r(ink,a,89,122,15);r(metal,a+3,89,116,10);r(wall,a+4,91,114,5);
     r(shell,a+6,96,110,6);r(ink,a+47,95,27,6);r(metal,a+50,96,21,2);
     for(const d of [16,95]){
       r(ink,a+d,93,10,6);r('#83babc',a+d+2,94,6,2);
     }
     for(const d of [3,111]){
       r(wall,a+d,104,7,13);r(metal,a+d+2,107,3,6);
     }
   }else{
     const a=x+88;
     r(ink,a,90,32,15);r('#43304e',a+2,92,28,10);
     for(let v=0;v<4;v++)for(let j=-3;j<=3;j++)r('#df994f',a+6+v*6-abs(j),97+j,2,1);
   }
   const seats=air?2:3;
   for(let i=0;i<seats;i++){
     const a=x+22+i*w/seats*pairs,b=floor(w*pairs/seats)-3;
     r(ink,a-2,233,b+2,50);
     r(air?'#293c67':'#662a47',a,234,b-2,41);
     r(air?'#465c87':'#893953',a+2,236,b-6,21);
     r(air?'#7688a7':'#b96869',a+2,236,b-6,2);
     if(air)r('#96a0b9',a+7,234,b-17,9);
     for(let j=0;j<4;j++)r('#120e2848',a+2,246+3*j,b-6,2);
     r('#16132f',a,258,b-2,6);
     r(metal,a,263,b-2,2);r(wall,a,265,b-2,3);
     r(ink,a-4,251,5,20);r(metal,a-3,252,3,3);
     r(ink,a+8,273,b-18,15);
   }
 }
 r('#080922',0,281,room.width,79);r('#605675',0,285,room.width,2);
 r('#282340',0,288,room.width,18);r('#3d3550',0,300,room.width,5);
 for(let x=0;x<room.width;x+=48){
   r(ink,x,288,2,18);r('#574960',x+2,288,1,18);
   r('#6e6484',x+5,291,4,2);r('#30263c',x,313,46,45);r(trim,x+3,309,34,2);
   for(let j=0;j<5;j++)r('#191732',x+5,319+j*6,36,3);
 }
 r('#7e83a7',0,306,room.width,2);
 for(const p of room.platforms){
   const {x,y,w}=p;
   r(ink,x-2,y-2,w+4,12);r(wall,x,y,w,8);
   r(trim,x,y,w,3);r(ivory,x,y,w,1);
   for(let j=10;j<w-8;j+=22)r(metal,x+j,y+5,11,2);
   for(const d of [3,w-10]){
     r(ink,x+d,y+4,7,10);r(trim,x+d+2,y+5,3,6);
   }
 }
 return layers;
}
window.MugenCabin=Cabin;
})();
