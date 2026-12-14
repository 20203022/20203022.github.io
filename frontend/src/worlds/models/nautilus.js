import * as T from 'three'
import {enamel,cabin} from './bathysphere.js'
import {glow,group} from '../craft.js'
import {sin,cos,tau,PI,standard,light,mesh,block,ell,rod,line,ring,lathe,join,finish,lacquer} from './tools.js'

export function nautilus(scene,map){
 const g=group(scene)
 const titanium=standard('#899ead',.83,.27),brass=standard('#d58b37',.75,.35)
 const trim=standard('#122639',.64,.29),seal=standard('#071420',.19,.61)
 const paint=lacquer('#ffac14',.42),white=lacquer('#e6ecdb',.41),stripe=standard('#ec4c1c',.42,.39)
 const glass=lacquer('#083553',.75),ice=light('#9cffff'),gold=light('#fff4be'),red=light('#ff4318')
 const detailed=!!scene.userData.asset
 if(detailed)enamel(paint,titanium)
 const rotors=[]
 function fasteners(node,r,z,count,size,m=titanium){
  for(let i=0;i<count;i++){
   const a=i*tau/count,x=sin(a)*r,y=cos(a)*r
   rod(node,m,[x,y,z],[x,y,z+size*.7],size,size,6)
  }
 }
 // Pressure flask, sealed aft end, pilot bubble and viewport retaining frame.
 lathe(g,paint,'z',[...(detailed?[[1.071,-1.362]]:[[0,-2.025],[.55,-1.943],[.91,-1.66]]),[1.106,-1.24],[1.19,-.691],[1.203,.21],[1.172,.795],[1.093,1.1],[.99,1.365],[.823,1.626],[.577,1.851],[0,1.878]],64)
 if(detailed)cabin(g,{seal,brass,titanium,trim,ice,white},scene.userData.studio)
 else ell(g,glass,0,.14,-1.424,1.108,1.014,1.211,52)
 ring(g,trim,0,0,-1.345,1.082,.072)
 ring(g,titanium,0,0,-1.331,1.122,.031)
 for(let j=-1;j<=1;j++){
  const path=Array.from({length:33},(_,i)=>{
   const t=PI*i/32
   return [sin(j*.86)*1.118*sin(t),.14-1.004*cos(t),-1.424-1.21*cos(j*.86)*sin(t)]
  })
  line(g,trim,path,.031)
 }
 for(const [z,r]of [[-1,1.156],[.59,1.206],[.69,1.193],[1.085,1.107],[1.58,.883]]){
   ring(g,trim,0,0,z,r,.034)
   ring(g,brass,0,0,z+.024,r,.013)
 }
 lathe(g,seal,'z',[[.03,1.644],[.69,1.658],[.69,1.913],[.612,2.024],[0,2.024]],48)
 ring(g,titanium,0,0,1.97,.62,.04)
 rod(g,trim,[0,0,1.96],[0,0,2.031],.511,.511,48)
 ring(g,ice,0,0,2.035,.461,.018)
 ring(g,brass,0,0,2.039,.398,.019)
 fasteners(g,.555,2.02,14,.036)
 for(let j=0;j<7;j++)block(g,titanium,0,(j-3)*.082,2.055,.613-.024*(j-3)**2,.022,.034)
 for(let i=0;i<3;i++)block(g,ice,(i-1)*.127,.291,2.06,.074,.027,.028)
 // Pressure hatch, handrails, antenna and top navigation light.
 rod(g,trim,[0,.875,.01],[0,1.276,.01],.614,.52,28)
 rod(g,white,[0,1.25,.01],[0,1.34,.01],.533,.533,40)
 ring(g,titanium,0,1.349,0,.49,.031,'y')
 rod(g,trim,[0,1.34,.09],[0,1.88,.09],.092,.086)
 rod(g,paint,[0,1.425,.09],[0,1.67,.09],.098)
 ell(g,gold,0,1.916,.09,.107,.122,.107)
 glow(g,map,'#ffe284',0,1.92,.09,.78,.78,.57)
 for(const d of [-1,1]){
   const px=d*1.794
   line(g,titanium,[[d*.53,.895,-.91],[d*.56,1.139,-.88],[d*.57,1.163,.75],[d*.55,.894,1.026]],.031)
   line(g,titanium,[[d*.758,-.765,-1.49],[d*.86,-1.208,-1.46],[d*.92,-1.36,-1.191],[d*.92,-1.36,1.334],[d*.794,-.73,1.443]],.061)
   block(g,seal,.92*d,-1.402,.1,.174,.106,2.72,.048)
   for(let i=0;i<5;i++)ring(g,seal,d*1.179,.09,.448-i*.15,.06,.027,'x',16)
   block(g,paint,1.34*d,-.108,.121,1.386,.236,1.52,.083)
   for(let k=0;k<2;k++){
     const long=k?-.55:.72
     rod(g,titanium,[d*.916,-.184,long],[px,.31,long],.063)
     line(g,trim,[[1.098*d,.457,long],[1.31*d,.57,long],[1.57*d,.488,long],[px,.33,long]],.037)
   }
   const side=group(g,1.168*d,.11,-.383);side.rotation.y=d*PI/2
   rod(side,trim,[0,0,-.25],[0,0,.067],.378,.316,32)
   ring(side,brass,0,0,.076,.297,.029)
   ell(side,glass,0,0,.065,.246,.246,.095)
   fasteners(side,.273,.096,12,.019)
   join(side)
   const pod=group(g,px,.027,.175)
   lathe(pod,trim,'z',[[0,-1.127],[.36,-1.101],[.486,-.89],[.557,.236],[.613,.707],[.621,1.108],[.547,1.174],[.49,1.164],[.477,.847],[.03,.816]],48)
   lathe(pod,paint,'z',[[.467,-.899],[.5,-.826],[.52,-.729],[.57,.114],[.554,.151]],48)
   ring(pod,white,0,0,-.689,.509,.049)
   ring(pod,titanium,0,0,.177,.549,.03)
   for(let i=0;i<16;i++){
     const a=tau*i/16
     block(pod,titanium,sin(a)*.585,cos(a)*.585,.449,.065,.068,.413,.017).rotation.z=-a
   }
   ring(pod,titanium,0,0,.749,.592,.034)
   ring(pod,stripe,0,0,.81,.604,.025)
   ring(pod,titanium,0,0,1.117,.601,.029)
   ring(pod,ice,0,0,1.168,.527,.023)
   ring(pod,brass,0,0,1.168,.565,.012)
   fasteners(pod,.581,1.142,16,.018)
   ell(pod,gold,0,0,-1.126,.31,.31,.137)
   glow(pod,map,'#e7ffff',0,0,-1.35,1.65,1.65,.87)
   const fan=group(pod,0,0,1.025)
   for(let i=0;i<7;i++){
    const a=i*tau/7
    const blade=ell(fan,titanium,.271*sin(a),.271*cos(a),0,.131,.232,.033,16)
    blade.rotation.set(.33,.26,-a+.44,'ZXY')
   }
   ell(fan,brass,0,0,.035,.143,.143,.095)
   ring(fan,ice,0,0,.102,.104,.011)
   join(fan);rotors.push(fan)
   for(let i=0;i<3;i++){
     const a=i*PI/3
     rod(pod,trim,[-.517*cos(a),-.517*sin(a),1.16],[.517*cos(a),.517*sin(a),1.16],.013,.013,6)
   }
   if(detailed){
     for(const radius of [.202,.314,.432])ring(pod,trim,0,0,1.167,radius,.006)
     fasteners(pod,.561,.156,20,.015)
     for(let k=0;k<12;k++){
       const a=k*PI/6
       rod(pod,trim,[.534*sin(a),.534*cos(a),-.53],[.58*sin(a),.58*cos(a),.083],.013)
     }
   }
   join(pod)
   glow(g,map,'#52ecff',px,0,1.45,1.731,1.731,.39)
   ell(g,d===1?red:ice,2.352*d,.126,.807,.089,.065,.089)
   const tube=block(g,trim,.662*d,.69,1.135,.18,.38,.94,.045)
   tube.rotation.z=-d*.452;tube.rotation.x=.37
   for(let i=0;i<4;i++){
    const y=.524+i*.061
    block(g,i===1?ice:brass,d*.754,y,1.677-i*.074,.172,.026,.038).rotation.z=-d*.42
   }
 }
 const wing=new T.Shape()
 wing.moveTo(.3,.3);wing.lineTo(1.16,.87);wing.lineTo(1.95,1.255);wing.lineTo(2.31,1.29);wing.lineTo(2.026,.4)
 const fin=mesh(g,new T.ExtrudeGeometry(wing,{depth:.085,bevelThickness:.034,bevelSize:.042,bevelSegments:3}),paint)
 fin.rotation.y=-PI/2;fin.position.x=.039
 for(let d of [-1,1]){
   block(g,white,.072*d,.961,1.91,.013,.32,.145).rotation.x=.35
   block(g,stripe,.072*d,.956,2.064,.013,.42,.1).rotation.x=.35
 }
 if(detailed){
   fasteners(g,1.097,-1.347,36,.022)
   for(const r of [.19,.31,.437])ring(g,trim,0,0,2.067,r,.008)
   for(let k=0;k<24;k++){
     const a=k*PI/12
     block(g,brass,.644*sin(a),.644*cos(a),1.928,.049,.054,.117,.012).rotation.z=-a
   }
   for(const d of [-1,1]){
     line(g,trim,[[d*.93,.262,1.311],[d*1.177,.274,1.378],[d*1.37,.12,1.095],[d*1.37,.057,.663]],.038)
     line(g,brass,[[d*.965,.171,1.297],[d*1.174,.137,1.368],[d*1.322,.11,1.082],[d*1.34,.073,.743]],.017)
   }
 }
 join(g);finish(g,scene)
 if(detailed)g.traverse(o=>{
   if(o.material?.isMeshStandardMaterial)o.material.envMapIntensity=o.material===titanium?.42:.32
 })
 return (s,t)=>{
   g.position.set(s.x,s.y+.1*sin(t*2),s.z)
   g.rotation.set(s.dy*.019,-s.face,s.lean,'YXZ')
   rotors.forEach((o,i)=>o.rotation.z=(i?1:-1)*(s.rotor??t*4))
 }
}
