import * as T from 'three'
import {sin,cos,TAU} from '../worlds/craft.js'

// One indexed mesh per school. The lateral line runs from head (+Z)
// to tail, with the largest wave displacement at the tail's fork.
export function reefFish(clock,blocks,count){
 const points=[],indices=[],rgb=[]
 function point(x,y,z,c){
   points.push(x,y,z);rgb.push(...c)
 }
 const loops=[[-.87,.23],[-.65,.4],[-.33,.76],[-.06,.96],[.15,1],[.45,.86],[.64,.64],[.86,.36],[.98,.055]]
 const edges=blocks?4:14
 for(let i=0;i<loops.length;i++){
   const [z,r]=loops[i]
   for(let j=0;j<edges;j++){
     const a=(j+(blocks?.5:0))*TAU/edges,y=cos(a)
     const tone=(i===2||i===5?.32:1)*(.61-.39*y)
     point(r*sin(a),y*r,z,[tone*.87,tone,tone*(1.16+y*.31)])
     if(i){
       const k=i*edges+j,n=i*edges+(j+1)%edges
       indices.push(k,n,k-edges,n,n-edges,k-edges)
     }
   }
 }
 function fin(a,b,c){
   const i=points.length/3
   point(...a,[.88,.58,.18]);point(...b,[1.24,.85,.25]);point(...c,[.61,.37,.17])
   indices.push(i,i+1,i+2)
 }
 for(const side of [-1,1]){
   fin([0,.2*side,-.69],[0,1.06*side,-1.39],[0,0,-1.08])
   fin([.84*side,.02,.23],[1.97*side,-.47,-.33],[.74*side,-.28,-.24])
   const p=points.length/3
   point(.675*side,.15,.647,[.08,.07,.05])
   for(let j=0;j<9;j++){
     const a=j*TAU/8
     point((.689-.056*sin(a))*side,.15+.148*cos(a),.647+.055*sin(a),j===2?[1,1,1]:[.02,.01,.01])
     if(j)indices.push(p,p+j,p+j+1)
   }
 }
 fin([0,.58,-.47],[0,1.39,-.28],[0,.87,.43])
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.32,metalness:.14})
 mat.onBeforeCompile=s=>{
   s.uniforms.clock=clock
   s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float beat=clock*9.3+float(gl_InstanceID)*1.571;
     transformed.x+=.97*pow(max(.0,.64-position.z)*.69,2.)*sin(beat+position.z*2.1);
   `)
 }
 return new T.InstancedMesh(geo,mat,count)
}

export function blade(){
 const geo=new T.PlaneGeometry(2,1,1,8),p=geo.attributes.position
 for(let j=0;j<p.count;j++){
   const t=p.getY(j)+.5
   p.setXYZ(j,p.getX(j)*(.24+sin(Math.PI*t)*.82)+sin(t*6.28)*.62,t-.5,t*t*2.57)
 }
 geo.computeVertexNormals()
 return geo
}
