import * as T from 'three'
import {detail} from './materials.js'
import {batch,group,cos,sin,random} from '../worlds/craft.js'
import {mesh,standard,ell,block,line,texture,light,join} from '../worlds/models/tools.js'
import {place} from './nature.js'

// Convert the explorer's standing bind pose to a seated rest pose in model space.
export function saddle(scene,model){
 const g=group(scene)
 const leather=standard('#4f2b1b',.16,.47),gold=standard('#e9ab58',.64,.33)
 // Drape the pad over the measured back profile. The two rims and the
 // girth share its curvature, so the saddle follows body roll on inclines.
 const yAt=(x,z)=>.15-.61*Math.abs(x)**1.73-.145*Math.max(0,-z+.18)**2
 const pad=new T.PlaneGeometry(2.46,2.12,22,18)
 const pos=pad.attributes.position
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getY(i)
   pos.setXYZ(i,x,yAt(x,z),z)
 }
 pad.computeVertexNormals()
 mesh(g,pad,standard('#893b25',.03,.81,{side:T.DoubleSide}))
 const seam=standard('#ce9752',.31,.61)
 ell(g,leather,0,.147,0,.583,.146,.748)
 for(const d of [-1,1]){
   const rim=Array.from({length:16},(_,j)=>d*(-1+2*j/15))
   line(g,seam,rim.map(x=>[x*1.23,yAt(x*1.23,d*1.06),d*1.06]),.032)
   line(g,seam,rim.map(z=>[d*1.23,yAt(1.23,z*1.06),z*1.06]),.032)
   line(g,leather,[[d*.25,.218,-.31],[d*.89,-.251,-.31],[d*1.281,-.85,-.31],[d*1.36,-1.79,-.31]],.077)
   line(g,gold,[[d*.25,.532,.334],[d*.51,.298,1.04],[d*.47,.138,1.99]],.021)
   ell(g,gold,1.339*d,-1.064,-.309,.04,.1,.117)
   line(g,leather,[[d*.29,.19,.18],[d*.83,-.346,.171],[d*1.16,-.487,.231]],.037)
   line(g,gold,[[d*1.16,-.406,.231],[d*1.21,-.532,.139],[d*1.19,-.536,.428],[d*1.16,-.406,.231]],.026)
 }
 join(g)
 const rider=place(g,model,0,-.783,0,2.05,'y',0)
 g.userData.rider=rider
 rider.traverse(o=>{
   if(!o.isMesh)return
   // Bake the seated pose into this copy so the shadow uses the same silhouette.
   const geo=o.geometry=o.geometry.clone(),p=geo.attributes.position
   const smooth=T.MathUtils.smoothstep
   for(let j=0;j<p.count;j++){
     const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
     const w=Math.abs(x)
     const arm=smooth(w,.205,.344)*(1-smooth(y,.012,.52))*smooth(y,-.252,-.093)
     const knee=smooth(-y,.022,.59)*(1-arm)
     const boot=smooth(-y,.55,.846)
     const reach=knee*.678+boot*.266
     p.setXYZ(j,x+Math.sign(x)*reach,y+knee*.267+arm*.231,z+knee*.474-boot*.227+arm*.408)
   }
   geo.computeVertexNormals();geo.computeBoundingSphere()
 })
 return g
}
export function settlement(scene,base,elevation,models){
 const r=random(base+567),{add,finish}=batch(scene)
 for(let sector=0;sector<5;sector++){
   const x0=[228,-246,730,-531,227][sector],z0=[-208,235,58,-572,361][sector]+base
   for(let k=0;k<45;k++){
     const x=x0+((k%7)-3)*25.2,z=z0+(Math.floor(k/7)-3)*24.2
     const y=elevation(x,z)
     if(y<2.4||y>63||Math.abs(x)<180||Math.abs(elevation(x+8,z)-y)>5.8)continue
     const w=12+r()*6,l=9+r()*7,h=5+r()*9
     add('box','#80786d',x,y-4.43,z,w+1.7,10,l+1.7)
     add('box',k%3?'#d3c4ae':'#a2b4bf',x,y+h*.47,z,w,h,l)
     for(const d of [-1,1]){
       add('box',k%4?'#ab5f42':'#4b5c6c',x+d*w*.25,y+h+1,z,w*.59,.7,l+1.46,0,-d*.31)
       for(let j=0;j<3;j++){
         add('box','#384754',x+(j-1)*w*.274,y+.61*h,z+d*l*.504,2.11,1.93,.25)
         add('box','#3a4e56',x+d*w*.505,y+.39*h,z+(j-1)*l*.28,.25,1.82,2.11)
       }
     }
   }
 }
 for(let n=0;n<310;n++){
   const x=86+83*r(),z=base+810*(r()-.5)
   if(sin(z*.05+x*.031)+cos(.017*z)<-.21)continue
   const a=3.56+r()*5.1
   add('column','#655342',x,12+a*.33,z,.28,a*.66,.28)
   for(let k=0;k<3;k++)add('crown',n%2?'#4c6531':'#445b38',x+cos(k*2.1)*a*.16,12+a*(.59+.137*k),z+sin(k*2.1)*a*.18,a*.31,a*.39,a*.29,n*.31)
 }
 finish()
 const asphalt=texture(512,512,c=>{
   c.fillStyle='#393b40';c.fillRect(0,0,512,512)
   for(let j=0;j<39000;j++){
     c.fillStyle=j%2?'#aaa8a028':'#08090a47'
     c.fillRect(r()*512,r()*512,1+r()*1.3,r()*3)
   }
   c.fillStyle='#17181f';c.fillRect(0,0,512,2);c.fillRect(0,0,2,512)
   c.fillStyle='#777879';c.fillRect(0,2,512,1);c.fillRect(2,0,1,512)
 })
 asphalt.repeat.set(4,68)
 const pad=new T.Mesh(new T.PlaneGeometry(50,901),new T.MeshStandardMaterial({map:asphalt,roughness:.83}))
 detail(pad.material,models,'asphalt',[8,144],[12,15,21])
 pad.position.set(0,12.346,base);pad.rotation.x=-Math.PI/2;pad.receiveShadow=true;scene.add(pad)
}
export function radios(deck,frame,metal){
 const lit=light('#62e7ff'),screens=[]
 for(const side of [-1,1]){
   block(deck,metal,side*.495,-.35,-.513,.036,.16,.008,.003)
   for(let n=0;n<4;n++){
     block(deck,n===2?lit:frame,side*.496,-.295-n*.034,-.505,.022,.014,.009,.002)
   }
   block(deck,frame,side*.666,-.36,-.503,.26,.168,.022,.011)
   const map=texture(384,232,c=>{
     c.fillStyle='#071b26';c.fillRect(0,0,384,232)
     c.strokeStyle='#286870'
     for(let n=0;n<12;n++){
       c.beginPath();c.moveTo(n*35,0);c.lineTo(n*35,232);c.stroke()
       c.beginPath();c.moveTo(0,n*35);c.lineTo(384,n*35);c.stroke()
     }
     c.font='bold 25px monospace';c.fillStyle='#81ffd3';c.fillText(side<0?'MERIDIAN AIR':'NAV  /  36',15,34)
     if(side<0){
       for(let j=0;j<8;j++)c.fillRect(j*43+23,190,21,-(45+cos(j)*46+52))
     }else{
       c.strokeStyle='#93ffcd';c.lineWidth=4;c.beginPath()
       for(let j=0;j<6;j++)c.lineTo(165+43*sin(j*2),201-28*j)
       c.stroke();c.fillStyle='#ffc562';c.fillRect(158,187,14,12)
     }
   })
   screens.push(map)
   const screen=new T.Mesh(new T.PlaneGeometry(.232,.132),new T.MeshBasicMaterial({map}))
   screen.position.set(side*.666,-.355,-.489);deck.add(screen)
 }
 for(let k=-8;k<=8;k++){
   block(deck,metal,k*.044,-.461,-.485,.029,.029,.023,.004)
   block(deck,k%3?frame:lit,k*.044,-.461,-.471,.018,.014,.007)
 }
 let next=0
 return (s,t,plan)=>{
   if(!s.cockpit||t<next&&t>next-.16)return
   next=t+.16
   const [a,b]=plan[s.index]||plan[plan.length-1]
   for(let k=0;k<2;k++){
     const tex=screens[k],ctx=tex.image.getContext('2d')
     ctx.fillStyle='#06181e';ctx.fillRect(0,0,384,232)
     ctx.fillStyle='#3ff7dc';ctx.font='bold 23px monospace'
     ctx.fillText(k?'NAV  /  '+String(s.index+1).padStart(2,'0'):'POWER   '+Math.round(s.throttle*100)+'%',18,32)
     if(!k){
       const values=[s.throttle,s.velocity/100,Math.min(1,s.y/900),.5+s.vs/50]
       for(let n=0;n<4;n++){
         ctx.fillStyle='#c2f0ff';ctx.fillText(['RPM','KTS','ALT','V/S'][n],18,80+39*n)
         for(let j=0;j<23;j++){
           ctx.fillStyle=j/23<values[n]?j<18?'#56e8bc':'#ffc65a':'#123746'
           ctx.fillRect(82+j*12,62+39*n,9,19)
         }
       }
     }else{
       ctx.strokeStyle='#16414d';ctx.lineWidth=2
       for(let j=0;j<9;j++){ctx.beginPath();ctx.moveTo(40*j,52);ctx.lineTo(40*j,214);ctx.stroke()}
       const angle=Math.atan2(a-s.x,s.z-b)-s.heading
       const x=191+76*Math.sin(angle),y=137-76*Math.cos(angle)
       ctx.strokeStyle='#8df5ba';ctx.lineWidth=4;ctx.beginPath()
       ctx.moveTo(191,137);ctx.lineTo(x,y);ctx.stroke()
       ctx.fillStyle='#ffc97b';ctx.fillRect(x-6,y-6,12,12)
       ctx.beginPath();ctx.moveTo(191,120);ctx.lineTo(203,149);ctx.lineTo(191,144);ctx.lineTo(179,149);ctx.fill()
       ctx.fillStyle='#e1ffff';ctx.fillText(Math.round(Math.hypot(s.x-a,s.z-b))+' M',238,32)
     }
     tex.needsUpdate=true
   }
 }
}
