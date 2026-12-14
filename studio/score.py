"""Original 96 BPM stereo score for the TONE 01 visual study."""
import wave
from pathlib import Path
import numpy as np

RATE=48000
BEAT=60/96
def render(path:Path):
    mix=np.zeros((RATE*30,2))
    rng=np.random.default_rng(91)
    def layer(start, signal, pan=0.):
        offset=int(start*RATE)
        n=min(len(signal),len(mix)-offset)
        if n>0:
            mix[offset:offset+n]+=signal[:n,None]*np.array([1-pan,1+pan])**.5
    def time(n):return np.arange(int(RATE*n))/RATE
    def pad(start,note,strength,pan):
        t=time(5.7)
        f=440*2**((note-69)/12)
        for k in [-1,1]:
            phase=2*np.pi*(f*(1+k*.0017)*t+.018*np.sin(t*5))
            tone=np.sin(phase)+.38*np.sin(phase*2)+.14*np.cos(phase*3)
            layer(start,strength*tone*(1-np.exp(-t*1.6))*np.maximum(0,1-t/5.7)**1.4,pan*k)
    def ping(start,note,amp,pan):
        t=time(2.8)
        f=440*2**((note-69)/12)
        phase=2*np.pi*f*t
        signal=(np.sin(phase)+.34*np.sin(phase*2.004)*np.exp(-t*7)+.25*np.sin(3.02*phase)*np.exp(-t*10))*np.exp(-t*2.8)*np.minimum(1,t*70)
        layer(start,amp*signal,pan);layer(start+BEAT*.75,amp*signal*.25,-pan)
    def kick(start,amp):
        t=time(.78)
        layer(start,amp*np.sin(2*np.pi*(46*t+2.4*(1-np.exp(-t*41))))*np.exp(-t*7)*np.minimum(1,t*340))
    def breath(start,n,amp):
        t=time(n);noise=rng.standard_normal(len(t))
        noise=np.convolve(noise,np.ones(23)/23,mode='same')
        layer(start,noise*amp*np.sin(t*np.pi/n)**2*np.linspace(.1,1,len(t)),.32)
    for i,chord in enumerate([[33,52,59,64],[29,48,55,60],[36,52,55,62],[31,50,57,59],[29,48,57,64],[33,52,59,64]]):
        offset=i*5
        for j,n in enumerate(chord):
            pad(offset,n,.115 if not j else .039,.18*j)
        for j in range(8):
            if j%4==0 or (i in (2,3,4) and j%2==0):kick(offset+j*BEAT,.28 if i!=3 else .42)
            if (i==0 and j in [2,6]) or (i>0 and (i!=5 or j<3)):
                note=chord[[2,3,1,2,3,1,3,2][j]]+12
                ping(offset+j*BEAT,note,.068 if j%2 else .11,.46*(-1)**j)
            if i in (2,3,4):
                t=time(.13)
                hat=rng.standard_normal(len(t))*np.exp(-t*41)
                layer(offset+(j+.5)*BEAT,.028*hat,.55*(-1)**j)
        if i<5:breath(offset+3.15,2,.24)
    for hit in [0,5,10,15,18.75,23.75,26.25]:
        t=time(1.8)
        layer(hit,np.sin(2*np.pi*(36*t+5*(1-np.exp(-t*15))))*.27*np.exp(-t*2.7))
    ping(26.25,81,.16,.12)
    for delay,w in [(.177,.14),(.288,.095),(.522,.056)]:
        n=int(delay*RATE)
        mix[n:]+=w*mix[:-n,::-1]
    mix=np.tanh(mix*1.46)
    mix[:12000]*=np.linspace(0,1,12000)[:,None]
    mix[-96000:]*=np.linspace(1,0,96000)[:,None]
    with wave.open(str(path),'wb') as f:
        f.setnchannels(2);f.setframerate(RATE);f.setsampwidth(2)
        f.writeframes((mix*29600).astype('<i2').tobytes())
