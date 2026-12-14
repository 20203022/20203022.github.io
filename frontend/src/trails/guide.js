import * as T from 'three'
import {streetPath} from './atlas.js'
import {group,TAU} from '../worlds/craft.js'
import {ring,light,join,block} from '../worlds/models/tools.js'

// Route markings follow actual street bends. No through-wall straight lines.
export function pavement(scene){
 const marks=new T.InstancedMesh(new T.BoxGeometry(.39,.018,.062),
   new T.MeshBasicMaterial({color:0x65ffff,transparent:true,opacity:.82,depthWrite:false}),32)
 marks.frustumCulled=false
 scene.add(marks)
 const obj=new T.Object3D()
 return (s,t,target)=>{
   marks.visible=!!target
   if(!target)return
   const points=streetPath(s.x,s.z,...target)
   let n=0,cursor=2.8+(t*2.3)%1.88
   for(let j=1;j<points.length&&n<32;j++){
     const [x,z]=points[j-1]
     const dx=points[j][0]-x,dz=points[j][1]-z
     const len=Math.hypot(dx,dz)
     if(!len)continue
     const yaw=Math.atan2(dx,-dz)
     for(;cursor<len-.31&&n<32;cursor+=1.88){
       for(const d of [-1,1]){
         obj.rotation.y=-yaw-d*.53
         obj.position.set(x+dx*cursor/len+d*.143*Math.cos(yaw),.041,z+dz*cursor/len+d*.143*Math.sin(yaw))
         obj.updateMatrix();marks.setMatrixAt(n++,obj.matrix)
       }
     }
     cursor=Math.max(.52,cursor-len)
   }
   marks.count=n;marks.instanceMatrix.needsUpdate=true
 }
}

// Short arcs mark the item the next interaction will actually collect.
export function gatherTarget(scene){
 const g=group(scene),mat=light('#ffce6a')
 for(let j=0;j<4;j++){
   const a=TAU*j/4
   const arc=new T.Mesh(new T.TorusGeometry(1,.014,5,16,.85),mat)
   g.add(arc);arc.rotation.z=a
   block(g,mat,Math.cos(a)*1.08,Math.sin(a)*1.08,0,.151,.04,.035).rotation.z=a
 }
 join(g)
 const up=new T.Vector3(0,1,0)
 return (item,t,ground)=>{
   g.visible=!!item
   if(!item)return
   const {x,z,type}=item
   g.position.set(x,ground(x,z)+.114,z)
   const k=.43,dx=ground(x+k,z)-ground(x-k,z),dz=ground(x,z+k)-ground(x,z-k)
   g.quaternion.setFromUnitVectors(up,new T.Vector3(-dx,2*k,-dz).normalize())
   g.rotateX(-Math.PI/2);g.rotateZ(t*.43)
   g.scale.setScalar((type==='wood'?1.04:.89)+Math.sin(3*t)*.041)
   mat.color.setHex(type==='wood'?0xffce76:type==='stone'?0xaff5ff:0xf5a0bc)
 }
}

export function sonarDial(scene){
 const g=group(scene),c=light('#70f9df')
 for(let i=0;i<36;i++){
   const a=TAU*i/36
   block(g,c,Math.sin(a)*3.32,Math.cos(a)*3.32,0,.047,i%3?.119:.37,.066).rotation.z=-a
 }
 ring(g,c,0,0,0,3.02,.02)
 join(g);g.rotation.x=-Math.PI/2
 c.transparent=true;c.opacity=.4;c.depthWrite=false
 return (s,t,active)=>{
   g.visible=active
   if(!active)return
   g.position.set(s.x,s.y-1.75,s.z);g.rotation.z=t*.62
   c.opacity=.25+.34*(.5+.5*Math.sin(t*6.1))
 }
}
