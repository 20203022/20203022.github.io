import {group,batch,random,cos,sin} from '../worlds/craft.js'
import {earth} from './nature.js'
import {atlas,clamp} from './atlas.js'

const {hypot,max,abs}=Math
const strips=atlas.airroute.sites
const outpost=strips.slice(2)
export const polar=[
  [0,-262,59],[155,-1060,178],[-106,-2340,302],[0,-4260,521],
  [-820,-6400,729],[370,-9050,766],[1260,-12600,819],[-968,-16650,757],
  [-478,-19760,649],[0,-22360,361],[0,-24100,163],[0,-24940,52]
]
// Mountain fields are deterministic across rendering, collision and atlas views.
const rnd=random(7631)
export const islands=[]
for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){
 const x=a*5650+Math.floor(rnd()*1960-980),z=b*5650+Math.floor(rnd()*1830-915)
 if(abs(x)<3500&&abs(z+1750)<6320)continue
 if(strips.some(([u,v])=>hypot(x-u,z-v)<3590))continue
 islands.push([x,z,690+1230*rnd(),228+282*rnd()])
}
for(const z of [-6000,-9700,-15300,-19200,-21800])for(const d of [-1,1])islands.push([d*(2090+rnd()*922),z,1240+rnd()*440,321+212*rnd()])

export function airfield(x,z,id){
 const dx=max(0,abs(x)-174),dz=max(0,abs(z)-457)
 const plain=12-hypot(dx,dz)*.092
 const a=x*(id%2?1:-1)-920,b=z+165
 const d=hypot(a*.94,b*.75)
 const ridge=max(-44,(685-d)*.49*(.82+.083*sin(b*.022)+.18*cos(a*.025)+.053*sin((x+z)*.057)))
 return max(-62,plain,ridge)
}
function wilderness(x,z,r,h){
 const distance=hypot(x,z)
 const sides=.93+.15*sin(5*Math.atan2(z,x))+.07*cos(7*Math.atan2(z,x))
 const g=.67+.105*sin(z*.012)+.096*cos(x*.019)+.062*sin(.023*(x+z))
 return max(-82,(sides-distance/r)*h*g)
}
export function outerHeight(x,z){
 let h=-100
 for(const [a,b,,,k] of outpost){
   if(abs(x-a)<2000&&abs(z-b)<2000)h=max(h,airfield(x-a,z-b,k))
 }
 for(const [a,b,r,v] of islands){
   if(abs(x-a)<r*1.27&&abs(z-b)<r*1.27)h=max(h,wilderness(x-a,z-b,r,v))
 }
 return h
}

export function airspace(ctx,airport){
 const sites=[]
 for(const [x,z,,en,id] of strips.slice(2)){
    const scene=group(ctx.scene,x,0,z)
    const hill=(u,v)=>airfield(u,v,id)
    const bed=earth({...ctx,scene},4070,142,hill)
    bed.material.color.set([0,0,0xe2edff,0xdfc1a7,0xddffdf,0xe3eff7,0xffcc92,0x95d9b9][id])
    airport(scene,ctx.models,0,en.toUpperCase(),hill)
    sites.push({scene,x,z})
 }
 const randomTree=random(191)
 for(const [x,z,r,h] of islands){
   const scene=group(ctx.scene,x,0,z)
   const bed=earth({...ctx,scene},max(3072,2.56*r),44,(u,v)=>wilderness(u,v,r,h))
   bed.material.color.setScalar(.67+.26*randomTree())
   if(h>370){
     const {add,finish}=batch(scene)
     for(let k=0;k<34;k++){
       const a=k*2.47,u=cos(a)*.41*r,v=sin(a)*.43*r
       const y=wilderness(u,v,r,h)
       add('stone','#7a7164',u,y,v,45,61,43,a)
     }
     finish()
   }
   sites.push({scene,x,z})
 }
 return s=>{
   for(const row of sites)row.scene.visible=hypot(s.x-row.x,s.z-row.z)<10100
 }
}

export function setFlight(s,n,approach=false){
 const [x,z]=strips[n]
 s.destination=n
 s.guide=true
 s.index=0;s.hits=0
 if(approach){
   Object.assign(s,{x,z:z+2730,y:295,air:true,landed:false,started:true,status:'active',velocity:57,throttle:.65,heading:0,vs:-2,roll:0,pitch:-.077,pan:0,tilt:0})
 }
 const distance=hypot(s.x-x,s.z-z)
 const tour=approach?[]:[[x,z+5940,744],[x,z+3810,446]]
 if(!approach&&!s.air)tour.unshift([0,-490,97],[0,-1560,268],[0,-3630,634])
 if(!approach&&s.air&&distance>5600)tour.unshift([s.x+(x-s.x)*.23,s.z+(z+5940-s.z)*.23,clamp(s.y+540,680,1120)])
 s.plan=[...tour,[x,z+1650,175],[x,z+660,52]]
}
