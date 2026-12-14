import { useEffect, useRef, useState } from 'react'
import { createFlight, newFlight } from './flight'
import { useLanguage } from '../context/useLanguage'
import Icon from '../portfolio/Icon'

export default function Pilot(){
 const zh=useLanguage().lang==='zh'
 const canvas=useRef(null),arrow=useRef(null),game=useRef(null)
 const [hud,set]=useState(newFlight),[best,save]=useState(()=>{try{return Number(localStorage.getItem('sky:best'))||0}catch{return 0}})
 useEffect(()=>{
   const engine=createFlight(canvas.current,set,arrow.current)
   game.current=engine
   return ()=>{engine.dispose();game.current=null}
 },[])
 const run=what=>{
  if(what==='start'||what==='resume'){
    if(!canvas.current.closest('.expanded'))canvas.current.scrollIntoView({block:'center',behavior:'instant'})
    canvas.current.focus({preventScroll:true})
  }
  game.current?.command(what)
 }
 const playing=hud.phase==='flight',done=hud.phase==='done',paused=hud.phase==='pause'
 useEffect(()=>{
   if(done)try{localStorage.setItem('sky:best',String(Math.max(best,hud.score)))}catch{ /* Storage is optional. */ }
 },[done,best,hud.score])
 const area=Math.min(2,Math.floor(hud.next/6))
 const stage=zh?['晴空海岸','金色海峡','暮光群岛'][area]:['Clear coast','Gold strait','Dusk islands'][area]
 return <div className="pilot">
   <canvas ref={canvas} tabIndex={-1} aria-label={zh?'水上飞机飞行航线':'Flight course'}/>
   <button className="pilot-photo" aria-label={zh?'保存飞行画面':'Save frame'} onClick={()=>run('photo')}>
     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M3 6h5l2-3h4l2 3h5v14H3z"/><circle cx="12" cy="13" r="4"/></svg>
   </button>
   <span ref={arrow} className="gate-distance" hidden/>
   {playing?<><div className="hud">
    <div><small>{stage} / {hud.next} · 18</small><b>{hud.score.toString().padStart(5,'0')}</b></div>
    <div className="hud-track" aria-hidden="true"><i style={{width:Math.min(100,hud.d/1387*100)+'%'}}/></div>
    <button className="flight-pause" onClick={()=>run('pause')} aria-label={zh?'暂停游戏':'Pause flight'}><Icon name="pause"/></button>
   </div>
   {hud.ttl>0&&<div className="flight-flash" key={hud.next}>{hud.notice==='miss'?(zh?'错过光环':'Missed'):hud.notice}{hud.combo>1&&<small>COMBO × {hud.combo}</small>}</div>}
   <div className="telemetry"><b>{Math.round(hud.y)} m</b> ALT  /  <b>{hud.boost?148:94}</b> km/h</div>
   <button className="thrust" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);run('boost')}} onLostPointerCapture={()=>run('coast')} onContextMenu={e=>e.preventDefault()}>{zh?'按住加速':'Boost'} ↑</button>
   </>:<div className="flight-intro"><small>SKYMAIL / 01 {hud.lite?'LITE':'3D'}</small>
    <h2>{done?(zh?'航程结束':'Flight complete'):paused?(zh?'飞行暂停':'Paused'):zh?'云际邮航':'Skymail'}</h2>
    <p>{done?(zh?'穿越 '+hud.hits+' / 18 个光环，获得 '+hud.score+' 分。':hud.hits+' of 18 rings · '+hud.score+' points'):zh?'驾驶水上飞机穿越 18 个光环。拖动屏幕或用方向键飞行，尽量从圆心穿过。':'Fly through 18 gates. Drag or use the arrow keys. Aim for the centre.'}</p>
    <button onClick={()=>{save(Math.max(best,done?hud.score:0));run(paused?'resume':'start')}}>{paused?(zh?'继续飞行':'Resume'):done?(zh?'再飞一次':'Fly again'):zh?'开始飞行':'Start flight'}<Icon name="arrow"/></button>
    {paused?<button className="restart" onClick={()=>run('start')}>{zh?'重新开始':'Restart'}</button>:<span>{zh?'本机最高分':'Personal best'} {Math.max(best,done?hud.score:0)}</span>}
    </div>}
 </div>
}
