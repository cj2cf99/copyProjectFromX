import * as T from 'three';
import {Part,texture,tau,rng,type V} from './craft';
import {P,material} from './display';

const sandstone=new T.MeshStandardMaterial({color:0xb5a291,roughness:.96,flatShading:true,map:texture(128,128,c=>{
  c.fillStyle='#e4d6bc';c.fillRect(0,0,128,128);const draw=rng(719);
  for(let j=0;j<1100;j++){c.fillStyle=j%4?'#c6b8a5':'#f0e2c9';const x=draw()*128,y=draw()*128;c.fillRect(x,y,1+draw()*2,1+draw());}
})});
const groove=material(0x6e655a),lip=material(0x95836f),facet=new T.IcosahedronGeometry(1,1);
export function guardianLion(parent:Part){
  const p=new Part(parent.root);p.root.position.set(0,.25,0);p.root.scale.setScalar(1.16);
  const mass=(at:V,scale:V,yaw=0)=>p.put(facet,sandstone,at,scale,[.03,yaw,0]);
  mass([0,.32,-.10],[.40,.37,.33]);mass([0,.545,.044],[.315,.38,.278]);
  for(const s of [-1,1]){
    mass([s*.243,.23,-.14],[.19,.18,.21],s*.22);
    mass([s*.191,.34,.17],[.13,.20,.115]);mass([s*.194,.15+.042*(s<0?1:0),.25],[.14,.096,.16]);
  }
  mass([-.208,.112,.297],[.137,.124,.132]);for(const s of [-1,1])for(let j=0;j<3;j++)
    mass([s*.19+(j-1)*.044,s<0?.19:.112,.345],[.035,.037,.060]);
  mass([0,.89,.08],[.40,.345,.297]);mass([0,.745,.289],[.25,.135,.145]);
  p.ball(groove,[0,.796,.373],[.222,.086,.078]);mass([0,.735,.393],[.19,.054,.062]);
  for(const s of [-1,1]){
    mass([s*.298,1.10,.078],[.109,.104,.101]);
    p.put(facet,groove,[s*.133,.99,.316],[.124,.074,.041],[0,0,s*.19]);
    p.ball(sandstone,[s*.138,.985,.347],[.046,.041,.026]);p.ball(P.ink,[s*.139,.985,.369],[.016,.021,.009]);
    p.line(sandstone,[[s*.042,1.008,.355],[s*.123,1.062,.354],[s*.225,1.042,.310],[s*.27,.995,.277]],.037,9);
    mass([s*.097,.899,.362],[.134,.086,.098]);p.ball(lip,[s*.075,.924,.444],[.034,.019,.013]);
    p.put(new T.ConeGeometry(.027,.061,6),sandstone,[s*.131,.823,.421],[1,1,1],[0,0,Math.PI]);
    for(let j=0;j<6;j++){
      const a=-1.1+j*.44,x=s*(.213+.142*Math.cos(a)),y=.88+.253*Math.sin(a),z=.162+.065*Math.cos(a);
      mass([x,y,z],[.087,.090,.061]);
      const curl:V[]=Array.from({length:14},(_,k)=>{const f=k/13,r=.066*(1-.76*f);return[x+s*r*Math.cos(f*7.9),y+r*Math.sin(f*7.9),z+.054];});
      p.line(groove,curl,.008,6);
    }
    for(let k=0;k<3;k++)p.line(lip,[[s*(.12+.024*k),.58,.27],[s*(.15+.029*k),.51,.269],[s*(.151+.029*k),.472,.256]],.007,5);
  }
  mass([0,.930,.397],[.091,.066,.06]);
  p.line(sandstone,[[.28,.27,-.18],[.42,.36,-.25],[.46,.53,-.25],[.38,.64,-.19]],.065,8);
  p.line(groove,Array.from({length:15},(_,i)=>[-.211+.120*Math.cos(tau*i/14),.144+.057*Math.sin(tau*i/14),.390]),.008,5);
  p.finish();
}
