// Smaller company: a hare in his winter coat, a gnome with a lantern and a man
// who has sat down on the ice to fish. Forwards is +z.
import {limb,egg,slab,carve,join,twinned,smin,smax,mix,clamp,lerp} from './sculpt.mjs'
const {abs,sin,cos,hypot,max,min,PI,sqrt}=Math
const ease=(a,b,t)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
const hash=(x,y,z)=>{const s=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)}
const speckled=(c,p,k=.12,f=60)=>c.map(v=>clamp(v*(1-k+2*k*hash(Math.floor(p[0]*f),Math.floor(p[1]*f),Math.floor(p[2]*f)))))
const loose=o=>carve({mirror:false,weight:.01,...o,parts:o.parts.map(p=>({bone:0,...p}))})

// ── The hare, half a metre long, white with black ear tips ──
export const hareBones=[['body',-1,[0,.17,-.04]],['head',0,[0,.255,.13]],['fore',0,[0,.14,.10]],['hind',0,[0,.14,-.13]],['ears',1,[0,.36,.165]]]
export function hare(sizes=[2100,420]){
 const parts=[{f:egg([0,.165,-.10],[.088,.112,.135],.25),bone:0},{f:egg([0,.175,.03],[.066,.090,.12],-.35),bone:0,k:.06},{f:limb([0,.20,.09],[0,.27,.155],.052,.045),bone:1,k:.04},
  {f:egg([0,.298,.190],[.040,.043,.060],-.25),bone:1,k:.03},{f:egg([0,.280,.235],[.026,.024,.030]),bone:1,k:.02},
  {f:limb([.030,.335,.165],[.046,.475,.105],.013,.019,.7),bone:4,k:.012,soft:.02},{f:limb([.030,.10,.09],[.032,.018,.115],.020,.013),bone:2,k:.03,soft:.03},{f:egg([.034,.014,.128],[.014,.013,.030]),bone:2,k:.012,soft:.02},
  {f:egg([.066,.105,-.105],[.042,.082,.085],.2),bone:3,k:.04},{f:egg([.058,.018,-.055],[.019,.017,.078]),bone:3,k:.02,soft:.03},{f:egg([0,.13,-.235],[.030,.034,.028]),bone:0,k:.015}]
 const body=carve({parts,low:[-.02,-.01,-.28],high:[.13,.52,.29],cell:.0068,sizes,weight:.012,sharp:.02,colour:([x,y,z],n)=>{let c=[.80,.80,.80];c=lerp(c,[.56,.52,.47],.35*ease(.18,.30,y)*ease(.12,.2,z));if(y>.442)c=[.03,.03,.03];if(z>.257&&abs(x)<.012&&y>.272)c=[.25,.16,.15];return [...speckled(c,[x,y,z],.05,90),1]}})
 const eye=loose({parts:[{f:egg([.0345,.306,.205],[.008,.0095,.0105]),bone:1}],low:[.02,.29,.185],high:[.05,.32,.225],cell:.0025,sizes:[70,20],colour:()=>[.012,.008,.006,0]})
 return [0,1].map(i=>twinned(join(body[i],eye[i])))
}

// ── The gnome: a metre tall if you count the cap ──
export const gnomeBones=[['body',-1,[0,.2,0]],['head',0,[0,.52,.02]],['arm',0,[-.13,.46,.02]],['cap',1,[0,.66,0]]]
const grey=[.115,.120,.135],red=[.36,.022,.020],beard=[.74,.72,.68],skin=[.52,.30,.22],leather=[.075,.045,.028],mitten=[.16,.055,.040],brass=[.52,.33,.10]
export function gnome(sizes=[4600,900]){
 // The cap leans back and folds near the tip.
 const cap=(x,y,z)=>{const t=clamp((y-.585)/.40),bx=.035*t*t,bz=-.02-.13*t*t*t-.02*sin(t*5),r=mix(.128,.012,t**.80)*(1+.05*sin(y*62)*(1-t));return max(hypot(x-bx,z-bz)-r,.578-y+.10*max(0,z)*.6,y-1.0)*.85}
 const parts=[{f:(x,y,z)=>{const t=clamp((y-.05)/.44),r=mix(.182,.112,t**1.3)+.006*sin(Math.atan2(x,z)*7)*(1-t);return smax(hypot(x,z*1.12)-r,smax(.055-y,y-.50,.02),.05)},bone:0},
  {f:egg([0,.555,.010],[.112,.108,.108]),bone:1,k:.03},
  {f:(x,y,z)=>{const e=egg([0,.425,.075],[.108,.170,.072],.12)(x,y,z);return e+.0045*sin(x*160+4*sin(y*30))*ease(.6,.35,y)},bone:1,k:.012,soft:.08},
  {f:egg([0,.560,.120],[.024,.021,.026]),bone:1,k:.008},{f:cap,bone:3,k:.006,soft:.03},
  {f:limb([.115,.455,.0],[.185,.315,.075],.052,.043),bone:0,k:.03},{f:egg([.190,.288,.092],[.036,.042,.036]),bone:0,k:.012},
  {f:limb([-.115,.455,.0],[-.195,.375,.120],.052,.043),bone:2,k:.03},{f:egg([-.205,.362,.150],[.037,.036,.039]),bone:2,k:.012},
  {f:egg([.070,.036,.045],[.052,.044,.085]),bone:0,k:.012},{f:egg([-.070,.036,.045],[.052,.044,.085]),bone:0,k:.012}]
 const region=(x,y,z)=>{
  const d=parts.map(p=>p.f(x,y,z)),k=d.indexOf(min(...d));if(k===4)return 1;if(k===2)return 2;if(k===3)return 3;if(k===1)return z>.045?3:2;if(k===6||k===8)return 4;if(k>8)return 5;return abs(y-.265)<.017?6:0
 }
 const between=(i,j)=>(x,y,z)=>parts[i].f(x,y,z)-parts[j].f(x,y,z)
 const body=carve({parts,mirror:false,low:[-.30,-.01,-.22],high:[.30,1.02,.25],cell:.0105,sizes,weight:.013,sharp:.02,region,edges:[between(4,1),between(2,0),between(2,1),between(3,2),(x,y)=>abs(y-.265)-.017],
  colour:([x,y,z],n,r)=>{const p=[x,y,z];if(r===1)return [...speckled(red,p,.10,70),.55];if(r===2)return [...speckled(lerp(beard,[.60,.58,.55],.5+.5*sin(x*150+y*20)),p,.08,120),1];if(r===3)return [...skin,.15];if(r===4)return [...speckled(mitten,p,.12),.7];if(r===5)return [...leather,.1];if(r===6)return [...leather,.05];return [...speckled(grey,p,.12,80),.7]}})
 const eyes=loose({parts:[{f:egg([.036,.592,.107],[.0085,.0095,.007]),bone:1},{f:egg([-.036,.592,.107],[.0085,.0095,.007]),bone:1,k:.001}],low:[-.05,.575,.09],high:[.05,.61,.122],cell:.003,sizes:[110,30],colour:()=>[.01,.01,.012,0]})
 // The lantern in his raised hand. Softness two marks what shines.
 const at=[-.212,.235,.165],lantern=loose({parts:[{f:slab([at[0],at[1]-.052,at[2]],[.036,.009,.036],.004),bone:2},{f:slab([at[0],at[1]+.048,at[2]],[.036,.008,.036],.004),bone:2,k:.002},{f:limb([at[0],at[1]+.055,at[2]],[at[0],at[1]+.082,at[2]],.024,.006),bone:2,k:.004},...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>({f:limb([at[0]+a*.030,at[1]-.05,at[2]+b*.030],[at[0]+a*.030,at[1]+.05,at[2]+b*.030],.0042),bone:2,k:.002})),{f:limb([at[0],at[1]+.08,at[2]],[at[0]+.004,.345,.152],.004),bone:2,k:.002}],low:[-.26,.17,.11],high:[-.16,.36,.22],cell:.0045,sizes:[620,120],colour:()=>[...brass,.02]})
 const flame=loose({parts:[{f:limb([at[0],at[1]-.030,at[2]],[at[0],at[1]+.022,at[2]],.019,.010),bone:2}],low:[-.25,.18,.13],high:[-.17,.28,.2],cell:.006,sizes:[90,24],colour:()=>[1,.62,.22,.35]})
 return [0,1].map(i=>join(body[i],eyes[i],lantern[i],flame[i]))
}

// ── The fisherman, sitting on his box in an old snowmobile suit ──
export const anglerBones=[['body',-1,[0,.45,0]],['head',0,[0,1.06,.05]],['arm',0,[-.21,.96,.06]],['rod',2,[-.20,.75,.42]]]
const suit=[.030,.060,.130],suit2=[.50,.175,.020],fur=[.17,.115,.075],box=[.32,.20,.11],boot=[.030,.028,.028]
export function angler(sizes=[5200,1100]){
 const parts=[{f:egg([0,.80,-.01],[.225,.33,.165],.10),bone:0},{f:egg([0,.56,.02],[.215,.16,.185]),bone:0,k:.10},{f:egg([0,.96,.0],[.235,.13,.140],.1),bone:0,k:.08},
  // Legs bent over the edge of the box, boots wide apart.
  {f:limb([.115,.52,.08],[.165,.535,.44],.105,.088),bone:0,k:.06},{f:limb([.165,.53,.45],[.170,.17,.47],.088,.075),bone:0,k:.04},{f:egg([.172,.068,.52],[.062,.070,.140]),bone:0,k:.025},
  {f:limb([-.115,.52,.08],[-.165,.535,.44],.105,.088),bone:0,k:.06},{f:limb([-.165,.53,.45],[-.170,.17,.47],.088,.075),bone:0,k:.04},{f:egg([-.172,.068,.52],[.062,.070,.140]),bone:0,k:.025},
  // The left arm rests on the knee, the right one holds the rod clear of it.
  {f:limb([.215,.965,.02],[.275,.74,.16],.074,.062),bone:0,k:.05},{f:limb([.275,.74,.16],[.175,.65,.39],.062,.050),bone:0,k:.03},{f:egg([.165,.64,.425],[.045,.042,.052]),bone:0,k:.015},
  {f:limb([-.215,.965,.02],[-.295,.775,.14],.074,.060),bone:2,k:.05},{f:limb([-.295,.775,.14],[-.205,.765,.40],.060,.046),bone:2,k:.012,soft:.012},{f:egg([-.200,.762,.435],[.044,.043,.048]),bone:2,k:.012,soft:.012},
  // Hood folded back, head and a cap with ear flaps.
  {f:egg([0,1.075,-.055],[.130,.070,.090],.3),bone:0,k:.04},{f:egg([0,1.215,.045],[.088,.112,.098]),bone:1,k:.03},{f:egg([0,1.200,.140],[.020,.026,.024]),bone:1,k:.012},
  {f:(x,y,z)=>smin(egg([0,1.295,.030],[.118,.082,.125],-.1)(x,y,z),smin(egg([.098,1.215,.015],[.030,.090,.058])(x,y,z),smin(egg([-.098,1.215,.015],[.030,.090,.058])(x,y,z),slab([0,1.300,.130],[.080,.040,.020],.018,0,-.25)(x,y,z),.02),.02),.02),bone:1,k:.008,soft:.02}]
 const kind=[0,0,0,0,0,5,0,0,5,0,0,4,0,0,4,0,3,3,2],region=(x,y,z)=>{const d=parts.map(p=>p.f(x,y,z)),k=kind[d.indexOf(min(...d))];return k||(y>.905?1:0)}
 const body=carve({parts,mirror:false,low:[-.40,-.02,-.24],high:[.40,1.40,.70],cell:.0165,sizes,weight:.020,sharp:.04,region,edges:[(x,y,z)=>parts[18].f(x,y,z)-min(parts[16].f(x,y,z),parts[15].f(x,y,z)),(x,y)=>y-.905,(x,y,z)=>min(parts[5].f(x,y,z),parts[8].f(x,y,z))-min(parts[4].f(x,y,z),parts[7].f(x,y,z))],
  colour:(p,n,r)=>[...speckled(r===1?suit2:r===2?fur:r===3?(p[1]<1.18&&p[2]>.04?[.26,.18,.13]:[.55,.31,.23]):r===4?[.10,.085,.06]:r===5?boot:suit,p,r===2?.25:.07,r===2?110:45),r===2?1:r===3?.15:.3]})
 const eyes=loose({parts:[{f:egg([.034,1.232,.128],[.009,.0085,.008]),bone:1},{f:egg([-.034,1.232,.128],[.009,.0085,.008]),bone:1,k:.001}],low:[-.05,1.215,.11],high:[.05,1.25,.145],cell:.003,sizes:[100,24],colour:()=>[.01,.01,.012,0]})
 const chest=loose({parts:[{f:slab([0,.205,-.02],[.235,.205,.165],.012)},{f:slab([0,.418,-.02],[.245,.014,.175],.006),k:.004}],low:[-.27,-.02,-.22],high:[.27,.45,.18],cell:.014,sizes:[320,90],colour:p=>[...speckled(p[1]>.40?[.10,.12,.10]:box,[p[0]*.1,p[1],p[2]*.1],.2,40),.05]})
 // A short rod. The line is drawn by the game, since it is finer than any grid.
 const rod=loose({parts:[{f:limb([-.200,.742,.40],[-.203,.775,.52],.019,.015)},{f:limb([-.203,.775,.52],[-.200,.855,.90],.0095,.0052),k:.005}],low:[-.24,.70,.36],high:[-.17,.89,.93],cell:.0052,sizes:[420,120],colour:p=>[...(p[2]<.52?[.45,.30,.16]:[.55,.06,.03]),.02]}).map(m=>{m.b=m.b.map(()=>[3,3]);return m})
 return [0,1].map(i=>join(body[i],eyes[i],chest[i],rod[i]))
}
