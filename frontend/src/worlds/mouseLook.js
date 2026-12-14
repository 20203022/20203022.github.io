// Use the browser's capture state as the only source of truth. Menus,
// maps and signal puzzles need a visible cursor even when capture is preferred.
export function mouseLook(canvas,{allowed,changed,move,escape}){
 const doc=canvas.ownerDocument
 let preferred=true,pending=false,releasing=false,failed=false,disposed=false,owned=false
 let tracking=false,previous=null
 const locked=()=>doc.pointerLockElement===canvas
 function follow(value){
   tracking=value
   previous=null
   canvas.style.cursor=value?'none':''
 }
 function release(){
   pending=false;follow(false)
   if(locked()){
     releasing=true
     doc.exitPointerLock()
   }
 }
 function update(){
   const captured=locked(),unexpected=owned&&!captured&&!releasing
   owned=captured;pending=false;releasing=false
   if(captured){
     failed=false;follow(false)
     if(!allowed()||disposed||!preferred){release();return}
   }
   if(disposed)return
   if(unexpected)escape()
   changed()
 }
 function failure(){
   if(!pending||disposed||locked())return
   failed=true;pending=false;follow(allowed()&&preferred);changed()
 }
 function engage(force=false){
   if(disposed||pending||locked()||!preferred||!allowed())return
   if(!force&&!matchMedia('(pointer:fine)').matches)return
   if(failed&&!force){follow(true);return}
   pending=true
   try{
     if(!canvas.requestPointerLock){failure();return}
     canvas.requestPointerLock()?.catch(failure)
   }catch{failure()}
 }
 function relative(e){
   if(!allowed())return
   if(locked()){move(e.movementX||0,e.movementY||0);return}
   if(!tracking||e.target!==canvas||e.sourceCapabilities?.firesTouchEvents){previous=null;return}
   if(previous)move(e.clientX-previous.x,e.clientY-previous.y)
   previous={x:e.clientX,y:e.clientY}
 }
 doc.addEventListener('mousemove',relative)
 doc.addEventListener('pointerlockchange',update)
 doc.addEventListener('pointerlockerror',failure)
 return {locked,release,engage,get tracking(){return tracking},get failed(){return failed},
   toggle(){
     preferred=!(locked()||pending||tracking)
     if(preferred){failed=false;engage(true)}
     else {release();changed()}
   },
   dispose(){
     disposed=true;release()
     doc.removeEventListener('mousemove',relative)
     doc.removeEventListener('pointerlockchange',update)
     doc.removeEventListener('pointerlockerror',failure)
   }}
}
