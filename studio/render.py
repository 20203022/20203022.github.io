"""Render a 30 s procedural speaker concept film. Use --proof for a contact sheet."""
import subprocess,sys,tempfile,os
from pathlib import Path
import moderngl as gl
import imageio_ffmpeg
from PIL import Image,ImageDraw,ImageFont
from score import render
here=Path(__file__).resolve().parent
destination=here.parent/'frontend/public/showcase'
destination.mkdir(parents=True,exist_ok=True)
proof='--proof' in sys.argv
w,h=(816,360) if proof else (1920,848)
fps=24
ctx=gl.create_standalone_context(require=330)
program=ctx.program(vertex_shader="""#version 330
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID << 1) & 2,gl_VertexID & 2);
  uv=p;
  gl_Position=vec4(2.*p-1.,0.,1.);
}""",fragment_shader=(here/'tone.frag').read_text('utf-8-sig'))
program['res'].value=(w,h)
program['samples'].value=2 if proof else 5
vao=ctx.vertex_array(program,[])
fb=ctx.simple_framebuffer((w,h));fb.use()
fonts=Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts'
def stamp(im,t):
    draw=ImageDraw.Draw(im,'RGBA')
    def fade(a,b):return min(1,max(0,(t-a)*2.6),max(0,(b-t)*2.6))
    def typeface(text,x,y,size,alpha,space=0,style='arial',color='#fff7ee',align='left'):
        if alpha<=0:return
        f=ImageFont.truetype(str(fonts/(style+'.ttf')),max(6,round(size*h)))
        px=x*w;py=h*y
        if align=='center':px-=(sum(f.getlength(c) for c in text)+space*h*(len(text)-1))/2
        for c in text:
            draw.text((px,py),c,fill=color+('%02x'%int(255*alpha)),font=f,anchor='ls')
            px+=f.getlength(c)+h*space
    if t<5:
        a=fade(.45,4.75)
        typeface('YF    /    SOUND OBJECTS',.071,.163,.021,a,.004,'courbd')
        typeface('Before sound.',.071,.426,.088,a,-.004,'georgia')
        typeface('S T U D Y    0 1',.071,.509,.018,a,.003)
    elif t<10:
        a=fade(5.1,9.9)
        typeface('01   /   TEXTURE',.73,.147,.021,a,.004,'courbd')
    elif t<15:
        a=fade(10,14.98)
        typeface('02   /   ASSEMBLY',.065,.124,.021,a,.004,'courbd','#272220')
    elif t<18.75:
        typeface('03   /   PULSE',.07,.883,.021,fade(15,18.4),.004,'courbd')
    elif t<23.75:
        typeface('W A V E',.5,.523,.052,fade(19.1,23.65),.002,'arialbd',align='center')
    elif t>=26.25:
        a=fade(26.4,29.85)
        typeface('TONE',.086,.477,.146,a,-.006,'arialbd')
        typeface('01',.278,.397,.046,a,0,'arial','#ffa267')
        typeface('Sound takes shape.',.09,.58,.046,a,0,'georgia')
        typeface('YANG FENG    /    CONCEPT FILM',.09,.825,.017,a,.003,'courbd')
    return im
def frame(t):
    program['t'].value=t
    vao.render(mode=gl.TRIANGLES,vertices=3)
    image=Image.frombytes('RGB',(w,h),fb.read(components=3,alignment=1),'raw','RGB',0,-1)
    return stamp(image,t)
if proof:
    sheet=Image.new('RGB',(w*2,h*4))
    for i,t in enumerate([3.7,6,9.6,13.7,16.4,21,24.6,28.5]):
        sheet.paste(frame(t),(i%2*w,i//2*h))
    sheet.save('proof.jpg',quality=93)
else:
    with tempfile.TemporaryDirectory() as tmp:
        soundtrack=Path(tmp)/'music.wav'
        render(soundtrack)
        args=[imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-y','-f','rawvideo','-s',f'{w}x{h}','-pix_fmt','rgb24','-r',str(fps),'-i','-','-i',str(soundtrack),'-c:v','libx264','-preset','fast','-crf','17','-maxrate','7500k','-bufsize','10M','-pix_fmt','yuv420p','-movflags','+faststart','-c:a','aac','-b:a','192k','-shortest',str(destination/'tone.mp4')]
        proc=subprocess.Popen(args,stdin=subprocess.PIPE)
        for i in range(30*fps):
            im=frame(i/fps)
            if i==28*fps:im.save(destination/'tone.webp',quality=92)
            proc.stdin.write(im.tobytes())
            if i%120==0:print(i,flush=True)
        proc.stdin.close()
        if proc.wait():raise RuntimeError('Encoding failed')
