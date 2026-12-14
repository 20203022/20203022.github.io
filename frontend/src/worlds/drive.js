import {clamp,damp,abs,sin,cos,smoothTurn} from './craft.js'
import {integrate} from './physics.js'

const distanceToRoad=n=>n-64*Math.round(n/64)
const {min,max,sign}=Math
function impact(s,nx,nz){
 const vx=sin(s.heading)*s.pace,vz=-cos(s.heading)*s.pace
 const incoming=-(vx*nx+vz*nz)
 if(incoming<=0)return
 s.collision||=abs(s.pace)>6
 s.shock=max(s.shock||0,min(1,incoming/18))
 // Scrub a little along the wall and rebound only the normal component.
 const x=.93*(vx+1.18*nx*incoming),z=.93*(vz+1.18*nz*incoming)
 const direction=sign(s.pace)
 s.pace=direction*Math.hypot(x,z)
 s.heading=Math.atan2(direction*x,-direction*z)
}

export function drive(s,i,dt){
 if(dt<=0)return
 const brake=i.action,circuit=i.circuit
 const vmax=circuit?i.boost?39:25:i.boost?52:35
 s.collision=false
 integrate(dt,h=>{
   const speed=abs(s.pace),opposing=i.z*s.pace<0
   s.shock=damp(s.shock||0,0,10,h)
   const target=i.z>=0?vmax*i.z:12*i.z
   const old=s.pace
   if(brake&&(!i.z||!i.x)||opposing){
     s.pace=sign(s.pace)*max(0,speed-(brake?23:16)*h)
   }else if(!i.z)s.pace=sign(s.pace)*max(0,speed-(1.19+.0043*speed*speed)*h)
   else{
     const motor=circuit?i.boost?37:24:i.boost?18:11.2
     const goal=brake?target*.54:target
     s.pace+=clamp((goal-s.pace)*1.89,-21,motor)*h
   }
   s.steer=damp(s.steer,i.x||0,14,h)
   const grip=brake?(circuit?6.9:3.5):10.4
   const limit=brake?(circuit?3.38:2.48):circuit?2.08:1.63
   const steerRate=min(limit,abs(s.pace)*.173)*s.steer*sign(s.pace)
   s.face+=steerRate*h
   s.heading+=smoothTurn(s.heading,s.face)*(1-Math.exp(-grip*h))
   s.slip=smoothTurn(s.heading,s.face)
   s.roll=damp(s.roll||0,clamp(steerRate*s.pace*.0024,-.073,.073),6.1,h)
   s.pitch=damp(s.pitch||0,clamp((s.pace-old)/h*.0019,-.068,.048),7,h)
   let x=s.x+sin(s.heading)*s.pace*h,z=s.z-cos(s.heading)*s.pace*h
   const x0=circuit?-7.3:-202,x1=circuit?135.3:202,maxZ=circuit?71.3:202
   if(x<x0||x>x1){impact(s,x<x0?1:-1,0);x=clamp(x,x0,x1)}
   if(abs(z)>maxZ){impact(s,0,-sign(z));z=clamp(z,-maxZ,maxZ)}
   if(abs(distanceToRoad(x))>8.69&&abs(distanceToRoad(z))>8.69){
     if(abs(distanceToRoad(s.x))<=8.69){impact(s,sign(s.x-x),0);x=s.x}
     else {impact(s,0,sign(s.z-z));z=s.z}
   }
   s.x=x;s.z=z
 })
}
