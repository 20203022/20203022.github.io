// Keep a real save link available until the player closes the image. No
// scripted download or timer is needed, and the user can inspect the frame.
export function capture(canvas,id,back){
 if(document.querySelector('dialog[open]')){back?.();return}
 const zh=!document.documentElement.lang.startsWith('en')
 const dialog=document.createElement('dialog')
 const figure=document.createElement('figure'),footer=document.createElement('figcaption')
 const image=new Image(),save=document.createElement('a'),close=document.createElement('button')
 const note=document.createElement('span')
 dialog.className='shot-dialog'
 dialog.setAttribute('aria-label',zh?'画面预览':'Snapshot')
 image.alt=canvas.getAttribute('aria-label')||id
 close.textContent=zh?'返回':'Back'
 close.onclick=()=>dialog.close()
 note.textContent=zh?'正在生成画面…':'Rendering frame…'
 save.textContent=zh?'下载画面 ↓':'Download ↓'
 save.hidden=true
 footer.append(note,save,close);figure.append(image,footer);dialog.append(figure)
 document.body.append(dialog)
 let href=null
 dialog.addEventListener('close',()=>{
   dialog.remove()
   if(href)URL.revokeObjectURL(href)
   if(canvas.isConnected&&!document.hidden)back?.()
 },{once:true})
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
 dialog.showModal()
 const size=canvas.width+' × '+canvas.height
 canvas.toBlob(blob=>{
   if(!dialog.open)return
   if(!blob){note.textContent=zh?'画面生成失败，请返回后重试。':'Unable to capture. Return and retry.';return}
   const ext=blob.type==='image/webp'?'webp':'png'
   href=URL.createObjectURL(blob)
   image.src=href
   note.textContent=size+'  ·  '+ext.toUpperCase()
   save.download=id+'-'+Date.now()+'.'+ext
   save.href=href
   save.hidden=false
 },'image/webp',.95)
}
