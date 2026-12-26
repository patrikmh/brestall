import {atDepot} from './bana.js'
import {halls,shelters,trucks,timber} from './site.js'

// What can stand between the camera and the car. The camera must not end up
// inside a shop, a lorry, a stack of logs or a heap of snow, and the car has to
// be in sight.
const {abs,max,min,cos,sin}=Math
const solid=[...Object.values(halls).map(([x,z,w,h])=>[x,z,w,h]),...trucks.map(([x,z,l,turn])=>turn?[x,z,l,1.3]:[x,z,1.3,l]),
 // The logs, square by square as they lie at an angle, and the stack of bales.
 ...timber.flatMap(([x,z,l,a])=>[-2,-1,0,1,2].map(i=>{const t=i/4*(l-4);return [x+t*cos(a),z-t*sin(a),2.1,2.1]})),...!atDepot?[]:[[194.46,-177.75,4.9,2],
 [-15.2,-197.2,6.3,4.1],[-4.6,-198.7,1.35,2.8]]]
// The shelters for trolleys can be knocked down. watch() is told which boxes to
// look at, and one that has fallen says so with off.
let huts=shelters.map(([x,z])=>[x,z,2.7,1.45])
export const watch=list=>{huts=list}
const MARGIN=.42
// How much of the way from the car at x and z out to another place is free of
// walls, from nothing to one.
export function free(x,z,ex,ez){
 const dx=ex-x,dz=ez-z;let t=1
 for(const list of [solid,huts])for(const o of list){
  const [a,b,w,h]=o;if(o.off||abs(a-x)>w+14||abs(b-z)>h+14)continue
  let from=-1e9,to=1e9
  for(const [p,d,m,s] of [[x,dx,a,w+MARGIN],[z,dz,b,h+MARGIN]]){
   if(abs(d)<1e-6){if(abs(p-m)>s)from=2;continue}
   const q=(m-s-p)/d,r=(m+s-p)/d;from=max(from,min(q,r));to=min(to,max(q,r))
  }
  if(from<to&&to>0&&from<t)t=max(0,from)
 }
 return t
}
// How high the camera has to be to look over the snow at the car, where ground
// gives the height of the snow at a place.
export function above(ground,x,z,ex,ez){
 let high=ground(ex,ez)+.55
 for(const t of [.42,.56,.7,.85])high=max(high,1+(ground(x+(ex-x)*t,z+(ez-z)*t)+.12-1)/t)
 return high
}
