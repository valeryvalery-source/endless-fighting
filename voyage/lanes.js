// A persistent socket to the PIN service uses the very same authenticated
// sequence numbers as HTTP. A regional node only sees a single-use seat pass.
(()=>{
'use strict';
const service='endless-fighting-link.glisteningkingfisher512.chatgpt.site';
const now=()=>performance.now();
// Rooms use a one-time seat pass. The PIN and session keys stay on the PIN service.
const labels=['SG','FRA'],setting='endless.regional.1';
function address(value){
 if(typeof value!=='string')return '';
 const m=/^(?:https:\/\/)?([a-z0-9][a-z0-9-]{0,61}[a-z0-9]\.onrender\.com)\/?$/i.exec(value.trim());
 return m?m[1].toLowerCase():'';
}
function cloudAddress(value){
 if(typeof value!=='string')return '';
 const m=/^(?:https:\/\/)?((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.){2}workers\.dev)\/?$/i.exec(value.trim());
 return m?m[1].toLowerCase():'';
}
const defaults={cloud:'endless-fighting.viktorxu1551.workers.dev'};
// Region names are suggestions, never server URLs. Only connect to the
// already selected Worker and never send it an address supplied by a peer.
const nearby=new Map([['apac-ne','NEA'],['apac-se','SEA'],['eeur','EE'],['oc','OC'],['enam','NA-E'],['wnam','NA-W']]);
function saved(){
 try{
  const data=JSON.parse(localStorage.getItem(setting));
  const cloud=cloudAddress(data?.cloud);
  if(cloud)return {cloud};
  if(Array.isArray(data))return labels.map((_,i)=>address(data[i]));
 }catch{}
 return defaults;
}
function regions(){
 const data=saved();
 if(data.cloud)return [['AP','wss://'+data.cloud+'/apac/play'],['EU','wss://'+data.cloud+'/weur/play']];
 return data.flatMap((name,i)=>name?[[labels[i],'wss://'+name+'/play']]:[]);
}
function settings(){
 if(document.querySelector('.lane-settings'))return;
 const {pick}=I18n;
 const el=document.createElement('dialog');
 el.className='lane-settings';
 el.setAttribute('aria-labelledby','lane-title');
 el.innerHTML=`<form>
 <small>ONLINE　 /　 VS + MUGEN</small>
 <h2 id="lane-title">${pick('联机线路','Network routes')}</h2>
 <p>${pick('优先直连。中继会按全队延迟和波动选线，故障时自动切换。','Direct play first. Relays adapt to team latency and jitter, with automatic failover.')}</p>
 <fieldset>
 <legend>${pick('区域服务器','Regional servers')}</legend>
 <select aria-label="${pick('线路','Route')}">
  <option value="auto">${pick('自动 · 就近测速','Automatic · Nearby regions')}</option>
  <option value="render">Render · SG / FRA</option>
  <option value="cloud">Cloudflare · Auto</option>
  <option value="public">${pick('仅直连和公共中继','Direct and public relay only')}</option>
 </select>
 <label data-mode="render">${pick('新加坡','Singapore')}<input aria-label="SG" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="96" placeholder="… .onrender.com"></label>
 <label data-mode="render">${pick('法兰克福','Frankfurt')}<input aria-label="FRA" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="96" placeholder="… .onrender.com"></label>
 <label data-mode="cloud">Worker<input aria-label="Worker" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="150" placeholder="… .workers.dev"></label>
 <p class="lane-help"></p>
 </fieldset>
 <div role="alert"></div>
 <footer><button type="button">${pick('取消','Cancel')}</button><button type="submit">${pick('保存到本机','Save locally')}</button></footer>
 </form>`;
 const inputs=[...el.querySelectorAll('input')];
 const prior=saved(),select=el.querySelector('select');
 if(prior.cloud){
  select.value=prior===defaults?'auto':'cloud';
  inputs[2].value=prior.cloud;
 }
 else{
  select.value=prior.some(Boolean)?'render':'public';
  inputs.slice(0,2).forEach((input,i)=>input.value=prior[i]||'');
 }
 const error=el.querySelector('[role=alert]');
 select.onchange=()=>{
  error.textContent='';
  for(const label of el.querySelectorAll('[data-mode]'))label.hidden=label.dataset.mode!==select.value;
  el.querySelector('.lane-help').textContent=select.value==='auto'?
   pick('按网络接入地区推荐节点，无需 GPS。队内共享候选区域。节点可见 IP 和对局操作。','Network region suggests routes without GPS. The team sees candidate regions. Relays see IPs and inputs.'):
   select.value==='public'?
   pick('无需填写地址。房主和队员建议使用相同的线路设置。','No addresses needed. Use matching settings across the team.'):
   pick('所有队员填写相同的服务根地址。只使用可信节点，节点可见 IP 和对局操作。','Use identical trusted service addresses on all devices. Nodes see IP addresses and game inputs.');
 };
 select.onchange();
 el.onkeydown=e=>e.stopPropagation();
 el.onkeyup=e=>e.stopPropagation();
 el.querySelector('button').onclick=()=>el.close();
 el.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  const mode=select.value;
  let data=[];
  if(mode==='render'){
   const fields=inputs.slice(0,2);
   data=fields.map(input=>address(input.value));
   const invalid=fields.find((input,i)=>input.value.trim()&&!data[i]);
   if(invalid||data[0]===data[1]){
    error.textContent=pick('填写一到两个不同的 onrender.com 服务根地址。','Enter one or two distinct onrender.com origins.');
    (invalid||inputs[0]).focus();return;
   }
  }else if(mode==='cloud'){
   const cloud=cloudAddress(inputs[2].value);
   if(!cloud){
    error.textContent=pick('填写服务的 workers.dev 根地址。','Enter a workers.dev service origin.');
    inputs[2].focus();return;
   }
   data={cloud};
  }
  try{
   if(mode==='auto')localStorage.removeItem(setting);
   else localStorage.setItem(setting,JSON.stringify(data));
  }
  catch{error.textContent=pick('浏览器无法保存设置。','Storage unavailable.');return}
  el.close();
 };
 el.onclose=()=>el.remove();
 (document.fullscreenElement||document.body).append(el);el.showModal();
}
const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<4294967296;
function connect(url,token){
 const ws=token?new WebSocket(url,['endless','ticket.'+token]):new WebSocket(url);
 const timer=setTimeout(()=>{if(!ws.readyState)ws.close()},url.endsWith('/play')?65000:12000);
 ws.addEventListener('open',()=>clearTimeout(timer));
 ws.addEventListener('close',()=>clearTimeout(timer));
 return ws;
}
class GameLanes{
 constructor(session,duel,receive){
  this.session=session;this.duel=duel;this.receive=receive;
  this.inflight=new Map();this.nodes=[];this.failures=0;
  this.regionsAfter=now()+(window.RTCPeerConnection?600:0);
  this.open();
 }
 open(){
  if(this.closed||!window.WebSocket)return;
  let ws;
  try{ws=this.edge=connect('wss://'+service+'/stream/'+(this.duel?'room':'crew'))}catch{return}
  ws.onmessage=e=>{
   let a;
   try{a=JSON.parse(e.data)}catch{return}
   if(!Array.isArray(a)||!a[1]||typeof a[1]!=='object')return;
   const cb=this.inflight.get(a[0]);
   if(cb&&this.edge===ws){this.failures=0;this.streaming=true;cb(a[1])}
  };
  ws.onclose=()=>{
   if(ws!==this.edge)return;
   this.streaming=false;
   for(const fn of [...this.inflight.values()])fn(null);
   if(!this.closed&&this.failures++<3)this.timer=setTimeout(()=>this.open(),this.failures*3000);
  };
 }
 async request(body,fallback){
  const ws=this.edge;
  if(ws?.readyState===1&&ws.bufferedAmount<32768&&this.inflight.size<10){
   const result=await new Promise(resolve=>{
    const done=data=>{
     this.inflight.delete(body.seq);clearTimeout(limit);resolve(data);
    };
    const limit=setTimeout(()=>{done(null);ws.close()},1800);
    this.inflight.set(body.seq,done);
    try{ws.send(JSON.stringify(body))}catch{done(null)}
   });
   if(result)return result;
   if(this.closed)return {error:'closed'};
  }
  // Retrying a timed-out socket write over HTTPS cannot duplicate rewards.
  return fallback(body);
 }
 startRegions(){
  if(this.closed||this.started||!window.WebSocket||now()<this.regionsAfter)return;
  this.started=true;
  for(const [label,url] of regions())this.dial({label,url,retries:0});
 }
 async ticket(){
  const abort=new AbortController();
  const timer=setTimeout(()=>abort.abort(),6000);
  try{
   const res=await fetch('https://'+service+'/ticket',{method:'POST',body:JSON.stringify({
    ...this.session,op:'mint',duel:this.duel
   }),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:abort.signal});
   const {token}=await res.json();
   if(!res.ok||!/^[0-9a-f]{32}$/.test(token))throw Error('Seat unavailable');
   return token;
  }finally{clearTimeout(timer)}
 }
 async dial(node){
  if(this.closed)return;
  if(!this.nodes.includes(node))this.nodes.push(node);
  const retry=()=>{
   node.stamp=null;node.ms=0;node.jitter=0;node.score=0;
   if(!this.closed&&node.retries++<2)node.timer=setTimeout(()=>this.dial(node),node.retries*5000);
  };
  // A Worker chooses the room before upgrading. Render can redeem the
  // ticket after the socket is warm, even after a lengthy cold start.
  const cloud=node.url.includes('.workers.dev/');
  let ws;
  try{
   const token=cloud?await this.ticket():null;
   if(this.closed)return;
   ws=node.ws=connect(node.url,token);
  }catch{retry();return}
  if(!cloud)ws.onopen=async()=>{
   try{
    const token=await this.ticket();
    if(!this.closed&&node.ws===ws)ws.send(JSON.stringify(['join',token]));
   }catch{ws.close()}
  };
  ws.onmessage=e=>{
   if(this.closed||node.ws!==ws||typeof e.data!=='string'||e.data.length>16384)return;
   let a;
   try{a=JSON.parse(e.data)}catch{return}
   if(!Array.isArray(a))return;
   const [kind,i,seq,data]=a;
   if(cloud&&kind==='probe'&&Number.isSafeInteger(i)){
    try{ws.send(JSON.stringify(['echo',i]))}catch{ws.close()}
   }else if(kind==='route'&&valid(i)&&i>0&&i<=10000){
    // Route samples are shared by every seat. Weight the slowest player
    // and penalize unstable paths, without inflating the displayed latency.
    const prev=node.ms;
    node.stamp=now();
    const warm=prev&&prev!==1000;
    node.ms=warm?Math.round(prev*.6+i*.4):i;
    node.jitter=warm?node.jitter*.75+Math.abs(i-prev)*.25:0;
    const worst=valid(seq)&&seq>=i&&seq<=10000?seq:i;
    const cost=i+.25*(worst-i);
    node.cost=warm?node.cost*.6+cost*.4:cost;
    node.score=node.cost+Math.min(node.jitter*.45,node.ms*.4);
    if(cloud&&Array.isArray(data)&&data.length<=3){
     const origin=new URL(node.url).origin;
     for(const hint of data){
      const label=nearby.get(hint);
      if(!label||this.nodes.length>=5||this.nodes.some(n=>n.label===label))continue;
      this.dial({label,url:origin+'/'+hint+'/play',retries:0});
     }
    }
   }else if(kind==='offline'){node.stamp=null;node.ms=0;node.jitter=0}
   else if(kind==='input'&&valid(i)&&i<(this.duel?2:3)&&i!==this.session.side&&
     valid(seq)&&data&&typeof data==='object')this.receive(i,seq,data);
  };
  ws.onclose=retry;
 }
 get best(){
  const time=now();
  const candidates=this.nodes.filter(n=>n.ws?.readyState===1&&(n.ws.bufferedAmount||0)<32768&&
   n.stamp!=null&&time-n.stamp<5500);
  const best=candidates.sort((a,b)=>a.score-b.score||a.label.localeCompare(b.label))[0];
  // Stay put when two healthy regions trade places by a few milliseconds.
  if(best&&candidates.includes(this.chosen)&&this.chosen.score<=best.score+Math.min(12,4+best.score*.08))return this.chosen;
  return this.chosen=best;
 }
 send(seq,data){
  const ws=this.best?.ws;
  if(!ws)return;
  if(ws.bufferedAmount>32768){ws.close();return}
  try{ws.send(JSON.stringify(['input',seq,data]))}catch{ws.close()}
 }
 close(){
  this.closed=true;
  clearTimeout(this.timer);this.edge?.close();
  for(const n of this.nodes){clearTimeout(n.timer);n.ws?.close()}
  for(const done of [...this.inflight.values()])done(null);
 }
}
window.GameLanes=Object.assign(GameLanes,{settings,address,cloudAddress});
})();
