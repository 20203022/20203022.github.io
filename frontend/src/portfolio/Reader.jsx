import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { notes } from './content'
import { Missing } from './Book'
import { useLanguage } from '../context/useLanguage'
import Icon from './Icon'

function Code({children}){
  const [done,set]=useState(false)
  const copy=async e=>{
    const text=e.currentTarget.parentNode.querySelector('code').textContent
    try{await navigator.clipboard.writeText(text);set(true);setTimeout(()=>set(false),1700)}
    catch{prompt('复制代码',text)}
  }
  return <div className="snippet"><button onClick={copy} aria-label="复制代码"><Icon name={done?'tick':'copy'} size={16}/></button><pre>{children}</pre></div>
}
const slug=text=>'s-'+String(text).replace(/[^\p{L}\p{N}]+/gu,'-')
const md={
  h2:({children})=><h2 id={slug(children)}>{children}</h2>,
  pre:Code,
  a:({href,children})=>href?.startsWith('/')?<Link to={href}>{children}<Icon name="arrow" size={16}/></Link>:<a href={href} target="_blank" rel="noreferrer">{children}</a>
}
const more={2:'6',3:'5',4:'10',5:'3',6:'2',7:'9',8:'7',9:'8',10:'4',11:'10'}
function Article({post}){
  const {lang}=useLanguage(),zh=lang==='zh'
  const [saved,save]=useState(()=>localStorage.getItem('bookmark:'+post.id)==='1')
  const [copied,copy]=useState(false)
  const next=notes.find(a=>a.id===more[post.id])||notes[0]
  const chapters=Array.from(post.content.matchAll(/^## (.+)$/gm),m=>m[1].trim())
  useEffect(()=>{
    const el=document.querySelector('.reader-progress')
    function progress(){el.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')'}
    progress();window.addEventListener('scroll',progress,{passive:true})
    return ()=>window.removeEventListener('scroll',progress)
  },[])
  const share=async()=>{
    try{await navigator.clipboard.writeText(location.href);copy(true);setTimeout(()=>copy(false),1800)}
    catch{prompt(zh?'文章链接':'Article URL',location.href)}
  }
  return <div className="wrap inner reader"><div className="reader-progress"/>
    <Link className="more" to="/blog/"><Icon name="left" size={16}/>{zh?'全部文章':'All articles'}</Link>
    <h1>{post.title[zh?0:1]}</h1>
    <div className="reading-meta"><span>{post.tag} / {post.minutes}{zh?' 分钟阅读':' min · 中文'}</span>
      <button aria-pressed={saved} onClick={()=>{localStorage.setItem('bookmark:'+post.id,saved?'0':'1');save(!saved)}}><Icon name="bookmark" size={17}/>{saved?(zh?'已收藏':'Saved'):(zh?'收藏':'Save')}</button>
      <button onClick={share}><Icon name={copied?'tick':'copy'} size={16}/>{copied?(zh?'已复制':'Copied'):(zh?'复制链接':'Share')}</button>
    </div>
    <div className="reading-grid"><article lang="zh-CN"><ReactMarkdown remarkPlugins={[remarkGfm]} components={md}>{post.content}</ReactMarkdown>
      <Link className="next-note" to={'/blog/'+next.id+'/'}><small>{zh?'延伸阅读':'READ NEXT'}</small><h3>{next.title[zh?0:1]} <Icon name="arrow"/></h3></Link>
    </article><aside><b>{zh?'文章目录':'Contents'}</b>{chapters.map(c=><a key={c} href={'#'+slug(c)}>{c}</a>)}</aside></div>
  </div>
}
export default function Reader(){
  const {id}=useParams(),post=notes.find(a=>a.id===id)
  return post?<Article post={post} key={id}/>:<Missing/>
}
