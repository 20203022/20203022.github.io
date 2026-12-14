import * as T from 'three'
import {clamp,damp,cos,sin,TAU,smoothTurn} from '../worlds/craft.js'
import {inside} from './atlas.js'
import {motor,velocity,boom} from '../worlds/physics.js'
import {aim,look} from './nature.js'
const {atan2,max,min,abs,hypot,PI}=Math

export function newMotion(){
 return {body:velocity(),drive:0,steer:0,sway:0,lift:0,vx:0,vz:0,orbit:0,view:0,watch:null,lookAt:0,bob:0,
   blending:0,previous:new T.Vector3(),orientation:new T.Quaternion()}
}

export function blendFrom(camera,motion){
 motion.blending=.71
 motion.previous.copy(camera.position);motion.orientation.copy(camera.quaternion)
}

export function mount(s,m,friend,camera){
 blendFrom(camera,m)
 const p=friend.pet.position
 s.x=p.x;s.z=p.z;s.y=p.y
 s.yaw=PI-friend.pet.rotation.y;s.pitch=.013
 s.riding=true;s.sailing=s.swimming=s.submerged=false
 m.drive=m.steer=m.orbit=m.view=0;m.body=velocity();m.watch=null
 // The starting trike faces the beach. Settle toward the inland path
 // unless the rider gives a steering or reverse command.
 m.align=hypot(s.x,s.z)<40?atan2(-s.x,57+s.z):null
}

export function dismount(s,m,camera,land){
 for(const angle of [PI/2,-PI/2,PI,0]){
   const x=s.x+3.91*sin(s.yaw+angle),z=s.z-3.91*cos(s.yaw+angle)
   if(!inside('wildtide',x,z)||land(x,z)-s.y>2.3)continue
   blendFrom(camera,m)
   s.yaw+=angle+PI;s.x=x;s.z=z;s.y=max(-1.23,land(x,z));s.pitch=.081
   s.riding=false;m.body=velocity();m.body.grounded=s.y>=0
   m.body.swimming=s.swimming=s.y<-.97;m.body.waterDepth=max(0,-land(x,z))
   m.drive=m.steer=m.orbit=m.view=0
   return true
 }
 return false
}

export function ride(s,m,input,dt,fast,land){
 const z=input.z
 let x=input.x
 if(x||z<0)m.align=null
 if(m.align!=null){
   const angle=smoothTurn(s.yaw,m.align)
   if(abs(angle)<.044)m.align=null
   else x=clamp(angle*1.67,-1,1)
 }
 const water=clamp(-land(s.x,s.z)/2.16,0,1)
 const request=z*(z<0?2.67:fast?11.82:6.32)*(m.align!=null?.31:1)*(1-.53*water)
 const brake=request*m.drive<0||!request
 m.drive=damp(m.drive,request,(brake?6.25:3.28)*(1-.59*water),dt)
 if(abs(m.drive)<.029)m.drive=0
 const turn=1.89-.73*abs(m.drive)/11.82-.62*water
 m.steer=damp(m.steer,x*turn,8.72,dt)
 s.yaw+=dt*m.steer
 s.pitch=clamp(s.pitch-input.dy*.0036,-.56,.74)
 const pan=input.dx*.0051+dt*1.83*(input.has('KeyE')-input.has('KeyQ'))
 m.orbit+=pan
 m.freeLook=pan?1.35:Math.max(0,(m.freeLook||0)-dt)
 if(!m.freeLook&&abs(m.drive)>.5)m.orbit=damp(m.orbit,0,3.1,dt)
 if(input.tap('KeyV')){
   m.view=(m.view+1)%3;m.orbit=0
 }
 if(input.tap('KeyR')){m.orbit=m.view=0;s.pitch=0}
 const nx=s.x+sin(s.yaw)*m.drive*dt,nz=s.z-cos(s.yaw)*m.drive*dt
 const blocked=!inside('wildtide',nx,nz)||max(-2.2,land(nx,nz))-max(-2.2,land(s.x,s.z))>max(.12,abs(m.drive)*dt*.71)
 if(blocked){m.drive=0;return !!z}
 s.x=nx;s.z=nz
 return false
}

export function hike(s,m,input,dt,sprint,observer,land,friend,time,collide){
 if(m.watch){
   m.orbit+=input.dx*.005+dt*(input.x+input.has('KeyE')-input.has('KeyQ'))*1.6
   m.lift=clamp(m.lift+input.dy*.004,-.26,.87)
   m.sway=clamp(m.sway-input.z*dt*.85,.64,2)
   return 0
 }
 aim(s,input,dt,.98)
 const pace=sprint?(observer?12.2:8.7):5.26
 const p=friend.pet.position
 const speed=motor(s,m.body,input,dt,time,{
   pace,raft:true,height:land,collide,
   valid:(u,v)=>inside('wildtide',u,v)&&hypot(u-p.x,v-p.z)>3.35
 })
 m.bob+=speed*dt*2.58
 return speed
}

// Aim the camera along the true heading. Independent orbit makes the
// footwork visible from both sides without steering the animal.
const target=new T.Vector3(),offset=new T.Vector3(),focus=new T.Vector3()
export function frame(camera,s,m,friend,seat,t,dt,speed,land){
 const narrow=camera.aspect<1
 if(s.riding){
   const o=friend.pet
   seat.scale.setScalar(friend.size/7.16)
   offset.set(0,4.1,-.371).multiplyScalar(seat.scale.x).applyQuaternion(o.quaternion)
   seat.position.copy(o.position).add(offset)
   seat.quaternion.copy(o.quaternion)
   const rider=seat.userData.rider
   rider.rotation.z=damp(rider.rotation.z,-m.steer*.11,6,dt)
   rider.rotation.x=damp(rider.rotation.x,.065+.014*m.drive,5,dt)
   rider.position.z=-1.04*sin(rider.rotation.x)
   rider.position.y=-.783+.034*sin(friend.cycle*TAU*2)*clamp(speed/5,0,1)
   const aim=s.yaw+m.orbit+(m.view===1?1.24:m.view===2?-1.24:0)
   const d=narrow?15.8:m.view?8.55:10.72
   const x=s.x-sin(aim)*d,z=s.z+cos(aim)*d
   const height=friend.base+(m.view?3.56:5.83)-6*s.pitch+friend.bob*.29
   target.set(x,max(.86,height,land(x,z)+1.28),z)
   camera.position.lerp(target,m.blending>0?1:1-Math.exp(-dt*13))
   focus.set(s.x+sin(s.yaw)*(m.view?.48:3.91),friend.base+(m.view?2.54:3.04)+friend.bob*.19,s.z-cos(s.yaw)*(m.view?.48:3.91))
   boom(camera,focus,target.copy(camera.position),land)
   camera.lookAt(focus)
 }else if(m.watch){
   const d=m.watch,p=d.pet.position
   const r=d.size*m.sway*(narrow?2.42:1.29)
   const angle=d.pet.rotation.y+m.orbit
   const y=p.y+d.size*(d.kind==='long'?.49:d.kind==='wing'?.213:.302)
   const x=p.x+sin(angle)*r,z=p.z+cos(angle)*r
   target.set(x,max(y+r*m.lift,land(x,z)+1.3),z)
   camera.position.lerp(target,m.blending>0?1:1-Math.exp(-dt*8))
   focus.set(p.x,y,p.z);boom(camera,focus,target.copy(camera.position),land)
   camera.lookAt(focus)
 }else if(s.swimming){
   look(camera,s,1.59+(s.submerged?0:.035*sin(t*2.27)))
   camera.rotation.z=.018*sin(t*2.61)
 }else if(s.sailing){
   look(camera,{...s,pitch:clamp(s.pitch-.071,-.82,.84)},1.81+.055*sin(t*3.12))
 }else{
   const movement=min(1,speed/4)
   const pos=friend.pet.position
   const gap=hypot(pos.x-s.x,pos.z-s.z)
   const facing=cos(s.yaw-atan2(pos.x-s.x,s.z-pos.z))
   const pull=clamp((6.7-gap)*.66,0,2)*T.MathUtils.smoothstep(facing,.49,.91)
   m.lookAt=damp(m.lookAt,pull,6,dt)
   look(camera,s,1.65+.034*sin(m.bob)*movement+.276*m.lookAt-.022*m.body.impact)
   camera.position.x-=m.lookAt*sin(s.yaw)
   camera.position.z+=m.lookAt*cos(s.yaw)
   camera.rotation.z=.008*cos(m.bob*.5)*movement
 }
 const fov=64+(s.riding?4.28*clamp(speed/11,0,1):0)
 camera.fov=damp(camera.fov,fov,6.5,dt);camera.updateProjectionMatrix()
 if(m.blending>0){
   m.blending=max(0,m.blending-dt)
   const a=T.MathUtils.smoothstep(m.blending,0,.71)
   camera.position.lerp(m.previous,a);camera.quaternion.slerp(m.orientation,a)
 }
}

export function study(m,animal,camera){
 blendFrom(camera,m)
 m.watch=animal
 m.orbit=animal?.kind==='wing'?-2.24:-1.19;m.sway=1;m.lift=animal?.kind==='wing'?.34:.196
}

export function specimen(animals,watch,s,cycle=false){
 const visible=animals.filter(d=>d.pet.visible&&d.pet.position.distanceToSquared(s)<116**2)
 if(cycle){
   const species=['pet','long','fast','wing']
   const start=species.indexOf(watch?.kind)
   for(let j=1;j<=species.length;j++){
     const next=visible.find(d=>d.kind===species[(start+j)%species.length])
     if(next)return next
   }
   return null
 }
 let score=Infinity,closest=null
 for(const d of visible){
   const dx=d.pet.position.x-s.x,dz=d.pet.position.z-s.z
   const n=abs(smoothTurn(s.yaw,atan2(dx,-dz)))*23+hypot(dx,dz)
   if(n<score){closest=d;score=n}
 }
 return closest
}
