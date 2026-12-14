// Distances are in metres, time is in seconds. Substep large frame deltas
// so a thin obstacle cannot be crossed between two contact checks.
const {max,min,ceil,hypot,exp,sin,cos,abs}=Math
export const limit=(v,a,b)=>min(b,max(a,v))
export function integrate(dt,step){
 if(dt<=0)return
 const count=ceil(dt*100)
 for(let n=0;n<count;n++)step(dt/count,n)
}

export function velocity(){
 return {vx:0,vy:0,vz:0,grounded:true,coyote:0,buffer:0,impact:0,travel:0,
   oxygen:100,rescue:false,swimming:false,submerged:false,sailing:false,waterDepth:0}
}

// Project the control vector into the world before accelerating. Looking
// around should not rotate momentum already carried into a jump or a swim.
export function propel(v,input,yaw,speed,traction,drag,dt){
 const a=sin(yaw),b=cos(yaw),length=hypot(input.x,input.z)
 const k=speed/max(1,length)
 const x=(a*input.z+b*input.x)*k,z=(-b*input.z+a*input.x)*k
 const blend=1-exp(-dt*(length>.04?traction:drag))
 v.vx+=(x-v.vx)*blend;v.vz+=(z-v.vz)*blend
}

// Keep tangent velocity when sliding against walls. Rebound only acts on
// the incoming component, so a resting contact doesn't add energy.
export function resolve(v,nx,nz,bounce=0){
 const dot=nx*v.vx+nz*v.vz
 if(dot>=0)return 0
 v.vx-=(1+bounce)*dot*nx;v.vz-=(1+bounce)*dot*nz
 return -dot
}
export function separate(pos,v,x,z,r,bounce=0){
 const dx=pos.x-x,dz=pos.z-z,d=hypot(dx,dz)
 if(d>=r)return 0
 const nx=d?dx/d:1,nz=d?dz/d:0
 pos.x=x+nx*r;pos.z=z+nz*r
 return resolve(v,nx,nz,bounce)
}

// Use the immersed fraction to transition between gravity and buoyancy.
// Dives trim buoyancy, so releasing the controls leaves a gentle ascent.
export function immersion(pos,v,input,dt,t,water=0){
 const below=water-pos.y
 const down=input.has('KeyC'),up=input.has('Space')||v.rescue
 const dive=down&&!up
 const fraction=limit(below/1.72,0,1)
 const lift=fraction*(dive?7.2:up?40:v.submerged?19.96:26.8)
 const accel=lift-19.6+fraction*(.68*sin(t*2.36+pos.z*.35)-v.vy*(3.08+.49*abs(v.vy)))
 v.vy=limit(v.vy+accel*dt,-28,10)
 v.oxygen=limit(v.oxygen+(v.submerged?-3.8:30)*dt,0,100)
 if(!v.oxygen)v.rescue=true
 if(v.oxygen>=44)v.rescue=false
}

export function waterState(pos,v,floor,water=0,eye=1.59){
 v.waterDepth=max(0,water-floor)
 v.swimming=!v.sailing&&water-pos.y>(v.swimming?.75:.97)&&v.waterDepth>.86
 v.submerged=v.swimming&&pos.y+eye<water
 if(!v.submerged&&v.oxygen>44)v.rescue=false
}

export function motor(pos,v,input,dt,t,options){
 const {height,valid,collide,pace,raft=false}=options
 if(!v.swimming&&!v.sailing&&input.tap('Space'))v.buffer=.16
 if(raft&&input.tap('KeyG')&&v.waterDepth>1.05&&!v.submerged){
   v.sailing=!v.sailing
   v.vy=0;pos.y=v.sailing?.23:-1.04
   v.grounded=false
 }
 integrate(dt,(h,n)=>{
   v.buffer=max(0,v.buffer-h);v.coyote=max(0,v.coyote-h)
   if(v.grounded)v.coyote=.11
   if(v.buffer&&v.coyote&&!v.swimming&&!v.sailing){
     v.vy=7.6;v.buffer=v.coyote=0;v.grounded=false
   }
   const wet=pos.y<-.22&&!v.sailing
   if(v.sailing){
     const throttle=pace>8?22:12
     propel(v,{x:input.x*.29,z:input.z},pos.yaw,throttle,1.52,.94,h)
   }else if(wet){
     propel(v,input,pos.yaw,pace>8?4.45:2.98,3.16,2.42,h)
     v.vx+=.28*sin(.51*t+pos.z*.12)*h;v.vz+=.31*cos(.33*t+pos.x*.09)*h
   }else propel(v,input,pos.yaw,pace,v.grounded?10.7:1.94,v.grounded?13:.33,h)
   const x=pos.x,z=pos.z,floor=height(x,z)
   const canMove=(u,w)=>valid(u,w)&&height(u,w)-max(floor,pos.y)<=max(.086,hypot(u-x,w-z)*.9)
   if(canMove(x+v.vx*h,z))pos.x+=v.vx*h
   else v.vx=0
   if(canMove(pos.x,z+v.vz*h))pos.z+=v.vz*h
   else v.vz=0
   collide?.(pos,v)
   const bottom=height(pos.x,pos.z)
   if(v.sailing&&bottom>-.67){
     v.sailing=false;v.vx*=.3;v.vz*=.3
   }
   if(v.sailing){
     pos.y=.265+.064*sin(t*2.1)+.026*cos(t*4)
     v.vy=0;v.oxygen=min(100,v.oxygen+25*h)
   }else{
     immersion(pos,v,input,h,t)
     pos.y+=v.vy*h
     if(v.swimming&&bottom< -1.18&&pos.y> -1.13){
       pos.y=-1.13;v.vy=Math.min(0,v.vy)
     }
     if(pos.y<=bottom||v.grounded&&v.vy<=0&&pos.y-bottom<.071){
       if(!v.grounded)v.impact=max(v.impact,max(0,-v.vy-2))
       pos.y=bottom;v.vy=max(0,v.vy);v.grounded=v.vy===0
     }else v.grounded=false
   }
   waterState(pos,v,bottom)
   if(v.swimming)v.coyote=0
   if(!n&&v.swimming)v.buffer=0
   v.travel+=hypot(pos.x-x,pos.z-z)
   v.impact*=exp(-9*h)
 })
 Object.assign(pos,{sailing:v.sailing,swimming:v.swimming,submerged:v.submerged})
 return hypot(v.vx,v.vz)
}

// Sweep towards the intended chase position instead of snapping above a
// ridge at the camera endpoint.
export function boom(cam,focus,desired,terrain,radius=.48){
 let f=1
 for(let j=1;j<=18;j++){
   const a=j/18
   const x=focus.x+(desired.x-focus.x)*a,z=focus.z+(desired.z-focus.z)*a
   if(terrain(x,z)+radius>focus.y+(desired.y-focus.y)*a){f=max(.18,(j-1)/18);break}
 }
 cam.position.lerpVectors(focus,desired,f)
 cam.position.y=max(cam.position.y,terrain(cam.position.x,cam.position.z)+radius)
}
