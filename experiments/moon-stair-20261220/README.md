# 听见一座楼梯

58 秒、1920×1080、30 fps 的原创视听实验。打开声音，猜哪一步会变低。设计与参考作品拆解见[创作笔记](创作笔记.md)。

在仓库根目录安装项目依赖后，使用 Node.js、FFmpeg（含 libx264 与 AAC）和本地 Chrome 运行：

```sh
sh experiments/moon-stair-20261220/build.sh
```

也可以通过 `CHROME_PATH` 指向本机 Chromium 可执行文件。原版使用 macOS 的 PingFang SC、Songti SC 和 Baskerville；字体、浏览器和编码器差异可能改变成像和文件哈希。

离线备用：[小红书投稿卡](小红书投稿卡.html)可直接复制标题、正文和话题。将卡片与 `听见一座楼梯.mp4`、`封面.png` 放在同一目录即可查看本地素材；卡片本身不联网、不投稿。

`score.mjs` 合成音轨，`draw.js` 在 AI 生成的 `moon.png` 上绘制人物、台阶和音高演示，`run.mjs` 通过本地画布与 FFmpeg 合成。每次在独立的 `output/moon-stair-replay.*` 中写入 MP4、音符和字幕时序，完整解码，再用 `audit.mjs` 检查音符、分离对照和时长。主观听感、浏览器播放和正式生产验收不由此脚本证明。脚本不会上传或发布。
