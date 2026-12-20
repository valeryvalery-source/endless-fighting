// Stop indices follow the port artwork. Terrain selects the existing arena fixtures.
window.VoyageLog = () => {
  const {pick} = I18n;
  return {
    ports: [
      {name:pick('中立环线','Neutral Line'), area:pick('洛克洛格','Locklog'), foe:'nikolaos', terrain:0},
      {name:pick('中继站','Relay Station'), area:pick('奇迹海沟','Miracle Trench'), foe:'leo', terrain:1},
      {name:pick('射箭场','Archery Range'), area:pick('阿特拉斯大学城','Atlas Campus'), foe:'lily', terrain:6},
      {name:pick('列欧尼农家菜馆','Leoni’s Kitchen'), area:pick('上城','Uptown'), foe:'leoni', terrain:2},
      {name:pick('白洞外缘','White Hole Rim'), area:pick('重力号','Gravity'), foe:'x', terrain:5},
      {name:pick('船骨街','Keel Street'), area:pick('失落方舟','Lost Ark'), foe:'sample', terrain:0},
      {name:pick('栈桥','Trestle Bridge'), area:pick('弗雷曼森林','Freeman Forest'), foe:'james', terrain:0},
      {name:pick('四号水闸','Sluice No. 4'), area:pick('山腹海','Cavern Sea'), foe:'tony', terrain:1},
      {name:pick('调度车间','Dispatch Hall'), area:pick('山脉重工','Mountain Works'), foe:'tony', terrain:2},
      {name:pick('门井','Gate Shaft'), area:pick('边境地','Frontier'), foe:'x', terrain:3},
      {name:pick('西转车盘','West Turntable'), area:pick('洛克洛格','Locklog'), foe:'leo', terrain:3},
      {name:pick('白石线','White Stone Line'), area:pick('碑原','Plain of Stelae'), foe:'x', terrain:4}
    ],
    routes: [
      {
        name:pick('联合体','Federation'), title:pick('失踪名册','Missing Persons'), ship:pick('东方号','Vostok'),
        crew:['pan','sample','lee'], stops:[0,1,4,5,7,9,11],
        notes:[
          pick('李把失踪者的名字写在烤摊账单背面。','Lee lists the missing on the back of a dinner bill.'),
          pick('水听器里，一个水手反复报着船号。','The hydrophone caught a sailor repeating his ship ID.'),
          pick('救生舱里的通信兵说，神谕是个人名。','The radio crew say the prophecy was a man’s name.'),
          pick('失踪的孩子换了名字，还在上学。','The missing children go to school under new names.'),
          pick('涂谷报的船号和海沟录音对上了。','Tugu’s ship ID matches the trench recording.'),
          pick('冷链车上的乘客，腕上都系着退货签。','All aboard the refrigerated train wear return tags.'),
          pick('山姆认出了押运机旧签上的仓库。','Samplè knows the warehouse on the escort’s old tag.')
        ],
        end:pick("潘泡开退货签，底下是山姆叔叔军火联合会的旧运单。货物栏写着“列夫金芯片”。涂谷指着签收处说：“这人我见过。你们管他叫 X。”","Pan soaks off the tag. An Uncle Sam arms consignment slip underneath lists the Levkin chip. Tugu points to the signature. “I know him. You call him X.”")
      },
      {
        name:pick('艾克努阿斯皇朝','Aknuas Dynasty'), title:pick('第二份命令','The Second Order'), ship:pick('帝王引擎','Imperial Engine'),
        crew:['zoe','river','scarlett7'], stops:[0,2,4,5,8,10,11],
        notes:[
          pick('货车还没起火，理赔号已经开好了。','The insurer filed a claim before the train caught fire.'),
          pick('校正两秒误差，保单生效竟在开战前。','A two-second fix dates the policy before the war.'),
          pick('通信兵带的通行合同缺了第十二页。','The radio crew’s transit contract is missing page 12.'),
          pick('旧线头一张货单上写着修井工具。','The old line first carried tools for well repairs.'),
          pick('第十二页列着筑港营的进场次序。','Page 12 gives the port battalion’s order of entry.'),
          pick('厂子还没动工，里奥已排好了工班。','Leo has a shift roster for a factory yet to be built.'),
          pick('押运机的提货联与排班表同号。','The pickup slip and shift roster share a serial number.')
        ],
        end:pick("斯佳丽核对了军械署的提货单。取走列夫金芯片，停港四分钟。她又翻开同一天的伙食账。谁给全舰订了七个月的面包？","Ordnance allowed four minutes in port to collect the Levkin chip. Scarlett checks the galley accounts. Who ordered seven months of bread for the entire fleet?")
      },
      {
        name:pick('起义军','Rebels'), title:pick('活着的货物','Living Cargo'), ship:pick('逆潮号','Riptide'),
        crew:['lily','nikolaos'], stops:[0,1,3,4,7,9,11],
        notes:[
          pick('米多士在道口捡到半张检疫单。','Mitos found half a quarantine form at the crossing.'),
          pick('莉莉听出了求救的声音，是渡船水手。','Lily knows the ferryman’s voice on the distress call.'),
          pick('两只箱子里的单据能查出谁签收了活人。','Both crates hold clues to who signed for living cargo.'),
          pick('证人把名册最后一页缝进了衣领。','A witness sewed the last page into his collar.'),
          pick('涂谷要亲自作证，先给他一盆水。','Tugu needs a basin of water before he can testify.'),
          pick('车上添了个新生儿，给他留条空白腕带。','Save a blank wristband for the baby born on the train.'),
          pick('姐弟俩身后的机器奉命接收“无主资产”。','A machine hunts the children as “unclaimed assets.”')
        ],
        end:pick("莉莉问禾婶：“列夫金芯片还在石库里？”老人点点头。她去井边打了桶水。等她回来，碑那头的孩子已经穿不下昨天的鞋了。","“Is the Levkin chip still in the vault?” Lily asks. Aunt He nods and draws a pail of water. Across the stones, a child has already outgrown yesterday’s shoes.")
      },
      {
        name:pick('太阳兄弟会','Sun Brotherhood'), title:pick('赎俘处的账','Ransom Ledger'), ship:pick('引灯号','Lamplighter'),
        crew:['leoni','james'], stops:[0,3,4,6,8,10,11],
        notes:[
          pick('有人预付了明天获释的弟弟那份饭钱。','A man paid for his brother’s first meal out tomorrow.'),
          pick('三张赎金收据背面都盖着一朵红花。','All three ransom receipts bear a red flower stamp.'),
          pick('救生舱的药箱上也有那朵红花。','The pod’s medicine chest bears the same red flower.'),
          pick('教廷拿赎金给最后一节矿车买了保险。','The Church insured the last mine cart with ransom money.'),
          pick('截下签收印，纸上有担保人的全名。','The receipt bears the guarantor’s full signature.'),
          pick('人都下车了，家里还在收赎金账单。','Ransom bills still arrive after the captives get home.'),
          pick('收货单上，教廷和军械署的印挨在一起。','Church and Ordnance seals sit side by side on the slip.')
        ],
        end:pick("列欧尼把两笔账摊在灯下。猩红教廷的王汝上午收了赎金，下午就拿去替皇朝付了运费。托运的列夫金芯片，至今无人签收。","Leoni holds two receipts to the light. Wang Ru of the Scarlet Church used the morning’s ransom to pay the Dynasty’s freight bill that afternoon. The Levkin chip is still unclaimed.")
      },
      {
        name:pick('异星联盟','Alien Alliance'), title:pick('第七农具舱','Farm Hold Seven'), ship:pick('余烬号','Ember'),
        crew:['seer','yang','x'], stops:[0,2,4,5,6,9,11],
        notes:[
          pick('断桥上，三十七把剑同时转了方向。','On the broken bridge, 37 blades turned in unison.'),
          pick('两钟对准，皇朝开火早于联合体拦截。','Synced clocks prove the Dynasty fired first.'),
          pick('救援机一掐指，读心大师就认出了学生。','One twitch gives the Mind Reader’s student away.'),
          pick('农具舱的收货印烧在一块陶片上。','The farm hold seal is baked into a clay shard.'),
          pick('船工说，有个雨季，X 天天坐他的船。','One rainy season, X took the ferry every day.'),
          pick('拦住要断路的X，他还得去对岸扳盘。','Stop X now so he can reach the far turntable.'),
          pick('白石线旁，三道凿痕下刻着四个日期。','Beside the line, four dates lie under three notches.')
        ],
        end:pick("“我来找方舟上的列夫金芯片。怎么会签字让皇朝把它运走？”X 问。守碑的禾婶把灯往他跟前挪了挪。“这是你第四回问我。”","“I came for the Ark’s Levkin chip. Why would I sign it over to the Dynasty?” X asks. Aunt He, keeper of the stones, moves the lamp closer. “That’s the fourth time you’ve asked me.”")
      }
    ]
  };
};
