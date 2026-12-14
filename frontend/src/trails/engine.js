import {materialMap} from './materials.js'
import {capture} from '../showcase/capture.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {clamp,dropScene,flareTexture} from '../worlds/craft.js'
import {atlas,journal,freeMode,streetPath} from './atlas.js'
import {finishing} from './grade.js'
import {soundscape} from '../worlds/sound.js'

const loaders={loam:()=>import('./loam'),veil:()=>import('./veil'),wildtide:()=>import('./wildtide'),airroute:()=>import('./airroute')}
export const packs={
 loam:['sunset.hdr'],
 veil:['asphalt.jpg','asphalt_relief.jpg','cement.jpg','bund.hdr','/worlds/models/blue.glb','electric-taxi-car','outdoor-vending-machine','sci-fi-cargo-crate','cyberpunk-city-block','cyberpunk-man-character','cyberpunk-woman-character','hovering-sphere-drone-robot','street-food-kiosk','sci-fi-computer-terminal','/worlds/places/cyberpunk-city-building.glb','/worlds/places/futuristic-skyscraper.glb'],
 wildtide:['triceratops-skeleton','basalt-column-rock','desert-rock-spire','natural-stone-arch','iceberg-model','mossy-boulder','cyberpunk-man-character','fallen-tree-log','limestone-boulder','fern-bush','unlit-campfire-log-pile','triceratops','brachiosaurus','velociraptor','pterodactyl-flying-reptile','palm-tree','clouds.hdr','aerial_grass_rock.jpg','woodland.jpg','woodland_relief.jpg','basalt.jpg','basalt_relief.jpg','beach.jpg','beach_relief.jpg'],
 airroute:['airport-control-tower','single-engine-propeller-plane','airport-terminal-building','clouds.hdr','aerial_grass_rock.jpg','alpine.jpg','basalt.jpg','basalt_relief.jpg','beach.jpg','beach_relief.jpg','asphalt.jpg','asphalt_relief.jpg']
}
async function assets(id,signal,notify){
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 const out={}
 let done=0
 const results=await Promise.allSettled(packs[id].map(async file=>{
   const path=file.startsWith('/')?file:'/trails/'+file+(file.includes('.')?'':'.glb')
   const name=path.split('/').pop().split('.')[0]
   const res=await fetch(path,{signal})
   if(!res.ok)throw Error('Asset unavailable '+name)
   if(path.endsWith('jpg')){
     out[name]=await materialMap(await res.blob(),name)
   }else{
     const bytes=await res.arrayBuffer()
     if(path.endsWith('hdr')){
       const env=new HDRLoader().parse(bytes)
       const sky=new T.DataTexture(env.data,env.width,env.height,T.RGBAFormat,env.type)
       sky.mapping=T.EquirectangularReflectionMapping;sky.colorSpace=T.LinearSRGBColorSpace
       sky.minFilter=sky.magFilter=T.LinearFilter;sky.flipY=true;sky.needsUpdate=true
       out[name]=sky
     }else out[name]=(await loader.parseAsync(bytes,'')).scene
   }
   if(!signal.aborted)notify({loading:++done/packs[id].length})
 }))
 const failure=results.find(v=>v.status==='rejected')
 if(signal.aborted||failure){
   for(const m of Object.values(out))if(m.isTexture){m.dispose();m.image?.close?.()}else dropScene(m)
   throw failure?.reason??signal.reason
 }
 return out
}

export async function launch(canvas,id,language,signal,report){
 const [module,models]=await Promise.all([loaders[id](),assets(id,signal,report)])
 signal.throwIfAborted()
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.055,id==='airroute'?16000:1400)
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=id!=='veil'
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=id==='veil'?1.16:1.07
 const fog=flareTexture()
 const keys=new Set(),taps=new Set()
 let sensitivity=1
 try{sensitivity=[.6,1,1.5].includes(+localStorage.getItem('trail-look'))?+localStorage.getItem('trail-look'):1}catch{ /* Optional */ }
 const inputs={ax:0,az:0,dx:0,dy:0,x:0,z:0,has:k=>keys.has(k),tap:k=>taps.has(k)}
 const l=(a,b)=>language.current?a:b
 let active=false,mode=0,played=false,clock=0,result=null,toast=null,muted=true,audio
 let frame,old=0,last=0,pointer,refresh=true,factor=1.38,sample=0,elapsed=0
 const ping=(msg,good=true)=>{
   toast={msg,until:clock+2.2,good};audio?.cue(good)
 }
 const storage='trail-v1-'+id
 function record(){
   try{return +localStorage.getItem(storage+'-'+mode)||0}catch{return 0}
 }
 function finish(win,title,detail){
   if(result)return
   const best=record(),newBest=win&&(!best||clock<best)
   if(newBest)try{localStorage.setItem(storage+'-'+mode,String(clock))}catch{ /* Local storage can be disabled. */ }
   result={win,title,detail,newBest}
   pause()
 }
 const runtime={stepSound:(distance,weight)=>audio?.step(distance,weight),time:0,scene,camera,renderer,models,fog,l,ping,finish,inputs}
 const sim=module.create(runtime)
 const look=finishing(renderer,scene,camera,id)
 try{if(localStorage.getItem('trails-quality')==='lite'){look.toggle(false);factor=1}}catch{ /* Optional. */ }
 let mapOpen=false,hover=false,mouse=null,edge=0
 const progress=journal(id,()=>localStorage.getItem('map-1-'+id),v=>localStorage.setItem('map-1-'+id,v))
 function unlock(){
   hover=false;mouse=null;edge=0
   if(document.pointerLockElement===canvas)document.exitPointerLock()
 }
 function lock(){
   if(!active||id==='airroute'||sim.hud().puzzle)return
   if(hover||document.pointerLockElement===canvas){unlock();ping(l('已切换为拖动转向','Drag to look'));emit();return}
   const fail=()=>{
     if(!active||document.pointerLockElement===canvas)return
     hover=true
     ping(l('鼠标跟随已开启 · L 关闭','Mouse follow on · L to release'))
     emit()
   }
   try{
     if(!canvas.requestPointerLock){fail();return}
     canvas.requestPointerLock()?.catch(fail)
   }catch{fail()}
 }
 function chart(){
   if(mapOpen){mapOpen=false;run();return}
   if(!active||sim.hud().puzzle)return
   mapOpen=true;pause()
 }
 function emit(){
   const chart=progress.state(sim.position())
   const hud=sim.hud()
   const target=atlas[id].sites[chart.selected]
   if(id==='veil'&&hud.radar){
     const end=target??hud.end
     if(end){
       const line=streetPath(chart.x,chart.z,...end)
       hud.radar.path=line
       const [x,z]=line[1]
       const angle=Math.atan2(x-chart.x,chart.z-z)-chart.yaw
       if(target)chart.angle=angle
       else hud.bearing=angle
     }
   }
   report({sensitivity,hdAvailable:look.supported,hd:look.enabled,chart,mapOpen,locked:hover||document.pointerLockElement===canvas,active,mode,played,muted,result,clock,best:record(),toast:toast?.until>clock?toast:null,...hud})
 }
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   renderer.setPixelRatio(Math.min(devicePixelRatio,factor,Math.sqrt(1850000/(w*h))))
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
   refresh=true
 }
 function clear(){
   keys.clear();taps.clear();pointer=null
   Object.assign(inputs,{pick:null,ax:0,az:0,dx:0,dy:0,x:0,z:0})
 }
 function pause(){
   if(!active)return
   active=false;unlock();clear();audio?.enable(false);sim.save?.();emit()
 }
 function run(which){
   if(which!==undefined){
     mode=which;clock=0;result=toast=null;progress.select(null)
     clear();if(played||which!==0)sim.reset(which)
   }
   played=true;active=true;canvas.focus({preventScroll:true})
   old=performance.now();audio?.enable(!muted);refresh=true;emit()
 }
 function photo(){
   look.draw()
   const resume=active
   pause()
   capture(canvas,id,resume?()=>run():null)
   refresh=true
 }
 function command(name,arg){
   if(name==='speed'){
     sensitivity=sensitivity===1?1.5:sensitivity===1.5?.6:1
     try{localStorage.setItem('trail-look',String(sensitivity))}catch{ /* Optional */ }
     emit();return
   }
   if(name==='quality'){
     look.toggle(!look.enabled)
     try{localStorage.setItem('trails-quality',look.enabled?'hd':'lite')}catch{ /* Optional. */ }
     factor=look.enabled?1.48:1;resize();emit();return
   }
   if(name==='lock'){lock();return}
   if(name==='explore'){
     run(freeMode(id));chart();return
   }
   if(name==='map'){chart();return}
   if(mapOpen&&['travel','pin','unpin'].includes(name)){
     if(name==='travel'&&mode!==freeMode(id))return
     if(name==='travel'){sim.travel(atlas[id].sites[arg]);toast=null}
     progress.select(name==='unpin'?null:arg)
     if(name==='pin')sim.navigate?.(arg)
     mapOpen=false;run();return
   }
   if(name==='locale'){emit();return}
   if(name==='new')run(arg)
   if(name==='resume')run()
   if(name==='pause')pause()
   if(name==='snap')photo()
   if(name==='sound'){
     try{
       audio??=soundscape(id==='airroute'?'neon':id==='veil'?'blue':'valley')
       muted=!muted;audio.enable(!muted&&active);emit()
     }catch{ /* Optional audio. */ }
   }
   if(name==='clear'){sim.erase?.(mode);run(mode)}
   if(!active)return
   if(name==='stick'){inputs.ax=arg[0];inputs.az=arg[1]}
   if(name==='down'){keys.add(arg);taps.add(arg)}
   if(name==='up')keys.delete(arg)
   if(name==='tap')taps.add(arg)
 }
 function loop(now){
   const real=clamp((now-old)*.001,0,.12);old=now
   if(active&&(document.hidden||document.querySelector('dialog[open]')))pause()
   if(active||refresh){
     const dt=active?Math.min(real,.065):0
     if(active){
       sample++;elapsed+=real
       if(elapsed>2.4){
         if(sample/elapsed<28&&factor>.75){factor=Math.max(.73,factor*.82);resize()}
         sample=elapsed=0
       }
     }
     clock+=dt;runtime.time=clock
     const held=k=>keys.has(k)||taps.has(k)
     const axis=(a,b,c,d)=>Number(held(a)||held(b))-Number(held(c)||held(d))
     inputs.x=clamp(inputs.ax+axis('KeyD','ArrowRight','KeyA','ArrowLeft'),-1,1)
     inputs.z=clamp(inputs.az+axis('KeyW','ArrowUp','KeyS','ArrowDown'),-1,1)
     if(hover)inputs.dx+=edge*dt*350
     inputs.dx*=sensitivity;inputs.dy*=sensitivity
     if(id==='veil'||id==='wildtide'){
       if(taps.has('Mouse0')&&!inputs.pick&&!sim.hud().puzzle)taps.add('KeyF')
     }
     if(id==='veil')runtime.waypoint=atlas[id].sites[progress.state(sim.position()).selected]
     sim.step(dt,clock,active)
     if(active){
       const n=progress.update(sim.position())
       if(n!=null){
         const [, ,a,b]=atlas[id].sites[n]
         ping(l('已抵达 · '+a,'Discovered · '+b))
       }
       if((hover||document.pointerLockElement===canvas)&&sim.hud().puzzle)unlock()
     }
     look.draw()
     inputs.dx=inputs.dy=0;inputs.pick=null;taps.clear();refresh=false
     if(now-last>85){last=now;emit()}
     audio?.update(sim.speed?.()||0,clock)
   }
   frame=requestAnimationFrame(loop)
 }
 function down(e){
   if(!e.repeat&&(e.code==='KeyM'||(mapOpen&&e.code==='Escape'))&&(active||mapOpen)){
     e.preventDefault();chart();return
   }
   if(!e.repeat&&active&&e.code==='KeyL'){lock();return}
   if(!active||e.ctrlKey||e.metaKey||e.altKey)return
   if(e.code==='Escape'||e.code==='KeyP'){pause();return}
   if(!/^(Key[A-Z]|Digit[1-9]|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space)$/.test(e.code))return
   e.preventDefault()
   if(!e.repeat)taps.add(e.code)
   keys.add(e.code)
 }
 function press(e){
   if(!active||pointer)return
   if(document.pointerLockElement===canvas){
     const k=e.button===2?'Mouse2':'Mouse0'
     taps.add(k);keys.add(k);return
   }
   canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId)
   pointer={x:e.clientX,y:e.clientY,id:e.pointerId,d:0}
 }
 function drag(e){
   if(active&&document.pointerLockElement===canvas){inputs.dx+=e.movementX;inputs.dy+=e.movementY;return}
   if(active&&hover&&e.pointerType==='mouse'){
     const r=canvas.getBoundingClientRect()
     if(mouse){
       inputs.dx+=e.clientX-mouse.x
       inputs.dy+=e.clientY-mouse.y
     }
     mouse={x:e.clientX,y:e.clientY}
     edge=clamp((e.clientX-r.right+40)/40,0,1)-clamp((r.left+40-e.clientX)/40,0,1)
     if(pointer)pointer.d+=Math.abs(e.movementX)+Math.abs(e.movementY)
     return
   }
   if(pointer?.id!==e.pointerId)return
   const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
   inputs.dx+=dx;inputs.dy+=dy;pointer.d+=Math.hypot(dx,dy)
   pointer.x=e.clientX;pointer.y=e.clientY
 }
 function release(e){
   keys.delete(e.button===2?'Mouse2':'Mouse0')
   if(pointer?.id!==e.pointerId)return
   if(e.type==='pointerup'&&pointer.d<(e.pointerType==='touch'?12:5)&&active){
     taps.add(e.button===2?'Mouse2':'Mouse0')
     if((id==='loam'||(id==='wildtide'||id==='veil'&&!mode)&&e.button!==2)&&!hover){
       const r=canvas.getBoundingClientRect()
       inputs.pick={touch:e.pointerType==='touch',x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height}
     }
   }
   pointer=null
 }
 const observers=new ResizeObserver(resize);observers.observe(canvas)
 const vis=new IntersectionObserver(([e])=>{if(!e.isIntersecting)pause()})
 vis.observe(canvas)
 const listeners=[[document,'pointerlockchange',emit],[canvas,'pointerleave',()=>{edge=0;mouse=null}],[window,'keydown',down],[window,'keyup',e=>keys.delete(e.code)],[window,'blur',pause],[window,'pagehide',pause],[document,'visibilitychange',pause],[canvas,'pointerdown',press],[canvas,'pointermove',drag],[canvas,'pointerup',release],[canvas,'lostpointercapture',release],[canvas,'contextmenu',e=>e.preventDefault()],[canvas,'webglcontextlost',pause]]
 listeners.forEach(([el,k,f])=>el.addEventListener(k,f))
 resize();sim.reset(0);sim.step(0,0,false);emit()
 old=performance.now();frame=requestAnimationFrame(loop)
 return {command,dispose(){
   unlock();cancelAnimationFrame(frame);observers.disconnect();vis.disconnect();audio?.close()
   listeners.forEach(([el,k,f])=>el.removeEventListener(k,f))
   if(played)sim.save?.()
   look.dispose();sim.dispose?.();dropScene(scene);fog.dispose()
   for(const m of Object.values(models))if(m.isTexture){m.dispose();m.image?.close?.()}
   renderer.dispose()
 }}
}
