// Project paired points on one animated axis, then paint in depth order.
// Pointer motion rotates the pair; pressing opens a wave along its length.
export function helix(ctx,width,height,frame,mouse,density){
 const {sin,cos,exp,PI}=Math
 const t=frame*.015
 const bg=ctx.createRadialGradient(.46*width,.48*height,0,.45*width,.48*height,.74*width)
 bg.addColorStop(0,'#122b4a');bg.addColorStop(.5,'#09182e');bg.addColorStop(1,'#04081a')
 ctx.fillStyle=bg;ctx.fillRect(0,0,width,height)
 const portrait=width<height
 const w=portrait?height:width,h=portrait?width:height
 ctx.save();ctx.translate(width*.5,height*.5)
 const angle=portrait?PI*.422:-.178
 ctx.rotate(angle)
 const px=mouse.x-width*.5,py=mouse.y-height*.5
 const focus=(px*cos(angle)+py*sin(angle))/w
 const turn=mouse.x<0?0:(-px*sin(angle)+py*cos(angle))/h
 const total=Math.ceil(w*.123*density),r=h*.217
 const nodes=[]
 for(let j=0;j<640*density;j++){
    const u=(j*.61803+.009*t)%1,v=(j*.8643+.017*sin(t+j))%1
    ctx.fillStyle='rgba(138,211,255,'+(.12+.24*(.5+.5*sin(t+j)))+')'
    const d=j%6===1?1.65:.75
    ctx.fillRect((u-.5)*w*1.2,(v-.5)*h*1.6,d,d)
 }
 function point(u,offset){
   const rp=exp(-98*(u-focus)**2)
   const a=15.83*u+t+offset+turn*1.4+rp*.65
   const radius=r*(1+.16*cos(u*9-t*.38)+rp*(mouse.down?.45:.13))
   const depth=sin(a)
   const x=u*w+radius*.22*depth
   const y=cos(a)*radius+.096*h*sin(u*6+t*.42)
   return {x,y,depth}
 }
 for(let j=0;j<total;j++){
   const u=1.33*(j/(total-1)-.5)
   const pair=[point(u,0),point(u,PI)]
   pair.forEach((p,i)=>nodes.push({...p,hue:i?'247,152,107':'78,221,254',u,i}))
   if(j%3===0){
     const [a,b]=pair
     const tint=ctx.createLinearGradient(a.x,a.y,b.x,b.y)
     tint.addColorStop(0,'#63dfffaf');tint.addColorStop(.5,'#aeaeffa6');tint.addColorStop(1,'#ff986fb8')
     ctx.strokeStyle=tint;ctx.lineWidth=.88
     ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()
     for(let i=1;i<=8;i++){
       ctx.fillStyle=i<=4?'#8bccff89':'#ffb59889'
       ctx.beginPath();ctx.arc(a.x+(b.x-a.x)*i/9,a.y+(b.y-a.y)*i/9,1.55,0,PI*2);ctx.fill()
     }
   }
 }
 ctx.globalCompositeOperation='lighter'
 for(let k=0;k<2;k++)for(let l=-2;l<=2;l++){
   ctx.beginPath()
   for(let j=0;j<=220;j++){
     const u=(j/220-.5)*1.35
     const p=point(u,k*PI+l*.072)
     ctx.lineTo(p.x,p.y+l*1.57)
   }
   ctx.lineWidth=l===0?1.6:.54
   ctx.strokeStyle=k?'#ffa06680':'#62ceff80';ctx.stroke()
 }
 nodes.sort((a,b)=>a.depth-b.depth)
 for(const {x,y,depth,hue}of nodes){
   const d=(depth+1)*.5,R=(1.23+d*2.34)*Math.min(1.3,w/840)
   const g=ctx.createRadialGradient(x,y,0,x,y,R*5.5)
   g.addColorStop(0,'rgba('+hue+','+(.15+.48*d)+')');g.addColorStop(1,'rgba('+hue+',0)')
   ctx.fillStyle=g;ctx.fillRect(x-R*5.5,y-R*5.5,R*11,R*11)
   ctx.fillStyle='rgba('+hue+','+(.35+d*.62)+')'
   ctx.beginPath();ctx.arc(x,y,R,0,PI*2);ctx.fill()
 }
 ctx.restore()
}
