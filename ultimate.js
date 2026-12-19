// The cinematic pauses only the duel clock. Intro, cut-in, and stage use 60 Hz.
(() => {
'use strict';
const atlas=new Image();
atlas.src='overdrive.webp';
const lines={
 pan:'方舟就在我身后！', zoe:'就连光也别想逃。', river:'这球，我踢回去！',
 sample:'上城，照亮这个坐标。', jessie:'每扇门，都是靶心。', lee:'这拳，替拉丁镇！',
 nikolaos:'伤员交给我，趴下！', scarlett7:'群星，该转向了。', x:'你已经输过一次了。'
};
const duration=86, cue=13;
const clamp=n=>Math.min(1,Math.max(0,n));
const ease=t=>1-(1-clamp(t))**3;
function draw(c,{h,p,t},still){
 const accent=h.color,line=lines[h.id];
 const tick=still?35:t;
 const open=still?1:Math.min(ease(t/9),ease((duration-t)/9));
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
 if(atlas.naturalWidth){
   const w=atlas.naturalWidth/3,H=atlas.naturalHeight/3;
   const x=h.i%3*w,y=Math.floor(h.i/3)*H;
   const size=still?307:305+Math.floor(tick/5);
   c.drawImage(atlas,x+3,y+3,w-6,H-6,7-drift,Math.round(179-size*.493),size,size);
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
 if(t>=cue&&t<duration-5){
   const n=still?line.length:Math.min(line.length,1+Math.floor((t-cue)/4));
   c.textBaseline='middle';c.textAlign='left';
   const x=center-9*line.length;
   lettering(line.slice(0,n),x,p?238:227,18,'#fff',3);
   if(n<line.length)rect(x+c.measureText(line.slice(0,n)).width+3,p?230:219,5,16,accent);
 }
 c.restore();
}
window.SuperArts={duration,cue,lines,draw};
})();
