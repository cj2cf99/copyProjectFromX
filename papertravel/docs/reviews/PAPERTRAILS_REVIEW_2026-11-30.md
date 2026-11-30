# 神奈川跟车纸景 · 本地开发复核

日期为 2026-11-30 JST。对象为本地源码入口、可双击的单文件、桌面与手机大小的实际 Chromium 页面。复核结论为通过，使用者对纸艺风格和浪形的观感为「待用户确认」。

## 核对依据

已核对项目根目录 REQUIREMENTS.md 中的原话、后续变更及 docs/DESIGN.md。以最后指定的 Papertrails 地图展示、移除切到画作、打磨真实翻浪、山地遮挡透明为基线。沿用三站、三类、左向右的总体行程、近岛换船和点击暂停。对照了作者公开的参考画面、跟随镜头实现与 Papercraft 材质说明。[参考项目](https://github.com/xikhar/papertrails) · [镜头实现](https://github.com/xikhar/papertrails/blob/main/src/camera/follow.js)

目录为本地独立样章。`git rev-parse --is-inside-work-tree` 返回 `fatal: not a git repository (or any of the parent directories): .git`。使用交付文件的 SHA-256 确定基线。

| 文件 | SHA-256 |
| --- | --- |
| 神奈川海岸.html | 9D88980EAD90574108F05882CB4706999AB761CF29C33809E3B9CC26B115C5C2 |
| paper-world.js | A2CB9DA2BA4FBCF22E807DA5721C2D24833AB51A11E7D5C6572B1CA9C17D6C69 |
| assets/terrain.webp | 78BB925E70836E3B57F9806C3660AE94BB9858E0A15B62273199801DC52AA872 |
| assets/coast.webp | 1BB0203CF0E866D841D10191C63A2A0104F3FAC37BA6EC63CFF109DE06FCAA08 |
| assets/enoshima.webp | 3392BC9D04166152A3245329C25F22B42741562265C3272BAE76F1EA25926FA9 |
| assets/crest-ink.webp | 0487974253ABC75A3E03164E4A1F333CFD51399732382F7736AA780D5F537073 |

## 分轮核对

| 轮次 | 发现、影响和处理 | 验证 |
| --- | --- | --- |
| 1 | F01，主要需求偏离。早期总览在定时事件中进入完整画作，地标采用矩形图卡。按用户最新指示移除整图加载、计时、淡出、合画状态和对应入口。地标抽成透明纸片，镜头跟车，建立地面的实际坐标和县域小图。F02，地图路线一小段沿海折线落水，改回陆地。 | 观察桌面和竖屏截图，运行地面采样、地图持续显示与三站交互检查。 |
| 2 | F03，视觉缺陷。宽屏上的规则浪线盖过了北斋的大浪纹理，部分低分辨率海岸放大后有台阶。将大浪改为固定在海域中的独立波包，按原印描取浪壁轮廓、提取局部墨纹，令浪唇卷破、喷沫坠落。加入沿海与江之岛详图。F04，遮挡缺陷。近处山体可能挡住车或地标，叠画两次纸片会使透明度高于所设值。通过脚点前后关系和投影重叠区控制透明，把纸边预合成到单张纸片。 | 在实际路线取样，并分别测试同一座山在目标前方、后方、侧方。另逐帧查看现场录制的湘南浪列、房舍、车与船。 |
| 3 | 对照最后确定的范围复跑正常入口、从湘南开始的入口、断网单文件、双主题、手机导航及关闭介绍后的续播，未发现剩余功能缺陷。项目为单人静态网页，外部地理服务仅在生成素材时使用。 | 浏览器运行结果与下列基线一致。 |

## 命令与实测

- `node scripts/pack.cjs` 输出 `神奈川海岸.html · 4706915 bytes`。对 art.js、ocean.js、paper-world.js、scene.js、stops.js、trip.js、scripts/pack.cjs、scripts/check.cjs 执行 `node --check`，结果为 `Syntax OK 8/8`。
- 在有 Playwright 的 Node 环境执行 `node scripts/check.cjs desktop phone`。桌面视口 1365 × 850，手机视口 390 × 844、触控模式。单文件在断网环境运行。样章自动播放，点击三个象形地标、Esc 和返回按钮都能工作；在手记内车与海都保持原位。点开前手动暂停时，关闭介绍后仍保持暂停。
- 实测输出包含 `clearSymbolArea=0.65/0.64/0.64`，这三种立标有 64% 至 65% 的画布完全透明。两种视口均得到 `wholePaintingSwitch=0, routeOccluded=23, routeClear=78`、`cyber contrast=11.96` 和 `errors=0 requests=0`。每个视口在 101 个路线位置检查山体遮挡。另用真实 requestAnimationFrame 验证自动运行。起步、合计超过 64 秒以及到达后地图始终可见。
- 设置 `TRIP_URL` 为项目的本机 HTTP 网址，执行 `node scripts/check.cjs desktop`。客户端成功加载本地资源、三站详情和湘南入口，浏览器无脚本错误。请求列表中没有整张馆藏 JPEG。馆藏原件只作为小范围印纹提取的来源。 
- 调用 `mountainOpacity`，让同一山体轮廓依次挡住车、移到车后、移到车侧。运行输出 `mountain (blocking/behind/aside) [ 0.20999999999999996, 1, 1 ]`。阴影也跟随透明变化。
- 用 Node 对 `sprayAt` 的十秒过程抽样，输出 `spray rising/falling/landing 554 1645 859`。升起、下降和落水阶段均被采到。浏览器的海面画布也在不同原生帧之间变化。
- 用 Pillow 读取实际地形像素，将 2001 个路线插值点投回地形。驾驶段 `car samples in open sea= 0`。片濑交接处包含港口设施与海陆交界像素。公路控制点、纸房与纸树服务于观览，详细导航应查实地线路。

## 改动与完成状态

修正对象为本地样章的代码、图像、单文件和上述测试。桌面、手机截图与现场动图保存在本目录的 papertrails 子目录。早期地图或整画效果的截图保存在其他子目录以区分迭代版本。下载的制图输入单独保留用于复现，调试时创建的旧 5221 监听已关闭；现在可从本机预览端口 51378 试玩。未涉及生产花园、数据库或发布操作。

未执行实体手机与 Safari 验收。手机记录来自 Chromium 触屏视口。用户对海浪接近原作的程度和近景纸艺的效果仍待试玩确认。
