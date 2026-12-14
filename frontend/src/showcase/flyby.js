import {line,ring,ell,standard,block,rod,light,join} from '../worlds/models/tools.js'
import {group,TAU,batch} from '../worlds/craft.js'
import {trailPair} from '../trails/elements.js'

export function seaplaneTrim(plane){
 const g=group(plane)
 const paint=standard('#ff8e25',.28,.32),dark=standard('#132741',.24,.34),alloy=standard('#adbec4',.64,.25)
 const amber=light('#ffc959')
 for(const d of [-1,1]){
   const x=d*.87
   line(g,dark,[[x,-.87,-1.48],[x,-.718,-1.02],[x,-.704,.46],[x,-.82,1.38]],.024)
   for(const z of [-.681,.57]){
     rod(g,alloy,[d*.57,-.085,z],[d*.8,-.75,z],.025)
     rod(g,alloy,[d*.57,-.085,z],[d*.81,-.75,-z],.018)
     block(g,dark,x,-.71,z,.267,.053,.21,.024)
   }
   line(g,dark,[[d*.45,.421,-.76],[d*.351,.733,-.65],[d*.218,.923,-.51],[0,.953,-.48]],.025)
   line(g,paint,[[0,.927,-.48],[d*.29,.832,-.22],[d*.414,.49,.04],[d*.537,.186,.32]],.027)
   line(g,alloy,[[d*.35,.441,.099],[d*1.06,.124,-.126],[d*2.26,.071,-.316]],.031)
   for(let j=0;j<6;j++){
     const span=1.25+j*.37,y=-.008+.062*span
     line(g,dark,[[d*span,y,-.91],[d*span,y+.011,.064]],.006)
     for(const z of [-.89,-.33,.026])ell(g,alloy,d*span,y+.008,z,.019,.012,.019,8)
   }
   block(g,dark,d*1.763,.054,.131,1.6,.019,.023,.005).rotation.z=d*.062
   ell(g,light(d>0?'#9afac0':'#ff334d'),d*4.3,.198,-.378,.097,.067,.126,14)
   line(g,alloy,[[d*.046,.96,1.92],[d*.169,.51,1.471],[d*.316,.23,.84]],.012)
   for(let j=0;j<5;j++){
     const z=-1.07+j*.097
     block(g,dark,d*.543,.094,z,.023,.152,.046,.009).rotation.z=-d*.17
   }
 }
 for(const z of [-1.924,-1.87])ring(g,dark,0,0,z,.346,.024)
 ring(g,alloy,0,0,-1.916,.351,.018)
 for(let j=0;j<14;j++){
   const a=j*TAU/14
   ell(g,alloy,.34*Math.sin(a),.34*Math.cos(a),-1.94,.014,.015,.012,8)
 }
 ell(g,amber,0,.923,1.98,.048,.059,.062)
 join(g)
}

// The arcade course moves its scenery past the aircraft; sample both ribbons
// in course coordinates to keep their past turns visible in the chase camera.
export function slipstream(world){
 const draw=trailPair(world,{length:29,width:.076,color:0xfff4cb})
 return s=>draw(s.x,s.y+.18,-s.d,0,4.235,-.342,s.t,s.boost?.83:.28,-s.vx*.167)
}
export function meridianLights(scene,plane){
 const base=group(plane)
 const star=light('#b2ffed'),port=light('#ff3f25'),caseMat=standard('#192f49',.42,.31)
 for(const d of [-1,1]){
   ell(base,caseMat,d*.936,.56,.146,.021,.011,.052,12)
   ell(base,d<0?star:port,d*.94,.573,.151,.016,.01,.03,14)
 }
 const trail=trailPair(scene,{length:36,width:.093,color:'#e5f5ff'})
 return (s,t)=>{
   const visible=s.air&&!s.cockpit
   const amount=visible?Math.min(.46,Math.max(0,s.velocity-43)*.009+Math.abs(s.roll)*.33):0
   trail(s.x,s.y+3.42,s.z,s.heading,5.55,-.58,t,amount,-5.55*Math.sin(s.roll))
 }
}

export function harbor(world){
 const {add,finish}=batch(world)
 const sails=[]
 for(let j=0;j<24;j++){
   const d=j%2?1:-1,x=d*(27+6*Math.sin(j*4)),z=-j*67-32
   const yaw=Math.cos(j)*.64
   add('stone','#154d66',x,.39,z,1.83,.78,4.51,yaw)
   add('stone','#fff7ca',x,.68,z,1.72,.62,4.36,yaw)
   add('column','#6d5352',x,4.07,z,.081,7.36,.081)
   add('cone',j%3?'#ec5637':'#ffb838',x+.72,4.47,z,1.57,5.8,.17,.18,.31)
   add('cone','#fff2d4',x-.65,3.74,z,1.35,4.6,.178,.18,-.32)
   if(j%3===1)continue
   const a=-d*(32+j%3),b=z-25
   add('column','#a17c54',a,.65,b,5.42,1.27,5.42)
   add('column','#63b287',a,1.4,b,5.02,.37,5.02)
   add('column','#fbf2d1',a,5.11,b,2.15,7.79,2.15)
   add('cone','#a54325',a,10.1,b,2.75,3.53,2.75)
   for(let k=0;k<6;k++){
     const u=k*TAU/6
     add('box','#204052',a+1.92*Math.sin(u),6.5,b+1.92*Math.cos(u),.53,1.18,.24,u)
   }
   const rotor=group(world,a-d*2.48,8,b)
   const white=standard('#fff1cd'),wood=standard('#883429')
   for(let k=0;k<4;k++){
     const u=k*TAU/4
     block(rotor,wood,Math.sin(u)*2.63,Math.cos(u)*2.63,0,.115,5.25,.147).rotation.z=-u
     block(rotor,white,Math.sin(u)*3.29+.52*Math.cos(u),Math.cos(u)*3.29-.52*Math.sin(u),0,1.02,3.62,.105).rotation.z=-u
   }
   ell(rotor,wood,0,0,.21,.42,.42,.25)
   join(rotor);rotor.rotation.y=-d*.86;sails.push(rotor)
 }
 finish()
 return t=>sails.forEach((o,j)=>o.rotation.z=.71*t+j)
}
