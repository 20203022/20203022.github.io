// Each cover and alternate view is an exported frame from its project.
export const media={
 loam:['game','体素沙盒','Voxel sandbox','11 个地标','11 landmarks',['风灯村','Lantern village'],['极光灯塔','Polar beacon'],['红岩堡垒','Mesa fortress']],
 veil:['game','都市冒险','City adventure','双结局','2 endings',['雨夜市场','Night market'],['巡查无人机','Patrol drone'],['玻璃剧场','Glass theatre']],
 wildtide:['game','岛屿生存','Island survival','9 座岛屿','9 islands',['营火湾','Camp cove'],['骑乘三角龙','Triceratops ride'],['白骨海角','Fossil point'],['潜水采珠','Pearl dive']],
 airroute:['game','模拟飞行','Flight simulation','8 座机场','8 airports',['海峡进近','Strait approach'],['座舱仪表','Cockpit view'],['远洋机场','Pacific airfield']],
 china:['film','风光短片','Landscape film','00:48','00:48'],
 valley:['game','山谷滑翔','Gliding','15 道风环','15 rings',['御风穿云','Cloud run'],['行者 · 正面','Traveler · front'],['披风纹样','Embroidered cape']],
 neon:['game','城市竞速','Street racing','双圈赛道','2 laps',['雨夜起跑','Night race'],['车身与座舱','Body and cockpit'],['贯穿尾灯','Rear lighting']],
 blue:['game','深海探索','Diving','3 枚记录舱','3 cores',['沉船海域','The wreck'],['座舱与灯组','Cockpit and optics'],['双推进器','Twin thrusters']],
 skymail:['game','飞行竞速','Arcade flight','18 道光环','18 gates',['晴空海岸','Clear coast'],['金色海峡','Gold strait'],['暮光群岛','Dusk islands']],
 pelican:['motion','矢量动画','Vector animation','48 帧','48 poses'],
 tone:['film','产品短片','Product film','00:30','00:30'],
 particles:['motion','粒子实验','Particle studies','22 种模式','22 modes'],
 portfolio:['motion','生成山景','Generative art','3 个场景','3 scenes']
}
export const photo=(id,k)=>k?'/showcase/field/'+id+'-'+k+'.webp':'/worlds/'+id+'.webp'
export function groupByType(items,filter){
 return filter==='all'?items:items.filter(p=>media[p.id][0]===filter)
}
