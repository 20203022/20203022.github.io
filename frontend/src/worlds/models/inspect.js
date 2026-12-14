import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {shadowDisc,clamp} from '../craft.js'

// Use the same geometry, textures, and pose as the live world. Keep its transforms intact.
export function inspectModel(scene,canvas,id,texture,refresh){
 const object=scene.children.find(child=>child.userData.hero)
 const set=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.025,90)
 const human=id==='valley',car=id==='neon'
 const center=human?1.07:car?.66:.04
 const size=object.userData.gliding?3.6:human?2.55:car?4.7:6.18
 const root=clone(object)
 root.position.set(0,0,0);root.rotation.set(0,0,0)
 set.add(root)
 const bg=car?0x121524:human?0x25303a:0x0c263a
 set.background=new T.Color(bg)
 set.fog=new T.FogExp2(bg, .036/size)
 const deck=new T.Mesh(new T.CylinderGeometry(size*1.08,size*1.18,.12,100),new T.MeshStandardMaterial({
  color:car?0x282539:0x25323d,metalness:.25,roughness:.72,envMap:scene.userData.studio,envMapIntensity:.115
 }))
 const base=object.userData.ground??(human?-.015:car?0:-1.455)
 deck.position.y=base-.06;deck.receiveShadow=true;set.add(deck)
 root.traverse(part=>{if(part.isMesh&&!part.material.transparent)part.castShadow=true})
 const shade=shadowDisc(set,texture,size*.98,size*1.56)
 shade.position.y=base+.01
 shade.material.color.setHex(0x03050b)
 shade.material.opacity=.98
 const contacts=car?[[.999,1.47],[-.999,1.47],[.961,-1.47],[-.961,-1.47]]:human?[[.127,-.04],[-.127,-.04]]:[[.92,0],[-.92,0]]
 const shadows=contacts.map(([x,z])=>{
   const patch=shadowDisc(set,texture,human?.46:1.04,human?.7:car?1.3:5.2)
   patch.material.color.setHex(0x03050b);patch.material.opacity=.98
   patch.position.set(x,base+.006,z)
   return patch
 })
 const halo=new T.Mesh(new T.TorusGeometry(.935*size,.0023*size,6,120),new T.MeshBasicMaterial({color:car?0xfe626e:human?0xffd889:0x54e4fe}))
 halo.rotation.x=Math.PI/2;halo.position.y=base+.009;set.add(halo)
 const key=new T.DirectionalLight(0xffedd7,1.91)
 key.position.set(4,7,4)
 key.castShadow=true
 const bounds=size*.86
 key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-bounds,right:bounds,top:bounds,bottom:-bounds,near:.1,far:24})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.bias=-.0003;key.shadow.normalBias=.012;key.shadow.radius=3
 const fill=new T.DirectionalLight(0xb4d9ff,1.52);fill.position.set(-4,2,-5)
 const rim=new T.DirectionalLight(human?0xffbb60:car?0xff3979:0x53dfff,2.62)
 rim.position.set(4,.5,-3)
 set.add(key,fill,rim,new T.HemisphereLight(0xfff8f2,0x57667f,.95))
 const orbit={yaw:human?2.66:car?2.29:2.31,pitch:human?.094:.22,zoom:1,offset:0}
 const start={...orbit}
 const touches=new Map()
 function pinch(){
  const [a,b]=Array.from(touches.values())
  return Math.hypot(a.x-b.x,a.y-b.y)
 }
 function zoom(n){orbit.zoom=clamp(orbit.zoom*n,.6,3.2)}
 function move(e){
  const p=touches.get(e.pointerId)
  if(!p)return
  refresh()
  const before=touches.size===2?pinch():null
  const dx=e.clientX-p.x,dy=e.clientY-p.y
  p.x=e.clientX;p.y=e.clientY
  if(before)zoom(pinch()/before)
  else{
   orbit.yaw+=dx*.011
   orbit.pitch=clamp(orbit.pitch+dy*.009,-.1,1.3)
  }
 }
 function down(e){
  canvas.setPointerCapture(e.pointerId)
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
 function end(e){touches.delete(e.pointerId)}
 function wheel(e){e.preventDefault();refresh();zoom(Math.exp(-e.deltaY*.001))}
 const listeners=[['pointerdown',down],['pointermove',move],['lostpointercapture',end],['wheel',wheel]]
 listeners.forEach(([k,fn])=>canvas.addEventListener(k,fn,{passive:false}))
 return {set,camera,adjust(action){
  if(action==='in')zoom(1.21)
  if(action==='out')zoom(1/1.21)
  if(action==='resetView')Object.assign(orbit,start)
  if(action==='rotate')orbit.yaw+=Math.PI*.5
  if(action==='raise'||action==='lowerView')orbit.offset=clamp(orbit.offset+(action==='raise'?.1:-.1),-.4,.4)
 },draw(){
   camera.aspect=canvas.clientWidth/Math.max(canvas.clientHeight,1)
   camera.updateProjectionMatrix()
   const {yaw,pitch,offset}=orbit
   const d=Math.max(human?1.04:2.98,size*(human?2.07:1.58)/orbit.zoom*Math.max(1,(object.userData.gliding?1.62:human?.68:1.45)/camera.aspect))
   const pivot=center+size*offset
   camera.position.set(d*Math.sin(yaw)*Math.cos(pitch),pivot+d*Math.sin(pitch),d*Math.cos(yaw)*Math.cos(pitch))
   camera.lookAt(0,pivot,0)
 },dispose(){
   listeners.forEach(([k,fn])=>canvas.removeEventListener(k,fn))
   for(const e of [shade,deck,halo,...shadows]){e.geometry.dispose();e.material.dispose()}
   root.traverse(o=>o.skeleton?.dispose())
   key.shadow.dispose()
   set.clear()
 }}
}
