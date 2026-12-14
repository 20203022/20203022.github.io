import * as T from 'three'
import {cos,sin,TAU,random} from '../worlds/craft.js'

// The vertex alpha is a flex weight. Roots stay planted even on slopes.
export function meadow(scene,land){
 const r=random(780),shape=new T.BufferGeometry()
 const pos=[],rgb=[],flex=[],indices=[]
 for(let i=0;i<12500;i++){
   const x=r()*75-24,z=r()*97-65,h=land(x,z)
   const patch=(sin(.61*x+.7*cos(z))+.81*cos(z*.48+.24*x)+1.81)/3.62
   if(h<1.24+r()*.44||h>12||patch<r()*.66)continue
   const scale=(.086+.38*r()**2)*(.66+.96*patch)
   for(let k=0;k<9;k++){
     const a=r()*TAU,dx=cos(a),dz=sin(a)
     const len=scale*(.72+.59*r()),w=.005+len*(.013+.037*r())
     const x0=x+dx*r()*.25,z0=z+dz*r()*.25
     const curve=.37+.47*r(),start=pos.length/3
     const tone=new T.Color().setHSL(.185+r()*.111,.38+.27*r(),.21+.15*r())
     for(const [t,width] of [[0,-1],[0,1],[.55,-.65],[.55,.65],[1,0]]){
       const reach=len*curve*t*t
       pos.push(x0+reach*dx+width*w*dz,h-.106+t*(len+.098)-reach*t*.36,z0+reach*dz-width*w*dx)
       const c=.18+1.34*t
       rgb.push(tone.r*c,tone.g*c,tone.b*c);flex.push(t*t*len)
     }
     for(const n of [0,1,2,1,3,2,2,3,4])indices.push(start+n)
   }
 }
 shape.setIndex(indices)
 for(const [key,a,n] of [['position',pos,3],['color',rgb,3],['flex',flex,1]])shape.setAttribute(key,new T.Float32BufferAttribute(a,n))
 shape.computeVertexNormals()
 const time={value:0}
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 mat.onBeforeCompile=s=>{
   s.uniforms.windClock=time
   s.vertexShader='attribute float flex;uniform float windClock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float wind=sin(dot(position.xz,vec2(.73,.37))-windClock*2.);
     transformed.xz+=vec2(.68,.22)*flex*(wind*.32+.09*sin(position.z*6.-windClock*4.6));
   `)
 }
 const tuft=new T.Mesh(shape,mat)
 tuft.receiveShadow=true;scene.add(tuft)
 return t=>time.value=t
}

// Project soft occlusion onto the actual height field under the animal.
export function groundShade(scene,size,land){
 const shape=new T.PlaneGeometry(size*.64,size*.78,7,8)
 const mat=new T.ShaderMaterial({
   side:T.BackSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
   vertexShader:`varying vec2 coord;
     void main(){coord=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 coord;
     void main(){gl_FragColor=vec4(.008,.014,.018,.56*(1.-smoothstep(.0,1.,dot(coord,coord))));}`
 })
 const mesh=new T.Mesh(shape,mat)
 scene.add(mesh)
 const coords=shape.attributes.position,local=coords.clone()
 mesh.frustumCulled=false
 function follow(pos,yaw){
   mesh.visible=true
   const dx=cos(yaw),dz=sin(yaw)
   for(let j=0;j<coords.count;j++){
     const x=pos.x+dx*local.getX(j)+dz*local.getY(j)
     const z=pos.z-dz*local.getX(j)+dx*local.getY(j)
     coords.setXYZ(j,x,.038+land(x,z),z)
   }
   coords.needsUpdate=true
 }
 follow.hide=()=>{mesh.visible=false}
 return follow
}
