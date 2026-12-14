import * as T from 'three'
import {TAU,clamp,damp,smoothTurn,sin,cos} from '../worlds/craft.js'
import {plant,expression} from './skeleton.js'

const {abs,hypot,max,min,atan2}=Math
const point=new T.Vector3(),local=new T.Vector3(),inverse=new T.Quaternion()
const ease=x=>x*x*(3-2*x)

// Stride is measured in model units. A walk has four beats, a trot
// alternates diagonal pairs, and the raptor has a short aerial phase.
const profiles={
 pet:{stride:.96,rate:2.87,duty:.65,lift:.089},
 long:{stride:.68,rate:1.09,duty:.72,lift:.056},
 fast:{stride:1.04,rate:3.95,duty:.55,lift:.136}
}
export function resetStride(d){
 d.cycle=d.gaze=d.speed=d.bank=d.turn=d.gallop=d.bob=0
 d.previous=null
 for(const foot of d.rig.legs)foot.initial=false
}

function contactPoint(out,leg,d,land,seconds){
 const yaw=d.pet.rotation.y+d.turn*seconds
 const a=sin(yaw),b=cos(yaw),scale=d.rig.scale
 const x=leg.paw.origin.x*scale,z=leg.paw.origin.z*scale
 out.x=d.pet.position.x+d.vx*seconds+x*b+z*a
 out.z=d.pet.position.z+d.vz*seconds+z*b-x*a
 out.y=land(out.x,out.z)
 return out
}

// Once a foot lands its target stays in world coordinates until toe-off.
// Only the swinging foot predicts where the turning body will be next.
function stepFoot(d,leg,dt,land,rate,duty,lift,moving,onStep){
 const yaw=d.pet.rotation.y
 const offset=(leg.side<0?.5:0)+(leg.front?.25+.25*d.gallop:0)
 const phase=(d.cycle+offset)%1
 const swing=phase>=duty
 const foot=leg.current
 if(!leg.initial){
   contactPoint(foot,leg,d,land,0)
   leg.anchor.copy(foot);leg.start.copy(foot)
   leg.initial=true;leg.swinging=false;leg.contactYaw=yaw
 }
 if(!moving){
   contactPoint(point,leg,d,land,0)
   foot.lerp(point,1-Math.exp(-dt*11))
   leg.contactYaw+=smoothTurn(leg.contactYaw,yaw)*(1-Math.exp(-dt*8))
   leg.swinging=false;leg.anchor.copy(foot)
   return
 }
 if(swing){
   if(!leg.swinging){
     leg.start.copy(foot);leg.end.copy(foot);leg.startYaw=leg.contactYaw
   }
   const u=(phase-duty)/(1-duty)
   const future=(1-phase+duty*.5)/rate
   contactPoint(point,leg,d,land,future)
   leg.end.lerp(point,leg.swinging?1-Math.exp(-dt*21):1)
   foot.lerpVectors(leg.start,leg.end,ease(u))
   foot.y+=sin(u*Math.PI)*lift*d.rig.scale
   leg.contactYaw=leg.startYaw+smoothTurn(leg.startYaw,yaw+d.turn*future)*ease(u)
 }else{
   if(leg.swinging){
     leg.anchor.copy(leg.end)
     onStep?.(leg.anchor,d.kind)
   }
   // Limit reach during abrupt stops or reversal on steep ground.
   contactPoint(point,leg,d,land,0)
   const range=hypot(point.x-leg.anchor.x,point.z-leg.anchor.z)
   const safe=d.rig.scale*(d.kind==='long'?.224:.317)
   if(range>safe){
     leg.anchor.lerp(point,1-safe/range)
     leg.anchor.y=land(leg.anchor.x,leg.anchor.z)
   }
   foot.copy(leg.anchor)
 }
 leg.swinging=swing
}

export function stride(d,land,t,dt,nod=0,attention=0,onStep){
 const {pet,kind,rig}=d,{legs,scale,spec}=rig
 const cfg=profiles[kind],yaw=pet.rotation.y,pos=pet.position
 if(dt<=0&&d.previous)return
 const init=!d.previous||hypot(pos.x-d.previous.x,pos.z-d.previous.z)>3
 if(init){
   d.previous={x:pos.x,z:pos.z,yaw}
   for(const leg of legs)leg.initial=false
 }
 d.vx=init?0:(pos.x-d.previous.x)/dt;d.vz=init?0:(pos.z-d.previous.z)/dt
 const spin=init?0:smoothTurn(d.previous.yaw,yaw)/dt
 d.turn=damp(d.turn,clamp(spin,-3,3),12,dt)
 Object.assign(d.previous,{x:pos.x,z:pos.z,yaw})
 const speed=hypot(d.vx,d.vz),effort=max(speed,abs(d.turn)*scale*.36)
 const moving=effort>.026&&!init
 const power=clamp(effort/(scale*.89),0,1)
 d.gallop=damp(d.gallop,kind==='long'?0:T.MathUtils.smoothstep(speed/scale,.71,1.69),6.3,dt)
 const rate=min(cfg.rate,.28+effort/(scale*cfg.stride))
 const duty=cfg.duty-d.gallop*.18
 if(moving)d.cycle+=rate*dt
 const phase=d.cycle*TAU
 let fore=0,aft=0,port=0,starboard=0,ground=0
 for(const leg of legs){
   stepFoot(d,leg,dt,land,rate,duty,cfg.lift*(.54+.64*power),moving,onStep)
   const h=contactPoint(point,leg,d,land,0).y
   ground+=h
   if(leg.front)fore+=h
   else aft+=h
   if(leg.side<0)port+=h
   else starboard+=h
 }
 ground/=legs.length
 const front=legs.length===4?atan2(fore-aft,2*scale*(legs[1].paw.origin.z-legs[0].paw.origin.z)):
   atan2(land(pos.x+.42*sin(yaw),pos.z+.42*cos(yaw))-land(pos.x-.42*sin(yaw),pos.z-.42*cos(yaw)),.84)
 const side=atan2(starboard-port,legs.length*scale*legs[0].paw.origin.x)
 const sway=sin(phase)*power
 const weight=-.022-.016*power+.021*power*cos(2*phase-.48)+.004*sin(1.66*t+d.rest)
 const lean=clamp(d.turn*speed*.011,-.14,.14)
 const swim=d.swim||0
 const pitch=-clamp(front,-.38,.38)+.017*power*sin(2*phase)+.043*nod-swim*(.126+.033*sin(3.7*t+d.rest))
 const roll=clamp(side,-.28,.28)+.029*sway+lean+.033*swim*cos(3.7*t+d.rest)
 const blend=init?1:1-Math.exp(-dt*14)
 pet.rotation.order='YXZ'
 pet.rotation.x+=(pitch-pet.rotation.x)*blend;pet.rotation.z+=(roll-pet.rotation.z)*blend
 d.bob=weight*scale
 d.base=init?ground:damp(d.base,ground,21,dt)
 pos.y=d.base+d.bob
 inverse.copy(pet.quaternion).invert()
 for(const leg of legs){
   const foot=leg.current,k=.066*scale
   const dx=sin(leg.contactYaw)*k,dz=cos(leg.contactYaw)*k
   const grade=(x,z)=>clamp(atan2(land(foot.x+x,foot.z+z)-land(foot.x-x,foot.z-z),2*k),-.48,.48)
   local.copy(foot).sub(pos)
   local.y+=(leg.sole-.009)*scale
   local.applyQuaternion(inverse).multiplyScalar(1/scale)
   local.y+=spec.floor
   plant(leg,local,-grade(dx,dz),grade(dz,-dx),inverse)
 }
 expression(d,t,dt,power,clamp(d.turn*.6,-1,1),nod,attention)
}

export function soar(d,t){
 const {pet,rest,rig}=d
 const a=rest+t*.171+.037*sin(t*.57+rest),b=2*a+rest
 const x=(35+4.7*sin(rest))*cos(a),z=(32+4.1*cos(rest))*sin(a)-9
 const flap=.12+.88*T.MathUtils.smoothstep(sin(b*1.77),-.58,.34)
 const beat=t*(5.57+.46*sin(rest))+rest*1.86
 pet.position.set(x,15+3*sin(b)+cos(rest)*2-.17*flap*cos(beat),z)
 pet.rotation.set(-.177*cos(b),atan2(-34*sin(a),32*cos(a)),.19+.121*sin(b-.23),'YXZ')
 for(const wing of rig.wings){
   const side=wing.side
   wing.arm.rotation.z=side*(-.47+.56*flap*sin(beat))
   wing.fore.rotation.z=side*(-.128+.282*flap*sin(beat-.83))
   wing.tip.rotation.z=side*(-.027+.192*flap*sin(beat-1.37))
   wing.fore.rotation.y=side*(.084+.11*flap*cos(beat))
 }
 rig.neck.rotation.x=.137*cos(b)
 rig.head.rotation.y=.15*sin(t*.85+rest)
}
