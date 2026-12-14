import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const {sin,cos,PI,pow,abs,sqrt,max,min,exp}=Math
export const tau=PI*2
export const signed=(n,p)=>Math.sign(n)*abs(n)**p
export const V=(x,y,z)=>new T.Vector3(x,y,z)
export const standard=(color,metalness=.05,roughness=.54,opts={})=>new T.MeshStandardMaterial({color,metalness,roughness,...opts})
export const light=color=>new T.MeshBasicMaterial({color})
export const lacquer=(color,metalness=.55)=>new T.MeshPhysicalMaterial({color,metalness,roughness:.25,clearcoat:1,clearcoatRoughness:.13})
export function mesh(g,geo,mat,x=0,y=0,z=0){
 const p=new T.Mesh(geo,mat)
 p.position.set(x,y,z);p.castShadow=!mat.isMeshBasicMaterial;p.receiveShadow=true
 g.add(p);return p
}
export function ell(g,m,x,y,z,a,b,c,n=24){
 const obj=mesh(g,new T.SphereGeometry(1,n,Math.max(7,Math.round(n*.65))),m,x,y,z)
 obj.scale.set(a,b,c)
 return obj
}
export function block(g,m,x,y,z,a,b,c,r=0){
 return mesh(g,r?new RoundedBoxGeometry(a,b,c,2,r):new T.BoxGeometry(a,b,c),m,x,y,z)
}
export function rod(g,m,p,q,r,s=r,n=16){
 const v=V(...p),w=V(...q),dir=w.clone().sub(v)
 const o=mesh(g,new T.CylinderGeometry(s,r,dir.length(),n),m)
 o.position.copy(v.lerp(w,.5))
 o.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize())
 return o
}
export function line(g,m,coords,r=.015,closed=false,n=6,steps=0){
 const c=new T.CatmullRomCurve3(coords.map(p=>V(...p)),closed)
 return mesh(g,new T.TubeGeometry(c,steps||max(6,coords.length*3),r,n,closed),m)
}
export function ring(g,m,x,y,z,r,t,axis='z',segments=56){
 const o=mesh(g,new T.TorusGeometry(r,t,8,segments),m,x,y,z)
 if(axis==='x')o.rotation.y=PI/2
 if(axis==='y')o.rotation.x=PI/2
 return o
}
export function surface(g,m,cols,rows,fn,reverse=false){
 const geo=new T.PlaneGeometry(1,1,cols,rows),p=geo.attributes.position
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const point=fn(i/cols,j/rows)
   if(!point.every(Number.isFinite))throw new RangeError('Invalid surface coordinate')
   p.setXYZ(j*(cols+1)+i,...point)
 }
 if(reverse){
  const a=geo.index.array
  for(let i=0;i<a.length;i+=3){const v=a[i];a[i]=a[i+1];a[i+1]=v}
 }
 geo.computeVertexNormals()
 return mesh(g,geo,m)
}
// Smooth profiles for turned parts, anatomical contours and body panels.
export function profile(data,u){
 const t=u*(data.length-1),i=min(data.length-2,Math.floor(t)),k=t-i
 return data[i].map((b,j)=>{
  const a=data[max(0,i-1)][j],c=data[i+1][j],d=data[min(data.length-1,i+2)][j]
  return b+.5*k*(c-a+k*(2*a-5*b+4*c-d+k*(3*(b-c)+d-a)))
 })
}
export function lathe(g,m,axis,data,segments=48){
 const o=mesh(g,new T.LatheGeometry(data.map(p=>new T.Vector2(...p)),segments),m)
 if(axis==='x')o.rotation.z=-PI/2
 if(axis==='z')o.rotation.x=PI/2
 return o
}
export function texture(w,h,painter){
 const c=document.createElement('canvas');c.width=w;c.height=h
 painter(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
export function reflections(id){
 const n=id==='neon',water=id==='blue'
 const map=texture(1024,512,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h)
  sky.addColorStop(0,n?'#0d1439':'#82b3ce');sky.addColorStop(.38,n?'#272349':'#bdddf3')
  sky.addColorStop(.495,n?'#3b2758':'#ffffdd');sky.addColorStop(.506,'#0a121e');sky.addColorStop(1,n?'#141222':'#344353')
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  for(let i=0;i<18;i++){
   const x=(i*313)%w
   c.fillStyle=i%3?'#090e20':n?'#32ecff':'#82afbc'
   c.fillRect(x,110+i%5*28,i%2?26:58,198)
   c.fillStyle=i%2===0?(n?'#ff2f97':water?'#88ffff':'#ffe6b6'):'#ffffff'
   c.fillRect(x+30,92+(i%3)*19,i%3?6:22,186)
  }
  c.fillStyle='white'
  c.fillRect(10,42,380,44);c.fillRect(440,80,235,24);c.fillRect(708,86,290,65);c.fillRect(0,312,1024,6)
 })
 map.mapping=T.EquirectangularReflectionMapping
 return map
}
// Batch static details per material. Joints and flexible surfaces remain separate.
export function join(g){
 const bins=new Map()
 for(const m of g.children){
  if(!m.isMesh||m.userData.dynamic)continue
  if(!bins.has(m.material))bins.set(m.material,[])
  bins.get(m.material).push(m)
 }
 for(const [mat,parts] of bins){
  if(parts.length<2)continue
  const shapes=parts.map(p=>{
   p.updateMatrix()
   const geo=p.geometry.index?p.geometry.toNonIndexed():p.geometry.clone()
   geo.applyMatrix4(p.matrix)
   return geo
  })
  const fused=mergeGeometries(shapes)
  if(fused){
   mesh(g,fused,mat)
   for(const p of parts){p.removeFromParent();p.geometry.dispose()}
  }
  shapes.forEach(a=>a.dispose())
 }
 return g
}
export function finish(g,scene){
 g.userData.hero=true
 g.traverse(o=>{
   if(o.material?.isMeshStandardMaterial&&o.material.roughness<.72){
     o.material.envMap=scene.userData.studio
     o.material.envMapIntensity=o.material.metalness>.3?1.64:.5
   }
 })
 return g
}
