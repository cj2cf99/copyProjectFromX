import assert from 'node:assert/strict';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import path from 'node:path';

// 同一编号、时刻、视口在各轮保持一致。两层 canvas 在提交 WebGL 帧的同一调用内取样。
export async function exhibitSheets(evaluate, places, out, round) {
  const directory = path.join(out, '逐项实景', String(round));
  await mkdir(directory, {recursive:true});
  const stops = [0, 16, 32, 47, 61, 74, 88];
  const times = {8:1.5, 24:2.04, 28:2.1, 34:.53, 37:3.7, 48:3.71, 85:29.6, 86:.3, 87:6.7};
  for (let page = 0; page < stops.length - 1; page++) {
    const start = stops[page], end = stops[page+1];
    await evaluate(`window.sheet = document.createElement('canvas');
      sheet.width = 1440; sheet.height = ${Math.ceil((end-start)/4)*230};
      sheet.getContext('2d').fillStyle='#15202a'; sheet.getContext('2d').fillRect(0,0,sheet.width,sheet.height);`);
    for (let i=start; i<end; i++) {
      const id=i+1, x=(i-start)%4*360, y=Math.floor((i-start)/4)*230;
      const options={focus:i, day:places[i].level!==2 && ![2,3,9,28,31,32,33,34,35,36,37,48,50].includes(id), snow:false, tags:false, time:times[id]??3.15, hold:true};
      const painted=await evaluate(`(()=>{
        window.__setDioramaState(${JSON.stringify(options)});
        const c=sheet.getContext('2d'), x=${x}, y=${y};
        c.drawImage(document.querySelector('#sky'),x,y,360,202);
        c.drawImage(document.querySelector('#world'),x,y,360,202);
        c.font='15px "Microsoft YaHei",sans-serif'; c.fillStyle='#efd9ad';
        c.fillText(${JSON.stringify(String(id).padStart(2,'0')+'　'+places[i].name)},x+9,y+222);
        return window.__getDioramaMetrics().triangles>0;
      })()`);
      assert.ok(painted, places[i].name);
    }
    const data=await evaluate("sheet.toDataURL('image/webp',.89).split(',')[1]");
    await writeFile(path.join(directory, `${String(start+1).padStart(2,'0')}-${end}.webp`),Buffer.from(data,'base64'));
  }
  await evaluate('delete window.sheet');
  if(round===5){
    const root=path.dirname(directory),examples=[15,49,69],frames=[];
    for(const epoch of [0,5])for(const id of examples){
      const page=stops.findIndex(stop=>stop>=id),first=stops[page-1],last=stops[page];
      const file=path.join(root,String(epoch),String(first+1).padStart(2,'0')+'-'+last+'.webp');
      if(!existsSync(file))continue;
      frames.push({id,epoch,name:places[id-1].name,index:id-1-first,source:(await readFile(file)).toString('base64')});
    }
    if(frames.length===6){
      const compare=async(frames)=>{
        const sheet=document.createElement('canvas');sheet.width=1080;sheet.height=472;
        const c=sheet.getContext('2d');c.fillStyle='#15252f';c.fillRect(0,0,1080,472);
        for(const [i,frame] of frames.entries()){
          const img=new Image();img.src='data:image/webp;base64,'+frame.source;await img.decode();
          const x=i%3*360,y=Math.floor(i/3)*236;
          c.drawImage(img,frame.index%4*360,Math.floor(frame.index/4)*230,360,202,x,y+34,360,202);
          c.fillStyle=frame.epoch?'#edd29f':'#c6d1d2';c.font='16px "Microsoft YaHei",sans-serif';
          c.fillText((frame.epoch?'第五轮':'原展柜')+'　'+String(frame.id).padStart(2,'0')+' '+frame.name,x+12,y+23);
        }
        return sheet.toDataURL('image/webp',.93).split(',')[1];
      };
      const bytes=await evaluate('('+compare.toString()+')('+JSON.stringify(frames)+')');
      await writeFile(path.join(root,'局部改造对照.webp'),Buffer.from(bytes,'base64'));
    }
  }
  console.log('88 个近景已按编号拍摄', directory);
}
