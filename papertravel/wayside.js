// 路过地点的车窗短叙事。at 是既有路线的地理位置，长文和地方来源随各县资料读取。
// 车窗不计入每县三处参观点。图形按当地人的动作印制。
export const wayside = [
  {id:'shinagawa', region:'tokyo', at:-0.0614266, town:'品川', name:'品川宿的脚程', art:'carry', caption:'广重画过清晨的品川。挑夫走过茶屋，街边露出一角旧时的海。'},
  {id:'odawara', region:'kanagawa', at:0.935, town:'小田原', name:'小田原的折叠提灯', art:'lantern', caption:'城下的路接上了东海道。看旅人提起竹圈，把一只扁灯笼拉成长筒。'},
  {id:'fujikawa', region:'shizuoka', at:1.9436962, town:'蒲原', ll:[138.628,35.114], name:'富士川畔晒樱虾', art:'shrimp', caption:'富士山下，长耙把一摊摊粉红的樱虾铺开。'},
  {id:'abekawa', region:'shizuoka', at:2.2555805, town:'静冈市', name:'静冈市的安倍川饼', art:'mochi', caption:'过静冈市，店家把软饼往黄豆粉里一滚，递到赶路人的手上。'},
  {id:'hamanako', region:'shizuoka', at:3.0622753, town:'滨名湖', ll:[137.595,34.701], name:'滨名湖的海苔网', art:'nori', caption:'车从湖的南边横过去。渔人拉起网角，深绿的海苔就露出水面。'},
  {id:'meijiwater', region:'aichi', at:3.7165653, town:'安城', name:'三河台地的用水', art:'irrigate', caption:'看田埂边的人提起闸板。矢作川的水沿窄渠，转进一块块农田。'},
  {id:'imasu', region:'gifu', at:4.9108284, town:'今须', name:'关原山口的接力', art:'pass', caption:'群山之间挤出一条路。旧宿场的人接过扁担，行李换人挑过下一程。'},
  {id:'omi', region:'shiga', at:5.3132299, town:'近江八幡', ll:[136.114,35.167], name:'湖东的苇帘', art:'reeds', caption:'靠湖的一侧，苇秆被收拢、排齐、扎紧，水乡的一捆芦苇成了窗前的帘。'},
  {id:'yamazaki', region:'kyoto', at:6.1318826, town:'大山崎', name:'大山崎的三川合流', art:'confluence', caption:'三道水在山脚会合。舟子握着长篙，转向汇成一条的淀川。'},
  {id:'yodofune', region:'osaka', at:6.6503685, town:'淀川', name:'淀川的载客船', art:'ferry', caption:'跨过宽河时回望水面。早年的载客船沿淀川来往，两岸的商贩向船上人招手。'},
  {id:'akashi', region:'hyogo', at:7.3358098, town:'明石', ll:[134.994,34.642], name:'明石的章鱼壶', art:'octopus', caption:'向南是明石海峡。渔人沿绳提起沉在水底的陶壶，壶口探出一截卷腕。'},
  {id:'bizen', region:'okayama', at:8.16534, town:'备前', ll:[134.162,34.741], name:'备前的无釉陶', art:'pottery', caption:'窑口递出一只红褐陶杯。杯壁的火色，是泥、柴和灰一起留下的。'},
  {id:'fukuyama', region:'hiroshima', at:9.2532024, town:'福山', ll:[133.362,34.491], name:'福山站台边的城', art:'camera', caption:'站台北面忽然露出城墙。旅人把镜头抬高，城和车站就进了同一个画框。'},
  {id:'saijo', region:'hiroshima', at:9.8564127, town:'西条', ll:[132.742,34.429], name:'西条盆地的酒藏', art:'brew', caption:'山围住一片平地。纸上的藏人捧起蒸米，白汽从红砖烟囱旁升起。'},
  {id:'tokuyama', region:'yamaguchi', at:11.0579592, town:'德山', name:'德山湾的工厂灯', art:'industry', caption:'路贴近海湾。引航船经过管廊与储罐，工作灯在水面拖出一道亮痕。'},
  {id:'asa', region:'yamaguchi', at:11.9308625, town:'厚狭', name:'厚狭的寝太郎堰', art:'weir', caption:'水从堰边转进田渠。厚狭相传，是寝太郎想出了引水开田的办法。'},
  {id:'onga', region:'fukuoka', at:12.5210942, town:'远贺川', name:'远贺川的运煤船', art:'coal', caption:'船底平平压着一堆黑煤。船工撑下长篙，把筑丰的煤顺水送走。'},
  {id:'sagawater', region:'saga', at:13.4084131, town:'佐贺平原', name:'佐贺平原的田间水道', art:'creek', caption:'田地之间留着一格格水路。农人清出沟底的泥，让水重新流过田边。'},
  {id:'takase', region:'kumamoto', at:14.0506816, town:'玉名', ll:[130.558,32.929], name:'玉名的米俵石坡', art:'rice', caption:'两个人扶住草包，让米俵顺石坡滚向菊池川，等在下方的是运米船。'},
  {id:'ashikita', region:'kumamoto', at:15.0957844, town:'芦北', ll:[130.459,32.313], name:'芦北的白帆渔船', art:'sail', caption:'铁路线钻进山地，西边才是海。海上渔人张开成排白帆，借风拖网。'},
  {id:'sendairope', region:'kagoshima', at:15.6482357, town:'川内', ll:[130.3,31.814], name:'川内的稻草大绳', art:'rope', caption:'城里人把粗绳扛上肩。两边一起压低身子，绳股绞出的纹路就绷直了。'}
];
