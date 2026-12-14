import {useState,useRef} from 'react'
import ParticleNetwork from '../components/ParticleNetwork'
import {useLanguage} from '../context/useLanguage'
import Landscape from '../portfolio/Landscape'
import Icon from '../portfolio/Icon'
import './studies.css'

const labels=[
 ['星群连线','Starfield'],['文字聚合','Typography'],['流场','Flow field'],['飘落','Drift'],
 ['六臂星系','Galaxy'],['气泡','Bubbles'],['波形','Waves'],['旋涡','Vortex'],
 ['集群','Flocking'],['漫游','Drifters'],['连结','Links'],['万花筒','Kaleidoscope'],
 ['轨道','Orbits'],['脉冲','Pulse'],['绽放','Burst'],['磁场','Magnetism'],
 ['引力井','Gravity wells'],['弹性网','Elastic web'],['反应扩散','Diffusion'],['双螺旋','Double helix'],
 ['光栅','Laser grid'],['逐字成形','Typewriter']
]
function printCanvas(frame,name){
 const canvas=frame.current?.querySelector('canvas')
 canvas?.toBlob(blob=>{
    if(!blob)return
    const a=document.createElement('a')
    a.download='Yang-Feng-'+name+'.png';a.href=URL.createObjectURL(blob)
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6000)
 })
}
function fullscreen(box){
 if(document.fullscreenElement){document.exitFullscreen();return}
 if(box.classList.contains('study-wide')){box.classList.remove('study-wide');return}
 if(box.requestFullscreen)box.requestFullscreen().catch(()=>box.classList.add('study-wide'))
 else box.classList.add('study-wide')
}
export function Particles({showcase=false}){
 const {lang}=useLanguage(),zh=lang==='zh'
 const [mode,change]=useState(showcase?19:0)
 const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [density,setDensity]=useState(1)
 const box=useRef(null)
 const advance=by=>change(v=>(v+by+labels.length)%labels.length)
 const t=(a,b)=>zh?a:b
 return <div ref={box} className="particle-stage study-live" tabIndex={0}
   aria-label={t('粒子互动区','Interactive canvas')} onKeyDown={e=>{
     if(e.key==='Escape')box.current.classList.remove('study-wide')
     if(e.target.tagName==='SELECT')return
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();advance(e.key==='ArrowRight'?1:-1)}
     if(e.code==='Space'&&e.currentTarget===e.target){e.preventDefault();pause(v=>!v)}
   }}>
   <ParticleNetwork mode={mode} paused={paused} density={density}/>
   <div className="study-index"><small>{String(mode+1).padStart(2,'0')} / 22</small><strong>{labels[mode][zh?0:1]}</strong></div>
   <div className="study-extras">
     <button onClick={()=>printCanvas(box,'Particles-'+(mode+1))}>PNG ↓</button>
     <button onClick={()=>fullscreen(box)}>{t('全屏','Fullscreen')}</button>
   </div>
   <div className="study-controls">
    <button aria-label={t('上一种','Previous')} onClick={()=>advance(-1)}><Icon name="left"/></button>
    <select aria-label={t('运动模式','Motion mode')} value={mode} onChange={e=>change(Number(e.target.value))}>
      {labels.map(([cn,en],j)=><option value={j} key={en}>{String(j+1).padStart(2,'0')} · {t(cn,en)}</option>)}
    </select>
    <button aria-label={t('下一种','Next')} onClick={()=>advance(1)}><Icon name="right"/></button>
    <button aria-label={paused?t('播放','Play'):t('暂停','Pause')} onClick={()=>pause(!paused)}><Icon name={paused?'play':'pause'}/></button>
    <select aria-label={t('粒子密度','Density')} value={density} onChange={e=>setDensity(Number(e.target.value))}>
     <option value={.65}>{t('疏','Low')}</option><option value={1}>{t('标准','Mid')}</option><option value={1.35}>{t('密','High')}</option>
    </select>
   </div>
 </div>
}

export function TerrainStudy(){
 const ref=useRef(null)
 const [slow,setSlow]=useState(false)
 const zh=useLanguage().lang==='zh'
 return <div ref={ref} className="terrain-study study-live" onKeyDown={e=>{if(e.key==='Escape')ref.current.classList.remove('study-wide')}}>
   <Landscape study pace={slow?.35:1}/>
   <div className="study-extras">
     <button onClick={()=>setSlow(!slow)} aria-pressed={slow}>{slow?'0.35×':'1×'}</button>
     <button onClick={()=>printCanvas(ref,'Landscape')}>PNG ↓</button>
     <button onClick={()=>fullscreen(ref.current)}>{zh?'全屏':'Fullscreen'}</button>
   </div>
 </div>
}
