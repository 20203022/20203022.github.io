import * as T from 'three'
export const { PI, abs, sin, cos, sqrt, hypot, max, min, exp, floor }=Math
export const TAU=2*PI
export const clamp=(v,lo,hi)=>max(lo,min(v,hi))
export const damp=(x,y,k,dt)=>x+(y-x)*(1-exp(-k*dt))
export function random(seed){
  return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
}
export function geometry(type){
 switch(type){
 case 'stone':return new T.DodecahedronGeometry(1,0)
 case 'ball':return new T.SphereGeometry(1,20,12)
 case 'crown':return new T.IcosahedronGeometry(1,1)
 case 'cone':return new T.ConeGeometry(1,1,9)
 case 'column':return new T.CylinderGeometry(1,1,1,12)
 case 'taper':return new T.CylinderGeometry(.52,1,1,9)
 case 'tile':return new T.CylinderGeometry(.48,1,1,4,1,false,PI*.25)
 case 'flat':return new T.PlaneGeometry(1,1)
 case 'ring':return new T.TorusGeometry(1,.025,7,50)
 default:return new T.BoxGeometry()
 }
}
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
export function part(parent,type,color,x,y,z,w,h,d,lit=false){
 const o=new T.Mesh(geometry(type),lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.68}))
 o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=!lit;o.receiveShadow=true;parent.add(o);return o
}
export function batch(scene,custom={}){
 const groups=new Map()
 function add(type,color,x,y,z,w,h,d,yaw=0,roll=0,pitch=0,lit=false){
  const key=type+(lit?'Light':'')
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push([x,y,z,w,h,d,yaw,roll,pitch,color])
 }
 function finish(){
  const dummy=new T.Object3D(),tint=new T.Color()
  for(const [key,rows]of groups){
   const lit=key.endsWith('Light'),kind=key.replace('Light','')
   const mat=lit?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.91})
   const shape=custom[kind]?custom[kind]():geometry(kind)
   if(shape.hasAttribute('color'))mat.vertexColors=true
   if(custom[kind])mat.side=T.DoubleSide
   const mesh=new T.InstancedMesh(shape,mat,rows.length)
   rows.forEach(([x,y,z,w,h,d,yaw,roll,pitch,c],i)=>{
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(pitch,yaw,roll,'YXZ');dummy.updateMatrix()
    mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,tint.set(c))
   })
   mesh.castShadow=!lit&&rows.length<3500;mesh.receiveShadow=!lit;scene.add(mesh)
  }
  groups.clear()
 }
 return {add,finish}
}
export function terrain(scene,width,N,elevation,color,material){
 const g=new T.PlaneGeometry(width,width,N,N)
 g.rotateX(-PI/2)
 const pos=g.attributes.position,colors=new Float32Array(pos.count*3)
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=elevation(x,z)
  pos.setY(i,y);color(x,z,y).toArray(colors,i*3)
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3));g.computeVertexNormals()
 const m=new T.Mesh(g,material||new T.MeshStandardMaterial({vertexColors:true,roughness:1}))
 m.receiveShadow=true;scene.add(m);return m
}
export function atmosphere(scene,top,base,azimuth,night=false){
 const sun=new T.Vector3(...azimuth).normalize()
 const sky=new T.Mesh(new T.SphereGeometry(690,36,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{top:{value:new T.Color(top)},base:{value:new T.Color(base)},sun:{value:sun},night:{value:+night}},
  vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 p;uniform vec3 sun,top,base;uniform float night;
  float rnd(vec2 a){return fract(sin(dot(a,vec2(37.1,57.7)))*4562.05);}
  float noise(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(rnd(a),rnd(a+vec2(1.,0.)),f.x),mix(rnd(a+vec2(0.,1.)),rnd(a+1.),f.x),f.y);}
  void main(){
   vec3 d=normalize(p);float q=length(d-sun);
   vec2 u=d.xz/max(.01,d.y+.05)*1.7;
   float cloud=noise(u)*.54+noise(u*2.1)*.25+noise(u*4.2)*.14+noise(u*8.4)*.07;
   vec3 color=mix(base,top,pow(clamp(d.y*1.8,0.,1.),.72));
   color=mix(color,night>.5?vec3(.08,.04,.16):vec3(1.,.94,.88),smoothstep(.44,.77,cloud)*.74*smoothstep(.0,.14,d.y));
   color+=vec3(1.,.64,.32)*exp(-q*5.)*(1.-night*.88);
   color+=vec3(1.,.84,.65)*(1.-smoothstep(.053,.055,q));
   color+=night*vec3(step(.9985,rnd(floor(d.xy*780.))));
   gl_FragColor=vec4(color,1.);
   #include <colorspace_fragment>
  }`
 }))
 scene.add(sky);return sky
}
export function weather(scene,count,color,width,height,size,fall){
 const gen=random(233),vertices=new Float32Array(count*3)
 for(let i=0;i<count;i++)vertices.set([(gen()-.5)*width,gen()*height,(gen()-.5)*width],3*i)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(vertices,3))
 const mat=new T.PointsMaterial({color,transparent:true,opacity:.68,size,depthWrite:false})
 const drops=new T.Points(g,mat);scene.add(drops)
 return (dt,x,y,z)=>{
   drops.position.set(x,y,z)
   for(let i=1;i<vertices.length;i+=3){
    vertices[i]-=fall*dt
    if(vertices[i]<0)vertices[i]+=height
    if(vertices[i]>height)vertices[i]-=height
   }
   g.attributes.position.needsUpdate=true
 }
}
export function flareTexture(){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [i,v] of [[0,1],[.14,.64],[.38,.2],[1,0]])g.addColorStop(i,'rgba(255,255,255,'+v+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 return new T.CanvasTexture(c)
}
export function glow(parent,map,color,x,y,z,w,h=w,opacity=.6){
 const sprite=new T.Sprite(new T.SpriteMaterial({map,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 parent.add(sprite);sprite.position.set(x,y,z);sprite.scale.set(w,h,1);return sprite
}
export function shadowDisc(parent,map,width,length){
 const mesh=new T.Mesh(new T.PlaneGeometry(width,length),new T.MeshBasicMaterial({map,color:0x162039,transparent:true,opacity:.74,depthWrite:false}))
 mesh.rotation.x=-PI/2;parent.add(mesh);return mesh
}
export function smoothTurn(a,b){return Math.atan2(sin(b-a),cos(b-a))}
export function dropScene(scene){
 const resources=new Set()
 scene.traverse(o=>{
  if(o.isInstancedMesh)resources.add(o)
  if(o.geometry)resources.add(o.geometry)
   if(o.skeleton)resources.add(o.skeleton)
  for(const m of (Array.isArray(o.material)?o.material:[o.material])){
   if(!m)continue
   resources.add(m)
   for(const prop of Object.values(m))if(prop?.isTexture)resources.add(prop)
  }
 })
 for(const r of resources){
   if(r.isTexture)r.image?.close?.()
   r.dispose()
 }
}
