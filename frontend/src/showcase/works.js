const repo='https://github.com/20203022/20203022.github.io/blob/source/'
export const premieres=[
 {
  id:'pelican',title:['鹈鹕骑行测试','The pelican test'],type:['01 / VECTOR MOTION','01 / VECTOR MOTION'],
  tags:['SVG','SMIL','IK'],repo:repo+'studio/pelican.mjs',
  summary:['一只鹈鹕，一辆公路车，一段可以逐帧检查的海岸骑行。','A pelican, a bicycle and a coastal ride you can inspect one frame at a time.'],
  hint:['拖动进度条检查一圈踏频，或切换速度观察车轮、踏板和腿部。下载的 SVG 可以单独在浏览器播放。','Scrub a pedal cycle or switch speed to inspect the wheels, pedals and legs. The SVG also plays on its own in a browser.'],
  details:[
   ['先固定脚踏板','Start with the pedals','两只脚始终位于曲柄圆周的相反位置。先算出脚踝坐标，再用两段固定长度的连杆求出膝盖位置。','The pedals remain half a turn apart. Two fixed lengths connect hip and ankle, determining the knee position.'],
   ['让部件同步','Synchronize the bike','一圈踏频分成 48 段。链条沿齿盘方向移动，后轮和前轮转速相同，身体跟随左右腿交替起伏。','Each pedal cycle uses 48 intervals. The two wheels turn together, the chain travels around the sprockets and the body bobs with the alternating legs.'],
   ['一份独立的 SVG','A portable SVG','车轮辐条、羽毛、远处的灯塔和海面反光都由矢量路径绘制。下载文件就能看到完整的动画，不需要外部图片和脚本。','The spokes, feathers, lighthouse and reflections are all vector paths. The file has no external image or script dependencies.']
  ]
 },
 {
  id:'skymail',title:['云际邮航','Skymail'],type:['02 / FLIGHT GAME','02 / FLIGHT GAME'],
  tags:['Three.js','WebGL','3D'],repo:repo+'frontend/src/showcase/flight.js',
  summary:['驾驶一架水上飞机，在日落前穿过分布在海岛之间的 18 个光环。','Pilot a seaplane through 18 gates over a changing island landscape.'],
  hint:['方向键或 WASD 控制方向，空格加速，P 暂停。手机上拖动屏幕控制飞机，按住右下角加速。穿越光环得 100 分，穿过中心得 150 分。','Use arrows or WASD to steer, Space to boost and P to pause. On touchscreens drag to steer and hold Boost. Score 100 per gate or 150 for the centre.'],
  details:[
   ['三段航线','Three stages','晴空海岸、金色海峡、暮光群岛各有六个光环。每次穿越的得分与偏离圆心的距离有关，连续命中和加速通过还有额外奖励。','Six rings per leg. Fly close to the centre to earn precision points, chain gates for a streak and boost for an extra 30 points.'],
   ['从几何体出发','Built from geometry','从机翼、浮筒到岛屿上的灯塔，都由代码组合基础几何体生成。海面的颜色随航程变化，水波高光由着色器实时计算。','Wings, floats, islands and beacons are made from primitives. A water shader generates the highlights and shifts the palette throughout the flight.'],
   ['一条可重复练习的路线','A repeatable route','每次飞行的光环位置相同。完成航程后可以挑战本机最高分。浏览器不支持 WebGL 2 时会使用简化的透视投影。','The same course can be replayed to beat a local best. A simpler perspective renderer takes over if WebGL 2 is unavailable.']
  ]
 },
 {
  id:'tone',title:['TONE 01 · 声音的形状','TONE 01 · Sound takes shape'],type:['03 / CONCEPT FILM','03 / CONCEPT FILM'],
  tags:['GLSL','3D','Sound design'],repo:repo.replace('blob','tree')+'studio',
  summary:['一支 30 秒概念音响短片。让材质、光线和合成音色跟着同一个节拍变化。','A 30-second concept film for an imaginary speaker, combining procedural materials, light and an original score.'],
  hint:['一款虚构音响的概念宣传片。戴上耳机观看，或点击时间点跳到指定镜头。','A film for a fictional speaker. Listen with headphones, or select a chapter to revisit a shot.'],
  details:[
   ['材质与尺度','Surface and scale','从拉丝旋钮移向发光环，再贴近网罩。通过不同距离的镜头，让微小纹理和整体轮廓轮流占据画面。','The camera moves from brushed metal to the illuminated rim and grille, balancing macro detail with the full silhouette.'],
   ['声音驱动画面','Audio and motion','以每分钟 96 拍编排合成器、低频鼓点和泛音。用同一条时间轴驱动振膜位移和灯光，鼓点出现时光环也随之变亮。','The synthesizer, bass pulses and overtones are arranged at 96 BPM. The same clock drives the diaphragm and the light ring.'],
   ['离线渲染','Offline rendering','用距离场描述零件，以光线步进计算表面和环境遮蔽。720 帧画面与原创立体声配乐合成为一段可下载的视频。','Distance fields describe the parts. Ray marching resolves the surfaces and ambient occlusion, producing 720 frames paired with an original stereo score.']
  ]
 }
]
