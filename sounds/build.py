"""Cuts the recordings into one file, sounds.bin: a JSON index, then MP3 data.
usage: python3 build.py META OGA MUSIC OUT
 META   the ogg folder of github.com/facebookincubator/Meta-open-sound (Oculus Audio Pack 01, CC BY 4.0)
 OGA    path prefix of the CC0 OpenGameArt mirrors, e.g. .../zuujis-cc0/opengameart
Loops are cross-faded and stored with a little of themselves on both ends, so that an MP3's padding never clicks."""
import json,struct,subprocess,sys,numpy as np
from scipy.signal import butter,sosfilt,lfilter,resample_poly
META,OGA,OUT=sys.argv[1:4];S=44100
def load(f,ch=1,a=0,b=None):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(S),'-f','f32le','-'],capture_output=True,check=True).stdout
    d=np.frombuffer(r,'f4').reshape(-1,ch).astype('f8');return d[int(a*S):int(b*S) if b else None]
M=lambda n,ch=1,a=0,b=None:load(f'{META}/{n}.ogg',ch,a,b)
O=lambda k,n,ch=1,a=0,b=None:load(f'{OGA}-{k}/{n}',ch,a,b)
def filt(d,kind,f,o=2):return sosfilt(butter(o,f,kind,fs=S,output='sos'),d,axis=0)
def peak(d,p=.89):return d*p/max(1e-6,abs(d).max())
def loud(d,rms=.13):
    d=d*rms/max(1e-6,d.std());return np.tanh(d*1.05)/1.05
def trim(d,th=.012):
    e=np.nonzero(abs(d).max(1)>th*abs(d).max())[0];a=max(0,e[0]-60);d=d[a:e[-1]+800].copy();n=min(len(d)//4,1200);d[-n:]*=np.linspace(1,0,n)[:,None];return d
def loop(d,x=.5):
    n=int(x*S);w=np.linspace(0,1,n)[:,None];body=d[:len(d)-n].copy();body[:n]=body[:n]*np.sqrt(w)+d[len(d)-n:]*np.sqrt(1-w);return body
def level(d,win=.4):
    """evens out slow swells, so that a short loop does not pulse"""
    k=int(win*S);e=np.sqrt(np.convolve((d**2).mean(1),np.ones(k)/k,'same'))+1e-4;return d*(e.mean()/e)[:,None]
rng=np.random.default_rng(5);items=[];blob=b''
def put(name,d,br=64,lp=0,q=None):
    global blob
    pad=int(.09*S);e=np.concatenate([d[-pad:],d,d[:pad]]) if lp else np.concatenate([d,np.zeros((400,d.shape[1]))])
    r=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(S),'-ac',str(d.shape[1]),'-i','-','-c:a','libmp3lame','-b:a',f'{br}k','-f','mp3','-'],input=e.astype('f4').tobytes(),capture_output=True,check=True).stdout
    items.append([name,len(blob),len(r),round(len(d)/S,5) if lp else 0]);blob+=r
# engine: one car at idle, at low revs and at high revs
put('idle',loud(loop(level(filt(M('VEHCar_CarStartRunStop_OS_01',1,7.7,9.6),'highpass',28)),.35),.2),64,1)
put('slow',loud(loop(filt(M('VEHCar_CarEngineSlow_LOOP_01'),'highpass',35),.3),.2),64,1)
put('high',loud(loop(filt(M('VEHCar_CarEngineHigh_LOOP_01'),'highpass',45),.3),.2),64,1)
put('start',peak(trim(M('VEHCar_CarStartRunStop_OS_01',1,.42,1.9))))
put('shift',peak(trim(M('VEHMech_CarShiftStick_OS_01')),.6))
put('dopen',peak(trim(M('VEHDoor_CarDoorOpen_OS_01'))));put('dshut',peak(trim(M('VEHDoor_CarDoorClose_OS_01'))))
put('horn',peak(trim(O('sound-effect-8','car-sound-effects-pack-low-quality/car_sound_effects_pack/Car_Horn.ogg')),.7))
# rolling tyres: shaped noise. Sliding tyres: a wavering squeal with its overtones over scraping noise
def noise(t):return rng.standard_normal((int(t*S),1))
r=noise(6);roll=filt(filt(r,'lowpass',900,1),'highpass',70,1)+.35*filt(noise(6),'bandpass',[700,1500],1);put('roll',loud(loop(roll,.8),.16),48,1)
T=4.5;n=int(T*S);t=np.arange(n)/S;sq=np.zeros(n)
for f,a in((610,.6),(742,.9),(985,1.),(1238,.5)):
    j=np.cumsum(lfilter([.0006],[1,-.9994],rng.standard_normal(n)))/S;am=np.clip(.55+9*lfilter([.0012],[1,-.9988],rng.standard_normal(n))*1.0,0,1.3);ph=2*np.pi*(f*t+260*j)
    for k in range(1,6):sq+=a*am*np.sin(ph*k+k)/k**1.35
sq=sq[:,None];g=filt(noise(T),'bandpass',[500,2600],1);grit=1+.35*filt(noise(T),'lowpass',45,1)/filt(noise(T),'lowpass',45,1).std()*.6
put('skid',loud(loop(sq/sq.std()*.6*np.clip(grit,.2,2)+g/g.std()*.42,.6),.17),64,1)
# places
put('city',loud(loop(filt(M('AMBUrbn_CityAmerican_LOOP_01',2,28,62),'highpass',60),2.5),.09),88,1)
put('sea',loud(loop(filt(M('AMBSea_BeachWavesStonesBirds_LOOP_01',1,20,42),'highpass',60),2),.11),56,1)
put('rain',loud(loop(filt(M('RAIN_CityRain_LOOP_01',2,4,20),'highpass',90),1.5),.12),88,1)
put('talk',loud(loop(M('CRWDConv_Restaurant_LOOP_01',1,4,22),1.5),.11),56,1)
put('wind',loud(loop(filt(M('WINDVege_LightWindTreesBirds_LOOP_01',1,2,24),'highpass',60),2),.10),56,1)
put('heli',loud(loop(level(O('sound-effect-11','helicopter-sounds/helicopter_0.mp3',1,12,14.8)),.35),.2),64,1)
put('siren',loud(loop(level(filt(O('sound-effect-11','sirens-and-alarm-noise/siren_0.mp3',1,26,31),'bandpass',[420,6000]),.8),.25),.17),64,1)
put('thunder',peak(trim(O('sound-effect-9','100-cc0-sfx-2/sfx_100_v2/sfx100v2_thunder_01.ogg'))))
for i,nm in enumerate(('Seagull Ambient 1','Seagull Big Ambient 2')):put(f'gull{i+1}',peak(trim(filt(O('sound-effect-10',f'solo-seagull-sound-effects/{nm}.wav'),'highpass',500)),.6),48)
put('dog1',peak(trim(M('ANMLDog_DogBark_OS_01')),.6),48)
# people
for i in range(1,6):
    put(f'walk{i}',peak(trim(M(f'FEETHmn_ShoeConcreteWalk_OS_0{i}')),.6));put(f'run{i}',peak(trim(M(f'FEETHmn_ShoeConcreteRun_OS_0{i}')),.75))
for i in range(1,5):
    put(f'wood{i}',peak(trim(M(f'FEETHmn_ShoeWoodWalk_OS_0{i}')),.6));put(f'grass{i}',peak(trim(M(f'FEETHmn_ShoeGrassWalk_OS_0{i}')),.5));put(f'punch{i}',peak(trim(M(f'FGHTImpt_PunchHarder_OS_0{i}'))))
put('land1',peak(trim(M('FEETHmn_ShoeConcreteLand_OS_01'))))
for i in(1,2):put(f'kick{i}',peak(trim(M(f'FGHTImpt_Kick_OS_0{i}'))));put(f'shell{i}',peak(trim(M(f'BLLTShel_ShellCasingConcrete_OS_0{i}')),.35),48)
for i in(1,2,3):put(f'swish{i}',peak(trim(M(f'SWSH_Swoosh_OS_0{i}')),.5),48)
for g,G in(('m','Male'),('f','Fem')):
    k=0
    for a in(1,2):
        for b in(1,2,3):k+=1;put(f'{g}hurt{k}',peak(trim(M(f'VOX{G}_{"Male" if g=="m" else "Female"}0{a}Hurt_OS_0{b}')),.6),56)
put('mscream1',peak(trim(M('VOXScrm_MaleScream_OS_02')),.7),56);put('mscream2',peak(trim(M('VOXScrm_MaleScream_OS_01')),.7),56);put('fscream1',peak(trim(M('VOXScrm_FemaleScream_OS_01')),.7),56)
for i,nm in enumerate(('Male01Laugh_OS_01','Male02Laugh_OS_02')):put(f'mlaugh{i+1}',peak(trim(M(f'VOXLaff_{nm}')),.5),48)
for i,nm in enumerate(('Female01Laugh_OS_02','Female02Laugh_OS_01')):put(f'flaugh{i+1}',peak(trim(M(f'VOXLaff_{nm}')),.5),48)
# things
u=O('sound-effect-10','gunshots/Unkown.wav')
for i,a in enumerate((.24,2.33,3.66,4.86)):
    d=u[int(a*S):int((a+1.0)*S)].copy();k=np.argmax(abs(d)>.25);d=d[max(0,k-40):];tt=np.arange(len(d))/S;thump=np.sin(2*np.pi*(52*tt+38*(1-np.exp(-tt*28))/28))*np.exp(-tt*17);d=np.tanh(d*2.2)+.75*thump[:,None]+.30*filt(rng.standard_normal(d.shape),'lowpass',1600,1)*np.exp(-tt*11)[:,None];put(f'shot{i+1}',peak(trim(d,.006),.95),80)
c=O('sound-effect-11','crash-collision/qubodup-crash.ogg')
def mix(*p):
    n=max(int(o*S)+len(d) for d,o,g in p);z=np.zeros((n,1))
    for d,o,g in p:z[int(o*S):int(o*S)+len(d)]+=d*g
    return z
W=peak(M('GLASBrk_WindowPaneSmallBreak_OS_01'));H=[peak(M(f'METLImpt_MetalHitSurface_OS_0{i}')) for i in range(1,6)];B=peak(M('VEHDoor_CarTrunkClose_OS_01'))
put('crash1',peak(trim(np.tanh(mix((peak(c),0,1),(B,.0,.9),(H[0],.03,.5),(W,.07,.45),(H[2],.24,.25))))),72);put('crash2',peak(trim(np.tanh(mix((peak(c),0,.8),(B,.0,1),(H[3],.02,.6),(H[1],.16,.3))))),72)
put('bump1',peak(trim(mix((B,0,1),(H[4],.01,.25)))));put('bump2',peak(trim(mix((peak(M('VEHDoor_CarDoorClose_OS_01')),0,.9),(H[1],.0,.3)))))
for i in(0,2,3):put(f'metal{(0,2,3).index(i)+1}',peak(trim(H[i]),.7))
put('glass1',peak(trim(W)));put('glass2',peak(trim(M('GLASBrk_GlassBottleBreak_OS_01'))))
put('bottle1',peak(trim(M('GLASImpt_GlassBottleDrop_OS_01')),.5),48);put('can1',peak(trim(M('METLImpt_CanDrop_OS_01')),.5),48);put('mug1',peak(trim(M('CERMImpt_CeramicSmallImpact_OS_01')),.5),48);put('soft1',peak(trim(M('PLASImpt_PlasticObjDrop_OS_01')),.5),48)
put('coin1',peak(trim(M('OBJCoin_CoinDrop_OS_01')),.5),48);put('click1',peak(trim(O('sound-effect-9','gun-reload-sound-effects/clipload2.wav')),.5),48);put('load1',peak(trim(O('sound-effect-9','handgun-reload-sound-effect/reload.wav')),.6),56)
# the radio
put('radio1',loud(load(f'{OGA}-music-26/wednesday-night-funk-fusion/wednesday_night.ogg',2,20,95),.15)*np.concatenate([np.ones(74*S),np.linspace(1,0,S)])[:,None],72)
put('radio2',loud(load(f'{OGA}-music-17/happy-lo-fi-lofi-collection/happy_lo-fi_lofi_collection/Happy Lo-Fi (Lofi Collection)/03 HoliznaCC0 - Blue Skies.mp3.ogg',2,10,85),.15)*np.concatenate([np.ones(74*S),np.linspace(1,0,S)])[:,None],72)
h=json.dumps(items,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(OUT,'wb').write(struct.pack('<I',len(h))+h+blob);print(len(items),'sounds',len(blob)//1000,'KB')
