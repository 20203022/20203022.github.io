import noteIndex from './notes.json'
export const profile='https://github.com/20203022'
export const email='3317987382@qq.com'
export const apiEnabled=import.meta.env.VITE_ENABLE_API==='true'
export const projects=[
 {id:'nuobo',title:['Nuobo 外贸独立站','Nuobo storefront'],type:['电商体验','COMMERCE'],tags:['Spring Boot','Thymeleaf','WebGL'],repo:profile+'/nuobo-holiday-inflatables',href:'https://nuobo.store/',
 summary:['把 343 款节日充气装饰放进一个易于浏览、对比和批量询价的产品目录。','A seasonal catalog of 343 inflatables with side-by-side comparisons and wholesale quoting.'],
 details:[
 ['从场景挑选商品','Shop a display','用户可以从冬日庭院、万圣节门廊和市集入口三种场景出发，点选单品，再查看实拍图和具体尺寸。场景图为 AI 搭配示意。','Visitors explore three AI-illustrated holiday displays, then open product photos and dimensions from numbered hotspots.'],
 ['采购数量和零售库存','Quotes and inventory','批发客户可能需要 100 件，而现货只有 6 件。询价保留客户的完整采购数量，购物车按实物库存限制，让销售团队能直接看到真实需求。','A buyer might request 100 units while six are in stock. The quote keeps their full quantity while the retail cart enforces stock limits.'],
 ['跨页面对比','Compare across pages','买家可以在不同分类中选出三款，切换米和英尺，再把每个型号的数量一起带入询价单。','Buyers can compare three designs across categories, switch between metres and feet and carry quantities into a quote.']
 ]},
 {id:'portfolio',title:['杨风 · 个人网站','Yang Feng · Portfolio'],type:['交互实验','INTERACTIVE'],tags:['React','Canvas','Vite'],repo:profile+'/20203022.github.io/tree/source',href:'/lab/',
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
