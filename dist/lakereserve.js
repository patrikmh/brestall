import {bankShapes,reserveTrees} from './reserve.js'
import {fronts,halls,masts,streetLamps,flagpoles,trucks,heaps,rocks,bales,jetties,tip,tents,signs,barriers,goat,angler,gate,track,detours} from './ammern.js'
import {trials} from './laps.js'
import {lakePennants,lakeBanner,lakeSleeve,lakeArrows,lakeBends} from './lakeside.js'

// Plain scenery on the lake for devices without WebGL 2. The processor draws
// every triangle there, so each thing is only a few boxes in the right place,
// and the land lies as flat as the ice.
export function reserveLake({scene,group,mesh,box,cyl,label,canvas,std,flat,T,trees,plan}){
 const {PI,atan2,hypot}=Math,snow=0xe7f0ff,steel=std(0x858993,.4,.4),dark=0x232a33,white=flat(0xfff3cf),lit=flat(0xffc873),wood=0x6b5d4c
 // Share artwork with the full course. Subdivide long faces because the
 // rasterizer skips triangles that straddle the camera's near plane.
 const sign=(W,H,draw)=>new T.MeshBasicMaterial({map:canvas(W,H,draw)})
 const panel=(g,x,y,z,w,h,m,ry=0)=>{
  const p=mesh(g,new T.PlaneGeometry(w,h,Math.ceil(w/2.5)),m,x,y,z)
  p.rotation.y=ry
 }
 const sash=sign(160,192,(c,w,h)=>{
  c.fillStyle='#f6ead7';c.fillRect(0,0,w,h)
  const glass=c.createLinearGradient(0,0,0,h)
  glass.addColorStop(0,'#ba7450');glass.addColorStop(.52,'#ffecb6');glass.addColorStop(1,'#e9974b')
  c.fillStyle=glass
  for(let i=0;i<2;i++)for(let j=0;j<3;j++)c.fillRect(9+74*i,9+60*j,68,54)
 })
 const gates=sign(320,256,(c,w,h)=>{
  c.fillStyle='#ebe3ce';c.fillRect(0,0,w,h)
  for(let i=0;i<20;i++){c.fillStyle=i%2?'#35463f':'#283a32';c.fillRect(10+i*15,12,14,h-12)}
  for(const a of [-1,1]){
   c.strokeStyle='#ac946c';c.lineWidth=8;c.beginPath();c.moveTo(160+133*a,238);c.lineTo(160+13*a,24);c.stroke()
   c.fillStyle='#16171c';for(const y of [26,210])c.fillRect(160+145*a,y,-51*a,9)
   c.fillRect(160+12*a,113,5,27)
  }
 })
 // ── Houses, with a window that is lit on every side ──
 for(const [name,[x,z,w,d,h]] of Object.entries(halls)){
  if(name==='depot')continue
  const church=/church|tower/.test(name),wall=church?0xe6e2d6:name==='kiosk'?0xa92318:0x7c1f18,along=w>=d,rise=church?5:1.7
  const tint=name==='rectory'||/^cabin[CK]$/.test(name)?0xb98a3c:/^cabin[DI]$/.test(name)?0xcfd2c9:wall
  box(scene,x,h/2,z,w*2,h,d*2,tint)
  if(name==='tower'){const m=mesh(scene,new T.ConeGeometry(w*1.5,11,4),std(0x30343a,.8,0),x,h+5.5,z);m.rotation.y=PI/4;continue}
  if(name==='kiosk'){box(scene,x,h+.15,z,w*2+.6,.3,d*2+.6,snow);box(scene,x,1.7,z+d+.05,w*1.6,1.5,.06,white);box(scene,x-w-.05,1.7,z,.06,1.5,d*1.4,white)
   for(let a=-4;a<=4;a+=2)box(scene,x-w-.1,1.7,z+a,.08,1.6,.09,dark)
   for(let a=-2;a<=2;a+=2)box(scene,x+a,1.7,z+d+.1,.09,1.6,.08,dark)
   label(scene,x,2.95,z+d+.06,5.2,.65,'KORV & KAFFE','#fff7d1','#8c1917')
   const counter=group(scene,x-w-.1,2.95,z);counter.rotation.y=-PI/2
   label(counter,0,0,0,6.5,.65,'KORV & KAFFE','#fff7d1','#8c1917')
   box(scene,x-w-.2,.99,z,.47,.12,d*1.46,wood);continue}
  // Two leaning slabs make a roof.
  for(const s of [-1,1]){const r=group(scene,along?x:x+s*w*.5,h+rise*.5,along?z+s*d*.5:z),deep=along?d:w;const m=box(r,0,0,0,along?w*2+.8:hypot(deep,rise)+.4,.24,along?hypot(deep,rise)+.4:d*2+.8,snow);if(along)m.rotation.x=s*atan2(rise,deep);else m.rotation.z=-s*atan2(rise,deep)}
  // Close the gable with a triangular prism. A flat box alone leaves
  // a patch of open sky visible under the ridge.
  const half=along?d:w,len=along?w:d,shape=new T.Shape()
  shape.moveTo(-half,0);shape.lineTo(half,0);shape.lineTo(0,rise);shape.closePath()
  const roof=mesh(scene,new T.ExtrudeGeometry(shape,{depth:2*len,bevelEnabled:false}),std(tint,.86,0),x-(along?len:0),h,z-(along?0:len))
  if(along)roof.rotation.y=PI/2
  if(church){
   for(const a of [-1,1])for(let n=-2;n<=2;n++)panel(scene,x+n*4.8,4.2,z+a*(d+.04),1.6,4.6,sash,a<0?PI:0)
   continue
  }
  const boat=name.startsWith('boat'),turn=boat?jetties[name.charCodeAt(4)-65][3]+PI:atan2(...fronts[name])
  const g=group(scene,x,0,z),side=Math.abs(Math.sin(turn))>.5,wide=side?d:w,deep=side?w:d
  g.rotation.y=turn
  for(const a of [-1,1])box(g,a*(wide-.04),h/2,deep,h*.05,h,.15,0xe8e5d7)
  if(boat||name==='barn'){
   const hh=boat?2.24:3.64;panel(g,0,hh/2,deep+.08,boat?2.7:5.6,hh,gates);continue
  }
  box(g,0,1.02,deep+.06,1.04,2.04,.12,0x29443a)
  panel(g,0,1.53,deep+.14,.77,.64,sash)
  box(g,0,2.32,deep+.42,1.82,.16,1.13,snow).rotation.x=.12
  for(const a of [-1,1]){
   panel(g,a*wide*.55,1.55,deep+.035,1.24,1.32,sash)
   panel(g,a*(wide+.04),1.55,0,1.14,1.24,sash,a*PI/2)
  }
  box(g,wide*.48,h+rise,-.31,.54,1.65,.66,0x6e4940)
  box(g,wide*.48,h+rise+.82,-.31,.72,.13,.8,snow)
 }
 // ── What the course has beside it ──
 for(const [x,z] of masts){cyl(scene,x,8,z,.11,15.4,steel,6);for(let i=0;i<4;i++){const a=group(scene,x,15.9,z);a.rotation.y=i*PI/2;box(a,0,0,1,.8,.2,.6,dark);box(a,0,-.13,1,.76,.06,.56,white)}}
 for(const [x,z,u,v] of streetLamps){cyl(scene,x,4,z,.07,8,steel,5);const a=group(scene,x,8,z);a.rotation.y=atan2(u,v);box(a,0,0,1.3,.3,.14,.7,dark);box(a,0,-.1,1.3,.26,.05,.6,white)}
 const cloth=lakePennants.map(draw=>new T.MeshBasicMaterial({map:canvas(192,512,draw)}))
 for(const [i,[x,z]] of flagpoles.entries()){cyl(scene,x,5.4,z,.05,10.8,steel,5);mesh(scene,new T.PlaneGeometry(1.4,3.6),cloth[i%2],x+.8,8.5,z).rotation.y=-.4}
 const stick=std(0xe0521a,.6,0)
 for(const [line,every] of [[track,6],...Object.values(detours).map(d=>[d.line,7])])for(let i=every;i<line.length-1;i+=every){
  const [ax,az,w]=line[i],[bx,bz]=line[i+1],l=hypot(bx-ax,bz-az)
  for(const s of [-1,1]){const r=s*(w/2+1.05);cyl(scene,ax-(bz-az)/l*r,.75,az+(bx-ax)/l*r,.035,1.6,stick,4)}
 }
 {
  const g=group(scene,gate.x,0,gate.z),w=gate.wide/2+2.4;g.rotation.y=atan2(-gate.u,-gate.v)
  const banner=sign(1536,122,lakeBanner),sleeve=sign(128,274,lakeSleeve),amber=flat(0xffad31)
  box(g,0,4.12,0,w*2-.7,1.42,.49,0x113161)
  box(g,0,5.44,0,w*2,.14,.56,snow)
  for(const a of [-1,1]){
   const x=a*w
   box(g,x,2.76,0,.5,5.52,.5,steel);box(g,x,.17,0,1.3,.34,1.3,snow)
   box(g,x,1,0,.67,1.21,.67,a<0?0xa92318:0x174a94)
   box(g,x-a*.39,1.04,0,.2,.2,.26,dark)
   for(const y of [.68,1.44])box(g,x,y,0,.68,.085,.68,white)
   panel(g,0,4.12,a*.27,w*2-.7,1.42,banner,a<0?PI:0)
   for(const b of [-1,1]){
    panel(g,x,2.38,b*.29,.58,1.24,sleeve,b<0?PI:0)
    box(g,x,3.12,b*.28,.58,.2,.16,dark)
    for(const dx of [-.18,0,.18])box(g,x+dx,3.12,b*.37,.13,.09,.04,amber)
   }
  }
  for(let n=0;n<6;n++)box(g,(n/5-.5)*(2*w-2.4),4.87,0,.34,.12,.68,white)
 }
 const chevrons=[-1,1].map(way=>sign(256,198,(c,w,h)=>{
  c.scale(.8,.8)
  c.fillStyle='#645341';c.fillRect(152,115,16,133)
  lakeArrows(way)(c,320,120)
 }))
 for(const [x,z,ry,way] of lakeBends(plan)){
  const g=group(scene,x,0,z);g.rotation.y=ry
  panel(g,0,.66,0,1.7,1.32,chevrons[way>0?1:0])
 }
 for(const [i,t] of trials.entries())for(const [n,g] of t.gates.entries()){
  const pole=sign(96,384,(c,w,h)=>{
   c.fillStyle=i?'#cb511a':'#164b90';c.fillRect(0,0,w,h)
   c.fillStyle='#f8fcff';c.font='900 74px Arial';c.textAlign='center';c.fillText(String(n+1),w/2,102,w*.9)
   for(const y of [130,161,330])c.fillRect(0,y,w,14)
  })
  for(const a of [-1,1]){
   const r=a*(g.half-3.1),f=group(scene,g.x-g.v*r,0,g.z+g.u*r);f.rotation.y=atan2(g.u,g.v)
   box(f,0,1.61,0,.055,3.22,.055,steel)
   for(const b of [-1,1])panel(f,0,1.94,b*.04,.57,2.5,pole,b<0?PI:0)
  }
 }
 for(const [x,z,turn,word] of signs){const g=group(scene,x,0,z);g.rotation.y=turn;const w=.62+word.length*.235;for(const s of [-1,1])cyl(g,s*(w/2-.24),1,0,.04,2.1,steel,5);box(g,0,1.86,0,w,.62,.05,0x15181c);label(g,0,1.86,.04,w-.1,.5,word,'#ffc23c')}
 for(const [x,z,w,turn] of barriers){const g=group(scene,x,0,z);g.rotation.y=turn;box(g,0,1,0,w,.3,.06,0xc32a20)}
 // ── The shore, and those who are out ──
 const {ice,stone,banks}=bankShapes(T),drift=std(0xcfdcec,.9,0),granite=std(0x747c86,.92,0)
 for(const [x,z,a,b,c] of heaps){const m=mesh(scene,ice,drift,x,0,z);m.scale.set(a,c,b)}
 for(const [x,z,r] of rocks)if(r>.8){const m=mesh(scene,stone,granite,x,0,z);m.scale.set(r*.95,r*.85,r*.9);m.rotation.y=x*3.17}
 for(const [x,z] of bales)box(scene,x,.58,z,1.24,1.16,1.24,0xdfe7e6)
 for(const j of jetties){const [a,b,l,turn]=j,[c,d]=tip(j),m=box(scene,(a+c)/2,.42,(b+d)/2,1.3,.14,l,wood);m.rotation.y=turn
  const g=group(scene,c,0,d);g.rotation.y=turn
  for(const side of [-1,1])for(const offset of [.15,l*.58]){
   box(g,side*.62,.44,offset,.17,.94,.17,wood);box(g,side*.62,.94,offset,.2,.1,.2,snow)
  }
 }
 for(const [x,z,l] of trucks){const g=group(scene,x,0,z);box(g,0,2.2,-l+1.2,2.4,2.9,2.2,0x1f5fa8);box(g,0,2.5,1.4,2.5,2.7,l*2-2.9,0x2a6fb8);box(g,0,3.95,1.4,2.55,.24,l*2-2.9,snow)}
 for(const [x,z,turn,i] of tents){const m=mesh(scene,new T.ConeGeometry(1.25,1.7,7),std([0xd8641c,0x2a5c9c,0xb3261e][i],.8,0),x,.85,z);m.rotation.y=turn}
 {
  const g=group(scene,goat[0],0,goat[1]),straw=0xc89f50;g.rotation.y=goat[2];box(g,0,1.95,0,.9,1,2.3,straw);for(const s of [-1,1])for(const q of [-1,1])box(g,s*.35,.8,q*.9,.36,1.7,.36,straw);box(g,0,2.8,1.35,.5,1.2,.5,straw);box(g,0,3.05,1.8,.4,.4,.8,straw)
  const m=group(scene,angler[0],0,angler[1]);m.rotation.y=angler[2];box(m,0,.22,0,.47,.44,.34,0x8c6a48);box(m,0,.8,0,.46,.72,.4,0x24467a);box(m,0,1.3,0,.22,.28,.24,0x7a624c)
 }
 reserveTrees({trees,T,mesh,scene,canvas},true)
}
