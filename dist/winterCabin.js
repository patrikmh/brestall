import {mergeGeometries} from './geometry.js'
import {winterColumns,exteriorSteering} from './winterSteering.js'

// Headlining and cloth shared with the driver's camera.
export const winterFabrics={
 1036:[0xb8b6af,0x4e545b],
 1089:[0xb2b4b6,0x7d868d],
 360:[0xbfb7ab,0x55575e],
 1201:[0xc9c3b6,0x6c6358],
 1300:[0xbfbeba,0x706e69],
 1079:[0xd4c4a6,0x9c6f47],
 2026:[0xacadaf,0x66696d],
 1083:[0xc4b7a4,0x807365],
 960:[0xc2bcae,0x8a8986]
}

// Visual estimates from the interior views. Rest width and height in mm,
// back angle in radians, rear rest height (zero for a plain bench).
const seats={
 1036:[259,145,.205,127],
 1089:[275,158,.18,0],
  360:[252,185,.14,0],
 1201:[298,142,.155,0],
 1300:[266,172,.217,138],
 1079:[247,135,.128,0],
 1083:[291,155,.16,0],
  960:[276,179,.169,134]
}

export function winterCabin(ctx,{frontPane,roof,inside,A,H,K,C,shelfY,hatch}){
 const {model,spec,body,group,rounded,cyl,bright,std,gap,mould,rubber,T,loft,tube,gpu}=ctx
 const cab=new T.Group(),sides=[-1,1]
 const {width,base,arch,opening:[,header]}=spec
 const [lining,cloth]=winterFabrics[model],[w,h,lean,rearH]=seats[model]
 const shadow=(tone,f)=>std(new T.Color(tone).multiplyScalar(f),.94,0,{side:T.DoubleSide})
 const main=shadow(cloth,.66),edge=shadow(cloth,.36),ceiling=shadow(lining,.35)
 const pad=(x,y,z,l,h,d,m=main,r=.026)=>rounded(cab,x,y,z,l,h,d,m,r,r>.026?2:1)
 const {panelY,panelZ,x:driverX}=winterColumns[model],face=panelZ+.031
 pad(0,.368,0,width-.226,.176,base-2*(arch+.035),gap)
 const cowl=A+.037
 pad(0,panelY-.057,(cowl+face)/2,width-.235,.194,face-cowl,mould,.048)

 // The lining follows the pressed crown. Leave room inside the header
 // for the two folded visors and the mirror bracket.
 loft(cab,Array.from({length:10},(_,i)=>[-.975,-.75,-.5,-.25,0,.25,.5,.75,.975].map(u=>{
  const [x,y,z]=roof(H+.012+(K-H-.024)*i/9,u)
  return [x,y-.019,z]
 })),ceiling)
 const mount=frontPane(0,.932,-.018),p=frontPane(0,.92),q=frontPane(0,.94)
 const yMirror=header-.072,zMirror=H+.056
 pad(...mount,.049,.043,.031,mould,.012).rotation.x=Math.atan2(q[2]-p[2],q[1]-p[1])
 tube(cab,[mount,[0,mount[1]-.014,zMirror-.024],[0,yMirror,zMirror]],.01,mould)
 const mw=model===1079?.213:model===960?.257:.236
 pad(0,yMirror,zMirror,mw,.069,.037,rubber,.015)
 pad(0,yMirror,zMirror+.018,mw-.015,.055,.006,std(0x697984,.23,.49),.003)

 // Do not take the lower backrest through the rear wheel wells. The
 // parcel shelf broadens above them and closes against the C pillars.
 const rearZ=Math.min(.966,K-.124),benchY=Math.min(.978,shelfY+.016)
 const cover=(z,x,y)=>[[-x,y-.05,z],[-x,y,z],[0,y+.004,z],[x,y,z],[x,y-.05,z]]
 loft(cab,[cover(rearZ+.021,width/2-.117,benchY-.03),
  cover((C+rearZ)/2,width/2-.079,shelfY-.048),cover(C,width/2-.093,shelfY-.037)],edge)
 pad(0,.536,rearZ-.216,2*inside-.01,.147,.51,edge,.045)
 pad(0,(benchY+.566)/2,rearZ,2*inside-.01,benchY-.552,.144,edge,.041).rotation.x=.212
 if(hatch){
  const hinge=rearZ+.205
  pad(0,benchY-.038,hinge,width-.2,.031,.034,rubber,.013)
 }else{
  // Flush demister outlet behind the seat, clear of the brake lamp.
  pad(0,shelfY-.043,(C+rearZ)/2,.454,.012,.043,mould,.005)
 }
 for(const s of sides){
  const x=-s*driverX
  pad(x,header-.011,H+.1,.394,.027,.154,ceiling,.012).rotation.x=-.078
  pad(x,.506,.01,.486,.147,.476,edge,.043)
  // Recessed centre panel and projecting side bolsters on each back.
  const back=group(cab,x,.792,.223)
  back.rotation.x=lean
  rounded(back,0,0,0,.465,.516,.117,edge,.049,2)
  rounded(back,0,.003,-.048,.348,.467,.057,main,.024)
  for(const k of sides)rounded(back,k*.197,-.024,-.056,.087,.401,.097,edge,.039,2)
  pad(x,.766,rearZ-.053,.444,benchY-.609,.069,main,.032).rotation.x=.212
  // The anchors sit in the outer shoulders of the bench.
  const strap=(f,y,z)=>[-.021,.021].map(d=>[s*(f+d),y,z])
  loft(cab,[strap(inside-.058,benchY-.046,rearZ+.07),strap(inside-.068,benchY+.006,rearZ+.016),
   strap(inside-.075,benchY-.025,rearZ-.067),strap(inside-.109,.62,rearZ-.164)],edge)
  function rest(x,y,z,w,h,front){
   const bottom=y-h*.5
   const cushion=group(cab,x,y,z)
   cushion.rotation.x=front?lean:.16
   const pillow=(x,y,w,h,d,m,r)=>rounded(cushion,x,y,0,w,h,d,m,r,2)
   if(model===960){
    // Wide upholstered feet around an opening at the base.
    for(const k of sides)pillow(k*w*.389,-h*.291,w*.205,h*.858,.111,main,.026)
    pillow(0,.028,w,h-.04,.153,main,.056)
    return
   }
   for(const k of sides){
    const rod=x+k*w*(model===360?.367:.226)
    cyl(cab,rod,bottom-.016,z,model===360?.015:.007,.084,model===360?mould:bright,8)
    cyl(cab,rod,bottom-.027,z,.017,.016,rubber,8)
   }
   if(model===1300&&front){
    // The opening goes all the way through the sports head restraint.
    for(const k of sides){
     pillow(k*(w-.061)/2,0,.061,h-.009,.107,edge,.03)
     pillow(0,k*(h-.055)/2,w-.019,.055,.107,edge,.027)
    }
   }else if(model===360){
    // Cloth-covered trapezoid, narrower at the crown.
    const rows=[[-.5,.76,.14],[-.44,1,.82],[-.25,1,1],[.34,.78,.87],[.46,.69,.59],[.5,.54,.08]]
    const curve=v=>Math.sign(v)*Math.sqrt(Math.abs(v))
    loft(cushion,rows.map(([t,b,d])=>Array.from({length:17},(_,j)=>{
     const a=j*Math.PI/8
     return [curve(Math.cos(a))*b*w/2,t*h,curve(Math.sin(a))*d*.061]
    })),main)
   }else{
    const round=model===1089||model===1083,depth=round?.155:model===1079?.092:.119
    pillow(0,0,w,h,depth,edge,round?.072:model===1201?.057:.039)
    if(round)for(const k of sides)pillow(k*(w-.06)*.5,0,.064,h-.023,depth-.012,main,.031)
    if(gpu)rounded(cushion,0,0,-depth/2+.011,w-.052,h-.036,.028,main,.013)
   }
  }
  rest(x,1.067+h*.0005,.223+.257*Math.sin(lean),w*.001,h*.001,true)
  if(rearH)rest(x,benchY+.023+rearH*.0005,rearZ+.047,w*.00094,rearH*.001,false)
 }
 // Collect the stationary upholstery once per material, before adding
 // the steering group. Keep transforms relative to the body even when
 // changing cars on a moving or tilted chassis.
 const interior=group(body),parts=new Map()
 interior.userData.cabin=true
 cab.updateMatrixWorld(true)
 cab.traverse(o=>{
  if(!o.isMesh)return
  if(!parts.has(o.material))parts.set(o.material,[])
  parts.get(o.material).push(o.geometry.clone().applyMatrix4(o.matrixWorld))
 })
 for(const [m,geometries] of parts){
  // Rounded pads can be non-indexed, cylinders are indexed.
  const mixed=geometries.some(g=>!g.index)
  const list=geometries.map(g=>mixed&&g.index?g.toNonIndexed():g)
  ctx.mesh(interior,mergeGeometries(list),m).userData.cabin=true
 }
 exteriorSteering(ctx,interior)
}
