import {integrate,propel,separate,boom} from './physics.js'
import {trailPair,oceanBubbles} from '../trails/elements.js'
import {sonarDial} from '../trails/guide.js'
import {reef} from './places.js'
import {nautilus} from './models/nautilus.js'
import {seaGarden} from './models/scenery.js'
import {ecosystem} from './models/life.js'
import {detail} from '../trails/materials.js'
import * as T from 'three'
import {part,group,glow,terrain,weather,batch,random,sin,cos,PI,TAU,min,abs,clamp,damp,smoothTurn} from './craft.js'
const bottom=(x,z)=>-24+5*sin(x*.051)+3.2*cos(z*.069)+1.2*sin(z*.13+x*.14)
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
    float below=clamp(-bed.y*.046,0.,1.);
    diffuseColor.rgb*=mix(vec3(.93,1.,1.),vec3(.24,.64,.81),below)*(.81+.86*beam);
   `)
 }
 detail(sand,scene.userData.materials,'beach',[135,135],[3.6,4.6,7])
 terrain(scene,620,210,bottom,(x,z)=>new T.Color('#7dcac4').multiplyScalar(.58+.21*sin(x*.65+z)+r()*.25),sand)
 const roots=[],pillars=[],focus=new T.Vector3(),desired=new T.Vector3()
 for(let i=0;i<1300;i++){
  const x=r()*320-160,z=r()*320-160,y=bottom(x,z)
  const size=r()**3*7+.45
  if(size>4.1&&abs(x)<12)continue
  add('stone','#1c5466',x,y-.5,z,size,size*.69,size,r()*PI)
  const c=['#ef7681','#eb375b','#b884f8','#ffb054','#5fece7'][i%5]
  if(i%2===0){
   for(let j=0;j<5;j++){
    const a=j*2.4
    const length=1.1+r()*1.9
    add('taper',c,x+cos(a)*.55,y+size*.6,z+sin(a)*.55,.154,length,.154,0,-cos(a)*.46,sin(a)*.4)
    for(const j of [-1,1]){
      const side=a+j*.9
      add('taper',c,x+cos(a)*.85+cos(side)*.24,y+size*.6+.65,z+sin(a)*.85+sin(side)*.24,.11,.92,.11,0,-cos(side)*.76,sin(side)*.76)
    }
    add('crown',c,x+cos(a)*.97,y+size*.6+.73,z+sin(a)*.97,.48,.135,.52,a)
   }
  }else for(let j=0;j<6;j++)roots.push([x+cos(j),y+.49*size,z+sin(j),1.2+3.8*r()])
 }
 for(const [x,z]of [[-12,-22],[19,38],[-66,-72],[67,-50],[118,65],[-61,87]]){
  const y=bottom(x,z)
  for(let j=0;j<9;j++){
   const a=j*TAU/9,h=6+r()*10
   add('column','#557c7c',x+cos(a)*9,y+h*.5,z+sin(a)*9,1,h,1,0,j*.022)
   const px=x+cos(a)*9,pz=z+sin(a)*9
   pillars.push([px,pz,y+h])
   for(const d of [.09,.22,.85,.91]){
    add('column','#274f58',px,y+h*d,pz,1.116,.24,1.116)
    add('column','#48eddf',px,y+h*d+.15,pz,1.061,.036,1.061,0,0,0,true)
   }
   for(let k=0;k<10;k++){
     const angle=k*TAU/10
     add('column','#5e8991',px+.96*cos(angle),y+h*.46,pz+.96*sin(angle),.13,h*.79,.13)
   }
   add('box','#466d78',px,y+1,pz,3.12,1.2,3.12,a)
   add('box','#527280',px,y+h+.54,pz,2.76,.36,2.76,a)
   add('column','#73a8a0',x+cos(a)*9,y+h,z+sin(a)*9,1.43,.92,1.43)
  }
  add('ring','#23879b',x,y+10,z,8,8,14,0,0,.31)
  for(let i=0;i<24;i++){
    const a=i*TAU/24
    add('box','#6deae2',x+8*sin(a),y+10+7.61*cos(a),z+2.44*cos(a),.157,.633,.755,0,-a,.31,true)
  }
 }
 finish()
 reef(scene,bottom,map)
 const animateLife=ecosystem(scene,map),sway=seaGarden(scene,roots)
 const sub=nautilus(scene,map),dots=weather(scene,820,'#c5ffff',47,28,.083,-1.4)
 const s={x:0,z:8,y:-10,dy:0,pace:0,face:0,lean:0,vx:0,vz:0,rotor:0,impact:0}
 const rays=[]
 for(let n=0;n<14;n++){
  const light=glow(scene,map,'#71ecff',0,1,0,1+r()*2.7,41,.14)
  light.material.rotation=-.34;rays.push(light)
 }
 const wake=trailPair(scene,{length:18,width:.26,color:'#54daff',water:true})
 const oxygen=oceanBubbles(scene)
 const lockRing=sonarDial(scene)
 const sonar=part(scene,'ring','#a7fff9',0,0,0,1,1,1,true)
 sonar.rotation.x=PI*.5;sonar.material.transparent=true
 return {sky,s,radius:148,ground:bottom,update(dt,i,cam,t){
   const pace=i.boost?22:10
   integrate(dt,h=>{
     s.face+=smoothTurn(s.face,i.yaw)*(1-Math.exp(-5.8*h))
     propel(s,{x:i.x*.72,z:i.z},s.face,pace,2.68,1.64,h)
     const lateral=cos(s.face)*s.vx+sin(s.face)*s.vz
     s.lean=damp(s.lean,-lateral*.029,5,h)
     s.x=clamp(s.x+s.vx*h,-142,142);s.z=clamp(s.z+s.vz*h,-142,142)
     s.impact*=Math.exp(-6*h)
     for(const [x,z,top] of pillars)if(s.y<top+1.12)s.impact=Math.max(s.impact,separate(s,s,x,z,2.65,.19))
     const ballast=(Number(!!i.action)-Number(!!i.lower))*19
     s.dy+=h*(ballast-s.dy*(1.31+.132*abs(s.dy)))
     const bed=bottom(s.x,s.z)+3.2
     s.y+=h*s.dy
     if(s.y<bed||s.y>4.6){
       s.y=clamp(s.y,bed,4.6)
       s.impact=Math.max(s.impact,abs(s.dy));s.dy*=-.16
     }
     s.pace=s.vx*sin(s.face)-s.vz*cos(s.face)
     s.rotor+=h*(4+s.pace*1.65)
   })
   sub(s,t);tick.value=t;water.material.uniforms.t.value=t
   dots(dt,s.x,s.y-12,s.z)
   animateLife(t);sway(t);oxygen(s,t)
   wake(s.x,s.y,s.z,s.face,1.79,1.4,t,Math.max(0,s.pace)*.02)

   rays.forEach((o,j)=>o.position.set(s.x+((j*19.05+t*.5)%68)-34,0,s.z-16-j%5*9))
   const v=(t*.34)%1
   lockRing(s,t,i.recover)
   sonar.position.set(s.x,s.y,s.z)
   sonar.scale.setScalar(3.78+36*v);sonar.material.opacity=.56*(1-v)**2*min(v*12,1)
   const distance=cam.aspect<1?12:8
   focus.set(s.x,s.y,s.z)
   desired.set(s.x-distance*sin(i.yaw),min(6.7,s.y+1.75+i.pitch*6+s.impact*.016*sin(t*17)),s.z+distance*cos(i.yaw))
   boom(cam,focus,desired,bottom,.64)
   cam.lookAt(s.x+sin(i.yaw)*6,s.y+1.4,s.z-cos(i.yaw)*6)
 }}
}
