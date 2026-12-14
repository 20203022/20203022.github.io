"""A procedural landscape film. python film.py --proof, or python film.py."""
from pathlib import Path
import sys,os,tempfile,subprocess
import numpy as np
from PIL import Image,ImageDraw,ImageFont
import moderngl as gl
import imageio_ffmpeg
from scenes import Scene,rgb

here=Path(__file__).resolve().parent
out=here.parents[1]/'frontend/public/worlds'
proof='--proof' in sys.argv
W,H=(768,340) if proof else (1920,848)
ctx=gl.create_standalone_context(require=330)
def source(name):return (here/name).read_text('utf-8-sig')
quad="""#version 330
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(2.*uv-1.,1.,1.);}
"""
mesh=ctx.program(vertex_shader=source('scene.vert'),fragment_shader=source('scene.frag'))
sky=ctx.program(vertex_shader=quad,fragment_shader=source('sky.frag'))
post=ctx.program(vertex_shader=quad,fragment_shader=source('post.frag'))
full=ctx.vertex_array(sky,[]);screen=ctx.vertex_array(post,[])
def buffer():
    t=ctx.texture((W,H),3,dtype='f2')
    t.repeat_x=False;t.repeat_y=False
    return ctx.framebuffer(t,ctx.depth_renderbuffer((W,H))),t
ref,mirror=buffer()
main,raw=buffer()
output=ctx.simple_framebuffer((W,H))
def norm(v):return v/np.linalg.norm(v)
def uniforms(p,**values):
    for k,v in values.items():
        if k in p:p[k].value=tuple(v) if isinstance(v,np.ndarray) else v
def mix(a,b,t):return np.array(a)*(1-t)+np.array(b)*t

# Camera rail, focal length, horizon, sky, sun, shadow and title.
shots=[
 ([-18,9,82],[10,19,50],[6,14,-80],[22,13,-96],1.34,'c5b598','619fb1',[.31,.18,-1],'0a3943','山河有信','CHINA  /  A JOURNEY IN LIGHT'),
 ([24,86,56],[6,81,9],[-4,62,-39],[-5,65,-64],1.11,'edbf8d','86a7c9',[.38,.15,-1],'202c39','长城','THE GREAT WALL'),
 ([-52,6,78],[-15,11,69],[2,14,-31],[6,15,-37],1.23,'e4a677','5a889e',[-.15,.175,-1],'193450','江南','SOUTH OF THE YANGTZE'),
 ([69,70,129],[21,55,87],[7,0,-47],[-25,0,-79],1.18,'d7ca8e','79a99f',[-.2,.2,-1],'112636','梯田','RICE TERRACES'),
 ([-67,27,85],[56,35,113],[-60,24,-62],[35,19,-28],1.34,'bee2f0','4b98db',[.46,.38,-1],'0a2547','飞驰','ACROSS THE WATER'),
 ([-76,38,246],[41,21,218],[1,64,-37],[4,66,-40],1.05,'d48089','102058',[-.61,.067,-1],'0a1545','浦江','SHANGHAI'),
 ([-30,26,63],[4,40,30],[1,19,-20],[11,32,-25],1.05,'763748','0b0f2d',[.33,.36,-1],'091934','灯火','TEN THOUSAND LIGHTS'),
 ([18,55,107],[13,37,62],[-2,36,-58],[-17,22,-70],1.15,'f2bb86','c76350',[-.37,.20,-1],'103559','中国','C H I N A')
]
def draw(k,t,m,vao,flip=False):
    start,end,aim,aim2,f,fc,sc,sun,dark,*_=shots[k]
    eye=mix(start,end,m);target=mix(aim,aim2,m)
    forward=norm(target-eye);side=norm(np.cross(forward,[0.,1.,0.]));up=np.cross(side,forward)
    if flip:
        for v in [eye,forward,side,up]:v[1]*=-1
    view=np.eye(4);view[:3,:3]=[side,up,-forward];view[:3,3]=-view[:3,:3]@eye
    proj=np.array([[2*f*H/W,0,0,0],[0,2*f,0,0],[0,0,-1.0002,-.2],[0,0,-1,0]])
    light=norm(np.array(sun))
    common=dict(eye=eye,light=light,scene=k,sec=t,fog=rgb(fc))
    fb=ref if flip else main
    fb.use();fb.clear(0,0,0,1,depth=1)
    ctx.disable(gl.DEPTH_TEST)
    (raw if flip else mirror).use(location=1)
    uniforms(sky,**common,fwd=forward,rightDir=side,upDir=up,focal=f,high=rgb(sc),mirror=1,water=int(not flip and k not in [1,3]))
    full.render(vertices=3)
    uniforms(mesh,**common,move=m,shadow=rgb(dark))
    mesh['vp'].write((proj@view).T.astype('f4').tobytes())
    ctx.enable(gl.DEPTH_TEST);vao.render()
def frame(k,t,vao):
    m=t/6.
    if k not in [1,3]:draw(k,t,m,vao,True)
    draw(k,t,m,vao)
    output.use();ctx.disable(gl.DEPTH_TEST)
    raw.use(location=0)
    uniforms(post,rawScene=0,sec=t,scene=k,resolution=(W,H))
    screen.render(vertices=3)
    im=Image.frombytes('RGB',(W,H),output.read(components=3,alignment=1),'raw','RGB',0,-1)
    return im
def vaoFor(k):
    scene=Scene(k);data=scene.buffer()
    vbo=ctx.buffer(data.tobytes())
    return vbo,ctx.vertex_array(mesh,[(vbo,'3f 4f','pos','material')])
if __name__=='__main__' and proof:
    sheet=Image.new('RGB',(W*2,H*4))
    for k in range(8):
        b,v=vaoFor(k)
        sheet.paste(frame(k,3.12,v),(W*(k%2),H*(k//2)))
        b.release();v.release()
    sheet.save('board.jpg',quality=93)

# Titles are set over original rendered frames, with separate typography passes.
from functools import lru_cache
@lru_cache(None)
def font(f,size):
    return ImageFont.truetype(str(Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts'/f),size)
def captions(im,k,t,cover=False):
    draw=ImageDraw.Draw(im,'RGBA')
    a=min(1,max(0,(t-.23)*1.52),max(0,(5.65-t)*1.65)) if not cover else 1.
    def label(text,x,y,sz,spacing=0.,family='simkai.ttf',alpha=a):
        face=font(family,round(sz*H))
        sp=spacing*H
        px=x*W;py=y*H
        for char in text:
            draw.text((px+1,py+2),char,font=face,anchor='ls',fill=(14,20,24,int(alpha*98)),stroke_width=2,stroke_fill=(0,0,0,int(alpha*17)))
            draw.text((px,py),char,font=face,anchor='ls',fill=(255,249,224,int(255*alpha)))
            px+=face.getlength(char)+sp
    if k in [0,7] or cover:
        start=.092 if not cover else .064
        title='山河有信' if k==0 or cover else '中 国'
        label(title,start,.506,.137,.007)
        label('CHINA     /     A JOURNEY IN LIGHT' if len(title)>3 else 'C H I N A',start+.008,.589,.019,.005,'arial.ttf')
        x=int(start*W+(.59 if len(title)>3 else .38)*H)
        y=int(.385*H)
        draw.rounded_rectangle((x,y,x+.041*H,y+.084*H),radius=4,fill=(187,36,22,int(244*a)))
        for i,ch in enumerate('山河'):label(ch,x/W+.001,y/H+.037*(i+1),.035)
        if k==7 and not cover:label('A DIGITAL FILM BY YANG FENG',start+.008,.839,.018,.005,'arial.ttf')
    else:
        label(shots[k][-2],.067,.805,.086,.004)
        label('0'+str(k)+'     /     '+shots[k][-1],.071,.877,.018,.004,'arial.ttf')
    return im
if __name__=='__main__' and not proof:
    from music import score
    with tempfile.TemporaryDirectory() as temp:
        audio=Path(temp)/'original.wav'
        score(audio)
        encoder=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-f','rawvideo','-s',f'{W}x{H}','-pix_fmt','rgb24','-r','24','-i','-','-i',str(audio),'-vf','fade=t=in:st=0:d=0.85,fade=t=out:st=47:d=1','-pix_fmt','yuv420p','-c:v','libx264','-preset','medium','-crf','18','-maxrate','6500k','-bufsize','9M','-c:a','aac','-b:a','192k','-movflags','+faststart',str(out/'china.mp4')],stdin=subprocess.PIPE)
        for k in range(8):
            b,v=vaoFor(k)
            if k==1:captions(frame(k,4.1,v),k,4.1,True).save(out/'china.webp',quality=93)
            for i in range(144):
                t=i/24.
                data=captions(frame(k,t,v),k,t).tobytes()
                encoder.stdin.write(data)
            v.release();b.release();print(k+1,'/ 8',flush=True)
        encoder.stdin.close()
        if encoder.wait():raise RuntimeError('Encoding failed')
