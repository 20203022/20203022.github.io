import {Lightbox,Notes} from './FieldGuide'
import {media} from './collection'
import {Film,Pelican} from './Screening'
import { lazy,Suspense,useEffect,useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../portfolio/Icon'
import { useLanguage } from '../context/useLanguage'
import { projects } from '../portfolio/content'
import './studio.css'

const Adventure=lazy(()=>import('../trails/Adventure'))
const World=lazy(()=>import('../worlds/World'))
const Pilot=lazy(()=>import('./Pilot'))
export default function Studio({project}){
 const {lang}=useLanguage(),zh=lang==='zh',n=zh?0:1
 const [wide,expand]=useState(false)
 const p=project, cinema=p.id==='tone'||p.id==='china'
 const next=projects[(projects.indexOf(p)+1)%projects.length]
 useEffect(()=>{
   const esc=e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))expand(false)}
   window.addEventListener('keydown',esc)
   return ()=>window.removeEventListener('keydown',esc)
 },[])
 return <article className="wrap premiere">
  <div className="premiere-nav"><Link to="/projects/"><Icon name="left" size={15}/>{zh?'项目作品':'Projects'}</Link>
    <a href={p.repo} target="_blank" rel="noreferrer"><Icon name="github" size={17}/> {zh?'源代码':'Source'}</a></div>
  <div className="premiere-title"><div><small className="eyeline">{media[p.id][n+1]} / {media[p.id][n+3]}</small><h1>{p.title[n]}</h1></div>
   <div className="chips">{p.tags.map(t=><span key={t}>{n?({探索:'Explore',驾驶:'Driving',潜航:'Diving'}[t]||t):t}</span>)}</div></div>
  <div className={'feature-stage '+(wide?'expanded ':'')+p.id}>
    {p.adventure?<Suspense fallback={<div className="flight-load">{zh?'正在准备场景…':'Preparing scene…'}</div>}><Adventure project={p} wide={wide}/></Suspense>:p.world?<Suspense fallback={<div className="flight-load">{zh?'正在生成世界…':'Generating world…'}</div>}><World project={p} wide={wide}/></Suspense>:p.id==='skymail'?<Suspense fallback={<div className="flight-load">SKYMAIL / {zh?'正在准备航线…':'Loading…'}</div>}><Pilot/></Suspense>:cinema?<Film zh={zh} china={p.id==='china'}/>:<Pelican zh={zh}/>}
    {!cinema&&<button type="button" className="wide" onClick={()=>expand(!wide)} aria-label={wide?(zh?'退出全屏':'Exit fullscreen'):(zh?'全屏':'Fullscreen')}>
      <svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" strokeWidth="2" fill="none"><path d={wide?'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5':'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5'}/></svg>
    </button>}
  </div>
  <p className="feature-tip">{p.hint[n]}</p>
  <Lightbox id={p.id} n={n}/>
  <Notes project={p} n={n}/>
  <div className="project-links"><Link className="more" to="/projects/">{zh?'全部作品':'All projects'}</Link>
    <Link className="more" to={'/projects/'+next.id+'/'}>{zh?'下一个':'Next'} · {next.title[n]} <Icon name="arrow"/></Link></div>
 </article>
}
