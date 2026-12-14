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
  summary:['披上赤色斗篷，越过山门和林海。借风滑翔，在群山间寻找六枚风印。','Run through the hills in a red cloak. Glide across the valley and find six seals among the shrines.'],
  hint:['WASD 或方向键移动，拖动画面或按 Q / E 转向。Shift 疾跑，空格跳跃，按住空格在下降时滑翔。手机使用左侧摇杆与右侧动作键。P 暂停。','Move with WASD or arrows. Drag or use Q / E to turn. Shift runs, Space jumps and holding Space opens the glider on descent. Touch controls are on screen. P pauses.'],
  details:[
   ['沿山门出发','Through the pass','穿过第一座山门，沿着浮动的金色菱形寻找风印。打开地图可以选择其余目标，接近风印后自动记录。','Find the floating golden seals. Select a destination on the map or explore freely. Passing close to a seal logs it.'],
   ['林间借风','Catch the wind','从高地起跳，下降时展开滑翔翼。角色的步幅、披风和双翼会随着速度与动作变化。','Leap from a hill and hold the jump control to glide. Your stride, cloak and wings respond to movement.']
  ]
 },
 {
  id:'neon',world:true,en:'AFTER RAIN',type:['03 / URBAN DRIVE','03 / URBAN DRIVE'],title:['霓虹夜行','After Rain'],tags:['驾驶','3D','WebGL 2'],repo,
  summary:['在倒映霓虹的雨夜街区自由驾驶。选择自己的路线，漂移过弯，点亮城市中继站。','Drive freely through rain-slicked city blocks. Choose a route, drift through corners and light up the relays.'],
  hint:['W / S 加速和倒车，A / D 转向，Shift 增压，空格手刹漂移。手机摇杆向前推并左右转动，拖动画面环顾四周。P 暂停。','W / S accelerate and reverse, A / D steer, Shift boosts, Space engages the handbrake. Push the mobile stick forward and steer sideways. P pauses.'],
  details:[
   ['午夜路网','Midnight circuit','六个中继站分布在不同街区。沿街道驾驶，留意方向箭头，在路口提前减速。自由模式可以随时停车拍照，计时挑战会单独记录跑完六站的最佳用时。','Six relays await across the city. Follow the compass and slow down before corners. Try a timed run for a local best or stop for photos in free drive.'],
   ['雨后的光','Reflected light','路面使用低分辨率反射相机与细小的扰动纹理。移动时，建筑轮廓、灯带和车身会一起倒映在街道上。','A reflection camera and a fine distortion pattern place towers, lights and the moving car in the wet asphalt.']
  ]
 },
 {
  id:'blue',world:true,en:'PELAGIC',type:['04 / OCEAN EXPEDITION','04 / OCEAN EXPEDITION'],title:['深蓝档案','Pelagic'],tags:['潜航','3D','WebGL 2'],repo,
  summary:['驾驶一艘小型潜航器，在珊瑚、鱼群与鲸的身影之间，扫描海床上散落的古代遗迹。','Pilot a compact sub through coral, shoals and whale habitats. Scan six ruins at different depths.'],
  hint:['WASD 移动，拖动视角或按 Q / E 转向。空格上浮，C 下潜，Shift 推进。靠近光标后停留约 1.5 秒完成扫描。手机使用摇杆和深度按钮。P 暂停。','WASD moves, drag or Q / E turns, Space rises, C dives and Shift boosts. Hover close to a beacon for about 1.5 seconds to finish a scan. P pauses.'],
  details:[
   ['三维导航','Three-dimensional navigation','地图给出水平方位，屏幕下方显示当前深度和目标深度。抵达标记附近后松开推进键，观察扫描进度。','The map shows horizontal positions. Match the displayed target depth, release thrust and watch the scan complete.'],
   ['海床与鱼群','Beneath the surface','水下光斑沿海床起伏。鱼群的尾部由周期函数驱动，鲸的尾鳍绕脊柱上下摆动。','Moving light plays across the seafloor. Small fish beat their tails sideways while the whale flexes its flukes vertically.']
  ]
 }
]
