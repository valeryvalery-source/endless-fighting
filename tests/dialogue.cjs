// Bilingual scene files share speaker IDs, location cues and the live fight card.
const assert=require('node:assert/strict');
global.window=global;
global.document={};
for(const src of ['roster','i18n','voyage/orders','voyage/witness','voyage/embers','voyage/log','voyage/manifest'])require('../'+src+'.js');
const voices=new Set([...I18n.cast.map(h=>h.id),'he','radio','scene','wang','escort']);
function score(){
 const v=new VoyageManifest({cast:I18n.cast,get:(k,d)=>d});
 const titles=new Set(),losses=new Set();
 const check=s=>{
  assert(s?.trim());
  assert.equal(/\p{Script=Han}/u.test(s),!I18n.en,s);
  assert.doesNotMatch(s,/[<>]|undefined/);
  assert.doesNotMatch(s,/联邦|Federation|Sun Brotherhood|Alien Alliance/i);
 };
 let turns=0;
 const cast=v.routes.map((r,i)=>{
  v.routeIndex=i;
  check(r.mission);
  if(r.captain==='lily')assert.equal(r.stops[1],5,'Rebels dock at the Ark in chapter 2');
  return r.chapters.map((ch,j)=>{
   v.target=j;
   [ch.title,ch.goal,ch.retry].forEach(check);
   titles.add(ch.title);
   losses.add(ch.retry);
   const lines=[...ch.before,...ch.after];
   const ids=lines.map(([id])=>id);
   assert(ids.includes(r.captain),ch.title);
   assert(ch.before.some(([id])=>id===(v.boss?'escort':v.foe.id)),ch.title);
   if(v.boss){
    assert(ids.includes('he')&&ids.includes('x'));
    assert.match(lines.map(l=>l[1]).join(' '),I18n.en?/Levkin/:/列夫金/);
   }
   const cues=lines.map(l=>l[2]).filter(Boolean);
   assert(cues.every(c=>c==='signal'||c==='bell'),ch.title);
   assert.equal(cues.filter(c=>c==='bell').length,v.boss?1:0,ch.title);
   assert.equal(!!v.foe.riverbound,r.captain==='pan'&&j===5);
   if(v.foe.riverbound)assert(cues.includes('signal')&&!v.foe.escort);
   if(v.boss)assert(ch.after.some(line=>line[2]==='bell'));
   for(const line of lines)assert.doesNotMatch(line[1],/伞柄胶片|道口复演/);
   turns+=lines.length;
   return [ch.before.length,...lines.map(([id,text,cue])=>{
    assert(voices.has(id),id);
    check(text);
    return [id,cue];
   })];
  });
 });
 assert.equal(titles.size,35);
 assert.equal(losses.size,35);
 return {cast,turns};
}
const zh=score();
I18n.toggle();
assert.deepEqual(score(),zh);
console.log(zh.turns+' story beats, 35 unique rematches, speakers, animation cues and bilingual counterparts passed.');
