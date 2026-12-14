import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import {materialMap} from '../../trails/materials.js'
import {sets} from '../places.js'
import { dropScene } from '../craft.js'

// Each route requests only its own asset. The lighting probe is shared across games.
export async function loadAssets(id,signal) {
  const read = async (name,dir='models') => {
    const path=dir==='trails'?'/trails/':'/worlds/'+dir+'/'
    const res = await fetch(path+name,{signal})
    if (!res.ok) throw Error('Failed to load '+name)
    return res.arrayBuffer()
  }
  const [binary,probe,...locations] = await Promise.all([
    read(id+'.glb'),read('studio.hdr'),
    ...sets[id].map(name=>read(name+'.glb','places').catch(()=>null))
  ])
  signal.throwIfAborted()
  const env = new HDRLoader().parse(probe)
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const {scene} = await loader.parseAsync(binary,'')
  const places=await Promise.all(locations.map(async data=>{
    if(!data)return null
    try{return (await loader.parseAsync(data,'')).scene}catch{return null}
  }))
  if (signal.aborted) {
    dropScene(scene)
    places.filter(Boolean).forEach(dropScene)
    signal.throwIfAborted()
  }
  const studio = new T.DataTexture(env.data,env.width,env.height,T.RGBAFormat,env.type)
  studio.mapping = T.EquirectangularReflectionMapping
  studio.colorSpace = T.LinearSRGBColorSpace
  studio.minFilter = studio.magFilter = T.LinearFilter
  studio.flipY = true
  studio.needsUpdate = true
  scene.traverse(o=>{
    if(!o.isMesh)return
    o.frustumCulled=false
    o.castShadow=o.receiveShadow=true
    const m=o.material
    m.envMap=studio
    m.envMapIntensity=id==='neon'?.72:.42
    if(m.map)m.map.anisotropy=8
  })
  const names={neon:['asphalt','asphalt_relief','cement'],valley:['woodland','woodland_relief'],blue:['beach','beach_relief']}[id]||[]
  const materials={}
  await Promise.all(names.map(async name=>{
    const data=await read(name+'.jpg','trails').catch(()=>null)
    if(data)materials[name]=await materialMap(new Blob([data],{type:'image/jpeg'}),name).catch(()=>null)
  }))
  if(signal.aborted){
    dropScene(scene);places.filter(Boolean).forEach(dropScene)
    releaseMaps(materials);studio.dispose();signal.throwIfAborted()
  }
  return {asset:scene,studio,places,materials}
}

export function releaseMaps(maps){
  for(const tex of Object.values(maps||{})){
    tex?.dispose()
    tex?.image?.close?.()
  }
}
