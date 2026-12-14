import { lazy,Suspense,useEffect,useRef,useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../portfolio/Icon'
import { useLanguage } from '../context/useLanguage'
import { projects } from '../portfolio/content'
import './studio.css'

const Adventure=lazy(()=>import('../trails/Adventure'))
const World=lazy(()=>import('../worlds/World'))
const Pilot=lazy(()=>import('./Pilot'))
function Pelican({zh}){
 const ref=useRef(null),clock=useRef(null),speed=useRef(1),cursor=useRef(0)
 const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [pace,rate]=useState(1),[ready,setReady]=useState(false)
 useEffect(()=>{
   const el=ref.current,svg=el.contentDocument?.documentElement
   if(!svg?.pauseAnimations)return
   svg.pauseAnimations();svg.setCurrentTime(cursor.current)
   let id,last=0
   function update(now){
    if(!paused&&last)cursor.current+=Math.min(.06,(now-last)/1000)*speed.current
    svg.setCurrentTime(cursor.current)
    if(!paused)clock.current.value=(cursor.current%1.6)/1.6*100
    last=now
    if(!paused)id=requestAnimationFrame(update)
   }
   id=requestAnimationFrame(update)
   return ()=>cancelAnimationFrame(id)
 },[paused,ready])
 return <div className="bird">
   <object tabIndex={-1} type="image/svg+xml" data="/showcase/pelican.svg" ref={ref} aria-label={zh?'骑车的鹈鹕':'Pelican on a bicycle'}
     onLoad={()=>setReady(true)}/>
   <div className="bird-tools">
     <button onClick={()=>pause(!paused)} aria-label={paused?(zh?'播放动画':'Play'):(zh?'暂停动画':'Pause')}><Icon name={paused?'play':'pause'}/></button>
     <input type="range" defaultValue="0" ref={clock} min="0" max="100" step=".1" aria-label={zh?'逐帧查看踏频':'Scrub pedal cycle'} onInput={e=>{
       pause(true);cursor.current=Math.floor(cursor.current/1.6)*1.6+Number(e.target.value)*.016
       ref.current?.contentDocument?.documentElement?.setCurrentTime?.(cursor.current)
     }}/>
     <div>{[.5,1,1.5].map(n=><button key={n} aria-pressed={Math.abs(pace-n)<.001} onClick={()=>{speed.current=n;rate(n);pause(false)}}>{n}×</button>)}</div>
     <a href="/showcase/pelican.svg" download="Yang-Feng-Pelican.svg">{zh?'下载 SVG':'Get SVG'} ↓</a>
   </div>
 </div>
}
function Film({zh,china}){
 const src=china?'/worlds/china':'/showcase/tone'
 const vid=useRef(null)
 const [chapter,setChapter]=useState(0),[problem,warn]=useState(false)
 const chapters=china?[[0,'山水','River'],[6,'长城','Wall'],[12,'江南','Lake'],[18,'梯田','Fields'],[24,'飞驰','Rail'],[30,'浦江','City'],[36,'灯火','Lights'],[42,'中国','China']]:[[0,'初见','Prelude'],[5,'纹理','Texture'],[10,'分解','Assembly'],[15,'脉冲','Pulse'],[18.75,'声波','Wave'],[23.75,'合拢','Form'],[26.25,'定格','Signature']]
 return <div className="film">
  <video onError={()=>warn(true)} ref={vid} controls playsInline preload="none" poster={src+'.webp'} src={src+'.mp4'} aria-label={china?'山河有信':'TONE 01'} onTimeUpdate={e=>{
    const sec=e.target.currentTime
    setChapter(chapters.filter(([t])=>t<=sec).length-1)
  }}/>
  {problem&&<p role="alert" style={{padding:'0 24px'}}>{zh?'当前浏览器无法播放，请使用下方链接下载 MP4。':'Playback unavailable. Download the MP4 below.'}</p>}
  <div className="cuts">{chapters.map(([time,title,en],i)=><button key={title} aria-pressed={i===chapter} onClick={()=>{
    const v=vid.current
    if(v.getBoundingClientRect().top<65)v.scrollIntoView({block:'center',behavior:'instant'})
    v.currentTime=time;v.play().catch(e=>{if(e.name!=='AbortError')warn(true)})
  }}><small>00:{String(Math.floor(time)).padStart(2,'0')}</small>{zh?title:en}</button>)}</div>
  <div className="film-link"><span>{china?'1440 × 636':'1920 × 848'} / 24 FPS / STEREO</span><a href={src+'.mp4'} download={china?'China-Yang-Feng.mp4':'TONE-01.mp4'}>{zh?'下载影片':'Download film'} · {china?'22':'19'} MB ↓</a></div>
 </div>
}
export default function Studio({project}){
 const {lang}=useLanguage(),zh=lang==='zh',n=zh?0:1
 const [wide,expand]=useState(false)
 const p=project, cinema=p.id==='tone'||p.id==='china'
 const next=projects[(projects.indexOf(p)+1)%projects.length]
 useEffect(()=>{
   const esc=e=>{if(e.key==='Escape')expand(false)}
   window.addEventListener('keydown',esc)
   return ()=>window.removeEventListener('keydown',esc)
 },[])
 return <article className="wrap premiere">
  <div className="premiere-nav"><Link to="/projects/"><Icon name="left" size={15}/>{zh?'项目作品':'Projects'}</Link>
    <a href={p.repo} target="_blank" rel="noreferrer"><Icon name="github" size={17}/> {zh?'源代码':'Source'}</a></div>
  <div className="premiere-title"><div><small className="eyeline">{p.type[n]}</small><h1>{p.title[n]}</h1></div>
   <div className="chips">{p.tags.map(t=><span key={t}>{n?({探索:'Explore',驾驶:'Driving',潜航:'Diving'}[t]||t):t}</span>)}</div></div>
  <div className={'feature-stage '+(wide?'expanded ':'')+p.id}>
    {p.adventure?<Suspense fallback={<div className="flight-load">{zh?'正在准备场景…':'Preparing scene…'}</div>}><Adventure project={p} wide={wide}/></Suspense>:p.world?<Suspense fallback={<div className="flight-load">{zh?'正在生成世界…':'Generating world…'}</div>}><World project={p} wide={wide}/></Suspense>:p.id==='skymail'?<Suspense fallback={<div className="flight-load">SKYMAIL / {zh?'正在准备航线…':'Loading…'}</div>}><Pilot/></Suspense>:cinema?<Film zh={zh} china={p.id==='china'}/>:<Pelican zh={zh}/>}
    {!cinema&&<button type="button" className="wide" onClick={()=>expand(!wide)} aria-label={wide?(zh?'退出全屏':'Exit fullscreen'):(zh?'全屏':'Fullscreen')}>
      <svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" strokeWidth="2" fill="none"><path d={wide?'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5':'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5'}/></svg>
    </button>}
  </div>
  <p className="feature-tip">{p.hint[n]}</p>
  <div className="detail-rows">{p.details.map((row,i)=><section key={row[1]}><small>0{i+1}</small><h2>{row[n]}</h2><p>{row[n+2]}</p></section>)}</div>
  <div className="project-links"><Link className="more" to="/projects/">{zh?'全部作品':'All projects'}</Link>
    <Link className="more" to={'/projects/'+next.id+'/'}>{zh?'下一个':'Next'} · {next.title[n]} <Icon name="arrow"/></Link></div>
 </article>
}
