import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import {adventures} from './src/trails/catalog.js'
const site='https://20203022.github.io'
const base=readFileSync('dist/index.html','utf8')
const notes=JSON.parse(readFileSync('src/portfolio/notes.json','utf8'))
const routes=[
  ['', '杨风 · 全栈开发工程师'],['projects','项目作品'],['timeline','我的经历'],['contact','联系我'],
  ['about','关于杨风'],['blog','技术随笔'],['lab','交互实验室'],['lab/galaxy','引力星河'],['lab/synth','光谱合成器'],
  ...adventures.map(p=>['projects/'+p.id,p.title[0],p.summary[0]]),
  ['projects/china','中国 · 山河有信'],['projects/valley','长风行 · 云岭'],['projects/neon','霓虹夜行'],['projects/blue','深蓝档案'],
  ['projects/pelican','鹈鹕骑行测试'],['projects/skymail','云际邮航 · 3D 飞行游戏'],['projects/tone','TONE 01 · 声音的形状'],
  ['lab/highway','日落公路'],['projects/particles','粒子画布'],['lab/particles','粒子实验室'],['projects/portfolio','杨风个人网站'],
  ...notes.map(([id,title])=>['blog/'+id,title,readFileSync('../articles/article'+id+'.md','utf8').split(/\r?\n/).find(s=>s.trim()&&!s.startsWith('#'))])
]
const enc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const links=[]
for(const [path,name,summary] of routes){
  const url=site+'/'+(path?path+'/':'')
  const target='dist/'+(path?path+'/':'')
  const title=enc(name+(path?' · 杨风':''))
  const desc=enc((summary||name+'。杨风的全栈开发作品、交互实验与技术随笔。').slice(0,150))
  const html=base.replace(/<title>.*?<\/title>/,'<title>'+title+'</title>')
    .replace(/<meta name="description"[^>]*>/,'<meta name="description" content="'+desc+'">')
    .replace(/<meta property="og:title"[^>]*>/,'<meta property="og:title" content="'+title+'">')
    .replace(/<meta property="og:description"[^>]*>/,'<meta property="og:description" content="'+desc+'">')
    .replace('</head>','<link rel="canonical" href="'+url+'"><meta property="og:url" content="'+url+'"></head>')
  mkdirSync(target,{recursive:true})
  writeFileSync(target+'index.html',html)
  links.push('<url><loc>'+url+'</loc></url>')
}
writeFileSync('dist/404.html',base.replace('</head>','<meta name="robots" content="noindex"></head>'))
writeFileSync('dist/.nojekyll','')
writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml\n')
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+links.join('\n')+'</urlset>')
console.log(routes.length+' public routes generated')
