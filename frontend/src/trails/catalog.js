const repo='https://github.com/20203022/20203022.github.io/tree/source/frontend/src/trails/'
export const adventures=[
 {
  id:'loam',en:'SKYROOT',title:['方境 · 云岛','Skyroot Isles'],tags:['Voxel','Sandbox','3D'],
  summary:['从风灯村出发，穿越 4,096 格宽的世界，在雪原、红岩峡谷和菌林中采掘建造。','Mine, build and explore 4,096 blocks across, from icy forests to sandstone temples.'],
  hint:['WASD 移动，拖动视角，空格跳跃。左键或 F 挖掘，右键或 E 放置，数字 1–6 切换方块，B 消耗原木架桥，Z 撤回本次采掘或放置。M 打开地图，P 暂停。','Move with WASD and drag to look. Space jumps. Mine with left click or F. Place with right click or E. Keys 1–6 switch blocks. B builds a bridge using logs. Z undoes a single block edit. M opens the map, P pauses.'],
  primary:['复燃风灯','Lantern quest'],alt:['无限建造','Creative mode'],accent:'#ffe398',
  details:[
   ['世界地图','World map','按 M 打开地图查看 11 处地标。无限建造可快速前往新区域，按住 Shift 加速，按 L 切换鼠标转向。长按采掘键可连续破坏方块。','M opens the 11-site atlas. Creative mode allows fast travel. Hold Shift to speed up and L for mouse look. Hold Mine for repeated excavation.'],
   ['搭一条自己的路','A bridge of your own','在岛上寻找蓝色晶体。把十字准星对准方块侧面，可以一格一格向河对岸延伸。攒下三枚蓝晶，在灯台旁按交互键交付。','Look for blue ore and aim at the side of a block to extend a bridge. Take three crystals to the lantern across the channel and interact with it.'],
   ['留在岛上的痕迹','Persistent islands','两种模式的地形改动分别保存在本机。无限建造可以自由飞行，按住空格上升、C 下降。','Edits are saved separately for each mode on this device. In creative mode hold Space to fly up and C to descend.']
  ]
 },
 {
  id:'veil',en:'ZERO HOUR',title:['零时信使','Zero Hour Courier'],tags:['Adventure','Night city','3D'],
  summary:['穿过雨夜市场，避开巡查机，在末班车前送出密信。漫游模式还可接通八座外围车站。','Repair the relays and deliver the last transmission, or explore eight outer stations on a night walk.'],
  hint:['点选附近的中继器可自动靠近。WASD 移动，拖动或 Q / E 转向，Shift 冲刺，C 滑铲躲避巡查，F 交互，空格释放脉冲。M 打开地图，P 暂停。','WASD moves, drag or Q / E turns, Shift dashes, F interacts and Space pulses. M opens the map, P pauses.'],
  primary:['接下委托','Take contract'],alt:['雨夜漫游','Night walk'],accent:'#64f4ee',
  details:[
   ['外围车站','Outer stations','漫游模式下按 M 选择街区，跟随小地图上的金色路线抵达车站。靠近站门后按 F 或点提示接通信号，进度保存在本机。','In Night Walk, press M and select a destination. Follow the gold street route, then use F or the prompt to link each station. Progress is stored locally.'],
   ['记住灯光次序','Read the light sequence','到达终端后按交互键，依次重现亮起的信号。信号序列每局变化，按 R 可重播。失误会花掉时间，脉冲能暂时驱散巡查无人机。','Interact with a relay and repeat the flashing pattern. The sequence changes each run. Press R to replay. Errors cost time. A pulse briefly repels patrol drones.'],
   ['两种归宿','Two destinations','最后一段路由你选择。把存储芯片还给委托人，或者到广播塔公开记录。','Choose whether to return the chip to the client or publish the recording at the broadcast tower.']
  ]
 },
 {
  id:'wildtide',en:'CRETACEOUS TIDE',title:['白垩潮汐','Cretaceous Tide'],tags:['Survival','Wildlife','3D'],
  summary:['扎营驯养三角龙，游向珊瑚礁采珠，或登上木筏探索外围八座岛。','Build a camp, tame a triceratops, dive for pearls or board a raft to explore eight outer islands.'],
  hint:['WASD 移动，F 互动，B 扎营，H 进食。水中 C 下潜，空格上浮，G 切换木筏。骑乘后 W / S 前进倒退，A / D 转向，V 换视角，拖动环视。M 地图，P 暂停。','WASD moves, F interacts, B camps and H eats. Swim with C to dive, Space to rise and G for the raft. Ride with WASD, drag to orbit and use V for camera views. M opens the map, P pauses.'],
  primary:['海岸求生','Castaway'],alt:['自然观察','Field study'],accent:'#c6f78c',
  details:[
   ['跟拍与试骑','Wildlife cameras','在自然观察里点击动物跟拍，V 切换动物，F 返回。靠近三角龙按 R 试骑。骑乘时拖动环视，V 切换左右跟拍，R 回正，F 下坐骑。','In Field study, click an animal to track it, V to cycle or F to leave. R starts a trial ride near a triceratops. Drag to orbit, V for side views, R to center and F to dismount.'],
   ['潜水采珠','Pearl dive','从菜单选择潜水采珠，在西岸沿着方向提示寻找三枚发光贝壳。潜到贝壳旁按 F 采珠，带齐三颗回到水面。注意氧气，耗尽时会自动上浮。','Choose Pearl dive and follow the compass to three glowing shells on the western reef. Dive close, press F to gather and surface with all three pearls. Low air triggers an emergency ascent.'],
   ['群岛旅行','Island travel','步入深水即可游泳。按住 C 下潜、空格上浮，浮在水面按 G 上筏或下筏。按 M 查看岛屿，在自然观察模式可快速前往，靠近地标会留下足迹。','Swim into deep water. C dives and Space surfaces. Press G on the surface to board or leave the raft. M opens the atlas. Field Study includes fast travel.'],
   ['安营与驯养','Camp and companions','用三份木材、两块石头扎营。在营火旁恢复体力，靠近三角龙喂三次浆果。没有浆果时可以等灌木再次结果。','Build camp with three logs and two stones. Rest by the fire. Feed the triceratops three berries to earn its trust. Bushes regrow over time.'],
   ['穿越潮滩','Cross the lagoon','骑乘后赶往北岸信标。迅猛龙会追逐靠近的访客，营火周围是安全区。观察模式没有饥饿和追逐。','Ride to the north shore beacon. Raptors give chase outside the safety of the fire. Field study disables hunger and pursuit.']
  ]
 },
 {
  id:'airroute',en:'MERIDIAN AIR',title:['海峡航线','Meridian Air'],tags:['Flight','Simulation','3D'],
  summary:['穿越 60 公里宽的群岛空域，挑战 12 个航标的远航，或选一座机场练习进近。','Cross a 60 km archipelago, chase 12 route markers or pick one of eight airports to practice a landing.'],
  hint:['W / S 调油门，↑ / ↓ 压低或抬起机头，A / D 滚转，Q / E 偏航，空格刹车，V 切换座舱，拖动机外镜头，T 切换跟机或自由环视，R 回正，F 切换辅助。M 打开地图，P 暂停。','W / S adjusts power, ↑ / ↓ pitches down or up, A / D rolls, Q / E yaws, Space brakes, V changes view, drag orbits, T toggles chase, R centres and F toggles guidance. M opens the map, P pauses.'],
  primary:['跨海飞行','Island hop'],alt:['进近练习','Final approach'],accent:'#9eeaff',
  details:[
   ['群岛远航','Island tour','默认远航从海港飞往 25.6 公里外的极光机场。按 M 改航或直接切到指定机场进近。启用辅助且高度超过 160 米时，按住 Shift 可六倍速巡航。','The tour heads 25.6 km north to Aurora. Use M to plan a flight or enter final approach. With guidance enabled above 160 m, hold Shift for 6× cruise.'],
   ['跨海航段','Over the strait','沿发光航标前往对岸机场。航向辅助可以带你沿航线飞行，手动操纵会暂时覆盖辅助。仪表显示空速、高度、垂直速度和油门。','Follow the route markers to the second airport. Guidance follows the route until you override it. Instruments show airspeed, altitude, climb rate and power.'],
   ['对准跑道','On final','最后一段练习对正中线、放缓下降并在触地后刹车。采用简化的游戏飞行动力学，仅供娱乐。','Line up with the centreline, ease the descent and brake after touchdown. A simplified game simulation for entertainment only.']
  ]
 }
].map((p,i)=>({...p,adventure:true,repo:repo+p.id+'.js',type:[String(i+1).padStart(2,'0')+' / '+p.en,String(i+1).padStart(2,'0')+' / '+p.en]}))
