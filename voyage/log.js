// Stop indices follow the port artwork. Terrain selects the existing arena fixtures.
window.VoyageLog = () => {
  const {pick} = I18n;
  const log={
    ports: [
      {name:pick('中立环线','Neutral Line'), area:pick('洛克洛格','Locklog'), terrain:0},
      {name:pick('中继站','Relay Station'), area:pick('奇迹海沟','Miracle Trench'), terrain:1},
      {name:pick('射箭场','Archery Range'), area:pick('阿特拉斯大学城','Atlas Campus'), terrain:6},
      {name:pick('列欧尼农家菜馆','Leoni’s Kitchen'), area:pick('上城','Uptown'), terrain:2},
      {name:pick('白洞外缘','White Hole Rim'), area:pick('重力号','Gravity'), terrain:5},
      {name:pick('船骨街','Keel Street'), area:pick('失落方舟','Lost Ark'), terrain:0},
      {name:pick('栈桥','Trestle Bridge'), area:pick('弗雷曼森林','Freeman Forest'), terrain:0},
      {name:pick('四号水闸','Sluice No. 4'), area:pick('山腹海','Cavern Sea'), terrain:1},
      {name:pick('调度车间','Dispatch Hall'), area:pick('山脉重工','Mountain Works'), terrain:2},
      {name:pick('门井','Gate Shaft'), area:pick('边境地','Frontier'), terrain:3},
      {name:pick('西转车盘','West Turntable'), area:pick('洛克洛格','Locklog'), terrain:3},
      {name:pick('白石线','White Stone Line'), area:pick('碑原','Plain of Stelae'), terrain:4}
    ],
    routes: [
      {
        name:pick('联合体','Federation'), title:pick('失踪名册','Missing Persons'), ship:pick('东方号','Vostok'),
        captain:'pan', stops:[0,1,4,5,7,9,11], chapters:VoyageChapters.pan()
      },
      {
        name:pick('艾克努阿斯皇朝','Aknuas Dynasty'), title:pick('第二份命令','The Second Order'), ship:pick('帝王引擎','Imperial Engine'),
        captain:'zoe', stops:[0,2,4,5,8,10,11], chapters:VoyageChapters.zoe()
      },
      {
        name:pick('起义军','Rebels'), title:pick('活着的货物','Living Cargo'), ship:pick('逆潮号','Riptide'),
        captain:'lily', stops:[0,1,3,4,7,9,11], chapters:VoyageChapters.lily()
      },
      {
        name:pick('太阳兄弟会','Sun Brotherhood'), title:pick('赎俘处的账','Ransom Ledger'), ship:pick('引灯号','Lamplighter'),
        captain:'leoni', stops:[0,3,4,6,8,10,11], chapters:VoyageChapters.leoni()
      },
      {
        name:pick('异星联盟','Alien Alliance'), title:pick('第七农具舱','Farm Hold Seven'), ship:pick('余烬号','Ember'),
        captain:'seer', stops:[0,2,4,5,6,9,11], chapters:VoyageChapters.seer()
      }
    ]
  };
  // Every path can be played first. Introduce X before he speaks in the present.
  for(const route of log.routes){
    if(route.captain==='seer')continue;
    const lines=route.chapters.at(-1).after;
    lines.splice(lines.findIndex(([id])=>id==='x'),0,['radio',pick(
      '胶片放完了。佐伊找到了失踪三年的表哥 X。他当年改航线，就是为了找这枚芯片。',
      'End of film. Zoe found X, her missing cousin, at the gate. He changed course to find the chip.')]);
  }
  return log;
};
