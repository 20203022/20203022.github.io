import * as T from 'three'
import {group,glow} from '../craft.js'
import {sin,cos,PI,tau,standard,light,ell,line,surface,profile,join} from './tools.js'

function flex(material,clock,motion){
 material.onBeforeCompile=shader=>{
   shader.uniforms.swimTime=clock
   shader.vertexShader='uniform float swimTime;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n'+motion)
 }
 material.customProgramCacheKey=()=>motion
}
function migratingWhale(asset,scene){
 const g=group(scene)
 const body=asset.getObjectByProperty('isMesh',true)
 // Align the upward tilt in the rest mesh with the path tangent.
 asset.rotation.set(.414,Math.PI,0,'YXZ')
 asset.scale.setScalar(5.1)
 g.add(asset)
 const clock={value:0}
 body.material.envMapIntensity=.13
 flex(body.material,clock,`
    float t=swimTime*1.32;
    float tail=smoothstep(.06,1.,-position.z);
    float fin=smoothstep(.28,.7,abs(position.x));
    transformed.y+=.204*tail*sin(t+position.z*2.5)+.084*fin*sin(.87*t+position.x);
    transformed.x+=.058*tail*cos(t+position.z*2.5);
 `)
 return {g,swim:t=>clock.value=t}
}
function whale(scene){
 const g=group(scene)
 const dorsal=standard('#356689',.07,.41,{side:T.DoubleSide,vertexColors:true})
 const fin=standard('#316283',.04,.46,{side:T.DoubleSide}),fleck=standard('#cde4da'),black=standard('#041632')
 const rows=[[-5,.04,.046,.06],[-4.85,.69,.38,.08],[-4.3,1.13,.826,.03],[-3.2,1.52,1.36,-.035],[-1.5,1.61,1.58,0],[.14,1.46,1.5,.04],[2.1,1,1.146,.04],[4.9,.44,.56,0],[6.77,.249,.304,0],[7.89,.128,.156,0],[8,.01,.01,0]]
 const skin=surface(g,dorsal,52,66,(u,v)=>{
   const [z,w,h,y]=profile(rows,v)
   const a=tau*u
   const fold=cos(a)<-.25&&z<.1?.024*sin(46*a):0
   return [w*sin(a),y+(h+fold)*cos(a),z]
 })
 const colors=[],belly=new T.Color('#e4efd8'),back=new T.Color('#29597d')
 for(let j=0;j<=66;j++)for(let i=0;i<=52;i++){
   const c=cos(i*tau/52)
   colors.push(...back.clone().lerp(belly,T.MathUtils.smoothstep(-c+.072*sin(j*.68+i*.2),.28,.67)).multiplyScalar(.81+.18*sin(4*i+j*.98)**2).toArray())
 }
 skin.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 dorsal.color.set(0xffffff)
 const finShape=(rows,m)=>{
   for(const d of [-1,1])surface(g,m,14,22,(u,v)=>{
    const [x,y,z,w,h]=profile(rows,v);return [d*x,y+cos(u*tau)*h,z+sin(u*tau)*w]
   })
 }
 finShape([[0,.03,7.6,.86,.148],[.81,.16,7.56,.965,.17],[1.72,.28,7.98,.644,.116],[2.4,.47,8.55,.335,.086],[2.72,.65,9,.014,.01]],fin)
 finShape([[1.06,-.6,-1.52,.54,.24],[1.95,-.86,-.81,.68,.17],[2.61,-1.02,.1,.52,.14],[3.4,-1.28,1.4,.35,.099],[3.87,-1.49,2.22,.018,.021]],fin)
 for(const d of [-1,1]){
   ell(g,black,d*1.458,-.223,-3.24,.119,.109,.173)
   ell(g,fleck,d*1.55,-.191,-3.271,.032,.03,.032,9)
   line(g,black,[[.02,.054,-5.013],[.672*d,-.026,-4.91],[1.1*d,-.26,-4.308],[1.362*d,-.48,-3.446],[1.516*d,-.454,-2.553]],.025)
   for(let i=0;i<23;i++){
    const a=(i*.419)%1,b=-3.04+((i*11.26)%4)
    ell(g,fleck,d*(1.44-.61*a*a),.2+a*.88,b,.059,.037,.069,8)
   }
 }
 surface(g,fin,12,14,(u,v)=>{
  const [y,z,w]=profile([[.94,2.6,1.07],[1.4,2.74,.58],[1.97,3.48,.21],[2.04,3.71,.016]],v)
  return [w*.18*cos(u*tau),y,z+w*sin(u*tau)]
 })
 join(g)
 const clock={value:0}
 for(const o of g.children)flex(o.material,clock,'transformed.y += max(0.,position.z)*.137*sin(swimTime*1.1-position.z*.26);')
 return {g,swim:t=>clock.value=t}
}
function fishSchool(scene){
 const g=group(scene)
 const body=standard('#ffffff',0,.53,{vertexColors:true,side:T.DoubleSide})
 const geo=surface(g,body,16,17,(u,v)=>{
  const [z,w,h]=profile([[-1,.013,.008],[-.82,.16,.22],[-.5,.263,.404],[0,.278,.448],[.48,.15,.207],[.79,.05,.077],[.96,.03,.188],[1.26,.006,.36]],v)
  return [cos(tau*u)*w,sin(tau*u)*h,z-.19*sin(PI*v)**3-.28*v**9*cos(tau*u)**2]
 }).geometry
 const colors=[]
 for(let i=0;i<geo.attributes.position.count;i++){
   const z=geo.attributes.position.getZ(i),y=geo.attributes.position.getY(i)
   const eye=(z+.76)**2+(y-.044)**2<.018
   const stripe=Math.sin(13*z+y*2)<-.57
   const c=eye?.034:stripe?.29:1.25-.6*y
   colors.push(c,c,c)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const clock={value:0}
 flex(body,clock,'transformed.x += position.z*position.z*.18*sin(swimTime*5.+float(gl_InstanceID)*.7-position.z*2.);')
 const batch=new T.InstancedMesh(geo,body,134)
 batch.frustumCulled=false
 scene.add(batch)
 const pose=new T.Object3D()
 const tones=['#ffb42f','#48dedb','#cee8f6','#f08767']
 for(let j=0;j<134;j++)batch.setColorAt(j,new T.Color(tones[j%4]))
 return t=>{
  clock.value=t
  for(let j=0;j<134;j++){
   const school=Math.floor(j/34),angle=t*.24+j*.132
   pose.position.set([0,43,-75,87][school]+19*sin(angle)+sin(j*51)*4,-9+3.26*sin(t*.53+j*1.19),[-10,20,38,-79][school]-15*cos(angle)+cos(j*23)*4)
   pose.rotation.set(.26*cos(t*.53+j*1.19),-PI*.5-angle,.15*sin(j))
   pose.scale.setScalar(.29+.44*(j*.773%1))
   pose.updateMatrix();batch.setMatrixAt(j,pose.matrix)
  }
  batch.instanceMatrix.needsUpdate=true
 }
}
function jelly(scene,map){
 const g=group(scene)
 const pink=standard('#ca57c1',0,.39,{transparent:true,opacity:.58,depthWrite:false,emissive:0x6d2174,side:T.DoubleSide})
 const neon=light('#ffbafa')
 const tendril=light('#d380ed')
 const dome=(a,v)=>{
  const r=sin(v*PI*.52)*(.88+.029*cos(14*a))
  return [cos(a)*r,.88*cos(v*PI*.54)-.07*v*sin(14*a),sin(a)*r]
 }
 surface(g,pink,56,15,(u,v)=>dome(tau*u,v))
 for(let j=0;j<14;j++){
   const a=j*tau/14
   line(g,neon,Array.from({length:10},(_,i)=>dome(a,i/9)),.008,false,4,10)
   const len=1.52+1.24*sin(j*4)**2
   const pts=Array.from({length:14},(_,i)=>{
     const f=i/13,r=.67*(1-f*.56)+.113*sin(f*7+j)
     return [r*cos(a+f*.64),-f*len,r*sin(a+f*.64)]
   })
   line(g,tendril,pts,.012,false,4,15)
 }
 ell(g,neon,0,.31,0,.43,.142,.43)
 join(g)
 const clock={value:0}
 for(const o of g.children)flex(o.material,clock,'float d=max(0.,-position.y);transformed.x+=.089*d*sin(swimTime*1.84+position.y*3.);transformed.z+=.097*d*cos(swimTime*1.6+position.y*2.7);')
 glow(g,map,'#eb63ff',0,.36,0,3.4,3.4,.54)
 const pods=Array.from({length:12},(_,i)=>i===0?g:g.clone())
 pods.slice(1).forEach(j=>scene.add(j))
 return t=>{
   clock.value=t
   pods.forEach((o,j)=>{
    const scale=.64+.44*cos(j*2.3)**2
    o.position.set(29*sin(j*5)+sin(t*.24+j),-6+sin(t*.61+j)*1.7,-19+18*cos(j*5))
    o.scale.set(scale,scale*(.94+.134*cos(t*2+j)),scale)
   })
 }
}
export function ecosystem(scene,map){
 const animal=scene.userData.asset?migratingWhale(scene.userData.asset,scene):whale(scene),fish=fishSchool(scene),jellyfish=jelly(scene,map)
 animal.g.scale.setScalar(1.5)
 return t=>{
  fish(t);jellyfish(t)
  const u=t*.122
  animal.g.position.set(25*sin(u-.4),-4.2+sin(t*.44),-14-7*cos(u))
  animal.g.rotation.y=-PI*.5-Math.atan2(7*sin(u),25*cos(u-.4))
  animal.swim(t)
 }
}
