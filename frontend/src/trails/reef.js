import * as T from 'three'
import {reefFish,blade} from './shoal.js'
import {batch,random,cos,sin,TAU,glow,group} from '../worlds/craft.js'
import {ell,standard} from '../worlds/models/tools.js'

// The three shells follow the actual slope of the western cove.
export const beds=[[-37,17],[-44,8],[-47,-5]]
export function reef(scene,land,fog,blocks=false){
 const depth=blocks?-5.16:-8.02
 const original=scene.background,mist=scene.fog
 const water=new T.FogExp2(0x08637a,.062),bed=new T.Mesh(new T.PlaneGeometry(5400,5400),new T.MeshStandardMaterial({color:blocks?'#839286':'#a69774'}))
 bed.position.y=depth;bed.rotation.x=-Math.PI/2;bed.receiveShadow=true;scene.add(bed)
 const clock={value:0},sea=group(scene),rng=random(814),{add,finish}=batch(sea,{blade})
 const scatter=blocks?190:880
 for(let j=0;j<scatter;j++){
   const x=blocks?rng()*84-42:-29-rng()*62,z=blocks?rng()*16-8:68*rng()-30
   const y=land(x,z)
   if(y>-.96||beds.some(([a,b])=>Math.hypot(x-a,z-b)<1.81))continue
   const h=.106+rng()**3*.66
   add(blocks?'box':'stone',j%2?'#486660':'#55746a',x,y-.11,z,h*1.83,h,h*1.28,j)
   for(let k=0;k<7;k++){
     const a=TAU*k/7+j,d=.18*rng()
     const green=j%4!==0
     const length=(green?.52:.26)*(.38+rng()*1.55)
     add(blocks?'box':green?'blade':'taper',green?k%2?'#4c9d68':'#2b8967':k%2?'#ce6f58':'#e6a358',
       x+d*sin(a),y+h*.54+.23*length,z+d*cos(a),green?.052:.043,length,green?.043:.052,a,(rng()-.5)*.68,.1+.58*rng())
   }
 }
 finish()
 const fish=reefFish(clock,blocks,blocks?42:88)
 fish.frustumCulled=false;sea.add(fish)
 const o=new T.Object3D()
 const school=Array.from({length:fish.count},(_,k)=>{
   fish.setColorAt(k,new T.Color([0x8bdddb,0xfab054,0x68aae3,0xd8f1ed][Math.floor(k/(fish.count/4))]))
   return [rng()*10,rng()*3.2,rng()*4.1,.64+rng()*.78]
 })
 const pearls=blocks?[]:beds.map(([x,z])=>{
   const y=land(x,z)+.28
   const shell=group(scene,x,y,z)
   const m=standard('#c77c77',.21,.42)
   for(let j=-4;j<=4;j++){
     const a=.12*j
     ell(shell,m,.61*sin(a),0,.35*cos(a),.135,.081,.57,12).rotation.y=a
     ell(shell,m,.61*sin(a),.32,.072*cos(a),.135,.085,.514,12).rotation.set(1.11,a,0)
   }
   const pearl=ell(shell,standard('#fff4dc',.11,.21,{emissive:0x78988e}),0,.218,.426,.202,.202,.202)
   const halo=glow(shell,fog,'#76fffa',0,.26,.424,1.8,1.8,.36)
   return {x,y,z,shell,pearl,halo}
 })
 const dust=new T.BufferGeometry()
 const dots=new T.Float32BufferAttribute(new Float32Array(660*3),3)
 dust.setAttribute('position',dots)
 const bubbles=new T.Points(dust,new T.PointsMaterial({size:.036,transparent:true,depthWrite:false,color:0xc4ffff,opacity:.6}))
 bubbles.frustumCulled=false;sea.add(bubbles)
 const seeds=Array.from({length:660},()=>[rng()*20-10,rng()*13,rng()*20-10])
 const light=new T.HemisphereLight(0x88eeff,0x183865,1.55)
 sea.add(light)
 const active=()=>pearls.filter(p=>p.pearl.visible)
 function update(camera,t){
   clock.value=t
   const below=camera.position.y<0
   scene.fog=below?water:mist
   scene.background=below?water.color:original
   scene.userData.diving=below
   sea.visible=below
   for(const p of pearls){
     p.shell.visible=below
     p.halo.material.opacity=p.pearl.visible?.51+.19*sin(t*3):0
   }
   if(!below)return
   const cam=camera.position
   water.density=.051+.0031*Math.min(-cam.y,10)
   seeds.forEach(([x,y,z],j)=>dots.setXYZ(j,cam.x+x+.13*sin(t+j),-13+(t*(.25+j%4*.31)+y)%13,cam.z+z))
   dots.needsUpdate=true
   school.forEach(([u,v,w,scale],j)=>{
     const a=t*.32+Math.floor(j/(fish.count/4))*1.54+u*.093
     const x=(blocks?0:-42)+10*sin(a)+w-2,z=(blocks?0:5)+(blocks?1.24:12)*cos(a)+u*.56
     const y=-.63-v+.16*cos(a*4)
     const show=y>land(x,z)+.32
     const yaw=a+Math.PI/2+.066*sin(t*5+u)
     o.position.set(x,y,z);o.rotation.set(0,yaw,.07*sin(a*3))
     o.scale.set(.052,.108,.265).multiplyScalar(show?scale:0);o.updateMatrix()
     fish.setMatrixAt(j,o.matrix)
   })
   fish.instanceMatrix.needsUpdate=true
 }
 function next(s){
   return active().sort((a,b)=>Math.hypot(s.x-a.x,s.z-a.z)-Math.hypot(s.x-b.x,s.z-b.z))[0]
 }
 function harvest(s){
   const p=next(s)
   if(!p||!s.submerged||Math.hypot(p.x-s.x,p.z-s.z,p.y-s.y-1.29)>2.46)return false
   p.pearl.visible=false
   return true
 }
 return {update,harvest,next,count:()=>pearls.length-active().length,reset(){for(const p of pearls)p.pearl.visible=true}}
}
