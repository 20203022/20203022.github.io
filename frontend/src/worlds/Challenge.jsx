import {games,track,rivalAt,danger,jellyAt,buoys} from './missions.js'
import './challenge.css'

function Route({hud,run:r}){
 const race=r.id==='neon'
 const transform=race?([x,z])=>[x+12,z+76]:([x,z])=>[x*1.53+76,z*1.53+109]
 const [cx,cy]=transform([hud.x,hud.z])
 const rival=race?rivalAt(r.rival):null
 const spot=(x,z,color,key,radius=4)=>{
   const [a,b]=transform([x,z])
   return <circle key={key} cx={a} cy={b} fill={color} r={radius}/>
 }
 return <svg className="route-dial" viewBox="0 0 152 152" aria-hidden="true">
   {race?<><path d={'M'+track.map(transform).map(p=>p.join(' ')).join(' L')} stroke="#8195ab" strokeWidth="5" fill="none"/>
     {spot(rival.x,rival.z,'#20eaff','rival',5)}
   </>:<>
     {buoys.map(([x,z],i)=>r.air.includes(i)?null:spot(x,z,'#7bffe5','b'+i,3))}
     {danger.map((_,i)=>{const p=jellyAt(i,r.time);return spot(p.x,p.z,'#ff4b6c','j'+i,3)})}
     {spot(0,8,'#fafafa','home',3.5)}
   </>}
   {r.path.map(({x,z},i)=>r.picked.includes(i)||(!race&&i===3&&r.step<3)?null:spot(x,z,i===r.target?'#ffe17a':'#daedf5','p'+i,i===r.target?7:3.3))}
   <path d="M0 -9 L6 7 L0 4 L-6 7 Z" transform={'translate('+Math.max(7,Math.min(145,cx))+' '+Math.max(7,Math.min(145,cy))+') rotate('+hud.yaw*180/Math.PI+')'} fill="#fff" stroke="#08243f" strokeWidth="1.5"/>
 </svg>
}

export function RunDisplay({hud,zh}){
 const r=hud.challenge,flight=r.id==='valley',race=r.id==='neon',g=games[r.id]
 const t=(a,b)=>zh?a:b
 const p=r.goal
 if(!p)return null
 const height=flight?p.y-r.alt:race?0:p.y-hud.y
 const steer=(dir)=>Math.abs(dir)<.22?'↑':Math.abs(dir)>2.53?'↶':dir>0?'→':'←'
 const altitude=Math.abs(height)<(flight?1:2.4)?t('保持高度','Hold level'):height>0?t('上升','Rise'):t('下降','Dive')
 const short=flight?steer(r.delta)+' '+altitude:race?(r.target===4?t('冲线','Finish'):r.range>30?t('前方右转','Right ahead'):t('右转','Right turn')):r.inRange?t('按住打捞 / R','Hold R to lift'):altitude
 const label=flight?t('风环','Ring')+' '+(r.step+1)+'/15':race?t('圈数','Lap')+' '+(r.step>=5?2:1)+'/2':r.step===3?t('返回母港','Return home'):t('记录舱','Cores')+' '+r.step+'/3'
 return <>
  <div className="run-panel">
   <small>{label}  ·  {r.time.toFixed(1)} s</small>
   <b>{!flight&&<span className="bearing" style={{transform:'rotate('+r.delta+'rad)'}}>↑</span>}{short} <em>{r.range} m</em></b>
   {flight?<div className="run-life">{[0,1,2].map(i=><i key={i} className={i<3-r.hits?'lit':''}>◆</i>)}<span>{t('连击','Chain')} ×{r.combo}</span></div>:
    <div className={'run-meter '+(r.meter<23?'low':'')}><span>{race?t('增压','N₂O'):'O₂'} {Math.ceil(r.meter)}%</span><i><u style={{width:r.meter+'%'}}/></i></div>}
   <span className="run-extra">{race?r.draft?t('尾流回充','Slipstream'): (r.lead>=0?t('领先 ','Ahead '):t('落后 ','Behind '))+Math.abs(Math.round(r.lead))+' m':flight?g.tip[zh?0:1]:t('深度 ','Depth ')+Math.round(8-hud.y)+' → '+(8-p.y)+' m'}</span>
  </div>
  {flight&&<div className="flight-alt" aria-hidden="true"><div style={{bottom:(p.y-r.radius)*10+'%',height:r.radius*20+'%'}}/><i style={{bottom:r.alt*10+'%'}}/></div>}
  {!flight&&<Route hud={hud} run={r}/>}
  {r.countdown>0?<div className="run-count"><b>{Math.ceil(r.countdown)}</b><span>{g.tip[zh?0:1]}</span></div>:
   r.progress>0?<div className="world-notice">{t('回收中','Recovering')} {Math.round(100*r.progress)}%</div>:
   r.flash?.until>r.time?<div className={'world-notice '+(r.flash.good?'':'bad')}>{r.flash.label[zh?0:1]}</div>:null}
  <div className="readout"><strong>{r.points.toLocaleString()} PT</strong>{race&&<span>{hud.pace} km/h</span>}</div>
 </>
}

export function ChallengePanel({id,hud,zh,send,brief,onClose,hard,choose}){
 const r=hud.challenge,g=games[id],n=zh?0:1,t=(a,b)=>zh?a:b
 const won=r?.status==='won',done=r&&r.status!=='play'
 const limit=id==='valley'?t('15 道风环','15 rings'):id==='neon'?t('两圈 · 1.02 公里','2 laps · 1.02 km'):(hard?46:74)+t(' 秒氧气','s of air')
 const reason=id==='neon'?t('对手率先冲线','Rival finished first'):id==='valley'?t('已漏过三环','Three rings missed'):t('氧气已耗尽','Out of air')
 const help=id==='valley'?t('A / D 横移，空格抬升，Shift 加速。让右侧白线留在金色区间。手机用摇杆和踏风。','A / D steer, Space rises, Shift accelerates. Keep the white line inside the gold band. On mobile use the stick and Glide.'):
   id==='neon'?t('W 加速，A / D 转向，空格漂移，Shift 增压。R 回到赛道。','W accelerates, A / D steer, Space drifts, Shift boosts. R returns to track.'):
   t('空格上浮，C 下潜。金点是目标，绿点补氧，推进更耗氧。','Space rises, C dives. Gold marks the target, green marks air. Boost uses extra air.')
 return <div className="world-menu challenge-card">
   <small>{brief?'CHALLENGE':g.name[n]}  / {limit}</small>
   <h2>{brief?g.name[n]:done?won?t('挑战成功','Complete'):reason:t('已暂停','Paused')}</h2>
   {done?<><p className="run-grade">{won?'★'.repeat(r.medal)+'☆'.repeat(3-r.medal):(id==='valley'?r.step-r.hits:r.step)+' '+g.unit[n]} {r.points} PT</p>
     <p>{r.time.toFixed(1)} s {r.record?t('个人新纪录','New best'):t('个人最佳','Best')+' '+r.records[Number(r.hard)]+' PT'}{id==='valley'?' '+t('最高连击','Top chain')+' ×'+r.top:''}</p>
     {id==='neon'&&r.lapTime&&<p className="run-help">{t('首圈','Lap 1')} {r.lapTime.toFixed(1)} s {won&&t(' 第二圈 ',' Lap 2 ')}{won&&(r.time-r.lapTime).toFixed(1)+' s'}</p>}
   </>:<><p>{g.brief[n]}</p><p className="run-help">{help}</p></>}
   {brief&&<div className="level-switch">{[false,true].map(k=><button key={String(k)} aria-pressed={hard===k} onClick={()=>choose(k)}>{k?t('高手','Expert'):t('普通','Normal')}</button>)}<span>{t('通关最佳','Best win')} {hud.records[Number(hard)]} PT</span></div>}
   <div className="course-controls">
    {!brief&&!done&&<button className="world-play" onClick={()=>send('continue')}>{t('继续挑战','Resume')}</button>}
    <button className={brief||done?'world-play':'inspect-open'} onClick={()=>send(hard?'expert':'standard')}>{brief?t('开始挑战','Start'):t('重新挑战','Retry')}</button>
    {done&&<button onClick={()=>{choose(!hard);send(hard?'standard':'expert')}}>{hard?t('普通模式','Normal'):t('高手模式','Expert')}</button>}
    {brief?<button onClick={onClose}>{t('返回','Back')}</button>:<button onClick={()=>send('free')}>{t('自由探索','Free roam')}</button>}
   </div>
 </div>
}
