import assert from 'node:assert/strict';

export function workshopProbe({T,groups},readInk=false){
  const ground=groups[0],local=name=>ground.getObjectByName(name);
  const pos=name=>local(name).position.toArray().map(v=>+v.toFixed(4));
  const actors=['唐坊织女','投壶男客','投壶女客'];
  const ink=new Map();
  if(readInk)groups[1].traverse(o=>{if(o.isMesh&&!ink.has(o.material.name)&&/陕西皮影|水袖|实拍冰峰/.test(o.material?.name)){
    const im=o.material.map.image,{data}=im.getContext('2d').getImageData(0,0,im.width,im.height);
    let mask=0,colors=new Set();for(let k=0;k<data.length;k+=64){if(data[k+3]>80){mask++;colors.add(data[k]<<16|data[k+1]<<8|data[k+2]);}}
    ink.set(o.material.name,[im.width,im.height,mask,colors.size]);
  }});
  const sprite=local(actors[0]).children.find(o=>o.isSprite);
  return {names:actors.map(n=>!!local(n)),sprite:sprite instanceof T.Sprite,
    shuttle:pos('锦机木梭'),reed:local('织筘').rotation.x,weaver:[pos('唐坊织女左手'),pos('唐坊织女右手')],
    players:[pos('投壶男客右手'),pos('投壶女客左手')],sticks:['甲方木筹','乙方木筹'].map(n=>({p:pos(n),visible:local(n).visible})),
    shadow:['官人提袖','旦角提袖'].map(n=>groups[1].getObjectByName(n).rotation.z),ink:Object.fromEntries(ink)};
}
export async function checkWorkshops(probe,state,hero){
  const at=async (time,readInk=false)=>{await state({...hero,time});return probe(workshopProbe,String(readInk));};
  const left=await at(.08,true),right=await at(1.48),beat=await at(1.85),back=await at(3.70);
  assert.deepEqual(left.names,[true,true,true]);assert.ok(left.sprite);
  assert.ok(left.shuttle[0]<-.62&&right.shuttle[0]>.60&&back.shuttle[0]<-.61);
  for(const [phase,hand] of [[left,0],[right,1],[back,0]])assert.ok(Math.hypot(...phase.weaver[hand].map((v,i)=>v-phase.shuttle[i]))<.14);
  assert.ok(Math.abs(beat.reed)> .14&&Math.abs(left.reed)<.01);
  assert.notDeepEqual(left.shadow,right.shadow);assert.equal(Object.keys(left.ink).length,5);
  for(const im of Object.values(left.ink))assert.ok(im[0]>=500&&im[1]>=750&&im[2]>200&&im[3]>300,JSON.stringify(im));
  const release=await at(3.55*.4),flying=await at(3.55*.57),landed=await at(3.55*.91),other=await at(3.55*1.57);
  assert.ok(flying.sticks[0].p[1]>1.75&&other.sticks[1].p[1]>1.75);
  assert.ok(flying.sticks[1].p[1]<1&&other.sticks[0].p[1]<1);
  assert.ok(Math.hypot(release.players[0][0]-release.sticks[0].p[0],release.players[0][1]-release.sticks[0].p[1])<.23);
  assert.ok(Math.abs(landed.sticks[0].p[0])<.045&&Math.abs(landed.sticks[0].p[2]-.26)<.01);
  return {shuttleXs:[left,right,back].map(v=>v.shuttle[0]),reed:beat.reed,alternateFlight:[flying.sticks[0],other.sticks[1]],landed:landed.sticks[0],photographs:left.ink};
}
export async function checkSequence(evaluate,places){
  const actual=await evaluate(`(()=>{
    const el=id=>document.getElementById(id),v=name=>document.querySelector('[data-view='+name+']').click();
    v('explode');document.querySelector('.atlasPin[data-spot="0"]').click();
    const firstDisabled=el('priorObject').disabled,names=[],counts=[],views=[],buttons=[];
    for(let i=0;i<document.querySelectorAll('.atlasPin').length;i++){
      names.push(el('sceneName').textContent);counts.push(el('objectCount').textContent);
      views.push(document.querySelector('[data-view][aria-pressed=true]').dataset.view);
      buttons.push(!el('backToAtlas').hidden&&!el('collectionNav').hidden);
      if(i<document.querySelectorAll('.atlasPin').length-1)el('nextObject').click();
    }
    const lastDisabled=el('nextObject').disabled,reverse=[];
    for(let i=names.length-1;i>0;i--){el('priorObject').click();reverse.push(el('sceneName').textContent);}
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));const keyNext=el('sceneName').textContent;
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));const keyBack=el('sceneName').textContent;
    el('backToAtlas').click();const returned=!el('atlasBody').hidden&&el('atlasLevels').querySelector('[aria-pressed=true]').textContent==='地面';
    v('water');el('shore').click();el('priorObject').click();const shoreEnd=el('sceneName').textContent;
    el('nextObject').click();const shoreStart=el('sceneName').textContent;
    return {names,counts,views,buttons,reverse,firstDisabled,lastDisabled,keyNext,keyBack,returned,shoreEnd,shoreStart};
  })()`);
  const names=places.map(s=>s.name);assert.deepEqual(actual.names,names);assert.deepEqual(actual.reverse,names.slice(0,-1).reverse());
  assert.deepEqual(actual.counts,places.map((_,i)=>String(i+1).padStart(2,'0')+' / '+places.length));
  places.forEach((s,i)=>{if(s.level===1)assert.equal(actual.views[i],'gallery');if(s.level===2)assert.equal(actual.views[i],'metro');});
  assert.ok(actual.firstDisabled&&actual.lastDisabled&&actual.returned&&actual.buttons.every(Boolean));
  assert.equal(actual.keyNext,names[1]);assert.equal(actual.keyBack,names[0]);assert.equal(actual.shoreEnd,'汉水木舟');assert.equal(actual.shoreStart,'绥德石狮');
  return {forward:names.length,backward:actual.reverse.length,boundaries:places.flatMap((s,i)=>i&&s.level!==places[i-1].level?[i+'→'+(i+1)]:[]),standaloneShore:9,keyboard:true};
}

export async function checkCrossLevel(evaluate,state,hero,places){
  const boundaries=places.flatMap((s,i)=>i&&s.level!==places[i-1].level?[i]:[]),moves=[];
  async function arrived(index){
    const s=places[index],expected=[s.level===0,s.level<2,true];
    const camera=await evaluate(`new Promise(resolve=>{
      const start=performance.now();function frame(){
        const m=window.__getDioramaMetrics(),ok=document.querySelector('#sceneName').textContent===${JSON.stringify(s.name)}
          &&JSON.stringify(m.visible)==='${JSON.stringify(expected)}'
          &&Math.hypot(m.target[0]-${s.point[0]},m.target[2]-${s.point[2]})<.04;
        if(ok||performance.now()-start>12000)resolve({ok,visible:m.visible});else requestAnimationFrame(frame);
      }frame();})`);
    assert.ok(camera.ok,s.name+' '+JSON.stringify(camera));return camera.visible;
  }
  for(const index of boundaries){
    await state({...hero,view:'explode',hold:false});
    await evaluate("document.querySelector('.atlasPin[data-spot=\""+(index-1)+"\"]').click()");
    await arrived(index-1);await evaluate('document.getElementById("nextObject").click()');
    const into=await arrived(index);await evaluate('document.getElementById("priorObject").click()');
    moves.push({from:index,to:index+1,into,back:await arrived(index-1)});
  }
  return moves;
}
