// Stop indices follow the port artwork. Terrain selects the existing arena fixtures.
window.VoyageLog = () => {
  const {pick} = I18n;
  return {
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
        name:pick('联合体','Federation'), title:pick('夺芯令','The Levkin Order'), ship:pick('东方号','Vostok'),
        mission:pick('夺取列夫金芯片','Secure the Levkin chip'), captain:'pan', stops:[2,0,4,5,8,9,11], chapters:VoyageChapters.pan()
      },
      {
        name:pick('艾克努阿斯皇朝','Aknuas Dynasty'), title:pick('带他回家','Bring Him Home'), ship:pick('帝王引擎','Imperial Engine'),
        mission:pick('奉命将 X 活着带回','Bring X back alive'), captain:'zoe', stops:[0,2,4,5,6,9,11], chapters:VoyageChapters.zoe()
      },
      {
        name:pick('起义军','Rebels'), title:pick('两军之间','Between Armies'), ship:pick('逆潮号','Riptide'),
        mission:pick('查清两军为何出动','Investigate both fleets'), captain:'lily', stops:[0,5,6,7,8,9,11], chapters:VoyageChapters.lily()
      },
      {
        name:pick('太阳兄弟会','Sun Brotherhood'), title:pick('渡船不等人','Last Ferry'), ship:pick('引灯号','Lamplighter'),
        mission:pick('护送两岸平民撤离','Evacuate the riverbanks'), captain:'leoni', stops:[3,10,4,6,7,9,11], chapters:VoyageChapters.leoni()
      },
      {
        name:pick('异星联盟','Alien Alliance'), title:pick('老师的警告','A Teacher’s Warning'), ship:pick('余烬号','Ember'),
        mission:pick('救出 X，警告各方停用仿制芯片','Rescue X and warn the fleets'), captain:'seer', stops:[2,1,4,5,6,9,11], chapters:VoyageChapters.seer()
      }
    ]
  };
};
