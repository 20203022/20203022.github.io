import {hillside} from './places.js'
import {flight,skyway} from './missions.js'
import {trailPair} from '../trails/elements.js'
import {integrate,propel,separate,boom} from './physics.js'
import {detail} from '../trails/materials.js'
import {grove,trail,mountain} from './models/grove.js'
import {blossom} from './models/scenery.js'
import {wanderer} from './models/rig.js'
import {traveler} from './models/traveler.js'
import * as T from 'three'
import {part,batch,terrain,atmosphere,shadowDisc,weather,PI,floor,cos,sin,exp,max,min,abs,hypot,clamp,random,smoothTurn} from './craft.js'

function land(x,z){
 const cliff=clamp((hypot(x,z)-188)/108,0,1)
 const hills=6.4*sin(x*.041)*cos(z*.027)+3*sin(z*.062+x*.022)+1.2*sin(.108*x-.047*z)
 return hills+cliff*(42+19*cos(x*.09)+13*sin(z*.09)) + 8*exp(-((x-53)**2+(z+42)**2)/630)
}
function roof(add,x,y,z,r){
 for(let i=0;i<6;i++){
  const a=i/6
  add('tile','#203240',x,y+.13*r*i,z,r*(1.4-a),.145*r,r*(1.4-a))
 }
 for(const dx of [-1,1])for(const dz of [-1,1]){
  add('box','#25313a',x+dx*r*.91,y+.09*r,z+dz*r*.91,r*.56,r*.091,r*.17,-dx*dz*PI/4,.33*dx)
  add('ball','#ff5728',x+dx*r*.87,y-r*.19,z+dz*r*.87,.28,.44,.28,0,0,0,true)
 }
 // Gold fascia, brackets, hip rafters, copper lantern caps and balcony rails.
 for(const d of [-1,1]){
  for(const k of [-1,1]){
   const edge=.87*r
   add('column','#a6611c',x+k*edge,y-r*.115,z+d*edge,.23,.115,.23)
   add('column','#a6611c',x+k*edge,y-r*.269,z+d*edge,.19,.124,.19)
   add('column','#bc2619',x+k*edge,y-r*.307,z+d*edge,.051,.44,.051)
   add('box','#c88a41',x+k*r*.68,y+r*.19,z+d*r*.68,.12,.116,r*1.17,k*d*PI/4,0,d*.31)
  }
  for(let i=-6;i<=6;i++){
   const q=r*i*.116
   add('box','#691f16',x+q,y-3.35,z+d*r*.778,.092,1.085,.102)
   add('box','#691f16',x+d*r*.778,y-3.35,z+q,.102,1.085,.092)
   add('box','#ebae65',x+q,y-.37,z+d*r*.71,.192,.212,.63)
   add('box','#ebae65',x+d*r*.71,y-.37,z+q,.63,.212,.192)
  }
  for(const [height,radius,color] of [[0,.984,'#d59e5a'],[-2.79,.778,'#8c3527'],[-3.9,.8,'#813323']]){
   add('box',color,x,y+height,z+radius*r*d,2*radius*r,.112,.115)
   add('box',color,x+radius*r*d,y+height,z,.115,.112,2*radius*r)
  }
 }
 add('tile','#f0b761',x,y+.8,z,r*.87,.089,r*.87)
}
function shrine(add,x,z,size){
 const h=land(x,z),levels=size===1?1:5
 add('box','#b6a895',x,h-.2,z,11*size,1.35,10*size)
 for(let i=0;i<levels;i++){
   const b=h+.44+i*6.4,r=(5-i*.37)*size
   for(const a of [-1,1])for(const d of [-1,1]){
     add('column','#982519',x+a*r*.62,b+2,z+d*r*.62,.24,4,.24)
     add('column','#473934',x+a*r*.62,b+.28,z+d*r*.62,.36,.56,.36)
   }
   if(levels>1){
    add('box','#8b3220',x,b+1.94,z,r*1.07,3.87,r*1.07)
    add('box','#ffbf61',x,b+2.16,z,r*1.089,1.77,r*1.09,0,0,0,true)
    for(let j=-3;j<=3;j++)for(const sign of [-1,1]){
     add('box','#6c2716',x+j*r*.14,b+2,z+sign*r*.55,.19,3.7,.22)
     add('box','#6c2716',x+sign*r*.55,b+2,z+j*r*.14,.22,3.7,.19)
    }
   }
   add('box','#a52d18',x,b+3.7,z,r*1.66,.47,r*1.66)
   roof(add,x,b+4,z,r)
 }
 add('cone','#d99633',x,h+levels*6.4+3.4,z,.35,6,.35)
}

function blades(scene){
 const r=random(773),count=42000
 const geometry=new T.InstancedBufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute([-.033,0,0,.033,0,0,0,1,0],3))
 const values=new Float32Array(count*4)
 for(let i=0;i<count;i++){
  const x=(r()-.5)*54,z=(r()-.5)*54
  values.set([x,z,.23+r()*.57,r()],i*4)
 }
 geometry.setAttribute('seed',new T.InstancedBufferAttribute(values,4));geometry.instanceCount=count
 const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:{value:0},eye:{value:new T.Vector2()}},
 vertexShader:`attribute vec4 seed;uniform vec2 eye;uniform float clock;varying vec3 v;
 void main(){
  vec2 p=mod(seed.xy-eye+27.,54.)-27.+eye;
  float x=p.x,z=p.y;
  float cliff=clamp((length(p)-188.)/108.,0.,1.);
  float y=6.4*sin(x*.041)*cos(z*.027)+3.*sin(z*.062+x*.022)+1.2*sin(.108*x-.047*z)
    +cliff*(42.+19.*cos(x*.09)+13.*sin(z*.09))+8.*exp(-dot(p-vec2(53,-42),p-vec2(53,-42))/630.);
  float h=seed.z*(1.-smoothstep(19.,27.,distance(p,eye)))*smoothstep(1.25,3.,abs(x-3.*sin(z*.083)));
  float a=seed.w*6.28;
  vec3 blade=vec3(x+position.x*cos(a),y-.11+h*position.y,z+position.x*sin(a));
  blade.x+=h*position.y*(.33+.316*sin(z*.62+x*.13+clock*2.));
  v=mix(vec3(.028,.107,.035),vec3(.333,.462,.119),seed.w)*(.43+.62*position.y);
  gl_Position=projectionMatrix*viewMatrix*vec4(blade,1.);
 }`,
 fragmentShader:`varying vec3 v;void main(){gl_FragColor=vec4(v,1.);
 #include <colorspace_fragment>
 }`})
 const g=new T.Mesh(geometry,material);g.frustumCulled=false;scene.add(g)
 return (s,t)=>{material.uniforms.clock.value=t;material.uniforms.eye.value.set(s.x,s.z)}
}
export function valley(scene,map){
 const sky=atmosphere(scene,0x377acf,0xffe9b6,[-.33,.24,-1])
 scene.fog=new T.FogExp2(0xf5dfbc,.00395)
 const sun=new T.DirectionalLight(0xffe7a9,2.47)
 const target=sun.target
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-33,right:33,top:33,bottom:-33,near:1,far:146})
 sun.shadow.normalBias=.055;sun.shadow.bias=-.00025
 scene.add(sun,target,new T.HemisphereLight(0xfff6dc,0x91a4ad,1.47))
 const {add,finish}=batch(scene,{blossom,mountain}),r=random(723)
 const earth=new T.Color('#819635'),path=new T.Color('#d4ac63')
 const canopy=grove(scene)
 const ground=terrain(scene,640,344,land,(x,z,y)=>{
   const tint=earth.clone().multiplyScalar(.73+.23*sin(.15*x+.42*z)+.34*r())
   if(abs(x-3*sin(z*.083))<1.9+.28*r())tint.lerp(path,.84)
   if(y<-5.8)tint.set('#879456')
   return tint
 })
 trail(ground.material)
 detail(ground.material,scene.userData.materials,'woodland',[140,140],[2.8,3.3,5.1])
 const water=part(scene,'flat','#57acb7',0,-6.15,0,650,650,1)
 water.rotation.x=-PI/2;water.material.roughness=.21;water.castShadow=false
 const current={value:0}
 water.material.onBeforeCompile=program=>{
  program.uniforms.clock=current
   program.vertexShader='varying vec3 streamPoint;\n'+program.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstreamPoint=(modelMatrix*vec4(position,1.)).xyz;')
  program.fragmentShader='varying vec3 streamPoint; uniform float clock;\n'+program.fragmentShader.replace('#include <color_fragment>', `
    #include <color_fragment>
    vec2 p=streamPoint.xz;
    float wave=.5+.22*sin(p.x*2.+p.y*4.+clock)+.28*sin(p.y*9.+clock*1.7+1.7*sin(p.x+p.y));
    diffuseColor.rgb=mix(vec3(.032,.26,.265),vec3(.17,.53,.46),wave);
    float ripple=sin(p.x*9.+p.y*21.+clock*2.7+2.*sin(p.y*3.+p.x));
    float edge=1.-abs(normalize(streamPoint-cameraPosition).y);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.62,.61),edge*edge*.68);
    diffuseColor.rgb+=vec3(.91,.78,.56)*smoothstep(.887,.963,wave+.121*ripple);
  `)
 }
 for(let i=0;i<100;i++){
   const a=i*2.4,l=215+r()*131
   const radius=23+r()*32,peak=47+r()*88
   add('stone','#26465a',sin(a)*l,0,cos(a)*l,radius,peak,radius*.87,a)
   add('mountain','#21394e',sin(a)*l,peak*.58,cos(a)*l,radius*.94,peak*.88,radius*.8,a,.17*sin(a))
 }
 const structures=[[16,-76,1.43],[-56,14,1],[96,70,1.4],[-90,-104,1.26],[0,156,1],[-151,68,1.39],[140,-73,1]]
 const [tower,gate,porch]=scene.userData.places??[]
 for(const [x,z,s]of structures)if(s===1?!porch:!tower)shrine(add,x,z,s)
 hillside(scene,land,map)
 const colliders=[],desired=new T.Vector3(),focus=new T.Vector3()
 for(let i=0;i<690;i++){
   const x=r()*416-208,z=r()*416-208,y=land(x,z)
   if(y<-5.5||abs(x-3*sin(z*.083))<6||hypot(x,z-12)<14||structures.some(([a,b])=>hypot(x-a,z-b)<10))continue
   if(x>0&&x<26&&z<11&&z>-52)continue
   const scale=1+r()*2.1
   colliders.push([x,z,.34+.24*scale,y+scale*2.6])
   if(r()<.35){add('stone','#74817a',x,y-.4,z,scale,scale*.75,scale*.91,r()*6);continue}
   add('taper','#584030',x,y+scale,z,.24*scale,scale*3,.24*scale,0,r()*.21)
   if(r()<.47){
    for(let j=0;j<5;j++){
      const f=scale*(1.2-.187*j)
      canopy.spray(x,y+(1.66+j*.53)*scale,z,f,j%2?'#245643':'#417a49',8)
    }
   }else{
    const color=['#ff9380','#fcb3ac','#ef8264','#abca45','#c6491a'][floor(r()*5)]
    for(let j=0;j<6;j++){
     canopy.spray(x+sin(j*3)*scale,y+scale*(2.54+j*.24),z+cos(j*3)*scale,scale*1.23,color,6)
    }
   }
 }
 // Landmark gates straddle the road without blocking it.
 if(!gate)for(const z of [-19,-83,76,128]){
   const x=3*sin(z*.083),y=land(x,z)
   for(const d of [-1,1]){
    add('column','#ab2016',x+3.3*d,y+2,z,.31,8,.31)
    add('box','#474640',x+d*3.3,y,z,1,1.7,1)
    add('ball','#ff4f27',x+2.5*d,y+4.4,z,.39,.6,.39,0,0,0,true)
    for(const j of [-1,1]){
      add('column','#fcae33',x+2.5*d,y+4.4+j*.53,z,.271,.134,.271)
      add('column','#c48746',x+3.3*d,y+3.31+j*.164,z,.417,.131,.417)
      add('box','#c55526',x+d*4.36,y+6.94,z+j*.49,2.42,.207,.22,0,d*.32)
    }
    add('column','#e74917',x+2.5*d,y+3.56,z,.081,.485,.081)
    add('box','#eaaa51',x+3.3*d,y+5.66,z,.91,.349,.884)
   }
   add('box','#931a11',x,y+5.25,z,9,.42,.42)
   add('box','#b12518',x,y+6.14,z,10.5,.73,.76)
   add('box','#33353a',x,y+6.65,z,11,.31,1.28)
   add('box','#2d3639',x,y+5.7,z,1.6,1.3,.87)
   for(let j=-13;j<=13;j++){
     const k=j/13
     add('column','#344458',x+k*5.46,y+6.82+.5*k**6,z,.215,1.64,.215,0,0,PI*.5)
     add('box','#d99c40',x+k*5.46,y+6.61+.5*k**6,z+.85,.38,.061,.03)
   }
   for(const side of [-1,1]){
     add('box','#ebb260',x,y+5.7,z+.451*side,.598,.598,.031,0,PI*.25)
     add('box','#792211',x,y+5.7,z+.486*side,.38,.38,.04,0,PI*.25)
   }
 }
 // Blossoms, boulders and low clusters frame the approach.
 const details=random(623)
 for(let i=0;i<3500;i++){
   const z=16-details()*74,side=details()<.5?-1:1
   const x=3*sin(z*.083)+side*(2.44+details()**2*21),h=land(x,z)
   if(h<-5.85)continue
   if(i%6===0)add('stone','#767e5b',x,h+.02,z,.26,.16,.37,i)
   else {
     const height=.16+details()*.38
     add('blossom',i%5?'#fff5bd':'#ff773b',x,h+height,z,.114,.1,.114,i,.44*sin(i),.58*cos(i))
     add('taper','#7d9837',x,h+height*.46,z,.014,height+.15,.014)
   }
 }
 for(const [x,z] of [[-9,-6],[14,-18],[-20,-49],[8,-34]]){
   const h=land(x,z)
   add('column','#513831',x,h+2.3,z,.32,8,.33)
   for(let k=0;k<8;k++){
    const a=2.4*k,px=x+sin(a)*3,pz=z+cos(a)*3,py=h+5.6+2.2*details()
    add('taper','#412831',x+1.5*sin(a),py-2.3,z+1.5*cos(a),.22,5.6,.25,a,0,.67)
    canopy.spray(px,py,pz,2.17,'#ff9c9b',82)
    for(let n=0;n<106;n++){
     const b=n*2.4,q=.78+details()*1.5
     const sx=px+sin(b)*q,sy=py+2.44*details()-1,sz=pz+cos(b)*q
     if(n%5===0)canopy.spray(sx,sy,sz,.74,n%2?'#ed848d':'#ffbfb2',5)
     for(let m=0;m<5;m++){
       const a=m*1.257,radius=.064+.13*details()
       add('blossom',m%3?'#ffb5ac':'#ffddd0',sx+.53*sin(a),sy+.48*cos(b+m),sz+.54*cos(a),radius,.107,radius,b,.9*sin(a),1.5*cos(b))
     }
    }
   }
 }
 finish();canopy.finish()
 const updateGrass=blades(scene),actor=scene.userData.asset?wanderer(scene):traveler(scene),leaves=weather(scene,280,'#ffdbc4',38,14,.09,.85)
 const wisps=trailPair(scene,{length:24,color:'#ffe1a8',width:.086})
 const shade=shadowDisc(scene,map,2.3,1.6)
 const s={x:0,y:land(0,12),z:12,face:0,pace:0,vy:0,f:0,vx:0,vz:0,swimming:false,landing:0,grace:0}
 let grounded=true
 return {s,sky,radius:210,ground:land,dispose:()=>sun.shadow.dispose(),
  update(dt,input,cam,t){
   current.value=t
   const {x,z}=s
   if(input.course){
     const run=input.course
     if(dt>0)flight(run,s,input,dt,skyway)
     else s.y=skyway(x,z)+run.alt-1
     actor(s,s.f,t,true);updateGrass(s,t);leaves(dt,s.x,s.y-1,s.z)
     wisps(s.x,s.y+2.3,s.z,s.face,2.75,.4,t,.53);shade.visible=false
     sun.position.set(s.x+42,s.y+63,s.z-34);target.position.set(s.x,s.y,s.z)
     const d=cam.aspect<1?10:7.7
     cam.position.set(s.x-.15*run.v,s.y+2.64,s.z+d)
     cam.lookAt(s.x+.081*run.v,s.y+1.41,s.z-9)
     return
   }
   shade.visible=true
   if(input.respawn)grounded=true
   const walking=min(1,hypot(input.x,input.z))
   const gliding=input.action&&!grounded&&!s.swimming&&s.vy<0
   integrate(dt,(h,j)=>{
     const stride=s.swimming?(input.boost?6:3.6):input.boost?16:9.2
     propel(s,input,input.yaw,stride,s.swimming?3.8:grounded?10:gliding?4:2.41,grounded?11:gliding?.68:2.73,h)
     if(walking>.08)s.face+=smoothTurn(s.face,input.yaw+Math.atan2(input.x,input.z))*(1-exp(-12*h))
     s.x=clamp(s.x+s.vx*h,-205,205);s.z=clamp(s.z+s.vz*h,-205,205)
     for(const [a,b,k]of structures)if(k>1)separate(s,s,a,b,4.55*k)
     for(const [a,b,k,top]of colliders)if(s.y<top&&abs(s.x-a)<k&&abs(s.z-b)<k)separate(s,s,a,b,k)
     const ground=land(s.x,s.z)
     if(grounded)s.grace=.107
     else s.grace=max(0,s.grace-h)
     if(!j&&input.jump&&s.grace>0){s.vy=11;grounded=false;s.grace=0}
     if(s.y<-6.15){
       const push=clamp((-6.15-s.y)/1.16,0,1.68)
       s.vy+=h*(23*(push-1)-s.vy*push*4+.83*sin(t*3))
     }else s.vy=max(gliding?-2.25:-28,s.vy-23*h)
     s.y+=s.vy*h
     if(s.y<=ground||grounded&&s.y-ground<.099&&s.vy<=0){
       if(!grounded)s.landing=max(0,-s.vy-5)
       s.y=ground;s.vy=0;grounded=true
     }else grounded=false
     s.landing*=exp(-9*h)
     s.swimming=s.y< -6.82
   })
   const level=land(s.x,s.z)
   s.pace=hypot(s.vx,s.vz)
   s.f+=dt*s.pace*1.27
   shade.visible=!s.swimming
   wisps(s.x,s.y+2.3,s.z,s.face,2.75,.4,t,gliding?.52:0)
   actor(s,s.f,t,gliding);updateGrass(s,t);leaves(dt,s.x,s.y-1,s.z)
   shade.position.set(s.x,level+.08,s.z)
   sun.position.set(s.x+42,s.y+63,s.z-34);target.position.set(s.x,s.y,s.z)
   const d=cam.aspect<1?7.3:5.28,ca=cos(input.pitch),cx=s.x-d*sin(input.yaw)*ca,cz=s.z+d*cos(input.yaw)*ca
   focus.set(s.x,s.y+1.61,s.z)
   desired.set(cx,max(-5.7,s.y+2.39+d*sin(input.pitch)-min(.24,s.landing*.016)),cz)
   boom(cam,focus,desired,land,.74)
   cam.lookAt(s.x+sin(input.yaw)*3,s.y+1.96,s.z-cos(input.yaw)*3)
  }}
}
