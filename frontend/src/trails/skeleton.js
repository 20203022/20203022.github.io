import * as T from 'three'
import {clamp,cos,sin} from '../worlds/craft.js'

const V=T.Vector3
const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const cache=new WeakMap()

// Pivots measured in the local coordinates of the four shipped meshes.
// Each leg is [hip, knee, ankle]. Front elbows fold towards the tail.
const anatomy={
 pet:{floor:-.687,span:2,neck:[.13,.208],head:[.17,.39],tail:[-.09,-.48],legs:[
   [[.216,-.055,-.38],[.21,-.347,-.341],[.205,-.616,-.458]],
   [[.23,-.073,.191],[.258,-.359,.082],[.24,-.616,.192]]]},
 long:{floor:-1,span:1.924,neck:[-.34,.445],head:[.704,.594],tail:[-.51,-.114],legs:[
   [[.141,-.449,-.056],[.135,-.696,.039],[.14,-.938,-.046]],
   [[.149,-.405,.45],[.157,-.68,.373],[.159,-.938,.465]]]},
 fast:{floor:-.66,span:2,neck:[.135,.344],head:[.426,.526],tail:[.106,-.127],legs:[
   [[.164,.051,.036],[.186,-.237,.171],[.173,-.577,.056]]]},
 wing:{floor:-.47,span:2,neck:[.01,.104],head:[.196,.198],tail:[-.19,-.262],legs:[]}
}

function makeBones(kind){
 const spec=anatomy[kind],bones=[]
 function add(parent,x,y,z){
   const bone=new T.Bone()
   bone.slot=bones.length
   bone.origin=new V(x,y,z)
   bone.position.copy(bone.origin)
   if(parent){bone.position.sub(parent.origin);parent.add(bone)}
   bones.push(bone)
   return bone
 }
 const root=add(null,0,0,0)
 const neck=add(root,0,...spec.neck),head=add(neck,0,...spec.head)
 const tail=add(root,0,...spec.tail),tip=add(tail,0,spec.tail[0]-.05,kind==='wing'?-.39:-.64)
 const legs=[],wings=[]
 for(const side of [-1,1]){
   if(kind==='wing'){
     const arm=add(root,.109*side,-.028,.014)
     const fore=add(arm,.461*side,.084,.111)
     wings.push({side,arm,fore,tip:add(fore,.748*side,.257,.174)})
   }
   spec.legs.forEach(([a,b,c],pair)=>{
     const pivot=(p,v)=>add(p,v[0]*side,v[1],v[2])
     const hip=pivot(root,a),knee=pivot(hip,b),paw=pivot(knee,c)
     legs.push({side,pair,hip,knee,paw,front:!!pair,
       upper:knee.position.clone().normalize(),lower:paw.position.clone().normalize(),
       a:knee.position.length(),b:paw.position.length(),sole:c[1]-spec.floor,
       anchor:new V(),start:new V(),end:new V(),current:new V()})
   })
 }
 return {spec,bones,root,neck,head,tail,tip,legs,wings}
}

// Bind the static scans once per species. Adjacent bones share the same
// vertices at joints, including duplicated vertices along the UV seams.
function skin(source,kind,rig){
 if(cache.has(source))return cache.get(source)
 const geometry=source.clone(),p=geometry.getAttribute('position')
 const joints=new Uint16Array(p.count*4),weights=new Float32Array(p.count*4)
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),side=x<0?-1:1,w=Math.abs(x)
   const index=i*4
   let used=0
   const mix=(bone,value)=>{
     if(value<=0)return
     joints[index+used]=bone.slot;weights[index+used]=value;used++
   }
   if(kind==='wing'&&w>.098){
     const arm=rig.wings[side===1?1:0]
     const shoulder=ease(w,.098,.204),elbow=ease(w,.353,.535),wrist=ease(w,.63,.838)
     mix(rig.root,1-shoulder);mix(arm.arm,shoulder-elbow);mix(arm.fore,elbow-wrist);mix(arm.tip,wrist)
     continue
   }
   const front=kind!=='fast'&&z>(kind==='long'?.228:-.082)
   const leg=rig.legs.find(l=>l.side===side&&l.front===front)
   let limb=0
   if(kind==='fast')limb=(1-ease(y,-.225,.081))*(1-ease(z,.218,.313))*ease(z,-.175,-.014)*ease(w,.018,.088)
   if(kind==='pet')limb=(1-ease(y,-.38,-.089))*ease(w,.036,.107)*ease(z,-.625,-.55)*(1-ease(z,.35,.429))
   if(kind==='long')limb=(1-ease(y,-.771,-.501))*ease(w,.024,.073)*ease(z,-.19,-.115)*(1-ease(z,.535,.63))
   if(limb>.001){
     const knee=1-ease(y,leg.knee.origin.y-.086,leg.knee.origin.y+.085)
     const ankle=1-ease(y,leg.paw.origin.y-.044,leg.paw.origin.y+.055)
     mix(rig.root,1-limb);mix(leg.hip,limb*(1-knee))
     mix(leg.knee,limb*(knee-ankle));mix(leg.paw,limb*ankle)
     continue
   }
   const tail=kind==='pet'?1-ease(z,-.681,-.407):kind==='long'?1-ease(z,-.315,-.077):1-ease(z,-.337,-.069)
   if(tail>0){
     const end=1-ease(z,kind==='wing'?-.48:-.781,kind==='wing'?-.29:-.507)
     mix(rig.root,1-tail);mix(rig.tail,tail*(1-end));mix(rig.tip,tail*end)
     continue
   }
   let neck,head
   if(kind==='long'){neck=ease(y,-.359,.019)*ease(z,.21,.465);head=ease(y,.604,.8)}
   else if(kind==='fast'){neck=ease(y,.034,.272)*ease(z,.218,.461);head=ease(y,.311,.485)}
   else if(kind==='wing'){neck=ease(z,.047,.17);head=ease(z,.155,.276)}
   else {neck=ease(z,.16,.355)*ease(y,-.266,-.042);head=ease(z,.337,.5)}
   mix(rig.root,1-neck);mix(rig.neck,neck*(1-head));mix(rig.head,neck*head)
 }
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
 geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 cache.set(source,geometry)
 return geometry
}

export function rigAnimal(pet,kind,size){
 const rig=makeBones(kind)
 const scan=pet.getObjectByProperty('isMesh',true)
 const mesh=new T.SkinnedMesh(skin(scan.geometry,kind,rig),scan.material)
 mesh.name=kind+'-rig'
 mesh.position.copy(scan.position);mesh.quaternion.copy(scan.quaternion);mesh.scale.copy(scan.scale)
 mesh.castShadow=mesh.receiveShadow=true
 // Skeleton.bind inverses are in mesh space, independent of placement/scale.
 rig.root.updateMatrixWorld(true)
 const skeleton=new T.Skeleton(rig.bones)
 mesh.add(rig.root);mesh.bind(skeleton,new T.Matrix4())
 mesh.geometry.computeBoundingSphere()
 mesh.boundingSphere=mesh.geometry.boundingSphere.clone()
 mesh.boundingSphere.radius*=1.48
 scan.parent.add(mesh);scan.removeFromParent()
 rig.scale=size/rig.spec.span
 rig.mesh=mesh
 return rig
}

// Solve both segments in the leg's bending plane. Correct the ankle
// independently so the sole stays flat instead of inheriting knee rotation.
const dir=new V(),pole=new V(),toKnee=new V(),toAnkle=new V(),turn=new T.Quaternion()
export function plant(leg,target,pitch,roll,toLocal){
 const {hip,knee,paw,upper,lower,a,b}=leg
 dir.subVectors(target,hip.origin)
 const reach=clamp(dir.length(),Math.abs(a-b)+.0001,a+b-.00001)
 dir.normalize()
 pole.set(0,0,leg.front?-1:1)
 pole.addScaledVector(dir,-pole.dot(dir)).normalize()
 const along=(a*a-b*b+reach*reach)/(2*reach)
 toKnee.copy(dir).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)))
 toAnkle.copy(dir).multiplyScalar(reach).sub(toKnee)
 hip.quaternion.setFromUnitVectors(upper,toKnee.normalize())
 turn.setFromUnitVectors(lower,toAnkle.normalize())
 knee.quaternion.copy(hip.quaternion).invert().multiply(turn)
 paw.rotation.set(pitch,leg.contactYaw,roll,'YXZ')
 paw.quaternion.premultiply(toLocal).premultiply(turn.invert())
}

export function expression(animal,time,dt,move,bend,nod,attention){
 const {kind,rig,cycle,rest}=animal
 const beat=cycle*Math.PI*2
 const inhale=sin(time*1.59+rest)
 const big=kind==='long',raptor=kind==='fast'
 const yaw=clamp(attention,-.46,.46)
 const sway=sin(beat-.86)*move
 const breath=inhale*(1-move*.7)
 const damping=1-Math.exp(-dt*5.6)
 animal.gaze+=(yaw-animal.gaze)*damping
 rig.neck.rotation.set(.032*breath+.033*move*cos(2*beat)+nod*.421,animal.gaze*.67+.056*sway+.16*bend,big?.044*breath:0,'YXZ')
 rig.head.rotation.set(.035*sin(2.51*time+rest)-nod*.129-.027*sway,animal.gaze*.53+.042*sin(.87*time+rest),-.048*animal.gaze,'YXZ')
 const wave=.087*sin(1.46*time+rest)+.167*sway
 rig.tail.rotation.set(.053*breath-.051*move,wave-bend*(raptor?.64:.34),0,'YXZ')
 rig.tip.rotation.set(.068*cos(time*1.92+rest),.143*sin(time*1.46+rest-1.18)+.168*sin(beat-1.97)*move-bend*.22,0,'YXZ')
}
