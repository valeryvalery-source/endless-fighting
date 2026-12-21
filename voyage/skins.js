// Two made-to-measure liveries. The renderer supplies the actual cloth,
// plating and inlay ramps, so facial tones and armor drops stay recognizable.
(() => {
 'use strict';
 const palette=s=>s.split(' ').map(h=>parseInt('ff'+h.slice(4)+h.slice(2,4)+h.slice(0,2),16));
 const dyes={
  dawn:{
   suit:'130d26 32122c 691a35 a5313a dc5450 f68a5e ffb173 ffe9b2',
   coat:'240e27 5b112d 932332 cc3438 ef5230 ff9143 ffb96f fff2a6',
   silk:'26102c 752036 ad4136 dd6638 ffaa53 ffd97a fff2b7 fffff1',
   metal:'160d23 42203a 723147 ac5453 e88858 f9ab6c ffe3ac fffdea',
   jewel:'331432 963324 c3471f ff701b ffa518 ffcb30 fff2a6 fffff5',
   ribbon:'300d23 70152f aa1537 e01b3d ef3457 ff5944 ffad78 fffbd8'
  },
  dusk:{
   suit:'080f25 12183c 20265f 35308c 4e55bc 6f81ea a294ff dceeff',
   coat:'0b0b21 261445 472478 6634b4 8453e6 9671ff c897ff f3dfff',
   silk:'0c1630 2c1c66 523597 6456c8 8985e7 a3b8f8 c3f3ff f6ffff',
   metal:'080e28 0d203c 12396a 236194 3581ae 69aeda aac8fc edf7ff',
   jewel:'111a3b 054565 007390 04a6ad 20d9d6 4de7dc a8ffff f3ffff',
   ribbon:'12143e 271975 433bbc 7961ef 9671ff c791ff f6bcff fff1ff'
  }
 };
 const swatches=new Map(),equipped=new Map();
 const valid=k=>k==='dawn'||k==='dusk';
 const active=(id,key)=>key===undefined?equipped.get(id)||'':valid(key)?key:'';
 function livery(key,materials){
  if(swatches.has(key))return swatches.get(key);
  const map=new Map();
  const set={key,map};
  for(const [name,ramps] of Object.entries(materials)){
   const hues=set[name]=palette(dyes[key][name]);
   for(const row of ramps)row.forEach((shade,i)=>{
    // Preserve pure white for eyes, silhouettes and hot weapon cores.
    if(shade!==0xffffffff)map.set(shade,hues[Math.round(i*7/(row.length-1))]);
   });
  }
  swatches.set(key,set);
  return set;
 }
 // Idle pivots are intentionally off center for heroes carrying long weapons.
 const bias={x:-8,yang:15,sample:-4,scarlett7:-7,zenith:10,fei:-4,james:8,pan:4,zoe:-4,nikolaos:4,tony:4,river:5,leoni:4};
 function preview(canvas,hero,key='',tick=0){
  const c=canvas.getContext('2d'),{width:w,height:h}=canvas,id=hero.id||hero;
  if(!w||!h)return;
  const scale=Math.min(w/104,h/106);
  c.save();
  c.setTransform(1,0,0,1,0,0);
  c.clearRect(0,0,w,h);
  c.translate(Math.round(w*.5-(bias[id]||0)*scale),Math.round(h*.5+49*scale));
  c.scale(scale,scale);
  drawFighter(c,id,'idle',tick,0,{face:1,costume:key});
  c.restore();
 }
 window.Skins={
  active,livery,preview,
  name(key){
   if(key==='dawn')return I18n.pick('日冕','Solar Crown');
   if(key==='dusk')return I18n.pick('极夜','Polar Night');
   return I18n.pick('原装','Original');
  },
  sync(manifest){
   equipped.clear();
   for(const hero of manifest.cast){
    const key=manifest.skin(hero.id);
    if(valid(key))equipped.set(hero.id,key);
   }
  }
 };
})();
