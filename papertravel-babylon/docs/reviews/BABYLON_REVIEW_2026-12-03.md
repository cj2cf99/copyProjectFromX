# 纸上日本 · Babylon.js 独立副本复核

2026-12-03 JST　｜　待用户确认

## 范围与基线

用户原话「copy一份，试着用Babylon.js来重构」。源为 `E:\3dtest\copyProjectFromX\papertravel`，工作副本为同级 `papertravel-babylon`。同属 `main`，基线 `e66f1216fbca02ee120ff65540420a7bcb728058`。原目录中未提交的选图、原稿和审核资料一并复制保留。未提交、推送或发布。原来暂停的全线艺术评分没有在本次重启。

- [本机入口](http://127.0.0.1:51417/index.html)　[便携文件](../../神奈川海岸.html)　[同一静冈机位对照，上为原版](babylon-2026-12-03/comparison.webp)　[小田原动态经过](babylon-2026-12-03/odawara.webp)
- 对照 [需求](../../REQUIREMENTS.md) 和 [设计](../DESIGN.md)。只在副本使用 Babylon.js 9.38.1。原来的海面、纸人、地图印刷与界面保留，Babylon 负责正交相机、带纹理的地面、按底边翻折的纸片、斜光投影及三种交通工具的立体网格。两档镜头和插画接入属于试验选择。
- 实测使用系统 Chrome，桌面 1200 × 800，触屏模拟 390 × 844。独立文件关闭浏览器上下文网络。未使用物理手机，未做观众盲认。滑条逐点测量与正常时钟实播分列。

## 检查与修正

|轮次、编号、级别|观察到的现象和影响|修正与复验|
|---|---|---|
|1 · B01 高|通用按钮皮肤把小田原的透明点击区画成不透光的白块，挡住提灯。|为人物触区指定独立类，保留原触摸尺寸。[修正前](babylon-2026-12-03/before-odawara.png) 与 [同处复验](babylon-2026-12-03/desktop-odawara.png) 可见完整提灯交接，点击人物能打开本站故事。|
|1 · B02 中|江之岛的补充冲浪图盖掉了主地标，岛形和灯塔丢失。|只让主图透明剪影成为新折页。宽幅主图沿用手绘地标，补图留给详情。[初版](babylon-2026-12-03/before-enoshima.png) 与 [现在](babylon-2026-12-03/phone-enoshima.png) 对照，翻到第 3 张可见 [北斋海浪与船工](babylon-2026-12-03/desktop-wave-detail.png)。|
|1 · B03 中|柳濑的滑条秒位四舍五入到下一条电视内容，断言超时。|采用经过前最近一个滑条刻度，核对当前播报 ID，再检查图像和触点。未改时间轴。69 条播报逐项通过。|
|2 · B04 低|俯瞰下地名受纸面纵向压缩，手机看字吃力。|补偿地名字形的纵向缩短。[斜看](babylon-2026-12-03/phone-asakusa.png) 与 [俯瞰](babylon-2026-12-03/phone-overhead.png) 复验，暂停中换角度后点雷门能打开 [详情](babylon-2026-12-03/phone-detail.png)。|
|2 · B05 中|拷贝来的测试默认访问旧端口，部分脚本还会等候二维渲染器或写进历史目录。|副本默认预览改 51417，新证据单独输出。旧二维像素检测明确切到回退，路线检测等候 Babylon。此次运行新交互脚本和原有实播脚本，旧像素脚本只作语法检查。|
|3 · 交付复核|对照原要求复核缺漏、交互流程、设计偏离、依赖范围和实际观看效果。|无新增阻断。共用原行程时钟与图块队列，三维部分随视野释放。桌面逐点、手机及断网抽测、无 WebGL 回退通过。|

## 命令与证据

以下命令从副本执行。证据目录由 `$env:TRIP_EVIDENCE='docs/reviews/babylon-2026-12-03'` 指定。

- `python -m http.server 51417 --bind 127.0.0.1 --directory E:/3dtest/copyProjectFromX/papertravel-babylon`，仅供本机。Node fetch 对比本地 Buffer，结果为 `200 index.html 7492 MATCH`、`200 vendor/stage.js 1517077 MATCH`、`200 trip.js 15826 MATCH`、`200 trip.css 15451 MATCH`、`200 assets/plates/10.webp 61248 MATCH`。
- `git -C .. diff --stat -- papertravel` 无输出。Node 逐文件 Buffer.equals，源目录 1682 项，副本无缺失，1662 项字节相同，[20 个改动文件](babylon-2026-12-03/copy-check.json) 均在副本。新文件另计。
- `node scripts/plates.cjs` → `77 plates, 69 stories, 7156240 bytes`。来源为 [选图清单](chatgpt-redraw-2026-12-03/selection.json)。[资源复核](babylon-2026-12-03/plates.json) 显示 50 幅有透明通道，77 幅全部内嵌，外链脚本为零。47 幅透明主图用于地图立片，22 幅宽幅主图用于电视及详情，8 幅补图由详情翻页查看。
- `npm.cmd run build` → `vendor/stage.js · 1517077 bytes`。最后仅修改俯瞰地名字形后 `node scripts/pack.cjs` → `神奈川海岸.html · 18595792 bytes`，SHA-256 为 `62cbba0ee913b1b7b6e296af7eabbb7f75574940d42a906bf0fafb3b9d23c90f`。
- `node docs/reviews/babylon-2026-12-03/preview.cjs` → `canvas [ 'canvas2d', 'genbei', '162' ]`、`babylon [ 'babylon', 'genbei', '162' ]`、`odawara 55 frames`。对照均取离线入口、滑条 162/1000，动图用浏览器受控时间戳，间隔 80 ms，[六帧索引](babylon-2026-12-03/folds.webp)。
- 根目录 JS 和 scripts 下 CJS 逐个运行 `node --check`，结果 `{ checked: 33, bad: [] }`。构建依赖仅在副本 node_modules 中，已加入忽略清单。截图、对照动图和复验数据留在本报告同名证据目录，预览保留运行。

### 最终包的交互和加载检查

`npm.cmd run check`，运行中点击电视、详情关闭后恢复，暂停换角度再点立稳纸景、翻图、人物动作、跳区、经佐贺返回福冈、纸飞机、终点重播。统计为抽样到的最大值。

```text
desktop {"stories":69,"borders":16,"maxTiles":8,"maxMeshes":54,"maxPrints":6,"offline":false,"errors":[],"network":[],"replay":true}
phone {"stories":6,"borders":16,"maxTiles":6,"maxMeshes":48,"maxPrints":4,"offline":false,"errors":[],"network":[],"replay":true}
offline {"stories":7,"borders":16,"maxTiles":6,"maxMeshes":50,"maxPrints":5,"offline":true,"errors":[],"network":[],"replay":true}
fallback OK
```

### 正常时钟与资源预算

`$env:TRIP_URL='http://127.0.0.1:51417/index.html'; node scripts/check-journey.cjs`。网页桌面与断网触屏视口同时从东京出发。实播启动后只为俯瞰时的地名增加 CSS 纵向补偿，实播使用默认斜看，未重新加载本次样式。最终包另做前述交互复验。实播版本便携包的 SHA-256 见下方 FILE 日志。

```text
HTTP 480s 48 站 69 段 56603 帧 480013 ms car/ship/car/ship/car/plane/car/ship/car 回访与重播 OK
FILE 480s 48 站 69 段 69235 帧 480007 ms car/ship/car/ship/car/plane/car/ship/car 回访与重播 OK
```

|实播日志|时长|帧间隔 P95|最大间隔|超过 50 ms|细图峰值 / 并发 / 地区|空电视 / 超预算 / 脚本错误|
|---|---:|---:|---:|---:|---|---|
|[HTTP 桌面](babylon-2026-12-03/journey-http.json)|480.013 秒|18 ms|219 ms|23 次|8 / 2 / 2|0 / 0 / 0|
|[FILE 触屏视口](babylon-2026-12-03/journey-file.json)|480.007 秒|12 ms|291 ms|10 次|8 / 2 / 2|0 / 0 / 0|

两个入口都按顺序到达 16 地，48 站均观测到立稳可点状态。69 条播报在抵达前出现。核验了静冈、福冈至佐贺再返福冈、三次渡船、关门海峡纸飞机、终点重播和东京跳鹿儿岛再返湘南。文件版 HTTP 请求为 0。帧间隔来自浏览器 requestAnimationFrame，不代表显示器逐帧呈现的数据。

## 结论

独立副本重构和本机功能复核通过，待用户确认。已修正点击区遮挡、补图替代主景、俯瞰标题压缩和验证入口偏差。未发现阻断播放或操作的问题。两版最大帧间隔都出现在启动后的浅草首帧，初载有短暂停顿风险。未测物理手机和其他浏览器。保留运行依赖、原始选图、[初次启动帧](babylon-2026-12-03/probe-start-1200.png) 和审核证据，无临时下载包或待清理的测试进程。
