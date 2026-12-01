import assert from 'node:assert/strict';

// 只采主相机真正提交的画面。倒影相机和空闲的 requestAnimationFrame 均不计帧。
export function observedFrames({scene,camera,renderer},sampleCount=71,durationMs=0){
  return new Promise((resolve,reject)=>{
    const previous=scene.onAfterRender,times=[],calls=[],triangles=[];
    const watchdog=setTimeout(()=>{scene.onAfterRender=previous;reject(Error('采集主画面超时'));},55000);
    scene.onAfterRender=function(...args){
      previous.apply(this,args);
      if(args[2]!==camera)return;
      times.push(performance.now());calls.push(renderer.info.render.calls);triangles.push(renderer.info.render.triangles);
      if(durationMs?(times.length<14||times.at(-1)-times[12]<durationMs):times.length<13+sampleCount)return;
      clearTimeout(watchdog);scene.onAfterRender=previous;
      const t=times.slice(12),delta=t.slice(1).map((v,i)=>v-t[i]);
      const quantile=(v,p)=>+v.slice().sort((a,b)=>a-b)[Math.floor((v.length-1)*p)].toFixed(2);
      const gl=renderer.getContext();
      resolve({frames:delta.length,fps:+(1000*delta.length/(t.at(-1)-t[0])).toFixed(2),
        medianMs:quantile(delta,.5),p90Ms:quantile(delta,.9),medianCalls:quantile(calls.slice(12),.5),
        medianTriangles:quantile(triangles.slice(12),.5),internal:[gl.drawingBufferWidth,gl.drawingBufferHeight],
        ...(durationMs?{elapsedMs:+(t.at(-1)-t[0]).toFixed(2)}:{})});
    };
  });
}
export async function checkPerformance(command,evaluate,state,hero,boatIndex){
  await command('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
  const runs=[];
  for(const [name,pose] of [['全景',{view:'all'}],['跟船',{focus:boatIndex}],['拆解',{view:'explode'}]]){
    await state({...hero,...pose,time:3.15,hold:false});
    const run=await evaluate('window.__dioramaProbe(o=>('+observedFrames.toString()+')(o,213))');
    const debug=await evaluate('window.__getDioramaMetrics().performance || null');
    assert.ok(run.fps>0&&run.medianCalls>0&&run.internal.every(n=>n>0));
    runs.push({name,...run,debug});console.log(name,run);
  }
  await state({...hero,hold:true});
  return runs;
}
