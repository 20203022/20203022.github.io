import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {approach,nearby,rayPick} from './src/trails/forage.js'
import {ride,mount,dismount,newMotion} from './src/trails/riding.js'
import {rigAnimal} from './src/trails/skeleton.js'
import {resetStride,stride} from './src/trails/gait.js'

const idle={x:0,z:0,dx:0,dy:0,has:()=>false,tap:()=>false}
const flat=()=>0
function trike(){
 const pet=new T.Group()
 const placeholder=new T.Mesh(new T.BoxGeometry(1,1,2))
 placeholder.position.set(0,.687,0)
 pet.scale.setScalar(3.58);pet.add(placeholder)
 const d={pet,kind:'pet',size:7.16,rest:0,rig:rigAnimal(pet,'pet',7.16)}
 resetStride(d)
 return d
}

for(const hz of [24,60]){
 test('stance stays planted and contact timing remains stable at '+hz+' Hz',()=>{
   const d=trike(),leg=d.rig.legs[1]
   let previous=null,contacts=0,stable=0,highest=0
   for(let n=0;n<3*hz;n++){
     const time=n/hz
     d.pet.position.z=time*2.4
     stride(d,flat,time,1/hz,0,0,()=>contacts++)
     d.pet.updateMatrixWorld(true)
     const toe=leg.paw.localToWorld(new T.Vector3(0,-leg.sole,0))
     assert.ok(toe.toArray().every(Number.isFinite))
     highest=Math.max(highest,toe.y)
     if(!leg.swinging&&time>1){
       if(previous&&toe.distanceTo(previous)<.022)stable++
       previous=toe
     }else previous=null
   }
   assert.ok(contacts>=9&&contacts<=14)
   assert.ok(highest>.12)
   assert.ok(stable>hz*.66,'most consecutive stance samples must stay within 22 mm')
 })
}

test('mount uses the actual animal position, camera orbit is independent of steering and dismounting into water starts swimming',()=>{
 const a=trike(),s={x:1,z:9,y:0,yaw:0},m=newMotion(),cam=new T.PerspectiveCamera()
 a.pet.position.set(2,0,6);a.pet.rotation.y=Math.PI
 mount(s,m,a,cam)
 assert.deepEqual([s.x,s.z],[2,6])
 const ground=(x,z)=>z<4?-1:1
 for(let j=0;j<60;j++)ride(s,m,{...idle,z:1,dx:3},1/60,true,ground)
 assert.equal(s.yaw,0)
 assert.ok(m.orbit>0)
 assert.ok(s.z<4)
 assert.ok(m.drive>0&&m.drive<11.82)
 assert.equal(dismount(s,m,cam,()=>9),false)
 assert.equal(s.riding,true)
 assert.equal(dismount(s,m,cam,()=>-4),true)
 assert.equal(s.swimming,true)
 assert.equal(m.body.swimming,true)
 assert.equal(s.riding,false)
})

test('pointer hits the visible object and manual steering cancels automatic approach',()=>{
 const cam=new T.PerspectiveCamera(60,1,.05,100)
 const items=[-5,-2].map(z=>{
   const g=new T.Mesh(new T.SphereGeometry(.5),new T.MeshBasicMaterial())
   g.position.z=z
   return {x:0,z,g}
 })
 assert.equal(rayPick(cam,{x:0,y:0},items),items[1])
 items[1].g.visible=false
 assert.equal(rayPick(cam,{x:0,y:0},items),items[0])
 const s={x:0,z:0,yaw:0}
 const m={order:{item:items[0],range:2,remaining:3}}
 assert.equal(approach(s,m,idle,.016).z,1)
 assert.equal(approach(s,m,{...idle,x:-1},.016).x,-1)
 assert.equal(m.order,null)
 assert.equal(nearby(s,items,()=>false),null)
})
