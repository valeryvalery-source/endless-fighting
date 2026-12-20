// Ember • Farm Hold Seven. The bridge and the white line are reconstructions.
window.VoyageChapters=window.VoyageChapters||{};
window.VoyageChapters.seer=()=>{
  const {pick}=I18n;
  return [
    {
      foe:'nikolaos',
      goal:pick('拦住米多士，保住西线伤员车','Stop Mitos and save the westbound train of wounded'),
      before:[
        ['seer',pick('三年前，皇朝在洛克洛格先开了火。那晚，我的学生 X 和一整列车的伤员失踪了。','Three years ago the Dynasty fired first at Locklog. My student X and a train of wounded vanished.')],
        ['seer',pick('如今皇朝在给边陲星的井开价。余烬号此行，要问问靠井吃水的人，谁答应卖了？','The Dynasty put a price on Frontier’s wells. Ember will ask the families there who agreed to sell.')],
        ['radio',pick('经值班员同意，复演当晚的记忆。东道岔，油罐车起火，伤员车尚未脱钩。','Replaying the watchman’s memory with consent. East switch. Burning tanker still coupled to train.')],
        ['nikolaos',pick('我船上有三间手术室空着！再不让我扳道岔，我就亲自动手把你们挪开！','I’ve got three operating rooms standing empty! Let me throw that switch or I’ll move you myself!')]
      ],
      after:[
        ['nikolaos',pick('车钩总算摘了。看断桥上！那三十七把剑，怎么一眨眼全掉了头？','The tanker’s loose. Look at the bridge! How did all 37 blades turn at the very same instant?')],
        ['seer',pick('像是一个人在操纵。我要查它们在躲哪一发炮弹，先去大学射箭场把两座钟校准。','One pilot, I’d say. To tell which shot they dodged, we must sync both clocks at the Atlas range.')]
      ]
    },
    {
      foe:'lily',
      goal:pick('突破莉莉的箭阵，校准两座钟','Get past Lily’s arrows and sync the clocks'),
      before:[
        ['lily',pick('皇朝说联合体先发射了拦截弹。偏偏海沟那座钟比阿特拉斯大学的快两秒。','The Dynasty claims the Federation interceptor fired first. Our trench clock runs two seconds fast.')],
        ['seer',pick('让杰西卡射一箭，打在侧板上再弹回来。两座钟都能记下同一支箭的一来一回。','Let Jessica bank a shot off the side panel. Both clocks will see the same arrow going out and back.')],
        ['lily',pick('法庭要看乱箭底下也能不能测准。那我可不放水了，你们自己替她清出条箭道！','The court wants a test under fire. I’ve got a full quiver. You’ll have to clear a lane for her!')]
      ],
      after:[
        ['lily',pick('两声铃合成一声了。再看同一根纸轴上的记录，皇朝导弹在前，联合体拦截弹在后。','One chime! Both traces on one paper roll. Dynasty missile first, Federation interceptor second.')],
        ['seer',pick('剑转过去，正好替伤员挡住了弹片。重力号在白洞外缘也找到一台这样的救援机。','They turned to shield the wounded from shrapnel. Gravity found a matching rescue unit at the rim.')]
      ]
    },
    {
      foe:'river',
      goal:pick('拦住吊臂，保住救生舱里的三个人','Stop the lift and save the three people in the pod'),
      before:[
        ['river',pick('重力号呼叫余烬号！救生舱挂在质量环上，再转一圈就得把船壳划穿了。','Gravity to Ember! A pod is caught in the mass ring. One more turn and it’ll tear through our hull.')],
        ['seer',pick('瑞佛，松开吊臂！救援机正替舱里的人按着漏气的盖子，一拉就得把盖子掀开。','River, ease off! That unit is holding a leaking hatch shut. Lift it and the lid comes off.')],
        ['river',pick('断桥上我松过一回手，三年了还会梦见那节车厢。想停，先扳开我这条铁胳膊！','I let go on that bridge. I still dream of that carriage. You’ll have to pry my metal arm loose!')]
      ],
      after:[
        ['river',pick('好，吊带改从舱底过。三个人都在喘气。怪了，机器怎么老拿拇指掐食指？','Slings under the pod, then. All three are breathing. Why does that thing pinch its index finger?')],
        ['seer',pick('掐的还是第二节。X 备课时的老习惯，方舟意识芯片连这个都学去了。','Second joint, too. X did that preparing lectures. Even the Ark consciousness chip picked it up.')],
        ['seer',pick('机上存着一张船骨街的照片。飞梭后去找照片上这扇门，宾夕法尼亚号第七农具舱。','It has a photo of Keel Street. After the jump, find that door. Farm Hold Seven on Pennsylvania.')]
      ]
    },
    {
      foe:'sample',
      goal:pick('保住第七农具舱的交接存根','Save the handover receipt from Farm Hold Seven'),
      before:[
        ['sample',pick('瞧那排小袜子底下，门牌都没了，就剩半块白陶片。你们来得还真是时候。','See that row of little socks? The nameplate’s gone. Just half a clay tile left. Nice timing.')],
        ['seer',pick('陶片上有半枚收货印。另一半就在收件机嘴里，那张纸快让滚轴吃进去了！','Half a seal was fired into the clay. The other half is on that slip vanishing between the rollers!')],
        ['sample',pick('让让！我在退货仓修过这种老家伙，一枪打断传动轴，保管它把存根吐出来。','Step back! I fixed these at the returns depot. One shot to the shaft and out comes the slip.')],
        ['seer',pick('枪放下，纸就贴在轴上！拦住她，借她的钢尺往齿轮缝里一卡就行。','Gun down! The paper’s wrapped round the shaft. Stop her and wedge her ruler between the gears.')]
      ],
      after:[
        ['sample',pick('好嘛，尺子弯成了弓。两半印拼起来，正好一把手锯。收货地写的是北渡口。','My ruler’s a bow now. Those halves make a handsaw. The delivery address says North Ferry.')],
        ['seer',pick('北渡口的船工搭了下午那趟慢车。去弗雷曼森林的栈桥接他，带上 X 的照片。','The ferryman’s on the afternoon local. Meet him at Freeman Forest trestle. Bring a photo of X.')]
      ]
    },
    {
      foe:'james',
      goal:pick('闯过封锁，救出客车里的小提琴手','Get past Gorilla and rescue the young violinist'),
      before:[
        ['radio',pick('货运栈桥垮了，三节矿车冲进客运线。北渡口的船工已把乘客带到桥头。','The trestle gave way. Three ore cars hit the passenger line. The ferryman led the passengers out.')],
        ['james',pick('最后一颗念珠也拨完了。人都齐了！我背上这根梁快断了，谁再上桥我就扔谁下去。','Last bead. Everyone’s out! This beam on my back is splitting. Set foot here and I’ll toss you off!')],
        ['seer',pick('慢着！末排那个小姑娘出来时两手空空，她回去拿琴了。快从修士身边冲过去！','Wait! The girl in the back came out empty-handed. She went back for her violin. Get past him!')]
      ],
      after:[
        ['james',pick('她还真从车底下钻出来了。愿阳光普照你，孩子。还有你这把该死的小提琴。','There she is, under the train! May the sun shine on you, child. And on that blasted violin.')],
        ['seer',pick('船工认出 X 了。有个雨季，他天天坐这班船，左手没力气，连找零都接不住。','The ferryman knows X. He rode daily one rainy season, his left hand too weak to take the change.')],
        ['radio',pick('余烬号请回话。佐伊在门井找到了她表哥 X，人还活着！皇朝正往井里调军列。','Ember, come in. Zoe found her cousin X alive at the shaft! A Dynasty troop train is headed there.')]
      ]
    },
    {
      foe:'tony',
      goal:pick('夺下签收卡，切断军列进站线','Seize the receipt card and cut off the troop train'),
      before:[
        ['tony',pick('我签了两批货。第一列装四百一十二个海沟人，第二列装两千六百名陆战队员。','I signed for two shipments. First train, 412 trench dwellers. Second train, 2,600 marines.')],
        ['seer',pick('第二列要是翻进病房，底下六百多人怎么办？X 为保住他们，正要挥剑砍断闸门触头。','Over 600 people could die if it hits the ward. X is about to cut the gate contacts to save them.')],
        ['tony',pick('砍吧。头一列今天要是出不了境，陛下可不会把那四百一十二个人留到明天。','Let him. If the first train fails to cross tonight, His Majesty will see to it that all 412 die.')],
        ['seer',pick('趁佐伊拦着她哥哥，夺卡！把博士的手连卡一起按上去，只关军用线。','Zoe’s holding X off. Grab the card! Press his palm and card to the reader. Cut the military line.')]
      ],
      after:[
        ['radio',pick('军列留在西站。X 过门扳住了转车盘的手轮，末节客车通过，八百零六人返乡。','Troop train held at West Station. X crossed and held the turntable steady. All 806 made it home.')],
        ['seer',pick('X 还认得我，北渡口以北的事却全忘了。好在技工尼洛还留着他落下的一把旧伞。','X knows me but recalls nothing beyond North Ferry. A mechanic, Nilo, kept an umbrella he left.')],
        ['radio',pick('伞柄里发现一卷防水胶片，摄于一年前。拍摄地点，碑原第一道白石线。','Film found inside the handle. Shot a year ago at the first white line on the Plain of Stelae.')]
      ]
    },
    {
      foe:'leo',
      goal:pick('照禾婶的手势，拦住越线的押运机','Follow Aunt He’s signal and stop the escort unit'),
      before:[
        ['he',pick('瞧，月亮叠成了两个。碑间的时辰又走岔了。三道凿痕底下，刻着四个日期。','Two moons! Time’s gone awry between the stones again. Three notches, four dates underneath.')],
        ['seer',pick('胶片里那台押运机套用了里奥的战斗记录。听，它在播放摄政王预录的接管令。','That escort unit uses Leo’s combat record. Listen. It’s playing his recorded takeover order.')],
        ['leo',pick('皇朝军械署核准提货。解除遥控，接管石库。任何人阻拦，准许开火。','Dynasty Ordnance approves pickup. Cut remote control. Seize the vault. Fire on anyone in your way.')],
        ['he',pick('守住白石线！等我的船篙一放平，就把那东西往河滩上掀，别让它碰到库门。','Hold the white line! When I lower my pole, tip it onto the bank. Keep it away from the vault.')]
      ],
      after:[
        ['he',pick('列夫金芯片还在石库。没了它，九口井的水就喝不得。我们十九户轮着守，谁也没说卖。','The Levkin chip is safe. It keeps nine wells drinkable. All 19 families guard it. None would sell.')],
        ['seer',pick('X 在战前的录音里说，他改航线是为找一件旧地出土的古物，装在宾夕法尼亚号上。','In his prewar tape X says he changed course to find an Old Earth relic carried by Pennsylvania.')],
        ['x',pick('我来找列夫金芯片，怎么会签字让皇朝军械署提走？我连来过这儿都不记得。','Why sign the Levkin chip over to Dynasty Ordnance? I came to find it. I can’t recall being here.')],
        ['he',pick('这是你第四回问我。渡口的客簿上，你留过四个紧急联系人，最后一回填的是你自己。','Fourth time you’ve asked me. Four emergency contacts in the ferry log. Last time you put yourself.')]
      ]
    }
  ];
};
