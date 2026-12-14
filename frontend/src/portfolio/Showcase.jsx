import {media,photo,groupByType} from '../showcase/collection'
import {useSearchParams} from 'react-router-dom'
import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/useLanguage'
import { projects, notes, email, profile } from './content'
import Icon from './Icon'
import Landscape from './Landscape'
import '../showcase/cards.css'
import '../showcase/project.css'

const Grid = lazy(()=>import('./Lab').then(m=>({default:m.LabGrid})))

export function Heading({code, title, href, more}) {
  return <div className="heading"><div><small className="eyeline">{code}</small><h2>{title}</h2></div>
    {href && <Link className="more" to={href}>{more}<Icon name="arrow" size={17}/></Link>}</div>
}
export function ProjectArt({id,alternate=false}){
  const isFilm=media[id][0]==='film'
  const cover={particles:'/showcase/particles.webp',portfolio:'/showcase/portfolio.webp',pelican:'/showcase/pelican.svg',tone:'/showcase/tone.webp'}[id]??photo(id,0)
  return <div className={'work-art feature-cover '+id}>
    <img alt="" src={cover} loading="lazy"/>
    {alternate&&media[id].length>5&&<img className="work-angle" src={photo(id,1)} alt=""/>}
    <span className="feature-go"><Icon name={isFilm?'play':'arrow'} size={17}/></span>
  </div>
}
const filters=[['all','全部','All'],['game','游戏','Games'],['film','短片','Films'],['motion','交互作品','Interactive']]
function Cover({p,n}){
  const [over,hover]=useState(false)
  const m=media[p.id]
  return <Link to={'/projects/'+p.id+'/'} className={'work work-'+m[0]+' card-'+p.id}
     onPointerEnter={e=>{if(e.pointerType==='mouse')hover(true)}} onPointerLeave={()=>hover(false)}
     onFocus={()=>hover(true)} onBlur={()=>hover(false)}>
    <ProjectArt id={p.id} alternate={over}/>
    <div className="work-info">
     <div className="work-legend"><span>{m[n+1]}</span><small>{m[n+3]}</small></div>
     <div className="work-name"><h3>{p.title[n]}</h3><Icon name={m[0]==='film'?'play':'arrow'} size={19}/></div>
     <p>{p.summary[n]}</p>
    </div>
  </Link>
}
export function ProjectGrid({featured=false}){
  const {lang}=useLanguage(),n=lang==='zh'?0:1
  const [params,setParams]=useSearchParams()
  const type=filters.some(([k])=>k===params.get('type'))&&!featured?params.get('type'):'all'
  const items=featured?projects.filter(p=>p.adventure||p.world||p.id==='china'):projects
  const visible=groupByType(items,type)
  return <>
    {!featured&&<div className="project-tabs" role="group" aria-label={n?'Project type':'作品类型'}>
      {filters.map(([k,cn,en])=><button key={k} aria-pressed={k===type} onClick={()=>{
       const query=new URLSearchParams(params)
       if(k==='all')query.delete('type')
       else query.set('type',k)
       setParams(query,{replace:true,preventScrollReset:true})
      }}>{n?en:cn}<small>{groupByType(items,k).length}</small></button>)}
    </div>}
    <div className={'works new-works collection collection-'+type+(featured?' selected-works':'')}>{visible.map(p=><Cover p={p} n={n} key={p.id}/>)}</div>
  </>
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
