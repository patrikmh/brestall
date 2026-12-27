import {bankShapes,reserveTrees} from './reserve.js'
import {fronts,halls,masts,streetLamps,flagpoles,torches,trucks,heaps,rocks,bales,jetties,tip,tents,signs,barriers,goat,angler,gate,track,detours,spot,lapLength} from './ammern.js'
import {ploughBank} from './lakesnow.js'
import {trials} from './laps.js'
import {lakePennants,lakeBanner,lakeSleeve,lakeArrows,lakeBends,lakeBranch,lakeCottages,lakeLines} from './lakeside.js'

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
  if(name==='depot')continue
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
 // ── What the course has beside it ──
 for(const [x,z] of masts){
  cyl(scene,x,7.98,z,.11,16,steel,6)
  cyl(scene,x,.29,z,.34,.58,0x93989f,6)
  for(let i=0;i<4;i++){
   const a=group(scene,x,15.9,z);a.rotation.y=i*PI/2
   box(a,0,0,.38,.09,.11,.84,steel)
   box(a,0,0,1,.8,.2,.6,dark);box(a,0,-.13,1,.76,.06,.56,white)
  }
 }
 for(const [x,z,u,v] of streetLamps){
  cyl(scene,x,4,z,.07,8,steel,5)
  const a=group(scene,x,8,z);a.rotation.y=atan2(u,v)
  box(a,0,0,.58,.085,.085,1.24,steel)
  box(a,0,0,1.3,.3,.14,.7,dark);box(a,0,-.1,1.3,.26,.05,.6,white)
 }
 const cloth=lakePennants.map(draw=>new T.MeshBasicMaterial({map:canvas(192,512,draw)}))
 for(const [i,[x,z]] of flagpoles.entries()){
  const post=group(scene,x,0,z);post.rotation.y=-.5
  cyl(post,0,5.4,0,.05,10.8,0xe9ebec,5)
  cyl(post,0,.26,0,.25,.52,0xa1abba,6)
  box(post,0,.77,0,.16,.51,.16,dark)
  box(post,.76,10.3,0,1.52,.045,.045,steel)
  const sheet=new T.PlaneGeometry(1.4,3.6,4,4),p=sheet.attributes.position
  for(let k=0;k<p.count;k++)p.setZ(k,.12*(p.getX(k)+.7)*Math.sin(i+3*p.getX(k)+p.getY(k)))
  mesh(post,sheet,cloth[i%2],.76,8.5,0)
 }
 for(const [x,z] of torches){
  cyl(scene,x,.11,z,.108,.22,steel,6)
  mesh(scene,new T.ConeGeometry(.094,.29,5),lit,x,.35,z)
 }
 // Keep nearby painted lines and reflective stakes in short, cullable
 // groups. Each group uses one indexed mesh, including all its UVs.
 const batches=new Map()
 function panelBatch(x,z,key,material,points,uv,index){
  const id=key+':'+Math.floor(x/32)+':'+Math.floor(z/32)
  if(!batches.has(id))batches.set(id,{material,p:[],t:[],f:[]})
  const {p,t,f}=batches.get(id),start=p.length/3
  for(let i=0;i<points.length;i+=3)p.push(x+points[i],points[i+1],z+points[i+2])
  t.push(...uv);for(const j of index)f.push(start+j)
 }
 const lines={red:std(0xb04836),blue:std(0x235594),orange:std(0xd0782d)}
 lakeLines(([[x,z],[a,b]],width,tone)=>{
  const u=a-x,v=b-z,r=width/(2*hypot(u,v)),dx=-v*r,dz=u*r
  panelBatch(x,z,tone,lines[tone],[dx,.01,dz,-dx,.01,-dz,u-dx,.01,v-dz,u+dx,.01,v+dz],[],[0,2,1,0,3,2])
 },(a,b)=>[a,b])
 const cane=new T.CylinderGeometry(.033,.039,1.76,4,1,true).translate(0,.88,0)
 const stick=sign(8,64,(c,w,h)=>{
  c.fillStyle='#ed5019';c.fillRect(0,0,w,h)
  c.fillStyle='#f8fcff';c.fillRect(0,2,w,8);c.fillRect(0,16,w,4)
 })
 for(const [line,every] of [[track,6],...Object.values(detours).map(d=>[d.line,7])])for(let i=every;i<line.length-1;i+=every){
  const [ax,az,w]=line[i],[bx,bz]=line[i+1],l=hypot(bx-ax,bz-az)
  for(const s of [-1,1]){
   const r=s*(w/2+1.05),x=ax-(bz-az)/l*r,z=az+(bx-ax)/l*r
   if(plan.paved(x,z)<.55||hypot(x-gate.x,z-gate.z)<9)continue
   panelBatch(x,z,'stake',stick,cane.attributes.position.array,cane.attributes.uv.array,cane.index.array)
  }
 }
 for(const {material,p,t,f} of batches.values()){
  const geo=new T.BufferGeometry()
  geo.name=t.length?'lake-stakes':'lake-paint'
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  if(t.length)geo.setAttribute('uv',new T.Float32BufferAttribute(t,2))
  geo.setIndex(f);geo.computeVertexNormals()
  mesh(scene,geo,material)
 }
 // The software ground is level. Draw only the raised cross-section of
 // the main course, using the same wind and profile as the snowpack.
 // One short mesh at a time keeps the far side of the lake cullable.
 const ridge=sign(240,64,(c,w,h)=>{
  const ramp=c.createLinearGradient(0,0,0,h)
  for(const [t,col] of [[0,'#98a9be'],[.24,'#c7d8e9'],[.42,'#e4edf4'],[.51,'#d7e6f4'],[.66,'#9bafc9'],[.82,'#879dbb'],[1,'#697f9f']])ramp.addColorStop(t,col)
  c.fillStyle=ramp;c.fillRect(0,0,w,h)
  for(let i=0;i<680;i++){
   const x=(i*173)%w,y=31+26*Math.sin(i*i*.71),d=2+2*Math.cos(i)
   c.fillStyle='#49658b42';c.fillRect(x,y,2*d,1.8)
   c.fillStyle='#f9ffff60';c.fillRect(x,y-1,d,1.3)
  }
 })
 const count=Math.ceil(lapLength/4.5)
 for(const side of [-1,1]){
  let prev=null
  for(let from=0;from<count;from+=16){
   const pts=[],uv=[],faces=[]
   function add({x,z,dx,dz,size,wind,ink}){
    for(const [d,h,t] of [[-.49,0,0],[.44,size,.56],[1.94+.37*wind,0,1]]){
     pts.push(x+dx*d,h,z+dz*d);uv.push(ink,t)
    }
   }
   for(let i=from?from+1:0;i<=Math.min(count,from+16);i++){
    const p=spot(i/count*lapLength),dx=-p.v*side,dz=p.u*side
    const x=p.x+dx*p.wide*.5,z=p.z+dz*p.wide*.5,wind=.963*dx+.27*dz
    const load=.5+.4*Math.sin(x*.29-z*.38),roll=.5+.42*Math.cos(x*1.41+z*.55)
    const size=plan.paved(x+dx*.6,z+dz*.6)>.32&&plan.paved(x+dx*2,z+dz*2)>1.15
     ?ploughBank(.44,load,roll,.5+.47*Math.sin(z*1.3),.5+.45*Math.cos(x*2.9),true,wind):0
    const row={x,z,dx,dz,size,wind,ink:i%2}
    if(prev&&(size||prev.size)){
     if(!prev.size||!pts.length)add(prev)
     const n=pts.length/3
     add(row)
     for(let q=n;q<n+2;q++)faces.push(q-3,q,q-2,q-2,q,q+1)
    }
    prev=row
   }
   if(!faces.length)continue
   const bank=new T.BufferGeometry()
   bank.name='lake-bank'
   bank.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   bank.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   bank.setIndex(faces);bank.computeVertexNormals()
   mesh(scene,bank,ridge)
  }
 }
 {
  const g=group(scene,gate.x,0,gate.z),w=gate.wide/2+2.4;g.rotation.y=atan2(-gate.u,-gate.v)
  const banner=sign(1280,102,lakeBanner),sleeve=sign(96,205,lakeSleeve),amber=flat(0xffad31)
  const brace=sign(768,32,(c,W,H)=>{
   c.fillStyle='#74879b'
   c.fillRect(0,0,W,3);c.fillRect(0,H-3,W,3)
   c.strokeStyle='#65778b';c.lineWidth=2;c.beginPath();c.moveTo(0,H)
   for(let i=1;i<=44;i++)c.lineTo(i*W/44,i%2?0:H)
   c.stroke();c.fillStyle='#ffdc87'
   for(let i=1;i<22;i++)c.fillRect(i*W/22-2,10+14*Math.sin(i*PI/22),4,4)
  })
  box(g,0,4.12,0,w*2-.7,1.42,.49,0x113161)
  box(g,0,5.44,0,w*2,.14,.56,snow)
  panel(g,0,5.13,0,2*w,.58,brace)
  for(const a of [-1,1]){
   const x=a*w
   box(g,x,2.76,0,.5,5.52,.5,steel);box(g,x,.17,0,1.3,.34,1.3,snow)
   cyl(g,x,6.54,0,.043,2.12,steel,4)
   if(a>0){
    const sock=group(g,x,7.56,0)
    sock.rotation.y=-.274-g.rotation.y;sock.rotation.z=-.23
    for(let i=0;i<5;i++){
     const band=new T.CylinderGeometry(.25-i*.04,.29-i*.04,.37,7,1,true)
     mesh(sock,band,i%2?0xefefea:0xd64a1a,.185+i*.37,0,0).rotation.z=-PI/2
    }
   }else{
    box(g,x,6.83,0,.8,.046,.048,steel)
    for(const side of [-.4,.4])box(g,x+side,6.83,0,.045,.93,.045,steel)
    cyl(g,x,7.61,0,.065,.12,amber,6)
   }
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
 const chevrons=[-1,1].map(way=>sign(160,124,(c,w,h)=>{
  c.scale(.5,.5)
  for(const x of [49,271]){
   c.fillStyle='#62767f';c.fillRect(x-5,115,10,133)
   c.fillStyle='#dde5ea';c.fillRect(x-5,130,10,22)
  }
  lakeArrows(way)(c,320,120)
  c.fillStyle='#d3e2ef'
  for(let i=0;i<32;i++)c.fillRect(i*10,0,10,4+2*Math.cos(i*.7))
 }))
 for(const [x,z,ry,way] of lakeBends(plan)){
  const g=group(scene,x,0,z);g.rotation.y=ry
  panel(g,0,.66,0,1.7,1.32,chevrons[way>0?1:0])
 }
 for(const [i,t] of trials.entries())for(const [n,g] of t.gates.entries()){
  const pole=sign(96,384,(c,w,h)=>{
   c.fillStyle=i?'#cb511a':'#164b90';c.fillRect(0,0,w,h)
   c.fillStyle='#ffce37';c.fillRect(4,0,4,h);c.font='900 18px Arial';c.textAlign='center'
   c.fillText(t.short.toUpperCase(),w/2,53,w*.78)
   c.fillStyle='#f8fcff';c.font='900 74px Arial';c.fillText(i?'AB'[n]:String(n+1),w/2,138,w*.9)
   c.fillRect(19,166,63,5);c.font='900 16px Arial';c.fillText('KONTROLL',w/2,205,w*.78)
   if(i){c.font='900 22px Arial';c.fillText(String(n+1),w/2,239)}
   for(let row=0;row<3;row++)for(let j=row%2;j<8;j+=2)c.fillRect(j*12,294+row*12,12,12)
  })
  for(const a of [-1,1]){
   const r=a*(g.half-3.1),f=group(scene,g.x-g.v*r,0,g.z+g.u*r);f.rotation.y=atan2(g.u,g.v)
   box(f,0,1.61,0,.055,3.22,.055,steel)
   for(const b of [-1,1])panel(f,0,1.94,b*.04,.57,2.5,pole,b<0?PI:0)
  }
 }
 for(const [x,z,turn,word,way] of signs){
  const g=group(scene,x,0,z);g.rotation.y=turn
  const w=.62+word.length*.235
  for(const s of [-1,1])cyl(g,s*(w/2-.24),1,0,.04,2.1,steel,5)
  box(g,0,1.86,0,w,.62,.05,0x15181c)
  panel(g,0,1.86,.04,w,.62,sign(Math.round(w*52),32,lakeBranch(word,way)))
 }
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
