# 东海道地图方位与布景密度复核

2026-11-30（东京）。结论为**通过**，状态为**待用户确认**。范围包括本机网页、便携离线版、九个景点、地图分块及两种屏幕上的实际绘制。

> 方向明显不对，需要遵循正常的东西南北相对位置，别乱来。另外目前不是景点的卡片太多了。

用户最新反馈优先于早期的向右行车构图。此次沿用东京、神奈川、静冈三地、每地三个景点、沿路电视和原有翻折动作。布景数量和选址由本次设计决定。核对了全局框架偏好、统一规则、项目设计备忘录及上一版计数。[原始需求和历次变更](../../REQUIREMENTS.md) · [当前设计与约定出处](../DESIGN.md) · [上一版复核](TOKAIDO_REVIEW_2026-11-30.md)

## 交付基线

本地项目通过 SHA-256 标识。上一版便携文件为 `5DC895EE61C096A13EC9EAAC9A6DCDD91B01F31435F9E6701DDC7C722C3DB16F`。

| 本次文件 | SHA-256 |
| --- | --- |
| 神奈川海岸.html | `2125407AEAC73C4DFD547E18C04F692A8791745B399C5C512B1F56CB00463991` |
| scene.js | `D40F32A7F0BF76A83B97BFFF6B2565503C5F49734100720ED1AC99A5DB5989A9` |
| art.js | `EFF390D4B72E55EFB7C033DD28F2BA52E171B9B5D4C4813D5C586408B9D3B89B` |
| world-stream.js | `A5C02B00ADDDA1D9BAD17B12D77FC48E6414B6066CC8FEA18E9B478FCBD2FA82` |
| assets/map/overview.webp | `796DB1A6265D52A3BCC6B1F405AD53AFEE03913E0AD913C439F9A19313DD59F9` |

## 发现、影响与处理

| 编号 | 级别 | 证据与影响 | 修正及对应验证 |
| --- | --- | --- | --- |
| O01 | 主要 | 地图把制图网格的斜轴当作屏幕横轴，东京至沼津整体向右。旧总览另行裁图，车船的图形总是面朝右侧。 | 主图、总览、海岸和水域共用正北视图与等距公里刻度。用实际绘图矩阵核验车灯和船艏的指向，检查全线 62 段航向及出岛、回岸各一次。 |
| O02 | 主要 | 上一版三个地区生成 27、130、50 个装饰道具，重复房屋和树木与景点争抢画面。 | 逐一选取 2、8、3 处普通布景，使用原有的六类纸模和折页动画。只在车船周围 7 公里内、纸边已经进入视野时绘制。四种画幅逐帧最多两处，布景和最近景点至少相隔 3.13 公里。 |
| O03 | 主要 | 原制图程序在沿线矩形内只读取三个行政区，导致毗邻的山梨陆地也被裁成透明。上野原采样的原总览透明度为 0，原始高程图在该点为陆地。 | 加入埼玉、千叶、山梨的同版行政区数据并重制总览及 50 个细图。上野原与富士山东麓抽样的透明度恢复为 255，横滨港外和相模湾为 0。九站导览仍沿同一条线路。[日本国土交通省 N03 数据](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2026.html) |
| O04 | 一般 | 初次复测的入画检查沿用旧镜头选取的边缘。快速跨地区时，离线测试还可能在解码完成之前读取图块数。 | 选取折痕从屏幕外跨入屏幕内的第一帧，检查真实可见像素及禁用状态。跨地区测试按位图实际绘制等待并设定超时，再检查最终地区和驻留数量。 |

## 实测

工作目录为 `E:\3dtest\kanagawa-paper-trip`。使用本机无界面 Chrome 测试桌面及手机视口，网页从 127.0.0.1:51378 加载，便携模式禁用网络。像素检查读取真实画布，分块用例拦住地图请求并反复向前和向后拖动。

| 命令或操作 | 实际结果摘录 |
| --- | --- |
| `node scripts/region-pieces.cjs` | `tokyo pieces=2`、`kanagawa pieces=8`、`shizuoka pieces=3`。 |
| `python scripts/route-tiles.py E:/3dtest/.kanagawa-cartography` | `tiles=50 each=386x386 overview=460x348`。总览 107,984 字节，精细图块合计 373,966 字节。 |
| `node --check` 检查根目录的 JS 和 scripts 下的 CJS，随后运行 `node scripts/pack.cjs` | 语法检查退出码为 0。打包输出 `神奈川海岸.html · 2283462 bytes`。 |
| `node scripts/check-scenery.cjs` | 1365 和 390 像素视口均输出 `northUp=main/inset headingLegs=62 rasterSea/LandAlpha=0/255 insetBay/Kanagawa/Yamanashi=OK paintedCar/boatReturn=OK`。主图和小图均检验同一纬度向东、同一经度向北，以及东西一公里和南北一公里等长。 |
| `node scripts/check-folds.cjs` | `props=2/8/3 total=13 stopClearance=3.13km allOnLand=OK`。按 30 帧每秒遍历全程，四种画幅均为 `maxScenery=2`。六类布景都出现过完整的进场、弹起、伏下及离场。江之岛纸片刚入画时可辨的像素为桌面 267、手机 69。三站实点与键盘操作通过。 |
| `node scripts/check-route.cjs`，以及离线的 `node scripts/check.cjs desktop phone` | 两种视口和两种入口均为 `channels=9 maxTiles=10 maxRegions=2 maxTileRequests=2`，九站详情、暂停、关闭、回拖和县界衔接通过。网页初始请求 8 或 9 个常规图块，离线模式外部请求为零。 |
| `node scripts/check-waves.cjs` | `cadence=60s motions=OK`。江之岛浪峰在实际画面中的可见面积为桌面 9.61%、手机 8.55%，暂停、切后台及恢复均通过。 |
| `node scripts/check-stream.cjs`，含一次独立重复采样 | `adjacentTileEdges=85 worstPremultipliedMean=2.02/255`，两次均为 `delayedTiles=coarseVisible(6/6) reverseLast=Numazu createdPeak=9 closedTileBitmaps=39 distinctTiles=27/50`。实景来自同一测试。[查看三地画面](orientation/三地正北地图.webp) |

## 轮次与结果边界

第一轮核对方向、内容和原始图层，修正网格方向、车船朝向、装饰密度，以及总览的邻县陆海误判。第二轮比较主图与总览的公里比例，统一两轴尺度，并以真实边缘交点和资源到达时间修正检查方法。第三轮对照需求重跑方位、折纸、点击、海浪、慢网和离线用例，均通过。审核期间修改了实现、制图输入、测试和设计记录，源数据保存在工作区原有的制图缓存，浏览器上下文已关闭，保留一张三地实景作为证据。

两次各采 150 帧，帧间隔的中位数均为 6.1 毫秒，P95 分别为 6.3 和 12.2 毫秒。首屏曾出现单帧 212.5 毫秒，单独复测最大值为 78.9 毫秒。分块加载和释放已在本地验证，冷启动仍可能短暂停顿。手机验证使用 Chrome 手机视口，实机观感待用户确认。
