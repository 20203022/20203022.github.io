import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import {part,group,batch,glow,weather,atmosphere,PI,exp,random,sin,cos,abs,floor,clamp,damp,smoothTurn} from './craft'

const cyan='#28f6ff',pink='#ff328b',orange='#ffae38'
function buildCar(scene,map){
 const g=group(scene),paint='#ef4227',trim='#111523'
 const box=(c,x,y,z,w,h,d,lit=false)=>part(g,'box',c,x,y,z,w,h,d,lit)
 const wheels=[]
 box(trim,0,.29,0,2.2,.24,4.4)
 box(paint,0,.52,.04,2.23,.43,4.43)
 box(paint,0,.77,.62,2.14,.2,3.08)
 box(trim,0,.834,0,1.85,.18,3.92)
 box(trim,0,1,.22,1.7,.6,1.89)
 box('#253552',0,1,-.97,1.65,.096,1.38).rotation.x=-.51
 box(paint,0,1.33,.24,1.72,.11,1.82)
 box('#192541',0,1.091,1.42,1.77,.09,1.26).rotation.x=.39
 box(trim,0,.698,2.264,2.12,.29,.07)
 box('#ff241a',0,.742,2.312,1.98,.08,.036,true)
 box(trim,0,1.08,2.04,2.4,.086,.4)
 box('#eee4db',0,.413,2.28,.54,.182,.045,true)
 for(let i=0;i<5;i++)box(trim,.089*(i-2),.416,2.31,.051,.109,.01)
 for(const d of [-1,1]){
   for(const front of [-1,1]){
     const wheel=part(g,'column',trim,1.04*d,.39,front*1.45,.421,.28,.421)
     wheel.rotation.z=PI/2;wheels.push(wheel)
     const hub=part(g,'column','#56647b',1.19*d,.39,front*1.45,.28,.034,.28)
     hub.rotation.z=PI/2
     for(let j=0;j<5;j++)part(hub,'box',trim,0,-d*.53,0,.177,.08,1.73).rotation.y=j*PI/5
     const color=front===1?'#ff271c':cyan
     box(color,.815*d,.69,2.29*front,.44,.14,.1,true)
     glow(g,map,color,.797*d,.734,2.42*front,2.3,1,.93)
   }
   box(paint,d*.956,.811,1.38,.327,.296,1.6)
   box(trim,d*.74,.928,2.04,.077,.336,.21)
   box(paint,d*1.12,.97,-.6,.31,.127,.24)
   box(trim,d*1.18,1.07,2.08,.055,.209,.5)
   box(paint,d*.865,1,1.3,.095,.72,.115).rotation.x=.48
   box(trim,.796*d,.27,2.24,.37,.115,.18)
   box('#0b101b',.96*d,.24,1.5,.49,.5,.89)
   box('#364465',.71*d,.51,2.285,.6,.08,.04)
   for(let n=0;n<6;n++)box('#1b293a',0,.974-n*.012,1.72+n*.042,1.54,.023,.034)
   for(let n=0;n<5;n++)box('#090c14',d*(.3+n*.113),.309,2.28,.043,.27,.15)
   glow(g,map,'#ff6c24',.8*d,.29,2.4,1.2,.65,.47)
 }
 const lights=glow(g,map,'#16bafd',0,.09,1.83,5,.8,.52)
 return (s,input,delta)=>{
  g.position.set(s.x,0,s.z)
  g.rotation.set(.012*sin(s.pace*.25),-s.face,-s.steer*.055,'YXZ')
  wheels.forEach(p=>p.rotation.x+=s.pace*delta*2)
  lights.material.opacity=input.boost?.96:.4
 }
}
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
 const car=buildCar(scene,map)
 // Long light trails from passing traffic on the cross streets.
 const traffic=Array.from({length:13},(_,i)=>{
   const g=group(scene)
   part(g,'box','#253653',0,.48,0,3.9,.82,1.9)
   part(g,'box','#101d33',-.15,1,0,2,.54,1.73)
   for(const side of [-1,1]){
    part(g,'box','#fff4bd',2,.61,side*.6,.1,.17,.47,true)
    glow(g,map,'#6bdfff',2.1,.64,side*.6,3.2,1.1,.87)
    part(g,'box','#ff3359',-2,.66,side*.55,.08,.13,.56,true)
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
     g.visible=Math.hypot(g.position.x-s.x,g.position.z-s.z)>5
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
   const d=cam.aspect<1?10:7.6
   cam.position.set(s.x-d*sin(i.yaw),3.2+i.pitch*4,s.z+d*cos(i.yaw))
   cam.lookAt(s.x+sin(i.yaw)*5,1.2,s.z-cos(i.yaw)*5)
   for(const child of scene.children)if(child.isSprite)child.material.opacity=.39+.21*sin(t*3+child.position.x)
 }}
}
