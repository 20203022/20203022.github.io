import {clamp,damp,abs,exp,sin,cos,smoothTurn} from './craft.js'
const distanceToRoad=n=>n-64*Math.round(n/64)
export function drive(s,i,dt){
 if(dt<=0)return
   const brake=i.action,vmax=i.circuit?(i.boost?39:25):i.boost?52:35
   s.collision=false
   s.pace=damp(s.pace,i.z>=0?vmax*i.z:12*i.z,brake?i.circuit?2.34:3:i.z?1.8:.84,dt)
   s.steer=damp(s.steer,i.x,11,dt)
   s.face+=s.steer*dt*(brake?i.circuit?3.46:2.65:i.circuit?2.08:1.72)*clamp(abs(s.pace)/6,0,1)*(s.pace<0?-1:1)
   s.heading+=smoothTurn(s.heading,s.face)*(1-exp(-dt*(brake?i.circuit?6:2.8:8)))
   let x=clamp(s.x+sin(s.heading)*s.pace*dt,-202,202),z=clamp(s.z-cos(s.heading)*s.pace*dt,-202,202)
   if(i.circuit){
     // Keep the car inside the four outside guard rails, including fast turns.
     if(x < -7.3 || x>135.3 || z < -71.3 || z>71.3){
       x=clamp(x,-7.3,135.3);z=clamp(z,-71.3,71.3)
       s.collision=abs(s.pace)>6
       s.pace*=.51
     }
   }
   if(abs(distanceToRoad(x))>8.69&&abs(distanceToRoad(z))>8.69){
    if(abs(distanceToRoad(s.x))<=8.69)s.z=z
    else s.x=x
    s.collision ||=abs(s.pace)>6;s.pace*=.78
   }else{s.x=x;s.z=z}
}
