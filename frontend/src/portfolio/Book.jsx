import { lazy, Suspense, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useLanguage } from '../context/useLanguage'
import {Notes} from '../showcase/FieldGuide'
import { ArticleRows, ContactBand, ProjectGrid } from './Showcase'
import { email, projects, notes, filterNotes, profile } from './content'
import Icon from './Icon'

const LiveStudy=lazy(()=>import('../showcase/LiveStudies').then(({Particles,TerrainStudy})=>({
 default:({id})=>id==='particles'?<Particles showcase/>:<TerrainStudy/>
})))
const Studio=lazy(()=>import('../showcase/Studio'))

export function Page({title, code, children, subtitle}) {
  return <div className="wrap inner"><div className="page-title"><small className="eyeline">{code}</small>
    <h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>{children}</div>
}
export function Work(){
  const {lang}=useLanguage(),zh=lang==='zh'
  return <><Page title={zh?'项目作品':'Projects'} code="WORK" subtitle={zh?'从海岛飞行到粒子动画，打开作品就能试玩、观看或动手调整。':'Fly across islands, explore animated landscapes or watch a short film.'}>
    <ProjectGrid/></Page><ContactBand/></>
}
export function Missing(){
  const {lang}=useLanguage(),zh=lang==='zh'
  return <Page title={zh?'没有找到这个页面':'Page not found'} code="404"><Link className="button primary" to="/">{zh?'返回首页':'Home'}<Icon name="arrow"/></Link></Page>
}
export function Project(){
  const {id}=useParams(),{lang}=useLanguage(),zh=lang==='zh',n=zh?0:1
  const p=projects.find(a=>a.id===id)
  if(!p)return <Missing/>
  if(p.hint)return <Suspense fallback={<div className="wrap inner">…</div>}><Studio key={id} project={p}/></Suspense>
  return <article className="wrap inner project-page study-page">
    <Link className="more" to="/projects/"><Icon name="left" size={16}/>{zh?'全部项目':'All projects'}</Link>
    <section className="project-lead"><div><small className="eyeline">{p.type[n]}</small><h1>{p.title[n]}</h1><p>{p.summary[n]}</p>
      <div className="actions">{p.href.startsWith('/')?<Link className="button primary" to={p.href}>{p.id==='particles'?(zh?'体验粒子实验室':'Open particle lab'):(zh?'访问首页':'Visit homepage')}<Icon name="arrow"/></Link>:<a className="button primary" href={p.href} target="_blank" rel="noreferrer">{zh?'打开网站':'Live site'}<Icon name="external"/></a>}<a href={p.repo} className="button secondary" target="_blank" rel="noreferrer"><Icon name="github"/> GitHub</a></div>
    </div></section>
    <Suspense fallback={<p>…</p>}><LiveStudy id={id}/></Suspense>
    <Notes project={p} n={n}/>
    <div className="project-links"><Link className="more" to={p.id==='particles'?'/blog/12/':'/blog/10/'}>{zh?'阅读项目笔记':'Read the case notes'} <Icon name="book"/></Link>
    <Link className="more" to={'/projects/'+projects[(projects.indexOf(p)+1)%projects.length].id+'/'}>{zh?'下一个项目':'Next project'}<Icon name="arrow"/></Link></div>
  </article>
}
export function Journal(){
  const {lang}=useLanguage(),zh=lang==='zh',[params,setParams]=useSearchParams()
  const q=params.get('q')||'',tag=params.get('tag')||'',favorite=params.has('saved')
  const set=(k,v)=>{const next=new URLSearchParams(params);if(v)next.set(k,v);else next.delete(k);setParams(next,{replace:true})}
  const items=filterNotes(q,tag).filter(a=>!favorite||localStorage.getItem('bookmark:'+a.id)==='1')
  return <Page title={zh?'技术随笔':'Writing'} code="JOURNAL" subtitle={zh?'写给同样喜欢动手的人。记录工具、方法和真实的开发过程。':'Notes on tools, methods and hands-on projects. Articles are written in Chinese.'}>
    <div className="filters">
      <label className="search"><Icon name="search" size={18}/><input type="search" aria-label={zh?'搜索文章':'Search articles'} placeholder={zh?'搜索标题或正文':'Search articles'} value={q} onChange={e=>set('q',e.target.value)}/></label>
      <div className="tags">{['',...new Set(notes.map(a=>a.tag))].map(t=><button key={t} aria-pressed={tag===t} onClick={()=>set('tag',t)}>{t||(zh?'全部':'All')}</button>)}
      <button onClick={()=>set('saved',favorite?'':'1')} aria-pressed={favorite}><Icon name="bookmark" size={16}/>{zh?'已收藏':'Saved'}</button></div>
    </div>
    {items.length?<ArticleRows items={items} summary/>:<div className="empty"><p>{zh?'没有匹配的文章':'No matching articles'}</p><button className="button secondary" onClick={()=>setParams({})}>{zh?'清除筛选':'Clear filters'}</button></div>}
  </Page>
}
export function About(){
  const {lang}=useLanguage(),zh=lang==='zh'
  const skills=[[zh?'界面与交互':'Interface',['React','TypeScript','Vue','Canvas']],[zh?'后端与部署':'Backend',['Java','Spring Boot','MySQL','Docker']],[zh?'日常工具':'Tools',['Git','Claude Code','Codex','Trae','OpenClaw','KimiClaw']]]
  return <><Page title={zh?'关于我':'About me'} code="ABOUT">
    <div className="bio"><div><h2>{zh?'杨风':'Yang Feng'}</h2><p>{zh?'我毕业于江西科技师范大学计算机科学与技术专业，现居浙江义乌。作为全栈开发工程师，我喜欢从用户的一个具体问题出发，把前端、接口和数据串起来。':'I studied Computer Science at Jiangxi Science and Technology Normal University and live in Yiwu, China. My work connects interfaces, services and data around a specific user need.'}</p>
    <p>{zh?'我平时也用 Claude Code 和 Codex 辅助开发，尝试把需求拆解、原型设计和代码审查里的经验写成文章。':'I use Claude Code and Codex in my daily workflow and write about the process, from scoping and prototyping to code review.'}</p>
    <Link className="more" to="/timeline/">{zh?'查看我的经历':'My timeline'}<Icon name="arrow"/></Link></div>
    <div className="skills">{skills.map(([name,tools])=><section key={name}><h3>{name}</h3><div className="chips">{tools.map(t=><span key={t}>{t}</span>)}</div></section>)}</div></div>
  </Page><ContactBand/></>
}
export function Journey(){
  const {lang,t}=useLanguage(),zh=lang==='zh'
  return <><Page title={zh?'我的经历':'Timeline'} code="EXPERIENCE"><div className="timeline detail-rows">{t('timeline.items').map((item,i)=><section key={item.title}><small>{2026-i*2}</small><h2>{item.title}</h2><p>{item.desc}</p></section>)}</div></Page><ContactBand/></>
}
export function Contact(){
  const {lang}=useLanguage(),zh=lang==='zh'
  const [copied,copy]=useState(false)
  function draft(e){
    e.preventDefault()
    const f=new FormData(e.currentTarget)
    const subject=encodeURIComponent((zh?'网站来信 · ':'Website message · ')+f.get('name'))
    const body=encodeURIComponent(f.get('body')+'\n\n'+f.get('name')+'\n'+f.get('email'))
    location.href='mailto:'+email+'?subject='+subject+'&body='+body
  }
  return <Page title={zh?'联系我':'Get in touch'} code="CONTACT">
    <div className="contact"><section><h2>{zh?'聊聊你的想法':'Tell me what you’re building'}</h2><p>{zh?'项目合作、技术交流，或者对文章有疑问，都欢迎来信。':'For a project, a technical question or a comment on a post, feel free to reach out.'}</p>
      <div className="contact-line"><Icon name="mail"/><a href={'mailto:'+email}>{email}</a><button aria-label={zh?'复制邮箱':'Copy email'} onClick={async()=>{try{await navigator.clipboard.writeText(email);copy(true);setTimeout(()=>copy(false),2000)}catch{prompt(zh?'复制邮箱':'Copy email',email)}}}><Icon name={copied?'tick':'copy'} size={17}/></button></div>
      <a className="contact-line" href={profile}><Icon name="github"/>github.com/20203022</a>
      <a className="contact-line" href="tel:+8618079528907"><Icon name="phone"/>+86 180 7952 8907</a>
      <div className="contact-line"><Icon name="pin"/>{zh?'浙江义乌 · 中国':'Yiwu, Zhejiang · China'}</div></section>
      <form onSubmit={draft}>
        <label>{zh?'你的称呼':'Name'}<input autoComplete="name" required name="name" maxLength="80"/></label>
        <label>{zh?'邮箱':'Email'}<input type="email" autoComplete="email" name="email" required maxLength="254"/></label>
        <label>{zh?'想说的话':'Message'}<textarea rows="5" name="body" required maxLength="1500"/></label>
        <p>{zh?'打开默认邮件应用后，请确认内容并点击发送。也可以复制邮箱直接联系。':'Review and send your draft in your default email app, or copy the address to write directly.'}</p>
        <button className="button primary">{zh?'打开邮件应用':'Open email app'}<Icon name="external" size={18}/></button>
      </form>
    </div>
  </Page>
}
