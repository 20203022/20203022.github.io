"""Original pentatonic score. 8 phrases of 8 beats at 80 bpm."""
import numpy as np, wave
rate=48000
beat=.75
def score(path):
    sound=np.zeros((48*rate,2))
    rng=np.random.default_rng(2026)
    def clock(seconds):return np.arange(int(rate*seconds))/rate
    def mix(offset,s,pan=0.):
        a=int(rate*offset);n=min(len(s),len(sound)-a)
        if n>0:sound[a:a+n]+=s[:n,None]*np.sqrt([1-pan,1+pan])
    def hz(n):return 440*2**((n-69)/12)
    def string(n,start,level,pan):
        t=clock(3.1)
        f=hz(n)
        y=0
        for i in range(1,9):
            phase=6.283185*f*i*(t+.00013*np.sin(t*19)+.0012*(1-np.exp(-t*11)))*np.sqrt(1+.00009*i*i)
            y+=np.sin(phase)*np.exp(-t*(1.4+i*.53))*np.sin(.44*i)/i
        y*=level*np.minimum(1,t*250)
        mix(start,y,pan);mix(start+.375,y*.23,-pan)
    def wind(n,start,duration,level):
        t=clock(duration+.38)
        phase=6.283185*hz(n)*(t+.00045*np.exp(-t*60)+.00018*np.sin(29*t)*np.minimum(1,2*t))
        breath=np.convolve(rng.normal(0,.09,len(t)),np.ones(9)/9,'same')
        s=np.sin(phase)+.2*np.sin(phase*2)+.14*np.cos(phase*3)+breath
        mix(start,s*level*np.minimum(1,t*11)*np.minimum(1,np.maximum(0,(duration+.38-t)*2.25)),-.14)
    def pad(n,start,level):
        t=clock(7.5)
        for sign in [-1,1]:
            p=6.283185*hz(n)*(t*(1+sign*.002)+.00021*np.sin(12*t))
            y=(np.sin(p)+.29*np.sin(2*p)+.18*np.sin(3*p)+.11*np.sin(4*p))*(np.sin(np.pi*t/7.5)**.8)
            mix(start,y*level,sign*.6)
    def drum(start,level):
        t=clock(1.8)
        hit=np.sin(6.283185*(48*t+2.9*(1-np.exp(-t*23))))+.3*np.sin(6.283185*86*t)+.24*rng.normal(size=len(t))*np.exp(-t*48)
        mix(start,hit*np.exp(-t*4.5)*np.minimum(1,t*300)*level)
    phrases=[[62,64,69,71,69,66,64,62],[57,59,62,64,66,69,71,76],[69,71,76,78,76,74,71,69],[64,66,69,62,64,59,57,54],
             [50,57,62,66,69,71,74,76],[52,59,64,69,71,76,78,81],[74,76,81,83,81,78,76,74],[71,69,66,64,62,57,62,74]]
    roots=[38,35,31,33,35,40,31,38]
    for k,notes in enumerate(phrases):
        b=k*6
        for j,delta in enumerate([0,7,12,19]):pad(roots[k]+delta,b,.051 if not j else .028)
        for j,n in enumerate(notes):
            if k==7 and j>4:break
            st=b+j*beat
            if k in (0,2,3,6,7) and j in [0,2,4]:wind(n+(12 if n<61 else 0),st,1.12,.09)
            string(n,st,.204,.45 if j%2 else -.34)
            if k in (1,4,5,6):
                string(n-12,st+.375,.15,.1)
                if j%2==0:drum(st,.29)
                if k in (4,5):drum(st+.555,.094)
        if k in [0,2,7]:drum(b,.24)
        if k<7:
            t=clock(2.7)
            mix(b+3.38,np.convolve(rng.normal(size=len(t)),np.ones(28)/28,'same')*.26*np.sin(t*np.pi/2.7)**2)
    for j in range(6):string([50,57,62,66,69,74][j],45+j*.06,.13,0)
    for dt,vol in [(.107,.19),(.183,.13),(.237,.11),(.37,.075),(.521,.07)]:
        d=int(dt*rate);sound[d:]+=vol*sound[:-d,::-1]
    sound=np.tanh(sound*1.55)
    sound[-2*rate:]*=np.linspace(1,0,2*rate)[:,None]
    with wave.open(str(path),'wb') as f:
        f.setnchannels(2);f.setframerate(rate);f.setsampwidth(2);f.writeframes((sound*30500).astype('<i2').tobytes())
