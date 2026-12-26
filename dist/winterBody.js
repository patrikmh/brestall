import {frontProfiles,fitFront} from './winterFront.js'
import {fitRear,rearProfiles} from './winterRear.js'
import {heatedScreen} from './winterLenses.js'

// Side elevations fitted to wheelbase-scaled drawings and photographs.
// +z aft, metres from axle midpoint. See docs/stolpar.md for the landmarks.
// pillars: windscreen foot/head, backlight head/foot, half roof width.
// frontGlass: leading z at sill and cant rail. bFrame: head z, widths at
// sill and rail (the foot is also the door joint in winterModels).
// tail: [fraction of glass height, z]. bars: [z below, extrapolated z
// above, width]. A bar stops wherever it meets the back of the opening.
const shapes={
 1036:{pillars:[-.81,-.19,1.205,1.76,.64],frontGlass:[-.623,-.076],bFrame:[.438,.141,.095],
  tail:[[0,1.252],[.07,1.292],[.17,1.328],[.24,1.325],[.31,1.309],[.91,1.088],[.97,1.059],[1,1.008]],
  bars:[[.98,1.007,.023]],door:1.291,ends:[.736,.947],belt:.056,rise:.062,round:.078,
  stripe:.489,wheel:[10,5]},
 1089:{pillars:[-.78,-.20,1.22,1.96,.66],frontGlass:[-.68,-.125],bFrame:[.342,.105,.071],
  tail:[[0,1.693],[.04,1.715],[.1,1.697],[.82,1.105],[.93,.998],[1,.884]],
  bars:[[1.015,1.01,.021],[1.21,.882,.146]],door:1.21,ends:[.712,.904],belt:.059,rise:.035,round:.105,
  stripe:.464,wheel:[8,4]},
 360:{pillars:[-.75,-.216,1.235,1.845,.634],frontGlass:[-.62,-.11],bFrame:[.458,.082,.073],
  tail:[[0,1.13],[.05,1.199],[.16,1.257],[.22,1.26],[.28,1.243],[.9,1.002],[.97,.958],[1,.9]],
  bars:[],door:0,ends:[.754,.873],belt:.025,rise:.065,round:.043,
  stripe:.492,wheel:[6,4]},
 1201:{pillars:[-.79,-.205,1.165,1.68,.655],frontGlass:[-.64,-.117],bFrame:[.375,.122,.073],
  tail:[[0,1.216],[.045,1.23],[.1,1.218],[.9,.922],[.97,.886],[1,.84]],
  bars:[[.89,.887,.021]],door:1.294,ends:[.76,.902],belt:.057,rise:.06,round:.065,
  stripe:.514,wheel:[15,5]},
 1300:{pillars:[-.79,-.205,1.135,1.76,.679],frontGlass:[-.672,-.092],bFrame:[.385,.102,.069],
  tail:[[0,1.599],[.035,1.623],[.09,1.615],[.68,1.219],[.89,1.077],[.965,1.009],[1,.926]],
  bars:[[.934,.93,.022],[1.234,1.195,.065]],door:1.234,ends:[.703,.951],belt:.031,rise:.087,round:.108,
  stripe:.511,wheel:[10,5]},
 1079:{pillars:[-.625,-.13,1.075,1.57,.642],frontGlass:[-.52,-.065],bFrame:[.575,.066,.059],
  tail:[[0,1.12],[.04,1.163],[.12,1.183],[.2,1.18],[.88,.983],[.97,.943],[1,.896]],
  bars:[],door:0,ends:[.772,.84],belt:.011,rise:.032,round:.045,
  stripe:.476,wheel:[4,4]},
 1083:{pillars:[-.755,-.16,1.10,1.60,.714],frontGlass:[-.636,-.098],bFrame:[.318,.078,.068],
  tail:[[0,1.291],[.045,1.301],[.12,1.284],[.92,1.036],[.98,1.009],[1,.971]],
  bars:[[.924,.901,.025]],door:1.33,ends:[.776,.898],belt:.018,rise:.035,round:.044,
  stripe:.501,wheel:[14,5]},
 960:{pillars:[-.82,-.263,1.285,1.755,.666],frontGlass:[-.726,-.167],bFrame:[.341,.102,.082],
  tail:[[0,1.411],[.055,1.437],[.18,1.433],[.275,1.416],[.92,1.23],[.975,1.205],[1,1.164]],
  bars:[[.932,.95,.021],[1.176,1.119,.047]],door:1.176,ends:[.778,.974],belt:.028,rise:.114,round:.066,
  stripe:.503,wheel:[12,5]}
}
export {shapes as winterShapes}
const {PI,abs,cos,sin,max,min,sqrt}=Math
const mix=(a,b,t)=>a+t*(b-a),unit=t=>max(0,min(t,1))
const span=(a,b,n,fn=x=>x)=>Array.from({length:n+1},(_,i)=>fn(mix(a,b,i/n)))
const sides=[-1,1]

export function winterBody(ctx){
 const {T,model,spec,body,group,mesh,loft,tube,box,cyl,rounded,std,paint,glass,gap,rubber,mould,
  alloy,bright,gpu,lens,wing}=ctx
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
 const flare=z=>unit(1-abs(abs(z)-ax)/(arch+.09))
 const side=(s,z,y,out=0)=>{
  const t=unit((y-.19)/(top(z)-.19))
  // Tuck the rear quarter into the rolled apron below the bright bumper.
  const tuck=(old?.065:.02)*unit((z-r+.32)/.32)**2*unit((tail.bar[0]-y)/.12)**2
  return [s*(w-.014-taper(z)+.012*flare(z)-.043*(1-t)**6-.034*t**10-tuck+out),y,z]
 }
 const cap=(z,u)=>[half(z)*u,top(z)+.024*(1-u*u),z]
 const q=z=>abs(abs(z)-ax),floor=z=>q(z)<=arch+1e-6?rolling+sqrt(max(0,arch*arch-q(z)**2)):
  mix(.185,tail.apron,unit((z-ax-arch-.038)/(r-ax-arch-.038))**1.25)
 const segments=gpu?30:16,stations=[f,r,A,...span(kick,C,9),...span(f,r,73)]
 for(const a of [-ax,ax])stations.push(a-arch-.001,...span(0,PI,segments,t=>a-arch*cos(t)),a+arch+.001)
 const cuts=[...new Set(stations)].sort((a,b)=>a-b)
 for(const s of sides){
  strip(cuts.map(z=>[...[0,.055,.12,.28,.55,.73,.84,.91,.97].map(t=>side(s,z,mix(floor(z),top(z),t))),cap(z,s)]))
  for(const a of [-ax,ax]){
   const lip=(t,e,o)=>side(s,a-(arch+e)*cos(t),rolling+(arch+e)*sin(t),o)
   strip(span(0,PI,segments,t=>[lip(t,0,-.035),lip(t,0,.005),lip(t,.009,.012),lip(t,.025,.006),lip(t,.036,-.003)]),glt||omega?charcoal:paint)
   strip(span(0,PI,segments,t=>[lip(t,0,-.014),lip(t,.002,-.233)]),gap)
   const inside=(min(spec.frontTrack,spec.rearTrack)-spec.tyre)*.5-.017
   strip(span(0,PI,segments,t=>[[s*inside,.2,a-arch*cos(t)],[s*inside,rolling+arch*sin(t),a-arch*cos(t)]]),gap)
   for(const k of sides)strip([[.185,rolling].map(y=>side(s,a+k*arch,y,.003)),[.185,rolling].map(y=>side(s,a+k*(arch+.026),y))],glt||omega?charcoal:paint)
  }
  const moulding=(start,end,y,h,m,out)=>strip(span(start,end,22,z=>[
   side(s,z,y-h,0),side(s,z,y-h*.68,out),side(s,z,y+h*.69,out),side(s,z,y+h,0)]),m)
  const d=ax-arch-.032
  moulding(-d,d,.239,omega||benz?.062:.038,cladding,.02)
  if(benz||sierra)moulding(-d,d,.379,sierra?.113:.137,cladding,.014)
  // Behind the rear wheel the return of the bumper carries the trim.
  moulding(-d,d,p.stripe,old?.022:.038,charcoal,.021)
  if(benz||granada||ascona||volvo)moulding(-d,d,p.stripe+.017,.004,silver,.023)
  // The crease continues above the wheel openings, independently of the trim.
  strip(span(f,r-.03,52,z=>[.049,.059,.063,.078].map((d,i)=>side(s,z,min(top(z),band(z))-d,[0,.006,.006,0][i]))))
  const mark=(z,y)=>side(s,z,y,.003)
  const start=max(A+.037,-d+.045)
  seal([mark(start,band(start)),mark(start-.038,.706),mark(start-.027,.32),mark(start+.005,.235)])
  seal([mark(b,band(b)),mark(b-.012,.673),mark(b-.023,.27),mark(b-.049,.228)])
  if(door){
   // The door return wraps the front half of the lip. A straight line
   // from the quarter light to the rocker would run through the tyre.
   const corner=arch+.054,angle=Math.acos(unit((ax-door+.045)/corner))
   seal([mark(door,band(door)),mark(door-.012,band(door)-.13),
    ...span(angle,0,9,a=>mark(ax-corner*cos(a),rolling+corner*sin(a))),mark(d-.052,.235)])
  }
  for(const z of door?[b-.134,door-.147]:[b-.135]){
   const [x,y]=mark(z,band(z)-.116)
   block(x,y,z,.023,.057,.18,gap,.011)
   block(x+s*.015,y+.008,z,.023,.023,.148,old?bright:bmw||glt?mould:paint,.009)
   if(gpu)cyl(body,x+s*.024,y-.01,z+.065,.008,.007,alloy,12).rotation.z=PI/2
  }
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
  // Hinge and door mirror. The glass is set into the back of the cowl.
  const mz=p.frontGlass[0]+.067,ym=band(mz)+.065,mw=benz&&s===1?.135:.176
  block(s*(w-.023),ym-.027,mz,.152,.064,.118,mould,.025)
  block(s*(w+.065),ym,mz,mw,.108,.111,old||glt||sierra?mould:paint,.038)
  block(s*(w+.065),ym,mz+.046,mw-.013,.091,.021,mould,.009)
  block(s*(w+.065),ym,mz+.056,mw-.027,.078,.008,wing||alloy,.003)
  if(!old)block(...side(s,-ax+arch+.105,.693,.008),.012,.032,.073,amber,.006)
 }
 box(body,0,.253,(rear+front)/2,min(spec.frontTrack,spec.rearTrack)-spec.tyre-.015,.109,spec.length-.78,gap)
 // Bonnet and deck, with raised swages and independent seams.
 for(const [start,end] of [[f,A],[C,r]]){
  const zz=span(start,end,19)
  strip(zz.map(z=>span(1,-1,36,u=>cap(z,u))))
  for(const s of sides){
   const path=(z,extra=0)=>{
    const x=mix(nose.fold[0],nose.fold[1],unit((z-f)/(A-f)))
    const lid=tail.lid?mix(.847,tail.lid/half(r),unit((z-C)/(r-C))):.847
    return cap(z,s*((start===f?x/half(z):lid)+extra))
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
 const zA=t=>mix(A,H,t)-.026*sin(PI*t),zC=t=>mix(C,K,t)+.022*sin(PI*t)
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
  return [s*(mix(half(z),rail,t)+.022*sin(t*PI)+out),y,z]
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
  panel(trailing,v=>zC(sash(v)),paint,5)
  for(const v of [0,1]){
   const t=sash(v)
   // Include the ends of the apertures in the rail, in particular where
   // the sheet curves up to the backlight.
   strip([min(v,t),max(v,t)].map(h=>{
    const a=zA(h),c=zC(h),tail=trailing(v)
    return [...span(a,tail,24),...span(tail,c,5).slice(1)].map(z=>above(s,z,h))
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
 const windshield=(d,u,t)=>{
  const [x,y,z]=above(u,d<0?zA(t):zC(t),t)
  return [x,y+(1-u*u)*mix(.024,.032,t),z+d*.061*sin(t*PI)*(1-u*u)]
 }
 for(const d of sides){
  const P=(u,t)=>windshield(d,u,t)
  const pane=strip(rows.map(t=>span(-1,1,24,u=>P(u,t))),glass)
  if(d>0&&!gpu)heatedScreen(pane,rows)
  for(const s of sides){
   pipe(rows.map(t=>P(s,t)),.011,mould)
   pipe(span(-1,1,24,u=>P(u,(s+1)/2)),.009,mould)
  }
  if(d>0&&gpu){
   const heater=std(0x51392e,.58,.13,{side:T.DoubleSide})
   const inside=(u,t)=>{
    const [x,y,z]=P(u,t)
    return [x,y-.001,z-.0014]
   }
   for(let j=1;j<12;j++)strip(span(-.93,.93,24,u=>[-.0016,.0016].map(d=>inside(u,j/12+d))),heater)
   for(const s of sides)strip(rows.map(t=>[.924,.935].map(u=>inside(s*u,t))),heater)
  }
  if(d<0)for(const offset of benz?[-.58]:[-.84,.013]){
   const sweep=benz?1.04:.769
   pipe([P(offset+sweep*.94,.005),P(offset+sweep*.65,.055),P(offset+sweep*.46,.088)],.008,mould)
   pipe(span(0,1,10,k=>P(offset+sweep*k,.107-.042*k)),.009,rubber)
  }
  else if(sierra||glt){
   const sign=sierra?1:-1
   pipe([P(0,.026),P(.18*sign,.14),P(.355*sign,.169)],.011,mould)
   pipe(span(.035,.676,13,u=>P(sign*u,.124+.122*u)),.008,rubber)
  }
 }
 const roof=(z,u)=>{
  const a=camber(z,H,K)
  return [rail*u,header+.032*(1-u*u)+a*crown*(1-.46*u*u),z]
 }
 strip([...span(H,trailing(1),24),...span(trailing(1),K,5).slice(1)].map(z=>span(-1,1,24,u=>roof(z,u))))
 for(const s of sides){
  if(old||glt)pipe(span(H,K,24,z=>roof(z,s)),.008,glt?mould:bright)
  pipe(span(H,K,20,z=>roof(z,s*.948)),.006,old?bright:mould)
 }
 const headlights=fitFront(ctx,{side,cap,half,top,f,archStart:-ax-arch-.035,cladding,charcoal,silver,steel})
 const coords=fitRear(ctx,{r,side,cap,half,top,windshield,strip,block,pipe,seal,cladding,steel,charcoal})
 body.userData.classicLights={...headlights,...coords}
 if(gpu){
  const interior=group(body),cloth=std(ascona?0x684231:benz?0x554534:0x2c3036,.94,0)
  interior.userData.cabin=true
  const pad=(x,y,z,l,h,d,m=cloth)=>rounded(interior,x,y,z,l,h,d,m,.048,2)
  pad(0,.469,0,width-.226,.204,2*(ax-arch-.035),gap)
  pad(0,belt-.079,A+.202,width-.235,.195,.438,mould)
  pad(0,.668,.849,glt?1.145:width-.302,.263,.53)
  pad(0,shoulder(C)-.08,(1.02+C)/2,width-.254,.116,C-.933,mould)
  for(const s of sides){
   const x=s*(w-.49)
   for(const z of [.237,.96]){
    pad(x,.793,z,.485,.56,.163).rotation.x=.164
    if(z>.5&&(old||glt||benz))continue
    pad(x,1.109,z+.052,.286,.169,.117)
    for(const k of sides)cyl(interior,x+k*.062,1.034,z+.043,.009,.086,bright,10)
   }
   pad(x,.598,.01,.502,.172,.471)
  }
  const column=group(interior,-.352,belt+.002,-.274)
  column.rotation.x=-.456
  const rs=body.userData.rs=group(column)
  mesh(rs,new T.TorusGeometry(.176,.015,7,37),rubber)
  box(rs,0,0,0,.347,.054,.042,mould)
  box(rs,0,-.083,0,.066,.181,.034,mould)
 }
}

// Wheel-local coordinates precede tyre scaling. Preserve the real bead seat.
// Individual spokes curve from the bolt circle into the rolled outer flange.
export function winterWheel({T,spec,model,wheel,loft,tor,rim,bright,mould,std,mesh,cyl,s,alloy,rubber}){
 const [n,lugs]=shapes[model]?.wheel??[7,5],ev=model===2026,steel=model===1079
 const radius=spec.inches*.0127*.323/spec.rolling,lip=radius+.012
 const brushed=std(steel?0x606068:ev?0x414551:0xb3b7bb,.31,.59,{side:T.DoubleSide})
 const iron=std(0x353641,.38,.57,{side:T.DoubleSide})
 rim(lip,.182,iron);rim(radius-.013,.014,mould,.092)
 rim(radius-.038,.013,alloy,.096);tor(radius-.06,.002,iron,.104)
 tor(lip,.006,bright,.109);tor(radius,.007,brushed,.108)
 const fill=steel?.37:ev?.79:n>=12?.645:.48
 for(let j=0;j<n;j++){
  const a=j*PI*2/n
  const fan=(r,k,d,shift)=>span(-1,1,5,u=>{
   const t=a+PI/n*(u*k+shift)
   return [s*(d-.012*abs(u)**4),r*sin(t),r*cos(t)]
  })
  loft(wheel,[fan(.05,.98,.126,0),fan(.082,.96,.123,0),fan(.108,fill+.053,.123,.015),
   fan(radius-.023,fill,.118,ev?.32:0),fan(radius,fill+.17,.109,ev?.406:0)],brushed)
 }
 rim(.077,.022,brushed,.119);rim(.037,.01,iron,.133);tor(.037,.0025,bright,.14)
 for(let i=0;i<lugs;i++){
  const t=i*2*PI/lugs
  for(const [d,r,m] of [[.131,.013,iron],[.136,.008,bright]])cyl(wheel,s*d,.056*sin(t),.056*cos(t),r,.008,m,6).rotation.z=PI/2
 }
 cyl(wheel,s*.117,radius-.015,0,.004,.026,rubber,8).rotation.z=PI/2
}
