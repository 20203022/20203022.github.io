import * as T from 'three'
import {cos,sin,clamp,damp,smoothTurn} from '../worlds/craft.js'
import {stride,soar,resetStride} from './gait.js'

const {atan2,min,max,abs}=Math

// Restore the same herd after a restart, including any animals on the outer islands.
export function resetHerd(animals,land){
 for(const d of animals){
   const yaw=d.kind==='pet'?-1.01:d.kind==='fast'?Math.PI:d.rest
   d.pet.position.set(d.x,land(d.x,d.z),d.z)
   d.pet.rotation.set(0,yaw,0,'YXZ')
   d.feed=0;d.swim=0;d.state='rest';d.next=0;d.path=d.rest
   resetStride(d)
 }
}

function steer(d,x,z,speed,rate,dt,land){
 const o=d.pet,p=o.position,yaw=o.rotation.y
 const diff=smoothTurn(yaw,atan2(x-p.x,z-p.z))
 o.rotation.y+=clamp(diff,-rate*dt,rate*dt)
 const drive=speed*clamp(1-abs(diff)*.52,.04,1)
 d.speed=damp(d.speed,drive,d.kind==='long'?1.38:4.3,dt)
 const px=p.x+sin(o.rotation.y)*d.speed*dt,pz=p.z+cos(o.rotation.y)*d.speed*dt
 if(land(px,pz)<-.53&&land(px,pz)<land(p.x,p.z)){
   d.path+=dt
   d.speed=0
 }else{
   p.x=px;p.z=pz
 }
}

export function herd({animals,friend,player,land,rest,observer,time:t,dt,distance,onStep,onAttack}){
 for(const d of animals){
   const o=d.pet,p=o.position
   if(d.kind==='wing'){soar(d,t);continue}
   const range=distance(p)
   if(range>130&&d!==friend){
     d.shade.hide()
     continue
   }
   const gaze=smoothTurn(o.rotation.y,atan2(player.x-p.x,player.z-p.z))
   let nod=0,attention=0
   if(d===friend){
     if(player.riding){
       p.x=player.x;p.z=player.z;o.rotation.y=Math.PI-player.yaw
       d.state='ridden'
     }else if(player.trust===3&&range>5.1&&range<65&&!player.sailing){
       d.state='follow'
       steer(d,player.x,player.z,min(5,(range-4.6)*1.74),1.27,dt,land)
     }else{
       d.speed=0
       d.state=d.feed>0?'feed':'rest'
       if(range<12){
         attention=gaze
         if(range>3.63&&abs(gaze)>.27)o.rotation.y+=clamp(gaze,-dt*.54,dt*.54)
       }
       nod=.33*max(0,sin(.71*t-1.3))**4
       if(d.feed>0){
         nod=sin(Math.PI*d.feed)
         attention*=.65
         d.feed=max(0,d.feed-dt*1.17)
       }
     }
   }else if(d.kind==='fast'){
     // Slow down before biting and disengage after contact, rather than
     // running straight through the player and spinning on the spot.
     const hunt=!observer&&!rest&&!player.sailing&&!player.swimming&&range<(d.state==='chase'?21:16)
     if(d.next>t){
       d.state='recover';nod=-.22
       steer(d,d.x,d.z,2.2,3.5,dt,land)
     }else if(hunt){
       d.state='chase'
       steer(d,player.x,player.z,clamp((range-1.62)*3.25,.11,6.19),4.1,dt,land)
       attention=gaze
       if(range<2.37&&abs(gaze)<.63){
         d.next=t+1.43
         onAttack(true)
       }else onAttack(false)
     }else{
       d.state='patrol'
       d.path+=dt*.25
       steer(d,d.x+7.4*cos(d.path),d.z+6.8*sin(d.path),2.08,2.74,dt,land)
     }
   }else{
     const grazing=sin(.313*t+d.rest)>.65
     d.state=grazing?'graze':'walk'
     d.path+=dt*(grazing?.021:.119)
     const r=d.kind==='long'?6.8:4.4
     steer(d,d.x+.67*r*cos(d.path),d.z+r*sin(d.path),grazing?0:.99,d.kind==='long'?.36:.66,dt,land)
     nod=.53*T.MathUtils.smoothstep(sin(.313*t+d.rest),.46,.97)
     attention=range<11?gaze:.28*sin(t*.42+d.rest)
   }
   const immersed=d.kind==='pet'&&land(p.x,p.z)<-1.04
   const seabed=(x,z)=>max(-2.2,land(x,z))
   stride(d,immersed?seabed:land,t,dt,nod,attention,range<24&&!immersed?onStep:null)
   d.swim=damp(d.swim,immersed?T.MathUtils.smoothstep(-land(p.x,p.z),1.04,2.2):0,6,dt)
   if(d.swim>.01){
     const beat=t*3.7+d.rest
     o.position.y+=.096*sin(beat)*d.swim
     for(const leg of d.rig.legs){
       const phase=beat+leg.side*Math.PI/2+(leg.front?Math.PI:0)
       leg.hip.rotation.x+=.44*sin(phase)*d.swim
       leg.knee.rotation.x+=.46*cos(phase)*d.swim
     }
     d.rig.neck.rotation.x-=.134*d.swim
   }
   if(immersed)d.shade.hide()
   else d.shade(p,o.rotation.y)
 }
}

// A single fixed-size particle buffer handles footfalls and gathering.
export function debris(scene){
 const n=132,positions=new Float32Array(n*3),colors=new Float32Array(n*3),velocity=new Float32Array(n*3),life=new Float32Array(n)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(positions,3))
 geo.setAttribute('color',new T.BufferAttribute(colors,3))
 const particles=new T.Points(geo,new T.PointsMaterial({size:.057,transparent:true,opacity:.72,depthWrite:false,vertexColors:true}))
 scene.add(particles);particles.frustumCulled=false
 let next=0
 const tone=new T.Color()
 function burst(p,color,count,strength){
   for(let j=0;j<count;j++){
     const k=next++%n
     positions.set([p.x,p.y+.058,p.z],3*k)
     velocity.set([(Math.random()-.5)*strength,(.45+Math.random()*.65)*strength,(Math.random()-.5)*strength],3*k)
     life[k]=.12+.19*Math.random()
     tone.setHex(color).multiplyScalar(.62+.77*Math.random()).toArray(colors,3*k)
   }
   geo.attributes.color.needsUpdate=true
 }
 function draw(dt){
   let any=false
   for(let k=0;k<n;k++){
     if(life[k]<=0){positions[3*k+1]=-500;continue}
     life[k]-=dt
     velocity[3*k+1]-=dt*8.7
     for(let j=3*k;j<3*k+3;j++)positions[j]+=velocity[j]*dt
     any=true
   }
   particles.visible=any
   geo.attributes.position.needsUpdate=true
 }
 return {draw,burst,clear(){life.fill(0)}}
}
