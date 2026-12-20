// Arcade bumpers sit inside the two edge rails. Their light strips show repair
// time. The collision rules live in Duel, independent of rendering and motion settings.
(()=>{
'use strict';
const data=[
 ['船坞电池','Dock cell','必杀 +12','Meter +12','#ffe48b','#ec6841','#6d3d45'],
 ['深海气阀','Tide valve','高弹浮空','High bounce','#9afff2','#20cacf','#145878'],
 ['熔炉','Foundry','灼烧 +4','Heat +4','#ffde75','#ff644c','#853543'],
 ['星门线圈','Gate coil','远距弹射','Launch','#dcfaff','#54b8f5','#393f92'],
 ['回溯仪','Time relay','技能冷却 −2 秒','Skill CD −2s','#a5ffc2','#43ce9c','#21556e'],
 ['引力锚','Mass anchor','延长硬直','Long stagger','#ffdfd6','#e887c7','#522d77'],
 ['实验台','Lab bench','武器就绪','Weapon ready','#f7f3c8','#57d9ff','#345177']
];
const ink='#100f26';
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function drawUnit(c,stage,w,t){
 const [,,,,shine,lit,metal]=data[stage],power=w.cd===0,glow=power?lit:'#555269';
 const b=(x,y,a,h,p)=>{c.fillStyle=p;c.fillRect(x,y,a,h)};
 c.save();c.translate(w.dir===1?640:0,303);c.scale(-w.dir,1);
 b(0,-87,12,88,ink);b(0,-84,9,81,metal);b(0,-82,2,78,'#8881a1');
 for(let i=0;i<6;i++){
  const y=-12-i*12;
  b(1,y,9,10,ink);
  b(2,y+1,7,7,w.cd<=300-i*60?glow:'#35334b');
  if(!w.cd)b(3,y+1,5,2,shine);
 }
 for(const y of [-92,-10]){
  b(0,y,19,10,ink);b(0,y+2,17,5,metal);b(1,y+1,15,2,'#938aa6');b(10,y+4,4,2,glow);
 }
 // Silhouette and internal mechanism vary by venue.
 if(power){
  b(11,-75,10,58,ink);b(10,-69,13,44,metal);b(12,-62,11,29,ink);
  for(let j=0;j<2;j++) {
   let y=-79+j*51;
   b(9,y,12,12,ink);b(10,y+2,10,8,metal);
   b(10,y+3,9,2,glow);b(10,y+8,8,1,'#9694ab');
  }
  if(stage===0||stage===2){
   for(let i=0;i<5;i++){const y=-60+i*6;
    b(12,y,11,4,'#46203c');b(13,y,8,2,glow);
    if((i+Math.floor(t/6))%5===0)b(14,y,5,2,shine);
   }
   if(stage===2)for(let i=0;i<5;i++){
    const h=Math.floor((t+13*i)%36/2);
    b(11+i*3,-72-h,2,4,i%2?lit:shine);
   }
  }else if(stage===1||stage===6){
   b(13,-61,9,28,lit);b(16,-61,6,28,metal);
   for(let j=0;j<4;j++)b(16+j%3,-35-((7*j+Math.floor(t/3))%25),2,2,shine);
   if(stage===6){b(12,-49,11,4,shine);b(16,-53,3,12,shine)}
  }else{
   for(let j=-13;j<=13;j++){
    const v=Math.floor((14-Math.abs(j))*.55);
    b(18-v,-47+j,2*v+1,1,lit);
    if(v>2)b(20-v,-47+j,2*v-3,1,ink);
   }
   const k=Math.round(2*Math.sin(t/15));
   b(16,-50+k,5,7,lit);b(17,-49+k,3,4,shine);
   if(stage===5)b(11,-48+k,16,2,shine);
  }
 }else {
  for(let i=0;i<6;i++){
   b(9,-14-12*i,4+i%3,5,ink);
   b(10,-14-12*i,3+i%3,1,metal);
  }
  b(11,-4,18,5,ink);b(17,-6,7,3,metal);
 }
 c.restore();
}
function drawImpact(c,v,t){
 const k=t-v.start;
 if(k<0||k>=42)return;
 const [,,,,hot,lit,metal]=data[v.stage],tech=v.type!=='wallCrash';
 const dir=v.type==='vault'?v.face:-v.face;
 c.save();c.translate(dir===1?8:632,Math.round(v.y));c.scale(dir,1);
 const b=(x,y,a,h,p)=>{c.fillStyle=p;c.fillRect(Math.round(x),Math.round(y),a,h)};
 const n=still?0:k;
 if(k<13){
   for(let j=-2;j<=2;j++)b(1+n*2,j*(5+n*2),Math.max(2,40-3*k)-Math.abs(j)*2,2,tech?'#83ffe1':hot);
 }
 if(!still)for(let i=0;i<(tech?12:33);i++){
   const u=2+(i*3.73)%6,v0=-7+(i*7.27)%12,age=n*(.73+i%5*.07);
   const x=u*age*.72,fall=age*v0+.16*age*age;
   const y=fall+v.y<307?fall:307-v.y-Math.abs(fall%14)*Math.max(0,1-age/28);
   const r=Math.max(1,Math.floor((i%5+2)*(1-k/48)));
   c.globalAlpha=Math.min(1,(42-k)/13);
   if(!tech&&i%2){b(x-1,y-1,r+2,r+2,ink);b(x,y,r,r,metal);b(x,y,r,1,lit)}
   else b(x,y,r+1,2,tech?'#acfff0':i%3?hot:lit);
 }
 c.restore();
}
window.Bumpers={data,draw(c,d,t,impacts){
 if(!d.walls)return;
 for(const w of d.walls)drawUnit(c,d.stage,w,still?0:t);
 for(const v of impacts)drawImpact(c,v,t);
}};
})();
