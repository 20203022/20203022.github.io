import * as T from 'three'
import {random,batch,group} from '../worlds/craft.js'
import {texture} from '../worlds/models/tools.js'
import {newBody,traverse} from './voxelMotion.js'
import {reef} from './reef.js'
import {sky,aim,look,ocean,beacon,heading} from './nature.js'

const {hypot,floor,cos,sin,abs,max,min}=Math
const names=[['草甸','Meadow'],['花岗岩','Granite'],['原木','Cedar'],['白砖','Ivory'],['枝叶','Leaves'],['蓝晶','Azure']]
const tones=['#86bd49','#73889a','#9d6034','#f1d4a2','#358148','#16e8ff','#b47547','#c14e31','#ff96ab','#ffcf4b','#37475e','#4b9aaf','#efe4b5','#845134','#e1f3ff']
import {code,decode,wilderness,landscape} from './frontier.js'
import {builder} from './feedback.js'
import {village} from './village.js'
import {airParticles} from './elements.js'
import {inside} from './atlas.js'
export function island(){
 const cells=new Map(),edits=new Map(),rng=random(450)
 const set=(x,y,z,n)=>{const k=code(x,y,z);if(n<0)cells.delete(k);else cells.set(k,n)}
 const outer=wilderness(edits)
 const get=(x,y,z)=>abs(x)<=50&&abs(z)<=50?cells.get(code(x,y,z)):outer.get(x,y,z)
 const patch=(x,y,z,w,h,d,n)=>{
   for(let a=0;a<w;a++)for(let b=0;b<h;b++)for(let c=0;c<d;c++)set(a+x,y+b,z+c,n)
 }
 const tree=(x,y,z,pink=false)=>{
   patch(x,y,z,1,5,1,2)
   for(let k=-2;k<=2;k++)for(let l=-2;l<=2;l++)for(let j=0;j<4;j++){
     if(hypot(k,l)+abs(j-1)*.69<2.65+rng()*.48)set(x+k,y+3+j,z+l,pink?8:4)
   }
 }
 for(let x=-46;x<=46;x++)for(let z=-46;z<=46;z++){
   const f=hypot(x,z),stream=abs(z-1.2*sin(x*.19))
   let y=floor(3.5+sin(x*.27)+cos(z*.35)+sin((x-z)*.21)+.15*max(0,f-15))
   if(f>35)y-=floor((f-35)*1.27)
   if(stream<6)y=min(y,max(-1,floor(stream)-2))
   if(abs(x)<9&&z>4&&z<18)y=3
   if(abs(x)<9&&z<-5&&z>-19)y=4
   if(abs(x)<4&&z>=-6&&z<=-2)y=-z-2
   if(y<0)continue
   for(let h=-5;h<=y;h++)set(x,h,z,h===y?(h<2?12:0):h<y-2?1:6)
   if(y>1&&rng()<.043&&(abs(x)>12||abs(z)>21)&&f<39)tree(x,y+1,z,rng()<.37)
   else if(y>1&&rng()<.028&&f>20)set(x,y,z+0,5)
 }
 for(const [x,z]of [[-4,10],[3,9],[0,6],[6,13],[-6,6]])set(x,4,z,5)
 for(const [x,z]of [[-7,7],[7,12],[-6,-13],[7,-10]])tree(x,z>0?4:5,z,true)
 // Harbor cottages, gables, chimneys and striped roofs.
 for(const [x,z]of [[-16,-14],[11,-16],[-18,9],[14,15]]){
   patch(x-1,0,z-1,8,5,8,1);patch(x,5,z,6,4,6,3)
   for(const a of [0,5])for(const b of [0,5])patch(x+a,5,z+b,1,5,1,2)
   for(const a of [1,4])patch(x+a,6,z+5,1,2,1,9)
   patch(x+2,5,z+5,2,3,1,2)
   for(let j=0;j<4;j++){
     patch(x-1+j,9+j,z-1,8-2*j,1,8,7)
     if(j<3)patch(x+j,9+j,z,6-2*j,1,6,3)
   }
   patch(x+4,10,z+1,1,4,1,10)
 }
 patch(-3,5,-15,7,1,7,10)
 patch(-2,6,-14,5,1,5,3)
 for(const d of [-2,2])for(const k of [-2,2])patch(d,7,-12+k,1,8,1,2)
 for(const y of [9,14])patch(-3,y,-15,7,1,7,10)
 patch(-2,15,-14,5,1,5,7);patch(-1,16,-13,3,1,3,7);patch(0,17,-12,1,3,1,9)
 patch(-1,10,-13,3,4,3,11);patch(-1,7,-13,3,2,3,2)
 for(let x=-4;x<=4;x++)for(let z=5;z<=6;z++)if(abs(x)>2)set(x,4,z,2)
 return {cells,edits,get,set,outer,edit(x,y,z,n){
   if(!inside('loam',x+.5,z+.5)||y<0||y>44||abs(x)<=3&&z<=-9&&z>=-15)return false
   if(abs(x)<=50&&abs(z)<=50)set(x,y,z,n)
   edits.set(code(x,y,z),n);return true
 },restore(rows){
   for(const [key,tile] of rows)if(Number.isInteger(key)&&Number.isInteger(tile)&&tile>=-1&&tile<tones.length)this.edit(...decode(key),tile)
 }}
}
const faces=[
 [[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],
 [[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],
 [[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]
]
export function geometry(world){
 const pos=[],normal=[],color=[],uv=[],idx=[]
 for(const [key,id] of world.cells){
   const [x,y,z]=decode(key)
   if(y<0&&![world.get(x+1,y,z),world.get(x-1,y,z),world.get(x,y,z+1),world.get(x,y,z-1)].some(v=>v==null))continue
   for(const [n,u,v] of faces){
     const a=x+n[0],b=y+n[1],c=z+n[2]
     if(world.get(a,b,c)!=null)continue
     const start=pos.length/3
     const tile=id===0&&n[1]===0?13:id
     for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       const p=u.map(k=>k*s),q=v.map(k=>k*t)
       pos.push(x+.5+(n[0]+p[0]+q[0])*.5,y+.5+(n[1]+p[1]+q[1])*.5,z+.5+(n[2]+p[2]+q[2])*.5)
       normal.push(...n)
       const dark=[p,q,p.map((k,i)=>k+q[i])].filter(([dx,dy,dz])=>world.get(a+dx,b+dy,c+dz)!=null).length
       const value=1-.148*dark
       color.push(value,value,value)
       uv.push((tile+(.5+.478*s))/15,.5+.47*t)
     }
     idx.push(start,start+1,start+2,start,start+2,start+3)
   }
 }
 const geo=new T.BufferGeometry()
 for(const [name,arr,count] of [['position',pos,3],['normal',normal,3],['color',color,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,count))
 geo.setIndex(idx);return geo
}
function tiles(){
 const rng=random(26)
 const tex=texture(15*16,16,c=>{
   for(let i=0;i<15;i++)for(let y=0;y<16;y++)for(let x=0;x<16;x++){
     let value=.71+rng()*.47
     if(i===2)value*=.84+.27*sin(floor(x/2)*2)
     if(i===3&&(y%8===0||(x+floor(y/8)*6)%13===0))value*=.67
     if(i===8||i===4)value*=.81+.19*sin(x*.63+y*1.13)+.23*rng()
     if(i===7)value*=y%4===0?.59:x%5===0?.74:1.07
     if(i===11)value*=y<2||y>13||x===0||x===15?.52:abs(sin((x+y)*.34))>.82?1.5:1.
     if(i===1||i===10)value*=y%6===0||(x+floor(y/6)*4)%9===0?.64:1
     if(i===0)value*=.97+.11*sin(.75*x)*cos(y*.91)
     if(i===5)value*=abs(x-7.5)+abs(y-7.5)<6?2.6:.65
     c.fillStyle='#'+new T.Color(i===13?tones[y<3+sin(x)*1.51?0:6]:tones[i]).multiplyScalar(value).getHexString()
     c.fillRect(i*16+x,y,1,1)
   }
 })
 tex.anisotropy=8;tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestMipmapLinearFilter
 return tex
}
export function hitBlock(world,eye,dir){
 let prev
 for(let t=0;t<=7;t+=.035){
   const p=[floor(eye.x+dir.x*t),floor(eye.y+dir.y*t),floor(eye.z+dir.z*t)]
   const id=world.get(...p)
   if(id!=null)return {id,p,prev}
   prev=p
 }
}
export function create(ctx){
 const {scene,camera,inputs:i,ping,finish,l,fog}=ctx
 const light=sky(ctx,{far:198,color:0xc6cdce,light:4.27})
 scene.background=scene.environment=ctx.models.sunset
 scene.backgroundIntensity=.208;scene.environmentIntensity=.173
 scene.backgroundRotation.y=scene.environmentRotation.y=2.81
 const water=ocean(scene,6400),sea=reef(scene,()=>-5.12,fog,true)
 let body=newBody()
 const blocks=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({map:tiles(),vertexColors:true,roughness:.91}))
 blocks.material.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
     #include <emissivemap_fragment>
     float tile=floor(vMapUv.x*15.);
     if(tile==9.||tile==11.)totalEmissiveRadiance+=diffuseColor.rgb*(tile==9.?.76:.23);
     if(tile==8.||tile==4.)totalEmissiveRadiance+=diffuseColor.rgb*.12;
   `)
 }
 const tool=builder(scene,camera,blocks.material)
 const frontier=landscape(scene,blocks.material,geometry)
 scene.add(blocks);blocks.castShadow=blocks.receiveShadow=true
 const outline=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.015,1.015,1.015)),new T.LineBasicMaterial({color:0xffffff}))
 scene.add(outline)
 const motes=airParticles(scene,{kind:'petal',count:290,range:39,height:19,span:.13,tint:'#ffb6c1',rate:.85})
 const marker=beacon(scene,fog,.5,20.6,-11.5,'#ffdc62',2)
 const lantern=new T.PointLight(0xffae49,0,18)
 lantern.position.set(.5,11,-8.86);scene.add(lantern)
 const wheel=group(scene,-13,9, -6.8),parts=batch(wheel)
 for(let d=0;d<4;d++){
   const a=d*Math.PI/2
   parts.add('box','#61392a',sin(a)*2,cos(a)*2,0,.34,9,.31,0,-a)
   for(let j=1;j<=5;j++)parts.add('box',j===5?'#a43520':'#fff2cc',sin(a)*j+.54*cos(a),cos(a)*j-.54*sin(a),0,1.21,.91,.25,0,-a)
 }
 parts.finish()
 const key=m=>'skyroot-1-'+m
 let repeatAt=0,world,inv,s,mode,chosen=0,hit,near=false,dirty=false,since=0,win=false
 const flock=[]
 for(let j=0;j<6;j++){
   const g=group(scene),sheep=batch(g)
   sheep.add('box','#ffebbf',0,.743,0,.84,.81,1.35)
   sheep.add('box','#574037',0,1,.68,.66,.61,.53)
   for(const d of [-1,1]){
     sheep.add('box','#fbf2d6',d*.19,1.089,.952,.114,.092,.02)
     for(const e of [-1,1])sheep.add('box','#55423e',d*.24,.245,e*.36,.172,.49,.191)
   }
   sheep.finish();flock.push(g)
 }
 const scatter=village(scene),history=[]
 const rebuild=()=>{blocks.geometry.dispose();blocks.geometry=geometry(world);scatter(world)}
 function resurface([x,,z]){
   frontier.edit(x,z)
   if(abs(x)<=51&&abs(z)<=51)rebuild()
   frontier.update(s)
   dirty=true
 }
 function save(){
   if(!dirty)return
   try{localStorage.setItem(key(mode),JSON.stringify({inv,edits:[...world.edits],win}));dirty=false}catch{ping(l('本机存储空间不足','Storage unavailable'),false)}
 }
 function reset(m){
   body=newBody();save();history.length=0;mode=m;world=island();inv=[8,6,12,6,3,0];win=false
   try{
     const data=JSON.parse(localStorage.getItem(key(m)))
     if(data&&data.inv?.length===6&&data.inv.every(n=>Number.isInteger(n)&&n>=0)){
       world.restore(data.edits);inv=data.inv;win=!!data.win
     }
   }catch{ /* Optional. */ }
   frontier.reset(world);rebuild();repeatAt=0;s={x:.5,y:4,z:14.5,yaw:0,pitch:-.142,vy:0}
   for(let j=0;j<32&&solid(s.x,s.y,s.z);j++)s.y++
   frontier.update(s,true)
   chosen=2;near=false;since=0;dirty=false
 }
 function solid(x,y,z){
   for(const dx of [-.27,.27])for(const dz of [-.27,.27])for(const dy of [.04,.8,1.66]){
     const h=floor(y+dy)
     if(world.get(floor(x+dx),max(0,h),floor(z+dz))!=null||h<0&&world.get(floor(x+dx),h,floor(z+dz))!=null)return true
   }
   return false
 }
 function step(dt,t,active){
   aim(s,i,dt,1.54,false)
   for(let k=0;k<6;k++)if(i.tap('Digit'+(k+1)))chosen=k
   if(i.tap('KeyR'))chosen=(chosen+1)%6
   const flying=mode===1
   const eye=traverse(s,body,i,dt,t,flying,solid)
   frontier.update(s)
   look(camera,s,eye);camera.updateMatrixWorld()
   const dir=i.pick?new T.Vector3(i.pick.x,i.pick.y,.5).unproject(camera).sub(camera.position).normalize():
     camera.getWorldDirection(new T.Vector3())
   hit=hitBlock(world,camera.position,dir)
   outline.visible=!!hit
   if(hit)outline.position.set(...hit.p.map(n=>n+.5))
   near=hypot(s.x-.5,s.z+11.5)<7
   if(!active&&t===0){
     camera.position.set(10,15.7,21)
     camera.lookAt(.2,6.98,-6.8)
     outline.visible=false
   }
   if(i.tap('KeyB')&&hypot(s.x,s.z)>34)ping(l('请在风灯村河岸架桥','Build the bridge at Lantern village'),false)
   else if(i.tap('KeyB')){
     const along=Array.from({length:10},(_,j)=>[0,3,4-j]).filter(p=>world.get(...p)==null)
     if(flying||inv[2]>=along.length){
       if(along.length)history.length=0
       for(const tile of along)world.edit(...tile,2)
       if(!flying)inv[2]-=along.length
       dirty=true;rebuild();ping(l('木桥已连通','Bridge ready'))
     }else ping(l('原木不足','Gather more logs'),false)
   }
   if(i.tap('KeyZ')&&history.length){
     const a=history.at(-1)
     if(a.before!==-1&&abs(a.p[0]+.5-s.x)<.81&&abs(a.p[2]+.5-s.z)<.81&&a.p[1]+1>s.y&&a.p[1]<s.y+1.71){
       ping(l('先让出这格空间','Step clear of this block'),false)
     }else if(world.edit(...a.p,a.before)){
       history.pop()
       inv=a.inventory
       resurface(a.p)
       ping(l('已撤回上一次操作','Edit undone'))
     }
   }
   const heldMine=i.has('KeyF')||i.has('Mouse0'),heldBuild=i.has('KeyE')||i.has('Mouse2')
   const mine=i.tap('KeyF')||i.tap('Mouse0')||heldMine&&t>=repeatAt
   const place=i.tap('KeyE')||i.tap('Mouse2')||heldBuild&&t>=repeatAt
   if(mine||place)repeatAt=t+((i.tap('KeyF')||i.tap('KeyE')||i.tap('Mouse0')||i.tap('Mouse2'))?.43:.23)
   if(dt&&near&&mine&&!flying&&inv[5]>=3&&!win){
     inv[5]-=3;win=true;history.length=0;dirty=true;save()
     finish(true,l('云岛亮起','Lantern lit'),l('三枚蓝晶点亮了风灯。你建造的世界已保存在本机。','Three crystals power the tower. Your island is saved on this device.'))
   }else if(dt&&(mine||place)){
     const p=mine?hit?.p:hit?.prev
     if(!p)ping(l('瞄准七格以内的方块','Aim at a block within seven tiles'),false)
     else if(!mine&&!flying&&!inv[chosen])ping(l('材料不足，先挖掘','Mine this material first'),false)
     else if(!mine&&abs(p[0]+.5-s.x)<.81&&abs(p[2]+.5-s.z)<.81&&p[1]+1>s.y&&p[1]<s.y+1.71)ping(l('留出站立空间','Leave room to stand'),false)
     else if(world.edit(...p,mine?-1:chosen)){
       const kind=mine?[0,1,2,3,4,5,0,3,4,3,1,3,3,6,3][hit.id]:chosen
       history.push({p,before:mine?hit.id:-1,inventory:inv.slice()})
       if(history.length>30)history.shift()
       if(!flying)inv[kind]+=mine?1:-1
       ping((mine?'+1 ':'−1 ')+l(...names[kind]))
       tool.burst(p,tones[mine?hit.id:chosen],!mine)
       resurface(p)
     }else ping(l('风灯与基岩受到保护','Protected lantern or bedrock'),false)
   }
   if(dirty&&t-since>.6){save();since=t}
   lantern.intensity=win?125+18*sin(3*t):19+2*sin(2*t)
   marker.rotation.y=t
   marker.scale.setScalar(win?4:2);marker.position.y=20.6+.25*sin(t*2)
   wheel.rotation.z=.47+t*.54
   flock.forEach((g,j)=>{
     const angle=t*.26+j*2.46
     const x=(j%2?4:-5)+cos(angle)*.69,z=-8-j*.74+sin(angle)
     let y=7
     while(y>0&&world.get(floor(x),y-1,floor(z))==null)y--
     g.position.set(x,y+.041*abs(sin(t*3+j)),z);g.rotation.y=-angle
   })
   motes(dt,s.x,s.y-4,s.z)
   tool.draw(s,chosen,dt,t,i.x||i.z,active);light.track(s.x,s.y,s.z);water(t);sea.update(camera,t)
 }
 function travel([x,z,,,type]){
    body=newBody()
    Object.assign(s,{x:x+.5,z:z+25.5,y:type===3?21:19,yaw:0,pitch:type===3?-.15:-.312,vy:0})
    if(z===14){s.z=14.5;s.y=5}
    while(s.y<=46&&solid(s.x,s.y,s.z))s.y++
    frontier.update(s,true)
 }
 return {reset,step,save,position:()=>s,travel,erase(m){dirty=false;try{localStorage.removeItem(key(m))}catch{ /* Optional. */ }},dispose:light.dispose,
   hud(){return {
     stats:body.swimming?[[l('氧气','Air'),Math.ceil(body.oxygen)+'%',body.oxygen/100]]:[],
     title:body.swimming?l('游泳','Swimming'):mode?l('无限建造','Creative'):win?l('风灯已亮','Lantern lit'):l('复燃风灯','Light the tower'),
     goal:body.swimming?l('空格上浮 · C 下潜','Space rise · C dive'):mode?l('空格上升 · C 下降','Space rises · C descends'):win?l('自由探索和建造','Explore and build'):inv[5]<3?l('寻找蓝晶','Mine crystals')+' '+inv[5]+'/3':l('前往风灯，按 F 交付','Take crystals to tower · F'),
     bearing:heading(.5-s.x,-11.5-s.z,s.yaw),distance:Math.round(hypot(s.x-.5,s.z+11.5)),
     prompt:near&&!mode&&inv[5]>=3&&!win?l('F · 点亮风灯','F · Light tower'):hit?'F '+l(...names[[0,1,2,3,4,5,0,3,4,3,1,3,3,0,3][hit.id]])+'  /  E '+l(...names[chosen]):null,
     undo:history.length,slots:names.map((n,k)=>[l(...n),mode?'∞':inv[k],tones[k]]),chosen,
     controls:[['KeyF',near&&inv[5]>=3&&!mode?l('交付','Give'):l('采掘','Mine')],['KeyE',l('放置','Place')],['Space',body.swimming?l('上浮','Rise'):mode?l('上升','Up'):l('跳跃','Jump')],['ShiftLeft',l('加速','Fast')],...(hypot(s.x,s.z)<34?[['KeyB',l('架桥','Bridge')]]:[]),...(mode||body.swimming?[['KeyC',body.swimming?l('下潜','Dive'):l('下降','Down')]]:[])],
     reticle:true,canErase:true
   }}
 }
}
