# 展柜纸偶的原画

秦腔双人纸偶和城门双人纸偶均由内置 imagegen 生成。原图保留透明通道，项目将其转码为 WebP。构建时两张素材随程序嵌入 HTML，运行时分裁为四个独立的始终朝向镜头的纸偶。表演中的手势由局部纹理变形驱动，铜钱的抛物线单独以城门和桥面为端点计算。

| 素材 | 工程位置 |
| --- | --- |
| 花脸与旦角 | [qinqiang.webp](../src/art/qinqiang.webp) |
| 唐玄宗与杨玉环 | [court.webp](../src/art/court.webp) |

## 秦腔原画的生成输入

```text
Use case: illustration-story. Asset type: a single production transparent character sprite sheet for a tiny Chinese museum paper theatre, two side-by-side equal characters, full body. Precisely two individual, fully isolated, intricate, colored cut-paper Qin opera (Shaanxi Qinqiang) performers. Left half contains only one bearded painted-face male jing actor in red, charcoal and gilt lamellar opera costume, traditional embroidered shoulder guards, white and black face patterns and crimson nose, dark long theatrical beard, feather headdress with pompoms, small triangular embroidered stage banners behind his shoulders, gesturing outward with a bent paper arm. Right half contains only one beautiful female dan actress in rich jade and teal silk, contrasting coral and rose embroidery with peony and cloud motifs, period opera hair and pearl-and-flower head ornaments, one ivory long water sleeve curling outward. Front facing with a very slight expressive three-quarter pose, feet on one shared invisible baseline. Style of finest Chinese hand-painted museum papercraft figures: delicate ink outlines, layered colored cotton rag paper, subtle fiber and tiny burnished gold, precise handmade cut edges, juicy warm colors catching stage light, highly legible face and full silhouettes at small scale. Cell centers at x=25% and 75%, each visually centered and almost full image height, with generous transparent gutter between and a little transparent padding around each whole figure. All costume extremities and feathers must stay inside each half and be fully in frame. Genuine transparent alpha background, no floor, no cast shadow, no text, no captions, no decorative frame, no grids, no bases, no support sticks. Wide landscape sheet, suitable for splitting at the exact horizontal midpoint.
```

## 帝妃原画的生成输入

```text
Use case: illustration-story. A single production transparent sprite atlas, two isolated full body papercraft historical figures for the same miniature museum theater in a Tang lantern market. In the LEFT half alone, emperor Tang Xuanzong in warm ochre golden yellow round-collar silk robe with small finely brocaded Tang motifs, narrow belt, black Tang futou headwear with modest soft tails, fine mustache and short pointed beard. He stretches his right arm toward the LEFT edge of the image in a clearly readable graceful tossing gesture, fingers opened and palm tipped downward, other hand holds sleeve. No coins in this character art. In the RIGHT half alone, consort Yang Yuhuan in a pomegranate-red high-waisted Tang dynasty silk skirt, pale jade and pink shawl, golden flowers and hairpins in a high upswept black coiffure, full cheeks, holding a small round silk fan and looking slightly toward the emperor. Calm, joyful, stately, no modern clothing. Both mainly face viewer, made of finely cut layered hand-painted paper with tiny printmaking ink lines, matte pigments, tasteful gold-leaf and ivory paper edges, soft fold shadows only within subjects. Each is a complete cutout with head, shoes, and raised hand inside its own half, equal visual height, feet approximately on the same baseline. Clear space around the figures, notably a totally empty vertical dividing gutter. Use transparent alpha background, no ground, no cast shadow, no text, no frame or bases. Wide landscape sprite sheet. Fine detail and faces should read when scaled down for a 3D miniature.
```


## 陶俑面部投影

早期版本使用内置 ImageGen 生成的两张正面陶质面部材质。当前女妃继续使用唐风画稿，三位秦式护卫采用下文的兵马俑实拍。旧稿保留作历史对照。[秦式护卫](../src/art/qin-clay.webp)　[唐风女妃](../src/art/tang-clay.webp)

### 秦式护卫材质的生成输入

```text
Use case: historical-scene. Asset type: front projection texture for a real-time 3D ceramic head in an offline miniature museum, square image. Photogrammetry-style close orthographic FRONT portrait, absolutely straight-on, of the sculpted head ONLY of a realistic excavated Qin dynasty terracotta infantryman from Xi’an, an imagined individual faithful to Qin terracotta sculpture. Symmetrical framing except for the authentic tightly braided topknot slightly to viewer's left high on the head. Show whole face and both ears and the hairline, include chin. Head is very large, facing the lens directly. Thin gently upswept carved moustache, long clearly sculpted eyelids, sculpted irises the same gray-brown unpainted clay as the face, natural straight broad nose and dignified serious mouth. Wavy marks of combed hair, weathered fine mineral grains, subtle tool marks, traces of dry earth. Cool muted buff ash-gray fired clay, tiny ochre variation, sculpted brow ridges and elegant human bone structure. Authentic artifact material, museum catalogue macro photo, very even frontal soft illumination fit for albedo, no bright highlights. Solid plain medium neutral gray background. Image landmarks in the square: eye line about 48 percent down, nose bottom 64 percent, lips 73 percent, chin 88 percent, each eye center about 37 and 63 percent across; face outline near 24 and 76 percent across at eye level. No shoulder armor or clothing in image, no bust base, no text or diagram or labels, no illustration, no living skin or painted colored eyes. High-resolution material photograph.
```

### 女妃俑材质的生成输入

```text
Use case: historical-scene. Asset: front-projection material texture of a modeled Tang-style court lady ceramic figurine HEAD ONLY for an interactive Chinese museum diorama, exactly square. A dignified adult court consort figurine of Xi'an-inspired Tang earthenware art. Completely straight head-on orthographic museum catalog photograph, looking forward symmetrically, neck barely visible. A softly oval, full Tang face, supple cheeks, small composed mouth with subtle faded red slip on the lips, finely sculpted long serene eyelids lowered in repose, gently arching thin brows, calm expression. High piled combed black-brown clay cloud coiffure, slim gilt simple hairpins. Clearly fired clay, warm ivory ochre slip, tiny worn red traces and mineral grains, not living human skin. Micro carving visible, rich genuine ceramic quality. Uniform medium gray background. Tight frame matching projection: eyes centered 37 and 63 percent of width, eye line 48 percent down, nose base 63 percent down, lips 73 percent, chin 88 percent. Full ears and whole outline of the face visible, chin near center bottom. Optional top part of the tall coiffure may crop against top edge. Extremely even soft front studio light for a diffuse texture map, gentle form shading, no highlight streaks, no shadows from extraneous decorations. No body, no shoulders or hands, no bath or scenery, no labels, no text, no frame. Historical artistic figurine with individual character.
```


## 五朝人物与元宵灯会

场景使用三张新制的透明 WebP 图集，均随 HTML 内嵌。图集经过透明边界检查，裁出的每个纸样按统一脚线对齐。

| 工程素材 | 切片与用途 |
| --- | --- |
| [五朝女装](../src/art/ladies.webp) | 五格。由左至右为秦、汉、唐、宋、明，分别强化交领镶缘、绕襟、披帛与簪花、褙子和明式织绣。 |
| [五朝男装](../src/art/gentlemen.webp) | 五格。冠帽、领形、袍色、腰带与手中物件各自独立。 |
| [龙首和狮面](../src/art/festival.webp) | 两格。左格为向右的侧面龙首，右格为正面醒狮。两格使用刺绣、纸扎和金线的色调，制成立体头部的表面装饰。 |

两张人物原画分别生成，成品图集每格 248 × 464。龙狮纹样每格 512 × 512。龙身、脊鳍、须角、狮被、脚、绣球、丝带、花灯和烟花均由场景几何或着色器绘制。衣局四件衣服使用独立衣样，挂在实体木衣架上。

### 五款女装原画输入

```text
Use case historical-scene, production sprite atlas for a refined Chinese papercraft miniature. WIDE panoramic canvas, five adult Chinese WOMEN, ONE SINGLE HORIZONTAL ROW, five equal vertical slots of 20% width. Each standing full body INCLUDING ALL SHOES and hair accessories. Exactly one at each cell center 10%,30%,50%,70%,90% of overall width, equal height, head near 12%, soles at 89%. Empty gutters between all five; sleeves entirely inside each person's cell. Straight frontal orthographic standing pose with floor contact, all facing viewer; subtly different hands before chest or waists. Style exquisite sophisticated hand-painted Chinese cut-paper theater toys, visible layered matte paper, fine brown outlines and pale thin cut-paper edge, graceful approximately six-head human proportions, small beautifully painted faces, finely patterned silks, real historical clothing silhouette. COLORFUL ornate WOMEN's clothing. Precisely LEFT TO RIGHT chronological order: 1 Qin court lady simplified pre-imperial-looking solemn BLACK charcoal curved overlapping long robe with deep CRIMSON bound angled lapels, wide wrapped waist, long restrained hanging sleeves, lacquered coiled high dark hair. 2 Han elegant lady in deep cinnabar and ochre curved-hem wrap shenyi with diagonal bands winding around waist to hem, gold cloud embroidery, graceful side coiffure and delicate gilded buyao; hands close, long layered sleeves. 3 High Tang lady, exceptionally lush vermilion PEONY skirt tied at upper chest, short soft yellow jacket, turquoise pibo silk scarf draping over forearms, ornate high cloud bun with gilt flowers and hairpins, tiny red forehead huadian, full cheeks. 4 Song lady in slender jade teal straight OPEN-FRONT long beizi with narrow parallel decorated panels over pale pleated skirt, thin pretty head combs and gold hairpin, standing demurely with folded fan. 5 Ming lady in pomegranate and indigo embroidered high collar jacket with central fastenings over dark blue richly woven mamian pleated skirt with distinct broad flat front panel and gold floral border, complex dignified hair bun, golden hair ornaments. Respect different eras: garb distinctly individualized (no identical costumes recolored). All FIVE isolated on genuinely TRANSPARENT background, including empty space between figures. No ground, scenery, frames, labels, lettering, captions, shadows, dates or weapons. Entire figures within frame. Image is one cut-out sprite sheet for software, not a fashion poster.
```

### 五款男装原画输入

```text
Transparent isolated asset sheet, landscape 3:1 aspect. Exactly FIVE separate full length Chinese male miniature papercraft characters, ordered left to right at centers of five equal-width cells; all standing vertically facing viewer, shoes visible, thin outlines, deep jewel colors, subtly textured layered guache paper, fine stylized adult proportions six heads tall, same scale. Left to right: Qin court attendant black cross-collar robe dark rusty hems rightward fastening with square head cloth; Han official in burgundy long wrapped shenyi, bound high crown and dark belt; Tang poet in jade teal yuanling round collar robe with black futou and boots hands holding a scroll; Song scholar in muted lapis flowing straight scholar robe modest black winged headdress, small partially open fan; Ming official in warm vermilion round collar wide sleeved robe with large embroidered bird rank square and wushamao, dark belt. Cohesive individually recognizable silhouettes, delicate hand-painted faces, distinct poses, paper folds and costume material in the style of an illustrated museum diorama. No text or captions, no sheet background, no shadows, no extra loose objects, no grid lines. Leave padding between all figures and margin around their heads and feet, no overlapping sleeves.
```



## 陕西皮影与冰峰实物照片

华州皮影展间使用林柳新纪念偶戏博物馆收藏的两身十九世纪陕西皮影。Hiart 提供照片并以 CC0 公开。原图记录的产地为陕西。两张照片经过背景分离、透光皮色调整和袖片裁切，形成四格[影人图集](../src/art/shadow-players.webp)。提杆和袖片的活动轴由展柜建模。[官人原图](https://commons.wikimedia.org/wiki/File:%27Man_(official)%27,_19th_century,_shadow_puppet_from_Shaanxi_Province,_Lin_Liu-Hsin_Museum.JPG)　[旦角原图](https://commons.wikimedia.org/wiki/File:%27Young_Lady%27,_19th_century,_shadow_puppet_from_Shaanxi_Province,_Lin_Liu-Hsin_Museum.JPG)　[CC0](https://creativecommons.org/publicdomain/zero/1.0/)

MNXANL 于 2023 年在陕西华阴拍摄冰峰玻璃瓶，以 CC BY-SA 4.0 公开。工程保留实拍雪峰、红色印字、下方白标，以及透过瓶腹可见的橙色液体与玻璃纹理。瓶口去除背景，侧面与背面取同一瓶上无字处的颜色，按曲面展开并编码为[瓶标贴图](../src/art/bingfeng-label.webp)。该衍生贴图采用 CC BY-SA 4.0，实物原照与许可亦列在离线页面对应展签内。[华阴冰峰瓶原图](https://commons.wikimedia.org/wiki/File:202309_Ice_Peak_Glass_Bottle_in_Huayin.jpg)　[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

[工坊纸偶图集](../src/art/workshop-cast.webp)取自本工程原有的五朝服饰画稿。织女用坐姿裁片，投壶两人用汉式男女袍服，各自的袖纹来自同一件衣服。三张实物照片按 `official.jpg`、`lady.jpg`、`soda.jpg` 存入同一目录后，可用 `python scripts/prepare-exhibit-art.py 照片目录` 重新制图。

## 关中食街与兵马俑的实拍贴图

| 展物 | 摄影与处理 | 原照与许可 |
| --- | --- | --- |
| 肉夹馍 | P. Xie 摄。裁取白吉馍饼壳。 | [照片](https://commons.wikimedia.org/wiki/File:Roujiamo-cn.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| 肉夹馍 | Steetsweet 摄。切口的纤维取自古城樊氏腊汁肉夹馍。 | [原照](https://commons.wikimedia.org/wiki/File:古城樊氏腊汁肉夹馍1.JPG) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| 凉皮 | Liuxingy 摄于西安。校正盘面透视，采样面带和红油。 | [照片](https://commons.wikimedia.org/wiki/File:%E8%A5%BF%E5%AE%89%E7%BE%8E%E9%A3%9F%E5%87%89%E7%9A%AE.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| 羊肉泡馍 | Jucember 摄。选取汤面、羊肉和馍粒。 | [照片](https://commons.wikimedia.org/wiki/File:Yang_Rou_Pao_Mo.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| 锅盔 | Feikulou 摄于陕西年集。裁取整饼与切块表面。 | [照片](https://commons.wikimedia.org/wiki/File:Guokui_bread.png) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| 女妃与护卫俑 | J. Arpon 摄。弓手面部经色调和平面投影校正，同张照片的领口、披膊和整片胸甲分别配准到相应曲面，三人的胸甲共用这件弓手俑的照片。 | [照片](https://commons.wikimedia.org/wiki/File:Terracota_warrior_close-up.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| 女妃与护卫俑 | Bianchi David 摄。第二张俑面经裁切配准。 | [照片](https://commons.wikimedia.org/wiki/File:TERRACOTTA_WARRIOR.jpg) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| 女妃与护卫俑 | Selahsings 摄。将军俑面部经裁切配准。 | [照片](https://commons.wikimedia.org/wiki/File:Terrracotta_Warriors_-_Armored_General.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| 女妃与护卫俑 | Jon Michael 摄。跪射俑的甲片和系带裁作身甲纹理。 | [照片](https://commons.wikimedia.org/wiki/File:TerraCottaWarrior_detail.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |

每张衍生贴图沿用对应照片的许可。食物图集中各区分别保留上述署名和许可，离线成品的对应展签可展开「实物照片来源」。端面使用俯视校正，饼馅按侧面展开，甲片的纹理跨小片连续取样。唐乐舞坪的三十二格舞者为本项目用曲线逐帧绘制的纸样。

脚本 `scripts/prepare-food-photos.py` 读取 `bun.jpg`、`fan.jpg`、`liangpi.jpg`、`soup.jpg`、`shaanxi-guokui.png`。脚本 `scripts/prepare-warrior-photos.py` 依表中兵马俑顺序读取 `head.jpg`、`guard.jpg`、`general.jpg`、`archer.jpg`。参数均为原照目录，裁框按原图比例计算，输出写入 `src/art`。构建直接读取仓库中的成品贴图。

