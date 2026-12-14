import * as T from 'three'
import {lowMist} from './elements.js'
import {pavement} from './guide.js'
import {nightMarket} from './night.js'
import {approach,rayPick} from './forage.js'
import {storefronts} from './storefront.js'
import {wetStreet,facades} from './street.js'
import {shadowDisc} from '../worlds/craft.js'
import {group,glow,batch,part,random,clamp,atmosphere,weather,sin,PI} from '../worlds/craft.js'
import {texture,standard,line,join,light,block} from '../worlds/models/tools.js'
import {velocity,integrate,propel,separate} from '../worlds/physics.js'
import {aim,look,place,heading,beacon,sign} from './nature.js'

const {hypot,abs,max}=Math
export const relays=[[-2,-12],[37,-35],[-32,-40]]
export const contacts=[[-4,7],[5,-74]]
import {openRoad,skyline} from './districts.js'
import {atlas,closest} from './atlas.js'
export const passable=openRoad

export function puzzle(size,rng=Math.random){
 const code=Array.from({length:size},()=>Math.floor(rng()*4))
 return {code,t:0,index:0,reveal:true}
}
export function press(p,n){
 if(p.reveal)return 'wait'
 if(p.code[p.index]!==n){p.index=0;p.t=0;p.reveal=true;return 'miss'}
 p.index++
 return p.index===p.code.length?'pass':'next'
}
function rainStreet(ctx){
 const {scene,models,fog}=ctx
 scene.fog=new T.FogExp2('#342640',.0176)
 const sky=atmosphere(scene,0x0c112a,0xb33d74,[-.068,.24,-1],true)
 scene.add(new T.HemisphereLight('#8995ff','#482565',1.65))
 const moon=new T.DirectionalLight('#739fff',1.49);moon.position.set(-25,60,-19);scene.add(moon)
 scene.environment=models.bund
 scene.environmentIntensity=.46
 const ground=wetStreet(scene,models,true)
 const {add,finish}=batch(scene),rnd=random(204)
 const colors=['#13e5ff','#f63989','#ff8b2d','#8b76ff','#4ef4b7']
 const shops=['夜航 24','LOTUS','光電商社','STAR 09','音像館','北岸放送','電気食堂','NOVA']
 const ads=[]
 for(let k=0;k<8;k++){
  const map=texture(384,1024,c=>{
    const tint=colors[k%5]
    c.fillStyle='#100926';c.fillRect(0,0,384,1024)
    c.fillStyle=c.strokeStyle=c.shadowColor=tint;c.shadowBlur=8;c.lineWidth=7;c.strokeRect(13,15,358,988)
    for(let j=0;j<100;j++){c.globalAlpha=rnd()*.65;c.fillRect(33+rnd()*280,31+rnd()*918,20+rnd()*46,2)}
    c.globalAlpha=1;c.textAlign='center';c.font='bold 210px Arial'
    const word=['電波塔','雨花街','夜行人','風見港','茶市場','月食堂','電影院','白日夢'][k]
    for(let i=0;i<3;i++)c.fillText(word[i],192,289+260*i)
    c.font='bold 57px monospace';c.fillText('V E I L / 0'+k,192,949,321)
  })
  ads.push(new T.MeshBasicMaterial({map,toneMapped:false,side:T.DoubleSide}))
 }
 const panel=new T.PlaneGeometry(1,1)
 for(let a=-3;a<3;a++)for(let b=-3;b<3;b++){
   const x=a*36+18,z=b*36+18,y=29+rnd()*62,c=colors[Math.floor(rnd()*5)]
   if(abs(x)<=54&&abs(z)<=54){
     const name=abs(a+b)%2?'cyberpunk-city-block':'cyberpunk-city-building'
     const g=place(scene,models[name],x,5,z,20,'x',PI*.5*(a+b))
     g.scale.y*=name.includes('block')?2.34:1
     g.traverse(o=>{if(o.isMesh){o.material.emissiveMap=o.material.map;o.material.emissive.setHex(0x988ac8);o.material.emissiveIntensity=.58}})
   }else add('box','#171637',x,y*.5,z,21,y,21)
   add('box','#14152e',x,3.02,z,22,6,22)
   const h=17+rnd()*21
   for(const d of [-1,1]){
     add('box',c,x+d*10.94,3.87,z,.21,.11,22,0,0,0,true)
     add('box',c,x,3.87,z+d*10.94,22,.11,.21,0,0,0,true)
     add('box','#272439',x+10*d,h*.5,z+10*d,1.92,h,1.92)
     add('box',c,x+11*d,h*.5,z+10*d,.088,h,.077,0,0,0,true)
     for(let n=0;n<9;n++){
       const y0=7.43+n*1.69
       add('box','#212139',x,y0,z+d*10.41,19,.131,1.66)
       if(n%3===2)add('box',c,x,y0+.19,z+d*11.26,18,.062,.081,0,0,0,true)
     }
     for(let k=-4;k<=4;k++){
       const px=k*2.27
       for(const s of [0,1]){
         const e=s?d*11.045:px,f=s?px:d*11.045,turn=s?PI/2:0
         add('box',rnd()>.51?'#311d40':'#0c273f',x+e,1.892,z+f,2.05,3.56,.142,turn)
         add('box','#2c3157',x+e,1.9,z+f,.104,3.8,.235,turn)
         add('box',colors[(k+4+b+3)%5],x+e,3.423,z+f,2.09,.086,.228,turn,0,0,true)
         for(let j=0;j<3;j++)add('box','#434055',x+e,.56+.81*j,z+f,2.037,.047,.167,turn)
       }
     }
     add('box','#33234c',x,4.27,z+d*11.61,22,.18,1.5)
     add('box',c,x,4.23,z+d*12.38,22,.058,.08,0,0,0,true)
     add('box',c,x+d*11.2,4.3,z,.164,.29,20,0,0,0,true)
     for(let j=-1;j<=1;j++)add('box','#302d47',x+10.64*d,8.2,z+j*6,.9,8,1.33)
     if(abs(x)<=54&&abs(z)<=54){
       const ad=new T.Mesh(panel,ads[(a*7+b*3+53+(d+1)*2)%8])
       ad.position.set(x+d*11.2,10.81+rnd()*6,z+3*d)
       ad.scale.set(3.25,9.16,1);ad.rotation.y=d*PI/2;scene.add(ad)
       sign(scene,7.9,1.48,x,5.26,z+d*11.22,shops[(a*7+b+36+d)%8],c,'#130f28',d<0?PI:0)
     }
   }
 }
 for(let k=-3;k<4;k++){
   const z=k*24+2
   for(const side of [-1,1]){
    const x=side*5.54
    add('column','#24384e',x,3.4,z,.09,6.8,.09)
    add('box','#27324b',x-side*.67,6.81,z,1.67,.15,.29,0,.07*side)
    add('box','#baffff',x-side*1.07,6.69,z,.9,.081,.17,0,0,0,true)
    glow(scene,fog,side>0?'#ff537c':'#73dfff',x-side*.93,6.64,z,4.3,2.7,.59)
    for(let j=0;j<5;j++)add('column','#282542',x-side*.12,.5,z-1.32-1.34*j,.085,1,.085)
   }
   const bridge=11.84+sin(k)*3
   add('box','#231936',0,bridge,z-6,17,.65,3.4)
   add('box','#34304a',0,bridge+.87,z-6,17,1.21,2.9)
   add('box',colors[k+3>4?3:k+3],0,bridge+.26,z-4.27,15,.097,.13,0,0,0,true)
   for(let j=-8;j<9;j++)add('box','#1b1b33',j,bridge+.86,z-4.46,.095,1.31,.29,0,.32)
 }
 const wires=group(scene),cord=standard('#110e23')
 for(let j=-6;j<=5;j++)for(let k=0;k<3;k++){
   const z=j*12+k*.18
   line(wires,cord,[[-9,9+k*.29,z],[0,6.23+k*.3+rnd(),z-1.24],[10,8+k*.68,z+4]],.03)
 }
 join(wires)
 for(let i=0;i<3;i++){
   const z=-4-36*i
   const stand=place(scene,models['street-food-kiosk'],5.15,0,z,3.3,'y',-PI/2)
   stand.traverse(m=>{if(m.material){m.material.emissiveMap=m.material.map;m.material.emissive.setHex(0x993d37)}})
   sign(scene,3.2,.62,4.02,3.24,z,'深夜食堂','#ffc168','#240f19',-PI/2)
 }
 finish()
 const train=group(scene),carriages=batch(train)
 for(let j=0;j<5;j++){
   const x=j*9.03
   carriages.add('box','#423859',x,0,0,8.92,2.14,1.8)
   carriages.add('box','#80ffff',x,-.78,.92,8.8,.09,.047,0,0,0,true)
   for(let m=-2;m<=2;m++)carriages.add('box','#feac6d',x+1.58*m,.14,.911,1.36,.86,.06,0,0,0,true)
 }
 carriages.finish()
 const taxis=[]
 for(let j=0;j<8;j++){
   const g=place(scene,models['electric-taxi-car'],0,0,0,4.81,'z',j%2?PI/2:-PI/2)
   for(const d of [-1,1]){
    const lamp=glow(g,fog,'#f42456',.315*d,.23,-.95,1.8,.61,.89)
    lamp.renderOrder=2
   }
   taxis.push(g)
 }
 for(const side of [-1,1])for(let j=-2;j<=2;j++){
   const z=9+36*j
   place(scene,models['outdoor-vending-machine'],side*6.08,0,z,2.53,'y',-side*PI*.5)
   place(scene,models['sci-fi-cargo-crate'],side*5.8,0,z+4,1.66,'x',.14)
   place(scene,models['sci-fi-cargo-crate'],side*5.96,1.06,z+4.12,1.29,'x',-.1)
   for(let k=0;k<3;k++){
     sign(scene,3.64,1.12,side*6.84,2.21,z+7.8+k*4.74,shops[(k+6+j)%8],colors[(k+j+3)%5],'#090625',-side*PI/2)
     glow(scene,fog,colors[(k+j+3)%5],side*6.51,2.26,z+7.8+k*4.74,4.42,2.67,.28)
   }
 }
 const show=nightMarket(ctx)
 storefronts(scene)
 facades(scene,models.cement)
 const steam=lowMist(scene,fog,[[-4,0,6],[4.65,.04,-4.3],[4,.04,-3.53],[-5,.14,-8.53],[6,.1,-21.53],[-4,0,-27],[36,.11,-42],[-37,.14,-34],[4,.112,-63]],'#b4cff9',4.7)
 const rain=weather(scene,2900,'#83bdff',29,18,.021,17)
 return {update(s,t,dt){ground.material.uniforms.clock.value=t;show(t);steam(t);sky.position.copy(ctx.camera.position)
 taxis.forEach((g,j)=>{
   const d=j%2?1:-1
   g.position.set(d*((t*(5.3+j*.3)+j*26.6+57)%143-71.5),j>=6?8.78:0,36*(Math.floor(j/2)-1)+d*2.4)
   g.visible=Math.hypot(g.position.x-s.x,g.position.z-s.z)>3.68
 })
 train.position.set((t*13+57)%154-98,12.28,-28)
 rain(dt,s.x,0,s.z)},dispose(){ground.dispose()}}
}

export function create(ctx){
 const {scene,camera,models,l,ping,inputs:i,finish,fog}=ctx
 const trace=pavement(scene)
 const skylineUpdate=skyline(ctx)
 const city=rainStreet(ctx),targets=[],drones=[]
 const pink=new T.PointLight('#ff276f',51,14),cyan=new T.PointLight('#30d9ff',52,13)
 scene.add(pink,cyan)
 const neon=light('#39fff8')
 for(const [j,[x,z]] of [...relays,...contacts].entries()){
   const o=place(scene,models[j<3?'sci-fi-computer-terminal':j===3?'cyberpunk-woman-character':'cyberpunk-man-character'],x,.003,z,j<3?1.73:1.85,'y',j===3?-1.7:0)
   const shade=shadowDisc(scene,fog,2.7,1.6)
   shade.position.set(x,.009,z);shade.material.opacity=.96
   if(j<3){
     block(scene,neon,x,1.97,z,.65,.065,.081)
     sign(scene,1.44,.34,x,2.34,z,'RELAY / 0'+(j+1))
   }
   targets.push({o,x,z,g:beacon(scene,fog,x,3.25,z,j<3?'#3effec':'#fcaf38',.68)})
 }
 for(let j=0;j<4;j++){
   const dr=place(scene,models['hovering-sphere-drone-robot'],0,2,0,1.19)
   const lamp=glow(scene,fog,'#fc246b',0,0,0,3,3,.8)
   drones.push({dr,lamp})
 }
 const pulse=part(scene,'ring','#47feff',0,.16,0,1,1,2,true)
 pulse.rotation.x=PI/2
 const action={order:null}
 let station,grid,remaining,motion,slideUntil,readyAt,remainingSlide
 let s,p,done,roam,remain,cooldown,peace,focus,nearest,speed,hurt
 function reset(m){
   s={x:0,y:0,z:13,yaw:0,pitch:.096};p=null;done=[];roam=!!m
   station=0;grid=new Set()
   try{for(const n of JSON.parse(localStorage.getItem('veil-stations')||'[]'))if(atlas.veil.sites[n]&&n>0)grid.add(n)}catch{ /* optional */ }
   action.order=null;remaining=0;motion=velocity();slideUntil=readyAt=remainingSlide=0
   remain=155;cooldown=peace=0;focus=0;nearest=0;speed=0;hurt=0
 }
 function step(dt,t,active){
   if(!roam)remain-=dt
   if(!roam&&dt&&remain<=0){finish(false,l('末班车已离站','Last train missed'),l('已接通 ','Linked ')+done.length+'/3');return}
   if(p){
     p.t+=dt
     if(p.t>.42+p.code.length*.65)p.reveal=false
     if(i.tap('KeyF'))p=null
     if(i.tap('KeyR')&&p){p.t=0;p.reveal=true;p.index=0}
     for(let k=0;k<4&&p;k++)if(i.tap('Digit'+(k+1))){
       const value=press(p,k)
       if(value==='pass'&&roam){
         grid.add(station);p=null
         try{localStorage.setItem('veil-stations',JSON.stringify([...grid]))}catch{ /* optional */ }
         ping(grid.size===8?l('全城通电','Grid restored'):l('站点已接通','Station online')+' '+grid.size+'/8')
         break
       }
       if(value==='miss'&&roam)ping(l('信号错误，重新播放','Mismatch · replaying'),false)
       if(value==='miss'&&!roam){remain-=6;ping(l('信号错误 · 减 6 秒','Mismatch · −6 s'),false)}
       if(value==='pass'){done.push(focus);p=null;peace=t+4;ping(l('已接通','Linked')+' '+done.length+'/3')}
     }
   }else{
     const list=done.length===3?[3,4]:[0,1,2].filter(k=>!done.includes(k))
     if(i.pick&&!roam){
       const clicked=rayPick(camera,i.pick,list.flatMap(k=>[{g:targets[k].o,k},{g:targets[k].g,k}]))
       action.order=null
       if(clicked){
         const item=targets[clicked.k]
         if(hypot(item.x-s.x,item.z-s.z)<=32)action.order={item,range:3.19,remaining:7.5,k:clicked.k}
         else ping(l('靠近目标后点选','Move closer to select'),false)
       }
     }
     const input=approach(s,action,i,dt)
     aim(s,input,dt)
     if(i.tap('KeyC')&&t>=readyAt){
       slideUntil=t+.62;readyAt=t+2.46
       action.order=null
       motion.vx=sin(s.yaw)*12.6;motion.vz=-Math.cos(s.yaw)*12.6
     }
     remainingSlide=Math.ceil(max(0,readyAt-t))
     const sliding=slideUntil>t
     const pace=(i.has('ShiftLeft')||i.has('ShiftRight'))?(roam?15.5:9.5):5.65
     integrate(dt,h=>{
       if(sliding)propel(motion,{x:0,z:0},s.yaw,0,0,1.32,h)
       else propel(motion,input,s.yaw,pace,14.6,17,h)
       const x=s.x+h*motion.vx,z=s.z+h*motion.vz
       if(passable(x,s.z))s.x=x
       else motion.vx=0
       if(passable(s.x,z))s.z=z
       else motion.vz=0
       for(const obj of targets)separate(s,motion,obj.x,obj.z,.74)
       if(abs(s.x)<6.45){
         const side=s.x<0?-1:1
         const nearestPost=Math.round((s.z-2)/24)
         if(abs(nearestPost)<=3)separate(s,motion,side*5.54,2+24*nearestPost,.48)
       }
       s.y+=((sliding?-.81:0)-s.y)*(1-Math.exp(-h*12))
       motion.travel+=hypot(motion.vx,motion.vz)*h
     })
     speed=hypot(motion.vx,motion.vz)
     const post=closest('veil',s.x,s.z)
     station=post.d<6.3?post.index:0
     if(roam&&active&&i.tap('KeyF')){
       if(station&&!grid.has(station))p=puzzle(3+station%3)
       else ping(station?l('车站已接通','Station online'):l('跟随地图去外围车站','Find a station on the map'))
     }
     if(i.tap('Space')&&t>=cooldown){
       peace=t+4.6;cooldown=t+8
       ping(l('脉冲已释放','Pulse released'))
     }else if(i.tap('Space'))ping(l('脉冲冷却 ','Cooling down ')+Math.ceil(cooldown-t)+' s',false)
     const distance=j=>hypot(targets[j].x-s.x,targets[j].z-s.z)
     focus=action.order?.k??list.sort((a,b)=>distance(a)-distance(b))[0]
     nearest=distance(focus)
     const connect=action.order?.ready&&focus<3
     if(action.order?.ready)action.order=null
     if(active&&!roam&&(i.tap('KeyF')||connect)){
       if(nearest>3.9)ping(l('靠近目标后交互','Move within 4 m'),false)
       else if(focus<3){p=puzzle(done.length+3);speed=0}
       else finish(true,focus===3?l('密信已归还','Letter returned'):l('全城广播','Citywide broadcast'),focus===3?l('你把唯一的副本交还给了委托人。','You returned the only copy to the client.'):l('车站亮起，所有人都听到了那段录音。','The station lit up. The whole city heard the recording.'))
     }
   }
   for(const [j,o] of targets.entries()){
     o.g.visible=!roam&&(done.length===3?j>=3:j<3&&!done.includes(j));o.g.rotation.y=t
     if(j>2)o.o.rotation.y=Math.atan2(s.x-o.x,s.z-o.z)
   }
   drones.forEach(({dr,lamp},j)=>{
     const x=j===0?2.7*sin(t):j===1?33.6:j===2?-33:33*sin(t*.23)
     const z=j===3?-34:-23+28*sin(j*1.8+t*.27)
     const altitude=peace>t?6.43:1.98+.31*sin(t*2+j)
     const h=dr.position.y||altitude
     dr.position.set(x,h+(altitude-h)*(1-Math.exp(-dt*5.4)),z)
     dr.rotation.z=.11*sin(j*.74+t*1.6)
     dr.rotation.x=.074*Math.cos(j+t*1.7)+.081*(altitude-dr.position.y)
     dr.rotation.y=Math.atan2(s.x-x,s.z-z);lamp.position.copy(dr.position);lamp.position.y+=.42
     if(active&&!roam&&!p&&t>=slideUntil&&t>=peace&&t>=hurt&&hypot(s.x-x,s.z-z)<3.22){
       hurt=t+3.8;remain-=8;ping(l('暴露 · 减 8 秒','Spotted · −8 s'),false)
     }
   })
   remaining=Math.ceil(Math.max(0,cooldown-t))
   pulse.visible=cooldown-t>6.9;pulse.scale.setScalar(.6+(8+t-cooldown)*12);pulse.position.set(s.x,.16,s.z)
   pink.position.set(s.x+3,3,s.z-4);cyan.position.set(s.x-4,4,s.z-2)
   look(camera,s,1.66+sin(motion.travel*2.1)*speed*.003)
   camera.rotation.z=.064*s.y-.024*i.x
   camera.fov+=((t<slideUntil?76:64+max(0,speed-6)*.36)-camera.fov)*(1-Math.exp(-dt*8))
   camera.updateProjectionMatrix()
   const waypoint=ctx.waypoint??(!roam?[targets[focus].x,targets[focus].z]:null)
   trace(s,t,active&&!p?waypoint:null)
   skylineUpdate(s,t);city.update(s,t,dt)
 }
 function travel([x,z]){
   Object.assign(s,{x,z:z+22,yaw:0,pitch:.19})
   nearest=14;station=0;p=null;motion=velocity();action.order=null;s.y=0;slideUntil=0
 }
 return {reset,step,position:()=>s,travel,dispose:city.dispose,speed:()=>speed,hud(){
   const target=targets[focus]
   return {end:roam?null:[target.x,target.z],radar:{x:s.x,z:s.z,yaw:s.yaw,targets:roam?atlas.veil.sites.slice(1).filter((_,j)=>!grid.has(j+1)):targets.filter(o=>o.g.visible).map(o=>[o.x,o.z]),drones:drones.map(d=>[d.dr.position.x,d.dr.position.z])},title:roam?l('雨夜漫游','Night walk'):l('零时信使','Zero Hour')+'   '+done.length+'/3',
     goal:roam?l('外围车站 ','Stations ')+grid.size+'/8':p?l('重现信号','Repeat the pattern'):done.length===3?l('南侧归还 · 北侧广播','South: return · North: broadcast'):l('前往中继器','Find relay')+' 0'+(focus+1),
     bearing:roam?null:heading(target.x-s.x,target.z-s.z,s.yaw),distance:Math.round(nearest),
     stats:roam?[]:[[l('末班车','Train'),Math.max(0,Math.ceil(remain))+' s',remain/155],['EMP',Math.ceil(max(0,cooldown-ctx.time))+' s',clamp(1-(cooldown-ctx.time)/8,0,1)]],
     prompt:action.order?l('正在靠近 · 移动可取消','Approaching · Move to cancel'):roam&&station&&!p?(grid.has(station)?l('本站已接通','Online'):l('F · 接通本站','F · Link station')):!roam&&!p&&nearest<3.9?l('F · ','F · ')+(focus<3?l('接通信号','Link'):focus===3?l('归还密信','Return'):l('公开录音','Broadcast')):null,
     puzzle:p?{...p,flash:p.reveal&&p.t>.34&&(p.t-.34)%.65<.48?p.code[Math.floor((p.t-.34)/.65)]:-1}:null,
     controls:[['KeyF',l('交互','Use')],['KeyC',remainingSlide?l('滑铲 ','Slide ')+remainingSlide+'s':l('滑铲','Slide')],['Space',remaining?l('冷却 ','Wait ')+remaining+'s':l('脉冲','Pulse')],['ShiftLeft',l('冲刺','Dash')]],reticle:true
   }
 }}
}
