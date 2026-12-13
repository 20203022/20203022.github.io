// Scene renderers use a seeded layout, shared by the covers and the live stage.
const tau = Math.PI * 2
const {sin, cos, PI, pow, abs} = Math
function seed(initial){
  let v=initial
  return ()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296}
}
const random=seed(299)
const stars=Array.from({length:360},()=>[random(),random(),random()])
const dust=Array.from({length:9500},(_,i)=>{
  const r=.041+pow(random(),1.7)*.96
  return [r, i%4*tau/4 + r*5.1 + (random()-.5)*(.25+.52*random())+(random()>.8?random()*tau:0),
    (random()+random()+random()-1.5)*(.07+.07*(1-r)), random(), random()]
})
function glow(ctx,x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function sky(ctx,w,h,color,amount=1){
  ctx.globalCompositeOperation='source-over'
  ctx.fillStyle=color;ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#d8eaff'
  for(const [x,y,r]of stars){
    ctx.globalAlpha=.18+r*.62;ctx.fillRect(w*x,h*y*amount,1.7*r,1.7*r)
  }
  ctx.globalAlpha=1
}
export function galaxy(ctx,w,h,t,s){
  sky(ctx,w,h,'#040719')
  const cx=w*.5,cy=h*.5,R=Math.min(w*.49,h*.77)
  const tilt=.54+s.y*.48,spin=t*.115+s.x*1.8,bank=-.32+s.x*.28
  const st=sin(tilt),ct=cos(tilt),sb=sin(bank),cb=cos(bank)
  ctx.globalCompositeOperation='lighter'
  glow(ctx,cx,cy,R*1.2,'#192050')
  ctx.save();ctx.translate(cx,cy);ctx.rotate(bank);ctx.scale(1,Math.max(.16,abs(st)))
  glow(ctx,0,0,R,'#313586');glow(ctx,0,0,R*.43,'#bc4e36')
  ctx.restore()
  const colors=['#338bfd','#68dfff','#996dfd','#ff7b54','#ffcd93','#fff6e3']
  const limit=w<560?4800:9500
  for(let i=0;i<limit;i++){
    const [radius,angle,z,b,l]=dust[i]
    const pulse=s.impact>0?expFall((radius-s.impact*.6)*13)*.15:0
    const r=radius+pulse
    const a=angle+spin+.65*sin(t*.14)/(.35+radius)
    const x=r*cos(a),y=r*sin(a)
    const depth=y*ct-z*st,vertical=y*st+z*ct
    const scale=R*2.85/(2.85+depth)
    const px=cx+(x*cb-vertical*sb)*scale,py=cy+(x*sb+vertical*cb)*scale
    ctx.fillStyle=colors[radius<.29?3+i%3:l>.93?5:i%3]
    ctx.globalAlpha=.28+.65*b
    const size=(.45+pow(b,5)*2.2+pulse*14)*Math.max(.7,scale/355)
    ctx.fillRect(px,py,size,size)
  }
  ctx.globalAlpha=1
  glow(ctx,cx,cy,R*.27,'#ff9c4a');glow(ctx,cx,cy,R*.092,'#fffbea');glow(ctx,cx,cy,R*.04,'#fff')
  ctx.globalCompositeOperation='source-over'
}
function expFall(x){return Math.exp(-x*x)}
function neonSun(ctx,x,y,r){
  ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.clip()
  const g=ctx.createLinearGradient(0,y-r,0,y+r)
  g.addColorStop(0,'#fff3a1');g.addColorStop(.4,'#ff9252');g.addColorStop(1,'#fa1874')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,r*.85)
  for(let i=0;i<12;i++)ctx.fillRect(x-r,y-r*.15+r*.1*i,r*2,r*(.092-i*.005))
  ctx.restore()
}
export function highway(ctx,w,h,t,s){
  const horizon=h*.49,mid=w*.5
  sky(ctx,w,h,'#0a0729',.49)
  const g=ctx.createLinearGradient(0,0,0,horizon)
  g.addColorStop(0,'#160b4b00');g.addColorStop(.64,'#82329fd8');g.addColorStop(1,'#ff627b')
  ctx.fillStyle=g;ctx.fillRect(0,0,w,horizon)
  const sunX=mid-s.x*.053*w
  glow(ctx,sunX,h*.365,h*.44,'#ff4586')
  neonSun(ctx,sunX,h*.365,h*.225)
  for(let i=0;i<3;i++){
    ctx.beginPath();ctx.moveTo(0,horizon)
    for(let x=0;x<=w+6;x+=4){
      const u=x/w,v=u+t*.002+i
      const d=abs(u-.5)*2
      ctx.lineTo(x,horizon-h*(.04+.13*d+.07*sin(v*27)+.027*sin(v*73)+.016*cos(v*154))*(1-i*.13)*Math.min(1,3*d))
    }
    ctx.lineTo(w,horizon);ctx.closePath();ctx.fillStyle=['#73276a','#451768','#1d1053'][i];ctx.fill()
  }
  const line=(x,y,x1,y1,color,width=1)=>{
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x1,y1);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
  }
  const project=(z,col)=>{
    const u=1/z,edge=abs(col)
    const k=z+t*3.5
    const bend=(sin(k*.31)*.12+cos(k*.18)*.105)*w*u
    const hill=edge>2?(edge-2)*(.72+.32*cos(k*.77+col)+.17*cos(k*1.57)+.11*sin(col*4))*h*.52*u:0
    return [mid+u*col*w*.38-s.x*w*.4*u+bend,horizon+h*.73*u-hill]
  }
  const offset=t*3.5%1
  for(let i=54;i>0;i--){
    const z=Math.max(1,i-offset),next=i+1-offset
    if(z===next)continue
    for(let j=-10;j<10;j++){
      const a=project(z,j),b=project(z,j+1),c=project(next,j+1),d=project(next,j)
      const road=j>=-2&&j<2
      ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.lineTo(...d);ctx.closePath()
      ctx.fillStyle=road?'#150e35':(i+Math.floor(t*3.5)+j)%2===0?'#25124f':'#191049';ctx.fill()
      if(!road){
        ctx.strokeStyle=j<0?'#b72ba6':'#5c54ff';ctx.lineWidth=.76;ctx.stroke()
      }
    }
    for(const j of [-2,-1,0,1,2]){
      const edge=abs(j)===2
      if(!edge&&(i+Math.floor(t*3.5))%3!==0)continue
      const a=project(z,j),b=project(next,j)
      line(...a,...b,edge?'#f62494':'#8172ee',Math.max(.6,(edge?12:4)/z))
      if(edge)line(...a,...b,'#ffb7e9',Math.max(.4,3/z))
      if(edge&&(i+Math.floor(t*3.5))%4===0){
        const dy=h*.9/z
        line(...a,a[0],a[1]-dy,'#241b45',1+w*.012/z)
        line(...a,a[0],a[1]-dy,'#38ebff',1+w*.004/z)
        glow(ctx,a[0],a[1]-dy,h*.15/z,'#51faff')
      }
    }
  }
  ctx.fillStyle=ctx.createLinearGradient(0,horizon,0,horizon+h*.095)
  ctx.fillStyle.addColorStop(0,'#fa5d8c80');ctx.fillStyle.addColorStop(1,'#fa5d8c00')
  ctx.fillRect(0,horizon,w,h*.095)
}
export function synth(ctx,w,h,t,s){
  sky(ctx,w,h,'#080d23')
  ctx.globalCompositeOperation='lighter'
  glow(ctx,w*.25,h*.5,h*.8,'#00394a');glow(ctx,w*.82,h*.48,h*.9,'#3c0b50')
  const g=ctx.createLinearGradient(0,0,w,0)
  g.addColorStop(0,'#007c85');g.addColorStop(.24,'#41ffc9');g.addColorStop(.56,'#287bfc');g.addColorStop(.83,'#dd57ff');g.addColorStop(1,'#912054')
  const freq=5+(s.note??2)*.66
  ctx.strokeStyle=g
  for(let j=0;j<72;j++){
    const f=j/72
    ctx.beginPath()
    for(let k=0;k<=160;k++){
      const u=k/160
      const wave=sin(u*freq+t+f*3.1)*.24+cos(u*14-t*.77+f*5)*.16
      const pulse=s.impact>0?Math.exp(-s.impact*2)*.12*sin(33*u+t*3+f*5):0
      const y=h*(.5+(pulse+wave)*sin(u*PI)+.15*(f-.5)*sin(6*u+t*.7))
      ctx.lineTo(u*w,y)
    }
    ctx.globalAlpha=.32+.3*f;ctx.lineWidth=j%9===0?1.3:.72;ctx.stroke()
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
}
export const engines={highway,synth,galaxy}
