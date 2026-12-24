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
function regions(data){
 if(data.cloud)return [['apac','AP'],['weur','EU'],...nearby].map(([id,label])=>[label,'wss://'+data.cloud+'/'+id+'/play']);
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
 constructor(session,duel,receive,initial='auto'){
  this.routes=new Map(regions(saved()));
  this.preference=this.routes.has(initial)?initial:'auto';
  this.revision=this.preference==='auto'?0:1;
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
  for(const label of [...this.routes.keys()].slice(0,2))this.ensure(label,true);
  this.ensure(this.preference);
 }
 ensure(label,automatic=false){
  if(!this.started||!this.routes.has(label))return;
  const node=this.nodes.find(n=>n.label===label);
  if(node){
   if(automatic)node.automatic=true;
   if(!automatic&&!node.pending&&node.retries>2&&node.ws?.readyState!==1){
    node.retries=0;this.dial(node);
   }
  }else this.dial({label,url:this.routes.get(label),automatic,retries:0});
 }
 choose(label){
  if(this.closed||this.session.side!==0||(label!=='auto'&&!this.routes.has(label)))return;
  this.apply(this.revision+1,label);
  for(const node of this.nodes)this.notify(node);
 }
 apply(rev,label){
  this.revision=rev;
  this.preference=label;
  this.ensure(label);
  // Keep the old relay available while the new one obtains its seat pass.
  for(const n of this.nodes){
   clearTimeout(n.retire);
   if(!n.automatic&&n.label!==label)n.retire=setTimeout(()=>{
    if(n.automatic||n.label===this.preference)return;
    n.retired=true;clearTimeout(n.timer);n.ws?.close();
    this.nodes=this.nodes.filter(other=>other!==n);
   },10000);
  }
 }
 notify(node){
  if(this.session.side||!this.revision||!node.rtt||node.sent===this.revision||
     node.ws?.readyState!==1||node.stamp==null)return;
  try{
   node.ws.send(JSON.stringify(['prefer',this.revision,this.preference]));
   node.sent=this.revision;
  }catch{node.ws.close()}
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
  node.pending=true;
  if(!this.nodes.includes(node))this.nodes.push(node);
  const retry=()=>{
   node.pending=false;node.sent=0;node.rtt=0;node.stamp=null;node.ms=0;node.jitter=0;node.score=0;
   if(node.retired)return;
   if(!this.closed&&node.retries++<2)node.timer=setTimeout(()=>this.dial(node),node.retries*5000);
  };
  // A Worker chooses the room before upgrading. Render can redeem the
  // ticket after the socket is warm, even after a lengthy cold start.
  const cloud=node.url.includes('.workers.dev/');
  let ws;
  try{
   const token=cloud?await this.ticket():null;
   if(this.closed||node.retired)return;
   ws=node.ws=connect(node.url,token);
  }catch{retry();return}
  if(!cloud)ws.onopen=async()=>{
   try{
    const token=await this.ticket();
    if(!this.closed&&node.ws===ws)ws.send(JSON.stringify(['join',token]));
   }catch{ws.close()}
  };
  ws.onmessage=e=>{
   if(this.closed||node.retired||node.ws!==ws||typeof e.data!=='string'||e.data.length>16384)return;
   let a;
   try{a=JSON.parse(e.data)}catch{return}
   if(!Array.isArray(a))return;
   const [kind,i,seq,data]=a;
   if(cloud&&kind==='probe'&&Number.isSafeInteger(i)){
    try{ws.send(JSON.stringify(['echo',i]))}catch{ws.close()}
   }else if(kind==='prefer'&&this.session.side&&valid(i)&&i>this.revision&&
     (seq==='auto'||this.routes.has(seq))){
    this.apply(i,seq);
   }else if(kind==='route'&&valid(i)&&i>0&&i<=10000){
    // Route samples are shared by every seat. Weight the slowest player
    // and penalize unstable paths, without inflating the displayed latency.
    const prev=node.ms;
    node.stamp=now();node.pending=false;node.retries=0;
    node.rtt=valid(a[4])&&a[4]<=10000?a[4]:0;
    this.notify(node);
    const warm=prev&&prev!==1000;
    node.ms=warm?Math.round(prev*.6+i*.4):i;
    node.jitter=warm?node.jitter*.75+Math.abs(i-prev)*.25:0;
    const worst=valid(seq)&&seq>=i&&seq<=10000?seq:i;
    const cost=i+.25*(worst-i);
    node.cost=warm?node.cost*.6+cost*.4:cost;
    node.score=node.cost+Math.min(node.jitter*.45,node.ms*.4);
    if(cloud&&Array.isArray(data)&&data.length<=3){
     for(const hint of data){
      const label=nearby.get(hint);
      if(label&&this.nodes.filter(n=>n.automatic).length<5)this.ensure(label,true);
     }
    }
   }else if(kind==='offline'){node.sent=0;node.rtt=0;node.stamp=null;node.ms=0;node.jitter=0}
   else if(kind==='input'&&valid(i)&&i<(this.duel?2:3)&&i!==this.session.side&&
     valid(seq)&&data&&typeof data==='object')this.receive(i,seq,data);
  };
  ws.onclose=retry;
 }
 healthy(n){
  return n.ws?.readyState===1&&(n.ws.bufferedAmount||0)<32768&&n.stamp!=null&&now()-n.stamp<5500;
 }
 get pinned(){return this.preference!=='auto'&&this.best?.label===this.preference}
 get best(){
  const candidates=this.nodes.filter(n=>this.healthy(n));
  const selected=candidates.find(n=>n.label===this.preference);
  if(selected)return selected;
  const best=candidates.filter(n=>n.automatic).sort((a,b)=>a.score-b.score||a.label.localeCompare(b.label))[0];
  // Stay put when two healthy regions trade places by a few milliseconds.
  if(best&&this.chosen?.automatic&&candidates.includes(this.chosen)&&this.chosen.score<=best.score+Math.min(12,4+best.score*.08))return this.chosen;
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
  for(const n of this.nodes){clearTimeout(n.timer);clearTimeout(n.retire);n.ws?.close()}
  for(const done of [...this.inflight.values()])done(null);
 }
}
const names={
 AP:['亚太','Asia Pacific'],EU:['西欧','Western Europe'],NEA:['东北亚','Northeast Asia'],
 SEA:['东南亚','Southeast Asia'],EE:['东欧','Eastern Europe'],OC:['大洋洲','Oceania'],
 'NA-E':['北美东部','Eastern N. America'],'NA-W':['北美西部','Western N. America'],
 SG:['新加坡','Singapore'],FRA:['法兰克福','Frankfurt']
};
function panel(link){
 if(!link||document.querySelector('.lane-panel'))return;
 const {pick}=I18n,host=(link.session?.side??link.room?.side)===0;
 const routes=link.lanes?.routes||new Map(regions(saved()));
 const el=document.createElement('dialog');
 el.className='lane-settings lane-panel';
 el.setAttribute('aria-labelledby','server-title');
 el.innerHTML=`<header><div><small>${host?pick('房主 · 全队生效','HOST · WHOLE PARTY'):pick('队员 · 跟随房主','GUEST · FOLLOW HOST')}</small>
 <h2 id="server-title">${pick('服务器','Servers')}</h2></div>
 <button data-close>${pick('关闭','Close')}</button></header>
 <section><button data-server="auto"><b>${pick('自动选服','Automatic')}</b><span></span></button>
 <div class="lane-grid"><span>${pick('可选地区','Region')}</span><span>${pick('本机往返','Local RTT')}</span><span>${pick('队伍单程','Team est.')}</span></div>
 ${[...routes.keys()].map(code=>`<button class="lane-grid" data-server="${code}"><b>${pick(...names[code])} <small>${code}</small></b><span></span><span></span></button>`).join('')}
 <p>${routes.size?pick('约每 2 秒更新房间延迟。≈ 为地区探测值，约每 5 秒更新。队伍单程按最慢两人的往返时间估算。','Room RTT updates about every 2s. ≈ Regional probes refresh every 5s. Team estimates use the two slowest round trips.'):pick('已禁用地区服务器。可退出房间，在「线路」中恢复默认设置。','Regions disabled. Leave the room and reset Network settings to enable them.')}</p></section>`;
 const rows=[...el.querySelectorAll('[data-server]')],samples=new Map(),requests=new Set();
 const local=code=>link.lanes?.nodes.find(n=>n.label===code&&link.lanes.healthy(n));
 function refresh(){
  if(link.stopped||link.live===false||link.lanes?.closed||(!link.session&&!link.room)){el.close();return}
  const lanes=link.lanes;
  const choice=lanes?.preference||(routes.has(link.preference)?link.preference:'auto');
  const active=link.direct?'P2P':link.fast?pick('队友转发','Peer relay'):lanes?.best?.label;
  const status=!lanes?pick('组队后生效','Once paired'):choice!=='auto'&&choice!==active?
   pick('暂用 ','Fallback · ')+(active||pick('公共中继','Public')):pick('当前 ','Live · ')+(active||pick('公共中继','Public'));
  for(const row of rows){
   const code=row.dataset.server;
   row.disabled=!host||!!link.locking;
   row.setAttribute('aria-pressed',String(choice===code));
   const [rtt,team]=row.querySelectorAll('span');
   if(code==='auto'){rtt.textContent=status;continue}
   const node=local(code),sample=samples.get(code);
   row.classList.toggle('live',active===code);
   const ms=node?.rtt||sample;
   rtt.textContent=ms?(node?.rtt?'':'≈ ')+ms+' ms':sample===0?pick('超时','Timeout'):code==='SG'||code==='FRA'?'—':'…';
   rtt.dataset.quality=!ms?'':ms<=85?'good':ms<=180?'fair':'slow';
   team.textContent=node?node.ms+' ms':'—';
  }
 }
 async function probe(code,ws){
  if(document.hidden||!ws.includes('.workers.dev/')||local(code)?.rtt)return;
  const request=new AbortController(),timer=setTimeout(()=>request.abort(),3700);
  requests.add(request);
  const start=now();
  try{
   const url=ws.replace('wss:','https:').replace(/play$/,'ping');
   const res=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:request.signal});
   samples.set(code,res.status===204?Math.max(1,Math.round(now()-start)):0);
  }catch{samples.set(code,0)}
  finally{requests.delete(request);clearTimeout(timer)}
 }
 const measure=()=>{for(const [code,url] of routes)probe(code,url)};
 el.onkeydown=e=>e.stopPropagation();
 el.querySelector('[data-close]').onclick=()=>el.close();
 for(const row of rows)row.onclick=()=>{
  if(!host||link.locking)return;
  const label=row.dataset.server;
  if(link.lanes)link.lanes.choose(label);
  else{
   link.preference=label;
   if(link.pump&&!link.room){link.lastPoll=-Infinity;link.pump()}
  }
  refresh();
 };
 (document.fullscreenElement||document.body).append(el);el.showModal();
 const paint=setInterval(refresh,450),poll=setInterval(measure,5000);
 el.onclose=()=>{
  clearInterval(paint);clearInterval(poll);
  for(const request of requests)request.abort();
  el.remove();
 };
 refresh();measure();
}
window.GameLanes=Object.assign(GameLanes,{panel,settings,address,cloudAddress});
})();
