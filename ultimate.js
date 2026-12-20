// The cinematic pauses only the duel clock. Intro, cut-in, and stage use 60 Hz.
(() => {
'use strict';
const atlas=new Image();
atlas.src='overdrive.webp';
const pistol=new Image();
pistol.src='sample-pistol.webp';
const shears=new Image();
shears.src='yang.webp';
const recruits=new Image();
recruits.src='recruits-super.webp';
const lines={
 pan:'惊了。', zoe:'就连光也别想逃。', river:'册那娘个文笔！',
 sample:'列欧尼...我会把你当拖把在地上拖一圈！', lee:'你该健身了，弱鸡。',
 scarlett7:'群星，该转向了。', x:'你已经输过一次了。',
 yang:'月亮落下之前，剪断一切。',
 leo:'谈判结束。全队，开火！', tony:'三，二，一。起搏！',
 seer:'你心里的火，借我一用！', leoni:'看清楚，最后一刀。',
 lily:'听，涨潮了！', james:'让白洞也听见这一拳！'
};
for(const h of window.endlessCast)lines[h.id]??=h.line;
const duration=86, cue=13;
const lengthFor=h=>Math.max(duration,40+4*lines[h.id].length);
const clamp=n=>Math.min(1,Math.max(0,n));
const ease=t=>1-(1-clamp(t))**3;
function draw(c,{h,p,t},still){
 const accent=h.color,line=lines[h.id];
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
 const sheet=h.recruitTile!=null?recruits:h.id==='yang'?shears:h.id==='sample'&&pistol.naturalWidth?pistol:atlas;
 if(sheet.naturalWidth){
   let w=sheet.naturalWidth,H=sheet.naturalHeight,x=0,y=0;
   if(sheet===atlas){w/=3;H/=3;x=h.i%3*w;y=Math.floor(h.i/3)*H}
   if(sheet===recruits){w/=3;H/=2;x=h.recruitTile%3*w;y=Math.floor(h.recruitTile/3)*H}
   if(sheet===pistol){w/=2;x=w}
   const size=still?307:305+Math.floor(tick/5);
   c.drawImage(sheet,x+3,y+3,w-6,H-6,7-drift,Math.round(179-size*.493),size,size);
 }
 const fade=c.createLinearGradient(0,0,84,0);
 fade.addColorStop(0,'#030218');fade.addColorStop(1,'#08052300');
 rect(0,75,84,212,fade);
 for(let k=0;k<5;k++)rect((k*71+tick*6)%410-91,89+k*43,78,1,accent+'44');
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
 lettering(h.name,0,-51,17,accent,3);
 const scale=still?1:1+.13*(1-ease((tick-6)/12));
 c.save();c.scale(scale,scale);
 const size=h.ult.length>5?38:45;
 lettering(h.ult,2,4,size,accent,6);
 lettering(h.ult,0,-1,size,'#fffcef',2);c.restore();
 rect(-121,32,242,1,accent);
 c.restore();
 if(t>=cue&&t<lengthFor(h)-5){
   const n=still?line.length:Math.min(line.length,1+Math.floor((t-cue)/4));
   c.textBaseline='middle';c.textAlign='left';
   const rows=line.length>14?[line.slice(0,10),line.slice(10)]:[line];
   let printed=0;
   for(let i=0;i<rows.length;i++){
     const str=rows[i],shown=str.slice(0,Math.max(0,n-printed));
     const y=(p?239:230)+(rows.length>1?i*20-4:0);
     const x=center-9*str.length;
     lettering(shown,x,y,18,'#fff',3);
     if(n>=printed&&n<printed+str.length)rect(x+c.measureText(shown).width+3,y-8,5,16,accent);
     printed+=str.length;
   }
 }
 c.restore();
}
window.SuperArts={duration,lengthFor,cue,lines,draw};
})();
