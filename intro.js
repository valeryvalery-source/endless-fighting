// Each entrance has a motion cue, approach distance, apex and signature pose.
// Animation timing is in battle frames, so pausing also freezes the entrance.
(() => {
'use strict';
const cues={
 pan:['dash',231,9,'special'],zoe:['drift',130,94,'ultimate'],evan:['drop',8,267,'guard'],lily:['vault',216,107,'heavy'],
 river:['slide',239,0,'heavy'],james:['drop',79,158,'win'],xuan:['rise',12,65,'ultimate'],x:['warp',146,9,'special'],
 sample:['drift',96,51,'special'],lee:['dash',218,14,'heavy'],jujube:['rise',47,25,'win'],gemini:['warp',211,39,'guard'],
 leonie:['vault',182,84,'special'],ning:['warp',135,60,'win'],painter:['drift',104,68,'special'],cathy:['vault',245,139,'ultimate'],
 singer:['rise',22,86,'special'],martin:['warp',32,68,'guard'],sam:['slide',170,3,'special'],marris:['drop',12,132,'win'],
 scarlett7:['drift',70,108,'win'],leo:['slide',105,2,'guard'],jessie:['warp',66,35,'ultimate'],darb:['rise',18,55,'heavy'],
 arnold:['drop',97,209,'heavy'],nikolaos:['dash',178,5,'guard'],iasonas:['slide',154,7,'heavy'],ivy:['vault',172,76,'heavy'],
 werner:['drop',41,253,'special'],current:['warp',51,94,'special'],erve:['vault',233,119,'win'],gong:['dash',205,24,'special'],
 kllis:['drift',131,46,'heavy'],rru:['slide',138,1,'special'],maggie:['rise',10,96,'win'],copra:['drop',72,220,'ultimate'],
 boboshen:['drop',22,153,'heavy'],scarlett3:['slide',211,1,'win'],kong:['vault',196,102,'guard'],jenny:['drift',171,74,'guard'],
 wallinator:['dash',212,12,'win'],obrien:['drop',64,169,'heavy'],yasmine:['slide',182,0,'ultimate'],pigeon:['vault',238,150,'special'],
 parpatti:['slide',123,0,'heavy'],samsr:['dash',169,6,'special'],alpheus:['warp',45,31,'win'],hsu:['dash',243,8,'ultimate'],
 vold:['warp',236,41,'heavy'],zshan:['rise',31,98,'guard'],hirst:['vault',209,109,'ultimate'],glis:['slide',93,4,'win'],
 eaves:['warp',111,44,'special'],fat:['drop',25,193,'guard'],sean:['vault',185,95,'heavy'],ben:['slide',201,6,'guard'],
 stephen:['rise',33,42,'special'],brain:['drift',19,139,'ultimate'],ib777:['drift',218,127,'special'],tok:['warp',206,18,'ultimate'],
 eegg:['drop',105,224,'special'],george:['vault',135,120,'win'],joseph:['rise',23,64,'win'],brown:['dash',132,5,'guard']
};
const clamp=n=>Math.max(0,Math.min(n,1));
function entry(ctx,h,f,t){
 const [kind,dist,height,action]=cues[h.id];
 const u=clamp((t-f.side*4)/34),a=1-u,s=Math.sin(u*Math.PI);
 let x=f.x-f.face*dist*a*a,y=f.y-height*s,pose='walk',progress=0;
 if(kind==='vault'){x=f.x-f.face*dist*a;pose='jump';progress=u}
 if(kind==='drop'){y=f.y-height*(1-u*u);pose='jump';progress=.6+.4*u}
 if(kind==='drift'){y=f.y-height*a;pose='idle'}
 if(kind==='rise'){y=f.y-height*s;pose='win';progress=u}
 if(kind==='slide'){pose='guard';progress=u}
 if(kind==='warp'){pose='idle';x=f.x-f.face*dist*(u<.45?1:0);y=f.y-height*a}
 if(u===1){
   const p=(t-34-f.side*4)/35;
   pose=p<1?action:'idle';progress=clamp(p);
 }
 x=Math.round(x);y=Math.round(y);
 ctx.save();ctx.translate(x,y);ctx.scale(f.face,1);
 if(a>0&&kind==='warp'){
   ctx.globalAlpha=Math.min(1,Math.abs(u-.45)*2);
   ctx.fillStyle=h.color;
   for(let i=0;i<12;i++)ctx.fillRect(Math.round(30*Math.sin(i*2.8)),~~(-125+(t*6+i*12)%110),2,22);
 }
 if(a>0&&(kind==='dash'||kind==='vault'||kind==='slide')){
  for(let i=1;i<4;i++){
    ctx.globalAlpha=(4-i)*.13;
    ctx.save();ctx.translate(-10*i,0);drawFighter(ctx,h.id,pose,t-3*i,progress);ctx.restore();
  }
  ctx.globalAlpha=1;
 }
 drawFighter(ctx,h.id,pose,t,progress);
 const burst=(t-32-f.side*4)/25;
 if(burst>=0&&burst<1){
  for(let i=0;i<20;i++){
    const sp=i*7.91+h.i,dx=Math.sin(sp)*(22+burst*55),dy=-(4+(i%7)*5)*Math.sin(burst*Math.PI);
    ctx.globalAlpha=1-burst;
    ctx.fillStyle=i%4?h.color:'#fff';
    ctx.fillRect(Math.round(dx),Math.round(dy),i%3+2,i%2+2);
  }
 }
 ctx.restore();
}
const voiceFiles=['round1.wav','round2.wav','round3.wav','fight.wav'];
const voices=voiceFiles.map(url=>new Audio(url));
let voice=null;
function stop(){if(voice){voice.pause();voice=null}}
function speak(i,muted){
 stop();if(muted)return;
 voice=voices[i];voice.currentTime=0;voice.volume=.91;
 voice.play().catch(()=>{});
}
window.opening={entry,speak,stop,
 pause(){if(voice)voice.pause()},
 resume(){if(voice&&!voice.ended)voice.play().catch(()=>{})}
};
})();
