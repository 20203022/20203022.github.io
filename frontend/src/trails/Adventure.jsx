import {useEffect,useRef,useState} from 'react'
import {useLanguage} from '../context/useLanguage'
import {Atlas} from './Atlas.jsx'
import {atlas,distanceLabel,freeMode} from './atlas'
import {launch} from './engine.js'
import Icon from '../portfolio/Icon'
import './trails.css'

const names={KeyT:'T',KeyG:'G',KeyR:'R',KeyB:'B',KeyF:'F',KeyH:'H',KeyV:'V',KeyE:'E',KeyC:'C',KeyW:'W',KeyS:'S',Space:'␣',ShiftLeft:'⇧'}
const duration=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
function Stick({send}){
 const stick=useRef(null)
 function move(e){
   const r=e.currentTarget.getBoundingClientRect()
   let x=(e.clientX-r.left)/r.width*2-1,z=1-(e.clientY-r.top)/r.height*2
   const len=Math.max(1,Math.hypot(x,z))
   x/=len;z/=len;send('stick',[x,z]);stick.current.style.transform='translate('+30*x+'px,'+(-30*z)+'px)'
 }
 return <div className="arc-stick" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);move(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))move(e)}} onLostPointerCapture={()=>{stick.current.style.transform='';send('stick',[0,0])}}><i ref={stick}/></div>
}

function StreetMap({radar:r}){
 return <svg className="arc-radar" viewBox="-49 -49 98 98" aria-hidden="true">
   <g transform={'translate('+(-r.x*.79)+' '+(-r.z*.79)+') scale(.79)'}>
    {Array.from({length:31},(_,j)=>36*(j-15)).map(v=><path key={v} d={'M'+v+' -550v1100M-550 '+v+'h1100'} stroke="#4e6080" strokeWidth="10"/>)}
    {r.path&&<polyline points={r.path.map(p=>p.join(',')).join(' ')} stroke="#ffdb74" strokeWidth="1.8" strokeDasharray="3 1" fill="none"/>}
    {r.drones.map(([x,z],j)=><circle key={j} cx={x} cy={z} r="2.7" fill="#ff5a81"/>)}
    {r.targets.map(([x,z])=><circle key={x+':'+z} cx={x} cy={z} r="4" fill="#6effec" stroke="white" strokeWidth=".6"/>)}
   </g>
   <path transform={'rotate('+r.yaw*180/Math.PI+')'} d="M0 -6 4 4 0 2 -4 4Z" fill="#fff7be" stroke="#15203f" strokeWidth=".7"/>
 </svg>
}
function Controls({hud,send,zh,id}){
 const {puzzle:p,flight,slots,chart}=hud
 const pin=atlas[id].sites[chart.selected]
 const bearing=pin&&!(flight&&hud.mode===2)?chart.angle:hud.bearing
 return <>
   <div className="arc-task"><small>{hud.title} <time>{duration(hud.clock)}</time></small><strong>{hud.goal}</strong>
    {hud.stats?.map(([label,n,val])=><div className="arc-gauge" key={label}><span>{label}</span><i><b style={{width:Math.max(0,Math.min(100,100*val))+'%'}}/></i><span>{n}</span></div>)}
   </div>
   {!p&&bearing!=null&&<div className="arc-needle"><b style={{transform:'rotate('+bearing+'rad)'}}>↑</b>{distanceLabel(id,pin?chart.distance:hud.distance,zh)}</div>}
   {!p&&(pin||hud.mode===freeMode(id))&&<div className="chart-progress"><small>{pin?pin[zh?2:3]:(zh?'探索足迹':'Visited')+' '+chart.visited.length+'/'+atlas[id].sites.length}</small><span>X {Math.round(chart.x)} · Z {Math.round(chart.z)}</span></div>}
   {hud.radar&&!p&&<StreetMap radar={hud.radar}/>}
   {hud.reticle&&!p&&<i className="arc-aim"/>}
   {flight&&<div className="arc-flight"><b style={{transform:'translateY('+flight.pitch*121+'px) rotate('+(-flight.bank)+'rad)'}}>━━  ━━</b><i>╲＿◇＿╱</i><span>{String(flight.hdg).padStart(3,'0')}° {flight.vs} m/s</span></div>}
   {flight?.final&&<div className="landing-guide">
     <span>{zh?'对正跑道':'On final'} · {Math.round(Math.abs(flight.off))} m</span>
     <i><b style={{left:Math.max(2,Math.min(98,50+flight.off*1.42))+'%'}}/></i>
     <small>{Math.abs(flight.above)<6?(zh?'下滑道居中':'On path'):flight.above>0?(zh?'偏高':'High'):(zh?'偏低':'Low')}</small>
   </div>}
   {hud.toast?<div role="status" className={'arc-prompt '+(hud.toast.good?'':'fail')}>{hud.toast.msg}</div>:hud.prompt?id==='airroute'||id==='loam'||!hud.prompt.startsWith('F')?<div className="arc-prompt">{hud.prompt}</div>:<button className="arc-prompt prompt-act" onClick={()=>send('tap','KeyF')}>{hud.prompt}</button>:null}
   {hud.undo>0&&<button className="builder-undo" onClick={()=>send('tap','KeyZ')}>↶ {zh?'撤回':'Undo'} <kbd>Z</kbd></button>}
   {slots&&<div className="arc-slots">{slots.map(([name,num,color],j)=>
    <button key={j} aria-pressed={j===hud.chosen} aria-label={name+' '+num} title={name} onClick={()=>send('tap','Digit'+(j+1))}><i style={{background:color}}/>{num}</button>
   )}</div>}
   {p?<div className="arc-decode">
     <div><small>R E L A Y / 0{p.code.length-2}</small><strong>{p.reveal?(zh?'记住亮起的次序':'Watch the sequence'):(zh?'按顺序点击或按数字键':'Repeat with clicks or numbers')}</strong>
       <div className="arc-seq">{p.code.map((key,j)=><span key={j}>{j<p.index?'✓':p.reveal&&Math.floor((p.t-.34)/.65)===j&&p.flash!=null&&p.flash>=0?key+1:'·'}</span>)}</div>
       <div className="arc-keys">{['◆','◎','△','✧'].map((s,k)=><button key={s} aria-label={String(k+1)} disabled={p.reveal} className={p.flash===k?'lit':''} onClick={()=>send('tap','Digit'+(k+1))}>{s}<small>{k+1}</small></button>)}</div>
       <div className="arc-keys"><button onClick={()=>send('tap','KeyR')}>{zh?'重播':'Replay'}</button><button onClick={()=>send('tap','KeyF')}>{zh?'离开终端':'Disconnect'}</button></div>
     </div>
   </div>:<>
    <Stick send={send}/>
    <div className="arc-actions">{hud.controls.map(([code,label])=><button key={code}
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);send('down',code)}} onLostPointerCapture={()=>send('up',code)}
      onContextMenu={e=>e.preventDefault()} onClick={e=>{if(!e.detail)send('tap',code)}}><kbd>{names[code]}</kbd>{label}</button>)}</div>
   </>}
 </>
}

export default function Adventure({project:p,wide}){
 const {lang}=useLanguage(),zh=lang==='zh',n=+!zh,l=(a,b)=>zh?a:b
 const canvas=useRef(null),control=useRef(null),language=useRef(zh)
 const [hud,set]=useState({loading:0}),[retry,reload]=useState(0)
 useEffect(()=>{language.current=zh;control.current?.command('locale')},[zh])
 useEffect(()=>{
   const abort=new AbortController()
   launch(canvas.current,p.id,language,abort.signal,set).then(api=>{
    if(abort.signal.aborted)api.dispose()
    else control.current=api
   }).catch(err=>{
    if(!abort.signal.aborted){console.error('World initialization failed',err);set({fault:true})}
   })
   return ()=>{abort.abort();control.current?.dispose();control.current=null}
 },[p.id,retry])
 function send(action,arg){
   if(!wide&&['new','resume','clear','explore'].includes(action))canvas.current.scrollIntoView({block:'center',behavior:'instant'})
   control.current?.command(action,arg)
 }
 const ready=hud.loading==null&&!hud.fault,paused=hud.played&&!hud.result
 return <div className={'arc '+p.id} style={{'--signal':p.accent}}>
   <canvas ref={canvas} aria-label={p.title[n]} tabIndex={-1}/>
   {!ready?<div className="arc-load" style={{backgroundImage:'linear-gradient(#031325ad,#03101dec),url(/worlds/'+p.id+'.webp)',backgroundSize:'cover',backgroundPosition:'center'}}><small>{p.en}</small>
      {hud.fault?<><p>{l('资源加载失败，请检查网络与 WebGL 2 支持。','Check your connection and WebGL 2 support.')}</p><button onClick={()=>{set({loading:0});reload(k=>k+1)}}>{l('重新加载','Reload')}</button></>:<>
      <strong>{l('正在生成世界','Building world')}</strong><i><b style={{width:(.04+hud.loading*.96)*100+'%'}}/></i></>}
   </div>:<>
     {hud.mapOpen?<Atlas id={p.id} send={send} hud={hud} zh={zh}/>:hud.active?<Controls id={p.id} hud={hud} send={send} zh={zh}/>:<div className="arc-menu">
       <small>{p.en} / {hud.played?duration(hud.clock):'INTERACTIVE'}</small>
       <h2>{hud.result?.title||(paused?l('已暂停','Paused'):p.title[n])}</h2>
       <p>{hud.result?.detail||(paused?p.hint[n]:p.summary[n])}</p>
       {hud.best>0&&<small>{hud.result?.newBest?l('新纪录','New record'):l('本机最佳','Best')} · {duration(hud.best)}</small>}
       <div>
        {paused&&<button className="arc-main" onClick={()=>send('resume')}>{l('继续','Resume')} <Icon name="arrow" size={17}/></button>}
        {(p.id==='airroute'?[2,0,1]:p.id==='wildtide'?[0,1,2]:[0,1]).sort((a,b)=>hud.played?Number(b===hud.mode)-Number(a===hud.mode):0).map(k=><button key={k} className={!paused&&(hud.played?hud.mode===k:k===(p.id==='airroute'?2:0))?'arc-main':''} onClick={()=>send('new',k)}>
         {hud.played&&hud.mode===k?(p.id==='loam'?l('回到出生点','Respawn'):l('重新开始','Restart')):k===2?p.id==='wildtide'?l('潜水采珠','Pearl dive'):l('群岛远航','Island tour'):k?p.alt[n]:p.primary[n]}{!paused&&(hud.played?hud.mode===k:k===(p.id==='airroute'?2:0))&&<Icon name="arrow" size={17}/>}
        </button>)}
        {!paused&&<button onClick={()=>send('explore')}>{l('世界地图','World map')}</button>}
       </div>
       <div className="capture-hint">{l('桌面自动锁定鼠标，L 释放或重新锁定，Esc 暂停。','Desktop mouse look · L releases or locks the cursor · Esc pauses')}</div>
       <footer><button onClick={()=>send('speed')}>{l('灵敏度','Look')} ×{hud.sensitivity}</button>{hud.hdAvailable&&<button aria-pressed={hud.hd} onClick={()=>send('quality')}>{hud.hd?l('画质 · 高清','Quality · High'):l('画质 · 流畅','Quality · Lite')} ⇄</button>}<a href="/trails/credits.txt" target="_blank" rel="noreferrer">{l('场景与素材','Credits')} ↗</a>
        {hud.canErase&&hud.played&&<button onClick={()=>{if(confirm(l('清除当前模式的方块改动和背包？','Erase edits and inventory for this mode?')))send('clear')}}>{l('重置这座岛','Reset island')}</button>}
       </footer>
     </div>}
     {!hud.mapOpen&&<div className="arc-tools">
       {hud.active&&!hud.puzzle&&<button className="map-toggle" onClick={()=>send('map')} aria-label={l('世界地图','World map')}>{l('地图','Map')} M</button>}
       {hud.active&&!hud.puzzle&&<button className="cursor-lock" title={l('L 锁定或释放鼠标 · Esc 暂停','L toggles mouse capture · Esc pauses')} aria-label={hud.locked||hud.tracking?l('释放鼠标','Release mouse'):l('锁定视角','Lock view')} aria-pressed={hud.locked||hud.tracking} onClick={()=>send('lock')}>{hud.locked?l('已锁定','Locked'):hud.tracking?l('跟随','Follow'):l('锁视角','Lock')} · L</button>}
       <button onClick={()=>send('sound')} aria-label={l('音效','Sound')} aria-pressed={!hud.muted}>{hud.muted?'♪ ×':'♫'}</button>
       <button onClick={()=>send('snap')} aria-label={l('保存画面','Save frame')}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 6h5l2-3h4l2 3h5v14H3z"/><circle cx="12" cy="13" r="4"/></svg></button>
       {hud.active&&<button onClick={()=>send('pause')} aria-label={l('暂停','Pause')}><Icon name="pause"/></button>}
     </div>}
   </>}
 </div>
}
