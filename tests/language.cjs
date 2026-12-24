// The same IDs and frame counts must work across language changes.
const assert=require('node:assert/strict');
global.window=global;
global.Image=class {};
global.document={};
const save={'endless.fighter':'lily','endless.cleared':'4'};
global.localStorage={getItem:k=>save[k],setItem:(k,v)=>save[k]=v};
for(const module of ['roster','moves-en','i18n','story','combat','ultimate'])require('../'+module+'.js');
const zh=I18n.cast;
require('../factions.js');
assert.deepEqual(Factions.names.map(I18n.t),['联合体','皇朝','起义军','兄弟会','异星']);
assert(zh.every(h=>h.id==='x'?h.faction==='BOSS':Factions.names.includes(h.faction)));
const frames=zh.map(SuperArts.lengthFor);
assert.equal(zh.length,20);
assert.equal(zh[19].id,'jiahui');
assert.equal(zh[19].name,'家惠法师');
assert.equal(zh[19].line,'大慈大悲渡世人');
assert.equal(zh[19].faction,'联邦');
assert.deepEqual(zh.filter(h=>h.versusOnly).map(h=>h.id),['jiahui']);
for(const [id,skill] of Object.entries({zoe:'星门切线',scarlett7:'星落俯冲',lee:'天降杠铃',river:'回旋上勾拳',seer:'守望之书'}))
  assert.equal(zh.find(h=>h.id===id).skill,skill);
assert.equal(zh.find(h=>h.id==='tony').ult,'巨桶泡泡');
assert.equal(zh[16].id,'fei');
assert.equal(zh[16].faction,'兄弟会');
assert.equal(zh[16].name,'飞哥');
assert.equal(zh[17].id,'zenith');
assert.equal(zh[17].name,'泽妮丝');
assert.equal(zh[17].line,'你就像雪花，我冲你尿尿，就会消失。');
assert.equal(zh[17].faction,'起义军');
assert.equal(zh[18].id,'steve');
assert.equal(zh[18].name,'史蒂夫');
assert.equal(zh[18].faction,'起义军');
assert.equal(zh[18].line,'你的头顶怎么是！尖尖的！');
assert.equal(SuperArts.lines.steve,zh[18].line);
assert.equal(zh[16].line,'想走？早就来不及。');
assert.equal(SuperArts.lines.fei,'飞吧！飞吧！飞吧');
assert.equal(SuperArts.lines.zenith,'消失吧！雪花！');
assert.equal(zh.find(h=>h.id==='lily').faction,'起义军');
assert.equal(campaignText().stages[2][0],'XU INDUSTRIES');
const english=s=>{
  assert(s&&typeof s==='string');
  assert.doesNotMatch(s,/\p{Script=Han}/u);
};
I18n.toggle();
assert.equal(save['endless.lang'],'en');
assert.equal(I18n.t('联邦'),'Union');
assert.equal(I18n.t('兄弟会'),'Brotherhood');
assert.deepEqual(Factions.fullNames.map(I18n.t),
  ['Union','Aknuas Dynasty','Rebels','The Brotherhood of Sunlight','Intergalactic Alliance']);
assert.equal(SuperArts.lines.zenith,'Vanish, snowflake!');
assert.equal(SuperArts.lines.steve,'Why is the top of your head... so pointy!');
assert.equal(SuperArts.lines.jiahui,'Let compassion save every soul.');
assert.equal(I18n.t('侦探投影'),'Detective Projection');
assert.equal(I18n.t('水花盾'),'Splash Shield');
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
assert.doesNotMatch([...alternateStories,...factionNotes].join(' '),/Federation|Sun Brotherhood|Alien Alliance/i);
I18n.toggle();
assert.equal(I18n.cast,zh);
for(const h of zh)assert.match(SuperArts.lines[h.id],/\p{Script=Han}/u);
assert.deepEqual(save,{'endless.fighter':'lily','endless.cleared':'4','endless.lang':'zh'});
console.log('Language and campaign checks passed');
