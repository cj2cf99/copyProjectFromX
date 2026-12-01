import type {WebGLRenderer} from 'three';

export function renderMeter(renderer:WebGLRenderer){
  const gl=renderer.getContext() as WebGL2RenderingContext;
  const timer=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const panel=document.querySelector<HTMLDetailsElement>('#quality')!;
  const readout=document.getElementById('qualityReadout')!;
  const pass={main:{calls:0,triangles:0},mirror:{calls:0,triangles:0},shadow:{calls:0,triangles:0}};
  const info=renderer.info.render;
  let pending:WebGLQuery|null=null,inQuery=false,lastPanel=0,gpuMs:number|null=null;
  let frameMs=0,lastFrame=0,lastQuery=-1000;
  function measure(which:'shadow'|'mirror',draw:()=>void){
    const c=info.calls,t=info.triangles,sc=pass.shadow.calls,st=pass.shadow.triangles;
    draw();pass[which].calls+=info.calls-c;pass[which].triangles+=info.triangles-t;
    if(which==='mirror'){pass.mirror.calls-=pass.shadow.calls-sc;pass.mirror.triangles-=pass.shadow.triangles-st;}
  }
  const shadow=renderer.shadowMap.render.bind(renderer.shadowMap);
  renderer.shadowMap.render=(...args)=>measure('shadow',()=>shadow(...args));
  function start(now:number,animated:boolean){
    if(animated&&lastFrame){const dt=now-lastFrame;if(dt>0&&dt<500)frameMs=frameMs?frameMs*.86+dt*.14:dt;}
    lastFrame=animated?now:0;
    for(const p of Object.values(pass)){p.calls=0;p.triangles=0;}
    if(!timer)return;
    if(pending){
      const bad=gl.getParameter(timer.GPU_DISJOINT_EXT),ready=gl.getQueryParameter(pending,gl.QUERY_RESULT_AVAILABLE);
      if(bad||ready){gpuMs=bad?null:gl.getQueryParameter(pending,gl.QUERY_RESULT)/1e6;gl.deleteQuery(pending);pending=null;}
    }
    if((panel.open||location.hash==='#verify')&&!pending&&now-lastQuery>650){
      pending=gl.createQuery();if(pending){gl.beginQuery(timer.TIME_ELAPSED_EXT,pending);inQuery=true;lastQuery=now;}
    }
  }
  const stats=()=>({frameMs:+frameMs.toFixed(2),fps:frameMs?+(1000/frameMs).toFixed(1):0,
    gpuMs:gpuMs===null?null:+gpuMs.toFixed(2),internal:[gl.drawingBufferWidth,gl.drawingBufferHeight],pass});
  function end(now:number,near:boolean){
    if(inQuery){gl.endQuery(timer.TIME_ELAPSED_EXT);inQuery=false;}
    pass.main.calls=info.calls-pass.shadow.calls-pass.mirror.calls;
    pass.main.triangles=info.triangles-pass.shadow.triangles-pass.mirror.triangles;
    if(!panel.open||now-lastPanel<240)return;lastPanel=now;
    const s=stats();
    readout.textContent=[
      (near?'近景精细':'全柜远景')+' · '+innerWidth+' × '+innerHeight+' 输出',
      '内部 '+s.internal.join(' × ')+' · '+s.fps+' FPS',
      '帧间隔 '+s.frameMs+' ms · GPU '+(s.gpuMs===null?'无有效读数':s.gpuMs+' ms'),
      '本帧通道　绘制调用 / 三角形',
      ...Object.entries(pass).map(([key,p])=>({main:'主画面',mirror:'水倒影',shadow:'投　影'})[key as keyof typeof pass]+'　'+p.calls+' / '+p.triangles.toLocaleString('zh-CN'))
    ].join('\n');
  }
  return {start,end,stats,measure};
}
