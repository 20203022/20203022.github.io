import {useEffect,useRef,useState} from 'react'
import {useLanguage} from '../context/useLanguage'
import {journeys} from './atlas'
import {loadAssets} from './models/assets'
import {ChallengePanel,RunDisplay} from './Challenge'
import {games} from './missions'
import {startWorld} from './play'
import Icon from '../portfolio/Icon'
import './world.css'

function Trigger({task,title,send}){return <button onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);send(task,true)}} onLostPointerCapture={()=>send(task,false)} onContextMenu={e=>e.preventDefault()}>{title}</button>}
function Stick({send}){
 const thumb=useRef(null)
 function position(e){
  const r=e.currentTarget.getBoundingClientRect()
  let x=(e.clientX-r.left)/r.width*2-1,z=1-(e.clientY-r.top)/r.height*2
  const n=Math.max(1,Math.hypot(x,z));x/=n;z/=n
  thumb.current.style.transform='translate('+x*32+'px,'+-z*32+'px)'
  send('stick',[x,z])
 }
 return <div className="world-stick" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);position(e)}}
  onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))position(e)}}
  onLostPointerCapture={()=>{thumb.current.style.transform='';send('stick',[0,0])}}><i ref={thumb}/></div>
}
function MapView({atlas,hud,send,full,zh}){
 const coord=n=>50+n*49/atlas.range+'%'
 return <div className={'world-map'+(full?' big':'')}>
  {atlas.stops.map(([x,z,cn,en],i)=><button key={i} aria-label={zh?cn:en} disabled={hud.found.includes(i)} onClick={()=>send('select',i)}
   className={i===hud.selected?'selected':''} style={{left:coord(x),top:coord(z)}}>
   {hud.found.includes(i)?'✓':i+1}</button>)}
  <div className="map-ship" style={{left:coord(hud.x),top:coord(hud.z),transform:'translate(-50%,-50%) rotate('+hud.yaw+'rad)'}}>▲</div>
 </div>
}
export default function World({project,wide}){
 const canvas=useRef(null),engine=useRef(null),[hud,report]=useState(null),[error,fail]=useState(false)
 const {lang}=useLanguage(),zh=lang==='zh',n=zh?0:1
 const {id}=project,atlas=journeys[id]
 const skip=useRef(null)
 const [brief,showBrief]=useState(false),[hard,choose]=useState(false)
 const [map,open]=useState(false),[started,start]=useState(false)
 useEffect(()=>{
  let game,disposed=false
  const request=new AbortController()
  skip.current=()=>request.abort()
  const timeout=setTimeout(()=>request.abort(),22000)
  async function mount(){
   let assets
   try{assets=await loadAssets(id,request.signal)}catch(e){
    if(!request.signal.aborted)console.warn('Switching to lightweight model',e)
   }finally{clearTimeout(timeout)}
   if(disposed)return
   try{
    game=startWorld(canvas.current,id,report,assets)
    engine.current=game
   }catch(e){
    console.warn('3D initialization failed',e)
    fail(true)
   }
  }
  mount()
  return ()=>{disposed=true;request.abort();clearTimeout(timeout);game?.dispose();engine.current=null}

 },[id])
 function send(task,value){
  if(['standard','expert','free'].includes(task))showBrief(false)
  if(task==='inspect'&&!wide)canvas.current.scrollIntoView({block:'center',behavior:'instant'})
  if(task==='select'&&map){engine.current?.command('select',value);task='continue';value=undefined}
  if(['home','continue','reset','race','free','standard','expert'].includes(task)){
    if(!wide)canvas.current.scrollIntoView({behavior:'instant',block:'center'})
    start(true);open(false)
  }
  engine.current?.command(task,value)
 }
 function toggleMap(){if(!map)send('pause');open(!map)}

 const text=(cn,en)=>zh?cn:en
 return <div className={'world '+id}>
   <canvas tabIndex={-1} aria-label={project.title[n]} ref={canvas}/>
   {error?<div className="world-menu"><h2>WebGL 2</h2><p>{text('当前浏览器没有可用的三维渲染环境，请在启用了硬件加速的浏览器打开。','Open this world in a browser that supports WebGL 2 with hardware acceleration.')}</p></div>:!hud?<div className="world-loading model-loading" style={{backgroundImage:'linear-gradient(#06101c88,#06101ce6),url(/worlds/'+id+'.webp)'}}>
     <small>{project.en}</small>
     <strong role="status">{text('正在加载高清模型','Loading detailed model')}</strong>
     <button onClick={()=>skip.current?.()}>{text('使用轻量模型','Use lightweight model')}</button>
    </div>:<>
    {hud.inspecting&&<>
     <div className="model-top"><small>YF / {hud.detailed?'MODEL STUDY':'LITE'}</small><h3>{project.title[n]}</h3><span>{text('拖动旋转 · 滚轮或双指缩放','Drag to orbit · Scroll or pinch to zoom')}</span></div>
     <div className="model-tools">
      <button onClick={()=>send('rotate')} aria-label={text('旋转 90 度','Rotate 90 degrees')}>↻</button>
      <button onClick={()=>send('out')} aria-label={text('缩小','Zoom out')}>−</button>
      <button onClick={()=>send('in')} aria-label={text('放大','Zoom in')}>＋</button>
      <button onClick={()=>send('raise')} aria-label={text('上移','Pan up')}>↑</button>
      <button onClick={()=>send('lowerView')} aria-label={text('下移','Pan down')}>↓</button>
      <button onClick={()=>send('resetView')}>{text('复位','Reset')}</button>
      <button className="inspect-back" onClick={()=>send('exitView')}>{text('返回','Back')}</button>
     </div>
    </>}
    {!hud.running&&!hud.inspecting&&!map&&(brief||hud.challenge)&&<ChallengePanel id={id} hud={hud} zh={zh} send={send} brief={brief} onClose={()=>showBrief(false)} hard={hard} choose={choose}/>}
    {!hud.running&&!hud.inspecting&&!map&&!brief&&!hud.challenge&&<div className="world-menu">
      {hud.best>0&&<small>{text('最佳用时','Best time')} · {hud.best.toFixed(1)} s</small>}
      <small>{hud.completed?'06 / 06 · COMPLETE':project.en}</small>
      <h2>{hud.completed?text('探索完成','Journey complete'):started?text('已暂停','Paused'):project.title[n]}</h2>
      <p>{hud.trial&&hud.completed?text('本次 '+hud.raceTime.toFixed(1)+' 秒 · 最佳 '+hud.best.toFixed(1)+' 秒',hud.raceTime.toFixed(1)+' s · Best '+hud.best.toFixed(1)+' s'):hud.completed?text('六处坐标已全部记录。继续自由探索，或重置进度再来一次。','All six sites are logged. Keep exploring or reset your journey.'):project.summary[n]}</p>
      <div>{!hud.trial&&<button className="challenge-open" onClick={()=>{if(!wide)canvas.current.scrollIntoView({block:'center',behavior:'instant'});showBrief(true)}}>{games[id].name[n]}<Icon name="arrow" size={18}/></button>}
       <button className={hud.trial?'world-play':'inspect-open'} onClick={()=>send(hud.trial&&hud.completed?'free':'continue')}>{started||hud.found.length?text('继续探索','Resume'):text('自由探索','Free roam')}</button>
       <button className="inspect-open" onClick={()=>send('inspect')}>{text('模型鉴赏','Inspect model')}</button>
       <button onClick={toggleMap}>{text('地图','Map')} · {hud.found.length}/6</button>
       {id==='neon'&&<button onClick={()=>send('race')}>{text(hud.trial?'重新计时':'计时挑战',hud.trial?'Restart trial':'Time trial')}</button>}
       {hud.trial?<button onClick={()=>send('free')}>{text('自由驾驶','Free drive')}</button>:started&&<button onClick={()=>send('home')}>{text('返回起点','Respawn')}</button>}
      </div>
      {hud.hdAvailable&&<button className="world-quality" aria-pressed={hud.quality} onClick={()=>send('quality')}>{text('画质','Quality')} · {hud.quality?text('高清','High'):text('流畅','Lite')} ⇄</button>}
      <a className="model-credit" href="/worlds/models/credits.txt" target="_blank" rel="noreferrer">{hud.detailed?text('模型与场景来源','Models & lighting credits'):text('轻量模式','Lightweight mode')} ↗</a>
      {!hud.trial&&!!hud.found.length&&<button className="world-reset" onClick={()=>{if(confirm(text('清除本地图的探索记录？','Reset progress for this world?')))send('reset')}}>{text('重置进度','Reset progress')}</button>}
    </div>}
    {map&&<div className="world-chart"><div className="world-panel">
      <div><h3>{text('探索地图','World map')}</h3><button onClick={toggleMap} aria-label={text('关闭地图','Close map')}><Icon name="close"/></button></div>
      <MapView full atlas={atlas} hud={hud} send={send} zh={zh}/>
      <div className="map-sites">{atlas.stops.map((p,i)=><button key={i} aria-pressed={hud.selected===i} disabled={hud.found.includes(i)} onClick={()=>send('select',i)}>{hud.found.includes(i)?'✓':i+1} · {p[n+2]}</button>)}</div>
    </div></div>}
    {hud.running&&<>
     {hud.challenge?<RunDisplay hud={hud} zh={zh}/>:<div className="world-mission"><small>{project.en}  / {hud.found.length} · 6</small>
      <b>{hud.goal?<><span className="needle" style={{transform:'rotate('+hud.direction+'rad)'}}>↑</span> {hud.goal[n+2]} {hud.range} m</>:text('自由探索','Free exploration')}</b>
      <span>{hud.progress>0?text('扫描中 ','Scanning ')+Math.floor(hud.progress*100)+'%':atlas.goal[n]}</span>
     </div>}
     <div className="world-buttons">{!hud.challenge&&<button aria-label={text('地图','Map')} onClick={toggleMap}><Icon name="book"/></button>}
     <button onClick={()=>send('pause')} aria-label={text('暂停','Pause')}><Icon name="pause"/></button></div>
     {hud.challenge&&id==='neon'&&<button className="run-recover" onClick={()=>send('retryGate')}>{text('回赛道 · R','Recover · R')}</button>}
     {!hud.challenge&&<>
     {hud.notice&&<div className="world-notice">{text('已记录','Logged')} · {atlas.stops[hud.index][n+2]}</div>}
     <div className="world-radar"><MapView atlas={atlas} hud={hud} send={send} zh={zh}/></div>
     <div className="readout">{hud.trial&&<span>{hud.raceTime.toFixed(1)} s</span>}{id==='blue'?text('深度 ','Depth ')+Math.round(8-hud.y)+' m':hud.pace+' km/h'}{id==='blue'&&hud.goal?<span>{text('目标 ','Target ')}{8-hud.goal[4]} m</span>:null}</div>
     </>}
     <Stick send={send}/><div className="world-buttons mobile-actions">{<Trigger send={send} task="boost" title={atlas.boost[n]}/>}{<Trigger send={send} task="action" title={atlas.verb[n]}/>}{id==='blue'&&hud.challenge&&<Trigger send={send} task="recover" title={games.blue.skill[n]}/>}{id==='blue'&&<Trigger send={send} task="lower" title={text('下潜','Dive')}/>}</div>
    </>}
    {hud.running&&!(hud.challenge&&id==='valley')&&<button type="button" className="world-lock" aria-pressed={hud.locked||hud.tracking} onClick={()=>send('lock')}>{hud.locked?text('已锁定','Locked'):hud.tracking?text('跟随','Follow'):text('锁视角','Lock view')} · L</button>}
    {hud.running&&<button type="button" className="audio-switch" aria-pressed={hud.sounding} onClick={()=>send('sound')}>{text('音效','Audio')} · {hud.sounding?'ON':'OFF'}</button>}
    {!map&&<button type="button" className="photo-btn" onClick={()=>send('photo')} title={text('保存游戏画面','Save frame')} aria-label={text('保存游戏画面','Save frame')}>
     <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.75" fill="none"><path d="M3 6h5l2-3h4l2 3h5v14H3z"/><circle cx="12" cy="13" r="4"/></svg></button>}
   </>}
 </div>
}
