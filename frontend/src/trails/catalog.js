const repo='https://github.com/20203022/20203022.github.io/tree/source/frontend/src/trails/'
export const adventures=[
 {
  id:'loam',en:'SKYROOT',title:['方境 · 云岛','Skyroot Isles'],tags:['Voxel','Sandbox','3D'],
  summary:['挖出山谷里的蓝晶，用原木和石块架桥，让浮岛上的风灯再次亮起。','Mine azure crystals, bridge a channel and relight the old sky lantern.'],
  hint:['WASD 移动，拖动视角，空格跳跃。左键或 F 挖掘，右键或 E 放置，数字 1–6 切换方块，B 消耗原木架桥。P 暂停。','Move with WASD and drag to look. Space jumps. Mine with left click or F. Place with right click or E. Keys 1–6 switch blocks. B builds a bridge using logs. P pauses.'],
  primary:['复燃风灯','Lantern quest'],alt:['无限建造','Creative mode'],accent:'#ffe398',
  details:[
   ['搭一条自己的路','A bridge of your own','在岛上寻找蓝色晶体。把十字准星对准方块侧面，可以一格一格向河对岸延伸。攒下三枚蓝晶，在灯台旁按交互键交付。','Look for blue ore and aim at the side of a block to extend a bridge. Take three crystals to the lantern across the channel and interact with it.'],
   ['留在岛上的痕迹','Persistent islands','两种模式的地形改动分别保存在本机。无限建造可以自由飞行，按住空格上升、C 下降。','Edits are saved separately for each mode on this device. In creative mode hold Space to fly up and C to descend.']
  ]
 },
 {
  id:'veil',en:'ZERO HOUR',title:['零时信使','Zero Hour Courier'],tags:['Adventure','Night city','3D'],
  summary:['穿过雨夜市场，避开巡查无人机，接通三台失联中继器。赶在末班列车前，决定信件的去向。','Cross the night market, trace three lost relays and choose who receives the last transmission.'],
  hint:['WASD 移动，拖动视角或 Q / E 转向，Shift 冲刺，F 交互，空格释放脉冲。P 暂停。','WASD moves, drag or Q / E turns, Shift dashes, F interacts and Space pulses. P pauses.'],
  primary:['接下委托','Take contract'],alt:['雨夜漫游','Night walk'],accent:'#64f4ee',
  details:[
   ['记住灯光次序','Read the light sequence','到达终端后按交互键，依次重现亮起的信号。信号序列每局变化，按 R 可重播。失误会花掉时间，脉冲能暂时驱散巡查无人机。','Interact with a relay and repeat the flashing pattern. The sequence changes each run. Press R to replay. Errors cost time. A pulse briefly repels patrol drones.'],
   ['两种归宿','Two destinations','最后一段路由你选择。把存储芯片还给委托人，或者到广播塔公开记录。','Choose whether to return the chip to the client or publish the recording at the broadcast tower.']
  ]
 },
 {
  id:'wildtide',en:'CRETACEOUS TIDE',title:['白垩潮汐','Cretaceous Tide'],tags:['Survival','Wildlife','3D'],
  summary:['在火山岛采集果实、木材和岩石，扎营驯养三角龙，骑行穿过迅猛龙出没的林地。','Gather food and materials, build a camp, befriend a triceratops and ride past the raptor pack.'],
  hint:['WASD 移动，拖动或 Q / E 转向。F 采集、喂食或骑乘，B 扎营，H 进食，Shift 加速。P 暂停。','WASD moves, drag or Q / E turns. F gathers, feeds or mounts. B builds camp, H eats and Shift sprints. P pauses.'],
  primary:['海岸求生','Castaway'],alt:['自然观察','Field study'],accent:'#c6f78c',
  details:[
   ['安营与驯养','Camp and companions','用三份木材、两块石头扎营。在营火旁恢复体力，靠近三角龙喂三次浆果。没有浆果时可以等灌木再次结果。','Build camp with three logs and two stones. Rest by the fire. Feed the triceratops three berries to earn its trust. Bushes regrow over time.'],
   ['穿越潮滩','Cross the lagoon','骑乘后赶往北岸信标。迅猛龙会追逐靠近的访客，营火周围是安全区。观察模式没有饥饿和追逐。','Ride to the north shore beacon. Raptors give chase outside the safety of the fire. Field study disables hunger and pursuit.']
  ]
 },
 {
  id:'airroute',en:'MERIDIAN AIR',title:['海峡航线','Meridian Air'],tags:['Flight','Simulation','3D'],
  summary:['从海岛机场滑跑起飞，在机外视角和座舱间切换，穿越山口并在对岸跑道落地。','Depart a coastal airfield, switch to the cockpit and cross the hills to land across the strait.'],
  hint:['W / S 调油门，↑ / ↓ 压低或抬起机头，A / D 滚转，Q / E 偏航，空格刹车，V 切换座舱，拖动机外镜头，R 回正，F 切换辅助。P 暂停。','W / S adjusts power, ↑ / ↓ pitches down or up, A / D rolls, Q / E yaws, Space brakes, V changes view, drag orbits, R centres and F toggles guidance. P pauses.'],
  primary:['跨海飞行','Island hop'],alt:['进近练习','Final approach'],accent:'#9eeaff',
  details:[
   ['跨海航段','Over the strait','沿发光航标前往对岸机场。航向辅助可以带你沿航线飞行，手动操纵会暂时覆盖辅助。仪表显示空速、高度、垂直速度和油门。','Follow the route markers to the second airport. Guidance follows the route until you override it. Instruments show airspeed, altitude, climb rate and power.'],
   ['对准跑道','On final','最后一段练习对正中线、放缓下降并在触地后刹车。采用简化的游戏飞行动力学，仅供娱乐。','Line up with the centreline, ease the descent and brake after touchdown. A simplified game simulation for entertainment only.']
  ]
 }
].map((p,i)=>({...p,adventure:true,repo:repo+p.id+'.js',type:[String(i+1).padStart(2,'0')+' / '+p.en,String(i+1).padStart(2,'0')+' / '+p.en]}))
