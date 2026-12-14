import * as T from 'three'
import {random,TAU} from '../worlds/craft.js'

// The held block is rendered in camera space. It never modifies the world
// mesh, inventory, or the voxel ray used by the reticle.
export function builder(scene,camera,material){
 scene.add(camera)
 const cube=new T.Mesh(new T.BoxGeometry(.119,.119,.119),new T.MeshLambertMaterial({map:material.map}))
 camera.add(cube)
 const seed=random(931)
 const cubes=new T.InstancedMesh(new T.BoxGeometry(.103,.103,.103),new T.MeshStandardMaterial({roughness:.77}),18)
 const dummy=new T.Object3D(),parts=[]
 cubes.frustumCulled=false;cubes.visible=false;scene.add(cubes)
 for(let j=0;j<18;j++)parts.push(new T.Vector3((seed()-.5)*3.4,1+seed()*2.65,(seed()-.5)*3.4))
 const base=cube.geometry.attributes.uv.clone()
 let last=-1,age=10,origin,building=false
 return {burst(p,color,place=false){
   building=place
   origin=p;age=0
   const tint=new T.Color(color)
   for(let n=0;n<18;n++)cubes.setColorAt(n,tint.clone().multiplyScalar(.65+.36*seed()))
   cubes.instanceColor.needsUpdate=true
 },draw(s,selected,dt,t,moving,active){
   if(last!==selected){
     last=selected
     const uv=cube.geometry.attributes.uv
     for(let j=0;j<base.count;j++){
       const tile=selected===0&&Math.floor(j/4)!==2?13:selected
       uv.setXY(j,(tile+.04+.92*base.getX(j))/15,.03+.94*base.getY(j))
     }
     uv.needsUpdate=true
   }
   age+=dt
   const action=Math.sin(Math.min(1,age/(building?.245:.29))*Math.PI)
   cube.visible=active
   cube.scale.setScalar(Math.min(1,camera.aspect*.78))
   cube.rotation.set(.18+action*(building?.26:-.49),-.47,.1-action*.15)
   cube.position.set(.202*camera.aspect-.071*action,-(camera.aspect<1?.097:.141)+(moving?.007*Math.cos(t*10):0)+.031*action,-.49-.164*action)
   cubes.visible=!!origin&&age<.53
   if(!cubes.visible)return
   parts.forEach((v,n)=>{
     if(building){
       const k=.84+.76*(1-age/.53)**2
       dummy.position.set(origin[0]+.5+Math.sin(n*5)*k,origin[1]+.5+(n%3-1)*k*.55,origin[2]+.5+Math.cos(n*5)*k)
     }else dummy.position.set(origin[0]+.5+v.x*age,origin[1]+.5+age*(v.y-7.73*age),origin[2]+.5+v.z*age)
     dummy.rotation.set(age*v.x*5,age*5,n*2.4)
     dummy.scale.setScalar((1-age/.53)*1.42)
     dummy.updateMatrix();cubes.setMatrixAt(n,dummy.matrix)
   })
   cubes.instanceMatrix.needsUpdate=true
 }}
}

export function wake(raft){
 const spray=new T.InstancedMesh(new T.IcosahedronGeometry(.045,0),new T.MeshBasicMaterial({color:0xd7f4ff,transparent:true,opacity:.63,depthWrite:false}),104)
 const tmp=new T.Object3D(),rnd=random(45)
 const data=Array.from({length:104},()=>[rnd(),rnd(),rnd()])
 spray.frustumCulled=false;raft.add(spray)
 return (s,t)=>{
   spray.visible=!!s.moving
   if(!spray.visible)return
   for(const [k,[offset,a,b]] of data.entries()){
     const f=(t*1.14+offset)%1,side=k%2?1:-1
     tmp.position.set(side*(1.47+f*(.53+a)),.03+Math.sin(f*Math.PI)*b*.39,-2.72+f*6.4)
     tmp.scale.set(.67+1.7*b,.81,2.51+3*a);tmp.rotation.y=TAU*.04*side
     tmp.updateMatrix();spray.setMatrixAt(k,tmp.matrix)
   }
   spray.instanceMatrix.needsUpdate=true
 }
}
