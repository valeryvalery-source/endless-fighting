// The depot owns equipment. This panel keeps only the currently inspected item
// and temporary drag state so a cancelled touch can never change a loadout.
(() => {
'use strict';
const {pick}=I18n;
const ink='#080825',gold='#ffda58',white='#ffffeb';
function brush(c){
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
  function line(x,y,X,Y,color,w=1){
    const steps=Math.max(Math.abs(X-x),Math.abs(Y-y),1);
    for(let i=0;i<=steps;i++)box(x+(X-x)*i/steps,y+(Y-y)*i/steps,w,w,color);
  }
  function star(x,y,r,color){
    box(x-r,y,1+2*r,1,color);box(x,y-r,1,1+2*r,color);box(x,y,1,1,white);
  }
  function bevel(x,y,w,h,color,r=2){
    box(x+r,y,w-2*r,h,color);box(x,y+r,w,h-2*r,color);
  }
  return {box,line,star,bevel};
}
// Pixel rucksacks use different frame shapes, insignia and side pockets.
function bag(c,role,accent,t){
 const {box:b,line:l,star,bevel:v}=brush(c),light='#edfcff',steel='#8fa0cd';
 const shadow={blade:'#1d3766',fist:'#643243',gun:'#4f4831',bow:'#174341',orbit:'#47275e'}[role];
 const body={blade:'#34528b',fist:'#a45146',gun:'#847349',bow:'#317067',orbit:'#684989'}[role];
 const seam='#161530';
 c.clearRect(0,0,88,64);
 for(let x=17;x<78;x+=6)b(x,58,4,1,accent+'55');
 b(20,55,49,3,ink);
 c.save();c.translate(0,Math.round(Math.sin(t*.058)));
 const shell=(x,y,w,h,color)=>{
   v(x-2,y-2,w+4,h+4,ink,3);v(x,y,w,h,color);
   b(x+2,y,w-4,1,steel);b(x+1,y+2,1,h-5,'#ffffff31');b(x+2,y+h-3,w-4,3,'#0c09287a');
 };
 if(role==='blade'){
   for(const s of [-1,1]){
     const x=44+s*28;
     l(x,7,44,42,ink,6);l(x+1,7,44,42,accent,4);l(x+1,7,44,42,white,1);
     l(x-5*s,11,x-s*3,13,shadow,4);
     l(x-12*s,10,x,22,ink,4);l(x-12*s,10,x,22,gold,2);
     b(x,6,5,3,gold);
   }
 }else if(role==='bow'){
   for(let i=0;i<3;i++){
     const x=57+i*8,y=4+(i-1)*(i-1)*5;
     l(x,y,48,39,ink,4);l(x+1,y,49,39,white,2);
     b(x-1,y-2,4,8,accent);b(x-3,y+2,3,6,accent);b(x,y-1,1,5,white);
   }
   l(15,42,10,24,ink,5);l(10,24,24,4,ink,5);
   l(16,42,11,24,gold,3);l(11,24,25,4,gold,3);
 }else if(role==='gun'){
   b(59,4,7,32,ink);b(61,5,4,23,steel);b(61,3,4,5,gold);
   shell(54,12,11,26,shadow);
   for(let y=15;y<25;y+=3)b(56,y,7,1,ink);
   b(18,6,2,14,steel);b(17,5,4,3,accent);shell(14,14,14,19,body);
 }else if(role==='fist'){
   for(let i=0;i<2;i++){
     const x=13+i*41;
     shell(x,10,22,22,body);shell(x-2,17,7,10,shadow);
     for(let k=0;k<4;k++)v(x+k*5,8+k%2,5,7,gold,1);
     b(x+1,21,20,2,accent);
   }
 }else {
   for(const x of [14,68]){
     const y=9+Math.round(2*Math.sin(t*.08+x));
     v(x-3,y-1,12,13,ink,3);v(x-1,y,8,10,accent,2);
     b(x,y+1,3,4,light);b(x,y+15,5,6,accent);star(x+6,y-3,2,accent);
   }
 }
 // Shoulder harness and external pockets.
 shell(36,7,16,15,body);v(39,10,10,9,ink,1);
 shell(21,15,46,40,shadow);
 for(const x of [15,63]){
   shell(x,32,10,21,body);b(x,38,10,3,ink);b(x+3,37,4,5,gold);b(x+1,45,8,1,shadow);
 }
 shell(25,22,38,30,body);
 shell(22,16,44,19,body);
 b(25,19,38,1,accent);b(25,28,38,3,shadow);
 shell(33,34,22,18,shadow);
 b(34,38,20,1,accent);b(47,38,2,4,light);
 for(const x of [27,56]){
   b(x-1,16,7,37,ink);b(x,16,5,36,seam);b(x+1,16,1,34,'#414361');
   b(x-1,28,7,7,gold);b(x,30,5,2,ink);b(x,44,5,2,steel);
 }
 v(34,15,20,17,seam,3);v(36,16,16,14,accent,3);v(37,17,14,12,ink);
 if(role==='blade'){
   l(39,26,47,18,accent,2);l(38,22,43,27,white,2);
 }else if(role==='gun'){
   for(let x=40;x<=46;x+=3){b(x,20,2,6,accent);b(x,19,1,2,white);b(x,26,2,1,gold)}
 }else if(role==='bow'){
   l(39,26,47,18,white,2);b(43,18,6,2,accent);b(47,18,2,6,accent);b(39,24,3,3,accent);
 }else if(role==='orbit')star(44,23,5,accent);
 else{b(40,22,8,5,accent);for(let x=40;x<=46;x+=2)b(x,19,1,4,white)}
 for(let i=0;i<3;i++)b(37+i*5,45,3,2,i<=Math.floor(t/13)%4?accent:body);
 if(t%90<20)star(60,29,3,white);
 c.restore();
}
// Also used by merchant shelves. Keep the tile transparent at 112 × 56.
const crystals={
 fire:['#ff753b','#ffcf49','#b22347'],
 ice:['#6af1ff','#e6fdff','#3964c9'],
 volt:['#ffdc39','#ffff9a','#ef6530'],
 toxin:['#77ff76','#d1ffa2','#229b73'],
 void:['#d589ff','#ffc1ff','#8345e8']
};
function element(c,id,t=0){
 const [a,b,d]=crystals[id]||crystals.void;
 c.save();c.translate(56,28);
 const {box,line,star,bevel}=brush(c);
 const g=c.createRadialGradient(0,0,6,0,0,28);
 g.addColorStop(0,a+'44');g.addColorStop(1,a+'00');
 box(-28,-28,56,56,g);
 const shadow=(x,y,X,Y)=>{line(x-2,y-2,X-2,Y-2,d,5);line(x-1,y-1,X-1,Y-1,a,3);line(x,y,X,Y,b)};
 if(id==='fire'){
   const wobble=Math.round(Math.sin(t*.22));
   for(let y=0;y<34;y++){
     const k=y<19?y/19:Math.sqrt(1-((y-19)/15)**2),r=Math.round(k*15);
     const x=y<19?Math.round((19-y)*.24)+wobble:0;
     box(x-r,y-17,2*r+2,2,d);
     if(r>1)box(x-r+2,y-18,2*r-1,2,a);
     if(y>11){const w=Math.round((y-10)*.5*k);box(-w,y-16,2*w+1,2,b)}
   }
   line(-12,-6,-11,6,a,3);line(-11,-3,-8,9,a,3);line(12,-5,10,7,a,3);
   line(0,4,-3,12,white,4);box(0,10,4,4,white);
 }else if(id==='ice'){
   for(let i=0;i<6;i++){
     const s=Math.sin(i*Math.PI/3),q=Math.cos(i*Math.PI/3);
     shadow(0,0,18*s,18*q);
     for(const k of [-1,1])shadow(8*s,8*q,13*s+5*k*q,13*q-5*k*s);
   }
   star(0,0,4,white);
 }else if(id==='volt'){
   for(let y=0;y<36;y++){
     const n=y<19,k=n?y:y-19;
     const x=n?-5-k*.55:0-k*.42,w=n?17-k*.21:14-k*.75;
     box(x,y-17,Math.ceil(w)+3,3,d);box(x+1,y-18,Math.ceil(w),2,a);
     box(x+2,y-17,Math.max(1,Math.floor(w*.27)),1,b);
   }
   box(-11,-2,24,4,a);box(-13,0,16,2,b);
 }else if(id==='toxin'){
   bevel(-15,-11,30,23,d,6);bevel(-13,-13,26,23,a,5);
   box(-8,-13,15,2,b);box(-12,-8,2,6,b);
   for(const x of [-9,3])bevel(x,-3,7,7,ink,1);
   box(-1,4,3,3,d);box(-7,8,15,7,d);
   for(const x of [-7,-1,5])box(x,8,4,5,a);
   const h=Math.round((t/3)%7);bevel(13,-13-h,5,5,b,1);box(-18,6+h,3,3,a);
 }else{
   for(let i=0;i<3;i++)for(let n=0;n<20;n++){
     const theta=i*2*Math.PI/3+t*.038+n*.107,r=5+n*.62;
     box(r*Math.cos(theta)-2,r*Math.sin(theta)-2,6,6,n>13?a:d);
   }
   bevel(-7,-7,15,15,ink,4);star(0,0,4,b);
 }
 const x=22+Math.round(Math.cos(t*.13)*2);
 star(-x,-8,t%42<12?3:1,b);star(x,7,t%54<8?3:1,a);c.restore();
}

// Render on the same 56 × 28 grid as the consumables, even in the tiny HUD.
function meleeIcon(c,id,t){
 const spec=MugenGear.blades[id],edge=spec.color;
 const metal='#556393',lit='#badaff',dark='#282d59';
 c.save();c.scale(2,2);
 const {box:b,line:l,star:s}=brush(c);
 const sword=(lo,hi,w)=>{
   const hilt=id==='knife'?16:13,y=18;
   l(lo,y+2,hilt,y,ink,5);l(lo+1,y+3,hilt,y+1,metal,3);
   for(let x=lo+1;x<hilt;x+=3)b(x,y+3-Math.floor((x-lo)*.22),1,3,lit);
   const top=hi-hilt;
   for(let j=0;j<=top;j++){
     const x=hilt+j,v=y-Math.round(13*j/top);
     const u=Math.round(w*Math.min(1,(top-j)/7));
     b(x,v-u-1,1,2*u+3,ink);
     b(x,v-u,1,2*u+1,edge);
     if(u>1)b(x,v-u+1,1,u,id==='great'?dark:white);
     if(u>2)b(x,v-u,1,1,lit);
     if(id==='great'&&u>2){
       b(x,v,1,2,metal);b(x,v+u-1,1,1,white);
       if(j%5<2)b(x,v-u+1,1,3,edge);
     }
   }
   l(hilt-3,12,hilt+2,23,ink,4);l(hilt-2,13,hilt+2,23,lit,2);
   l(hilt-1,13,hilt+3,23,metal,1);b(hilt-1,17,5,5,dark);b(hilt,18,3,3,edge);
   b(hilt,18,2,1,white);b(lo,21,2,2,gold);
   s(hi-2,4,t%54<13?3:1,edge);
 };
 if(id==='axe'){
   l(5,21,41,5,ink,5);l(6,22,42,6,metal,3);l(7,22,42,6,white);
   l(22,16,39,8,edge);l(4,21,6,24,gold,2);
   for(let x=10;x<=19;x+=3)b(x,22-Math.round((x-8)*.45),2,4,dark);
   for(let n=0;n<24;n++){
     const x=n+26,k=(n-12)/12,tip=23-Math.round(k*k*8);
     const y=5+Math.floor(Math.abs(k)*11);
     b(x,y-1,1,tip-y+3,ink);b(x,y,1,tip-y,metal);
     b(x,y,1,2,lit);b(x,tip-6,1,3,dark);
     b(x,tip-3,1,4,edge);b(x,tip-1,1,1,white);
   }
   l(28,1,45,3,ink,4);l(29,2,44,4,edge,2);
   b(34,5,8,7,dark);b(35,6,6,5,metal);b(36,7,4,3,gold);s(38,8,t%50<12?4:1,white);
 }else if(id==='great')sword(2,52,6);
 else if(id==='plasma')sword(4,50,3);
 else sword(7,42,3);
 c.restore();
}

// A small icon alphabet for the pack and merchants, drawn at 2× native pixels.
function drawItem(c,id,t){
 if(Object.hasOwn(MugenGear.blades,id)){meleeIcon(c,id,t);return}
 const row=MugenLocker.stock[id];
 if(!row&&id!=='ruler'||id==='ammo'){MugenInk.card(c,id,t);return}
 const a=row?.color||'#94e4ff',dark='#0b0a24',mid='#45527e',lit='#cde5ff',low='#272542';
 c.save();c.scale(2,2);c.translate(28,14);
 const {box:b,line:l,star:s,bevel:v}=brush(c);
 const plate=(x,y,w,h,col,r=2)=>{
   v(x-1,y-1,w+2,h+2,dark,r);
   v(x,y,w,h,col,r);b(x+r,y,w-2*r,1,lit);b(x+r,y+h-2,w-2*r,2,'#05083063');
 };
 const bolt=(x,y)=>{b(x-1,y-1,3,3,dark);b(x,y,1,1,white)};
 const plus=(x,y)=>{b(x-1,y-3,3,7,white);b(x-3,y-1,7,3,white)};
 if(row?.group==='potions'){
   const n=Object.values(MugenLocker.stock).filter(x=>x.group==='potions').indexOf(row);
   const w=[8,6,9,6,8,7,9][n],r=n%3===0?3:n%3===1?2:5;
   plate(-3,-12,6,4,'#f4974d',1);b(-3,-9,6,5,mid);b(-1,-9,3,4,a);
   plate(-w,-6,2*w,17,mid,r);
   v(-w+1,-5,2*w-2,15,a,r);
   b(-w+2,-4,2*w-4,4,low);b(-2,-7,4,4,low);
   b(-w+1,0,2*w-2,1,white);b(-w+2,-3,1,7,lit);b(-w+3,-4,2,2,white);
   b(-4,8,7,1,'#03093048');
   if(n===0||n===1)plus(0,4);
   else for(const j of [-1,1])l(0,7,j*3,3,white,2);
   b(-4,-9,8,1,lit);b(-3,-8,6,1,mid);
   const y=Math.floor(t/7)%5;
   b(1,-2-y,1,1,white);b(-1,3-y,2,1,lit);
 }else if(row?.part){
   const heavy=id.endsWith('H');
   const slab=(x,y,w,h)=>{
     plate(x,y,w,h,heavy?'#965646':mid,1);
     b(x+1,y+1,w-2,2,a);b(x+1,y+1,1,h-3,lit);
     if(heavy)b(x+2,y+3,w-4,2,'#f28538');
   };
   if(row.part==='head'){
     plate(-11,-10,21,20,mid,5);slab(-6,-10,13,6);
     b(-6,-3,17,7,dark);b(-4,-2,13,3,a);b(0,-2,7,1,white);
     slab(-2,4,10,5);slab(-11,-2,5,7);bolt(-9,1);
     b(-6,-6,3,2,lit);b(9,4,1,3,a);
   }else if(row.part==='body'){
     plate(-9,-10,18,21,mid,2);v(-5,-11,10,5,dark,2);
     for(const d of [-1,1]){
       slab(d===1?6:-14,-9,8,9);
       slab(d===1?1:-8,-4,7,9);bolt(5*d,1);
     }
     slab(-6,5,12,5);b(-1,-5,2,7,a);
   }else for(const d of [-1,1]){
     c.save();c.translate(7*d,0);
     if(row.part==='legs'){
       slab(-4,-11,9,11);slab(-3,1,7,10);slab(-4,-3,9,7);bolt(0,0);
     }else if(row.part==='arms'){
       slab(-5,-10,11,8);slab(-4,-2,9,12);
       b(-1,3,4,4,a);for(let j=-3;j<5;j+=2)b(j,7,1,3,dark);
     }else{
       slab(-4,-7,8,14);slab(-4,4,12,6);b(-4,9,12,2,dark);
       b(-1,0,4,1,lit);b(-1,2,4,1,lit);
     }
     c.restore();
   }
 }else if(id==='arrow'||id==='dart'||id==='ruler'){
   const n=id==='arrow'?3:1;
   for(let j=0;j<n;j++){
     const dy=(j-(n-1)/2)*4;
     if(id==='ruler'){
       for(let p=0;p<5;p++)l(-18,7+p,17,p-9,p===0?white:p===4?dark:lit);
       for(let p=0;p<13;p++)b(-17+p*2.6,8-p*1.18,1,p%3?1:2,mid);
     }else{
       l(-15,6+dy,16,-6+dy,dark,3);l(-15,6+dy,16,-6+dy,lit);
       for(let k=0;k<5;k++)b(13+k,-7+dy,5-k,5-k,k===4?white:a);
       l(-13,6+dy,-17,4+dy,a,2);l(-13,6+dy,-15,9+dy,a,2);
     }
   }
 }else if(id==='coil'){
   plate(-15,-4,30,9,mid);
   for(let i=-10;i<=10;i+=4){l(i,-9,i-5,8,dark,4);l(i,-8,i-4,7,a,2);b(i,-8,2,3,white)}
   slabCap();
   function slabCap(){for(const x of [-17,12])plate(x,-7,5,15,lit,1)}
 }else if(row.group==='items'){
   plate(-3,-10,6,6,mid);plate(-8,-6,17,17,a,4);
   l(-3,-10,6,-10,lit,2);l(6,-9,10,0,lit,2);
   for(const x of [-3,2])b(x,-5,1,13,low);
   for(const y of [-2,3])b(-7,y,15,1,low);
   b(-5,-5,3,2,white);b(-1,-9,2,3,a);
 }else{
   if(id==='servo'||id==='brace'){
     for(let j=-1;j<=1;j+=2){l(-12,j*9,11,-j*9,dark,5);l(-12,j*9,11,-j*9,lit,3)}
   }
   if(id==='lens')plate(-16,-4,32,9,mid);
   if(id==='knot')for(let j=-1;j<=1;j+=2)plate(j*9-6,-7,12,14,a,5);
   plate(-10,-10,20,20,a,5);plate(-7,-7,14,14,low,4);
   if(id==='clock'){l(0,-5,0,0,white);l(0,0,4,2,white)}
   else if(id==='seal'){plus(0,0);b(-1,0,3,6,gold)}
   else if(id==='lens'){s(0,0,5,a);b(-1,-1,3,3,'#ff5432')}
   else{for(let i=0;i<5;i++)b(-5+i,-i,11-2*i,i*2+1,a);b(-2,-1,3,2,white)}
   b(-6,-7,3,2,white);
 }
 if(t%100<23)s(12,-8,2,a);
 c.restore();
}

const roster=h=>I18n.cast.find(a=>a.id===h.id);
const btn=(key,text,cls='',props='')=>'<button type="button" data-pack="'+key+'" class="'+cls+'" '+props+'>'+text+'</button>';
const art=id=>'<canvas data-pk-ink="'+id+'" width="112" height="56"></canvas>';
const weaponArt=(h,id)=>art(id==='side'?h.id:id==='knife'?h.meleeId:id);
const tabs=[['武器','Weapons'],['元素','Elements'],['技能','Skills'],['道具','Items'],['护甲','Armor'],['永恒','Relics'],['试招','Moves']];
const ammoIcon='<i class="pk-ammo" aria-hidden="true"></i>';
const tone=ok=>sound.play(ok?'charge':'back');
class Pack {
 constructor(cab){
   this.cab=cab;this.g=cab.run;this.d=this.g.depot;this.i=this.g.coop?.side??this.g.slot;
   this.tab=0;this.focus='';this.pending='';this.vacant=-1;this.msg='';
   this.frozen=[...cab.root.children].filter(n=>!n.inert);
   for(const n of this.frozen)n.inert=true;
   const el=this.el=document.createElement('div');
   el.className='pk-shell'+(cab.io.reduce?' still':'');
   el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
   el.setAttribute('aria-label',pick('战术背包','Field pack'));
   cab.root.append(el);
   el.addEventListener('click',e=>{
     const b=e.target.closest('[data-pack]');
     if(!b||b.disabled||this.drag)return;
     e.stopPropagation();
     // Some touch browsers dispatch a synthetic mouse click to a replacement
     // tile after pointerup. It must not undo the selection or equip twice.
     if(e.detail&&(b.dataset.pkItem||b.dataset.pkBlade||performance.now()<this.ignoreClicksUntil))return;
     if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pack]')!==b)return;
     this.act(b.dataset.pack);
   });
   el.addEventListener('pointerdown',e=>this.down(e));
   el.addEventListener('pointermove',e=>this.move(e));
   el.addEventListener('pointerup',e=>this.release(e));
   for(const name of ['pointercancel','lostpointercapture'])
     el.addEventListener(name,e=>{if(e.pointerId===this.drag?.pointer)this.cancel()});
   this.render();
 }
 get h(){return this.g.heroes[this.i]}
 get data(){return this.d.pack(this.i)}
 portrait(h,n){
   const a=roster(h),pct=Math.max(0,Math.ceil(h.hp/h.maxHp*100));
   return btn('hero:'+n,this.cab.io.portrait(a.i)+
     '<span><strong>'+a.name+'</strong><i style="--hp:'+pct+'%"></i>'+
     '<small><b>HP '+Math.ceil(h.hp)+'/'+h.maxHp+'</b><b>'+ammoIcon+MugenGear.read(h).label+'</b></small></span>',
     'pk-member'+(n===this.i?' chosen':''),(this.g.coop&&n!==this.i?'disabled ':'')+'aria-pressed="'+(n===this.i)+'"');
 }
 head(p){
   const e=p.elements.find(a=>a.id===p.element);
   const leave=this.g.coop&&!this.cab.merchant?
     btn('leave',pick('整备完成','Ready')+icon('next'),'pk-depart gold'):
     this.cab.initialPack?
     btn('leave',pick('进入星图','Star map')+icon('next'),'pk-depart gold'):
     btn('leave','<span>'+pick('返回','Return')+'</span> ×','pk-close','aria-label="'+pick('关闭背包','Close pack')+'"');
   const style=this.g.styles&&window.MugenStyles?.get(this.h);
   const details=style?btn('style',pick('天赋','Talents')+' · '+pick(...style.name)+
    '<b>'+this.g.styles.total(this.i)+'</b>'+icon('next'),'pk-style',
    'style="--flow:'+style.color+'" aria-keyshortcuts="T" title="'+pick('查看流派与天赋','View build and talents')+'"'):'<p>'+p.perk+'</p>';
   return '<div class="pk-band"><canvas width="88" height="64" data-pk-ink="bag"></canvas>'+
     '<div><h2>'+pick('战术背包','Field pack')+'<b>'+p.role+'</b></h2>'+details+'</div>'+
     '<aside><span>$ '+this.d.cash+'</span><span><i></i>'+this.d.coins+'</span></aside>'+
     leave+'</div>'+
     '<div class="pk-party">'+this.g.heroes.map((h,n)=>this.portrait(h,n)).join('')+'</div>'+
     '<div class="pk-tools"><nav>'+[0,6,1,2,3,4,5].map(n=>btn('tab:'+n,pick(...tabs[n]),n===this.tab?'chosen':'','aria-pressed="'+(n===this.tab)+'"')).join('')+'</nav>'+
     (e?'<span style="color:'+e.color+'">'+art('e-'+e.id)+e.name+'</span>':'')+'</div>';
 }
 item(p,id,n){
   const held=p.current===id,chosen=this.pending===id,slot=n>=0;
   if(id==='empty'){
     const marked=this.vacant===n;
     return btn('vacant:'+n,'<small>0'+(n+1)+'<em>'+pick('武器 ','Weapon ')+(n+1)+'</em></small>'+
      '<strong>＋</strong><span>'+pick('未装备','Empty')+'</span>',
      'pk-weapon pk-vacant'+(marked?' picked':''),
      'data-pk-slot="'+n+'" aria-pressed="'+marked+'"');
   }
   const title=this.d.weapon(this.i,id).name;
   return btn('item:'+id,
     (slot?'<small>0'+(n+1)+'<em>'+(held?pick('手持','Held'):pick('武器 ','Weapon ')+(n+1))+'</em></small>':'')+
     weaponArt(this.h,id)+'<span>'+title+'</span>',
     'pk-weapon'+(held?' held':'')+(chosen?' picked':''),
     'data-pk-item="'+id+'" data-pk-slot="'+n+'" aria-pressed="'+chosen+'"');
 }
 quickBlades(p){
   const slot=p.slots.indexOf('knife'),empty=p.slots.indexOf('empty');
   const to=this.vacant>=0?this.vacant:slot>=0?slot:empty>=0?empty:1;
   const locked=this.d.kits[this.i].bladeLocked;
   const hint=!locked?(this.confirm?pick('再按一次确认，本局无法更换','Tap again to lock for this run'):
     pick('每人四选一，首次出发锁定默认款','Pick one each. Defaults lock at departure.')):
     slot<0&&empty<0?
     pick('替换 02 · 原武器移至备用栏','Replaces 02 · Old weapon goes to reserve'):
     pick('点击装备至武器栏 0','Tap to equip in slot 0')+(to+1);
   const tile=b=>{
     const fitted=slot>=0&&b.id===this.h.meleeId;
     const name=pick(b.zh,b.en),step=b.id==='knife'?pick('滑步','Step'):pick('翻滚','Roll');
     const blocked=locked&&b.id!==this.h.meleeId,confirm=this.confirm?.id===b.id;
     const label=blocked?pick('已锁定','Locked'):confirm?pick('确认选择','Confirm'):step+' · '+pick('配重 ','Wt ')+b.weight;
     return btn('equip:'+b.id,art(b.id)+'<span>'+name+'</span><small>'+label+'</small>',
       'pk-switch'+(fitted?' fitted':'')+(confirm?' confirming':''),
       'style="--edge:'+b.color+'" data-pk-blade="'+b.id+'" aria-pressed="'+fitted+'"'+(blocked?' disabled':''));
   };
   const title=locked?pick('本局近战','Blade'):pick('近战选择','Blade');
   return '<div class="pk-instruction"><b>'+title+'</b><span>'+hint+'</span></div>'+
     '<div class="pk-quick">'+Object.values(MugenGear.blades).map(tile).join('')+'</div>';
 }
 arms(p){
   const trial=MugenGear.blades[this.confirm?.id],id=trial?'knife':this.pending||p.current;
   const w=trial?{...this.d.damageStats(this.h,trial,MugenGear.bladeBoost(this.h)),
     name:pick(trial.zh,trial.en),description:pick(...trial.note)}:this.d.weapon(this.i,id);
   const spare=p.reserve.filter(k=>k!=='knife');
   const held=id===p.current,l=this.g.locker,k=l.kits[this.i],cost=l.price(this.i);
   const growth=this.g.styles?.growth??1,attack=this.h.load.attack*growth;
   const pct=Math.round(attack*100);
   const mult=w.pellets>1?'×'+w.pellets:'';
   const {light,heavy}=w;
   const values=[[pick('轻击','Light'),light+mult],[pick('满蓄','Heavy'),heavy+mult],[pick('距离','Reach'),w.range],[pick('次/秒','Hits/s'),w.rate]];
   const key=id==='rail'?'coils':MugenGear.usesAmmo(this.h,id)?'rounds':
     id==='side'&&this.h.system==='bow'?'arrows':null;
   const ammo=key?MugenGear.read(this.h,id).label+'/'+MugenGear.limits(this.h)[key]:'';
   const disabled=!trial&&held;
   const title=trial?pick('确认选择','Confirm blade'):held?pick('手持中','In hand'):pick('立即手持','Draw now');
   return '<section class="pk-inventory">'+
     '<div class="pk-instruction"><b>'+pick('武器配装','Loadout')+'</b><span>'+
      (this.pending?pick('点目标位置互换，再点原位取消','Tap destination to swap or source to cancel'):
       this.vacant>=0?pick('点选武器装入空位','Tap a weapon to fill this slot'):pick('拖拽或依次点按武器与目标位','Drag or tap a weapon and slot'))+'</span></div>'+
     '<div class="pk-slots">'+p.slots.map((k,j)=>this.item(p,k,j)).join('')+'</div>'+
     this.quickBlades(p)+
     (spare.length?'<div class="pk-storage"><b>'+pick('备用武器','Reserve')+' · '+spare.length+'</b>'+
     '<div class="pk-reserve">'+spare.map(k=>this.item(p,k,-1)).join('')+'</div></div>':'')+'</section>'+
     '<section class="pk-detail"><h3>'+w.name+'　'+ammo+'</h3><p>'+w.description+'</p>'+
     '<div class="pk-stats">'+values.map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>'+
     '<div class="pk-rank">'+pick('攻击 ','ATK ')+pct+'% · Lv.'+k.rank+
     (this.g.styles?'<b>'+pick('含全队 ×','Incl. team ×')+Number(growth.toFixed(2))+'</b>':'')+'</div>'+
     btn('upgrade',cost==null?pick('强化已满','Max power'):pick('强化伤害 ','Boost ')+Math.round(attack*(.5+.2*(k.rank+1))/(.5+.2*k.rank)*100)+'% · $'+cost,'pk-up',cost==null||cost>this.d.cash?'disabled':'')+
     '<div class="pk-note" role="status">'+this.msg+'</div>'+btn('draw',title,'pk-use',disabled?'disabled':'')+'</section>';
 }
 melee(){
   const h=this.h,b=MugenGear.blades[this.focus||h.meleeId];
   const locked=this.d.kits[this.i].bladeLocked;
   const blocked=locked&&b.id!==h.meleeId;
   const active=locked&&b.id===h.meleeId&&h.knife&&!h.rulerMode;
   const label=blocked?pick('本局已锁定其他武器','Another blade locked'):active?pick('已装备 · 手持中','Equipped'):
     locked?pick('立即手持','Draw now'):this.confirm?pick('再次确认 · 本局不可更换','Confirm · Final for this run'):pick('本局选择这把武器','Choose for this run');
   const {light,heavy}=this.d.damageStats(h,b,MugenGear.bladeBoost(h));
   const rows=[
     [pick('伤害','Damage'),light,heavy],
     [pick('削韧 / 硬直','Poise / Stun'),b.poise+' / '+b.stun,b.heavyPoise+' / '+b.heavyStun],
     [pick('耐力消耗','Stamina'),b.cost,b.heavyCost],
     [pick('距离','Reach'),b.range,b.range+b.extension],
     [pick('起手 / 收招','Start / End'),b.start+' / '+(b.interval-b.start-1),b.heavyStart+' / '+(b.heavyInterval-b.heavyStart-1)]
   ];
   const tile=k=>btn('blade:'+k.id,
     '<span>'+pick(k.zh,k.en)+'</span>'+art(k.id)+
     '<small>'+pick('配重 ','Weight ')+k.weight+'　'+(k.id===h.meleeId?pick('已选','Fitted'):pick(k.id==='knife'?'滑步':'翻滚',k.id==='knife'?'Step':'Roll'))+'</small>',
     'pk-melee'+(k===b?' picked':''),'aria-pressed="'+(k===b)+'" style="--edge:'+k.color+'"');
   return '<section class="pk-blades">'+Object.values(MugenGear.blades).map(tile).join('')+'</section>'+
     '<section class="pk-blade-detail" style="--edge:'+b.color+'">'+
       '<div class="pk-blade-sample"><canvas width="242" height="156" data-pk-ink="swing"></canvas>'+
       '<div><h3>'+pick(b.zh,b.en)+'</h3><p>'+pick(...b.note)+'</p></div></div>'+
       '<table><thead><tr><th>'+pick('动作帧','Frames')+'</th><th>'+pick('轻击','Light')+'</th><th>'+pick('满蓄','Heavy')+'</th></tr></thead><tbody>'+
       rows.map(([k,a,d])=>'<tr><th>'+k+'</th><td>'+a+'</td><td>'+d+'</td></tr>').join('')+'</tbody></table>'+
       btn('equip:'+b.id,label,'pk-use',active||blocked?'disabled':'')+
     '</section>';
 }
 preview(c,frame){
   const b=MugenGear.blades[this.focus||this.h.meleeId];
   const loop=frame%(b.heavyInterval+44),n=loop-27;
   const move=n>=0&&n<b.heavyInterval,charging=loop<27;
   const action=move?{key:'K',knife:true,meleeId:b.id,time:n,start:b.heavyStart,length:b.heavyInterval}:null;
   const hero={...this.h,hp:1,face:1,action,charge:charging?loop/27:move?1:0,charging,ground:true,
     fieldKnife:b.color,meleeId:b.id,fieldGun:false,sprinting:false,rollT:null,slideT:null,
     route:action?'K':'',chargeWalking:false,vx:0,rulerMode:false};
   c.save();c.translate(92,151);
   drawFighter(c,hero.id,move||charging?'heavy':'idle',frame,move?n/b.heavyInterval:0,hero);
   c.restore();
 }
 supplies(){
   const i=this.i,l=this.g.locker,k=l.kits[i];
   const id=this.focus||k.quick.find(Boolean)||Object.keys(k.stacks)[0];
   const row=id&&l.info(i,id),n=k.quick.indexOf(id);
   const tile=(id,key,tag)=>btn(key,'<small>'+tag+'</small>'+(id?art(id)+'<b>'+l.info(i,id).name+' ×'+k.stacks[id]+'</b>':'<span>＋</span>'),'pk-tile'+(id&&id===this.focus?' picked':''));
   const bag=Object.keys(k.stacks).filter(q=>!k.quick.includes(q));
   const available=n>=0&&l.usable(i,id);
   const desc=row?(n<0?pick('选一个快捷栏装入。','Choose a quick slot.'):available?'':id==='rescue'?pick('仅可用于倒地队员。','For a fallen hero.'):row.group==='items'?pick('需要战斗中有敌人。','Requires an active enemy.'):pick('当前无需使用。','Not needed right now.')):'';
   const effects=Object.keys(k.buffs).map(q=>l.info(i,q).name+' '+Math.ceil(k.buffs[q]/60)+'s').join('　');
   return '<section><div class="pk-instruction"><b>'+pick('快捷道具','Quick items')+'</b><span>'+pick('限每种一件 · 三个快捷栏','One each · 3 quick slots')+'</span></div>'+
    '<div class="pk-rack">'+k.quick.map((id,j)=>tile(id,id?'inspect:'+id:'empty:'+j,'0'+(j+1))).join('')+'</div>'+
    '<div class="pk-instruction"><b>'+pick('储物格','Storage')+' · '+bag.length+'</b><span>'+effects+'</span></div>'+
    (bag.length?'<div class="pk-rack">'+bag.map(id=>tile(id,'inspect:'+id,'')).join('')+'</div>':'<p class="pk-empty">'+pick('购买手雷或药水后，空余道具栏将自动填充。','Purchased grenades and potions fill open slots automatically.')+'</p>')+'</section>'+
    '<section class="pk-detail">'+(row?'<h3>'+row.name+'</h3><p>'+row.description+'</p>'+
     '<div class="pk-assign">'+[0,1,2].map(j=>btn('set:'+id+':'+j,(j===n?pick('卸下','Clear'):pick('装入','Slot '))+(j+1))).join('')+'</div>'+
     '<div class="pk-note" role="status">'+(this.msg||desc)+'</div>'+
     btn('use:'+n,pick('立即使用','Use now'),'pk-use',available?'':'disabled'):
     '<p role="status">'+(this.msg||pick('前往星图上的补给站购买道具。','Visit a Market node on the star chart to buy items.'))+'</p>')+'</section>';
 }
 armor(){
   const i=this.i,l=this.g.locker,k=l.kits[i],stats=this.h.load;
   const slots=[...MugenLocker.parts,['equipment','装备','Gear']];
   const id=this.focus||k.owned[0],row=id&&l.info(i,id);
   const active=Object.values(k.worn).includes(id);
   const tile=(id,tag,slot)=>btn(id?'inspect:'+id:'empty:'+slot,'<small>'+tag+'</small>'+(id?art(id)+'<b>'+l.info(i,id).name+'</b>':'<span>＋</span>'),'pk-tile'+(id&&id===this.focus?' picked':''));
   const spare=k.owned.filter(id=>!Object.values(k.worn).includes(id));
   const values=[[pick('负重','Load'),stats.weight],[pick('移速','Speed'),stats.speed],[pick('减伤','Armor'),stats.defense],[pick('抗硬直','Poise'),stats.poise]];
   return '<section><div class="pk-rack">'+slots.map(([s,z,e])=>tile(k.worn[s],pick(z,e),s)).join('')+'</div>'+
    (spare.length?'<div class="pk-rack pk-spares">'+spare.map(id=>tile(id,pick('备用','Spare'))).join('')+'</div>':'')+'</section>'+
    '<section class="pk-detail"><h3>'+ (row?row.name:pick('护甲与装备','Armor and gear'))+'</h3><p>'+(row?row.description:pick('护甲越重，防御越高，受击硬直越短。每点负重降低 1.5% 移速。','Heavy armor reduces damage and stagger. Each point of load costs 1.5% speed.'))+'</p>'+
    '<div class="pk-stats">'+values.map(([m,v],j)=>'<div><small>'+m+'</small><b>'+(j?Math.round(v*100)+'%':v)+'</b></div>').join('')+'</div>'+
    '<div class="pk-note">'+(stats.heavy?pick('重装中 · 无法疾跑','Heavy armor · Sprint disabled'):this.msg||pick('每个部位可穿戴一件。','One item per slot.'))+'</div>'+
    (row?btn('wear:'+id,active?pick('卸下','Remove'):pick('穿戴','Equip'),'pk-use'):'')+'</section>';
 }
 archive(){
   const l=this.g.locker;
   return '<div class="pk-gallery"><h3>'+pick('永恒收藏','Eternal collection')+'　'+l.collection.length+' / '+MugenLocker.relics.length+'</h3>'+
    '<div class="pk-rack">'+MugenLocker.relics.map(q=>{
      const got=l.collection.includes(q),row=l.info(this.i,q);
      return '<article class="pk-tile'+(got?'':' locked')+'">'+art(q)+'<b>'+row.name+'</b><p>'+(got?row.description:pick('未获得','Unclaimed'))+'</p></article>';
    }).join('')+'</div><p>'+pick('商人和宝箱极少出现永恒物品。收藏保存在本机，下次探险依然可见。','Rare finds from shops and chests. Your collection carries over to future runs on this device.')+'</p></div>';
 }

 elements(p){
   const view=p.elements.find(e=>e.id===(this.focus||p.element))||p.elements[0];
   const active=p.element===view.id,locked=!view.owned;
   return '<section class="pk-crystals">'+p.elements.map(e=>btn('element:'+e.id,
     art('e-'+e.id)+'<span>'+e.name+'</span><small>'+(e.id===p.element?pick('已激活','Active'):e.owned?pick('已拥有','Owned'):pick('未获得','Locked'))+'</small>',
     (e.id===view.id?'picked ':'')+(e.owned?'':'locked'),'style="--stone:'+e.color+'"')).join('')+'</section>'+
     '<section class="pk-detail"><h3 style="color:'+view.color+'">'+view.name+'</h3><p>'+view.description+'</p>'+
     '<div class="pk-note" role="status">'+(locked?pick('在商店寻找这枚元素。','Look for this element in stores.'):this.msg)+'</div>'+
     btn('attune:'+view.id,active?pick('已激活','Active'):locked?pick('未获得','Locked'):pick('激活元素','Activate'),'pk-use',active||locked?'disabled':'')+'</section>';
 }
 skills(){
   const h=this.h,a=MugenSquad.kit(h.id);
   const learned=Object.keys(h.book).filter(k=>h.book[k]&&MugenDepot.cards[k]?.max===3).map(k=>this.d.info(this.i,k));
   const buttons=[['L',a.skill,(h.cdMax/60).toFixed(1)+'s','skill'],['U',a.ult,Math.floor(h.energy)+'%','ult']];
   return '<section class="pk-abilities"><h3>'+a.role+' · '+this.data.perk+'</h3>'+buttons.map(([key,name,num,icon])=>
     '<article><b>'+key+'</b>'+art(icon)+'<div>'+name+'<small>'+(key==='U'?pick('充能','Energy'):pick('冷却','Cooldown'))+' · '+num+'</small><p>'+(key==='U'?a.ultInfo:a.skillInfo)+'</p></div>'+btn('demo:'+key.toLowerCase(),pick('预览','View')+' ▶','lg-enter')+'</article>').join('')+'</section>'+
     '<section class="pk-book" tabindex="0"><h3>'+pick('成长卡','Training cards')+' · '+learned.length+'</h3>'+
     (learned.length?learned.map(c=>'<div>'+art(c.id)+'<div>'+c.name+' <b>Lv.'+c.current+'</b><p>'+c.now+'</p></div></div>').join(''):
     '<p>'+pick('在商店学习技能，或去游戏厅赢取卡包。相同的卡牌可以升级。','Learn skills at shops or win packs in the arcade. Duplicate cards increase their level.')+'</p>')+'</section>';
 }
 render(focus='',top=false){
   const p=this.data;
   this.el.style.setProperty('--class',p.color);
   this.el.innerHTML='<div class="pk-board">'+this.head(p)+'<div class="pk-body pk-pane'+this.tab+'">'+
     (this.tab===0?this.arms(p):this.tab===1?this.elements(p):this.tab===2?this.skills():this.tab===3?this.supplies():this.tab===4?this.armor():this.tab===6?this.melee():this.archive())+'</div></div>';
   this.inks=[...this.el.querySelectorAll('[data-pk-ink]')].map(a=>[a.getContext('2d'),a.dataset.pkInk]);
   this.paint(this.frame||0);
   if(top)this.el.scrollTop=0;
   const target=this.el.querySelector('[data-pack="'+focus+'"]:enabled')||this.el.querySelector('.pk-weapon.held,.pk-crystals .picked')||this.el.querySelector('.pk-tools .chosen');
   if(target)target.focus({preventScroll:true});
 }
 paint(frame){
   for(const [c,id] of this.inks){
     c.clearRect(0,0,c.canvas.width,c.canvas.height);
     if(id==='bag')bag(c,this.h.system,this.data.color,frame);
     else if(id==='swing')this.preview(c,frame);
     else if(id.startsWith('e-'))element(c,id.slice(2),frame);
     else drawItem(c,id,frame);
   }
 }
 tick(t){
   const f=this.cab.io.reduce?0:Math.floor(t/80)*5;
   if(this.frame!==f){this.frame=f;this.paint(f)}
 }
 act(key){
   const [action,id,n]=key.split(':'),l=this.g.locker;
   sound.unlock();
   if(action==='draw'&&this.confirm){this.act('equip:'+this.confirm.id);return}
   if(action!=='equip')this.confirm=null;
   if(action==='demo'){this.cab.panel=new MugenLegends(this.cab,this.h.id,id);return}
   if(action==='leave'){sound.play('back');this.cab.closePack();return}
   if(action==='style'&&this.g.styles){sound.play('select');this.cab.inspectDraft(this.i);return}
   this.msg='';
   if(action==='hero'||action==='tab'){
     if(action==='hero'){if(this.g.coop)return;this.i=Number(id)}
     else this.tab=Number(id);
     this.pending=this.focus='';this.vacant=-1;sound.play('select');
     this.render(key,true);return;
   }
   if(action==='blade'){this.focus=id;sound.play('move')}
   else if(action==='equip'){
     // Require a second intentional input even after a drag. Do not
     // displace a weapon until a valid choice has been confirmed.
     const to=n===undefined?this.confirm?.id===id?this.confirm.to:this.vacant:Number(n);
     if(!this.d.kits[this.i].bladeLocked&&this.confirm?.id!==id){
       this.confirm={id,to};sound.play('move');
       this.render('equip:'+id);return;
     }
     this.confirm=null;
     const ok=this.d.armBlade(this.i,id,to);tone(ok);
     this.pending='';this.vacant=-1;
     key=(this.tab===6?'blade:':'equip:')+id;
   }else if(action==='upgrade'){
     const ok=l.upgrade(this.i);
     this.msg=ok?pick('强化成功','Upgraded'):pick('无法强化','Cannot upgrade');
     tone(ok);
   }else if(action==='inspect'){this.focus=id;sound.play('move')}
   else if(action==='empty'){
     if(this.tab===3&&this.focus)tone(l.assign(this.i,this.focus,Number(id)));
     else{this.msg=pick('先选取道具或装备。','Pick an item first.');sound.play('back')}
   }
   else if(action==='set'){tone(l.assign(this.i,id,Number(n)));this.focus=id}
   else if(action==='use'){
     const item=l.kits[this.i].quick[Number(id)];
     const ok=l.use(this.i,Number(id));tone(ok);this.focus='';
     this.msg=ok?pick('已使用 ','Used ')+l.info(this.i,item).name:pick('无法使用','Unavailable');
     if(ok){
       this.render(key);
       const card=this.el.querySelector('.pk-member.chosen');
       if(card&&!this.cab.io.reduce){
         const glow=MugenLocker.stock[item].color;
         card.animate([{boxShadow:'inset 0 0 1.4em '+glow,borderColor:glow},
           {boxShadow:'inset 0 0 .4em '+glow,borderColor:glow,offset:.7},
           {boxShadow:'inset 0 0 0 transparent'}],{duration:2200});
       }
       return;
     }
   }else if(action==='wear'){tone(l.wear(this.i,id));this.focus=id}
   else if(action==='vacant'){
     if(this.pending){this.swap(this.pending,Number(id));return}
     this.vacant=this.vacant===Number(id)?-1:Number(id);sound.play('move');
   }else if(action==='item'){
     if(this.vacant>=0){this.swap(id,this.vacant);return}
     const idx=this.data.slots.indexOf(id);
     if(this.pending&&id!==this.pending&&idx!==-1){
       this.swap(this.pending,idx);return;
     }
     this.pending=id===this.pending?'':id;sound.play('move');
   }else if(action==='element'){
     this.focus=id;sound.play('move');
   }else if(action==='attune'){
     tone(this.d.attune(this.i,id));key='element:'+id;
   }else if(action==='draw'){
     key='item:'+this.pending;
     if(this.pending&&this.d.draw(this.i,this.pending)){
       this.pending='';tone(true);
     }else tone(false);
   }
   this.render(key);
 }
 swap(id,n){
   this.confirm=null;
   const ok=this.d.move(this.i,id,n);
   this.pending='';this.vacant=-1;
   this.msg=ok?pick('已更新切换顺序','Swap order updated'):pick('无法移动到这里','Invalid slot');
   tone(ok);this.render('item:'+id);
 }
 down(e){
   const b=e.target.closest('[data-pack]');
   if(!b||b.disabled||this.drag||e.button!==0)return;
   this.ignoreClicksUntil=0;
   const id=b.dataset.pkBlade?'knife':b.dataset.pkItem;
   if(!id){
     // A completed drag may suppress the next click on mobile. Act on release
     // only over the original control; a native pan sends pointercancel.
     // Opening a different panel waits for the native click so the same
     // finger cannot also press whatever appears underneath on that panel.
     if(e.pointerType==='touch'&&!['leave','style'].includes(b.dataset.pack)&&document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pack]')===b)
       this.drag={pointer:e.pointerId,x:e.clientX,y:e.clientY,b};
     return;
   }
   if(e.pointerType==='touch'&&this.hit(e)!==b)return;
   e.preventDefault();
   this.el.setPointerCapture(e.pointerId);
   this.drag={pointer:e.pointerId,x:e.clientX,y:e.clientY,b,id};
 }
 hit(e){return document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pk-slot],[data-pk-blade]')}
 move(e){
   const d=this.drag;
   if(!d||e.pointerId!==d.pointer)return;
   if(!d.id)return;
   if(!d.ghost){
     if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<7)return;
     const c=d.ghost=document.createElement('canvas');
     c.width=112;c.height=56;c.className='pk-ghost';
     c.getContext('2d').drawImage(d.b.querySelector('canvas'),0,0);
     d.b.classList.add('dragged');this.el.append(c);
   }
   d.ghost.style.left=e.clientX+'px';
   d.ghost.style.top=(e.clientY-(e.pointerType==='touch'?36:0))+'px';
   const b=this.hit(e);
   if(d.over===b)return;
   d.over?.classList.remove('over');d.over=b;
   if(this.target(d,b))b.classList.add('over');
 }
 target(d,b){
   if(!b||b===d.b||b.dataset.pkBlade)return null;
   const to=Number(b.dataset.pkSlot),from=Number(d.b.dataset.pkSlot??-1);
   if(to>=0)return [d.id,to];
   if(from>=0)return [b.dataset.pkItem,from];
   return null;
 }
 release(e){
   const d=this.drag;
   if(!d||e.pointerId!==d.pointer)return;
   if(e.pointerType==='touch')this.ignoreClicksUntil=performance.now()+460;
   if(!d.id){
     this.cancel();
     if(document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pack]')===d.b&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<16)
       this.act(d.b.dataset.pack);
     return;
   }
   const b=this.hit(e),dest=this.target(d,b);
   this.cancel();
   if(dest&&d.ghost){
     if(d.b.dataset.pkBlade)this.act(d.b.dataset.pack+':'+dest[1]);
     else this.swap(...dest);
   }
   else if(!d.ghost&&b===d.b)this.act(b.dataset.pack);
 }
 cancel(){
   const d=this.drag;if(!d)return;
   this.drag=null;d.ghost?.remove();d.b.classList.remove('dragged');d.over?.classList.remove('over');
   if(this.el.hasPointerCapture(d.pointer))this.el.releasePointerCapture(d.pointer);
 }
 key(e){
   const code=e.code;
   if(code==='PageDown'||code==='PageUp'){
     const book=this.el.querySelector('.pk-book');
     const scroller=book&&book.scrollHeight>book.clientHeight?book:this.el;
     scroller.scrollTop+=scroller.clientHeight*.85*(code==='PageDown'?1:-1);
     return true;
   }
   if(e.repeat)return true;
   if(['KeyB','Escape','KeyP'].includes(code)){
     if(this.drag){this.cancel();return true}
     this.act('leave');return true;
   }
   if(this.drag)return true;
   if(code==='KeyT'&&this.g.styles)this.act('style');
   else if(/^Digit[123]$/.test(code))this.act('hero:'+(Number(code.slice(-1))-1));
   else if(['Enter','NumpadEnter','Space'].includes(code)){
     if(this.el.contains(document.activeElement))document.activeElement.click();
   }else if(code==='Tab'||code.startsWith('Arrow')){
     const b=[...this.el.querySelectorAll('button:enabled')],i=b.indexOf(document.activeElement);
     const delta=e.shiftKey||code==='ArrowLeft'||code==='ArrowUp'?-1:1;
     b[(i+delta+b.length)%b.length].focus();
   }
   return true;
 }
 up(){}
 blur(){this.cancel()}
 destroy(){
   this.cancel();this.el.remove();
   for(const el of this.frozen)el.inert=false;
 }
}
window.MugenPack=Object.assign(Pack,{element,drawItem});
})();
