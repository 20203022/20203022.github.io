import {releaseMaps} from './models/assets.js'
import {mouseLook} from './mouseLook.js'
import {capture} from '../showcase/capture.js'
import {finishing} from '../trails/grade.js'
import {newRun,prepare,advanceRun,goalOf,recovery,turnAssist,targetAngle} from './missions.js'
import {buildCourse} from './course.js'
import {inspectModel} from './models/inspect'
import {reflections} from './models/tools'
import {soundscape} from './sound'
import * as T from 'three'
import {group,part,glow,flareTexture,dropScene,cos,sin,PI,clamp,random} from './craft'
import {journeys,advance,choose,distance} from './atlas'
import {valley} from './valley'
import {neon} from './neon'
import {blue} from './blue'

export function startWorld(canvas,id,report,assets){
 const world=journeys[id],key='journey-v1-'+id
 const ctx=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})
 if(!ctx)throw Error('WebGL 2 unavailable')
 const renderer=new T.WebGLRenderer({canvas,context:ctx,antialias:true})
 const scene=new T.Scene()
 scene.userData.studio=assets?.studio??reflections(id)
 scene.userData.asset=assets?.asset
 scene.userData.places=assets?.places
 scene.userData.materials=assets?.materials
 let inspection=null
 const camera=new T.PerspectiveCamera(60,1,.085,960)
 const fx=finishing(renderer,scene,camera,id)
 try{if(localStorage.getItem('trails-quality')==='lite')fx.toggle(false)}catch{ /* Settings are optional. */ }
 const sprite=flareTexture()
 const stage={valley,neon,blue}[id](scene,sprite)
 const {s}=stage,initial={...s}
 const skies=id==='valley',diving=id==='blue',driving=id==='neon'
 renderer.shadowMap.enabled=skies;renderer.shadowMap.type=T.PCFShadowMap
 const rand=random(989)
 const controls={yaw:0,pitch:0,x:0,z:0,action:false,jump:false,lower:false,boost:false,look:false}
 const targets=world.stops.map(([x,z,,,depth])=>{
   const base=group(scene,x,depth??Math.max(-6.15,stage.ground(x,z))+(driving?2.3:1.9),z)
   const tint=driving?'#acff46':diving?'#6afaff':'#ffb625'
   const top=group(base)
   const diamond=part(top,'cone',tint,0,.41,0,.58,.92,.58,true)
   const lower=part(top,'cone',tint,0,-.46,0,.58,.95,.58,true)
   lower.rotation.z=PI
   const floor=part(base,'ring',tint,0,driving?-2.22:diving?-1.53:-1.67,driving?4:2.6,driving?4:2.6,3,true)
   floor.rotation.x=PI/2
   const beam=part(base,'column',tint,0,10,0,.17,20,.17,true)
   beam.material.transparent=true;beam.material.opacity=.36;beam.material.depthWrite=false
   glow(top,sprite,tint,0,0,0,5,5,.63)
   for(let j=0;j<10;j++)part(top,'ball',tint,sin(j*2.4)*1.51,rand()*2-1,cos(j*2.4)*1.51,.048,.048,.048,true)
   return {base,top,beam,diamond}
 })
 const keys=new Set(),held=new Set()
 let found=[]
 try{found=[...new Set(JSON.parse(localStorage.getItem(key)||'[]'))].filter(i=>Number.isInteger(i)&&world.stops[i])}catch{found=[]}
 let audio=null,sounding=false
 let run=null,course=null
 const scores=[0,0]
 const recordKey=i=>'records-v1-'+id+'-'+i
 for(const k of [0,1])try{scores[k]=Math.max(0,Number(localStorage.getItem(recordKey(k)))||0)}catch{ /* Optional */ }
 let trial=false,raceTime=0,best=0
 const saved=()=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
 try{best=Number(localStorage.getItem('night-lap-v1'))||0}catch{best=0}
 let running=false,completed=false,selected=choose(world,s,found),last=0,t=0,frame=0,refresh=true
 let pointer=null,stick=[0,0],progress={amount:0,index:-1},message=null,explicitLook=0,screenTime=0
 let dpr=1,frames=0,elapsed=0
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   camera.aspect=w/h;camera.fov=camera.aspect<1?71:60;camera.updateProjectionMatrix()
   dpr=Math.min(1.6,devicePixelRatio,Math.sqrt(1900000/(w*h)))
   renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);refresh=true
 }
 resize()
 function emit(){
   const goal=world.stops[selected]
   const direction=goal?Math.atan2(goal[0]-s.x,s.z-goal[1])-controls.yaw:0
   const p=run&&goalOf(run)
   const challenge=run?{...run,records:[...scores],goal:p,
     delta:p?targetAngle(s,p,controls.yaw):0,
     range:p?Math.round(Math.hypot(p.x-s.x,p.z-s.z,diving?p.y-s.y:0)):0}:null
   report({locked:cursor.locked(),tracking:cursor.tracking,quality:fx.enabled,hdAvailable:fx.supported,challenge,records:[...scores],detailed:!!assets,inspecting:!!inspection,running,completed,sounding,trial,raceTime,best,found:[...found],selected,direction,goal,range:goal?Math.round(distance(s,goal)):0,
    x:s.x,y:s.y,z:s.z,yaw:controls.yaw,pace:Math.round(Math.abs(s.pace)*3.6),
    progress:progress.amount,notice:message?.end>t?message.text:'',index:message?.i})
 }
 function resetInputs(){
   pointer=null;controls.recover=false;keys.clear();held.clear();stick=[0,0];controls.jump=false;controls.action=false;controls.boost=false;controls.lower=false;controls.x=0;controls.z=0
 }
 const cursor=mouseLook(canvas,{
   allowed:()=>running&&!(run&&skies)&&!inspection,
   changed:()=>{pointer=null;emit()},escape:pause,
   move:(x,y)=>{
     controls.yaw+=x*.0048
     controls.pitch=clamp(controls.pitch+y*.0034,-.24,.74)
     explicitLook=t+1.12
   }
 })
 function pause(){
   if(!running)return
   resetInputs();running=false;cursor.release();audio?.enable(false);emit()
 }
 const action=what=>{
   if(what==='pause')return pause()
   if(what==='retryGate'&&run){
     recovery(run,s,controls);refresh=true;emit();return
   }
   const launching=what==='standard'||what==='expert'
   if(launching||what==='free'||what==='race'){
     if(course){
       course.release()
       course.root.traverse(o=>{if(o.isSprite)o.material.map=null})
       course.root.removeFromParent()
       dropScene(course.root);course=null
     }
     run=launching?newRun(id,what==='expert'):null
     if(run)course=buildCourse(scene,run,sprite)
     controls.course=null;controls.circuit=false
   }
   if(launching||what==='race'||what==='free'){
     trial=what==='race';raceTime=0
     found=trial?[]:[...new Set(saved())].filter(i=>Number.isInteger(i)&&world.stops[i])
   }
   if(launching||['home','reset','race','free'].includes(what)){
     controls.respawn=true;explicitLook=0
     if(what==='reset'){found=[];try{localStorage.removeItem(key)}catch{ /* Progress is optional when browser storage is blocked. */ }}
     Object.assign(s,initial);controls.yaw=0;controls.pitch=0;selected=choose(world,s,found);resetInputs()
     message=null;progress={index:-1,amount:0};refresh=true
   }
   running=true;audio?.enable(sounding);completed=false;canvas.focus({preventScroll:true});cursor.engage();last=performance.now();emit()
 }
 function chooseGoal(i){
   if(found.includes(i)||!world.stops[i])return
   selected=i
   if(!driving)controls.yaw=Math.atan2(world.stops[i][0]-s.x,s.z-world.stops[i][1])
   refresh=true;emit()
 }
 function down(e){
   if(inspection&&e.code==='Escape'){command('exitView');return}
   if(!running||e.ctrlKey||e.metaKey||e.altKey)return
   if(e.code==='KeyL'&&!e.repeat){e.preventDefault();cursor.toggle();return}
   if(e.code==='Escape'||e.code==='KeyP'){pause();return}
   if(run&&driving&&e.code==='KeyR'&&!e.repeat){action('retryGate');return}
   if(e.target.closest('input,textarea,select,dialog'))return
   if(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space','KeyF','KeyC','KeyR'].includes(e.code)){
    e.preventDefault()
    if(e.code==='Space'&&!e.repeat)controls.jump=true
    keys.add(e.code)
   }
 }
 const up=e=>keys.delete(e.code)
 const onPointer=e=>{
   if(!running||cursor.locked()||cursor.tracking&&e.pointerType==='mouse'||run&&skies)return
   canvas.setPointerCapture(e.pointerId)
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY}
 }
 const onMove=e=>{
   if(e.pointerId!==pointer?.id)return
   controls.yaw+=(e.clientX-pointer.x)*.0063
   controls.pitch=clamp(controls.pitch+(e.clientY-pointer.y)*.004,-.17,.7)
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY}
   explicitLook=t+1.12
 }
 const end=e=>{if(e.pointerId===pointer?.id)pointer=null}
 function command(what,value){
  if(what==='lock'){cursor.toggle();return}
  if(what==='quality'){
    fx.toggle(!fx.enabled)
    try{localStorage.setItem('trails-quality',fx.enabled?'hd':'lite')}catch{ /* optional */ }
    refresh=true;emit();return
  }
   if(what==='sound'){
    try{
      audio??=soundscape(id)
      sounding=!sounding
      audio.enable(sounding&&running)
      emit()
    }catch{ /* Devices without Web Audio can still play the whole course. */ }
    return
  }
  if(what==='inspect'){
    pause()
    renderer.shadowMap.enabled=true
    renderer.toneMapping=T.ACESFilmicToneMapping
    renderer.toneMappingExposure=1.12
    inspection=inspectModel(scene,canvas,id,sprite,()=>{refresh=true})
    refresh=true;emit();return
  }
  if(inspection&&what!=='photo'){
    if(what==='exitView'){inspection.dispose();inspection=null;renderer.shadowMap.enabled=skies;renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1}
    else inspection.adjust(what)
    refresh=true;emit();return
  }
  if(what==='photo'){
    targets.forEach(({base})=>base.visible=false)
    if(inspection){inspection.draw();renderer.render(inspection.set,inspection.camera)}
    else fx.draw()
    const resume=running
    pause()
    capture(canvas,id,resume?()=>action('continue'):null)
    refresh=true
    return
  }
  if(what==='stick'){stick=value;return}
   if(what==='select'){chooseGoal(value);return}
   if(value===undefined){action(what);return}
   if(value){held.add(what);if(what==='action')controls.jump=true}
   else held.delete(what)
 }
 const active=(...list)=>Number(list.some(k=>keys.has(k)))
 function input(dt){
  controls.x=clamp(stick[0]+active('KeyD','ArrowRight')-active('KeyA','ArrowLeft'),-1,1)
  controls.z=clamp(stick[1]+active('KeyW','ArrowUp')-active('KeyS','ArrowDown'),-1,1)
  controls.recover=held.has('recover')||keys.has('KeyR')
  controls.action=held.has('action')||keys.has('Space')
  controls.boost=held.has('boost')||active('ShiftLeft','ShiftRight')
  controls.lower=held.has('lower')||active('KeyC','KeyF')
  const dir=active('KeyE')-active('KeyQ')
  controls.yaw+=dir*dt*1.92
  controls.look=!!pointer||!!dir||explicitLook>t
 }
 function render(dt){
   input(dt)
   const priorStep=run?.step,priorFlash=run?.flash
   if(run){
     dt=prepare(run,s,controls,dt)
     if(skies){controls.course=run;controls.yaw=0;controls.pitch=0}
     if(driving){controls.circuit=true;turnAssist(run,s,controls)}
   }
   stage.update(dt,controls,camera,t);controls.jump=false;controls.respawn=false
   if(run){
     advanceRun(run,s,controls,dt)
     if(run.flash!==priorFlash)audio?.cue(run.flash.good)
     course.update(run,s)
     if(run.status!=='play'&&running){
       const ix=Number(run.hard)
       if(run.status==='won'&&run.points>scores[ix]){
         scores[ix]=run.points;run.record=true
         try{localStorage.setItem(recordKey(ix),String(run.points))}catch{ /* Optional */ }
       }
       pause()
     }
     if(run.step!==priorStep||run.flash!==priorFlash)emit()
   }
   stage.sky.position.copy(camera.position)
   if(running&&!run){
    progress=advance(world,s,found,progress,dt)
    if(progress.hit){
      const i=progress.index
      found.push(i);audio?.chime()
      message={end:t+2.4,i,text:'found'}
      if(!trial)try{localStorage.setItem(key,JSON.stringify(found))}catch{ /* Progress is optional when browser storage is blocked. */ }
      selected=choose(world,s,found)
      progress={index:-1,amount:0}
      if(selected===-1){
        if(trial&&(!best||raceTime<best)){
          best=raceTime
          try{localStorage.setItem('night-lap-v1',String(best))}catch{ /* Optional data */ }
        }
        completed=true;pause()
      }
      emit()
    }
   }
   targets.forEach(({base,top,beam},i)=>{
     base.visible=!run&&!found.includes(i)
     beam.visible=i===selected;top.rotation.y=t*1.4;top.position.y=.31*sin(t*2+i)
   })
   fx.draw()
 }
 function loop(now){
   const real=Math.max(0,(now-last)/1000)
   last=now
   if(running&&(document.hidden||document.querySelector('dialog[open]')))pause()
   if(inspection){
     if(refresh){
       inspection.draw()
       renderer.render(inspection.set,inspection.camera)
       refresh=false
     }
   }else if(running||refresh){
    let dt=running?Math.min(real,.06):0
    if(running){
     frames++;elapsed+=real
     if(elapsed>2.6){
      if(frames/elapsed<29&&dpr>.73){dpr=Math.max(.7,dpr*.79);renderer.setPixelRatio(dpr)}
      elapsed=frames=0
     }
     if(trial)raceTime+=real
     t+=dt;audio?.update(s.pace,t)
    }
    render(dt);refresh=false
    if(now-screenTime>90){emit();screenTime=now}
   }
   frame=requestAnimationFrame(loop)
 }
 const observe=new ResizeObserver(resize);observe.observe(canvas)
 const view=new IntersectionObserver(([e])=>{if(!e.isIntersecting)pause()});view.observe(canvas)
 const listeners=[[window,'keydown',down],[window,'keyup',up],[window,'blur',pause],[document,'visibilitychange',pause],[canvas,'pointerdown',onPointer],[canvas,'pointermove',onMove],[canvas,'lostpointercapture',end],[canvas,'webglcontextlost',pause]]
 listeners.forEach(([el,event,fn])=>el.addEventListener(event,fn))
 emit();frame=requestAnimationFrame(loop)
 return {command,dispose(){
   cursor.dispose();cancelAnimationFrame(frame);observe.disconnect();view.disconnect()
   listeners.forEach(([el,event,fn])=>el.removeEventListener(event,fn))
   releaseMaps(assets?.materials);audio?.close();inspection?.dispose();scene.userData.studio.dispose();stage.dispose?.();dropScene(scene);sprite.dispose();fx.dispose();renderer.dispose()
 }}
}
