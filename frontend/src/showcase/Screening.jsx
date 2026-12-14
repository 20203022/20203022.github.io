import {useEffect,useRef,useState} from 'react'
import Icon from '../portfolio/Icon'
import './screening.css'

const filmCuts={
 china:[[0,'山水','River'],[6,'长城','Wall'],[12,'江南','Lake'],[18,'梯田','Fields'],[24,'飞驰','Rail'],[30,'浦江','City'],[36,'灯火','Lights'],[42,'中国','China']],
 tone:[[0,'初见','Prelude'],[5,'纹理','Texture'],[10,'分解','Assembly'],[15,'脉冲','Pulse'],[18.75,'声波','Wave'],[23.75,'合拢','Form'],[26.25,'定格','Signature']]
}
const two=n=>String(n).padStart(2,'0')
const timecode=t=>'00:'+two(Math.floor((t+.0001)))+':'+two(Math.floor((t+.0001)*24)%24)
export function Film({zh,china}){
 const name=china?'china':'tone'
 const src=china?'/worlds/china':'/showcase/tone'
 const cuts=filmCuts[name],duration=china?48:30
 const vid=useRef(null),strip=useRef(null)
 const [chapter,select]=useState(0),[problem,warn]=useState(false),[loop,setLoop]=useState(false),[playing,play]=useState(false)
 const [speed,rate]=useState(1),[now,at]=useState(0)
 function seek(sec,run=false){
   const v=vid.current
   const target=Math.min(duration-1/24,Math.max(0,sec))
   if(!run)v.pause()
   v.currentTime=target+.00012
   select(cuts.findLastIndex(([t])=>t<=target));at(target)
   if(run)v.play().catch(e=>{if(e.name!=='AbortError')warn(true)})
 }
 function position(v){
   const sec=v.currentTime
   const end=cuts[chapter+1]?.[0]??duration
   if(loop&&playing&&sec>=end-.01){v.currentTime=cuts[chapter][0];return}
   at(sec);select(Math.max(0,cuts.findLastIndex(([t])=>t<=sec)))
 }
 useEffect(()=>{
   const row=strip.current,button=row.children[chapter]
   if(button)row.scrollLeft=button.offsetLeft-(row.clientWidth-button.offsetWidth)/2
 },[chapter])
 function step(dir){seek((Math.round(vid.current.currentTime*24)+dir)/24)}
 function shortcut(e){
   if(e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,select,button,a,video'))return
   if(!['KeyJ','KeyK','KeyL','ArrowLeft','ArrowRight','Space'].includes(e.code))return
   e.preventDefault()
   if(e.code==='KeyJ'||e.code==='KeyL'){
     const go=Math.max(0,Math.min(cuts.length-1,chapter+(e.code==='KeyJ'?-1:1)))
     seek(cuts[go][0],playing)
   }else if(e.code.startsWith('Arrow'))step(e.code==='ArrowLeft'?-1:1)
   else if(playing)vid.current.pause()
   else vid.current.play().catch(()=>warn(true))
 }
 const active=cuts[chapter]
 return <div className={'film screening '+name} tabIndex={0} onKeyDown={shortcut} role="region" aria-label={zh?'影片播放和分镜':'Playback and chapters'}>
   <div className="film-frame">
    <video onError={()=>warn(true)} onPlaying={()=>{play(true);warn(false)}} onPause={()=>play(false)}
      onTimeUpdate={e=>position(e.currentTarget)}
      onEnded={()=>{if(loop)seek(active[0],true)}} ref={vid} controls playsInline preload="metadata" poster={src+'.webp'} src={src+'.mp4'}
      aria-label={china?'山河有信':'TONE 01'}/>
   </div>
   {problem&&<p role="alert">{zh?'此浏览器未能播放。下方可下载 MP4。':'Playback failed. Download the MP4 below.'}</p>}
   <div className="transport">
     <div className="shot-title"><small>{two(chapter+1)} / {two(cuts.length)}</small><b>{active[zh?1:2]}</b></div>
     <div className="stepper">
       <button aria-label={zh?'上一帧':'Previous frame'} title="−1" onClick={()=>step(-1)}><Icon name="left" size={16}/></button>
       <output>{timecode(now)}</output>
       <button aria-label={zh?'下一帧':'Next frame'} title="+1" onClick={()=>step(1)}><Icon name="right" size={16}/></button>
     </div>
     <button className="loop-cut" aria-pressed={loop} onClick={()=>setLoop(!loop)}>↻ {zh?'循环本段':'Loop scene'}</button>
     <select aria-label={zh?'播放速度':'Playback speed'} value={speed} onChange={e=>{const v=+e.target.value;rate(v);vid.current.playbackRate=v}}>
      {[.5,.75,1,1.25,1.5,2].map(n=><option key={n} value={n}>{n}×</option>)}
     </select>
   </div>
   <div className="scrub-film">
     <input type="range" min="0" max={duration-1/24} step={1/24} value={Math.min(now,duration-1/24)} onChange={e=>seek(+e.target.value)} aria-label={zh?'影片逐帧定位':'Seek frame'}/>
     <span>{zh?'聚焦播放器后，J / L 切镜头，K 播放，方向键逐帧':'Focus player · J / L scenes · K play · arrows step'}</span>
   </div>
   <div className="reel" ref={strip}>
    {cuts.map(([time,title,en],i)=><button key={en} aria-pressed={i===chapter} onClick={()=>{
      const v=vid.current
      if(v.getBoundingClientRect().top<65)v.scrollIntoView({block:'center',behavior:'instant'})
      seek(time,true)
    }}><div><img loading="lazy" alt="" src={'/showcase/stills/'+name+'-'+i+'.webp'}/><span>{two(i+1)}</span></div>
     <b>{zh?title:en}</b><time>{timecode(time)}</time></button>)}
   </div>
   <div className="film-link"><span>1920 × 848 · 24 FPS · STEREO</span>
    <a href={src+'.mp4'} download={china?'China-Yang-Feng.mp4':'TONE-01.mp4'}>{zh?'下载影片':'Download film'} · {china?'38':'19'} MB ↓</a>
   </div>
 </div>
}

export function Pelican({zh}){
 const ref=useRef(null),slider=useRef(null),reading=useRef(null),cursor=useRef(0),rate=useRef(1)
 const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [speed,pace]=useState(1),[ready,setReady]=useState(false),[study,toggle]=useState(false)
 const phase=useRef(null),actual=useRef(1),drag=useRef(null)
 function startDrag(e){
   e.currentTarget.setPointerCapture(e.pointerId)
   drag.current={id:e.pointerId,x:e.clientX,time:cursor.current}
   pause(true)
 }
 function scrub(e){
   if(e.pointerId!==drag.current?.id)return
   const value=drag.current.time+(e.clientX-drag.current.x)*3.2/e.currentTarget.clientWidth
   show((value%1.6+1.6)%1.6)
 }
 function show(at){
   cursor.current=at
   ref.current?.contentDocument?.documentElement?.setCurrentTime?.(at)
   const n=(at/1.6)%1
   slider.current.value=n*48
   reading.current.textContent=two(Math.min(48,Math.floor(n*48+.00001)+1))+' / 48'
   phase.current?.setAttribute('transform','rotate('+(n*360)+' 538 458)')
 }
 function move(n){
   pause(true)
   const idx=Math.floor(cursor.current*30+.00001)
   show((idx+n+48)%48/30)
 }
 useEffect(()=>{
   const svg=ref.current?.contentDocument?.documentElement
   if(!ready||!svg?.pauseAnimations)return
   svg.pauseAnimations()
   let id,last=0
   function draw(now){
     if(!paused&&last){
       const dt=Math.min(.066,(now-last)/1000)
       actual.current+=(rate.current-actual.current)*(1-Math.exp(-dt*6.1))
       cursor.current+=dt*actual.current
     }
     show(cursor.current)
     last=now
     if(!paused)id=requestAnimationFrame(draw)
   }
   id=requestAnimationFrame(draw)
   return ()=>cancelAnimationFrame(id)
 },[paused,ready,study])
 return <div className="bird">
  <div className="bird-sheet" onPointerDown={startDrag} onPointerMove={scrub} onLostPointerCapture={()=>{drag.current=null}} title={zh?'左右拖动查看踏板动作':'Drag to scrub the pedal cycle'}>
   <object type="image/svg+xml" tabIndex={-1} data="/showcase/pelican.svg" ref={ref} onLoad={()=>setReady(true)} aria-label={zh?'鹈鹕骑行':'Cycling pelican'}/>
   {study&&<svg viewBox="0 0 1100 650" className="bird-study" aria-hidden="true">
     {[335,754].map(x=><g key={x}><circle cx={x} cy="458" r="119"/><path d={'M'+(x-135)+' 458h270M'+x+' 323v270'}/></g>)}
     <circle className="path-ring" cx="538" cy="458" r="40"/>
     <g ref={phase} className="study-arm"><path d="M498 458H578"/><circle cx="578" cy="458" r="7"/><circle cx="498" cy="458" r="7"/></g>
     <path d="M578 417l64-109h104"/>
     <text x="653" y="295">{zh?'踏板轨迹':'PEDAL PATH'}</text>
   </svg>}
  </div>
  <div className="bird-tools">
   <button onClick={()=>pause(!paused)} aria-label={paused?(zh?'播放动画':'Play'):(zh?'暂停动画':'Pause')}><Icon name={paused?'play':'pause'}/></button>
   <div className="stepper"><button onClick={()=>move(-1)} aria-label={zh?'上一帧':'Previous frame'}><Icon name="left" size={15}/></button><output ref={reading}>01 / 48</output><button onClick={()=>move(1)} aria-label={zh?'下一帧':'Next frame'}><Icon name="right" size={15}/></button></div>
   <input ref={slider} type="range" min="0" max="47.99" step=".01" defaultValue="0" aria-label={zh?'逐帧查看踏频':'Scrub pedal cycle'} onChange={e=>{pause(true);show(+e.target.value/30)}}/>
   <div>{[.25,.5,1,1.5].map(n=><button key={n} aria-pressed={speed===n} onClick={()=>{rate.current=n;pace(n);pause(false)}}>{n}×</button>)}</div>
   <button aria-pressed={study} onClick={()=>toggle(!study)}>{zh?'踏板轨迹':'Pedal path'}</button>
   <a href="/showcase/pelican.svg" download="Yang-Feng-Pelican.svg">SVG ↓</a>
  </div>
 </div>
}
