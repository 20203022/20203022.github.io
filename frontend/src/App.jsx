import {lazy, Suspense, useEffect, useRef, useState} from 'react'
import {BrowserRouter, Routes, Route, NavLink, Link, useLocation} from 'react-router-dom'
import {HelmetProvider} from 'react-helmet-async'
import { ThemeProvider } from './context/ThemeContext'
import { useTheme } from './context/useTheme'
import { LanguageProvider } from './context/LanguageContext'
import { useLanguage } from './context/useLanguage'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'
import Showcase from './portfolio/Showcase'
import {Work, Project, About, Contact, Journal, Journey, Missing} from './portfolio/Book'
import {notes,projects,filterNotes,profile,apiEnabled} from './portfolio/content'
import Icon from './portfolio/Icon'
import './portfolio/style.css'

const Reader=lazy(()=>import('./portfolio/Reader'))
const Lab=lazy(()=>import('./portfolio/Lab'))
const ApiProjects=import.meta.env.VITE_ENABLE_API==='true'?lazy(()=>import('./pages/Projects')):null
const ApiProject=import.meta.env.VITE_ENABLE_API==='true'?lazy(()=>import('./pages/ProjectDetail')):null
const ApiBlog=import.meta.env.VITE_ENABLE_API==='true'?lazy(()=>import('./pages/Blog')):null
const ApiPost=import.meta.env.VITE_ENABLE_API==='true'?lazy(()=>import('./pages/BlogDetail')):null
const Login=import.meta.env.VITE_ENABLE_API==='true'?lazy(()=>import('./pages/Login')):null
const Admin=import.meta.env.VITE_ENABLE_API==='true'?lazy(()=>import('./pages/Admin')):null
const Profile=import.meta.env.VITE_ENABLE_API==='true'?lazy(()=>import('./pages/Profile')):null
const pages=[
 ['','首页','Home'],['projects','项目','Projects'],['lab','实验室','Lab'],['blog','博客','Blog'],
 ['about','关于','About'],['timeline','经历','Timeline'],['contact','联系','Contact']
]
const pathTo=key=>key?'/'+key+'/':'/'
function Logo(){
  return <Link className="brand" aria-label="Yang Feng" to="/"><svg viewBox="0 0 43 34" width="42" height="34" aria-hidden="true"><path fill="currentColor" d="M0 4h8l6 9L23 4h9L17 20l-3 10H7l3-11zM27 12h15l-2 6H25zm-4 10h12l-2 6H21z"/></svg><strong>Yang Feng<span>.</span></strong></Link>
}

function Tools(){
  const {theme,toggleTheme}=useTheme(),{lang,toggleLang}=useLanguage()
  const zh=lang==='zh'
  return <><button className="lang" onClick={toggleLang} aria-label={zh?'Switch to English':'切换中文'}>{zh?'EN':'中'}</button>
    <button onClick={toggleTheme} aria-label={zh?'切换外观':'Toggle theme'}><Icon name={theme==='dark'?'sun':'moon'} size={19}/></button></>
}
function Header(){
  const {lang}=useLanguage(),zh=lang==='zh',n=zh?0:1
  const {user,logout}=useAuth()
  const [open,show]=useState(false),[query,set]=useState('')
  const dialog=useRef(null)
  function find(){
    set('');show(false);dialog.current.showModal();dialog.current.querySelector('input').focus()
  }
  useEffect(()=>{
    const onKey=e=>{
      if(e.key==='Escape')show(false)
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
        e.preventDefault();find()
      }
    }
    document.addEventListener('keydown',onKey)
    return ()=>document.removeEventListener('keydown',onKey)
  },[])
  const hits=[
    ...pages.map(([key,c,e])=>[pathTo(key),zh?c:e,c+' '+e]),
    ...projects.map(p=>['/projects/'+p.id+'/',p.title[n],p.title.join(' ')]),
    ['/lab/galaxy/',zh?'引力星河':'Gravity well','星系 引力星河 galaxy gravity well'],
    ['/lab/synth/',zh?'光谱合成器':'Spectral synth','光谱合成器 音乐 synth'],
    ['/lab/highway/',zh?'日落公路':'Sunset drive','日落公路 highway sunset drive']
  ].filter(a=>a[2].toLowerCase().includes(query.toLowerCase().trim()))
  if(!apiEnabled)hits.push(...filterNotes(query).map(p=>['/blog/'+p.id+'/',p.title[n]]))
  return <header className="topbar"><div className="wrap bar">
    <Logo/>
    <nav id="main-nav" className={open?'open':''} onClick={()=>show(false)}>{pages.map(([key,c,e])=><NavLink key={key} end={!key} to={pathTo(key)}>{zh?c:e}</NavLink>)}
      {apiEnabled&&(user?<><Link to="/profile/">{user.username}</Link>{user.role==='ADMIN'&&<Link to="/admin/">Admin</Link>}<button onClick={logout}>{zh?'退出':'Log out'}</button></>:<Link to="/login/">{zh?'登录':'Login'}</Link>)}
    </nav>
    <div className="tools"><button aria-label={zh?'全站搜索':'Search'} onClick={find} title="Ctrl K"><Icon name="search" size={19}/></button><Tools/>
      <button className="menu" aria-controls="main-nav" aria-label={zh?'菜单':'Menu'} aria-expanded={open} onClick={()=>show(!open)}><Icon name={open?'close':'menu'}/></button>
    </div>
  </div>
  {open&&<button className="scrim" aria-label={zh?'关闭菜单':'Close menu'} onClick={()=>show(false)}/>}
  <dialog aria-label={zh?'全站搜索':'Search'} className="finder"  ref={dialog} onClick={e=>{if(e.target===dialog.current||e.target.closest('a'))dialog.current.close()}}>
    <label><Icon name="search"/><input type="search" aria-label={zh?'搜索文章、项目和实验':'Search articles, projects and experiments'} placeholder={zh?'搜索文章、项目和实验…':'Search articles, projects, experiments…'} value={query} onChange={e=>set(e.target.value)} onKeyDown={e=>{if(!e.nativeEvent.isComposing&&e.key==='Enter')dialog.current.querySelector('a')?.click()}}/>
    <button onClick={()=>dialog.current.close()} aria-label={zh?'关闭':'Close'}><Icon name="close"/></button></label>
    <div>{hits.map(([url,title])=><Link to={url} key={url}><span>{title}</span><Icon name="arrow" size={16}/></Link>)}{!hits.length&&<p>{zh?'没有找到匹配的内容。':'No matches.'}</p>}</div>
  </dialog></header>
}
function Site(){
  const {pathname}=useLocation(),{lang}=useLanguage(),zh=lang==='zh'
  const [top,setTop]=useState(false)
  const [,key,id]=pathname.split('/')
  useEffect(()=>{
    const title=(key==='projects'?projects:key==='blog'?notes:[]).find(p=>p.id===id)?.title[zh?0:1]||pages.find(p=>p[0]===key)?.[zh?1:2]
    document.title=(key&&title?title+' · ':'')+(zh?'杨风 · 全栈开发工程师':'Yang Feng · Full-stack developer')
  },[key,id,zh])
  useEffect(()=>{
    if(!window.location.hash)window.scrollTo(0,0)
    const update=()=>setTop(window.scrollY>600)
    window.addEventListener('scroll',update,{passive:true});update()
    return ()=>window.removeEventListener('scroll',update)
  },[pathname])
  return <>
    <a className="skip" href="#content">{zh?'跳至内容':'Skip to content'}</a>
    <Header key={'nav:'+pathname}/>
    <main id="content" key={'view:'+pathname}><Suspense fallback={<div className="wrap inner">{zh?'正在加载…':'Loading…'}</div>}>
      <Routes>
        <Route path="/" element={<Showcase/>}/>
        <Route path="/about" element={<About/>}/>
        <Route path="/timeline" element={<Journey/>}/>
        <Route path="/projects" element={apiEnabled?<ApiProjects/>:<Work/>}/>
        <Route path="/projects/:id" element={apiEnabled&&/^\d+$/.test(id)?<ApiProject/>:<Project/>}/>
        <Route path="/blog" element={apiEnabled?<ApiBlog/>:<Journal/>}/>
        <Route path="/blog/:id" element={apiEnabled?<ApiPost/>:<Reader/>}/>
        <Route path="/lab/:id?" element={<Lab/>}/>
        <Route path="/contact" element={<Contact/>}/>
        {apiEnabled&&<><Route path="/login" element={<Login/>}/><Route path="/profile" element={<Profile/>}/><Route path="/admin" element={<Admin/>}/></>}
        <Route path="*" element={<Missing/>}/>
      </Routes>
    </Suspense></main>
    <footer className="wrap footer"><Logo/><span>© {new Date().getFullYear()} Yang Feng</span>
      <a href={profile} target="_blank" rel="noreferrer">GitHub <Icon name="external" size={15}/></a><Link to="/contact/">{zh?'联系我':'Contact'}</Link>
    </footer>
    {top&&<button className="back-top" aria-label={zh?'返回顶部':'Back to top'} onClick={()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}><Icon name="up"/></button>}
  </>
}
export default function App(){
  return <HelmetProvider><ThemeProvider><LanguageProvider><AuthProvider><BrowserRouter><Site/></BrowserRouter></AuthProvider></LanguageProvider></ThemeProvider></HelmetProvider>
}
