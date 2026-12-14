# 杨风的个人网站

线上地址为 [20203022.github.io](https://20203022.github.io/)。网站默认使用中文，访客可切换英文界面和明暗主题。文章正文为中文，收藏和偏好保存在当前浏览器。

## 作品浏览

[游戏](https://20203022.github.io/projects/?type=game)、[短片](https://20203022.github.io/projects/?type=film)和[交互作品](https://20203022.github.io/projects/?type=motion)可单独浏览。八款游戏都可在画面内拍照，预览后选择下载。每款游戏下方另有三张实机图，可点击放大并用方向键切换。

两部 24 fps 短片支持逐帧、章节循环和变速播放。鹈鹕骑行演示提供 48 个踏频采样点与曲柄轨迹。粒子画布和山景可直接在项目页操作并导出 PNG。

## 世界地图与操作

从游戏主菜单打开「世界地图」可进入自由模式，按 M 随时打开地图。任务模式支持标记方向，自由模式支持快速前往。L 切换鼠标转向，暂停菜单可切换灵敏度与高清或流畅画质。

| 项目 | 地图范围 | 探索内容 |
| --- | --- | --- |
| 方境 · 云岛 | 4,096 × 4,096 格 | 11 处地标，按区块生成地形，保留旧村落建造存档 |
| 零时信使 | 30 × 30 个街区 | 夜市和 8 座车站，漫游模式可沿街道指引接通车站 |
| 白垩潮汐 | 1.4 × 1.4 公里 | 营火湾与外围 8 座岛屿，自动乘筏和靠岸 |
| 海峡航线 | 60 × 60 公里 | 8 座机场，默认远航 12 个航标，可选航线或进近练习 |

## 新增可玩项目

- [方境 · 云岛](https://20203022.github.io/projects/loam/) 支持方块采集、搭建、风灯任务与无限建造。两个模式分别保存岛屿改动。
- [零时信使](https://20203022.github.io/projects/veil/) 在雨夜街区重现三组信号，再选择归还密信或公开录音。
- [白垩潮汐](https://20203022.github.io/projects/wildtide/) 采集资源、生火驯养、骑乘抵达北岸，或在自然观察模式中浏览火山岛。
- [海峡航线](https://20203022.github.io/projects/airroute/) 在虚构海岛之间进行起降与进近练习。游戏采用简化飞行模型。

这些作品是独立的单人 WebGL 2 样章。模型和纹理按项目加载，关卡纪录存放在当前设备。可查看 [游戏源码](frontend/src/trails/) 和 [素材来源及许可](frontend/public/trails/credits.txt)。

## 精选作品

- [中国 · 山河有信](https://20203022.github.io/projects/china/) 以八段三维场景和原创配乐串联山河与城市。[制作说明](studio/china/)
- [长风行 · 云岭](https://20203022.github.io/projects/valley/) 御风穿云共 15 道风环。过环中心与连续命中会加分。自由探索保留六枚风印。
- [霓虹夜行](https://20203022.github.io/projects/neon/) 支持双圈竞速、雨夜自由驾驶和六站计时。跟车、漂移和路面增压带可以回充。
- [深蓝档案](https://20203022.github.io/projects/blue/) 可在氧气耗尽前打捞三枚记录舱并返航，也可自由扫描遗迹。

三个原创浏览器游戏样章需要 WebGL 2。探索进度和最佳成绩存放在当前设备。界面包括地图选点、手动音效、全屏、暂停和实景拍照。在开始或暂停菜单里打开「模型鉴赏」，可以拖动旋转当前模型，用滚轮或双指缩放，再按相机图标导出无界面的 WebP 近景。源码在 `frontend/src/worlds`，测试可在 frontend 下运行 `node --test collection.test.mjs atlas.test.mjs trails.test.mjs challenges.test.mjs models.test.mjs worlds.test.mjs flight.test.mjs`。

挑战分普通、高手两档，通关分数与自由探索进度独立保存在浏览器。高清资源按游戏加载。跑车、人物、鲸鱼的网格经 Meshopt 压缩，环境光来自同一个 HDR 文件。加载期间可以选择轻量模型。网络失败或超时后，游戏会使用程序生成的模型。详见[资产来源、许可与改动](frontend/public/worlds/models/credits.txt)。

- [鹈鹕骑行测试](https://20203022.github.io/projects/pelican/) 支持踏频拖动、变速和独立 SVG 下载。
- [云际邮航](https://20203022.github.io/projects/skymail/) 是一款可使用键盘和触控操作的三维飞行游戏。
- [TONE 01](https://20203022.github.io/projects/tone/) 是一支 30 秒的概念音响短片，配乐和画面都由代码生成。

作品数据在 `frontend/src/showcase/works.js`，制作方法见 [studio](studio/)。

## 本地运行

使用 Node.js 22.12+ 或 24。以下命令从仓库根目录开始。

```sh
cd frontend
npm ci --ignore-scripts
npm run dev
```

发布前运行检查和生产构建。

```sh
npm run lint
npm run build
npm run preview
```

## 内容维护

- 文章正文位于 `articles/article<ID>.md`，中英文标题和标签在 `frontend/src/portfolio/notes.json`。新增文章时为它分配唯一编号，同时补充阅读页的相关文章映射。
- 项目数据和公开联系方式在 `frontend/src/portfolio/content.js` 和 `Book.jsx`。项目封面由 SVG 和 CSS 绘制。
- 首页山景由 `Landscape.jsx` 实时绘制。引力星河、光谱合成器和日落公路的代码在 `Lab.jsx` 和 `engines.js`，另外 22 种效果在 `components/ParticleNetwork.jsx`。
- 搜索可用 Ctrl / Command + K 打开。合成器只在首次按键时启动音频。邮件表单打开本机邮件应用，访客在邮件应用中确认发送。

## 发布

日常修改提交到 `source`。GitHub Actions 构建 `frontend/dist`，将静态产物发布到 `main`。构建过程同时生成文章、项目和实验的独立路径、站点地图和 404 页面。增加顶层路由时需要同步修改 `frontend/routes.mjs`。

GitHub Pages 运行静态前端。原有 Spring Boot 服务单独保留在 `backend`。需要使用账号和动态项目、文章模块时，在受控环境中配置好后端并设置 `VITE_ENABLE_API=true` 后重新构建。静态发布不需要后端或数据库凭据。
