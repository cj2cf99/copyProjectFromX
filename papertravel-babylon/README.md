# 纸上日本 · 东京至鹿儿岛（Babylon.js 实验版）

这是 `papertravel` 的独立副本。左下角的「俯瞰 / 斜看」切换正交镜头，暂停后也能换角度看折痕和投影。浏览器没有 WebGL 时自动使用原有二维画面，此时隐藏视角按钮。

跟着纸片小汽车从东京浅草前往鹿儿岛中央站，途经 16 个都府县、48 个参观点，全程约 8 分钟。快到景点时，电视翻出介绍，地标从地图上折起。相邻街区会接连翻页，车一路前行。点击电视或已经立稳的纸景可暂停细读，关闭介绍后恢复原播放状态。

**离线观看**　下载 [神奈川海岸.html](./神奈川海岸.html)，用浏览器打开即可。文件沿用最初神奈川样章的名字，内含整条路线与全部介绍。

**分块地图**　在本目录运行以下命令，然后打开 [本机预览](http://127.0.0.1:51417/index.html)。地图会随行程加载附近的细图，地区选择器可以直接跳到京都、广岛或鹿儿岛等地。

```shell
python -m http.server 51417 --bind 127.0.0.1
```

## 构建与检查

预览和双击单文件都无需安装依赖。开发时在副本运行 `npm ci`。修改 `diorama.js` 后运行 `npm run build`，生成本地引擎包和便携版。改变选图后先运行 `npm run plates`，原稿和选图清单保留在副本内。

启动预览后运行 `npm run check` 检查桌面、触屏视口、断网和降级。运行 `node scripts/check-journey.cjs` 同时完整实播网页和断网包。浏览器默认取系统 Chrome，其他路径可设 `CHROME_PATH`。可用 `TRIP_EVIDENCE` 改变证据目录。

[本次重构记录](./docs/reviews/BABYLON_REVIEW_2026-12-03.md) · [三维设计](./docs/DESIGN.md)

## 原版历史资料

[四个手机机位的前后对照](./docs/reviews/regional/selection.webp) · [湘南海面八秒实录](./docs/reviews/regional/kanagawa/sagami-51-59.webp) · [逐地评分、文化意象与录屏](./docs/reviews/REGIONAL_ART_REVIEW_2026-12-01.md) · [设计与地图资料来源](./docs/DESIGN.md)
