// Negotiate a data-only channel through the PIN service itself. This path
// also works when the optional PeerJS signalling host cannot be reached.
(()=>{
'use strict';
const url='https://endless-fighting-link.glisteningkingfisher512.chatgpt.site/crew';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function post(message){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),4200);
 try{
  const res=await fetch(url,{method:'POST',body:JSON.stringify(message),credentials:'omit',
   cache:'no-store',referrerPolicy:'no-referrer',signal:ctl.signal,keepalive:message.op==='close'});
  return await res.json();
 }finally{clearTimeout(timer)}
}
class Channel{
 constructor(session,to,duel,connect){
  this.id={...session,to,op:'ice',duel};
  this.connect=connect;
  this.start().catch(()=>this.close());
 }
 async exchange(sdp){
  for(let i=0;i<15&&!this.closed;i++){
   let response;
   try{response=await post({...this.id,sdp})}catch{continue}
   if(response.error)break;
   if(response.sdp||this.id.side>this.id.to&&sdp)return response.sdp;
   sdp=undefined;await sleep(320);
  }
  throw Error('No channel');
 }
 async description(offer){
  const pc=this.pc;
  await pc.setLocalDescription(offer?await pc.createOffer():await pc.createAnswer());
  // Non-trickle exchange. Allow srflx candidates, but never block on STUN.
  if(pc.iceGatheringState!=='complete')await Promise.race([sleep(1850),new Promise(resolve=>{
    pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')resolve()};
  })]);
  if(this.closed)throw Error('cancelled');
  return pc.localDescription.sdp;
 }
 async start(){
  const pc=this.pc=new RTCPeerConnection({iceServers:[
   {urls:'stun:stun.cloudflare.com:3478'},{urls:'stun:stun.l.google.com:19302'}]});
  this.timeout=setTimeout(()=>this.close(),21000);
  const channel=this.dc=pc.createDataChannel('endless',{negotiated:true,id:0,ordered:true});
  pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')this.close()};
  channel.onopen=()=>{
   clearTimeout(this.timeout);this.open=true;this.connect(this);
  };
  channel.onclose=()=>this.close();
  channel.onmessage=e=>{
   if(typeof e.data!=='string'||e.data.length>16384)return;
   let msg;try{msg=JSON.parse(e.data)}catch{return}
   this.data?.(msg);
  };
  if(this.id.side<this.id.to){
   const sdp=await this.exchange(await this.description(true));
   await pc.setRemoteDescription({type:'answer',sdp});
  }else{
   const sdp=await this.exchange();
   await pc.setRemoteDescription({type:'offer',sdp});
   await this.exchange(await this.description(false));
  }
 }
 on(key,fn){this[key==="close"?"onClosed":key]=fn}
 send(value){
  if(!this.open||this.dc.bufferedAmount>65536)throw Error('Channel stalled');
  this.dc.send(JSON.stringify(value));
 }
 close(){
  if(this.closed)return;
  clearTimeout(this.timeout);this.closed=true;this.open=false;
  this.dc?.close();this.pc?.close();this.onClosed?.();
 }
}
window.EndlessWire={post,Channel};
})();
