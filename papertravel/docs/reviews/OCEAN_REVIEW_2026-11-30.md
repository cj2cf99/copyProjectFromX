# 神奈川海岸 · 小浪与一分钟大浪复核

日期为 2026-11-30（东京时间）。状态为**待用户确认**。本地实现与交互复核通过，最终观感由用户试玩确认。

## 对象和依据

本次核对海面渲染、播放时钟、离线单文件、桌面及手机上的实际地图画面。依据是 [需求原话](../../REQUIREMENTS.md) 中本次试玩的反馈和 [样章设计](../DESIGN.md) 中的镜头、地标和暂停约定。另核对了全局统一规则、个人框架偏好及既有项目设计记录。范围为本地神奈川样章。

用户要求平时是翻腾的小浪花，每分钟从中突然冒出一个大浪，偶然形成《神奈川冲浪里》的形状。此前指定全程使用 Papertrails 式的地图视野。首次涌起的时机由本章选为正程第 40 秒，恰逢江之岛渡船段。湘南入口从第 34.816 秒进入。暂停排除在计时之外。

目录执行 `git rev-parse --is-inside-work-tree` 返回 `fatal: not a git repository (or any of the parent directories): .git`。以下用 SHA-256 定位本次变更和交付。

| 对象 | SHA-256 |
| --- | --- |
| 修改前单文件，见上次复核留档 | `9D88980EAD90574108F05882CB4706999AB761CF29C33809E3B9CC26B115C5C2` |
| 最终神奈川海岸.html | `BB65E695140F705EC8C12FC8BFAF9C94F2E2BB94A9F353F55B237D50A62D7DBA` |
| ocean.js | `E62177004D3E245A5EC7BFF579437D530E3732703DF20D28EEA390AB9D030AEC` |
| trip.js | `BB1B22CD48EF34E7F1DCC3F7619C37488A57FB62826FFFE2620A4476C9842D66` |
| 现场使用的浪冠及浪壁局部纹理 | `313B2CD79D238EE7432D79DA1A556E2B83277C983ECE6893D78252E11BA8E715` |
| 湘南海浪实录.webp | `E39E2204F974502E6A379EAE513BCC92CE02747F8B1101592B2E832B0FA3B53A` |

## 发现和处理

| 编号 | 级别 | 依据、影响与实际处理 |
| --- | --- | --- |
| W01 | 主要 | 旧版在多个海上落点以 4.8 至 6.4 秒的周期重复画高浪，普通海况也出现版画浪冠。改为地理坐标上的小风浪，只有一分钟周期中的一处水面形成大浪，登记一次海上落点并保持到散尽。验收覆盖连续三个浏览器浪峰及 225 秒逻辑采样。 |
| W02 | 主要 | 旧版浪唇的落点与收缩的全浪高度联动，下落后容易随着轮廓收回。现以当地水位计算落点，过峰后浪唇加速前落，触水后停留在水面。浪脚的白水继续前推，小浪在自身周期的 63% 处触水，余沫各自散开。用连续坐标取样核对运动方向和水位。 |
| W03 | 一般 | 实录中浪冠纹理退去后，浪壁呈空蓝弧，初版水舌在冲击前形成数条过直的长线。重新衔接局部印纹与浪壁，将水舌打碎成分批下落的泡块，着水后汇成低矮的白水。逐帧对照浪顶、触水前、触水后和只剩余沫时的地图画面。 |
| W04 | 一般 | 读手记时暂停正常，首轮浏览器核对发现关闭后同一时刻重绘的海面像素摘要改变。海面现在在时间、机位和尺寸相同时复用已绘制的帧。实测打开后推进测试时钟 70 秒、模拟后台 65 秒，恢复的第一帧均与冻结时相同，继续播放后海面才发生变化。 |

## 验证与三轮复核

1. 对照用户原话和旧版参数，检查日常小浪、一次事件的地理位置、浪唇轨迹及暂停续播。修正 W01、W02 以及验证中发现的 W04。
2. 检查渡船旁的连续实录，重点查看落浪后半段。修整浪壁墨纹过渡、破碎水舌和浪脚泡沫，修正 W03。
3. 核对最终浏览器画面、各次间隔、摄像机与地形遮挡、手记、控制栏及移动端。实际画面保持单一地图视野，未见遗留功能问题，结束本地复核。

| 实际命令或方法 | 原样结果摘要 |
| --- | --- |
| `python scripts/foam.py`，分别对 ocean.js、trip.js、scripts/check.cjs、scripts/check-waves.cjs 执行 `node --check` | 全部退出码为 0。局部纹理重新生成。 |
| `node scripts/pack.cjs` | `神奈川海岸.html · 4696349 bytes` |
| `node scripts/check-waves.cjs --geometry` | `geometry starts=40/100/160/220 active=8s lipContact=3.62s smallContact=0.63 cadence=60s motions=OK` |
| 设置 TRIP_URL 为本机湘南入口，运行 `node scripts/check-waves.cjs` | `desktop printedCrests=41.5/101.5/161.5 visibleShonan=5.04% visibleAtami=5.11% pause/scrub/resize/visibility=OK errors=0` |
| 同次手机视口 390 × 844 | `phone printedCrests=41.5/101.5/161.5 visibleShonan=5.47% visibleAtami=6.62% pause/scrub/resize/visibility=OK errors=0` |
| 最终断网单文件运行 `node scripts/check-waves.cjs` | 两种视口的三次浪冠时刻、可见面积及暂停、拖动、窗口、后台核验结果与上述本机网页一致。 |
| 在断网单文件上运行 `node scripts/check.cjs desktop phone` | 两种视口均为 `interactions=OK viewport=OK oceanMotion=OK mapContinuity=OK errors=0 requests=0`。另有 `native requestAnimationFrame=OK`。沿路线 101 次取样，`routeOccluded=23, routeClear=78`。 |
| 本机网页连续截取舞台后，以 Pillow 编码并逐帧回读 WebP | `film=201 frames @16fps from 37.25s to 49.75s 895x443`。回读为 `webp frames=201 duration=12562ms size=768x380 bytes=4066348`。 |

坐标测试检查浪唇水平前进、向下接近水面、接触后保持在水位，及余沫的衰减。浏览器每半秒采样一次，41.5 秒是第一次采到局部印纹的时刻，大浪自 40 秒开始隆起。可见面积由同帧小浪底图、大浪及前景地形像素计算，湘南和热海均能在岸外看到浪峰。手机使用 Chromium 触屏视口模拟。实录保留实际地图、交通工具、跟随镜头及当时的海面。

审核期间调整了实现、局部印纹、需求与设计记录，并重建离线入口。可反复查看的证据为 [湘南海浪实录](waves/湘南海浪实录.webp)。实录回读成功后已清理三组中间 PNG，命令输出为 `temporary PNG frames removed=603`。单文件本身可离线播放。
