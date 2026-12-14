import {useEffect,useRef,useState} from 'react'
import {atlas,distanceLabel,dist,freeMode} from './atlas.js'

const palettes={
  loam:['#123955','#235476','#dfc58c','#408578','#396850','#8aa66d','#dfe7e0'],
  wildtide:['#092c48','#14667c','#ecd593','#78a866','#39836c','#42604d','#b6d9e7'],
  airroute:['#0c304e','#1a5371','#bdcbb1','#799e83','#376e71','#427282','#afc6cc']
}
async function relief(canvas,id){
 const map=atlas[id]
 const c=canvas.getContext('2d')
 const n=canvas.width
 const size=map.limit*2
 c.fillStyle='#0a1e30';c.fillRect(0,0,n,n)
 if(id==='veil'){
   const step=n/30
   for(let z=0;z<30;z++)for(let x=0;x<30;x++){
     const u=x*step,v=z*step
     c.fillStyle=(x+z)%3?'#2c485d':'#354966';c.fillRect(u+1.7,v+1.7,step-3.4,step-3.4)
     c.fillStyle='#15263d';c.fillRect(u+4,v+4,step-8,step-8)
     c.fillStyle='#68559a';c.fillRect(u+2,v+1.8,step-4,1)
   }
 }else{
   let height
   if(id==='loam'){
     const {voxelHeight}=await import('./frontier.js')
     height=(x,z)=>Math.hypot(x,z)<41?8:voxelHeight(x,z)
   }else if(id==='wildtide'){
     const {land}=await import('./wildtide.js')
     height=(x,z)=>land(x,z)
   }else{
     const [{outerHeight},{elevation}]=await Promise.all([import('./range.js'),import('./airroute.js')])
     height=(x,z)=>Math.max(outerHeight(x,z),Math.abs(x)<3900&&Math.abs(z+1700)<3800?elevation(x,z):-90)/23
   }
   const colors=palettes[id]
   const prev=new Float32Array(n)
   for(let y=0;y<n;y++){
     let last=0
     for(let x=0;x<n;x++){
       const h=height(size*(x/n-.5),size*(y/n-.5))
       const i=h< -1?0:h<=0?1:h<1.6?2:h<5?3:h<11?4:h<18?5:6
       c.fillStyle=colors[i]
       c.fillRect(x,y,1,1)
       const slope=h-last*.5-prev[x]*.5
       if(h>0&&Math.abs(slope)>.22){
         c.fillStyle=slope>0?'#f5f3de26':'#09203344'
         c.fillRect(x,y,1,1)
       }
       last=h;prev[x]=h
     }
   }
 }
 c.lineWidth=.9;c.strokeStyle='#c1faff27';c.beginPath()
 for(let j=0;j<=10;j++){
   c.moveTo(0,j*n/10);c.lineTo(n,j*n/10);c.moveTo(j*n/10,0);c.lineTo(j*n/10,n)
 }
 c.stroke()
}

export function Atlas({hud,send,id,zh}){
 const canvas=useRef(null),map=atlas[id]
 const {x,z,yaw,visited,selected}=hud.chart
 const [choice,choose]=useState(selected??hud.destination??map.sites.findIndex((_,j)=>!visited.includes(j)))
 const selectedIndex=choice<0?0:choice
 const l=(a,b)=>zh?a:b
 const target=map.sites[selectedIndex],air=id==='airroute'
 const axis=n=>50+50*n/map.limit
 const [cx,cz,cn,en]=target
 const free=hud.mode===freeMode(id)
 useEffect(()=>{relief(canvas.current,id)},[id])
 return <div className="chart-page" role="dialog" aria-modal="true" aria-label={l('世界地图','World map')}>
   <header><strong>{l('世界地图','World map')}</strong><small>{map.span[zh?0:1]}</small>
     <button onClick={()=>send('map')}>{l('返回游戏','Resume')} ×</button>
   </header>
   <div className="chart-main">
     <div className="chart-terrain">
       <canvas ref={canvas} width={360} height={360}/>
       <b className="chart-north">↑ N</b>
       <svg viewBox="0 0 100 100" aria-hidden="true"><line x1={axis(x)} y1={axis(z)} x2={axis(cx)} y2={axis(cz)}/></svg>
       {map.sites.map(([u,v,a,b],j)=><button key={a} title={l(a,b)} aria-label={l(a,b)} aria-pressed={selectedIndex===j}
         className={visited.includes(j)?'visited':''} style={{left:axis(u)+'%',top:axis(v)+'%',marginLeft:air&&j===0?'-13px':air&&j===1?'12px':id==='loam'&&j===0?'-14px':id==='loam'&&j===2?'12px':0,marginTop:id==='loam'&&j===1?'-14px':0}}
         onClick={()=>choose(j)}>{j+1}</button>)}
       <span className="chart-player" style={{left:axis(x)+'%',top:axis(z)+'%',transform:'translate(-50%,-50%) rotate('+yaw+'rad)'}}>▲</span>
     </div>
     <div className="chart-side">
       <small>{l('足迹','Visited')} {visited.length} / {map.sites.length} · X {Math.round(x)} Z {Math.round(z)}</small>
       <div className="chart-rows">{map.sites.map(([u,v,a,b],j)=>
         <button key={u+'_'+v} onClick={()=>choose(j)} aria-pressed={j===selectedIndex}>
           <i>{visited.includes(j)?'✓':j+1}</i>{l(a,b)}
         </button>)}</div>
       <div className="chart-selection"><strong>{l(cn,en)}</strong><span>{distanceLabel(id,dist(x,z,target),zh)}</span></div>
       <div className="chart-actions">
         <button onClick={()=>send('pin',selectedIndex)}>{air&&free?l('规划航线','Set course'):l('标记方向','Navigate')}</button>
         {free&&<button className="chart-go" onClick={()=>send('travel',selectedIndex)}>{air?l('从进近开始','Approach'):l('快速前往','Travel')} ↗</button>}
         {!free&&<button onClick={()=>send('unpin')}>{l('恢复任务指引','Mission guide')}</button>}
       </div>
       <p>{free?(air?l('起飞前可改目的地。进近会从所选机场南侧开始。','Route from your current position or start on final.'):l('快速前往会在地标附近落脚。靠近地标记录足迹。','Travel nearby, then approach the landmark to log it.')):l('任务中只能标记。进入自由模式可以快速前往。','Navigation only during missions. Free mode enables fast travel.')}</p>
     </div>
   </div>
 </div>
}
