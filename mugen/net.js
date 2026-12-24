// Each pilot owns one seat. Only unacknowledged commands and inputs travel
// over the wire. Both transports use the same monotonically numbered stream.
(()=>{
'use strict';
const {pick}=I18n;
// Inputs for older shared cabins have different meanings. Reject mixed
// parties before launching rather than letting deterministic peers diverge.
const protocol=2;
const triple=val=>[val,val,val],now=()=>performance.now();
const validID=s=>typeof s==='string'&&/^[\p{Script=Han}A-Za-z0-9_-]{1,12}$/u.test(s);
const uint=n=>Number.isSafeInteger(n)&&n>=0&&n<4294967296;
const errors={
 missing:['找不到这个房间，请检查四位房间号。','Room not found. Check the PIN.'],
 full:['房间已满或已出发。','Room full or already launched.'],
 duplicate:['这个 ID 已有人使用，请换一个。','ID in use. Choose another.'],
 expired:['房间已关闭，队员可能已离开。','Room closed. A pilot may have left.'],
 changed:['队员已变动，请重新确认。','Crew changed. Check the roster.'],
 sync:['队伍数据不一致，请刷新至同一版本。','Squad out of sync. Refresh to the same build.'],
 lost:['与队友失去连接，请重新组队。','Lost contact with a pilot. Please regroup.'],
 service:['暂时连不上配对服务，请重试。','Pairing unavailable. Please retry.']
};
class Stream{
 constructor(){
  this.base=0;this.q=[];this.a=triple(0);this.confirm=triple(0);
 }
 snapshot(){
  // Keep a long enough tail for the slowest pilot. A pointer-rich scene
  // and a full kit may share the same queue just after a transition.
  let q=this.q.slice(0,180);
  while(q.length>1&&JSON.stringify(q).length>9750)q.length=Math.ceil(q.length*.6);
  return {b:this.base,a:this.a.slice(),q};
 }
 receive(i,side,count,data,deliver){
  if(!uint(data.b)||!Array.isArray(data.a)||!Array.isArray(data.q)||data.q.length>180||
     !uint(data.a[side])||data.a[side]>this.base+this.q.length||data.b>this.a[i])return false;
  this.confirm[i]=Math.max(this.confirm[i],data.a[side]);
  this.confirm[side]=this.base+this.q.length;
  const floor=Math.min(...this.confirm.slice(0,count));
  if(floor>this.base){this.q.splice(0,floor-this.base);this.base=floor}
  for(let n=this.a[i]-data.b;n<data.q.length;n++){
   if(!deliver(data.q[n]))return false;
   this.a[i]++;
  }
  return true;
 }
}
class Network{
 constructor(cab,pool){
  this.cab=cab;this.pool=pool;cab.panel=new MugenCrew(cab,this);this.entry();
 }
 entry(error=''){
  this.stop();
  this.preference='auto';this.live=true;this.locking=null;this.sequence=0;this.rev=-1;this.latest=triple(-1);
  this.roster=triple(null);this.wire=new Stream();this.side=0;this.names=triple('');
  this.local=this.roster[0]={f:this.cab.faction,h:null,r:false};
  this.sockets=[];this.lastRx=triple(0);this.rtcRx=triple(0);this.viaRx=triple(0);this.fast=false;this.pending=0;
  this.phase='entry';this.error=error;this.paint();
 }
 paint(){
  if(this.party)return;
  const s=this.side, f=this.roster[0]?.f??0;
  const pool=this.pool(f);
  const ids=this.roster.map(p=>p?.f===f&&pool.includes(p.h)?p.h:null);
  if(ids[s]&&ids.indexOf(ids[s])<s){
   ids[s]=null;this.local.h=null;this.local.r=false;
   this.error=pick('这名英雄已被选择，请另选一位。','Hero already selected. Please choose again.');
  }
  const ready=this.roster.map((p,i)=>!!(ids[i]&&p.r&&ids.indexOf(ids[i])===i));
  this.ids=ids;this.readySeats=ready;
  this.cab.panel.render({phase:this.phase,error:this.error,side:s,pin:this.session?.pin||'',
   names:this.names.slice(),faction:f,ids,ready,direct:!!this.direct});
 }
 back(){this.cab.release();this.cab.hangar()}
 cancel(){this.entry()}
 stop(){
  this.live=false;this.abort?.abort();clearInterval(this.timer);
  for(const ch of this.sockets||[])ch?.close();
  this.lanes?.close();this.lanes=null;
  if(this.session)EndlessWire.post({...this.session,op:'close'}).catch(()=>{});
  this.session=null;this.party=null;this.direct=false;
 }
 fail(key){
  if(!this.live)return;
  const msg=pick(...(errors[key]||errors.service));
  if(!this.party){this.entry(msg);return}
  this.cab.hangar();this.cab.io.toast(msg);
 }
 async open(name,pin){
  if(this.phase!=='entry'||!validID(name)||pin!==undefined&&!/^\d{4}$/.test(pin))return;
  this.phase='opening';this.error='';this.paint();
  const token=this.abort=new AbortController();
  window.addEventListener('pagehide',()=>this.cab.hangar(),{signal:token.signal,once:true});
  const key=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
  for(let n=0;n<3;n++){
   let row;
   try{row=await EndlessWire.post({key,op:pin?'join':'open',name,pin})}catch{}
   if(token.signal.aborted){
    if(row?.tag)EndlessWire.post({key,side:row.side,pin:row.pin,tag:row.tag,op:'close'}).catch(()=>{});
    return;
   }
   if(row?.tag){
    const side=this.side=row.side;
    this.session={side,key,pin:row.pin,tag:row.tag};
    this.roster=triple(null);this.roster[side]=this.local;
    this.success=now();this.lastPoll=this.lastDirect=-Infinity;
    this.ingest(row);
    this.timer=setInterval(()=>this.pump(),16);
    this.pump();return;
   }
   if(errors[row?.error]&&row.error!=='service'){this.fail(row.error);return}
  }
  this.fail('service');
 }
 change(patch){
  if(this.party||this.locking)return;
  Object.assign(this.local,patch);
  this.error='';this.lastPoll=-Infinity;this.paint();this.pump();
 }
 faction(f){
  if(!this.side&&this.pool(f).length>=3)this.change({f,h:null,r:false});
 }
 hero(h){
  if(this.local.r||!this.pool(this.roster[0].f).includes(h)||this.ids.some((id,i)=>id===h&&i!==this.side))return;
  this.change({f:this.roster[0].f,h});
 }
 ready(r){if(!r||this.ids[this.side])this.change({r:!!r})}
 start(){
  if(this.side||this.party||this.locking||!this.names[1]||
     !this.names.every((v,i)=>!v||this.readySeats[i]))return;
  const ids=this.ids.slice();
  if(!ids[2])ids[2]=this.pool(this.local.f).find(id=>!ids.includes(id));
  this.locking={route:this.preference,seed:crypto.getRandomValues(new Uint32Array(1))[0]||1,f:this.local.f,ids,rev:this.rev};
  this.lastPoll=-Infinity;this.pump();
 }
 ingest(row){
  if(!this.live||row.rev<this.rev)return;
  if(this.rev!==row.rev){
   this.rev=row.rev;
   const names=[row.p0,row.p1||'',row.p2||''];
   if(!names.every(n=>!n||validID(n))){this.fail('sync');return}
   for(let i=0;i<3;i++)if(i!==this.side&&this.names[i]!==names[i]){
    this.latest[i]=-1;this.roster[i]=null;this.lastRx[i]=now();
   }
   this.names=names;
  }
  if(!this.party){
   this.phase=this.names.filter(Boolean).length>1?'select':'waiting';
   if(!this.side&&row.locked&&this.locking)this.launch(this.locking);
  }
  for(let i=0;i<3&&this.live;i++)if(i!==this.side&&row['d'+i]){
   this.receive(i,row['n'+i],JSON.parse(row['d'+i]));
  }
  if(!this.live||this.party)return;
  if(!this.roster[0])this.roster[0]={f:0,h:null,r:false};
  if(this.side&&this.local.f!==this.roster[0].f)Object.assign(this.local,{f:this.roster[0].f,h:null,r:false});
  this.paint();
 }
 receive(i,seq,data){
  if(!uint(seq)||this.latest[i]>=seq||!this.live)return;
  this.latest[i]=seq;this.lastRx[i]=now();
  if(!data||data.protocol!==protocol){this.fail('sync');return}
  if(!this.party){
   if(!Number.isInteger(data.f)||!Factions.names[data.f]){this.fail('sync');return}
   this.roster[i]={f:data.f,h:data.h,r:data.r===true};
   if(i===0&&this.side)this.preference=data.route;
   if(i===0&&data.go&&this.side)this.launch(data.go);
  }
  if(this.party&&!this.wire.receive(i,this.side,this.party.count,data,msg=>this.party.accept(i,msg)))this.fail('sync');
 }
 launch(go){
  const {ids,f,seed,rev}=go,side=this.side;
  if(!uint(seed)||rev!==this.rev||!Number.isInteger(f)||!Factions.names[f]||
    !Array.isArray(ids)||ids.length!==3||new Set(ids).size!==3||!ids.every(id=>this.pool(f).includes(id))||
    ids[side]!==this.local.h||!this.names[1]){this.fail('sync');return}
  this.locking=null;
  if(!side)this.local.go=go;
  const names=this.names.filter(Boolean);
  this.lastRx=triple(now());
  this.cab.release();
  this.party=new MugenParty(this,{names,side});
  this.phase='playing';
  if(window.GameLanes){
   this.lanes=new GameLanes(this.session,false,(i,seq,data)=>{
    if(this.live&&this.party&&i<this.party.count){this.success=now();this.receive(i,seq,data)}
   },go.route);
  }
  this.cab.start({ids,name:names[side],seed,path:[],stop:'atlas',depot:{seed},perks:MugenRoute.traits.map(()=>0)});
  this.lastPoll=-Infinity;
  if(window.RTCPeerConnection)names.forEach((_,i)=>{
   if(i===side)return;
   this.sockets[i]=new EndlessWire.Channel(this.session,i,false,ch=>{
    ch.on('data',v=>{
     if(!this.party||!Array.isArray(v)||v.length!==4)return;
     const [seq,data,missing,from]=v;
     if(!uint(seq)||!uint(missing)||!uint(from)||from===side||from>=names.length||!data)return;
     if(from===i){
      this.rtcRx[i]=now();
      // If two pilots cannot reach one another, the third can forward
      // their game stream. Never forward a forwarded packet or a PIN key.
      const target=3-side-i,other=this.sockets[target];
      if(names.length===3&&other?.open&&(missing&(1<<target))){
       try{other.send([seq,data,0,i])}catch{other.close()}
      }
     }else this.viaRx[from]=now();
     this.receive(from,seq,data);
    });
   });
  });
 }
 send(msg){
  if(this.wire.q.length>=450){this.fail('lost');return}
  this.wire.q.push(msg);
  this.lastDirect=-Infinity;
 }
 pump(){
  if(!this.session)return;
  const time=now(),party=this.party;
  if(party){
   if(party.coop.names.some((_,i)=>i!==this.side&&time-this.lastRx[i]>26000)){this.fail('lost');return}
   this.missing=0;this.fast=true;
   for(let i=0;i<party.count;i++)if(i!==this.side){
    if(this.sockets[i]?.open&&this.rtcRx[i]&&time-this.rtcRx[i]<750)continue;
    this.missing|=1<<i;
    if(!this.viaRx[i]||time-this.viaRx[i]>=750)this.fast=false;
   }
   this.direct=this.missing===0;
   if(this.lanes?.pinned)this.direct=this.fast=false;
  }
  if(!this.fast&&time-this.success>18000){this.fail('service');return}
  const playing=party?.active;
  // Keep a control path available for host switches during direct play.
  this.lanes?.startRegions();
  const regional=this.lanes?.best;
  const interval=this.fast?8000:regional?4000:playing?(this.lanes?.streaming?40:55):party?190:this.phase==='waiting'?550:250;
  const poll=time-this.lastPoll>interval&&this.pending<(playing?7:2);
  const rtc=party&&!this.lanes?.pinned&&time-this.lastDirect>(playing?14:170)&&this.sockets.some(ch=>ch?.open);
  const forward=regional&&!this.fast&&time-this.lastDirect>(playing?14:150);
  if(!poll&&!rtc&&!forward)return;
  const seq=++this.sequence,data={...this.local,protocol,...this.wire.snapshot()};
  if(!party&&!this.side)data.route=this.preference;
  if(forward){this.lastDirect=time;this.lanes.send(seq,data)}
  if(rtc){
   this.lastDirect=time;
   for(const ch of this.sockets)if(ch?.open)try{ch.send([seq,data,this.missing,this.side])}catch{ch.close()}
  }
  if(poll){
   this.lastPoll=time;
   this.exchange(seq,data,time);
  }
 }
 async exchange(seq,data,time){
  const session=this.session,launch=this.locking;
  this.pending++;
  try{
   const packet={...session,op:'sync',seq,data,lock:launch?.rev};
   const row=this.lanes?await this.lanes.request(packet,EndlessWire.post):await EndlessWire.post(packet);
   if(this.session!==session)return;
   if(row.moved===1){
    if(this.side===2&&!this.party){
     this.session={...session,side:1};
     this.side=1;this.pending=0;this.rev=row.rev-1;
     this.roster=[this.roster[0],this.local,null];
     this.names=[this.names[0],this.names[2],''];
     this.latest[1]=this.latest[2]=-1;
     this.lastPoll=-Infinity;
    }
    return;
   }
   if(row.error){
    if(row.error==='changed'&&this.locking===launch){
     this.locking=null;this.error=pick(...errors.changed);this.paint();
    }else if(row.error==='expired'||row.error==='packet'||row.error==='size')this.fail(row.error==='expired'?'expired':'sync');
    return;
   }
   this.success=now();this.rtt=Math.round((this.rtt||this.success-time)*.8+(this.success-time)*.2);
   this.ingest(row);
  }catch(e){if(!(e instanceof TypeError||e.name==='AbortError')){console.error(e);this.fail('sync')}}
  finally{if(this.session===session)this.pending--}
 }
}
window.MugenNetwork=Object.assign(Network,{Stream});
})();
