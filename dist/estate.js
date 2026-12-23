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
export function estateGlass(ctx){
 const {body,old,base,back,top,dWidth,loft,tube,box,cyl,rounded,paint,mould,rubber,bright,glass,gap,alloy,gpu,software}=ctx
 const {seam,point,edge,lo,hi}=backDoor(old,base,back,top)
 const ts=(gpu?[0,.003,.01,.024,.047,.079,.12,.17,.27,.46,.66,.82,.88,.92,.952,.977,.99,.997,1]:[0,.01,.05,.12,.22,.52,.78,.9,.95,.99,1]).map(t=>mix(lo,hi,t))
 const levels=[-.015,0,...ts,1,1.016],screen=(t,u,d=0)=>point(t,u*edge(t),d)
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
  loft(body,levels.map(t=>{
   const end=border(t),z=mix(base,back,t),w=.853-.111*t+.007*4*t*(1-t)
   const middle=abs(end[0])+.38*(w-abs(end[0]))
   return [border(t,-.024),[end[0]+s*.005,end[1],end[2]-.01],
    [end[0]+s*.01,end[1],end[2]-.002],[s*middle,end[1],end[2]-.004],
    [s*(w-.027),end[1],z+.021],[s*(w-.011),end[1],z+.003],
    [s*w,end[1],z-.029],[s*(w-.002),end[1],z-.68*dWidth],
    [s*(w-.016),end[1],z-.93*dWidth]]
  }),paint)
  const rim=ts.map(t=>[screen(t,s,-.009),screen(t,s,.002),point(t,s*mix(edge(t),seam(t),.5),.004),border(t,.002),border(t,-.016)])
  loft(body,rim,paint)
  tube(body,levels.slice(0,-1).map(t=>border(t,.003)),old?.0036:.0037,gap)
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
  const t=low?lo:hi,end=low?-.04:1.04
  loft(body,[0,.15,.41,.76,1].map(f=>xs.map(u=>{
   const h=mix(t,end,f)
   const x=u*seam(h)
   const pos=point(h,x,.002-(low?.006:.026)*f**3)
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
  const x=s*.592
  // Rubber plinth, die-cast saddle, knuckle and narrow folding leaf.
  rounded(body,x,1.462,back-.032,.065,.028,.147,rubber,.009)
  rounded(body,x,1.476,back-.044,.059,.022,.126,alloy,.01)
  rounded(body,x,1.452,back+.039,.046,.048,.032,bright,.008).rotation.x=-.29
  cyl(body,x,1.468,back+.026,.013,.067,bright,14).rotation.z=PI*.5
  if(gpu){
   for(const u of [-1,1]){
    box(body,x+.016*u,1.468,back+.038,.003,.022,.006,rubber)
    cyl(body,x+.034*u,1.468,back+.026,.006,.003,mould,10).rotation.z=PI*.5
   }
   box(body,x,1.444,back+.057,.033,.004,.005,alloy)
  }
 }
 const spout=point(old?1.006:1.027,old?0:.253,.008)
 rounded(body,...spout,.024,.021,.022,mould,.006)
 if(gpu){
  cyl(body,spout[0],spout[1]-.003,spout[2]+.011,.005,.005,rubber,8).rotation.x=.5*PI
  box(body,spout[0],spout[1]+.005,spout[2]+.011,.016,.002,.003,alloy)
 }
 // Cover the rolled upper edge of the opening all the way to the roof.
 loft(body,[[.982,.002],[1.037,.002],[1.079,-.008],[1.103,-.026],[1.119,-.065]].map(([t,d])=>
  xs.map(u=>{
   const p=point(t,u*mix(seam(t)+.004,.738,max(0,(t-1)*10)),d)
   p[1]-=.036*u**6*min(1,max(0,(t-1)*10))
   return p
  })),paint)
 tube(body,xs.map(u=>point(1.001,u*seam(1),.004)),.0027,gap)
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
 return pos
}
