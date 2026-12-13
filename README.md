# 杨风的个人网站

线上地址为 [20203022.github.io](https://20203022.github.io/)。网站默认使用中文，访客可切换英文界面和明暗主题。文章正文为中文，收藏和偏好保存在当前浏览器。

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
- 项目数据和公开联系方式在 `frontend/src/portfolio/content.js` 和 `Book.jsx`。Nuobo 项目配图沿用该项目公开的 AI 陈列示意图。
- 首页山景由 `Landscape.jsx` 实时绘制。引力星河、光谱合成器和日落公路的代码在 `Lab.jsx` 和 `engines.js`，另外 22 种效果在 `components/ParticleNetwork.jsx`。
- 搜索可用 Ctrl / Command + K 打开。合成器只在首次按键时启动音频。邮件表单打开本机邮件应用，访客在邮件应用中确认发送。

## 发布

日常修改提交到 `source`。GitHub Actions 构建 `frontend/dist`，将静态产物发布到 `main`。构建过程同时生成文章、项目和实验的独立路径、站点地图和 404 页面。增加顶层路由时需要同步修改 `frontend/routes.mjs`。

GitHub Pages 运行静态前端。原有 Spring Boot 服务单独保留在 `backend`。需要使用账号和动态项目、文章模块时，在受控环境中配置好后端并设置 `VITE_ENABLE_API=true` 后重新构建。静态发布不需要后端或数据库凭据。
