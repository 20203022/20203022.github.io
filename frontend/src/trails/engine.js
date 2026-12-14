import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {clamp,dropScene,flareTexture} from '../worlds/craft.js'
import {soundscape} from '../worlds/sound.js'

const loaders={loam:()=>import('./loam'),veil:()=>import('./veil'),wildtide:()=>import('./wildtide'),airroute:()=>import('./airroute')}
export const packs={
 loam:[],
 veil:['/worlds/models/blue.glb','electric-taxi-car','outdoor-vending-machine','sci-fi-cargo-crate','cyberpunk-city-block','cyberpunk-man-character','cyberpunk-woman-character','hovering-sphere-drone-robot','street-food-kiosk','sci-fi-computer-terminal','/worlds/places/cyberpunk-city-building.glb','/worlds/places/futuristic-skyscraper.glb'],
 wildtide:['cyberpunk-man-character','fallen-tree-log','blueberry-bush','limestone-boulder','fern-bush','unlit-campfire-log-pile','triceratops','brachiosaurus','velociraptor','pterodactyl-flying-reptile','palm-tree','clouds.hdr','aerial_grass_rock.jpg','rocky_terrain_02.jpg','brown_mud_leaves_01.jpg'],
 airroute:['airport-control-tower','single-engine-propeller-plane','airport-terminal-building','clouds.hdr','aerial_grass_rock.jpg','rocky_terrain_02.jpg']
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
     const img=await createImageBitmap(await res.blob(),{imageOrientation:'flipY'})
     const texture=new T.Texture(img)
     texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping
     texture.anisotropy=4;texture.needsUpdate=true
     out[name]=texture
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
 const runtime={time:0,scene,camera,renderer,models,fog,l,ping,finish,inputs}
 const sim=module.create(runtime)
 function emit(){
   report({active,mode,played,muted,result,clock,best:record(),toast:toast?.until>clock?toast:null,...sim.hud()})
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
   Object.assign(inputs,{ax:0,az:0,dx:0,dy:0,x:0,z:0})
 }
 function pause(){
   if(!active)return
   active=false;clear();audio?.enable(false);sim.save?.();emit()
 }
 function run(which){
   if(which!==undefined){
     mode=which;clock=0;result=toast=null
     clear();sim.reset(which)
   }
   played=true;active=true;canvas.focus({preventScroll:true})
   old=performance.now();audio?.enable(!muted);refresh=true;emit()
 }
 function photo(){
   renderer.render(scene,camera)
   canvas.toBlob(b=>{
     if(!b)return
     const a=document.createElement('a')
     a.download=id+'-'+Date.now()+'.webp';a.href=URL.createObjectURL(b);a.click()
     setTimeout(()=>URL.revokeObjectURL(a.href),10000)
   },'image/webp',.94)
   refresh=true
 }
 function command(name,arg){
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
     const axis=(a,b,c,d)=>Number(keys.has(a)||keys.has(b))-Number(keys.has(c)||keys.has(d))
     inputs.x=clamp(inputs.ax+axis('KeyD','ArrowRight','KeyA','ArrowLeft'),-1,1)
     inputs.z=clamp(inputs.az+axis('KeyW','ArrowUp','KeyS','ArrowDown'),-1,1)
     sim.step(dt,clock,active)
     renderer.render(scene,camera)
     inputs.dx=inputs.dy=0;taps.clear();refresh=false
     if(now-last>85){last=now;emit()}
     audio?.update(sim.speed?.()||0,clock)
   }
   frame=requestAnimationFrame(loop)
 }
 function down(e){
   if(!active||e.ctrlKey||e.metaKey||e.altKey)return
   if(e.code==='Escape'||e.code==='KeyP'){pause();return}
   if(!/^(Key[A-Z]|Digit[1-9]|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space)$/.test(e.code))return
   e.preventDefault()
   if(!e.repeat)taps.add(e.code)
   keys.add(e.code)
 }
 function press(e){
   if(!active||pointer)return
   canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId)
   pointer={x:e.clientX,y:e.clientY,id:e.pointerId,d:0}
 }
 function drag(e){
   if(pointer?.id!==e.pointerId)return
   const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
   inputs.dx+=dx;inputs.dy+=dy;pointer.d+=Math.hypot(dx,dy)
   pointer.x=e.clientX;pointer.y=e.clientY
 }
 function release(e){
   if(pointer?.id!==e.pointerId)return
   if(e.type==='pointerup'&&pointer.d<5&&active)taps.add(e.button===2?'Mouse2':'Mouse0')
   pointer=null
 }
 const observers=new ResizeObserver(resize);observers.observe(canvas)
 const vis=new IntersectionObserver(([e])=>{if(!e.isIntersecting)pause()})
 vis.observe(canvas)
 const listeners=[[window,'keydown',down],[window,'keyup',e=>keys.delete(e.code)],[window,'blur',pause],[window,'pagehide',pause],[document,'visibilitychange',pause],[canvas,'pointerdown',press],[canvas,'pointermove',drag],[canvas,'pointerup',release],[canvas,'lostpointercapture',release],[canvas,'contextmenu',e=>e.preventDefault()],[canvas,'webglcontextlost',pause]]
 listeners.forEach(([el,k,f])=>el.addEventListener(k,f))
 resize();sim.reset(0);sim.step(0,0,false);emit()
 old=performance.now();frame=requestAnimationFrame(loop)
 return {command,dispose(){
   cancelAnimationFrame(frame);observers.disconnect();vis.disconnect();audio?.close()
   listeners.forEach(([el,k,f])=>el.removeEventListener(k,f))
   if(played)sim.save?.()
   sim.dispose?.();dropScene(scene);fog.dispose()
   for(const m of Object.values(models))if(m.isTexture){m.dispose();m.image?.close?.()}
   renderer.dispose()
 }}
}
