// 西行沿途的轻量坐标与电视字幕，详情按县读取。
export const westernRegions={
  "aichi": {
    "name": "爱知县",
    "roman": "Aichi"
  },
  "gifu": {
    "name": "岐阜县",
    "roman": "Gifu"
  },
  "shiga": {
    "name": "滋贺县",
    "roman": "Shiga"
  },
  "kyoto": {
    "name": "京都府",
    "roman": "Kyoto"
  },
  "osaka": {
    "name": "大阪府",
    "roman": "Osaka"
  },
  "hyogo": {
    "name": "兵库县",
    "roman": "Hyogo"
  },
  "okayama": {
    "name": "冈山县",
    "roman": "Okayama"
  },
  "hiroshima": {
    "name": "广岛县",
    "roman": "Hiroshima"
  },
  "yamaguchi": {
    "name": "山口县",
    "roman": "Yamaguchi"
  },
  "fukuoka": {
    "name": "福冈县",
    "roman": "Fukuoka"
  },
  "saga": {
    "name": "佐贺县",
    "roman": "Saga"
  },
  "kumamoto": {
    "name": "熊本县",
    "roman": "Kumamoto"
  },
  "kagoshima": {
    "name": "鹿儿岛县",
    "roman": "Kagoshima"
  }
};
export const westernStops=[
  {"id":"imou","region":"aichi","town":"丰桥","name":"苇毛湿原","roman":"IMOU MARSH","category":"自然风景","ll":[137.4502,34.7499],"caption":"木栈道贴着湿地伸展开。俯下身，细草之间也有一个花园。"},
  {"id":"osu","region":"aichi","town":"名古屋","name":"大须商店街","roman":"OSU","category":"现代生活","ll":[136.9025,35.1593],"caption":"穿过拱廊，一家卖旧衣，下一家可能摆着唱片或点心。"},
  {"id":"nagoya","region":"aichi","town":"名古屋","name":"名古屋城本丸御殿","roman":"NAGOYA CASTLE","category":"人文民俗","ll":[136.8995,35.1846],"caption":"从石垣走进御殿，注意拉门上金色的底和画里的枝叶。"},
  {"id":"yanagase","region":"gifu","town":"岐阜市","name":"柳濑商店街","roman":"YANAGASE","category":"现代生活","ll":[136.7581,35.4185],"caption":"拱顶一段段退向街心，两旁小店的颜色顺着脚步换过去。"},
  {"id":"ukai","region":"gifu","town":"岐阜市","name":"长良川鹈饲","label":"长良川畔","roman":"NAGARAGAWA UKAI","category":"人文民俗","ll":[136.7735,35.4357],"caption":"天色渐暗。船头一点橙光摇晃，几条细线从手中牵到水面。"},
  {"id":"yoro","region":"gifu","town":"养老町","name":"养老瀑布","roman":"YORO FALLS","category":"自然风景","ll":[136.5345,35.2804],"caption":"沿山路向上，水声先到。转过树荫，才见整束白水落进岩谷。"},
  {"id":"hikone","region":"shiga","town":"彦根","name":"彦根城","roman":"HIKONE CASTLE","category":"人文民俗","ll":[136.2517,35.2764],"caption":"沿石阶穿过城门，白色天守从坡顶露出来。"},
  {"id":"lacollina","region":"shiga","town":"近江八幡","name":"草屋顶甜点工房","roman":"LA COLLINA","category":"现代生活","ll":[136.0925,35.1543],"caption":"屋顶长着草，屋檐下飘来点心香。田地一直延伸到店铺旁。"},
  {"id":"otsu","region":"shiga","town":"大津","name":"琵琶湖岸·渚公园","roman":"LAKE BIWA","category":"自然风景","ll":[135.8765,35.0102],"caption":"湖面向北打开，散步的人沿南岸慢慢走，水鸟停在岸边。"},
  {"id":"kiyomizu","region":"kyoto","town":"东山","name":"清水寺舞台","roman":"KIYOMIZU-DERA","category":"人文民俗","ll":[135.7851,34.9949],"caption":"木柱托住山坡上的舞台。站到侧面，才看得清柱子如何层层咬合。"},
  {"id":"nishiki","region":"kyoto","reachKm":1.05,"town":"京都市中京区","name":"锦市场","roman":"NISHIKI MARKET","category":"现代生活","ll":[135.7648,35.005],"caption":"锦市场的顶棚把光染成颜色。两边小店依次摆出渍物、鱼和豆制品。"},
  {"id":"arashiyama","region":"kyoto","town":"岚山","name":"嵯峨野竹林小径","roman":"ARASHIYAMA","category":"自然风景","ll":[135.6714,35.0171],"caption":"竹竿一排排向上，阳光落到小径上时只剩细碎的光斑。"},
  {"id":"minoh","region":"osaka","town":"箕面","name":"箕面大瀑布","roman":"MINOH FALLS","category":"自然风景","ll":[135.4724,34.8539],"caption":"山谷突然开阔，一幅白色水帘从深色岩壁上垂下来。"},
  {"id":"osakacastle","region":"osaka","town":"大阪市","name":"大阪城天守阁","roman":"OSAKA CASTLE","category":"人文民俗","ll":[135.5262,34.6873],"caption":"隔着壕沟先看石墙，再向上看金色装饰和层层绿瓦。"},
  {"id":"dotonbori","region":"osaka","town":"大阪市","name":"道顿堀","roman":"DOTONBORI","category":"现代生活","ll":[135.5011,34.6687],"caption":"桥上看霓虹在河里晃动，桥下的步道离巨幅招牌又近了一点。"},
  {"id":"maya","region":"hyogo","town":"神户","name":"摩耶山掬星台","roman":"KIKUSEIDAI","category":"自然风景","ll":[135.206,34.734],"caption":"越过栏杆看，山脚的灯连成一带，几道带灯的码头斜伸进深蓝的海湾。"},
  {"id":"harborland","region":"hyogo","town":"神户","name":"神户港砖仓库","roman":"KOBE HARBORLAND","category":"现代生活","ll":[135.1837,34.6775],"caption":"两道砖山墙并排朝着水边。沿木步道走，一扇宽仓门旁接着一排拱窗。"},
  {"id":"himeji","region":"hyogo","town":"姬路","name":"姬路城","roman":"HIMEJI CASTLE","category":"人文民俗","ll":[134.6939,34.8394],"caption":"白色大天守旁簇着小天守，连续的屋檐像层叠的羽翼。"},
  {"id":"korakuen","region":"okayama","town":"冈山市","name":"冈山后乐园","roman":"KORAKUEN","category":"自然风景","ll":[133.936,34.6679],"caption":"低丘上的小径绕了一弯。往山脚看，田埂把池边的土地分成一格一格。"},
  {"id":"kurashiki","region":"okayama","town":"仓敷","name":"仓敷美观地区","roman":"KURASHIKI","category":"人文民俗","ll":[133.7714,34.596],"caption":"柳枝垂到仓敷川边，河对岸的白壁仓房一栋接一栋。"},
  {"id":"kojima","region":"okayama","town":"儿岛","name":"儿岛牛仔裤街","label":"儿岛·味野街区","roman":"KOJIMA JEANS STREET","category":"现代生活","ll":[133.8059,34.4701],"caption":"衣绳横过窄巷。深蓝的布脚翻起一截，内侧露出一道浅色的线。"},
  {"id":"onomichi","region":"hiroshima","town":"尾道","name":"千光寺公园展望台","roman":"ONOMICHI","category":"自然风景","ll":[133.1985,34.4109],"caption":"顺着盘梯走上悬空的长台，脚下两岸的屋顶之间，留着一道窄窄的蓝水。"},
  {"id":"okonomimura","region":"hiroshima","town":"广岛市","name":"广岛御好烧村","label":"广岛·新天地","roman":"OKONOMIMURA","category":"现代生活","ll":[132.461,34.3914],"caption":"铲起一角，铁板上留下缺口。沿切面看，菜丝下面还挂着弯弯的面条。"},
  {"id":"itsukushima","region":"hiroshima","town":"宫岛","name":"严岛神社","roman":"ITSUKUSHIMA","category":"人文民俗","ll":[132.3197,34.2959],"caption":"乘船越过海峡，朱色回廊沿海湾展开。潮位改变时，脚下的景色也变。"},
  {"id":"kintai","region":"yamaguchi","town":"岩国","name":"锦带桥","roman":"KINTAIKYO","category":"人文民俗","ll":[132.1783,34.1673],"caption":"从岸边看，两头平缓，中间接连抬起三次。沿河滩走能望见桥底的木头。"},
  {"id":"akiyoshi","region":"yamaguchi","town":"美祢","name":"秋吉台","roman":"AKIYOSHIDAI","category":"自然风景","ll":[131.30587,34.23489],"caption":"白色石灰岩从草地里冒出，远处的台地起伏一直延续到天边。"},
  {"id":"karato","region":"yamaguchi","reachKm":0.62,"town":"下关","name":"唐户市场","roman":"KARATO MARKET","category":"现代生活","ll":[130.9429,33.9579],"caption":"市场的临海一侧正对关门海峡，卖鱼的声音和过往船声混在一起。"},
  {"id":"mojiko","region":"fukuoka","reachKm":0.58,"town":"北九州","name":"门司港怀旧街区","roman":"MOJIKO RETRO","category":"人文民俗","ll":[130.9632,33.9452],"caption":"跨过海峡，红砖墙就在港池旁。抬头看，浅色石边一扇扇绕着拱窗。"},
  {"id":"nakasu","region":"fukuoka","town":"福冈市","name":"中洲屋台","label":"中洲·那珂川畔","roman":"NAKASU YATAI","category":"现代生活","ll":[130.4094,33.5899],"caption":"傍晚河边的小摊亮起灯，几张凳子就围成了一间小食堂。"},
  {"id":"kora","region":"fukuoka","town":"久留米","name":"高良山展望所","roman":"KORASAN","category":"自然风景","ll":[130.5692,33.302],"caption":"从栏杆上方向西望，河道在田地间转了一个弯，街区在远山脚下摊开。"},
  {"id":"tosu","region":"saga","town":"鸟栖","name":"鸟栖站前球场","roman":"TOSU STADIUM","category":"现代生活","ll":[130.5202,33.3723],"caption":"从站台望过去，球场顶棚就在轨道另一侧。比赛日的人流从天桥涌下。"},
  {"id":"mitarai","region":"saga","town":"鸟栖","name":"御手洗瀑布","roman":"MITARAI FALLS","category":"自然风景","ll":[130.45495,33.38125],"caption":"溪水从林下跌入石潭，岩壁与树荫把瀑布围成一个小小的空间。"},
  {"id":"yoshinogari","region":"saga","town":"吉野里","name":"吉野里历史公园","roman":"YOSHINOGARI","category":"人文民俗","ll":[130.3831,33.3251],"caption":"木栅围出一圈空地。隔着壕沟望过去，草顶下有架高的木板和斜靠的梯子。"},
  {"id":"kumamotojo","region":"kumamoto","town":"熊本市","name":"熊本城","roman":"KUMAMOTO CASTLE","category":"人文民俗","ll":[130.7058,32.8062],"caption":"深色天守立在高石垣上。沿参观通道转过弯，城的轮廓重新出现。"},
  {"id":"suizenji","region":"kumamoto","town":"熊本市","name":"水前寺成趣园","roman":"SUIZENJI","category":"自然风景","ll":[130.7347,32.7903],"caption":"一座圆锥形的小山映在池面，环池步道让倒影不断换角度。"},
  {"id":"yatsushiro","region":"kumamoto","town":"八代","name":"熊本熊港八代","label":"八代外港公园","roman":"YATSUSHIRO PORT","category":"现代生活","ll":[130.5635,32.5186],"caption":"邮轮码头旁的草地成了散步公园，栏杆边一双红脸颊正对着下船的人。"},
  {"id":"izumi","region":"kagoshima","town":"出水","name":"出水麓武家屋敷群","roman":"IZUMI FUMOTO","category":"人文民俗","ll":[130.3575,32.077],"caption":"绿篱接着圆石垒的矮墙。到了门前，石墙退开一步，让出一条窄巷。"},
  {"id":"sakurajima","region":"kagoshima","town":"樱岛","name":"熔岩海滨步道","roman":"SAKURAJIMA","category":"自然风景","ll":[130.5946,31.5902],"caption":"渡船驶过锦江湾。上岸后，黑色熔岩、海面和火山在同一条步道旁出现。"},
  {"id":"tenmonkan","region":"kagoshima","reachKm":0.92,"town":"鹿儿岛市","name":"天文馆商店街","roman":"TENMONKAN","category":"现代生活","ll":[130.5552,31.5904],"caption":"车顶的菱形支架接着街上的细线。越过两道钢轨，就是商店街的入口。"},
];
