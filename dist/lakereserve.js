import {bankShapes,reserveTrees} from './reserve.js'
import {fronts,halls,streetLamps,trucks,heaps,rocks,bales,jetties,tip,tents,goat,angler} from './ammern.js'
import {lakeCottages} from './lakeside.js'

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
 const sash=on=>sign(on?160:80,on?192:96,(c,w,h)=>{
  c.fillStyle=on?'#f6ead7':'#9eacbd';c.fillRect(0,0,w,h)
  const glass=c.createLinearGradient(0,0,0,h)
  glass.addColorStop(0,on?'#ba7450':'#182637');glass.addColorStop(.52,on?'#ffecb6':'#44566c');glass.addColorStop(1,on?'#e9974b':'#718299')
  c.fillStyle=glass;c.scale(w/160,h/192)
  for(let i=0;i<2;i++)for(let j=0;j<3;j++)c.fillRect(9+74*i,9+60*j,68,54)
  if(on){
   c.fillStyle='#95482f'
   for(const a of [-1,1])for(let j=0;j<3;j++)c.fillRect(80+a*71,9+60*j,-a*(j===1?10:21),54)
  }
 })
 const warm=sash(true),cool=sash(false)
 const gates=sign(192,154,(c,w,h)=>{
  c.scale(w/320,h/256);w=320;h=256
  c.fillStyle='#ebe3ce';c.fillRect(0,0,w,h)
  for(let i=0;i<20;i++){c.fillStyle=i%2?'#35463f':'#283a32';c.fillRect(10+i*15,12,14,h-12)}
  for(const a of [-1,1]){
   c.strokeStyle='#ac946c';c.lineWidth=8;c.beginPath();c.moveTo(160+133*a,238);c.lineTo(160+13*a,24);c.stroke()
   c.fillStyle='#16171c';for(const y of [26,210])c.fillRect(160+145*a,y,-51*a,9)
   c.fillRect(160+12*a,113,5,27)
  }
 })
 // Falu red, ochre, whitewashed timber. Bake the foot of the wall and
 // the shadow under the eaves into the same three reusable canvas maps.
 const boarding=new Map()
 const timber=colour=>{
  if(!boarding.has(colour))boarding.set(colour,sign(128,96,(c,w,h)=>{
   c.fillStyle='#'+colour.toString(16);c.fillRect(0,0,w,h)
   for(let i=0;i<w;i+=4){
    c.fillStyle='rgba(25,21,34,.24)';c.fillRect(i,0,1,h)
    if(i%12===0){c.fillStyle='rgba(255,224,184,.096)';c.fillRect(i+1,0,3,h)}
   }
   const shadow=c.createLinearGradient(0,0,0,h)
   shadow.addColorStop(0,'rgba(9,17,34,.76)');shadow.addColorStop(.24,'rgba(12,21,35,.07)')
   shadow.addColorStop(.76,'rgba(0,0,0,.03)');shadow.addColorStop(1,'rgba(21,27,42,.53)')
   c.fillStyle=shadow;c.fillRect(0,0,w,h)
   c.fillStyle='#706b6a';c.fillRect(0,h-10,w,10)
   c.fillStyle='#b9c9de';for(let i=0;i<w;i+=3)c.fillRect(i,h,3,-4-2*Math.sin(i*.18))
  }))
  return boarding.get(colour)
 }
 // ── Houses and their windows, with the same ridge direction as on the lake ──
 for(const [name,[x,z,w,d,h]] of Object.entries(halls)){
  if(x>=9000)continue
  const church=/church|tower/.test(name),home=lakeCottages[name],along=home?!fronts[name][0]:w>=d
  const rise=home? .62*(along?d:w)+.7:church?6.2:name==='barn'?4.4:1.6
  const tint=home?.[0]??(church?0xe6e2d6:name==='kiosk'?0xa92318:0x7c1f18)
  const window=home&&home[1]<.5?cool:warm
  box(scene,x,h/2,z,w*2,h,d*2,tint)
  if(name==='tower'){
   const m=mesh(scene,new T.ConeGeometry(w*1.5,11,4),std(0x30343a,.8,0),x,h+5.5,z);m.rotation.y=PI/4
   for(const y of [6.6,11.6,h])box(scene,x,y,z,w*2+.4,.24,d*2+.4,snow)
   const face=sign(96,96,(c,w,h)=>{
    c.translate(w/2,h/2)
    c.beginPath();c.arc(0,0,45,0,PI*2);c.fillStyle='#182234';c.fill()
    c.beginPath();c.arc(0,0,41,0,PI*2);c.strokeStyle='#d3b365';c.lineWidth=3;c.stroke()
    c.fillStyle='#f6d880'
    for(let i=0;i<12;i++){c.fillRect(-1.5,-39,3,i%3?7:11);c.rotate(PI/6)}
    c.rotate(2.25);c.fillRect(-2,-24,4,28);c.rotate(-2.40);c.fillRect(-1.5,-33,3,37)
   })
   for(let i=0;i<4;i++){
    const side=group(scene,x,0,z);side.rotation.y=i*PI/2
    panel(side,0,9.4,d+.04,1.9,1.9,face)
    box(side,0,13.4,d+.01,1.39,2.4,.05,dark)
   }
   cyl(scene,x,h+11.46,z,.046,1.18,lit,5);box(scene,x,h+11.71,z,1.12,.06,.055,lit)
   continue
  }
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
   for(const a of [-1,1])for(let n=0;n<4;n++)panel(scene,x-w+3.4+n*6.1,h*.54,z+a*(d+.04),1.7,4.5,warm,a<0?PI:0)
   continue
  }
  const boat=name.startsWith('boat'),turn=boat?jetties[name.charCodeAt(4)-65][3]+PI:atan2(...fronts[name])
  const g=group(scene,x,0,z),side=Math.abs(Math.sin(turn))>.5,wide=side?d:w,deep=side?w:d
  g.rotation.y=turn
  for(const a of [-1,1]){
   panel(g,0,h*.5,a*(deep+.014),wide*2,h,timber(tint),a>0?0:PI)
   panel(g,a*(wide+.014),h*.5,0,deep*2,h,timber(tint),a*PI/2)
  }
  for(const a of [-1,1])box(g,a*(wide-.04),h/2,deep,h*.05,h,.15,0xe8e5d7)
  if(boat||name==='barn'){
   const hh=boat?2.24:3.64;panel(g,0,hh/2,deep+.08,boat?2.7:5.6,hh,gates);continue
  }
  box(g,0,1.02,deep+.06,1.04,2.04,.12,0x29443a)
  panel(g,0,1.53,deep+.14,.77,.64,window)
  box(g,0,2.32,deep+.42,1.82,.16,1.13,snow).rotation.x=.12
  for(const a of [-1,1]){
   panel(g,a*wide*.55,1.62,deep+.035,1.12,1.22,window)
   panel(g,a*(wide+.04),1.62,-deep*.2,1,1.2,window,a*PI/2)
   panel(g,a*(wide+.04),h+rise*.32,0,.8,.95,a>0?window:cool,a*PI/2)
   box(g,a*.82,1.14,deep+.90,.094,2.24,.094,0xe8e5d7)
  }
  box(g,0,.13,deep+.58,1.91,.26,1.2,snow)
  panel(g,-.4,1.62,-deep-.037,1.1,1.2,window,PI)
  box(g,wide*.48,h+rise,-.31,.54,1.65,.66,0x6e4940)
  box(g,wide*.48,h+rise+.82,-.31,.72,.13,.8,snow)
 }
 // ── Street lamps in the villages ──
 for(const [x,z,u,v] of streetLamps){
  cyl(scene,x,4,z,.07,8,steel,5)
  const a=group(scene,x,8,z);a.rotation.y=atan2(u,v)
  box(a,0,0,.58,.085,.085,1.24,steel)
  box(a,0,0,1.3,.3,.14,.7,dark);box(a,0,-.1,1.3,.26,.05,.6,white)
 }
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
 for(const [x,z,l,angle] of trucks){
  const g=group(scene,x,0,z);g.rotation.y=angle
  box(g,0,2.2,-l+1.2,2.4,2.9,2.2,0x1f5fa8)
  box(g,0,2.5,1.4,2.5,2.7,l*2-2.9,0x2a6fb8)
  box(g,0,3.95,1.4,2.55,.24,l*2-2.9,snow)
  box(g,0,.91,.1,2.13,.53,l*2-.6,dark)
  box(g,0,2.87,-l+.08,2.16,.93,.08,0x223447)
  box(g,0,1.74,-l+.08,1.61,.71,.08,dark)
  for(const a of [-1,1]){
   for(const b of [-l+1.35,l-2.18,l-1.11])cyl(g,a*1.12,.503,b,.503,.27,dark,8).rotation.z=PI/2
   box(g,a*1.2,2.87,-l+1.14,.055,.92,1.66,0x223447)
   box(g,a*.92,1.11,-l+.03,.42,.18,.073,white)
   box(g,a*.96,.94,l-.14,.39,.18,.083,0xb41917)
  }
 }
 for(const [x,z,turn,i] of tents){const m=mesh(scene,new T.ConeGeometry(1.25,1.7,7),std([0xd8641c,0x2a5c9c,0xb3261e][i],.8,0),x,.85,z);m.rotation.y=turn}
 {
  const g=group(scene,goat[0],0,goat[1]),straw=0xc89f50;g.rotation.y=goat[2];box(g,0,1.95,0,.9,1,2.3,straw);for(const s of [-1,1])for(const q of [-1,1])box(g,s*.35,.8,q*.9,.36,1.7,.36,straw);box(g,0,2.8,1.35,.5,1.2,.5,straw);box(g,0,3.05,1.8,.4,.4,.8,straw)
  const m=group(scene,angler[0],0,angler[1]);m.rotation.y=angler[2];box(m,0,.22,0,.47,.44,.34,0x8c6a48);box(m,0,.8,0,.46,.72,.4,0x24467a);box(m,0,1.3,0,.22,.28,.24,0x7a624c)
 }
 reserveTrees({trees,T,mesh,scene,canvas},true)
}
