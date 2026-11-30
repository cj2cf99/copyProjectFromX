# 东京至鹿儿岛 · 连续地图设计与素材

## 本地使用

默认从东京浅草出发，抵达鹿儿岛中央站。地图下方可以直接选择任一都府县。右下角电视随行程逐字讲述一处地点，点电视或已经立起的纸景会打开详情并暂停。关闭时恢复此前的播放状态。行程支持拖动、暂停和终点重播。

网页入口为 `index.html`。在项目目录运行 `python -m http.server 51378 --bind 127.0.0.1`。地区与地点均可通过 `?at=` 直达，例如 `?at=kyoto`、`?at=itsukushima`、`?at=sakurajima`。神奈川保留 `?at=shonan` 的观浪入口。可双击根目录的「神奈川海岸.html」离线使用。改动源码后在能解析 esbuild 的 Node 环境运行 `node scripts/pack.cjs` 重建该文件。

## 路线、驻留和介绍

全程经过 16 个都府县，各有三处，涵盖人文民俗、自然风景及现代生活。原有九处沿用，新增 39 处有各自的坐标、纸模、中文简介及官方出处。48 个地点每个占 10 秒活动播放时间，合计 480 秒。脚本将每个时段的中点对准实际景点或其交通入口，地点附近减速，远距离接驳加快。车速按观览节奏编排。电视在接驳途中也始终提供当前时段的介绍，暂停、读详情和切后台均暂停计时。到终点停在鹿儿岛中央站，电视保留最后一站天文馆商店街。

路线从东京、神奈川、静冈向西进入爱知、岐阜、滋贺、京都、大阪、兵库、冈山、广岛、山口，再通过福冈、佐贺和熊本抵达鹿儿岛。先介绍福冈的门司港与中洲屋台，走完佐贺的三处，再回到久留米介绍高良山展望所。县界与换台锚点相连，重访福冈时导览也跟着返回。江之岛、宫岛和樱岛的往返用渡船表示。按用户的跨海设定，下关至门司港有一段四秒的纸飞机演出，现实中该处的新干线穿越隧道。宫岛和樱岛的纸船停在相应码头，详情中写出上岸后的步行行程。

铁路骨架来自国土交通省 N02 的东海道、山阳、九州新干线区间数据，连接轨道节点后简化折线。三地初版路段延续，西侧景点通过选定的观光支线连接干线，游线用于展示。地标纸片使用景点本身的坐标；车辆在可接近的入口或码头经过。[日本国土交通省 N02 铁路线资料](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2025.html)

## 画面和纸片

主图与右上总览均固定北向上，保留连续的海岸、湖岸与山地起伏。汽车、船或飞机按所走的线段朝向实际东南西北。摄像机平滑前视，车船通常在画面宽度的 50%、高度的 46% 左右。主图的每公里像素取上版的 70%，同宽屏幕可多看到约 43% 的距离。同比缩放地标和交通工具，独立保持按钮、电视文字和手机点击区域的可读尺寸。右上总览标出东京、鹿儿岛和当前位置。[Papertrails 原项目](https://github.com/xikhar/papertrails)

48 个地点都有象形纸片，地图、电视和详情插图共用地标的绘制函数。纸片从画面边缘小且平躺地出现，靠近时从固定折痕弹起，离开后再躺下。车船被纸山遮住时，前方山体和投影连续淡出，最低不透明度为 21%。树、房屋、港区建筑、山脊和灌木也有入画、起立、伏下、移出视野的过程。全线选定 26 件普通布景，其中旧三地 13 件，其余各地一件。普通布景与车船相距 7 公里以上即隐去，以免同景点争占视线。非景点纸模没有点击入口。

相模湾平时为持续翻卷的小浪。只在湘南一带，两道中浪从前后方向依次起势，再与一处大浪组成《神奈川冲浪里》的浪形。全程从东京正常播放时，主浪在约 53 秒起势、55 秒达到浪峰，正好赶上江之岛。演出的活动时钟周期为 60 秒，普通海域一直显示当地小浪。打开详情、暂停或切到后台均冻结海况。拖动改变路线位置，选择地区直达则按该段的行程重置海况时钟。海面的翻卷、落水和消散由画布逐帧绘制。[大都会艺术博物馆馆藏原件](https://www.metmuseum.org/art/collection/search/45434)

## 地形与渐进加载

地形采用日本国土地理院高程资料，关东的细岸线保留国土交通省 2026 年 N03，西行段采用地球地图日本的行政海岸轮廓与 Natural Earth 湖面。不同的原始制图精度决定放大后的海岸细节。江之岛沿用约 14 米采样距的局部图。底图与车辆、路线及地标使用同一坐标变换。[地理院 DEM](https://maps.gsi.go.jp/development/demtile.html) · [地球地图日本](https://www.gsi.go.jp/kankyochiri/gm_jpn.html) · [GeoJSON 转换来源](https://github.com/dataofjapan/land) · [国土交通省 N03](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N03-2026.html) · [Natural Earth 湖泊](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-lakes/)

公共低清总览为 959 × 923 像素，常驻作底。制图时另外把海陆透明度压成约 18 KB 的连续值表。两份资源并行读取，海浪从内存查表，首屏无需从显卡读回总图。沿线有 176 块 32 × 32 公里的细图，每块有 384 × 384 个有效像素和四边各一像素的相邻取样。生成时先从边界以外取得高程再计算坡向。浏览器先取可视地形，再预取画面四周约 4 公里。常规图块最多驻留 12 块，江之岛近景可多 1 块，同时读取最多 2 个图块。拖动跨县时，取消过期请求并关闭旧位图。右上总览和主路几何复用绘制缓存。

标题、短句和地理索引常驻，重的地区详情及布景按独立 JSON 读取。进入县界前约 3 秒预取下一地区，离开后约 3 秒释放上一地区，跨县同时保留至多两个。纹样首次进入当地视野才读取。浏览器版适合观察真实分块网络加载，便携离线版把压缩素材存进单个 HTML，整份文件读入后仍按需解码。

## 资源与实现

- `stops.js`、`western-stops.js` 编排内容和时序，`corridor-route.js` 保存轨迹与水陆转换点，`assets/regions/` 保存各地详情、官方出处和布景。
- `scene.js` 负责地形、方位和车辆，`ocean.js` 生成动态风浪，`art.js` 绘制象形地标和交通工具；`paper-world.js` 处理折纸与遮挡。纸页弹簧沿用 Shikhar 的 `FlapSpring`，许可证在 `vendor/papercraft-LICENSE.txt`。[Papercraft 源码](https://github.com/xikhar/papercraft/tree/30e9aaff8aa244e2237f3ea8921952dcd2e8cda8)
- `scripts/corridor-route.py` 从 N02 和地点锚点生成路网，`scripts/corridor-map.py` 拼合沿线高程、海岸与湖面；两者的首个参数为制图输入缓存目录。`scripts/region-pieces.cjs` 写入精选布景，`world-stream.js` 管理位图和县域资料。
- 早期神奈川样章的制图输入在 `scripts/terrain.py`、`scripts/route-tiles.py` 和 `assets/map/`；`scripts/foam.py` 从公版馆藏截取浪冠与浪壁的印纹。馆藏原件为大都会艺术博物馆公开的 JP1847，3859 × 2594。初版 ImageGen 概念稿在 `assets/kanagawa-sea.webp`。[馆藏数字原件](https://images.metmuseum.org/CRDImages/as/original/DP130155.jpg)

## 项目约定与查阅记录

查阅了 `C:\Users\Public\UNIFIED_RULES.md`、`G:\selftool\resourceforlater\docs\FRAMEWORK_PREFERENCES.md`、本项目的 `REQUIREMENTS.md` 和本设计记录，以及上一版方位复核。沿用本地静态入口、主站外壳、双主题及手机导航，并按框架约定控制首屏体积，支持详情按需读取。项目创建时没有其他项目开发设计备忘录。主站参考记录位于 `G:\cloudflare\myapp\docs\design\README.md`、`shared-navigation.md` 和 `development.md`。[原始需求与后续变更](../REQUIREMENTS.md) · [上一版方位复核](reviews/ORIENTATION_REVIEW_2026-11-30.md)

## 初版概念稿的生成提示词

下文保存概念稿的完整英文输入。

> Create a single widescreen 2.6:1 panoramic scenic background, landscape, for a sophisticated Japanese papercraft interactive travel diorama. Cinematic straight-on view from a slightly elevated angle of an exquisite real hand-cut, layered paper sculpture inspired very closely by Katsushika Hokusai's public domain The Great Wave off Kanagawa. An imposing, gracefully curving Prussian blue and indigo wave rises slightly right of center at x=54%, breaking to the right with instantly recognizable many-fingered claw-like white sea foam. Its belly is a sweeping, clean curling negative space, with numerous dark blue thin engraved curved striations and elegant individual cut-paper droplets. Behind it, a very small snow-tipped triangular Mount Fuji near the right third seen through the crest opening, muted distant hills almost to the horizon. Several overlapping sculptural sheets create smaller sea swells in navy, dusty teal, muted indigo, pale aqua and warm ivory. Full width of the bottom third is richly detailed paper water. Top left quarter deliberately quiet pale straw washi sky and open space; sky occupies the top third, traditional low haze, warm ivory sky, light cream peach late-afternoon wash. Editorial museum craft photography, soft raking key light from upper left with beautiful delicately layered physical shadows, matte fibrous tooth of washi stock, subtle kraft cut edges, sharp detailed cutouts, premium toy theatre. Entire page is the landscape edge-to-edge, no external frame or stage border. NO road, no text, no letters, no labels, no writing, no cartouche, no interface, no human figures, no vehicles, no boats, no architecture. Source material for a real local website; a separate foreground road and moving car will be layered later. Rich restrained ink colors, authentic Japanese woodcut composition and physical paper relief, not a flat vector graphic.
