import {capture} from '../showcase/capture.js'
import {seaplaneTrim,slipstream,harbor} from './flyby.js'
import * as THREE from 'three'

const {PI,sin,cos,max,min,hypot}=Math
const clamp=(n,low,hi)=>min(hi,max(n,low))
const TOTAL=18, spacing=78
export const course=Array.from({length:TOTAL},(_,i)=>({
 x:i===0?0:10*sin(i*.86)+3*sin(i*1.37),
 y:11+5*sin(i*1.12),
 distance:61+i*spacing,
}))
function randomGenerator(){
 let state=351
 return ()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
}

function model(){
 const plane=new THREE.Group()
 const orange=0xff7826,cream=0xfff4d8,red=0xf43b22,blue=0x143754
 const body=new THREE.SphereGeometry(1,20,12)
 const boxGeo=new THREE.BoxGeometry()
 function part(geometry,color,x,y,z,w,h,d){
   const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,roughness:.49,metalness:.12}))
   mesh.position.set(x,y,z);mesh.scale.set(w,h,d);plane.add(mesh)
   return mesh
 }
 const box=(...a)=>part(boxGeo,...a)
 const egg=(...a)=>part(body,...a)
 // Tapered fuselage, bubble canopy, pontoons, floats and stripes.
 egg(orange,0,0,-.25,.58,.59,2.02)
 egg(cream,0,-.15,.9,.38,.36,1.48)
 egg(blue,0,.44,-.44,.43,.47,.86)
 egg(0x8ee4ef,0,.57,-.47,.391,.36,.72)
 egg(blue,0,.49,-.06,.432,.42,.098)
 egg(orange,0,.35,.24,.44,.33,.31)
 box(orange,0,.02,1.83,2.48,.12,.62)
 box(red,0,.45,1.88,.14,1.15,.63).rotation.x=.34
 box(cream,0,.77,1.99,.16,.15,.61).rotation.x=.34
 for(const i of [-1,1]){
  const wing=new THREE.Group()
  for(const [x,w,c] of [[1.49,2.98,orange],[3.15,.34,cream],[3.53,.42,red],[3.94,.4,orange]]){
    const p=box(c,i*x,0,0,w,.155,1.32)
    wing.add(p)
  }
  const tip=egg(orange,i*4.12,0,0,.25,.08,.66)
  wing.add(tip)
  wing.rotation.z=i*.062;wing.position.set(0,-.08,-.37);plane.add(wing)
  box(cream,2.22*i,.081,.23,1.4,.088,.25).rotation.z=.06*i
  box(red,i*1.09,.03,1.82,.22,.145,.63)
  egg(blue,i*.87,-.88,0,.186,.174,1.44)
  egg(cream,i*.87,-.84,0,.195,.136,1.46)
  for(const z of [-.72,.62])box(blue,i*.62,-.55,z,.082,.79,.1).rotation.z=i*.65
  egg(cream,i*4.29,.19,-.37,.09,.092,.12)
 }
 const blades=new THREE.Group()
 for(let i=0;i<3;i++){
  const b=new THREE.Group()
  b.add(egg(blue,0,.74,0,.11,.69,.044),egg(cream,0,1.31,0,.077,.14,.05))
  b.rotation.z=i*PI*2/3;blades.add(b)
 }
 blades.position.z=-2.22;plane.add(blades)
 egg(red,0,0,-2.28,.18,.18,.29)
 seaplaneTrim(plane)
 return {plane,blades}
}

function makeScene(canvas){
 const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})
 if(!context)return software(canvas)
 const renderer=new THREE.WebGLRenderer({canvas,context,antialias:true})
 renderer.setPixelRatio(Math.min(1.65,devicePixelRatio))
 const scene=new THREE.Scene(),world=new THREE.Group(),random=randomGenerator()
 scene.add(world)
 const camera=new THREE.PerspectiveCamera(55,1,.2,780)
 const sky=new THREE.Color(0xb1e5f5)
 scene.background=sky;scene.fog=new THREE.Fog(sky,65,360)
 const dome=new THREE.Mesh(new THREE.SphereGeometry(610,36,22),new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,
  uniforms:{topColor:{value:new THREE.Color(0x1388d4)},horizon:{value:sky},sun:{value:new THREE.Color(0xffdc83)}},
  vertexShader:`varying vec3 pos; void main(){pos=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 pos; uniform vec3 topColor,horizon,sun;
  void main(){vec3 d=normalize(pos);float a=length(d-normalize(vec3(.46,.226,-1.)));
    vec3 c=mix(horizon,topColor,pow(clamp(d.y*1.8,0.,1.),.65));
    c=mix(c,sun,.5*exp(-a*6.));c+=vec3(1.,.91,.69)*(1.-smoothstep(.068,.072,a));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`
 }))
 scene.add(dome)
 const sunlight=new THREE.DirectionalLight(0xffe8c1,2.45)
 sunlight.position.set(50,80,-40)
 const ambient=new THREE.HemisphereLight(0xfffeff,0x92c4e8,1.96)
 scene.add(sunlight,ambient)
 const ocean=new THREE.Mesh(new THREE.PlaneGeometry(1150,1150),new THREE.ShaderMaterial({
   uniforms:{time:{value:0},travel:{value:0},fogTint:{value:sky},deep:{value:new THREE.Color(0x087db0)},foam:{value:new THREE.Color(0x67eddb)}},
   vertexShader:`varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
   fragmentShader:`varying vec3 v; uniform vec3 deep,foam,fogTint;uniform float time,travel;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*4337.3);}
   void main(){
    vec2 q=vec2(v.x,v.z-travel);
    float bands=sin(q.x*.08+q.y*.042+time*.32)+sin(q.x*.11-q.y*.031-time*.17);
    vec3 c=mix(deep,foam,.23+.11*bands);
    vec2 cell=vec2(q.x*.16,q.y*1.6);cell.x+=floor(cell.y)*.217;
    float seed=hash(floor(cell));
    float ripple=smoothstep(.64,.96,seed)*smoothstep(.05,.25,fract(cell.x))*(1.-smoothstep(.42,.77,fract(cell.x)));
    float shine=pow(1.-clamp(abs((v.x-cameraPosition.x)/(cameraPosition.z-v.z)-.46),0.,1.),8.);
    c+=vec3(.95,1.,1.)*ripple*(.22+shine*1.6)*(.56+.4*sin(time*2.+seed*49.));
    c+=vec3(1.,.77,.45)*shine*.13;
    gl_FragColor=vec4(mix(c,fogTint,smoothstep(45.,320.,length(v-cameraPosition))),1.);
    #include <colorspace_fragment>
   }`
 }))
 ocean.rotation.x=-PI/2;scene.add(ocean)
 function batch(geo,values,light=false){
  const mat=light?new THREE.MeshBasicMaterial():new THREE.MeshStandardMaterial({flatShading:true,roughness:1})
  const b=new THREE.InstancedMesh(geo,mat,values.length),dummy=new THREE.Object3D()
  values.forEach(([x,y,z,w,h,d,color,yaw=0],i)=>{
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.y=yaw;dummy.updateMatrix()
   b.setMatrixAt(i,dummy.matrix);b.setColorAt(i,new THREE.Color(color))
  })
  world.add(b)
 }
 const rock=[],cloud=[],tree=[],beacon=[],coast=[],buoys=[]
 for(let i=0;i<70;i++){
  const z=42-i*25
  const side=i%2===0?1:-1,r=9+random()*17
  const x=side*(30+r+random()*43)
  const h=9+random()*33
  coast.push([x,.06,z,r*1.32,.45,r*1.64,0x74ddcf])
  coast.push([x,.22,z,r*1.18,.68,r*1.42,0xffe5ae])
  rock.push([x,-2,z,r,h,r*1.3,0x7588a1,i])
  rock.push([x,h*.16,z,r*.92,h*.86,r*1.21,0x59aa74,i])
  for(let j=0;j<6;j++){
   const a=j*1.047,sc=.31+random()*.22,px=x+sin(a)*r*.77,pz=z+cos(a)*r
   rock.push([px,0,pz,r*sc,h*sc,r*sc,0x518080,j])
   rock.push([px,.5,pz,r*sc*.95,h*sc,r*sc*.97,0x71b36e,j])
   tree.push([px,h*sc+1,pz,1.45,5+random()*4,1.45,0x13625f])
  }
  if(i%6===0){
   for(let j=0;j<4;j++)beacon.push([x,h*.8+1.95*j,z,1.7,2,1.7,j%2?0xfa6440:0xfff4cc])
   beacon.push([x,h*.8+8,z,2,.8,2,0x274458],[x,h*.8+9,z,1.3,1.6,1.3,0xffde72])
   tree.push([x,h*.8+10.6,z,2.1,1.65,2.1,0xff543c])
  }
  rock.push([side*(112+random()*79),0,z,62,48+random()*80,74,0x647caa,i])
  const cloudX=(random()-.5)*390,cloudY=41+random()*48
  for(let j=0;j<5;j++)cloud.push([cloudX+7*j,cloudY+3*sin(j),z,10+random()*8,4+random()*5,9,0xfff9ea])
 }
 for(const p of course)for(const sign of [-1,1]){
  buoys.push([p.x+sign*6,.4,-p.distance,.58,1.3,.58,0xff6540],[p.x+sign*6,1,-p.distance,.39,.45,.39,0xffffff])
 }
 batch(new THREE.DodecahedronGeometry(1,0),rock)
 batch(new THREE.IcosahedronGeometry(1,1),cloud,true)
 batch(new THREE.ConeGeometry(1,1,7),tree)
 batch(new THREE.CylinderGeometry(.8,1,1,12),[...beacon,...buoys])
 batch(new THREE.CylinderGeometry(1,1,1,14),coast,true)
 const wakes=slipstream(world),mill=harbor(world)
 const {plane,blades}=model();scene.add(plane)
 const shade=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:0x03476d,transparent:true,opacity:.32}))
 shade.rotation.x=-PI/2;shade.scale.set(4.4,1.45,1);scene.add(shade)
 const rings=course.map(p=>{
   const g=new THREE.Group()
   const hoop=(r,t,color,start=0,len=PI*2)=>{
     const obj=new THREE.Mesh(new THREE.TorusGeometry(r,t,7,56,len),new THREE.MeshBasicMaterial({color}))
     obj.rotation.z=start;g.add(obj);return obj
   }
   hoop(4.44,.29,0xff7b16);hoop(4.44,.105,0xfffb98).position.z=.27
   for(let i=0;i<4;i++)hoop(4.95,.091,0xfffbed,i*PI/2,.97)
   g.position.set(p.x,p.y,-p.distance);world.add(g);return g
 })
 const gradients=[['#129ee0','#b7ecff','#097eae','#56ecd6'],['#5669c9','#ffddac','#345c93','#57babb'],['#292963','#ff9986','#222459','#a04d83']]
 const pal=gradients.map(list=>list.map(c=>new THREE.Color(c)))
 const tmp=new THREE.Vector3(),target=new THREE.Vector3()
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  camera.aspect=w/h;camera.fov=camera.aspect<1?68:55;camera.updateProjectionMatrix()
  renderer.setSize(w,h,false)
 }
 resize()
 function draw(s){
  const {t,d,x,y,vx,vy}=s
  world.position.z=d
  const level=clamp((d/spacing-4)/6,0,2)
  const k=min(1,Math.floor(level)),a=level-k
  const uniforms=ocean.material.uniforms
  ;[dome.material.uniforms.topColor.value,sky,uniforms.deep.value,uniforms.foam.value].forEach((col,j)=>col.lerpColors(pal[k][j],pal[k+1][j],a))
  scene.fog.color.copy(sky)
  uniforms.time.value=t;uniforms.travel.value=d
  plane.position.set(x,y+sin(t*3)*.075,0)
  plane.rotation.set(vy*.011+s.pitch*.49,-vx*.017,s.bank-vx*.005,'YXZ')
  blades.rotation.z=s.rotor
  wakes(s);mill(t)
  shade.position.set(x-y*.15,.1,2)
  camera.position.set(x*.92,y*.89+5.6,camera.aspect<1?16:12.7)
  camera.lookAt(target.set(x*.86,y*.79+.62,-19))
  camera.rotateZ(s.bank*.18)
  dome.position.copy(camera.position)
  rings.forEach((ring,i)=>{
    const dist=course[i].distance-d
    ring.visible=dist<275&&dist>-4
    if(!ring.visible)return
    ring.rotation.z=t*.49
    if(dist<0){ring.scale.setScalar(1-dist*.26)}
    else ring.scale.setScalar(1)
  })
  renderer.render(scene,camera)
  const p=course[s.next]
  if(!p)return null
  tmp.set(p.x,p.y,d-p.distance).project(camera)
  return [tmp.x,tmp.y]
 }
 function dispose(){
  scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();o.material?.dispose()})
  renderer.dispose()
 }
 return {resize,draw,dispose}
}

// A lighter perspective projection for browsers without a WebGL 2 context.
function software(canvas){
 const c=canvas.getContext('2d')
 function resize(){
  canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight
 }
 resize()
 function draw(s){
  const w=canvas.width,h=canvas.height
  const skyline=h*.34,scale=min(w*.83,h*.94)
  const sky=c.createLinearGradient(0,0,0,h)
  sky.addColorStop(0,s.next<11?'#419dda':'#5d5395')
  sky.addColorStop(.34,s.next<6?'#d2f7ff':'#ffc993')
  sky.addColorStop(.341,'#3bbccd');sky.addColorStop(1,'#114878')
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  function shape(pts,color){
   c.fillStyle=color;c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill()
  }
  c.fillStyle='#fff4bc';c.beginPath();c.arc(w*.79,h*.18,h*.072,0,2*PI);c.fill()
  for(let i=29;i>=0;i--){
   const z=11+((i*13-s.d)%390+390)%390,f=scale/z
   const x=w*.5+(((i%2)?1:-1)*(58+sin(i)*17)-s.x)*f,y=skyline+(s.y+5)*f
   shape([[x-24*f,y],[x,y-f*(38+sin(i)*17)],[x+19*f,y]],'#367989')
   shape([[x-24*f,y],[x,y-f*(38+sin(i)*17)],[x+2*f,y]],'#68aa78')
   c.fillStyle='#ffffff5c';c.fillRect(w*((i*.617)%1),y,4*f,.23*f)
  }
  let target=null
  for(let i=TOTAL-1;i>=s.next;i--){
   const p=course[i],dist=p.distance-s.d
   if(dist>300)continue
   const f=scale/(dist+13),x=w*.5+(p.x-s.x)*f,y=skyline+(s.y-p.y+5)*f
   if(i===s.next)target=[2*x/w-1,1-2*y/h]
   c.beginPath();c.arc(x,y,f*4.45,0,PI*2);c.lineWidth=f*.59;c.strokeStyle='#f77621';c.stroke();c.lineWidth=f*.21;c.strokeStyle='#ffe876';c.stroke()
  }
  c.save();c.translate(w/2,skyline+5*scale/13);c.scale(scale/13,scale/13);c.rotate(s.vx*.04)
  shape([[-4.3,-.5],[0,-.34],[4.3,-.5],[4.2,-.11],[0,.31],[-4.2,-.11]],'#ff902d')
  for(const i of [-1,1]){
   c.fillStyle='#fff4d1';c.fillRect(i*3-.25,-.47,.44,.45)
   c.fillStyle='#133048';c.fillRect(i*.91-.12,.1,.24,.72)
  }
  c.fillStyle='#153656';c.beginPath();c.arc(0,0,.6,0,2*PI);c.fill()
  c.fillStyle='#f45228';c.fillRect(-.1,-1,.2,1.42)
  c.fillStyle='#ffca53';c.fillRect(-1.2,.12,2.4,.23);c.restore()
  return target
 }
 return {draw,resize,dispose(){},lite:true}
}

export function newFlight(){
 return {phase:'ready',t:0,d:0,x:0,y:11,vx:0,vy:0,thrust:26,rotor:0,bank:0,pitch:0,next:0,score:0,combo:0,hits:0,boost:false,notice:'',ttl:0}
}

export function simulate(s,dt,control){
 const steer=clamp(control.x,-1,1),rise=clamp(control.y,-1,1)
 const drag=1-Math.exp(-dt*6)
 s.thrust+=((control.boost?41:26)-s.thrust)*(1-Math.exp(-dt*3.6))
 s.rotor+=dt*s.thrust*1.28
 s.bank+=(-steer*.54-s.bank)*(1-Math.exp(-dt*4.7))
 s.pitch+=(rise*.224-s.pitch)*(1-Math.exp(-dt*5.2))
 s.vx+=(steer*15-s.vx)*drag;s.vy+=(rise*11-s.vy)*drag
 s.x=clamp(s.x+s.vx*dt,-19,19)
 s.y=clamp(s.y+s.vy*dt,2,21)
 s.t+=dt;s.ttl=max(0,s.ttl-dt)
 s.boost=control.boost
 if(Math.abs(s.x)>=19&&s.vx*s.x>0)s.vx*=-.16
 if(s.y<=2&&s.vy<0||s.y>=21&&s.vy>0)s.vy*=-.2
 s.d+=dt*s.thrust
 const gate=course[s.next]
 if(!gate||s.d<gate.distance)return
 const miss=hypot(s.x-gate.x,s.y-gate.y)
 s.next++
 if(miss<=4.25){
  s.hits++;s.combo++
  const points=(miss<1.6?150:100)+min(s.combo-1,5)*20+(s.boost?30:0)
  s.notice='+'+points;s.score+=points
 }else{
  s.combo=0;s.notice='miss'
 }
 s.ttl=.98
 if(s.next===TOTAL)s.phase='done'
}

export function createFlight(canvas,report,arrow){
 const graphics=makeScene(canvas)
 const keys=new Set()
 let s=newFlight(),last=0,frame=0,target=null,dragging=null,boost=false,lastReport=0,drawFrame=true
 function snap(){report({...s,lite:!!graphics.lite})}
 function clear(){keys.clear();target=null;boost=false;dragging=null}
 function command(action){
   if(action==='photo'){
     graphics.draw(s)
     const resume=s.phase==='flight'
     if(resume)command('pause')
     capture(canvas,'skymail',resume?()=>{canvas.focus({preventScroll:true});command('resume')}:null)
     return
   }
  if(action==='boost'){boost=true;return}
  if(action==='coast'){boost=false;return}
  clear()
  if(action==='start'){s=newFlight();s.phase='flight'}
  if(action==='pause'&&s.phase==='flight')s.phase='pause'
  if(action==='resume'&&s.phase==='pause')s.phase='flight'
  drawFrame=true;snap()
 }
 const pause=()=>{if(s.phase==='flight')command('pause');else clear()}
 const key=e=>{
   if(e.metaKey||e.altKey||e.ctrlKey||e.target.closest('input,textarea,select'))return
   if(document.querySelector('dialog[open]')){pause();return}
   if(e.code==='KeyP'&&!e.repeat)command(s.phase==='pause'?'resume':'pause')
   if(s.phase!=='flight'||(e.code==='Space'&&e.target.closest('button,a')))return
   if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'].includes(e.code)){
     e.preventDefault();keys.add(e.code);target=null
   }
 }
 const up=e=>keys.delete(e.code)
 const start=e=>{
   if(s.phase!=='flight')return
   canvas.setPointerCapture(e.pointerId)
   dragging={id:e.pointerId,x:e.clientX,y:e.clientY,baseX:s.x,baseY:s.y}
   target={x:s.x,y:s.y}
 }
 const move=e=>{
   if(dragging?.id!==e.pointerId||s.phase!=='flight')return
   const k=min(canvas.clientWidth,canvas.clientHeight)
   target={x:clamp(dragging.baseX+(e.clientX-dragging.x)*64/k,-19,19),y:clamp(dragging.baseY-(e.clientY-dragging.y)*42/k,2,21)}
 }
 const stop=e=>{if(dragging?.id===e.pointerId)dragging=null}
 const dir=(a,b)=>+(keys.has(a)||keys.has(b))
 function tick(now){
   const dt=clamp((now-last)/1000,0,.06)
   last=now
   if(s.phase==='flight'){
    if(document.querySelector('dialog[open]'))pause()
    else simulate(s,dt,{x:target?(target.x-s.x)*.38:dir('ArrowRight','KeyD')-dir('ArrowLeft','KeyA'),
      y:target?(target.y-s.y)*.44:dir('ArrowUp','KeyW')-dir('ArrowDown','KeyS'),boost:boost||keys.has('Space')})
    drawFrame=true
    if(now-lastReport>80||s.phase==='done'){snap();lastReport=now}
   }
   if(drawFrame){
    const next=graphics.draw(s)
    arrow.hidden=!next||s.phase!=='flight'
    if(next&&s.phase==='flight'){
      arrow.style.left=clamp(50+50*next[0],7,93)+'%'
      arrow.style.top=clamp(50-50*next[1],18,86)+'%'
      arrow.textContent=next[0]<-1?'◀':next[0]>1?'▶':Math.ceil(course[s.next].distance-s.d)+' m'
    }
    drawFrame=false
   }
   frame=requestAnimationFrame(tick)
 }
 const observer=new ResizeObserver(()=>{graphics.resize();drawFrame=true})
 observer.observe(canvas)
 const visible=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pause()})
 visible.observe(canvas)
 const events=[[window,'keydown',key],[window,'keyup',up],[window,'blur',pause],[document,'visibilitychange',pause],
 [canvas,'pointerdown',start],[canvas,'pointermove',move],[canvas,'lostpointercapture',stop]]
 events.forEach(([el,name,fn])=>el.addEventListener(name,fn))
 snap();frame=requestAnimationFrame(tick)
 return {command,dispose(){cancelAnimationFrame(frame);observer.disconnect();visible.disconnect();events.forEach(([el,name,fn])=>el.removeEventListener(name,fn));graphics.dispose()}}
}
