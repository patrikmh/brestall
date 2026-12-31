import {fitBacklight,fitWindscreen,rearGlass} from './glazing.js'
import {winterCabin} from './winterCabin.js'
import {doorHandles} from './winterHandles.js'
import {winterMirror} from './wingMirror.js'
import {frontWellHalfWidth} from './chassis.js'
import {frontProfiles,fitFront} from './winterFront.js'
import {fitRear,rearProfiles} from './winterRear.js'

// Side elevations fitted to wheelbase-scaled drawings and photographs.
// +z aft, metres from axle midpoint. See docs/stolpar.md for the landmarks.
// pillars: windscreen foot/head, backlight head/foot, half roof width.
// frontGlass: leading z at sill and cant rail. bFrame: head z, widths at
// sill and rail (the foot is also the door joint in winterModels).
// tail: [fraction of glass height, z]. bars: [z below, extrapolated z
// above, width]. A bar stops wherever it meets the back of the opening.
const shapes={
 1036:{pillars:[-.81,-.19,1.128,1.726,.64],frontGlass:[-.623,-.076],bFrame:[.438,.141,.095],
  tail:[[0,1.252],[.07,1.292],[.17,1.328],[.24,1.325],[.31,1.309],[.91,1.088],[.97,1.059],[1,1.008]],
  bars:[[.98,1.007,.023]],door:1.291,ends:[.736,.947],belt:.056,rise:.062,round:.078,
  stripe:.489,lugs:5},
 1089:{pillars:[-.78,-.20,1.117,1.925,.66],frontGlass:[-.68,-.125],bFrame:[.342,.105,.071],
  tail:[[0,1.693],[.04,1.715],[.1,1.697],[.82,1.105],[.93,.998],[1,.884]],
  bars:[[1.015,1.01,.021],[1.21,.882,.146]],door:1.21,ends:[.712,.904],belt:.059,rise:.035,round:.105,
  stripe:.464,lugs:4},
 360:{pillars:[-.75,-.216,1.171,1.823,.634],frontGlass:[-.62,-.11],bFrame:[.458,.082,.073],
  tail:[[0,1.13],[.05,1.199],[.16,1.257],[.22,1.26],[.28,1.243],[.9,1.002],[.97,.958],[1,.9]],
  bars:[],door:0,ends:[.754,.873],belt:.025,rise:.065,round:.043,
  stripe:.492,lugs:4},
 1201:{pillars:[-.79,-.205,1.088,1.685,.655],frontGlass:[-.64,-.117],bFrame:[.375,.122,.073],
  tail:[[0,1.216],[.045,1.23],[.1,1.218],[.9,.922],[.97,.886],[1,.84]],
  bars:[[.89,.887,.021]],door:1.294,ends:[.76,.902],belt:.057,rise:.06,round:.065,
  stripe:.514,lugs:5},
 1300:{pillars:[-.79,-.205,1.054,1.711,.679],frontGlass:[-.672,-.092],bFrame:[.385,.102,.069],
  tail:[[0,1.599],[.035,1.623],[.09,1.615],[.68,1.219],[.89,1.077],[.965,1.009],[1,.926]],
  bars:[[.934,.93,.022],[1.234,1.195,.065]],door:1.234,ends:[.703,.951],belt:.031,rise:.087,round:.108,
  stripe:.511,lugs:5},
 1079:{pillars:[-.625,-.13,1.026,1.583,.642],frontGlass:[-.52,-.065],bFrame:[.575,.066,.059],
  tail:[[0,1.12],[.04,1.163],[.12,1.183],[.2,1.18],[.88,.983],[.97,.943],[1,.896]],
  bars:[],door:0,ends:[.772,.84],belt:.011,rise:.032,round:.045,
  stripe:.476,lugs:4},
 1083:{pillars:[-.755,-.16,1.034,1.585,.714],frontGlass:[-.636,-.098],bFrame:[.318,.078,.068],
  tail:[[0,1.291],[.045,1.301],[.12,1.284],[.92,1.036],[.98,1.009],[1,.971]],
  bars:[[.924,.901,.025]],door:1.33,ends:[.776,.898],belt:.018,rise:.035,round:.044,
  stripe:.501,lugs:5},
 960:{pillars:[-.82,-.263,1.215,1.696,.666],frontGlass:[-.726,-.167],bFrame:[.341,.102,.082],
  tail:[[0,1.411],[.055,1.437],[.18,1.433],[.275,1.416],[.92,1.23],[.975,1.205],[1,1.164]],
  bars:[[.932,.95,.021],[1.176,1.119,.047]],door:1.176,ends:[.778,.974],belt:.028,rise:.114,round:.066,
  stripe:.503,lugs:5}
}
export {shapes as winterShapes}
const {PI,abs,cos,sin,max,min,sqrt}=Math
const mix=(a,b,t)=>a+t*(b-a),unit=t=>max(0,min(t,1))
const span=(a,b,n,fn=x=>x)=>Array.from({length:n+1},(_,i)=>fn(mix(a,b,i/n)))
const sides=[-1,1]

export function winterBody(ctx){
 const {T,model,spec,body,loft,tube,box,rounded,std,paint,glass,gap,rubber,mould,bright,gpu,lens}=ctx
 const p=shapes[model],bmw=model===1036,benz=model===1201,sierra=model===1089,glt=model===360,
  omega=model===1300,ascona=model===1079,granada=model===1083,volvo=model===960,old=ascona||granada
 const {width,height,arch,rolling,opening:[belt,header],bPost:b,base}=spec
 const [A,H,K,C,rail]=p.pillars,w=width/2,ax=base/2,front=-spec.nose,rear=front+spec.length
 const nose=frontProfiles[model],tail=rearProfiles[model],door=p.door,v=old?.137:glt?.126:.098,f=front+nose.join,r=rear-v
 const steel=std(0x666972,.32,.52,{side:T.DoubleSide}),charcoal=std(0x171921,.44,.12,{side:T.DoubleSide})
 const silver=std(0xced4da,.25,.61,{side:T.DoubleSide}),amber=lens(0xec6e09,.115)
 const cladding=sierra?charcoal:benz?std(0x77736a,.43,.36,{side:T.DoubleSide}):old||glt?charcoal:paint
 const strip=(rows,m=paint)=>loft(body,rows,m)
 const block=(x,y,z,l,h,d,m=paint,bevel=.008)=>rounded(body,x,y,z,l,h,d,m,bevel,2)
 const pipe=(pts,size,m=gap,loop=false)=>tube(body,pts,size,m,loop)
 const seal=(pts,m=gap)=>pipe(pts,.003,m)
 const band=z=>belt+p.belt*unit((z-A)/(C-A))
 // Carry the raised base of the backlight into the deck without lifting
 // the window sill or bending the glass over the rear wing.
 const kick=p.tail[0][1]
 const shoulder=(z,start=kick,end=C)=>{
  const t=unit((z-start)/(end-start))
  return band(z)+p.rise*t*t*(3-2*t)
 }
 const top=z=>z<A?mix(belt,p.ends[0],unit((A-z)/(A-front-v))**1.55):
  z>C?mix(shoulder(C),p.ends[1],unit((z-C)/(r-C))**1.3):shoulder(z)
 const taper=z=>p.round*(unit((front+v+.56-z)/.56)**2+.77*unit((z-r+.49)/.49)**2)
 const half=z=>w-.046-taper(z)*.81
 // The rolled lip adds 12 mm. Leave room inside the quoted width for
 // both this return and the rubbing strip across the doors.
 const flare=z=>unit(1-abs(abs(z)-ax)/(arch+.09))
 const side=(s,z,y,out=0)=>{
  const t=unit((y-.19)/(top(z)-.19))
  // Tuck the rear quarter into the rolled apron below the bright bumper.
  const tuck=(old?.065:.02)*unit((z-r+.32)/.32)**2*unit((tail.bar[0]-y)/.12)**2
  return [s*(w-.014-taper(z)+.002*flare(z)-.043*(1-t)**6-.034*t**10-tuck+out),y,z]
 }
 const cap=(z,u)=>[half(z)*u,top(z)+.024*(1-u*u),z]
 const q=z=>abs(abs(z)-ax),floor=z=>q(z)<=arch+1e-6?rolling+sqrt(max(0,arch*arch-q(z)**2)):
  mix(.185,tail.apron,unit((z-ax-arch-.038)/(r-ax-arch-.038))**1.25)
 const segments=gpu?36:24,stations=[f,r,A,...span(kick,C,9),...span(f,r,73)]
 for(const a of [-ax,ax]){
  stations.push(a-arch-.001,...span(0,PI,segments,t=>a-arch*cos(t)),a+arch+.001)
  for(const d of [.037,.061,.092,.146])stations.push(a+Math.sign(a)*(arch+d))
 }
 const cuts=[...new Set(stations)].sort((a,b)=>a-b)
 const inside=(min(spec.frontTrack,spec.rearTrack)-spec.tyre)*.5-.017
 const well=frontWellHalfWidth(model,spec)
 for(const s of sides){
  // The bumper returns wrap over the wings. Turn the sheet metal
  // under their top edges to keep the sill from cutting through them.
  strip(cuts.map(z=>{
   const high=top(z),low=floor(z),end=z<0?f:r
   const reach=unit((abs(z)-ax-arch-.035)/.064)*unit(abs(z-end)/.065)
   const [base,level]=z<0?nose.bumper:tail.bar
   const hem=mix(mix(low,high,.46),level,reach)
   const ys=[low,mix(low,hem,.12),mix(low,hem,.28),mix(low,hem,.54),
    ...[.074,.032,.012,0].map(d=>hem-d*min(1,(hem-low)/.205)),
    ...[.28,.53,.73,.86,.956].map(t=>mix(hem,high,t))]
   return [...ys.map(h=>{
    const lip=unit((level-h)/.056)
    const inset=old&&z>0?.017*unit((h-base+.03)/.035):.057
    return side(s,z,h,-reach*lip*inset)
   }),cap(z,s)]
  }))
  for(const a of [-ax,ax]){
   // Use every wing station, including the bonnet and quarter samples
   // between the regular arc stations. Continue both ends to the sill.
   const lip=cuts.filter(z=>abs(z-a)<=arch+1e-6).map(z=>{
    const v=(z-a)/arch
    return [z,floor(z),v,sqrt(max(0,1-v*v))]
   })
   for(const y of span(rolling,.185,4).slice(1)){
    lip.unshift([a-arch,y,-1,0])
    lip.push([a+arch,y,1,0])
   }
   const fold=(e,d)=>lip.map(([z,y,u,v])=>side(s,z+e*u,y+e*v,d))
   strip([fold(0,-.004),fold(0,.005),fold(.006,.011),fold(.014,.012),
    fold(.026,.006),fold(.036,-.003)],glt||omega?charcoal:paint)
   // The liner and its inboard wall meet along a single edge. Fixed
   // liner depths leave a view of the opposite wing above some tyres.
   const wall=lip.map(([z,y])=>[s*(a<0?well:inside),y,z])
   strip([fold(0,-.004),wall],gap)
   strip([wall.slice(4,-4),wall.slice(4,-4).map(([x,,z])=>[x,.185,z])],gap)
  }
  const moulding=(start,end,y,h,m,out)=>{
   const section=(z,d)=>[side(s,z,y-h,0),side(s,z,y-h*.68,d),
    side(s,z,y+h*.69,d),side(s,z,y+h,0)]
   strip([section(start,-.004),section(start+.004,out*.6),
    ...span(start+.012,end-.012,Math.ceil(12*(end-start)),z=>section(z,out)),
    section(end-.004,out*.6),section(end,-.004)],m)
  }
  const d=ax-arch-.032,start=max(A+.037,-d+.045)
  moulding(-d,d,.239,omega||benz?.062:.038,cladding,.02)
  if(benz||sierra)moulding(-d,d,.379,sierra?.113:.137,cladding,.013)
  // Behind the rear wheel the return of the bumper carries the trim.
  // Stop the rubbing strips at the door joints. The aft door curves
  // over the wheel arch and meets the short return on the quarter.
  const rearCut=ax-sqrt((arch+.054)**2-(p.stripe-rolling)**2)
  const breaks=[-d,start-.032,b-.017]
  if(door&&rearCut<d-.036)breaks.push(rearCut)
  breaks.push(d)
  for(let i=1;i<breaks.length;i++){
   const l=breaks[i-1]+.004,r=breaks[i]-.004
   if(r-l<.026)continue
   moulding(l,r,p.stripe,old?.022:.038,charcoal,.012)
   if(benz||granada||ascona||volvo)moulding(l,r,p.stripe+.017,.004,silver,.014)
  }
  // The crease continues above the wheel openings, independently of the trim.
  strip(span(f,r-.03,52,z=>[.049,.059,.063,.078].map((d,i)=>side(s,z,min(top(z),band(z))-d,[0,.006,.006,0][i]))))
  const mark=(z,y)=>side(s,z,y,.003)
  // Follow the waist pressing instead of cutting through the shoulder.
  const upper=(z,end,h)=>[0,.014,.026,.041,.049,.059,.063,.078,.099].map((dy,i)=>{
   const t=mix(z,end,dy/(band(z)-h))
   return side(s,t,band(t)-dy,i===5||i===6?.009:.003)
  })
  const jamb=(z,h,x,y)=>span(0,1,7,t=>mark(mix(z,x,t),mix(h,y,t)))
  seal([...upper(start,start-.038,.706),...jamb(start-.038,.706,start-.027,.32),mark(start+.005,.235)])
  seal([...upper(b,b-.012,.673),...jamb(b-.012,.673,b-.023,.27),mark(b-.049,.228)])
  if(door){
   // The door return wraps the front half of the lip. A straight line
   // from the quarter light to the rocker would run through the tyre.
   const corner=arch+.054,angle=Math.acos(unit((ax-door+.045)/corner))
   seal([...upper(door,door-.012,band(door)-.13),mark(door-.012,band(door)-.13),
    ...span(angle,0,9,a=>mark(ax-corner*cos(a),rolling+corner*sin(a))),mark(d-.052,.235)])
  }
  doorHandles(ctx,s,{b,door,side,band,strip,silver,steel})
  if(s===(volvo||sierra||glt?-1:1)){
   const z=ascona?1.342:volvo?1.754:min((ax+arch+r)*.5-(bmw?.092:0),r-tail.lamp[4]-.125)
   const y=ascona||volvo?.788:bmw?.748:.68
   if(bmw||benz||granada||volvo||ascona){
    const l=ascona?.075:.083,h=volvo?.071:.063,radius=volvo?.023:ascona?.016:.009
    const corners=[0,1,2,3].flatMap(i=>span(i*PI/2,(i+1)*PI/2,4,t=>
     mark(z+(i===0||i===3?1:-1)*(l-radius)+radius*cos(t),y+(i<2?1:-1)*(h-radius)+radius*sin(t))))
    pipe(corners,.0024,gap,true)
   }else pipe(span(0,2*PI,24,t=>mark(z+.082*cos(t),y+.074*sin(t))),.0026)
  }
  winterMirror(ctx,s,{start:p.frontGlass[0],sill:band,half,rail,block,strip,pipe,charcoal})
  if(!old){
   const z=min(-ax+arch+.105,start-.102)
   block(...side(s,z,.693,.003),.011,.038,.079,rubber,.005)
   block(...side(s,z,.693,.01),.01,.03,.069,amber,.005)
  }
 }
 // Narrow the floor between the steering wheels. Keep a small overlap
 // with the liner without bringing the tray into the swept tyre volume.
 const fore=-ax-arch,aft=-ax+arch
 for(const [a,b,x] of [[front+.39,fore,inside],[fore,aft,well],[aft,rear-.39,inside]])
  box(body,0,.253,(a+b)/2,2*(x+.002),.109,b-a,gap)
 // Bend the leading edge of the deck to the lower corners of the glass.
 // Fade the displacement before the existing lamp and spoiler stations.
 const columns=36,lidEdge=rearGlass[model].hatch??.847
 const [deckArc,roofArc,bend]=rearGlass[model].sweep.map(mm=>mm*.001)
 const deck=(z,u)=>cap(z+deckArc*(1-u*u)*(r-z)/(r-C),u)
 // Bonnet and deck, with raised swages and independent seams.
 for(const [start,end] of [[f,A],[C,r]]){
  const zz=span(start,end,19)
  strip(zz.map(z=>span(1,-1,columns,u=>start===f?cap(z,mix(u,sin(u*PI*.5),(z-f)/(A-f))):deck(z,mix(sin(u*PI*.5),u,(z-C)/(r-C))))))
  for(const s of sides){
   const path=(z,extra=0)=>{
    const x=mix(nose.fold[0],nose.fold[1],unit((z-f)/(A-f)))
    const lid=mix(lidEdge,tail.lid?tail.lid/half(r):.847,unit((z-C)/(r-C)))
    return start===f?cap(z,s*(x/half(z)+extra)):deck(z,s*(lid+extra))
   }
   seal(zz.map(z=>start===f?cap(z,s*.968):path(z)))
   if(start===f)strip(zz.map(z=>(s>0?[-.009,-.031,-.073]:[-.073,-.031,-.009]).map((e,i)=>{
    const [x,y]=path(z,e)
    return [x,y+(i===1?.005:.0006),z]
   })))
  }
 }
 // All side openings lie on one surface. t runs from the shoulder to the
 // roof, v from the bottom seal to the top seal. The narrow painted strips
 // above and below the windows follow the same stations as the glass.
 const zA=t=>mix(A,H,t)-.026*sin(PI*t),zC=t=>mix(C,K,t)+bend*sin(PI*t)
 const crown=height-header-.032
 const camber=(z,a,c)=>sin(PI*(z-a)/(c-a))
 const sash=v=>mix(.042,.925,v)
 const leading=v=>mix(...p.frontGlass,v)-.028*sin(PI*v)+.023*unit(1-v/.083)**2+.03*unit((v-.88)/.12)**2
 const trailing=v=>{
  const i=p.tail.findIndex(([h])=>h>=v)
  if(i===0)return p.tail[0][1]
  const [a,z]=p.tail[i-1],[c,end]=p.tail[i]
  return mix(z,end,(v-a)/(c-a))
 }
 const above=(s,z,t,out=0)=>{
  const start=trailing(unit((t-sash(0))/(sash(1)-sash(0))))
  const y=mix(shoulder(z,start,zC(t)),header,t)+.54*crown*t*t*camber(z,zA(t),zC(t))
  // Roll the last few centimetres of the pillar into the rear face.
  // Leave the side aperture, deck and roof stations in their own planes.
  const pillar=zC(t)-start
  const q=unit(1-(zC(t)-z)/min(.078,pillar*.85))
  const roll=(old?.027:.039)*sin(PI*t)*(1-sqrt(1-.963*q*q))
  return [s*(mix(half(z),rail,t)+.022*sin(t*PI)-roll+out),y,z]
 }
 const [head,footWidth,headWidth]=p.bFrame
 const B=v=>mix(b,head,v),widthB=v=>mix(footWidth,headWidth,v)
 const leftB=v=>B(v)-widthB(v)/2,rightB=v=>B(v)+widthB(v)/2
 // Split the rear glass into actual panes. Insert a row at each intersection
 // with the sloping outer edge so even a short divider ends inside the seal.
 const levels=new Set([...span(0,1,16),...p.tail.map(([v])=>v)])
 // Work forward from the last pane. On the Sierra the small divider
 // ends on the raked C-pillar well below the top of the aperture.
 const bars=[]
 for(const [low,high,size] of [...p.bars].reverse()){
  const border=bars[0]?.left.z??trailing
  const edge=offset=>{
   const line=v=>mix(low,high,v)+offset
   const distance=v=>border(v)-line(v)
   let stop=1
   const samples=[...levels].sort((a,b)=>a-b)
   const i=samples.findIndex(v=>distance(v)<=0)
   if(i>0){
    const l=samples[i-1],r=samples[i]
    stop=mix(l,r,distance(l)/(distance(l)-distance(r)))
    levels.add(stop)
   }
   return {z:v=>min(border(v),line(v)),stop}
  }
  bars.unshift({left:edge(-size/2),right:edge(size/2),centre:edge(0),size})
 }
 const heights=[...levels].sort((a,b)=>a-b)
 const rows=[0,...heights.map(sash),1]
 const quarter=(a,b)=>[0,.21,.4,.55,.68,.78,.86,.92,.963,.986,1].map(t=>mix(a,b,t))
 for(const s of sides){
  const at=(z,v,out)=>above(s,z,sash(v),out)
  if(s<0)body.userData.beltAnchor=at(B(.69),.69,-.029)
  const panel=(left,right,m,n,stop=1)=>{
   strip(heights.filter(v=>v<=stop).map(v=>span(left(v),right(v),n,z=>at(z,v))),m)
  }
  panel(v=>zA(sash(v)),leading,paint,3)
  panel(leading,leftB,glass,10)
  panel(leftB,rightB,old||sierra||volvo?paint:charcoal,3)
  let aft=rightB,limit=1
  for(const {left,right,size} of bars){
   panel(aft,left.z,glass,6,limit)
   panel(left.z,right.z,size>.04&&sierra?paint:charcoal,2,left.stop)
   aft=right.z
   limit=right.stop
  }
  panel(aft,trailing,glass,6,limit)
  strip(heights.map(v=>quarter(trailing(v),zC(sash(v))).map(z=>at(z,v))))
  for(const v of [0,1]){
   const t=sash(v)
   // Include the ends of the apertures in the rail, in particular where
   // the sheet curves up to the backlight.
   strip([min(v,t),max(v,t)].map(h=>{
    const a=zA(h),c=zC(h),tail=trailing(v)
    return [...span(a,tail,24),...quarter(tail,c).slice(1)].map(z=>above(s,z,h))
   }))
   const line=out=>span(leading(v),trailing(v),24,z=>at(z,v,out))
   pipe(line(0),.012,gap)
   pipe(line(.009),.0055,old||benz||volvo?bright:mould)
  }
  const edge=(z,m,r,out=0,stop=1)=>pipe(heights.filter(v=>v<=stop).map(v=>at(z(v),v,out)),r,m)
  for(const z of [leading,trailing,leftB,rightB]){
   edge(z,gap,.01)
   if(gpu&&(old||benz))edge(z,bright,.004,.009)
  }
  // Only a pair of doors has a joint between two frames. Omit the
  // subpixel line in software where it breaks into a dotted stripe.
  if(door&&gpu)edge(B,mould,.003,.002)
  for(const {centre,left,right,size} of bars){
   if(size>.04){
    edge(left.z,gap,.007,0,left.stop)
    edge(right.z,gap,.007,0,right.stop)
    if(gpu)edge(centre.z,mould,.003,.002,centre.stop)
   }else if(granada||benz)edge(centre.z,bright,.004,.003,centre.stop)
  }
  if(ascona){
   const vent=(v,u)=>at(mix(1.217,1.466-.51*v,u),v,.004)
   strip(span(.047,.256,6,v=>span(0,1,4,u=>vent(v,u))),charcoal)
   for(let j=0;j<5;j++)pipe(span(.04,.96,4,u=>vent(.065+.042*j,u)),.0045,mould)
  }
  if(glt)pipe(heights.map(v=>at(trailing(v)+.032,v,.001)),.004,mould)
 }
 const roof=(z,u)=>{
  const a=camber(z,H,K)
  return [rail*u,header+.032*(1-u*u)+a*crown*(1-.46*u*u),z+roofArc*(1-u*u)*unit((z-H)/(K-H))**3]
 }
 const roofRows=[...span(H,trailing(1),24),...quarter(trailing(1),K).slice(1)]
 strip(roofRows.map(z=>span(-1,1,columns,u=>roof(z,sin(u*PI*.5)))))
 for(const s of sides){
  // Single rain gutter along the rail. The bright insert sits against
  // the rubber on the older cars instead of hovering over the roof.
  const gutter=span(H,K,28,z=>roof(z,s*(old||glt?.992:.962)))
  pipe(gutter,old||glt?.009:.005,mould)
  if(old)pipe(gutter.map(([x,y,z])=>[x+s*.005,y+.005,z]),.004,bright)
 }
 if(!rearGlass[model].hatch)seal(span(-lidEdge,lidEdge,columns,u=>deck(C,u)))
 const frontPane=fitWindscreen(ctx,{strip,pipe,columns,rows,edge:t=>above(1,zA(t),t),deck:u=>cap(A,u),roof:u=>roof(H,u)})
 const backlight=fitBacklight(ctx,{strip,pipe,columns,rows,edge:t=>above(1,zC(t),t),deck:u=>deck(C,u),roof:u=>roof(K,u)})
 const headlights=fitFront(ctx,{side,cap,half,top,f,archStart:-ax-arch-.035,cladding,charcoal,silver,steel})
 const coords=fitRear(ctx,{r,side,cap,half,top,backlight,strip,block,pipe,seal,cladding,steel,charcoal})
 body.userData.classicLights={...headlights,...coords}
 winterCabin(ctx,{frontPane,roof,inside,A,H,K,C,shelfY:shoulder(C),hatch:!!rearGlass[model].hatch})
}

// Wheel-local coordinates precede tyre scaling. Preserve the real bead seat.
// Individual spokes curve from the bolt circle into the rolled outer flange.
export function winterWheel({T,spec,model,wheel,loft,rim,bright,mould,std,mesh,cyl,s,rubber}){
 const ev=model===2026,steel=model===1079,merc=model===1201,granada=model===1083
 const radius=spec.inches*.0127*.323/spec.rolling,lip=radius+.018
 const metal=std(ev?0x383c46:0xc2c5c7,ev?.44:.32,ev?.28:.59,{side:T.DoubleSide})
 const recess=std(steel?0x161820:0x23252c,.46,.39,{side:T.DoubleSide})
 // Spoke count, stud circle (mm), disc and throat radii as fractions
 // of the bead seat, then angular coverage at root and tip of a spoke.
 const [n,pcd,base,edge,root,tip]={
  1036:[18,120,.53,.87,.43,.38],
  1089:[7,108,.49,.93,.74,.34],
  360: [8,100,.54,.83,.44,.32],
  1201:[15,112,.72,.92,.29,.26],
  1300:[5,110,.53,.88,.87,.49],
  1079:[4,100,.47,.74,.26,.15],
  2026:[7,0,.37,1.02,.76,.83],
  1083:[16,112,.63,.94,.33,.23],
  960: [18,108,.62,.94,.54,.36]
 }[model]
 const a=base*radius,b=edge*radius,step=2*PI/n
 // All sections run from the centre out. Reverse the angular winding
 // on the left so that the exterior normals agree on the two wheels.
 const point=(r,d,t)=>[s*d,r*sin(t),r*cos(t)]
 const ring=(profile,m=metal,count=36)=>loft(wheel,
  profile.map(([r,d])=>span(0,2*PI,count,t=>point(r,d,s*t))),m)
 // The 13-inch rim meets the common tyre carcass at its innermost edge.
 const open=!ev&&!steel
 if(open){
  // An open barrel. The brake sits in it, a hand's breadth behind the spokes.
  rim(max(.2,lip-.003),.1,recess,-.045)
  ring([[lip-.012,.004],[lip-.012,.1]],std(0x55585d,.46,.5,{side:T.DoubleSide}),28)
  const rotor=std(0xa3a5a4,.34,.82),worn=std(0x5d5a56,.62,.5),r=min(.77*radius,.152)
  rim(r,.021,rotor,.040);rim(r*.985,.006,worn,.029);rim(r*.60,.024,worn,.040);rim(r*.5,.046,worn,.045)
 }else rim(max(.2,lip-.003),.2,recess)
 if(ev){
  // Seven deep grooves cut into an almost closed black aero cover.
  // The cover hides all fasteners, including the individual bolt recesses.
  rim(lip-.003,.014,mould,.107)
  ring([[b-.002,.113],[lip-.006,.116],[lip,.109],[lip-.002,.098]],recess)
 }else{
  // Rolled lip, inner well and stepped shoulder around the openings.
  ring([[b-.003,.1],[b,.116],[b+.004,.116],[radius-.003,.105],
   [radius+.004,.107],[lip-.007,.115],[lip,.11],[lip-.003,.099]])
  ring([[lip-.01,.113],[lip-.006,.117],[lip-.003,.114]],bright)
 }
 // The Model Y has 132.5 mm from each track centre to the outer
 // skin of the arch. Its shallow dish keeps the aero cap inboard.
 const centre=ev?.12:steel?.108:granada?.124:.119
 const dish=steel?recess:metal,boss=min(.079,a-.01)
 // The dish already closes the perimeter. Omit the buried back face.
 mesh(wheel,new T.CircleGeometry(boss,24),dish,s*centre,0,0).rotation.y=s*PI/2
 ring([[boss-.002,centre],[boss+.003,centre],[a-.004,ev?.12:steel?.108:.118],
  [a+.002,ev?.119:steel?.107:.115],[a+.003,.1]],dish)
 // Fold both edges into the pocket. A spoke joins the dish and the
 // flange even in the spaces between the circular profile's vertices.
 function spoke(angle,profile,m=metal){
  loft(wheel,profile.map(([r,w,d,turn=0])=>{
   const crown=d-(ev?.005:.003),floor=ev?.112:.099
   return [[-w-.045,floor],[-w,crown],[-.76*w,d],[0,d+.001],
    [.76*w,d],[w,crown],[w+.045,floor]].map(([u,x])=>point(r,x,angle+(turn+s*u)*step/2))
  }),m)
 }
 for(let j=0;j<n;j++){
  const t=j*step
  if(ev){
   spoke(t,[[a-.006,root,.12],[a+.027,.79,.122],[b-.028,.85,.12],[b+.002,tip,.115]])
  }else if(steel){
   // Two vents between each pair of bright cross arms on stamped steel.
   spoke(t,[[.032,.36,.119],[.073,root,.12],[b-.012,tip,.116],[b+.006,.19,.114]])
   spoke(t+step/2,[[a-.006,.29,.107],[a+.004,.18,.11],[b-.009,.12,.111],[b+.005,.19,.11]],recess)
  }else{
   // The 360 uses paired, dog-legged arms. The Omega has very wide
   // roots and triangular openings. The two saloons use short bridges.
   const kink=model===360?(j%2?-.22:.22):0
   spoke(t,[[a-.005,min(1,root+.31),.117,kink],[mix(a,b,.2),root,.12,kink],
    [mix(a,b,.82),tip,.119],[b+.004,tip+.14,.114]])
  }
 }
 // Cast details on the centre caps. Simple raised strips follow the
 // axle, avoiding texture lookups and alpha blending at low resolutions.
 const stroke=(angle,start,end,w,h,d,m=metal,offset=0)=>{
  const y=sin(angle),z=cos(angle)
  loft(wheel,[[start,w],[end,h]].map(([r,v])=>[-v,v].map(u=>
   [s*d,r*y+s*u*z+offset,r*z-s*u*y])),m)
 }
 if(ev){
  ring([[.033,.12],[.039,.123],[.046,.123],[.05,.119]],recess,7)
  cyl(wheel,s*.122,0,0,.04,.004,metal,7).rotation.z=PI/2
  stroke(PI/2,-.019,.012,.0006,.004,.1249,recess)
  stroke(PI/2,.01,.015,.017,.02,.1249,recess)
  return
 }
 const lugs=shapes[model].lugs,bolt=pcd*.0005*.323/spec.rolling
 const boltAt=(t,r,d,h,m,k)=>cyl(wheel,s*d,bolt*sin(t),bolt*cos(t),r,h,m,k).rotation.z=PI/2
 for(let j=0;j<lugs;j++){
  const t=(j+.5)*2*PI/lugs
  boltAt(t,.015,centre,.005,recess,8)
  boltAt(t,.0095,centre+.004,.007,bright,6)
  if(merc)boltAt(t+PI/lugs,.004,centre,.004,recess,8)
 }
 const cap=steel?.034:granada?.041:.032,face=centre+.011
 ring([[cap-.005,centre+.009],[cap,centre+.01],[cap+.003,centre+.004],[cap+.004,centre]],bright,20)
 mesh(wheel,new T.CircleGeometry(cap-.001,20),granada||model===1089?metal:mould,s*(centre+.01),0,0).rotation.y=s*PI/2
 if(merc){
  for(let j=0;j<3;j++)stroke(PI/2+2*j*PI/3,0,.032,.004,.0006,face)
 }else if(model===1036){
  const blue=std(0x397dba,.37,.31)
  for(let j=0;j<4;j++)loft(wheel,[.0001,.022].map(r=>
   span(0,PI/2,4,u=>point(r,face,s*(u+j*PI/2)))),j%2?blue:metal)
 }else if(model===360||model===960){
  for(const a of [-.44,.44])stroke(PI/2+a,0,.034,.0028,.004,face,metal,-.016)
 }else if(steel||model===1300){
  ring([[.016,face],[.019,face+.001],[.021,face]],metal,20)
  stroke(.09*s,-.028,.028,.0025,.0025,face+.002)
 }else{
  const blue=std(0x1b3754,.37,.3,{side:T.DoubleSide})
  loft(wheel,[.0001,.025].map(r=>span(0,2*PI,20,t=>[s*face,.43*r*sin(t),r*cos(t)])),blue)
 }
 const t=step*.5,r=radius+.001
 cyl(wheel,s*.116,r*sin(t),r*cos(t),.004,.022,rubber,8).rotation.z=PI/2
}
