import * as T from 'three'
import {powerplant,stands} from './aviation.js'
import {airspace,outerHeight,polar,setFlight} from './range.js'
import {meridianLights} from '../showcase/flyby.js'
import {atlas,inside} from './atlas.js'
import {settlement,radios} from './details.js'
import {batch,group,TAU,sin,cos,PI,clamp,damp} from '../worlds/craft.js'
import {texture,block,rod,ring,standard,join,light} from '../worlds/models/tools.js'
import {sky,earth,ocean,place,heading,sign} from './nature.js'

const {abs,max,hypot,atan2}=Math
export const route=[[0,-238,52],[109,-810,155],[-61,-1370,189],[-108,-1860,161],[0,-2390,103],[0,-2790,47]]
const strips=[0,-3450]
const ground=12
export function elevation(x,z){
 let value=-50
 for(const k of strips){
   const dx=max(0,abs(x)-169),dz=max(0,abs(z-k)-440)
   value=max(value,ground-max(0,hypot(dx,dz))*.112)
 }
 for(const [a,b,r,h]of [[-985,-1158,650,385],[960,-1343,646,463],[634,-2071,412,192],[-763,-2653,534,219],[1190,-3550,921,419],[-1576,-380,1100,562],[-2314,-2241,1126,754],[2060,-952,1356,714],[-1272,-4560,896,564],[354,-5060,724,427],[-1200,1464,836,298]]){
   const d=hypot(x-a,z-b)/r
   if(d<1.21){
     const u=.009*x+.71*cos(.012*z),v=.012*z+.81*sin(.013*x)
     const spine=abs(sin(u*1.6+.86*v)+.62*cos(1.7*v-u*.7))
     const ravine=abs(cos(3.4*u+1.77*v)+.46*sin(4.9*v-2.7*u))
     const rock=1.04-.134*spine-.059*ravine+.033*cos(u*5.1)*sin(v*4.9)
     value=max(value,h*((1.03-d)*(.97+Math.min(1,.38+d*2.6)*(rock-.97))+.032*sin(.023*z)+.029*cos(.012*x)+.011*sin(u*5.-4.2*v))-.029*h)
   }
 }
 return value
}
export function departure(final){
 return {x:0,z:final?-2230:288,y:final?127:ground,heading:0,roll:0,pitch:final?-.081:0,
   throttle:final?.32:0,air:!!final,guide:true,velocity:final?45:0,vs:final?-3:0,
   index:final?4:0,hits:0,distance:0,started:!!final,landed:false,status:'active',impact:0,warning:'',cockpit:false,follow:true}
}
export function fly(s,i,dt){
 if(!dt||s.status!=='active')return
 const forward=i.z
 const pitch=i.pitch,manual=i.x||pitch||i.rudder
 if(forward>.03)s.started=true
 if(!s.started)return
 const auto=s.guide&&!manual
 const plan=s.plan||route, [x0,z0]=atlas.airroute.sites[s.destination??1]
 const target=plan[s.index]??[x0,z0-20,12]
 const final=s.index>=plan.length-1
 const along=s.z-z0
 const cruise=!!s.plan&&!final&&s.index<plan.length-2
 let targetSpeed=final&&along<750?35:!cruise&&along<1330?47:cruise?72:61
 if(s.landed)targetSpeed=0
 const autoPower=s.landed?0:clamp((targetSpeed-s.velocity)*.049+targetSpeed/75,.05,1)
 if(abs(forward)>.04)s.throttle=clamp(s.throttle+dt*forward*.65,0,1)
 else if(s.guide)s.throttle=damp(s.throttle,autoPower,2,dt)
 if(s.landed&&i.brake)s.throttle=0
 s.rpm=damp(s.rpm??s.throttle,s.throttle,4.2,dt)
 const induced=s.air?1.39+max(0,s.pitch)*10.5+1.53*sin(s.roll)**2:1.09
 const drag=.045*s.velocity+.00094*s.velocity**2
 const accel=s.rpm*9.42-drag-induced-(i.brake&&!s.air?16:0)
 s.velocity=clamp(s.velocity+accel*dt,0,95)
 const aim=atan2(target[0]-s.x,final?max(79,s.z-target[1]):s.z-target[1])
 const error=atan2(sin(aim-s.heading),cos(aim-s.heading))
 s.roll=damp(s.roll,s.air?auto?clamp(error*1.73,-.565,.565):i.x*.95:0,2.26,dt)
 // Coordinated turns use bank angle and true speed. Guidance adds a
 // heading servo to line up with the short island approaches.
 const turnRate=9.81*Math.tan(s.roll)/max(s.velocity,21)
 const yaw=turnRate+(auto?sin(s.roll)*.35:0)+i.rudder*.25
 s.heading+=dt*(s.air?yaw:clamp(s.velocity/9,0,1)*(i.rudder*.38+i.x*.54-(auto?s.heading*.84:0)))
 s.heading=atan2(sin(s.heading),cos(s.heading))
 let goal=target[2]
 if(final&&along<1200)goal=ground+max(0,(along-265)*.095)
 if(final&&along<390)goal=ground+max(-2,(along-170)*.047)
 const rotation=auto?clamp((goal-s.y)/max(62,s.velocity*2.14),-.178,.225):pitch*.33
 const lift=s.velocity>28
 s.pitch=damp(s.pitch,s.air?rotation:lift&&!s.landed?max(0,auto?.166:rotation):0,2.9,dt)
 if(!s.air&&!s.landed&&lift&&s.pitch>.079)s.air=true
 s.warning=''
 if(s.air){
   const load=1/max(.49,cos(s.roll))
   const stall=27*Math.sqrt(load)
   const sink=max(0,stall+3-s.velocity)*1.24+(load-1)*2.36
   s.vs=damp(s.vs,s.velocity*sin(s.pitch)-sink-.21*abs(s.roll),3.4,dt)
   s.y+=s.vs*dt
   if(s.velocity<stall)s.warning='stall'
 }
 s.x+=s.velocity*sin(s.heading)*dt
 s.z-=s.velocity*cos(s.heading)*dt
 s.distance+=s.velocity*dt
 const runway=abs(s.x-x0)<26&&abs(along)<=450
 if(s.air&&s.y<=max(0,elevation(s.x,s.z),outerHeight(s.x,s.z))+.01&&s.vs<0){
   s.impact=abs(s.vs)
   if(!runway||s.impact>5.65||abs(s.roll)>.32||abs(atan2(sin(s.heading),cos(s.heading)))>.34){s.status='rough';return}
   s.y=ground;s.air=false;s.landed=true;s.vs=0
 }
 if(!s.air&&!s.landed&&(s.z< -432||abs(s.x)>27))s.status='edge'
 if(s.landed){
   if(!runway)s.status='edge'
   else if(s.velocity<1.4)s.status='arrived'
 }
 if(!inside('airroute',s.x,s.z)||s.y>2800)s.status='lost'
 const left=hypot(s.x-target[0],s.z-target[1])
 if(s.index<plan.length&&(s.plan?left<(final?58:115):s.z<=target[1])){
   if(hypot(s.x-target[0],s.y-target[2])<=(s.plan?145:43))s.hits++
   s.index++
 }
}

function airport(scene,models,z,id,land=elevation){
 const {add,finish}=batch(scene)
 settlement(scene,z,land,models)
 const y=ground+.21
 add('box','#30393e',0,y,z,50,.26,901)
 add('box','#647071',-95,y-.041,z,140,.18,501)
 for(const d of [-1,1]){
   add('box','#e5e2cf',23.6*d,y+.14,z,.38,.04,894)
   for(let i=-30;i<=30;i++){
     const vz=z+i*14.4
     add('box','#e8ece2',0,y+.141,vz,.54,.024,7.13)
     add('box','#ffce53',d*25.52,y+.24,vz,.48,.3,.48,0,0,0,true)
     add('box',i%2?'#fdf7dd':'#e86543',d*25.7,y+.48,vz,.5,.238,.48,0,0,0,true)
   }
   for(let k=1;k<8;k++)add('box','#faf5eb',d*k*2.76,y+.16,z+395,1.72,.013,29)
   for(let k=-3;k<=3;k++){
     add('box','#f4f4e9',d*11,y+.152,z+k*85,3.12,.014,25)
     add('box','#edba3d',-51,y+.07,z+k*68,57,.038,.27)
   }
 }
 const mark=texture(512,512,c=>{
   c.fillStyle='#30393e';c.fillRect(0,0,512,512)
   c.fillStyle='#fafafa';c.font='900 365px Arial';c.textAlign='center';c.fillText('36',256,389)
 })
 const label=new T.Mesh(new T.PlaneGeometry(23,37),new T.MeshBasicMaterial({map:mark}))
 label.rotation.x=-PI/2;label.position.set(0,y+.183,z+349);scene.add(label)
 place(scene,models['airport-terminal-building'],-123,12.18,z+14,141,'x',PI/2)
 for(let j=-2;j<=2;j++)place(scene,models['single-engine-propeller-plane'],-52,12.37,z+41*j,13,'x',PI*.48)
 place(scene,models['airport-control-tower'],-74,12.26,z+165,40,'y',.25)
 for(let j=0;j<18;j++){
   add('column','#6d7373',-39,16.15,z-206+j*24,.121,8,.121)
   add('box','#d6fbff',-39,20.14,z-206+j*24,1.77,.35,.66,0,0,0,true)
 }
 sign(scene,16,3.7,-75,40,z+171,id,'#ffdda1')
 for(let n=1;n<17;n++)for(const d of [-1,1]){
   const vz=z+449+n*13
   add('column','#b5bfc6',9*d,5.56,vz,.48,14,.48)
   add('box',n%4?'#ffda8d':'#ffffff',9*d,12.84,vz,3,.36,.91,0,0,0,true)
 }
 finish()
}
function panel(cam){
 const deck=group(cam),frame=standard(0x27313a,.3,.48),metal=standard(0x9aa1a2,.74,.29)
 block(deck,frame,0,-.52,-.72,2.4,.53,.388,.084)
 for(const d of [-1,1]){
   rod(deck,frame,[d*.67,-.45,-.73],[d*.74,.56,-.62],.039)
   rod(deck,metal,[d*.67,-.45,-.75],[d*.74,.56,-.653],.017)
 }
 block(deck,frame,0,.58,-.679,1.78,.104,.117,.04)
 const needles=[],gauges=group(deck)
 for(let j=-2;j<=2;j++){
   const dial=texture(256,256,c=>{
     c.fillStyle='#101a22';c.fillRect(0,0,256,256)
     c.translate(128,128);c.fillStyle='#e5f6e7';c.textAlign='center'
     for(let k=0;k<50;k++){
       c.fillRect(-1,-110,k%5?2:4,k%5?9:18)
       if(k%5===0){c.font='20px Arial';c.fillText(String(k*2),0,-70)}
       c.rotate(TAU/50)
     }
     c.font='17px Arial';c.fillText(['RPM','KTS','ALT','VS','HDG'][j+2],0,44)
   })
   const x=j*.178
   const face=new T.Mesh(new T.CircleGeometry(.075,42),new T.MeshBasicMaterial({map:dial}))
   face.position.set(x,-.351,-.512);gauges.add(face)
   ring(gauges,metal,x,-.351,-.511,.078,.004)
   const pin=group(gauges,x,-.351,-.503)
   block(pin,light(0xff7952),0,.027,0,.003,.069,.003);needles.push(pin)
 }
 const avionics=radios(deck,frame,metal)
 join(gauges);join(deck)
 return (s,t,plan)=>{
   avionics(s,t,plan)
   const fit=Math.min(1,cam.aspect*1.04)
   gauges.scale.set(fit,fit,1)
   gauges.position.y=-.351*(1-fit)
   deck.visible=s.cockpit
   deck.position.y=.054
   deck.position.z=-.102
   const a=[s.throttle,s.velocity/97,s.y/260,s.vs/50,s.heading/TAU]
   needles.forEach((p,j)=>p.rotation.z=-TAU*a[j])
 }
}

export function create(ctx){
 const {scene,camera,models,inputs:i,l,ping,finish}=ctx
 const sun=sky(ctx,{far:4760,shadow:88,color:0xa3b9cb,light:2.93})
 scene.add(camera)
 const waves=ocean(scene,96500)
 const stream=airspace(ctx,airport)
 earth(ctx,7400,553,elevation,-1700)
 stands(scene,elevation)
 airport(scene,models,0,'HARBOR');airport(scene,models,-3450,'NORTH')
 const plane=place(scene,models['single-engine-propeller-plane'],0,ground+.35,288,11.3,'x',PI)
 plane.rotation.order='YXZ'
 const spin=powerplant(plane)
 const streaks=meridianLights(scene,plane)
 const instruments=panel(camera)
 const gates=polar.map(([x,z,y])=>{
   const hoop=group(scene,x,y,z)
   const mat=light('#70f6ff')
   for(let k=0;k<16;k++){
     const a=k*PI/8
     block(hoop,mat,42*cos(a),42*sin(a),0,1.9,10,1.6).rotation.z=a
   }
   join(hoop);return hoop
 })
 let s,alt
 function reset(m){
   alt=m;s=departure(m===1)
   if(m===2){s.plan=polar;s.destination=2}
 }
 function step(dt,t,active){
   if(i.tap('KeyV'))s.cockpit=!s.cockpit
   if(i.tap('KeyF')){s.guide=!s.guide;ping(s.guide?l('辅助已开启','Guidance on'):l('手动操纵','Manual control'))}
   const key=k=>Number(i.has(k)||i.tap(k))
   const prior=s.hits
   const x=i.x
   const plan=s.plan||route
   const [tx,tz]=atlas.airroute.sites[s.destination??1]
   const fast=s.plan&&(i.has('ShiftLeft')||i.has('ShiftRight'))&&s.y>160&&s.guide
   const rate=fast?6:1
   for(let j=0;j<rate;j++)fly(s,{x,z:clamp(key('KeyW')-key('KeyS'),-1,1),pitch:clamp(key('ArrowDown')-key('ArrowUp')-i.az,-1,1),rudder:key('KeyE')-key('KeyQ'),brake:!!key('Space')},dt)
   if(s.hits!==prior)ping(l('通过航标 ','Marker ')+s.index+' / '+plan.length)
   plane.visible=!s.cockpit
   plane.position.set(s.x,s.y+.37,s.z)
   plane.rotation.set(-s.pitch,PI-s.heading,-s.roll,'YXZ')
   spin(s,dt);instruments(s,t,plan);streaks(s,t)
   if(i.dx||i.dy)s.lastLook=t
   if(t-(s.lastLook??t)>1.9&&s.follow){
     s.pan=damp(s.pan||0,0,4.2,dt)
     s.tilt=damp(s.tilt||0,0,4.2,dt)
   }
   if(!s.cockpit){
     s.pan=clamp((s.pan??0)+i.dx*.0049,-PI,PI)
     s.tilt=clamp((s.tilt??0)+i.dy*.003,-.136,.79)
   }
   if(i.tap('KeyR'))s.pan=s.tilt=0
   if(i.tap('KeyT')){
     s.follow=!s.follow
     if(s.follow){s.pan=s.tilt=0}
     ping(s.follow?l('已锁定航向','Chase camera'):l('自由环视','Free orbit'))
   }
   s.orbit=damp(s.orbit??0,s.pan??0,i.dx?21:10,dt)
   s.elevation=damp(s.elevation??0,s.tilt??0,i.dy?21:10,dt)
   s.bankView=damp(s.bankView??0,s.roll,8.7,dt)
   const vibration=s.started&&!s.air?Math.min(1,s.velocity/26)*.023*sin(t*43):0
   const touchdown=s.landed&&!s.onGround
   if(touchdown)s.touchTime=t
   s.onGround=s.landed
   const bounce=s.landed?.051*Math.min(3,s.impact)*sin((t-s.touchTime)*17)*Math.exp(-5*(t-s.touchTime)):0
   const up=sin(s.pitch),far=s.cockpit?0:camera.aspect<1?26:17.5
   camera.fov=damp(camera.fov,s.cockpit?78:58+Math.min(3,s.velocity*.047),13,dt||1);camera.updateProjectionMatrix()
   camera.position.set(s.x-sin(s.heading)*far,s.y+vibration+bounce+(s.cockpit?2.84:6.4)-far*up*.48,s.z+cos(s.heading)*far)
   camera.rotation.set((s.cockpit?-.061:-.166)+s.pitch*.75,-s.heading,-s.roll*(s.cockpit?1:.31),'YXZ')
   if(!s.cockpit){
     const a=s.heading+s.orbit+(!active&&t===0?.69:0)
     const h=.25+s.elevation
     camera.position.set(s.x-sin(a)*far*cos(h),Math.max(ground+1.3,s.y+1.45+vibration+bounce+far*sin(h)-up*far*.38),s.z+cos(a)*far*cos(h))
     camera.lookAt(s.x,s.y+2.24,s.z)
     camera.rotateZ(-s.bankView*.33)
   }
   gates.forEach((g,k)=>{
     g.visible=k>=s.index&&k<s.index+2&&k<plan.length
     if(!g.visible)return
     const [x,z,y]=plan[k]
     g.position.set(x,y,z)
     g.scale.setScalar(s.plan?2.44:1)
     g.rotation.y=-atan2(x-s.x,s.z-z)
     g.rotation.z=t*.065
   })
   stream(s)
   s.range=hypot(tx-s.x,tz-s.z)
   s.fast=!!fast
   waves(t);sun.track(s.x,s.y,s.z)
   if(active&&s.status!=='active'){
     const win=s.status==='arrived'
     finish(win,win?l('已安全停稳','Parked safely'):s.status==='rough'?l('接地未通过','Landing missed'):l('偏离航线','Off course'),
       win?l('接地下降率 ','Landing rate ')+s.impact.toFixed(1)+' m/s · '+s.hits+'/'+(alt===1?2:plan.length)+l(' 航标',' markers'):l('对准跑道，减小滚转和下降速度。可从进近练习重新开始。','Align with the runway and reduce bank and sink rate. Try final approach.'))
   }
 }
 return {step,reset,position:()=>s,travel:p=>setFlight(s,p[4],true),navigate:n=>{if(alt===2&&n!=null)setFlight(s,n)},speed:()=>s.velocity,dispose:sun.dispose,hud(){
   const plan=s.plan||route
   const [tx,tz,cn,en]=atlas.airroute.sites[s.destination??1]
   const [x,z]=plan[s.index]??[tx,tz]
   const speed=Math.round(s.velocity*1.9438)
   return {destination:s.destination??1,title:alt===2?l(cn,en)+(s.fast?' ×6':''):s.guide?l('航线辅助','GUIDANCE'):l('手动飞行','MANUAL'),
    goal:!s.started?l('按 W 或油门起飞','W or throttle to begin'):s.landed?l('按住刹车停稳','Hold brake'):s.index===plan.length?l('对准跑道 36','Runway 36'):l('航标 ','Waypoint ')+(s.index+1)+'/'+plan.length,
    distance:Math.round(hypot(x-s.x,z-s.z)),bearing:heading(x-s.x,z-s.z,s.heading),
    stats:[['IAS',speed+' kt',speed/164],['ALT',Math.round(s.y)+' m',s.y/(s.plan?900:330)],['PWR',Math.round(s.throttle*100)+'%',s.throttle]],
    flight:{final:s.air&&s.index>=plan.length-1&&s.z>tz&&s.z-tz<1450,
     off:s.x-tx,above:s.y-ground-Math.max(0,(s.z-tz-265)*.095),bank:s.roll,pitch:s.pitch,hdg:(Math.round(s.heading*180/PI)%360+360)%360,vs:s.vs.toFixed(1)},
    prompt:s.warning?l('空速过低','LOW SPEED'):s.landed?l('空格 · 刹车','Space · Brake'):null,
    controls:[...(!s.cockpit?[['KeyT',s.follow?l('跟机','Chase'):l('环视','Orbit')]]:[]),...(!s.cockpit&&(Math.abs(s.pan??0)>.06||Math.abs(s.tilt??0)>.04)?[['KeyR',l('回正','Center')]]:[]),...(s.plan?[['ShiftLeft','×6']]:[]),['KeyW',l('油门+','PWR+')],['KeyS',l('油门−','PWR−')],['Space',l('刹车','Brake')],['KeyV',l('视角','View')],['KeyF',l('辅助','Assist')]]
   }
 }}
}
