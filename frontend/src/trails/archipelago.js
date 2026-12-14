import {wake} from './feedback.js'
import {atlas} from './atlas.js'
import {group,batch,TAU,random,cos,sin} from '../worlds/craft.js'
import {texture,standard,rod,block,join,line,light} from '../worlds/models/tools.js'
import {place,earth,beacon,sign} from './nature.js'

const {hypot,min,max,abs,exp}=Math
export const islands=atlas.wildtide.sites.slice(1)
export function shore(x,z,n){
 const d=hypot(x,z),a=Math.atan2(x,z)
 const r=68+sin(a*(n%4+2)+n)*10+cos(a*(9-n%3)-n)*5+sin(a*2+.62*n)*7
 const reef=3.14+.92*sin(.13*x+n)*cos(z*.11)+.47*cos(z*.29)
 const crater=hypot(x-25,z+33)
 const hill=(n===6?36:n===8?27:n===3?18:11)*exp(-crater*crater/(n===3?760:513))
 const shore=min((r-d)*.31,reef+hill)
 return max(-8,shore-(n===6?15*exp(-crater*crater/39):0)-(n===7?8*exp(-((x+17)**2+(z-24)**2)/240):0))
}
export function outerLand(x,z){
 for(const [cx,cz,,,j] of islands){
   if(abs(cx-x)<94&&abs(cz-z)<94)return shore(x-cx,z-cz,j)
 }
 return -8
}

export function expedition(ctx,make,supplies,resources){
 const {scene,models,fog}=ctx
 const groups=[]
 const stone=standard(0x49443a,.08,.9)
 const colors=['','#6ee8e9','#a7f986','#ffa46d','#9dd3f9','#ece7da','#ff6c3e','#8ffff7','#eef9ff']
 for(const [cx,cz,,en,j] of islands){
   const root=group(scene,cx,0,cz),r=random(500+j)
   const {add,finish}=batch(root)
   const floor=(x,z)=>shore(x,z,j)
   const ground=earth({...ctx,scene:root},200,120,floor)
   ground.material.color.set([0,0xd4ffff,0x9dfd79,0xffac7b,0x72e2d2,0xffdca8,0x906a63,0xd3ffe5,0xc4eefd][j])
   if(j===8||j===6){
     const base=ground.material.onBeforeCompile
     ground.material.onBeforeCompile=s=>{
       base(s)
       s.fragmentShader=s.fragmentShader.replace('diffuseColor.rgb*=mix(sand,land,', j===8?
         'land=mix(land,vec3(0.84,0.95,1.0),smoothstep(3.,11.,soil.y));diffuseColor.rgb*=mix(sand,land,':
         'land=mix(land,stone*.6,smoothstep(2.,12.,soil.y));diffuseColor.rgb*=mix(sand,land,')
     }
     ground.material.customProgramCacheKey=()=>'island-'+j
   }
   const mark=beacon(root,fog,0,floor(0,0)+5.24,0,colors[j],1.23)
   const base=floor(0,0)
   for(const d of [-1,1]){
     rod(root,stone,[d*2.56,base-1,0],[d*2.56,base+6,0],.26,.19)
     for(let k=0;k<4;k++)add('column',colors[j],d*2.56,base+k*1.62,0,.31,.096,.31,0,0,0,true)
   }
   sign(root,6.62,1.22,0,base+5.94,.33,en.toUpperCase(),colors[j])
   mark.position.y=base+3.86
   const clear=j===5||j===8||j===6
   for(let k=0;k<110;k++){
     const a=k*2.4,rad=11+58*r()
     const x=rad*sin(a),z=rad*cos(a),h=floor(x,z)
     if(h<.33||abs(x)<5)continue
     const scale=1+r()*3
     if(clear||k%4===0){
       if(k%6===0){
         const rock=j===8?'iceberg-model':j===6?'basalt-column-rock':j===3?'desert-rock-spire':'mossy-boulder'
         place(root,models[rock],x,h-scale*.49,z,scale*(clear?2.53:1.9),'x',a)
       }else if(k%2)add('stone',j===8?'#c2d7e1':'#625545',x,h-.21,z,.44,.3,.47,a)
     }else if(k%8===1){
       place(root,models['palm-tree'],x,h-.67,z,5+r()*9,'y',a)
     }else if(k%5===0)place(root,models['fern-bush'],x,h-.75,z,1.75+r()*1.5,'x',a)
     else for(let k=0;k<6;k++)add('crown',r()>.5?'#457235':'#326956',x+cos(k),h+.24,z+sin(k),.57,.65,.5,k)
   }
   if(j===5){
     place(root,models['triceratops-skeleton'],-8,floor(-8,7)-.55,7,14,'z',1.17)
     place(root,models['triceratops-skeleton'],9,floor(9,-8)-.5,-8,8,'z',-.79)
   }
   if(j===3||j===7||j===1){
     place(root,models['natural-stone-arch'],j===1?-13:12,.58,-14,26,'x',-.22)
   }
   if(j===8){
     for(let k=0;k<9;k++)place(root,models['iceberg-model'],(k-4)*9,-3,-38-r()*11,7+13*r(),'x',k)
   }
   if(j===3)for(let k=0;k<9;k++)place(root,models['desert-rock-spire'],(k-4)*8,1,-32-r()*8,8+15*r(),'y',k)
   if(j===6){
     for(let k=0;k<8;k++){
       const coords=[]
       for(let q=4;q<34;q++){
         const a=TAU*k/8+.112*sin(q*.43)
         const x=25+q*sin(a),z=-33+q*cos(a)
         coords.push([x,floor(x,z)+.24,z])
       }
       line(root,light(k%2?'#fc5215':'#ff8e23'),coords,.341)
     }
   }
   if(j===1||j===3||j===4||j===8){
     for(let k=0;k<6;k++){
       const a=k*TAU/6
       const x=16*cos(a),z=-4+16*sin(a)
       add('column',j===3?'#a95f3b':'#86979b',x,floor(x,z)+3.45,z,1.21,8.3,1.21,0,.062*sin(a))
       add('column',colors[j],x,floor(x,z)+7.67,z,1.43,.19,1.43,0,0,0,true)
     }
   }
   finish()
   const herd=[]
   if(!clear)herd.push(make('brachiosaurus','long',13,cx-14,cz-16))
   if(j%2===0)herd.push(make('velociraptor','fast',3.36,cx+21,cz+16))
   const mount=place(root,models.triceratops,-9,floor(-9,-9)-.46,-9,6.52,'z',.59)
   const food=[]
   for(let n=0;n<10;n++){
     const x=cx+13*cos(1.67*n),z=cz+13*sin(1.67*n)
     const item=supplies(scene,['fruit','stone','wood'][n%3],x,z,resources.length)
     resources.push(item);food.push(item)
   }
   groups.push({root,cx,cz,mark,herd,food,mount})
 }
 // The raft travels along a continuous sea surface. It is only deployed in deep water.
 const raft=group(scene)
 const grain=texture(256,512,(c,w,h)=>{
    c.fillStyle='#b16b34';c.fillRect(0,0,w,h)
    const rnd=random(435)
    for(let i=0;i<700;i++){
      const x=w*rnd(),y=h*rnd()
      c.strokeStyle=i%3?'#3618052b':'#ffe3933d'
      c.lineWidth=.3+2*rnd();c.beginPath();c.moveTo(x,y)
      for(let j=1;j<=7;j++)c.lineTo(x+sin(.7*j+x)*3.6,y+32*j)
      c.stroke()
    }
 })
 const boards=standard(0xf3ded0,.08,.87,{map:grain,bumpMap:grain,bumpScale:.013})
 const rope=standard(0xe4b66d,.23,.71)
 const studs=standard(0x382824,.65,.24)
 for(let j=-4;j<=4;j++){
    const x=j*.41
    rod(raft,boards,[x,-.16,-2.65],[x,-.16,2.65],.211,.221,10)
    block(raft,boards,x,.14,0,.39,.125,4.92,.019)
 }
 for(const d of [-1,1]){
   for(let i=-4;i<=4;i++)rod(raft,studs,[i*.41,.19,d*2.27],[i*.41,.22,d*2.27],.038,.038,8)
   for(const k of [-1,1])rod(raft,boards,[1.59*d,0,2.15*k],[1.59*d,1,2.15*k],.092)
   line(raft,rope,[[d*1.59,.92,-2.15],[d*1.59,.71,-.1],[d*1.59,.92,2.15]],.032)
   line(raft,rope,[[-1.59,.95,d*2.15],[0,.68,d*2.15],[1.59,.95,d*2.15]],.041)
 }
 for(const d of [-1,1]){
   for(let n=-2;n<=2;n++){
     rod(raft,rope,[d*1.57,.224,n*.77],[d*1.86,.197,n*.77],.057)
   }
   line(raft,boards,[[d*1.76,.32,-1.35],[d*1.65,.66,-2.47],[d*.87,.8,-2.91],[0,.9,-3.05]],.139)
 }
 join(raft)
 const trail=wake(raft)
 return (s,t,water)=>{
   for(const g of groups){
     const visible=hypot(s.x-g.cx,s.z-g.cz)<280
     g.root.visible=visible
     for(const m of g.herd)m.pet.visible=visible
     if(!visible)for(const p of g.food)p.g.visible=false
     g.mark.rotation.y=t*.89
     g.mount.rotation.y=.54+.19*sin(t*.36)
   }
   raft.visible=water
   if(water){
     trail(s,t)
     raft.position.set(s.x,.215+.06*sin(t*3.12),s.z)
     raft.rotation.set(.017*sin(t*2),-s.yaw,.025*cos(t*2),'YXZ')
   }
 }
}
