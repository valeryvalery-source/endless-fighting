// Pixel field, squad readouts and wayfinding. UI stays at native coordinates
// even while the level camera is easing between squad members.
(() => {
'use strict';
const {pick}=I18n,R=MugenRoute;
const mint='#77ffbe',gold='#ffdb53',cyan='#74f6ff',red='#ff6866',ink='#080922',white='#fffbed',lilac='#b2b5e9';
const image=src=>{const i=new Image();i.src=src;return i};
const atlas=image('portraits.webp'),faces={
 fei:image('fei.webp?v=deck2'),steve:image('steve.webp?v=ucl1'),zenith:image('zenith.webp?v=leather1')};
const clip=(x,a,b)=>Math.min(b,Math.max(a,x)),{round,floor,sin,cos,abs}=Math;
const two=n=>String(n).padStart(2,'0');
const hero=id=>I18n.cast.find(a=>a.id===id);
function face(c,id,x,y,r){
 if(id==='steve'&&window.SteveFace){c.drawImage(window.SteveFace,x,y,r,r);return}
 const i=hero(id).tile,a=faces[id]||atlas;
 if(a.naturalWidth){
   const w=a.naturalWidth/(a===atlas?4:1);
   c.drawImage(a,faces[id]?0:i%4*w,faces[id]?0:floor(i/4)*w,w,w,x,y,r,r);
 }
}
function rect(c,color,x,y,w,h){
 c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h));
}
function text(c,txt,x,y,size=12,col=white,align='center',max=610,edge=true){
 c.font=size+'px Pixel, sans-serif';c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
 if(edge){c.strokeStyle=ink;c.lineWidth=size>15?4:3;c.strokeText(txt,round(x),round(y),max)}
 c.fillStyle=col;c.fillText(txt,round(x),round(y),max);
}
function plate(c,x,y,w,h,color,trim){
 rect(c,color,x+3,y,w-6,h);rect(c,color,x,y+3,3,h-6);rect(c,color,x+w-3,y+3,3,h-6);
 if(trim)rect(c,trim,x+4,y+h-2,w-8,2);
}
function bar(c,x,y,w,h,v,col){
 rect(c,ink,x-1,y-1,w+2,h+2);rect(c,'#393759',x,y,w,h);
 const length=round(w*clip(v,0,1));
 if(length){
   rect(c,col,x,y,length,h);
   if(h>3)rect(c,'#fff9',x,y,length,1);
 }
}
function pointer(c,x,y,color){
 rect(c,ink,x-6,y-1,13,4);rect(c,ink,x-3,y+2,7,3);
 for(let i=0;i<3;i++)rect(c,color,x-5+i*2,y+i*2,11-i*4,2);
}
// The origin is the arrow tip. Snap both edges of every facet, even on
// the smaller sortie canvases, to keep the gold silhouette pixel sharp.
function leader(c,x,y,t,scale=1,turn=0){
 c.save();c.translate(round(x),round(y));
 if(turn)c.rotate(turn);
 const pulse=sin(t*.11);
 c.translate(0,round(2*scale*pulse));
 function block(color,x,y,w,h){
   const u=round(x*scale),v=round(y*scale);
   rect(c,color,u,v,Math.max(1,round((x+w)*scale)-u),Math.max(1,round((y+h)*scale)-v));
 }
 block(pulse>0?'#ffb5164d':'#ffb51633',-10,-22,20,15);
 block('#ffb51633',-15,-16,30,12);
 block(ink,-6,-21,12,10);
 for(let i=0;i<6;i++)block(ink,-12+i*2,-14+i*2,24-i*4,4);
 block('#e77309',-4,-19,8,8);
 block('#ffdb2c',-4,-19,6,8);
 block('#fff9a9',-4,-19,8,2);
 block(white,-4,-19,2,7);
 for(let i=0;i<5;i++){
   const r=10-i*2;
   block('#f28a09',-r,-12+i*2,r*2,2);
   block(i?'#ffdf30':'#fff79f',-r,-12+i*2,r,2);
   block(i?'#fff99a':white,-r,-12+i*2,2,2);
 }
 block('#ffd631',0,-12,10,2);
 for(const side of [-1,1]){
   const u=side*(15+2*cos(t*.08)),v=-11+side*6*sin(t*.08+.6);
   const r=2+round(side*pulse);
   block(gold,u-r,v-1,r*2,2);block(gold,u-1,v-r-1,2,r*2+2);
   block(white,u-1,v-1,2,2);
 }
 c.restore();
 // Keep floating status text clear of the arrow throughout its pulse.
 if(!turn)return {x,y,top:y-24*scale};
}
function labelY(marker,x,y){
 return marker&&abs(x-marker.x)<70&&y<marker.y+12?Math.min(y,marker.top-11):y;
}
// Keep the health, power and ammunition in the same places after a tag.
// Canvas HUD for keyboard play, native touch-size cards on mobile.
function squad(c,h,i,selected,name){
 const x=8+112*i,on=h.hp>0,low=h.hp<h.maxHp*.26;
 const hp=low?red:mint,en=h.energy>=100?gold:'#a2afff',ammo=!h.maxAmmo?lilac:h.ammo===0?red:h.ammo<=h.maxAmmo*.25?gold:cyan;
 plate(c,x,5,109,40,selected?'#173559fa':'#0d102df5',selected?cyan:'#474d81');
 if(selected)rect(c,cyan,x+4,5,101,1);
 face(c,h.id,x+1,7,32);
 plate(c,x+2,28,12,13,selected?cyan:ink);
 text(c,i+1,x+8,34,11,selected?ink:white,'center',10,false);
 text(c,on?name||hero(h.id).name:pick('倒地','DOWN'),x+34,13,11,on?white:red,'left',71);
 // HP and U icons are deliberately distinct even with all colours removed.
 rect(c,hp,x+33,23,9,3);rect(c,hp,x+36,20,3,9);
 text(c,Math.ceil(h.hp),x+44,25,12,hp,'left',23);
 rect(c,en,x+70,20,4,3);rect(c,en,x+68,23,7,3);
 rect(c,en,x+70,26,3,2);rect(c,en,x+69,28,2,2);
 text(c,floor(h.energy)+'%',x+105,25,12,en,'right',28);
 for(let j=0;j<2;j++){
   rect(c,ammo,x+34+5*j,33,3,6);
   rect(c,ammo,x+35+5*j,32,1,1);
   rect(c,ammo,x+34+5*j,40,3,1);
 }
 text(c,MugenGear.read(h).label.split(' ')[0],x+45,37,11,ammo,'left',33);
 bar(c,x+80,33,24,3,h.hp/h.maxHp,hp);
 bar(c,x+80,38,24,3,h.energy/100,en);
}
function amount(n){
 return n<100000?n:n<1e6?floor(n/1000)+'k':floor(n/1e6)+'m';
}
function pack(c,d,touch){
 // Match the .mg-pack-zone hit area in mugen.css.
 plate(c,486,5,101,40,'#2e1c38fa',gold);
 rect(c,'#664354',490,5,93,1);rect(c,'#60424c',523,8,1,33);
 // Canvas rucksack with rolled blanket and brass clasp.
 rect(c,'#d79042',499,8,10,6);rect(c,ink,501,10,6,3);
 plate(c,493,11,22,16,'#ac4f2f');
 rect(c,'#ffbf53',493,12,22,6);rect(c,'#fff0aa',494,12,20,1);
 rect(c,'#ef9852',497,20,14,6);
 for(const dx of [0,15]){
   rect(c,'#793345',495+dx,12,3,8);
   rect(c,white,495+dx,17,3,2);
 }
 rect(c,gold,502,20,4,3);
 text(c,(touch?'':'B ')+pick('背包','Pack'),504,35,11,white,'center',33);
 text(c,'$',533,16,14,mint,'center',10);
 text(c,amount(d.cash),581,16,13,mint,'right',40);
 plate(c,527,26,12,12,'#e78428');
 rect(c,gold,528,27,9,9);rect(c,'#bd612b',532,29,2,5);
 rect(c,white,529,27,5,1);
 text(c,amount(d.coins),581,32,13,gold,'right',40);
}
const fields=new WeakMap();
function vitals(el,h){
 let {row,weapon}=fields.get(el)||{};
 if(!row){
   row=['hp','power','ammo'].map(type=>{
     const node=document.createElement('b');
     node.className='mg-'+type;
     el.append(node);
     return node;
   });
   weapon=el.closest('.mg-compact').querySelector('.mg-armory b');
   fields.set(el,{row,weapon});
 }
 const values=[Math.ceil(h.hp)+'/'+h.maxHp,floor(h.energy)+'%',MugenGear.read(h).label.split(' ')[0]];
 for(let i=0;i<row.length;i++)if(row[i].textContent!==values[i]){
   row[i].textContent=values[i];
   row[i].ariaLabel=(I18n.en?['Health ','Energy ','Ammo ']:['生命 ','能量 ','弹药 '])[i]+values[i];
 }
 row[0].classList.toggle('low',h.hp<h.maxHp*.26);
 row[1].classList.toggle('full',h.energy>=100);
 row[2].classList.toggle('low',!!h.maxAmmo&&h.ammo<=h.maxAmmo*.25);
 if(el.dataset.affinity!==h.elementName){
   el.dataset.affinity=h.elementName;
   el.style.setProperty('--affinity',h.elementColor);
 }
 const charge=String(h.elementHits||0);
 if(el.dataset.charge!==charge)el.dataset.charge=charge;
 if(el.classList.contains('on')&&weapon.dataset.affinity!==h.elementName){
   weapon.dataset.affinity=h.elementName;
   weapon.style.setProperty('--affinity',h.elementColor);
 }
}
const weaponIcons=new Map();
function weapon(c,p,active,touch,coop){
 const id=p.primary?p.model:p.rulerMode?'ruler':p.knife?p.meleeId:p.id,accent=p.primary?cyan:p.knife?gold:mint;
 if(!weaponIcons.has(id)){
   const icon=document.createElement('canvas');
   icon.width=112;icon.height=56;
   if(p.knife&&window.MugenPack)MugenPack.drawItem(icon.getContext('2d'),id,0);
   else MugenInk.card(icon.getContext('2d'),id,0);
   weaponIcons.set(id,icon);
 }
 plate(c,7,325,56,31,'#1c2040',accent);
 c.drawImage(weaponIcons.get(id),7,325,56,28);
 const w=MugenGear.read(p);
 if(!w.gun&&!(p.system==='bow'&&MugenGear.current(p)==='side')){
   w.max=0;w.loading=false;w.label='∞';
 }
 text(c,'0'+w.slot,69,333,11,accent,'left',21);
 text(c,w.name,87,333,12,white,'left',117);
 const col=!w.max?mint:w.ammo===0?red:w.ammo<=w.max*.25?gold:cyan;
 if(w.max||w.loading){
   bar(c,69,347,57,6,w.loading?w.progress:w.ammo/w.max,w.loading?gold:col);
   if(!w.loading&&!w.coil)for(let i=1;i<w.max&&i<18;i++)rect(c,ink,69+i*57/w.max,347,1,6);
 }else text(c,pick('近战 / 异能','MELEE / PSI'),69,349,10,lilac,'left',83);
 const ammo=w.loading?pick('换弹中','RELOAD'):w.label;
 text(c,ammo,204,349,12,col,'right',74);
 rect(c,'#494577',211,327,1,27);
 if(p.sprinting){
   text(c,pick('疾跑','RUN'),242,333,12,mint,'center',50);
   text(c,'>>>',242,348,12,cyan,'center',50);
 }else if(coop){
   text(c,'P'+(p.kit+1),242,333,12,cyan,'center',50);
   text(c,p.hp?pick('联机','CO-OP'):pick('倒地','DOWN'),242,348,11,p.hp?white:red,'center',50);
 }else if(touch){
   text(c,pick('点头像','Tap face'),242,333,11,cyan,'center',50);
   text(c,pick('换人','to tag'),242,348,11,white,'center',50);
 }else{
   text(c,'F',220,333,12,cyan,'left');
   text(c,pick('切武器','Swap'),233,333,11,white,'left',38);
   text(c,'Tab',215,349,10,lilac,'left',19);
   text(c,pick('换人','Tag'),237,349,11,white,'left',33);
 }
}
// Fixed-width slots keep a fast-changing class gauge from shifting the
// objective. The compact layout uses the clear top edge of the playfield.
function styleGauge(c,g,h,compact){
 const style=g.styles&&window.MugenStyles?.get(h);
 if(!style||!h.style)return false;
 const col=style.color,value=style.hud?.(g,h)||'';
 const y=compact?4:48;
 plate(c,8,y,compact?301:132,compact?26:28,'#080925f2');
 rect(c,col,9,y+4,2,compact?18:20);
 text(c,pick(...style.name),17,y+(compact?13:7),compact?17:11,col,'left',compact?113:83);
 text(c,value,compact?300:17,y+(compact?13:20),compact?18:12,white,compact?'right':'left',compact?119:116);
 text(c,'◆'+g.styles.total(h.kit),compact?174:134,y+(compact?13:7),compact?15:10,gold,'right',compact?44:36);
 return true;
}
// Round up so the final simulation tick never displays as 0.0s.
function rushStatus(g){
 const h=g.localPlayer||g.player,cd=h.rushCD||0;
 if(cd)return {label:(Math.ceil(cd/6)/10).toFixed(1)+'s',fill:1-cd/h.rushMax};
 const cost=g.rushCost(h);
 if(h.stamina<cost)return {label:pick('回气','Rest'),fill:h.stamina/cost,low:true};
 return {label:'',fill:1};
}
// Local warning only. Neither split cameras nor reduced effects change the
// simulation clock. Read the same countdown and aim as the incoming attack.
function openingCue(c,g,touch,compact){
 if(!g.approachUntil||g.open||!g.localPlayer.hp)return;
 const left=g.approachUntil-g.t;
 let attack;
 for(const m of g.mobs){
   if(!m.hp||!m.tell||m.prey!==g.localPlayer||!m.openingTell)continue;
   if(!attack||m.tell<attack.tell)attack=m;
 }
 if(!attack&&left<=0)return;
 const y=g.banner?105:compact?38:78;
 const w=I18n.en?234:200,x=320-w/2;
 const tint=attack?(attack.tell<=10?gold:red):cyan;
 const value=attack?1-attack.tell/attack.wind:1-left/(g.wave===1?48:24);
 const hint=attack?(['drop','lob','leap'].includes(attack.skill)?pick('离开落点','CLEAR THE MARK'):
    pick('敌袭','INCOMING')):pick('敌军接近','APPROACH');
 const side=attack?attack.x<g.localPlayer.x?'◀ ':'▶ ':'';
 const action=touch?pick('闪避 / 防御','Dodge / Guard'):pick('Q 闪避  C 防御','Q dodge  C guard');
 plate(c,x,y,w,25,'#090c28f0',tint);
 text(c,side+hint+'  ·  '+action,320,y+10,12,tint,'center',w-16);
 for(let i=0;i<12;i++)rect(c,i/12<value?tint:'#3d3a59',x+6+i*(w-12)/12,y+18,(w-12)/12-2,2);
}
function panel(c,g,touch,compact){
 const {room:r,localPlayer:p}=g,active=MugenSquad.kit(p.id);
 if(!compact){
   g.heroes.forEach((h,i)=>squad(c,h,i,g.localSlot===i,g.coop?.names[i]));
   plate(c,344,5,138,40,'#0a0a26f5','#575197');
   text(c,pick(g.level+'阶 ','S'+g.level+'  ')+(g.path.length+1)+'/'+(g.routeLength||8),349,14,11,gold,'left',57);
   text(c,g.cabin?.title||pick(...R.places[r.theme]),476,14,11,white,'right',66);
   for(let i=0;i<r.count;i++){
     const w=floor(86/r.count),x=350+i*w;
     rect(c,i<r.index?mint:i===r.index?gold:'#4e4c6a',x,23,w-2,4);
     if(i===r.index)rect(c,'#fff',x,22,w-2,2);
   }
   text(c,(g.index+1)+' / '+r.count,476,25,11,lilac,'right',34);
   text(c,'SCORE',350,36,10,lilac,'left');
   text(c,String(g.score).padStart(7,'0'),476,36,12,gold,'right',87);
   pack(c,g.depot,touch);
 }
 if(g.chain>1){
   plate(c,545,49,89,42,'#090b28dd');
   text(c,g.chain+' HIT',628,60,16,gold,'right',79);
   text(c,pick('总伤 ','DMG ')+g.chainDamage,628,76,12,white,'right',79);
   bar(c,551,85,77,2,g.comboTime/96,gold);
 }
 const meter=styleGauge(c,g,p,compact);
 const sx=compact?315:8,sy=compact?4:79,bw=compact?170:132;
 const color=p.tired||p.stamina<19?red:p.hyper?gold:mint;
 plate(c,sx,sy,bw,compact?26:17,'#080925f4');
 text(c,p.hyper?pick('霸体','ARMOR')+' '+Math.ceil(p.hyper/60):pick('耐力','STA'),sx+5,sy+(compact?13:8),compact?16:11,color,'left',p.hyper?48:34);
 const left=p.hyper?57:39;
 bar(c,sx+left,sy+(compact?10:6),bw-left-6,compact?7:5,p.stamina/100,color);
 if(p.hyper)rect(c,gold,sx+1,sy+(compact?24:16),(bw-2)*p.hyper/300,1);
 const b=g.mobs.find(m=>m.boss);
 if(b){
   plate(c,145,48,348,28,'#080925d9');
   text(c,(r.major?pick('阶主  ','GATE  '):'BOSS  ')+pick(b.zh,b.en),319,55,12,b.enraged?red:gold);
   bar(c,155,64,327,6,b.hp/b.maxHp,b.venom?'#b5fc53':b.enraged?'#ff5148':'#f34485');
   if(b.chip>b.hp){
     const end=round(327*b.hp/b.maxHp);
     rect(c,white,155+end,64,round(327*Math.min(b.chip/b.maxHp,1))-end,6);
   }
   bar(c,155,71,327,3,b.broken?b.stun/61:b.poise/b.maxPoise,b.broken?mint:gold);
 }else if(!compact){
   const goal=g.objective;
   let target=goal&&!goal.active?goal:g.open?{x:r.exit}:g.nearest(p)||g.mobs[0];
   const count=g.mobs.length;
   let objective=g.open?pick('前往','To ')+pick(...MugenTransit.names[r.gate]):goal&&!goal.active?
    pick(...R.tasks[r.task])+(r.task==='hold'?' '+floor(goal.pulse*100)+'%':''):
    count?pick('清除敌人','Enemies')+' × '+count:pick('增援接近','Incoming');
   if(r.waves.length>1&&!g.open)objective+='   '+g.wave+'/'+r.waves.length;
   if(target&&abs(target.x-p.x)>52)objective=target.x<p.x?'◀  '+objective:objective+'  ▶';
   const left=meter?145:9;
   plate(c,left,48,Math.min(266,21+objective.length*(I18n.en?7:11)),21,'#0a0a26da');
   text(c,objective,left+9,58,11,g.open?mint:white,'left',245);
 }
 if(!compact&&p.elementName){
   plate(c,497,48,42,27,'#0a0a26dc');
   text(c,p.elementName,518,57,11,p.elementColor,'center',36);
   for(let i=0;i<3;i++){
     rect(c,p.elementColor,504+10*i,65,8,5);
     if(i>=(p.elementHits||0))rect(c,ink,505+10*i,66,6,3);
   }
 }
 if(g.banner)text(c,g.banner.text,320,90,15,g.banner.color,'center',342);
 openingCue(c,g,touch,compact);
 if(g.prompt){
   const x=g.arena?220:clip(g.prompt.x-g.viewCam,71,569),y=g.arena?158:clip(g.prompt.y,93,282);
   const station=g.prompt.station;
   const label=(touch?(station?pick('互动 · ','Use · '):''):'H  ')+g.prompt.text;
   const col=station?R.fieldInfo[station.kind][2]:gold;
   const w=station?148:126,center=clip(x,w/2+3,637-w/2);
   const beat=station?.kind==='beat';
   plate(c,center-w/2,y-12,w,beat?33:23,'#07091df5',col);
   text(c,label,center,y-1,12,col,'center',w-9);
   if(beat){
     rect(c,'#56516f',center-60,y+9,120,6);
     rect(c,gold,center-12,y+9,31,6);
     const head=center-60+Math.round(station.pulse*120);
     rect(c,ink,head-3,y+7,7,10);
     rect(c,white,head-1,y+7,3,10);
   }
 }
 if(compact)return;
 // Keep the lower readout on the non-playable floor, away from the action.
 rect(c,'#06071cea',0,320,640,40);
 rect(c,'#535186',0,320,640,1);
 weapon(c,p,active,touch,g.coop);
 const remaining=p.invincible||p.signal?.left;
 const actions=[
   ['Q',g.quickStep?pick('滑步','Quickstep'):pick('翻滚','Roll'),1-p.dashCD/(p.recover||44),cyan,''],
   ['L',p.barbell?pick('投出杠铃','Throw'):active.skill,p.barbell?0:1-p.cd/p.cdMax,p.barbell?lilac:mint,p.cd>0?Math.ceil(p.cd/60)+'s':''],
   ['U',active.ult,p.energy/100,gold,remaining?Math.ceil(remaining/60)+'s':floor(p.energy)+'%']
 ];
 const melee=g.canRush(p);
 if(melee){
   const r=rushStatus(g);
   actions.splice(1,0,['G',pick('突击','Rush'),r.fill,r.low?red:'#ffb36b',r.label]);
 }
 let x=282;
 for(const [key,name,v,col,stamp] of actions){
   const width=!melee?111:key==='Q'||key==='G'?77:100;
   const dry=MugenSquad.dry(p,key);
   text(c,key,x,334,14,dry?red:v>=1?col:lilac,'left');
   text(c,name,x+15,334,11,v>=1&&!dry?white:lilac,'left',width-23);
   if(dry){
     text(c,p.system==='bow'?pick('箭已用尽','NO ARROWS'):pick('换弹 R','RELOAD R'),x,349,10,red,'left',width-10);
   }else{
     bar(c,x,347,width-(stamp?39:10),4,v,col);
     if(stamp)text(c,stamp,x+width-8,349,10,col,'right',28);
   }
   x+=width;
 }
}
function flames(c,x,y,t){
 for(let i=-2;i<=2;i++){
   const phase=floor(t/4)+i*5,base=x+6*i,top=y-10-round(sin(phase)*5);
   rect(c,'#ff452779',base-4,top,9,y-top);
   rect(c,'#ff6727',base-2,top-4,5,y-top+2);
   rect(c,gold,base-1,top+2,3,y-top-2);
   rect(c,'#fffbc1',base-1,y-5,3,4);
   rect(c,i%2?gold:'#ff8739',base+sin(phase)*3,top-8-(t+i*9+20)%12,2,3);
 }
}
function arc(c,e,t){
 const dx=e.tx-e.x,dy=e.ty-e.y,n=Math.max(2,round(Math.hypot(dx,dy)/12));
 c.beginPath();c.moveTo(e.x,e.y);
 for(let i=1;i<n;i++){
   const jitter=sin(i*17+floor(t/3)*4)*.71;
   c.lineTo(round(e.x+(dx*i-dy*jitter)/n),round(e.y+(dy*i+dx*jitter)/n));
 }
 c.lineTo(e.tx,e.ty);
 c.lineJoin='bevel';
 for(const [width,color] of [[8,'#6184ff44'],[3,e.color],[1,white]]){
   c.strokeStyle=color;c.lineWidth=width;c.stroke();
 }
 impact(c,e.tx,e.ty,9,e.color);
}
function impact(c,x,y,s,col){
 rect(c,col,x-s,y-1,2*s,3);rect(c,col,x-1,y-s,3,2*s);
 rect(c,white,x-s/2,y,s,1);rect(c,white,x,y-s/2,1,s);
 rect(c,white,x-2,y-2,5,5);
}
// Foot positions keep the wake attached during braking and interruptions.
function pursuit(c,h,t,reduce){
 const pts=h.rushTrail;
 if(!pts?.length)return;
 const color=h.rushColor;
 c.save();
 for(let i=pts.length-1;i>=0;i--){
   const p=pts[i],age=h.age-p.age;
   if(!reduce&&h.rush&&(age===2||age===5)){
     c.save();c.globalAlpha=age===2?.30:.13;
     c.translate(p.x,p.y);c.scale(p.dir*.73,.73);
     MugenSquad.draw(c,h,t-age);c.restore();
   }
   c.globalAlpha=(1-age/7)*(reduce?.47:1);
   const next=pts[i+1]||h;
   const x=round(p.x),dx=round(next.x)-x;
   rect(c,color,x,p.y-3,dx,2);
   if(reduce)continue;
   for(let j=0;j<3;j++){
     const u=1+(i+3*j)%4;
     rect(c,j===1?white:color,x-p.dir*(j*6+3),p.y-9-j*11-u,dx,1+(u%2));
   }
 }
 if(h.rush&&h.rush.target.hp){
   const target=h.rush.target;
   c.globalAlpha=.92;
   for(const d of [-1,1])for(let i=0;i<5;i++)
     rect(c,color,target.x+d*(17+i),target.y-4-i,2,2);
 }
 c.restore();
}
function drawField(c,g,touch,reduce,compact=false){
 const r=g.room,t=g.t,cam=round(g.viewCam);
 c.save();c.imageSmoothingEnabled=false;
 if(g.state==='transit'){
   const u=g.travel/126;
   MugenTransit.draw(c,r.gate,reduce?.6:u,g.heroes.filter(h=>h.hp>0).map(h=>h.id),r,t+g.travel);
   const next=R.make(g.level,r.boss?0:r.index+1,g.node);
   rect(c,ink,0,0,640,31);rect(c,ink,0,327,640,33);
   text(c,pick(...MugenTransit.names[r.gate]),13,16,15,gold,'left');
   text(c,pick(...R.places[r.theme])+'   ▸   '+(r.boss?pick('航线星图','STAR CHART'):pick(...R.places[next.theme])),625,16,13,white,'right');
   text(c,'+'+g.roomPoints+'  '+(r.boss?pick('航线通过','ROUTE CLEAR'):pick('场景通过','SCENE CLEAR')),14,343,13,mint,'left');
   text(c,touch?pick('轻触跳过','Tap to skip'):pick('空格 跳过','Space  Skip'),623,343,12,white,'right');
   if(!reduce)rect(c,'#05071b',0,0,640,round(360*Math.max(0,1-u*16,(u-.94)*17)));
   c.restore();return;
 }
 if(g.phantom){
   g.phantom.draw(c,reduce);c.restore();return;
 }
 if(g.arena){
   MugenArenaView.draw(c,g,reduce,compact);
   if(!g.preview)panel(c,g,touch,compact);c.restore();return;
 }
 if(g.cabin)g.cabin.background(c,cam,reduce?0:t);
 else MugenScene.draw(c,r,cam,reduce?0:t);
 c.save();c.translate(-cam,0);
 if(g.shake>0&&!reduce)c.translate(round(sin(t*2)*g.shake*.58),round(cos(t*3)*g.shake*.39));
 c.save();c.translate(r.exit,308);MugenTransit.gate(c,r.gate,g.open,t);c.restore();
 for(const o of g.objects)if(o.field&&o.remaining)MugenDevices.fieldEffect(c,o,t);
 for(const o of g.objects){
   if(o.x<cam-95||o.x>cam+735||o.active&&['barrel','coin','cell','med','ammo'].includes(o.kind))continue;
   c.save();c.translate(round(o.x),o.y);
   if(o.kind==='valor'){
     if(!o.active)MugenArenaView.core(c,reduce?0:t);
   }else MugenDevices.draw(c,o,t);
   if(o.kind==='beacon'&&!o.active){
     rect(c,'#66faff46',-69,-6,138,6);
     bar(c,-32,-64,64,5,o.pulse,mint);
   }
   if(!o.active&&(o.key||o.kind==='beacon'))pointer(c,0,-76+(reduce?0:round(sin(t*.13)*2)),cyan);
   c.restore();
 }
 for(const a of g.charges){
   const u=a.life/a.max;
   if(a.sky){
     rect(c,'#ff36343b',a.x-a.r,38,a.r*2,a.y-38);
     for(const s of [-1,1])rect(c,red,a.x+a.r*s,38,2,a.y-38);
   }
   c.fillStyle='#ff4b4b44';c.strokeStyle=red;c.lineWidth=2;
   c.beginPath();c.arc(a.x,a.y,a.r,0,Math.PI*2);c.fill();c.stroke();
   c.beginPath();c.arc(a.x,a.y,a.r*u,0,Math.PI*2);c.strokeStyle=gold;c.stroke();
   text(c,'!',a.x,a.y-9,20,white);
 }
 if(g.cabin?.event?.phase==='warning')g.cabin.hazard(c,cam,reduce?0:t);
 MugenSquad.drawSignals(c,g,reduce?0:t);
 window.MugenItemFX?.draw(c,g,reduce);
 for(const m of g.mobs)MugenAI.draw(c,g,m,false);
 for(const m of g.mobs){
   if(m.x<cam-80||m.x>cam+720)continue;
   const x=round(m.x),y=round(m.y);
   c.save();c.translate(x,y);c.scale(m.face,1);
   if(!m.fly)rect(c,'#05081d91',-20,-3,40,4);
   if(m.elite)c.scale(1.17,1.17);
   MugenBeasts.draw(c,m,t);c.restore();
   c.save();c.translate(x,y);MugenSquad.badge(c,g,m,reduce?0:t);c.restore();
   if(m.weapon)MugenAI.weapon?.(c,m,t);
   if(m.burn)flames(c,x,y-3,reduce?0:t);
   if(m.venom){
     for(let i=0;i<3;i++){
       const n=(i*9+(reduce?0:t*.6))%27;
       const v=x+round(sin(n*.25+i)*15),u=y-10-n;
       rect(c,'#8bd529',v,u,4,4);
       rect(c,'#f1ff91',v+1,u+1,2,2);
     }
   }
   if(m.flash>=3&&!reduce)impact(c,x-m.face*8,y-(m.boss?45:24),m.flash*2.5,m.burn?gold:cyan);
   if(!m.boss){
     const yp=y-(m.elite?80:65);
     bar(c,x-19,yp,38,4,m.hp/m.maxHp,m.venom?'#b5fc53':m.elite?gold:'#ff577b');
     if(m.elite)text(c,pick('精英','ELITE'),x,yp-9,10,gold);
   }
 }
 let marker;
 for(const h of [...g.heroes.filter(a=>a!==g.viewer),g.viewer]){
   const x=round(h.x),y=round(h.y),a=h===g.viewer;
   pursuit(c,h,t,reduce);
   if(h.guard){
     c.beginPath();c.arc(x,y-33,36,0,Math.PI*2);c.fillStyle='#3afaff40';c.fill();
     c.strokeStyle=h.guardAge<=10?'#fff':cyan;c.lineWidth=2;c.stroke();
   }
   c.save();c.translate(x,y);
   if(h.ground)rect(c,'#08061cd2',-18,-3,36,4);
   if(h.hp&&h.blink%3===1)c.globalAlpha=.45;
   if(!h.hp)c.globalAlpha=.53;
   c.scale(h.face*.73,.73);
   if(h.rollT!=null){
     c.translate(0,-32-9*sin(h.rollT*Math.PI));c.rotate(h.rollT*Math.PI*2);c.translate(0,34);
   }
   if(h.hyper)MugenArenaView.armor(c,t);
   MugenSquad.draw(c,h,t);c.restore();
   c.save();c.translate(x,y);MugenSquad.badge(c,g,h,reduce?0:t);c.restore();
   if(h.hp&&h.poison){
     for(let j=0;j<4;j++)rect(c,'#aaff50',x-12+j*8,y-6-((reduce?8:t+j*9)%32),2,3);
   }
   if(h.hp&&h.dizzy&&h.stun){
     for(let j=0;j<3;j++)text(c,'★',x+16*Math.cos(t*.095+j*2.1),y-68+5*sin(t*.095+j*2.1),12,gold);
   }
   if(h.hp&&h.reload)bar(c,x-17,y-64,34,3,MugenGear.read(h).progress,cyan);
   if(!h.hp){
     c.save();c.translate(x,y);MugenDevices.draw(c,{kind:'altar',pulse:h.rescue/75},t);c.restore();
   }else if(a&&!g.preview){
     if(h.ground&&y<308){
       rect(c,'#090e29d9',x-12,y+5,24,13);
       text(c,touch?'▼':'S ▼',x,y+11,10,cyan,'center',23);
     }
     if(g.coop)continue;
     const clock=reduce?0:t,size=compact?1.15:1;
     let tip=y-(h.dizzy&&h.stun?84:71);
     if(g.prompt&&abs(g.prompt.x-x)<94){
       const py=clip(g.prompt.y,93,282);
       if(abs(py-tip)<44)tip=Math.min(tip,py-18);
     }
     // High jumps leave no clearance above the head under the HUD.
     if(tip<(compact&&!g.banner?61:127)){
       const side=x-cam<74?1:-1;
       leader(c,x+side*30,y-20,clock,size,side*Math.PI/2);
     }else marker=leader(c,clip(x,cam+18,cam+622),tip,clock,size);
   }
 }
 for(const m of g.mobs)MugenAI.draw(c,g,m,true);
 for(const p of g.shots){
   if(p.h&&MugenSquad.drawShot(c,p,t))continue;
   const x=round(p.x),y=round(p.y),r=round(p.r);
   if(p.h){
     const sign=p.vx>=0?1:-1;
     if(p.kind==='arrow'){
       rect(c,p.color,x-sign*9,y-1,18*sign,3);
       rect(c,white,x+sign*4,y-2,4*sign,5);
       rect(c,white,x+sign*8,y-1,3*sign,3);
     }else{
       rect(c,p.color,x-r,y-r+1,r*2,r*2-2);rect(c,p.color,x-r+1,y-r,r*2-2,r*2);
       rect(c,white,x-r*.5,y-r*.5,r,r);
     }
     continue;
   }
   if(p.opt?.firearm){
     const heavy=p.opt.firearm==='cannon',shell=p.opt.firearm==='shotgun';
     c.save();c.translate(x,y);c.rotate(Math.atan2(p.vy,p.vx));
     const len=heavy?12:shell?5:9,col=heavy?'#ff673e':shell?'#fe617c':'#ffbd41';
     rect(c,col+'66',-len*3,-2,len*3,4);
     rect(c,col,-len*2,-1,len*2,2);
     rect(c,ink,-len,-r,len+r,2*r);
     rect(c,col,1-len,1-r,len+r-2,2*r-2);
     rect(c,white,-len+2,-1,len+r-2,2);
     if(heavy){
       rect(c,gold,-len,-r+1,3,2*r-2);
       rect(c,white,0,2-r,r-1,2*r-4);
       for(const s of [-1,1])rect(c,col,-len-7,6*s-2,7,4);
     }
     c.restore();continue;
   }
   for(let i=3;i>=1;i--){
     c.globalAlpha=.55-i*.13;
     const a=r*(1.1-i*.19);
     c.beginPath();c.fillStyle=p.color;c.arc(x-i*p.vx*1.4,y-i*p.vy*1.4,a,0,Math.PI*2);c.fill();
   }
   c.globalAlpha=1;
   for(const [radius,col] of [[r+3,'#ff45175c'],[r+1,'#ff6363'],[r,ink],[r-.8,p.color],[r*.52,'#fffce7']]){
     c.fillStyle=col;
     for(let v=0;v<=radius;v++){
       const w=round(Math.sqrt(radius*radius-v*v));
       c.fillRect(x-w,y+v,2*w+1,1);c.fillRect(x-w,y-v,2*w+1,1);
     }
   }
   rect(c,white,x-round(r*.54),y-round(r*.55),3,2);
 }
 if(g.cabin?.event?.phase!=='warning')g.cabin?.hazard(c,cam,reduce?0:t);
 for(const e of g.effects){
   const p=e.life/e.total;
   c.globalAlpha=Math.min(1,p*3);
   if(e.kind==='label')text(c,e.text,e.x,Math.max(69,labelY(marker,e.x,e.y)),p>.93?15:12,e.color,'center',184);
    else if(e.kind==='shout')text(c,e.text,clip(e.x,cam+80,cam+560),Math.max(94,e.y),p>.84?39:33,gold,'center',190);
   else if(e.kind==='arc')arc(c,e,reduce?0:t);
   else if(e.kind==='crosscut'){
     const x=round(e.x),y=round(e.y),edge=reduce?64:Math.min(64,10+(e.total-e.life)*12);
     for(const s of [-1,1])for(let i=-64;i<edge;i+=2){
       const u=x+e.dir*i,v=y+round(s*i*.43),w=1+round((64-abs(i))*.05);
       rect(c,e.color,u,v-w,3,2*w);rect(c,white,u,v-1,2,2);
     }
   }
   else if(e.kind==='spark')rect(c,e.color,e.x,e.y,2+abs(e.vx),2);
   else{
     c.beginPath();c.strokeStyle=e.color;c.lineWidth=1+3*p;
     c.ellipse(e.x,e.y,e.r*(1-p*p),e.r*(1-p*p)*.71,0,0,Math.PI*2);c.stroke();
   }
 }
 c.globalAlpha=1;c.restore();
 if(g.coop)nameplates(c,g,h=>({x:h.x-cam,y:h.y-(h.dizzy&&h.stun?96:82)}),compact);
 if(!g.preview)panel(c,g,touch,compact);
 g.cabin?.hud(c,touch,compact);c.restore();
}
// Both projections use screen-space ID plates. Reserve the local marker
// first, then offset overlapping names when teammates share a pickup.
function nameplates(c,g,project,compact){
 const placed=[],top=compact&&!g.banner&&!g.arena?48:110;
 const pilots=g.heroes.filter(h=>g.controlled(h));
 pilots.sort((a,b)=>Number(b===g.localPlayer)-Number(a===g.localPlayer));
 for(const h of pilots){
   const at=project(h),own=h===g.localPlayer;
   const side=at.x<0?-1:at.x>640?1:0;
   const name=g.coop.names[h.kit],col=!h.hp?red:own?gold:cyan;
   const title=(side<0?'◀ ':'')+name+(side>0?' ▶':'');
   const w=clip(title.length*(compact?10:8)+18,42,96);
   let x=clip(at.x,w/2+3,637-w/2),y=side?142+25*h.kit:clip(at.y,top,282);
   if(g.prompt){
     const px=g.arena?220:g.prompt.x-g.viewCam,py=g.arena?158:clip(g.prompt.y,93,282);
     if(abs(x-px)<75+w/2&&abs(y-py)<27)y=py-26>=top?py-26:py+35;
   }
   for(let n=0;n<3&&placed.some(p=>abs(p.x-x)<(p.w+w)/2+2&&abs(p.y-y)<21);n++){
     if(y-22>=top)y-=22;
     else x=clip(x+(x<320?1:-1)*100,w/2+3,637-w/2);
   }
   placed.push({x,y,w});
   plate(c,x-w/2,y-9,w,18,'#080922ed',col);
   text(c,title,x,y-1,compact?14:12,col,'center',w-6,false);
   if(!side&&own&&h.hp)pointer(c,x,y+10,col);
   if(!h.hp)bar(c,x-w/2+2,y+9,w-4,3,h.rescue/75,mint);
 }
}
window.MugenView={draw:drawField,vitals,rushStatus,leader,labelY,nameplates};
})();
