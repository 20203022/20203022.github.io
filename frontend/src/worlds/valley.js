import * as T from 'three'
import {group,part,batch,terrain,atmosphere,shadowDisc,weather,PI,floor,cos,sin,exp,max,min,abs,hypot,damp,clamp,random,smoothTurn} from './craft'

function land(x,z){
 const cliff=clamp((hypot(x,z)-188)/108,0,1)
 const hills=6.4*sin(x*.041)*cos(z*.027)+3*sin(z*.062+x*.022)+1.2*sin(.108*x-.047*z)
 return hills+cliff*(42+19*cos(x*.09)+13*sin(z*.09)) + 8*exp(-((x-53)**2+(z+42)**2)/630)
}
function player(scene){
 const g=group(scene),ink='#222231',red='#c53422',gold='#eeba58'
 const legs=[],arms=[],tails=[]
 for(const i of [-1,1]){
  const thigh=group(g,i*.135,.86,0);legs.push(thigh)
  part(thigh,'taper',ink,0,-.26,0,.115,.51,.13).rotation.z=PI
  part(thigh,'column','#312739',0,-.62,0,.085,.4,.1)
  part(thigh,'box','#2a2027',0,-.81,-.052,.18,.14,.35)
  const arm=group(g,i*.26,1.43,0);arms.push(arm)
  part(arm,'taper',red,0,-.295,0,.169,.58,.16)
  part(arm,'ball',ink,0,-.64,0,.076,.125,.076)
  part(arm,'column',gold,0,-.51,0,.151,.035,.148)
  const tail=group(g,.08*i,1.51,.2);tails.push(tail)
  part(tail,'box',i===1?red:'#92202b',0,0,.59,.158,.023,1.2)
  part(tail,'box',gold,0,0,1.13,.17,.028,.04)
 }
 for(let j=0;j<9;j++){
   const angle=j*2*PI/9
   part(g,'box','#f2ae43',.392*sin(angle),.565,.315*cos(angle),.084,.04,.024).rotation.y=angle
 }
 part(g,'taper','#8e1b22',0,.88,0,.415,.84,.335)
 part(g,'taper',red,0,1.29,0,.306,.59,.236).rotation.z=PI
 part(g,'column',ink,0,1.1,0,.292,.134,.22)
 part(g,'column',gold,0,1.156,0,.299,.029,.234)
 part(g,'ball','#d09562',0,1.68,-.025,.17,.22,.18)
 part(g,'ball',ink,0,1.7,.061,.203,.258,.176)
 for(let i=-1;i<=1;i+=2){
  part(g,'box',gold,i*.172,1.33,.17,.035,.43,.04).rotation.z=.39*i
  part(g,'ball','#b72914',i*.279,1.42,0,.176,.135,.215)
 }
 part(g,'ball',ink,0,1.46,.193,.101,.28,.093)
 const hat=group(g,0,1.9,0)
 part(hat,'cone','#ce893c',0,0,0,.585,.32,.585)
 part(hat,'column','#f6c060',0,-.15,0,.595,.028,.595)
 part(hat,'ball',gold,0,.148,0,.066,.056,.066)
 part(g,'box','#fcd582',0,1.36,.223,.041,.32,.03).rotation.z=.45
 const kite=group(g,0,1.96,0)
 for(const i of [-1,1]){
  const wing=group(kite)
  wing.rotation.z=i*.12
  part(wing,'box','#e1b65e',i*1.49,0,0,3,.049,.83).rotation.y=-i*.3
  for(let j=0;j<7;j++){
    const feather=part(wing,'ball',j%2?'#f4e4be':'#fff5cc',i*(j*.391+.54),-.044,.36+j*.16,.29,.067,1-j*.08)
    feather.rotation.y=.35*i
  }
  part(kite,'box',gold,i*.52,-.24,0,.049,1.15,.048).rotation.z=-i*1.16
 }
 return (s,f,t,gliding)=>{
   g.position.set(s.x,s.y+.025+.042*abs(sin(f)),s.z)
   g.rotation.y=-s.face
   kite.visible=gliding
   const swing=min(1,s.pace/5)
   for(let j=0;j<2;j++){
     legs[j].rotation.x=gliding?-.62:sin(f+j*PI)*swing*.81
     arms[j].rotation.x=-legs[j].rotation.x*.7
     arms[j].rotation.z=(j===1?1:-1)*(gliding?1.58:.23)
     tails[j].rotation.set(.96-swing*.73+.21*sin(t*6+j),.31*sin(t*4+j*2),0)
   }
 }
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
 const r=random(773),count=24000
 const geometry=new T.InstancedBufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute([-.07,0,0,.07,0,0,0,1,0],3))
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
  blade.x+=h*position.y*(.5+.45*sin(z*.62+x*.13+clock*2.));
  v=mix(vec3(.12,.29,.064),vec3(.72,.84,.183),seed.w)*(.43+.62*position.y);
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
 scene.fog=new T.FogExp2(0xffe7c7,.00545)
 const sun=new T.DirectionalLight(0xffe7a9,2.47)
 const target=sun.target
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-33,right:33,top:33,bottom:-33,near:1,far:146})
 sun.shadow.normalBias=.055;sun.shadow.bias=-.00025
 scene.add(sun,target,new T.HemisphereLight(0xfff6dc,0x91a4ad,1.47))
 const {add,finish}=batch(scene),r=random(723)
 const earth=new T.Color('#819635'),path=new T.Color('#d4ac63')
 terrain(scene,640,344,land,(x,z,y)=>{
   const tint=earth.clone().multiplyScalar(.73+.23*sin(.15*x+.42*z)+.34*r())
   if(abs(x-3*sin(z*.083))<1.9+.28*r())tint.lerp(path,.84)
   if(y<-5.8)tint.set('#879456')
   return tint
 })
 const water=part(scene,'flat','#57acb7',0,-6.15,0,650,650,1)
 water.rotation.x=-PI/2;water.material.roughness=.21;water.castShadow=false
 for(let i=0;i<100;i++){
   const a=i*2.4,l=215+r()*131
   const radius=23+r()*32,peak=47+r()*88
   add('stone','#26465a',sin(a)*l,0,cos(a)*l,radius,peak,radius*.87,a)
   add('cone','#2c435c',sin(a)*l,peak*.58,cos(a)*l,radius*.94,peak*.88,radius*.8,a,.17*sin(a))
 }
 const structures=[[16,-76,1.43],[-56,14,1],[96,70,1.4],[-90,-104,1.26],[0,156,1],[-151,68,1.39],[140,-73,1]]
 for(const [x,z,s]of structures)shrine(add,x,z,s)
 for(let i=0;i<690;i++){
   const x=r()*416-208,z=r()*416-208,y=land(x,z)
   if(y<-5.5||abs(x-3*sin(z*.083))<6||hypot(x,z-12)<14||structures.some(([a,b])=>hypot(x-a,z-b)<10))continue
   if(x>0&&x<26&&z<11&&z>-52)continue
   const scale=1+r()*2.1
   if(r()<.35){add('stone','#74817a',x,y-.4,z,scale,scale*.75,scale*.91,r()*6);continue}
   add('taper','#584030',x,y+scale,z,.24*scale,scale*3,.24*scale,0,r()*.21)
   if(r()<.47){
    for(let j=0;j<3;j++)add('cone',j%2?'#206452':'#2c7454',x,y+(2+j*.72)*scale,z,scale*(1.15-.22*j),scale*2.36,scale*(1.15-.22*j))
   }else{
    const color=['#ff9380','#fcb3ac','#ef8264','#abca45','#c6491a'][floor(r()*5)]
    for(let j=0;j<6;j++){
     add('crown',color,x+sin(j*3)*scale,y+scale*(2.54+j*.24),z+cos(j*3)*scale,scale*1.44,scale*.92,scale*1.2,j)
    }
   }
 }
 // Landmark gates straddle the road without blocking it.
 for(const z of [-19,-83,76,128]){
   const x=3*sin(z*.083),y=land(x,z)
   for(const d of [-1,1]){
    add('column','#ab2016',x+3.3*d,y+2,z,.31,8,.31)
    add('box','#474640',x+d*3.3,y,z,1,1.7,1)
    add('ball','#ff4024',x+2.5*d,y+4.4,z,.39,.6,.39,0,0,0,true)
   }
   add('box','#931a11',x,y+5.25,z,9,.42,.42)
   add('box','#b12518',x,y+6.14,z,10.5,.73,.76)
   add('box','#33353a',x,y+6.65,z,11,.31,1.28)
   add('box','#2d3639',x,y+5.7,z,1.6,1.3,.87)
 }
 // Blossoms, boulders and low clusters frame the approach.
 const details=random(623)
 for(let i=0;i<3500;i++){
   const z=16-details()*74,side=details()<.5?-1:1
   const x=3*sin(z*.083)+side*(2.44+details()**2*21),h=land(x,z)
   if(h<-5.85)continue
   if(i%6===0)add('stone','#767e5b',x,h+.02,z,.26,.16,.37,i)
   else add('stone',i%5?'#fff5bd':'#ff773b',x,h+details()*.61,z,.082,.056,.092,i)
 }
 for(const [x,z] of [[-9,-6],[14,-18],[-20,-49],[8,-34]]){
   const h=land(x,z)
   add('column','#513831',x,h+2.3,z,.32,8,.33)
   for(let k=0;k<8;k++){
    const a=2.4*k,px=x+sin(a)*3,pz=z+cos(a)*3,py=h+5.6+2.2*details()
    add('taper','#412831',x+1.5*sin(a),py-2.3,z+1.5*cos(a),.22,5.6,.25,a,0,.67)
    add('crown','#e57884',px,py,pz,2.2,1.45,2.4)
    for(let n=0;n<58;n++){
     const b=n*2.4,q=.78+details()*1.5
     add('stone',n%3?'#ffa3a5':'#ffd2b6',px+sin(b)*q,py+2.3*details()-.9,pz+cos(b)*q,.57,.49,.69,n)
    }
   }
 }
 finish()
 const updateGrass=blades(scene),actor=player(scene),leaves=weather(scene,280,'#ffdbc4',38,14,.09,.85)
 const shade=shadowDisc(scene,map,2.3,1.6)
 const s={x:0,y:land(0,12),z:12,face:0,pace:0,vy:0,f:0}
 let grounded=true
 return {s,sky,radius:210,ground:land,dispose:()=>sun.shadow.dispose(),
  update(dt,input,cam,t){
   const {x,z}=s
   const walking=min(1,hypot(input.x,input.z))
   const gliding=input.action&&!grounded&&s.vy<0
   s.pace=damp(s.pace,walking*(input.boost?16:9.2),8,dt)
   if(walking>.08)s.face+=smoothTurn(s.face,input.yaw+Math.atan2(input.x,input.z))*min(1,dt*11)
   s.x=clamp(x+sin(s.face)*s.pace*dt,-205,205)
   s.z=clamp(z-cos(s.face)*s.pace*dt,-205,205)
   for(const [a,b,k]of structures){
    if(k>1&&hypot(s.x-a,s.z-b)<4.55*k){s.x=x;s.z=z}
   }
   const level=max(-6.15,land(s.x,s.z))
   if(input.jump&&grounded){s.vy=11;grounded=false}
   s.vy=max(gliding?-2.25:-28,s.vy-23*dt)
   s.y+=s.vy*dt
   if(s.y<=level||grounded){s.y=level;s.vy=0;grounded=true}
   s.f+=dt*s.pace*1.27
   actor(s,s.f,t,gliding);updateGrass(s,t);leaves(dt,s.x,s.y-1,s.z)
   shade.position.set(s.x,level+.08,s.z)
   sun.position.set(s.x+42,s.y+63,s.z-34);target.position.set(s.x,s.y,s.z)
   const d=cam.aspect<1?7.3:5.85,ca=cos(input.pitch),cx=s.x-d*sin(input.yaw)*ca,cz=s.z+d*cos(input.yaw)*ca
   cam.position.set(cx,max(s.y+2.49+d*sin(input.pitch),land(cx,cz)+1.16),cz)
   cam.lookAt(s.x+sin(input.yaw)*3,s.y+1.96,s.z-cos(input.yaw)*3)
  }}
}
