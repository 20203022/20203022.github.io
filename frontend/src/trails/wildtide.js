import * as T from 'three'
import {expedition,outerLand} from './archipelago.js'
import {reef} from './reef.js'
import {separate,waterState} from '../worlds/physics.js'
import {campfire} from './campfire.js'
import {rigAnimal} from './skeleton.js'
import {herd,resetHerd,debris} from './herd.js'
import {mount,dismount,ride,hike,study,specimen,frame,newMotion} from './riding.js'
import {approach,nearby,rayPick} from './forage.js'
import {tideLine,airParticles} from './elements.js'
import {gatherTarget} from './guide.js'
import {thicket,weathering} from './thicket.js'
import {meadow,groundShade} from './meadow.js'
import {saddle} from './details.js'
import {group,batch,random,TAU,sin,cos,clamp,glow} from '../worlds/craft.js'
import {standard,block,rod,light} from '../worlds/models/tools.js'
import {place,heading,beacon,ocean,earth,sky} from './nature.js'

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

function jungle(ctx,obstacles){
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
   centers.push([x,z,h]);obstacles.push([x,z,.46])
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
   if(s>.82)obstacles.push([x,z,s*.76])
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
 scene.userData.waveTime={value:0}
 earth(ctx,290,335,land)
 const surf=tideLine(scene,1460,land)
 const pollen=airParticles(scene,{kind:'ember',count:235,range:38,height:21,span:.083,tint:'#ffd368',rate:-.19})
 const floor=(x,z)=>max(-7.96,land(x,z))
 const obstacles=[],waves=ocean(scene,3300),plants=jungle(ctx,obstacles)
 const cove=reef(scene,floor,fog)
 const collide=(p,v)=>{
   for(const [x,z,r] of obstacles){
     if(abs(p.x-x)>r+.38||abs(p.z-z)>r+.38||p.y>floor(x,z)+r*1.12)continue
     separate(p,v,x,z,r+.29)
   }
 }
 const dinos=[]
 function make(id,kind,size,x,z){
   const pet=place(scene,models[id],x,land(x,z),z,size,kind==='wing'?'x':'z')
   const rig=rigAnimal(pet,kind,size)
   const shade=kind==='wing'?null:groundShade(scene,size,land)
   const row={pet,x,z,kind,rig,shade,size,rest:dinos.length*2.14}
   dinos.push(row)
   return row
 }
 const seat=saddle(scene,models['cyberpunk-man-character'])
 const friend=make('triceratops','pet',7.16,4,10)
 friend.pet.rotation.y=-1.01
 make('brachiosaurus','long',14,-9,-4)
 make('brachiosaurus','long',18,25,-38)
 make('velociraptor','fast',3.41,10,-18)
 make('velociraptor','fast',3.64,-8,-30)
 for(let n=0;n<5;n++){
   const flyer=make('pterodactyl-flying-reptile','wing',5+n*.49,2,-10)
   flyer.rest=4.41+n*TAU/5
 }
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
 const flames=campfire(camp)
 const highlight=gatherTarget(scene)
 const marker=beacon(scene,fog,0,0,0,'#ffdb71',.67)
 const base=group(scene,0,land(0,-57),-57)
 for(const d of [-1,1])rod(base,standard('#535a5a'),[1.6*d,0,0],[0,6,0],.112,.09)
 block(base,light('#d1ff87'),0,5.96,0,.42,1.8,.42)
 glow(base,fog,'#d1ff66',0,6,0,8,9,.5)
 const particles=debris(scene)
 let s,observer,diving,nearest,goal,speed,tip,cool,warning,clock,m,partner,trial,coast
 const dist=o=>hypot(s.x-o.x,s.z-o.z)
 const labels={wood:['木材','Wood'],fruit:['浆果','Berries'],stone:['石料','Stone'],
   pet:['三角龙','Triceratops'],long:['腕龙','Brachiosaurus'],fast:['迅猛龙','Raptor'],wing:['翼龙','Pterosaur']}
 const label=k=>l(...labels[k])
 const need=p=>!s.camp?(s.wood<3&&p.type==='wood'||s.stone<2&&p.type==='stone'):p.type==='fruit'
 function reset(alt){
   observer=!!alt;diving=alt===2;cove.reset()
   s={x:0,z:24,y:land(0,24),yaw:camera.aspect<.8?.26:-.07,pitch:.125,health:100,hunger:100,wood:0,stone:0,fruit:0,camp:false,riding:false,trust:0}
   m=newMotion();partner=friend;trial=friend;goal=nearest=null
   if(diving){
     Object.assign(s,{x:-34,y:-2.72,z:23,yaw:-.46,pitch:-.33,swimming:true,submerged:true})
     m.body.grounded=false;waterState(s,m.body,floor(s.x,s.z))
   }
   camp.visible=false;speed=cool=warning=clock=coast=0;tip=''
   for(const item of pickups){item.ready=0;item.g.visible=true}
   resetHerd(dinos,land);particles.clear()
   camera.fov=64;camera.updateProjectionMatrix()
 }
 function onStep(p,kind){
   const water=p.y<.23
   particles.burst(p,water?0xb2e2ea:0xa9966f,water?8:4,water?1.85:1.08)
   ctx.stepSound?.(dist(p),kind==='long'?1.47:kind==='fast'?.7:1.14)
 }
 function onAttack(hit){
   warning=clock+.46
   if(hit&&clock>cool){
     s.health-=s.riding?8:18;cool=clock+2.4
     ping(l('遭遇迅猛龙 · 快离开','Raptor nearby · move away'),false)
   }
 }
 function rideNow(d){
   partner=d;m.order=null
   mount(s,m,d,camera)
   ping(l('前后控制速度 · 左右转向 · 拖动环视','Forward / reverse · Steer · Drag to orbit'))
 }
 function pickup(item,t){
   const {type}=item,count=type==='fruit'?2:1
   s[type]+=count
   item.ready=t+17;item.g.visible=false
   particles.burst({x:item.x,y:land(item.x,item.z)+.37,z:item.z},type==='wood'?0xd6a371:type==='stone'?0xcdd7e3:0x8791fd,21,2.52)
   ping(label(type)+' +'+count)
 }
 function select(){
   const picked=i.pick?rayPick(camera,i.pick,observer?dinos:[friend,...pickups]):null
   if(observer){
     if(i.tap('KeyR')&&trial){rideNow(trial);return}
     if(m.watch&&i.tap('KeyF'))study(m,null,camera)
     else if(i.tap('KeyF')||picked||m.watch&&i.tap('KeyV')){
       const animal=picked||specimen(dinos,m.watch,s,!!m.watch)
       if(animal){
         if(!m.watch)ping(l('拖动环视 · 前后拉近拉远','Drag to orbit · Move to zoom'))
         study(m,animal,camera)
       }
     }
     return
   }
   if(i.pick){
     m.order=null
     if(!picked)return
     const point=picked.pet?.position||picked
     if(dist(point)>17){ping(l('走近一些再点击','Move within 17 m'),false);return}
     m.order={item:picked,range:picked.pet?4.94:2.68,remaining:5.8}
   }
 }
 function step(dt,t,active){
   clock=t
   const sprint=i.has('ShiftLeft')||i.has('ShiftRight')
   trial=null
   if(observer){
     for(const animal of dinos)if(animal.kind==='pet'&&animal.pet.visible&&dist(animal.pet.position)<27&&(!trial||dist(animal.pet.position)<dist(trial.pet.position)))trial=animal
   }
   for(const p of pickups)p.g.visible=t>=p.ready&&dist(p)<130
   if(active&&!s.riding&&!s.sailing&&!s.swimming)select()
   if(active&&s.swimming&&!s.submerged&&i.tap('KeyR')&&dist(partner.pet.position)<6&&(observer||s.trust===3))rideNow(partner)
   if(s.riding){
     if(active&&i.tap('KeyF')){
       if(!dismount(s,m,camera,land))ping(l('回到平地再下坐骑','Find level ground to dismount'),false)
       else ping(l('已下坐骑','Dismounted'))
     }else if(ride(s,m,i,dt,sprint,land)&&t>=coast){
       coast=t+2;ping(l('山坡过陡 · F 下坐骑','Steep terrain · F to dismount'),false)
     }
     speed=abs(m.drive)
     if(s.riding)s.y=max(-2.2,land(s.x,s.z))
     for(const [x,z,r] of obstacles){
       if(abs(s.x-x)<2.4&&abs(s.z-z)<2.4&&hypot(s.x-x,s.z-z)<r+.88){
         separate(s,m.body,x,z,r+.88)
         m.drive*=.32
       }
     }
   }else{
     const wet=s.swimming,afloat=s.sailing
     speed=hike(s,m,approach(s,m,i,dt),dt,sprint,observer,floor,partner,t,collide)
     if(s.swimming||s.sailing)m.order=null
     if(s.swimming&&!wet){
       particles.burst({x:s.x,y:0,z:s.z},0xc0f2fa,32,2.66)
       ping(l('已入水 · C 下潜 · 空格上浮','Swimming · C dive · Space rise'))
     }
     if(s.sailing!==afloat&&s.sailing){s.pitch=.018;ping(l('已登筏 · G 下水','Raft · G to swim'))}
     if(active&&s.swimming&&(i.tap('KeyF')||i.pick)){
       if(cove.harvest(s)){
         ping(l('采集珍珠 ','Pearl ')+cove.count()+'/3')
         m.body.oxygen=min(100,m.body.oxygen+18)
       }else ping(l('潜到贝壳旁再采集','Dive closer to a shell'),false)
     }
   }
   const rest=s.camp&&dist(camp.position)<8
   if(active&&!observer){
     s.hunger=max(0,s.hunger-dt*(sprint&&speed>0?1.12:.47))
     s.health=clamp(s.health+dt*(rest?5:s.hunger<=0?-5:0),0,100)
   }
   if(i.tap('KeyB')&&!observer&&!s.riding){
     const x=s.x+sin(s.yaw)*2.42,z=s.z-cos(s.yaw)*2.42
     if(s.sailing||s.swimming||land(x,z)<.24)ping(l('请先上岸','Go ashore to camp'),false)
     else if(survive(s,'camp')){
       camp.visible=true
       camp.position.set(x,land(x,z),z)
       ping(l('营火已生起','Camp lit'))
     }else ping(s.camp?l('已有营火','Camp already lit'):l('需要 3 木、2 石','Need 3 logs and 2 stones'),false)
   }
   if(i.tap('KeyH')&&!observer){
     const ok=survive(s,'eat')
     ping(ok?l('饱食度恢复','Hunger restored'):l('需要浆果','Gather berries first'),ok)
   }
   const close=dist(friend.pet.position)<5.18&&!s.sailing
   const interact=close&&s.camp&&(s.trust===3||s.fruit>0)
   nearest=nearby(s,pickups,need)
   const task=m.order?.ready?m.order.item:null
   if(active&&!observer&&!s.riding&&!s.sailing&&!s.swimming&&(task||i.tap('KeyF'))&&!m.blending){
     m.order=null
     if(task?.type&&task.g.visible&&dist(task)<3.28)pickup(task,t)
     else if(interact){
       if(s.trust<3){
         if(friend.feed>.56)ping(l('三角龙正在吃浆果','Still eating'))
         else if(survive(s,'feed')){
           friend.feed=1
           ping(l('信任 ','Trust ')+s.trust+'/3')
         }
       }else rideNow(friend)
     }else if(task===friend)ping(!s.camp?l('先搭建营地','Build a camp first'):l('采集浆果后喂食','Gather berries to feed'),false)
     else if(nearest)pickup(nearest,t)
     else ping(l('走近物资按 F，或直接点选物资','Approach and press F or click supplies'),false)
   }
   if(nearest&&!nearest.g.visible)nearest=null
   tip=close&&s.camp&&(s.trust===3||s.fruit>0)?s.trust===3?l('骑乘','Mount'):l('喂浆果','Feed'):
     nearest?l('采集','Gather')+' '+label(nearest.type):''
   const find=pickups.filter(p=>p.g.visible&&need(p)).sort((a,b)=>dist(a)-dist(b))[0]
   goal=observer?null:s.riding?base.position:s.camp&&(s.trust===3||s.fruit>=3-s.trust)?friend.pet.position:find
   if(!s.camp&&s.stone>=2&&s.wood>=3)goal=null
   if(m.order)goal=m.order.item.pet?.position||m.order.item
   if(s.swimming||diving&&!s.riding&&!m.watch)goal=cove.next(s)
   marker.visible=!!goal&&!s.swimming&&!observer&&active
   if(goal){marker.position.set(goal.x,land(goal.x,goal.z)+(goal===friend.pet.position?4.74:1.74)+.12*sin(t*3),goal.z);marker.rotation.y=t*2}
   const target=m.order?.item.type?m.order.item:interact?null:nearest
   highlight(active&&!s.riding&&!s.sailing&&!observer?target:null,t,land)
   flames(t)
   herd({animals:dinos,friend:partner,player:s,land,rest,observer,time:t,dt,distance:dist,onStep,onAttack})
   particles.draw(dt)
   s.moving=speed>1
   sea(s,t,s.sailing)
   seat.visible=s.riding
   if(s.riding&&s.y<-.27&&speed>.46&&Math.floor(t*14)!==Math.floor((t-dt)*14)){
     for(const side of [-1,1])particles.burst({
       x:s.x+side*cos(s.yaw)*1.16+.47*sin(s.yaw),y:.04,
       z:s.z+side*sin(s.yaw)*1.16-.47*cos(s.yaw)
     },0xb8e6ec,6,2.12)
   }
   if(!active&&t===0&&!diving){
     camera.position.set(-3.58,5.41,24.9);camera.lookAt(2.1,7.8,8)
   }else frame(camera,s,m,partner,seat,t,dt,speed,land)
   scene.userData.waveTime.value=t
   cove.update(camera,t)
   if(active&&diving&&cove.count()===3&&!s.submerged&&!s.sailing)
     finish(true,l('珍珠湾归航','Pearl cove'),l('你带着三颗珍珠浮出了水面。','You surfaced with all three pearls.'))
   if(active&&s.health<=0)finish(false,l('体力耗尽','Exhausted'),l('吃浆果，或回到营火附近恢复。','Eat berries or return to the campfire to recover.'))
   if(active&&!observer&&s.riding&&dist(base.position)<6)finish(true,l('越过潮滩','Across the tide'),l('你和三角龙抵达了北岸信标。','You reached the northern beacon together.'))
   const eye=m.watch?m.watch.pet.position:s
   sun.track(eye.x,eye.y,eye.z);plants(t);waves(t);surf(t);pollen(dt,eye.x,eye.y-3,eye.z)
 }
 function travel([x,z,, ,index]){
   m=newMotion();s.riding=false;partner=friend;speed=0
   s.x=x+(index===5?-9:index===6?9:0);s.z=z+(index?26:0);s.y=land(s.x,s.z)
   s.sailing=s.swimming=s.submerged=false
   s.yaw=index===6?.066:index?0:-.07;s.pitch=index===6?.24:index?.091:.125
 }
 function actions(){
   const sprint=['ShiftLeft',l('加速','Sprint')]
   if(s.riding)return [['KeyF',l('下坐骑','Dismount')],['KeyV',l('视角','View')],['KeyR',l('回正','Center')],sprint]
   if(s.sailing)return [['KeyG',l('下水','Swim')],sprint]
   if(s.swimming)return [['Space',l('上浮','Rise')],['KeyC',l('下潜','Dive')],['KeyF',l('采珠','Collect')],...(!s.submerged?[['KeyG',l('登筏','Raft')]]:[]),...(!s.submerged&&dist(partner.pet.position)<6&&(observer||s.trust===3)?[['KeyR',l('骑乘','Mount')]]:[]),sprint]
   if(observer&&!s.sailing)return [
     ['KeyF',m.watch?l('退出跟拍','Exit'):l('跟拍','Track')],
     ...(m.watch?[['KeyV',l('下一只','Next')]]:[sprint]),
     ...(!m.watch?[['Space',l('跳跃','Jump')]]:[]),
     ...(trial?[['KeyR',l('试骑三角龙','Ride demo')]]:[])]
   return [['Space',l('跳跃','Jump')],['KeyF',tip||l('互动','Use')],...(!s.camp?[['KeyB',l('扎营','Camp')]]:[]),['KeyH',l('吃果','Eat')],sprint]
 }
 return {step,reset,position:()=>s,travel,speed:()=>speed,dispose:sun.dispose,hud(){
   if(s.swimming){
     const depth=max(0,-s.y-1.59)
     const remaining=goal?hypot(s.x-goal.x,s.z-goal.z):null
     const atShell=goal&&remaining<2.46&&s.submerged&&abs(s.y+1.29-goal.y)<2.46
     const v=m.body
     return {
       title:(s.submerged?l('潜水','Diving'):l('游泳','Swimming'))+' · '+depth.toFixed(1)+' m',
       goal:l('珍珠 ','Pearls ')+cove.count()+'/3',
       bearing:goal?heading(goal.x-s.x,goal.z-s.z,s.yaw):null,distance:remaining,
       stats:[[l('氧气','Air'),Math.ceil(v.oxygen)+'%',v.oxygen/100]],
       prompt:v.rescue?l('氧气不足 · 自动上浮','Low air · surfacing'):!goal?l('空格上浮','Space to surface'):atShell?l('F · 采集珍珠','F · Take pearl'):
         s.submerged?null:l('C 下潜 · G 登筏','C dive · G raft'),
       controls:actions(),reticle:true
     }
   }
   const title=s.riding&&s.y< -1.65?l('骑乘渡水','Swimming mount'):s.sailing?l('乘筏渡海','Sailing'):s.riding?observer?l('自由试骑','Free ride'):l('穿越林地','Northern pass'):
     observer?m.watch?l('动物跟拍','Tracking'):l('自然观察','Field study'):!s.camp?l('搭建营地','Build camp'):l('三角龙信任','Trust')+' '+s.trust+'/3'
   const goalText=s.riding?observer?l('三角龙 · ','Triceratops · ')+Math.round(speed*3.6)+' km/h':l('骑往北岸信标','Ride to the beacon'):
     observer?m.watch?label(m.watch.kind):l('点击动物跟拍','Click to track'):
     !s.camp?s.wood>=3&&s.stone>=2?l('按 B 扎营','B to build'):l('木材 ','Wood ')+s.wood+'/3 · '+l('石料 ','Stone ')+s.stone+'/2':
     s.trust===3?l('靠近并骑乘','Approach and mount'):l('浆果 ','Berries ')+s.fruit+' · '+(close&&s.fruit?l('按 F 喂食','F to feed'):s.fruit?l('靠近后喂食','Feed nearby'):l('采集浆果','Gather berries'))
   return {title,goal:s.sailing?l('G 下水','G to swim'):goalText,
     distance:goal?Math.round(dist(goal)):null,bearing:goal?heading(goal.x-s.x,goal.z-s.z,s.yaw):null,
     stats:observer?[]:[[l('生命','Life'),Math.ceil(max(0,s.health)),s.health/100],[l('饱食','Food'),Math.ceil(s.hunger),s.hunger/100]],
     prompt:s.sailing?l('G 下水 · 靠岸自动下筏','G to swim · Land automatically'):
       warning>clock?l('迅猛龙接近','Raptor approaching'):
       s.riding?null:
       m.watch?null:
       observer?null:m.order?l('正在靠近 · 移动可取消','Approaching · Move to cancel'):
       tip?'F · '+tip:null,
     controls:actions(),reticle:!s.riding&&!m.watch
   }
 }}
}
