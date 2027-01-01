import {folkrace,skogen,atLake} from './bana.js'
import {site,cell,lake,lines,polygon,yards} from './site.js'
import {lakeFooting} from './lakesnow.js'

// What lies under the car from place to place. The snow itself is patchy in
// steps of a few metres, and four wheels even that out. On top of it lie larger
// fields, large enough to be learned: 1 is asphalt that the sun and the sand
// have laid bare, .6 ground
// worn down by traffic, 0 snow that has been driven hard, -.5 the same snow polished
// by spinning wheels, and -1 clear ice. The physics and the picture of the
// ground read the same map.
const {abs,ceil,cos,floor,hypot,max,min,sin}=Math
const clip=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t)
export const BARE=1,WORN=.62,HARD=0,GLAZED=-.55,ICE=-1
const ROUGH=.36
// Ovals: x, z, half width, half depth, turn, what it is.
const yard=skogen?[]:[
 // The car park, from the shop to the lorries.
 [12,-58,74,6.5,0,.95],[66,-14,8,38,.02,1],[7,-21,15,10,.25,ICE],[-19,-41,10,6.5,-.2,ICE],[0,34,23,22,0,GLAZED],
 [-59,8,10,25,.06,1],[-57,92,15,12,.2,ICE],[14,86,27,10,0,1],[50,103,16,13,.3,GLAZED],[-34,-22,13,17,0,GLAZED],[-13,1,14,8,.2,.95],[-60,50,13,13,0,ICE],[-14,70,20,9,-.1,GLAZED],[-63,-33,11,13,0,GLAZED],[60,82,12,8,.2,ICE],[14,63,13,6,.2,.9],[40,58,13,8,-.3,.9],[-30,104,12,9,.1,.9],[35.2,-24,9,11,0,HARD],[41,20,10,20,.1,HARD],
 // Behind the shop.
 [10,-202,14,8,-.3,ICE],[-44,-176,16,11,0,1],[52,-212,16,12,.5,GLAZED],[-48,-94,18,5,0,ICE],[-45,-76,24,8,0,.9],
 // The filling station and the dealer.
 [180,60,31,24,0,.9],[153,84,8,14,0,GLAZED],[121,188,9,20,0,GLAZED],[152,222,36,11,0,.95],[176,224,12,8,.2,ICE],[-57,210,16,26,0,GLAZED]
]
// Where people drive the snow is worn down, so the roads hold better than the
// car park. Slippery places are few: in the shade of the woods, where water has
// run over, and in the bend with the bank, which is one of the challenges.
// From, to, half width, what it is.
const stretches=skogen?iced():[
 [-85.6,142,-85.6,20,5,WORN],[-85.6,20,-86,-24,5,.9],[-86,-24,-87,-119,5,WORN],[-86.4,-44,-86.6,-62,5,ICE],
 [-128,-163,-50,-207,5,WORN],[-104,-175,-88,-184,5,ICE],[-50,-207,26,-252,5,WORN],[-6,-233,14,-245,5,.9],[26,-252,76,-276,5,WORN],[46,-262,60,-269,5,GLAZED],
 [-68,-119,-69,-174,5,WORN],[-69,-140,-69,-156,5,GLAZED],[-60,-186,42,-240,5,WORN],[80,-70,80,-198,6,WORN],[80,-150,80,-166,6,ICE],
 [6,142,262,136,11,.95],[184,137,200,137,11,GLAZED],
 [59,36.5,257,38.4,6,WORN],[59,36.5,110,37,6,.9],[206,38,222,38,6,ICE],
 [59,60,87,67.5,7,GLAZED],[87,67.5,95.5,81,8,GLAZED],[95.5,81,98.4,100,8,GLAZED],[98.4,100,103,137,8,.9],
 [257,40,229,91,6,WORN],[229,91,99,104,6,WORN],[132,104,118,104,6,ICE],
 [256,14,243,-206,6,WORN],[250,-58,249,-76,6,ICE],
 [283,60,277,-110,11,.95],[277,-110,273,-180,11,WORN],
 [-33.4,142,-35,207,6,WORN],[103.4,137,95,172,7,WORN],[95,172,111,236,6,WORN]
]
// The roads in the woods are gravel. Where the sun gets in the wheels have worn
// two tracks down to it, and in the shade of the spruces melt water has frozen
// to ice. It goes by how far along the road a place is.
function iced(){
 const out=[]
 for(const {kind,line} of lines){
  if(kind==='trail')continue
  let s=0
  for(let i=1;i<line.length;i++){
   const [ax,az,aw]=line[i-1],[bx,bz]=line[i],l=hypot(bx-ax,bz-az),n=ceil(l/6)
   for(let j=0;j<n;j++){
    const p=j/n,q=(j+1)/n,at=s+l*p,shade=sin(at*.047+.8)+.6*sin(at*.121+1)
    out.push([ax+(bx-ax)*p,az+(bz-az)*p,ax+(bx-ax)*q,az+(bz-az)*q,aw/2+.4,folkrace?.82+.06*sin(at*.13):shade>.95?ICE:shade>.55?GLAZED:WORN])
   }
   s+=l
  }
 }
 return out
}
// The way everybody takes round the car park: in from Hedvägen, along the shop,
// down the far side and back past the lorries. It cuts through all the rest.
export const lap=[[62,36],[60.5,-38],[50,-48.5],[-40,-48.5],[-49,-40],[-49.5,58],[-42,66.5],[48,69],[60,60],[62,36]]
const round=lap.slice(1).map(([x,z],i)=>[...lap[i],x,z,4,.7])

const span=l=>[min(...l.map(p=>p[0])),min(...l.map(p=>p[1])),max(...l.map(p=>p[0])),max(...l.map(p=>p[1]))]
// On Ämmern it is worked out from the plan, with one cell to the metre.
export function createFooting(random,plan=null){
 const n=1/cell,W=site.w*n,H=site.h*n;let map=new Float32Array(W*H)
 // Every edge wanders, in tongues of a couple of metres.
 const N=64,dice=Float32Array.from({length:N*N},random)
 const wave=(x,z)=>{const i=floor(x),j=floor(z),f=ease(x-i),g=ease(z-j),at=(a,b)=>dice[(a&63)+(b&63)*N];return mix(mix(at(i,j),at(i+1,j),f),mix(at(i,j+1),at(i+1,j+1),f),g)-.5}
 // far: metres outside the edge, negative inside.
 function lay(x0,z0,x1,z1,value,far,frayed=1){
  for(let j=max(0,floor((z0-6-site.z0)*2));j<=min(H-1,ceil((z1+6-site.z0)*2));j++)for(let i=max(0,floor((x0-6-site.x0)*2));i<=min(W-1,ceil((x1+6-site.x0)*2));i++){
   const x=site.x0+i*.5,z=site.z0+j*.5,d=far(x,z)+frayed*(6.5*wave(x*.13,z*.13)+2.6*wave(x*.47+9,z*.47))
   if(d<1.1){const k=j*W+i;map[k]=mix(map[k],value,ease(clip((1.1-d)/2.2)))}
  }
 }
 if(atLake)map=lakeFooting(plan,wave)
 else{
  // The yards, where people walk and drive.
  if(skogen){for(const l of yards)lay(...span(l),GLAZED,(x,z)=>polygon(l,x,z),.4)}
  else{const s=lake.flatMap(([x])=>x),t=lake.flatMap(([,z])=>z);lay(min(...s),min(...t),max(...s),max(...t),-.8,(x,z)=>-4)}
  const along=list=>{for(const [ax,az,bx,bz,half,value] of list){
   const ex=bx-ax,ez=bz-az,l=ex*ex+ez*ez
   lay(min(ax,bx)-half,min(az,bz)-half,max(ax,bx)+half,max(az,bz)+half,value,(x,z)=>{const q=clip(((x-ax)*ex+(z-az)*ez)/l);return hypot(x-ax-ex*q,z-az-ez*q)-half},.35)
  }}
  along(stretches)
  for(const [x,z,w,h,a,value] of yard){
   const c=cos(a),n=sin(a),r=max(w,h)
   lay(x-r,z-r,x+r,z+r,value,(u,v)=>{const p=((u-x)*c+(v-z)*n)/w,q=((v-z)*c-(u-x)*n)/h;return (hypot(p,q)-1)*min(w,h)})
  }
  if(!skogen)along(round)
 }
 if(folkrace&&plan){
  for(let i=0;i<map.length;i++){
   const d=plan.ground[i],side=Math.abs(plan.across[i])
   if(d<0){
    const racing=Math.exp(-((side-1.6)**2)/3.2)
    map[i]=(.70+.19*racing+.045*sin(plan.along[i]*.19+side*.4))*(.64+.36*clip(-d/1.45))
   }
  }
 }
 function at(x,z){
  const u=clip((x-site.x0)*n,0,W-1.001),v=clip((z-site.z0)*n,0,H-1.001),i=floor(u),j=floor(v),k=j*W+i,f=u-i
  return mix(mix(map[k],map[k+1],f),mix(map[k+W],map[k+W+1],f),v-j)
 }
 return {map,W,H,at,
  // How a tyre holds, on the scale of chassis.js. snow: how much of it there is
  // here, 0 to 1. lying: how much of that is a drift on top of everything.
  hold(x,z,snow,lying=0){
   const f=at(x,z)
   // Loose gravel rolls under the tyres, so it never holds like asphalt. Ice on
   // gravel is rough, and studs bite in it.
   if(skogen)return mix(f>0?mix(.42+.12*snow,.66,f):ROUGH+.16*f+.16*snow,.7,.6*lying)
   const g=f>0?mix(mix(snow,.85,f),1.5,f):snow*(1-min(1,-1.6*f))+.45*f
   return mix(g,.7,.6*lying)
  }
 }
}
