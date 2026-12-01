import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pixels} from './render-comparison.mjs';

const fixed=(eye,at)=>({fixed:{eye,at}});
const foodSide=fixed([3.64,-3.56,1.65],[-3.50,-4.94,3.12]);
const dance=fixed([12.18,2.48,12.86],[12,.92,8.91]);
// 相机留在同一世界坐标，展项和人物改位后，仍可逐像素复查取景。
const shots=[
  ['06-西市摊主','唐西市集',fixed([-11.18,1.84,12.13],[-13.15,1.00,8.02])],
  ['67-摊后纵看','关中食街',{...foodSide,day:false}],
  ['67-沿街反看','关中食街',fixed([-12.25,-3.40,4.95],[-4.47,-4.98,3.33])],
  ['67-从街口看','关中食街',fixed([-4.32,-2.17,12.90],[-4.67,-5.05,3.35])],
  ['68-肉夹馍','肉夹馍',fixed([-8.74,-4.29,5.47],[-8.96,-4.88,3.62])],
  ['69-凉皮','凉皮',fixed([-6.63,-4.20,5.26],[-6.90,-4.87,3.51])],
  ['70-冰峰','冰峰汽水',fixed([-4.97,-4.04,5.72],[-4.70,-4.62,3.42])],
  ['71-泡馍','羊肉泡馍',fixed([-2.52,-4.00,5.29],[-2.61,-4.86,3.47])],
  ['72-锅盔','锅盔',fixed([-.39,-3.94,5.45],[-.46,-4.89,3.62])],
  ...[0,.8,1.6,2.4].map((time,i)=>['11-舞姿'+(i+1),'唐乐舞坪',{...dance,time}]),
  ['01-钟楼','西安钟楼',{}],
  ['01-斗栱与飞檐','西安钟楼',fixed([3.30,4.25,6.87],[1.60,3.24,2.84])],
  ['13-大明宫','大明宫前庭',fixed([10.61,2.43,9.74],[8.65,1.72,5.30])],
  ['14-大雁塔','大雁塔',{}],
  ['14-砖塔券洞','大雁塔',fixed([12.33,2.08,6.23],[13.08,1.57,2.96])],
  ['25-华山','华山索道',fixed([-15.86,5.51,4.0],[-21.34,3.79,-4.94])],
  ['30-东城门','城墙电梯',fixed([25.12,4.80,13.40],[17.46,2.32,8.51])],
  ['35-洒金桥','洒金桥',{}],
  ['51-海棠汤','华清汤池',{}],
  ['52-兵马俑面部','女妃与护卫俑',fixed([-11.66,-4.25,11.92],[-12.31,-4.51,10.96])],
  ['52-兵马俑身甲','女妃与护卫俑',fixed([-10.83,-4.02,12.78],[-12.31,-5.03,10.87])],
  ['11-竖屏近景','唐乐舞坪',{detail:true,time:.8},{width:390,height:844}],
  ['67-竖屏食街','关中食街',{}, {width:390,height:844}],
];

function measureStreet({T,groups}){
  const floor=groups[1].position.y,solids=[];
  groups[1].traverse(o=>{if(o.isMesh)solids.push(o);});
  const at=(x,z)=>{
    const ray=new T.Raycaster(new T.Vector3(x,floor+1.85,z),new T.Vector3(0,-1,0),0,1.86);
    const hit=ray.intersectObjects(solids,false)[0];
    return +(hit.point.y-floor).toFixed(3);
  };
  const stalls=[
    {name:'切馍',top:at(-8.60,3.49),head:at(-9.47,2.75)},
    {name:'售饮',top:at(-4.06,3.22),head:at(-5.63,2.79)},
    {name:'翻饼',top:at(-.43,3.28),head:at(.51,3.42)},
  ];
  const portraits=new Set();groups[1].traverse(o=>{const m=o.material;if(m?.name?.endsWith('俑实拍')||m?.name==='跪射俑身甲实拍')portraits.add(m.name);});
  return {stalls,portraits:[...portraits]};
}
export async function photographTableaux({out,html,command,evaluate,hero,places,round,browser,gpu}){
  const evidence={round,browser,gpu,htmlSha256:createHash('sha256').update(await readFile(html)).digest('hex'),shots:[]};
  const current=round==='基线'?shots:[...shots,
    ['67-人灶全身','关中食街',fixed([3.35,-4.54,7.59],[.03,-5.36,3.39])],
    ['68-展签近看','肉夹馍',{detail:true}],['69-展签近看','凉皮',{detail:true}],
    ['70-展签近看','冰峰汽水',{detail:true}],['71-展签近看','羊肉泡馍',{detail:true}],
    ['72-展签近看','锅盔',{detail:true}],['52-展签近看','女妃与护卫俑',{detail:'alternate'}],
    ['52-按剑俑','女妃与护卫俑',fixed([-8.09,-4.35,12.13],[-6.90,-4.56,10.92])],
    ['52-执戟俑','女妃与护卫俑',fixed([-10.31,-4.27,10.79],[-11.01,-4.54,9.45])],
  ];
  let viewport='';
  for(const [name,place,pose,format={width:800,height:560}] of current){
    if(viewport!==JSON.stringify(format)){
      viewport=JSON.stringify(format);
      await command('Emulation.setDeviceMetricsOverride',{...format,deviceScaleFactor:1,mobile:false});
      await evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
    }
    const focus=places.findIndex(s=>s.name===place);assert.ok(focus>=0);
    const options={...hero,day:true,focus,...pose};
    const frame=await evaluate('('+pixels.toString()+')('+JSON.stringify(options)+',"image/webp")');
    const file=name+'.webp';await writeFile(path.join(out,file),Buffer.from(frame,'base64'));
    const metrics=await evaluate('window.__getDioramaMetrics()');
    evidence.shots.push({file,place,...format,eye:metrics.camera,at:metrics.target,time:options.time,day:options.day});
  }
  if(round!=='基线'){
    const poses=[];
    for(const time of [0,.8,1.6,2.4,3.2]){
      const sample=await evaluate('(()=>{window.__setDioramaState({focus:10,time:'+time+',hold:true});return window.__dioramaProbe(({scene})=>{const o=scene.getObjectByName("台心纸片舞者");return {origin:o.getWorldPosition(o.position.clone()).toArray(),uv:o.material.map.offset.toArray()}})})()');
      poses.push(sample);
    }
    assert.ok(poses.every(p=>JSON.stringify(p.origin)===JSON.stringify(poses[0].origin)));
    assert.deepEqual(poses[0].uv,poses[4].uv);
    assert.equal(new Set(poses.slice(0,4).map(x=>JSON.stringify(x.uv))).size,4);
    evidence.dancer=poses;
    await evaluate('window.__setDioramaState({focus:66,time:3.15,hold:true})');
    const dimensions=await evaluate('window.__dioramaProbe('+measureStreet.toString()+')');
    for(const pair of dimensions.stalls){
      assert.ok(pair.top>.85&&pair.top<.95,JSON.stringify(pair));
      assert.ok(pair.head>1.52&&pair.head<1.77,JSON.stringify(pair));
    }
    assert.equal(dimensions.portraits.length,4);
    evidence.measured=dimensions;
    for(const row of evidence.shots.filter(s=>['68-展签近看.webp','69-展签近看.webp'].includes(s.file))){
      const distance=Math.hypot(...row.eye.map((n,i)=>n-row.at[i]));
      assert.ok(Math.abs(distance-places.find(p=>p.name===row.place).detail.dist)<.015,'单品近看被轨道相机的最小距离截断');
    }
    for(const name of ['肉夹馍','凉皮','羊肉泡馍','锅盔','女妃与护卫俑']){
      await evaluate('window.__setDioramaState({focus:'+places.findIndex(item=>item.name===name)+',hold:true})');
      const credits=await evaluate('(()=>{const box=document.querySelector("#photoCredits");return {visible:!box.hidden,rows:[...box.querySelectorAll("[data-places]")].filter(row=>!row.hidden).map(row=>row.textContent)}})()');
      assert.ok(credits.visible&&credits.rows.length>0,name+'需在离线展签显示实拍出处');
    }
    await evaluate('document.querySelector("#alternateShot").click()');
    assert.equal(await evaluate('document.querySelector("#alternateShot").getAttribute("aria-pressed")'),'true');
    await evaluate('document.querySelector("#alternateShot").click()');
    assert.equal(await evaluate('document.querySelector("#alternateShot").getAttribute("aria-pressed")'),'false');
  }
  await writeFile(path.join(out,'机位与版本.json'),JSON.stringify(evidence,null,2)+'\n');
  console.log(round,evidence.shots.length,'张实景',evidence.htmlSha256);
}
export async function danceLoop({root,profile,command,evaluate,hero,focus}){
  await command('Emulation.setDeviceMetricsOverride',{width:560,height:420,deviceScaleFactor:1,mobile:false});
  await evaluate('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');
  for(let frame=0;frame<32;frame++){
    const options={...hero,focus,day:true,time:frame/10,...dance};
    const data=await evaluate('('+pixels.toString()+')('+JSON.stringify(options)+',"image/webp")');
    await writeFile(path.join(profile,'dance-'+String(frame).padStart(2,'0')+'.webp'),Buffer.from(data,'base64'));
  }
  const target=path.join(root,'verification','展陈整改','唐乐舞坪-实景循环.webp');
  execFileSync('python',['-c',[
    'from pathlib import Path','from PIL import Image','import sys',
    'frames=[Image.open(f).convert("RGB") for f in sorted(Path(sys.argv[1]).glob("dance-*.webp"))]',
    'assert len(frames)==32','frames[0].save(sys.argv[2],save_all=True,append_images=frames[1:],duration=100,loop=0,quality=90,method=4)'
  ].join('\n'),profile,target]);
  console.log('唐乐舞坪实景循环',32,'帧');
}
