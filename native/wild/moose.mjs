// The moose: a bull in his winter coat, still with his horns on Christmas Eve.
// Two metres at the withers. Forwards is +z and his left side is +x.
import {limb,egg,slab,carve,join,twinned,smin,smax,mix,clamp,lerp} from './sculpt.mjs'
const {abs,sin,cos,hypot,max,min,PI}=Math
const ease=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
// Bones: name, parent and the joint it turns round.
export const bones=[
 ['body',-1,[0,1.5,-.1]],['neck',0,[0,1.66,.66]],['head',1,[0,1.86,1.24]],['ear',2,[.12,1.99,1.29]],['ear_',2,[-.12,1.99,1.29]],
 ['fore1',0,[.2,1.42,.50]],['fore2',5,[.195,1.03,.42]],['fore3',6,[.19,.57,.475]],['hoofF',7,[.19,.135,.45]],
 ['fore1_',0,[-.2,1.42,.50]],['fore2_',9,[-.195,1.03,.42]],['fore3_',10,[-.19,.57,.475]],['hoofF_',11,[-.19,.135,.45]],
 ['hind1',0,[.19,1.42,-.82]],['hind2',13,[.21,1.05,-.62]],['hind3',14,[.19,.66,-1.02]],['hoofH',15,[.19,.14,-.95]],
 ['hind1_',0,[-.19,1.42,-.82]],['hind2_',17,[-.21,1.05,-.62]],['hind3_',18,[-.19,.66,-1.02]],['hoofH_',19,[-.19,.14,-.95]]]
const id=Object.fromEntries(bones.map((b,i)=>[b[0],i])),twin=i=>{const n=bones[i][0];return id[n+'_']??i}
const B=n=>id[n]

const parts=[
 {f:egg([0,1.49,.44],[.282,.500,.50],.06),bone:B('body')},
 {f:egg([0,1.42,-.18],[.305,.385,.70],-.02),bone:B('body'),k:.22},
 {f:egg([0,1.42,-.80],[.250,.365,.39],-.24),bone:B('body'),k:.2},
 // The withers are the highest point, and the back slopes down from there.
 {f:egg([0,1.80,.36],[.135,.275,.56],.12),bone:B('body'),k:.24},
 {f:limb([0,1.76,.15],[0,1.615,-.86],.200,.165,.74),bone:B('body'),k:.18},
 {f:egg([.10,1.56,.50],[.20,.34,.24],.1),bone:B('body'),k:.1},
 // Neck with a mane on top and a deep throat.
 {f:limb([0,1.60,.66],[0,1.835,1.17],.300,.198,.74),bone:B('neck'),k:.16,soft:.09},
 {f:limb([0,1.93,.60],[0,2.005,1.12],.130,.090,.60),bone:B('neck'),k:.12},
 // The long head: forehead, bridge, a muzzle that hangs over, cheek and jaw.
 {f:egg([0,1.905,1.33],[.124,.152,.20],-.5),bone:B('head'),k:.10},
 {f:limb([0,1.882,1.42],[0,1.705,1.81],.108,.104,.80),bone:B('head'),k:.07},
 {f:egg([0,1.640,1.905],[.088,.132,.130],-.72),bone:B('head'),k:.07},
 {f:egg([0,1.590,1.975],[.068,.072,.066],-.5),bone:B('head'),k:.06},
 {f:limb([0,1.745,1.38],[0,1.575,1.775],.100,.056,.78),bone:B('head'),k:.06},
 {f:egg([.054,1.805,1.41],[.058,.110,.125],-.5),bone:B('head'),k:.05},
 {f:egg([.053,1.640,1.990],[.032,.036,.036]),bone:B('head'),k:.035},
 // The bell that hangs from his throat.
 {f:limb([0,1.60,1.34],[0,1.385,1.315],.070,.034,.55),bone:B('head'),k:.10},
 // Shoulder, elbow, knee and pastern of the forelegs.
 {f:egg([.175,1.36,.48],[.105,.28,.19],.12),bone:B('fore1'),k:.10},
 {f:limb([.20,1.20,.45],[.195,1.02,.42],.105,.088),bone:B('fore1'),k:.10},
 {f:limb([.195,1.03,.42],[.19,.60,.475],.083,.054),bone:B('fore2'),k:.05,soft:.03},
 {f:egg([.19,.575,.485],[.054,.075,.060]),bone:B('fore3'),k:.03,soft:.03},
 {f:limb([.19,.55,.475],[.19,.17,.452],.043,.036),bone:B('fore3'),k:.03,soft:.03},
 {f:egg([.19,.150,.450],[.043,.052,.049]),bone:B('fore3'),k:.02,soft:.02},
 {f:limb([.19,.13,.462],[.19,.06,.500],.037,.041),bone:B('hoofF'),k:.02,soft:.02},
 {f:egg([.212,.036,.520],[.028,.044,.078],.1),bone:B('hoofF'),k:.012,soft:.02},
 {f:egg([.168,.036,.520],[.028,.044,.078],.1),bone:B('hoofF'),k:.012,soft:.02},
 // Haunch, stifle, hock and pastern of the hind legs.
 {f:egg([.150,1.33,-.80],[.150,.34,.27],-.20),bone:B('hind1'),k:.14},
 {f:limb([.19,1.20,-.70],[.205,1.02,-.66],.155,.118,.82),bone:B('hind1'),k:.12},
 {f:limb([.205,1.03,-.66],[.19,.70,-.99],.112,.054),bone:B('hind2'),k:.07,soft:.035},
 {f:egg([.19,.665,-1.030],[.047,.078,.056],-.2),bone:B('hind3'),k:.03,soft:.03},
 {f:limb([.19,.64,-1.015],[.19,.18,-.955],.045,.037),bone:B('hind3'),k:.03,soft:.03},
 {f:egg([.19,.155,-.950],[.044,.052,.050]),bone:B('hind3'),k:.02,soft:.02},
 {f:limb([.19,.13,-.938],[.19,.06,-.900],.038,.042),bone:B('hoofH'),k:.02,soft:.02},
 {f:egg([.212,.036,-.880],[.028,.044,.076],.1),bone:B('hoofH'),k:.012,soft:.02},
 {f:egg([.168,.036,-.880],[.028,.044,.076],.1),bone:B('hoofH'),k:.012,soft:.02},
 {f:egg([0,1.50,-1.165],[.044,.105,.052],.34),bone:B('body'),k:.05}
]
const hash=(x,y,z)=>{const s=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)}
const coat=([x,y,z],n)=>{
 // Dark as peat along the back, grey at the flanks and nearly white stockings.
 const back=ease(1.2,1.95,y),shade=[.106,.077,.059],dark=[.052,.038,.030],grey=[.150,.124,.104],pale=[.335,.300,.262]
 let c=lerp(grey,shade,ease(1.02,1.42,y));c=lerp(c,dark,back*.85*ease(1.5,-.2,z)+.35*ease(.3,.75,z)*back)
 const front=z>-.1,legs=y<1.06&&abs(x)>.09
 if(legs)c=lerp(c,pale,ease(1.02,.74,y+.04*sin(z*31+x*50)))
 // The inside of the haunches and the belly are light.
 if(y<1.25&&n[1]<-.45)c=lerp(c,[.21,.185,.16],.6)
 if(z>1.24){
  c=lerp(c,[.086,.062,.048],.8);c=lerp(c,[.150,.128,.110],ease(1.74,1.95,z)*.9)
  // A pale ring round the eye, bare skin at the nose.
  if(hypot(abs(x)-.100,y-1.872,z-1.455)<.05)c=lerp(c,[.17,.14,.115],.5)
  if(z>1.992&&y>1.575)c=lerp(c,[.045,.038,.035],.8)
 }
 if(y<.075)c=[.050,.045,.042]
 const g=.88+.24*hash(Math.floor(x*60),Math.floor(y*24),Math.floor(z*60));return [...c.map(v=>clamp(v*g)),y<.075?.1:1]
}
// ── Loose parts: ears, horns and eyes ──
const only=(bone,colour,o)=>carve({mirror:false,weight:.01,...o,parts:o.parts.map(p=>({bone,...p})),colour})
const horn=(p,n)=>{const [x,y]=p,t=ease(.12,.62,abs(x)),g=.86+.28*hash(Math.floor(x*90),Math.floor(y*90),3);return [...lerp([.105,.070,.042],[.36,.275,.185],t).map(v=>v*g),.05]}
export function moose(sizes=[7200,1500]){
 const body=carve({parts,low:[-.06,-.03,-1.34],high:[.56,2.16,2.12],cell:.0185,sizes,colour:coat,weight:.028,sharp:.045})
 // A leaf-shaped ear, hollow in front.
 const ear=only(B('ear'),(p,n)=>[...(n[2]>.35?[.30,.26,.22]:[.13,.10,.08]),1],{parts:[{f:(()=>{const e=egg([.205,2.055,1.285],[.052,.150,.046],.12,-.86),h=egg([.212,2.062,1.318],[.036,.118,.040],.12,-.86);return (x,y,z)=>smax(e(x,y,z),-h(x,y,z),.012)})()}],low:[.05,1.9,1.18],high:[.36,2.2,1.4],cell:.0095,sizes:[260,70]})
 // One horn: a beam out from the forehead, a broad cupped blade and its tines.
 const tip=[[.50,2.47,1.60,.62,2.30,1.44],[.66,2.60,1.53,.70,2.36,1.38],[.83,2.66,1.40,.76,2.39,1.30],[.95,2.63,1.24,.79,2.37,1.21],[1.00,2.52,1.06,.79,2.32,1.10],[.95,2.41,.92,.74,2.27,1.02],[.40,2.30,1.70,.46,2.16,1.48],[.28,2.22,1.72,.38,2.12,1.48]]
 const blade=(()=>{const c=[.64,2.28,1.24],e=egg([0,0,0],[.225,.036,.285]);return (x,y,z)=>{
  // Tilted outwards and backwards, and cupped like a hand.
  let u=x-c[0],v=y-c[1],w=z-c[2];const a=.62,b=-.20;[u,v]=[u*cos(a)+v*sin(a),-u*sin(a)+v*cos(a)];[v,w]=[v*cos(b)+w*sin(b),-v*sin(b)+w*cos(b)];return e(u,v+.045-.62*(u*u+w*w*.8),w)}})()
 const antler=only(B('head'),horn,{parts:[{f:limb([.075,1.985,1.33],[.24,2.08,1.32],.036,.030)},{f:limb([.24,2.08,1.32],[.47,2.16,1.30],.030,.036),k:.03},{f:blade,k:.05},...tip.map(([a,b,c,d,e,f])=>({f:limb([d,e,f],[lerp([d],[a],.62)[0],lerp([e],[b],.5)[0],lerp([f],[c],.62)[0]],.027,.019),k:.035})),...tip.map(([a,b,c,d,e,f])=>({f:limb([lerp([d],[a],.62)[0],lerp([e],[b],.5)[0],lerp([f],[c],.62)[0]],[a,b,c],.019,.006),k:.012}))],low:[.0,1.9,.84],high:[1.08,2.74,1.80],cell:.0125,sizes:[1500,380],weight:.014})
 const eye=only(B('head'),()=>[.012,.009,.008,0],{parts:[{f:egg([.1015,1.872,1.455],[.0165,.0205,.0225])}],low:[.07,1.84,1.42],high:[.13,1.905,1.49],cell:.0045,sizes:[90,24]})
 return [0,1].map(i=>twinned(join(body[i],ear[i],antler[i],eye[i]),twin))
}
