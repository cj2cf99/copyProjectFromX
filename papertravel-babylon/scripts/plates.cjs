// 从项目已选原稿导出网页尺寸，不改动原稿。
const fs = require('node:fs');
const sharp = require('sharp');
const {selection} = require('../docs/reviews/chatgpt-redraw-2026-12-03/selection.json');
const dir = 'assets/plates';
async function run() {
  fs.mkdirSync(dir,{recursive:true});
  const catalogue={};
  let bytes=0;
  for (const {sceneId:id,sequence:n,title,intendedUse,file} of selection) {
    const cutout=intendedUse==='透明纸景';
    const name=String(n).padStart(2,'0')+'.webp';
    const source=sharp(file);
    if(cutout)source.trim({threshold:3});
    const result=await source.resize({width:cutout?600:1120,height:cutout?460:525,fit:'inside'})
        .webp({quality:87,alphaQuality:95}).toFile(dir+'/'+name);
    (catalogue[id]??=[]).push({name,cutout,title});
    bytes+=result.size;
  }
  fs.writeFileSync('plates-index.js','// 由 scripts/plates.cjs 导出。\nexport const plates = '+JSON.stringify(catalogue,null,2)+';\n');
  console.log(selection.length+' plates, '+Object.keys(catalogue).length+' stories, '+bytes+' bytes');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
