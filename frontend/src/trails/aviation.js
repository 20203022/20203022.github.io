import * as T from 'three'
import {texture} from '../worlds/models/tools.js'
import {clamp,cos,sin,TAU,random} from '../worlds/craft.js'

// The supplied aircraft is one indexed mesh. Split off the hub and blades
// on the flying instance only, leaving parked aircraft unchanged.
export function powerplant(plane){
 const body=plane.getObjectByProperty('isMesh',true)
 const src=body.geometry,pos=src.attributes.position
 const fixed=[],prop=[]
 for(let j=0;j<(src.index?.count??pos.count);j+=3){
   const a=src.index?src.index.getX(j):j,b=src.index?src.index.getX(j+1):j+1,c=src.index?src.index.getX(j+2):j+2
   const front=Math.min(pos.getZ(a),pos.getZ(b),pos.getZ(c))>.863
   const triangles=front?prop:fixed
   triangles.push(a,b,c)
 }
 const blades=src.clone()
 blades.setIndex(prop);blades.translate(.002,-.048,-.883)
 const rotor=new T.Mesh(blades,body.material.clone())
 rotor.position.set(-.002,.048,.883);rotor.material.transparent=true
 body.add(rotor)
 body.geometry=src.clone();body.geometry.setIndex(fixed)
 body.material=body.material.clone()
 body.material.roughness=.38
 body.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 airframe;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nairframe=position;')
   shader.fragmentShader='varying vec3 airframe;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float span=abs(airframe.x);
     if(span>.21&&airframe.y>.08&&airframe.z>-.15){
       vec2 panel=vec2(span*6.2,airframe.z*9.4);
       vec2 line=abs(fract(panel)-.5)/max(fwidth(panel),vec2(.0001));
       float panelGap=1.-smoothstep(.06,.84,min(line.x,line.y));
       float fastener=1.-smoothstep(.04,.25,length(vec2(line.x*.38,fract(panel.y*6.)-.5)));
       diffuseColor.rgb*=1.-.27*panelGap-.29*fastener;
     }
   `)
 }
 const disc=new T.Mesh(new T.RingGeometry(.044,.242,64),new T.MeshBasicMaterial({
   side:T.DoubleSide,transparent:true,opacity:0,depthWrite:false,color:0x62717b
 }))
 rotor.add(disc)
 let speed=0
 return (s,dt)=>{
   const target=s.started?37+175*(s.rpm??s.throttle):0
   speed+=(target-speed)*(1-Math.exp(-dt*4))
   const blur=clamp((speed-23)/108,0,1)
   rotor.rotation.z=(rotor.rotation.z+dt*speed)%TAU
   rotor.material.opacity=1-.89*blur
   rotor.material.depthWrite=blur<.28
   disc.material.opacity=blur*.17
 }
}

// Broad stands with irregular margins and clustered, tapered crowns.
export function stands(scene,elevation){
 const rng=random(672),matrix=new T.Object3D(),tone=new T.Color()
 const capacity=17200
 const needles=texture(192,256,c=>{
   const seed=random(659)
   c.fillStyle='#735540';c.fillRect(92,38,8,216)
   for(let row=0;row<37;row++){
     const u=row/37
     for(const d of [-1,1]){
       const w=7+83*Math.sin(u*2.29)**.95*(.56+seed()*.44)
       for(let k=0;k<100;k++){
         const t=seed(),x=96+d*t*w,y=7+201*u+21*t-18*seed()*(1.-t)
         c.fillStyle='hsl(113,13%,'+Math.floor(49+48*seed())+'%)'
         c.fillRect(x,y,1+3*seed(),4+8*seed())
       }
     }
   }
 })
 needles.wrapT=needles.wrapS=T.ClampToEdgeWrapping
 const pine=new T.BufferGeometry()
 pine.setAttribute('position',new T.Float32BufferAttribute([
   -1,-.5,0,1,-.5,0,-1,.5,0,1,.5,0,0,-.5,-1,0,-.5,1,0,.5,-1,0,.5,1],3))
 pine.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1,0,0,1,0,0,1,1,1],2))
 pine.setIndex([0,1,2,2,1,3,4,5,6,6,5,7])
 pine.computeVertexNormals()
 const trees=new T.InstancedMesh(pine,new T.MeshLambertMaterial({map:needles,alphaTest:.31,side:T.DoubleSide}),capacity)
 let count=0
 for(let j=0;j<540;j++){
   const x0=rng()*4100-2150,z0=-rng()*4830+220
   const radius=46+165*rng(),hue=.216+.162*rng()
   for(let k=0;k<65&&count<capacity;k++){
     const a=rng()*TAU,d=rng()**.63*radius
     const x=x0+d*cos(a),z=z0+d*sin(a)
     const h=elevation(x,z)
     if(h<6||h>276||Math.abs(x)<195||Math.abs(h-elevation(x+6,z))>5)continue
     const y=7+10*rng()
     matrix.position.set(x,h+.29*y,z)
     matrix.rotation.set(rng()*.18-.09,a,rng()*.21-.105)
     matrix.scale.set(y*(.29+rng()*.21),y,y*(.31+rng()*.21))
     matrix.updateMatrix()
     trees.setMatrixAt(count,matrix.matrix)
     trees.setColorAt(count++,tone.setHSL(hue,.16+rng()*.16,.281+rng()*.146))
   }
 }
 trees.count=count;trees.receiveShadow=true
 scene.add(trees)
}
