"""The music of the title and the menu: python3 native/sound/music.py TAKE.mp3

Cuts 32 bars at 110 beats a minute, so that the end runs into the beginning. A
bit of the loop lies in front of it and after it, since browsers put different
amounts of silence before an MP3. Needs numpy and ffmpeg.
"""
import subprocess,sys,numpy as np
RATE=44100;LOOP=round(32*4*60/110*RATE);LEAD=RATE//10;LEVEL=-16.
take=sys.argv[1];out=sys.argv[2] if len(sys.argv)>2 else 'dist/art/meny.mp3'
raw=subprocess.run(['ffmpeg','-v','error','-i',take,'-f','f32le','-ac','2','-ar',str(RATE),'-'],capture_output=True,check=True).stdout
x=np.frombuffer(raw,np.float32).reshape(-1,2).astype(float);loop=x[:LOOP].copy()
# What rings on after the last beat fades away under the first one.
n=int(.09*RATE);fade=np.linspace(1,0,n)[:,None]**2;loop[:n]+=x[LOOP:LOOP+n]*fade
k=int(.003*RATE);loop[:k]=loop[:k]*np.linspace(0,1,k)[:,None]+x[LOOP:LOOP+k]*np.linspace(1,0,k)[:,None]*(1-fade[:k])
whole=np.concatenate([loop[-LEAD:],loop,loop[:3*LEAD]])
said=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ac','2','-ar',str(RATE),'-i','-','-af','ebur128','-f','null','-'],input=whole.astype(np.float32).tobytes(),capture_output=True).stderr.decode()
now=float(said.split('I:')[-1].split('LUFS')[0]);whole*=10**((LEVEL-now)/20)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(RATE),'-i','-','-map_metadata','-1','-c:a','libmp3lame','-b:a','128k',out],input=whole.astype(np.float32).tobytes(),check=True)
print(out,f'{now:.1f} -> {LEVEL} LUFS, peak {abs(whole).max():.2f}, joint {abs(loop[0]-loop[-1]).max():.3f}')
