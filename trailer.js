// Title reel. All cuts are in 60 Hz ticks. Native 640 x 360 stage coordinates
// let the same camera cover the combat rigs, ship models and portrait sheets.
(() => {
'use strict';
const {round,floor,min,max,cos,sin,PI}=Math;
const cuts=[
 [0,'title'],[225,'rivals'],[309,'duel'],[549,'pull'],[627,'gravity'],
 [867,'launch'],[975,'flight'],[1215,'tank'],[1311,'crew'],[1455,'buddha'],
 [1671,'rage'],[1743,'blade'],[1953,'strike'],[2013,'finish'],[2253,'title']
];
const duration=2400;
const sat=v=>max(0,min(1,v));
const ease=v=>1-(1-sat(v))**3;
const load=src=>{const img=new Image();img.src=src;return img};
const plates=load('portraits.webp'),close=load('overdrive.webp'),squad=load('recruits-super.webp');
const ships=load('voyage/ships.png?v=2');
const cyan='#61f9ff',rose='#ff64e3',gold='#ffd672';
function rect(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function polygon(c,col,...p){
 c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.closePath();c.fill();
}
function flare(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
 rect(c,g,x-r,y-r,2*r,2*r);
}
function star(c,x,y,s,col){
 rect(c,col,x-s*1.6,y,s*3.2+1,1);rect(c,col,x,y-s,1,s*2+1);
 if(s>=3)rect(c,'#fff',x-1,y-1,3,3);
}
function dust(c,t,spread=1){
 for(let i=0;i<83;i++){
  const x=(37*i*i+17*i+t*(i%2?-1:1)*(.21+i%7*.17)*spread+99999)%680-20;
  const y=359-(i*71+t*(.3+(i%9)*.036))%360;
  const col=i%4===0?'#fff8cc':x<320?'#58dfff':'#ff8bd5';
  c.globalAlpha=.58+.32*sin(i+t*.065);
  if(i%12===0)star(c,x,y,2+sin(i+t*.11)*2,col);
  else rect(c,col,x,y,1+i%2,1+i%3);
 }
 c.globalAlpha=1;
}
function tile(c,img,i,x,y,size,mirror=false){
 if(!img.naturalWidth)return;
 const columns=img===plates?4:3,w=img.naturalWidth/columns;
 c.save();c.translate(round(x),round(y));if(mirror)c.scale(-1,1);
 c.drawImage(img,i%columns*w+1,floor(i/columns)*w+1,w-2,w-2,-round(size/2),-round(size/2),round(size),round(size));
 c.restore();
}
function streaks(c,t,col,n=37){
 c.fillStyle=col;
 for(let i=0;i<n;i++){
  const dir=i%2?-1:1,v=9+i%11;
  const k=(t*v+23*i*i)%730;
  c.fillRect(dir>0?k-100:640-k,i*97%360,dir*(24+i%8*9),1+i%2);
 }
}
function seam(c,x,col,d=82){
 polygon(c,'#090824',x+d-7,0,x+d+6,0,x-d+7,360,x-d-6,360);
 polygon(c,col,x+d-2,0,x+d+2,0,x-d+1,360,x-d-1,360);
 polygon(c,'#fff',x+d-1,0,x+d+1,0,x-d+1,360,x-d,360);
}
function vignette(c,bottom=88){
 const g=c.createLinearGradient(0,360-bottom,0,360);
 g.addColorStop(0,'#09052100');g.addColorStop(.6,'#08051d95');g.addColorStop(1,'#040218ed');
 rect(c,g,0,360-bottom,640,bottom);
}
function poster(c,t,sky){
 c.drawImage(sky,0,0,640,360);
 rect(c,'#11063555',0,0,640,360);
 flare(c,132,148,220,'#0079ffbc');flare(c,527,160,225,'#c127db99');
 const drift=sin(t*.029),a=1-ease(t/31);
 const s=346+18*a+3*drift;
 // Keep the two silhouettes facing in. The centre remains a window onto the white hole.
 tile(c,plates,0,108-19*a+4*drift,173,s);
 tile(c,plates,1,527+19*a-4*drift,177,s,true);
 const fall=c.createLinearGradient(0,174,0,347);
 fall.addColorStop(0,'#0b062400');fall.addColorStop(.68,'#13062aee');fall.addColorStop(1,'#09051e');
 rect(c,fall,0,174,640,186);
 dust(c,t);
 const burst=sin(t*.065)*.1+.82;
 c.globalAlpha=burst;
 flare(c,310,208,94,'#ffd15b8a');star(c,310,209,8,'#fff7c9');
 for(let i=0;i<2;i++){
  const dir=i?1:-1,col=i?rose:cyan;
  for(let j=0;j<6;j++){
   const x=320+dir*(131+(j*83+t*(.38+j*.08))%255);
   const y=241+j*6+.12*(320-x);
   rect(c,col,x,y,dir*(48+j*3),j%3?1:3);
  }
 }
 c.globalAlpha=1;
}
function rivals(c,id,t){
 const [a,b,col]=id==='rivals'?[0,5,cyan]:id==='pull'?[1,4,rose]:id==='rage'?[8,7,'#ff5052']:[2,0,gold];
 const split=round(300+32*ease(t/35)+6*sin(t*.058)),w=432+20*ease(t/48);
 const speed=1-ease(t/10);
 for(let i=0;i<2;i++){
  const dir=i?-1:1;
  c.save();c.beginPath();c.moveTo(split+82,-4);c.lineTo(split-82,364);
  c.lineTo(i?644:-4,364);c.lineTo(i?644:-4,-4);c.closePath();c.clip();
  const x=(i?546:139)+dir*(t*.18-speed*42);
  if(close.naturalWidth){
   // Continue the pixel speed lines through the acute ends of the diagonal.
   const index=i?b:a,n=close.naturalWidth/3;
   c.drawImage(close,(index%3+1)*n-2,floor(index/3)*n+1,1,n-2,0,-42,640,444);
  }
  tile(c,close,i?b:a,x,178+(i?-1:1)*(speed*26+5*sin(t*.041)),w,!!i);
  c.restore();
 }
 seam(c,split,col);
 const y=420-(t*9)%525,x=split+82-164*y/360;
 flare(c,x,y,61,col+'b0');star(c,x,y,19,'#fff');
 streaks(c,t,'#fff8ef52',17);
}
function crew(c,t){
 // Consecutive slashes expose a new rank, then the gunner's visor.
 const offset=round(36*ease(t/38)),u=ease((t-76)/42);
 for(let i=0;i<3;i++){
  const left=i*216-6+offset,right=left+216;
  c.save();c.beginPath();c.moveTo(i?left+47:-2,0);c.lineTo(i===2?642:right+47,0);
  c.lineTo(i===2?642:right-47,360);c.lineTo(i?left-47:-2,360);c.closePath();c.clip();
  const local=t-i*8,flip=local>=38;
  const y=183+(i===1?-1:1)*(flip?-52*(1-ease((local-38)/18)):32*(1-ease(local/25)));
  tile(c,squad,i+(flip?3:0),left+94,y,466+floor(14*cos(local*.05)),i===2);
  if(local>=38&&local<43){c.globalAlpha=(43-local)*.1;rect(c,'#fff8da',0,0,640,360)}
  c.restore();if(i)seam(c,left,i===1?gold:rose,47);
 }
 if(u>0){
  const l=310-u*222,r=310+u*222;
  c.save();c.beginPath();c.moveTo(l+79,0);c.lineTo(r+79,0);c.lineTo(r-79,360);c.lineTo(l-79,360);c.closePath();c.clip();
  rect(c,'#290e32',0,0,640,360);flare(c,323,169,245,'#ff852ae8');
  streaks(c,t,'#ffa149a3');const size=486-73*u;
  window.drawJiahuiPortrait(c,round(315-size/2),round(172-size/2),round(size),round(size));
  const y=round(171+(1-u)*43);rect(c,'#86fcffad',0,y,640,1);
  star(c,round(217+u*177),y,9,cyan);c.restore();
  seam(c,l,gold,79);seam(c,r,gold,79);
 }
}
function launch(c,t){
 const cx=225,cy=158,phase=t/108;
 rect(c,'#0b0826',0,0,640,360);flare(c,cx,cy,333,'#482eac');flare(c,cx,cy,110,'#40b0e2');
 for(let i=0;i<200;i++){
  const a=i*1.753,u=(i*.0367+phase*1.26)%1,x=cos(a)*u*u,y=sin(a)*u*u;
  const r=470+60*cos(a*2),end=r-76*u;
  polygon(c,['#c6f2ff','#7795f6','#5b50ba','#9171d2'][i%4],cx+x*r,cy+y*r,cx+x*end,cy+y*end,cx+x*r+u*2,cy+y*r+u*2);
 }
 if(!ships.naturalWidth)return;
 for(const i of [2,1,0]){
  const u=sat((t-i*9)/100),d=i===1?-1:1;
  const x=cx+870*u*u-128*u,y=cy+(i===0?38:i===1?-136:176)*u;
  const s=.09+u*u*(i?2.1:4.9);
  c.save();c.translate(round(x),round(y));c.rotate(-.2+(i?d*.27:0)*cos(u*PI));c.scale(s,s);
  for(let j=0;j<3;j++){
   const r=10-j*3;polygon(c,['#536eff72','#79ebff','#fff'][j],-20,-r,-104+15*j+sin(t*.9)*6,0,-20,r);
  }
  c.drawImage(ships,64*i,0,64,48,-32,-24,64,48);c.restore();
 }
}
function wipe(c,t){
 const x=round(t*105-84);
 for(const [offset,w,col] of [[-109,4,rose],[-72,52,'#120c34bf'],[0,55,'#09071f'],[32,6,cyan],[44,1,'#fff']]){
  const a=x+offset;polygon(c,col,a+64,0,a+64+w,0,a-64+w,360,a-64,360);
 }
}
function shotAt(frame){
 let i=cuts.length-1;while(i&&frame<cuts[i][0])i--;
 const [start,id]=cuts[i];
 return {id,frame:frame-start,remaining:(cuts[i+1]?.[0]??duration)-frame};
}
function draw(c,frame,sky,audible=false){
 const shot=shotAt(frame),{id,frame:t,remaining}=shot;
 c.save();c.imageSmoothingEnabled=false;
 rect(c,'#100d2c',0,0,640,360);
 if(id==='title')poster(c,t,sky);
 else{
  if(['rivals','pull','rage','strike'].includes(id))rivals(c,id,t);
  else if(id==='crew')crew(c,t);
  else if(id==='launch')launch(c,t);
  else if(id==='flight'||id==='tank')TrailerSortie.draw(c,id,t);
  else TrailerFights.draw(c,id,t,audible);
  vignette(c,74);
 }
 if(remaining>0&&remaining<=4)wipe(c,4-remaining);
 else if(t<6&&frame>=225)wipe(c,t+4);
 c.restore();
 return shot;
}
function reset(){window.TrailerFights?.reset();window.TrailerSortie?.reset()}
window.EndlessTrailer={draw,shotAt,reset,duration,cuts,assets:[plates,close,squad,ships]};
})();
