// Original bitmap lettering and icons. All coordinates are in logical pixels.
(() => {
'use strict';
const paths = {
 ship:'M7 0h2v2h1v2h1v3h1v1h1v1h2v5h-2v-1h-3v-2H6v2H3v1H1V9h2V8h1V7h1V4h1V2h1zM7 5v3h2V5zM7 12h2v4H7z',
 target:'M7 0h2v2h3v1h1v1h1v3h2v2h-2v3h-1v1h-1v1H9v2H7v-2H4v-1H3v-1H2V9H0V7h2V4h1V3h1V2h3zM5 4v1H4v6h1v1h6v-1h1V5h-1V4zM7 6h2v1h1v2H9v1H7V9H6V7h1z',
 flag:'M2 1h2v1h5v1h6v8H9v-1H4v5H2zM4 4v4h5v1h4V5H9V4z',
 duel:'M0 0h3v1h1v1h1v1h1v1h1v1h1v1H7v1H6v1H5V7H4V6H3V5H2V4H1V3H0zm16 0v3h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1h1v1H7v1H6v-1H5v1H4v1H3v1H0v-3h1v-1h1v-1h1v-1H2V9h1V8h1v1h1V8h1V7h1V6h1V5h1V4h1V3h1V2h1V1h1V0zM10 10h1V9h1V8h1v1h1v1h-1v1h1v1h1v1h1v3h-3v-1h-1v-1h-1v-1h-1v1H9v-1H8v-1h1v-1h1z',
 next:'M2 3h3v2h2v2h2v2H7v2H5v2H2v-2h2V9h2V7H4V5H2zM8 3h3v2h2v2h2v2h-2v2h-2v2H8v-2h2V9h2V7h-2V5H8z',
 sound:'M1 6h3V5h1V4h1V3h1V2h2v12H7v-1H6v-1H5v-1H4v-1H1zM10 5h1v1h1v4h-1v1h-1zM12 2h1v1h1v2h1v6h-1v2h-1v1h-1v-2h1V4h-1z',
 mute:'M1 6h3V5h1V4h1V3h1V2h2v12H7v-1H6v-1H5v-1H4v-1H1zM10 5h2v1h2V5h2v2h-1v2h1v2h-2v-1h-2v1h-2V9h1V7h-1z',
 full:'M1 1h6v2H3v4H1zm8 0h6v6h-2V3H9zM1 9h2v4h4v2H1zm12 0h2v6H9v-2h4z',
 exit:'M5 1h2v6H1V5h4zm4 0h2v4h4v2H9zM1 9h6v6H5v-4H1zm8 0h6v2h-4v4H9z',
 pad:'M3 3h10v1h1v2h1v3h1v4h-1v1h-3v-1h-1v-1h-1v-1H6v1H5v1H4v1H1v-1H0V9h1V6h1V4h1zM4 5v2H2v1h2v2h1V8h2V7H5V5zM9 8v2h2V8zm2-3v2h2V5z',
 book:'M0 2h6v1h4V2h6v11h-6v1H6v-1H0zm2 2v7h4v1h1V5H6V4zm8 0v1H9v7h1v-1h4V4z',
 back:'M5 2h3v2H6v2H4v1h11v2H4v1h2v2h2v2H5v-2H3v-2H1V9H0V7h1V6h2V4h2z',
 pause:'M3 2h4v12H3zm6 0h4v12H9z',
 lock:'M2 7h2V3h1V2h1V1h4v1h1v1h1v4h2v8H2zM6 7h4V4H9V3H7v1H6zm1 2v3h2V9z',
 tick:'M1 8h2v1h1v1h2V9h1V8h1V7h1V6h1V5h1V4h1V3h3v3h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H5v-1H4v-1H3v-1H2v-1H1z'
};
window.icon = key => '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path fill-rule="evenodd" d="'+paths[key]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));

const letters={
 E:(x,y)=>y<6||y>=20||x<7||(y>=10&&y<15&&x<18),
 N:(x,y)=>x<6||x>=15||Math.abs(x-3-Math.floor(y*.58))<=3,
 D:(x,y)=>x<7||((x<21-Math.max(0,4-Math.min(y,25-y)))&&(x>=14||y<6||y>=20)),
 L:(x,y)=>x<7||y>=20,
 S:(x,y)=> y<6 ? x>=Math.max(0,4-y) : y<10 ? x<7 :
   y<16 ? x>=Math.max(0,14-y)&&x<21-Math.max(0,14-y) :
   y<20 ? x>=14 : x<21-Math.max(0,y-21)
};
const c=document.getElementById('title').getContext('2d');
let pts=[];
[...'ENDLESS'].forEach((ch,i)=>{
 for(let y=0;y<26;y++)for(let x=0;x<21;x++){
   if(letters[ch](x,y))pts.push([14+i*24+x+Math.floor((25-y)*.28),y+5,y]);
 }
});
function stamp(dy,r,fill){
 for(let [x,y,h] of pts){
   c.fillStyle=typeof fill==='string'?fill:fill(h);
   c.fillRect(x-r,y-r+dy,2*r+1,2*r+1);
 }
}
stamp(5,3,'#100728');stamp(0,3,'#100728');stamp(4,1,'#781348');
stamp(2,1,'#e43138');stamp(0,1,'#5b122c');
stamp(0,0,y=>['#ffffff','#fffde5','#fffacf','#fff7af','#ffec80','#ffdf57','#ffcd35','#ffb61f','#ffa51a','#ff9018','#ff7618','#ff5c1f','#ff4120'][Math.floor(y/2)]);
const grid=new Set(pts.map(([x,y])=>y*202+x));
for(let [x,y,h] of pts) {
 if(!grid.has(y*202+x-1)||!grid.has((y-1)*202+x))c.fillStyle=h<17?'#fffef3':'#ffe061';
 else if(!grid.has(y*202+x+1)||!grid.has((y+1)*202+x))c.fillStyle=h<10?'#ff9a2d':'#ffae23';
 else continue;
 c.fillRect(x,y,1,1);
}
for(const [x,y] of [[38,5],[113,25],[173,6]]){
 c.fillStyle='#fff';c.fillRect(x-4,y,9,1);c.fillRect(x,y-4,1,9);c.fillRect(x-1,y-1,3,3);
}
const sky=document.getElementById('sky'), ctx=sky.getContext('2d');
let sparks=Array.from({length:92},(_,i)=>[Math.random(),Math.random(),.1+Math.random()*.25,i%3]);
let prev=0;
function tick(t){
 requestAnimationFrame(tick);
 if(t-prev<32||document.getElementById('game').dataset.page!=='home')return;
 prev=t;
 let w=Math.ceil(innerWidth/2),h=Math.ceil(innerHeight/2);
 if(sky.width!==w||sky.height!==h){sky.width=w;sky.height=h}
 ctx.clearRect(0,0,w,h);
 for(let [u,v,s,b] of sparks){
  const x=~~((u*w+t*s*.07)%w),y=~~((v*h+h-(t*s*.085)%h)%h);
  ctx.globalAlpha=.5+.43*Math.sin(t*.003+u*236);
  ctx.fillStyle=y<h*.45?'#d0fdff':['#ff8149','#ffda74','#ff70ab'][b];
  ctx.fillRect(x,y,1+b,1);if(b===2)ctx.fillRect(x+2,y-1,2,1);
 }
 const m=t%6900;
 if(m<980){
  let x=w*.79-m*.23, y=m*.105;
  for(let i=0;i<27;i++){
   ctx.globalAlpha=(1-i/28)*Math.sin(m*Math.PI/980);
   ctx.fillStyle=i>2?'#49dfff':'#ffffff';ctx.fillRect(~~x+i*2,~~y-i,3,i>2?1:2);
  }
 }
}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(tick);
})();
