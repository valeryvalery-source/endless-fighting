// Eight crossings make a stage. Only the seed and the IDs already visited
// belong in the save. No drawing or selection consumes gameplay randomness.
(()=>{
'use strict';
const {cos,sin,sqrt,hypot,abs,max,min,round,floor,PI}=Math;
const clamp=(v,a,b)=>max(a,min(v,b));
const fmt=n=>String(n).padStart(2,'0');
const t=(zh,en)=>window.I18n?.en?en:zh;
function random(seed){
 let state=seed|0;
 return n=>{
   state=(Math.imul(state,1664525)+1013904223)>>>0;
   return floor((state/4294967296)*n);
 };
}
// A single service junction keeps every possible route combat-heavy.
// Cars and sorties are combat nodes. They never displace the supply stop.
function make(seed,stage,length=8){
 if(length===4)return legacy(seed,stage);
 const roll=random(Math.imul(seed,0x9e3779b1)^Math.imul(stage,0x8f2b7d3b)^0x539ae7);
 const rows=[],car=roll(2)?2:5;
 for(let depth=0;depth<8;depth++){
   const opening=depth===0&&stage===1,final=depth===7;
   const count=opening||final?1:depth===3?5:4+roll(2);
   const kinds=Array(count).fill(final?'boss':'battle');
   if(depth===2||depth===5)kinds[roll(count)]=depth===car?'car':'flight';
   if(depth===3){
     kinds[1]='shop';kinds[3]='mystery';
     if(roll(100)<12)kinds[roll(2)?0:4]='chest';
   }
   const themes=[0,1,2,3,4,5,6,7];
   const row=kinds.map((kind,lane)=>({
     id:stage+'-'+depth+'-'+lane,depth,lane,kind,
     // Keep the original draws and links so a saved path stays reachable.
     // Flight is shortened in the flight clock, not a second time here.
     count:kind==='battle'?round((opening?5:5+roll(6))*2/3):
       ['car','flight'].includes(kind)?5+roll(6):1,
     theme:opening?0:themes.splice(roll(themes.length),1)[0],boss:opening?'zhou':null,
     offset:roll(5)-2,next:[]
   }));
   const prev=rows[depth-1];
   if(prev)for(const node of prev){
     const x=(node.lane+.5)*count/prev.length-.5;
     const span=depth===3||prev.length===1||final?count:2+roll(2);
     const start=clamp(round(x-(span-1)/2),0,count-span);
     node.next=row.slice(start,start+span).map(n=>n.id);
   }
   rows.push(row);
 }
 return rows;
}
// Resume the current four-stop page without rerolling any of its saved nodes.
function legacy(seed,stage){
 const rand=random((seed|0)^Math.imul(stage,0x46879ac5));
 function shuffle(list){
   for(let k=list.length-1;k>0;k--){
     const j=rand(k+1);
     [list[j],list[k]]=[list[k],list[j]];
   }
   return list;
 }
 const rows=[];
 const treasure=rand(2)+1;
 // Keep the legacy lane widths, links and RNG stream for saved itineraries.
 for(let depth=0;depth<3;depth++){
   const fixed=stage===1&&depth===0;
   const kinds=['battle','car','flight','mystery'];
   if(depth===treasure)kinds.push('chest');
   else if(depth===3-treasure)kinds.push('shop');
   else if(rand(2))kinds.push('battle');
   const themes=shuffle([0,1,2,3,4,5,6,7]);
   const row=(fixed?['battle']:shuffle(kinds)).map((kind,lane)=>({
     id:stage+'-'+depth+'-'+lane,depth,lane,kind,
     count:fixed?5:['battle','car','flight'].includes(kind)?5+rand(6):1,
     theme:fixed?0:themes[lane],boss:fixed?'zhou':null,
     offset:rand(7)-3,next:[]
   }));
   // Every lane reaches its nearest two neighbours. The middle may
   // have a third branch. The two edges stay reachable at width changes.
   const prev=rows[depth-1];
   if(prev)for(const node of prev){
     const x=(node.lane+.5)*row.length/prev.length-.5;
     const start=clamp(floor(x),0,row.length-2);
     let a=start,b=start+1;
     if(prev.length===1){a=0;b=row.length-1}
     else if(rand(3)&&a>0&&x-start<=.5)a--;
     else if(rand(3)&&b+1<row.length&&x-start>.5)b++;
     node.next=row.slice(a,b+1).map(n=>n.id);
   }
   rows.push(row);
 }
 // Deal encounters independently of geometry. Non-combat branches are
 // separated by at least one regular battle, even on a two-exit fork.
 const pool=random(Math.imul(seed,0x9e3779b1)^Math.imul(stage,0x8f2b7d3b)^0x539ae7);
 const support=['shop',pool(100)<12?'chest':'mystery'];
 if(pool(2))support.reverse();
 const vehicles=pool(2)?['flight','car']:['car','flight'];
 for(const [depth,row] of rows.entries()){
   if(row.length===1)continue;
   const extras=depth?[vehicles[depth-1],support[depth-1]]:[['car','flight','mystery','shop'][pool(4)]];
   const a=pool(row.length),b=(a+2+pool(row.length-3))%row.length;
   for(const n of row){
     n.kind=(n.lane===a?extras[0]:n.lane===b?extras[1]:null)||'battle';
     n.count=['battle','car','flight'].includes(n.kind)?5+pool(6):1;
   }
 }
 const boss={id:stage+'-3-0',depth:3,lane:0,kind:'boss',count:1,theme:pool(8),offset:0,next:[]};
 for(const n of rows[2])n.next=[boss.id];
 rows.push([boss]);
 return rows;
}
function choices(rows,path=[]){
 let options=rows[0];
 for(let depth=0;depth<path.length;depth++){
   const here=options.find(n=>n.id===path[depth]);
   if(!here||depth+1===rows.length)return [];
   options=rows[depth+1].filter(n=>here.next.includes(n.id));
 }
 return options;
}

const types={
 boss:['首领','Boss','#ff597f','击败守关首领，选取天赋并前往下一页。','Defeat the stage boss, pick a talent and advance.'],
 battle:['战斗','Combat','#ff856f','突破封锁，击败区域首领。','Break the blockade and defeat the boss.'],
 car:['公路追击','Convoy','#ffcd5d','无限机枪，一路冲到公路首领。','Unlimited fire. Drive straight to the boss.'],
 flight:['星际空战','Air raid','#67ecff','一路突围，摧毁敌方旗舰。','Fly through the blockade and destroy the flagship.'],
 mystery:['未知信号','Unknown','#dc9cff','信号源未明。可能是挑战，也可能是埋伏。','This signal may hide a challenge or an ambush.'],
 chest:['漂流宝箱','Treasure','#ffd36a','回收漂流中的物资，充实小队库存。','Salvage supplies from a drifting cache.'],
 shop:['补给站','Market','#79ffbf','停靠空间站，为小队采购补给。','Dock at the station and resupply the squad.']
};
const ink='#080922',white='#fffbea',gold='#ffda63',cyan='#69edff';
function px(c,col,x,y,w=1,h=1){
 c.fillStyle=col;c.fillRect(round(x),round(y),w,h);
}
function disk(c,col,x,y,r){
 for(let j=-r;j<=r;j++){
   const a=floor(sqrt(r*r-j*j));
   px(c,col,x-a,y+j,2*a+1);
 }
}
function walk(c,col,x,y,X,Y,k=1){
 const n=max(abs(X-x),abs(Y-y),1);
 for(let i=0;i<=n;i++)px(c,col,x+(X-x)*i/n,y+(Y-y)*i/n,k,k);
}
function halo(c,col,x,y,r){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
 px(c,g,x-r,y-r,r*2,r*2);
}
function cross(c,col,x,y,r=1){
 px(c,col,x-r,y,2*r+1);px(c,col,x,y-r,1,2*r+1);
 px(c,white,x,y);
}
function canvas(w,h){
 const a=document.createElement('canvas');a.width=w;a.height=h;
 return a;
}
// A side-lit gas giant. Cloud bands and ring particles stay fixed to the
// underlying pixel grid; only nearby stars move while panning the plot.
function planet(c,x,y,r,rand,cold){
 const base=cold?['#8269dc','#5964c8','#36459b','#343273','#202450','#14183b']
   :['#ffb56a','#fa7e69','#cb4c71','#9c416c','#5d3264','#301e50'];
 halo(c,cold?'#534ad9bc':'#fe5c766d',x,y,r*1.65);
 const belt=(sign)=>{
   for(let j=0;j<7;j++){
     if(j===2||j===5)continue;
     const a=r*(1.75+j*.048);
     for(let i=-floor(a);i<a;i++){
       const dy=sign*sqrt(a*a-i*i)*.175-i*.35;
       const col=cold?['#82b2ff','#9d8bec','#5579c8']:['#fca196','#ffa374','#ee5190'];
       px(c,col[j%3]+(sign<0?'66':'c0'),x+i,y+dy,1,1+rand(2));
     }
   }
 };
 belt(-1);disk(c,base[0],x,y,r);
 for(let j=-r+1;j<r;j++){
   const a=floor(sqrt(r*r-j*j)),u=j/r;
   const shade=rand(8)===0?.4:0;
   for(let i=-a+1;i<a;i++){
     const q=i/r;
     const cloud=.19*sin(12*u+q)+.17*sin(32*u-.91*q);
     const light=.33+q*.43+u*.62+q*q*.28+shade+cloud;
     px(c,base[clamp(floor(light*5),0,5)],x+i,y+j);
   }
   if(rand(4)===0)px(c,base[0]+'57',x-a,y+j,1+rand(a));
   if(j>0||a>r*.7)px(c,base[3],x+a,y+j);
 }
 belt(1);
}
function sky(w,h,seed){
 const a=canvas(w,h),c=a.getContext('2d'),rand=random(seed^78347);
 px(c,'#080b24',0,0,w,h);
 const m=min(w,h);
 halo(c,'#2e3693a2',w*.8,h*.65,w*.56);
 for(let j=0;j<320;j++){
   const k=rand(w);
   const y=h*(.77-k/w*.61)+(rand(55)-27)*m/210;
   const r=rand(round(m*.185));
   if(r)halo(c,['#864fa624','#3066c21e','#2a519b2a'][j%3],k,y,r);
 }
 for(let j=0;j<w*h/170;j++){
   const x=rand(w),y=rand(h);
   px(c,['#6175ab','#4c55a6','#66588e','#9896e0','#80b9de'][rand(5)],x,y);
 }
 planet(c,w*.96,h*.083,max(18,round(m*.116)),rand,false);
 planet(c,w*.037,h*.955,max(26,round(m*.18)),rand,true);
 // Distant instrument grid.
 for(let i=0;i<w;i+=28)for(let j=0;j<h;j+=28)px(c,'#91a1f249',i,j);
 return a;
}
const marks={
 boss:[
 '.......3.......','..3...333...3..','..33.33333.33..','..33333333333..','...ooooooooo...',
 '..1wwwwwwwww1..','.1wwwwwwwwwww1.','.1wdddwwwdddw1.','.1wddddwddddw1.','.11wddw1wddw11.',
 '..11ww1d1ww11..','....11www11....','....1w1w1w1....','....2222222....'
 ],
 battle:[
 'w2...........2w','w12.........21w','.w12.......21w.','..w12.....21w..','...w12...21w...','....w12.21w....','.....w121w.....',
 '......w1w......','.....21w12.....','..3.21w.w12.3..','...31w...w13...','..o33.....33o..','.oo..3...3..oo.','33...........33'
 ],
 car:[
 '....3333333....','...3wwwwwww3...','..31d22222d13..','..31ddddddd13..','.w33333333333w.','w2111111111112w','2222w1111111222',
 '2www2dddddd2ww2','2www2dddddd2ww2','211112222221112','122223333322221','.dd2.......2dd.','.dd2.......2dd.'
 ],
 flight:[
 '.......w.......','......1w1......','......1w1......','.....21w12.....','.....2ww12.....','...2.1oo11.2...','...211oo1122...',
 '..211wooo1122..','.21111ooo11112.','2112221w1222212','12..211w112..21','2...22www22...2','.....33.33.....','.....oo.oo.....'
 ],
 mystery:[
 '....wwwww....','..ww11111ww..','.w112222211w.','.w12.....211w','.w12.....211w','..2....2211w.',
 '......2111w..','.....211ww...','.....212.....','.....222.....','.............','.....www.....','.....111.....','.....222.....'
 ],
 chest:[
 '..33333333333..','.3www33333www3.','33o1o32223o1o33','312223222322213','312223333322213','333333www333333',
 '211113www311112','2122233d3322212','312223333322213','312223222322213','w3333333333333w','.ooooooooooooo.'
 ],
 shop:[
 '...333333333...','..31ww11ww113..','.31ww11ww11w13.','.31ww11ww11w13.','31ww11ww11ww113','11ww11ww11ww111',
 '.2ww22ww22ww22.','..2ddddddddd2..','..21wwwdd11w2..','..21ww1dd1122..','..21111dd1122..','.3333333333333.','.2222222222222.'
 ]
};
function emblem(c,kind){
 const rows=marks[kind],colors={1:types[kind][2],2:({boss:'#a52258',battle:'#db4659',flight:'#348bc6',mystery:'#a043d5',chest:'#c4722b',shop:'#34a578',car:'#ef7942'})[kind],w:white,3:gold,o:'#fe6b3e',d:'#334983'};
 rows.forEach((row,j)=>{
   for(let i=0;i<row.length;i++)if(row[i]!=='.')px(c,colors[row[i]],i-floor(row.length/2),j-floor(rows.length/2));
 });
}


function badge(c,node,rad,time,hot,on,done){
 const color=types[node.kind][2];
 const rim=done?'#82f7c7':on?gold:hot?color:'#6376ad';
 if(!hot&&!done&&!on)c.globalAlpha=.71;
 if(hot||on)halo(c,rim+'5c',0,0,rad*2.28);
 // A cut-corner beacon with luminous caps and a deep glass core.
 const oct=(col,r,y=0)=>{
   const a=round(r*.58);
   px(c,col,-a,y-r,2*a+1,2*r+1);
   for(let j=a+1;j<=r;j++){
     const h=r+a-j;
     px(c,col,j,y-h,1,2*h+1);px(c,col,-j,y-h,1,2*h+1);
   }
 };
 oct(ink,rad+1,2);oct(ink,rad+1);oct(rim,rad);
 oct(on?'#91552b':hot?'#36456f':'#202d56',rad-1);
 oct('#0d1033',rad-3);
 const scale=clamp(rad/13,.7,1.6);
 c.save();c.scale(scale,scale);emblem(c,node.kind);c.restore();
 if(on||hot){
   const a=round(rad*.5);
   px(c,white,-a,-rad,2*a);px(c,rim,-3,rad-1,7);
 }
 if(done){
   disk(c,ink,rad-2,-rad+2,5);
   walk(c,rim,rad-5,-rad+1,rad-3,-rad+3,2);
   walk(c,rim,rad-3,-rad+3,rad+1,-rad-1,2);
 }
 if(on){
   const d=rad+4+round(sin(time*.095));
   for(const i of [-1,1])for(const j of [-1,1]){
     px(c,gold,d*i-(i>0?5:0),j*d,7,2);
     px(c,gold,d*i,j*d-(j>0?5:0),2,7);
   }
 }
}
function rail(c,a,b,t,style){
 const dx=b.x-a.x,dy=b.y-a.y,n=max(2,round(hypot(dx,dy)/[5.5,6,4,2][style]));
 const col=['#6071a7','#93d9ff','#60edb7','#ffcd53'][style],size=style?3:2;
 for(let i=0;i<n;i++){
   const p=(i+(style===3?t%16/16:0))/n;
   const x=a.x+p*dx,y=a.y+p*dy;
   px(c,col,x-1,y-1,size,size);
   if(style===3&&i%6===0)px(c,white,x-1,y,3);
 }
}
function drawShip(c,faction,time,lean){
 if(window.MugenSquadron)MugenSquadron.pilot(c,faction,time,lean);
 else emblem(c,'flight');
}
// The briefing uses the actual district art rather than a second copy.
function postcard(node,seed){
 const scene=canvas(640,360),c=scene.getContext('2d');
 c.imageSmoothingEnabled=false;
 if(node.kind==='flight'&&window.MugenFlyover){
   MugenFlyover.draw(c,640,360,0,node.theme,true);
 }else if(node.kind==='shop'&&window.MugenInk){
   px(c,'#0e102c',0,0,640,360);
   c.save();c.scale(3,3);c.translate(-286,4);MugenInk.stall(c,0,'sam');c.restore();
 }else if(window.MugenScene){
   MugenScene.draw(c,{width:640,platforms:[],theme:node.theme,seed},0,0);
 }else c.drawImage(sky(320,180,seed),0,0,640,360);
 const a=canvas(192,108);a.getContext('2d').drawImage(scene,0,0,192,108);
 return a;
}
function dossier(c,state,time){
 const node=state.active;
 c.imageSmoothingEnabled=false;c.drawImage(state.scene,0,0);
 const drift=round(sin(time*.065)*2);
 if(node.kind==='mystery'){
   px(c,'#130b2fb0',0,0,192,108);
   halo(c,'#cb79ffca',96,54,52);
   for(let j=0;j<12;j++){
     const a=j*PI/6+time*.008;
     cross(c,white,96+42*cos(a),54+34*sin(a),j%3===0?2:1);
   }
   c.save();c.translate(96,55+drift);c.scale(3,3);emblem(c,'mystery');c.restore();
 }else if(node.kind==='flight'){
   c.save();c.translate(96,74+drift);c.scale(1.75,1.75);drawShip(c,state.opts.faction,time,0);c.restore();
   if(window.MugenSquadron)for(const x of [47,145]){
     c.save();c.translate(x,23-drift);MugenSquadron.drone(c,0,time,.2);c.restore();
   }
 }else if(node.kind==='chest'){
   halo(c,'#ffd782dd',96,70,43);
   c.save();c.translate(96,69+drift);c.scale(3,3);emblem(c,'chest');c.restore();
   for(let j=0;j<9;j++)cross(c,gold,60+j*9,39+((j*17+floor(time*.26))%48));
 }else if(node.kind==='car'){
   px(c,'#18233f',0,74,192,34);px(c,'#6ebdde',0,74,192);
   for(let i=0;i<8;i++)px(c,white,i*38-floor(time*.85)%38,91,21,2);
   c.save();c.translate(96,77+drift);c.scale(3,3);emblem(c,'car');c.restore();
 }else if(node.boss==='zhou'&&window.ZhouArt?.boss){
   const k=time%152;
   c.save();c.translate(110,98);c.scale(-.88,.88);
   ZhouArt.boss(c,{age:time,tell:k>=80&&k<104?104-k:0,wind:24,swing:k>=104&&k<120?120-k:0});
   c.restore();
 }else if(['battle','boss'].includes(node.kind)&&window.MugenBeasts&&!node.boss){
   c.save();c.translate(102,96);c.scale(-.8,.8);MugenBeasts.draw(c,{type:32+state.finalTheme,age:time},time);c.restore();
 }
}
const label=k=>t(...types[k]);
const sector=n=>window.MugenRoute?t(...MugenRoute.places[n.theme]):label(n.kind);
const btn=(key,text)=>'<button type="button" data-atlas="'+key+'">'+text+'</button>';
class Atlas{
 static make=make;
 static choices=choices;
 constructor(parent,opts){
   this.opts=opts;
   this.path=opts.path.slice();this.rows=make(opts.seed,opts.stage,opts.routeLength);
   this.nodes=this.rows.flat();this.lookup=new Map(this.nodes.map(n=>[n.id,n]));
   this.available=choices(this.rows,this.path);
   this.depth=this.path.length;this.step=this.depth+1;
   this.frame=0;this.zoom=1;this.cx=.5;this.cy=.5;this.travel=0;
   this.route=this.available[0];this.previews=new Map();
   const root=this.root=document.createElement('section');
   root.className='at-shell';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
   root.setAttribute('aria-labelledby','at-title');
   root.innerHTML=`<div class="at-console">
     <header>
       <div class="at-title"><canvas width="24" height="24"></canvas><div>
        <small>M U G E N</small><div id="at-title">${t('航行星图','Star chart')}</div></div>
       </div>
       <div class="at-stage">
        <strong>${t('阶段 ','STAGE ')}${fmt(opts.stage)}</strong>
        <div class="at-bars">${this.rows.map((r,i)=>'<i class="'+(i===this.depth?'at-now':i<this.depth?'at-done':'')+'"></i>').join('')}</div>
        <span>${this.step} / ${this.rows.length}</span>
       </div>
       <div class="at-wallet"><b>$${opts.cash}</b><b><i class="mk-coin" aria-label="${t('金币','Gold')}"></i>${opts.coins}</b></div>
       ${btn('exit',t('保存退出','Save & exit'))}
     </header>
     <div class="at-field">
       <div class="at-plot">
         <canvas class="at-sky" aria-hidden="true"></canvas>
         ${this.nodes.map(n=>'<button type="button" data-node="'+n.id+'" aria-label="'+(n.depth+1)+' · '+label(n.kind)+' · '+sector(n)+'"></button>').join('')}
         ${this.rows.map((_,i)=>'<span class="at-row'+(i===this.depth?' at-mark':'')+'">0'+(i+1)+'</span>').join('')}
         ${btn('zoom','+')}
       </div>
       <div class="at-key">
        ${Object.keys(types).filter(k=>this.nodes.some(n=>n.kind===k)).map(k=>'<span><canvas width="17" height="17" data-symbol="'+k+'"></canvas>'+label(k)+'</span>').join('')}
       </div>
     </div>
     <aside>
       <div class="at-details" aria-live="polite">
         <div class="at-ident"><span></span><b></b></div>
         <canvas width="192" height="108" class="at-scene"></canvas>
         <div class="at-meta"><strong></strong><em></em></div>
         <p></p>
       </div>
       <div class="at-controls">
         <span>${t('方向键选路　回车出发','Arrows to select · Enter to launch')}</span>
         ${btn('go','')}
         ${btn('pack',t('背包','Pack'))}
       </div>
     </aside>
   </div>`;
   parent.append(root);
   const q=s=>root.querySelector(s);
   this.plot=q('.at-plot');this.c=q('.at-sky').getContext('2d');
   this.dossier=q('.at-scene').getContext('2d');
   this.heading=q('.at-ident span');this.serial=q('.at-ident b');
   this.name=q('.at-meta strong');this.count=q('.at-meta em');this.details=q('.at-details p');
   if(opts.coop){
     q('[data-atlas=pack]')?.remove();
     q('[data-atlas=exit]').textContent=t('退出组队','Leave crew');
   }
   this.btn=q('[data-atlas=go]');this.zoomButton=q('[data-atlas=zoom]');
   this.rowNames=[...root.querySelectorAll('.at-row')];
   this.buttons=[...root.querySelectorAll('[data-node]')];
   for(const b of root.querySelectorAll('[data-symbol]')){
     const c=b.getContext('2d');c.translate(8,8);emblem(c,b.dataset.symbol);
   }
   const emblemCtx=q('.at-title canvas').getContext('2d');
   for(let j=0;j<56;j++){
     const a=j*PI/28;
     px(emblemCtx,'#3d7aaf',12+9*cos(a),12+9*sin(a));
   }
   for(let j=-4;j<=4;j++){
     const r=round(11-abs(j)*2.5);
     px(emblemCtx,j>0?'#218fd2':cyan,12+j,12-r,1,2*r+1);
     px(emblemCtx,j>0?'#218fd2':cyan,12-r,12+j,2*r+1);
   }
   disk(emblemCtx,ink,12,12,3);disk(emblemCtx,gold,12,12,2);
   this.choose(this.route,true);
   this.resize();
   this.bind();
   this.observer=new ResizeObserver(()=>this.resize());
   this.observer.observe(this.plot);
 }
 resize(){
   if(this.dead)return;
   const {clientWidth:w,clientHeight:h}=this.plot;
   if(!w||!h)return;
   this.width=w;this.height=h;
   // Bound canvas resolution on large monitors without shrinking phone targets.
   const density=clamp(min(w/419,h/288),1.22,4);
   this.w=this.c.canvas.width=round(w/density);
   this.h=this.c.canvas.height=round(h/density);
   this.c.imageSmoothingEnabled=false;
   this.radius=clamp(round(min(this.h/(this.rows.length*2.52),this.w/15)),6,22);
   this.backdrop=sky(this.w,this.h,this.opts.seed+this.opts.stage);
   this.layout();
 }
 layout(){
   const w=this.w,h=this.h,z=this.zoom;
   const reach=(1-1/z)*.5;
   this.cx=clamp(this.cx,.5-reach,.5+reach);
   this.cy=clamp(this.cy,.5-reach,.5+reach);
   this.positions=new Map();
   const hit=min(this.height*.86/this.rows.length*z,this.width*.169,max(this.radius*2.65*this.width/w,44));
   this.plot.style.setProperty('--at-hit',round(hit)+'px');
   this.plot.classList.toggle('at-pan',z>1);
   let n=0;
   for(const [i,row] of this.rows.entries()){
     const v=.072+(this.rows.length-1-i)*.773/(this.rows.length-1);
     const yp=50+100*(v-this.cy)*z;
     this.rowNames[i].style.top=yp+'%';
     for(const node of row){
       const u=row.length===1?.5:.113+.785*node.lane/(row.length-1);
       const x=50+100*(u-this.cx)*z,y=yp+node.offset*.26*z;
       const button=this.buttons[n++];
       button.style.left=x+'%';button.style.top=y+'%';
       this.positions.set(node.id,{x:round(x*w/100),y:round(y*h/100),u,v});
     }
   }
   this.paint();
 }


 paint(){
   const {c,w,h,positions,frame,opts}=this;
   if(!positions)return;
   c.drawImage(this.backdrop,0,0);
   for(let i=0;i<25;i++){
     const x=((i*173+49)%263)*w/263,y=((i*83+13)%241)*h/241;
     if(sin(i+frame*.036)>.62)cross(c,'#8793da',x,y);
   }
   const home=this.depth?positions.get(this.path[this.depth-1]):
    {x:round(w*(.5+(.5-this.cx)*this.zoom)),y:round(h*(.5+(.9-this.cy)*this.zoom))};
   const next=positions.get(this.route.id);
   for(const n of this.nodes){
     if(this.path.includes(n.id))continue;
     for(const id of n.next)rail(c,positions.get(n.id),positions.get(id),frame,0);
   }
   for(let i=1;i<this.depth;i++)rail(c,positions.get(this.path[i-1]),positions.get(this.path[i]),frame,2);
   for(const n of this.available)rail(c,home,positions.get(n.id),frame,n===this.route?3:1);
   for(const n of this.nodes){
     const pos=positions.get(n.id);
     c.save();c.translate(pos.x,pos.y);
     badge(c,n,this.radius,frame,this.available.includes(n),n===this.active,this.path.includes(n.id));
     c.restore();
   }
   const u=this.travel*this.travel*(3-2*this.travel),dx=next.x-home.x,dy=next.y-home.y;
   const x=round(home.x+dx*u),y=round(home.y+dy*u+sin(frame*.07));
   const scale=clamp(this.radius/13,.68,1.38);
   c.save();c.translate(x,y);c.scale(scale,scale);
   if(this.motion)c.rotate(Math.atan2(dx,-dy)*sin(u*PI));
   drawShip(c,opts.faction,frame,0);c.restore();
   if(u>.7)halo(c,'#a4f8ffad',x,y,round((u-.69)*110));
   dossier(this.dossier,this,frame);
 }
 choose(node,init=false){
   if(!node||this.dead||this.motion)return;
   this.active=node;
   const allowed=this.available.includes(node);
   if(allowed)this.route=node;
   const type=types[node.kind],done=this.path.includes(node.id);
   if(!this.previews.has(node.id)){
     this.previews.set(node.id,postcard(node,this.opts.seed+node.depth*47+node.lane));
   }
   this.scene=this.previews.get(node.id);
   this.finalTheme=window.MugenRoute?.make(this.opts.stage,node.count-1,node).theme??node.theme;
   this.root.style.setProperty('--at-type',type[2]);
   this.heading.textContent=label(node.kind);
   this.serial.textContent=fmt(node.depth+1)+' · '+String.fromCharCode(65+node.lane);
   this.name.textContent=sector(node);
   this.count.textContent=allowed?(node.kind==='boss'?'BOSS':node.count>1?t(node.count+' 场景',node.count+' rooms'):t('事件','Event')):
    done?t('已完成','Cleared'):t('预览','Preview');
   this.details.textContent=node.boss==='zhou'?t('穿过港口，迎战守在出口的周姐。','Cross the docks and face Sister Zhou at the exit.'):t(type[3],type[4]);
   this.btn.disabled=!!this.opts.coop?.side;
   this.btn.textContent=this.opts.coop?.side?t('等待房主选路','Host picks route'):allowed?t('出发　▶','Launch  ▶'):t('返回当前航线','Return to route');
   this.buttons.forEach((b,j)=>{
     b.setAttribute('aria-pressed',String(node===this.nodes[j]));
     b.tabIndex=this.available.includes(this.nodes[j])?0:-1;
   });
   if(!init){
     window.sound?.play('move');
     this.center();
   }
 }
 center(){
   if(this.zoom>1){
     const {u,v}=this.positions.get(this.active.id);
     this.cx=u;this.cy=v;this.layout();
   }else this.paint();
 }
 magnify(){
   this.zoom=this.zoom===1?1.6:1;
   this.zoomButton.textContent=this.zoom>1?'−':'+';
   this.zoomButton.setAttribute('aria-label',this.zoom>1?t('缩小','Zoom out'):t('放大','Zoom in'));
   if(this.zoom>1)this.center();
   else this.layout();
 }
 launch(){
   if(this.opts.coop?.side)return;
   if(this.motion||this.dead)return;
   if(this.active!==this.route){this.choose(this.route);return}
   if(this.zoom>1)this.magnify();
   this.motion=true;this.btn.textContent=t('航行中…','In transit…');
   window.sound?.play('launch');
   if(this.opts.reduce)this.commit();
 }
 commit(){
   if(this.dead||this.sent)return;
   this.sent=true;
   this.opts.onPick(this.route);
 }
 action(key){
   if(this.motion||this.dead)return;
   if(key==='go')this.launch();
   else if(key==='zoom')this.magnify();
   else if(key==='pack'&&!this.opts.coop)this.opts.onPack();
   else if(key==='exit')this.opts.onExit();
 }
 bind(){
   this.zoomButton.setAttribute('aria-label',t('放大','Zoom in'));
   this.root.onclick=e=>{
     if(this.motion||this.dead)return;
     const b=e.target.closest('button');
     if(!b)return;
     if(e.detail&&this.dragged){this.dragged=false;return}
     if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('button')!==b)return;
     if(b.dataset.node)this.choose(this.lookup.get(b.dataset.node));
     else this.action(b.dataset.atlas);
   };
   this.root.onpointerdown=e=>{
     this.dragged=false;
     if(this.motion||this.zoom===1||!this.plot.contains(e.target)||e.target.closest('[data-atlas]'))return;
     this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,u:this.cx,v:this.cy};
   };
   this.root.onpointermove=e=>{
     const d=this.drag;
     if(!d||e.pointerId!==d.id||this.motion)return;
     const x=d.x-e.clientX,y=d.y-e.clientY;
     if(!this.dragged){
       if(hypot(x,y)<6)return;
       this.root.setPointerCapture(d.id);this.dragged=true;
     }
     this.cx=d.u+x/(this.width*this.zoom);this.cy=d.v+y/(this.height*this.zoom);this.layout();
   };
   this.root.onpointerup=this.root.onpointercancel=this.root.onlostpointercapture=()=>{this.drag=null};
   this.plot.onwheel=e=>{
     e.preventDefault();
     if(!this.motion&&(e.deltaY<0)===(this.zoom===1))this.magnify();
   };
 }
 key(e){
   if(e.repeat||this.motion||this.dead)return true;
   const code=e.code,active=document.activeElement;
   const focus=this.root.contains(active)?active:null;
   const a=this.available;
   let i=a.indexOf(this.route);
   if(['ArrowLeft','ArrowUp','KeyA','KeyW'].includes(code))i--;
   else if(['ArrowRight','ArrowDown','KeyD','KeyS'].includes(code))i++;
   else if(/^Digit[1-5]$/.test(code)){
     i=Number(code.slice(-1))-1;if(i>=a.length)return true;
   }else if(code==='Tab'){
     const items=[...this.root.querySelectorAll('button')].filter(b=>b.tabIndex===0);
     const target=items[(items.indexOf(active)+(e.shiftKey?-1:1)+items.length)%items.length];
     if(target.dataset.node)this.choose(this.lookup.get(target.dataset.node));
     target.focus({preventScroll:true});return true;
   }else if(['Enter','NumpadEnter','Space','KeyJ'].includes(code)){
     if(focus?.dataset.atlas&&code!=='KeyJ')this.action(focus.dataset.atlas);
     else this.launch();
     return true;
   }else if(code==='Escape'){
     if(this.zoom!==1)this.magnify();
     else if(this.active!==this.route)this.choose(this.route);
     else this.action('exit');
     return true;
   }else if(['KeyB','KeyZ'].includes(code)){
     this.action({KeyB:'pack',KeyZ:'zoom'}[code]);return true;
   }else return false;
   this.choose(a[(i+a.length)%a.length]);
   this.btn.focus({preventScroll:true});return true;
 }
 up(){}
 blur(){this.drag=null}
 tick(t,ms){
   if(this.dead||this.opts.reduce)return;
   const dt=clamp(ms,0,100);
   this.elapsed=(this.elapsed||0)+dt;
   if(this.motion){
     this.travel=min(1,this.travel+dt/540);
     if(this.travel>=1){this.commit();return}
   }
   const frame=floor(this.elapsed/33)*2;
   if(this.frame!==frame){this.frame=frame;this.paint()}
 }
 destroy(){
   if(this.dead)return;
   this.dead=true;this.observer.disconnect();this.root.remove();
 }
}
window.MugenAtlas=Atlas;
})();
