import * as T from 'three';
import {Part,surface,texture,rng} from './craft';
import {material} from './display';

const crust=material(0xdba764,.93),crumb=material(0xf1d9a3,.96);
const braise=material(0x884632,.80),broth=material(0xb68542,.28),chili=material(0x9b3422,.31);
const noodle=new T.MeshStandardMaterial({color:0xf3e7b9,roughness:.38,side:T.DoubleSide});
const herb=material(0x5c823b),bowl=material(0xb3cbc0,.32),piece=new T.DodecahedronGeometry(1);
const rim=new T.LatheGeometry([[.09,0],[.12,.015],[.19,.068],[.242,.139],[.234,.152],[.218,.135],[.15,.055]].map(([r,h])=>new T.Vector2(r,h)),28);
const breadSurface=new T.RingGeometry(0,1,48,10).rotateX(-Math.PI/2);
const vertices=breadSurface.attributes.position;
for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),z=vertices.getZ(i),r=Math.hypot(x,z);
  vertices.setY(i,Math.max(0,1-r*r)**.68*(.93+.055*Math.sin(8*x+z)*Math.cos(6*z)));
}
breadSurface.computeVertexNormals();
function bake(deep:boolean){
  const map=texture(256,256,c=>{
    const n=32,rd=rng(deep?412:651),field=Array.from({length:n*n},()=>rd());
    function grain(x:number,y:number,scale:number){
      const u=x/scale,v=y/scale,i=Math.floor(u),j=Math.floor(v),f=u-i,h=v-j;
      const at=(a:number,b:number)=>field[(a%n+n)%n+((b%n+n)%n)*n];
      return (at(i,j)*(1-f)+at(i+1,j)*f)*(1-h)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*h;
    }
    const frame=c.createImageData(256,256);
    for(let y=0;y<256;y++)for(let x=0;x<256;x++){
      const dx=(x-128)/128,dz=(y-128)/128,r=Math.hypot(dx,dz),a=Math.atan2(dz,dx);
      const rough=grain(x,y,33)*.63+grain(x,y,11)*.27+grain(x,y,3)*.10;
      const ring=Math.exp(-((r-.66-.047*Math.sin(a*6))**2)/.025);
      const brown=Math.min(.94,Math.max(0,(rough-.43)*2.5+ring*(deep?.45:.28))),salt=(rd()-.5)*8;
      const i=(y*256+x)*4;frame.data[i]=231-115*brown+salt;frame.data[i+1]=194-127*brown+salt;frame.data[i+2]=128-81*brown+salt;frame.data[i+3]=255;
    }c.putImageData(frame,0,0);
  });return new T.MeshStandardMaterial({map,roughness:.90});
}
const cutBread=new T.LatheGeometry([[0,-.13],[.79,-.16],[.96,-.105],[1,.012]].map(([r,h])=>new T.Vector2(r,h)),40);
const bunCrust=bake(false),flatCrust=bake(true);
export function foodSamples(p:Part,id:number,x:number,z:number){
  for(let k=0;k<3;k++){
    const xx=x+(k-1)*.55,zz=z+.09+(k%2)*.14;
    if(id===0||id===4){
      const radius=id===0?.214:.246,y=1.30;
      p.put(new T.LatheGeometry([[0,-.067],[radius*.83,-.067],[radius*.97,-.051],[radius,.024],[radius*.96,.062],[0,.062]].map(([r,h])=>new T.Vector2(r,h)),28),crust,[xx,y,zz]);
      if(id===0){
        for(let j=0;j<14;j++){const a=j*2.4,r=.14*Math.sqrt(j/14);
          p.put(piece,j%4?braise:crumb,[xx+r*Math.cos(a),y+.067,zz+.07+r*.78*Math.sin(a)],[.061,.046,.042],[.2,a,.3]);}
        p.put(cutBread,crumb,[xx,y+.095,zz-.022],[radius,.22,radius],[-.20,.42*k,.035]);
        p.put(breadSurface,bunCrust,[xx,y+.095,zz-.022],[radius,.071,radius],[-.20,.42*k,.035]);
      }else{
        p.put(breadSurface,flatCrust,[xx,y+.066,zz],[radius,.036,radius],[0,k*.83,0]);
      }

    }else{
      const y=1.23;
      p.put(rim,bowl,[xx,y,zz]);p.cyl(id===1?chili:broth,xx,y+.111,zz,.213,.017,24);
      if(id===1){
        for(let n=0;n<5;n++){const a=n*.60+.40,r=.155;p.rod(herb,[xx+r*Math.cos(a),y+.176,zz+r*Math.sin(a)],[xx+r*Math.cos(a)+.054,y+.184,zz+r*Math.sin(a)-.052],.012,6);}
        for(let j=0;j<7;j++){const a=j*2.40+k;
          p.put(surface(18,1,(u,v)=>{const f=(u-.5)*.35,side=.063*Math.sin(u*Math.PI*2+j)+(v-.5)*.047;
            return [xx+f*Math.cos(a)-side*Math.sin(a),y+.131+.005*j+.024*Math.sin(u*Math.PI*3+j),zz+f*Math.sin(a)+side*Math.cos(a)];
          }),noodle);
        }
      }else for(let j=0;j<13;j++){
        const a=j*2.4+k,r=.17*Math.sqrt((j+.5)/13);
        p.put(piece,j%4?crumb:braise,[xx+r*Math.cos(a),y+.134,zz+r*Math.sin(a)],[j%4?.035:.063,.025,.032],[.19,a,.27]);
      }
      if(id===3)for(let f=0;f<8;f++){const a=f*2.37+.7*k,r=.177*Math.sqrt((f+.4)/8);p.ball(chili,[xx+r*Math.cos(a),y+.125,zz+r*Math.sin(a)],[.015+.007*(f%3),.003,.010+.006*(f%2)]);}
      for(let j=0;j<5;j++){const a=j*2.4+k;p.rod(herb,[xx+.13*Math.cos(a),y+.174,zz+.13*Math.sin(a)],[xx+.13*Math.cos(a)+.044,y+.178,zz+.13*Math.sin(a)+.014],.009,5);}
    }
  }
}
