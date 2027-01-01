import {barriers} from './forestplan.js'
import {paint,paints as P} from './yardkit.js'
import {hats,figure,settle,sizes} from './snowmen.js'

const {PI,sin,cos,abs,hypot,max,min}=Math
export function flag(c,w,h){
 c.fillStyle='#192532';c.fillRect(0,0,w,h)
 c.fillStyle='#ffbb41';c.fillRect(w*.27,0,w*.46,h)
 c.fillStyle='#192532';c.font='italic 900 '+h*.73+'px sans-serif';c.textAlign='center'
 c.fillText('KISA  •  FOLKRACE',w*.5,h*.76,w*.42)
 c.fillStyle='#f9f8f2'
 for(let j=0;j<4;j++)for(let i=0;i<16;i++)if((i+j)%2)for(const x of [0,.737])c.fillRect(w*(x+i*.0164),j*h/4,w*.0164,h/4)
}
// The stand, with its front to the west: where it is, half its length, how far
// apart the seats are, and the letters that the pale seats make.
export const stand={x:-74,z:57,half:11,seat:.83,rows:6}
const letters=['1001 1 0111 0110','1010 1 1000 1001','1100 1 0110 1111','1010 1 0001 1001','1001 1 1110 1001']
const height=row=>.55+row*.43
// Who sits where, as row and seat. They leave the letters free.
export const seats=(()=>{let k=71;const rand=()=>(k=k*16807%2147483647)/2147483647,out=[];for(let row=0;row<6;row++)for(let i=-11;i<=11;i++)if((row===0||abs(i)>8)&&rand()<.86||rand()<.035)out.push([row,i,floor5(rand()),.60+.12*rand(),rand()]);return out})()
function floor5(v){return Math.floor(v*5)}

export function arena(kit,text,sign,coarse=false){
 const red=paint(0xbd3219,.65),white=paint(0xe4e1ce,.68),steel=P.zinc,black=paint(0x191f24,.84)
 const bridge=kit.at(-90,0,56),wire=bridge.at(0,0,0).fine()
 // Lattice towers and a beam between them, with the sign on both sides.
 for(const s of [-1,1]){
  for(const a of [-1,1])for(const b of [-1,1])bridge.box(s*9+a*.17,2.95,b*.17,.06,5.9,.06,steel,{r:0})
  for(let i=0;i<9;i++)for(const b of [-1,1]){const y=.6+i*.6,q=i%2?1:-1;wire.bar([s*9-q*.17,y,b*.17],[s*9+q*.17,y+.6,b*.17],.016,steel,4);wire.bar([s*9+b*.17,y,-q*.17],[s*9+b*.17,y+.6,q*.17],.016,steel,4)}
  for(let i=0;i<5;i++)bridge.cyl(s*9,.14+i*.26,0,.59,.245,i%2?white:black,{n:12})
  bridge.cap(s*9,1.3,0,.95,.95,.14,{nx:5,nz:5,over:.02});bridge.cap(s*9,5.9,0,.42,.42,.12,{nx:3,nz:3,over:.02})
  bridge.print(0,5,s*.19,18.4,1.22,1024,flag,{ry:s>0?0:PI,glow:.26,night:.7})
  // Lamps on arms light the sign up from above.
  for(const x of [-6.5,-2.2,2.2,6.5]){wire.bar([x,5.66,s*.16],[x,5.95,s*.75],.018,steel,4);bridge.box(x,5.95,s*.80,.42,.09,.16,P.iron,{r:0,rx:s*.5});bridge.box(x,5.90,s*.78,.36,.03,.11,P.lamp,{r:0,rx:s*.5})}
 }
 bridge.box(0,5,0,18.45,1.26,.36,black);bridge.cap(0,5.63,0,18.4,.36,.13,{nx:coarse?14:24,nz:2,over:.03});wire.icicles([-9,4.38,.17],[9,4.38,.17],coarse?18:46,.34,5)
 for(const [x,a,b] of barriers){
  const g=kit.at(x,0,a)
  for(let i=0;i<b-a;i+=2){
   g.box(0,.39,i+1,.34,.78,1.99,i%4?red:white)
   g.box(0,.805,i+1,.38,.06,2,P.snow)
  }
 }
 grandstand(kit,text,coarse)
 bunting(kit,coarse)
 for(const z of [22,34,46,58,70]){
  const g=kit.at(-124,0,z),f=g.at(0,0,0).fine(),roof=z%8===2?red:white
  for(const s of [-1,1])for(const t of [-1,1]){g.box(s*3,1.55,t*3,.075,3.1,.075,steel);f.bar([s*3,2.5,t*3],[s*2.4,2.96,t*3],.022,steel,4);f.bar([s*3,2.5,t*3],[s*3,2.96,t*2.4],.022,steel,4)}
  g.box(0,3.12,0,6.6,.30,6.6,roof);g.cap(0,3.27,0,6.5,6.5,.26,{cell:.6});f.icicles([3.3,2.98,-3.2],[3.3,2.98,3.2],coarse?9:22,.38,z)
  // Lamp under the roof, and the number of the place on the edge.
  g.box(0,2.95,0,1.5,.06,.16,P.lamp,{r:0});kit.light(-124,2.9,z,.5,1)
  g.print(3.32,3.12,2.5,.9,.27,128,text('PLATS '+(z-10)/12,'#f4f1e4','#20262e'),{ry:PI/2,glow:.12})
 }
 for(const [x,z,r,label] of [[-101,93,.7,'DEPÅ'],[-100,10,-.5,'UT'],[-81,-51,.25,'›  ›  ›'],[111,-26,-1.7,'›  ›  ›'],[83,115,-2.5,'›  ›  ›']])
  sign(x,z,r,[{w:2.9,h:.88,y:2.3,px:384,draw:text(label,'#171c24','#ffc542')}])
}
// What is written on the boards along the front of the stand.
const ads=[['KORV-KJELLES GRILL','#fff4d2','#a3261b'],['BUCKLOR & SÖNER PLÅT','#1b2530','#f3c037'],['GRUS OCH GREJER','#f4f1e6','#235a3f'],['SKROTEN I SVÄNGEN','#f8f5ea','#1d4a86'],['VÅFFELSTUGAN','#7a1f18','#f4ead0'],['DÄCK · FÄLG · DÄCK','#f4c12e','#1b2027'],['TOVES BÄRGNING','#1b2530','#ee8a24'],['BYGDENS BUSS','#f8f5ea','#7a2a5e']]
function grandstand(kit,text,coarse){
 const g=kit.at(stand.x,0,stand.z),f=g.at(0,0,0).fine(),L=stand.half,steel=P.zinc
 const seat=paint(0xb52a1c,.45,0,'plastic'),pale=paint(0xece7d6,.45,0,'plastic'),clad=paint(0x27425c,.55,.25,'cladding'),beam=paint(0x2c343c,.5,.4),under=paint(0xd9d8d0,.7),yellow=paint(0xf0b323,.5)
 for(let row=0;row<stand.rows;row++){
  const x=-3+row,h=height(row)
  g.box(x,h/2,0,1,h,2*L,P.concrete,{r:0});f.box(x-.47,h+.004,0,.06,.012,2*L,yellow,{r:0})
  for(let i=-11;i<=11;i++){
   const at=letters[5-row]?.replaceAll(' ','0')[i+8],m=at==='1'?pale:seat,z=i*stand.seat
   g.box(x+.10,h+.36,z,.42,.05,.52,m,{r:0});g.box(x+.33,h+.60,z,.05,.46,.52,m,{r:0,rz:-.16});if(!coarse)f.box(x+.16,h+.17,z,.05,.34,.08,steel,{r:0})
  }
  // Snow that has blown in on the lowest rows.
  if(row<2)f.cap(x-.2,h,0,.5,2*L-1,.05-.02*row,{nx:2,nz:20,over:0})
 }
 // Stairs at both ends, with a yellow rail.
 for(const s of [-1,1]){
  for(let row=0;row<5;row++)f.box(-2.62+row,height(row)+.107,s*(L-.42),.26,.215,.8,P.concrete,{r:0})
  g.bar([-3.3,1.55,s*(L-.86)],[2.3,3.95,s*(L-.86)],.025,yellow,6);for(let k=0;k<5;k++)f.bar([-3.1+k*1.3,height(k*1.3)-.1,s*(L-.86)],[-3.1+k*1.3,1.63+k*.557,s*(L-.86)],.018,yellow,5)
  // The gables are closed to the wind up to the height of a shoulder.
  const z=s*(L+.06);for(const flip of [false,true])g.sheet([[[-3.5,0,z],[0,0,z],[3.5,0,z]],[[-3.5,1.5,z],[0,3.1,z],[3.5,5.7,z]]],clad,{flip,flat:true})
  g.bar([-3.5,1.5,z],[0,3.1,z],.04,steel,5);g.bar([0,3.1,z],[3.5,5.7,z],.04,steel,5)
 }
 g.box(3.5,2.88,0,.10,5.76,2*L+.2,clad,{r:0})
 g.box(3.57,4.4,0,.06,1.24,13.2,paint(0x192532,.6),{r:0});g.print(3.61,4.4,0,13,1.15,768,text('KISA MOTORSTADION','#ffbb41','#192532'),{ry:PI/2,glow:.16,night:.6})
 for(const z of [-5,0,5]){f.bar([3.6,5.2,z],[4.1,5.45,z],.02,steel,4);f.box(4.12,5.43,z,.16,.08,.4,P.lamp,{r:0})}
 // The roof hangs on frames from behind, so that nobody sits behind a post.
 for(const z of [-10.8,-5.4,0,5.4,10.8]){
  g.box(3.38,2.95,z,.16,5.9,.18,beam,{r:0});g.bar([3.35,3.7,z],[-.6,5.83,z],.055,beam,6);g.bar([3.4,5.66,z],[-4.1,6.27,z],.07,beam,6);f.bar([1.35,4.8,z],[1.6,5.75,z],.03,beam,5)
 }
 g.box(-.3,6.07,0,7.95,.11,2*L+.9,under,{rz:-.081,r:0});g.box(-.3,6.14,0,8.0,.05,2*L+1,paint(0x8b2a1e,.6,.2),{rz:-.081,r:0});g.cap(-.3,6.17,0,7.9,2*L+.9,.32,{rz:-.081,cell:coarse?1.1:.7,over:.06})
 for(let k=-3;k<=3;k++)f.box(-.3,5.99,k*3.4,7.8,.09,.09,beam,{rz:-.081,r:0})
 f.icicles([-4.22,6.2,-L],[-4.22,6.2,L],coarse?26:70,.55,7)
 g.box(-4.28,6.42,0,.09,.62,2*L+1,paint(0x9b2417,.5),{r:0});g.print(-4.335,6.42,0,8.6,.55,768,text('KISA FOLKRACE','#fff4d2','#9b2417'),{ry:-PI/2,glow:.16,night:.8})
 for(const z of [-8.4,-2.8,2.8,8.4]){g.box(-1.4,6.03,z,.16,.07,1.9,P.lamp,{r:0,rz:-.081});kit.light(stand.x-1.4,5.9,stand.z+z,.75,1)}
 // Boards along the front.
 const wide=2*L/ads.length
 ads.forEach(([word,ink,ground],i)=>{const z=(i-(ads.length-1)/2)*wide;g.box(-3.58,.62,z,.05,.80,wide-.08,P.dull,{r:0});g.print(-3.612,.62,z,wide-.14,.74,384,text(word,ink,ground),{ry:-PI/2,glow:.10,night:.10})})
 f.cap(-3.58,1.02,0,.07,2*L,.05,{nx:2,nz:24,over:.01})
 // The cabin on the roof, where the speaker sits with a lamp and a thermos.
 const c=g.at(1.2,5.85,0),q=c.at(0,0,0).fine(),wood=paint(0x8c2a1d,.82,0,'wood'),trim=paint(0xe6e2d4,.7,0,'wood')
 c.box(0,1.35,0,2.2,2.3,4.2,wood,{r:0});for(const s of [-1,1])for(const t of [-1,1])c.box(s*1.1,1.35,t*2.1,.12,2.34,.12,trim,{r:0})
 for(const k of [-1,0,1]){c.quad(-1.112,1.55,k*1.3,1.16,1.0,P.warm,{ry:-PI/2});for(const e of [-1,1])q.box(-1.13,1.55,k*1.3+e*.60,.05,1.1,.07,trim,{r:0});q.box(-1.13,2.08,k*1.3,.05,.07,1.27,trim,{r:0});q.box(-1.13,1.02,k*1.3,.08,.07,1.27,trim,{r:0})}
 // Somebody is in there: a head and a hat against the light.
 q.cyl(-1.118,1.32,.36,.20,.006,P.black,{rz:PI/2,n:14});q.box(-1.118,1.56,.36,.006,.18,.30,P.black,{r:0});q.box(-1.118,1.47,.36,.006,.03,.44,P.black,{r:0})
 c.box(-.1,2.58,0,2.8,.12,4.8,beam,{r:0});c.cap(-.1,2.64,0,2.75,4.7,.24,{nx:7,nz:10})
 c.bar([.7,2.6,-1.5],[.7,5.3,-1.5],.025,steel,5);for(const y of [4.4,4.75,5.1])q.bar([.7,y,-1.9+.1*(y-4.4)],[.7,y,-1.1-.1*(y-4.4)],.008,steel,4)
 for(const s of [-1,1]){const h=c.at(-1.35,2.3,s*2.25,0);h.cyl(-.12,.2,0,.06,.34,P.dull,{r2:.21,rz:PI/2-.15,n:12})}
}
// Pennants on lines. They hang still, since the lines are stretched hard.
function bunting(kit,coarse){
 const cloth=[0xd8341f,0xf2efe2,0x1f5aa8,0xf3bd2a].map(c=>paint(c,.85,0,'cloth')),f=kit.at(0,0,0).fine(),cord=paint(0x22262b,.8)
 for(const [a,b,sag] of [[[-99,5.9,56],[-104,7.6,49],.5],[[-81,5.9,56],[-78.3,6.4,47],.5],[[-81,5.9,56],[-78.3,6.4,67],.6],[[-127,3.2,19],[-104,7.4,49],1.1],[[-104,7.4,49],[-121,3.2,73],1.0],[[-115,4.4,95],[-121,3.2,73],.7],[[-115,4.4,95],[-107,4.2,113],.7]]){
  const l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.round(l/(coarse?.62:.42)),u=(b[0]-a[0])/l,w=(b[2]-a[2])/l,at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t]
  f.tube(Array.from({length:9},(_,i)=>at(i/8)),.008,cord,{n:3,step:2})
  for(let i=0;i<n;i++){const [x,y,z]=at((i+.5)/n),s=coarse?.19:.15,o=.05*sin(i*2.3);for(const flip of [false,true])f.sheet([[[x-u*s,y,z-w*s],[x+u*s,y,z+w*s]],[[x-w*o,y-.36,z+u*o],[x-w*o+.001*u,y-.36,z+u*o+.001*w]]],cloth[i%4],{flip})}
 }
}
// Hats with fewer corners. Nobody comes closer to the seats than ten metres.
function plain(p){
 const q=new Proxy(p,{get:(o,k)=>k==='cyl'?(x,y,z,r,h,m,e={})=>(o.cyl(x,y,z,r,h,m,{...e,n:min(e.n??8,8)}),q):k==='tube'?(line,r,m,e={})=>(o.tube(line,r,m,{...e,n:4,step:1}),q):typeof o[k]!=='function'?o[k]:(...a)=>{const r=o[k](...a);return r===o?q:r}})
 return q
}
// Those who sit in the stand. They get up and jump when somebody comes by,
// and it goes like a wave along the rows.
export function audience({kit,racers}){
 if(!kit)return null
 const wool=[0xb01c24,0x1f6b46,0xd9a21b,0x2456a6,0x7a2a6e],stick=paint(0x4a3524,.85,0,'bark')
 const crews=[0,1,2,3,4].map(look=>{
  const own=seats.filter(s=>s[2]===look).map(([row,i,,size,own],k)=>({x:stand.x-3+row+.08,y:height(row)+.02,z:stand.z+i*stand.seat,size,own,up:0}))
  const proto=settle(kit.prototype(p=>{figure(p,look,false,false);hats[look](plain(p.at(0,sizes[2][0]+sizes[2][1]*.62,0,.4,.07*(look%3-1),.09)))
   // A flag in the twig that waves.
   const s=look%2?1:-1,x=s*.80,y=1.54,cloth=paint(wool[look],.85,0,'cloth');p.bar([x,y-.25,-.02],[x+s*.05,y+.62,-.04],.010,stick,4)
   for(const flip of [false,true])p.sheet([0,1].map(j=>Array.from({length:6},(_,i)=>[x+s*(.045+i*.085),y+.60-j*.34+.03*sin(i*1.1),-.04+.05*sin(i*1.5+look)])),cloth,{flip})}),look)
  const mesh=kit.repeat(proto,own.map(m=>[m.x,m.y,m.z,PI/2+.3*(m.own-.5),m.size]),{cast:false,fine:true})
  return {own,mesh,rest:mesh.instanceMatrix.array.slice(),still:true}
 })
 return {crews,update(seconds,cam){
  const away=hypot(cam.x-stand.x,cam.z-stand.z)
  for(const c of crews){
   c.mesh.visible=away<170
   let moved=false;const a=c.mesh.instanceMatrix.array
   c.own.forEach((m,k)=>{
    let glad=0;if(away<110)for(const r of racers()){const v=r.speed;if(v<4)continue;const d=hypot(r.x-m.x,(r.z-m.z)*1.25);glad=max(glad,min(1,(34-d)/14)*min(1,v/9))}
    m.up+=(max(0,glad)-m.up)*.08
    if(m.up<.01&&c.still)return
    const t=seconds*(5.4+1.7*m.own)+m.own*6.3+m.z*.35,hop=m.up*abs(sin(t)),o=k*16,sway=m.up*.13*sin(t+.7),cs=cos(sway),sn=sin(sway)
    // Lean to the side along the row, and up from the seat.
    for(const j of [0,4,8]){const y=c.rest[o+j+1],z=c.rest[o+j+2];a[o+j+1]=y*cs-z*sn;a[o+j+2]=y*sn+z*cs}
    a[o+13]=c.rest[o+13]+.26*hop;moved=true
   })
   if(moved)c.mesh.instanceMatrix.needsUpdate=true
   c.still=!c.own.some(m=>m.up>=.01)
  }
 }}
}
