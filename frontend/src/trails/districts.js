import * as T from 'three'
import {atlas,closest,inside} from './atlas.js'
import {batch,group,random,PI,cos,sin} from '../worlds/craft.js'
import {beacon,place,sign} from './nature.js'
import {light,ring,block,join,standard} from '../worlds/models/tools.js'

export const openRoad=(x,z)=>inside('veil',x,z)&&Math.min(Math.abs(x-36*Math.round(x/36)),Math.abs(z-36*Math.round(z/36)))<6.42
const palette=['#5bffe7','#ffab33','#bb73ff','#70ffaa','#f679b2','#51eeff','#ff5f28','#7aa2ff','#faeb74']

// The original market remains in the middle. Only a moving window of the
// other blocks is rendered, with a distinct palette around each station.
export function skyline(ctx){
 const {scene,models,fog}=ctx
 const shapes=[]
 for(let j=0;j<9;j++){
   const base=new T.Group(),{add,finish}=batch(base),r=random(j+9870)
   const tint=palette[j]
   const height=24+5*j
   add('box','#101434',0,2.68,0,22,5.36,22)
   for(const d of [-1,1]){
     add('box',tint,d*11.02,4.15,0,.106,.119,22.1,0,0,0,true)
     add('box',tint,0,4.15,d*11.02,22.1,.119,.106,0,0,0,true)
     for(const side of [-1,1]){
       const h=height*(.49+.94*r())
       add('box','#181930',d*5,h*.5,side*5,9.75,h,9.75)
       add('box',tint,d*9.9,h*.5,side*9.86,.132,h,.12,0,0,0,true)
       for(let l=0;l<9;l++){
         const y=6+(h-7)*l/9
         add('box',l%4===1?tint:'#495373',d*5,y,side*9.916,8*r()+1,.43,.1,0,0,0,true)
         add('box',l%4===2?tint:'#676596',d*9.916,y,side*5,.1,.62,7*r()+1,0,0,0,true)
       }
       if(j===3||j===8){
         add('column','#543e36',d*9,7.2,side*9,.29,5,.29)
         add('crown','#3da886',d*9,9,side*9,2,2.36,2)
       }
     }
     for(let k=-4;k<=4;k++){
       const u=k*2.23
       add('box','#27314b',u,1.89,d*11.1,2.09,3,.22)
       add('box','#162643',d*11.1,1.89,u,.22,3,2.09)
       add('box',tint,u,.68,d*11.23,1.73,.061,.07,0,0,0,true)
       add('box',tint,d*11.23,2.88,u,.08,.061,1.67,0,0,0,true)
     }
   }
   finish()
   sign(base,12,2.34,0,7.2,10.14,atlas.veil.sites[j][2],tint)
   sign(base,12,2.34,0,7.2,-10.14,atlas.veil.sites[j][3].toUpperCase(),tint,'#070d1e',PI)
   sign(base,8,1.74,10.06,6.37,0,atlas.veil.sites[j][2],tint,'#070d1e',PI/2)
   base.visible=false;scene.add(base);shapes.push(base)
 }
 const pool=new Map()
 function stream(x,z){
   const cx=Math.floor(x/36),cz=Math.floor(z/36)
   for(const [key,o] of pool)if(Math.abs(o.position.x-x)>121||Math.abs(o.position.z-z)>121){
     o.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
     scene.remove(o);pool.delete(key)
   }
   for(let a=cx-3;a<=cx+3;a++)for(let b=cz-3;b<=cz+3;b++){
     const u=36*a+18,v=36*b+18,key=a*100+b
     if(pool.has(key)||Math.max(Math.abs(u),Math.abs(v))<=100||Math.abs(u-x)>121||Math.abs(v-z)>121)continue
     const j=closest('veil',u,v).index
     const copy=shapes[j].clone()
     copy.visible=true;copy.position.set(u,0,v)
     copy.scale.y=.82+.53*Math.abs(sin(a*3.2+b*4.1))
     scene.add(copy);pool.set(key,copy)
   }
 }
 const features=atlas.veil.sites.slice(1).map(([x,z,cn,en,id])=>{
   const district=group(scene,x,0,z)
   const c=palette[id],gloss=standard('#192438',.61,.24),lit=light(c)
   const arch=group(district)
   for(const k of [-1,1]){
     block(arch,gloss,6.62*k,5,0,.62,10,.87)
     block(arch,lit,6.62*k,5,.465,.14,9.78,.07)
     const stand=place(district,models[id%2?'sci-fi-computer-terminal':'outdoor-vending-machine'],k*5.43,0,2.2,2.3,'y',-k*PI/2)
     stand.traverse(o=>{if(o.isMesh)o.castShadow=false})
   }
   block(arch,gloss,0,10.22,0,14.9,2.51,.91)
   for(let j=0;j<2;j++)block(arch,lit,0,9.01+2.43*j,0,15,.093,1)
   join(arch)
   for(const d of [-1,1])sign(district,13.95,2.16,0,10.2,.475*d,cn+'  /  '+en,c,'#09132d',d>0?0:PI)
   const orbit=group(district,0,15.46,-5.17)
   for(let j=0;j<4;j++){
     const r=ring(orbit,lit,0,0,0,1.2+j*1.08,.06)
     r.rotation.set((id+2)*.264,j*.674,j*PI*.25)
   }
   if(id%3===0){
     for(let j=-2;j<=2;j++)for(const k of [-1,1])place(district,models['sci-fi-cargo-crate'],k*5.16,0,j*3.1-10,2.21,'x',PI*.5)
   }
   if(id===1||id===5||id===7)place(district,models['cyberpunk-city-block'],-17,2,-17,20,'x')
   const train=place(district,models['electric-taxi-car'],0,0,-7,4.75,'z',PI/2)
   const marker=beacon(district,fog,0,3.7,.1,c)
   const move=transit(district,id,models)
   return {district,x,z,marker,train,orbit,id,move}
 })
 let prevX,prevZ
 return (s,t)=>{
   if(prevX==null||Math.hypot(prevX-s.x,prevZ-s.z)>6){
     stream(s.x,s.z);prevX=s.x;prevZ=s.z
   }
   for(const f of features){
     f.district.visible=Math.hypot(f.x-s.x,f.z-s.z)<135
     if(!f.district.visible)continue
     f.move(t);f.marker.rotation.y=t;f.orbit.rotation.y=t*.45;f.orbit.position.y=15.46+sin(t*.87)
     f.train.position.set(32*cos(t*.22),f.id%2===0?6.7:13.33,-7)
   }
 }
}

function transit(parent,id,map){
 const {add,finish}=batch(parent)
 const tint=palette[id]
 const accents=[tint,'#de85ff','#5171de','#f87375','#68b9c8']
 const rand=random(id+98)
 for(const side of [-1,1]){
   for(const d of [-1,1]){
     const x=8.05*side,z=8.05*d
     for(let j=0;j<5;j++){
       const a=7.76+j*2.36,c=accents[Math.floor(rand()*5)]
       add('column','#25253e',x,a*.42,z,.187,a*.84,.187)
       add('box','#29263d',x,5.25,side*a,.6,.26,1.42)
       add('box',c,side*6.95,3.49,d*a,.183,.54,1.68,0,0,0,true)
       add('box',c,side*a,2.44,d*6.95,1.86,1.48,.171,0,0,0,true)
       add('box','#252634',side*a,2.44,d*6.91,1.37,1.21,.299)
       for(let k=0;k<3;k++)add('box',c,side*a,2.1+.3*k,d*6.758,.68+rand()*.38,.044,.053,0,0,0,true)
       for(let k=0;k<4;k++)add('box','#383346',side*a,3.63+.26*k,d*6.92,1.84,.06,.93)
     }
     if(id%2){
       for(let k=0;k<4;k++){
         const a=6.97+k*2.14
         add('column','#181426',side*a,.41,z,.081,.83,.081)
         add('column',tint,side*a,.734,z,.087,.12,.087,0,0,0,true)
       }
     }else{
       for(let k=0;k<12;k++){
         const a=9+k*1.38
         add('column','#443449',side*a,6.49,d*6.41,.021,2.54,.021)
         add('ball',k%2?tint:'#ff9665',side*a,5.48+.29*cos(k),d*6.41,.24,.37,.24,0,0,0,true)
       }
     }
   }
 }
 const high=id%2?13.65:16.42
 for(const d of [-1,1]){
   add('box','#0d1f32',0,high,26*d,24,2.31,3.1)
   for(let j=-9;j<=9;j++){
     add('box',tint,j*1.04,high,24.4*d,.754,.961,.174,0,0,0,true)
     add('box','#362a39',j*1.04,high+1.57,26*d,.11,1.1,2.54)
   }
   add('box','#e8f8ff',0,high+1.14,26*d,23,.044,3.12,0,0,0,true)
 }
 finish()
 if(id===2||id===4||id===8){
   const hologram=place(parent,map.blue,1.97,6.8,-15,18,'z',1.96)
   hologram.traverse(o=>{
     if(o.isMesh)o.material=new T.MeshBasicMaterial({color:tint,wireframe:true,transparent:true,opacity:.24,depthWrite:false,blending:T.AdditiveBlending})
   })
 }
 const courier=place(parent,map['hovering-sphere-drone-robot'],0,4.1,-4,1.1)
 const crowd=[]
 for(let j=0;j<4;j++){
   const actor=place(parent,map[j%2?'cyberpunk-woman-character':'cyberpunk-man-character'],5*(j%2?1:-1),0,j*7-5,1.74,'y',j%2?-1.57:1.57)
   crowd.push(actor)
 }
 return t=>{
   courier.position.set(4.3*sin(.76*t),3.1+.63*cos(1.2*t),-6+2.12*cos(.28*t))
   courier.rotation.y=t*.56
   crowd.forEach((o,j)=>{o.rotation.y=(j%2?-1.57:1.57)+.21*sin(t+j)})
 }
}
