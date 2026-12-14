import * as T from 'three'
import {group,glow,clamp,random,TAU,cos,sin} from '../worlds/craft.js'
import {texture,light,standard,block,join} from '../worlds/models/tools.js'

export const heading=(x,z,yaw)=>Math.atan2(Math.sin(Math.atan2(x,-z)-yaw),Math.cos(Math.atan2(x,-z)-yaw))
export function look(cam,s,eye){
  cam.position.set(s.x,s.y+eye,s.z)
  cam.rotation.set(s.pitch,-s.yaw,0,'YXZ')
}
export function aim(s,i,dt,limit=1.19,turn=true){
 s.yaw+=i.dx*.0051+(turn?dt*1.9*(i.has('KeyE')-i.has('KeyQ')):0)
 s.pitch=clamp(s.pitch-i.dy*.0041,-limit,limit)
}
export function walk(s,i,dt,speed,valid){
 const a=Math.min(1,Math.hypot(i.x,i.z))
 const t=dt*speed/Math.max(1,Math.hypot(i.x,i.z))
 const x=s.x+t*(sin(s.yaw)*i.z+cos(s.yaw)*i.x)
 const z=s.z+t*(-cos(s.yaw)*i.z+sin(s.yaw)*i.x)
 if(valid(x,s.z))s.x=x
 if(valid(s.x,z))s.z=z
 return a*speed
}
export function sky(ctx,{far=420,shadow=42,color=0x9acedf,light=2.72}={}){
 const {scene,models}=ctx
 // The brightest region in clouds.hdr is at UV (0.595, 0.767).
 const direction=new T.Vector3(...(models.clouds?[.97,1.11,-.24]:[-.58,.18,-.814])).normalize()
 scene.userData.sun=direction
 const sun=new T.DirectionalLight(models.clouds?0xffefda:0xffdfb7,light)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=2.1
 Object.assign(sun.shadow.camera,{left:-shadow,right:shadow,top:shadow,bottom:-shadow,near:.5,far:shadow*9})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=shadow*.00058;sun.shadow.bias=-.000065
 scene.add(sun,sun.target,new T.HemisphereLight(0xc1dcff,0xe8bc8f,models.clouds?.84:1.31))
 scene.fog=new T.FogExp2(color,1.55/far)
 if(models.clouds){
   scene.background=scene.environment=models.clouds
   scene.backgroundIntensity=.68;scene.environmentIntensity=.26
   scene.backgroundRotation.y=scene.environmentRotation.y=.84
 }
 return {
   track(x,y,z){
     sun.target.position.set(x,y,z)
     sun.position.copy(sun.target.position).addScaledVector(direction,shadow*2.7)
   },
   dispose(){sun.shadow.dispose()}
 }
}
export function place(parent,source,x,y,z,size,axis='y',yaw=0){
 const base=group(parent,x,y,z),o=source.clone()
 const bounds=new T.Box3().setFromObject(o,true),p=bounds.getCenter(new T.Vector3())
 o.position.set(-p.x,-bounds.min.y,-p.z)
 base.add(o);base.scale.setScalar(size/bounds.getSize(new T.Vector3())[axis])
 base.rotation.y=yaw
 o.traverse(m=>{
   if(!m.isMesh)return
   m.castShadow=true;m.receiveShadow=true
   if(m.material.map)m.material.map.anisotropy=4
 })
 return base
}
export function sign(parent,w,h,x,y,z,text,tint='#b3fbff',base='#091733',angle=0){
 const tex=texture(512,128,c=>{
   c.fillStyle=base;c.fillRect(0,0,512,128);c.fillStyle=c.strokeStyle=tint;c.lineWidth=3;c.strokeRect(7,7,498,114)
   c.font='bold 62px Arial';c.textAlign='center';c.textBaseline='middle';c.shadowColor=tint;c.shadowBlur=10
   c.fillText(text,256,68,454)
 })
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false}))
 m.position.set(x,y,z);m.rotation.y=angle;parent.add(m)
 return m
}
export function beacon(parent,map,x,y,z,color='#ffd983',size=1){
 const g=group(parent,x,y,z)
 const mat=new T.MeshBasicMaterial({color,toneMapped:false})
 const b=new T.Mesh(new T.OctahedronGeometry(.34),mat);g.add(b)
 const hoop=new T.Mesh(new T.TorusGeometry(.61,.024,6,44),mat)
 g.add(hoop);hoop.rotation.x=Math.PI/2
 glow(g,map,color,0,0,0,3,3,.66)
 g.scale.setScalar(size)
 return g
}
export {ocean} from './water.js'
export {earth} from './bedrock.js'

export function birds(scene,seed,amount,range){
 const r=random(seed),birds=new T.InstancedMesh(new T.ConeGeometry(1,1,3),standard(0x232b31),amount*2)
 scene.add(birds);birds.frustumCulled=false
 const specs=Array.from({length:amount},()=>[r()*range,r()*TAU,1+r()*1.1,6+r()*13])
 const o=new T.Object3D()
 return time=>{
   specs.forEach(([rad,offset,s,h],k)=>{
     const a=offset+time*.13
     for(const d of [-1,1]){
       o.position.set(rad*sin(a),h+sin(time*.7+offset),rad*cos(a));o.rotation.set(0,a,d*(1.29+.46*sin(6*time+offset)),'YXZ')
       o.translateY(.24*s);o.scale.set(.085*s,.61*s,.103*s);o.updateMatrix()
       birds.setMatrixAt(k*2+(d+1)/2,o.matrix)
     }
   })
   birds.instanceMatrix.needsUpdate=true
 }
}
export function post(g,x,y,z,c){
 const stand=group(g,x,y,z)
 const m=standard('#38485a',.6,.38),lit=light(c)
 block(stand,m,0,1,0,.14,2,.14)
 block(stand,m,0,.27,0,.36,.54,.36)
 block(stand,lit,0,2,0,.18,.54,.18)
 join(stand)
 return stand
}
