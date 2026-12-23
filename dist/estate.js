// Rear door in pre-calibration metres. The glazing, side returns, upper
// flange, bonded black border and wiper share a single curved reference face.
import {gateLine} from './corners.js'
const {abs,min,max,sqrt,sign,PI}=Math
const mix=(a,b,u)=>a+(b-a)*u
const xs=[-1,-.974,-.917,-.8,-.6,-.36,0,.36,.6,.8,.917,.974,1]
export function backDoor(old,base,back,top){
 const lo=old?.076:.012,hi=old?.899:.965
 function seam(t){return gateLine(old,.914)-(old?.126:.108)*t+(old?.016:.015)*4*t*(1-t)}
 function point(t,x,d=0){
  const u=x/seam(t),bow=(old?.031:.039)*(1-u*u)
  return [x,mix(old?.914:.899,top,t),mix(base,back,t)+mix(.052,.026,t)+bow+.008*t*(1-t)+d]
 }
 function edge(t){
  const r=old?.177:.026,e=min(t-lo,hi-t)
  const cut=r*(top-.914)*(1-sqrt(max(0,1-max(0,1-max(e,0)/r)**2)))
  return seam(t)-(old?.067:.014)-cut
 }
 return {lo,hi,seam,point,edge}
}
export function estateGlass(ctx){
 const {body,old,base,back,top,loft,tube,box,cyl,rounded,paint,mould,rubber,bright,glass,gap,alloy,gpu,software}=ctx
 const {seam,point,edge,lo,hi}=backDoor(old,base,back,top)
 const ts=(gpu?[0,.003,.01,.024,.047,.079,.12,.17,.27,.46,.66,.82,.88,.92,.952,.977,.99,.997,1]:[0,.01,.05,.12,.22,.52,.78,.9,.95,.99,1]).map(t=>mix(lo,hi,t))
 const levels=[-.015,0,...ts,1,1.027],screen=(t,u,d=0)=>point(t,u*edge(t),d)
 const p=loft(body,ts.map(t=>xs.map(u=>screen(t,u))),glass)
 if(!gpu)software(p,ts,xs,lo,hi)
 for(const s of [-1,1]){
  // The door skin ends at the joint. The D-post rounds away from
  // the glass into the body side, independently of the door taper.
  const border=(t,d=0)=>point(t,s*seam(t),d)
  loft(body,levels.map(t=>{
   const end=border(t),z=mix(base,back,t),w=.853-.111*t
   const middle=abs(end[0])+.38*(w-abs(end[0]))
   return [border(t,-.024),[end[0]+s*.005,end[1],end[2]-.01],
    [end[0]+s*.01,end[1],end[2]-.002],[s*middle,end[1],end[2]-.004],
    [s*(w-.027),end[1],z+.021],[s*(w-.011),end[1],z+.003],
    [s*w,end[1],z-.029],[s*(w+.001),end[1],z-.107],[s*(w-.006),end[1],z-.141]]
  }),paint)
  const rim=ts.map(t=>[screen(t,s,-.009),screen(t,s,.002),point(t,s*mix(edge(t),seam(t),.5),.004),border(t,.002),border(t,-.016)])
  loft(body,rim,paint)
  tube(body,levels.map(t=>border(t,.003)),old?.0038:.0046,gap)
  tube(body,ts.map(t=>screen(t,s,.005)),old?.018:.007,rubber)
  if(old&&gpu)tube(body,ts.map(t=>screen(t,s,.021)),.0038,bright)
  if(!old){
   // Black ceramic frit inside the glass, not a second painted frame.
   loft(body,ts.map(t=>[screen(t,s,.002),point(t,s*(edge(t)-.017-.011*t),.002)]),gap)
  }
  if(gpu){
   const lead=t=>point(t,s*(edge(t)-(old?.033:.043)),.0035)
   tube(body,[lo+.073,.28,.52,.72,hi-.077].map(lead),.00155,0x684732)
   box(body,...lead(.246),.009,.025,.005,alloy)
  }
 }
 for(const low of [false,true]){
  const t=low?lo:hi,end=low?-.038:1.04
  loft(body,[0,.15,.41,.76,1].map(f=>xs.map(u=>{
   const h=mix(t,end,f)
   const x=u*seam(h)
   const pos=point(h,x,.002-(low?.006:.026)*f**3)
   if(low)pos[2]=mix(pos[2],2.373+.012*(1-u*u),f)
   return pos
  })),paint)
  tube(body,xs.map(u=>screen(t,u,.005)),old?.018:.006,rubber)
  if(old&&gpu)tube(body,xs.map(u=>screen(t,u,.021)),.0038,bright)
  if(!old)loft(body,[t,t+(low?.044:-.083)].map(k=>xs.map(u=>screen(k,u,.003))),gap)
 }
 if(!old){
  tube(body,xs.map(u=>screen(lo,u,.011)),.0043,bright)
  tube(body,xs.map(u=>screen(hi,u,.01)),.0047,bright)
 }
 if(gpu)for(let i=1;i<=13;i++){
  const t=mix(lo+.032,hi-.047,i/14)
  tube(body,[-1,-.72,-.34,0,.34,.72,1].map(u=>point(t,(edge(t)-(old?.031:.041))*u,.003)),.00087,0x56352a)
 }
 // A hinged off-glass arm on the 245. The 745 spindle passes through
 // the lower black band. Keep the rubber blade tangent to the screen.
 const pivot=old?-.002:.103,track=old?.152:.111,ox=old?.014:.002
 const pin=old?[ox,.919,2.394]:point(pivot,ox,.018)
 cyl(body,...pin,.024,.037,mould,14).rotation.x=.5*PI
 const arm=[ [ox,pin[1],pin[2]+.025],point(old?.026:.115,-.049,.047),
  point(track+.016,-.124,.043),point(track+.022,-.249,.032)]
 tube(body,arm,.009,mould)
 const blade=[-.567,-.452,-.323,-.21,-.087,.026]
 tube(body,blade.map(x=>point(track-.005,x,.01)),.006,rubber)
 if(gpu){
  tube(body,blade.map(x=>point(track+.004,x,.018)),.0052,mould)
  tube(body,arm.slice(0,3),.011,mould)
  for(const x of [-.411,-.142]){
   tube(body,[point(track,x-.116,.014),point(track+.008,x,.024),point(track,x+.116,.014)],.0037,mould)
  }
  tube(body,[-.411,-.257,-.142].map(x=>point(track+.01,x,.025)),.0058,mould)
  rounded(body,-.249,arm[3][1],arm[3][2],.067,.016,.018,mould,.004)
  cyl(body,ox,pin[1],pin[2]+.026,.012,.009,rubber,12).rotation.x=.5*PI
 }
 // Exposed cast hinge knuckles on the 245, internal hinges on the 745.
 if(old)for(const s of [-1,1]){
  const x=s*.589
  rounded(body,x,1.453,back-.032,.073,.035,.149,rubber,.012)
  rounded(body,x,1.47,back-.044,.069,.028,.141,alloy,.013)
  rounded(body,x,1.438,back+.041,.061,.059,.042,alloy,.011).rotation.x=-.31
  cyl(body,x,1.455,back+.024,.016,.079,bright,14).rotation.z=PI*.5
  if(gpu)for(const u of [-1,1])box(body,x+.019*u,1.455,back+.039,.003,.025,.004,rubber)
 }
 const spout=point(old?.959:1.007,0,.009)
 rounded(body,...spout,.034,.023,.022,mould,.008)
 // Cover the rolled upper edge of the opening all the way to the roof.
 loft(body,[[.982,.002],[1.028,.002],[1.061,-.012],[1.086,-.043],[1.097,-.086]].map(([t,d])=>
  xs.map(u=>{
   const p=point(t,u*mix(seam(t)+.004,.738,max(0,(t-1)*10)),d)
   p[1]-=.028*u**6*max(0,(t-1)*10)
   return p
  })),paint)
 tube(body,xs.map(u=>point(1.001,u*seam(1),.004)),.0035,gap)
 // The parcel-area stop lamp is low behind the glass on these cars.
 // Its housing has a broad foot sitting on the tailgate trim.
 const bt=old?.221:.206
 const pos=point(bt,0,gpu?-.02:.006)
 rounded(body,0,pos[1]-.008,pos[2]-(gpu?.039:.053),.215,.098,.076,rubber,.012)
 rounded(body,0,pos[1]-.054,pos[2]-.047,.242,.029,.094,mould,.007)
 return pos
}
