import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useLanguage } from '../context/useLanguage'
import ParticleNetwork from '../components/ParticleNetwork'
import { engines } from './engines'
import Icon from './Icon'
import { Heading } from './Showcase'
const pieces=[
 {id:'galaxy',name:['引力星河','Gravity well'],tag:'01 / ORBIT',tip:['移动指针或拖动改变视角，轻点释放一圈星尘。','Move or drag to tilt. Tap to send a pulse through the stars.'],article:7},
 {id:'synth',name:['光谱合成器','Spectral synth'],tag:'02 / AUDIO',tip:['轻点琴键，或按 A S D F G H J K 演奏。首次按键才会发声。','Play with A S D F G H J K or tap the keys. Audio starts on your first note.'],article:8},
 {id:'highway',name:['日落公路','Sunset drive'],tag:'03 / MOTION',tip:['拖动或按左右方向键转向，按住空格加速。','Drag or use the arrow keys to steer. Hold Space to accelerate.'],article:9},
]
function Cover({piece}){
  const ref=useRef(null)
  useEffect(()=>{engines[piece.id](ref.current.getContext('2d'),800,520,1.8,{x:0,y:0,impact:0})},[piece])
  return <canvas width="800" height="520" aria-hidden="true" ref={ref}/>
}
export function LabGrid({heading=true}){
  const {lang}=useLanguage(),zh=lang==='zh'
  return <section className={'wrap '+(heading?'section':'')}>
    {heading&&<Heading title={zh?'交互实验':'Experiments'} code="02 / PLAYGROUND" more={zh?'进入实验室':'Open lab'} href="/lab/"/>}
    <div className="lab-grid">{pieces.map(p=><Link className="piece" key={p.id} to={'/lab/'+p.id+'/'}>
      <Cover piece={p}/><span className="piece-open"><Icon name="play" size={17}/></span>
      <div><small>{p.tag}</small><h3>{p.name[zh?0:1]}</h3></div></Link>)}</div>
  </section>
}

function Stage({piece}){
  const {lang}=useLanguage(),zh=lang==='zh'
  const ref=useRef(null),audio=useRef(null),position=useRef({x:0,y:0,tx:0,ty:0,t:1.8,impact:0,boost:false})
  const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [note,setNote]=useState(-1)
  const [silent,mute]=useState(false)
  const [error,showError]=useState(false)
  const keys='asdfghjk'
  const drive=piece.id==='highway',synth=piece.id==='synth'
  useEffect(()=>{
    const c=ref.current,ctx=c.getContext('2d'),s=position.current
    let last=0,id
    const render=()=>engines[piece.id](ctx,c.width,c.height,s.t,s)
    const size=()=>{
      if(!c.clientWidth||!c.clientHeight)return
      const d=Math.min(1.6,devicePixelRatio,1600/c.clientWidth)
      c.width=Math.round(c.clientWidth*d);c.height=Math.round(c.clientHeight*d);render()
    }
    const loop=now=>{
      if(document.hidden)return
      const dt=Math.min(.06,(now-last)/1000)
      if(dt>=.029){
        s.t+=dt*(s.boost?3:1)
        s.x+=(s.tx-s.x)*.125;s.y+=(s.ty-s.y)*.125
        if(s.impact>0)s.impact=s.impact>2?0:s.impact+dt
        last=now;render()
      }
      id=requestAnimationFrame(loop)
    }
    function restart(){cancelAnimationFrame(id);s.boost=false;if(!paused&&!document.hidden)id=requestAnimationFrame(loop)}
    const resizer=new ResizeObserver(size)
    resizer.observe(c);size();restart()
    document.addEventListener('visibilitychange',restart)
    return ()=>{resizer.disconnect();cancelAnimationFrame(id);document.removeEventListener('visibilitychange',restart)}
  },[paused,piece])
  useEffect(()=>()=>{audio.current?.close();audio.current=null},[])
  useEffect(()=>{
    const s=position.current
    function hit(i){
      s.note=i;s.impact=.001;setNote(i)
      if(!silent){
        try{
          const ac=audio.current??=new AudioContext()
          if(ac.state==='suspended')ac.resume().catch(()=>showError(true))
          const hz=261.626*2**([0,2,4,5,7,9,11,12][i]/12)
          const start=ac.currentTime
          for(const harmonic of [1,2,3]){
            const osc=ac.createOscillator(),gain=ac.createGain()
            osc.frequency.value=hz*harmonic
            gain.gain.setValueAtTime(.0001,start)
            gain.gain.exponentialRampToValueAtTime(.095/(harmonic*harmonic),start+.016)
            gain.gain.exponentialRampToValueAtTime(.0001,start+1.3/harmonic)
            osc.connect(gain).connect(ac.destination);osc.start(start);osc.stop(start+1.32)
          }
        }catch{showError(true)}
      }
    }
    function press(e){
      if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||document.querySelector('dialog[open]'))return
      if(drive){
        if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();s.boost=true}
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
          e.preventDefault();s.tx=Math.min(1,Math.max(-1,s.tx+(e.key==='ArrowLeft'?-1:1)*.28))
        }
      }
      const i=keys.indexOf(e.key.toLowerCase())
      if(synth&&i!==-1)hit(i)
    }
    const release=()=>{s.boost=false}
    const tap=e=>{if(e.target.closest('[data-tone]'))hit(Number(e.target.closest('[data-tone]').dataset.tone))}
    window.addEventListener('keydown',press);window.addEventListener('keyup',release)
    window.addEventListener('blur',release);window.addEventListener('click',tap)
    return ()=>{window.removeEventListener('keydown',press);window.removeEventListener('keyup',release);window.removeEventListener('blur',release);window.removeEventListener('click',tap)}
  },[synth,drive,silent])
  const move=e=>{
    const r=ref.current.getBoundingClientRect()
    position.current.tx=Math.max(-1,Math.min(1,2*(e.clientX-r.left)/r.width-1))
    position.current.ty=Math.max(-1,Math.min(1,2*(e.clientY-r.top)/r.height-1))
  }
  return <><div className="stage">
    <canvas ref={ref} aria-label={piece.name[zh?0:1]} onPointerMove={move} onPointerDown={e=>{move(e);position.current.impact=.001;e.currentTarget.setPointerCapture(e.pointerId)}}/>
    <div className="stage-controls">
      <button onClick={()=>pause(!paused)}><Icon name={paused?'play':'pause'} size={16}/>{paused?(zh?'播放':'Play'):(zh?'暂停':'Pause')}</button>
      {synth&&<button onClick={()=>mute(!silent)}>{silent?(zh?'开启声音':'Sound on'):(zh?'静音':'Mute')}</button>}
      {drive&&<button onPointerDown={()=>position.current.boost=true} onPointerUp={()=>position.current.boost=false} onPointerCancel={()=>position.current.boost=false} onPointerLeave={()=>position.current.boost=false}>{zh?'按住加速':'Hold to boost'}</button>}
      <button onClick={()=>{const stage=ref.current.parentElement;if(stage.classList.contains('expanded'))stage.classList.remove('expanded');else if(document.fullscreenElement)document.exitFullscreen();else if(stage.requestFullscreen)stage.requestFullscreen().catch(()=>stage.classList.toggle('expanded'));else stage.classList.toggle('expanded')}}>{zh?'切换全屏':'Fullscreen'}</button>
    </div>
    {synth&&<div className="keys">{[...'CDEFGABC'].map((k,i)=><button key={i} data-tone={i} aria-pressed={note===i} className={note===i?'played':''}>{k}<small>{keys[i].toUpperCase()}</small></button>)}</div>}
  </div><div className="legend"><p>{error?(zh?'浏览器不支持音频播放。':'Audio unavailable.'):piece.tip[zh?0:1]}</p><Link className="more" to={'/blog/'+piece.article+'/'}>{zh?'阅读实现笔记':'Read the notes'} <Icon name="arrow" size={16}/></Link></div></>
}

function Particles(){
  const {lang}=useLanguage(),zh=lang==='zh'
  const [mode,change]=useState(0),[paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  return <div className="particle-stage"><ParticleNetwork mode={mode} paused={paused}/>
    <div className="stage-controls"><button aria-label={zh?'上一种':'Previous'} onClick={()=>change((mode+21)%22)}><Icon name="left"/></button>
    <span>{mode+1} / 22</span>
    <button aria-label={zh?'下一种':'Next'} onClick={()=>change((mode+1)%22)}><Icon name="right"/></button>
    <button onClick={()=>pause(!paused)}>{paused?(zh?'播放':'Play'):(zh?'暂停':'Pause')}</button></div>
  </div>
}

export default function Lab(){
  const {lang}=useLanguage(),zh=lang==='zh',{id}=useParams()
  const piece=pieces.find(p=>p.id===id)
  if(id==='particles')return <div className="wrap lab-page">
    <div className="lab-heading"><h1>{zh?'粒子画布':'Particle canvas'}</h1>
      <Link className="more" to="/lab/">{zh?'全部实验':'All experiments'}<Icon name="arrow"/></Link>
    </div>
    <Particles/>
    <div className="legend"><p>{zh?'移动指针或触摸画布，使用左右按钮切换 22 种模式。':'Move your pointer or touch the canvas. Use the arrows to explore all 22 modes.'}</p>
      <Link className="more" to="/blog/12/">{zh?'阅读实现笔记':'Read the notes'} <Icon name="arrow" size={16}/></Link>
    </div>
  </div>
  return <div className="lab-page">
    <div className="wrap"><small className="eyeline">{piece?piece.tag:'PLAYGROUND'}</small>
      <div className="lab-heading"><h1>{piece?piece.name[zh?0:1]:zh?'交互实验室':'Playground'}</h1>
      {piece&&<Link to="/lab/" className="more">{zh?'全部实验':'All experiments'}<Icon name="arrow"/></Link>}</div>
      {piece&&<Stage piece={piece} key={piece.id}/>}
    </div>
    <LabGrid heading={!!piece}/>
    {!piece&&<div className="wrap section"><Heading title={zh?'粒子画布':'Particle canvas'} code="22 MODES"/><Particles/></div>}
  </div>
}
