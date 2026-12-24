// Cabinet UI and fixed-step adapter. Its saves never touch the campaign.
(() => {
'use strict';
const R=MugenRoute,{pick,t}=I18n;
const codes={
 KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'jump',ArrowUp:'jump',
 KeyS:'drop',ArrowDown:'drop',KeyC:'guard',KeyR:'reload',KeyZ:'item1',KeyV:'item2',KeyN:'item3',KeyJ:'j',KeyK:'k',KeyL:'l',KeyU:'u',
 KeyQ:'dash',KeyG:'rush',KeyE:'tag',Tab:'tag',KeyH:'use',KeyF:'weapon',Digit1:'item1',Digit2:'item2',Digit3:'item3',
 Numpad1:'item1',Numpad2:'item2',Numpad3:'item3',Space:'skip'
};
const pad=n=>String(n).padStart(2,'0'),safeName=n=>String(n||'P1').toUpperCase().replace(/[^0-9A-Z]/g,'').slice(0,4)||'P1';
const btn=(key,text,cls='')=>'<button type="button" data-m="'+key+'" class="'+cls+'">'+text+'</button>';
const cast=id=>I18n.cast.find(h=>h.id===id);
// Jessica is the Juda liaison while X is only available as a phantom boss.
const alien=()=>Factions.names.indexOf(cast('yang').faction);
const teamIDs=n=>I18n.cast.filter(h=>!h.versusOnly&&h.id!=='x'&&h.faction===Factions.names[n]).map(h=>h.id).concat(n===alien()?['jessie']:[]);
const factionOf=ids=>Factions.names.indexOf(cast(ids.find(id=>id!=='jessie'))?.faction);
const minutes=v=>pad(Math.floor(v/3600))+':'+pad(Math.floor(v/60)%60);
const levelText=l=>pick('第 '+l+' 阶段','Stage '+l);
// The same six controls form a belt on desktop/portrait and split into
// two thumb decks in landscape. They never share hit boxes with the stage.
function quickBelt(){
 const row=kind=>[1,2,3].map(n=>{
   const shortcut=kind==='item'?' aria-keyshortcuts="'+n+' '+['Z','V','N'][n-1]+'"':'';
   return '<button type="button" data-key="'+kind+n+'" class="mg-'+kind+'-slot"'+shortcut+'>'+
     '<canvas width="112" height="56" aria-hidden="true"></canvas><em>'+n+'</em><span></span><b></b></button>';
 }).join('');
 return '<div class="mg-belt" role="group" aria-label="'+pick('武器和快捷道具','Weapons and quick items')+'">'+
   '<div><kbd>F</kbd>'+pick('换武','Swap')+'<kbd>R</kbd>'+pick('换弹','Reload')+'</div>'+row('weapon')+
   '<div><kbd>Tab</kbd>'+pick('换人','Tag')+'</div>'+row('item')+'</div>';
}
function paintBelt(buttons,g){
 const h=g.localPlayer,held=MugenGear.current(h),kit=g.locker.kits[g.localSlot];
 for(let i=0;i<buttons.length;i++){
   const b=buttons[i],item=i>=3,j=i%3,id=item?kit.quick[j]:h.slots[j],empty=!id||id==='empty';
   const sprite=empty?'':id==='side'?h.id:id==='knife'?h.meleeId:id;
   if(b.dataset.sprite!==sprite){
     const c=b.querySelector('canvas').getContext('2d');
     c.clearRect(0,0,112,56);
     if(sprite)MugenPack.drawItem(c,sprite,0);
     b.dataset.sprite=sprite;
   }
   const active=!item&&id===held;
   const blocked=empty||(item&&!g.locker.usable(g.localSlot,id));
   let name=pick('空位','Empty'),label='—',value=0,loading=false,low=false,detail='';
   if(!empty&&item){
     const data=MugenLocker.stock[id];
     name=pick(data.z,data.e);label='×'+kit.stacks[id];
   }else if(!empty){
     const w=MugenGear.read(h,id),bow=id==='side'&&h.system==='bow';
     name=w.name;
     // read() can report the next skill's supply on an equipped knife.
     // Each belt cell instead represents only the weapon in this slot.
     label=w.coil?w.ammo+'%':w.gun?w.ammo+'/'+w.max:bow?'↗'+w.arrows:'∞';
     value=w.gun||bow?w.ammo/w.max:1;
     low=value<=.25;
     loading=w.loading&&h.reloadID===id;
     if(loading)value=w.progress;
     detail=w.gun?w.label:label;
   }
   const progress=Math.max(0,Math.min(100,Math.round(100*value)));
   const stamp=[id,name,label,detail,active,blocked,loading,progress].join('|');
   if(b.dataset.value===stamp)continue;
   b.dataset.value=stamp;
   const prefix=(item?pick('道具 ','Item '):pick('武器 ','Weapon '))+(j+1);
   b.title=b.ariaLabel=prefix+' · '+name+' '+(detail||label)+(loading?' · '+pick('换弹 ','Reload ')+progress+'%':'');
   b.classList.toggle('vacant',empty);
   b.classList.toggle('low',low);
   b.classList.toggle('loading',loading);
   b.setAttribute('aria-disabled',String(blocked));
   if(!item){
     b.setAttribute('aria-pressed',String(active));
     b.style.setProperty('--fill',progress+'%');
   }
   b.querySelector('em').textContent=loading?label:j+1;
   b.querySelector('span').textContent=name;
   b.querySelector('b').textContent=loading?progress+'%':label;
 }
}
function valid(p){
 return p&&Array.isArray(p.ids)&&p.ids.length===3&&new Set(p.ids).size===3&&p.ids.every(id=>cast(id)&&(id==='x'||teamIDs(factionOf(p.ids)).includes(id)));
}
function logo(c){
 // Hand-laid 9-row arcade title with an offset extrusion and a chrome split.
 const glyphs=[
 [385,451,487,511,443,401,385,385,385],[195,195,195,195,195,195,195,255,126],
 [126,255,192,192,223,199,195,255,126],[255,255,192,192,254,192,192,255,255],
 [195,227,243,251,255,223,207,199,195]
 ];
 for(const [dy,dx] of [[4,1],[3,0],[2,0],[1,0],[0,0]]){
   let x=12;
   for(const n of glyphs){
     const w=n===glyphs[0]?9:8;
     n.forEach((row,y)=>{
       for(let j=0;j<w;j++)if(row&(1<<(w-1-j))){
         c.fillStyle=dy?['','#ffb327','#ef492e','#a32445','#120c2b'][dy]:
          ['#fffddd','#fffde7','#ffefae','#ffdc66','#ff9628','#ffb222','#ffc624','#ffe650','#fff391'][y];
         c.fillRect(x+j*3+dx-y,y*3+dy*2,3,3);
       }
     });
     x+=w*3+5;
   }
 }
}
class Cabinet {
 constructor(root,io){
   this.root=root;this.io=io;this.run=null;this.panel=null;
   this.keys=new Set();this.taps=new Set();this.points=new Map();
   this.portraits=new Map();this.arrows=new Set();
   this.touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
   this.name=safeName(io.get('mugen.pilot','P1'));this.faction=0;this.slot=0;
   this.ids=['pan','jessie','sample'];
   this.ac=new AbortController();
   const on=(node,name,handler)=>node.addEventListener(name,handler,{signal:this.ac.signal});
   on(root,'contextmenu',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()});
   on(root,'selectstart',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()});
   on(root,'dragstart',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()});
   on(root,'click',e=>{
     if(this.panel)return;
     const quick=e.target.closest('.mg-belt button');
     if(this.mode==='game'&&quick&&e.detail===0&&quick.getAttribute('aria-disabled')==='false'){
       this.taps.add(quick.dataset.key);return;
     }
     const b=e.target.closest('[data-m]');
     if(!b||b.disabled)return;
     if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-m]')!==b)return;
     sound.unlock();this.action(b.dataset.m);
   });
   // Browsers can redirect a touch in the gap between buttons to a nearby
   // label. Test the actual fingertip and capture each thumb independently.
   const hit=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]');
   on(root,'pointerdown',e=>{
     if(this.net&&e.target.closest('[data-key=tag],.mg-net-hud'))return;
     if(this.mode!=='game'||e.button!==0)return;
     const b=e.target.closest('[data-key]'),ride=this.run.state==='transit';
     if(!ride&&(!b||b.getAttribute('aria-disabled')==='true'))return;
     e.preventDefault();sound.unlock();
     if(!ride&&e.pointerType==='touch'&&hit(e)!==b)return;
     this.root.setPointerCapture(e.pointerId);
     const k=ride?'skip':b.dataset.key;
     if(!ride&&b.closest('.mg-slots,.mg-trio,.mg-belt')){
       this.portraits.set(e.pointerId,{b,x:e.clientX,y:e.clientY,slot:this.run.slot});
       b.classList.add('pressed');
       return;
     }
     if(k==='left'||k==='right'||this.run?.arena&&(k==='jump'||k==='drop'))this.arrows.add(e.pointerId);
     this.point(e.pointerId,k);
   });
   const gesture=e=>{
     const id=e.pointerId,end=e.type!=='pointermove';
     const portrait=this.portraits.get(id);
     if(portrait){
       const {b,x,y}=portrait;
       const valid=portrait.slot===this.run.slot&&hit(e)===b&&Math.hypot(e.clientX-x,e.clientY-y)<16;
       if(!end&&valid)return;
       this.portraits.delete(id);b.classList.remove('pressed');
       if(valid&&e.type==='pointerup')this.taps.add(b.dataset.key);
       return;
     }
     if(end){
       this.arrows.delete(id);this.point(id,null,e.type!=='pointerup');
     }else if(this.arrows.has(id)){
       const dir=hit(e)?.dataset.key;
       const move=dir==='left'||dir==='right'||this.run?.arena&&(dir==='jump'||dir==='drop');
       this.point(id,move?dir:null,true);
     }
   };
   for(const event of ['pointermove','pointerup','pointercancel','lostpointercapture'])on(root,event,gesture);
   on(document,'visibilitychange',()=>{if(document.hidden)this.blur()});
   on(window,'orientationchange',()=>this.clear());
   this.hangar();
 }
 read(key,fallback){
   try{return JSON.parse(this.io.get('mugen.'+key,''))??fallback}catch{return fallback}
 }
 write(key,v){this.io.put('mugen.'+key,JSON.stringify(v))}
 get save(){
   const s=this.read('run',null);
   return valid(s)&&Number.isSafeInteger(s.level)&&s.level>=1&&Number.isInteger(s.index)&&s.index>=0&&s.index<(s.node?.count||10)&&
    (!s.path||Array.isArray(s.path)&&s.path.length<(s.routeLength===8?8:4))&&Array.isArray(s.party)&&s.party.length===3&&s.party[s.slot]?.hp>0&&s.perks?.length===R.traits.length?s:null;
 }
 get records(){
   const a=this.read('scores',[]);
   return Array.isArray(a)?a.filter(valid).sort(MugenRun.compare).slice(0,10):[];
 }
 clear(){
   if(!this.net&&this.run&&this.held('k'))MugenSquad.cancelCharge(this.run.player);
   this.keys.clear();this.points.clear();this.taps.clear();this.portraits.clear();this.arrows.clear();
   this.root.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));
 }
 leave(){this.net?.stop();this.net=null;this.stylePack?.destroy();this.stylePack=null;this.merchant?.destroy();this.merchant=null;this.panel?.destroy();this.panel=null;this.clear();this.ac.abort();this.root.replaceChildren()}
 soundBtn(){return icon(this.io.muted()?'mute':'sound')}
 hangar(){
   if(this.net){
     this.net.stop();this.net=null;
     this.merchant?.destroy();this.merchant=null;
     this.stylePack?.destroy();this.stylePack=null;
     this.release();this.backToBrief=false;
   }
   this.mode='hangar';this.clear();this.run=null;this.acc=0;
   const {root,io}=this,s=this.save,record=this.records[0];
   const kit=MugenSquad.kit(this.ids[this.slot]);
   sound.scene('menu');root.className='mg-hangar';root.style.setProperty('--mgc',Factions.colors[this.faction]);
   root.innerHTML=`
   <canvas class="mg-dusk" width="640" height="360"></canvas>
   <div class="mg-wrap">
    <header>${btn('exit',icon('back')+' '+pick('主菜单','Home'))}
    ${btn('crew',pick('联机合作','Co-op'),'mg-net-entry')}
    <div class="mg-record">${pick('最高纪录','BEST')}　<b>${record?record.cleared+' '+pick('关','ST')+'  /  '+record.score:'——'}</b></div>
    ${btn('rules',pick('玩法','Guide'))}${btn('board',pick('战绩榜','Scores'))}
    ${btn('mute',this.soundBtn())}${document.fullscreenEnabled?btn('full',icon('full')):''}</header>
    <div class="mg-setup">
     <section class="mg-poster">
      <canvas class="mg-city" width="400" height="310"></canvas>
      <div class="mg-art"><canvas width="166" height="37" aria-label="MUGEN"></canvas>
       <p>${pick('无线模式','ENDLESS MODE')}</p></div>
      <div class="mg-start-copy"><strong>${pick('八站远征','Star Chart')}</strong>
      <div>${pick('整备背包后进入星图　首战周姐','Gear up → Star map · Zhou awaits')}</div></div>
     </section>
     <section class="mg-team">
       <div class="mg-leader"><b>${t(Factions.fullNames[this.faction])}</b>${btn('legends',pick('传奇 · 技能预览','Legends · Preview')+' ▶','lg-enter')}</div>
       <div class="mg-factions">${Factions.names.map((n,i)=>btn('f'+i,'<canvas data-f="'+i+'" width="64" height="64"></canvas><span>'+t(n)+'</span>',i===this.faction?'on':'')).join('')}</div>
       <div class="mg-label">${pick('出战顺序','Squad order')}<span>${this.faction===alien()?pick('杰西卡借调支援','Jessica on loan'):pick('另两人由电脑操控','Two CPU allies')}</span></div>
       <div class="mg-line">${this.ids.map((id,i)=>btn('s'+i,'<em>'+(i===0?'1P':'CPU')+'</em>'+io.portrait(cast(id).i)+'<strong>'+MugenSquad.kit(id).role+'</strong><span>'+cast(id).name+'</span>',this.slot===i?'on':'')).join('')}</div>
       <div class="mg-pool">${teamIDs(this.faction).map(id=>btn('h'+id,io.portrait(cast(id).i)+(this.ids.includes(id)?'<em>'+(this.ids.indexOf(id)+1)+'</em>':''),this.ids[this.slot]===id?'on':'')).join('')}
        <p>${pick('先选位置<br>再点头像替换','Pick slot,<br>then hero')}</p></div>
       <div class="mg-team-kit" aria-live="polite">
         <p><b>L · ${kit.skill}</b> ${kit.skillInfo}</p>
         <p><b>U · ${kit.ult}</b> ${kit.ultInfo}</p>
       </div>
       <div class="mg-pilot">${pick('街机署名','Initials')}<input id="mg-call" aria-label="${pick('街机署名','Initials')}" maxlength="4" autocomplete="off" spellcheck="false" value="${this.name}" ${this.touch?'hidden':''}>${this.touch?btn('initials',this.name+' · '+pick('修改','Edit')):''} <span>${pick('本机记分','Local scores')}</span></div>
       <div class="mg-launch">
       ${s&&s.stop!=='atlas'?btn('outfit','<strong>'+pick('装备背包','Backpack')+'</strong><small>'+pick('继续存档','Load save')+'</small>','mg-outfit'):''}
       ${s?btn('resumeSave',pick('继续','Resume')+' · '+s.level+'–'+(1+(s.path?.length||0)),'gold'):''}
       ${btn('start',(s?pick('新挑战','New run'):pick('整备出发','Gear up'))+icon('next'),s?'':'gold')}</div>
     </section>
    </div>
   </div>`;
   for(const el of root.querySelectorAll('[data-f]'))Factions.draw(el.getContext('2d'),+el.dataset.f,0,true);
   for(const el of root.querySelectorAll('.mg-pool button')){
     const id=el.dataset.m.slice(1),k=MugenSquad.kit(id);
     el.title=el.ariaLabel=cast(id).name+' · '+k.role+' — '+k.skillInfo+' '+k.ultInfo;
   }
   const input=root.querySelector('input');
   input.oninput=()=>{this.name=safeName(input.value);this.io.put('mugen.pilot',this.name)};
   input.onfocus=()=>input.select();
   input.onblur=()=>{
     input.value=this.name;
     const lock=this.root.querySelector('[data-m=initials]');
     if(lock){lock.textContent=this.name+' · '+pick('修改','Edit');lock.hidden=false;input.hidden=true}
   };
   this.city=root.querySelector('.mg-city').getContext('2d');
   const sky=root.querySelector('.mg-dusk').getContext('2d');
   this.preview={...R.make(1,0),seed:93811,platforms:[]};
   MugenScene.draw(sky,this.preview,0,0);
   logo(root.querySelector('.mg-art canvas').getContext('2d'));
   this.previewTeam=this.ids.map(id=>MugenSquad.make(id));
   this.poster(0);
 }
 poster(tick){
   const c=this.city;
   c.imageSmoothingEnabled=false;c.save();c.translate(0,-18);
   MugenScene.draw(c,this.preview,0,tick);
   c.restore();
   for(const i of [2,1,0]){
     const h=this.previewTeam[i],x=[205,84,314][i],y=i===0?239:219;
     c.save();c.translate(x,y);
     c.fillStyle='#070b2288';c.beginPath();c.ellipse(0,1,46,6,0,0,7);c.fill();
     const scale=i===0?1.64:1.24;
     c.scale(i===1?-scale:scale,scale);
     drawFighter(c,h.id,'idle',tick+i*13,0,h);c.restore();
   }
 }
 arrange(key){
   const i=+key[1];
   if(key[0]==='f'){if(this.faction===i)return;this.faction=i;this.slot=0;this.ids=teamIDs(i).slice(0,3)}
   if(key[0]==='s')this.slot=i;
   if(key[0]==='h'){
     const id=key.slice(1),j=this.ids.indexOf(id);
     if(!teamIDs(this.faction).includes(id))return;
     if(j>=0)this.ids[j]=this.ids[this.slot];
     this.ids[this.slot]=id;this.slot=(this.slot+1)%3;
   }
   this.hangar();
 }
 start(save,outfit=false){
   this.clear();
   this.ids=save?save.ids.map(id=>id==='x'?'jessie':id):this.ids;
   this.faction=factionOf(this.ids);
   this.runner=save?safeName(save.name):this.name;
   this.run=new MugenRun(this.ids,save,{
     credits:this.io.credits,
     sfx:(key,source)=>sound.play(key,source),
     swap:h=>sound.scene('battle',h.id),
     save:state=>!this.net&&this.write('run',{...state,name:this.runner}),
     end:record=>this.finish(record)
   });
   // Only intercept a chart on launch. Closing the pack, completing a node
   // and resuming a fight must not start another preflight.
   this.initialPack=this.run.stop==='atlas'&&!this.run.styles?.pending&&this.run.state==='run';
   this.pendingPack=outfit||this.initialPack;
   if(this.net){
     this.run.coop=this.net.party.coop;
     this.runner=this.run.coop.names[this.run.coop.side];
   }
   this.run.checkpoint();
   delete this.root.dataset.control;
   this.root.className='mg-play'+(this.touch?' touch':'');
   this.root.innerHTML=`<div class="mg-compact">
     <div class="mg-stage"><b></b><span></span>${btn('pause',icon('pause'))}</div>
     <div class="mg-trio">${this.ids.map((id,i)=>'<button data-key="'+['one','two','three'][i]+'">'+this.io.portrait(cast(id).i)+'<span>'+cast(id).name+'</span><meter min="0" max="100"></meter><meter min="0" max="100"></meter></button>').join('')}</div>
     <div class="mg-armory"><b></b><span></span>${btn('pack',pick('背包','Pack')+' <em></em>','mg-pack-compact')}</div>
     <div class="mg-objective"><span></span><b></b></div>
    </div><div class="mg-field"><div class="mg-center"><div class="mg-view">
     <canvas width="640" height="360" aria-label="MUGEN"></canvas>
     <div class="mg-slots">${this.ids.map((id,i)=>'<button data-key="'+['one','two','three'][i]+'" aria-label="'+cast(id).name+'"></button>').join('')}</div>
     <button type="button" data-m="pack" class="mg-pack-zone" aria-label="${pick('装备背包','Backpack')}" aria-keyshortcuts="B"></button>
     ${btn('pause',icon('pause'),'mg-pause')}
    </div>
    <div class="mg-reads"></div></div>
    ${quickBelt()}
    <div class="mg-pad">${[
     ['left','◀'],['right','▶'],['jump','▲',pick('跳跃','Jump')],['drop','▼',pick('下落','Drop through platform')],['guard',pick('防','Guard')],['dash',pick('翻滚','Roll')],
     ['weapon',pick('换武','Swap')],['reload',pick('换弹','R'),pick('装弹或换线圈','Reload or replace coil')],['use',pick('互动','Use')],['tag',pick('换人','Tag')],['j',pick('轻','J')],['k',pick('重','K')],['l',pick('技','L')],['u',pick('必','U')]
    ].map(([k,n,label=n])=>'<button data-key="'+k+'" aria-label="'+label+'">'+n+'</button>').join('')}</div></div>`;
   if(this.net){
     this.root.classList.add('mg-linked');
     this.root.querySelector('.mg-belt>div:nth-of-type(2)').className='mg-net-hud';
     this.root.querySelectorAll('.mg-trio button span').forEach((el,i)=>el.textContent=this.run.coop.names[i]||'CPU');
     for(const control of this.root.querySelectorAll('.mg-pad [data-key=tag],.mg-net-hud')){
       control.setAttribute('aria-label',pick('服务器','Servers'));
       control.onclick=()=>{this.clear();GameLanes.panel(this.net)};
     }
   }
   this.c=this.root.querySelector('.mg-view canvas').getContext('2d');
   this.belt=[...this.root.querySelectorAll('.mg-belt button')];
   this.weaponKey=this.root.querySelector('.mg-pad [data-key=weapon]');
   this.weaponKey.classList.add('mg-tool');
   this.readout=this.root.querySelector('.mg-reads');
   this.compact=this.touch&&matchMedia('all');
   this.gauge=[...this.root.querySelectorAll('.mg-trio button')];
   this.readouts=['.mg-stage b','.mg-stage span','.mg-objective span','.mg-objective b',
     '.mg-armory b','.mg-armory span','.mg-armory em'].map(q=>this.root.querySelector(q));
   this.resume();
 }
 resume(){
   this.clear();this.mode='game';this.acc=0;this.root.classList.toggle('ride',this.run.state==='transit');
   this.root.querySelector('.mg-shade')?.remove();
   this.freezeControls(false);
   if(this.run.styles?.pending){this.draft();return}
   if(this.run.state==='upgrade'){this.upgrade();return}
   if(this.net&&this.run.stop==='atlas'&&!this.net.party.prepared)this.pendingPack=true;
   if(this.run.phantom)this.pendingPack=false;
   if(this.run.state==='run'&&this.pendingPack){
     this.paint();this.pack();return;
   }
   if(this.run.state==='run'&&this.run.stop){
     this.paint();this.stopover();return;
   }
   if(this.run.state==='run'&&!this.run.phantom&&this.run.intel&&this.run.index===0&&!this.run.node.briefed){
     this.briefing();return;
   }
   sound.scene('battle',this.run.localPlayer.id);
   this.paint();
 }
 briefing(quiet=false){
   this.clear();this.root.querySelector('.mg-shade')?.remove();
   this.paint();this.freezeControls(true);
   this.mode='briefing';sound.scene('pause');
   this.panel=new MugenBriefing(this,quiet);
 }
 closeBriefing(pack=false){
   const g=this.run;
   this.release();
   if(pack&&!this.net){
     this.mode='game';this.backToBrief=true;this.pack();return;
   }
   if(!g.node.briefed&&g.index===0){
     // Only acknowledge this route. A review must never bank combat progress.
     g.node.briefed=g.entry.node.briefed=true;
     g.events.save?.(g.entry);
   }
   this.resume();
 }
 freezeControls(block){
   for(const el of this.root.querySelectorAll('.mg-wrap,.mg-view,.mg-pad,.mg-compact,.mg-belt'))el.inert=block;
 }
 draft(){
   this.clear();this.mode='draft';this.freezeControls(true);sound.scene('pause');
   this.panel=new MugenDraft(this);
 }
 inspectDraft(i){
   if(!this.panel||!(this.panel instanceof MugenPack))return;
   this.stylePack=this.panel;this.stylePack.el.hidden=true;
   this.mode='draft';this.panel=new MugenDraft(this,true,i);
 }
 closeDraft(){
   this.release();
   if(this.stylePack){
     this.panel=this.stylePack;this.stylePack=null;this.mode='pack';
     this.panel.el.hidden=false;
     this.panel.el.querySelector('[data-pack=style]')?.focus({preventScroll:true});
   }else this.resume();
 }
 pack(confirmed=false){
   if(this.run?.state!=='run'||!['game','pause'].includes(this.mode))return;
   if(this.run.phantom){
     this.pendingPack=false;
     this.io.toast(pick('幻影格斗使用角色本职武器','Duel uses signature weapons'));return;
   }
   if(this.net&&!confirmed&&!this.run.stop){
     this.net.party.openPack=true;return;
   }
   this.pendingPack=false;
   this.clear();this.root.querySelector('.mg-shade')?.remove();
   this.mode='pack';this.freezeControls(true);sound.scene('pause');
   this.panel=new MugenPack(this);
 }
 closePack(){
   this.initialPack=false;
   this.panel.destroy();
   if(this.merchant){
     const shop=this.merchant;this.merchant=null;
     shop.i=this.panel.i;this.panel=shop;shop.sel=0;
     this.mode='market';shop.el.hidden=false;shop.render(true);return;
   }
   this.panel=null;
   if(this.net){this.net.party.preparedKit();return}
   if(this.backToBrief){this.backToBrief=false;this.briefing(true);return}
   this.resume();
 }
 release(){
   this.panel?.destroy();this.panel=null;this.clear();
 }
 stopover(){
   const g=this.run,n=g.node;
   this.clear();this.freezeControls(true);sound.scene('pause');
   this.mode=g.stop;
   const exit=()=>{this.release();this.hangar()};
   if(g.stop==='atlas'){
     sound.scene('menu');
     this.panel=new MugenAtlas(this.root,{
       seed:g.seed,stage:g.level,routeLength:g.routeLength,path:g.path,faction:this.faction,cash:g.depot.cash,coins:g.depot.coins,reduce:this.io.reduce,
       coop:g.coop,
       onPick:node=>{if(this.net){this.net.party.launch(node);return}if(g.selectNode(node)){this.release();this.resume()}},
       onPack:()=>{this.release();this.pendingPack=true;this.resume()},
       onExit:exit
     });
   }else if(['swarm','maze','runner','car','flight','breach'].includes(g.stop)){
     const vehicle=['car','flight'].includes(g.stop);
     const party=this.net?.party;
     if(g.stop==='car'&&party&&!party.rideRoles){party.seats();return}
     const Mode=vehicle?MugenVehicle:g.stop==='breach'?MugenBreach:MugenSortie;
     const h=g.heroes[g.stop==='runner'?n.runner:g.slot];
     sound.scene('battle',h.id);
     this.sceneClock=0;
     this.panel=new Mode(this.root,{
       roles:g.stop==='car'?party?.rideRoles:undefined,
       lead:g.slot,loss:Math.round(24*g.penalty),
       coop:g.coop,crew:g.coop?.names.map((name,i)=>{
         const a=g.heroes[i];
         return {hero:a.id,system:a.system,quickStep:MugenGear.current(a)==='knife'&&a.meleeId==='knife',
           meleeRush:g.canRush(a)||a.system==='blade'||a.system==='fist',pursuit:a.talents?.pursuit||0,
           rushBlade:a.knife&&!a.rulerMode?a.meleeId:null,traits:[...a.traits],
           power:a.load.attack*(1+g.perks[0]*.15)*g.styles.growth};
       }),
       kind:g.stop,hero:h.id,system:h.system,quickStep:g.coop?MugenGear.current(h)==='knife'&&h.meleeId==='knife':g.quickStep,
       meleeRush:g.canRush(h)||h.system==='blade'||h.system==='fist',pursuit:h.talents?.pursuit||0,
       rushBlade:h.knife&&!h.rulerMode?h.meleeId:null,
       traits:[...h.traits],power:h.load.attack*(1+g.perks[0]*.15)*g.styles.growth,faction:this.faction,
       squad:g.heroes.filter(a=>a.hp>0).map(a=>a.id),
       stage:g.level,pressure:g.pressure,seed:g.room.seed,theme:g.room.theme,index:g.index,count:n.count,reduce:this.io.reduce,
       onSegment:score=>{
         // Convoys and flights keep their live canvas, vehicle and music across checkpoints.
         if(!vehicle||g.room.boss)return;
         g.finishScene(true,score,this.sceneClock);this.sceneClock=0;
         g.arrive();
       },
       onExit:exit,onFinish:(won,score)=>{
         this.release();g.finishScene(won,score,this.sceneClock);
         if(g.state==='over')return;
         if(!won){
           const loss=n=>'−'+Math.round(n*g.penalty);
           this.io.toast(vehicle?pick('载具受损 · 你 ','Hull down · You ')+loss(16)+pick(' / 队友 ',' / Allies ')+loss(13)+' HP':
             pick('突围受阻 · ','Repelled · ')+loss(24)+' HP');
         }
         this.resume();
       }
     });
     if(party&&g.stop==='car')party.rideRoles=null;
   }else if(['chest','reveal'].includes(g.stop)){
     this.panel=new MugenSignal(this.root,g,this.io.reduce,()=>{
       this.release();
       if(g.stop==='reveal')g.reveal();
       else g.leaveStop();
       this.resume();
     });
   }else{
     this.mode='market';
     this.panel=new MugenMarket(this,g.stop==='arcade'?{kind:n?.game}:undefined);
   }
 }

 closeMarket(){
   if(!this.run.leaveStop())return;
   this.panel.destroy();this.panel=null;this.resume();
 }

 paint(){
   const g=this.run,small=this.compact?.matches&&g.state!=='transit';
   MugenView.draw(this.c,g,this.touch,this.io.reduce,small);
   this.root.classList.toggle('sprinting',!!g.localPlayer.sprinting);
   const phantom=!!g.phantom&&g.state==='run';
   const melee=!phantom&&g.canRush(g.localPlayer);
   const controls=[g.quickStep,!!g.arena,melee,I18n.en,phantom].join('/');
   if(this.root.dataset.control!==controls){
     this.root.dataset.control=controls;
     this.root.classList.toggle('mg-phantom',phantom);
     const button=k=>this.root.querySelector('.mg-pad [data-key="'+k+'"]');
     const q=button('dash');q.ariaLabel=q.textContent=phantom?pick('武技','Q'):g.quickStep?pick('滑步','Step'):pick('翻滚','Roll');
     const reload=button('reload');reload.ariaLabel=reload.textContent=phantom?pick('瞄准','Aim'):pick('换弹','R');
     const use=button('use');use.ariaLabel=use.textContent=phantom?pick('抓取','Grab'):pick('互动','Use');
     button('jump').ariaLabel=g.arena?pick('前进','Advance'):pick('跳跃','Jump');
     button('drop').ariaLabel=phantom?pick('防御','Guard'):g.arena?pick('后退','Retreat'):pick('下落','Drop through platform');
     // Reuse the cycle key on touch. The three weapon slots always stay live.
     const tool=this.weaponKey;
     tool.dataset.key=melee?'rush':'weapon';
     tool.setAttribute('aria-keyshortcuts',phantom?'E':melee?'G':'F');
     tool.ariaLabel=tool.textContent=melee?pick('突击','Rush'):pick('换武','Swap');
     tool.classList.toggle('pressed',this.held(tool.dataset.key));
     tool.classList.remove('low');
     delete tool.dataset.timer;
     this.root.classList.toggle('mg-duel',!!g.arena);
   }
   if(g.state==='run'&&!phantom)paintBelt(this.belt,g);
   if(!small)return;
   if(melee){
     const {label:timer,low}=MugenView.rushStatus(g);
     if(this.weaponKey.dataset.timer!==timer){
       this.weaponKey.dataset.timer=timer;
       this.weaponKey.classList.toggle('low',!!low);
       this.weaponKey.ariaLabel=pick('突击','Rush')+' '+(timer||pick('就绪','Ready'));
     }
   }
   const r=g.room,o=g.objective;
   const info=phantom?pick('X 幻影 · 格斗按键','Phantom X · Duel controls'):g.arena?g.open?pick('首领击破','Boss down'):pick('▲▼ 进退　◀▶ 绕行','▲▼ Move　◀▶ Circle'):g.open?pick('出口开启 → ','Exit → ')+pick(...MugenTransit.names[r.gate]):
     o&&!o.active?pick(...R.tasks[r.task])+(o.kind==='beacon'?' '+Math.round(o.pulse*100)+'%':''):
     g.mobs.length?pick('清除敌人 × ','Enemies × ')+g.mobs.length:pick('等待增援','Incoming');
   const a=MugenSquad.kit(g.localPlayer.id),p=g.localPlayer,weapon=MugenGear.read(p),id=MugenGear.current(p);
   const ammo=weapon.loading&&p.reloadID===id?Math.round(weapon.progress*100)+'%':
     weapon.gun||id==='side'&&p.system==='bow'?weapon.label:'∞';
   const short=n=>n<10000?n:n<1e6?Math.floor(n/1000)+'k':Math.floor(n/1e6)+'m';
   const lines=[pick(g.level+' 阶 '+(g.path.length+1)+'/'+g.routeLength,'ST.'+g.level+' '+(g.path.length+1)+'/'+g.routeLength),pick(...R.places[r.theme])+'　'+(1+r.index)+'/'+r.count,
    g.prompt?.text||info,'★ '+g.score,
     phantom?pick('Q 武技  E 换武  H 抓取','Q Action  E Swap  H Grab'):weapon.slot+' · '+weapon.name+'  '+ammo,
    '$'+short(g.depot.cash),String(short(g.depot.coins))];
   this.readouts.forEach((el,i)=>{if(el.textContent!==lines[i])el.textContent=lines[i]});
   const remaining=Math.ceil((p.invincible||p.signal?.left||0)/60);
   const stamp=[g.localSlot,remaining,Math.ceil(p.cd/60),Math.floor(p.energy),MugenSquad.dry(p,'L'),MugenSquad.dry(p,'U')].join('.');
   if(this.readout.dataset.value!==stamp){
     this.readout.dataset.value=stamp;
     const status=(key,value)=>MugenSquad.dry(p,key)?
       '<span class="mg-empty">'+pick('无弹','Empty')+'</span>':value;
     this.readout.innerHTML='<div><b>L</b>'+a.skill+'　'+status('L',p.cd?Math.ceil(p.cd/60)+'s':pick('就绪','OK'))+'</div>'+
      '<div><b>U</b>'+a.ult+'　'+status('U',remaining?remaining+'s':Math.floor(p.energy)+'%')+'</div>';
   }
   this.gauge.forEach((el,i)=>{
     const h=g.heroes[i],values=el.querySelectorAll('meter');
     el.classList.toggle('on',i===g.localSlot);el.classList.toggle('down',h.hp<=0);
     values[0].value=h.hp/h.maxHp*100;values[1].value=h.energy;MugenView.vitals(el,h);
   });
 }
 sheet(mode,title,body,buttons){
   this.clear();this.mode=mode;this.freezeControls(true);
   this.root.querySelector('.mg-shade')?.remove();
   this.root.insertAdjacentHTML('beforeend','<div class="mg-shade"><div class="mg-sheet" role="dialog" aria-modal="true">'+
    '<h2>'+title+'</h2>'+body+'<footer>'+buttons+'</footer></div></div>');
   // Waiting players must not confirm a group exit with a buffered key.
   if(mode!=='sync'&&mode!=='seats')this.root.querySelector('.mg-sheet button')?.focus({preventScroll:true});
 }
 upgrade(){
   const g=this.run;
   sound.scene('pause');sound.play('win');
   this.sheet('upgrade',g.index===0&&(g.level-1)%10===0?pick('升入第 '+g.rank+' 阶','Tier '+g.rank+' reached'):
     pick('第 '+(g.level-1)+' 阶段通过','Stage '+(g.level-1)+' clear'),
     '<p>'+(this.net?pick('投票选择全队强化。平票时采用房主的选择。','Vote for a squad bonus. Host breaks ties.'):pick('选择一项全队强化，持续至本次挑战结束。','Pick a squad upgrade for the rest of this run.'))+'</p><div class="mg-buffs">'+
     g.choices.map((i,n)=>{
       const a=R.traits[i];
       return btn('buff'+i,'<em>0'+(n+1)+'</em><b>'+pick(a[0],a[1])+'</b><span>'+pick(a[2],a[3])+'</span>');
     }).join('')+'</div>',btn('dock',this.net?pick('退出组队','Leave crew'):pick('保存并返回','Save & exit')));
 }
 stats(){
   const r=this.run.record;
   return '<div class="mg-tally">'+[[r.cleared,pick('通关','Stages')],[r.rooms,pick('场景','Scenes')],[r.kills,pick('击破','Kills')],[r.score,pick('得分','Score')]].map(([v,label])=>'<div><b>'+v+'</b>'+label+'</div>').join('')+'</div>';
 }
 finish(r){
   if(this.net){
     sound.scene('off');sound.play('lose');
     this.sheet('over',pick('合作任务结束','Co-op run complete'),this.stats()+'<p>'+this.run.coop.names.join(' · ')+'</p>',
       btn('dock',pick('返回整备','Hangar'),'gold'));return;
   }
   const entry={...r,name:this.runner};
   const scores=[entry,...this.records].sort(MugenRun.compare);
   this.write('scores',scores.slice(0,10));this.write('run',null);
   this.run.state='over';
   sound.scene('off');sound.play('lose');
   const pos=scores.indexOf(entry)+1;
   this.sheet('over',pos===1?pick('刷新纪录！','New record!'):pick('挑战结束','Run over'),
     this.stats()+'<p>'+this.runner+'　'+minutes(r.elapsed)+'　'+pick('最佳连击 ','Max hits ')+r.combo+'</p>',
     btn('again',pick('再来一次','Retry'),'gold')+btn('board',pick('战绩榜','Scores'))+btn('dock',pick('整备','Hangar')));
 }
 pause(){
   if(this.mode!=='game')return;
   if(this.net){
     this.sheet('pause',pick('联机小队','Online squad'),this.stats()+'<p>'+
       pick('队伍正在等待你。离开将结束全队任务，单人存档不受影响。','Your crew is waiting. Leaving ends the mission for everyone. Your solo save is safe.')+'</p>',
       btn('unpause',pick('继续','Resume'),'gold')+btn('servers',pick('服务器','Servers'))+btn('rules',pick('玩法','Guide'))+btn('dock',pick('退出组队','Leave crew')));return;
   }
   if(this.run.state==='transit'){
     this.run.arrive();this.root.classList.remove('ride');
     if(this.run.styles?.pending){this.draft();return}
   if(this.run.state==='upgrade'){this.upgrade();return}
     if(this.run.stop){this.resume();return}
   }
   sound.scene('pause');
   this.sheet('pause',levelText(this.run.level),this.stats()+
    (this.run.room.shift?'<p>'+pick(...R.shifts[this.run.room.shift])+'</p>':'')+
    '<p>'+pick('离开后从当前区域入口继续。结算将结束本次挑战。','Leaving saves this room’s entrance. Banking ends this run.')+'</p>',
    btn('unpause',pick('继续','Resume'),'gold')+(this.run.phantom?'':btn('pack',pick('装备背包','Backpack'),'mg-outfit'))+
    (this.run.intel&&!this.run.phantom?btn('intel',pick('战前简报','Briefing')):'')+btn('rules',pick('玩法','Guide'))+
    btn('mute',this.soundBtn())+btn('dock',pick('保存并返回','Save & exit'))+btn('bank',pick('结算','Bank score')));
 }
 rules(){
   const tips=[
    [pick('攻击','Attacks'),pick('J 轻击，按住连击或连射。K 重击，长按蓄力、松开出招。F 切武器，跳过空槽。L 技能，U 满能量必杀。','J light (hold to chain or fire). Tap K for heavy, or hold and release to charge. F cycles equipped weapons. L skill, U full-meter super.')],
    [pick('蓄力','Charging'),pick('基础蓄力无需天赋。额外效果取决于武器、流派和天赋。例如「铁布衫」只在手套蓄力时生效，「贯日」需要满蓄箭。双棍状态下，原生武器的 K 改为连击。','Charging is innate. Bonus effects require the right weapon and talent. Iron shirt needs charging gloves. Sunpiercer needs a fully drawn bow. With twin sticks, signature K chains instead.')],
    [pick('预警','Warning'),pick('小怪头顶的色条填满就出招。离开标记落点，按方向和 Q 闪避。手持短激光刃时 Q 改为滑步。','Move off the mark before the cast meter fills. Press a direction and Q to dodge. Q quicksteps with a laser knife.')],
    [pick('防御','Guard'),pick('站在地面面朝来袭方向，按住 C 格挡。命中前 9 帧内按下可弹反，全职业可用。「逆震」只增强近身反击。','Face the attack on the ground. Hold C to guard or press in the last 9 frames to parry with any hero. Rebuff boosts the close counter only.')],
    [pick('联机合作','Online co-op'),pick('填写 ID，用四位 PIN 组队。房主选阵营和航线，2 人可带电脑队友，3 人各选一名英雄。联机只保留本局进度，离开会结束全队任务。','Enter an ID and share a four-digit PIN. The host chooses a faction and route. Pick one hero each. A CPU fills a duo’s third seat. Co-op is session-only. Leaving ends the run for all.')],
    [pick('个人钱包','Wallet'),pick('联机时现金、金币和信用点各自结算。击杀和拾取归本人，通关奖励每人一份。信用点按本机玩家 ID 保存，点商城余额可切换。','Cash, gold and credits are personal. Kills and pickups pay the player. Clears pay everyone. Tap the shop balance to switch local IDs.')],
    [pick('个人整备','Loadout'),pick('联机时每人独立购物、装备道具和学习天赋。按 B 或点背包可让全队暂停整备。全员确认后继续。阶段强化投票决定，平票由房主决定。','Buy gear, equip items and learn talents individually. Press B or tap the pack to regroup. Everyone confirms before moving on. Vote on team bonuses, with the host breaking ties.')],
    [pick('线路','Connection'),pick('优先直连，三人局可由队友转发。区域节点显示队内最慢两人经节点的预估单程耗时，WS / 中继显示本机请求往返耗时。请保持游戏在前台。','Direct play first. A third pilot can forward inputs. Regional routes estimate the slowest pair’s one-way delay. WS / Relay show your request round trip. Keep the game in the foreground.')],
    [pick('星图','Chart'),pick('沿航线选择下一站。走完八个节点通过一个阶段，第四站可去商店，沿公路或航道可直达首领。','Pick a connected node. Clear eight nodes per stage. The market is at stop four. Drive or fly straight to the boss.')],
    [pick('传奇档案','Legends'),pick('从机库或背包技能页进入预览。按 J、K、L、U 试招，空格暂停，R 重播。预览不会消耗物资。','Preview moves in the hangar or pack. J, K, L and U select attacks, Space pauses, R replays. No supplies are spent.')],
    [pick('应急','Emergency'),pick('列车和机舱内有突发事件，由你响应屏幕提示。时机正确的格挡能把来物反弹给敌人。','Follow prompts on trains and planes. Time your guard to bounce incoming cargo back at enemies.')],
    [pick('战前简报','Briefing'),pick('地面战开始前查看敌方弱点。轻击、重击和 L 按近战或弹道分别结算，与装备的元素加成相加。伤害数字旁的 ↑ 表示增伤，↓ 表示减伤。暂停可回看。','Ground routes brief you on enemy defences. Melee or projectile modifiers add to the equipped element on direct J, K and L hits. ↑ means extra damage, ↓ means reduced damage. Review from Pause.')],
    [pick('移动','Move'),pick('AD 移动，双击疾跑。W 二段跳，S 或 ↓ 下穿平台，C 防御。','AD move, double-tap to sprint. W jumps twice, S or ↓ drops through, C guards.')],
    [pick('整备','Refit'),pick('补给站有可购护甲时每批保留一格，单人模式下三人共享。第八格可选弹药种类。战斗中不掉弹药或宝箱，离站前备好弹药、箭和线圈。','One of eight slots is reserved for available armor. Pick an ammo type in slot eight. Stock up on ammo, arrows and coils for the squad. No ammo or chest drops in fights.')],
    [pick('武器','Arms'),pick('点武器格直接切换，或按 F 轮换。打空自动装弹，R 提前装弹或更换线圈。非枪炮系开枪命中不充能。','Tap a weapon or press F to cycle. Auto-reload on empty. R tops up or fits a coil. Only gunners gain meter from gunfire.')],
    [pick('天赋','Talents'),pick('击败战斗、车战或空战的关底首领后，点头像比较天赋。联机不抽换人或电脑专用天赋。重复学习可升级。点背包内的天赋查看详情。','Defeat the final boss of a combat, road or air route. Tap a portrait to compare rolls. Co-op omits tag and CPU bonuses. Duplicate talents level up. Inspect talents in your pack.')],
    [pick('背包','Gear'),pick('B 打开背包，强化攻击、装配护甲和道具。每人每种道具限一件。穿任一重甲无法疾跑。按 1 / 2 / 3 或 Z / V / N 使用道具，也可直接点道具栏。','B opens the pack for upgrades, armor and items. One of each item per hero. Any heavy piece disables sprinting. Tap an item or press 1 / 2 / 3 or Z / V / N.')],
    [pick('未知','Signals'),pick('问号可能遇到宝箱、敌对英雄或 X 幻影。小游戏每星给 $200，成功加金币并选卡，三星得 1.2 金币。','? can reveal treasure, rivals or a phantom X. Games pay $200 per star, a card and gold. Three stars pay 1.2 gold.')],
    [pick('幻影格斗','Phantom Duel'),pick('遇到 X 时真人同屏对打，单人用 Tab 换人。临时改用格斗操作，A/D 移动、W 跳、S 防、J 轻、K 重、L 技、U 必杀、Q 武技、E 切武、I 瞄准、H 抓。使用本职武器，战后恢复背包。','Players fight X together on one stage. Solo players tag with Tab. A/D move, W jump, S guard, J light, K heavy, L skill, U super, Q action, E swap, I aim, H grab. Your pack returns after the duel.')],
    [pick('近战','Melee'),pick('各队员出发前可从四把近战武器中选一把，进入首站后锁定。耐力耗尽时松开攻击和防御回气。打空敌人韧性后追击，伤害提高 35%。拾取金色核心可获得 5 秒霸体，受伤但不会被打断。','Choose one of four blades per hero before the first stop. Rest between attacks. Break enemy poise for +35% damage. Gold cores prevent stagger for 5s. Damage still applies.')],
    [pick('突击','Rush'),pick('按 G 或点右侧「突击」贴近敌人并出招。额外消耗 12 耐力，冷却 2 秒。途中会受伤。习得「追身」后，点近战轻击也能突击。','Press G or tap Rush to close in and strike. Costs 12 extra stamina and recharges in 2s. You can be hit. Pursuit lets you rush by tapping a melee light attack.')],
    [pick('首领','Boss'),pick('自动锁定目标。W / S 前进后退，A / D 绕行。避开红色攻击区，趁敌人收招时还击。紫圈预告增援，打倒首领可消除召唤兵。','Automatic lock. W / S move forward and back, A / D circle. Dodge red strikes and punish the recovery. Purple rings mark reinforcements. Drop the boss to dispel them.')],
    [pick('公路','Convoy'),pick('多人按顺序选驾驶、机枪或摩托。机枪过热停火 1.5 秒，摩托有独立弹匣。两人若选摩托，车上另一人兼任驾驶和射击。','Pick driver, gunner or rider in turn. The turret cools for 1.5s on overheat. The bike reloads separately. In a duo with a bike the other player runs the truck.')],
    [pick('空战','Air raid'),pick('每人一架，方向移动，J 射击，R 换弹，Q 闪避。接近首领时会切到机尾视角。','One fighter each. Steer with arrows, fire J, reload R and dodge Q. The camera shifts behind you at the boss.')],
    [pick('破舱','Breach'),pick('每人独立移动和射击。WASD 移动，鼠标或方向键瞄准，J 开火，R 换弹，Q 清弹。击毁三批巡逻机，再进入青色舱门。','Each player moves and shoots. WASD move, mouse or arrows aim, J fire, R reload, Q clear. Defeat three squads and reach the cyan exit.')],
    [pick('配合','Team'),pick('单人用 Tab 或 E 轮换，联机固定角色。靠近按 H 互动，按住救起队友。全队倒地即结束。','Solo tags with Tab or E. Co-op heroes are fixed. H interacts. Hold H near a fallen ally to revive. A wipe ends the run.')],
    [pick('战绩','Scores'),pick('通关数优先，再比区域数、得分和用时。连击中换人命中加 100，三人接力再加 400。暂停可提前结算。','Stages first, then rooms, score and time. Land a tag combo for 100, all three for another 400. Pause to bank a score.')]
   ];
   this.sheet('rules',pick('无线模式','MUGEN'),'<div class="mg-tips">'+tips.map(([a,b])=>'<p><b>'+a+'</b>'+b+'</p>').join('')+'</div>',btn('close',pick('返回','Back'),'gold'));
 }
 board(){
   const rows=this.records;
   const grid=rows.map((r,i)=>'<li><strong>'+pad(i+1)+'</strong><b>'+safeName(r.name)+'</b><div>'+r.ids.map(id=>this.io.portrait(cast(id).i)).join('')+'</div><span>'+r.cleared+' / '+r.rooms+'</span><span>'+Number(r.score)+'</span><time>'+minutes(r.elapsed)+'</time></li>').join('');
   this.sheet('board',pick('本机战绩榜','Local records'),'<p>'+pick('按通关数、累计区域、得分、用时排名','Stages / rooms, score, then fastest time')+'</p>'+
    (rows.length?'<ol class="mg-scores">'+grid+'</ol>':'<p>'+pick('完成挑战或在暂停菜单结算，留下你的第一个纪录。','Finish a run or bank it from Pause to post your first score.')+'</p>'),btn('close',pick('返回','Back'),'gold'));
 }
 action(key){
   if(key.startsWith('seat-')){this.net?.party.chooseSeat(key.slice(5));return}
   if(key==='crew'&&this.mode==='hangar'){
     this.net=new MugenNetwork(this,teamIDs);return;
   }
   if(key==='initials'){
     const input=this.root.querySelector('#mg-call');
     this.root.querySelector('[data-m=initials]').hidden=true;
     input.hidden=false;input.focus();return;
   }
   if(key==='mute'){
     this.io.toggle();
     for(const b of this.root.querySelectorAll('[data-m="mute"]'))b.innerHTML=this.soundBtn();
     return;
   }
   if(key==='full'){this.io.full();return}
   sound.play(key==='exit'||key==='close'?'back':'select');
   if(key==='start'&&this.save){
     this.sheet('overwrite',pick('重新出发？','New run?'),'<p>'+pick('开始新挑战将替换当前存档。','Starting over will replace your active run.')+'</p>',
      btn('close',pick('取消','Cancel'))+btn('again',pick('新挑战','New run'),'gold'));return;
   }
   if(['start','again'].includes(key)){this.start();return}
   if(key==='outfit'&&this.mode==='hangar'){this.start(this.save,true);return}
   if(key==='pack'){this.pack();return}
   if(key==='resumeSave'){this.start(this.save);return}
   if(key==='exit'){this.io.exit();return}
   if(key==='dock'){this.hangar();return}
   if(key==='pause'){this.pause();return}
   if(key==='servers'&&this.net){GameLanes.panel(this.net);return}
   if(key==='unpause'){this.resume();return}
   if(key==='intel'&&this.mode==='pause'&&this.run.intel){this.briefing();return}
   if(key==='bank'){
     this.sheet('bank',pick('结束本次挑战？','End this run?'),this.stats(),btn('close',pick('取消','Cancel'))+btn('settle',pick('确认结算','Bank score'),'gold'));return;
   }
   if(key==='settle'){this.finish(this.run.record);return}
   if(key==='legends'){this.panel=new MugenLegends(this,this.ids[this.slot]);return}
   if(key==='rules'){this.rules();return}
   if(key==='board'){this.board();return}
   if(key==='close'){
     if(!this.run||this.run.state==='over')this.hangar();
     else {this.mode='game';this.pause()}
     return;
   }
   if(key.startsWith('buff')){if(this.net){this.net.party.vote(+key.slice(4));return}this.run.choose(+key.slice(4));this.resume();return}
   if(this.mode==='hangar'&&/^[fsh]/.test(key))this.arrange(key);
 }
 binding(code){
   if(this.run?.phantom){
     if(code==='KeyE')return 'weapon';
     if(code==='KeyI')return 'reload';
     if(code==='KeyR'||code==='KeyF')return;
   }
   return codes[code];
 }
 held(key){
   for(const code of this.keys)if(this.binding(code)===key)return true;
   for(const k of this.points.values())if(k===key)return true;
   return false;
 }
 pressed(key){
   this.root.querySelector(':is(.mg-pad,.mg-belt) [data-key="'+key+'"]')?.classList.toggle('pressed',this.held(key));
 }
 point(id,key,cancel=false){
   const old=this.points.get(id);
   if((old||null)===key)return;
   this.points.delete(id);
   if(old){
     this.pressed(old);
     if(cancel&&!this.held(old)){
       this.taps.delete(old);
       if(!this.net&&old==='k')MugenSquad.cancelCharge(this.run.player);
     }
   }
   if(!key)return;
   this.points.set(id,key);this.taps.add(key);
   this.pressed(key);
 }
 sample(){
   const a={};
   for(const code of this.keys)a[this.binding(code)]=true;
   for(const set of [this.points.values(),this.taps])for(const k of set)a[k]=true;
   a.dir=Number(!!a.right)-Number(!!a.left);
   a.dirPress=!!a.dir&&this.taps.has(a.dir>0?'right':'left');
   a.rush=this.taps.has('rush');
   a.jPress=this.taps.has('j');
   a.tag=this.taps.has('tag');
   a.weapon=this.taps.has('weapon');a.reload=this.run?.phantom?!!a.reload:this.taps.has('reload');
   for(let i=0;i<3;i++){
     if(this.taps.has('item'+(i+1)))a.item=i;
     if(this.taps.has('weapon'+(i+1)))a.weaponSlot=i;
   }
   for(const [i,v] of ['one','two','three'].entries())if(this.taps.has(v))a.slot=i;
   this.taps.clear();return a;
 }
 key(e){
   const code=e.code;
   if(this.panel)return this.panel.key(e);
   if(e.target?.tagName==='INPUT'){
     if(['Enter','Escape'].includes(code)){e.target.blur();return true}
     return false;
   }
   if(code==='Tab'&&this.mode!=='game')return false;
   if(!e.repeat)sound.unlock();
   if(code==='KeyB'&&(this.mode==='pause'||this.mode==='game')){
     if(!e.repeat)this.pack();
     return true;
   }
   if(this.mode==='sync'){
     const leave=this.root.querySelector('[data-m=dock]');
     if(!e.repeat&&code==='Escape')leave?.focus();
     if(!e.repeat&&leave&&leave===document.activeElement&&['Enter','NumpadEnter','Space'].includes(code))leave.click();
     return true;
   }
   if(this.mode==='seats'){
     const jobs=[...this.root.querySelectorAll('.mg-seat-grid button')];
     if(code==='Escape'){this.root.querySelector('[data-m=dock]')?.focus();return true}
     if(/^Digit[123]$/.test(code)){if(!e.repeat)jobs[Number(code[5])-1].click();return true}
     if(code==='KeyP')return true;
   }
   if(code==='Escape'||code==='KeyP'){
     if(!e.repeat){
       if(this.mode==='game')this.pause();
       else if(this.mode==='pause')this.resume();
       else if(this.mode==='hangar')this.io.exit();
       else if(this.mode==='upgrade')this.hangar();
       else this.action('close');
     }
     return true;
   }
   if(this.mode!=='game'){
     const buttons=[...this.root.querySelectorAll(this.mode==='hangar'?'button':'.mg-sheet button:enabled')];
     const f=buttons.indexOf(document.activeElement);
     if(e.repeat)return true;
     if(code==='Enter'||code==='Space'){
       if(this.mode==='seats'&&f<0)return true;
       (buttons[f]||this.root.querySelector('[data-m=resumeSave],[data-m=start]')||buttons[0])?.click();
       return true;
     }
     if(this.mode==='upgrade'&&/^Digit[123]$/.test(code)){buttons[+code[5]-1]?.click();return true}
     if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(code)){
       const d=['ArrowLeft','ArrowUp'].includes(code)?-1:1;
       buttons[(Math.max(f,0)+d+buttons.length)%buttons.length]?.focus();return true;
     }
     return false;
   }
   const k=this.binding(code);
   if(k&&!e.repeat){this.keys.add(code);this.taps.add(k);this.pressed(k)}
   return !!k;
 }
 up(code){
   if(this.panel){this.panel.up(code);return}
   if(this.keys.delete(code))this.pressed(this.binding(code));
 }
 blur(){
   if(this.panel){this.panel.blur();return}
   this.clear();if(!this.net&&this.mode==='game')this.pause();
 }
 tick(t,ms){
   if(this.net?.party){this.net.party.tick(t,ms);return}
   if(this.panel){this.sceneClock=(this.sceneClock||0)+Math.min(100,ms)*.06;this.panel.tick(t,ms);return}
   if(this.mode==='hangar'){
     const step=this.io.reduce?0:Math.floor(t/53);
     if(step!==this.last){this.last=step;this.poster(step*3)}
     return;
   }
   if(this.mode!=='game')return;
   const g=this.run;
   this.acc+=Math.min(100,ms);
   while(this.acc>=1000/60&&this.mode==='game'){
     const last=g.state;
     // Keep short taps made during hit stop for the first playable frame.
     g.step(g.state==='run'&&g.freeze?{}:this.sample());
     this.acc-=1000/60;
     if(g.styles?.pending&&g.state!=='over'){this.resume();return}
     if(g.state==='upgrade'){this.upgrade();break}
     if(g.stop){this.resume();return}
     if(last!==g.state){
       this.clear();this.acc=0;
       this.root.classList.toggle('ride',g.state==='transit');
       break;
     }
   }
   this.paint();
 }
}
window.MugenCabinet=Cabinet;
})();
