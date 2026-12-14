import {velocity,propel,integrate,waterState,immersion,limit} from '../worlds/physics.js'
import {inside} from './atlas.js'

const {max,min,abs,hypot,exp}=Math
export function newBody(){return {...velocity(),offset:0,grounded:false}}
export function traverse(s,v,i,dt,t,fly,solid){
 const fast=i.has('ShiftLeft')||i.has('ShiftRight')
 if(i.tap('Space')&&!v.swimming)v.buffer=.15
 integrate(dt,h=>{
   const wet=s.y<-.22
   if(v.grounded&&!wet)v.coyote=.115
   v.coyote=max(0,v.coyote-h);v.buffer=max(0,v.buffer-h)
   const target=wet?(fast?5.6:3.4):fly?(fast?30:12):fast?10.4:5.7
   propel(v,i,s.yaw,target,wet?4:fly?8:v.grounded?16:3.4,wet?3:fly?9:v.grounded?20:1.9,h)
   if(fly&&!wet){
     const thrust=(fast?18:9)*(i.has('Space')-i.has('KeyC'))
     v.vy+=(thrust-v.vy)*(1-exp(-h*11))
   }else if(v.buffer&&v.coyote){
     v.vy=8.25;v.buffer=v.coyote=0;v.grounded=false
   }else if(fly&&wet&&i.has('Space'))v.vy=min(8,v.vy+22*h)
   else immersion(s,v,i,h,t)
   for(const [axis,speed] of [['x','vx'],['z','vz']]){
     const shift=v[speed]*h
     if(abs(shift)<.000001)continue
     const x=s.x+(axis==='x'?shift:0),z=s.z+(axis==='z'?shift:0)
     if(!inside('loam',x,z)){v[speed]=0;continue}
     if(solid(x,s.y,z)){
       const edge=wet&&s.y>=-1.56&&!i.has('KeyC')
       const y=edge?1:Math.round(s.y)+1
       const step=(v.grounded&&!fly||edge)&&!solid(s.x,y,s.z)&&!solid(x,y,z)&&!solid(s.x,s.y+.79,s.z)
       if(!step){v[speed]=0;continue}
       v.offset=max(-1.08,v.offset+s.y-y)
       s.y=y;v.vy=0;v.grounded=true
     }
     s[axis]+=shift
   }
   const y=limit(s.y+v.vy*h,-5.1,58)
   if(solid(s.x,y,s.z)||y<=-5.1){
     if(v.vy<0){
       if(!v.grounded)v.impact=max(0,-v.vy-5)
       v.grounded=true
       s.y=y<=-5.1?-5.1:Math.round(s.y)
     }
     v.vy=0
   }else{
     s.y=y
     v.grounded=solid(s.x,s.y-.057,s.z)
   }
   waterState(s,v,-5.1,0,1.53)
   v.offset*=exp(-h*13);v.impact*=exp(-h*10)
   v.travel+=hypot(v.vx,v.vz)*h
 })
 s.vy=v.vy;s.swimming=v.swimming;s.submerged=v.submerged
 const bob=v.swimming?.033*Math.sin(t*2):v.grounded&&!fly?.026*Math.sin(v.travel*2.63):0
 return 1.53+v.offset+max(-.19,-v.impact*.017)+bob
}
