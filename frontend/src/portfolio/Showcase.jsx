import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/useLanguage'
import { projects, notes, email, profile } from './content'
import Icon from './Icon'
import Landscape from './Landscape'
import '../showcase/cards.css'

const Grid = lazy(()=>import('./Lab').then(m=>({default:m.LabGrid})))

export function Heading({code, title, href, more}) {
  return <div className="heading"><div><small className="eyeline">{code}</small><h2>{title}</h2></div>
    {href && <Link className="more" to={href}>{more}<Icon name="arrow" size={17}/></Link>}</div>
}
export function ProjectArt({id}){
  if(['loam','veil','wildtide','airroute','china','valley','neon','blue'].includes(id))return <div className={'work-art feature-cover world-art '+id}>
    <img alt="" src={'/worlds/'+id+'.webp'} loading="lazy"/>
    <span className="feature-go"><Icon name={id==='china'?'play':'arrow'} size={17}/></span>
  </div>
  const cover={skymail:'skymail.svg',pelican:'pelican.svg',tone:'tone.webp'}[id]
  if(cover)return <div className={'work-art feature-cover '+id}>
    <img alt="" src={'/showcase/'+cover} loading="lazy"/>
    <span className="feature-go"><Icon name={id==='skymail'?'arrow':'play'} size={17}/></span>
  </div>
  return id==='particles'
    ? <div aria-hidden="true" className="work-art wave-cover">
      <svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice">
        {Array.from({length:46},(_,i)=>{
          const t=i/45
          const curve='M-20 '+(183+t*76)+' C140 '+(9+t*360)+' 188 '+(356-t*285)+' 315 '+(166-25*t)+' S500 '+(-130+490*t)+' 630 '+(128-84*t)
          return <path key={i} d={curve} fill="none" stroke={'hsl('+(165+t*53)+' 96% '+(80-t*17)+'%)'} strokeWidth={i%4?2:3} strokeDasharray="0.2 7" strokeLinecap="round"/>
        })}
      </svg>
      <small>22 MODES / PARTICLE CANVAS</small>
    </div>
    : <div className="work-art studio" aria-hidden="true"><div className="orbit-art">{Array.from({length:40},(_,i)=><i key={i} style={{'--i':i}}/>)}</div><b>YF<span>.</span></b><small>PORTFOLIO / LAB</small></div>
}
export function ProjectGrid({featured=false}){
  const {lang}=useLanguage(),n=lang==='zh'?0:1
  return <div className="works new-works">{projects.filter(p=>!featured||p.adventure||p.world||p.id==='china').map(p=><Link to={'/projects/'+p.id+'/'} key={p.id} className={'work card-'+p.id+(p.adventure?' adventure-card':'')}>
    <ProjectArt id={p.id}/><div className="work-info">{p.hint&&<small className="eyeline">{p.type[n]}</small>}<div><h3>{p.title[n]}</h3><Icon name="external"/></div>
    <p>{p.summary[n]}</p><div className="chips">{p.tags.map(t=><span key={t}>{n?({探索:'Explore',驾驶:'Driving',潜航:'Diving'}[t]||t):t}</span>)}</div></div>
  </Link>)}</div>
}
export function ArticleRows({items,summary=false}){
  const {lang}=useLanguage(),zh=lang==='zh'
  return <div className="note-rows">{items.map(a=><Link key={a.id} to={'/blog/'+a.id+'/'} className="note-row">
    <span className="note-tag">{a.tag}</span><div><h3>{a.title[zh?0:1]}</h3>{summary&&zh&&<p>{a.summary}</p>}</div>
    <small>{zh?a.minutes+' 分钟':a.minutes+' min · 中文'}</small><Icon name="external" size={19}/></Link>)}</div>
}
export function ContactBand(){
  const {lang}=useLanguage(),zh=lang==='zh'
  return <section className="wrap"><div className="hello">
    <div><small className="eyeline">GET IN TOUCH</small><h2>{zh?'有想法？一起聊聊。':'Have an idea? Let’s talk.'}</h2><a href={'mailto:'+email}>{email}</a></div>
    <Link to="/contact/" className="button primary">{zh?'联系我':'Get in touch'} <Icon name="external" size={18}/></Link>
  </div></section>
}
export default function Showcase(){
  const {lang}=useLanguage(),zh=lang==='zh'
  return <>
    <section className="hero">
      <Landscape/>
      <div className="wrap">
        <div className="intro">
          <div className="place"><Icon name="pin" size={16}/>{zh?'浙江 · 义乌':'Yiwu, Zhejiang'} <i/> UTC+8</div>
          <h1>{zh?'你好，我是':"Hi, I’m "}<em>{zh?'杨风':'Yang Feng'}</em><span>.</span></h1>
          <p className="role">{zh?'全栈开发工程师':'Full-stack developer'}<span>/</span>{zh?'Vibe Coding 爱好者':'Vibe coding enthusiast'}</p>
          <p className="blurb">{zh?'用 React 和 Spring Boot 构建 Web 应用，在这里分享我的作品和 AI 辅助开发实践。':'I build web apps with React and Spring Boot. Here you’ll find my projects and notes on coding with AI.'}</p>
          <div className="actions">
            <Link className="button primary" to="/projects/">{zh?'体验交互作品':'Try the demos'}<Icon name="arrow" size={18}/></Link>
            <a className="button secondary" href={profile} target="_blank" rel="noreferrer"><Icon name="github" size={18}/>GitHub<Icon name="external" size={14}/></a>
          </div>
        </div>
        <a className="scroll-hint" href="#work"><Icon name="down" size={16}/>{zh?'向下探索':'Scroll to explore'}</a>
      </div>
    </section>
    <section id="work" className="wrap section"><Heading title={zh?'精选项目':'Selected work'} code="01 / SELECTED WORK" more={zh?'所有项目':'All projects'} href="/projects/"/><ProjectGrid featured/></section>
    <Suspense fallback={null}><Grid/></Suspense>
    <section className="wrap section"><Heading title={zh?'技术随笔':'Writing'} code="03 / WRITING" more={zh?'所有文章':'All articles'} href="/blog/"/><ArticleRows items={notes.slice(0,3)}/></section>
    <ContactBand/>
  </>
}
