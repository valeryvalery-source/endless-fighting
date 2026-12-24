// The cinematic pauses only the duel clock. Intro, cut-in, and stage use 60 Hz.
(() => {
'use strict';
const atlas=new Image();
atlas.src='portraits.webp';
const portraits={fei:new Image(),zenith:new Image(),steve:new Image()};
portraits.fei.src='fei.webp?v=deck2';
portraits.zenith.src='zenith.webp?v=leather1';
// The roster, Mugen HUD and cut-in use the same 48-pixel arcade portrait.
// Select from fixed cap, skin, silver, cyan and orange colour ramps so
// enlarging the tile preserves solid clusters instead of a smooth gradient.
portraits.steve.onload=function(){
 const tile=document.createElement('canvas');
 tile.width=tile.height=48;
 const ctx=tile.getContext('2d');
 ctx.imageSmoothingEnabled=true;
 ctx.imageSmoothingQuality='high';
 ctx.drawImage(this,0,0,tile.width,tile.height);
 const data=ctx.getImageData(0,0,tile.width,tile.height),rgba=data.data;
 const colors=('0b081a 17142e 2c294a 4b486e 746f99 a5a5ce dbddff fff8eb '+
  '38152c 733039 9f463d b95444 dc7450 f79761 ffb77e ffd4a2 fff0d3 '+
  '0b4b69 0baab9 15f0ed afffff ff811e ffcd51').split(' ').map(hex=>
    [0,2,4].map(n=>parseInt(hex.slice(n,n+2),16)));
 for(let i=0;i<rgba.length;i+=4){
   if(rgba[i+3]<128){rgba[i+3]=0;continue}
   let best=Infinity,tone;
   for(const rgb of colors){
     const d=(rgb[0]-rgba[i])**2+1.35*(rgb[1]-rgba[i+1])**2+(rgb[2]-rgba[i+2])**2;
     if(d<best){best=d;tone=rgb}
   }
   rgba.set(tone,i);rgba[i+3]=255;
 }
 ctx.putImageData(data,0,0);
 portraits.steve=window.SteveFace=tile;
 document.documentElement.style.setProperty('--steve-portrait','url("'+tile.toDataURL()+'")');
};
portraits.steve.src='steve.webp?v=ucl1';
// One pixel tile supplies the menu, both HUDs and the super close-up.
if(window.drawJiahuiPortrait){
 const tile=document.createElement('canvas');
 tile.width=tile.height=96;
 window.drawJiahuiPortrait(tile.getContext('2d'),0,0,96,96);
 portraits.jiahui=tile;
 document.documentElement.style.setProperty('--jiahui-portrait','url("'+tile.toDataURL()+'")');
}
const lines={
 fei:'飞吧！飞吧！飞吧',zenith:'消失吧！雪花！',
 leo:'谈判结束。全队，开火！', tony:'把水槽的电压调到最高。',
 seer:'你心里的火，借我一用！', james:'愿阳光普照汝。'
};
for(const h of window.endlessCast)lines[h.id]??=h.line;
const english={
 fei:'Fly! Fly! Fly!',zenith:"Vanish, snowflake!",
 leo:'Talks are over. Open fire!',tony:'Max out the tank voltage.',
 seer:'Lend me the fire in your heart!'
};
for(const h of window.endlessCastEN)english[h.id]??=h.line;
const duration=86, cue=13;
// Keep the counter window identical in either language.
const lengthFor=h=>Math.max(duration,40+4*lines[h.id].length);
const clamp=n=>Math.min(1,Math.max(0,n));
const ease=t=>1-(1-clamp(t))**3;
function draw(c,{h,p,t},still){
 const en=window.I18n.en,accent=h.color,line=h.escort?h.line:(en?english:lines)[h.id];
 const tick=still?35:t;
 const open=still?1:Math.min(ease(t/9),ease((lengthFor(h)-t)/9));
 const half=Math.ceil(105*open), drift=Math.round(55*(1-ease(tick/16))-tick*.075);
 const rect=(x,y,w,height,color)=>{
   c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,height);
 };
 function shape(fill,...xy){
   c.beginPath();for(let n=0;n<xy.length;n+=2)c.lineTo(xy[n],xy[n+1]);
   c.closePath();
   if(fill){c.fillStyle=fill;c.fill()}else c.clip();
 }
 function lettering(text,x,y,size,fill,edge=0){
   c.font='bold '+size+'px Pixel, "Microsoft YaHei", sans-serif';
   if(edge){c.lineWidth=edge;c.strokeStyle='#08051e';c.strokeText(text,x,y,293)}
   c.fillStyle=fill;c.fillText(text,x,y,293);
 }
 c.save();c.imageSmoothingEnabled=false;
 rect(0,0,640,360,'rgba(3,2,20,'+(.73*open)+')');
 c.save();
 if(p){c.translate(640,0);c.scale(-1,1)}
 // Sheared borders, speed streaks and a sliced portrait, always facing inwards.
 c.transform(1,-.035,0,1,0,11);
 for(const dir of [-1,1]){
   rect(0,179+dir*(half+6),640,2,accent);
   rect(0,177+dir*half,640,6,'#fcfcff');
   for(let k=0;k<8;k++)rect((k*13+tick*3)%680,178+dir*(half+10),9,3,accent);
 }
 c.beginPath();c.rect(0,180-half,640,2*half);c.clip();
 rect(0,75,640,210,'#0b071f');
 const tint=c.createLinearGradient(255,0,650,0);
 tint.addColorStop(0,accent+'66');tint.addColorStop(.39,accent+'0a');tint.addColorStop(1,accent+'37');
 rect(0,75,640,210,tint);
 for(let k=0;k<60;k++){
   const x=(k*109+tick*(4+k%17))%955-260;
   rect(x,75+(k*59)%210,17+(k*29)%246,1+k%3,k%7?accent+'24':accent+'72');
 }
 for(let i=0;i<7;i++){
   const x=616+i*10;
   shape(accent+'37',x,75,x+6,75,x-72,285,x-78,285);
 }
 c.save();
 shape(null,0,75,350,75,278,285,0,285);
 // Two ranks of five silver hilts frame Yang without crossing her face.
 if(h.id==='yang'&&window.RapierFX){
   for(const side of [-1,1])for(let n=0;n<5;n++){
     const u=ease((tick-3-n*2)/11);
     const angle=-Math.PI/2+side*(.28+n*.147);
     const x=148+side*(63+n*15), y=202+n*13+55*(1-u);
     c.globalAlpha=u*.92;
     RapierFX.sword(c,x,y,angle,1.7-n*.08);
   }
   c.globalAlpha=1;
 }
 if(h.escort){
   c.drawImage(h.portrait,15-drift,45,270,270);
 }else if(portraits[h.id]){
   const art=portraits[h.id],sailor=h.id==='fei';
   const slide=ease((tick-2)/16),pulse=Math.max(0,1-((tick+1)%14)/7);
   // Backlight the navigator with his sun crest. Zenith's two iron
   // staves snap into a cross behind the mask, clear of both eyes.
   c.save();c.translate(156,174);
   if(sailor){
     c.rotate(tick*.014);
     for(let j=0;j<16;j++){
       const length=(j%2?155:207)+pulse*24;
       shape('#d17129',68,-25,length,0,68,25);
       shape('#ffe689',87,-14,length-7,0,87,6);
       c.rotate(Math.PI/8);
     }
     c.fillStyle='#fff7c8';c.beginPath();c.arc(0,0,93,0,Math.PI*2);c.fill();
   }else if(h.id==='jiahui'){
     // Gun sights close on the disc as her portrait slides into focus.
     for(let i=0;i<72;i++){
       const a=i*Math.PI/36+tick*.025,r=131+50*(1-slide);
       const n=i%6===0?9:4;
       rect(Math.round(r*Math.cos(a))-n/2,Math.round(r*Math.sin(a))-2,n,4,n===9?'#ffeb98':accent);
     }
   }else if(h.id==='steve'){
     // Counter-rotating neon rings, framed by the same glasses as
     // his full-screen pour. Keep the centre clear of effects.
     for(const side of [-1,1]){
       c.save();c.rotate(.47*side);
       for(let i=0;i<92;i++){
         const a=(i+tick*.6*side)*Math.PI/46;
         rect(178*Math.cos(a),69*Math.sin(a),i%3?4:7,4,i%3?'#409dbc':accent);
       }
       c.restore();
     }
   }else{
     for(const side of [-1,1]){
       c.save();c.rotate(side*(.46+1.78*(1-slide)+.001*tick));
       rect(-220,-15,440,30,'#771826');
       rect(-220,-11,440,22,'#ff405a');
       rect(-220,-7,440,11,'#30112e');
       rect(-220,-7,440,3,'#fff1d0');
       for(let i=0;i<6;i++)rect(149+8*i,-9,4,17,'#ffca68');
       c.restore();
     }
   }
   c.restore();
   // Keep the peak of Steve's cap inside the cut-in as he moves in.
   if(art.naturalWidth||art.width){
     const steve=h.id==='steve';
     const size=(steve?209:246)+(still?5:Math.floor(tick/6));
     c.save();c.translate(158-drift,steve?78:177);
     if(!steve&&h.id!=='jiahui')c.scale(-1,1);
     c.drawImage(art,-Math.floor(size/2),steve?0:-Math.floor(size*.53),size,size);
     c.restore();
   }
 }else if(atlas.naturalWidth){
   const w=atlas.naturalWidth/4,H=atlas.naturalHeight/4,x=h.i%4*w,y=Math.floor(h.i/4)*H;
   const size=still?307:305+Math.floor(tick/5);
   c.drawImage(atlas,x+3,y+3,w-6,H-6,7-drift,Math.round(179-size*.493),size,size);
 }
 const fade=c.createLinearGradient(0,0,84,0);
 fade.addColorStop(0,'#030218');fade.addColorStop(1,'#08052300');
 rect(0,75,84,212,fade);
 for(let k=0;k<5;k++)rect((k*71+tick*6)%410-91,89+k*43,78,1,accent+'44');
 if(h.id==='steve'){
   c.save();c.translate(156,257);c.scale(2,2);
   for(let i=0;i<5;i++)drawCocktail(c,(i-2)*24,3*Math.sin(i+tick*.09),i*3%8,ease((tick-6-4*i)/12));
   c.restore();
 }
 if(h.id==='yang'&&window.RapierFX){
   const slide=ease((tick-4)/15);
   const x=209+96*(1-slide),y=258+18*(1-slide);
   RapierFX.sword(c,x,y,-1.115,2.65);
   for(const offset of [0,21,43]){
     const u=((tick+offset)%63)/63;
     const px=x+Math.cos(1.115)*u*152,py=y-Math.sin(1.115)*u*152;
     const r=2+Math.round(4*Math.sin(Math.PI*u));
     rect(px-r,py,2*r+1,1,'#e4faff');rect(px,py-r,1,2*r+1,'#ffffff');
     rect(px-1,py-1,3,3,'#fff8fc');
   }
 }
 if(h.id==='leoni') {
   // A shoal breaking the surface foreshadows the giant fish.
   shape('#09396cd9',0,250,58,268,145,262,211,274,299,232,299,285,0,285);
   for(let i=0;i<3;i++){
     const x=((tick*4+337-49*i)%360)-44;
     const y=263+i*6-12*Math.sin(x*.028);
     c.save();c.translate(Math.round(x),Math.round(y));
     c.rotate(-.32*Math.cos(x*.028));c.scale(1-i*.22,1-i*.22);
     shape(accent,-20,-8,-8,-3,1,-8,16,-6,23,0,15,6,1,7,-8,3,-20,8,-16,0);
     shape('#a0ffff',-9,0,7,-5,18,-4,22,0,12,-1,6,2);
     shape('#2272bc',-8,1,1,3,15,2,8,6,3,6,-3,10,-2,5);
     rect(14,-3,3,3,'#091437');
     rect(-32,0,10,1,'#c9ffff');rect(-26,-5,4,2,'#5cccf9');
     c.restore();
   }
   for(let k=0;k<19;k++) {
     const x=(17*k+tick*2)%302;
     rect(x,278+4*Math.sin(x*.051),6+k%11,1+k%2,k%3?'#30bce0':'#a5fffd');
   }
 }
 if(!still&&t<13)rect(0,75,360,210,'rgba(255,248,255,'+clamp((13-t)/14)+')');
 c.restore();
 shape(accent,345,75,354,75,282,285,273,285);
 shape('#ffffff',345,75,348,75,276,285,273,285);
 shape(accent,360,75,363,75,291,285,288,285);
 c.restore();
 // The text has an independent transform so that side 2 is never mirrored.
 c.save();
 c.beginPath();c.rect(0,192-half,640,Math.max(0,2*half-24));c.clip();
 const center=(p?161:479)+(p?-1:1)*drift;
 c.translate(center,180);c.transform(1,-.035,-.13,1,0,0);
 c.textAlign='center';c.textBaseline='middle';
 for(let j=0;j<3;j++){
   rect(-120+j*7,-57,4,12,accent);rect(103+j*7,-57,4,12,accent);
 }
 lettering(h.name,0,-51,en&&h.name.length>14?14:17,accent,3);
 const scale=still?1:1+.13*(1-ease((tick-6)/12));
 c.save();c.scale(scale,scale);
 const size=en?Math.min(41,Math.floor(445/h.ult.length)):h.ult.length>5?38:45;
 lettering(h.ult,2,4,size,accent,6);
 lettering(h.ult,0,-1,size,'#fffcef',2);c.restore();
 rect(-121,32,242,1,accent);
 c.restore();
 if(t>=cue&&t<lengthFor(h)-5){
   const pace=en?Math.min(3,(lengthFor(h)-cue-21)/line.length):4;
   const n=still?line.length:Math.min(line.length,1+Math.floor((t-cue)/pace));
   c.textBaseline='middle';c.textAlign='left';
   const rows=[line],fontSize=en?15:18;
   if(en&&line.length>24){
     const spaces=[...line.matchAll(/ /g)].map(m=>m.index);
     const middle=spaces.sort((a,b)=>Math.abs(a-line.length/2)-Math.abs(b-line.length/2))[0];
     if(middle)rows.splice(0,1,line.slice(0,middle+1),line.slice(middle+1));
   }else if(!en&&line.length>14)rows.splice(0,1,line.slice(0,10),line.slice(10));
   c.font='bold '+fontSize+'px Pixel, "Microsoft YaHei", sans-serif';
   let printed=0;
   for(let i=0;i<rows.length;i++){
     const str=rows[i],shown=str.slice(0,Math.max(0,n-printed));
     const y=(p?239:230)+(rows.length>1?i*20-4:0);
     const x=center-Math.min(293,c.measureText(str.trimEnd()).width)/2;
     lettering(shown,x,y,fontSize,'#fff',3);
     if(n>=printed&&n<printed+str.length)rect(x+c.measureText(shown).width+3,y-8,5,16,accent);
     printed+=str.length;
   }
 }
 c.restore();
}
window.SuperArts={duration,lengthFor,cue,get lines(){return window.I18n.en?english:lines},draw};
})();
