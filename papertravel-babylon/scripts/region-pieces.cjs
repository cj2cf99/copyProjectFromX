// 普通布景逐一选址，比例按纸片阅读效果取值。坐标顺序为经度、纬度。
const fs=require('node:fs'),path=require('node:path');
const scenery={
  aichi:[['tree',137.267,34.841,.62]],gifu:[['house',136.554,35.369,.64]],shiga:[['pine',136.154,35.179,.61]],
  kyoto:[['bush',135.708,34.955,.62]],osaka:[['house',135.568,34.814,.60]],hyogo:[['ridge',134.828,34.805,.67]],
  okayama:[['tree',133.693,34.573,.63]],hiroshima:[['port',133.087,34.399,.63]],yamaguchi:[['pine',131.745,34.052,.61]],
  fukuoka:[['house',130.585,33.719,.61]],saga:[['pine',130.483,33.355,.60]],kumamoto:[['tree',130.677,32.925,.61]],kagoshima:[['ridge',130.303,31.855,.66]],
  tokyo:[
    ['tree',139.766,35.724,.64],       // 上野北侧绿地
    ['port',139.7525,35.6108,.66]      // 品川港区
  ],
  kanagawa:[
    ['house',139.678,35.571,.65],      // 川崎街区
    ['port',139.653,35.489,.62],       // 鹤见港区
    ['tree',139.526,35.409,.64],       // 户塚丘陵
    ['ridge',139.568,35.355,.68],      // 镰仓北侧山地
    ['pine',139.422,35.334,.65],       // 湘南松林
    ['bush',139.312,35.326,.68],       // 大矶丘陵
    ['house',139.201,35.299,.64],      // 小田原平原
    ['ridge',139.085,35.197,.76]       // 箱根山麓
  ],
  shizuoka:[
    ['ridge',139.008,35.135,.70],      // 丹那山地
    ['house',138.952,35.109,.63],      // 三岛市郊
    ['pine',138.839,35.112,.62]        // 沼津西侧绿地
  ]
};
(async()=>{
  const {project}=await import('../scene.js');
  for(const [region,points] of Object.entries(scenery)){
    const file=path.resolve(__dirname,'../assets/regions',region+'.json');
    const doc=JSON.parse(fs.readFileSync(file,'utf8'));
    doc.pieces=points.map(([kind,lon,lat,size],i)=>{
      const [x,y]=project(lon,lat);
      return {kind,x:+x.toFixed(4),y:+y.toFixed(4),size,id:i+1};
    });
    fs.writeFileSync(file,JSON.stringify(doc)+'\n');console.log(region+' pieces='+doc.pieces.length);
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
