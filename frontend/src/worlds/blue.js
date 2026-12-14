import * as T from 'three'
import {part,group,glow,terrain,weather,batch,random,sin,cos,PI,TAU,min,max,abs,clamp,damp,smoothTurn} from './craft'
const bottom=(x,z)=>-24+5*sin(x*.051)+3.2*cos(z*.069)+1.2*sin(z*.13+x*.14)
function creature(scene,whale,material){
 const g=group(scene)
 const rings=whale?[[.17,-5],[1.2,-4],[1.51,-2],[1.45,0],[1.1,2],[.56,4.5],[.22,6.5],[.25,7.5]]:[[.01,-1],[.42,-.56],[.49,0],[.27,.48],[.12,.8],[.01,.96]]
 const geo=new T.BufferGeometry(),points=[],colors=[],order=[]
 for(let i=0;i<rings.length;i++){
  const [size,z]=rings[i]
  for(let j=0;j<16;j++){
   const a=TAU*j/16
   points.push(size*cos(a)*(whale?1.18:.51),size*sin(a),z)
   const c=sin(a)<-.3?'#d1f4ef':whale?'#24567c':material
   colors.push(...new T.Color(c).toArray())
   const p=i*16+j,q=i*16+(j+1)%16
   if(i)order.push(p-16,q,p,q-16,q,p-16)
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(order);geo.computeVertexNormals()
 const body=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}))
 g.add(body)
 for(const sign of [-1,1]){
  const wing=part(g,'ball',whale?'#174466':material,(whale?2:.26)*sign,whale?-.97:-.09,whale?.5:.15,whale?2.57:.25,whale?.19:.064,whale?.66:.13)
  wing.rotation.y=-.65*sign;wing.rotation.z=-.19*sign
  const fin=part(g,'ball',whale?'#377399':material,whale?1.25*sign:0,whale?0:.22*sign,whale?7.59:1,whale?1.65:.04,whale?.119:.3,whale?.51:.13)
  if(whale)fin.rotation.y=-.38*sign
  else fin.rotation.x=sign*.48
  part(g,'ball','#051b36',sign*(whale?1.55:.209),0,whale?-3:-.52,whale?.1:.065,whale?.094:.065,whale?.13:.08)
 }
 if(whale){
  part(g,'cone','#37637d',0,1.08,2.01,.44,1.35,.48).rotation.x=.48
  for(let i=0;i<10;i++)part(g,'ball','#96d0d5',0,-1.274,-2+i*.23,1.01,.066,.041)
 }
 const original=points.slice()
 return {g,swim(t){
  const v=geo.attributes.position
  for(let i=0;i<v.count;i++){
   const z=original[3*i+2]
   if(whale)v.setY(i,original[3*i+1]+max(0,z)*sin(t*1.1-z*.26)*.139)
   else v.setX(i,original[3*i]+z*z*sin(t*6-z*2)*.16)
  }
  for(const j of [2,5]){
   const f=g.children[j]
   if(whale)f.position.y=7.5*sin(t*1.1-1.95)*.139
   else f.position.x=sin(t*6-2)*.16
  }
  v.needsUpdate=true
 }}
}
function submarine(scene,map){
 const g=group(scene)
 part(g,'ball','#e99d18',0,0,0,1.23,.91,2.07)
 part(g,'ball','#153749',0,.25,-.77,1.16,.96,1.34)
 part(g,'ball','#65d6ee',0,.31,-.87,1.13,.932,1.31)
 part(g,'column','#132d43',0,1.17,-.21,.11,.84,.11)
 part(g,'ball','#fff8b8',0,1.64,-.21,.114,.13,.12,true)
 const fans=[]
 for(const i of [-1,1]){
  part(g,'box','#ffc857',i*1.18,-.12,.06,1.82,.22,1.1)
  const pod=group(g,1.66*i,0,.3)
  part(pod,'column','#163347',0,0,0,.48,1.9,.48).rotation.x=PI/2
  part(pod,'column','#f9cb40',0,0,0,.49,1.25,.49).rotation.x=PI/2
  part(pod,'ring','#61fcff',0,0,1,.44,.44,.71,true)
  fans.push(part(pod,'box','#a7d7d4',0,0,.99,.69,.085,.038))
  glow(g,map,'#5cf9ff',1.66*i,0,1.4,2,1.6,.84)
 }
 part(g,'ring','#162f45',0,0,1.88,.55,.55,2)
 part(g,'column','#273f5a',0,0,1.95,.41,.22,.41).rotation.x=PI/2
 for(let i=0;i<8;i++)part(g,'ball','#c5d7d9',.32*sin(i*PI/4),.32*cos(i*PI/4),2.072,.029,.029,.031)
 part(g,'box','#72ffff',0,0,2.088,.37,.04,.04,true)
 part(g,'box','#e9b63f',0,.57,1.43,.15,.95,.69).rotation.x=.24
 return (s,t)=>{
  g.position.set(s.x,s.y+.1*sin(t*2),s.z)
  g.rotation.set(s.dy*.019,-s.face,s.lean,'YXZ')
  fans.forEach(p=>p.rotation.z=t*19)
 }
}
export function blue(scene,map){
 scene.fog=new T.FogExp2('#005377',.022)
 scene.background=new T.Color('#005377')
 scene.add(new T.HemisphereLight('#abeaff','#01647a',2.12))
 const key=new T.DirectionalLight('#e0fcff',2.3);key.position.set(-60,94,20);scene.add(key)
 const sky=group(scene),r=random(151),{add,finish}=batch(scene)
 const water=new T.Mesh(new T.PlaneGeometry(780,780),new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{t:{value:0}},
  vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float t;varying vec3 p;void main(){
    vec2 q=p.xz*.35;
    for(int i=1;i<5;i++){float f=float(i);q+=sin(q.yx*f+t*.53)/f;}
    float sparkle=pow(.5+.5*sin(q.x+q.y),7.);
    vec3 d=normalize(p-cameraPosition);
    vec3 c=mix(vec3(.0,.087,.186),vec3(.16,.7,.76),smoothstep(.0,.76,d.y));
    c+=vec3(.49,.77,.89)*(sparkle*.32+.73*exp(-length((d-vec3(.45,.65,-.68))*3.)))*d.y;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`
 }))
 water.rotation.x=PI/2;water.position.y=8;scene.add(water)
 const sand=new T.MeshStandardMaterial({vertexColors:true})
 const tick={value:0}
 sand.onBeforeCompile=shader=>{
   shader.uniforms.seaClock=tick
   shader.vertexShader='varying vec3 bed;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bed=position;')
   shader.fragmentShader='varying vec3 bed;uniform float seaClock;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 v=bed.xz*.43;
    for(int i=1;i<5;i++){float f=float(i);v+=sin(v.yx*f+seaClock*.61)/f;}
    float beam=pow(max(.0,cos(v.x+v.y)),23.);
    diffuseColor.rgb*=.77+.81*beam;
   `)
 }
 terrain(scene,620,210,bottom,(x,z)=>new T.Color('#7dcac4').multiplyScalar(.58+.21*sin(x*.65+z)+r()*.25),sand)
 for(let i=0;i<1300;i++){
  const x=r()*320-160,z=r()*320-160,y=bottom(x,z)
  const size=r()**3*7+.45
  if(size>4.1&&abs(x)<12)continue
  add('stone','#1c5466',x,y-.5,z,size,size*.69,size,r()*PI)
  const c=['#ef7681','#eb375b','#b884f8','#ffb054','#5fece7'][i%5]
  if(i%2===0){
   for(let j=0;j<5;j++){
    const a=j*2.4
    add('column',c,x+cos(a)*.55,y+size*.6,z+sin(a)*.55,.16,1.1+r()*1.9,.16,0,cos(a)*.46,sin(a)*.4)
    add('crown',c,x+cos(a)*1.09,y+size*.6+1.12,z+sin(a)*1.09,.55,.47,.65,a)
   }
  }else for(let j=0;j<6;j++)add('taper','#188e79',x+cos(j),y+.8,z+sin(j),.19,2+4*r(),.21,j,sin(j)*.33)
 }
 for(const [x,z]of [[-12,-22],[19,38],[-66,-72],[67,-50],[118,65],[-61,87]]){
  const y=bottom(x,z)
  for(let j=0;j<9;j++){
   const a=j*TAU/9,h=6+r()*10
   add('column','#557c7c',x+cos(a)*9,y+h*.5,z+sin(a)*9,1,h,1,0,j*.022)
   add('column','#73a8a0',x+cos(a)*9,y+h,z+sin(a)*9,1.43,.92,1.43)
  }
  add('ring','#47e3eb',x,y+10,z,8,8,8,0,0,.31)
 }
 finish()
 const whale=creature(scene,true),fish=[]
 for(let j=0;j<44;j++){
  const f=creature(scene,false,j%2?'#ffb52b':'#64f0ed')
  f.g.scale.setScalar(.34+.42*r());fish.push(f)
 }
 whale.g.scale.setScalar(1.53)
 const jellies=Array.from({length:12},(_,i)=>{
   const g=group(scene,29*sin(i*5),-7,-19+18*cos(i*5))
   const bell=part(g,'ball','#ef88fd',0,0,0,.91,.58,.91,true)
   bell.material.transparent=true;bell.material.opacity=.64
   glow(g,map,'#bf75ff',0,0,0,4,3,.5)
   for(let j=0;j<7;j++){
    const a=TAU*j/7
    part(g,'taper','#fa96e8',sin(a)*.54,-1.17,cos(a)*.54,.043,1.93+sin(j)*.61,.034,0,.1*sin(a),.16*cos(a),true)
   }
   return g
 })
 const sub=submarine(scene,map),dots=weather(scene,820,'#c5ffff',47,28,.083,-1.4)
 const s={x:0,z:8,y:-10,dy:0,pace:0,face:0,lean:0}
 const rays=[]
 for(let n=0;n<14;n++){
  const light=glow(scene,map,'#71ecff',0,1,0,1+r()*2.7,41,.14)
  light.material.rotation=-.34;rays.push(light)
 }
 const sonar=part(scene,'ring','#a7fff9',0,0,0,1,1,1,true)
 sonar.rotation.x=PI*.5;sonar.material.transparent=true
 return {sky,s,radius:148,ground:bottom,update(dt,i,cam,t){
   const pace=i.boost?22:10
   s.pace=damp(s.pace,i.z*pace,3.7,dt)
   s.face+=smoothTurn(s.face,i.yaw)*min(1,dt*5)
   s.lean=damp(s.lean,-i.x*.25,5,dt)
   s.x=clamp(s.x+(sin(s.face)*s.pace+i.x*cos(s.face)*pace*.74)*dt,-142,142)
   s.z=clamp(s.z+(-cos(s.face)*s.pace+i.x*sin(s.face)*pace*.74)*dt,-142,142)
   s.dy=damp(s.dy,(+i.action- +i.lower)*8,5,dt)
   s.y=clamp(s.y+dt*s.dy,bottom(s.x,s.z)+3.2,4.6)
   sub(s,t);tick.value=t;water.material.uniforms.t.value=t
   dots(dt,s.x,s.y-12,s.z)
   jellies.forEach((g,i)=>{
   g.position.y=-6+sin(t*.6+i)*1.7
   g.scale.y=.94+.11*cos(t*2+i)
  })
  const u=t*.122
   whale.g.position.set(25*sin(u-.4),-4.2+sin(t*.44),-14-7*cos(u))
   whale.g.rotation.y=-PI*.5-Math.atan2(14*sin(u),31*cos(u))
   whale.swim(t)
   fish.forEach((f,j)=>{
    const a=t*.29+j*.093
    f.g.position.set(16*sin(a)+sin(j*51)*4,-9+3.66*sin(t*.53+j*1.19),-10-12*cos(a)+cos(j*23)*4)
    f.g.rotation.y=-PI*.5-a;f.swim(t+j)
   })
   rays.forEach((o,j)=>o.position.set(s.x+((j*19.05+t*.5)%68)-34,0,s.z-16-j%5*9))
   const v=(t*.34)%1
   sonar.position.set(s.x,s.y,s.z)
   sonar.scale.setScalar(2+36*v);sonar.material.opacity=.7*(1-v)**2
   const distance=cam.aspect<1?12:8
   cam.position.set(s.x-distance*sin(i.yaw),min(6.7,s.y+1.75+i.pitch*6),s.z+distance*cos(i.yaw))
   cam.lookAt(s.x+sin(i.yaw)*6,s.y+1.4,s.z-cos(i.yaw)*6)
 }}
}
