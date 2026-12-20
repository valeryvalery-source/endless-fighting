// The same IDs and frame counts must work across language changes.
const assert=require('node:assert/strict');
global.window=global;
global.Image=class {};
global.document={};
const save={'endless.fighter':'lily','endless.cleared':'4'};
global.localStorage={getItem:k=>save[k],setItem:(k,v)=>save[k]=v};
for(const module of ['roster','moves-en','i18n','story','combat','ultimate'])require('../'+module+'.js');
const zh=I18n.cast;
const frames=zh.map(SuperArts.lengthFor);
assert.equal(zh.length,16);
assert.equal(zh.find(h=>h.id==='lily').faction,'起义军');
assert.equal(campaignText().stages[2][0],'XU INDUSTRIES');
const english=s=>{
  assert(s&&typeof s==='string');
  assert.doesNotMatch(s,/\p{Script=Han}/u);
};
I18n.toggle();
assert.equal(save['endless.lang'],'en');
for(const [i,h] of I18n.cast.entries()){
  for(const key of ['i','id','color','tile','faction'])assert.equal(h[key],zh[i][key]);
  for(const key of ['name','weapon','skill','ult','line','bio'])english(h[key]);
  english(I18n.t(h.faction));
  english(SuperArts.lines[h.id]);
  assert.equal(SuperArts.lengthFor(h),frames[i]);
  const g=FightGuide[h.id];
  english(I18n.t(g.tip));
  if(g.ruler)english(I18n.t(g.ruler.skill));
  for(const ability of [...g.combos,g.motion,g.power,...(g.ruler?.combos||[]),g.ruler?.motion].filter(Boolean)){
    english(I18n.t(ability.name));
    english(I18n.t(ability.desc));
  }
  const d=new Duel(h.id,'pan');
  english(I18n.t(d.fighters[0].mechanic.label));
}
const {stages,alternateStories,factionNotes}=campaignText();
for(const [title,,intro] of stages){english(title);english(intro)}
for(const note of [...alternateStories,...factionNotes])english(note);
I18n.toggle();
assert.equal(I18n.cast,zh);
for(const h of zh)assert.match(SuperArts.lines[h.id],/\p{Script=Han}/u);
assert.deepEqual(save,{'endless.fighter':'lily','endless.cleared':'4','endless.lang':'zh'});
console.log('Language and campaign checks passed');
