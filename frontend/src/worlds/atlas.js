export const journeys={
 valley:{
  start:[0,12], range:210,goal:['找到六枚风印','Find the six seals'],verb:['踏风','Glide'],boost:['疾跑','Sprint'],
  stops:[[0,-19,'山门','Pass'],[-56,14,'听雨亭','Rain'],[-84,-104,'枫林','Maples'],[140,-73,'东岭','Ridge'],[86,70,'望川台','Vista'],[0,156,'归雁亭','Home']],
 },
 neon:{
  start:[0,27],range:204,goal:['点亮六座中继站','Power six relays'],verb:['漂移','Drift'],boost:['增压','Boost'],
  stops:[[0,-37,'中央站','Central'],[-128,-64,'雨巷','Rain'],[-64,128,'夜市','Market'],[128,64,'南街','South'],[192,-128,'东港','Harbour'],[64,-192,'北塔','North']],
 },
 blue:{
  start:[0,8],range:148,goal:['靠近遗迹，停留扫描','Hover to scan ruins'],verb:['上浮','Rise'],boost:['推进','Boost'],
  stops:[[-12,-22,'沉落之门','Portal',-10],[19,38,'珊瑚庭院','Garden',-5],[-66,-72,'回音石柱','Echo',-13],[67,-50,'微光回廊','Hall',-7],[118,65,'鲸落湾','Bay',-9],[-61,87,'深蓝神殿','Temple',-15]],
 }
}

export function distance(state,point){
 const [x,z,,,depth]=point
 return Math.hypot(state.x-x,state.z-z,depth==null?0:state.y-depth)
}
export function choose(atlas,state,found){
 return atlas.stops.map((point,i)=>({i,d:distance(state,point)})).filter(o=>!found.includes(o.i)).sort((a,b)=>a.d-b.d)[0]?.i??-1
}
export function advance(atlas,state,found,progress,dt){
 const underwater=atlas===journeys.blue,threshold=underwater?9:atlas===journeys.neon?7:5.2
 const target=choose(atlas,state,found)
 if(target<0||distance(state,atlas.stops[target])>threshold)return {amount:0,index:-1,hit:false}
 const amount=underwater?(progress.index===target?progress.amount:0)+dt/1.45:1
 return {amount:Math.min(1,amount),index:target,hit:amount>=1}
}
