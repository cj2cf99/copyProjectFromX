# 东京至鹿儿岛路线与按需地图复核

2026-11-30（东京）。对象为本机网页和便携离线版。状态为**待用户确认**。

> 展示内容太少了点，应该控制在每个地区都有可展示内容，然后大约10s一换的程度另外地图可以缩小到现有70%的程度，现在有点过于大了把东京到鹿儿岛这一路做出来我看看。

范围包括线路和海陆转换、沿线每地三项及介绍节奏、地图比例、方位、折纸交互、移动端排版与长路线分块。用户明确了出发地、终点、约十秒一换和比例。本次选定 16 个都府县、逐地三种主题、48 个点位及具体观光支线。在关门海峡按用户旧有的跨海设定使用纸飞机。核对了原始需求、后续改动、设计备忘录和旧版复核。[需求](../../REQUIREMENTS.md) · [设计与参考资料](../DESIGN.md) · [原方位与布景复核](ORIENTATION_REVIEW_2026-11-30.md)

## 基线与方法

工作目录为 `E:\3dtest\kanagawa-paper-trip`。`git rev-parse --show-toplevel` 返回 `fatal: not a git repository (or any of the parent directories): .git`，使用 SHA-256 标识交付物。扩线前便携文件的摘要为 `2125407AEAC73C4DFD547E18C04F692A8791745B399C5C512B1F56CB00463991`。

| 文件 | 本版 SHA-256 |
| --- | --- |
| 神奈川海岸.html | `7E4476EBE252E6D99C5139692F91A73F2B4BBA5020D3DC7C222E4E5938134169` |
| corridor-route.js | `C49E27E7D00A87BCA233093BE1DDC77D3CFF312B7253F7FC83D8E68BAA5D7267` |
| trip.js | `D5370DB14056EED14B036BCFB51D3C0760C26FE20738910546165A040D94AEC9` |
| stops.js | `2035E4CC2266B0566467500B025DAA8F097A6FBA543611D14454FC912CB5B3B0` |
| assets/corridor/overview.webp | `EFB3AB8A6F4702E1FAC1314DC3616E4EBB8E0880B5A60816EFC9D41118632D56` |

以浏览器实际 DOM、画布像素、资源请求与已关闭位图为准。用连续时钟检查全部 480 秒，逐站打开 48 个详情，检查手机和桌面交互。另用系统原生动画时钟测量首屏和两次跨县跳转，拦截细图请求模拟慢网。制图端沿西行陆路约每 80 米取样，对比路线和细图陆海，另外核对福冈、佐贺交界及 7 段海空转换。

## 发现与修正

| 编号 | 级别 | 证据与影响 | 已采取的修正及验证 |
| --- | --- | --- | --- |
| K01 | 主要 | 三地版在沼津结束，按沿途距离换台，无法在更长路线上维持固定阅读时间。九州一段还会两次进入福冈。 | 以 48 个十秒时段对准 48 个地标和都府县交界。实播和快进都覆盖 16 地。核对了福冈→佐贺→福冈的电视、地标及地区选择器。 |
| K02 | 主要 | 第一版连接线在宫岛口以西和门司港以南抄过一片海域，大津的接入线也过于接近湖面。 | 按沿岸地形重接到干线，琵琶湖从南岸接入。排除船与飞机后，西行陆路的 18,173 个抽样点中，18 个落在概化海岸透明像素，最长连续 0.58 公里位于鹿儿岛港接船的码头范围。沿线分块提供按公里的真实东南西北方位。 |
| K03 | 主要 | 按全国节奏通过下关、门司港时，地标尚未完全弹起便离开了点击范围。 | 在两岸地标前后单独减速，保留中间四秒过海。实测 48 张地标均在所对应的十秒内竖起并可打开，手机同样通过。 |
| K04 | 一般 | 新图块各自计算最外缘的坡向，299 对拼接边中，最差平均差异达到 10.51/255。 | 先从邻地取样计算坡向，再裁出有效像素和边缘。最终最差差异为 2.82/255；阻塞精细图后六个相距较远的机位都有可见总览和电视标题。 |
| K05 | 一般 | 沿线个别普通布景离景点过近，长途接驳加速也压缩了灌木和松树展开的时间。 | 调整佐贺的选址，以及京都、佐贺的纸景类型。全线 26 件，最近景点净距 3.13 公里；四种画幅最多同屏两件，六种纸景都记录到入画、弹立、躺回和释放。 |
| K06 | 一般 | 终点从时间轴倒回后按钮仍标作重播；在终点按页面空格也未从头播放。 | 统一空格与播放键的动作，拖动即更新播放标签。实测抵达、回拖、终点空格重播和暂停打开详情后的恢复。 |
| K07 | 一般 | 冷启动采样记录了约 200–270 毫秒的帧间隔。一次诊断中，从显卡同步读取全国总图透明度耗时 128 毫秒。 | 制图时将透明度压成 18,433 字节，首屏跟总览并行读入。885,157 个海岸像素与旧方法逐一相同，浏览器运行时取消总图的同步像素读回。 |

## 实测命令与原样摘要

网页为本机 51378 端口。Playwright 使用已安装 Chrome。桌面交互使用 1200 × 800，手机使用 390 × 844 的触摸视口；绘制测试另覆盖不同的画面尺寸。浏览器的离线用例禁用网络。

| 命令 | 输出或观察 |
| --- | --- |
| `python scripts/corridor-route.py E:/3dtest/.kanagawa-cartography` | `route points 399 west stops 39 crossings 5 boundaries 14`。另有东部保留的往返江之岛两段。 |
| `python scripts/corridor-map.py E:/3dtest/.kanagawa-cartography` | `DEM sources 462 map tiles 176`，`overview [-168, -481, 1199, 1154] tiles 176 bytes 4228512`。 |
| `node scripts/region-pieces.cjs`、`node scripts/pack.cjs` | 东京 2、神奈川 8、静冈 3，西行各地 1。便携文件大小见下方最终记录。 |
| 网页 `node scripts/check-route.cjs` | `desktop HTTP regions=16 cadence=10s channels=48 maxTiles=6 maxRegions=2 maxTileRequests=2 startupTiles=6 details/pause/reverse/edges=OK errors=0`。手机 `maxTiles=8 maxRegions=2 maxTileRequests=2 startupTiles=5`。核对每个地区的三个分类和 48 站两种画幅的 70% 比例。 |
| 断网 `node scripts/check.cjs desktop phone`、`node scripts/check-route.cjs` | `native requestAnimationFrame=OK`。桌面和手机均记录 `cadence=10s channels=48` 及 `startupTiles=0 details/pause/reverse/edges=OK errors=0`；无 HTTP 请求。 |
| `node scripts/check-scenery.cjs` | `1365px northUp=main/inset headingLegs=460 rasterSea/LandAlpha=0/255 insetOcean/Honshu/Yamanashi=OK paintedCar/boatReturn=OK`，390 像素宽同样通过。 |
| `node scripts/check-folds.cjs` | `total=26 stopClearance=3.13km allOnLand=OK`，四种画幅均为 `maxScenery=2`，桌面和手机均有 `pausedSeek/keyboard=OK`。 |
| `node scripts/check-waves.cjs` | `medium layers rear/front at peak=62.8/99.0 main=220 staged contacts=3.04/3.62/4.30`。两端重复浪峰的活动时钟差为 60 秒，读取详情和切后台时水面冻结。 |
| `node scripts/check-stream.cjs` | `adjacentTileEdges=299 worstPremultipliedMean=2.82/255`，`delayedTiles=coarseVisible(6/6) reverseLast=Kagoshima createdPeak=6 closedTileBitmaps=25 distinctTiles=29/176`。 |
| 实际浏览器直接打开带 `?at=` 的本机 URL | 东京 `00:00`、湘南 `00:48`、京都 `03:00`、宫岛 `05:20`、鹿儿岛 `07:30`、樱岛 `07:40`，六个入口均为 HTTP 200。 |

[实际画面 · 从上到下为姬路城、严岛神社、樱岛熔岩海滨步道](kagoshima/西日本沿线.webp)

## 最终复核记录

第一轮核对全线路线、初版映射和原始需求，发现并修正 K01–K05。第二轮在桌面和手机视口检查完整交互和首屏开销，修正 K06、K07。第三轮对照需求复测正式入口、便携入口、浪形与海岸、慢网和首屏，范围内的功能复核**通过**。

独立浏览器按每次 150 帧测量。最后一次输出为 `nativeRAF median/p95/maxMs=6.1/12.0/60.7`，另一轮为 `6.1/12.1/206.5`。超过 40 毫秒的间隔出现在首次进入页面，两个采样窗口内的跨区跳转均未记录到超过 40 毫秒的间隔。这个短时本机样本不能代表实体手机的帧率。单文件为 `7402856 bytes`。

另以每 0.01 秒取样，结果为 `timeline=480s samples=48001 increasing=true inverseError=1.6e-12 regionSets=2 references=52 crossings=7`。路线开始于东经 139.802°、北纬 35.7145°，结束于东经 130.5426°、北纬 31.5836°。地图保持上北下南，图块以同一投影衔接。

沿线支线、港口外缘和新干线连接采用旅游地图所需的概化。船停靠宫岛、樱岛码头，上岸参观走法写在详情。手机结果来自触摸视口模拟，手机上的触感与字体大小仍待用户试用确认。以上画面供用户在本机确认视觉和节奏。复核直接修正了本项目的源文件、测试和本地打包文件。原始地理输入保留在工作区的制图缓存供重建，浏览器测量用临时插桩随测试会话关闭。状态为**待用户确认**。
