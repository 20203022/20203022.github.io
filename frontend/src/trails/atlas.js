// Points share the same east / south axes as the in-world compass. The last
// field selects a local architectural style or terrain palette.
export const atlas={
 loam:{limit:2048,reach:11,span:['4,096 × 4,096 格','4,096 × 4,096 blocks'],sites:[
  [0,14,'风灯村','Lantern village',0],
  [0,-128,'云杉驿站','Fir outpost',1],
  [208,64,'流沙神庙','Dune temple',2],
  [-248,-216,'冰川之门','Ice gate',3],
  [-460,472,'蘑菇林','Toadstool wood',4],
  [786,-812,'红岩堡垒','Mesa fortress',5],
  [1260,690,'翡翠梯田','Jade terraces',6],
  [-1472,-1280,'极光灯塔','Polar beacon',3],
  [1600,-1610,'云海天桥','Sky viaduct',1],
  [-1734,1528,'星落矿场','Fallen star',5],
  [384,1772,'落日绿洲','Dusk oasis',2]
 ]},
 veil:{limit:540,reach:12,span:['30 × 30 个街区','30 × 30 blocks'],sites:[
  [0,13,'雨夜市场','Night market',0],
  [0,-144,'星轨总站','Skyrail terminus',1],
  [-216,0,'紫电机房','Violet exchange',2],
  [180,180,'云端花园','Sky gardens',3],
  [-288,-288,'玻璃剧场','Glass theatre',4],
  [360,-180,'环形天台','Orbital terrace',5],
  [-432,360,'熔光船坞','Amber docks',6],
  [468,432,'南岸塔群','South towers',7],
  [108,-468,'极昼广场','Daybreak plaza',8]
 ]},
 wildtide:{limit:700,reach:13,span:['1.4 × 1.4 公里','1.4 × 1.4 km'],sites:[
  [0,24,'营火湾','Camp cove',0],
  [-186,72,'海风礁','Wind reef',1],
  [202,-104,'蕨林盆地','Fern basin',2],
  [102,296,'赤沙台地','Ochre mesa',3],
  [-314,-306,'雾瀑林','Mistfall grove',4],
  [452,242,'白骨海角','Fossil point',5],
  [391,-474,'熔岩火口','Ember caldera',6],
  [-517,428,'潮池群岛','Tidal isles',7],
  [-64,-568,'霜脊山','Frost ridge',8]
 ]},
 airroute:{limit:30000,reach:400,span:['60 × 60 公里','60 × 60 km'],sites:[
  [0,0,'海港机场','Harbor',0],
  [0,-3450,'北岸机场','North',1],
  [0,-25600,'极光机场','Aurora',2],
  [-11500,-12800,'西海机场','Westhaven',3],
  [13500,-9800,'晴川机场','Sunvale',4],
  [-21200,10600,'长风机场','Windward',5],
  [4300,20300,'珊瑚机场','Coral',6],
  [21600,15800,'远洋机场','Pacific',7]
 ]}
}
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const dist=(x,z,p)=>Math.hypot(x-p[0],z-p[1])
export const inside=(id,x,z)=>Math.max(Math.abs(x),Math.abs(z))<atlas[id].limit
export const freeMode=id=>id==='airroute'?2:1
export function closest(id,x,z){
 const list=atlas[id].sites
 let best=0,d=Infinity
 for(let n=0;n<list.length;n++){
   const a=dist(x,z,list[n])
   if(a<d){d=a;best=n}
 }
 return {index:best,d}
}
export function distanceLabel(id,n,zh){
 if(id==='loam')return Math.round(n)+(zh?' 格':' blk')
 return n>=1000?(n/1000).toFixed(1)+' km':Math.round(n)+' m'
}

export function journal(id,read,write){
 const map=atlas[id]
 const visited=new Set([0])
 try{
   for(const n of JSON.parse(read()||'[]'))if(Number.isInteger(n)&&map.sites[n])visited.add(n)
 }catch{ /* A corrupt preference must not prevent play. */ }
 let selected=null
 function select(n){selected=n!=null&&Number.isInteger(n)&&map.sites[n]?n:null}
 function update(pos){
   const {index,d}=closest(id,pos.x,pos.z)
   if(d>map.reach||pos.y>1400)return
   if(index===selected)selected=null
   if(visited.has(index))return
   visited.add(index)
   try{write(JSON.stringify([...visited]))}catch{ /* Play without storage. */ }
   return index
 }
 function state(pos){
   const {x,z,heading=0,yaw=heading}=pos
   const point=map.sites[selected]
   const course=point?Math.atan2(point[0]-x,z-point[1]):null
   return {x,z,yaw,selected,visited:[...visited],
     angle:point?course-yaw:null,distance:point?dist(x,z,point):0}
 }
 return {state,select,update}
}


// Determine a legal path along the nearest street before asking for a turn.
// Insert an intersection between perpendicular roads instead of pointing through a tower.
export function streetPath(x,z,u,v){
 const snap=a=>clamp(Math.round(a/36)*36,-539,539)
 const X=snap(x),Z=snap(z),U=snap(u),V=snap(v)
 const vertical=Math.abs(x-X)<6.42,across=Math.abs(z-Z)<6.42
 const goalV=Math.abs(u-U)<6.42,goalH=Math.abs(v-V)<6.42
 const options=[]
 if(vertical&&goalV&&X===U||across&&goalH&&Z===V)return [[x,z],[u,v]]
 if(vertical&&goalH)options.push([[X,V]])
 if(across&&goalV)options.push([[U,Z]])
 if(vertical&&goalV)options.push([[X,Z],[U,Z]],[[X,V],[U,V]])
 if(across&&goalH)options.push([[X,Z],[X,V]],[[U,Z],[U,V]])
 let out=[],best=Infinity
 for(const points of options){
   let a=x,b=z,length=0
   for(const [c,d]of [...points,[u,v]]){
     length+=Math.hypot(c-a,d-b);a=c;b=d
   }
   if(length<best){best=length;out=points}
 }
 while(out.length&&dist(x,z,out[0])<3.24)out.shift()
 return [[x,z],...out,[u,v]]
}
