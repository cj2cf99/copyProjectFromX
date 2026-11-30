/// <reference types="vite/client" />
import * as T from 'three';
import stageUrl from './art/qinqiang.webp?inline';
import royalUrl from './art/court.webp?inline';
import womenUrl from './art/ladies.webp?inline';
import menUrl from './art/gentlemen.webp?inline';
import masksUrl from './art/festival.webp?inline';

export const dynasties=['秦','汉','唐','宋','明'] as const;
const wardrobe=new Map<string,T.SpriteMaterial>();
export const festivalMasks:T.MeshBasicMaterial[]=[];
export function costume(role:string,index:number){
  if(role!=='lady'&&role!=='merchant'&&role!=='scholar')return;
  return wardrobe.get((role==='lady'?'女':'男')+(index%5));
}
function slice(sheet:HTMLImageElement,i:number,n:number){
  const c=document.createElement('canvas');c.width=sheet.width/n;c.height=sheet.height;
  c.getContext('2d')!.drawImage(sheet,i*c.width,0,c.width,c.height,0,0,c.width,c.height);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}

const paperTime={value:0};
const illustrated=new Map<string,T.SpriteMaterial>();
export function artAt(time:number){paperTime.value=time;}
export function illustratedPaper(role:string){return illustrated.get(role);}
async function decode(url:string){const im=new Image();im.src=url;await im.decode();return im;}
export async function preparePaper(){
  const [stage,court,women,men,masks]=await Promise.all([stageUrl,royalUrl,womenUrl,menUrl,masksUrl].map(decode));
  for(const [sheet,sex] of [[women,'女'],[men,'男']] as const)for(let i=0;i<5;i++){
    const m=new T.SpriteMaterial({map:slice(sheet,i,5),transparent:true,alphaTest:.14,depthWrite:false,toneMapped:false});
    m.name=dynasties[i]+sex+'装';wardrobe.set(sex+i,m);
  }
  for(let j=0;j<2;j++)festivalMasks.push(new T.MeshBasicMaterial({map:slice(masks,j,2),transparent:true,alphaTest:.45,side:T.DoubleSide,depthWrite:true,toneMapped:false}));
  for(const [role,sheet,start,end,side] of [
    ['opera',stage,0,.53,1],['dan',stage,.54,1,1],['emperor',court,0,.5,-1],['consort',court,.5,1,1],
  ] as [string,HTMLImageElement,number,number,number][]){
    const c=document.createElement('canvas');c.width=500;c.height=658;
    const ctx=c.getContext('2d')!,w=sheet.width*(end-start),h=sheet.height;
    const scale=Math.min(470/w,620/h),dw=w*scale,dh=h*scale;
    ctx.drawImage(sheet,sheet.width*start,0,w,h,(500-dw)/2,628-dh,dw,dh);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const mat=new T.SpriteMaterial({map,transparent:true,alphaTest:.10,depthWrite:false,toneMapped:false,color:0xfff0d9});
    mat.onBeforeCompile=s=>{
      s.uniforms.paperTime=paperTime;
      // 只给主角上半身少量深度裕量。脚底仍落在台上，远处建筑和其他楼层仍可正常遮挡。
      s.vertexShader=s.vertexShader.replace('#include <logdepthbuf_vertex>',`
        float priority=smoothstep(.16,.48,uv.y)*${role==='emperor'||role==='consort'?'1.50':'.90'};
        vec4 closer=projectionMatrix*vec4(mvPosition.xy,min(-.22,mvPosition.z+priority),1.);
        gl_Position.z=closer.z/closer.w*gl_Position.w;
        #include <logdepthbuf_vertex>`);
      s.fragmentShader='uniform float paperTime;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        vec2 paperUv=vMapUv;
        float outward=smoothstep(.05,.48,(paperUv.x-.48)*${side.toFixed(1)});
        float sleeve=outward*smoothstep(.20,.42,paperUv.y)*(1.-smoothstep(.75,.91,paperUv.y));
        float beat=${role==='emperor'?'sin(6.28318*paperTime/3.68)':role==='consort'?'sin(paperTime*.87+1.)':'sin(paperTime*2.21+'+(role==='dan'?'1.55':'0.')+')'};
        paperUv.y+=beat*sleeve*${role==='consort'?'.013':'.052'};
        paperUv.x+=beat*sleeve*.012;
        vec4 ink=texture2D(map,paperUv);
        ink.a=smoothstep(${role==='opera'||role==='dan'?'.71,.95':'.53,.94'},ink.a);
        diffuseColor*=ink;`);
    };
    mat.customProgramCacheKey=()=>role;illustrated.set(role,mat);
  }
}
