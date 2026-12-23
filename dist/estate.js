// Rear door in pre-calibration metres. The glazing, side returns, upper
// flange, bonded black border and wiper share a single curved reference face.
import {gateLine} from './corners.js'
const {abs,min,max,sqrt,PI}=Math
const mix=(a,b,u)=>a+(b-a)*u
const xs=[-1,-.974,-.917,-.8,-.6,-.36,0,.36,.6,.8,.917,.974,1]
export function backDoor(old,base,back,top){
 // Measure along the rake. The sides of the 200 bow out above the
 // waist, then tuck in quite quickly at the two exposed hinges.
 const bottom=old?.895:.9,lo=old?.053:.008,hi=old?.935:.967
 function seam(t){
  return gateLine(old,.914)-(old?.123:.124)*t+(old?.023:.012)*4*t*(1-t)
 }
 function point(t,x,d=0){
  const u=x/seam(t),bow=(old?.013:.015)*(1-u*u)
  // Reflected highlights follow both the transverse bow and the slight
  // double curvature of the stamped header and sill.
  const crown=old?mix(.011*u*u,.013*(1-u*u),t):mix(.002*u*u,.012*(1-u*u),t)
  const bend=4*t*(1-t)*(old?.003:.004)
  return [x,mix(bottom,top,t)+crown,mix(base,back,t)+mix(.056,.035,t)+bow+bend+d]
 }
 function edge(t){
  const low=t<(lo+hi)*.5
  const r=old?(low?.165:.134):(low?.017:.041)
  const e=max(0,min(t-lo,hi-t))/r
  const cut=r*(top-bottom)*(1-sqrt(1-max(0,1-e)**2))
  return seam(t)-(old?.08-.006*t:.01)-cut
 }
 return {lo,hi,seam,point,edge}
}
// The tail of the pressing is one continuous edge. Its centre sits on the
// hatch and each end turns around the D-post into the gutter. Cut the side
// glass, the post and the roof from these same stations before calibration.
export function estatePressing(old,spec,top){
 const {sillEnd:base,roofEnd:back,header:front,stockRoof,dWidth}=spec
 const door=backDoor(old,base,back,top)
 const bottom=old?.895:.9
 const sideEnd=h=>mix(base,back,(h-bottom)/(top-bottom))-dWidth
 const sideX=h=>.839-.224*(h-.917)
 function post(t){
  const edge=door.point(t,door.seam(t),.002)
  const [x,y,z]=edge,side=sideEnd(y)
  const w=sideX(y)+.016,span=w-x
  // Broader radius on the 245. The last few mm roll under the gasket.
  const r=old?.047:.036
  return [edge,[x+.008,y,z-.0005],[x+span*.43,y,z-.002],
   [w-r*.84,y,z-.006],[w-r*.42,y,z-.014],[w-r*.13,y,z-.027],
   [w,y,z-.049],[w,y,side+.013],[w-.005,y,side]]
 }
 const corner=post(1).slice(1),header=xs.map(k=>door.point(1,k*door.seam(1),.002))
 const mirror=row=>row.slice().reverse().map(([x,y,z])=>[-x,y,z])
 const end=[...mirror(corner),...header,...corner]
 const half=[.828,.862,.896,.93,.959,.981,.994,1]
 const samples=[...half.slice().reverse().map(u=>-u),...xs.map(u=>u*.813),...half]
 const tail=sideEnd(top)
 // Front-to-back camber and a small turned shoulder. Stop short of the
 // final corner so that even the outermost strip has a nonzero length.
 const stations=[[front-.004,.043,.001],[front+.009,.031,.003],
  [front+.039,.019,.004],[front+.107,.01,.011],[front+.256,.004,.015],
  [.296,.0008,.017],[.59,0,.017],[.99,.0006,.016],[1.28,.0016,.015],
  [1.50,.0027,.014],[1.67,.0039,.013],[1.82,.0054,.012],
  [tail-.133,.007,.01],[tail-.065,.009,.007],[tail-.021,old?.011:.01,.004]]
 const skin=stations.map(([z,bend,hem])=>samples.map(k=>{
  const crown=stockRoof-bend
  const shoulder=.49*k*k+.27*k**8+.24*k**30
  const width=.746-.004*max(0,(z-1.42)/.73)
  const sweep=.062*(1-k*k)*max(0,1-(z-front+.004)/.31)**2
  return [width*k,crown-(crown-top-hem)*shoulder,z-sweep]
 }))
 const rail=skin.map(row=>row.at(-1))
 const last=skin.at(-1)
 // Roll over the back with a near-horizontal tangent at the start and
 // a near-vertical tangent on the gate. No separate overlapping cap.
 for(const t of [.22,.42,.6,.75,.86,.94,1]){
  const row=t===1?end:last.map(([x,y,z],i)=>{
   const [u,v,w]=end[i]
   return [mix(x,u,t*t*(3-2*t)),mix(y,v,t**3),mix(z,w,1-(1-t)**2)]
  })
  skin.push(row)
  rail.push(row.at(-1))
 }
 const joint=skin.at(-4).slice(half.length,-half.length)
 const reveals=skin.slice(-4,-1).reverse().map(row=>row.at(-half.length-1))
 return {door,sideEnd,post,skin,rail,samples,header,joint,reveals}
}

export function roofRails({body,rail,old,fw,front,top,loft,tube,paint,mould,bright,alloy}){
 for(const s of [-1,1]){
  // One folded flange beneath the skin, ending flush at the window.
  const rows=rail.map(([x,y,z])=>{
   const base=min(y-.024,top-.036)
   return [[s*x,y,z],[s*(x+.002),y-.006,z],[s*x,y-.017,z],
    [s*(x-.006),base,z],[s*(x-.023),base-.01,z]]
  })
  loft(body,s>0?rows.reverse():rows,paint)
  const path=rail.slice(0,-1).map(([x,y,z])=>[s*(x+.005),y-.004,z])
  const [x,y,z]=rail.at(-1)
  path.push([s*(x+.004),y-.005,z],[s*(x-.001),y-.009,z+.004])
  if(old)path.unshift([s*.848,.913,fw-.03],[s*.798,1.151,mix(fw,front,.475)-.032],
   [s*.762,1.36,front-.079],[s*.753,top-.026,front-.03])
  tube(body,path,old?.0078:.007,mould)
  tube(body,path.map(([x,y,z])=>[x+s*.004,y+.003,z]),old?.0044:.0025,old?bright:alloy)
 }
}

export function estateGlass(ctx){
 const {body,old,roof,back,loft,tube,box,cyl,rounded,paint,mould,rubber,bright,glass,gap,alloy,gpu,software}=ctx
 const {seam,point,edge,lo,hi}=roof.door
 const joins=[]
 const ts=(gpu?[0,.003,.01,.024,.047,.079,.12,.17,.27,.46,.66,.82,.88,.92,.952,.977,.99,.997,1]:[0,.01,.05,.12,.22,.52,.78,.9,.95,.99,1]).map(t=>mix(lo,hi,t))
 const levels=[-.015,0,...ts,1],screen=(t,u,d=0)=>point(t,u*edge(t),d)
 const p=loft(body,ts.map(t=>xs.map(u=>screen(t,u))),glass)
 const contact=t=>edge(t)-(old?.031:.032+.047*t)
 // Copper is printed directly on the glass. Use the same camber and
 // an inset strip instead of a round tube standing proud of the pane.
 const trace=(t,x)=>point(t,x,-.0013)
 if(!gpu)software(p,ts,xs,lo,hi)
 for(const s of [-1,1]){
  // The door skin ends at the joint. The D-post rounds away from
  // the glass into the body side, independently of the door taper.
  const border=(t,d=0)=>point(t,s*seam(t),d)
  const jamb=levels.map(t=>roof.post(t).map(([x,y,z])=>[s*x,y,z]))
  const upright=loft(body,s>0?jamb:jamb.reverse(),paint)
  const normals=upright.geometry.attributes.normal
  const n=jamb[0].length
  joins.push({s,n,normals,first:s>0?normals.count-n:0})
  const rim=ts.map(t=>[screen(t,s,-.009),screen(t,s,.002),point(t,s*mix(edge(t),seam(t),.5),.004),border(t,.002),border(t,-.016)])
  loft(body,rim,paint)
  const shut=levels.map(t=>border(t,.003))
  // Continue the reveal over the rolled corner, to the horizontal seam.
  for(const [x,y,z] of roof.reveals)shut.push([s*x,y,z])
  tube(body,shut,old?.0031:.0033,gap)
  tube(body,ts.map(t=>screen(t,s,.005)),old?.017:.007,rubber)
  if(old&&gpu)tube(body,ts.map(t=>screen(t,s,.022)),.0052,bright)
  if(!old){
   // Black ceramic frit inside the glass, not a second painted frame.
   loft(body,ts.map(t=>[screen(t,s,.002),point(t,s*(edge(t)-.022-.032*t-.016*t**6),.0025)]),gap)
  }
  if(gpu){
   const lead=t=>trace(t,s*contact(t))
   loft(body,ts.slice(4,-4).map(t=>[-.0015,.0015].map(d=>trace(t,s*contact(t)+d))),0x684732)
   box(body,...lead(.246),.009,.025,.005,alloy)
  }
 }
 for(const low of [false,true]){
  const t=low?lo:hi,end=low?-.04:1
  loft(body,[0,.15,.41,.76,1].map(f=>xs.map(u=>{
   const h=mix(t,end,f)
   const x=u*seam(h)
   const pos=point(h,x,.002-(low?.006:0)*f**3)
   if(low)pos[2]=mix(pos[2],2.37+.007*(1-u*u),f)
   return pos
  })),paint)
  tube(body,xs.map(u=>screen(t,u,.005)),old?.017:.006,rubber)
  if(old&&gpu){
   tube(body,xs.map(u=>screen(t,u,.022)),.0052,bright)
   if(!low)box(body,...screen(t,0,.027),.033,.013,.008,alloy)
  }
  if(!old)loft(body,[t,t+(low?.053:-.087)].map(k=>xs.map(u=>screen(k,u,.003))),gap)
 }
 if(!old){
  // Lower cap uses the exact bow of the pane across the full width.
  loft(body,[-.02,-.012,-.004,.003].map(v=>xs.map(u=>{
   const p=screen(lo,u,.011-Math.abs(v)*.42)
   p[1]+=v
   return p
  })),gap)
  tube(body,xs.map(u=>screen(lo,u,.011)),.0043,bright)
  tube(body,xs.map(u=>screen(hi,u,.01)),.0047,bright)
 }
 if(gpu)for(let i=1;i<=13;i++){
  const t=mix(lo+.032,hi-.047,i/14)
  loft(body,[t-.00132,t+.00132].map(h=>xs.map(u=>trace(h,contact(t)*u))),0x56352a)
 }
 // A hinged off-glass arm on the 245. The 745 spindle passes through
 // the lower black band. Keep the rubber blade tangent to the screen.
 const pivot=old?-.019:.09,track=old?.131:.088,ox=old?.014:.002
 const pin=old?[ox,.884,2.394]:point(pivot,ox,.023)
 cyl(body,...pin,.024,.037,mould,14).rotation.x=.5*PI
 const arm=[ [ox,pin[1],pin[2]+.025],point(old?.037:.094,-.049,.047),
  point(track+.006,-.124,.048),point(track+.012,-.249,.037)]
 tube(body,arm,.009,mould)
 const blade=[old?-.535:-.49,-.438,-.323,-.21,-.087,.009]
 tube(body,blade.map(x=>point(track-.005,x,.01)),.006,rubber)
 if(gpu){
  tube(body,blade.map(x=>point(track+.004,x,.018)),.0052,mould)
  tube(body,arm.slice(0,3),.011,mould)
  for(const x of [old?-.411:-.366,-.142]){
   tube(body,[point(track,x-.116,.014),point(track+.008,x,.024),point(track,x+.116,.014)],.0037,mould)
  }
  tube(body,[old?-.411:-.366,-.257,-.142].map(x=>point(track+.01,x,.025)),.0058,mould)
  rounded(body,-.249,arm[3][1],arm[3][2],.067,.016,.018,mould,.004)
  cyl(body,ox,pin[1],pin[2]+.026,.014,.009,rubber,12).rotation.x=.5*PI
  cyl(body,ox,pin[1],pin[2]+.031,.008,.003,mould,6).rotation.x=.5*PI
  // Stainless splines catching daylight on the top of the blade.
  tube(body,blade.map(x=>point(track+.01,x,.02)),.0016,alloy)
 }
 // Exposed cast hinge knuckles on the 245, internal hinges on the 745.
 if(old)for(const s of [-1,1]){
  const x=s*.591
  // Follow the camber down to the pivot instead of a tall square pad.
  const pad=[[back-.098,1.472],[back-.093,1.475],[back-.082,1.477],
   [back-.04,1.477],[back,1.475],[back+.014,1.47],[back+.024,1.466],
   [back+.028,1.457]]
  const leaf=(w,h)=>pad.map(([z,y],i)=>{
   const a=w*(i===0?.66:i===1?.9:i>=5?.74:1)
   return [[x-a,y+h-.018,z],[x-a,y+h-.004,z],[x-a+.004,y+h,z],
    [x+a-.004,y+h,z],[x+a,y+h-.004,z],[x+a,y+h-.018,z]]
  })
  loft(body,leaf(.029,-.005).reverse(),rubber)
  loft(body,leaf(.026,.002).reverse(),alloy)
  rounded(body,x,1.436,back+.037,.044,.042,.017,bright,.006).rotation.x=-.31
  cyl(body,x,1.455,back+.03,.011,.057,bright,14).rotation.z=PI*.5
  if(gpu)for(const u of [-1,1]){
   box(body,x+.014*u,1.455,back+.04,.002,.013,.004,rubber)
   cyl(body,x+.029*u,1.455,back+.03,.005,.003,mould,10).rotation.z=PI*.5
  }
 }
 const spout=point(1,old?0:.253,.007)
 spout[1]+=.008
 rounded(body,...spout,.024,.021,.022,mould,.006)
 if(gpu){
  cyl(body,spout[0],spout[1]-.003,spout[2]+.011,.005,.005,rubber,8).rotation.x=.5*PI
  box(body,spout[0],spout[1]+.005,spout[2]+.011,.016,.002,.003,alloy)
 }
 tube(body,roof.joint,.0025,gap)
 // Stepped pressing on the inside of the tailgate. It keeps bright
 // scenery out of the gap between the load cover and the backlight.
 const lining=[-.055,.001,.039].map(t=>xs.map(u=>{
  const p=point(t, u*(seam(t)-.012),-.058)
  p[2]-=t<0?.09:0
  return p
 }))
 loft(body,lining,gap)
 // The parcel-area stop lamp is low behind the glass on these cars.
 // Its housing has a broad foot sitting on the tailgate trim.
 const bt=old?.175:.192
 const pos=point(bt,0,gpu?-.02:.006)
 rounded(body,0,pos[1]-.008,pos[2]-(gpu?.039:.053),.215,.098,.076,rubber,.012)
 rounded(body,0,pos[1]-.054,pos[2]-.047,.242,.029,.094,mould,.007)
 return {pos,joins}
}

// Weld lighting normals along the shared steel edge only. The tailgate
// reveal stays sharp. Both parts will undergo the same calibration next.
export function blendPosts(skin,roof,joins){
 const a=skin.geometry.attributes.normal
 for(const {s,n,normals:b,first} of joins){
  const start=s>0?roof.samples.length-n:n-1
  for(let k=1;k<n;k++){
   const i=start+s*k,j=first+k
   const x=a.getX(i)+b.getX(j),y=a.getY(i)+b.getY(j),z=a.getZ(i)+b.getZ(j)
   const d=Math.hypot(x,y,z)||1
   a.setXYZ(i,x/d,y/d,z/d)
   b.setXYZ(j,x/d,y/d,z/d)
  }
 }
}
