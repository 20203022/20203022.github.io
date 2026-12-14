import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {powerplant} from './src/trails/aviation.js'
import {ocean} from './src/trails/water.js'
import {earth} from './src/trails/bedrock.js'
import {groundShade} from './src/trails/meadow.js'

test('only the active airplane spins up and no triangles are lost at the hub',()=>{
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([0,0,.9,0,1,.9,1,0,.9,0,0,.2],3))
 geo.setIndex([0,1,2,1,2,3])
 const parked=new T.Mesh(geo,new T.MeshStandardMaterial()),active=parked.clone()
 const spin=powerplant(active)
 const rotor=active.children[0]
 assert.equal(parked.geometry.index.count,6)
 assert.equal(active.geometry.index.count,3)
 assert.equal(rotor.geometry.index.count,3)
 spin({started:false,throttle:0},.1)
 assert.equal(rotor.rotation.z,0)
 spin({started:true,throttle:1},.5)
 assert.notEqual(rotor.rotation.z,0)
 assert.equal(rotor.material.depthWrite,false)
 assert.equal(parked.material.opacity,1)
})

test('shore reflection falls back on lite devices and releases the render target and wave texture',()=>{
 const scene=new T.Scene()
 scene.fog=new T.FogExp2(0xfefefe,.006)
 scene.userData.sun=new T.Vector3(1,1,0).normalize()
 const tick=ocean(scene,3300)
 const sea=scene.children[0],u=sea.material.uniforms
 tick(23)
 assert.equal(u.time.value,23)
 assert.equal(u.slopes.value.generateMipmaps,true)
 scene.userData.lite=true
 sea.onBeforeRender({},scene)
 assert.equal(u.reflectScene.value,0)
 scene.userData.lite=false
 sea.onBeforeRender({extensions:{has:()=>false}},scene)
 assert.equal(u.reflectScene.value,0)
 let disposed=0
 for(const obj of [u.slopes.value,sea.getRenderTarget()])obj.addEventListener('dispose',()=>disposed++)
 sea.material.dispose()
 assert.equal(disposed,2)
})

test('island relief retains physics heights and binds both sand and cliff detail',()=>{
 const scene=new T.Scene()
 const land=(x,z)=>.8*x-.3*z
 const models={beach_relief:new T.Texture(),basalt_relief:new T.Texture()}
 const obj=earth({scene,models},150,16,land)
 const points=obj.geometry.attributes.position
 for(let j=0;j<points.count;j++)assert.ok(Math.abs(land(points.getX(j),points.getZ(j))-points.getY(j))<.0001)
 const shader={...T.ShaderLib.standard,uniforms:{}}
 obj.material.onBeforeCompile(shader)
 assert.equal(shader.uniforms.sandNR.value,models.beach_relief)
 assert.equal(shader.uniforms.rockNR.value,models.basalt_relief)
 assert.match(shader.fragmentShader,/normal=normalize\(normal\+mat3/)
 const follow=groundShade(scene,5,land)
 follow(new T.Vector3(5,3,2),Math.PI/3)
 const p=scene.children[1].geometry.attributes.position
 for(let j=0;j<p.count;j++)assert.ok(Math.abs(land(p.getX(j),p.getZ(j))+.038-p.getY(j))<.0001)
})
