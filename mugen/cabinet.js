// Cabinet UI and fixed-step adapter. Its saves never touch the campaign.
(() => {
'use strict';
const R=MugenRoute,{pick,t}=I18n;
const codes={
 KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'jump',ArrowUp:'jump',
 KeyS:'guard',ArrowDown:'guard',KeyC:'drop',KeyJ:'j',KeyK:'k',KeyL:'l',KeyU:'u',
 KeyQ:'dash',KeyE:'tag',KeyH:'use',KeyF:'weapon',Digit1:'one',Digit2:'two',Digit3:'three',Space:'skip'
};
const pad=n=>String(n).padStart(2,'0'),safeName=n=>String(n||'P1').toUpperCase().replace(/[^0-9A-Z]/g,'').slice(0,4)||'P1';
const btn=(key,text,cls='')=>'<button type="button" data-m="'+key+'" class="'+cls+'">'+text+'</button>';
const cast=id=>I18n.cast.find(h=>h.id===id);
const teamIDs=n=>I18n.cast.filter(h=>h.faction===Factions.names[n]).map(h=>h.id);
const minutes=v=>pad(Math.floor(v/3600))+':'+pad(Math.floor(v/60)%60);
const levelText=l=>pick('第 '+Math.ceil(l/10)+' 阶　'+l+' 关','Tier '+Math.ceil(l/10)+'　Stage '+l);
function valid(p){
 return p&&Array.isArray(p.ids)&&p.ids.length===3&&new Set(p.ids).size===3&&p.ids.every(id=>cast(id)&&cast(id).faction===cast(p.ids[0])?.faction);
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
     const b=e.target.closest('[data-m]');
     if(!b||b.disabled)return;
     if(e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-m]')!==b)return;
     sound.unlock();this.action(b.dataset.m);
   });
   // Browsers can redirect a touch in the gap between buttons to a nearby
   // label. Test the actual fingertip and capture each thumb independently.
   const hit=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]');
   on(root,'pointerdown',e=>{
     if(this.mode!=='game'||e.button!==0)return;
     const b=e.target.closest('[data-key]'),ride=this.run.state==='transit';
     if(!ride&&!b)return;
     e.preventDefault();sound.unlock();
     if(!ride&&e.pointerType==='touch'&&hit(e)!==b)return;
     this.root.setPointerCapture(e.pointerId);
     const k=ride?'skip':b.dataset.key;
     if(!ride&&b.closest('.mg-slots,.mg-trio')){
       this.portraits.set(e.pointerId,{b,x:e.clientX,y:e.clientY});
       b.classList.add('pressed');
       return;
     }
     if(k==='left'||k==='right')this.arrows.add(e.pointerId);
     this.point(e.pointerId,k);
   });
   const gesture=e=>{
     const id=e.pointerId,end=e.type!=='pointermove';
     const portrait=this.portraits.get(id);
     if(portrait){
       const {b,x,y}=portrait;
       const valid=hit(e)===b&&Math.hypot(e.clientX-x,e.clientY-y)<16;
       if(!end&&valid)return;
       this.portraits.delete(id);b.classList.remove('pressed');
       if(valid&&e.type==='pointerup')this.taps.add(b.dataset.key);
       return;
     }
     if(end){
       this.arrows.delete(id);this.point(id,null,e.type!=='pointerup');
     }else if(this.arrows.has(id)){
       const dir=hit(e)?.dataset.key;
       this.point(id,dir==='left'||dir==='right'?dir:null,true);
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
   return valid(s)&&Number.isSafeInteger(s.level)&&s.level>=1&&s.index>=0&&s.index<R.make(s.level,0).count&&
    Array.isArray(s.party)&&s.party.length===3&&s.party[s.slot]?.hp>0&&s.perks?.length===R.traits.length?s:null;
 }
 get records(){
   const a=this.read('scores',[]);
   return Array.isArray(a)?a.filter(valid).sort(MugenRun.compare).slice(0,10):[];
 }
 clear(){
   if(this.run&&this.held('k'))MugenSquad.cancelCharge(this.run.player);
   this.keys.clear();this.points.clear();this.taps.clear();this.portraits.clear();this.arrows.clear();
   this.root.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));
 }
 leave(){this.merchant?.destroy();this.merchant=null;this.panel?.destroy();this.panel=null;this.clear();this.ac.abort();this.root.replaceChildren()}
 soundBtn(){return icon(this.io.muted()?'mute':'sound')}
 hangar(){
   this.mode='hangar';this.clear();this.run=null;this.acc=0;
   const {root,io}=this,s=this.save,record=this.records[0];
   sound.scene('menu');root.className='mg-hangar';root.style.setProperty('--mgc',Factions.colors[this.faction]);
   root.innerHTML=`
   <canvas class="mg-dusk" width="640" height="360"></canvas>
   <div class="mg-wrap">
    <header>${btn('exit',icon('back')+' '+pick('主菜单','Home'))}
    <div class="mg-record">${pick('最高纪录','BEST')}　<b>${record?record.cleared+' '+pick('关','ST')+'  /  '+record.score:'——'}</b></div>
    ${btn('rules',pick('玩法','Guide'))}${btn('board',pick('战绩榜','Scores'))}
    ${btn('mute',this.soundBtn())}${document.fullscreenEnabled?btn('full',icon('full')):''}</header>
    <div class="mg-setup">
     <section class="mg-poster">
      <canvas class="mg-city" width="400" height="310"></canvas>
      <div class="mg-art"><canvas width="166" height="37" aria-label="MUGEN"></canvas>
       <p>${pick('无线模式','ENDLESS MODE')}</p></div>
      <div class="mg-start-copy"><strong>${pick('弦月港','Crescent Harbour')}</strong>
      <div>${pick('每关 6–7 区　每 10 关升阶','6–7 rooms per stage · Tier up every 10')}</div></div>
     </section>
     <section class="mg-team">
       <div class="mg-leader"><b>${t(Factions.fullNames[this.faction])}</b><span>${pick('选择阵营','Choose faction')}</span></div>
       <div class="mg-factions">${Factions.names.map((n,i)=>btn('f'+i,'<canvas data-f="'+i+'" width="64" height="64"></canvas><span>'+t(n)+'</span>',i===this.faction?'on':'')).join('')}</div>
       <div class="mg-label">${pick('出战顺序','Squad order')}<span>${pick('另两人由电脑操控','Two CPU allies')}</span></div>
       <div class="mg-line">${this.ids.map((id,i)=>btn('s'+i,'<em>'+(i===0?'1P':'CPU')+'</em>'+io.portrait(cast(id).i)+'<span>'+cast(id).name+'</span>',this.slot===i?'on':'')).join('')}</div>
       <div class="mg-pool">${teamIDs(this.faction).map(id=>btn('h'+id,io.portrait(cast(id).i)+(this.ids.includes(id)?'<em>'+(this.ids.indexOf(id)+1)+'</em>':''),this.ids[this.slot]===id?'on':'')).join('')}
        <p>${pick('先选位置<br>再点头像替换','Pick slot,<br>then hero')}</p></div>
       <div class="mg-pilot">${pick('街机署名','Initials')}<input id="mg-call" aria-label="${pick('街机署名','Initials')}" maxlength="4" autocomplete="off" spellcheck="false" value="${this.name}" ${this.touch?'hidden':''}>${this.touch?btn('initials',this.name+' · '+pick('修改','Edit')):''} <span>${pick('本机记分','Local scores')}</span></div>
       <div class="mg-launch">
       ${btn('outfit','<strong>'+pick('装备背包','Backpack')+'</strong><small>'+(s?pick('继续存档','Load save'):pick('开启新挑战','Start run'))+'</small>','mg-outfit')}
       ${s?btn('resumeSave',pick('继续','Resume')+' · '+s.level+'–'+(s.index+1),'gold'):''}
       ${btn('start',(s?pick('新挑战','New run'):pick('开始挑战','Start run'))+icon('next'),s?'':'gold')}</div>
     </section>
    </div>
   </div>`;
   for(const el of root.querySelectorAll('[data-f]'))Factions.draw(el.getContext('2d'),+el.dataset.f,0,true);
   for(const el of root.querySelectorAll('.mg-pool button'))el.title=el.ariaLabel=cast(el.dataset.m.slice(1)).name;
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
     if(j>=0)this.ids[j]=this.ids[this.slot];
     this.ids[this.slot]=id;this.slot=(this.slot+1)%3;
   }
   this.hangar();
 }
 start(save,outfit=false){
   this.clear();
   this.pendingPack=outfit;
   this.ids=save?save.ids.slice():this.ids;
   this.faction=Factions.names.indexOf(cast(this.ids[0]).faction);
   this.runner=save?safeName(save.name):this.name;
   this.run=new MugenRun(this.ids,save,{
     sfx:key=>sound.play(key),
     swap:h=>sound.scene('battle',h.id),
     save:state=>this.write('run',{...state,name:this.runner}),
     end:record=>this.finish(record)
   });
   this.run.checkpoint();
   this.root.className='mg-play'+(this.touch?' touch':'');
   this.root.innerHTML=`<div class="mg-compact">
     <div class="mg-stage"><b></b><span></span>${btn('pause',icon('pause'))}</div>
     <div class="mg-trio">${this.ids.map((id,i)=>'<button data-key="'+['one','two','three'][i]+'">'+this.io.portrait(cast(id).i)+'<span>'+cast(id).name+'</span><meter min="0" max="100"></meter><meter min="0" max="100"></meter></button>').join('')}</div>
     <div class="mg-armory"><b></b><span></span>${btn('pack',pick('背包','Pack')+' <em></em>','mg-pack-compact')}</div>
     <div class="mg-objective"><span></span><b></b></div>
    </div><div class="mg-view">
     <canvas width="640" height="360" aria-label="MUGEN"></canvas>
     <div class="mg-slots">${this.ids.map((id,i)=>'<button data-key="'+['one','two','three'][i]+'" aria-label="'+cast(id).name+'"></button>').join('')}</div>
     <button type="button" data-m="pack" class="mg-pack-zone" aria-label="${pick('装备背包','Backpack')}" aria-keyshortcuts="B"></button>
     ${btn('pause',icon('pause'),'mg-pause')}
    </div>
    <div class="mg-reads"></div>
    <div class="mg-pad">${[
     ['left','◀'],['right','▶'],['jump','▲',pick('跳跃','Jump')],['drop','▼',pick('下落','Drop through platform')],['guard',pick('防','Guard')],['dash',pick('闪','Dash')],
     ['weapon',pick('换武','Swap')],['use',pick('互动','Use')],['tag',pick('换人','Tag')],['j',pick('轻','J')],['k',pick('重','K')],['l',pick('技','L')],['u',pick('必','U')]
    ].map(([k,n,label=n])=>'<button data-key="'+k+'" aria-label="'+label+'">'+n+'</button>').join('')}</div>`;
   this.c=this.root.querySelector('canvas').getContext('2d');
   this.readout=this.root.querySelector('.mg-reads');
   this.compact=this.touch&&matchMedia('all');
   this.gauge=[...this.root.querySelectorAll('.mg-trio button')];
   this.readouts=['.mg-stage b','.mg-stage span','.mg-objective span','.mg-objective b',
     '.mg-armory b','.mg-armory span','.mg-armory em'].map(q=>this.root.querySelector(q));
   this.resume();
   if(this.run.state==='upgrade')this.upgrade();
 }
 resume(){
   this.clear();this.mode='game';this.acc=0;this.root.classList.toggle('ride',this.run.state==='transit');
   this.root.querySelector('.mg-shade')?.remove();
   this.freezeControls(false);
   if(this.run.state==='run'&&this.pendingPack){
     this.paint();this.pack();return;
   }
   if(this.run.state==='run'&&this.run.stop){
     this.paint();this.stopover();return;
   }
   sound.scene('battle',this.run.player.id);
   this.paint();
 }
 freezeControls(block){
   for(const el of this.root.querySelectorAll('.mg-wrap,.mg-view,.mg-pad,.mg-compact'))el.inert=block;
 }
 pack(){
   if(this.run?.state!=='run'||!['game','pause'].includes(this.mode))return;
   this.pendingPack=false;
   this.clear();this.root.querySelector('.mg-shade')?.remove();
   this.mode='pack';this.freezeControls(true);sound.scene('pause');
   this.panel=new MugenPack(this);
 }
 closePack(){
   this.panel.destroy();
   if(this.merchant){
     const shop=this.merchant;this.merchant=null;
     shop.i=this.panel.i;this.panel=shop;shop.sel=0;
     shop.el.hidden=false;shop.render(true);return;
   }
   this.panel=null;this.resume();
 }
 stopover(){
   const g=this.run,d=g.depot;
   this.clear();this.freezeControls(true);sound.scene('pause');
   if(g.stop==='barrage'){
     this.mode='barrage';sound.scene('battle',g.player.id);
     this.panel=new MugenBarrage(this.root,{
       level:g.level,theme:g.room.theme,faction:this.faction,seed:g.room.seed,reduce:this.io.reduce,
       reward:(s,n)=>pick('全队弹药 +','Crew ammo +')+(s*2)+'　+'+(100*s+5*n)+pick(' 分',' pts'),
       onResult:(s,n)=>g.land(s,n),
       onFinish:()=>{this.panel=null;this.resume()}
     });
     return;
   }
   if(g.stop!=='fork'){
     this.mode='market';this.panel=new MugenMarket(this);return;
   }
   this.mode='junction';
   const routes={
     sam:[pick('山姆叔叔商城','Uncle Sam Mall'),pick('用现金购买枪械、卡牌和弹药。','Spend cash on guns, cards and ammo.'),pick('现金交易','CASH STORE')],
     mystery:[pick('神秘商人','Mystery trader'),pick('用金币换取元素核心与稀有卡。','Trade gold for elemental cores and rare cards.'),pick('金币交易','GOLD STORE')],
     arcade:[pick('解密游戏厅','Puzzle arcade'),pick('挑战赢卡。解密失败损失现金或生命。','Win cards. Fail the cipher and lose cash or HP.'),pick('限时挑战','CHALLENGE')],
     safe:[pick('医疗站','Clinic'),pick('整队恢复 32 点生命，每人补 10 发。','Heal 32 HP and load 10 rounds for each ally.'),pick('恢复补给','RECOVER')],
     risk:[pick('悬赏险路','Bounty run'),pick('下区敌人更凶猛，清场得 $240 和 2 金币。','Harder next room. Clear it for $240 and 2 gold.'),pick('高风险','HIGH RISK')]
   };
   const options=g.roads().map(id=>{
     const [title,description,badge]=routes[id];return {id,title,description,badge};
   });
   this.panel=new MugenJunction(this.root,{options,level:g.level,index:g.index+1,reduce:this.io.reduce,
     cash:d.cash,coins:d.coins,onPick:id=>{
       this.panel=null;
       if(!g.routeTo(id))throw new Error('Invalid Mugen road');
       this.resume();
     }});
 }
 closeMarket(){
   if(!this.run.leaveStop())return;
   this.panel.destroy();this.panel=null;this.resume();
 }

 paint(){
   const g=this.run,small=this.compact?.matches&&g.state!=='transit';
   MugenView.draw(this.c,g,this.touch,this.io.reduce,small);
   this.root.classList.toggle('sprinting',!!g.player.sprinting);
   if(!small)return;
   const r=g.room,o=g.objective;
   const info=g.open?pick('出口开启 → ','Exit → ')+pick(...MugenTransit.names[r.gate]):
     o&&!o.active?pick(...R.tasks[r.task])+(o.kind==='beacon'?' '+Math.round(o.pulse*100)+'%':''):
     g.mobs.length?pick('清除敌人 × ','Enemies × ')+g.mobs.length:pick('等待增援','Incoming');
   const a=cast(g.player.id),p=g.player;
   const short=n=>n<10000?n:n<1e6?Math.floor(n/1000)+'k':Math.floor(n/1e6)+'m';
   const lines=[pick('第'+g.rank+'阶 '+g.level+'关','T'+g.rank+' ST.'+g.level),pick(...R.places[r.theme])+'　'+(1+r.index)+'/'+r.count,
    g.prompt?.text||info,'★ '+g.score,
    p.primary?pick('主 · ','Main · ')+pick(...MugenDepot.models[p.model]):p.knife?pick('刀 · 战术短刀','Combat knife'):pick('副 · ','Alt · ')+a.weapon,
    '$'+short(g.depot.cash),String(short(g.depot.coins))];
   this.readouts.forEach((el,i)=>{if(el.textContent!==lines[i])el.textContent=lines[i]});
   const stamp=[g.slot,Math.ceil(p.cd/60),Math.floor(p.energy),!p.ammo].join('.');
   if(this.readout.dataset.value!==stamp){
     this.readout.dataset.value=stamp;
     const status=(key,value)=>!p.ammo&&MugenSquad.requiresAmmo(p,key)?
       '<span class="mg-empty">'+pick('无弹','Empty')+'</span>':value;
     this.readout.innerHTML='<div><b>L</b>'+a.skill+'　'+status('L',p.cd?Math.ceil(p.cd/60)+'s':pick('就绪','OK'))+'</div>'+
      '<div><b>U</b>'+a.ult+'　'+status('U',Math.floor(p.energy)+'%')+'</div>';
   }
   this.gauge.forEach((el,i)=>{
     const h=g.heroes[i],values=el.querySelectorAll('meter');
     el.classList.toggle('on',i===g.slot);el.classList.toggle('down',h.hp<=0);
     values[0].value=h.hp/h.maxHp*100;values[1].value=h.energy;MugenView.vitals(el,h);
   });
 }
 sheet(mode,title,body,buttons){
   this.clear();this.mode=mode;this.freezeControls(true);
   this.root.querySelector('.mg-shade')?.remove();
   this.root.insertAdjacentHTML('beforeend','<div class="mg-shade"><div class="mg-sheet" role="dialog" aria-modal="true">'+
    '<h2>'+title+'</h2>'+body+'<footer>'+buttons+'</footer></div></div>');
   this.root.querySelector('.mg-sheet button')?.focus({preventScroll:true});
 }
 upgrade(){
   const g=this.run;
   sound.scene('pause');sound.play('win');
   this.sheet('upgrade',g.index===0&&(g.level-1)%10===0?pick('升入第 '+g.rank+' 阶','Tier '+g.rank+' reached'):
     pick('第 '+(g.level-1)+' 关通过','Stage '+(g.level-1)+' clear'),
     '<p>'+pick('选择一项全队强化，持续至本次挑战结束。','Pick a squad upgrade for the rest of this run.')+'</p><div class="mg-buffs">'+
     g.choices.map((i,n)=>{
       const a=R.traits[i];
       return btn('buff'+i,'<em>0'+(n+1)+'</em><b>'+pick(a[0],a[1])+'</b><span>'+pick(a[2],a[3])+'</span>');
     }).join('')+'</div>',btn('dock',pick('保存并返回','Save & exit')));
 }
 stats(){
   const r=this.run.record;
   return '<div class="mg-tally">'+[[r.cleared,pick('通关','Stages')],[r.rooms,pick('区域','Rooms')],[r.kills,pick('击破','Kills')],[r.score,pick('得分','Score')]].map(([v,label])=>'<div><b>'+v+'</b>'+label+'</div>').join('')+'</div>';
 }
 finish(r){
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
   if(this.run.state==='transit'){
     this.run.arrive();this.root.classList.remove('ride');
     if(this.run.state==='upgrade'){this.upgrade();return}
     if(this.run.stop){this.resume();return}
   }
   sound.scene('pause');
   this.sheet('pause',levelText(this.run.level),this.stats()+
    (this.run.room.shift?'<p>'+pick(...R.shifts[this.run.room.shift])+'</p>':'')+
    '<p>'+pick('离开后从当前区域入口继续。结算将结束本次挑战。','Leaving saves this room’s entrance. Banking ends this run.')+'</p>',
    btn('unpause',pick('继续','Resume'),'gold')+btn('pack',pick('装备背包','Backpack'),'mg-outfit')+btn('rules',pick('玩法','Guide'))+
    btn('mute',this.soundBtn())+btn('dock',pick('保存并返回','Save & exit'))+btn('bank',pick('结算','Bank score')));
 }
 rules(){
   const tips=[
    [pick('闯关','Goal'),pick('清空敌人，按指引开闸、开箱或站在信标旁。走进绿色出口。每 10 关升一阶。','Clear enemies. Activate switches, open caches or stand by a beacon. Walk through the green exit. Tier up every 10 stages.')],
    [pick('跳跃','Jump'),pick('AD 移动，W 二段跳。按 C 或点 ▼ 直接下穿平台，也可防御时跳跃。踩跳板到高处找宝箱和数据卡。','AD move. W double jumps. Press C or tap ▼ to drop through a platform. Guard + jump also works. Bounce to high caches and cards.')],
    [pick('突围','Flight'),pick('第二区后驾驶飞船。拖动或用方向键移动，Shift 慢行，J 闪避。保护白点 24 秒，每颗星给全队补 2 发。','After room 2, drag or use arrows to fly. Shift slows, J dodges. Protect the core for 24s. Each star restores 2 rounds per ally.')],
    [pick('弹药','Ammo'),pick('每人单独携弹。主枪、副枪和枪械技能消耗同一份弹药。弹尽换刀或使用非枪械招式，拾取蓝色弹药箱补充。','Each hero has a finite supply for all guns and gun skills. Use blades or non-gun moves until you find a blue ammo crate.')],
    [pick('疾跑','Sprint'),pick('同向连按两次并按住即可疾跑。手持主枪移动较慢，赶路可以切刀。','Double-tap a direction and hold to sprint. Stow the heavy gun to run faster.')],
    [pick('背包','Pack'),pick('B 打开背包，拖动或依次点两个格子换位。F 按顺序换武，弹尽跳过枪械。每命中三招触发元素。','B opens your pack. Drag or tap two slots. F cycles usable weapons. Every third hit triggers your element.')],
    [pick('选路','Roads'),pick('过区遇到岔路，用现金逛山姆叔叔商城，金币找神秘商人。首领、数据卡、悬赏险路和三星挑战掉落金币。','At junctions, spend cash at the mall or gold with the trader. Bosses, data cards, bounties and 3-star games give gold.')],
    [pick('街机','Arcade'),pick('每台每关一次。赢得卡牌和现金，密钥回路失败扣 100 现金，不足则清空现金并全队扣 10 生命。','Play each cabinet once per stage. Win cash and cards. Cipher failure costs $100, or all remaining cash plus 10 HP if short.')],
    [pick('出招','Strikes'),pick('按住 J 连击，K 蓄力松开，L 技能，U 必杀。Q 闪避，S 防御，精准防御可弹反。','Hold J to chain hits. Hold and release K. L skill, U super, Q dodge. Tap S to parry or hold to guard.')],
    [pick('配合','Team'),pick('E 轮换，1–3 或点头像指定角色。靠近按 H 互动，按住救起队友。全队倒地即结束。','E cycles heroes. Tap a portrait or use 1–3. H interacts. Hold H near a fallen ally to revive. A wipe ends the run.')],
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
   if(key==='unpause'){this.resume();return}
   if(key==='bank'){
     this.sheet('bank',pick('结束本次挑战？','End this run?'),this.stats(),btn('close',pick('取消','Cancel'))+btn('settle',pick('确认结算','Bank score'),'gold'));return;
   }
   if(key==='settle'){this.finish(this.run.record);return}
   if(key==='rules'){this.rules();return}
   if(key==='board'){this.board();return}
   if(key==='close'){
     if(!this.run||this.run.state==='over')this.hangar();
     else {this.mode='game';this.pause()}
     return;
   }
   if(key.startsWith('buff')){this.run.choose(+key.slice(4));this.resume();return}
   if(this.mode==='hangar'&&/^[fsh]/.test(key))this.arrange(key);
 }
 held(key){
   for(const code of this.keys)if(codes[code]===key)return true;
   for(const k of this.points.values())if(k===key)return true;
   return false;
 }
 pressed(key){
   this.root.querySelector('.mg-pad [data-key="'+key+'"]')?.classList.toggle('pressed',this.held(key));
 }
 point(id,key,cancel=false){
   const old=this.points.get(id);
   if((old||null)===key)return;
   this.points.delete(id);
   if(old){
     this.pressed(old);
     if(cancel&&!this.held(old)){
       this.taps.delete(old);
       if(old==='k')MugenSquad.cancelCharge(this.run.player);
     }
   }
   if(!key)return;
   this.points.set(id,key);this.taps.add(key);
   this.pressed(key);
 }
 sample(){
   const a={};
   for(const code of this.keys)a[codes[code]]=true;
   for(const set of [this.points.values(),this.taps])for(const k of set)a[k]=true;
   a.dir=Number(!!a.right)-Number(!!a.left);
   a.dirPress=!!a.dir&&this.taps.has(a.dir>0?'right':'left');
   a.tag=this.taps.has('tag');
   a.weapon=this.taps.has('weapon');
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
   if(code==='Tab')return false;
   if(!e.repeat)sound.unlock();
   if(code==='KeyB'&&(this.mode==='pause'||this.mode==='game')){
     if(!e.repeat)this.pack();
     return true;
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
     const buttons=[...this.root.querySelectorAll(this.mode==='hangar'?'button':'.mg-sheet button')];
     const f=buttons.indexOf(document.activeElement);
     if(e.repeat)return true;
     if(code==='Enter'||code==='Space'){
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
   const k=codes[code];
   if(k&&!e.repeat){this.keys.add(code);this.taps.add(k);this.pressed(k)}
   return !!k;
 }
 up(code){
   if(this.panel){this.panel.up(code);return}
   if(this.keys.delete(code))this.pressed(codes[code]);
 }
 blur(){
   if(this.panel){this.panel.blur();return}
   this.clear();if(this.mode==='game')this.pause();
 }
 tick(t,ms){
   if(this.panel){this.panel.tick(t,ms);return}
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
