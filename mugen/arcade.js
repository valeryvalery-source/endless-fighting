// Side cabinets run on a private 60 Hz clock. Neither consumes combat RNG.
(() => {
'use strict';
const {round,floor,min,max,cos,sin,sqrt,PI,abs}=Math;
const W=336,H=240;
const {pick}=I18n;
const ink='#080921',sky='#63f7ff',gold='#ffcf41',white='#fffbe8',red='#ff3e5f';
const clamp=(x,l,h)=>max(l,min(x,h));
function rng(seed){
 let n=seed>>>0;
 return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296};
}
function box(c,col,x,y,w=1,h=1){
 c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));
}
function tile(c,col,x,y,w,h,b=3){
 box(c,col,x+b,y,w-2*b,h);box(c,col,x,y+b,w,h-2*b);
}
function line(c,col,x,y,a,b,w=1){
 const n=max(1,abs(a-x),abs(b-y));
 for(let i=0;i<=n;i++)box(c,col,x+(a-x)*i/n,y+(b-y)*i/n,w,w);
}
function disk(c,col,x,y,r){
 for(let i=-r;i<=r;i++){const w=round(sqrt(r*r-i*i));box(c,col,x-w,y+i,w*2+1)}
}
function glow(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,col+'00');
 box(c,g,x-r,y-r,r*2,r*2);
}
function spark(c,x,y,r,col=white){
 box(c,col,x-r,y,r*2+1);box(c,col,x,y-r,1,r*2+1);box(c,white,x,y);
}
// Cards use hand-authored indexed sprites so that a match is readable by
// silhouette as well as by colour. Star, moon and crystal share no palette.
const icons=[
 ['#63303c','#be470b','#ff871f','#ffdf32','#fff7ce',[
 '........5........',
 '.......454.......',
 '.......454.......',
 '......45554......',
 '.....4455544.....',
 '.....4555444.....',
 '55555555444444444',
 '.455555444433333.',
 '..3555544433332..',
 '...35544433332...',
 '....345433332....',
 '....444333333....',
 '...34433.23332...',
 '...4432...2332...',
 '..443.......232..',
 '..32.........22..']],
 ['#511994','#963bd5','#f680ff','#ffe3ff','#ffffff',[
 '.......455.......',
 '.....44554.......',
 '....4543.........',
 '...4542..........',
 '..45432.......5..',
 '.45432.......454.',
 '.45432......44554',
 '.454322......454.',
 '.454332.......4..',
 '.3543332.........',
 '.35433333......4.',
 '..35433333333343.',
 '...354433333443..',
 '....3554444442...',
 '.....33444422....',
 '.......2222......']],
 ['#004c62','#00abcd','#09e8b2','#71ffd8','#ffffff',[
 '........5........',
 '.......454.......',
 '......45543......',
 '.....4555433.....',
 '....455554333....',
 '...45555443332...',
 '..4555544433322..',
 '.455554444333222.',
 '55444444333222222',
 '.443333322222221.',
 '..4333332222221..',
 '...33333222221...',
 '....333322221....',
 '.....2332221.....',
 '......23221......',
 '.......321.......',
 '........2........']],
 ['#483086','#6379df','#75aaff','#a0e2ff','#ffffff',[
 '........5........',
 '.......454.......',
 '......45554......',
 '.....4444554.....',
 '.....3322244.....',
 '....433515234....',
 '....433251234....',
 '....433222334....',
 '...34333333343...',
 '..2443333333442..',
 '.244433333334442.',
 '.233422222224332.',
 '.212.1111111.212.',
 '.....443.344.....',
 '......42.24......',
 '......2...2......']],
 ['#4334a1','#7052db','#5584ec','#56baff','#a0f6fc',[
 '.......33344.....',
 '......34444......',
 '.....34445.......',
 '....34455........',
 '...34455.........',
 '..34455..........',
 '.344555555555555.',
 '.33333444444443..',
 '......34444443...',
 '......344443.....',
 '.....34443.......',
 '.....443.........',
 '....443..........',
 '...43............',
 '..3..............']],
 ['#ae1745','#e22451','#ff4c60','#ff98a3','#ffedf0',[
 '.................',
 '...4444...4444...',
 '..455554.455554..',
 '.455544444445554.',
 '.454433333334454.',
 '.444433333333444.',
 '.443333333333344.',
 '.333333333333333.',
 '..3333333333332..',
 '...33333333332...',
 '....333333322....',
 '.....3333322.....',
 '......33322......',
 '.......322.......',
 '........2........',
 '.................']],
 ['#006e74','#167c68','#5dbf5c','#bdee63','#f8ffce',[
 '............5555.',
 '.........5555444.',
 '.......554444443.',
 '.....55444445443.',
 '....544444454443.',
 '...544444454443..',
 '...544444544433..',
 '..544444544333...',
 '..544445433333...',
 '..54445433333....',
 '..5445433332.....',
 '..545333332......',
 '...532222........',
 '..53.............',
 '.53..............',
 '.................']]
];
const back=4;
function motif(c,x,y,id,z){
 const icon=icons[id],rows=icon[5];
 for(const oy of [z,0])rows.forEach((row,j)=>{
   for(let i=0;i<row.length;i++)if(row[i]!=='.')
     box(c,oy?icon[0]:icon[+row[i]-1],x+(i-8)*z,y+(j-8)*z+oy,z,z);
 });
}
function frame(c,w,h,col,tone){
 tile(c,ink,-w,-h+2,w*2,h*2,6);
 tile(c,col,-w,-h,w*2,h*2,5);
 tile(c,'#39336c',2-w,2-h,w*2-4,h*2-4,4);
 tile(c,tone,4-w,4-h,w*2-8,h*2-8,4);
 box(c,white,8-w,-h,14);box(c,white,12-w,1-h,5);
}
function plaque(c,face,done,lit,t){
 const color=face<0?'#7776c7':icons[face][3];
 frame(c,40,50,done?gold:color,face<0?'#292458':'#1d1847');
 for(const side of [-1,1]){
   box(c,color,side*32,-32,1,65);
   box(c,color,-20,41*side,41,1);
   for(const top of [-1,1]){
     const dx=side*29,dy=top*39;
     box(c,color,dx-2,dy-2,4,4);
     box(c,white,dx-1,dy-1,2,2);
     line(c,color,32*side,34*top,25*side,41*top);
   }
 }
 if(face<0){
   for(let col=-6;col<=6;col++){
     for(let row=-8;row<=8;row++)if((row+col)%2===0)
       box(c,'#463788',col*4-1,row*4-1,2,2);
   }
   for(let j=0;j<=29;j++){
     const w=round((29-j)*.75);
     for(const side of [-1,1]){
       box(c,'#101238',-w,side*j,w*2+1);
       box(c,'#776fe6',-w-1,side*j,1,1);box(c,'#776fe6',w+1,side*j,1,1);
     }
   }
   motif(c,0,1,back,2);
 }else{
   c.save();c.globalAlpha=.47;glow(c,0,0,34,color);c.restore();
   for(let j=0;j<12;j++){
     const theta=PI*j/6+t*.008;
     spark(c,26*cos(theta),28*sin(theta),j%3?0:1,color);
   }
   motif(c,0,-2,face,2);
   if(done){
     tile(c,gold,-13,28,26,13,2);
     line(c,ink,-6,33,-2,37,2);line(c,ink,-2,37,5,30,2);
     spark(c,21,-21,3,white);
   }
 }
 if(lit)for(const a of [-1,1])for(const b of [-1,1]){
   box(c,gold,44*a,53*b,-a*14,-b*3);box(c,gold,44*a,53*b,-a*3,-b*14);
 }
}
function background(flight,rule){
 const el=document.createElement('canvas');
 el.width=W;el.height=H;
 const c=el.getContext('2d'),r=rng((flight?82:91)+rule*13);
 const bg=c.createLinearGradient(0,0,0,H);
 bg.addColorStop(0,'#0d1234');bg.addColorStop(.53,['#50317c','#153b77','#371365'][rule]);
 bg.addColorStop(1,flight?['#fb7060','#4dd8cb','#e35ea2'][rule]:'#171039');
 box(c,bg,0,0,W,H);
 for(let i=0;i<235;i++)box(c,['#b194eb','#646396','#e1cdfa'][i%3],r()*W,r()*H,1,1);
 if(flight){
   glow(c,204,84,97,['#fc746a','#58daff','#fa71be'][rule]);
   const x=208,y=90,radius=58;
   const sun=c.createLinearGradient(0,32,0,148);
   sun.addColorStop(0,['#ff9761','#4df6e9','#ff9be4'][rule]);sun.addColorStop(.12,['#925bc2','#227cc2','#b948a9'][rule]);sun.addColorStop(.7,'#452e84');sun.addColorStop(1,'#633483');
   disk(c,'#feae76',x-1,y-1,radius+1);disk(c,sun,x,y,radius);
   for(let i=-48;i<50;i+=2){
     const w=floor(sqrt(radius*radius-i*i));
     box(c,i%8?'#724bb843':'#ffc5c843',x-w,y+i,round(w*r()),2);
   }
   for(let j=0;j<320;j++){
     const a=j/320*2*PI;
     if(sin(a)<0&&abs(cos(a))<.56)continue;
     for(const [w,d] of [[100,'#a46ac8'],[95,'#ed98c1'],[91,'#ffd4a0']]){
       box(c,d,x+w*cos(a),y-30*cos(a)+14*sin(a),3,2);
     }
   }
   const skyline=['#704576','#483679','#1f1f56','#111237'];
   skyline.forEach((tone,j)=>{
     for(let l=-3;l<W;){
       const w=5+floor(r()*14),h=floor((r()+1)*(27-j*5)+47-j*9);
       box(c,tone,l,H-h,w,h);
       box(c,tone,l+3,H-h-6,2,6);
       if(r()>.45)box(c,'#f88082',l+3,H-h-7,1,1);
       for(let k=3;k<h;k+=5)if(r()>.73)box(c,j<2?'#de87a6':'#6669b9',l+1,H-h+k,w-3,1);
       l+=w;
     }
   });
 }else{
   glow(c,170,127,145,['#532378','#165d69','#832864'][rule]);
   for(let i=-H;i<W;i+=16)line(c,'#8169ba26',i,0,i+H,H);
 }
 return el;
}
function vessel(c,x,y,tilt,t){
 c.save();c.translate(round(x),round(y));
 for(const sign of [-1,1]){
   const a=sign*8;
   const h=9+floor(4*sin(t*.45+sign));
   box(c,'#477afa',a-2,9,5,h);box(c,sky,a-1,9,3,h-1);box(c,white,a,9,1,h-3);
   for(let i=0;i<18;i++){
     const l=i*sign,top=floor(i*.85)-7;
     box(c,ink,l,top,sign,10);
     box(c,'#6376d0',l,top+1,sign,7);
     box(c,'#dadbff',l,top+1,sign,3);
   }
   box(c,ink,a-4,-4,9,16);box(c,'#ff6335',a-3,-3,7,13);box(c,'#ffb930',a-1,-3,3,12);
   box(c,ink,sign*14-1,-4,3,13);box(c,sky,sign*14-1,-3,3,9);
 }
 for(let i=0;i<24;i++){
   const w=clamp(2+floor(i*.33),1,6);
   const pos=round(tilt*(1-i/23));
   box(c,ink,pos-w,-17+i,w*2+1,1);box(c,'#969bfe',pos-w+1,-17+i,w*2-1,1);
   box(c,white,pos-w+1,-17+i,w-1,1);
 }
 tile(c,ink,tilt-4,-11,9,13,2);tile(c,'#2599ff',tilt-3,-10,7,10,1);
 box(c,sky,tilt-2,-9,4,7);box(c,white,tilt-2,-8,2,3);box(c,'#ff922c',-3,8,7,2);
 c.restore();
}
function token(c,x,y,good,t){
 c.save();c.translate(round(x),round(y));
 if(good){
   frame(c,13,16,gold,'#20112e');
   c.scale(.67,.67);motif(c,0,0,0,1);c.scale(1.5,1.5);
   spark(c,10,-13,2+round(sin(t*.12)),white);
 }else{
   for(let k=0;k<8;k++){
     const theta=k*PI/4+t*.014;
     const dx=round(13*cos(theta)),dy=round(13*sin(theta));
     box(c,ink,dx-2,dy-2,5,5);box(c,red,dx-1,dy-1,3,3);
   }
   disk(c,ink,0,0,12);disk(c,red,0,0,10);disk(c,'#6e153e',0,0,8);
   for(let s=-1;s<=1;s+=2)line(c,'#fff0ca',-4,-4*s,3,3*s,2);
 }
 c.restore();
}

function shuffle(cards,r){
 for(let i=cards.length-1;i>0;i--){
   const j=floor(r()*(i+1));
   [cards[i],cards[j]]=[cards[j],cards[i]];
 }
 return cards;
}
// Gold arrivals are staggered in time with enough travel between consecutive
// centres. There is a reachable route even during a storm, without powerups.
function waves(r,rule){
 let prev=2;
 const items=[];
 for(let row=0;row<12;row++){
   const lanes=[0,1,2,3,4];
   const valid=lanes.filter(l=>l!==prev&&abs(l-prev)<=2);
   prev=valid[floor(r()*valid.length)];
   lanes.splice(prev,1);shuffle(lanes,r);
   const at=91+row*49+floor(r()*11)-5;
   const drift=rule===1?12:0,offset=r()*PI*2;
   const add=(l,good)=>items.push({home:48+l*60,x:48+l*60,y:200-at*2.98,good,row,at,offset,drift});
   add(prev,true);
   if(row%3===1)add(lanes.pop(),true);
   for(let n=0;n<(row>=4?3:2);n++)add(lanes.pop(),false);
 }
 return items;
}
const names=[
 [['星纹翻牌','Star Pairs'],['移形换位','Shell Swap'],['星图顺序','Star Order']],
 [['护盾穿梭','Shield Run'],['磁力风暴','Magnet Run'],['双倍冲刺','Gold Rush']]
];
const moves=[['护盾','Shield'],['磁吸','Magnet'],['双倍','Double']];
const ruleColor=[sky,'#85ffc4','#ff98e1'];
const button=(name,text)=>'<button type="button" data-arc="'+name+'">'+text+'</button>';
const stars=n=>[0,1,2].map(i=>'<span class="'+(i<n?'arc-lit':'')+'">★</span>').join('');
class Arcade {
 constructor(root,{kind,seed=1,reduce=false,onFinish,onResult}){
   this.root=root;this.flight=kind===1;this.finish=onFinish;this.result=onResult;this.reduce=reduce;
   this.ac=new AbortController();
   const r=rng(seed);
   // Warm up the generator so neighbouring seeds don't always give one rule.
   r();r();this.rule=floor(r()*3);
   this.bg=background(this.flight,this.rule);
   this.time=this.frame=this.acc=this.score=this.turns=this.lock=0;
   this.keys=new Set();this.effects=[];this.cursor=0;this.first=-1;this.pointer=null;
   this.order=shuffle(icons.map((_,i)=>i).filter(i=>i!==back),r).slice(0,3);
   this.cards=shuffle([...this.order,...this.order],r).map(value=>({value,face:1,open:true,done:false}));
   this.swapOrder=Array.from({length:4},()=>shuffle([0,1,2,3,4,5],r));
   this.x=168;this.vx=this.blink=0;this.items=waves(r,this.rule);
   this.cool=this.active=this.reveal=this.lastPoint=0;
   this.mode='intro';
   root.innerHTML=`<section class="arc-shell" aria-label="${pick('补给街机','Supply arcade')}">
    <div class="arc-board">
     <div class="arc-screen">
       <canvas width="336" height="240" aria-label="${this.flight?pick('驾驶飞船','Pilot'):pick('配对区','Card table')}"></canvas>
       <div class="arc-controls"></div>
       <div class="arc-notice"></div>
     </div>
     <div class="arc-panel">
       <div class="arc-id">MUGEN　ARCADE　/　0${this.flight?2:1}</div>
       <h2></h2>
       <div class="arc-meters"><div class="arc-stars"></div><span class="arc-counter"></span></div>
       <div class="arc-track"></div>
       <p class="arc-how"></p>
       <p class="arc-pay"></p>
       <div class="arc-actions"></div>
     </div>
    </div>
   </section>`;
   this.find=k=>root.querySelector('.arc-'+k);
   this.find('shell').style.setProperty('--pulse',ruleColor[this.rule]);
   this.canvas=root.querySelector('canvas');this.c=this.canvas.getContext('2d');this.c.imageSmoothingEnabled=false;
   if(!this.flight){
     this.find('controls').innerHTML=this.cards.map((_,i)=>`<button type="button" tabindex="-1" aria-label="${pick('牌 ','Card ')}${i+1}" data-slot="${i+1}" data-arc="${i}"></button>`).join('');
   }
   const on=(node,name,f)=>node.addEventListener(name,f,{signal:this.ac.signal});
   on(root,'click',e=>{
     const a=e.target.closest('[data-arc]');
     if(!a)return;
     e.preventDefault();this.act(a.dataset.arc);
   });
   on(root,'contextmenu',e=>e.preventDefault());
   on(this.canvas,'pointerdown',e=>{
     if(!this.flight||this.mode!=='play'||this.pointer!==null)return;
     e.preventDefault();this.pointer=e.pointerId;this.canvas.setPointerCapture(e.pointerId);
     this.steer(e);
   });
   on(this.canvas,'pointermove',e=>this.steer(e));
   for(const name of ['pointerup','pointercancel','lostpointercapture'])on(this.canvas,name,e=>{
     if(this.pointer!==e.pointerId)return;
     this.pointer=null;
     if(name==='pointercancel')this.to=null;
   });
   this.show('intro');this.draw();
 }
 steer(e){
   if(this.mode!=='play'||this.pointer!==e.pointerId)return;
   const b=this.canvas.getBoundingClientRect();
   this.to=clamp((e.clientX-b.left)/b.width*W,20,W-20);
 }
 get stars(){return this.flight?Number(this.score>=5)+Number(this.score>=8)+Number(this.score>=11):this.score}
 get title(){return pick(...names[+this.flight][this.rule])}
 tool(){
   if(this.flight)return pick(...moves[this.rule])+' · J';
   if(this.rule===0)return pick('透视 · H','Peek · H');
   return '';
 }
 special(){
   if(this.mode!=='play')return;
   if(this.flight){
     if(this.cool)return;
     this.active=68;this.cool=168;
     this.explode(this.x,194,ruleColor[this.rule]);sound.play('charge');
   }else if(this.rule===0&&!this.peeked&&this.frame>=62&&!this.lock){
     this.peeked=true;this.reveal=56;sound.play('charge');
   }
   this.hud();
 }
 hud(){
   const count=this.flight?'× '+this.score:(4-this.turns)+' / 4';
   const label=pick('剩余','Moves');
   const pct=this.flight?1-this.frame/660:1-this.turns/4;
   this.find('track').style.setProperty('--ar',max(0,pct)*100+'%');
   const s=(this.flight?Math.ceil(max(0,660-this.frame)/60)+'s':label)+'　'+count;
   if(s!==this.stamp||this.previousStars!==this.stars){
     this.find('counter').textContent=s;
     if(this.previousStars!==this.stars){
       this.find('stars').innerHTML=stars(this.stars);this.previousStars=this.stars;
     }
     this.stamp=s;
   }
   const tool=this.find('actions').querySelector('[data-arc=tool]');
   if(tool){
     const wait=Math.ceil(this.cool/6)/10;
     const status=this.flight?wait>0?wait.toFixed(1)+' s':this.tool():this.peeked?pick('已透视','Used'):this.tool();
     if(tool.textContent!==status)tool.textContent=status;
     tool.disabled=this.flight?!!this.cool:this.peeked||this.frame<62||!!this.lock;
     tool.style.setProperty('--ready',(1-this.cool/168)*100+'%');
   }
   const notice=this.mode!=='play'?'':this.warningUntil>this.frame?pick('顺序错误','Out of order'):!this.flight?
     this.frame<50?pick('记住位置！','Memorize!'):this.reveal?pick('透视','Peek'):'':this.frame<47?pick('准备起飞','Ready'):'';
   if(notice!==this.last){
     this.last=notice;this.find('notice').textContent=notice;
   }
 }
 show(mode){
   this.mode=mode;this.keys.clear();this.pointer=this.to=null;
   const exit=mode==='exit',pause=mode==='pause',done=mode==='done',play=mode==='play';
   this.find('shell').dataset.phase=mode;
   const title=exit?pick('放弃挑战？','Give up?'):pause?pick('已暂停','Paused'):done?
    this.stars?pick('挑战成功','Cleared!'):pick('挑战结束','Run over'):this.title;
   this.find('panel').querySelector('h2').textContent=title;
   const instruction=this.flight?
      pick('拖动或 A/D 接金卡，撞雷丢 2 张。','Drag or A/D to catch gold. Mines cost 2.')+' '+
       [pick('点护盾或按 J 挡雷。','Tap Shield or J to block mines.'),
        pick('航道会摆动。点磁吸或按 J 吸邻道金卡。','Lanes drift. Tap Magnet or J to pull nearby cards.'),
        pick('点双倍或按 J，短暂让金卡翻倍。','Tap Double or J to briefly double each catch.')][this.rule]:
      pick('记住牌面。4 次机会，配对得星。','Match pairs in 4 tries. One star per pair.')+' '+
       [pick('可点透视或按 H 偷看一次。','Tap Peek or H once to peek.'),
        pick('每回合两张暗牌会交换位置，盯住金框。','Watch the gold frames. Two cards trade places each turn.'),
        pick('按中间图案从左到右配对。','Match in the order shown, left to right.')][this.rule];
   const payout=this.flight?pick('11 秒内收集 5 / 8 / 11 张得 1 / 2 / 3 星。','11s. Catch 5 / 8 / 11 for 1 / 2 / 3 stars.'):
      pick('点牌或按 1–6 翻牌。','Tap cards or press 1–6.');
   const prize=pick('每星 +$200。通关选卡并得 0.4 金币，三星得 1.2 金币。','$200 per star. Clear for a card and 0.4 gold, or 1.2 gold for 3 stars.');
   this.find('how').textContent=exit?pick('放弃后无法领取本次奖励。','Leaving forfeits this reward.'):done?
      this.stars?pick('获得 '+this.stars+' 星，奖励 $'+this.stars*200+'。选一张技能卡带回小队。',this.stars+' ★ · +$'+this.stars*200+'. Pick a skill for your squad.'):
        pick('未获得星星。本次没有技能卡。','No stars this round. No skill card earned.'):
      instruction;
   this.find('pay').textContent=exit||done?'':payout+(play?'':' '+prize);
   const actions=done?button('claim',this.stars?pick('领取奖励','Claim'):pick('返回','Return')):
      exit?button('stay',pick('继续挑战','Stay'))+button('quit',pick('确认放弃','Give up')):
      play?(this.tool()?button('tool',this.tool()):'')+button('pause',pick('暂停','Pause')):
      button(pause?'resume':'go',pause?pick('继续','Resume'):pick('开始挑战','Play'))+button('skip',pick('放弃','Skip'));
   this.find('actions').innerHTML=actions;
   this.hud();
   if(exit)this.confirmAt=this.time+14;
   if(mode==='done'){
     this.result?.(this.stars);
     sound.play(this.stars?'win':'lose');
     this.claimAt=this.time+13;
     if(this.stars)for(let i=0;i<3;i++)this.explode(62+100*i,124,gold);
   }
 }
 act(key){
   if(this.dead)return;
   if(this.mode==='play'){
     if(key==='pause'){this.show('pause');sound.play('back');return}
     if(key==='tool')this.special();
     if(!this.flight&&/^[0-5]$/.test(key))this.flip(+key);
     return;
   }
   if(key==='skip'){this.lastMode=this.mode;this.show('exit');sound.play('back')}
   else if(key==='stay')this.show(this.lastMode);
   else if(key==='go'||key==='resume'){
     sound.play(key==='go'?'start':'select');
     this.show('play');
   }else if((key==='quit'&&this.mode==='exit'&&this.time>=this.confirmAt)||(key==='claim'&&this.mode==='done'&&this.time>=this.claimAt)){
     const n=key==='claim'?this.stars:0;
     this.destroy();
     this.finish(n);
   }
 }
 key(e){
   const s=e.code,enter=['Enter','Space','KeyJ','NumpadEnter'].includes(s);
   if(e.repeat)return s!=='Tab';
   if(s==='Tab')return false;
   if(s==='Escape'||s==='KeyP'){
     this.act(({intro:'skip',exit:'stay',pause:'resume',done:'claim',play:'pause'})[this.mode]);return true;
   }
   if(this.mode!=='play'){
     const actions=this.find('actions');
     if(enter){
       const target=actions.contains(document.activeElement)?document.activeElement:actions.firstElementChild;
       target.click();
     }else if(s.startsWith('Arrow')){
       const list=[...actions.children];
       list[(list.indexOf(document.activeElement)+1)%list.length].focus();
     }
     return true;
   }
   if(s==='Enter'&&this.find('actions').contains(document.activeElement)){document.activeElement.click();return true}
   if(this.flight&&enter||!this.flight&&s==='KeyH'){this.special();return true}
   if(this.flight){
     this.keys.add(s);
     if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(s))this.to=null;
   }else{
     if(enter)this.flip(this.cursor);
     if(/^(Numpad|Digit)[1-6]$/.test(s))this.flip(+s.slice(-1)-1);
     const d={KeyD:1,KeyA:-1,KeyS:3,KeyW:3,ArrowRight:1,ArrowLeft:-1,ArrowDown:3,ArrowUp:3}[s];
     if(d){this.cursor=(this.cursor+d+6)%6;sound.play('move')}
   }
   return true;
 }
 up(code){this.keys.delete(code)}
 blur(){if(this.mode==='play')this.show('pause')}
 destroy(){
   if(this.dead)return;
   this.dead=true;this.ac.abort();this.root.replaceChildren();
 }
 flip(i){
   const b=this.cards[i];
   if(this.lock||this.reveal||this.swap||this.frame<62||b.open)return;
   this.cursor=i;b.open=true;sound.play('move');
   if(this.first===-1){this.first=i;return}
   this.second=i;this.turns++;this.lock=40;
   this.match=this.cards[this.first].value===b.value&&(this.rule!==2||b.value===this.order[this.score]);
 }
 explode(x,y,col){
   for(let i=0;i<18;i++){
     const a=i*PI*2/18,speed=(i%3+2)*.9;
     this.effects.push({x,y,vx:cos(a)*speed,vy:sin(a)*speed,life:23,col:i%3?col:white});
   }
 }
 pairs(){
   if(this.frame===50){for(const b of this.cards)b.open=false;sound.play('reload')}
   if(this.reveal)this.reveal--;
   for(const b of this.cards)b.face=clamp(b.face+(b.open||this.reveal>11?.095:-.095),0,1);
   if(this.swap&&++this.swap.age===45){
     const {a,b}=this.swap;
     [this.cards[a],this.cards[b]]=[this.cards[b],this.cards[a]];
     this.swap=null;
     sound.play('move');
   }
   if(!this.lock)return;
   const a=this.cards[this.first],b=this.cards[this.second];
   if(--this.lock===28){
     if(this.match){
       a.done=b.done=true;this.score++;sound.play('charge');
       for(const i of [this.first,this.second])this.explode(72+i%3*96,i>2?176:64,gold);
     }else{
       if(a.value===b.value)this.warningUntil=this.frame+28;
       sound.play('back');
     }
   }
   if(!this.lock){
     if(!this.match)a.open=b.open=false;
     this.first=-1;
     if(this.score===3||this.turns>=4)this.show('done');
     else if(this.rule===1){
       // Move only hidden unmatched cards, and never exchange identical faces.
       const next=this.swapOrder[this.turns-1].filter(j=>!this.cards[j].done);
       const i=next[0],j=next.find(k=>this.cards[k].value!==this.cards[i].value);
       if(j!=null)this.swap={a:i,b:j,age:0};
     }
   }
 }
 fly(){
   const has=(a,b)=>this.keys.has(a)||this.keys.has(b);
   const dx=this.to==null?5*(+has('KeyD','ArrowRight')-has('KeyA','ArrowLeft')):clamp(this.to-this.x,-5,5);
   this.vx+=(dx-this.vx)*.6;
   this.x=clamp(this.x+this.vx,20,316);
   if(this.blink)this.blink--;
   if(this.cool)this.cool--;
   if(this.active)this.active--;
   for(const m of this.items){
     m.y=200+(this.frame-m.at)*2.98;
     m.x=m.home+m.drift*sin(this.frame*.052+m.offset);
     const magnet=this.active&&this.rule===1&&m.good;
     if(m.hit||m.row===this.caughtRow||abs(m.y-200)>19||abs(m.x-this.x)>(magnet?81:20))continue;
     // Sliding straight to the next card can't trigger a second hit on the same row.
     m.hit=true;this.caughtRow=m.row;
     if(m.good){
       this.explode(m.x,m.y,gold);
       const bonus=this.active&&this.rule===2;
       this.score+=bonus?2:1;this.lastPoint=this.frame+23;this.points=bonus?'+2':'+1';
       sound.play('heal');
     }else if(this.active&&this.rule===0){
       this.explode(m.x,m.y,sky);sound.play('block');
     }else{
       this.explode(m.x,m.y,red);this.score=max(0,this.score-2);this.blink=16;sound.play('hit');
     }
   }
   if(this.frame===660)this.show('done');
 }
 step(){
   this.time++;
   if(this.mode==='play'){
     this.frame++;
     if(this.flight)this.fly();else this.pairs();
   }
   if(this.mode==='play'||this.mode==='done')
     this.effects=this.effects.filter(e=>{e.x+=e.vx;e.y+=e.vy;e.vy+=.1;return --e.life>0});
 }
 tick(_t,ms){
   if(this.dead)return;
   this.acc+=clamp(ms,0,120);
   while(this.acc>=1000/60){this.step();this.acc-=1000/60}
   this.hud();this.draw();
 }
 draw(){
   const c=this.c,play=this.mode==='play',demo=this.mode==='intro';
   const t=this.reduce?0:demo||this.mode==='done'?this.time:this.frame;
   c.drawImage(this.bg,0,0);
   for(let i=0;i<47;i++){
     const x=(i*331+139)%W;
     const y=(i*97+46+t*(this.flight?1+(i%4)*.36:0))%H;
     if(i%7===1)spark(c,x,y,1+round(sin(i+t*.08)),sky);
     else box(c,'#a18de7',x,y,1,this.flight?3:1);
   }
   if(this.flight){
     for(let i=0;i<5;i++){
       const center=48+i*60;
       if(i>0)for(let l=0;l<H;l+=10)box(c,'#dfb8ff4d',center-30,l+t%10,1,5);
       line(c,'#aa84dd',center-5,229,center,225);
       line(c,'#aa84dd',center,225,center+5,229);
     }
     if(demo){
       const shift=sin(t*.045)*5;
       token(c,48,50+shift,true,t);token(c,108,120-shift,false,t);
       token(c,228,130+shift,true,t);token(c,288,51-shift,false,t);
     }else for(const m of this.items)if(!m.hit&&m.y>-18&&m.y<260)token(c,m.x,m.y,m.good,t);
     if(this.active){
       const r=this.rule===1?81:30,col=ruleColor[this.rule];
       glow(c,this.x,198,42,col);
       for(let i=0;i<48;i++){
         const a=PI*i/24+t*.025;
         box(c,i%4?col:white,this.x+r*cos(a),198+30*sin(a),3,2);
       }
       if(this.rule===1)for(const dx of [-1,1])for(let k=0;k<4;k++){
         const x=this.x+dx*(20+(t*.95+15*k)%60);
         line(c,col,x,198,x+dx*5,193,2);line(c,col,x,198,x+dx*5,203,2);
       }
     }
     vessel(c,this.x,200+(demo?sin(t*.08)*3:0),round(this.vx*.65),t);
     if(this.lastPoint>this.frame){
       const y=this.reduce?153:132+this.lastPoint-this.frame;
       const x=round(this.x);
       tile(c,ink,x-12,y-9,24,17,3);
       c.fillStyle=gold;c.textAlign='center';c.textBaseline='middle';c.font='13px Pixel,monospace';
       c.fillText(this.points,x,y);
     }
     if(!this.reduce&&this.blink>0&&this.blink%4<2)box(c,'#e122452c',0,0,W,H);
   }else{
     const drawCard=i=>{
       const b=this.cards[i],swap=this.swap;
       let x=72+i%3*96,y=i>2?176:64;
       const moving=swap&&(i===swap.a||i===swap.b);
       if(moving){
         const j=i===swap.a?swap.b:swap.a;
         const u=clamp((swap.age-10)/34,0,1),v=(1-cos(PI*u))/2;
         const dx=(j%3-i%3)*96,dy=(floor(j/3)-floor(i/3))*112;
         const lean=this.reduce?0:sin(PI*u)*.2;
         x+=dx*v-dy*lean;y+=dy*v+clamp(dx*lean,-12,12);
       }
       const face=demo?(i%2===0?this.order[i/2]: -1):b.face>.5?b.value:-1;
       c.save();c.translate(round(x),round(y+(demo?round(2*sin(t*.046+i)):0)));
       c.scale(this.reduce||demo?1:max(.05,abs(cos(PI*b.face))),1);
       plaque(c,face,b.done,moving||play&&!swap&&this.cursor===i&&this.frame>=62,t);
       if(moving){
         const a=swap.a===i;
         disk(c,ink,0,0,15);disk(c,a?sky:gold,0,0,12);
         c.font='17px Pixel,monospace';c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
         c.fillText(a?'A':'B',0,0);
       }
       c.restore();
     };
     for(let i=0;i<6;i++)if(!this.swap||this.swap.a!==i&&this.swap.b!==i)drawCard(i);
     if(this.swap){drawCard(this.swap.a);drawCard(this.swap.b)}
     if(this.rule===2){
       tile(c,ink,110,106,116,28,5);
       for(const [i,value] of this.order.entries()){
         const x=132+i*36;
         if(i===this.score)tile(c,'#9f3163',x-13,109,26,22);
         motif(c,x,120,value,1);
         if(i<this.score){
           line(c,white,x-6,119,x-2,123,2);line(c,white,x-2,123,x+7,114,2);
         }
         if(i<2){line(c,sky,x+15,117,x+18,120);line(c,sky,x+18,120,x+15,123)}
       }
     }
   }
   if(!this.reduce)for(const e of this.effects)box(c,e.col,e.x,e.y,3,2);
   if(this.mode==='done'||this.mode==='pause'||this.mode==='exit'){
     box(c,this.mode==='done'?'#04041a83':'#080921',0,0,W,H);
     for(let i=0;i<3;i++){
       const b=this.stars>i;
       const y=120+(b?round(sin(t*.073+i)*4):0);
       if(b)glow(c,87+i*81,y,56,'#ff9719');
       c.save();c.translate(85+i*81,y);
       if(!b)c.globalAlpha=.36;
       motif(c,0,0,0,3);c.restore();
     }
   }
 }
}
window.MugenArcade=Arcade;
})();
