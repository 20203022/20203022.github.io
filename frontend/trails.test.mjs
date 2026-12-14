import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {packs} from './src/trails/engine.js'
import {island,geometry,hitBlock} from './src/trails/loam.js'
import {departure,fly,route} from './src/trails/airroute.js'
import {press,puzzle,passable} from './src/trails/veil.js'
import {survive} from './src/trails/wildtide.js'
import {dropScene} from './src/worlds/craft.js'

test('voxel mining exposes the next face and persists edits without erasing the tower',()=>{
 const w=island()
 const ray=hitBlock(w,{x:.5,y:4.5,z:11.5},{x:0,y:0,z:-1})
 assert.deepEqual(ray.p,[0,4,6])
 assert.equal(ray.id,5)
 assert.ok(w.edit(...ray.p,-1))
 assert.equal(w.edit(1,11,-10,-1),false)
 assert.ok(w.edit(2,9,16,4))
 const copy=island()
 copy.restore([...w.edits])
 assert.equal(copy.get(...ray.p),undefined)
 assert.equal(copy.get(2,9,16),4)
 const geo=geometry(copy)
 assert.ok(geo.attributes.position.array.every(Number.isFinite))
 assert.ok(geo.index.array.every(i=>i<geo.attributes.position.count))
 geo.dispose()
})
test('relay input is locked on playback, mistakes require a retry and both street axes work',()=>{
 const p=puzzle(3,()=>.55)
 assert.equal(press(p,2),'wait')
 p.reveal=false
 assert.equal(press(p,1),'miss')
 assert.ok(p.reveal)
 p.reveal=false
 assert.deepEqual([2,2,2].map(n=>press(p,n)),['next','next','pass'])
 assert.equal(passable(18,18),false)
 assert.ok(passable(0,19)&&passable(23,-36))
})
test('camp, food and taming transactions consume resources only when valid',()=>{
 const s={camp:false,wood:2,stone:2,fruit:4,hunger:60,health:70,trust:0}
 assert.equal(survive(s,'camp'),false)
 assert.equal(survive(s,'feed'),false)
 assert.equal(s.fruit,4)
 s.wood++
 assert.ok(survive(s,'camp'))
 assert.equal(s.wood+s.stone,0)
 assert.equal(survive(s,'mount'),false)
 for(let k=0;k<3;k++)assert.ok(survive(s,'feed'))
 assert.ok(survive(s,'mount')&&s.riding)
 assert.ok(survive(s,'eat'))
 assert.equal(s.fruit,0)
 assert.equal(survive(s,'eat'),false)
})
for(const final of [false,true])for(const hz of [24,60]){
 test('guided '+(final?'approach':'crossing')+' lands and stops at '+hz+' Hz',()=>{
   const s=departure(final)
   for(let k=0;k<130*hz&&s.status==='active';k++){
     fly(s,{x:0,z:k===0&&!final?1:0,brake:s.landed,pitch:0,rudder:0},1/hz)
   }
   assert.equal(s.status,'arrived')
   assert.equal(s.hits,final?2:route.length)
   assert.ok(s.z< -3000&&s.z>=-3900&&s.impact<5.65)
 })
}
test('manual bank, stall and missed landing are modeled',()=>{
 const s=departure(true)
 Object.assign(s,{guide:false,velocity:17})
 fly(s,{x:.6,z:0,pitch:0,rudder:0},.06)
 assert.ok(s.roll>0)
 assert.equal(s.warning,'stall')
 Object.assign(s,{y:12.1,z:-3300,vs:-12})
 fly(s,{x:0,z:0,pitch:0,rudder:0},.06)
 assert.equal(s.status,'rough')
})

function drawStub(){
 const noop=()=>{}
 const c={}
 for(const k of 'fillRect strokeRect beginPath moveTo lineTo stroke fillText arc save restore translate rotate fill ellipse'.split(' '))c[k]=noop
 return {getContext:()=>c}
}

for(const id of Object.keys(packs)){
 test(id+' builds the released models and starts both modes with valid geometry',async t=>{
   globalThis.self=globalThis
   globalThis.document={createElement:drawStub}
   globalThis.createImageBitmap=async blob=>{
     assert.ok(blob.size>0)
     return {width:1,height:1,close(){}}
   }
   const storage=new Map()
   const oldStore=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
   Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}})
   t.after(()=>{
     delete globalThis.self
     delete globalThis.document
     delete globalThis.createImageBitmap
     if(oldStore)Object.defineProperty(globalThis,'localStorage',oldStore)
     else delete globalThis.localStorage
   })
   const models={},loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   for(const f of packs[id]){
     const path=f.startsWith('/')?f:'/trails/'+f+(f.includes('.')?'':'.glb')
     const bytes=await readFile(new URL('./public'+path,import.meta.url))
     const key=path.split('/').pop().split('.')[0]
     if(path.endsWith('.glb')){
       models[key]=(await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')).scene
       assert.ok(models[key].getObjectByProperty('isMesh',true))
     }else{
       assert.ok(bytes.length>1024)
       models[key]=new T.Texture()
     }
   }
   const scene=new T.Scene(),camera=new T.PerspectiveCamera()
   const held=new Set(),presses=new Set()
   const inputs={dx:0,dy:0,x:0,z:0,az:0,has:k=>held.has(k),tap:k=>presses.has(k)}
   let win
   const ctx={scene,camera,models,inputs,fog:new T.Texture(),l:s=>s,ping(){},finish:w=>{win=w},time:0}
   const {create}=await import('./src/trails/'+id+'.js')
   const app=create(ctx)
   const tick=(n,key)=>{
     for(let j=0;j<n;j++){
       if(key&&j===0)presses.add(key)
       ctx.time+=.05;app.step(.05,ctx.time,true);presses.clear()
     }
   }
   for(const mode of [1,0]){
     app.reset(mode)
     app.step(0,0,false);tick(2)
     assert.ok(app.hud().title)
     scene.updateMatrixWorld(true)
     scene.traverse(o=>{
       assert.ok(o.matrixWorld.elements.every(Number.isFinite))
       if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
     })
   }
   if(id==='loam'){
     tick(1,'KeyB');app.save()
     const count=app.hud().slots[2][1]
     assert.ok(count<12)
     app.reset(0)
     assert.equal(app.hud().slots[2][1],count)
     app.reset(1)
     assert.equal(app.hud().slots[2][1],'∞')
     app.reset(0)
     inputs.z=1;tick(7);inputs.z=0
     let yaw=0,pitch=-.142
     const face=(a,b)=>{
       inputs.dx=(a-yaw)/.0051;inputs.dy=(pitch-b)/.0041
       tick(1);inputs.dx=inputs.dy=0;yaw=a;pitch=b
     }
     for(const [dx,dz] of [[0,6],[-4,2],[3,3]]){
       face(Math.atan2(dx,dz),-Math.atan2(1.03,Math.hypot(dx,dz)))
       tick(1,'KeyF')
     }
     assert.equal(app.hud().slots[5][1],3)
     face(0,0)
     inputs.z=1;tick(70);inputs.z=0;tick(1,'KeyF')
     assert.equal(win,true)
     assert.equal(app.hud().slots[5][1],0)
   }
   if(id==='veil'){
     function move(x,z,n){inputs.x=x;inputs.z=z;tick(n);inputs.x=inputs.z=0}
     function solve(){
       tick(1,'KeyF');tick(79)
       const {code}=app.hud().puzzle
       for(const k of code)tick(1,'Digit'+(k+1))
       assert.equal(app.hud().puzzle,null)
     }
     for(const broadcast of [true,false]){
       app.reset(0);win=null
       move(0,1,88);solve()
       move(0,1,85);move(1,0,130);solve()
       move(-1,0,243);move(0,1,12);solve()
       move(0,-1,12);move(1,0,113)
       if(broadcast){move(0,1,132);move(1,0,16)}
       else {move(0,-1,152);move(-1,0,14)}
       tick(1,'KeyF')
       assert.equal(win,true)
     }
   }
   const {atlas,freeMode}=await import('./src/trails/atlas.js')
   app.reset(freeMode(id));inputs.x=inputs.z=0
   const far=atlas[id].sites.at(-1)
   app.travel(far);tick(3)
   assert.ok(Math.abs(app.position().x-far[0])<30)
   assert.ok(camera.position.toArray().every(Number.isFinite))
   if(id==='wildtide'){
     const kinds=new Set()
     scene.traverse(o=>{
       if(!o.isSkinnedMesh||kinds.has(o.name))return
       kinds.add(o.name)
       const w=o.geometry.getAttribute('skinWeight')
       for(let j=0;j<w.count;j++){
         assert.ok(Math.abs(w.getX(j)+w.getY(j)+w.getZ(j)+w.getW(j)-1)<1e-5)
       }
       assert.ok(o.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)))
     })
     assert.deepEqual([...kinds].sort(),['fast-rig','long-rig','pet-rig','wing-rig'])
     inputs.z=-1;tick(320)
     assert.equal(app.position().sailing,false)
     assert.equal(app.position().swimming,true)
     inputs.z=0
     held.add('KeyC');tick(26);held.delete('KeyC')
     assert.ok(camera.position.y<-.55)
     assert.equal(scene.userData.diving,true)
     tick(1,'KeyG')
     assert.equal(app.position().sailing,false)
     held.add('Space');tick(28);held.delete('Space')
     assert.ok(camera.position.y>0)
     tick(1,'KeyG')
     assert.equal(app.position().sailing,true)
     tick(1,'KeyG');tick(10)
     assert.equal(app.position().sailing,false)
     assert.equal(app.position().swimming,true)
     tick(1,'KeyG');inputs.z=1;tick(112)
     assert.equal(app.position().sailing,false)
     assert.equal(app.position().swimming,false)
     app.reset(2);inputs.z=0;tick(2)
     assert.equal(scene.userData.diving,true)
     assert.ok(app.hud().controls.some(([code])=>code==='KeyC'))
     const {beds}=await import('./src/trails/reef.js')
     win=null
     for(const [index,[x,z]] of beds.entries()){
       const player=app.position()
       for(let k=0;k<170&&Math.hypot(x-player.x,z-player.z)>1.37;k++){
         inputs.dx=(Math.atan2(x-player.x,player.z-z)-player.yaw)/.0051
         inputs.z=1;held.add('KeyC');tick(1);inputs.dx=0
       }
       inputs.z=0;held.delete('KeyC');tick(1,'KeyF')
       assert.ok(app.hud().goal.includes((index+1)+'/3'))
     }
     held.add('Space');tick(35);held.delete('Space')
     assert.equal(win,true)
     app.reset(1);inputs.z=0
     tick(1,'KeyF');tick(16)
     assert.ok(app.hud().controls.some(([k])=>k==='KeyV'))
     tick(1,'KeyV');tick(1,'KeyR')
     assert.equal(app.position().riding,true)
     tick(1,'KeyV')
     inputs.x=1;tick(12);inputs.x=0;inputs.z=1;tick(18)
     assert.ok(app.speed()>4)
     assert.ok(camera.position.toArray().every(Number.isFinite))
     inputs.z=0;tick(1,'KeyF')
     assert.equal(app.position().riding,false)
     app.reset(1);tick(1,'KeyR')
     const rider=app.position()
     rider.x=-47;rider.z=12
     tick(66)
     const animal=scene.getObjectByName('pet-rig')
     const pose=animal.parent.parent
     assert.ok(Math.abs(pose.rotation.x)<.24,'swimming animal keeps a level back')
     assert.ok(pose.position.y> -2.65&&pose.position.y< -1.91)
     tick(1,'KeyF');tick(17)
     assert.equal(rider.swimming,true)
     held.add('Space');tick(42);held.delete('Space')
     assert.equal(rider.swimming,true)
     assert.equal(rider.submerged,false)
     tick(1,'KeyR')
     assert.equal(rider.riding,true)
   }
   if(id==='veil'){
     inputs.z=1;tick(73);inputs.z=0;tick(1,'KeyF');tick(86)
     const code=app.hud().puzzle.code
     for(const k of code)tick(1,'Digit'+(k+1))
     assert.ok(app.hud().goal.includes('1/8'))
   }
   app.dispose?.();dropScene(scene)
 })
}
