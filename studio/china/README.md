# 中国 · 山河有信

一支独立制作的三维风光概念短片。片中地貌、列车、建筑与城市轮廓是程序化的艺术想象，不能用作地理或工程资料。没有使用旅游实拍、外部音乐或下载的模型。

## 制作

- `scenes.py` 用参数曲线和网格构造山体、古塔、桥梁、高铁、长城与城市建筑。
- `scene.vert`、`scene.frag`、`sky.frag` 和 `post.frag` 处理材质、天空、反射、雾与成像。
- `film.py` 定义八段六秒的相机运动、标题和编码流程。
- `music.py` 在 48 kHz 立体声时间轴上生成五声音阶旋律、拨弦、合成笛音、和声与鼓点。

## 复现

在带 OpenGL 3.3 的 Windows 设备上准备 Python 3.11、系统字体 simkai.ttf 和 Arial。安装 numpy、moderngl、glcontext、pillow、imageio-ffmpeg。在本目录运行以下命令。

```sh
python film.py --proof
python film.py
```

第二条命令会生成 1920 × 848、24 fps 的 MP4 和 WebP 封面。发布版由高清母片下采样为 1440 × 636 的 H.264 视频，使用 CRF 19、最大视频码率 4 Mbps 和原始 AAC 音轨。渲染只在本地执行，网站使用预先编码好的文件。
