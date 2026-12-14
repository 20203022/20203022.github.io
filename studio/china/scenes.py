"""Procedural sets. Y is vertical, the camera looks down -Z."""
import numpy as np
from math import sin,cos,pi,atan2,hypot
from random import Random
import functools
tau=2*pi
@functools.lru_cache(None)
def rgb(s):
    return tuple(int(s[i:i+2],16)/255 for i in [0,2,4])

class Scene:
    def __init__(self,k):
        self.k=k
        self.chunks=[]
        self.vertices=[]
        self.r=Random(k+1347)
        self.sea=k not in (1,3)
        self.terrain()
        if k==1:self.wall()
        if k in (2,6):self.lake()
        if k in (0,7):
            self.junk(23 if not k else -13,0,-41,1.12)
            self.junk(-33 if not k else 37,0,-118,.87)
        if k==4:self.bridge()
        if k==5:self.city()
        for j in range(17 if k!=6 else 0):
            x=self.r.uniform(-43,18)
            y=self.r.uniform(15,22) if k not in (0,1,3) else self.r.uniform(44,61)
            if k==5:y+=60
            z=-self.r.uniform(12,118)
            for s in (-1,1):
                self.tri((x,y,z),(x+s*1.5,y+.48,z+.34),(x+s*.35,y+.13,z+.59),'12212b',8)
    def tri(self,a,b,c,color,m=0):
        attr=(*rgb(color),m)
        self.vertices.extend([(*p,*attr) for p in (a,b,c)])
    def quad(self,a,b,c,d,color,m=0):
        self.tri(a,b,c,color,m);self.tri(c,d,a,color,m)
    def box(self,x,y,z,a,b,c,color,m=0,ang=0):
        co,si=cos(ang),sin(ang)
        def corner(i,j,k):
            return x+i*a*.5*co-k*c*.5*si,y+j*b*.5,z+i*a*.5*si+k*c*.5*co
        ring=[(1,1),(-1,1),(-1,-1),(1,-1)]
        for h in [-1,1]:self.quad(*[corner(i,h,l) for i,l in ring],color,m)
        for (i,j),(n,l) in zip(ring,ring[1:]+ring[:1]):
            self.quad(corner(i,-1,j),corner(n,-1,l),corner(n,1,l),corner(i,1,j),color,m)
    def post(self,x,y,z,r,R,h,c,m=0,n=12,skew=0):
        for i in range(n):
            a=tau*i/n;b=tau*(i+1)/n
            def point(rad,t,u):return x+skew*u+rad*cos(t),y+h*u,z+rad*sin(t)
            self.quad(point(r,a,0),point(r,b,0),point(R,b,1),point(R,a,1),c,m)
            if R:self.tri(point(R,a,1),point(R,b,1),(x+skew,y+h,z),c,m)
    def mesh(self,x,y,z,color,m):
        a=np.stack((x,y,z),axis=-1)
        p=np.stack([a[1:,1:],a[1:,:-1],a[:-1,:-1],a[:-1,:-1],a[:-1,1:],a[1:,1:]],axis=-2).reshape(-1,3)
        data=np.empty((len(p),7),'f4')
        data[:,:3]=p;data[:,3:]=(*rgb(color),m)
        self.chunks.append(data)
    def buffer(self):
        return np.concatenate(self.chunks+[np.array(self.vertices,dtype='f4')])
    def terrain(self):
        k=self.k;r=self.r
        # Distant peaks use successively smaller ridges, with a separate fog layer in the shader.
        for j in range(8):
            x=np.linspace(-1050,1050,1350)
            y=30+8*j+(17+4*j)*np.sin(.021*x+7*j)+12*np.sin(.065*x+3*j)+4*np.sin(.21*x)+2*np.sin(x)
            if k==5:y*=.28
            self.mesh(np.array([x,x]),np.array([x*0-22,y]),np.array([x*0-370-42*j]*2),'234752',1)
        if k==5:return
        if k in (1,3):
            a=np.linspace(-410,410,660);b=np.linspace(-345,96,490)
            X,Z=np.meshgrid(a,b)
            Y=self.relief(X,Z)
            self.mesh(X,Y,Z,'5d7750',4 if k==3 else 1)
            if k==1:
                for _ in range(2700):
                    x=r.uniform(-140,140);z=r.uniform(-155,48)
                    if abs(x-self.ridge(z))<6:continue
                    h=float(self.relief(x,z))
                    self.post(x,h-.5,z,r.uniform(.45,1.8),0,r.uniform(2,6),'1e4535',1,4)
            return
        for i in range(96):
            sign=1 if i%2 else -1
            z=32-i*4.35
            rad=r.uniform(17,52)
            x=sign*(rad+39+r.random()*max(30,-z*1.32))
            if i>60:x*=.68
            if k in (2,4,6) and z>-115:continue
            H=r.uniform(.5,1.32)*rad*(2.1 if k in (0,7) else .95)
            seed=i*19.756
            A,V=np.meshgrid(np.linspace(0,tau,53),np.linspace(0,1,36))
            width=(1.-V**(2.5 if k in (0,7) else 1.1))**.55
            width*=1+.15*np.sin(4*A+seed+V)+.105*np.cos(6*A+3*V)+.04*np.cos(17*A+seed)+.012*np.sin(21*V+27*A)
            X=x+rad*(width*np.cos(A)+.16*V)
            Z=z+rad*(width*np.sin(A)+.13*V)
            Y=V*H*(1+.06*np.sin(X*.36+seed)+.03*np.cos(Z*.72)+.012*np.cos(X*1.5)) -2
            self.mesh(X,Y,Z,'285144' if k!=7 else '385468',1)
        if k in (0,7):
            for sign in (-1,1):
                for j in range(210):
                    z=-r.random()*195;x=sign*(62+16*sin(z*.057)+r.random()*8)
                    self.post(x,-2,z,5,0,r.uniform(3,14),'173937',1,6)
    def ridge(self,z):
        return 13*np.sin(z*.057)+.024*z
    def relief(self,x,z):
        if self.k==3:
            return 9+10*np.cos(x*.052+np.sin(z*.051))+10*np.sin(.049*z-.3)+5*np.sin(.085*x+.042*z)+1.4*np.sin(x*.19+z*.23)-.12*z
        dist=x-self.ridge(z)
        return 12+46*np.exp(-(dist/34)**2)+7*np.cos(z*.116)+5*np.sin(.061*z)+4*np.sin(x*.097+z*.03)+2*np.cos(z*.32+x*.25)*np.minimum(1,np.abs(dist)/28)-z*.11
    def wall(self):
        def wallPoint(z,x,y):
            a=float(self.ridge(z))
            return (x+a,y+float(self.relief(a,z)),z)
        for i in range(400):
            z=50-i
            for x in [-3.1,3.1]:
                self.quad(wallPoint(z,x,-12),wallPoint(z-1,x,-12),wallPoint(z-1,x,3.2),wallPoint(z,x,3.2),'91836e',2)
                if i%2==0:self.box(*wallPoint(z-.5,x,3.62),.72,.84,1.05,'766b5b',2)
            self.quad(wallPoint(z,-3,2),wallPoint(z-1,-3,2),wallPoint(z-1,3,2),wallPoint(z,3,2),'b0a28c',2)
            for x in (-2.82,2.82):
                self.quad(wallPoint(z,x,2),wallPoint(z-1,x,2),wallPoint(z-1,x,3.25),wallPoint(z,x,3.25),'b1a18b',2)
                self.quad(wallPoint(z,x,3.25),wallPoint(z-1,x,3.25),wallPoint(z-1,x*1.13,3.25),wallPoint(z,x*1.13,3.25),'c2b199',2)
            if i%61==27:
                a,b,c=wallPoint(z,0,0)
                self.box(a,b-3,c,11,19,11,'9c8b6c',2)
                self.box(a,b+6.5,c,11.7,.8,11.7,'bbae93',2)
                self.box(a,b+8,c,9.6,4,9.6,'a7987a',2)
                self.box(a,b+10,c,10.6,.45,10.6,'494644',2)
                for j in range(-2,3):
                    for sign in [-1,1]:
                        self.box(a+j*2,b+10.6,c+sign*4.86,1.24,1.05,.9,'aa9673',2)
                        self.box(a+sign*4.86,b+10.6,c+j*2,.9,1.05,1.24,'aa9673',2)
                for j in range(-1,2):
                    self.box(a+j*2.85,b+8,c+4.81,1.05,1.85,.1,'171720')
                    for sign in (-1,1):self.box(a+sign*4.82,b+8,c+j*2.85,.1,1.85,1.05,'171720')
                self.box(a,b+3,c+5.52,2.35,3.8,.2,'171720')
                self.post(a,b+4.8,c+5.6,1.1,0,1.1,'262525',0,12)
    def roof(self,x,y,z,r,night=False):
        n=8
        for j in range(n):
            for k in range(6):
                def node(i,t):
                    a=tau*(j+i/6)/n
                    return x+r*t*cos(a),y+r*(.74*(1-t)**2+.195*(i/3-1)**4*t*t),z+r*t*sin(a)
                for a,b in [(.22,.41),(.41,.66),(.66,1)]:
                    self.quad(node(k,a),node(k+1,a),node(k+1,b),node(k,b),'20313e')
                self.quad(node(k,1),node(k+1,1),node(k+1,.96),node(k,.96),'e1883a',3 if night else 0)
                self.quad(node(k,1),node(k+1,1),(x,y-.075*r,z),(x,y-.075*r,z),'532520')
    def junk(self,x,y,z,s):
        self.box(x,y+.5*s,z,s*10,s*.95,s*2,'371d1d',9)
        self.post(x,y,z,.13*s,.1*s,s*11,'633a2c',9)
        for i in range(6):
            self.quad((x-3*s,y+(1.6+i*1.5)*s,z),(x+2.5*s,y+(1.6+i*1.5)*s,z),(x+(2.4-i*.15)*s,y+(3+i*1.5)*s,z-.4),(x-(3-i*.15)*s,y+(3+i*1.5)*s,z-.4),'b54a2d',9)
    def lake(self):
        night=self.k==6
        x=28;z=-43
        self.post(x,-1,z,32,23,3,'253f37',0,24)
        for j in range(7):
            y=2+6*j;r=11.4-j*.93
            self.post(x,y,z,r*.6,r*.6,5.1,'812320',0,8)
            self.post(x,y+1,z,r*.62,r*.62,2.25,'ff9d38',3,8)
            self.post(x,y+.25,z,r*.8,r*.8,.34,'422320',0,8)
            for a in np.arange(24)*tau/24:self.post(x+r*.62*cos(a),y,z+r*.62*sin(a),.27,.27,5.2,'5b1d16',0,5)
            self.roof(x,y+4.6,z,r,night)
        self.post(x,43,z,1.12,.08,9,'b58142',0,8)
        for i in range(6):self.post(x,46+i*.8,z,.87-i*.09,.52,.43,'f5942d',3)
        for i in range(85):
            a=self.r.random()*tau;r=self.r.uniform(11,24)
            self.post(x+r*cos(a),1,z+r*sin(a),self.r.uniform(1.6,4.6),0,self.r.uniform(3,12),'183938',1,6)
        for side in [-1,1]:
            for i in range(26):
                px=side*(i*9+12);pz=-95-self.r.random()*25
                self.box(px,3,pz,9,6,8,'d9c196')
                self.box(px,3,pz+4,8,2.2,.1,'ffb451',3)
                self.roof(px,6,pz,7,night)
        self.junk(-22,0,-1,.96)
        self.junk(3,0,-60,.6)
        if night:
            for j in range(340):
                x=self.r.uniform(-106,106);y=self.r.uniform(1,94);z=self.r.uniform(-125,31)
                self.post(x,y,z,.52,.79,1.44,'ff6923',7,7)
                self.post(x,y-.1,z,.32,.45,.49,'ffe77b',7,7)

    def bridge(self):
        for x in range(-275,277,26):
            for z in (-5,5):
                self.box(x,8,z,2,19,1.8,'ccd5d0')
        self.box(0,17.6,0,660,2.8,13,'58707c')
        self.box(0,18.9,0,660,.26,13.4,'f6e6cd')
        for i in range(-260,260,4):
            self.box(i,19.4,6.5,.17,.93,.2,'22384e')
        self.box(0,19.88,6.5,655,.18,.21,'f5f5ed')
        for base in [-68,89]:
            for z in [-5,5]:
                self.box(base,39,z,2.7,76,2.7,'fff7e7')
                self.box(base,35,z,4,5,4,'9b383c')
                for direction in (-1,1):
                    for i in range(1,17):
                        x=base+i*direction*4.3
                        y=57+i*1.15
                        self.quad((base-.11,y,z),(base+.11,y,z),(x+.18,19,z),(x-.18,19,z),'ddd8cc')
            self.box(base,70,0,2.8,2.8,11,'cdd8d3')
            self.box(base,25,0,2.8,2.8,11,'cdd8d3')
        for i in range(8):
            x=-i*18
            self.box(x,20.97,2,17.85,3.9,3.6,'fffdf2',6)
            self.box(x,21.32,3.82,17.4,1.31,.14,'172e43',6)
            self.box(x,19.98,3.84,17.7,.33,.13,'2972bd',6)
            for j in range(9):self.box(x-8+j*2,21.3,3.92,.39,1.4,.01,'ecedfa',6)
        self.quad((8,19.1,3.77),(8,22.9,3.77),(12,22.38,3.77),(18,19.12,3.77),'ffffff',6)
        self.quad((10,22.7,3.82),(12,22.43,3.82),(16,20.19,3.82),(13,20.45,3.82),'152339',6)
        self.quad((8,22.9,.2),(8,22.9,3.77),(18,19.12,3.77),(18,19.12,.2),'e2ebeb',6)
        for i in range(3): self.junk(-4-40*i,0,-68*i-15,.6)
    def city(self):
        r=self.r
        for j in range(4):
            for i in range(-26,27):
                x=i*15+r.random()*5
                z=-40-j*39-r.random()*16
                if abs(x+48)<15 or abs(x-40)<43:continue
                h=r.uniform(14,59)+j*9
                self.box(x,h/2,z,13,h,14,'1d344a',5)
                self.box(x,h,z,13.2,1,14.3,r.choice(['ff8863','ffdb82','50dbff','8b9bfb']),3)
        self.box(0,2,-115,940,5,190,'223547')
        for i in range(-135,136):
            self.box(i*3,5,-20,.8,1.1,.9,'ffbe69',3)
        for i in range(-7,8):
            self.box(i*29,10,-32,27,13,12,'0a2338',5)
            self.box(i*29,16.5,-32,27,.46,12.1,'f18636',3)
        # A twisting tower, a stepped spire and an aperture in the skyline.
        for i in range(52):
            a=i*.035
            self.box(42,5+i*3,-80,25-i*.18,3.1,24-i*.18,'244a63',5,a)
            self.box(42,6.56+i*3,-80,25-i*.18,.14,24-i*.18,'5ad9ff',3,a)
        for i in range(12):
            self.box(14,10+i*8,-46,19-i*1.21,9,18-i*1.1,'284862',5)
            self.box(14,14+i*8,-46,19-i*1.21,.55,18-i*1.1,'ffcf86',3)
        self.box(14,103,-46,.5,17,.4,'f6dfaa',3)
        self.box(68,55,-70,16,110,19,'22495e',5)
        for i in [-7,7]:self.box(68+i,119,-70,2,19,19,'61ceff',3)
        self.box(68,129,-70,16,2,19,'80dfff',3)
        x=-51;z=-36
        for i in [-1,1]:
            self.post(x+16*i,3,z,3,1.8,32,'ceb3b9',0,12,-16*i)
        self.post(x,4,z,4,2,109,'b7becd')
        self.post(x,103,z,1.4,.23,33,'ffcdd8',3)
        for y,rad in [(34,13),(87,8.9),(110,3)]:
            for i in range(18):
                a=pi*i/18;b=pi*(i+1)/18
                self.post(x,y-rad*cos(a),z,rad*sin(a),rad*sin(b),rad*(cos(a)-cos(b)),'ff426f' if i%3 else '831634',3 if i%3 else 0,28)
        for i in range(7):
            x=-144+48*i
            self.box(x,1,-r.random()*12,10,1,3,'ffb54f',9)
