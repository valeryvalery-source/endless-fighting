// One open floor per ship. Every station has a work surface and a walkable
// mark. Resize reflows those marks without switching ships or losing visitors.
(() => {
'use strict';
const {round,floor,sin,cos,PI,min,max,abs,sqrt}=Math;
const {pick}=I18n;
const W=144,H=68,ink='#21152d',rim='#573148',cream='#ffe5a5',brass='#e99452',peach='#ffb96c';
// Emblems, horizon, framing, trim, cabin lamp and berth materials are ship-specific.
const ships=[
 {lit:'#94e2ff',wood:'#302b46',panel:'#4c4162',trim:'#a75652',accent:'#d1474d',mat:'#434b72',haze:'#69c6f3',sky:'#1b2a5a',water:'#3b649c'},
 {lit:'#ffd974',wood:'#361e36',panel:'#7b2843',trim:'#d28d3e',accent:'#a4284e',mat:'#7a293c',haze:'#ffda92',sky:'#472346',water:'#a3474a'},
 {lit:'#87ffc2',wood:'#23343e',panel:'#315456',trim:'#5f9b79',accent:'#268073',mat:'#386353',haze:'#85e7bd',sky:'#192e51',water:'#35707b'},
 {lit:'#ffbd62',wood:'#422635',panel:'#723642',trim:'#c37a44',accent:'#e65832',mat:'#804738',haze:'#ffb769',sky:'#512844',water:'#d2533b'},
 {lit:'#feb6ff',wood:'#2a2353',panel:'#4d3871',trim:'#8b639c',accent:'#be5caa',mat:'#553c73',haze:'#eca7ff',sky:'#382468',water:'#8661c6'},
 {lit:'#86fffb',wood:'#151d3f',panel:'#203c5f',trim:'#3c7bb0',accent:'#4865a2',mat:'#2c4266',haze:'#ccfbff',sky:'#1a1e4d',water:'#417ca8'}
];
function emblem(c,index,x,y,size){
 if(index===5){
  const {box:b}=tools(c);
  for(let v=-size*.4;v<size*.4;v++)for(const k of [-1,1])b(ships[index].lit,x+k*v*.7,y+v,2);
  return;
 }
 const stamp=ships[index].stamp;
 if(stamp)c.drawImage(stamp,x-size/2,y-size/2,size,size);
}
const rooms=[
 [['咖啡角','Galley'],['pour','drink','drink','pour']],
 [['观星台','Observatory'],['rest','read','drink','idle']],
 [['温室','Garden'],['water','work','water','read']],
 [['图书室','Library'],['read','rest','read','drink']],
 [['唱片室','Music room'],['music','music','fix','music']],
 [['工作台','Workshop'],['work','fix','work','fix']],
 [['厨房','Kitchen'],['chop','cook','cook','chop']],
 [['健身房','Gym'],['lift','jab','lift','jab']],
 [['导航室','Bridge'],['radio','scope','radio','scope']],
 [['机库','Hangar'],['fix','drone','drone','fix']],
 [['街机厅','Arcade'],['game','game','game','game']],
 [['水族馆','Aquarium'],['read','feed','feed','work']],
 [['休息区','Common floor'],['drink','read','music','work']],
 [['休息区','Common floor'],['read','drink','work','music']]
];
const reports={
 cook:['颠锅炒饭','Frying rice'],chop:['切菜备餐','Chopping'],lift:['举哑铃','Lifting weights'],jab:['出拳练习','Boxing'],
 radio:['呼叫塔台','On the radio'],scope:['观察星轨','Skywatching'],drone:['试飞无人机','Flying a drone'],
 game:['挑战高分','Gaming'],feed:['投喂小鱼','Feeding fish'],
 pour:['正在手冲咖啡','Brewing coffee'],drink:['在喝咖啡','Coffee break'],idle:['正在看星星','Stargazing'],
 read:['在看书','Reading a book'],rest:['打个盹','Napping'],music:['跟着音乐打拍子','Keeping the beat'],
 work:['整理航行记录','Logging the flight'],fix:['在修设备','Tuning the gear'],water:['给植物浇水','Watering the plants'],
 wave:['向你打招呼','Waving hello'],walk:['散步中','Stretching their legs']
};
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
function room(c,i,night,faction){
 const {lit,wood:woodTone,panel,trim,accent,haze,sky,water}=ships[faction];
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
  b(sky,x+2,y+2,w-4,h-4);
  for(let j=0;j<90;j++)b(['#ecc7fb','#969afd','#9e66bf'][j%3],x+2+rand(w-5),y+2+rand(h-5));
  for(let j=0;j<w-4;j++){
   const a=j/(w-4),v=round(h*.78-10*sin(a*PI)+a*5),m=h-v-2;
   b(haze,x+2+j,y+v,1,m);b(water,x+2+j,y+v+2,1,max(0,m-2));
   if(rand(4)<3)b('#60a5c9',x+2+j,y+v+4+rand(3),1,1);
  }
  b('#fff2b654',x+2,y+2,w-4);
  for(let j=1;j<3;j++){
   const z=x+floor(w*j/3);
   b('#100f2b',z-1,y,3,h);b('#594065',z,y+1,1,h-2);
  }
  b('#e18661',x-1,y+h+1,w+2,2);
 };
 b(ink,0,0,W,H);b(woodTone,0,6,W,53);
 for(let j=0;j<9;j++){b(panel,j*16+1,7,15,50);b(trim,j*16+2,9,1,48)}
 b('#382236',0,55,W,8);b('#b4644c',0,57,W,2);
 b('#663745',0,1,W,2);b('#8e5249',0,5,W);b('#261830',0,7,W);
 for(let j=0;j<4;j++)b('#cb7750',55+j*9,2,5);
 for(const x of [0,138]){p('#714146',x,3,6,64);b('#ac5e4b',x+1,7,1,49);b(rim,x-1,18,8,3)}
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
  sofa(34,66,76,accent,lit);pot(16,65);pot(126,65);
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
 }else if(i===5){
  p('#492539',16,11,112,40);
  for(const x of [20,57,94]){
   p('#b66c57',x,14,31,25);p('#1e3044',x+2,16,27,21);
   for(let k=0;k<5;k++)b('#4ec4b2',x+6,20+k*3,4+rand(17));
  }
  wood(11,47,120,20);p('#524854',36,41,68,6);
  for(let k=0;k<15;k++)b(k%4?'#f7b76a':'#86ffcc',40+k*4,43,2,2);
  p('#bf4535',111,37,17,9);b('#fdb84b',112,39,15);mugs(24,46,'#6bb39e');lamp(71,7);
 }else if(i===6){
  // Galley. A pot bubbles on the induction hob under a copper extraction hood.
  p('#83534a',14,14,116,28);
  for(let z=18;z<130;z+=8){
   b('#cf774c',z,17,6,24);
   b('#b35d45',z,24,6);b('#b35d45',z,32,6);
  }
  wood(13,45,118,20);
  for(let z=0;z<9;z++)b(z<6?'#64454c':'#b47952',56-z*2,8+z,32+z*4);
  p('#aab8b6',37,16,70,6);b('#fff2ba',41,20,62);
  p(ink,43,39,57,6);b('#97fdff',47,41,49,2);
  p('#9cb6c1',53,30,28,10);b('#bfd7d5',54,31,24,2);b('#44606d',50,30,34,2);
  b(ink,52,28,30,2);b('#ef8040',54,28,26,1);
  for(const x of [18,27,106,116]){
   p(x<28?'#405c59':'#812c49',x,30,7,13);b(peach,x,29,7);b(cream,x+2,32,3,3);
  }
  pot(125,45,.45);lamp(30,8);lamp(114,8);
 }else if(i===7){
  // Padded practice bay, wall bars, hanging bag and weight rack.
  for(const k of [14,96]){
   p('#48243d',k,14,34,42);
   for(let y=16;y<52;y+=6)b('#ac6653',k+2,y,30,2);
   for(let z=0;z<3;z++){
    const y=31+z*11;
    b('#96a2b2',k+5,y,25,2);
    for(const x of [k+6,k+22]){
     p('#344061',x,y-4,5,10);b('#8995ae',x+1,y-3,2,2);
    }
   }
  }
  b('#ab914e',71,8,2,12);
  p('#963043',63,16,18,40);b('#de5042',66,18,9,34);b('#ff9160',67,20,2,30);
  for(const y of [19,47]){b(ink,63,y,17,4);b('#5b4251',65,y+1,13)}
  b(cream,68,28,7,2);b(cream,70,26,3,7);
  o('#3e2636',72,61,17,2);
 }else if(i===8){
  // Plotting table and pulsing orbital radar.
  window(10,12,124,37);
  p('#192844',49,14,46,33);o('#2f717a',72,28,17,14);o('#184754',72,28,16,13);
  for(let n=1;n<5;n++){
   b('#2f717a',56,19+n*4,32);b('#2f717a',55+n*7,17,1,24);
  }
  wood(24,48,96,17);b(ink,32,50,79,11);
  for(let j=0;j<10;j++){b('#58ceb8',38+j*7,54,4,2);b('#fbbc68',38+j*7,57,3)}
  for(const x of [14,113]){
   p('#42445d',x,30,18,20);b('#83d9e5',x+2,33,14,11);
   for(let n=0;n<3;n++)b('#3d7496',x+4,34+n*3,rand(7)+4);
  }
 }else if(i===9){
  // Drone hangar with two served launch cradles.
  window(17,14,110,34);
  for(const x of [17,80]){
   p('#4b344c',x,14,46,48);p('#22213a',x+3,17,40,37);
   for(let n=0;n<3;n++)b('#46536d',x+5,30+6*n,36,2);
   o('#25465a',x+23,48,17,4);b(lit,x+9,47,28);
   for(let n=0;n<6;n++)b(n%2?'#ffe08a':'#754637',x+9+n*5,56,5,3);
   b(lit,x+7,20,32);
  }
  lamp(72,7);
 }else if(i===10){
  // A three-cabinet arcade, each marquee in its own phosphor colour.
  for(const [j,neon] of ['#fc779d','#58ecff','#f0ba51'].entries()){
   const x=14+39*j;
   p('#343055',x,14,34,51);p(ink,x+3,22,28,23);
   b('#201d41',x+5,24,24,19);b(neon,x+4,17,26,3);
   for(let n=0;n<22;n++)b('#a47ab5',x+6+rand(20),25+rand(15));
   p('#6a4771',x+1,46,32,7);b(neon,x+6,50,21);
   b('#ffe7c4',x+8,45,1,5);b('#ff5960',x+7,44,3,3);
   for(const k of [17,21,25])b(cream,x+k,48,3);
   b(ink,x+12,55,10,6);b(neon,x+16,57,2,3);glow(x+17,20,18,neon+'3c');
  }
 }else{
  // Tidal aquarium with corals, bubbles and tiny schools.
  p('#48858a',13,12,118,42);b('#244d72',16,15,112,36);
  b('#479aac',16,15,112,4);b('#a4ffe4',16,15,112);
  for(let k=0;k<110;k++){
   const x=k+17;b('#bb875e',x,48+rand(2),1,3);b('#ffdc80',x,48+rand(2));
   if(!(k%14))for(let j=0;j<13;j++){
    b(k%28?'#c65574':'#3aae8c',x+sin(j*.6),47-j,2,1);
    if(!(j%4))b(k%28?'#fab682':'#78db8a',x-1,47-j,4);
   }
  }
  p('#6b4d55',11,52,122,12);b('#e29355',14,54,116,2);
  for(let k=0;k<7;k++)b('#402946',21+k*15,58,12,2);
 }
 // Sightlines and ornaments local to each ship, always behind the crew.
 if(faction===0){
  // Industrial Union struts, crimson pennants and a window facing the station.
  for(const x of [5,126]){
   b(ink,x,6,13,15);b('#9e3549',x+1,7,11,14);
   b('#ffcc75',x+2,18,9);b('#f2955b',x+3,10,7,2);
   b(cream,x+6,8,1,7);
  }
  if(i===1){
   for(let z=0;z<50;z++){
    const v=round(28+.1*z);
    b('#7ca3d6',48+z,v,1,2);b('#dddaf4',48+z,v);
   }
   for(const x of [54,65,78,89]){p('#477fb8',x,25,8,10);b('#a5dbff',x+1,27,6)}
   o('#e49072',117,24,6,6);b('#facc91',114,21,7,2);
  }
 }else if(faction===1){
  // Fluted pillars, a gilt cornice and twin suns over the imperial capital.
  for(const x of [1,134]){
   p('#995042',x,12,9,49);b('#ffce74',x+2,14,2,44);b('#e1994e',x+5,14,1,43);
   for(const y of [8,13,57])p('#ffc762',x-2,y,13,4);
  }
  for(let x=22;x<134;x+=16)b('#dc9a45',x,7,5,2);
  if(i===1){
   for(const [x,y,r] of [[83,25,9],[103,19,5]]){o('#ff924b',x,y,r,r);o('#ffe49d',x,y-1,r-1,r-1)}
   for(let j=0;j<29;j++){
    const y=30+rand(13);b('#733648',13+j*4,y,4,41-y);b(brass,14+j*4,y-3,1,6);
   }
  }
 }else if(faction===2){
  // Vines wrap the hull. Forest ridges line the view from Riptide.
  for(const x of [6,137]){
   for(let y=8;y<38;y+=4){
    const xx=x+round(2*sin(y));
    b('#195849',xx,y,2,6);o(y%8?'#69a65c':'#388253',xx+(y%8?-2:2),y,3,2);b('#bae681',xx,y,2);
   }
  }
  if(i===1){
   o('#a8ffda',109,24,7,7);o('#366172',112,22,6,6);
   for(let j=0;j<57;j++){
    const h=round(11+sin(j*.25)*4+rand(6));
    b('#25706c',13+j*2,46-h,2,h);b('#358c74',13+j*2,46-h,2,rand(5)+1);
   }
  }
 }else if(faction===3){
  // Rope lashings, navigation wheels and a convoy on the sunset sea.
  for(const x of [9,134]){
   o(ink,x,15,8,8);o('#c16737',x,15,7,7);o('#592a3a',x,15,5,5);
   for(let d=-6;d<=6;d++){
    b(peach,x+d,15);b(peach,x,15+d);b(brass,x+d,15+round(d*.8));b(brass,x+d,15-round(d*.8));
   }
   o(cream,x,15,2,2);
  }
  if(i===1){
   o('#f78e40',66,31,12,12);o('#ffc551',66,31,10,10);o('#ffeda1',66,31,8,8);
   for(let y=34;y<43;y++)b(y%2?'#ffaf57':'#d96e4b',14,y,114);
   for(const x of [36,92,113]){
    b(ink,x-4,34,12,2);b(ink,x,20,1,15);
    for(let n=0;n<11;n++)b('#e7ac88',x+1,n+22,round(n*.6)+1);
   }
  }
 }else if(faction===4){
  // Living lavender blooms on Ember's hull and an aurora above Juda.
  for(const x of [7,136]){
   for(let n=0;n<8;n++){
    const dx=x+round(6*cos(n*.8)),dy=round(17+6*sin(n*.8));
    o(n%2?'#af478d':'#ee7a97',dx,dy,3,4);b('#ffc484',dx,dy,1,2);
   }
   o('#5e3768',x,17,5,5);o('#9cffee',x,17,3,3);glow(x,17,14,'#ff91d960');
  }
  if(i===1){
   for(let n=0;n<114;n++){
    const yy=23+round(3*sin(n*.11)+3*cos(n*.08));
    b('#64fee877',14+n,yy-5,1,7);b('#7effe7',14+n,yy);
    b('#f1aeff',14+n,yy+2);
   }
   o('#ff9bbf',82,29,6,6);o('#e5c9ff',101,21,4,4);
  }
 }else{
  for(const x of [6,137])for(let y=11;y<45;y+=9){
   b('#439fcf',x-2,y,4,5);b('#a1ffe7',x-1,y+1,2,2);
  }
  if(i===1){
   for(const x of [24,40,51,94,115]){const y=rand(14)+23;b('#1f2442',x,y,6,45-y);b('#87f2ff',x+1,y+2,1,8)}
   for(const r of [19,15,11,6])o('#b9f9ff',72,30,r,round(r*.28));
   o('#a7e9ff',72,30,9,9);o('#f7fff3',72,30,7,7);glow(72,30,23,'#9af9ff8a');
  }
 }
 if(i===1||i===8){
  p(woodTone,55,0,34,12);b(lit,57,8,30);
  p(ink,62,0,20,19);emblem(c,faction,72,9,16);
 }
 b('#5426394d',0,62,W,6);
 if(night)b('#21185466',0,0,W,H);
 glow(72,42,75,night?'#ff995030':'#ffb54725');
}
function details(c,i,t,lit){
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
  case 6:
   for(let k=0;k<9;k++){
    const u=(t*8+7*k)%11;b('#ffe5cb7d',60+4*(k%4)+sin(t*3+k),28-u,2);
   }break;
  case 7:for(const x of [14,96])b(lit,x+4,14,round(12+10*sin(t*2)),2);break;
  case 8:
   for(let k=0;k<15;k++){
    b('#76fde3',72+k*cos(t*2),28+.8*k*sin(t*2));
    if(k%4===0&&sin(t*3+k)>0)b('#ff6e5b',74+cos(k)*9,28+sin(k)*8,2,2);
   }break;
  case 9:
   for(const x of [40,103]){
    const y=35+round(sin(t*3+x)*3);
    b('#6077b6',x-10,y,21,3);b('#acbabc',x-6,y-2,13,7);
    b('#1a3248',x-4,y,10,3);b('#59ffe0',x+sin(t*3)*4,y+1,3);
    for(const z of [x-10,x+10]){
     b('#93bedb',z,y-4,2,5);b(cream,z-3,y-5,8,1);b('#80f7ea',z,y+4,1,2+floor(t*16)%3);
    }
   }break;
  case 10:
   for(const x of [31,70,109]){
    const u=x+round(sin(t*3+x)*7);
    for(let j=0;j<3;j++)b('#ff6068',x+sin(t*2+x)*2+j*6-7,26,4,2);
    b('#9cfffd',u-2,39,5,2);b(cream,u,37,1,3);b('#ffdc68',u,37-(t*18)%9);
   }break;
  case 11:
   for(let n=0;n<10;n++){
    const x=round(73+44*sin(t*.52+n*3)),y=round(30+n%4*3+sin(t*2.3+n)*5),f=cos(t*.52+n*3)>0?1:-1;
    b(n%2?'#ff9374':'#ffd789',x-3,y-1,7,3);b('#ffc96c',x-f*4,y-2,2,5);b(ink,x+f*2,y);
    b('#b6f8ed',22+n*11,44-(t*8+n*1.7)%25);
   }break;
  case 5:for(let j=0;j<3;j++)b('#eaffc0',26+j*37,20+floor(t*6+j*3)%5*3,2);
 }
}


// Each fleet has its own arrangement. The middle window is always visible.
// Positions are logical pixels, independent of display zoom and sprite skin.
const plans=[
 [0,6,1,8,5, 3,2,7, 9,10,11, 4],
 [3,0,1,11,4, 6,7,2, 8,10,5, 9],
 [2,6,1,0,5, 3,11,4, 10,9,7, 8],
 [6,0,1,5,8, 10,4,2, 7,3,9, 11],
 [11,2,1,3,8, 6,0,10, 9,7,5, 4],
 [9,8,1,2,11, 10,5,4, 0,3,6, 7]
];
function layout(faction,w,h){
 const wide=w>=340,v=plans[faction],stations=[];
 const span=wide?132:min(126,w-120),count=wide?2:1,unit=(w-span)/2/count;
 const wall=wide?v.slice(0,5):[v[0],1,v[4]];
 let at=0;
 for(const [j,id] of wall.entries()){
  const width=id===1?span:unit;
  // Stand on the aisle, leaving the side displays and doors unobstructed.
  const tx=w/2+(j-count)*(w/2-64)/count;
  stations[id]={x:at,y:0,w:width,h:H,tx,ty:85,wall:true};
  at+=width;
 }
 for(const side of [-1,1]){
  const left=side<0,ids=left?v.slice(5,8):v.slice(8,11);
  if(!wide)ids.unshift(left?v[1]:v[3]);
  const height=floor((h-85)/ids.length);
  ids.forEach((id,i)=>{
   const top=74+i*height,base=top+height-4;
   stations[id]={x:left?5:w-53,y:top,w:48,h:height-5,tx:left?68:w-68,ty:base+(ids.length-i-1)*6,side};
  });
 }
 // Keep the visitor and working crew clear of the Alliance pet.
 const aisle=faction===4&&w>=288?45:0;
 stations[v[11]]={x:w/2-34,y:h-40,w:68,h:32,tx:w/2+aisle,ty:h-48};
 // Two spots on the rug let heroes stop to read or listen to the music.
 for(const sign of [-1,1]){
  const off=faction===4&&!wide?(w===240?26:46):(w/2-95)*.62;
  const ty=faction===4&&w===240?h-66:round((h+44)/2);
  stations.push({tx:w/2+sign*off,ty,floor:true});
 }
 return stations;
}
function floorboards(c,w,h,index,night){
 const {lit,wood,mat,trim,accent}=ships[index],{box:b,panel:p,glow}=tools(c);
 const cx=w/2,y1=84,y2=h-20;
 b(ink,0,0,w,h);
 // A continuous parquet floor connects all workstations.
 c.save();c.beginPath();c.rect(0,64,w,h-64);c.clip();
 for(let row=0;row*9<h-64;row++){
  const y=64+row*9;
  for(let j=-1;j<w/36;j++){
   const x=j*36+row%2*18;
   b(trim,x,y,35,8);
   b(['#3a212540','#2c1a3666','#1f133358','#4d253258'][(j+row*7+4)%4],x,y,35,8);
   b('#ffbc7a66',x+1,y,33);b('#6c3840',x+3,y+4);
   b('#ffe69f28',x+(row*7+j*13)%15,y+3,15);
  }
 }
 b('#251c3288',0,65,w,8);
 for(const x of [0,w-54]){
  b('#23172f99',x,63,54,h-72);
  b(wood,x+1,65,52,h-72);
  for(let y=66;y<h-8;y+=22){
   b(trim,x+2,y,50);b('#ffefac36',x+3,y+1,48);
  }
 }
 // Handwoven rug with the fleet crest worked into its centre.
 const a=w>300?80:66,r=w-2*a;
 for(let y=y1+3;y<y2;y+=4){b('#e8ad6b',a-3,y,5,2);b('#e8ad6b',w-a-2,y,5,2)}
 p(mat,a,y1,r,y2-y1,wood);
 for(const y of [y1+3,y2-4]){
  b(lit,a+3,y,r-6);b(wood,a+6,y+(y>y1+4?-3:3),r-12);
  for(let x=a+8;x<w-a-5;x+=8)b(brass,x,y+(y>y1+4?-3:3),3);
 }
 for(const x of [a+3,w-a-4]){
  b(lit,x,y1+3,1,y2-y1-6);
  for(let y=y1+10;y<y2-5;y+=8)b(brass,x+(x>cx?-3:3),y,1,3);
 }
 const cy=round((y1+h-40)/2),crest=min(39,r*.38);
 c.save();c.globalAlpha=.37;
 for(let i=-crest;i<=crest;i++){
  const j=round((crest-abs(i))*.68);
  for(const z of [-1,1])b(lit,cx+i,cy+z*j,1,2);
 }
 emblem(c,index,cx,cy,round(crest*.98));c.restore();
 // Curved hull rim with amber running lights.
 for(const x of [0,w-4])b(trim,x,62,4,h-62);
 b(ink,0,h-9,w,9);b(trim,0,h-9,w,2);
 for(let x=4;x<w;x+=19){
  b(wood,x,h-6,14,3);b(x%3?accent:lit,x+2,h-5,8);
 }
 if(night)b('#21185466',0,0,w,h);
 for(const x of [w*.17,cx,w*.83])glow(x,75,70,night?'#ff923730':'#ffbf5c42');
 c.restore();
}
// Crop prop artwork at native resolution, retaining the central controls.
function station(c,mark,i,paint){
 const {x,y,w,h,wall}=mark;
 const focus=[72,72,72,48,72,72,67,72,72,40,70,72][i];
 const width=i===1||i===11?W:wall?max(w,86):i===9?65:min(107,w*1.6);
 const left=max(0,min(W-width,round(focus-width/2)));
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 c.translate(x,y);c.scale(w/width,h/H);c.translate(-left,0);
 paint();c.restore();
}
const btn=(id,title)=>'<button type="button" data-hangar="'+id+'">'+title+'</button>';
function crewList(m){
 // Visiting a cabin is a preview only. Training, recruitment and expedition
 // squads use the manifest. X's outpost opens on purchase or during all access.
 const fleet=m.routes.map((r,index)=>({
  index,name:r.shortName||r.name,ship:r.ship,ids:r.members.slice()
 }));
 if(m.unlocked('x'))fleet.push({index:5,name:'X',ship:pick('白洞前哨','Outpost X'),ids:['x']});
 return fleet;
}
// 小鲨猫 lives on the Alliance rug. Its save is separate from credits and recruits.
const fur={
 '#':'#0b0b1d','+':'#141426',d:'#212239',m:'#343649',l:'#4b5169',b:'#7484a6',
 w:'#aff2fb',f:'#fffbed',r:'#a21e44',R:'#fa4144',p:'#ff9472',h:'#ff71ad',
 o:'#d67932',y:'#ffbf42',Y:'#fff486',a:'#2e94ab',A:'#46e5c9'
};
const fin=[
 '       ####','     ##bw+#','   ##bllm+#','  #bllmmmd#',' #bllmmmd+#',
 '#bllmmmdd+#','#lmmmddd+#','mmmmmdd+#','mmmddd+#','mdd++##'
],tail=[
 '          ###','        ##bl#','       #blld#','      #bllmd#','     #bllmd+#',
 '    #bllmmd#','   #blmmmd+#','  #blmmmd+#','  #lmmmd++#','##lmmmdd+#',
 'mllmmmdd+#','mmmmmmdd+#','ddmmmmdd++#','ddddmmmddd+#','++dddmmmmmd#',
 '##++dddmmd+#','  ##++ddd+#','    ######'
],head=[
 '                #########',
 '            ####bwwbbbbbl##',
 '         ###bblllllllllllm##',
 '        #bbllmmmmmmmmmmmmmlm#',
 '      ##bllmmmmmmmmmmmmmmmmld#',
 '    ##bllmmmmmmmmmmmmmmmmmmml#',
 '   #bllmmmmmmmmmmmmmmmmmmmmmmd#',
 '  #blmmmmmmmmmmmmmmmmmmmmmmmmd#',
 ' #blmmmmmmmmmmmmmmmmmmmmmmmmmd#',
 ' #lmmmmmmmmmmmmmmmmmm+mm+mmmmd#',
 '#blmmmmmmmmmmmmmmmmmm+mm+m+mm+#',
 '#lm+mmmmmmmmmmmmmmmmm+mm+m+md+#',
 '#mm+mmmmmmmmmmmmmmmm+mm+mm+md#',
 '#dmmmmmmmmmmmmmmmmmmmmmm+mmd+#',
 ' #dmmmmmmmmmmmmmmmmmmmmmmmdd#',
 '  #ddmmmmmmmmmmmmmmmmmmmddd#',
 '   #+dddmmmmmmmmmmmmmddddd#',
 '    ##+dddddddddddddddd++#',
 '      ##+++ddddddddd+++##',
 '        ###+++++++++###',
 '           #########'
],collar=[
 '             ##','            #pR#','            #RR#','           #pRr#',
 '           #RR#','          #pRr#','         #pRR#','        #pRR#',
 '      ##pRR#','   ###pRRr#','###ppRRr##','#rRRrr##','######',
 ' #+o+#',' #Yyy#',' #yyo#','  ###'
],paw=[' #mmmd#','#llmmd+#','#mmmd++#','#mdmd++#',' #+#+##','  ###'],
heart=[' ## ## ','#hh#hh#','#hfhhh#','#hhhhh#',' #hhh#','  #h#','   #'],
fish=['     A','## ##wwA#','#A#Awwwwa#',' #aAfff#f#','#A#aAAAf#','## ##aa#','     #'];
function pixels(c){
 return (rows,x,y)=>{
  for(const [j,row] of rows.entries()){
   for(let i=0,k;i<row.length;i=k){
    for(k=i+1;k<row.length&&row[k]===row[i];k++);
    if(row[i]===' ')continue;
    c.fillStyle=fur[row[i]];c.fillRect(x+i,y+j,k-i,1);
   }
  }
 };
}
function sharkFace(c,x,y,happy,blink){
 const sprite=pixels(c),{oval:o,box:b}=tools(c);
 sprite(fin,x+25,y-1);sprite(head,x,y);
 if(happy||blink){
  sprite(['   ####','  #++++#',' #+    +#'],x+9,y+10);
  if(happy)sprite(['hh h'],x+12,y+13);
 }else{
  o(fur['#'],x+14,y+10,6,6);o(fur.Y,x+14,y+10,5,5);
  o('#050412',x+14,y+10,4,4);
  b(fur.f,x+12,y+7,2,2);b(fur.w,x+16,y+12);
 }
}
class SharkCat{
 constructor(m){
  this.m=m;this.start=-10;
  let save;
  try{save=JSON.parse(m.get('sharkCat','{}'))}catch{}
  const valid=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  this.bond=valid(save?.bond);this.fed=min(Date.now(),valid(save?.fed));
 }
 care(kind,t){
  this.mode=kind;this.start=t;this.bond++;
  if(kind==='feed')this.fed=Date.now();
  this.m.put('sharkCat',JSON.stringify({bond:this.bond,fed:this.fed}));
 }
 mood(t){
  if(t-this.start<2)return this.mode==='feed'?pick('咔嚓！小鱼干真香','Crunch! Delicious!'):pick('呼噜噜……再摸摸','Purr… more, please!');
  return Date.now()-this.fed<3600000?pick('吃饱啦，摇着尾巴','Full and happy'):pick('想吃一条小鱼干','Craving a fish');
 }
 draw(c,t,selected){
  const {oval:o,box:b}=tools(c),sprite=pixels(c),x=this.x-26,y=this.y-33;
  const age=t-this.start,stroke=age<1.8&&this.mode==='pet',eat=age<1.8&&this.mode==='feed';
  const chew=eat&&age>.52,joy=stroke||chew,pulse=sin(t*(joy?13:3));
  const dx=stroke?round(pulse*2):eat?-2:0,dy=chew?round(2+pulse*1.5):eat?2:round(pulse);
  o('#180d2e77',x+27,y+33,27,4);
  if(selected){
   o('#d881ad',x+26,y+33,24,3);
   b('#ffcfb1',x+14,y+35,6);b('#ffcfb1',x+32,y+35,6);
  }
  o('#321d3a',x+26,y+32,20,2);
  // Two rows of paws. The front paw bats at the fish before the first bite.
  sprite(tail,x+39+round(pulse*2),y+11+round(cos(t*(joy?13:3))*2));
  sprite(paw,x+17,y+26);sprite(paw,x+29,y+26);
  o(fur['#'],x+32,y+20,12,11);o(fur.d,x+32,y+20,11,10);
  o(fur.l,x+33,y+18,10,8);o(fur.m,x+32,y+20,10,9);
  o(fur.d,x+35,y+25,6,5);o(fur.m,x+36,y+24,5,4);
  sprite(paw,x+22-(eat&&!chew?3:0),y+28-(eat&&!chew?2:0));sprite(paw,x+34,y+27);
  sprite(collar,x+18+dx,y+11+dy);
  sharkFace(c,x+dx,y+2+dy,joy,t%4.2>4.03);
  if(eat&&!chew){
   sprite(fish,x-13+round(age*32),y+22-round(sin(age*PI/.52)*7));
  }else if(chew){
   for(let i=0;i<4;i++){
    const p=(age*2+i*.25)%1;
    b(i%2?fur.Y:fur.w,x+4-i,y+18+p*10,2);
   }
  }
  if(joy){
   for(let i=0;i<3;i++){
    const p=(age*.9+i/3)%1;
    if(p<.72)sprite(heart,x+3+i*12+round(sin(8*p)*2),y-2-round(p*14));
   }
  }else if(t%7>5.5&&!eat){
   sprite([' #### ','#YffY#',' ##fY#','  #Y#','  ##','','  Y#'],x-4,y+round(sin(t*5)));
  }
 }
}
window.Cabin=class Cabin{
 constructor(hangar){
  const m=hangar.m;
  this.hangar=hangar;this.root=hangar.root;this.m=m;this.night=!!hangar.night;
  this.time=0;this.reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  this.fleet=crewList(m);this.bays=new Map();
  this.cat=new SharkCat(m);
  const current=this.fleet.find(s=>s.ids.includes(hangar.id))||this.fleet[0];
  const fleet=this.fleet.map(({index:i,name,ship,ids})=>{
   const title=name+' · '+ship+' · '+pick('已招募 ','Recruited ')+ids.filter(id=>m.unlocked(id)).length+'/'+ids.length;
   return '<button type="button" data-cabin="ship" data-index="'+i+'" aria-label="'+title+'" title="'+title+'">'+
    '<canvas width="64" height="64"></canvas></button>';
  }).join('');
  this.root.innerHTML='<section class="cb-deck"><header>'+btn('exit',icon('back')+pick('主菜单','Home'))+
   '<div class="cb-label"><strong></strong><span></span></div>'+
   '<div>'+btn('light','')+btn('store',pick('商城','Shop'))+'</div></header>'+
   '<div class="cb-world"><div class="cb-rail" role="group" aria-label="'+pick('切换阵营飞船','Switch ships')+'">'+fleet+'</div>'+
   '<div class="cb-stage"><canvas role="img" aria-label="'+pick('点选英雄，再点舱内设施','Select a hero, then tap a station')+'"></canvas></div>'+
   '<div class="cb-rail cb-faces" role="group" aria-label="'+pick('查看英雄','View heroes')+'"></div></div>'+
   '<div class="cb-strip"><div class="cb-pass">'+btn('prev','◀')+'<div aria-live="polite"><strong></strong><small></small></div>'+btn('next','▶')+'</div>'+
   '<div class="cb-help"></div>'+
   '<div class="cb-actions cb-care" hidden><button type="button" data-care="feed">'+pick('喂小鱼干','Feed fish')+'</button>'+
   '<button type="button" data-care="pet">'+pick('摸摸','Pet')+'</button></div>'+
   '<div class="cb-actions">'+btn('wave',pick('打招呼','Wave'))+btn('files',pick('档案与换装','Outfits & files'))+'</div></div></section>';
  this.stage=this.root.querySelector('.cb-stage');
  this.canvas=this.stage.firstChild;
  this.shell=this.root.querySelector('.cb-deck');
  for(const b of this.shell.querySelectorAll('[data-cabin=ship]')){
   const i=+b.dataset.index,c=b.querySelector('canvas').getContext('2d');
   if(i===5)emblem(c,i,32,32,54);
   else{
    if(!ships[i].stamp){
     const stamp=ships[i].stamp=document.createElement('canvas');
     stamp.width=stamp.height=64;
     Factions.draw(stamp.getContext('2d'),i);
    }
    c.drawImage(ships[i].stamp,0,0);
   }
   b.onclick=()=>{sound.unlock();sound.play('select');this.board(i)};
  }
  this.canvas.onclick=e=>this.click(e);
  for(const b of this.shell.querySelectorAll('[data-care]'))b.onclick=()=>this.care(b.dataset.care);
  this.visit();
  this.lightLabel();
  this.board(current.index,hangar.id);
 }
 // Only one visitor is in transit. X never enters a ship's crew, team or card pool.
 visit(){
  const ports=this.fleet.filter(s=>s.index!==5&&s.index!==this.port);
  this.port=ports[floor(Math.random()*ports.length)].index;
  this.stay=32+Math.random()*24;
  for(const b of this.shell.querySelectorAll('[data-cabin=ship]')){
   const here=+b.dataset.index===this.port;
   b.classList.toggle('cb-guest',here);
   b.setAttribute('aria-label',b.title+(here?pick(' · 访客 X',' · Visiting X'):''));
  }
  this.visitor();
 }
 visitor(){
  this.guest=null;
  if(this.port!==this.faction)return;
  const empty=plans[this.faction].filter(n=>!this.people.some(a=>a.n===n));
  const n=empty[floor(Math.random()*empty.length)];
  this.guest={h:this.m.hero('x'),n,seed:2,until:this.time+7,variant:2};
  if(this.marks)this.place(this.guest);
 }
 get actors(){return this.guest?this.people.concat(this.guest):this.people}
 place(a){
  const p=this.marks[a.n];
  a.path=[];a.x=p.tx;a.y=p.ty;a.look=p.side||(p.tx<this.canvas.width/2?1:-1);a.pose=this.pose(a);
 }
 board(index,member){
  const ship=this.fleet[index];
  if(!ship?.ids.length||index===this.faction)return;
  this.faction=this.hangar.index=index;this.beacon=null;
  const skin=ships[index];
  for(const key of ['lit','wood','trim','accent','mat'])this.shell.style.setProperty('--cb-'+key,skin[key]);
  for(const b of this.shell.querySelectorAll('[data-cabin=ship]'))b.setAttribute('aria-pressed',String(+b.dataset.index===index));
  if(!this.bays.has(index)){
   const people=ship.ids.map((id,j)=>{
    const n=[1,plans[index][6],13,plans[index][0],plans[index][11]][j];
    return {h:this.m.hero(id),n,variant:(j+index)%4,look:1,until:this.time+4+j*1.7,seed:j*2.78};
   });
   this.bays.set(index,{people,active:people.find(a=>this.m.unlocked(a.h.id))||people[0]});
  }
  if(this.bay)this.bay.time=this.time;
  this.bay=this.bays.get(index);this.time=this.bay.time||0;
  this.people=this.bay.people;
  this.marks=null;this.visitor();
  this.faces();
  this.choose(this.people.find(a=>a.h.id===member)||this.bay.active);
  this.shell.querySelector('.cb-label strong').textContent=ship.ship;
  const recruited=document.createElement('span');
  recruited.textContent=pick('已招募 ','Recruited ');
  const count=this.people.filter(a=>this.m.unlocked(a.h.id)).length;
  this.shell.querySelector('.cb-label > span').replaceChildren(ship.name+' · ',recruited,count+'/'+this.people.length);
  this.resize();this.render();
  if(!this.reduced&&this.stage.animate)this.stage.animate([{translate:'0 5px'},{translate:'0 0'}],{duration:170,easing:'steps(5)'});
 }
 faces(){
  const list=this.shell.querySelector('.cb-faces');
  list.replaceChildren();
  for(const a of this.people){
   const b=document.createElement('button'),locked=!this.m.unlocked(a.h.id);
   b.type='button';b.dataset.cabin='hero';b.dataset.id=a.h.id;
   b.title=a.h.name+(locked?pick(' · 预览',' · Preview'):'');b.setAttribute('aria-label',b.title);
   b.innerHTML='<canvas width="22" height="22"></canvas>'+(locked?icon('lock'):'');
   const c=b.firstChild.getContext('2d');c.translate(11,34);
   c.fillStyle=ships[this.faction].lit+'22';c.fillRect(-11,-34,22,22);
   CabinCrew.draw(c,a.h.id,'idle',0,this.m.skin(a.h.id));
   b.onclick=()=>{sound.unlock();sound.play('select');this.choose(a);this.hello(a);this.render()};
   list.append(b);
  }
  if(this.faction===4){
   const b=document.createElement('button');
   b.type='button';b.dataset.cabin='cat';
   b.title=pick('小鲨猫 · 喂食和摸摸','Sharkitty · Feed and pet');b.setAttribute('aria-label',b.title);
   b.innerHTML='<canvas width="35" height="35"></canvas>';
   sharkFace(b.firstChild.getContext('2d'),1,7,false,false);
   b.onclick=()=>{sound.unlock();sound.play('select');this.watch(!this.caring);this.render()};
   list.append(b);
  }
 }
 watch(on){
  this.caring=on;this.label='';
  this.shell.querySelector('.cb-actions:not(.cb-care)').hidden=on;
  this.shell.querySelector('.cb-care').hidden=!on;
  this.shell.querySelector('.cb-help').textContent=this.faction!==4?
   pick('点选英雄，再点设施安排活动','Tap a hero, then a station'):on?
   pick('点小鲨猫摸摸，点英雄返回','Tap to pet · Pick a hero to return'):
   pick('点小鲨猫喂食或摸摸','Tap Sharkitty to feed or pet');
  this.shell.querySelector('[data-cabin=cat]')?.setAttribute('aria-pressed',String(on));
  for(const b of this.shell.querySelectorAll('[data-cabin=hero]'))b.setAttribute('aria-pressed',String(!on&&b.dataset.id===this.active.h.id));
 }
 care(kind){
  if(!this.caring)return;
  sound.unlock();sound.play(kind==='feed'?'beacon':'select');
  this.cat.care(kind,this.time);
  if(this.reduced){
   this.cat.start-=.8;
   clearTimeout(this.cat.timer);
   this.cat.timer=setTimeout(()=>{this.cat.start=-10;if(this.canvas.isConnected)this.render()},1500);
  }
  this.render();
 }
 choose(a){
  this.active=this.bay.active=a;
  this.hangar.id=a.h.id;
  this.watch(false);
  this.shell.querySelector('[data-hangar=files]').textContent=this.m.unlocked(a.h.id)?pick('档案与换装','Outfits & files'):pick('档案与招募','Files & recruit');
 }
 lightLabel(){
  const b=this.root.querySelector('[data-hangar=light]');
  b.textContent=this.night?pick('开灯','Lights on'):pick('夜灯','Dim');
  b.setAttribute('aria-pressed',String(this.night));
 }
 key(code){
  if(this.guest&&code==='KeyX'){
   this.hello(this.guest);this.render();return true;
  }
  if(this.caring&&['KeyJ','KeyK'].includes(code)){
   this.care(code==='KeyJ'?'pet':'feed');return true;
  }
  const prev=['KeyQ','KeyW','ArrowUp'].includes(code);
  if(!prev&&!['KeyE','KeyS','ArrowDown'].includes(code))return false;
  const n=this.fleet.length;
  this.board((this.faction+(prev?-1:1)+n)%n);
  sound.unlock();sound.play('select');return true;
 }
 pose(a){return rooms[a.n][1][a.variant]}
 resize(){
  const el=this.stage,w=el.clientWidth,h=el.clientHeight,ratio=w/max(1,h);
  const [width,height]=ratio<.97?[240,276]:ratio<1.55?[288,234]:[384,202];
  if(!this.marks||width!==this.canvas.width){
   this.canvas.width=width;this.canvas.height=height;this.beacon=null;
   this.marks=layout(this.faction,width,height);
   for(const a of this.actors)this.place(a);
   if(this.faction===4&&this.cat){
    this.cat.x=width/2;this.cat.y=round((height+44)/2)+13;
   }
   this.backdrop();
  }
  const scale=min(w/width,h/height);
  this.canvas.style.width=floor(scale*width)+'px';
  this.canvas.style.height=floor(scale*height)+'px';
  this.width=w;this.height=h;
 }
 backdrop(){
  const bg=this.bg=document.createElement('canvas');bg.width=this.canvas.width;bg.height=this.canvas.height;
  const c=bg.getContext('2d');c.imageSmoothingEnabled=false;
  floorboards(c,bg.width,bg.height,this.faction,this.night);
  const {box:b,panel:p}=tools(c),skin=ships[this.faction];
  this.marks.forEach((m,i)=>{
   if(m.floor)return;
   if(!m.wall){
    b('#190b2477',m.x-1,m.y+3,m.w+2,m.h+1);
    p(skin.trim,m.x-1,m.y-1,m.w+2,m.h+3);
   }
   station(c,m,i,()=>room(c,i,this.night,this.faction));
  });
 }
 action(op){
  const a=this.active,list=this.people;
  if(op==='light'){this.night=!this.night;this.lightLabel();this.backdrop()}
  else if(op==='next'||op==='prev'){
   this.choose(list[(list.indexOf(a)+list.length+(op==='next'?1:-1))%list.length]);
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
  const nearest=this.actors.filter(a=>abs(x-a.x)<14&&abs(y-a.y+16)<21)
   .sort((a,b)=>Math.hypot(x-a.x,y-a.y+16)-Math.hypot(x-b.x,y-b.y+16))[0];
  sound.unlock();sound.play('select');
  if(this.faction===4&&abs(x-this.cat.x)<30&&abs(y-this.cat.y+16)<19){
   if(this.caring)return this.care('pet');
   this.watch(true);
  }else if(nearest&&nearest===this.guest){
   this.hello(nearest);
  }else if(nearest){this.choose(nearest);this.hello(nearest)}
  else{
   if(this.caring)this.watch(false);
   let dist=Infinity,dest;
   this.marks.forEach((m,i)=>{
    const d=m.floor?Math.hypot(x-m.tx,y-m.ty)*.7:Math.hypot(max(m.x-x,0,x-m.x-m.w),max(m.y-y,0,y-m.y-m.h));
    if(d<dist){dist=d;dest=i}
   });
   this.send(dest);
  }
  this.render();
 }
 send(n){
  const a=this.active;
  if(!this.marks[n])return;
  if(n!==a.n){
   const other=this.actors.find(b=>b.n===n);
   if(other)this.move(other,a.n);
  }
  this.move(a,n);a.until=this.time+14;
  const {tx:x,ty:y}=this.marks[n];
  if(!this.reduced)this.beacon={x,y,end:this.time+1};
 }
 move(a,n){
  a.n=n;a.wave=0;a.until=this.time+9+Math.random()*6;a.pose='walk';
  a.variant=(a.variant+1)%4;
  const p=this.marks[n],cx=this.canvas.width/2,aisle=this.canvas.height-48;
  a.path=[];
  if(this.reduced){
   a.x=p.tx;a.y=p.ty;a.pose=this.pose(a);a.look=p.side||(p.tx<cx?1:-1);
  }else if((a.x-cx)*(p.tx-cx)<=0||abs(p.tx-cx)<44||abs(a.x-cx)<44){
   // Walk around the foreground console, never over it.
   if(a.y>aisle)a.path.push({tx:a.x,ty:aisle});
   if(p.ty>aisle)a.path.push({tx:p.tx,ty:aisle});
  }
 }
 step(a,dt){
  const stop=a.path[0]||this.marks[a.n],cx=this.canvas.width/2;
  const dx=stop.tx-a.x,dy=stop.ty-a.y,d=Math.hypot(dx,dy);
  if(d>.01){
   const speed=min(1,dt*61/d);
   a.x+=dx*speed;a.y+=dy*speed;
   if(abs(dx)>1)a.look=dx>0?1:-1;
   a.pose='walk';
  }else if(a.path.length){
   a.path.shift();
  }else if(a.until<this.time){
   const occupants=this.actors;
   const vacant=this.marks.map((_,i)=>i).filter(n=>!occupants.some(b=>b.n===n));
   this.move(a,vacant[floor(Math.random()*vacant.length)]);
  }else{
   a.look=stop.side||(a.x<cx?1:-1);
   a.pose=this.pose(a);
   if(a.pose==='pour'&&a.until-this.time<2.3)a.pose='drink';
  }
 }
 render(){
  const c=this.canvas.getContext('2d'),t=this.time,{box:b,oval:o}=tools(c);
  // Never carry a fading waypoint's alpha into the next backdrop or crew.
  c.globalAlpha=1;c.imageSmoothingEnabled=false;c.drawImage(this.bg,0,0);
  const lit=ships[this.faction].lit;
  this.marks.forEach((m,i)=>{if(!m.floor)station(c,m,i,()=>details(c,i,t,lit))});
  const cat=this.faction===4&&this.cat;
  if(cat)cat.draw(c,t,this.caring);
  for(const a of [...this.actors].sort((a,b)=>a.y-b.y)){
   const x=round(a.x),y=round(a.y),pose=a.wave>t?'wave':a.pose;
   o('#28182f77',x,y,12,3);
   c.save();c.translate(x,y);c.scale(a.look,1);
   CabinCrew.draw(c,a.h.id,pose,t+a.seed,this.m.skin(a.h.id));
   c.restore();
   if(a===this.guest){
    // Cyan X pin distinguishes the visitor even before unlocking his outpost.
    if(a.wave>t)pixels(c)(heart,x-3,y-48+round(sin(t*7)*2));
    else{
     b('#101633',x-4,y-46,9,9);
     for(let j=-2;j<=2;j++){
      b('#9effff',x+j,y-42+j);b('#9effff',x+j,y-42-j);
     }
    }
   }
   if(a===this.active&&!this.caring){
    const v=y-45+round(sin(t*3));
    for(let j=0;j<3;j++){b(ink,x-5+j,v+j*2,11-j*2,3);b('#ffe776',x-4+j,v+j*2,9-j*2,2)}
    this.pass(a.h.name+(this.m.unlocked(a.h.id)?'':pick(' · 预览',' · Preview')),
     pick(...rooms[a.n][0])+' · '+pick(...reports[pose]));
   }
  }
  if(cat&&this.caring)this.pass(pick('小鲨猫','Sharkitty')+' ♥ '+cat.bond,cat.mood(t));
  if(this.beacon?.end>t){
   const {x,y,end}=this.beacon;
   c.save();c.globalAlpha=end-t;
   o('#fff09e',x,y,10+floor(9*(1-end+t)),3);
   c.restore();
  }
 }
 pass(name,caption){
  if(this.label===caption+name)return;
  this.root.querySelector('.cb-pass strong').textContent=name;
  this.root.querySelector('.cb-pass small').textContent=caption;
  this.label=caption+name;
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
  this.stay-=dt;
  if(this.stay<=0)this.visit();
  for(const a of this.actors)this.step(a,dt);
  this.render();
 }
};
})();
