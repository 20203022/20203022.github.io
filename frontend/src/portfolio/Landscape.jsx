import { useEffect, useRef, useState } from 'react'
import { useTheme } from '../context/useTheme'
import { useLanguage } from '../context/useLanguage'
import Icon from './Icon'

const moods = [
  ['远山', 'Highlands', '#ff7858', '#ffd399', [35,95,233]],
  ['潮汐', 'Tides', '#f4a650', '#ffe7b8', [0,145,159]],
  ['暮色', 'Dusk', '#f175aa', '#ffb196', [114,79,214]],
]
const { sin, cos, exp, PI } = Math
const hill = (t, c, w) => exp(-(((t-c)/w)**2))

// The landscape is redrawn in logical coordinates. Shape, depth and grain are
// computed locally, so the first frame also works offline and without WebGL.
function paint(ctx,w,h,mode,dark,time,mouse,study) {
  const small=w<760
  const ox=small||study?0:w*.23, span=w-ox
  const [, ,hot,soft,rgb]=moods[mode]
  const sx=small?.66:.682, sy=small?.33:.345
  const sky=dark?'#0c1528':'#f8faff'
  const ink=(a,i=0)=>'rgba('+rgb.map((c,n)=>Math.max(0,Math.min(255,c+(dark?45:0)-i*(n===2?21:13)))).join(',')+','+a+')'
  const X=u=>ox+span*u
  const Y=v=>v*h
  const grad=(x,y,x2,y2,stops)=>{
    const g=ctx.createLinearGradient(x,y,x2,y2)
    stops.forEach(([p,c])=>g.addColorStop(p,c))
    return g
  }
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h)
  ctx.fillStyle=grad(0,0,w,h,[[0,ink(0)],[.7,ink(.045)],[1,ink(.12)]])
  ctx.fillRect(0,0,w,h)
  const xSun=X(sx)+mouse.x*6,ySun=Y(sy)+mouse.y*5
  const r=Math.min(span*.128,h*.169)
  const glow=ctx.createRadialGradient(xSun,ySun,0,xSun,ySun,3*r)
  glow.addColorStop(0,soft+'83');glow.addColorStop(1,soft+'00')
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
  ctx.beginPath();ctx.arc(xSun,ySun,r,0,2*PI)
  ctx.fillStyle=grad(0,ySun-r,0,ySun+r,[[0,hot],[1,soft]])
  ctx.fill()
  for(let i=0;i<11;i++){
    const v=sy+.014*i
    ctx.fillStyle=dark?'#101a301a':'#ffffff36'
    ctx.fillRect(xSun-r*1.5,Y(v),r*3,1+i*.58)
  }
  // Pale folded ridges behind the foreground contours.
  for(let i=0;i<5;i++){
    ctx.beginPath()
    for(let j=0;j<=460;j++){
      const x=j/460
      const u=x+i*.065+mouse.x*(.002+i*.001)
      const y=.46+.057*i+.049*sin(14*u+i)+.025*sin(35*u)+.011*cos(68*u)+.007*sin(143*u)+.003*cos(315*u)+.002*sin(610*u)
        -.138*hill(x,.91,.16)-.053*hill(x,.48,.14)+.23*hill(x,.15,.23)
      const yy=mode===1?.5+.046*i+.04*sin(u*14+i)+.03*cos(u*22+time*.24):y
      ctx.lineTo(X(x),Y(yy))
    }
    ctx.lineTo(w,h);ctx.lineTo(ox,h);ctx.closePath()
    ctx.fillStyle=grad(0,h*(.25+.06*i),0,h*(.6+.067*i),[[0,ink(.15+.112*i,i*.4)],[1,sky]])
    ctx.fill()
  }
  // Animated ribbons, projected through a continuous surface.
  const steps=small?96:162
  for(let layer=0;layer<3;layer++){
    const levels=small?30:42
    const height=(x,t)=>{
      const n=x+.065*t+mouse.x*.014*(1+layer)
      const phase=time*.21
      return .57+.128*layer+.205*t+.09*sin(n*8.5+layer*2.1+phase*.45)+.03*cos(18*n+phase+layer)
        -.11*hill(x,.51+layer*.18,.16)+.04*sin(t*4+n*7+phase)+.045*sin(n*5+time*.19+t)
        +.07*cos(n*11.5+phase+mode*2+.65*layer)+.11*hill(x,.11,.18)
        +mouse.y*.016*sin(n*8+layer)
    }
    const ridge=new Path2D()
    for(let j=0;j<=steps;j++)ridge.lineTo(X(j/steps),Y(height(j/steps,0)))
    ridge.lineTo(w,h);ridge.lineTo(ox,h);ridge.closePath()
    ctx.fillStyle=grad(0,h*.39,0,h,[[0,ink(.58+layer*.13,layer)],[.63,ink(.12+layer*.18,layer)],[1,ink(.015,layer)]])
    ctx.fill(ridge)
    for(let i=0;i<levels;i++){
      const v=i/levels, t=v**1.24
      ctx.beginPath()
      for(let j=0;j<=steps;j++){
        const x=j/steps
        ctx.lineTo(X(x),Y(height(x,t)))
      }
      ctx.strokeStyle=i%6===0?'rgba(255,255,255,.52)':ink(.39*(1-v)+.085,layer)
      ctx.lineWidth=i%6===0?.85:.65
      ctx.stroke()
      if(i%2===0){
        ctx.fillStyle=dark?'#d4edffb0':'#ffffffc4'
        for(let j=0;j<steps;j+=3){
          const x=(j+((time*.74+i)%3))/steps
          ctx.fillRect(X(x),Y(height(x,t)),1.35,1.35)
        }
      }
    }
  }
  for(let i=0;i<160;i++){
    const u=(i*.6180339+time*.003)%1
    const v=.27+.6*((i*.39531)%1)+.021*sin(time+i)
    ctx.fillStyle= v>.54?'#ffffffc4':ink(.46)
    ctx.fillRect(X(u),Y(v),1.6,1.6)
  }
  const birds=[[.475,.297,1.15],[.434,.345,.76],[.515,.318,.63],[.82,.186,.72],[.86,.17,.43]]
  ctx.strokeStyle=dark?'#d1deff':'#1f3f75'
  for(const [x,y,s]of birds){
    const a=X(x+.012*sin(time*.26+x*12)),b=Y(y)+3*cos(time*.65+x*15),l=(small?7:11)*s
    const k=.36+.2*sin(time*1.26+x*35)
    ctx.beginPath();ctx.moveTo(a-l,b-l*k);ctx.quadraticCurveTo(a-l*.25,b-l*.25,a,b)
    ctx.quadraticCurveTo(a+l*.27,b-l*.48,a+l,b-l*k*1.52)
    ctx.lineWidth=1.1*s+.45;ctx.stroke()
  }
  if(!small&&!study){
    ctx.fillStyle=grad(w*.16,0,w*.75,0,[[0,sky],[.29,sky],[.53,sky+'db'],[.84,sky+'00']])
    ctx.fillRect(0,0,w,h)
  }
  ctx.fillStyle=grad(0,h*.81,0,h,[[0,sky+'00'],[1,sky]])
  ctx.fillRect(0,0,w,h)
}

export default function Landscape({study=false,pace=1}){
  const canvas=useRef(null)
  const {theme}=useTheme()
  const {lang}=useLanguage()
  const zh=lang==='zh'
  const [mode,setMode]=useState(0)
  const [paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const time=useRef(0)
  useEffect(()=>{
    const el=canvas.current,ctx=el.getContext('2d')
    if(!ctx)return
    let w,h,id,visible=true,last=0
    const mouse={x:0,y:0},target={x:0,y:0},inertia={x:0,y:0}
    const draw=()=>paint(ctx,w,h,mode,theme==='dark',time.current,mouse,study)
    const resize=()=>{
      const dpr=Math.min(2,window.devicePixelRatio||1)
      if(!el.clientWidth||!el.clientHeight)return
      w=el.clientWidth;h=el.clientHeight
      el.width=Math.max(1,w*dpr);el.height=Math.max(1,h*dpr)
      ctx.setTransform(dpr,0,0,dpr,0,0);draw()
    }
    const move=e=>{
      const box=el.getBoundingClientRect()
      const x=(e.clientX-box.left)/w-.5,y=(e.clientY-box.top)/h-.5
      const active=Math.abs(x)<=.5&&Math.abs(y)<=.5
      target.x=active?x:0;target.y=active?y:0
    }
    const frame=now=>{
      if(!visible||paused||document.hidden)return
      if(now-last>39){
        const dt=Math.min((now-last)/1000,.07)
        time.current+=pace*dt;last=now
        for(const axis of ['x','y']){
          inertia[axis]+=(target[axis]-mouse[axis])*dt*66
          inertia[axis]*=Math.exp(-10*dt)
          mouse[axis]+=inertia[axis]*dt
        }
        draw()
      }
      id=requestAnimationFrame(frame)
    }
    const restart=()=>{cancelAnimationFrame(id);if(!paused&&visible&&!document.hidden)id=requestAnimationFrame(frame)}
    const intersect=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart()})
    const observer=new ResizeObserver(resize)
    observer.observe(el);intersect.observe(el);resize()
    window.addEventListener('pointermove',move)
    document.addEventListener('visibilitychange',restart)
    return ()=>{cancelAnimationFrame(id);observer.disconnect();intersect.disconnect();window.removeEventListener('pointermove',move);document.removeEventListener('visibilitychange',restart)}
  },[mode,paused,theme,study,pace])
  return <><canvas className="scenery" aria-hidden="true" ref={canvas}/>
    <div className="scene-switch">
      <button onClick={()=>setPaused(!paused)} aria-label={paused?(zh?'播放动画':'Play motion'):(zh?'暂停动画':'Pause motion')}><Icon name={paused?'play':'pause'}/></button>
      <span className="scene-title" aria-live="polite">0{mode+1} {moods[mode][zh?0:1]}</span>
      <button onClick={()=>setMode((mode+2)%3)} aria-label={zh?'上一个场景':'Previous scene'}><Icon name="left"/></button>
      <button onClick={()=>setMode((mode+1)%3)} aria-label={zh?'下一个场景':'Next scene'}><Icon name="right"/></button>
    </div></>
}
