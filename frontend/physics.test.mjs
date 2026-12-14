import {test} from 'node:test'
import assert from 'node:assert/strict'
import {motor,velocity,waterState,resolve} from './src/worlds/physics.js'
import {newBody,traverse} from './src/trails/voxelMotion.js'
import {mouseLook} from './src/worlds/mouseLook.js'
import {drive} from './src/worlds/drive.js'

function keyboard(){
 const keys=new Set(),pressed=new Set()
 return {x:0,z:0,keys,pressed,has:k=>keys.has(k),tap:k=>pressed.has(k)}
}

for(const hz of [24,60,120]){
 test('swimmer has inertia, clamps at the seabed and automatically surfaces at '+hz+' Hz',()=>{
   const p={x:0,y:-1.18,z:0,yaw:0},v=velocity(),i=keyboard()
   let time=0
   waterState(p,v,-7)
   function advance(seconds){
     for(let n=0;n<seconds*hz;n++){
       time+=1/hz
       motor(p,v,i,1/hz,time,{height:()=>-7,valid:()=>true,pace:5,raft:true})
       assert.ok(p.y>=-7)
     }
   }
   i.z=1;advance(1)
   const stop=p.z
   i.z=0;advance(.2)
   assert.ok(p.z<stop-.21)
   i.keys.add('KeyC');advance(4)
   assert.ok(p.submerged&&p.y<=-6.9&&!p.sailing)
   v.oxygen=1
   advance(2.8)
   assert.ok(!p.submerged&&p.swimming&&v.oxygen>0)
 })
 test('a one-block wall stops flying at sprint speed at '+hz+' Hz',()=>{
   const s={x:.5,y:2,z:4,yaw:0},v=newBody(),i=keyboard()
   i.z=1;i.keys.add('ShiftLeft')
   const barrier=(x,y,z)=>z<.25&&z>-.75
   for(let j=0;j<hz;j++)traverse(s,v,i,1/hz,j/hz,true,barrier)
   assert.ok(s.z>=.25&&s.z<.57)
   assert.equal(v.vz,0)
 })
}
test('sliding keeps tangential momentum while restitution only affects the normal',()=>{
 const v={vx:-6,vz:9}
 assert.equal(resolve(v,1,0,.25),6)
 assert.deepEqual(v,{vx:1.5,vz:9})
 assert.equal(resolve(v,1,0,.25),0)
})
test('braking stops the car sooner than releasing the accelerator',()=>{
 function road(brake){
   const s={x:0,z:27,face:0,heading:0,steer:0,pace:17}
   for(let n=0;n<60;n++)drive(s,{z:0,x:0,action:brake},1/60)
   return s
 }
 assert.ok(road(false).pace>10)
 assert.equal(road(true).pace,0)
 assert.ok(road(true).z>road(false).z)
})
test('pointer lock follows browser confirmation and deliberately releasing does not trigger pause',()=>{
 const doc=new EventTarget()
 const canvas={ownerDocument:doc,style:{},requestPointerLock(){}}
 const notify=()=>doc.dispatchEvent(new Event('pointerlockchange'))
 doc.exitPointerLock=()=>{doc.pointerLockElement=null;notify()}
 let pauses=0
 const c=mouseLook(canvas,{allowed:()=>true,changed:()=>{},move:()=>{},escape:()=>pauses++})
 c.engage(true)
 assert.equal(c.locked(),false)
 doc.pointerLockElement=canvas;notify()
 assert.equal(c.locked(),true)
 c.toggle()
 assert.equal(pauses,0)
 c.toggle()
 doc.pointerLockElement=canvas;notify()
 doc.exitPointerLock()
 assert.equal(pauses,1)
 c.dispose()
})
test('denied mouse capture offers a separate follow state and returns the cursor',()=>{
 const doc=new EventTarget(),canvas={ownerDocument:doc,style:{},requestPointerLock(){throw Error('blocked')}}
 const c=mouseLook(canvas,{allowed:()=>true,changed:()=>{},move:()=>{},escape:()=>{}})
 c.engage(true)
 assert.equal(c.locked(),false)
 assert.equal(c.tracking,true)
 c.toggle()
 assert.equal(c.tracking,false)
 assert.equal(canvas.style.cursor,'')
 c.dispose()
})
