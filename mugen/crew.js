// The room owns every seat and publishes the agreed lineup.
(()=>{
'use strict';
const {pick,t}=I18n;
const validID=name=>typeof name==='string'&&/^[\p{Script=Han}A-Za-z0-9_-]{1,12}$/u.test(name);
const hero=id=>I18n.cast.find(h=>h.id===id);
const button=(action,label,attrs='')=>'<button type="button" data-crew="'+action+'" '+attrs+'>'+label+'</button>';
const active=(on,locked)=>'aria-pressed="'+on+'"'+(locked?' disabled':'');
const storage='mugen.crewID';

class Crew{
 constructor(cabinet,api){
   this.cab=cabinet;this.api=api;
   const saved=VoyageManifest.creditID||cabinet.io.get(storage,'');
   this.name=validID(saved)?saved:'';
   this.pin='';
   this.previous=document.activeElement;
   this.frozen=[...cabinet.root.children].filter(el=>!el.inert);
   this.frozen.forEach(el=>el.inert=true);
   const el=this.el=document.createElement('div');
   el.className='mg-crew';
   el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
   el.setAttribute('aria-label',pick('联机组队','Online co-op'));
   el.onclick=e=>{
     const b=e.target.closest('button');
     if(!b||b.disabled)return;
     e.stopPropagation();sound.unlock();this.act(b);
   };
   el.oninput=e=>{
     e.target.removeAttribute('aria-invalid');
     this.error('');
   };
   cabinet.root.append(el);
 }
 destroy(){
   this.el.remove();
   this.frozen.forEach(el=>el.inert=false);
   this.previous?.focus({preventScroll:true});
 }
 render(state){
   // Polls can arrive between pointerdown and pointerup. Leave the active
   // controls (and any keyboard focus) intact for unchanged room snapshots.
   const stamp=JSON.stringify(state);
   if(stamp===this.stamp)return;
   this.stamp=stamp;
   const last=this.state;
   this.state=state;
   const {el}=this;
   if(state.phase==='entry'){
     // Preserve unfinished input and IME composition on a form update.
     if(last?.phase!=='entry')this.entry();
   }else if(state.phase==='opening'){
     el.innerHTML='<section class="mc-opening"><p role="status">'+
       (this.joining?pick('正在加入房间…','Joining room…'):pick('正在创建房间…','Creating room…'))+
       '</p>'+button('cancel',pick('取消','Cancel'))+'</section>';
   }else{
     const focus=el.contains(document.activeElement)?document.activeElement.dataset:null;
     // Only the ID entered in this tab may select its local wallet.
     if(last?.phase==='opening')VoyageManifest.useWallet(this.name);
     this.room();
     if(focus){
       const next=[...el.querySelectorAll('button:enabled')].find(b=>b.dataset.crew===focus.crew&&
         b.dataset.hero===focus.hero&&b.dataset.faction===focus.faction);
       (next||el.querySelector('[data-crew=ready]:enabled'))?.focus({preventScroll:true});
     }
   }
   this.error(state.error||'');
 }
 error(text,field){
   const target=this.el.querySelector('[role=alert]');
   if(target)target.textContent=text;
   if(field){field.setAttribute('aria-invalid','true');field.focus()}
 }
 entry(){
   this.el.innerHTML=`
    <section class="mc-entry">
     <header>${button('back',icon('back')+pick('返回','Back'))}<b>MUGEN</b><span>2–3P</span>${button('network',pick('线路','Network'))}</header>
     <div class="mc-console">
      <div class="mc-poster">
       <canvas width="396" height="310" aria-hidden="true"></canvas>
       <h2>${pick('联机组队','Online co-op')}</h2>
       <p>${pick('房主选阵营，每人选一名英雄。<br>双人出战时，电脑补位。','The host picks a faction. Each player picks a hero.<br>With two players, a CPU fills the last seat.')}</p>
      </div>
      <div class="mc-login">
       <label for="mg-crew-id">${pick('玩家 ID · 本机信用点钱包','Player ID · Local CR wallet')}</label>
       <input id="mg-crew-id" autocomplete="off" autocapitalize="off" spellcheck="false" required
        aria-describedby="mc-format" placeholder="${pick('请输入你的 ID','Enter your ID')}">
       <small id="mc-format">${pick('1–12 个汉字、英文字母、数字、_ 或 -','1–12 letters (A–Z), numbers, Han characters, _ or -')}</small>
       ${button('host',icon('flag')+pick('创建房间','Create room'),'class="gold"')}
       <label for="mg-crew-pin">${pick('已有房间？输入四位 PIN','Have a room? Enter its 4-digit PIN')}</label>
       <div class="mc-join">
        <input id="mg-crew-pin" inputmode="numeric" autocomplete="off" placeholder="0000" maxlength="4">
        ${button('join',pick('加入房间','Join room')+icon('next'))}
       </div>
       <p role="alert"></p>
      </div>
     </div>
    </section>`;
   this.idField=this.el.querySelector('#mg-crew-id');
   this.pinField=this.el.querySelector('#mg-crew-pin');
   this.idField.value=this.name;
   this.pinField.value=this.pin;
   if(!this.cab.touch)this.idField.focus({preventScroll:true});
   this.draw(0);
 }
 draw(frame){
   const c=this.el.querySelector('canvas').getContext('2d');
   c.imageSmoothingEnabled=false;
   c.save();c.translate(0,-26);
   MugenScene.draw(c,this.cab.preview,0,frame);
   c.restore();
   for(const i of [2,1,0]){
     const h=this.cab.previewTeam[i],scale=i?1.15:1.5;
     c.save();c.translate([198,86,304][i],i?206:229);
     c.fillStyle='#06061caa';c.beginPath();c.ellipse(0,0,44,6,0,0,7);c.fill();
     c.scale(i===1?-scale:scale,scale);
     drawFighter(c,h.id,'idle',frame+13*i,0,h);c.restore();
   }
 }
 open(join){
   const name=this.idField.value.trim(),pin=this.pinField.value.trim();
   if(!validID(name)){
     this.error(pick('请按上方格式输入玩家 ID。','Enter a valid player ID.'),this.idField);
     return;
   }
   if(join&&!/^\d{4}$/.test(pin)){
     this.error(pick('PIN 必须为四位数字。','Use a 4-digit PIN.'),this.pinField);
     return;
   }
   this.name=name;this.pin=join?pin:'';this.joining=join;
   this.cab.io.put(storage,name);
   this.api.open(name,join?pin:undefined);
 }
 seat(i){
   const {side,ids,names,ready}=this.state;
   const name=names[i],me=i===side,cpu=!name&&i===2,h=name&&hero(ids[i]);
   const status=ready[i]?icon('tick')+pick('已准备','Ready'):h?pick('未准备','Not ready'):pick('选角中','Picking');
   const meta=[i===0?pick('房主','Host'):'',me?pick('你','You'):''].filter(Boolean).join(' · ');
   return `<div class="mc-seat${me?' mine':''}${name?'':' vacant'}">
     <div class="mc-face">${h?this.cab.io.portrait(h.i):cpu?icon('pad'):'+'}<em>${i+1}P</em></div>
     <div><small>${meta}</small><b>${name?'':cpu?'CPU':pick('等待加入','Open seat')}</b>
       <span>${h?h.name:cpu?pick('第三位玩家可替换电脑','A third player can join'):name?pick('尚未选角','No hero yet'):pick('分享 PIN 邀请队友','Share the PIN to invite')}</span>
     </div>
     ${name?'<strong class="'+(ready[i]?'set':'')+'">'+status+'</strong>':''}
   </div>`;
 }
 room(){
   const {el,state}=this;
   const {side,names,ids,ready,pin,faction}=state;
   const pool=this.api.pool(faction),host=side===0,locked=ready[side],mine=hero(ids[side]);
   const count=names.filter(Boolean).length;
   const all=count>1&&names.every((name,i)=>!name||
     (pool.includes(ids[i])&&ids.indexOf(ids[i])===i&&ready[i]));
   const hint=count<2?pick('再邀请至少一名队友','Invite at least one teammate'):
     all?host?pick('全员准备就绪','Everyone is ready'):pick('等待房主出发','Waiting for the host'):
     locked?pick('等待队友准备','Waiting for teammates'):mine?pick('选好后请准备','Ready up to confirm'):pick('选择你的英雄','Pick your hero');
   // A seat update can land between pointerdown and pointerup. Preserve
   // the server selector, PIN and leave controls while the roster changes.
   const lobby=el.querySelector('.mc-lobby');
   if(!lobby)el.innerHTML=`
    <section class="mc-lobby">
     <header>${button('cancel',icon('back')+pick('离开','Leave'))}
       <b>${pick('组队大厅','Co-op lobby')}</b>${button('servers',pick('服务器','Servers'))}
       ${button('copy','PIN <b></b><small>'+pick('复制','Copy')+'</small>')}
     </header>
    </section>`;
   const section=lobby||el.querySelector('.mc-lobby');
   while(section.lastElementChild!==section.firstElementChild)section.lastElementChild.remove();
   section.insertAdjacentHTML('beforeend',`<div class="mc-console">
      <section class="mc-line">
       <h3>${pick('远征小队','Squad')}<span>${count} / 3</span></h3>
       ${[0,1,2].map(i=>this.seat(i)).join('')}
      </section>
      <section class="mc-select">
       <h3>${t(Factions.fullNames[faction])}<span>${host?pick('选择阵营','Pick faction'):icon('lock')+pick('房主选择','Host picks')}</span></h3>
       <div class="mc-factions">${Factions.names.map((name,i)=>
         button('faction','<canvas width="64" height="64" aria-hidden="true"></canvas>',
           'data-faction="'+i+'" title="'+t(name)+'" aria-label="'+t(name)+'" '+active(i===faction,!host||locked))).join('')}</div>
       <h3>${pick('你的英雄','Your hero')}<span>${locked?pick('取消准备可重选','Unready to change'):pick('每人一名，不可重复','One per player')}</span></h3>
       <div class="mc-heroes">${pool.map(id=>{
         const h=hero(id),owner=ids.indexOf(id),taken=owner>=0&&owner!==side;
         const label=h.name+(owner>=0?' · '+(owner+1)+'P':'');
         return button('hero',this.cab.io.portrait(h.i)+(owner>=0?'<em>'+(owner+1)+'P</em>':''),
           'data-hero="'+id+'" title="'+label+'" aria-label="'+label+'" '+active(id===ids[side],locked||taken));
       }).join('')}</div>
       <div class="mc-kit"></div>
      </section>
     </div>
     <footer>
      <div role="status">${hint}</div>
      ${button('ready',locked?pick('取消准备','Unready'):icon('tick')+pick('准备','Ready'),!mine?'disabled':locked?'':'class="gold"')}
      ${host?button('start',pick('出发','Launch')+icon('next'),all?'class="gold"':'disabled'):''}
     </footer>
     <p role="alert"></p>`);
   // Only local strings and game assets go through HTML. Treat room data as text.
   el.querySelector('[data-crew=copy] b').textContent=pin;
   el.querySelectorAll('.mc-seat b').forEach((el,i)=>{if(names[i])el.textContent=names[i]});
   el.style.setProperty('--mc-faction',Factions.colors[faction]);
   el.querySelectorAll('.mc-factions canvas').forEach((c,i)=>Factions.draw(c.getContext('2d'),i,0,true));
   this.details(mine);
   for(const b of el.querySelectorAll('[data-hero]:enabled')){
     b.onfocus=b.onpointerenter=()=>this.details(hero(b.dataset.hero));
     b.onblur=b.onpointerleave=()=>this.details(mine);
   }
 }
 details(h){
   const el=this.el.querySelector('.mc-kit');
   if(!h){el.textContent=pick('点头像选择英雄','Choose a portrait to pick your hero.');return}
   const k=MugenSquad.kit(h.id);
   el.innerHTML='<b>'+h.name+' · '+k.role+'</b><span>L　'+k.skill+'</span><span>U　'+k.ult+'</span>';
 }
 async copy(b){
   try{
     await navigator.clipboard.writeText(this.state.pin);
     b.querySelector('small').textContent=pick('已复制','Copied');
   }catch{
     if(b.isConnected)this.error(pick('请手动分享 PIN。','Please share the PIN manually.'));
   }
 }
 act(b){
   const {api,state}=this;
   switch(b.dataset.crew){
     case 'servers':return GameLanes.panel(api);
     case 'network':return GameLanes.settings();
     case 'back':return api.back();
     case 'cancel':return api.cancel();
     case 'host':case 'join':return this.open(b.dataset.crew==='join');
     case 'copy':return this.copy(b);
     case 'faction':if(state.side===0&&state.faction!==+b.dataset.faction)api.faction(+b.dataset.faction);return;
     case 'hero':if(state.ids[state.side]!==b.dataset.hero)api.hero(b.dataset.hero);return;
     case 'ready':return api.ready(!state.ready[state.side]);
     case 'start':if(state.side===0)api.start();
   }
 }
 key(e){
   const {code,target}=e,enter=code==='Enter'||code==='NumpadEnter';
   if(e.isComposing)return false;
   if(code==='Escape'){
     if(!e.repeat)this.state.phase==='entry'?this.api.back():this.api.cancel();
     return true;
   }
   if(target?.tagName==='INPUT'){
     if(!enter)return false;
     if(!e.repeat)this.open(target===this.pinField||!!this.pinField.value);
     return true;
   }
   const buttons=[...this.el.querySelectorAll('button:enabled,input')];
   if(!buttons.length)return false;
   const index=buttons.indexOf(document.activeElement);
   if(code==='Tab'||code.startsWith('Arrow')){
     const prev=code==='Tab'?e.shiftKey:code==='ArrowUp'||code==='ArrowLeft';
     buttons[(Math.max(index,0)+(prev?-1:1)+buttons.length)%buttons.length].focus();
     return true;
   }
   if((enter||code==='Space')&&index>=0){
     if(!e.repeat)buttons[index].click();
     return true;
   }
   return false;
 }
 tick(t){
   if(this.state?.phase!=='entry'||this.cab.io.reduce)return;
   const frame=Math.floor(t/60);
   if(frame!==this.frame){this.frame=frame;this.draw(frame*3)}
 }
 up(){}
 blur(){}
}
window.MugenCrew=Crew;
})();
