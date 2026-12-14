import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { grandTourer } from './src/worlds/models/premium.js'
import { wanderer } from './src/worlds/models/rig.js'
import { loadAssets } from './src/worlds/models/assets.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Texture } from 'three'
import { coupe } from './src/worlds/models/coupe.js'
import { traveler } from './src/worlds/models/traveler.js'
import { nautilus } from './src/worlds/models/nautilus.js'
import { ecosystem } from './src/worlds/models/life.js'
import { inspectModel } from './src/worlds/models/inspect.js'
import { blossom, boulevard, commuter, seaGarden } from './src/worlds/models/scenery.js'
import { batch, dropScene } from './src/worlds/craft.js'

// The tests exercise real Three geometry. Canvas painting is checked in the browser.
function canvasStub() {
  const draw = () => {}
  const ctx = {createLinearGradient: () => ({addColorStop: draw})}
  for (const key of 'fillRect beginPath arc stroke strokeRect save translate rotate moveTo bezierCurveTo fill restore lineTo fillText transform ellipse'.split(' ')) ctx[key] = draw
  return {getContext: () => ctx}
}

function checkMeshes(root) {
  root.updateMatrixWorld(true)
  let meshes = 0
  root.traverse(part => {
    assert.ok(part.matrixWorld.elements.every(Number.isFinite), 'Invalid transform')
    if (!part.isMesh) return
    meshes++
    for (const attr of Object.values(part.geometry.attributes)) {
      assert.ok(attr.array.every(Number.isFinite), 'Invalid mesh attribute')
    }
    if (part.isInstancedMesh) assert.ok(part.instanceMatrix.array.every(Number.isFinite))
    part.geometry.computeBoundingSphere()
    assert.ok(Number.isFinite(part.geometry.boundingSphere.radius))
  })
  assert.ok(meshes > 0)
}

for (const [id, create] of Object.entries({valley: traveler, neon: coupe, blue: nautilus})) {
  test(id + ' has valid geometry in motion and a non-destructive model viewer', t => {
    const scene = new Scene()
    const map = new Texture()
    scene.userData.studio = map
    if (id === 'valley') {
      globalThis.document = {createElement: canvasStub}
      t.after(() => {delete globalThis.document})
    }
    const animate = create(scene,map)
    const pose = {x:7,y:3,z:-12,face:.81,steer:.3,lean:.3,dy:1,vy:0,pace:5}
    if (id === 'neon') animate(pose,{boost:true, z:1},.03)
    else animate(pose,1,2,false)
    checkMeshes(scene)
    if (id === 'valley') {
      animate({...pose,vy:-3},2,3,true)
      checkMeshes(scene)
    }
    const subject = scene.children.find(child => child.userData.hero)
    const transform = subject.matrixWorld.clone()
    const canvas = Object.assign(new EventTarget(),{clientWidth:390,clientHeight:844})
    const viewer = inspectModel(scene,canvas,id,map,()=>{})
    for (const action of ['rotate','in','raise','resetView']) {
      viewer.adjust(action)
      viewer.draw()
      assert.ok(viewer.camera.position.toArray().every(Number.isFinite))
    }
    viewer.dispose()
    scene.updateMatrixWorld(true)
    assert.deepEqual(subject.matrixWorld,transform)
    assert.equal(subject.parent,scene)
    dropScene(scene)
    map.dispose()
  })
}

test('underwater creatures retain valid meshes and instance transforms as they swim', () => {
  const scene = new Scene()
  const update = ecosystem(scene,new Texture())
  for (const t of [0, 7.5, 300]) {
    update(t)
    checkMeshes(scene)
  }
  dropScene(scene)
})

test('flowers, kelp and street traffic have finite vertex and instance data', () => {
  const scene = new Scene()
  const flowers = batch(scene,{blossom})
  flowers.add('blossom','#ffdaaa',0,1,0,.4,.4,.4)
  flowers.finish()
  boulevard(scene)
  scene.add(commuter())
  seaGarden(scene,[[0,-12,1,2],[1,-10,0,4]])(2)
  checkMeshes(scene)
  dropScene(scene)
})

for(const id of ['neon','valley','blue']){
  test(id + ' decodes the release GLB and retains its moving parts',async t=>{
    globalThis.self=globalThis
    globalThis.document={createElement:canvasStub}
    globalThis.createImageBitmap=async blob=>{
      assert.ok(blob.size>0)
      return {width:1,height:1,close(){}}
    }
    t.after(()=>{
      delete globalThis.self
      delete globalThis.document
      delete globalThis.createImageBitmap
    })
    const bytes=await readFile(new URL('public/worlds/models/'+id+'.glb',import.meta.url))
    const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    const {scene:asset}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
    const scene=new Scene(),sprite=new Texture()
    scene.userData={asset,studio:new Texture()}
    const pose={x:3,y:3,z:2,face:.54,steer:.51,pace:7,dy:.4,lean:.25,vy:0}
    if(id==='valley'){
      const move=wanderer(scene)
      move(pose,1,2,false)
      const mesh=scene.getObjectByProperty('isSkinnedMesh',true)
      assert.equal(mesh.skeleton.bones.length,15)
      const w=mesh.geometry.getAttribute('skinWeight')
      for(let i=0;i<w.count;i++){
        const row=[w.getX(i),w.getY(i),w.getZ(i),w.getW(i)]
        assert.ok(row.every(n=>n>=0&&n<=1),JSON.stringify(row))
        assert.ok(Math.abs(row.reduce((a,b)=>a+b)-1)<.00001)
      }
      const knee=scene.getObjectByName('knee1'),x=knee.rotation.x
      move({...pose,vy:-1},2.2,3,true)
      assert.notEqual(knee.rotation.x,x)
      const view=inspectModel(scene,Object.assign(new EventTarget(),{clientWidth:720,clientHeight:480}),id,sprite,()=>{})
      view.draw()
      assert.notEqual(view.set.getObjectByProperty('isSkinnedMesh',true).skeleton,mesh.skeleton)
      view.dispose()
    }else if(id==='neon'){
      const drive=grandTourer(scene,sprite)
      const wheel=scene.getObjectByName('WheelFrontL')
      const initial=wheel.quaternion.clone()
      drive(pose,{z:1,boost:false},.016)
      assert.ok(initial.angleTo(wheel.quaternion)>.05)
      assert.ok(scene.getObjectByName('WheelRearR'))
    }else{
      ecosystem(scene,sprite)(3.5)
      nautilus(scene,sprite)(pose,2.5)
      assert.ok(asset.parent)
    }
    checkMeshes(scene)
    dropScene(scene)
    sprite.dispose()
  })
}
test('model loader reports an unavailable asset before starting WebGL',async t=>{
  t.mock.method(globalThis,'fetch',async()=>({ok:false,status:404}))
  await assert.rejects(loadAssets('neon',new AbortController().signal),/Failed to load/)
})

test('all seven landscape models decode with finite geometry and embedded maps', async t=>{
  globalThis.self=globalThis
  globalThis.document={createElement:canvasStub}
  globalThis.createImageBitmap=async blob=>{
    assert.ok(blob.size>0)
    return {width:1,height:1,close(){}}
  }
  t.after(()=>{
    delete globalThis.self
    delete globalThis.document
    delete globalThis.createImageBitmap
  })
  const {sets}=await import('./src/worlds/places.js')
  const models=Object.values(sets).flat()
  assert.equal(models.length,7)
  for (const key of models) {
    const bytes=await readFile(new URL('public/worlds/places/'+key+'.glb',import.meta.url))
    const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
    checkMeshes(scene)
    const mesh=scene.getObjectByProperty('isMesh',true)
    assert.ok(mesh.material.map&&mesh.material.normalMap,key)
    dropScene(scene)
  }
})

for(const id of ['valley','neon','blue']){
  test(id + ' renders first, active and resumed scene updates with finite transforms',async t=>{
    const {PerspectiveCamera}=await import('three')
    const {newRun}=await import('./src/worlds/missions.js')
    const scene=new Scene(),cam=new PerspectiveCamera(60,16/9,.085,960),map=new Texture()
    scene.userData={studio:new Texture()}
    globalThis.document={createElement:canvasStub}
    t.after(()=>{delete globalThis.document})
    const module=await import('./src/worlds/'+id+'.js')
    const world=module[id](scene,map)
    const controls={x:0,z:0,action:false,yaw:0,pitch:0,boost:false,jump:false,lower:false,look:false}
    for(const dt of [0,.016,.035,0]){
      world.update(dt,controls,cam,dt)
      assert.ok(cam.position.toArray().every(Number.isFinite))
      controls.z=1
    }
    if(id==='valley'){
      controls.course=newRun('valley')
      world.update(.035,controls,cam,1)
      controls.course=null
      world.update(.01,controls,cam,1.01)
    }
    checkMeshes(scene)
    world.dispose?.()
    dropScene(scene);map.dispose()
  })
}
