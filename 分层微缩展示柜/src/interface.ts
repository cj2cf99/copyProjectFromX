import * as T from 'three';
import collection from './places.json';
export type View='all'|'water'|'gallery'|'metro'|'explode';
export type DetailView=false|'detail'|'alternate';
export type DetailOrigin='atlas'|'shore';
const iconPaths:Record<string,string>={
  all:'M3 10 12 5l9 5-9 5z M3 14l9 5 9-5 M3 17l9 5 9-5',
  water:'M2 13q5-1 6-6h8q2 5 6 6 M3 15h4q2-6 5-6t5 6h4 M2 19q3 2 5 0 3 2 5 0 3 2 5 0 3 2 5 0',
  gallery:'M3 8q5-1 9-5 4 4 9 5 M4 9h16 M5 10v10m14-10v10 M3 20h18 M7 10q1 5 5 5 4 0 5-5 M10 19v-2m4 2v-2',
  metro:'M6 14V6q0-3 6-3t6 3v8q0 3-3 3H9q-3 0-3-3z M7 7h10m-10 5h10 M9 15h1m4 0h1 M9 18l-3 4m9-4 3 4m-10-2h8',
  explode:'M3 6l9-4 9 4-9 4z M3 11l9 4 9-4 M3 16l9 4 9-4',
  release:'M7 4q5-2 10 0l2 7-3 6H8l-3-6z M8 17l2 3h4l2-3 M12 17v-3 M10 3h4',
  day:'M12 3v2m0 14v2M3 12h2m14 0h2M5.5 5.5 7 7m10 10 1.5 1.5m0-13L17 7M7 17l-1.5 1.5 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  night:'M18.8 15.3A8 8 0 0 1 8.6 5.1 8.2 8.2 0 1 0 18.8 15.3z',
  clear:'M4 16h15q3-.3 2-3.3-1-2-3.4-1.7A5.1 5.1 0 0 0 8 10q-3-.5-3.7 2Q1 13.4 4 16z',
  snow:'M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4m13 9-4 1 1 4m-10 0 1-4-4-1m13-9-1 4 4 1',
  home:'M4 10a8 8 0 1 1 .6 6 M4 4v6h6',tags:'M3 4h9l9 9-8 8-10-10z M7 8h.01',
};
function icon(key:string){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+iconPaths[key]+'"/></svg>';}
const titles:Record<View,string>={all:'全景',water:'水街',gallery:'旅游层',metro:'地铁层',explode:'三层拆解'};
type DetailPose={label:string,track?:string,at:[number,number,number],from:[number,number,number],dist:number};
type Spot={detail?:DetailPose,alternate?:DetailPose,name:string,level:number,point:[number,number,number],text:string,dist?:number,from?:[number,number,number],aim?:number,follow?:string,region?:string,featured?:boolean,water?:boolean};
export const spots=collection as Spot[];
export const layerTitles=['地面 · 长安灯市','地下一层 · 秦韵游廊','地下二层 · 钟楼站'];
export function initInterface(onView:(v:View)=>void,onClimate:()=>void,onRelease:()=>void,onHome:()=>void,onFocus:(i:number,origin?:DetailOrigin)=>void,onTags:()=>void,onJourney:()=>void,onDetail:(active:DetailView)=>void){
  const by=(id:string)=>document.getElementById(id)!;
  for(const [key,label] of Object.entries(titles)){const b=document.createElement('button');b.dataset.view=key;b.innerHTML=icon(key)+label;b.addEventListener('click',()=>onView(key as View));by('views').append(b);}
  const castMenu=by('castMenu'),castButton=by('castButton');
  const toggleCast=(open:boolean)=>{castMenu.hidden=!open;castButton.setAttribute('aria-expanded',String(open));};
  castButton.onclick=()=>toggleCast(castMenu.hidden);
  const principals=['玄宗与贵妃','秦腔戏台','女妃与护卫俑'].map(name=>spots.findIndex(s=>s.name===name));
  for(const i of principals){
    const b=document.createElement('button');b.textContent=spots[i].name;b.onclick=()=>{toggleCast(false);onFocus(i);};castMenu.append(b);
  }
  const trip=document.createElement('button');trip.textContent='随游客换装登城';trip.onclick=onJourney;castMenu.append(trip);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!castMenu.hidden){toggleCast(false);castButton.focus();}});
  const release=by('release');release.innerHTML=icon('release')+'放天灯';release.onclick=onRelease;
  for(const id of ['day','night','clear','snow','tags']){
    const el=by(id);el.insertAdjacentHTML('afterbegin',icon(id));
    if(id!=='tags')el.onclick=()=>{if(id==='day'||id==='night')ui.day=id==='day';else ui.snow=id==='snow';onClimate();sync();};
  }
  by('home').innerHTML=icon('home');by('home').onclick=onHome;
  const ui={day:false,snow:false,tags:false,view:'all' as View};
  const labels=by('labels'),lines=by('leaders') as unknown as SVGSVGElement,svgNS='http://www.w3.org/2000/svg';
  const colors=['#f3c88a','#8ed1ba','#9ec5e7'],code=(i:number)=>String(i+1).padStart(2,'0');
  const atlas=by('atlas'),body=by('atlasBody'),toggle=by('atlasToggle'),list=by('atlasList'),back=by('backToAtlas');
  let shelf=0,current=-1,origin:DetailOrigin|undefined;
  function atlasOpen(open:boolean){body.hidden=!open;toggle.setAttribute('aria-expanded',String(open));if(ui.view==='explode')by('tags').setAttribute('aria-pressed',String(open));}
  toggle.onclick=()=>atlasOpen(body.hidden);
  function visit(i:number,source?:DetailOrigin){
    onFocus(i,source??(ui.view==='explode'?'atlas':undefined));
  }
  back.onclick=()=>{const last=current;onView('explode');shelf=spots[last].level;entries();atlasOpen(true);
    list.querySelector<HTMLButtonElement>('[data-spot="'+last+'"]')?.focus({preventScroll:true});
    list.querySelector('[data-spot="'+last+'"]')?.scrollIntoView({block:'nearest'});};
  const shoreline=spots.map((s,i)=>s.region?i:-1).filter(i=>i>=0),boatIndex=spots.findIndex(s=>s.follow==='boat');
  by('cruise').onclick=()=>visit(boatIndex);by('shore').onclick=()=>visit(shoreline[0],'shore');
  const pins=spots.map((s,i)=>{const el=document.createElement('button');el.className='pin';el.textContent=s.name;el.hidden=true;el.onclick=()=>visit(i);labels.append(el);return el;});
  const levelLabels=layerTitles.map((s,i)=>{const el=document.createElement('button');el.className='layerTag';el.innerHTML='<b>'+['G','B1','B2'][i]+'</b><strong>'+['长安灯市','秦韵游廊','钟楼站'][i]+'</strong>';el.title=s;el.hidden=true;el.onclick=()=>onView((['all','gallery','metro'] as View[])[i]);labels.append(el);return el;});
  const numbered=spots.map((s,i)=>{
    const el=document.createElement('button');el.className='atlasPin';el.dataset.name=s.name;el.dataset.spot=String(i);el.textContent=code(i);
    el.setAttribute('aria-label',code(i)+' '+s.name);el.title=s.name;el.style.setProperty('--tint',colors[s.level]);el.hidden=true;el.onclick=()=>visit(i);labels.append(el);return el;
  });
  function entries(){
    list.replaceChildren();list.scrollTop=0;
    spots.forEach((s,i)=>{if(s.level!==shelf)return;const b=document.createElement('button'),n=document.createElement('b');b.dataset.spot=String(i);
      n.textContent=code(i);b.style.setProperty('--tint',colors[s.level]);b.append(n,document.createTextNode(s.name));b.onclick=()=>visit(i);
      const highlight=(on:boolean)=>numbered[i].classList.toggle('emphasis',on);b.onpointerenter=b.onfocus=()=>highlight(true);b.onpointerleave=b.onblur=()=>highlight(false);
      list.append(b);});
    by('atlasLevels').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===shelf)));
  }
  ['地面','旅游层','地铁层'].forEach((title,i)=>{const b=document.createElement('button');b.textContent=title;b.onclick=()=>{shelf=i;numbered.forEach(e=>e.classList.remove('emphasis'));entries();};by('atlasLevels').append(b);});entries();
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!body.hidden){atlasOpen(false);toggle.focus();}});
  const paths=[...pins,...levelLabels,...numbered].map(()=>{const path=document.createElementNS(svgNS,'path'),dot=document.createElementNS(svgNS,'circle');dot.setAttribute('r','2.4');lines.append(path,dot);return{path,dot};});
  numbered.forEach((_,i)=>{const {path,dot}=paths[pins.length+3+i];path.classList.add('atlasLine');dot.classList.add('atlasDot');dot.setAttribute('r','1.7');path.style.stroke=colors[spots[i].level];dot.style.fill=colors[spots[i].level];});
  by('tags').onclick=()=>{if(ui.view==='explode'){atlasOpen(body.hidden);return;}ui.tags=!ui.tags;sync();onTags();if(!ui.tags)by('caption').hidden=true;};
  const shotButtons=[['detail',by('detailShot')],['alternate',by('alternateShot')]] as const;
  function detailState(mode:DetailView){
    for(const [key,button] of shotButtons){
      const shot=spots[current]?.[key];button.hidden=!shot;
      button.setAttribute('aria-pressed',String(mode===key));button.textContent=mode===key?'回看全貌':shot?.label??'';
    }
  }
  for(const [key,button] of shotButtons)button.onclick=()=>{
    const mode=button.getAttribute('aria-pressed')==='true'?false:key;detailState(mode);onDetail(mode);
  };
  const photoCredits=by('photoCredits') as HTMLDetailsElement;
  const sources=Array.from(photoCredits.querySelectorAll<HTMLElement>('[data-places]'));
  by('pinClose').onclick=()=>by('caption').hidden=true;
  const prior=by('priorObject') as HTMLButtonElement,following=by('nextObject') as HTMLButtonElement;
  function move(d:number){
    if(current<0||by('caption').hidden)return;
    const j=shoreline.indexOf(current);
    const destination=origin==='shore'?shoreline[(j+d+shoreline.length)%shoreline.length]:current+d;
    if(destination>=0&&destination<spots.length)onFocus(destination,origin);
  }
  prior.onclick=()=>move(-1);following.onclick=()=>move(1);
  document.addEventListener('keydown',e=>{
    if(by('caption').hidden||e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();move(e.key==='ArrowLeft'?-1:1);
  });
  function caption(i:number,source?:DetailOrigin){
    current=i;origin=source;detailState(false);const s=spots[i],shore=source==='shore';
    by('collectionNav').hidden=false;back.hidden=source!=='atlas';
    prior.disabled=!shore&&i===0;following.disabled=!shore&&i===spots.length-1;
    by('objectCount').textContent=shore?s.region+' · '+(shoreline.indexOf(i)+1)+' / '+shoreline.length:code(i)+' / '+spots.length;
    by('layerName').textContent=layerTitles[s.level];by('sceneName').textContent=s.name;by('sceneNote').textContent=s.text;
    photoCredits.open=false;
    for(const credit of sources)credit.hidden=!credit.dataset.places!.split(' ').includes(s.name);
    photoCredits.hidden=sources.every(credit=>credit.hidden);by('caption').hidden=false;
  }
  function sync(){by('riverNav').hidden=ui.view!=='water';atlas.hidden=ui.view!=='explode';if(atlas.hidden)atlasOpen(false);document.body.classList.toggle('day',ui.day);
    for(const [k,v] of Object.entries({day:ui.day,night:!ui.day,snow:ui.snow,clear:!ui.snow,tags:ui.view==='explode'?!body.hidden:ui.tags}))by(k).setAttribute('aria-pressed',String(v));
    document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.view===ui.view)));
  }
  function close(){current=-1;origin=undefined;back.hidden=true;numbered.forEach(e=>e.classList.remove('emphasis'));toggleCast(false);by('caption').hidden=true;by('announcement').classList.remove('show');}
  let announceTimer=0;
  function announce(message:string){const el=by('announcement');el.textContent=message;el.classList.add('show');clearTimeout(announceTimer);announceTimer=window.setTimeout(()=>el.classList.remove('show'),2300);}
  const v=new T.Vector3();
  let layoutKey='';
  function layout(camera:T.Camera,levels:number[]){
    if(!ui.tags&&ui.view!=='explode'){
      if(layoutKey!=='hidden'){labels.hidden=true;lines.style.display='none';layoutKey='hidden';}
      return;
    }
    const cache=[ui.view,ui.tags,innerWidth,innerHeight,...levels.map(x=>x.toFixed(3)),...camera.matrixWorld.elements.map(x=>x.toFixed(4))].join('/');
    if(cache===layoutKey)return;layoutKey=cache;
    const w=innerWidth,h=innerHeight,small=w<670,occupied:{x:number,y:number,w:number,h:number}[]=[];
    labels.hidden=false;lines.style.display='';
    const project=(x:number,y:number,z:number)=>{v.set(x,y,z).project(camera);return{x:(v.x+1)*w/2,y:(1-v.y)*h/2,depth:v.z};};
    function place(index:number,el:HTMLElement,show:boolean,anchor:ReturnType<typeof project>,x:number,y:number,ww:number,hh:number,layer=false){
      const {path,dot}=paths[index];const toggle=(on:boolean)=>{el.hidden=!on;path.style.display=dot.style.display=on?'':'none';};
      if(!show||anchor.depth>1||anchor.depth< -1||anchor.x<0||anchor.x>w||anchor.y<0||anchor.y>h){toggle(false);return;}
      x=Math.max(6,Math.min(w-ww-6,x));y=Math.max(small?81:76,Math.min(h-(small?75:78)-hh,y));
      const offsets=[0,-hh-7,hh+7,-2*hh-13,2*hh+13];
      const good=offsets.map(off=>y+off).find(yy=>yy>=(small?67:68)&&yy+hh<h-59&&!occupied.some(o=>x<o.x+o.w+5&&x+ww+5>o.x&&yy<o.y+o.h+4&&yy+hh+4>o.y));
      if(good===undefined&&!layer){toggle(false);return;}y=good??y;toggle(true);el.style.left=x+'px';el.style.top=y+'px';
      occupied.push({x,y,w:ww,h:hh});const end=x>anchor.x?x:x+ww;
      path.setAttribute('d','M'+anchor.x.toFixed(1)+' '+anchor.y.toFixed(1)+' L'+(end+(x>anchor.x?-8:8)).toFixed(1)+' '+(y+hh/2).toFixed(1)+' H'+end.toFixed(1));
      dot.setAttribute('cx',String(anchor.x));dot.setAttribute('cy',String(anchor.y));
    }
    levelLabels.forEach((el,i)=>{const pt=project(-27.3,levels[i]-.27,14.55);
      place(pins.length+i,el,ui.view==='explode',pt,pt.x-(small?83:129),pt.y-11,small?77:102,small?23:32,true);});
    const size=small?16:20,margin=small?6:9,top=small?111:77,bottom=h-(small?85:76);
    numbered.forEach((el,i)=>{
      const s=spots[i],a=project(s.point[0],s.point[1]+levels[s.level],s.point[2]),{path,dot}=paths[pins.length+3+i];
      const show=ui.view==='explode'&&a.depth>=-1&&a.depth<=1&&a.x>=0&&a.x<=w&&a.y>=0&&a.y<=h;
      el.hidden=!show;path.style.display=dot.style.display=show?'':'none';if(!show)return;
      const tx=T.MathUtils.clamp(a.x-size/2,margin,w-size-margin),ty=T.MathUtils.clamp(a.y-size/2,top,bottom-size);
      let x=tx,y=ty,found=false;
      for(let ring=0;ring<21&&!found;ring++){
        const steps=ring?ring*8:1,r=ring*(size*.67);
        for(let j=0;j<steps;j++){const ang=j/steps*2*Math.PI+2.4*i,xx=tx+Math.cos(ang)*r,yy=ty+Math.sin(ang)*r;
          if(xx<margin||xx>w-margin-size||yy<top||yy>bottom-size)continue;
          if(!occupied.some(o=>xx<o.x+o.w+2&&xx+size+2>o.x&&yy<o.y+o.h+2&&yy+size+2>o.y)){x=xx;y=yy;found=true;break;}
        }
      }
      el.style.left=Math.round(x)+'px';el.style.top=Math.round(y)+'px';occupied.push({x,y,w:size,h:size});
      const ex=x+size/2,ey=y+size/2;path.style.display=Math.hypot(ex-a.x,ey-a.y)>size*.6?'':'none';
      path.setAttribute('d','M'+a.x.toFixed(1)+' '+a.y.toFixed(1)+' L'+ex.toFixed(1)+' '+ey.toFixed(1));dot.setAttribute('cx',a.x.toFixed(1));dot.setAttribute('cy',a.y.toFixed(1));
    });
    const first=[...principals,0,spots.findIndex(s=>s.name==='洒金桥')],order=[...first,...spots.map((_,i)=>i).filter(i=>!first.includes(i))];
    order.forEach(i=>{const el=pins[i],s=spots[i],pt=project(s.point[0],s.point[1]+levels[s.level],s.point[2]);
      const allow=ui.view==='gallery'?s.level===1:ui.view==='metro'?s.level===2:ui.view==='water'?s.water||!!s.follow||!!s.region||s.name==='城墙电梯':s.level===0||s.name==='秦腔戏台'||s.name==='钟楼站';
      const ww=small?Math.max(42,s.name.length*10+13):Math.max(56,s.name.length*13+19);
      place(i,el,ui.tags&&ui.view!=='explode'&&allow&&(s.featured||ui.view==='water'),pt,pt.x+(i%2===0?14:-ww-14),pt.y-(i%2===0?26:17),ww,small?22:27);
    });
  }
  sync();return {ui,sync,layout,caption,close,announce,detailState};
}
