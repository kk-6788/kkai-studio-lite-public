# KKAI Studio Lite · 离线小游戏工坊

用浏览器打开工作台，在七款游戏里挑一款试玩。改标题、难度和玩法参数，再导出一个能直接玩的 HTML 文件。无需账号、模型服务或后台数据库。

**[下载完整 ZIP](https://github.com/kk-6788/kkai-studio-lite-public/archive/refs/heads/main.zip)**　解压后打开 `lite/site/index.html`。单独复制工作台时，保留旁边的 `credits.txt`。

## 先试一杯茶

进入《雨巷晚茶》，点「先玩一局」。选择桂雨青茗，放入一份青茶和一份桂花，开始冲泡。指针进入绿色区域时出杯，再点「复制成我的游戏」调整店名和经营难度。

| 模板 | 怎么玩 |
| --- | --- |
| 雨巷晚茶 | 根据订单调配茶饮，掌握出杯时机 |
| 暮光遗迹 | 穿过断崖，集齐水晶并进入传送门 |
| 午夜回路 | 在雨夜车流中变道避障 |
| 风栖守望 | 沿路线布置防御塔，守住风车村 |
| 星盘修复室 | 旋转部件，把光路接到终点 |
| 墨渡山河 | 避开巡卒，在渡船起航前把文书送到渡口 |
| 潮汐乐章 | 看准判定线，按节拍接住音符 |

## 保存与分享

「备份工程」会保留创作手记和制作意图，适合自己留存。草稿存在当前浏览器里，换设备或清理站点数据前请先备份。

「分享游戏」和「下载游戏 HTML」只使用公开玩法字段，标题也会带出去。离线打开时可以复制作品码，请朋友用同版本工作台导入。通过静态网站访问时也可生成试玩链接。

## 从源码构建

使用 Node.js 24，在仓库根目录运行以下两条命令。构建和测试使用 Node 内置模块。

```sh
node lite/build.mjs
node lite/test.mjs
```

- `lite/` 包含轻量工作台、窄屏操作、作品码和测试。构建产物在 `lite/site/`。
- `public/lumen/` 包含玩法、运行时、特效和插画。修改图片后需要重新构建单文件。
- `samples/` 包含七份可复用的示例参数。复制自己的工程到这里之前，请先移除手记和个人信息。

## 来源与署名

本项目基于 [OhMyGame](https://github.com/WhiteTowerAI/ohmygame/tree/ae465347b11e4c15b2e4aefdcf9113cfd4dbaf9b) 与 [PixelFX](https://github.com/patch-gg/pixelfx/tree/5294518ce7c72e48b6100a744596e0acf57f2826) 的相关工作。轻量版单独整理了创作入口、离线运行、触屏操作和分享导出。

保留 [项目说明](NOTICE)、[OhMyGame 许可](licenses/OhMyGame-Apache-2.0.txt)、[PixelFX 许可](public/lumen/licenses/pixelfx-MIT.txt) 和 [特效署名](public/lumen/licenses/pixelfx-NOTICE.md)。
