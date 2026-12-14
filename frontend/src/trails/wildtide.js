import * as T from 'three'
import {expedition,outerLand} from './archipelago.js'
import {inside} from './atlas.js'
import {tideLine,airParticles} from './elements.js'
import {gatherTarget} from './guide.js'
import {thicket,weathering} from './thicket.js'
import {meadow,groundShade} from './meadow.js'
import {saddle} from './details.js'
import {group,batch,random,TAU,sin,cos,clamp,part,glow} from '../worlds/craft.js'
import {standard,block,rod,light} from '../worlds/models/tools.js'
import {aim,look,walk,place,heading,beacon,ocean,earth,sky} from './nature.js'

const {hypot,abs,max,min,exp,atan2}=Math
const peak=(x,z)=>hypot(x+43,z+81)
export function land(x,z){
 const r=hypot(x,z),d=peak(x,z)
 if(r>119&&d>39)return outerLand(x,z)
 const swells=sin(x*.132+z*.034)*1.1+cos(z*.17)*.62+.36*sin(x*.42)*cos(z*.36)
 const shelf=min(4.5,6.4-.067*r+1.1*sin(z*.092)+.51*sin(x*.178))
 const beach=2.84+.19*x+sin(z*.141)+.24*swells
 const a=atan2(x+43,z+81)
 const flutes=.083*sin(8*a+.11*d)+.052*cos(17*a-d*.06)+.024*sin(29*a+d*.26)
 const cone=max(0,48-d*(1.36+flutes*1.75))*(1+.055*sin(.64*x)*cos(.56*z))-18*exp(-d*d/18)
 return max(-9,min(shelf+.64*swells,beach)+cone+max(0,8-.44*hypot(37-x,z+18)))
}

export function survive(state,action){
 if(action==='camp'){
   if(state.camp||state.wood<3||state.stone<2)return false
   state.wood-=3;state.stone-=2;state.camp=true
 }else if(action==='eat'){
   if(!state.fruit)return false
   state.fruit--;state.hunger=min(100,state.hunger+38);state.health=min(100,state.health+12)
 }else if(action==='feed'){
   if(!state.camp||!state.fruit||state.trust>=3)return false
   state.fruit--;state.trust++
 }else if(action==='mount'){
   if(state.trust!==3)return false
   state.riding=!state.riding
 }else return false
 return true
}

function animateAnimal(asset,kind){
 const clock={value:0},motion={value:0}
 asset.traverse(m=>{
   if(!m.isMesh)return
   const mat=m.material=m.material.clone()
   mat.envMapIntensity=.57
   mat.customProgramCacheKey=()=>kind+'-walk'
   mat.onBeforeCompile=shader=>{
     shader.uniforms.walkTime=clock;shader.uniforms.activity=motion
     shader.vertexShader='uniform float walkTime,activity;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float phase=walkTime;
       float side=sign(position.x);
       ${kind==='wing'?`
         transformed.y+=pow(abs(position.x),1.42)*sin(phase)*.49;
         transformed.z+=abs(position.x)*.06*cos(phase);
       `:`
         float foot=1.-smoothstep(${kind==='long'?'-1.,-.63':'-.65,-.20'},position.y);
         float stepPhase=phase+step(.0,position.x)*3.14159+step(${kind==='long'?'.2':'-.16'},position.z)*3.14159;
         float neck=smoothstep(.18,.87,position.z);
         float tail=smoothstep(.33,.93,-position.z);
         transformed.z+=foot*activity*cos(stepPhase)*.117;
         transformed.y+=foot*activity*max(0.,sin(stepPhase))*.073+neck*.038*sin(.56*phase);
         transformed.x+=tail*.146*sin(.63*phase+position.z*3.)+neck*.034*cos(phase*.35);
       `}
     `)
   }
 })
 return (t,v)=>{clock.value=t;motion.value=v}
}
function jungle(ctx){
 const {scene,models,fog}=ctx,r=random(99),{add,finish}=batch(scene)
 const palm=models['palm-tree']
 const frond=models['fern-bush']
 frond.traverse(o=>{if(o.isMesh){
    o.material.onBeforeCompile=shader=>{
      shader.vertexShader='varying float baseHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbaseHeight=position.y;')
      shader.fragmentShader='varying float baseHeight;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(baseHeight<-.49)discard;')
    }
 }})
 for(let k=0;k<47;k++){
   const angle=k*2.399,rad=6+k*.79
   const x=sin(angle)*rad,z=9+cos(angle)*rad,y=land(x,z)
   if(y<1.52||abs(x)<3)continue
   const tuft=place(scene,frond,x,y-.525,z,1.55+1.24*r(),'x',angle)
   tuft.traverse(o=>{if(o.isMesh)o.castShadow=false})
 }
 const centers=[]
 for(let i=0;i<193;i++){
   const x=r()*142-68,z=r()*167-91,h=land(x,z)
   if(h<.59||h>10||abs(x)<6||hypot(x+8,z-3)<4||hypot(x,z-22)<12||hypot(x,z+57)<8)continue
   centers.push([x,z,h])
 }
 const original=palm.getObjectByProperty('isMesh',true)
 palm.updateMatrixWorld()
 const box=new T.Box3().setFromObject(palm,true),span=box.max.y-box.min.y
 // Group foliage into cells to avoid drawing the whole forest from the shoreline.
 const cells=new Map()
 for(const p of centers){
   const key=Math.floor(p[0]/24)+':'+Math.floor(p[1]/24)
   if(!cells.has(key))cells.set(key,[])
   cells.get(key).push(p)
 }
 const dummy=new T.Object3D()
 for(const rows of cells.values()){
   const mesh=new T.InstancedMesh(original.geometry,original.material,rows.length)
   rows.forEach(([x,z,y],j)=>{
     const s=(4.3+7.6*r())/span
     dummy.position.set(x,y-box.min.y*s-.34,z)
     dummy.rotation.set(.07*r(),r()*TAU,.17*(r()-.5));dummy.scale.setScalar(s);dummy.updateMatrix()
     mesh.setMatrixAt(j,dummy.matrix.clone().multiply(original.matrixWorld))
   })
   mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 }
 for(let i=0;i<740;i++){
   const x=r()*162-78,z=r()*179-91,h=land(x,z)
   if(h<-.9||abs(x)<5&&h>1||hypot(x,z-22)<10||h>14)continue
   const s=(.07+r()**5*1.57)*(h>15?2:1)
   add('stone',i%3?'#68645a':'#8b7866',x,h-.19*s,z,s,s*.73,s*.88,i,r()*.36,r()*.27)
 }
 const grass=meadow(scene,land)
 finish()
 const haze=[]
 for(let j=0;j<28;j++){
   const p=glow(scene,fog,'#eed2c0',-43,45,-81,26,29,.118)
   haze.push(p)
 }
 return t=>{
   grass(t)
   haze.forEach((o,i)=>{
     const y=(t*4.1+i*3)%62
     o.position.set(-43+.46*y+sin(y*.33+i)*2,40+y,-81+cos(i)*3)
     o.material.opacity=.12*(1-y/62)
   })
 }
}
function supplies(parent,models,type,x,z,idx){
 const names={wood:'fallen-tree-log',fruit:'berries'+idx%3,stone:'limestone-boulder'}
 const g=place(parent,models[names[type]],x,land(x,z)-(type==='stone'?.39:type==='wood'?.254:.22),z,type==='stone'?1.16:type==='wood'?1.86:1.54,'x',idx*.73)
 return {type,x,z,g,idx,ready:0}
}

export function create(ctx){
 const {scene,models,camera,inputs:i,ping,finish,l,fog}=ctx
 models['limestone-boulder'].traverse(o=>{if(o.material)o.material.color.setHex(0xb0a89a)})
 weathering(models['limestone-boulder'],models.basalt)
 weathering(models['fallen-tree-log'],models.woodland)
 for(let n=0;n<3;n++)models['berries'+n]=thicket(n)
 const sun=sky(ctx,{shadow:34,far:256,color:0x9ba8b8,light:3.63})
 earth(ctx,290,335,land)
 const surf=tideLine(scene,1460,land)
 const pollen=airParticles(scene,{kind:'ember',count:235,range:38,height:21,span:.083,tint:'#ffd368',rate:-.19})
 const waves=ocean(scene,3300),plants=jungle(ctx)
 const dinos=[]
 function make(id,kind,size,x,z){
   const pet=place(scene,models[id],x,land(x,z),z,size,kind==='wing'?'x':'z')
   const animate=animateAnimal(pet,kind)
   const shade=kind==='wing'?null:groundShade(scene,size,land)
   const row={pet,x,z,kind,animate,shade,phase:0}
   dinos.push(row)
   return row
 }
 const seat=saddle(scene,models['cyberpunk-man-character'])
 const friend=make('triceratops','pet',7.16,4,10)
 friend.pet.rotation.y=-1.01
 const long=make('brachiosaurus','long',14,-9,-4)
 make('brachiosaurus','long',18,25,-38)
 make('velociraptor','fast',3.41,10,-18)
 make('velociraptor','fast',3.64,-8,-30)
 for(let n=0;n<5;n++)make('pterodactyl-flying-reptile','wing',5+n*.49,2,-10)
 const pickups=[],randomize=random(543)
 for(const [type,coords] of [
  ['wood',[[-2,19],[3,21],[1,15],[-5,14],[7,17]]],
  ['stone',[[1.6,19],[-3,16],[4,15],[-6,20]]],
  ['fruit',[[-1,17],[5,19],[6,12],[-3,13],[0,10],[7,9]]]]){
    for(const [x,z] of coords)pickups.push(supplies(scene,models,type,x,z,pickups.length))
 }
 for(let n=0;n<22;n++)pickups.push(supplies(scene,models,['fruit','wood','stone'][n%3],randomize()*43-8,6-randomize()*63,pickups.length))
 const sea=expedition(ctx,make,(parent,...args)=>supplies(parent,models,...args),pickups)
 const camp=group(scene)
 place(camp,models['unlit-campfire-log-pile'],0,-.16,0,1.87,'x')
 const flames=[]
 for(let j=0;j<9;j++)flames.push(part(camp,'cone',j%2?'#ff7125':'#ffcd4a',.32*cos(j),.62,.32*sin(j),.21,.99,.18,true))
 const fire=new T.PointLight('#ff7431',24,11);fire.position.y=1.23;camp.add(fire)
 const highlight=gatherTarget(scene)
 const marker=beacon(scene,fog,0,0,0,'#ffdb71',.67)
 const base=group(scene,0,land(0,-57),-57)
 for(const d of [-1,1])rod(base,standard('#535a5a'),[1.6*d,0,0],[0,6,0],.112,.09)
 block(base,light('#d1ff87'),0,5.96,0,.42,1.8,.42)
 glow(base,fog,'#d1ff66',0,6,0,8,9,.5)
 let s,observer,nearest,goal,speed,tip,cool,warning,clock
 const dist=o=>hypot(s.x-o.x,s.z-o.z)
 function reset(alt){
   observer=!!alt
   s={x:0,z:24,y:land(0,24),yaw:camera.aspect<.8?.26:-.07,pitch:.125,health:100,hunger:100,wood:0,stone:0,fruit:0,camp:false,riding:false,trust:0}
   camp.visible=false;speed=cool=warning=clock=0;tip=''
   for(const item of pickups)item.ready=0
   for(const d of dinos){d.pet.position.set(d.x,land(d.x,d.z),d.z);d.phase=0}
   friend.pet.rotation.y=-1.01
 }
 function step(dt,t,active){
   clock=t;aim(s,i,dt,.98)
   const sprint=i.has('ShiftLeft')||i.has('ShiftRight')
   const sail=land(s.x,s.z)<.13
   const pace=sail?(sprint?30:17):s.riding?(sprint?17:10):sprint?(observer?16:9.4):5.26
   speed=walk(s,i,dt,pace,(x,z)=>inside('wildtide',x,z)&&(s.riding||hypot(x-friend.pet.position.x,z-friend.pet.position.z)>3.35))
   s.sailing=land(s.x,s.z)<.13
   s.y=max(s.sailing?.33:.12,land(s.x,s.z))
   const rest=s.camp&&dist(camp.position)<8
   if(active&&!observer){
     s.hunger=max(0,s.hunger-dt*(sprint?1.12:.47))
     s.health=clamp(s.health+dt*(rest?5:s.hunger<=0?-5:0),0,100)
   }
   for(const obj of pickups)obj.g.visible=t>=obj.ready
   if(i.tap('KeyB')&&!observer&&land(s.x+sin(s.yaw)*2.42,s.z-cos(s.yaw)*2.42)<.24)ping(l('请先上岸','Go ashore to camp'),false)
   else if(i.tap('KeyB')&&!observer){
     if(survive(s,'camp')){
       camp.visible=true
       camp.position.set(s.x+sin(s.yaw)*2.42,0,s.z-cos(s.yaw)*2.42)
       camp.position.y=land(camp.position.x,camp.position.z)
       ping(l('营火已生起','Camp lit'))
     }else ping(s.camp?l('已有营火','Camp already lit'):l('需要 3 木、2 石','Need 3 logs and 2 stones'),false)
   }
   if(i.tap('KeyH')&&!observer){
     const ok=survive(s,'eat')
     ping(ok?l('饱食度恢复','Hunger restored'):l('需要浆果','Gather berries first'),ok)
   }
   const close=dist(friend.pet.position)<4.72&&!s.sailing
   const interact=close&&s.camp&&(s.trust===3||s.fruit>0)
   nearest=pickups.filter(p=>p.g.visible).sort((a,b)=>dist(a)-dist(b))[0]
   const labels={wood:l('木材','Wood'),fruit:l('浆果','Berries'),stone:l('石料','Stone')}
   tip=s.riding?l('下坐骑','Dismount'):interact?s.trust===3?l('骑乘','Mount'):l('喂浆果','Feed'):nearest&&dist(nearest)<3.28?l('采集','Gather')+' '+labels[nearest.type]:''
   if(active&&!observer&&!s.sailing&&i.tap('KeyF')){
     if(s.riding||interact){
       if(s.trust<3){survive(s,'feed');ping(l('信任 ','Trust ')+s.trust+'/3')}
       else{
         survive(s,'mount')
         if(!s.riding){for(const a of [1.57,-1.57,0,3.14]){
           const x=s.x+3.93*sin(s.yaw+a),z=s.z-3.93*cos(s.yaw+a)
           if(land(x,z)>.04&&land(x,z)<15){s.x=x;s.z=z;break}
         }}
       }
     }else if(nearest&&dist(nearest)<3.28){
       s[nearest.type]+=nearest.type==='fruit'?2:1
       nearest.ready=t+17;nearest.g.visible=false
       ping(labels[nearest.type]+(nearest.type==='fruit'?' +2':' +1'))
     }else ping(l('靠近发光标记','Move closer to a marker'),false)
   }
   const need=p=>!s.camp?(s.wood<3&&p.type==='wood'||s.stone<2&&p.type==='stone'):p.type==='fruit'
   const find=pickups.filter(p=>p.g.visible&&need(p)).sort((a,b)=>dist(a)-dist(b))[0]
   goal=observer?long.pet.position:s.riding?base.position:s.camp&&(s.trust===3||s.fruit>=3-s.trust)?friend.pet.position:find
   if(!s.camp&&s.stone>=2&&s.wood>=3)goal=null
   marker.visible=!!goal&&!observer
   if(goal){marker.position.set(goal.x,land(goal.x,goal.z)+(goal===friend.pet.position?4.74:1.74)+.12*sin(t*3),goal.z);marker.rotation.y=t*2}
   if(!active&&t===0)marker.visible=false
   highlight(active&&!s.riding&&!s.sailing&&!observer&&!interact&&nearest&&nearest.g.visible&&dist(nearest)<3.28?nearest:null,t,land)
   flames.forEach((f,k)=>{f.scale.y=.97+.45*sin(11*t+k)})
   fire.intensity=28+6*cos(t*9)
   const follow=1-Math.exp(-dt*5)
   for(const [j,d] of dinos.entries()){
     const o=d.pet,pos=o.position
     let v=0
     if(d.kind==='wing'){
       const a=t*.19+j*2
       pos.set(34*cos(a),13+j+sin(a*2),32*sin(a)-9);o.rotation.y=-a;v=.92
     }else if(d===friend){
       if(s.riding){
         pos.set(s.x,s.y-.083,s.z);o.rotation.y=Math.PI-s.yaw
         v=min(1,speed/8)
       }else if(s.trust===3&&dist(pos)>4.6){
         const yaw=atan2(s.x-pos.x,s.z-pos.z)
         o.rotation.y=yaw;pos.x+=sin(yaw)*dt*5;pos.z+=cos(yaw)*dt*5;v=.62
       }
     }else if(d.kind==='long'){
       const a=t*.094+j
       pos.x=d.x+cos(a)*4.4;pos.z=d.z+sin(a)*6.4;o.rotation.y=atan2(-4.4*sin(a),6.4*cos(a));v=.35
     }else{
       const chase=!observer&&!rest&&dist(pos)<17
       const yaw=atan2((chase?s.x:d.x+8*cos(t*.31))-pos.x,(chase?s.z:d.z+8*sin(t*.31))-pos.z)
       o.rotation.y+=Math.atan2(sin(yaw-o.rotation.y),cos(yaw-o.rotation.y))*follow
       v=chase?1:.4
       pos.x+=dt*sin(o.rotation.y)*v*6.24;pos.z+=dt*cos(o.rotation.y)*v*6.24
       if(chase)warning=t+.46
       if(chase&&dist(pos)<2.42&&t>cool&&active){
         s.health-=s.riding?8:18;cool=t+2.4;ping(l('遭遇迅猛龙 · 快离开','Raptor nearby · move away'),false)
       }
     }
     if(d.kind!=='wing')pos.y=land(pos.x,pos.z)-(d.kind==='long'?1.09:d.kind==='pet'?.38:.095)
     if(d.shade){
       const span=d.kind==='long'?2.33:d.kind==='pet'?1.18:.57
       const dx=sin(o.rotation.y)*span,dz=cos(o.rotation.y)*span
       const slope=atan2(land(pos.x+dx,pos.z+dz)-land(pos.x-dx,pos.z-dz),span*2)
       o.rotation.order='YXZ'
       o.rotation.x+=(-clamp(slope,-.31,.31)-o.rotation.x)*follow
       d.shade(pos,o.rotation.y)
     }
     d.phase+=dt*(1.61+v*6.1);d.animate(d.phase,v)
   }
   s.moving=speed>1
   sea(s,t,s.sailing)
   seat.visible=s.riding&&!s.sailing
   friend.pet.visible=!(s.riding&&s.sailing)
   seat.position.copy(friend.pet.position)
   seat.position.y+=3.86+.056*sin(friend.phase)
   seat.rotation.y=friend.pet.rotation.y
   if(!active&&t===0){
     camera.position.set(-3.58,5.41,24.9);camera.lookAt(2.1,7.8,8)
   }else if(s.sailing){
     const prev=s.pitch
     s.pitch=clamp(prev-.24,-1.02,.84)
     look(camera,s,1.38+.055*sin(t*3.12))
     s.pitch=prev
   }else if(s.riding&&!s.sailing){
     const d=camera.aspect<1?14.8:11.47
     camera.position.set(s.x-sin(s.yaw)*d,s.y+5.8-s.pitch*4,s.z+cos(s.yaw)*d)
     camera.lookAt(s.x+sin(s.yaw)*5,s.y+3.4,s.z-cos(s.yaw)*5)
   }else look(camera,s,1.78+.034*sin(t*13)*min(1,speed))
   if(active&&s.health<=0)finish(false,l('体力耗尽','Exhausted'),l('吃浆果，或回到营火附近恢复。','Eat berries or return to the campfire to recover.'))
   if(active&&s.riding&&!s.sailing&&dist(base.position)<6)finish(true,l('越过潮滩','Across the tide'),l('你和三角龙抵达了北岸信标。','You reached the northern beacon together.'))
   sun.track(s.x,s.y,s.z);plants(t);waves(t);surf(t);pollen(dt,s.x,s.y-3,s.z)
 }
 function travel([x,z,, ,index]){
   s.x=x+(index===5?-9:index===6?9:0);s.z=z+(index?26:0);s.y=land(s.x,s.z)
   s.yaw=index===6?.066:index?0:-.07;s.pitch=index===6?.24:index?.091:.125
 }
 return {step,reset,position:()=>s,travel,speed:()=>speed,dispose:sun.dispose,hud(){
   return {title:s.sailing?l('乘筏渡海','Sailing'):observer?l('自然观察','Field study'):s.riding?l('穿越林地','Northern pass'):!s.camp?l('搭建营地','Build camp'):l('三角龙信任','Trust')+' '+s.trust+'/3',
     goal:observer?l('四种史前生物','Four prehistoric species'):s.riding?l('骑往北岸信标','Ride to the beacon'):!s.camp?s.wood>=3&&s.stone>=2?l('按 B 扎营','B to build'):l('木材 ','Wood ')+s.wood+'/3 · '+l('石料 ','Stone ')+s.stone+'/2':s.trust===3?l('靠近并骑乘','Approach and mount'):l('浆果 ','Berries ')+s.fruit+' · '+l('靠近后喂食','Feed nearby'),
     distance:goal?Math.round(dist(goal)):null,bearing:goal?heading(goal.x-s.x,goal.z-s.z,s.yaw):null,
     stats:observer?[]:[[l('生命','Life'),Math.ceil(max(0,s.health)),s.health/100],[l('饱食','Food'),Math.ceil(s.hunger),s.hunger/100]],
     prompt:s.sailing?l('Shift 加速 · 靠岸自动下筏','Sprint for speed · land automatically'):observer?null:warning>clock?l('迅猛龙接近','Raptor approaching'):tip?'F · '+tip:null,
     controls:observer?[['ShiftLeft',l('奔跑','Run')]]:[['KeyF',l('互动','Use')],['KeyB',l('扎营','Camp')],['KeyH',l('吃果','Eat')],['ShiftLeft',l('加速','Run')]],
     reticle:!s.riding
   }
 }}
}
