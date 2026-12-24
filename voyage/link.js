// PIN registration and a reliable HTTPS channel. WebRTC is a latency
// optimization: the match can start and finish even if UDP is unavailable.
(()=>{
'use strict';
const endpoint='https://endless-fighting-link.glisteningkingfisher512.chatgpt.site/room';
const requestTimeout=4500;
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),
 n=>n.toString(16).padStart(2,'0')).join('');

async function request(data){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),requestTimeout);
 try{
  const response=await fetch(endpoint,{
   method:'POST',body:JSON.stringify(data),credentials:'omit',cache:'no-store',
   referrerPolicy:'no-referrer',signal:controller.signal,keepalive:data.op==='close'
  });
  const result=await response.json();
  if(!response.ok&&!result.error)throw new Error('HTTP '+response.status);
  return result;
 }finally{
  clearTimeout(timer);
 }
}

// Both transports share a sequence space. Retain only the unacknowledged
// suffix so an HTTP retry or a late WebRTC packet can never replay a hit.
class Mailbox{
 constructor(){
  this.base=0;
  this.ack=0;
  this.packets=[];
 }
 enqueue(packet){
  if(this.packets.length>=128)return false;
  this.packets.push(packet);
  return true;
 }
 snapshot(from=this.base){
  const base=Math.max(this.base,from);
  return {base,ack:this.ack,packets:this.packets.slice(base-this.base)};
 }
 receive(batch,deliver){
  if(!batch||!Array.isArray(batch.packets)||batch.packets.length>128)return false;
  const {base,ack,packets}=batch;
  if(!Number.isSafeInteger(base)||base<0||base>this.ack||
     !Number.isSafeInteger(ack)||ack<0||ack>this.base+this.packets.length)return false;
  if(ack>this.base){
   this.packets.splice(0,ack-this.base);
   this.base=ack;
  }
  for(let i=this.ack-base;i<packets.length;i++){
   this.ack++;
   if(!deliver(packets[i]))return false;
  }
  return true;
 }
}

class RoomLink{
 constructor(room){
  this.room=room;
  this.box=new Mailbox();
  this.key=token();
  this.seq=1;
  this.pending=0;
  this.lastSuccess=performance.now();
  this.lastRequest=-Infinity;
  this.rtcActive=false;
  this.stopped=false;
  this.resume=()=>{
   if(document.hidden||this.stopped||!this.session)return;
   // A mobile browser can freeze timers while the host sends the PIN.
   if(!this.paired)this.lastSuccess=performance.now();
   this.lastRequest=-Infinity;
   this.schedule(0);
  };
  document.addEventListener('visibilitychange',this.resume);
 }
 async start(){
  const room=this.room;
  let result;
  for(let attempt=0;attempt<3&&!this.stopped;attempt++){
   try{
    result=await request({op:room.side?'join':'open',key:this.key,pin:room.pin});
    if(result.error==='missing'){room.fail('missing');return}
    if(result.error==='busy'){room.fail('busy');return}
    if(/^\d{4}$/.test(result.pin)&&/^[a-f0-9]{32}$/.test(result.tag))break;
   }catch{ /* the pairing service may be waking up */ }
   result=null;
   await new Promise(resolve=>setTimeout(resolve,300*(attempt+1)));
  }
  if(!result){room.fail('signal');return}
  this.session={key:this.key,side:room.side,pin:result.pin,tag:result.tag};
  if(this.stopped){this.release();return}
  room.pin=result.pin;
  this.lastSuccess=performance.now();
  if(room.side)this.pair();
  else{
   room.state='waiting';
   room.limit(300000,'expired');
   room.io.changed();
  }
  this.tryDirect(result.tag);
  this.schedule(0);
 }
 pair(){
  if(this.paired||this.stopped)return;
  this.paired=true;
  this.room.state='connecting';
  this.room.limit(60000,'expired');
  this.room.io.changed();
  if(window.GameLanes){
   this.lanes=new GameLanes(this.session,true,(_i,_seq,data)=>{
    this.lastSuccess=performance.now();this.consume(data);
   },this.preference);
  }
  this.room.greet();
  if(window.EndlessWire&&window.RTCPeerConnection)this.native=new EndlessWire.Channel(
   this.session,1-this.room.side,true,conn=>{
    if(this.stopped){conn.close();return}
    this.directCursor=undefined;this.conn=null;clearTimeout(this.iceTimer);
    const old=this.peer;this.peer=null;
    this.bind(conn);old?.destroy();
   });
 }
 tryDirect(tag){
  if(!window.Peer||!window.RTCPeerConnection)return;
  // Only the two participants know this session's random endpoint.
  const id='endless-'+tag;
  try{
   const peer=this.peer=new Peer(id+'-'+this.room.side,{
    debug:0,config:{iceServers:[{urls:['stun:stun.cloudflare.com:3478','stun:stun.l.google.com:19302']}]}
   });
   peer.on('open',()=>{
    if(this.room.side&&!this.stopped){
     try{this.bind(peer.connect(id+'-0',{label:tag,serialization:'json',reliable:true}))}
     catch{this.fallback()}
    }
   });
   peer.on('connection',conn=>{
    if(this.stopped||this.room.side||conn.label!==tag||conn.peer!==id+'-1'||this.conn){
     conn.close();return;
    }
    this.bind(conn);
   });
   peer.on('call',call=>call.close());
   peer.on('error',()=>{if(this.peer===peer&&!this.conn?.open)this.fallback()});
  }catch{this.fallback()}
 }
 bind(conn){
  if(!conn||this.stopped)return;
  this.conn=conn;
  this.iceTimer=setTimeout(()=>{if(!this.direct&&!this.lanes?.pinned)this.fallback()},12000);
  const opened=()=>{
   if(conn!==this.conn||this.stopped)return;
   this.pair();
   this.sendDirect();
  };
  if(conn.open)opened();else conn.on('open',opened);
  conn.on('data',batch=>{
   if(conn!==this.conn||this.stopped)return;
   this.pair();
   this.directRx=this.lastSuccess=performance.now();
   if(!this.rtcActive&&!this.lanes?.pinned){
    this.rtcActive=true;
    clearTimeout(this.iceTimer);
    if(this.room.state==='select')this.room.io.changed();
   }
   this.consume(batch);
  });
  conn.on('close',()=>{if(this.conn===conn)this.fallback()});
  conn.on('error',()=>{if(this.conn===conn)this.fallback()});
 }
 fallback(){
  this.conn=null;
  clearTimeout(this.iceTimer);
  const peer=this.peer;
  this.peer=null;
  if(peer&&!peer.destroyed)peer.destroy();
  if(!this.rtcActive||this.stopped)return;
  this.rtcActive=false;
  this.lastSuccess=performance.now();
  if(this.room.state==='select')this.room.io.changed();
  this.schedule(0);
 }
 get direct(){return this.rtcActive&&!this.lanes?.pinned}
 sendDirect(){
  if(this.lanes?.pinned){this.directCursor=undefined;this.rtcActive=false;return}
  if(!this.conn?.open)return;
  // The reliable data channel already retransmits in order. Only HTTP
  // snapshots need the whole unacknowledged window.
  const batch=this.box.snapshot(this.directCursor);
  try{
   this.conn.send(batch);
   this.directCursor=batch.base+batch.packets.length;
  }catch{this.fallback()}
 }
 pushRegion(node){
  this.lastNode=node;this.lastRegional=performance.now();
  this.lanes.send(this.seq++,this.box.snapshot());
 }
 send(packet){
  if(this.stopped)return;
  if(!this.box.enqueue(packet)){this.room.fail('lost');return}
  this.sendDirect();
  if(!this.direct&&this.lanes?.best)this.pushRegion(this.lanes.best);
  if(!this.direct&&packet[0]!=='f'&&packet[0]!=='check')this.schedule(0);
 }
 consume(data){
  if(!this.stopped&&!this.box.receive(data,msg=>this.stopped||this.room.accept(msg))){
   this.room.fail('sync');
  }
 }
 schedule(delay){
  if(this.stopped)return;
  clearTimeout(this.timer);
  this.timer=setTimeout(()=>this.pump(),delay);
 }
 pump(){
  if(this.stopped)return;
  const time=performance.now();
  const playing=this.room.state==='playing';
  if(this.direct&&time-this.directRx>(playing?850:6500))this.fallback();
  if(!this.direct&&this.paired&&time-this.lastSuccess>15000){this.room.fail('signal');return}
  // Keep the registration alive during direct play. Pipeline short batches
  // during relayed play so a single slow HTTP response cannot block the next.
  this.lanes?.startRegions();
  const regional=this.lanes?.best;
  // Re-send pending snapshots after a regional switch or a lost last
  // input. A full local queue stops generating frames until one arrives.
  if(regional&&!this.direct&&this.box.packets.length&&
     (regional!==this.lastNode||time-this.lastRegional>Math.max(120,regional.ms*2))){
   this.pushRegion(regional);
  }
  const interval=this.direct?15000:regional?4000:!this.paired?900:playing?(this.lanes?.streaming?39:60):300;
  const due=time-this.lastRequest>=interval-2;
  const urgent=!playing&&!this.direct&&!regional&&this.box.packets.length>0&&time-this.lastRequest>80;
  if(this.pending<(playing?6:1)&&(due||urgent)){
   this.lastRequest=time;
   this.exchange();
  }
  this.schedule(this.direct?400:regional?100:interval);
 }
 async exchange(){
  this.pending++;
  const sent=performance.now();
  try{
   const packet={...this.session,op:'sync',seq:this.seq++,...this.box.snapshot()};
   const data=this.lanes?await this.lanes.request(packet,request):await request(packet);
   if(this.stopped)return;
   if(data.error){
    if(data.error==='expired'&&!this.direct)this.room.fail(this.paired?'left':'expired');
    if(data.error==='packet')this.room.fail('packet');
    return;
   }
   this.lastSuccess=performance.now();
   this.rtt=Math.round(this.rtt?this.rtt*.8+(this.lastSuccess-sent)*.2:this.lastSuccess-sent);
   if(data.paired)this.pair();
   if(data.peer)this.consume(data.peer);
  }catch{ /* The next request retransmits any unacknowledged inputs. */ }
  finally{this.pending--}
 }
 release(){
  if(this.session)request({...this.session,op:'close'}).catch(()=>{});
 }
 close(){
  if(this.stopped)return;
  this.stopped=true;
  document.removeEventListener('visibilitychange',this.resume);
  clearTimeout(this.timer);
  clearTimeout(this.iceTimer);
  this.release();
  this.native?.close();
  this.lanes?.close();
  this.peer?.destroy();
 }
}
window.RoomLink=RoomLink;
window.RoomLink.Mailbox=Mailbox;
})();
