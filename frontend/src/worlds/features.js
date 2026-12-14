const root='https://github.com/20203022/20203022.github.io/tree/source/'
const repo=root+'frontend/src/worlds'
export const features=[
 {
  id:'china',type:['01 / A JOURNEY IN LIGHT','01 / A JOURNEY IN LIGHT'],title:['中国 · 山河有信','China · A Journey in Light'],
  tags:['3D','GLSL','48s'],repo:root+'studio/china',
  summary:['从漓江的第一道晨光到浦江的万家灯火。八段三维长镜头，一首原创五声音阶配乐。','From first light on the Li River to the lights of Shanghai. Eight animated landscapes and an original score.'],
  hint:['原创中国风光概念片。八段场景均由程序绘制，是对真实地貌与城市的艺术化演绎。建议戴耳机、全屏观看。','An original digital interpretation of Chinese landscapes and cities. Every shot is rendered in code. Enjoy in fullscreen with headphones.'],
  details:[
   ['山河之间','Across the landscape','漓江晨雾、长城山脊、江南古塔与梯田构成前半段。镜头沿河道、城墙和田埂移动，借远近景的视差展示地形。','The first four shots trace a river, a wall along a ridge, a lakeside pagoda and rice terraces. Camera motion reveals the depth of each landscape.'],
   ['从桥梁到天际线','From rail to skyline','列车穿过斜拉桥，天色从晴蓝转为深紫。浦江畔的楼宇和古塔旁的灯火，通过镜像相机投在水面上。','A train crosses a cable-stayed bridge before the light turns violet over Shanghai. A mirrored camera renders the city and lanterns on the water.'],
   ['八个乐句','Eight phrases','每段六秒，八拍一换景。以拨弦、笛音、弦乐铺底和鼓点合成配乐，沿着光线的变化从清晨走到夜晚。','Each six-second shot spans eight beats. Synthesized plucks, breathy flute tones, strings and percussion accompany the shifting light.']
  ]
 },
 {
  id:'valley',world:true,en:'MOUNTAIN WIND',type:['02 / OPEN WORLD','02 / OPEN WORLD'],title:['长风行 · 云岭','Mountain Wind'],tags:['探索','3D','WebGL 2'],repo,
  summary:['掠过牌坊与塔尖，挑战连续穿过 15 道风环。也可以沿灯笼小径寻找六枚风印。','Chain 15 rings above a valley of pagodas, or follow the lanterns to find six seals.'],
  hint:['WASD 或方向键移动，拖动画面或按 Q / E 转向。Shift 疾跑，空格跳跃，按住空格在下降时滑翔。手机使用左侧摇杆与右侧动作键。P 暂停。','Move with WASD or arrows. Drag or use Q / E to turn. Shift runs, Space jumps and holding Space opens the glider on descent. Touch controls are on screen. P pauses.'],
  details:[
   ['风环连击','Chain the rings','穿云挑战中，左右控制方向，按住空格或踏风抬升。右侧白线代表当前高度，金色区间是下一环的高度。正中环心和加速穿环都有额外分数。','Steer left and right and hold Space or Glide to rise. Keep the white line in the gold altitude band. Hit the centre or boost through a ring for bonus points.'],
   ['沿山门出发','Through the pass','穿过第一座山门，沿着浮动的金色菱形寻找风印。打开地图可以选择其余目标，接近风印后自动记录。','Find the floating golden seals. Select a destination on the map or explore freely. Passing close to a seal logs it.'],
   ['林间借风','Catch the wind','从高地起跳，下降时展开滑翔翼。角色的步幅、披风和双翼会随着速度与动作变化。','Leap from a hill and hold the jump control to glide. Your stride, cloak and wings respond to movement.']
  ]
 },
 {
  id:'neon',world:true,en:'AFTER RAIN',type:['03 / URBAN DRIVE','03 / URBAN DRIVE'],title:['霓虹夜行','After Rain'],tags:['驾驶','3D','WebGL 2'],repo,
  summary:['在雨夜街区与青色赛车竞逐两圈。过弯漂移积攒增压，出弯后冲刺。','Race the cyan car over two laps of rain-slick streets. Drift through corners to charge your boost.'],
  hint:['W / S 加速和倒车，A / D 转向，Shift 增压，空格手刹漂移。手机摇杆向前推并左右转动，拖动画面环顾四周。P 暂停。','W / S accelerate and reverse, A / D steer, Shift boosts, Space engages the handbrake. Push the mobile stick forward and steer sideways. P pauses.'],
  details:[
   ['抢先冲线','Beat the rival','沿箭头右转，抢在青色对手前完成两圈。跟在对手身后可利用尾流回充，蓝色增压带和手刹漂移也能回充。碰撞损失能量，按 R 回到上一道门。','Turn right at each arrow. Draft behind the rival, drift or cross a blue strip to refill your boost. Impacts drain energy. Press R to reset at the last gate.'],
   ['午夜路网','Midnight circuit','六个中继站分布在不同街区。沿街道驾驶，留意方向箭头，在路口提前减速。自由模式可以随时停车拍照，计时挑战会单独记录跑完六站的最佳用时。','Six relays await across the city. Follow the compass and slow down before corners. Try a timed run for a local best or stop for photos in free drive.'],
   ['雨后的光','Reflected light','路面使用低分辨率反射相机与细小的扰动纹理。移动时，建筑轮廓、灯带和车身会一起倒映在街道上。','A reflection camera and a fine distortion pattern place towers, lights and the moving car in the wet asphalt.']
  ]
 },
 {
  id:'blue',world:true,en:'PELAGIC',type:['04 / OCEAN EXPEDITION','04 / OCEAN EXPEDITION'],title:['深蓝档案','Pelagic'],tags:['潜航','3D','WebGL 2'],repo,
  summary:['下潜到沉船附近，回收三枚记录舱。在氧气用完前穿过水母群，返回母港。','Recover three cores among the wrecks. Navigate the jellies and get home before your oxygen runs out.'],
  hint:['WASD 移动，拖动视角或按 Q / E 转向。空格上浮，C 下潜，Shift 推进。靠近光标后停留约 1.5 秒完成扫描。手机使用摇杆和深度按钮。P 暂停。','WASD moves, drag or Q / E turns, Space rises, C dives and Shift boosts. Hover close to a beacon for about 1.5 seconds to finish a scan. P pauses.'],
  details:[
   ['打捞与返航','Salvage and extraction','在金色目标附近按住 R 或打捞键 1.2 秒。三枚记录舱可以自由选择顺序。绿色气泡补氧，红色水母会消耗氧气。集齐后跟随箭头返回母港。','Hold R or Recover for 1.2 seconds near a core. Recover all three in any order, collecting air at green markers and avoiding red jellyfish. Follow the arrow back to base.'],
   ['三维导航','Three-dimensional navigation','地图给出水平方位，屏幕下方显示当前深度和目标深度。抵达标记附近后松开推进键，观察扫描进度。','The map shows horizontal positions. Match the displayed target depth, release thrust and watch the scan complete.'],
   ['海床与鱼群','Beneath the surface','水下光斑沿海床起伏。鱼群的尾部由周期函数驱动，鲸的尾鳍绕脊柱上下摆动。','Moving light plays across the seafloor. Small fish beat their tails sideways while the whale flexes its flukes vertically.']
  ]
 }
]
