// The site plan: roads are clear, start places are free and the snow is sane.
// Run from the checkout with node tests/site.mjs (Node 24).
import assert from 'node:assert/strict'
import * as S from '../dist/site.js'
import {makeSnowpack} from '../dist/winter.js'

const plan=S.survey(),things=S.obstacles(),trees=S.woods(plan)
const gap=(x,z,[a,b,w,h])=>Math.hypot(Math.max(0,Math.abs(x-a)-w),Math.max(0,Math.abs(z-b)-h))
const nearest=(x,z)=>things.map(o=>[gap(x,z,o),o]).sort((a,b)=>a[0]-b[0])[0]

// The four places in the menu.
for(const {name,at:[x,z]} of S.zones){
 const [d,o]=nearest(x,z)
 assert(d>4,`${name} starts ${d.toFixed(1)} m from ${o}`)
 assert(plan.paved(x,z)<-1.5,`${name} is not on ploughed ground`)
 assert(plan.inside(x,z)>8,`${name} is too close to the end of the track`)
}
// A car has room along the middle of every road inside the track.
let metres=0
for(const {line,kind} of S.lines)for(let i=1;i<line.length;i++){
 const [ax,az,aw]=line[i-1],[bx,bz]=line[i],l=Math.hypot(bx-ax,bz-az)
 for(let s=0;s<l;s++){
  const x=ax+(bx-ax)*s/l,z=az+(bz-az)*s/l
  if(plan.inside(x,z)<3)continue
  const side=Math.max(0,aw/2-1.9);metres++
  for(const q of side?[-side,0,side]:[0]){
   const px=x-(bz-az)/l*q,pz=z+(bx-ax)/l*q,[d,o]=nearest(px,pz)
   assert(d>(kind==='trail'?.9:1.05),`${kind} is blocked at ${px.toFixed(1)}, ${pz.toFixed(1)} by ${o}`)
  }
 }
}
assert(metres>2500)
// Every part of the track can be reached on ploughed ground, all the way round.
const {x0,z0,w:W,h:H}=S.site,open=new Uint8Array(W*H),cell=(x,z)=>Math.round(z-z0)*W+Math.round(x-x0)
for(let j=0;j<H;j++)for(let i=0;i<W;i++)open[j*W+i]=+(plan.paved(x0+i,z0+j)<-1&&plan.inside(x0+i,z0+j)>2&&nearest(x0+i,z0+j)[0]>1.2)
const queue=[cell(...S.zones[0].at)];open[queue[0]]=2
for(let q=0;q<queue.length;q++)for(const d of [1,-1,W,-W])if(open[queue[q]+d]===1){open[queue[q]+d]=2;queue.push(queue[q]+d)}
for(const [x,z] of [...S.zones.map(o=>o.at),[-86,-100],[-69,-150],[-30.5,-120],[40,-215],[80,-130],[-20,-224],[250,-50],[150,104],[176,80],[125,200],[-46,200],[20,140],[183,-36],[152,20]])
 assert(open[cell(x,z)]===2,`${x}, ${z} cannot be reached from the car park`)
for(const [x,z] of [...S.streetLamps,...S.poles])if(plan.inside(x,z)>-5)assert(plan.paved(x,z)>.35,`A post stands in the road at ${x}, ${z}`)
// Nothing grows on a road or through a wall.
for(const [x,z,h,kind] of trees){
 if(kind===4&&h>.9){assert(Math.abs(S.shore(x,z))<3.3,'Reeds grow away from the lake');continue}
 assert(plan.paved(x,z)>1,`A tree stands on the road at ${x.toFixed(1)}, ${z.toFixed(1)}`)
 if(kind!==2&&kind!==4)assert(nearest(x,z)[0]>.5)
}
// The moose has room to stand, and trees around him to hide between.
for(const [x,z] of S.mooseSpots){
 const near=trees.filter(t=>t[3]!==2&&Math.hypot(t[0]-x,t[1]-z)<22).length
 assert(nearest(x,z)[0]>1.4&&plan.paved(x,z)>3&&trees.every(t=>t[3]===2||Math.hypot(t[0]-x,t[1]-z)>3),`The moose is cramped at ${x}, ${z}`);assert(near>9,`Only ${near} trees around ${x}, ${z}`)
}
// The ice is clear, and can be reached from the road and from the fields.
for(let a=0;a<6.28;a+=.4)assert(nearest(183+33*Math.cos(a),-36+23*Math.sin(a))[0]>3&&S.shore(183+33*Math.cos(a),-36+23*Math.sin(a))<-3)
// The snow, with the same kind of smooth noise that the game uses.
const size=512,mask=new Uint8Array(size*size);let seed=7
const rough=Float64Array.from({length:4096},()=>((seed=(seed*16807)%2147483647)/2147483647))
for(let j=0;j<size;j++)for(let i=0;i<size;i++){
 const u=i/64,v=j/64,a=Math.floor(u),b=Math.floor(v),f=u-a,g=v-b,at=(p,q)=>rough[(p&7)+(q&7)*8]
 mask[j*size+i]=255*((at(a,b)*(1-f)+at(a+1,b)*f)*(1-g)+(at(a,b+1)*(1-f)+at(a+1,b+1)*f)*g)
}
const pack=makeSnowpack(mask,plan)
let deep=0,thin=0,fields=0,ploughed=0
for(let x=-100;x<270;x+=3.1)for(let z=-250;z<220;z+=3.3){
 const h=pack.sample(x,z);assert(Number.isFinite(h)&&h>=0&&h<1.2)
 if(plan.inside(x,z)<8)continue
 if(plan.paved(x,z)<-2){thin+=h;ploughed++}else if(plan.paved(x,z)>4){deep+=h;fields++}
}
assert(ploughed>1000&&fields>1000&&deep/fields>.1&&thin/ploughed<deep/fields*.6)
console.log('PASS site',S.lines.length,'roads',metres,'m',things.length,'obstacles',trees.length,'trees','snow cm',(thin/ploughed*100).toFixed(1),(deep/fields*100).toFixed(1))

const {checkSurfaces}=await import('./winterSurfaces.mjs')
checkSurfaces(plan)
