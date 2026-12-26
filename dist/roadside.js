import {paints as P} from './yardkit.js'
import {upon} from './site.js'

// What roads and yards have beside them, at the depot and round the lake:
// steel rails, lumps from the plough and houses under a pitched roof.
const {sin,cos,PI,min,hypot,atan2,sqrt}=Math
// One piece of rail. It can be bent, see ruin.js, so it has points along the way.
export const guardRail=(kit,at)=>([x,z,half,yaw,s],n)=>{
 const l=half*2,i=n+1;kit.at(x,upon(at,x,z,.3),z,yaw).pliant({id:'guard'+n,soft:.62},g=>{
  // The W profile: two waves in one strip.
  const wave=(lift,flip)=>g.sheet([-l/2-.02,-l/6,l/6,l/2+.02].map(z=>[[.0,.45],[.055,.49],[.055,.555],[0,.6],[0,.65],[.055,.695],[.055,.76],[0,.8]].map(([x,y])=>[x*s-lift*s,y,z])),P.dull,{flip})
  wave(0,s<0);wave(.004,s>0)
  g.box(-.07*s,.38,0,.1,.86,.06,P.dull);g.cap(.02*s,.8,0,.1,l,.07,{nx:2,nz:4,over:.02});if(i%3===1)g.box(.06*s,.625,0,.02,.09,.07,P.reflex)
 })
}
// Lumps of packed snow with a few flat faces and blunt edges.
export const clods=(kit,coarse)=>[0,1,3].map(v=>kit.prototype(p=>{
 let k=v*977+31;const die=()=>(k=(k*9301+49297)%233280)/233280-.5,m=coarse?5:7,n=coarse?11:13
 const cuts=Array.from({length:10},(_,i)=>{const y=1-2*(i+.5)/10,s=sqrt(1-y*y),a=i*2.4+v,q=[cos(a)*s+.5*die(),y+.4*die(),sin(a)*s+.5*die()],l=hypot(...q);return [...q.map(c=>c/l),.36+.16*die()]})
 const far=(x,y,z)=>{let sum=Math.exp(-.60*20);for(const [a,b,c,d] of cuts){const f=a*x+b*y+c*z;if(f>.1)sum+=Math.exp(-20*min(3,d/f))}return -Math.log(sum)/20}
 p.sheet(Array.from({length:m+1},(_,j)=>{const t=j/m*PI;return Array.from({length:n+1},(_,i)=>{const a=(i%n)/n*2*PI,d=[cos(a)*sin(t),cos(t),sin(a)*sin(t)],r=far(...d)*(1+.05*sin(a*4+t*5+v));return [d[0]*r*1.2,d[1]*r*.92,d[2]*r]})}),P.lump)
}))
export const clodTones=[0xf0f3f6,0xe2e6ea,0xf6f8fa,0xe7e8e6]
// A gabled hall. The ridge runs along x.
export function gabledHall(kit,coarse,[x,z,w,d,h],{wall,roof,trim,rise,over=.7,y=0,ry=0}){
 const g=kit.at(x,y,z,ry)
 g.box(0,.25,0,w*2+.06,.5,d*2+.06,P.concrete,{r:.02});const seg=Math.round(w/3)
 for(const s of [-1,1]){
  g.sheet([0,h/2,h].map(y=>Array.from({length:seg+1},(_,i)=>[-w+2*w*i/seg,y,s*d])),wall,{flip:s<0})
  g.sheet([[[s*w,0,-d],[s*w,0,0],[s*w,0,d]],[[s*w,h,-d],[s*w,h,0],[s*w,h,d]],[[s*w,h,-d],[s*w,h+rise,0],[s*w,h,d]]],wall,{flat:true,flip:s>0})
  // Tiles show at the verge, the rest lies under snow with a hollow by the ridge.
  g.sheet([[-w-over,w+over].map(a=>[a,h-over*rise/d,s*(d+over)]),[-w-over,w+over].map(a=>[a,h+rise+.06,0])],roof,{flip:s<0});g.sheet([[-w-over,w+over].map(a=>[a,h-over*rise/d-.14,s*(d+over)]),[-w-over,w+over].map(a=>[a,h+rise-.08,0])],trim,{flip:s>0})
  const a=atan2(rise,d),l=hypot(rise,d+over);g.cap(0,h+rise/2-over*rise/d/2+.1,s*(d+over)/2,w*2+over*1.7,l*.97,.34,{rx:s*a,cell:1.5});g.box(0,h-over*rise/d-.06,s*(d+over+.05),w*2+over*2,.14,.14,P.dull)
  g.at(0,0,0).icicles([-w-over,h-over*rise/d-.13,s*(d+over+.08)],[w+over,h-over*rise/d-.13,s*(d+over+.08)],Math.round(w*(coarse?.8:2)),.55,x+s);for(const q of [-1,1])g.cyl(q*(w-.3),h/2,s*(d+.07),.05,h,P.dull,{n:8})
 }
 g.box(0,h+rise+.14,0,w*2+over*1.9,.1,.3,roof);return g
}
