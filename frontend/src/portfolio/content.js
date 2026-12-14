import { premieres } from '../showcase/works'
import {adventures} from '../trails/catalog'
import { features } from '../worlds/features'
import noteIndex from './notes.json'
export const profile='https://github.com/20203022'
export const email='3317987382@qq.com'
export const apiEnabled=import.meta.env.VITE_ENABLE_API==='true'
export const projects=[...adventures,...features,...premieres,
 {id:'particles',title:['粒子画布','Particle canvas'],type:['创意编程','CREATIVE CODING'],tags:['Canvas 2D','JavaScript','React'],repo:profile+'/20203022.github.io/blob/source/frontend/src/components/ParticleNetwork.jsx',href:'/lab/particles/',
 summary:['在一块画布上切换 22 种运动模式，移动指针，看粒子如何聚成文字、旋臂与双螺旋。','Explore 22 motion studies on a single canvas, from particle lettering to spirals and a double helix.'],
 details:[
 ['从点到字','Drawing with dots','先在离屏画布上写字，再沿像素网格取样。每个可见的采样点都可以成为一颗粒子的目标位置。','Letters are drawn offscreen and sampled on a grid. Visible pixels become targets for individual particles.'],
 ['触摸与移动','Touch and motion','指针位置以画布左上角为原点计算。无论画布在屏幕的哪个位置，粒子都会跟随光标或手指移动。','Pointer coordinates are measured relative to the canvas so interaction follows your cursor or finger as the page moves.'],
 ['控制节奏','Controlling motion','从列表直接选择一种运动，调整密度，或暂停导出当前画面。双螺旋模式可移动光标转动轨迹，按住可让两股粒子分开。','Select a mode, change its density or pause to export a still. In the helix study, move to rotate and hold to open up the strands.']
 ]},
 {id:'portfolio',title:['杨风 · 个人网站','Yang Feng · Portfolio'],type:['交互实验','INTERACTIVE'],tags:['React','Canvas','Vite'],repo:profile+'/20203022.github.io/tree/source',href:'/',
 summary:['将我的项目、技术文章和粒子动画放在一起，用代码绘制一幅会随鼠标起伏的山景。','A home for my projects, writing and experiments, with a generative landscape that responds to movement.'],
 details:[
 ['用曲线画山','Drawing the landscape','通过多层正弦曲线和高斯曲线调整山脊的高度，把近景绘制成流动的等高线。场景提供手动暂停，离开画面时停止绘制。','Layered sine and Gaussian curves shape the ridges. The canvas pauses out of view and includes manual playback controls.'],
 ['静态发布','Static publishing','在构建时收录 Markdown 文章，并为文章和项目生成独立的访问路径。复制链接给朋友，对方可以直接打开对应页面。','The build includes Markdown posts and generates individual entry pages for projects and articles so shared URLs work on direct visits.'],
 ['粒子实验室','Particle lab','把原来的 22 种粒子运动保留在单独的实验页。访客可以逐个切换模式，观察鼠标对粒子的影响。','The original 22 particle simulations live on their own page. Step between modes and explore how the particles respond to the pointer.']
 ]}
]

const sources=import.meta.glob('../../../articles/*.md',{query:'?raw',import:'default',eager:true})
export const notes=noteIndex.map(([id,zh,en,tag])=>{
 const content=sources['../../../articles/article'+id+'.md']
 if(!content)throw Error('Missing article '+id)
 const summary=content.split('\n').find(line=>line.trim()&&!line.startsWith('#'))||''
 return {id:String(id),title:[zh,en],content,tag,summary,minutes:Math.ceil(content.replace(/\s/g,'').length/360)}
})
export function filterNotes(q,tag=''){
 const words=q.trim().toLowerCase().split(/\s+/)
 return notes.filter(n=>(!tag||tag===n.tag)&&words.every(w=>(n.title.join(' ')+n.content+n.tag).toLowerCase().includes(w)))
}
