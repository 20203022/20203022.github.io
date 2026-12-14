import * as T from 'three'
import {sin,cos,smoothTurn,clamp} from '../worlds/craft.js'

export function rayPick(camera,pointer,objects){
 const ray=new T.Raycaster()
 camera.updateMatrixWorld()
 // Prefer a direct hit. A tiny secondary footprint covers narrow mesh
 // seams and makes the same target usable with a fingertip.
 const radius=pointer.touch?.023:.003
 let found=null
 for(const [u,v] of [[0,0],[1,1],[-1,1],[-1,-1],[1,-1]]){
   ray.setFromCamera({x:pointer.x+u*radius/camera.aspect,y:pointer.y+v*radius},camera)
   ray.far=116
   for(const item of objects){
     const model=item.pet||item.g
     if(!model.visible)continue
     if(!u)model.updateWorldMatrix(true,true)
     const hit=ray.intersectObject(model,true)[0]
     if(hit&&hit.distance<ray.far){
       ray.far=hit.distance
       found=item
     }
   }
   if(found)break
 }
 return found
}

// Keyboard interaction ranks reachable objects by distance and facing.
// A deliberate pointer pick overrides the automatic choice.
export function nearby(s,items,need){
 const dx=sin(s.yaw),dz=-cos(s.yaw)
 let best=Infinity,choice=null
 for(const p of items){
   if(!p.g.visible)continue
   const u=p.x-s.x,v=p.z-s.z,d=Math.hypot(u,v)
   if(d>3.28)continue
   const score=d-1.55*(u*dx+v*dz)/Math.max(.01,d)-(need(p)?.47:0)
   if(score<best){best=score;choice=p}
 }
 return choice
}

export function approach(s,m,input,dt){
 if(!m.order)return input
 if(input.x||input.z||input.dx||input.dy||input.tap('KeyB')||input.tap('KeyH')||input.tap('KeyF')||s.sailing){
   m.order=null
   return input
 }
 const {item,range}=m.order
 const point=item.pet?.position||item
 const u=point.x-s.x,v=point.z-s.z
 const delta=smoothTurn(s.yaw,Math.atan2(u,-v))
 s.yaw+=clamp(delta,-dt*5,dt*5)
 const distance=Math.hypot(u,v)
 if(distance<=range){
   m.order.ready=true
   return input
 }
 m.order.remaining-=dt
 if(m.order.remaining<=0){m.order=null;return input}
 return {...input,z:Math.abs(delta)<.38?clamp((distance-range+.2)*1.7,.3,1):0}
}
