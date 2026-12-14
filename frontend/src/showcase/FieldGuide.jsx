import {useState,useRef} from 'react'
import Icon from '../portfolio/Icon'
import {media,photo} from './collection'

export function Lightbox({id,n}){
 const ref=useRef(null)
 const [current,select]=useState(0)
 const frames=media[id].slice(5)
 const turn=by=>select(k=>(k+by+frames.length)%frames.length)
 if(!frames.length)return null
 return <section className="still-gallery" aria-label={n?'Game stills':'实景图集'}>
   <header><span className="eyeline">{n?'IN GAME':'游戏实景'}</span><small>{n?'Select a frame to enlarge':'点选画面放大'}</small></header>
   <div>{frames.map((f,i)=><button key={f[1]} onClick={()=>{select(i);ref.current.showModal()}}>
     <img src={photo(id,i)} alt="" loading="lazy"/>
     <span><small>0{i+1}</small>{f[n]} <Icon name="external" size={15}/></span>
   </button>)}</div>
   <dialog ref={ref} aria-label={n?'Game stills':'实景图集'} onClick={e=>{if(e.target===ref.current)ref.current.close()}}
    onKeyDown={e=>{if(e.key==='ArrowLeft')turn(-1);if(e.key==='ArrowRight')turn(1)}}>
    <figure>
     <img src={photo(id,current)} alt={frames[current][n]}/>
     <figcaption><span>0{current+1} / 0{frames.length}</span><strong>{frames[current][n]}</strong>
      <button onClick={()=>turn(-1)} aria-label={n?'Previous':'上一张'}><Icon name="left"/></button>
      <button onClick={()=>turn(1)} aria-label={n?'Next':'下一张'}><Icon name="right"/></button>
      <button onClick={()=>ref.current.close()} aria-label={n?'Close':'关闭'}><Icon name="close"/></button>
     </figcaption>
    </figure>
   </dialog>
 </section>
}
export function Notes({project:p,n}){
 return <div className="field-notes">{p.details.map((row,i)=><section key={row[1]}>
   <small>0{i+1}</small><div><h2>{row[n]}</h2><p>{row[n+2]}</p></div>
 </section>)}</div>
}
