// A persistent socket to the PIN service uses the very same authenticated
// sequence numbers as HTTP. A regional node only sees a single-use seat pass.
(()=>{
'use strict';
const service='endless-fighting-link.glisteningkingfisher512.chatgpt.site';
const now=()=>performance.now();
// Each player explicitly opts in on this browser. Only the over-the-wire
// single-use pass (not the PIN or the credential) is sent to a regional host.
const labels=['SG','FRA'],setting='endless.regional.1';
function address(value){
 if(typeof value!=='string')return '';
 const m=/^(?:https:\/\/)?([a-z0-9][a-z0-9-]{0,61}[a-z0-9]\.onrender\.com)\/?$/i.exec(value.trim());
 return m?m[1].toLowerCase():'';
}
function saved(){
 try{
  const data=JSON.parse(localStorage.getItem(setting));
  if(Array.isArray(data))return labels.map((_,i)=>address(data[i]));
 }catch{}
 return labels.map(()=> '');
}
function regions(){
 return saved().flatMap((name,i)=>name?[[labels[i],'wss://'+name+'/play']]:[]);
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
 <p>${pick('默认优先直连，自动切换到 WebSocket 或 HTTPS 中继。保持下方空白即可使用默认线路。','Direct play is preferred, with automatic WebSocket and HTTPS fallback. Leave both fields blank for default routing.')}</p>
 <fieldset>
 <legend>${pick('自有区域服务器 · 可选','Your regional servers · Optional')}</legend>
 <label>${pick('新加坡','Singapore')}<input aria-label="SG" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="96" placeholder="… .onrender.com"></label>
 <label>${pick('法兰克福','Frankfurt')}<input aria-label="FRA" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="96" placeholder="… .onrender.com"></label>
 <p>${pick('只填写你信任的 Render 服务地址。全员填写相同的地址后，系统会按整队延迟选择节点。节点可以看到 IP 和对局操作。','Use trusted Render addresses only. Enter the same addresses on every device to pick a node by team latency. Nodes see IP addresses and game inputs.')}</p>
 </fieldset>
 <div role="alert"></div>
 <footer><button type="button">${pick('取消','Cancel')}</button><button type="submit">${pick('保存到本机','Save locally')}</button></footer>
 </form>`;
 const inputs=[...el.querySelectorAll('input')];
 const prior=saved();inputs.forEach((input,i)=>input.value=prior[i]);
 const error=el.querySelector('[role=alert]');
 el.onkeydown=e=>e.stopPropagation();
 el.onkeyup=e=>e.stopPropagation();
 el.querySelector('button').onclick=()=>el.close();
 el.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  const names=inputs.map(input=>address(input.value));
  const invalid=inputs.find((input,i)=>input.value.trim()&&!names[i]);
  if(invalid||names[0]&&names[0]===names[1]){
   error.textContent=pick('请填写不同的 onrender.com 服务根地址。','Use distinct onrender.com service origins.');
   (invalid||inputs[1]).focus();return;
  }
  try{localStorage.setItem(setting,JSON.stringify(names))}
  catch{error.textContent=pick('浏览器无法保存设置。','Storage unavailable.');return}
  el.close();
 };
 el.onclose=()=>el.remove();
 (document.fullscreenElement||document.body).append(el);el.showModal();
}
const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<4294967296;
function connect(url){
 const ws=new WebSocket(url);
 const timer=setTimeout(()=>{if(!ws.readyState)ws.close()},url.endsWith('/play')?65000:12000);
 ws.addEventListener('open',()=>clearTimeout(timer));
 ws.addEventListener('close',()=>clearTimeout(timer));
 return ws;
}
class GameLanes{
 constructor(session,duel,receive){
  this.session=session;this.duel=duel;this.receive=receive;
  this.inflight=new Map();this.nodes=[];this.failures=0;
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
  if(this.closed||this.started||!window.WebSocket)return;
  this.started=true;
  for(const [label,url] of regions())this.dial({label,url,retries:0});
 }
 dial(node){
  if(this.closed)return;
  let ws;
  try{ws=node.ws=connect(node.url)}catch{return}
  if(!this.nodes.includes(node))this.nodes.push(node);
  ws.onopen=async()=>{
   try{
    const res=await fetch('https://'+service+'/ticket',{method:'POST',body:JSON.stringify({
     ...this.session,op:'mint',duel:this.duel
    }),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
    const {token}=await res.json();
    if(!res.ok||!/^[0-9a-f]{32}$/.test(token))throw Error('Seat unavailable');
    if(!this.closed&&node.ws===ws)ws.send(JSON.stringify(['join',token]));
   }catch{ws.close()}
  };
  ws.onmessage=e=>{
   if(this.closed||node.ws!==ws||typeof e.data!=='string'||e.data.length>16384)return;
   let a;
   try{a=JSON.parse(e.data)}catch{return}
   if(!Array.isArray(a))return;
   const [kind,i,seq,data]=a;
   if(kind==='route'&&valid(i)&&i>0&&i<=10000){
    node.stamp=now();
    node.ms=node.ms&&node.ms!==1000?Math.round(node.ms*.6+i*.4):i;
   }else if(kind==='offline')node.stamp=null;
   else if(kind==='input'&&valid(i)&&i<(this.duel?2:3)&&i!==this.session.side&&
     valid(seq)&&data&&typeof data==='object')this.receive(i,seq,data);
  };
  ws.onclose=()=>{
   node.stamp=null;node.ms=0;
   if(!this.closed&&node.retries++<2)node.timer=setTimeout(()=>this.dial(node),node.retries*5000);
  };
 }
 get best(){
  const time=now();
  const candidates=this.nodes.filter(n=>n.ws.readyState===1&&n.stamp!=null&&time-n.stamp<5500);
  const best=candidates.sort((a,b)=>a.ms-b.ms)[0];
  // Use the measured two slowest routes in the squad. Small fluctuations
  // shouldn't cause a region change on every heartbeat.
  if(best&&candidates.includes(this.chosen)&&this.chosen.ms<=best.ms+12)return this.chosen;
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
  for(const n of this.nodes){clearTimeout(n.timer);n.ws.close()}
  for(const done of [...this.inflight.values()])done(null);
 }
}
window.GameLanes=Object.assign(GameLanes,{settings,address});
})();
