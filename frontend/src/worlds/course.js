import {group,part,glow,batch,PI,TAU,sin,cos,random} from './craft.js'
import {line,light,ring,block,standard,join} from './models/tools.js'
import {commuter} from './models/scenery.js'
import {track,buoys,danger,pads,jellyAt,rivalAt,skyway} from './missions.js'

function wind(root,r,map){
 const gold=light('#ffd978'),white=light('#fff6d0'),red=standard('#a82a19',.52,.33)
 const gates=r.path.map(({x,y,z},n)=>{
   const g=group(root,x,y+skyway(x,z),z)
   ring(g,gold,0,0,0,r.radius,.062)
   ring(g,red,0,0,0,r.radius+.147,.093)
   ring(g,white,0,0,0,r.radius+.269,.02)
   for(let j=0;j<12;j++){
     const a=j*PI/6
     block(g,j%3?gold:white,sin(a)*(r.radius+.14),cos(a)*(r.radius+.14),0,.266,.352,.24,.038).rotation.z=PI*.25-a
   }
   for(const d of [-1,1]){
     const edge=d*(r.radius+.122)
     line(g,red,[[edge,0,0],[edge+.12*d,-1.23,.15],[edge+.24*d,-2.74,.642]],.047)
     glow(g,map,'#ffc755',edge,0,.033,2,2,.66)
   }
   const mid=part(g,'ball','#fff5a9',0,0,0,.139,.139,.139,true)
   glow(mid,map,'#ffc433',0,0,0,2.2,2.2,.78)
   join(g)
   return {g,n}
 })
 return run=>{
   for(const {g,n} of gates){
     g.visible=n>=run.step&&n<run.step+5
     g.rotation.z=.069*sin(n+run.time*1.63)
   }
 }
}
function races(root,map,source,release){
 // Borrow the player's geometry and textures. Only the opposing paint is new.
 const rival=source?.clone()
 const hubs=[]
 if(rival){
   const colors=new Map()
   rival.traverse(o=>{
     if(o.name?.match(/^Wheel(Rear|Front)[RL]$/)){
        const hub=o.children.find(c=>c.isGroup&&c.name==='')
        if(hub)hubs.push(hub)
     }
     if(o.material?.name!=='Paint 1 Carmine')return
     if(!colors.has(o.material)){
       const paint=o.material.clone()
       paint.color.setHex(0x00b8d1);paint.metalness=.46
       paint.emissive.setHex(0x013540)
       colors.set(o.material,paint)
     }
     o.material=colors.get(o.material)
   })
   root.add(rival)
   release.push(()=>{rival.removeFromParent();colors.forEach(m=>m.dispose())})
 }
 const ghost=commuter()
 ghost.traverse(o=>{
   if(!o.material)return
   if(o.material.color.getHex()===0x525683){o.material.color.setHex(0x00abc2);o.material.emissive.setHex(0x004665)}
 })
 root.add(ghost)
 for(const z of [-.61,.61])glow(ghost,map,'#2ffaff',-2,.58,z,3.5,.79,.93)
 const {add,finish}=batch(root)
 const light='#55ffff'
 for(const d of [-1,1])for(let j=-8;j<=8;j++){
   const x=64+j*8
   const z=j*8
   for(const y of [.41,.72]){
     add('box','#262943',x,y,d*73.44,7.97,.259,.23)
     add('box','#262943',64+d*73.44,y,z,.23,.259,7.97)
   }
   add('box',light,x,.77,d*73.29,.737,.115,.038,0,0,0,true)
   add('box',light,64+d*73.29,.77,z,.04,.115,.737,0,0,0,true)
 }
 for(let i=0;i<4;i++){
   const [x,z]=track[i+1],yaw=-i*PI/2
   for(let k=-2;k<=2;k++){
     const a=x+Math.cos(yaw)*k*3-Math.sin(yaw)*9.7
     const b=z-Math.sin(yaw)*k*3-Math.cos(yaw)*9.7
     add('box','#0b1831',a,1.52,b,3,2.44,.19,yaw)
     for(const d of [-1,1])add('box','#fff082',a+.23*Math.cos(yaw),1.52+d*.483,b-.23*Math.sin(yaw),1.49,.253,.259,yaw,-d*.76,0,true)
   }
 }
 for(let i=0;i<4;i++){
   const [x,z]=pads[i],yaw=i*PI/2
   for(let k=-2;k<=2;k++)for(const side of [-1,1]){
     add('box',light,x+k*1.2*sin(yaw)+side*1.04*cos(yaw),.042,z-k*1.2*cos(yaw)+side*1.04*sin(yaw),2.34,.036,.268,-yaw-side*.434,0,0,true)
   }
 }
 for(const side of [-1,1]){
   for(let j=0;j<=16;j++)add('box',j%2===0?'#f4ffff':'#13223c',j-8,.043,27+side*.48,1,.041,.95,0,0,0,true)
 }
 finish()
 const arch=group(root)
 for(const d of [-1,1]){
   part(arch,'column','#073b4a',d*8.95,3,0,.17,6,.17)
   part(arch,'column','#41ffff',d*8.95,3,.132,.073,6,.073,true)
   glow(arch,map,'#54fff5',d*8.95,4,.138,3,5,.46)
 }
 part(arch,'box','#071622',0,6,0,18.69,.83,.53)
 part(arch,'box','#47fff6',0,5.74,.271,18.61,.125,.13,true)
 for(let n=-5;n<=5;n++)part(arch,'box','#5affe6',n*1.5,6.13,.296,.92,.18,.16,true)
 const turn=group(root)
 for(let j=0;j<4;j++){
   part(turn,'box','#fff499',0,.052,1.71*j-3,1.16,.03,.265,true).rotation.y=.65
   part(turn,'box','#fff499',0,.052,1.71*j-2.35,1.16,.03,.265,true).rotation.y=-.65
 }
 return (run,player)=>{
   const p=rivalAt(run.rival)
   const dx=p.x-player.x,dz=p.z-player.z
   const lateral=dx*cos(p.face)+dz*sin(p.face)
   const fore=dx*sin(p.face)-dz*cos(p.face)
   const avoid=Math.min(1,Math.max(0,(9-Math.abs(fore))/4))*Math.max(0,2.55-Math.abs(lateral))
   p.x-=cos(p.face)*avoid
   p.z-=sin(p.face)*avoid
   if(rival){
     rival.visible=Math.hypot(dx,dz)<59
     rival.position.set(p.x,0,p.z);rival.rotation.y=-p.face
     for(const hub of hubs)hub.rotation.x=run.rival/.39
     ghost.visible=!rival.visible
   }
   ghost.position.set(p.x,0,p.z);ghost.rotation.y=PI/2-p.face
   const i=run.target,[x,z]=track[i+1]
   arch.position.set(x,0,z);arch.rotation.y=-i*PI/2
   turn.visible=i!==4;turn.position.set(x,0,z);turn.rotation.y=arch.rotation.y
 }
}
function dive(root,r,map){
 const amber=standard('#ea8122',.31,.39),white=light('#dcfcff'),dark=standard('#132638',.54,.38),aqua=light('#26ffdb')
 const pods=r.path.map(({x,y,z},i)=>{
   const g=group(root,x,y,z)
   if(i===3){
     for(const h of [-.9,0,.9])ring(g,aqua,0,h,0,5,.062,'y')
     return g
   }
   ring(g,white,0,0,0,1.97,.022,'y')
   ring(g,aqua,0,0,0,2,.045,'y')
   block(g,amber,0,0,0,1.76,1.34,1.16,.08)
   for(const d of [-1,1]){
     block(g,dark,.659*d,0,0,.185,1.41,1.23,.043)
     block(g,white,0,.31,.587*d,.813,.122,.023)
     for(const k of [-1,1])block(g,dark,0,.61*k,.52*d,1.83,.143,.151)
   }
   block(g,aqua,0,0,.6,.451,.109,.038)
   glow(g,map,'#60ffe6',0,.135,0,7,7,.57)
   join(g)
   return g
 })
 // Keep the active core visible even when the vehicle blocks the sightline.
 const tracker=group(root)
 const signal=light('#ffd276')
 ring(tracker,signal,0,0,0,.54,.046)
 block(tracker,white,0,0,0,.29,.29,.12).rotation.z=PI/4
 const shaft=part(tracker,'column','#ffdf8b',0,-2.09,0,.036,3.12,.036,true)
 shaft.material.transparent=true;shaft.material.opacity=.67
 glow(tracker,map,'#ffbd43',0,0,0,2.87,2.87,.59)
 const oxygen=buoys.map(([x,z,y])=>{
   const g=group(root,x,y,z)
   const sphere=part(g,'ball','#55e8ff',0,0,0,1.56,1.56,1.56)
   sphere.material.transparent=true;sphere.material.opacity=.27;sphere.material.depthWrite=false
   ring(g,aqua,0,0,0,1.58,.034,'y')
   for(let j=0;j<3;j++)part(g,'ball','#cafffe',sin(j)*.81,1.71+j*.51,cos(j)*.6,.18,.18,.18,true)
   block(g,white,0,0,0,.226,1.8,.236)
   block(g,white,0,0,0,1.78,.226,.236)
   return g
 })
 const red=light('#ff415c')
 const threats=danger.map(()=>{
   const g=group(root)
   const dome=part(g,'ball','#ff3052',0,0,0,1.617,.906,1.617,true)
   dome.material.transparent=true;dome.material.opacity=.72
   glow(g,map,'#ff4867',0,0,0,7,7,.69)
   for(let j=0;j<14;j++){
     const a=j*TAU/14
     line(g,red,[[1.55*cos(a),0,1.55*sin(a)],[1.37*cos(a),-1,1.37*sin(a)],[cos(a-.23),-2.4,sin(a-.23)],[cos(a+.26),-3.38,sin(a+.26)]],.03)
   }
   join(g)
   return g
 })
 return (run,player)=>{
    const active=run.path[run.target]
    tracker.position.set(active.x,active.y+4.16+.215*sin(2*run.time),active.z)
    tracker.rotation.y=-player.face
    tracker.visible=!run.inRange
    pods.forEach((g,i)=>{
      g.visible=i===3?run.step===3:!run.picked.includes(i)
      g.rotation.y=run.time*.73
      g.position.y=run.path[i].y+.21*sin(run.time*2+i)
    })
    oxygen.forEach((g,i)=>{g.visible=!run.air.includes(i);g.rotation.y=.47*sin(run.time+i)})
    threats.forEach((g,i)=>{
      const p=jellyAt(i,run.time)
      g.position.set(p.x,p.y,p.z);g.rotation.y=.41*run.time;g.scale.y=.91+.18*sin(3*run.time)
    })
 }
}
export function buildCourse(scene,r,map){
 const root=group(scene),release=[]
 const update=r.id==='valley'?wind(root,r,map):r.id==='blue'?dive(root,r,map):races(root,map,scene.userData.asset&&scene.children.find(c=>c.userData.hero),release)
 const seed=random(101),dust=[]
 const burst=group(root)
 for(let i=0;i<24;i++){
   const o=part(burst,'box',i%2?'#fffad9':'#ffcb64',0,0,0,.093,.093,.4,true)
   dust.push({o,x:seed()*2-1,y:seed()*2-1,z:seed()*2-1})
 }
 return {root,release(){release.forEach(fn=>fn())},update(run,player){
   update(run,player)
   const hit=run.lastHit
   burst.visible=!!(hit&&run.time-hit.at<.59)
   if(burst.visible){
     burst.position.set(hit.x,hit.y,hit.z)
     const f=(run.time-hit.at)/.59
     for(const {o,x,y,z} of dust){
       o.position.set(6*f*x,6*f*y,6*f*z)
       o.rotation.set(x*5*f,y*7*f,z*5*f)
       o.scale.set(.103*(1-f),.105*(1-f),.395*(1-f))
     }
   }
 }}
}
