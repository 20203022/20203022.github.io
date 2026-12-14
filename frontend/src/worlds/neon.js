import {boulevard,commuter} from './models/scenery'
import {grandTourer} from './models/premium'
import {coupe} from './models/coupe'
import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import {batch,glow,weather,atmosphere,PI,exp,random,sin,cos,abs,floor,clamp,damp,smoothTurn} from './craft'

const cyan='#28f6ff',pink='#ff328b',orange='#ffae38'
function billboard(scene,x,y,z,angle,text,c){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=152
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#101128';ctx.fillRect(0,0,512,152);ctx.strokeStyle=c;ctx.lineWidth=4;ctx.strokeRect(6,6,500,140)
 ctx.font='bold 74px Arial, sans-serif';ctx.fillStyle=c;ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.shadowBlur=14;ctx.shadowColor=c;ctx.fillText(text,256,80,462)
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(16,4.75),new T.MeshBasicMaterial({map:texture}))
 sign.position.set(x,y,z);sign.rotation.y=angle;scene.add(sign)
}
export function neon(scene,map){
 const r=random(51),{add,finish}=batch(scene)
 const sky=atmosphere(scene,0x070517,0xb43192,[.09,.18,-1],true)
 scene.fog=new T.FogExp2('#331858',.0088)
 scene.add(new T.HemisphereLight(0xd6caff,0x8968c3,1.25))
 const light=new T.DirectionalLight(0x8fc2ff,1.6)
 light.position.set(8,24,5);scene.add(light)
 const shader=Reflector.ReflectorShader
 const street=new Reflector(new T.PlaneGeometry(820,820),{textureWidth:640,textureHeight:384,multisample:0,shader:{...shader,
  vertexShader:shader.vertexShader.replace('varying vec4 vUv;','varying vec4 vUv; varying vec2 street;').replace('vUv = textureMatrix','street=position.xy; vUv = textureMatrix'),
  fragmentShader:shader.fragmentShader.replace('varying vec4 vUv;',`varying vec4 vUv; varying vec2 street;
  float hash(vec2 p){return fract(sin(dot(p,vec2(17.4,47.83)))*986.113);}
  `).replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
    float grit=hash(floor(street*vec2(19.,62.)));
    vec2 uv=vUv.xy/vUv.w+vec2(.003,.023)*(grit-.5);
    vec3 shine=texture2D(tDiffuse,uv).rgb;
    shine+=texture2D(tDiffuse,uv+vec2(.001,.018)).rgb;
    shine+=texture2D(tDiffuse,uv-vec2(.001,.018)).rgb;
    vec2 lane=abs(mod(street+32.,64.)-32.);
    float edge=min(lane.x,lane.y);
    float dash=max(lane.x,lane.y);
    float line=step(abs(edge-5.2),.08)*step(13.,dash)*step(3.,mod(dash,7.));
    line+=step(abs(edge-.18),.066)*step(11.,dash);
    float crosswalk=step(abs(dash-12.),1.)*step(edge,9.)*step(.68,mod(edge,1.33));
    vec3 asphalt=vec3(.011,.016,.039)+.021*grit+line*vec3(.48,.34,.17)+.26*crosswalk;
  `).replace('vec4( blendOverlay( base.rgb, color ), 1.0 )','vec4(asphalt+shine*(.084+.066*grit),1.)')
 }})
 street.rotation.x=-PI/2;scene.add(street)
 const words=['午夜电台','NIGHT  /  08','月光市场','雨 巷','CITY LOOP','空中花园','风驰','NEON','不夜城']
 for(let i=-4;i<=3;i++)for(let j=-4;j<=3;j++){
  const x=32+64*i,z=32+64*j
  const accent=r()<.4?cyan:r()<.61?pink:orange
  add('box','#222644',x,.12,z,44,.245,44)
  for(const dir of [-1,1]){
    add('box',accent,x,.35,z+dir*21.94,41,.21,.2,0,0,0,true)
    add('box',accent,x+dir*21.94,.35,z,.2,.21,41,0,0,0,true)
  }
  for(let u of [-1,1])for(let v of [-1,1]){
   const a=x+u*10,b=z+v*10,h=15+r()**2*92,wide=14+r()*6
   add('box','#191c3c',a,h/2,b,wide,h,wide)
   add('box',accent,a,h,b,wide+.07,.22,wide+.07,0,0,0,true)
   add('box',accent,a+u*wide/2, h/2,b+v*wide/2,.175,h,.175,0,0,0,true)
   const wc=[cyan,'#999fff','#ffd493','#ff8eae'][floor(r()*4)]
   for(let n=-3;n<4;n++){
     const pos=n*wide*.145
     add('box','#111428',a+pos,h/2,b+v*(wide/2+.15),.19,h,.32)
     add('box','#13162b',a+u*(wide/2+.15),h/2,b+pos,.32,h,.19)
   }
   add('box',wc,a,4,b+v*(wide/2+.24),wide*.94,.24,.3,0,0,0,true)
   add('box',accent,a+u*(wide/2+.24),4,b,.3,.24,wide*.94,0,0,0,true)
   for(let floorY=3;floorY<h-1;floorY+=3.3){
    const edge=r()*.97+.025
    const color=new T.Color(wc).multiplyScalar(r()>.17?r()*.73:.025)
    add('box',color,a+(1-edge)*u*6,floorY,b+v*(wide/2+.05),edge*(wide-1),.88,.14,0,0,0,true)
    add('box',color,a+u*(wide/2+.05),floorY,b+(1-edge)*v*6,.14,.88,edge*(wide-1),0,0,0,true)
   }
   if(r()<.37)billboard(scene,a,8,b+v*(wide/2+.52),v>0?0:PI,words[floor(r()*words.length)],accent)
   if(r()<.18)billboard(scene,a+u*(wide/2+.53),14,b,PI*u/2,words[floor(r()*words.length)],wc)
   const px=x+u*21,pz=z+v*21
   add('column','#546290',px,3.4,pz,.096,6.8,.096)
   add('box','#ccd9ff',px,6.82,pz,.27,.27,1.7,0,0,0,true)
   if(r()<.22)glow(scene,map,accent,px,6.7,pz,6,5,.5)
  }
  if((i+j)%3===0){
   add('box','#121433',x-32,15,z,27,3,6)
   for(const d of [-1,1])add('box',cyan,x-32,15,z+3.1*d,27,.25,.22,0,0,0,true)
  }
 }
 finish()
 boulevard(scene)
 const car=scene.userData.asset?grandTourer(scene,map):coupe(scene,map),sedan=commuter()
 // Long light trails from passing traffic on the cross streets.
 const traffic=Array.from({length:13},(_,i)=>{
   const g=sedan.clone()
   scene.add(g)
   for(const side of [-1,1]){
    glow(g,map,'#6bdfff',2.1,.64,side*.6,3.2,1.1,.87)
    glow(g,map,'#ff276d',-2.1,.67,side*.61,3.7,1.2,.9)
   }
   g.rotation.y=i%2?PI:0
   return g
 })
 const ambient=new T.PointLight(0xf8b986,44,14);scene.add(ambient)
 const rain=weather(scene,1200,'#aaebff',35,19,.051,19)
 const s={x:0,z:27,y:0,face:0,steer:0,pace:0,heading:0}
 const distanceToRoad=n=>n-64*Math.round(n/64)
 return {sky,s,radius:204,ground:()=>0,dispose:()=>street.dispose(),update(dt,i,cam,t){
   const brake=i.action,vmax=i.boost?52:35
   s.pace=damp(s.pace,i.z>=0?vmax*i.z:12*i.z,brake?3:i.z?1.8:.84,dt)
   s.steer=damp(s.steer,i.x,11,dt)
   s.face+=s.steer*dt*(brake?2.65:1.72)*clamp(abs(s.pace)/6,0,1)*(s.pace<0?-1:1)
   s.heading+=smoothTurn(s.heading,s.face)*(1-exp(-dt*(brake?2.8:8)))
   traffic.forEach((g,j)=>{
     const dir=j%2===1?-1:1
     g.position.set(dir*((t*(8+j%6)+j*81.82)%440-220),0,(j%7-3)*64+dir*3.65)
     const range=Math.hypot(g.position.x-s.x,g.position.z-s.z)
     g.visible=range>5&&range<147
   })
   const x=clamp(s.x+sin(s.heading)*s.pace*dt,-202,202),z=clamp(s.z-cos(s.heading)*s.pace*dt,-202,202)
   if(abs(distanceToRoad(x))>8.69&&abs(distanceToRoad(z))>8.69){
    if(abs(distanceToRoad(s.x))<=8.69)s.z=z
    else s.x=x
    s.pace*=.78
   }else{s.x=x;s.z=z}
   if(!i.look)i.yaw+=smoothTurn(i.yaw,s.heading)*(1-exp(-dt*4.1))
   car(s,i,dt);rain(dt,s.x,0,s.z)
   ambient.position.set(s.x,4,s.z)
   const d=cam.aspect<1?10:7.13
   cam.position.set(s.x-d*sin(i.yaw),3.2+i.pitch*4,s.z+d*cos(i.yaw))
   cam.lookAt(s.x+sin(i.yaw)*5,1.2,s.z-cos(i.yaw)*5)
   for(const child of scene.children)if(child.isSprite)child.material.opacity=.39+.21*sin(t*3+child.position.x)
 }}
}
