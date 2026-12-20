// Bilingual scene files share speaker IDs, location cues and the live fight card.
const assert=require('node:assert/strict');
global.window=global;
global.document={};
for(const src of ['roster','i18n','voyage/orders','voyage/witness','voyage/embers','voyage/log','voyage/manifest'])require('../'+src+'.js');
const voices=new Set([...I18n.cast.map(h=>h.id),'he','radio','scene','elder','tugu','escort','switchman']);
function score(){
 const v=new VoyageManifest({cast:I18n.cast,get:(k,d)=>d});
 const titles=new Set(),losses=new Set();
 const check=s=>{
  assert(s?.trim());
  assert.equal(/\p{Script=Han}/u.test(s),!I18n.en,s);
  assert.doesNotMatch(s,/[<>]|undefined/);
 };
 let turns=0;
 const cast=v.routes.map((r,i)=>{
  v.routeIndex=i;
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
   assert.deepEqual(cues,j===0?['memory','now']:[]);
   turns+=lines.length;
   return [ch.before.length,...lines.map(([id,text,period])=>{
    assert(voices.has(id),id);
    check(text);
    return [id,period];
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
console.log(zh.turns+' story beats, 35 unique rematches, speakers, time cues and bilingual counterparts passed.');
