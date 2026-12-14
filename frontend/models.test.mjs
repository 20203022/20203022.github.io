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
  for (const key of 'fillRect beginPath arc stroke strokeRect save translate rotate moveTo bezierCurveTo fill restore lineTo'.split(' ')) ctx[key] = draw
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
