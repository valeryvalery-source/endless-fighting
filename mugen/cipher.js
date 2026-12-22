// A timed cartridge for the Mugen arcade. Wires are four-bit NESW masks.
(() => {
'use strict';
const {pick}=I18n;
const {abs,ceil,floor,min,max,round,cos,sin,PI}=Math;
const W=336,H=240,N=1,E=2,S=4,L=8;
const dirs=[N,E,S,L],dx=[0,1,0,-1],dy=[-1,0,1,0];
const cyan='#51faff',gold='#ffdd57',paper='#fffedf',red='#ff586e',ink='#06071b';
const rotate=m=>((m<<1)&15)|(m>>3);
// Three modifications keep the chosen path solvable. In the coupled puzzle,
// both corners have equal initial rotations, hence a single joint solution.
const mods=[
 ['回路补时','Time Cells'],
 ['中继门锁','Relay Lock'],
 ['联动齿轮','Twin Gears']
];
const tones=['#87ff91',gold,'#ffa0ea'];
function circuit(seed,level,rule){
 const high=level>=6,cols=high?5:4,rows=high?4:3;
 const draw=n=>{
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   return floor(seed*n/4294967296);
 };
 if(rule==null){draw(3);draw(3);rule=draw(3)}
 const cells=Array.from({length:rows*cols},()=>[3,6,9,12,5,10][draw(6)]);
 const path=[],solution=[];
 let y=draw(rows);
 const source=y;
 // Route one column at a time. Each vertical step gets an entrance and
 // an exit. Scrambling rotates tiles without changing their shape.
 function wire(x,mask){
   const i=y*cols+x;
   path.push(i);cells[i]=solution[i]=mask;
 }
 for(let x=0;x<cols;x++){
   const turn=x%2===0||draw(3)>0;
   const up=y===rows-1||(y>0&&draw(2));
   const step=up?-1:1;
   const length=turn?1+draw(up?y:rows-y-1):0;
   if(!length){wire(x,L|E);continue}
   wire(x,L|(up?N:S));
   for(let k=1;k<=length;k++){
     y+=step;
     wire(x,k===length?(up?S:N)|E:N|S);
   }
 }
 const bag=path.slice();
 const count=min(bag.length-1,3+floor((level-1)/2),10);
 for(let n=0;n<count;n++){
   const i=bag.splice(draw(bag.length),1)[0];
   // A straight tile needs exactly one tap to correct.
   const turns=cells[i]%5===0?1:level===1?3:1+draw(3);
   for(let k=0;k<turns;k++)cells[i]=rotate(cells[i]);
 }
 const corners=path.filter(i=>solution[i]%5);
 const a=path[floor(path.length*.32)],b=path[floor(path.length*.72)];
 let marked=[a,b];
 if(rule===2){
   const cut=floor(corners.length/2);
   marked=[corners[draw(cut)],corners[cut+draw(corners.length-cut)]];
   const turns=level===1?3:1+draw(3);
   for(const i of marked){
     cells[i]=solution[i];
     for(let j=0;j<turns;j++)cells[i]=rotate(cells[i]);
   }
 }else{
   for(const i of marked)if(cells[i]===solution[i])cells[i]=rotate(rotate(rotate(cells[i])));
 }
 // No initial auto-win or pre-fired bonuses, even with a lucky side path.
 const initial={cells,source,sink:y,rows,cols};
 trace(initial);
 if(initial.open||marked.some(i=>initial.power.has(i))){
   const i=path[0];
   if(rule===2&&marked.includes(i)){
     // Find a coupled offset that closes the entrance.
     while(cells[i]&L)for(const k of marked)cells[k]=rotate(cells[k]);
   }else{
     cells[i]=rotate(solution[i]);while(cells[i]&L)cells[i]=rotate(cells[i]);
   }
 }
 const pitch=high?48:60;
 return {cells,cols,rows,source,sink:y,path,solution,pitch,rule,marked,charged:new Set(),
   left:(W-pitch*cols)/2,top:(H-pitch*rows)/2};
}
// Follow actual connections. Alternative solutions are valid.
function trace(b){
 const {cells,source,sink,cols,rows}=b;
 const live=new Map();
 let x=0,y=source,input=L;
 while(x>=0&&x<cols&&y>=0&&y<rows){
   const i=y*cols+x;
   if(live.has(i)||!(cells[i]&input))break;
   live.set(i,{input,order:live.size});
   const k=dirs.indexOf(cells[i]^input);
   x+=dx[k];y+=dy[k];input=dirs[(k+2)%4];
 }
 b.power=live;b.open=x===cols&&y===sink;
 if(b.rule===1&&!b.charged.has(b.marked[0])&&!live.has(b.marked[0]))b.open=false;
}
function box(c,col,x,y,w,h){
 c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));
}
function cut(c,col,x,y,w,h,k=2){
 box(c,col,x+k,y,w-2*k,h);box(c,col,x,y+k,w,h-2*k);
}
function text(c,s,x,y,size,color,align='left'){
 c.fillStyle=color;c.font=size+'px Pixel,monospace';c.textBaseline='middle';c.textAlign=align;c.fillText(s,x,y);
}
function jewel(c,x,y,r,color){
 for(let i=-r;i<=r;i++)box(c,color,x-(r-abs(i)),y+i,1+2*(r-abs(i)),1);
}
function rotateTile(b,i){
 const other=b.rule===2&&b.marked.includes(i)?b.marked.find(k=>k!==i):null;
 b.cells[i]=rotate(b.cells[i]);
 if(other!=null)b.cells[other]=rotate(b.cells[other]);
 return other;
}
function panel(b){
 const bg=document.createElement('canvas');bg.width=W;bg.height=H;
 const c=bg.getContext('2d');
 box(c,ink,0,0,W,H);
 for(let y=4;y<H;y+=8)for(let x=4;x<W;x+=8)box(c,'#222b51',x,y,1,1);
 for(let s=0;s<2;s++){
   c.save();c.translate(s?W:0,s?H:0);if(s)c.rotate(PI);
   for(let n=0;n<6;n++){
     const x=4+n*5,y=16+8*n;
     box(c,'#233966',x,y,1,H-2*y);
     box(c,'#233966',x,y,13,1);
     box(c,'#233966',x,H-y,13,1);
     for(const yy of [y,H-y])cut(c,'#385385',x+9,yy-2,5,5,1);
   }
   for(let n=0;n<11;n++){
     const x=66+n*19;
     box(c,'#332850',x,16,10,11);
     box(c,'#655080',x+1,15,8,4);
     box(c,'#c58068',x+2,18,6,2);
   }
   for(const y of [15,212]){
     cut(c,'#151d3d',12,y,15,13,2);cut(c,'#627cb5',15,y+2,9,9,2);
     box(c,'#1b2148',16,y+6,7,1);
   }
   c.restore();
 }
 const {left,top,cols,rows,pitch}=b;
 cut(c,'#484078',left-5,top-5,pitch*cols+10,pitch*rows+10,5);
 cut(c,ink,left-3,top-3,pitch*cols+6,pitch*rows+6,4);
 return bg;
}
function terminal(c,y,exit,open,t){
 const x=exit?W-24:24,lamp=exit?(open?'#82ff86':gold):cyan;
 box(c,ink,exit?W-50:x,y-10,26,20);
 box(c,lamp,exit?W-48:x,y-3,24,6);
 cut(c,ink,x-19,y-21,38,42,5);cut(c,lamp,x-17,y-19,34,38,5);
 cut(c,'#232145',x-15,y-17,30,34,4);
 for(let k=0;k<3;k++)box(c,k===floor(t/9)%3?paper:lamp,x-10+8*k,y+13,4,2);
 if(exit){
   const rise=open?-5:0;
   cut(c,lamp,x-6,y-10+rise,12,12,2);
   box(c,'#232145',x-3,y-7+rise,6,10);
   if(open)box(c,'#232145',x+3,y-7,4,7);
   cut(c,open?'#20ad6f':'#b36326',x-10,y-2,20,13,2);
   box(c,lamp,x-9,y-2,18,10);box(c,paper,x-8,y-2,13,2);
   box(c,ink,x-2,y+1,4,4);box(c,ink,x-1,y+4,2,3);
 }else{
   for(let i=0;i<12;i++){
     box(c,cyan,x-1-floor(i*.72),y-12+i,8,1);
     box(c,paper,x-1-floor(i*.72),y-12+i,2,1);
     box(c,cyan,x-2+floor(i*.26),y+i,10-floor(i*.8),1);
   }
   box(c,cyan,x-9,y-1,18,2);
 }
}
function tile(c,b,i,t,selected,angle,flash){
 const {cells,pitch,cols,left,top}=b;
 const x=left+(i%cols+.5)*pitch,y=top+(floor(i/cols)+.5)*pitch;
 const r=pitch/2,powered=b.power.get(i);
 c.save();c.translate(x,y);
 if(selected)cut(c,gold,-r,-r,pitch,pitch,5);
 cut(c,powered?'#146691':'#2e3161',2-r,2-r,pitch-4,pitch-4,4);
 cut(c,powered?'#12445e':'#161b40',3-r,4-r,pitch-6,pitch-8,3);
 for(const a of [-1,1])for(const d of [-1,1]){
   box(c,powered?'#29b7d8':'#4f558b',a*(r-8)-1,d*(r-8)-1,3,3);
 }
 if(angle)c.rotate(-angle);
 for(let d=0;d<4;d++){
   if(!(cells[i]&dirs[d]))continue;
   c.save();c.rotate(PI*d/2);
   box(c,ink,-8,-r,16,r+1);
   box(c,powered?'#087ba1':'#434882',-6,-r,12,r);
   box(c,powered?cyan:'#a8bbe7',-4,-r,8,r);
   box(c,powered?'#bdfcff':'#d2d8ff',-3,-r,2,r);
   if(powered){
     const along=(t*.85-powered.order*pitch+100*pitch)%pitch;
     const dot=powered.input===dirs[d]?r-along:along-r;
     if(dot>=0&&dot<=r){
       box(c,paper,-5,-dot,10,4);
       box(c,'#fff',-3,-dot-1,6,6);
     }
   }
   c.restore();
 }
 cut(c,ink,-10,-10,20,20,4);
 cut(c,powered?cyan:'#94a2da',-8,-8,16,16,3);
 cut(c,powered?'#108bbd':'#343664',-6,-6,12,12,3);
 if(powered)jewel(c,0,0,4,paper);
 else box(c,'#6775a6',-2,-2,4,4);
 c.restore();
 const index=b.marked.indexOf(i);
 if(index!==-1){
   c.save();c.translate(x,y);
   const active=b.charged.has(i),unsealed=b.charged.has(b.marked[0]);
   const col=active?'#72fef5':tones[b.rule];
   const edge=active||b.rule===1&&index===1&&unsealed;
   // The symbols stay upright, independent of wire rotation.
   cut(c,ink,-10,-10,20,20,5);cut(c,col,-9,-9,18,18,5);cut(c,'#231c42',-7,-7,14,14,3);
   if(b.rule===2){
     c.rotate(-angle);
     for(let n=0;n<8;n++){box(c,col,-1,-7,2,3);c.rotate(PI/4)}
     cut(c,col,-5,-5,10,10,3);cut(c,ink,-3,-3,6,6,1);
   }else if(edge){
     for(let j=0;j<4;j++)box(c,col,-5+j,j,2,2);
     for(let j=0;j<7;j++)box(c,col,-2+j,3-j,2,2);
   }else if(b.rule===0){
     box(c,col,-5,-1,11,3);box(c,col,-1,-5,3,11);
   }else if(index===0){
     cut(c,col,-5,-6,8,8,2);box(c,ink,-3,-4,4,4);
     box(c,col,-2,1,3,5);box(c,col,0,3,4,3);
   }else{
     cut(c,col,-4,-6,8,9,2);box(c,ink,-2,-4,4,6);
     cut(c,col,-6,-1,12,7);box(c,ink,-1,1,2,3);
   }
   for(const k of [-1,1])for(const d of [-1,1])
    box(c,col,k*(r-8)-2,d*(r-8)-2,4,4);
   c.restore();
 }
 if(flash)cut(c,'#fff5be65',x+2-r,y+2-r,pitch-4,pitch-4,4);
}
function showBoard(c,b,bg,t,cursor,spin,clock){
 c.drawImage(bg,0,0);
 const {top,source,sink,pitch}=b;
 terminal(c,top+(source+.5)*pitch,false,b.open,t);
 terminal(c,top+(sink+.5)*pitch,true,b.open,t);
 for(let i=0;i<b.cells.length;i++){
   const f=spin?max(0,1-(clock-spin[i])/124):0;
   tile(c,b,i,t,cursor===i,f*f*PI/2,f>.78);
 }
 text(c,'IN',17,8,10,cyan);
 text(c,'OUT',W-13,8,10,gold,'right');
 text(c,['+1.5 SEC','KEY / LOCK','LINK × 2'][b.rule],W/2,9,11,tones[b.rule],'center');
 for(let i=0;i<20;i++){
   const lit=i<b.power.size;
   box(c,lit?cyan:'#292e5c',48+i*10,H-12,7,4);
 }
 text(c,b.open?'OPEN':'LOCK',W-48,H-10,10,b.open?'#8bff98':gold,'right');
}

const button=(id,text)=>'<button type="button" data-cipher="'+id+'">'+text+'</button>';
const fee=()=>pick('失败或放弃扣 $100。若不足，扣完现金，全队再扣 10 HP，至少留 1 点。','Lose or quit to pay $100. If short, lose all cash and 10 HP per hero (min 1 HP).');
const title=()=>pick('密钥回路','Cipher Circuit');
class Cipher {
 constructor(root,{seed=1,level=1,reduce=false,onFinish,onResult}){
   this.root=root;this.finish=onFinish;this.result=onResult;this.reduce=reduce;this.ac=new AbortController();
   this.board=circuit(seed,level);trace(this.board);
   this.bg=panel(this.board);
   this.demo=circuit(571,level,this.board.rule);
   for(const i of this.demo.path)this.demo.cells[i]=this.demo.solution[i];
   trace(this.demo);this.demoBg=panel(this.demo);
   this.pulse=0;
   this.limit=level<10?15000:12000;
   this.left=this.limit;this.stars=0;this.clock=0;this.t=0;this.turns=0;
   this.cursor=this.board.source*this.board.cols;this.spin=this.board.cells.map(()=>-1000);
   root.innerHTML=`<section class="cy-shell" role="dialog" aria-label="${title()}">
     <div class="cy-cabinet">
       <div class="cy-screen">
         <canvas width="${W}" height="${H}" aria-label="${title()}"></canvas>
         <div class="cy-keys"></div><div class="cy-toast"></div>
       </div>
       <div class="cy-panel">
         <div class="cy-id">MUGEN　/　ARCADE　03</div>
         <h2></h2>
         <div class="cy-meter"><div class="cy-lamps"></div><span class="cy-timer"></span></div>
         <div class="cy-track"><div></div></div>
         <div class="cy-copy"><p class="cy-how"></p><p class="cy-info"></p><p class="cy-fee"></p></div>
         <div class="cy-actions"></div>
       </div>
     </div>
   </section>`;
   this.find=n=>root.querySelector('.cy-'+n);
   this.c=this.find('screen').querySelector('canvas').getContext('2d');
   this.c.imageSmoothingEnabled=false;
   const {left,top,cols,cells}=this.board,keys=this.find('keys');
   keys.style.inset=(top*100/H)+'% '+(left*100/W)+'%';
   keys.style.gridTemplateColumns='repeat('+cols+',1fr)';
   keys.innerHTML=cells.map((_,i)=>'<button type="button" data-cipher="'+i+'" tabindex="-1" aria-label="'+pick('旋转','Rotate')+' '+(floor(i/cols)+1)+'-'+(i%cols+1)+'"></button>').join('');
   const listen=(n,fn)=>root.addEventListener(n,fn,{signal:this.ac.signal});
   listen('contextmenu',e=>e.preventDefault());
   listen('click',e=>{
     const b=e.target.closest('[data-cipher]');
     if(!b||b.disabled)return;
     if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cipher]')!==b)return;
     e.preventDefault();this.act(b.dataset.cipher);
   });
   this.show('intro');this.tick(0,0);
 }
 show(mode){
   this.mode=mode;
   if(mode==='play')this.safeAt=this.clock+300;
   const done=mode==='done',active=mode==='play',exit=mode==='exit',pause=mode==='pause';
   this.find('shell').dataset.phase=mode;
   const name=done?this.stars?pick('解密成功','Unlocked'):pick('解密失败','Locked out'):
    pause?pick('已暂停','Paused'):exit?pick('确认放弃？','Give up?'):pick(...mods[this.board.rule]);
   this.find('panel').querySelector('h2').textContent=name;
   const how=pick('点格旋转，接通左右两端。','Turn tiles to link IN and OUT. ')+[
    pick('绿色十字首次通电补 1.5 秒。','Each green + restores 1.5s once.'),
    pick('先给钥匙通电，解锁黄锁格。','Power the key to free the locked tile.'),
    pick('两个粉色齿轮会一起转动。','The two pink gears turn together.')
   ][this.board.rule];
   const payout=pick('通关选一张技能卡。每星 $200，另得 0.4 金币，三星得 1.2 金币。','Clear and pick a skill card. $200 per star plus 0.4 gold, or 1.2 gold at three stars.');
   const left=this.find('how'),info=this.find('info'),cost=this.find('fee');
   const timeMarks=this.limit*6/10000+' / '+this.limit*3/10000;
   left.classList.toggle('cy-outcome',done&&this.stars>0);
   left.textContent=exit?pick('放弃后本次机会失效。','Giving up spends this attempt.'):done?
     this.stars?'+$'+200*this.stars+(this.stars===3?pick('　＋1.2 金币','　+1.2 GOLD'):pick('　＋0.4 金币','　+0.4 GOLD')):
     pick('计时结束，信号已断开。','Out of time. Signal lost.'):how;
   info.textContent=done&&this.stars?pick('现在可以选择一张技能卡。','You can now pick a skill card.'):exit||done?'':active?
     pick('方向键选格，J 旋转。点辅助或按 H 自动修一格，仅一次。','Arrows move, J turns. Tap Fix or H to fix one tile once.'):payout;
   cost.textContent=active?pick('剩余 '+timeMarks+' 秒保留 3 / 2 星。','Keep '+timeMarks+' seconds for 3 / 2 stars.'):
     done&&this.stars?'':fee();
   this.find('actions').innerHTML=active?button('hint',pick('辅助 −3 秒','Fix −3s'))+button('pause',pick('暂停','Pause')):
     done?button('claim',this.stars?pick('领取奖励','Claim'):pick('返回','Return')):
     exit?button('stay',pick('继续','Stay'))+button('quit',pick('确认放弃','Give up')):
     button(pause?'resume':'go',pause?pick('继续解密','Resume'):pick('开始解密','Start'))+button('skip',pick('放弃','Quit'));
   this.find('toast').textContent=pause||exit||done?name:'';
   this.find('toast').classList.remove('cy-alert');
   if(exit||done)this.until=this.clock+350;
   if(done){
     this.result?.(this.stars);
     this.resultAt=this.clock;
     sound.play(this.stars?'win':'lose');
   }
   this.hud();
 }
 hud(){
   const remaining=ceil(this.left/100)/10;
   const status=this.mode==='done'?this.stars:1+(this.left>=this.limit*.6)+(this.left>=this.limit*.3);
   const stamp=this.mode+remaining;
   if(stamp===this.stamp)return;
   this.stamp=stamp;
   this.find('timer').textContent=remaining.toFixed(1)+' s';
   this.find('track').style.setProperty('--percent',min(100,this.left*100/this.limit)+'%');
   this.find('meter').classList.toggle('rush',this.left<=5000);
   if(status!==this.current){
     this.current=status;
     this.find('lamps').innerHTML='<b>'+'★'.repeat(status)+'</b>'+'★'.repeat(3-status);
   }
   if(this.mode==='play')this.find('actions').firstElementChild.disabled=!!this.hinted||this.left<=3000||this.clock<this.safeAt;
 }
 act(key){
   if(this.dead)return;
   if(this.mode==='play'){
     if(key==='pause'){this.show('pause');sound.play('back');return}
     if(key==='hint'){
       if(this.hinted||this.left<=3000||this.clock<this.safeAt)return;
       const b=this.board;
       this.hinted=true;this.left-=3000;
       const i=b.path.find(k=>b.cells[k]!==b.solution[k]);
       this.turn(i,b.solution[i]);
     }else if(/^\d+$/.test(key))this.turn(+key);
     return;
   }
   if(key==='skip'){this.prior=this.mode;this.show('exit');sound.play('back')}
   if(key==='stay')this.show(this.prior);
   if(key==='go'||key==='resume'){this.show('play');sound.play('select')}
   if(this.clock>=this.until&&((key==='quit'&&this.mode==='exit')||(key==='claim'&&this.mode==='done'))){
     this.destroy();this.finish(this.stars);
   }
 }
 notice(label){
   this.pulse=this.t+760;
   const banner=this.find('toast');
   banner.textContent=label;banner.classList.add('cy-alert');
 }
 turn(i,mask){
   const b=this.board;
   if(!Number.isInteger(i)||i<0||i>=b.cells.length)return;
   if(b.rule===1&&i===b.marked[1]&&!b.charged.has(b.marked[0])){
     this.notice(pick('先接通钥匙','Power the key'));sound.play('back');return;
   }
   this.cursor=i;this.turns++;
   for(let j=0;j<4;j++){
     const other=rotateTile(b,i);
     if(other!=null)this.spin[other]=this.t;
     if(!mask||b.cells[i]===mask)break;
   }
   this.spin[i]=this.t;
   const n=b.power.size;
   trace(b);
   if(b.rule!==2)for(const k of b.marked){
     if(b.charged.has(k)||!b.power.has(k))continue;
     if(b.rule===1&&k!==b.marked[0])continue;
     b.charged.add(k);
     if(b.rule===0){
       this.left+=1500;
       this.notice(pick('补时 +1.5 秒','+1.5 s'));
     }else this.notice(pick('门锁已开','Gate released'));
   }
   if(b.open){
     this.stars=1+(this.left>=this.limit*.6)+(this.left>=this.limit*.3);
     this.show('done');
   }else sound.play(b.power.size>n?'charge':'move');
   this.hud();
 }
 key(e){
   const s=e.code;
   if(s==='Tab')return false;
   if(e.repeat||this.dead)return true;
   if(s==='Escape'||s==='KeyP'){
     this.act(({intro:'skip',exit:'stay',pause:'resume',done:'claim',play:'pause'})[this.mode]);return true;
   }
   const enter=['Space','Enter','NumpadEnter','KeyJ'].includes(s);
   const actions=this.find('actions');
   if(this.mode!=='play'){
     if(enter)(actions.contains(document.activeElement)?document.activeElement:actions.firstElementChild).click();
     if(s.startsWith('Arrow')){
       const list=[...actions.children];
       list[(list.indexOf(document.activeElement)+1)%list.length].focus();
     }
     return true;
   }
   const {rows,cols}=this.board;
   if(enter){
     if(s==='Enter'&&actions.contains(document.activeElement))document.activeElement.click();
     else this.turn(this.cursor);
   }else if(s==='KeyH')this.act('hint');
   else{
     const d={KeyA:3,KeyW:0,KeyD:1,KeyS:2,ArrowLeft:3,ArrowRight:1,ArrowUp:0,ArrowDown:2}[s];
     if(d==null)return true;
     this.cursor=((floor(this.cursor/cols)+rows+dy[d])%rows)*cols+(this.cursor+cols+dx[d])%cols;
     if(actions.contains(document.activeElement))document.activeElement.blur();
     sound.play('move');
   }
   return true;
 }
 up(){}
 blur(){if(this.mode==='play')this.show('pause')}
 destroy(){
   if(this.dead)return;
   this.dead=true;this.ac.abort();this.root.replaceChildren();
 }
 tick(_t,ms){
   if(this.dead)return;
   this.clock+=ms;
   const active=this.mode==='play',demo=this.mode==='intro';
   if(active){
     const prev=ceil(this.left/1000);
     this.left=max(0,this.left-ms);this.t+=ms;
     if(this.pulse&&this.t>=this.pulse){
       this.find('toast').textContent='';this.pulse=0;
     }
     if(this.left===0)this.show('done');
     else if(this.left<=5000&&prev!==ceil(this.left/1000))sound.play('move');
   }
   this.hud();
   const b=demo?this.demo:this.board;
   const clock=demo?this.clock:this.t;
   const t=this.reduce?0:clock*.06;
   if(demo&&!this.reduce){
     const i=b.path[2],m=b.solution[i];
     b.cells[i]=this.clock%2600<1250?rotate(rotate(rotate(m))):m;
     trace(b);
     if(b.rule!==2)for(const j of b.marked){
       if(b.power.has(j))b.charged.add(j);else b.charged.delete(j);
     }
   }
   const c=this.c;
   showBoard(c,b,demo?this.demoBg:this.bg,t,demo&&!this.reduce?b.path[2]:this.cursor,active&&!this.reduce?this.spin:null,clock);
   if(['pause','exit'].includes(this.mode))box(c,'#050519ee',0,0,W,H);
   if(this.mode==='done'&&!this.reduce){
     const life=min(1,(this.clock-this.resultAt)/880);
     if(this.stars){
       for(let i=0;i<44;i++){
         const angle=i*2.43,r=(18+6*(i%7))*life*3;
         const x=168+cos(angle)*r,y=120+sin(angle)*r+60*life*life;
         if(life<.93)jewel(c,x,y,2,i%3===0?cyan:gold);
       }
     }else box(c,'#ff274837',0,0,W,H);
   }
 }
}
window.MugenCipher=Cipher;
})();
