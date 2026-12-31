import * as T from './three.module.js'
import {paint,paints as P} from './yardkit.js'
import {skogen,atLake,atDepot} from './bana.js'
import {glades,letterboxes,portals,roads} from './forestplan.js'
import {heaps,bales,timber,tower,rocks,fences,walls,jetties,angler,site,halls,polygon,upon} from './site.js'

// What stands along the edges of the map, away from the shop: bales, logs, a
// hunting tower, boulders, fences, the jetty and all that lies about in a wood.
// Ämmern has the same things along its shores, in places of its own.
const {sin,cos,PI,max,min,abs,hypot,floor,atan2,sqrt}=Math

// The moose as he looks on a road sign, walking to the left. 86 by 78 units.
export function elk(c){
 const shape=(...p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
 shape([2,34],[5,29],[15,21],[23,18],[33,14],[41,15],[56,20],[74,20],[80,24],[82,32],[80,40],[78,49],[82,59],[80,77],[75,77],[76,61],[70,51],[65,43],[50,45],[40,44],[39,55],[39,77],[34,77],[34,56],[30,42],[25,35],[19,33],[16,42],[13,33],[8,38],[3,38])
 shape([44,42],[47,59],[46,77],[41,77],[42,59],[38,42]);shape([72,42],[68,56],[70,77],[65,77],[63,57],[62,42])
 shape([17,20],[12,15],[5,12],[3,6],[8,9],[8,2],[12,7],[15,0],[17,7],[22,1],[22,8],[28,4],[26,11],[22,16],[20,20])
}

// One corner per place, so that a body gets round normals.
function weld(g){
 const p=g.attributes.position,seen=new Map,index=[],points=[]
 for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(4)).join();if(!seen.has(k)){seen.set(k,points.length/3);points.push(p.getX(i),p.getY(i),p.getZ(i))}index.push(seen.get(k))}
 const o=new T.BufferGeometry;o.setAttribute('position',new T.Float32BufferAttribute(points,3));o.setIndex(index);return o
}

export function outskirts({kit,coarse,at,plan}){
 let k=9127;const rand=()=>((k=(k*9301+49297)%233280)/233280)
 // The end of a log: rings, a few cracks and the bark round it.
 const rings=v=>(c,W,H)=>{
  c.clearRect(0,0,W,H);c.translate(W/2,H/2);c.fillStyle='#3d2c20';c.beginPath();c.arc(0,0,W*.495,0,7);c.fill();c.fillStyle='#d9b27c';c.beginPath();c.arc(0,0,W*.455,0,7);c.fill();c.fillStyle='#b98552';c.beginPath();c.arc(W*.02,0,W*.24,0,7);c.fill()
  for(let i=1;i<13;i++){c.strokeStyle=i%3?'#8a5f3a55':'#6d472999';c.lineWidth=W*.010;c.beginPath();for(let a=0;a<6.4;a+=.3){const r=W*.036*i*(1+.05*sin(a*2+v)+.03*sin(a*5+i));c.lineTo(W*.02*(1-i/13)+r*cos(a),r*sin(a))}c.stroke()}
  if(skogen){
   // Saw teeth run across the growth rings. Leave a few strips of bark
   // on the sapwood, with short splits working inward from the rim.
   c.strokeStyle='#ffead02a';c.lineWidth=W*.006
   for(let i=-16;i<=16;i++){
    const y=W*(i+.22*sin(i*43))*.026,x=sqrt((W*.44)**2-y*y)
    c.beginPath();c.moveTo(-x,y);c.lineTo(x,y);c.stroke()
   }
   for(let i=0;i<23;i++){
    const a=i*2.4+v,r=W*(.432+.022*sin(i*71))
    c.lineWidth=.043*W;c.strokeStyle=i%3?'#57381caf':'#85664dcb'
    c.beginPath();c.arc(0,0,r,a,a+.18+.1*cos(i*27));c.stroke()
   }
  }
  c.strokeStyle='#4a3220'
  for(let i=0;i<4;i++){
   const a=i*1.7+v,l=W*(.16+.22*((i*.618+v*.37)%1));c.lineWidth=W*.012;c.beginPath()
   if(skogen){
    c.moveTo(W*.47*cos(a),W*.47*sin(a));c.lineTo(W*.38*cos(a+.045),W*.38*sin(a+.045))
   }else c.moveTo(0,0)
   c.lineTo(l*cos(a),l*sin(a));c.stroke()
  }
 }
 const wood=paint(0x857a6c,.85,0,'wood'),fresh=paint(0xc09a66,.8,0,'wood'),bark=paint(0x4a382b,.95,0,'bark'),grey=paint(0x6d675f,.9,0,'wood')
 // ── Bales in white plastic ──
 {
  const roll=kit.prototype(p=>{
   // The film is stretched over the edges and wrinkled at the ends.
   const rows=[];for(const [x,r] of [[-.615,.0],[-.61,.30],[-.60,.52],[-.565,.585],[-.50,.612],[-.2,.625],[.2,.625],[.50,.612],[.565,.585],[.60,.52],[.61,.30],[.615,.0]])rows.push(Array.from({length:21},(_,i)=>{const a=i/20*2*PI,q=r*(1+.012*sin(a*7+x*9)+(r<.55?.03*sin(a*11):0));return [x,.60+q*cos(a),q*sin(a)]}))
   p.sheet(rows,paint(0xe9ecea,.30,0,'plastic'))
  }),hat=kit.prototype(p=>p.cap(0,1.13,0,1.12,.86,.26,{nx:7,nz:7,over:.05})),rows=[],tops=[]
  for(const [x,z,layer,a] of bales){
   const y=layer?1.12:upon(at,x,z,.5)-.03;rows.push([x,y,z,a+PI/2*(layer||a?0:0),1])
   if(!bales.some(b=>b[2]>layer&&hypot(b[0]-x,b[1]-z)<1))tops.push([x,y,z,a,1])
  }
  // Heavy, but they roll when they are hit. The snow on top goes along.
  const from=kit.things.length;kit.scatter(roll,rows,{kind:'bale',mass:230,hold:1.4,grip:.5,bounce:.08,drag:.1,round:.6,boxes:[[0,.6,0,.6,.58,.58]]},{tones:[0xf2f4f2,0xeef1ee,0xf2f4f2,0xdfe9df,0xf2f4f2,0xf0f0ea]})
  const hats=kit.repeat(hat,tops,{cast:false});hats.frustumCulled=false;tops.forEach(([x,y,z],i)=>kit.things.slice(from).find(t=>t.x===x&&t.y===y&&t.z===z).copies.push({mesh:hats,i}))
 }
 // ── Logs beside Bygdevägen ──
 {
  const ends=[rings(0),rings(2.1)],log=kit.prototype(p=>{p.cyl(0,0,0,.5,1,bark,{r2:.46,n:coarse?6:8,caps:0,rx:PI/2});for(const s of [-1,1])p.print(0,0,s*.502,s>0?.95:1.03,s>0?.95:1.03,128,ends[s>0?0:1],{ry:s>0?0:PI,rough:.85})}),rows=[]
  for(const [x,z,l,a] of timber){
   const ground=upon(at,x,z,.4),g=kit.at(x,ground,z,a),d=coarse?.42:.30,cs=cos(a),sn=sin(a),top=[]
   for(const s of [-1.3,1.3])g.box(0,.09,s,l-.6,.18,.2,grey)
   for(let j=0;j<(coarse?5:7);j++){
    const n=floor((l-j*.95)/d)
    for(let i=0;i<n;i++){const u=(i-(n-1)/2)*d+.03*(rand()-.5),y=.32+j*d*.87+.02*rand(),r=d*(.90+.12*rand());rows.push([x+u*cs,ground+y,z-u*sn,a+.02*(rand()-.5),1,0,0,r,4.1+.5*rand()])}
    top.push([n*d,.32+j*d*.87+d*.4])
   }
   // Each layer that shows carries its own strip of snow.
   const [w,y]=top.at(-1);g.cap(0,y,0,w,4.1,.34,{cell:.45});for(let j=0;j<top.length-1;j++)for(const s of [-1,1])g.cap(s*(top[j][0]+top[j+1][0])/4,top[j][1]-.02,0,(top[j][0]-top[j+1][0])/2,4.0,.13,{nx:2,nz:9})
   for(const s of [-1,1])for(const q of [-1.2,1.2])g.bar([s*(l/2+.05),0,q],[s*(l/2-.25),1.7,q],.06,bark,6)
  }
  // Long along the stem and thin across it.
  // Roll each log around its own long axis. Vary heartwood and bark
  // without spending another sign-atlas slot or breaking off the ends.
  const m=kit.logs=kit.repeat(log,rows.map((r,i)=>{
   const pose=r.slice(0,7)
   if(skogen)pose[6]=i*2.39996
   return pose
  }),{cast:true,tones:skogen?[0xfff9eb,0xe3d1ba,0xf5ebdf,0xe0d5c9,0xffffff,0xdfc9b9,0xe2dfd7]:null}),M=new T.Matrix4,S=new T.Matrix4
  rows.forEach((r,i)=>{m.getMatrixAt(i,M);m.setMatrixAt(i,M.multiply(S.makeScale(r[7],r[7],r[8])))});m.instanceMatrix.needsUpdate=true
 }
 // ── The hunting tower, with nobody in it ──
 {
  const [x,z]=tower,g=kit.at(x,upon(at,x,z,.4),z,.22),f=g.at(0,0,0).fine()
  for(const s of [-1,1])for(const q of [-1,1]){g.bar([s*1.05,-.1,q*1.05],[s*.82,5.4,q*.82],.065,bark,7);f.bar([s*1.0,.7,-q*1.0],[s*.9,2.9,q*.9],.035,grey,5);f.bar([-q*1.0,.7,s*1.0],[q*.9,2.9,s*.9],.035,grey,5)}
  for(let i=0;i<9;i++)g.box(-.96+i*.24,3.2,0,.21,.04,2.0,wood,{r:0});for(let j=0;j<5;j++)for(const s of [-1,1]){g.box(0,3.4+j*.2,s*.98,2.0,.17,.03,wood,{r:0,rz:.006*(j%2?1:-1)});g.box(s*.98,3.4+j*.2,s>0?0:-.35,.03,.17,s>0?2.0:1.3,wood,{r:0})}
  g.box(0,5.5,0,2.5,.05,2.5,wood,{rx:.12});g.cap(0,5.53,0,2.45,2.45,.32,{rx:.12,cell:.4});g.box(.2,3.6,.5,1.2,.05,.3,wood)
  for(const s of [-1,1])g.bar([-1.02+0,.0,.62+s*.24],[-1.0,4.0,.62+s*.22],.032,bark,6);for(let i=0;i<11;i++)f.bar([-1.02,.3+i*.32,.36],[-1.02,.3+i*.32,.88],.022,grey,5);g.cap(0,3.22,0,1.9,1.9,.1,{cell:.5})
 }
 // ── Boulders ──
 const boulder=(v,fine)=>kit.prototype(p=>{
  const g=weld(new T.IcosahedronGeometry(1,fine)),q=g.attributes.position,n=new T.Vector3
  // Cut by the ice along a few planes, and worn round since.
  const cuts=Array.from({length:17},(_,i)=>[new T.Vector3(sin(i*2.4+v),-.25+1.25*((i*.618+v*.23)%1),cos(i*2.4+v)).normalize(),.74+.17*sin(i*3.1+v)])
  for(let i=0;i<q.count;i++){
   n.fromBufferAttribute(q,i);let r=1.06+.07*sin(n.x*3.1+v)+.06*sin(n.y*4+n.z*3.3+v*2)
   // A soft minimum leaves every edge a little worn.
   for(const [c,d] of cuts){const e=n.dot(c);if(e>.12){const w=d/e,h=max(0,min(1,.5+.5*(w-r)/.07));r=w*(1-h)+r*h-.07*h*(1-h)}}
   r+=.026*sin(n.x*17+v*3)*sin(n.y*15+1)*sin(n.z*16+v)+.034*abs(sin(n.x*6.3+n.y*8.1+v))*sin(n.z*7.7-n.y*5.2);q.setXYZ(i,n.x*r,n.y*r*.70+.42,n.z*r)
  }
  g.computeVertexNormals();p.mesh(g,paint(skogen?0x6d6a64:0x7d7973,.94,0,'stone',{wear:skogen?1:.25}))
  // The snow is the upper side of the same stone, lifted and rounded. How
  // steep the stone is decides, smoothed so that the snow bridges a crack.
  const s=g.clone(),m=s.attributes.position,o=s.attributes.normal,near=Array.from({length:m.count},()=>new Set),id=s.index.array
  for(let i=0;i<id.length;i+=3)for(let j=0;j<3;j++){near[id[i+j]].add(id[i+(j+1)%3]);near[id[i+j]].add(id[i+(j+2)%3])}
  let up=Array.from({length:m.count},(_,i)=>o.getY(i));for(let t=0;t<(coarse?2:4);t++)up=up.map((u,i)=>{let a=u*2,w=2;for(const j of near[i]){a+=up[j];w++}return a/w})
  for(let i=0;i<m.count;i++){const q=m.getX(i)*5.1+v,t=max(0,min(1,(up[i]-.50+.09*sin(q)*sin(m.getZ(i)*4.3+v)+.05*sin(q*2.7))/.24)),l=t*t*(3-2*t);m.setXYZ(i,m.getX(i)*(.88+.14*l),(m.getY(i)-.42)*(.88+.12*l)+.42+.12*l,m.getZ(i)*(.88+.14*l))}
  s.computeVertexNormals();p.mesh(s,P.snow)
 }),stones=[0,2,5].map(v=>boulder(v,coarse?3:6)),pebbles=[0,2,5].map(v=>boulder(v,coarse?1:2))
 // Bake the colour into the rock half of each prototype, before it
 // is instanced. The snow half has the same topology and stays clean.
 if(skogen||atLake)for(const [v,stone] of [...stones,...pebbles].entries()){
  const {position:p,tint,normal}=stone.attributes
  for(let i=0;i<p.count/2;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   // Inclined pale veins cross the exposed faces. Lichen gathers on
   // the shoulders and the wet foot at the snow line stays dark.
   const bedding=y+.27*x-.13*z+.055*sin(z*5+v)+.03*sin(x*11+z*4)
   const vein=max(0,1-abs(bedding-.39-.11*sin(v*4))*12)
   const patch=sin(x*7+v)*sin(z*8-y*5)+.46*cos(y*17+x*3+v)
   const lichen=min(1,max(0,patch+.54*normal.getY(i)-.23))
   const value=.70+.30*min(1,max(0,y*2.4))+.09*sin(bedding*29+v)
   tint.setXYZ(i,tint.getX(i)*value+.10*vein+.05*lichen,
    tint.getY(i)*value+.095*vein+.052*lichen,tint.getZ(i)*value+.12*vein-.044*lichen)
  }
 }
 {
  const piles=[[],[],[]];rocks.forEach(([x,z,r],i)=>piles[i%3].push([x,upon(at,x,z,.4)-.22*r,z,i*2.1,r*.96]))
  // They lie all round the lake, so there only the closest are drawn.
  piles.forEach((l,i)=>kit.repeat(stones[i],l,atLake?{cast:true,near:coarse?90:170,most:coarse?20:44}:{cast:true}))
  // Water seeps out of the ground behind the boulders in the forest and has
  // frozen over the side of them that faces the road, in thick pillars.
  if(skogen){
   const old=paint(0xc4dde2,.14,0,'ice',{wear:.2}),pale=paint(0xe2eff3,.20,0,'ice',{wear:.2});// The large ones close to the road, which are those that anybody sees.
   const wet=[...rocks.entries()].map(([i,[x,z,r]])=>({i,x,z,r,d:plan.paved(x,z)})).filter(o=>o.r>=.85&&o.d<=12&&o.d>=1.2&&o.i%2===0).sort((a,b)=>b.r-b.d*.12-a.r+a.d*.12).slice(0,coarse?9:14)
   for(const {i,x,z,r} of wet){
    const gx=plan.paved(x+.8,z)-plan.paved(x-.8,z),gz=plan.paved(x,z+.8)-plan.paved(x,z-.8),face=Math.atan2(-gx,-gz),base=upon(at,x,z,.4)-.22*r,g=kit.at(x,base,z,face)
    // Feel along the boulder itself, turned the way it lies, so that the ice
    // hugs it. The first half of its corners is the rock.
    const own=stones[i%3].attributes.position,turn=i*2.1-face,c=Math.cos(turn),q=sin(turn),k=r*.96,pts=[]
    for(let n=0;n<own.count/2;n++){const a=own.getX(n)*k,y=own.getY(n)*k,b=own.getZ(n)*k;pts.push([Math.atan2(a*c+b*q,b*c-a*q),y,hypot(a,b)])}
    const crown=max(...pts.map(p=>p[1])),reach=(a,y)=>{let d=0,w=0;for(const [u,v,l] of pts){const e=((u-a)/.42)**2+((v-y)/(.30*k))**2;if(e<6){const f=Math.exp(-e*1.6);d+=l*f;w+=f}}return w>1e-4?d/w:0}
    const across=coarse?20:28,down=coarse?5:7,wide=.72+.22*rand(),shift=rand()*9
    const rows=Array.from({length:down+1},(_,j)=>{
     const t=j/down,y=crown*(.93-.99*t)
     return Array.from({length:across+1},(_,n)=>{
      const u=n/across*2-1,rim=sqrt(max(0,1-u*u)),a=u*wide*(.78+.22*t)
      // Pillars run down it. They grow together at the foot and spread out.
      const pillar=.5+.5*Math.cos(a*14+2*sin(a*5+shift)+.35*sin(t*7+a*9)),thick=(.20*pillar*(.45+.55*t)-.085*(1-t*.75))*rim*min(1,t*5+.2)+.24*(max(0,t-.72)/.28)**1.6*rim
      const l=max(reach(a,y),.35*k*t)+thick-(rim<.05?.10:0)
      return [sin(a)*l,max(y,.0),Math.cos(a)*l]
     })
    })
    g.sheet(rows,old,{flip:true})
    // Icicles from the upper edge, where it still drips.
    for(let n=0;n<(coarse?3:7);n++){const a=(rand()*2-1)*wide*.7,y=crown*(.62+.2*rand()),l=reach(a,y)+.07,h=.18+.35*rand();g.cyl(sin(a)*l,y-h/2,Math.cos(a)*l,.003,h,pale,{r2:.022,n:6,caps:0})}
   }
  }
  // The plough at the car park has scraped up old ice with sand in it.
  if(atDepot){
   const dirty=[paint(0xb4c6cb,.30,0,'ice'),paint(0xd3e2e6,.26,0,'ice'),paint(0x9aa7aa,.42,0,'ice')],blocks=dirty.map((m,i)=>kit.prototype(p=>{p.box(0,.08,0,.62,.24,.42,m,{r:0,rx:.16,rz:.1*i});p.box(.16,.17,-.06,.34,.16,.30,m,{r:0,ry:.7,rz:.3});p.cap(-.05,.19,.03,.36,.24,.05,{nx:3,nz:3})})),lie=[[],[],[]]
   for(const [i,[x,z,w,d]] of heaps.entries())for(let k=0;k<(coarse?7:16);k++){
    const a=rand()*6.28,q=.86+.38*rand(),u=x+Math.cos(a)*w*q,v=z+sin(a)*d*q;lie[(i+k)%3].push([u,at(u,v)-.02,v,rand()*7,.35+.95*rand()**2,.5*(rand()-.5),.5*(rand()-.5)])
   }
   lie.forEach((l,i)=>kit.repeat(blocks[i],l,{cast:false,near:coarse?55:110,most:coarse?30:90}))
  }
  // Many smaller ones beyond the bank and between the trees.
  const small=[[],[],[]];for(let i=0;i<(skogen?1500:atLake?900:210);i++){const x=site.x0+2+(site.w-4)*rand(),z=site.z0+2+(site.h-4)*rand(),e=plan.inside(x,z);if(e>-1.5||e<-20||plan.paved(x,z)<5)continue;small[i%3].push([x,upon(at,x,z,.7)-.1,z,rand()*7,.3+.8*rand()**2])}
  small.forEach((l,i)=>kit.repeat(pebbles[i],l,{cast:false,near:coarse?60:110,most:coarse?14:36}))
  // Dry stone walls, half drowned in snow.
  const run=[[],[],[]]
  for(const [a,b,c,d] of walls){
   const l=hypot(c-a,d-b),n=Math.round(l/.42),ux=(c-a)/l,uz=(d-b)/l
   for(let i=0;i<=n;i++)for(let j=0;j<2;j++){const t=i/n*l,o=(j-.5)*.30+.1*(rand()-.5),x=a+ux*t-uz*o,z=b+uz*t+ux*o;run[(i+j)%3].push([x,upon(at,x,z,.4)+.02+(j+i)%2*.26,z,rand()*7,.26+.12*rand()])}
   for(let q=0;q<l;q+=2){const m=min(1,(l-q)/2),x=a+ux*(q+m),z=b+uz*(q+m);kit.at(x,upon(at,x,z,.4)+.46,z,atan2(-uz,ux)).pliant({id:'wallcap'},g=>g.cap(0,0,0,m*2+.06,.74,.26,{nz:4,cell:.5}))}
  }
  kit.stones=run.map((l,i)=>kit.repeat(pebbles[i],l,{cast:false,fine:true,near:coarse?36:70,most:coarse?60:150}))
 }
 // ── Pole fences: slanting poles between pairs of stakes, tied with withies ──
 {
  const pole=kit.prototype(p=>p.cyl(0,0,0,.031,1,grey,{r2:.021,n:6,caps:2,rz:PI/2})),poles=[]
  for(const [a,b,c,d] of fences){
   const l=hypot(c-a,d-b),ux=(c-a)/l,uz=(d-b)/l,turn=atan2(-uz,ux),n=Math.round(l/1.55)
   for(let i=0;i<=n;i++){const x=a+ux*l*i/n,z=b+uz*l*i/n,ground=kit.at(x,upon(at,x,z,.4),z,turn).fine();ground.pliant({id:'stake'},g=>{for(const s of [-1,1])g.bar([.03*rand(),-.1,s*.09],[.05*rand(),1.28+.12*rand(),s*.07],.024,grey,5);for(const y of [.55,.95])g.cyl(0,y,0,.11,.025,wood,{n:7,caps:0});for(const s of [-1,1])g.cap(.03,1.31,s*.07,.06,.06,.05,{nx:2,nz:2,over:.012})})}
   for(let t=-1;t<l-.4;t+=.31){const u=t+1.7,x=a+ux*u,z=b+uz*u;if(u>l+.6)break;poles.push([x,upon(at,x,z,.4)+.62+.03*rand(),z,turn,1,0,.36+.04*(rand()-.5)])}
  }
  const m=kit.poles=kit.repeat(pole,poles,{fine:true}),M=new T.Matrix4,S=new T.Matrix4().makeScale(3.5,1,1);poles.forEach((_,i)=>{m.getMatrixAt(i,M);m.setMatrixAt(i,M.multiply(S))})
 }
 // ── The jetty, and a rowing boat that waits for spring ──
 for(const [x,z,l,turn] of skogen?[]:jetties){
  const g=kit.at(x,0,z,turn),cs=cos(turn),sn=sin(turn),bx=x+4.6*cs+2.4*sn,bz=z-4.6*sn+2.4*cs
  for(let i=0;i<l/.17;i++)g.box(0,.46,-i*.17,1.3,.04,.15,wood,{r:0,ry:.02*(rand()-.5)});for(const s of [-1,1]){g.box(s*.5,.4,-l/2,.09,.12,l,grey);for(let i=0;i<4;i++)g.cyl(s*.62,.35,-.5-i*(l-1)/3,.065,1.1,bark,{n:7}).cap(s*.62,.9,-.5-i*(l-1)/3,.16,.16,.09,{nx:2,nz:2})}
  g.cap(.1,.48,-l/2+.6,1.1,l-1.8,.16,{nx:4,nz:14});for(const s of [-1,1])g.bar([s*.2,-.1,-l-.06],[s*.2,1.2,-l+.02],.025,P.zinc,6);for(let i=0;i<3;i++)g.bar([-.2,.1+i*.3,-l-.05],[.2,.1+i*.3,-l-.05],.02,P.zinc,6)
  // Upside down on two trestles.
  const hull=paint(0x3e6a78,.5),rows=[]
  for(let i=0;i<=12;i++){const t=i/12*2-1,w=t>0?.64*(1-t**2.3)**.8+.012:.64-.17*t*t,h=.40*(1-.30*max(0,t)**2),lift=.10*max(0,t)**3;rows.push(Array.from({length:11},(_,j)=>{const q=j/10*2-1;return [q*w,.33-lift+h*(1-abs(q)**2.6),t*1.95+.16*max(0,t)*(1-abs(q))]}))}
  rows.unshift(rows[0].map(([x,,z])=>[x*.96,.33,z]))
  kit.at(bx,upon(at,bx,bz,.5),bz,turn+.5).loose({kind:'boat',mass:95,hold:1,grip:.28,wood:1,boxes:[[0,.52,0,.6,.19,1.9],[0,.17,-1.1,.6,.17,.06],[0,.17,1.1,.6,.17,.06]]},b=>{b.sheet(rows,hull,{flip:true});for(const q of [.35,.62,.84])for(const s of [-1,1])b.fine().tube(rows.slice(1).map(r=>{const k=5+s*5*q,i=Math.floor(k),f=k-i,A=r[i],B=r[min(10,i+1)];return [0,1,2].map(n=>A[n]+(B[n]-A[n])*f+(n===1?.006:0))}),.011,paint(0x2f5562,.5),{n:4,step:1});b.fine(false);for(const q of [-1.1,1.1])b.box(0,.17,q,1.2,.34,.12,grey);b.bar([0,.77,-1.6],[0,.77,1.6],.022,wood,5);b.cap(0,.665,-.25,.80,2.7,.20,{nx:7,nz:12,over:.10});b.bar([-.95,.06,-1.4],[-.78,.12,1.3],.022,fresh,5)})
 }
 // ── All that a man needs on the ice ──
 if(!skogen){
  const [x,z,a]=angler,g=kit.at(x,at(x,z),z,a),f=g.at(0,0,0).fine(),slush=paint(0xd6e4ee,.6,0,'snow')
  // The hole, with slush from the drill round it.
  g.cyl(-.2,.012,.905,.085,.01,paint(0x05090d,.04),{n:16});const mush=(u,v,n,big)=>{for(let i=0;i<n;i++){const t=i*2.4+rand(),q=rand(),r=.105+.13*q*q,s=(.014+.034*rand()*(1-.6*q))*big;f.mesh(new T.IcosahedronGeometry(s,1).scale(1+.6*rand(),.55,1),slush,{x:u+r*cos(t),y:.010+s*.12,z:v+r*sin(t),ry:rand()*6})}};mush(-.2,.905,coarse?22:46,1.1)
  for(const [u,v] of [[1.5,2.1],[-1.8,2.6],[-2.3,.2]]){f.cyl(u,.012,v,.08,.008,paint(0x6e8796,.05,0,'ice'),{n:14});mush(u,v,coarse?14:30,.95)}
  // A drill, stuck in the ice.
  const d=g.at(.95,0,.85,.4,.06,.05).fine();d.bar([0,-.05,0],[0,.78,0],.017,P.zinc,6);for(let i=0;i<26;i++){const t=i*.62,q=(i+1)*.62;d.bar([.055*cos(t),.02+i*.017,.055*sin(t)],[.055*cos(q),.02+(i+1)*.017,.055*sin(q)],.011,paint(0x2368a8,.35),4)}d.bar([0,.78,0],[.15,.80,0],.012,P.black,5).bar([.15,.80,0],[.15,1.02,0],.012,P.black,5).bar([.15,1.02,0],[0,1.04,0],.012,P.black,5);d.cyl(0,1.08,0,.035,.05,paint(0xa4421c,.5),{n:9}).cyl(.15,.91,0,.022,.12,paint(0xa4421c,.5),{n:8})
  // Coffee, and a sled that everything came on.
  f.cyl(.46,.15,.30,.045,.26,paint(0x2f5d46,.3,.3),{n:12}).cyl(.46,.305,.30,.036,.06,P.steel,{n:12});f.cyl(.60,.045,.42,.038,.07,paint(0xd9d2c2,.4),{n:10,r2:.042})
  const s=g.at(-1.35,0,-.55,.7),tub=paint(0xc4271d,.35,0,'plastic');s.box(0,.05,0,.50,.04,1.15,tub).box(0,.12,.62,.50,.18,.04,tub,{rx:.45});for(const e of [-1,1])s.box(e*.26,.12,0,.035,.17,1.15,tub,{rz:e*-.25});s.box(0,.12,-.58,.50,.17,.04,tub,{rx:-.2});s.box(.05,.16,-.15,.32,.2,.42,paint(0x3f4a3a,.8,0,'cloth'),{r:.05});s.cap(-.02,.09,.30,.38,.42,.06,{nx:4,nz:4});f.tube([[-1.35+.45,.1,-.05],[-.95,.03,.25],[-.75,.02,.05]],.006,P.black,{n:4})
 }
 // ── What lies about in the wood: stumps, windfalls and twigs ──
 {
  const stump=kit.prototype(p=>{
   p.cyl(0,.18,0,.24,.42,bark,{r2:.19,n:9,caps:0});p.cyl(0,.39,0,.19,.012,fresh,{n:9})
   if(skogen||atLake)for(let i=0;i<(coarse?3:5);i++){
    const a=i*2.4,q=a+.34,r=.34+.09*sin(i*14)
    p.bar([.17*cos(a),.25+.06*sin(i),.17*sin(a)],[r*cos(q),-.03,r*sin(q)],.069,bark,4)
   }
   p.cap(0,.39,0,.36,.36,.16,{nx:5,nz:5,over:.03})
  })
  const windfall=kit.prototype(p=>{p.cyl(0,.19,0,.17,1,bark,{r2:.12,n:8,rx:PI/2});p.cap(0,.32,0,.24,.98,.05,{nx:3,nz:7,over:.0})}),stumps=[],trunks=[]
  const cut=glades.filter(g=>g.kind==='glanta').map(g=>g.line),wooded=skogen?(x,z)=>plan.paved(x,z)>3.5&&(plan.inside(x,z)<-1.5||cut.some(l=>polygon(l,x,z)<-1)):(x,z)=>(atLake?plan.inside(x,z)<-2:x<-90&&z>-34||z<-186&&x<70||z>146&&x<-70)&&plan.paved(x,z)>3.5
  for(let i=0;i<(skogen?5000:900)&&stumps.length<(skogen?90:54);i++){const x=site.x0+3+(skogen?site.w-6:atLake?site.w-10:260)*rand(),z=site.z0+3+(site.h-6)*rand();if(!wooded(x,z)||plan.inside(x,z)<-14)continue;stumps.push([x,upon(at,x,z,.5)-.06,z,rand()*7,.7+.7*rand()])}
  for(let i=0;i<(skogen?6000:900)&&trunks.length<(skogen?130:26);i++){const x=site.x0+6+(skogen?site.w-12:atLake?site.w-10:260)*rand(),z=site.z0+6+(site.h-12)*rand();if(!wooded(x,z)||plan.inside(x,z)>-3||plan.inside(x,z)<-16)continue;trunks.push([x,upon(at,x,z,.6)-.05,z,rand()*7,1,.05*(rand()-.5),0])}
  kit.repeat(stump,stumps,{cast:false,fine:true,near:coarse?40:80});const m=kit.repeat(windfall,trunks,{cast:true}),M=new T.Matrix4,S=new T.Matrix4;trunks.forEach((t,i)=>{m.getMatrixAt(i,M);const s=.9+.7*rand();m.setMatrixAt(i,M.multiply(S.makeScale(s,s,6+6*rand())))})
 }
 if(atLake)return
 if(skogen)storm()
 // ── In the farmyard: a lantern of snowballs and a kick sled ──
 {
  const ball=(g,x,y,z,r,p=P.snow,s=[1,1,1])=>g.mesh(new T.SphereGeometry(r,r>.12?16:9,r>.12?12:7).scale(...s),p,{x,y,z})
  // The candle shines through the gaps, and through the snow itself.
  const warm=[.34,.31,.25,.16,.07,.02].map(v=>paint(0xffe0bd,.9,0,'snow',{night:v})),x=halls.cottage[0]-3.2,z=halls.cottage[1]+9.2,g=kit.at(x,at(x,z)*.7,z),q=.075;for(let j=0;j<6;j++){const n=10-j*2,r=n*q/PI;for(let i=0;i<max(1,n);i++){const a=(i+.5*(j%2))/max(1,n)*2*PI;ball(g,r*cos(a)*(n>0),q+j*q*1.62,r*sin(a)*(n>0),q,warm[j])}}g.cyl(0,.13,0,.05,.22,paint(0xffb45c,.4,0,'light',{night:14}),{n:8});for(const y of [.2,.36])g.cyl(0,y,0,.10-.12*(y-.2),.12,paint(0xffa04a,.5,0,'light',{night:7}),{n:9});kit.light(x,.6,z,.5,1)
  const [sx,sz]=[halls.cottage[0]+6.2,halls.cottage[1]+7],[bx,bz,turn]=skogen?letterboxes:[114.4,-142.6,-PI/2]
  kit.at(sx,at(sx,sz)*.6,sz,2.2).loose({kind:'sled',mass:7,hold:.3,wood:.6,boxes:[[0,.04,.1,.21,.03,1.0],[0,.41,-.25,.21,.03,.22],[0,.7,.12,.24,.27,.05]]},s=>{s.fine();for(const e of [-1,1]){s.tube([[e*.2,.03,1.1],[e*.2,.02,.2],[e*.2,.02,-.75],[e*.2,.12,-.92]],.011,P.zinc,{n:5});s.bar([e*.2,.02,.05],[e*.2,.95,.18],.017,fresh,5);s.bar([e*.2,.03,-.55],[e*.2,.40,-.42],.014,fresh,5)}s.bar([-.27,.95,.18],[.27,.95,.18],.018,fresh,6);for(let i=0;i<5;i++)s.box(0,.40,-.42+i*.085,.4,.018,.06,fresh,{r:0});s.cap(0,.41,-.25,.4,.42,.1,{nx:4,nz:4})})
  // Letter boxes where the track to the farm turns off.
  kit.at(bx,at(bx,bz)*.4,bz,turn).loose({kind:'sign',mass:38,hold:2.2,wood:.6,boxes:[...[-1,1].map(e=>[e*.55,.6,0,.045,.6,.045]),[0,1.32,0,.71,.2,.17]]},p=>{for(const e of [-1,1])p.box(e*.55,.55,0,.09,1.3,.09,grey);p.box(0,1.12,0,1.5,.06,.36,grey);for(const [i,c] of [0x2d5c3f,0x20242b,0xb9b3a2].entries()){p.box(-.48+i*.48,1.32,0,.38,.34,.3,paint(c,.45),{r:.03});p.cap(-.48+i*.48,1.49,0,.37,.3,.13,{nx:4,nz:4})}})
 }
 // What a hundred autumns have done to an old wood: root plates that stand on
 // edge, and spruces that got stuck in the next one and hang over the road.
 function storm(){
  const moss=paint(0x46532f,.95,0,'bark'),soil=paint(0x2b211a,.95,0,'bark')
  const plate=kit.prototype(p=>{
   const g=weld(new T.IcosahedronGeometry(1,coarse?2:3)),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),a=atan2(y,x),k=1+.16*sin(a*5)+.10*sin(a*11+2)+.05*sin(a*23);q.setXYZ(i,x*k*1.25,max(-.3,y*k*1.15+.75),z*.26+.10*sin(x*6)*sin(y*5))}g.computeVertexNormals();p.mesh(g,soil)
   for(let i=0;i<(coarse?9:17);i++){const a=i*.74+.2,l=1.15+.55*((i*.618)%1),b=.3*sin(i*2.3);if(.75+sin(a)*l<-.1)continue;p.bar([cos(a)*.7,.75+sin(a)*.65,0],[cos(a)*l,.75+sin(a)*l,b],.045,bark,5);p.bar([cos(a)*l,.75+sin(a)*l,b],[cos(a+.25)*l*1.25,.75+sin(a+.25)*l*1.2,b*1.8],.022,bark,4)}
   p.cyl(0,.72,1.7,.24,3.4,bark,{r2:.20,n:8,rx:PI/2});p.cap(0,.93,1.8,.34,3.1,.09,{nx:3,nz:8,over:0});p.cap(0,1.86,0,1.5,.34,.16,{nx:7,nz:3})
  }),rows=[]
  for(let i=0;i<4000&&rows.length<34;i++){const x=site.x0+6+(site.w-12)*rand(),z=site.z0+6+(site.h-12)*rand(),e=plan.inside(x,z);if(e>-2.6||e<-7||plan.paved(x,z)<4||rows.some(q=>hypot(q[0]-x,q[2]-z)<16))continue;rows.push([x,at(x,z)*.6-.1,z,rand()*7,.8+.6*rand()])}
  kit.repeat(plate,rows,{cast:true,near:coarse?70:130,most:coarse?12:34})
  // One end lies in the snow and the other is caught high up on the far side.
  const line=roads[0].pts
  portals.forEach(([x,z],n)=>{
   let k=0,b=1e9;line.forEach((p,i)=>{const d=hypot(p[0]-x,p[1]-z);if(d<b&&i&&i<line.length-1){b=d;k=i}})
   const [a,c]=line[k],[u,v]=line[k+1],s=n%2?1:-1,g=kit.at(a,0,c,atan2(u-a,v-c)+PI/2+.25*sin(n*2.2)).at(0,0,0,0,0,0),X=t=>[.2*sin(t*3+n),-.2+(t*s+1)/2*9.2,t*11.5]
   for(let i=0;i<8;i++){const p=X(-1+i/4),q=X(-1+(i+1)/4),t=(i+.5)/8,w=.27*(s>0?1-.62*t:.38+.62*t);g.bar(p,q,w,bark,8);g.bar([p[0],p[1]+w*.42,p[2]],[q[0],q[1]+w*.42,q[2]],w*.82,P.snow,6)}
   // Broken branches, and moss and lichen that hang down over the road.
   for(let i=0;i<(coarse?34:80);i++){
    const t=-.8+1.7*rand(),p=X(t),e=rand()<.5?-1:1,l=.4+1.7*rand()
    if(p[1]<2.2)continue
    const delta=[e*l,(rand()-.35)*l,.8*(rand()-.5)]
    const along=u=>p.map((x,j)=>x+u*delta[j])
    g.bar(p,along(1),.034,bark,4)
    // Both ends of the snow strip and the start of the hanging moss
    // follow the actual limb, including its out-of-plane tilt.
    if(i%5===0){
     const a=along(.09),b=along(.79);a[1]+=.028;b[1]+=.028
     g.bar(a,b,.029,P.snow,4)
    }
    const m=.25+.55*rand(),o=along(.25+.7*rand()),r=.016+.013*rand(),tip=o[0]+.05*(rand()-.5)
    if(o[1]>2)g.bar(o,[tip,max(1.9,o[1]-m),o[2]],r,moss,4)
    if(rand()<.7)g.bar(p,[p[0]+.04,max(1.9,p[1]-.2-m),p[2]],.02,moss,4)
   }
  })
 }
 // ── The dealer has a sale on ──
 if(!skogen)for(const [x,z,a] of [[118.6,170.4,.5],[111.4,206.6,-.4]]){
  kit.at(x,at(x,z)*.7,z,a).loose({kind:'sign',mass:11,hold:.4,wood:.6,boxes:[-1,1].map(s=>[0,.62,s*.17,.39,.6,.06])},g=>{for(const s of [-1,1]){const q=g.at(0,.62,s*.17,s>0?0:PI).at(0,0,0,0,-.22);q.box(0,0,0,.78,1.2,.03,P.black);q.print(0,0,.018,.72,1.12,320,(c,W,H)=>{c.fillStyle='#c4211c';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.textAlign='center';c.font='900 78px Arial';c.fillText('VINTER',W/2,120,W-30);c.fillText('REA',W/2,204,W-30);c.fillStyle='#ffd21f';c.fillRect(0,248,W,130);c.fillStyle='#14161a';c.font='900 64px Arial';c.fillText('0 kr',W/2,312,W-40);c.font='700 40px Arial';c.fillText('i snö på köpet',W/2,360,W-24);c.fillStyle='#fff';c.font='700 34px Arial';c.fillText('Skrapa ingår ej',W/2,446,W-24)},{glow:.15})}
  g.cap(0,1.2,0,.74,.16,.08,{nz:2,nx:6})})
 }
}
