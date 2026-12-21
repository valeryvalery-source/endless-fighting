// The off-duty crew share a cutaway habitat. Each 144 x 118 module has a
// furniture plane, a clear walkable apron and individual places to stop.
(() => {
'use strict';
const {round,floor,sin,cos,PI,min,max,abs,sqrt}=Math;
const {pick}=I18n;
const W=144,H=118,ink='#21152d',rim='#573148',cream='#ffe5a5',brass='#e99452',peach='#ffb96c';
const rooms=[
 [['咖啡角','Galley'],['pour','drink','drink','pour']],
 [['观星台','Observatory'],['rest','read','drink','idle']],
 [['温室','Garden'],['water','work','water','read']],
 [['图书室','Library'],['read','rest','read','drink']],
 [['唱片室','Music room'],['music','music','fix','music']],
 [['工作台','Workshop'],['work','fix','work','fix']]
];
const reports={
 pour:['正在手冲咖啡','Brewing coffee'],drink:['在喝咖啡','Coffee break'],idle:['正在看星星','Stargazing'],
 read:['在看书','Reading a book'],rest:['打个盹','Napping'],music:['跟着音乐打拍子','Keeping the beat'],
 work:['整理航行记录','Logging the flight'],fix:['在修设备','Tuning the gear'],water:['给植物浇水','Watering the plants'],
 wave:['向你打招呼','Waving hello'],walk:['散步中','Stretching their legs']
};
const seats=[19,53,88,124],depths=[82,101,81,101];
function tools(c){
 const box=(col,x,y,w=1,h=1)=>{c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))};
 const panel=(col,x,y,w,h,border=ink)=>{
  box(border,x,y+1,w,h-2);box(border,x+1,y,w-2,h);box(col,x+1,y+1,w-2,h-2);
 };
 const oval=(col,x,y,w,h)=>{
  for(let i=-h;i<=h;i++){
   const r=round(w*sqrt(1-i*i/h/h));box(col,x-r,y+i,r*2+1);
  }
 };
 const glow=(x,y,r,col)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  box(g,x-r,y-r,2*r,2*r);
 };
 return {box,panel,oval,glow};
}
function room(c,i,night){
 const {box:b,panel:p,oval:o,glow}=tools(c);
 let seed=i*631+487;
 const rand=n=>floor((seed=seed*16807%2147483647)*n/2147483647);
 const lamp=(x,y)=>{
  b(ink,x,0,2,y);b(brass,x+1,6,1,y-5);
  p('#9a4c41',x-4,y,10,7);o(ink,x+1,y+6,9,4);
  o('#bd5840',x+1,y+5,8,3);b(peach,x-7,y+7,17);o(cream,x+1,y+8,5,1);
  glow(x,y+11,26,'#ff9c485e');o('#fffee1',x+1,y+8,3,1);
 };
 const pot=(x,y,r=1)=>{
  b('#15534c',x-1,y-18*r,2,18*r);
  for(let i=0;i<10;i++){
   const k=i%2?-1:1,xx=x+k*rand(8)*r,yy=y-(rand(14)+11)*r;
   b('#356655',xx,yy,1,y-yy-6);
   o(['#174250','#24745a','#57874c','#79ad5f'][i%4],xx,yy,rand(3)+2,rand(3)+2);
   b('#add573',xx-1,yy-1,2,1);
  }
  p('#b7553f',x-6,y-9,13,9);p('#ef8652',x-7,y-11,15,4);
  b('#ffbc73',x-4,y-6,2,4);
 };
 const mugs=(x,y,color)=>{
  p(color,x-4,y-7,8,7);b(color,x+4,y-5,2,4);b('#fff0b2',x-3,y-6,5);
 };
 const wood=(x,y,w,h)=>{
  p('#63343d',x,y,w,h);b('#b25942',x+2,y+3,w-4,h-6);
  for(let j=0;j<floor((w-5)/19);j++){
   const a=x+4+j*19;
   p('#8d4140',a,y+6,18,h-10,rim);b('#eda656',a+5,y+8,7,2);b('#aa5a42',a+2,y+12,14);
  }
  p('#db7547',x-2,y-2,w+4,6);b(peach,x-1,y-1,w+2);
 };
 const sofa=(x,y,w,color,light)=>{
  b(ink,x+3,y-6,w-6,7);p(color,x,y-24,w,21);
  for(let j=x+3;j<x+w-7;j+=14){b(light,j,y-22,12,2);b('#612d4380',j,y-20,1,8)}
  p(light,x-1,y-11,w+2,7);b(color,x+1,y-8,w-3,3);
  for(const k of [x-3,x+w-7]){p(color,k,y-13,10,11);b(light,k+2,y-11,6)}
  p('#ffc16e',x+9,y-19,12,10);b('#f08258',x+11,y-15,8);
 };
 const books=(x,y,count)=>{
  for(let k=0;k<count;k++){
   const h=6+rand(6);
   b([brass,'#bc4a48','#76af99','#e69063','#4a5874'][rand(5)],x,y-h,3,h);b('#ffe6bc',x,y-h+2,2);x+=4;
  }
 };
 const window=(x,y,w,h)=>{
  p('#925254',x-2,y-2,w+4,h+5);p('#361c42',x,y,w,h);
  b('#251f57',x+2,y+2,w-4,h-4);
  for(let j=0;j<90;j++)b(['#ecc7fb','#969afd','#9e66bf'][j%3],x+2+rand(w-5),y+2+rand(h-5));
  for(let j=0;j<w-4;j++){
   const a=j/(w-4),v=round(h*.78-10*sin(a*PI)+a*5),m=h-v-2;
   b('#61d6ea',x+2+j,y+v,1,m);b('#3874ae',x+2+j,y+v+2,1,max(0,m-2));
   if(rand(4)<3)b('#60a5c9',x+2+j,y+v+4+rand(3),1,1);
  }
  b('#fff2b654',x+2,y+2,w-4);
  for(let j=1;j<3;j++){
   const z=x+floor(w*j/3);
   b('#100f2b',z-1,y,3,h);b('#594065',z,y+1,1,h-2);
  }
  b('#e18661',x-1,y+h+1,w+2,2);
 };
 // Warm timber floor with dark steel cross sections and inset mats.
 b(ink,0,0,W,H);b('#48283c',0,6,W,53);
 for(let j=0;j<9;j++){b('#663745',j*16+1,7,15,50);b('#734043',j*16+2,9,1,48)}
 b('#382236',0,55,W,8);b('#b4644c',0,57,W,2);
 for(let row=0;row<6;row++){
  const y=62+row*8;
  for(let j=-1;j<5;j++){
   const x=j*36+(row%2?18:0);
   b(['#965147','#8f4a41','#874341','#a55542'][rand(4)],x,y,35,7);
   b('#c56d4d',x+1,y,33);b('#6c3840',x+3,y+4);b('#b05e47',x+rand(13),y+2,15);
  }
 }
 b('#2b1c35',0,108,W,10);b('#d57b56',0,108,W);b('#532e41',0,110,W,3);
 for(let j=1;j<144;j+=16)b('#28182d',j,110,2,5);
 b('#663745',0,1,W,2);b('#8e5249',0,5,W);b('#261830',0,7,W);
 for(let j=0;j<4;j++)b('#cb7750',55+j*9,2,5);
 for(const x of [0,138]){p('#714146',x,3,6,64);b('#ac5e4b',x+1,7,1,49);b(rim,x-1,18,8,3)}
 for(let j=0;j<21;j++){b('#efb16b',19+j*5,92,2,10)}
 p(['#6b4646','#87414b','#396254','#993d44','#5c4876','#3c5364'][i],15,77,114,24,'#552c3c');
 for(let j=0;j<2;j++){
  b('#ffbd78',18,79+j*19,108);b('#eda668',18+106*j,79,1,20);
  for(let k=0;k<17;k++)b('#cc8862',23+k*6,82+j*13,2);
 }
 if(i===0){
  for(const x of [10,100]){
   p('#43243a',x,15,35,27);b('#c8754d',x,27,35,2);
   for(let k=0;k<3;k++)mugs(x+7+10*k,27,[cream,'#80a8a3','#e8784f'][k]);
   for(let k=0;k<4;k++)p(['#995743','#69ab8a'][k%2],x+4+k*7,31,6,9);
  }
  wood(9,46,125,20);p('#412539',49,21,44,25);p('#d34c3f',48,19,46,10);b('#ffa752',52,21,37);
  for(const x of [55,66,77]){p('#562639',x,24,6,5);b(cream,x+2,25,2,2);mugs(x+4,45,cream)}
  b('#968575',51,32,39,2);b('#e5724c',87,24,2,11);
  p('#e6ab68',18,40,16,6);b('#fff192',20,41,12);pot(120,48,.62);
  lamp(34,8);lamp(108,8);
 }else if(i===1){
  window(10,11,124,43);
  o('#ffc884',89,23,8,8);o('#d86b68',91,22,7,7);
  for(let z=-14;z<=14;z++)b('#ffe399',89+z,24-z*.25,2,1);
  sofa(34,66,76,'#bc4b42','#ff9561');pot(16,65);pot(126,65);
 }else if(i===2){
  window(10,13,124,32);wood(16,48,112,19);
  for(let k=0;k<7;k++)pot(22+k*16,48,.6+rand(8)/16);
  pot(12,76,1.3);pot(130,72,1.2);
  for(let a=0;a<6;a++){
   const x=19+21*a,y=9+rand(10);b('#225049',x,7,1,y-7);
   o('#2e704f',x+1,y,6,3);o('#74ad56',x-2,y-2,4,3);b('#ffb24a',x,y,3,3);
  }
 }else if(i===3){
  for(const x of [11,51,91]){
   p('#3c2033',x,10,40,50);
   for(let k=0;k<3;k++){books(x+3,24+k*14,9);b('#bc6743',x,24+k*14,40,2)}
  }
  sofa(15,65,55,'#306768','#5f9b86');lamp(76,14);
  wood(87,46,45,20);books(94,44,6);mugs(122,45,cream);
 }else if(i===4){
  p('#502138',43,11,56,36);o('#201831',71,29,15,15);
  o('#553152',71,29,11,11);o('#1f1837',71,29,9,9);o('#ef634a',71,29,5,5);b(cream,71,29);
  wood(29,48,86,18);
  for(const x of [12,108]){
   p('#2a2133',x,22,24,43);o('#914745',x+12,34,8,8);o(ink,x+12,34,6,6);
   o('#cc7452',x+12,52,10,10);o('#542836',x+12,52,8,8);o(ink,x+12,52,4,4);
  }
  lamp(32,10);lamp(110,10);
 }else{
  p('#492539',16,11,112,40);
  for(const x of [20,57,94]){
   p('#b66c57',x,14,31,25);p('#1e3044',x+2,16,27,21);
   for(let k=0;k<5;k++)b('#4ec4b2',x+6,20+k*3,4+rand(17));
  }
  wood(11,47,120,20);p('#524854',36,41,68,6);
  for(let k=0;k<15;k++)b(k%4?'#f7b76a':'#86ffcc',40+k*4,43,2,2);
  p('#bf4535',111,37,17,9);b('#fdb84b',112,39,15);mugs(24,46,'#6bb39e');lamp(71,7);
 }
 b('#5426394d',0,62,W,6);
 if(night)b('#21185466',0,0,W,H);
 glow(72,42,75,night?'#ff995030':'#ffb54725');
 for(let z=0;z<8;z++)b(z%3?'#e5965d':'#ffdd87',4+z*18,113,6,1);
}
function details(c,i,t){
 const {box:b}=tools(c);
 switch(i){
  case 0:
   for(let k=0;k<7;k++){
    const u=(k*2.14+t*8)%14;
    b('#ffedc387',58+k%3*11+sin(k+u*.5),38-u,2,2);
   }break;
  case 1:
   for(let k=0;k<6;k++){
    const x=21+floor(k*91/5),y=17+k*11%19;
    if(sin(t*2+k*2)>.55){b('#fffdbc',x-1,y,3);b('#fffdbc',x,y-1,1,3)}
   }break;
  case 2:for(let k=0;k<6;k++)b('#fff486',17+k*21+sin(t+k)*4,28+cos(t+k*2)*6,2);break;
  case 3: b('#ffeda8',75,23,3,1);break;
  case 4:
   for(let k=0;k<10;k++)b(k%2?'#ffbe72':'#9cf4ce',51+k*4,51,2,2+round(3+3*sin(t*6+k*.8)));
   for(let k=0;k<3;k++){const a=(k*5+t*8)%16,x=84+a*.56+k*3;b('#ffe88c',x,37-a,1,4);b('#ffe88c',x-2,40-a,3,2)}
   break;
  case 5:for(let j=0;j<3;j++)b('#eaffc0',26+j*37,20+floor(t*6+j*3)%5*3,2);
 }
}

// Keep an occupied seat reserved even while its owner walks to it. A guest
// can trade seats with another crewmate in a crowded room.
const seat=(module,chair)=>module*4+chair;
const mod=n=>floor(n/4);
function place(n,cols){
 return {x:(mod(n)%cols)*W+seats[n%4],y:floor(mod(n)/cols)*H+depths[n%4]};
}
const btn=(id,title)=>'<button type="button" data-hangar="'+id+'">'+title+'</button>';
window.Cabin=class Cabin{
 constructor(hangar){
  const m=hangar.m,heroes=m.cast.filter(h=>m.unlocked(h.id));
  this.root=hangar.root;this.m=m;this.night=!!hangar.night;
  this.time=0;this.cols=0;this.reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  this.people=heroes.map((h,i)=>{
   const n=seat([0,5,2,1,4,3][i%6],[1,2,3,0][floor(i/6)]);
   return {h,n,look:n%4===1||n%4===3?-1:1,until:3.7+i%7*.93,seed:i*2.78,visits:0,pose:this.pose(n)};
  });
  this.active=this.people.find(a=>a.h.id===hangar.id)||this.people[0];
  this.root.innerHTML='<section class="cb-deck"><header>'+btn('exit',icon('back')+pick('主菜单','Home'))+
   '<div><strong>'+pick('生活舱','Crew lounge')+'</strong><span>　'+pick('在舰 ','Aboard ')+heroes.length+'</span></div>'+
   '<div>'+btn('light','')+btn('store',pick('商城','Shop'))+'</div></header>'+
   '<div class="cb-stage"><canvas role="img" aria-label="'+pick('舰员生活舱，选择舰员后点击房间移动','Select a crewmate and tap a room to move')+'"></canvas></div>'+
   '<div class="cb-strip"><div class="cb-pass">'+btn('prev','◀')+'<div><strong></strong><small></small></div>'+btn('next','▶')+'</div>'+
   '<div class="cb-help">'+pick('点选舰员，再点房间安排活动','Pick a crewmate, then tap a room')+'</div>'+
   '<div class="cb-actions">'+btn('wave',pick('打招呼','Wave'))+btn('files',pick('档案与换装','Outfits & files'))+'</div></div></section>';
  this.stage=this.root.querySelector('.cb-stage');
  this.canvas=this.stage.firstChild;
  this.lightLabel();
  this.canvas.onclick=e=>this.click(e);
  this.resize();this.render();
 }
 lightLabel(){
  const b=this.root.querySelector('[data-hangar=light]');
  b.textContent=this.night?pick('开灯','Lights on'):pick('夜灯','Dim lights');
  b.setAttribute('aria-pressed',String(this.night));
 }
 pose(n){return rooms[mod(n)][1][n%4]}
 resize(){
  const el=this.stage,w=el.clientWidth,h=el.clientHeight;
  const cols=w/h<1.13?2:3;
  if(cols!==this.cols){
   this.cols=cols;
   this.canvas.width=W*cols;this.canvas.height=H*6/cols;
   for(const a of this.people){
    Object.assign(a,place(a.n,cols));a.warp=0;a.pose=this.pose(a.n);
   }
   this.backdrop();
  }
  const scale=min(w/this.canvas.width,h/this.canvas.height);
  this.canvas.style.width=floor(scale*this.canvas.width)+'px';
  this.canvas.style.height=floor(scale*this.canvas.height)+'px';
  this.width=w;this.height=h;
 }
 backdrop(){
  const bg=this.bg=document.createElement('canvas');bg.width=this.canvas.width;bg.height=this.canvas.height;
  const c=bg.getContext('2d');
  for(let i=0;i<6;i++){
   c.save();c.translate(i%this.cols*W,floor(i/this.cols)*H);
   c.beginPath();c.rect(0,0,W,H);c.clip();room(c,i,this.night);c.restore();
  }
 }
 action(op){
  const a=this.active,list=this.people;
  if(op==='light'){this.night=!this.night;this.lightLabel();this.backdrop()}
  else if(op==='next'||op==='prev'){
   this.active=list[(list.indexOf(a)+list.length+(op==='next'?1:-1))%list.length];
   this.hello(this.active);
  }else if(op==='wave')this.hello(a);
  else return false;
  this.render();return true;
 }
 hello(a){
  a.wave=this.time+1.75;a.until=max(a.until,this.time+3);
  if(this.reduced)setTimeout(()=>{if(this.canvas.isConnected){a.wave=0;this.render()}},1600);
 }
 click(e){
  const bounds=this.canvas.getBoundingClientRect();
  const x=(e.clientX-bounds.left)*this.canvas.width/bounds.width,y=(e.clientY-bounds.top)*this.canvas.height/bounds.height;
  const nearest=this.people.filter(a=>abs(x-a.x)<14&&abs(y-a.y+16)<21)
   .sort((a,b)=>Math.hypot(x-a.x,y-a.y+16)-Math.hypot(x-b.x,y-b.y+16))[0];
  sound.unlock();sound.play('select');
  if(nearest){this.active=nearest;this.hello(nearest)}
  else this.send(floor(x/W)+floor(y/H)*this.cols,x%W);
  this.render();
 }
 send(i,x){
  if(i<0||i>=rooms.length||!this.active)return;
  const a=this.active;
  const order=seats.map((_,j)=>seat(i,j)).sort((u,v)=>abs(x-seats[u%4])-abs(x-seats[v%4]));
  const open=order.find(n=>n!==a.n&&!this.people.some(b=>b.n===n));
  const target=open??order.find(n=>n!==a.n),other=this.people.find(b=>b.n===target);
  if(other)this.move(other,a.n);
  this.move(a,target);a.until=this.time+14;
  if(!this.reduced)this.beacon={...place(target,this.cols),end:this.time+1};
 }
 move(a,n){
  if(floor(a.y/H)!==floor(mod(n)/this.cols))a.warp=.76;
  a.n=n;a.wave=0;a.until=this.time+8+Math.random()*6;a.pose='walk';
  if(this.reduced){
   Object.assign(a,place(n,this.cols));a.warp=0;a.pose=this.pose(n);
  }
 }
 step(a,dt){
  const stop=place(a.n,this.cols),dx=stop.x-a.x,dy=stop.y-a.y;
  if(a.warp>0){
   a.warp=max(0,a.warp-dt);
   if(a.warp<.38)Object.assign(a,stop);
  }else if(abs(dx)+abs(dy)>.01){
   const speed=min(1,dt*36/Math.hypot(dx,dy));
   a.x+=dx*speed;a.y+=dy*speed;
   if(abs(dx)>1)a.look=dx>0?1:-1;
   a.pose='walk';
  }else if(a.until<this.time){
   const vacant=[];
   for(let n=0;n<24;n++)if(!this.people.some(b=>b.n===n))vacant.push(n);
   const nearby=vacant.filter(n=>floor(mod(n)/this.cols)===floor(a.y/H)&&mod(n)!==mod(a.n));
   const opts=nearby.length&&a.visits++%3!==2?nearby:vacant;
   this.move(a,opts[floor(Math.random()*opts.length)]);
  }else{
   a.look=a.n%4===1||a.n%4===3?-1:1;
   a.pose=this.pose(a.n);
   if(a.pose==='pour'&&a.until-this.time<2.3)a.pose='drink';
  }
 }
 render(){
  const c=this.canvas.getContext('2d'),t=this.time,{box:b,oval:o}=tools(c);
  c.drawImage(this.bg,0,0);
  for(let i=0;i<6;i++){
   c.save();c.translate(i%this.cols*W,floor(i/this.cols)*H);
   details(c,i,t);c.restore();
  }
  for(const a of [...this.people].sort((a,b)=>a.y-b.y)){
   const x=round(a.x),y=round(a.y),pose=a.wave>t?'wave':a.pose;
   o('#28182f77',x,y,12,3);
   c.save();c.translate(x,y);c.scale(a.look,1);
   if(a.warp>0)c.globalAlpha=abs(a.warp-.38)/.38;
   CabinCrew.draw(c,a.h.id,pose,t+a.seed,this.m.skin(a.h.id));
   c.restore();
   if(a.warp>0)for(let k=0;k<7;k++)b('#9ffeffcf',x-12+k*4,y-36+sin(k*3+t*9)*5,1,26);
   if(a===this.active){
    const v=y-45+round(sin(t*3));
    for(let j=0;j<3;j++){b(ink,x-5+j,v+j*2,11-j*2,3);b('#ffe776',x-4+j,v+j*2,9-j*2,2)}
    const name=a.h.name,caption=pick(...rooms[mod(a.n)][0])+' · '+pick(...reports[pose]);
    if(this.label!==caption+name){
     this.root.querySelector('.cb-pass strong').textContent=name;
     this.root.querySelector('.cb-pass small').textContent=caption;
     this.label=caption+name;
    }
   }
  }
  if(this.beacon?.end>t){
   const {x,y,end}=this.beacon;
   c.globalAlpha=end-t;o('#fff09e',x,y,10+floor(9*(1-end+t)),3);c.globalAlpha=1;
  }
 }
 frame(ms){
  if(ms&&ms-this.last<1000/30)return;
  const dt=min(.09,max(0,(ms-(this.last||ms))/1000));
  this.last=ms;
  if(this.width!==this.stage.clientWidth||this.height!==this.stage.clientHeight){
   this.resize();this.render();
  }
  if(!dt&&ms===0)return;
  this.time+=dt;
  for(const a of this.people)this.step(a,dt);
  this.render();
 }
};
})();
