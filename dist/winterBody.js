// Sections at the edge of the glass (A foot, A header, C header, C foot),
// half width at the roof rail, rear quarter opening, hood and boot heights.
// All coordinates in metres, +z aft. These are fitted outlines, not OEM CAD.
const shapes={
 1036:{pillars:[-.872,-.305,.803,1.545,.640],quarter:1.078,door:1.061,kink:.148,ends:[.736,.921],belt:.056,round:.078,
  front:[.62,.151,.289],rear:[.716,.191,.405],stripe:.489,marks:['','325i'],wheel:[10,5]},
 1089:{pillars:[-.897,-.229,.903,1.973,.66],quarter:1.55,door:1.017,ends:[.712,.904],belt:.049,round:.105,
  front:[.588,.168,.325],rear:[.682,.179,.356],stripe:.464,marks:['SIERRA','2.0i'],wheel:[8,4]},
 360:{pillars:[-.785,-.255,1.055,1.723,.634],quarter:1.307,door:0,ends:[.754,.873],belt:.047,round:.043,
  front:[.620,.18,.329],rear:[.643,.163,.307],stripe:.492,marks:['VOLVO','360 GLT'],wheel:[6,4]},
 1201:{pillars:[-.846,-.265,.778,1.495,.655],quarter:1.172,door:1.129,ends:[.760,.902],belt:.052,round:.065,
  front:[.605,.181,.327],rear:[.649,.167,.349],stripe:.514,marks:['190 E','2.0'],wheel:[15,5]},
 1300:{pillars:[-.971,-.303,.898,1.674,.679],quarter:1.271,door:1.185,ends:[.703,.914],belt:.053,round:.108,
  front:[.57,.169,.335],rear:[.746,.215,.457],stripe:.511,marks:['OPEL','OMEGA 3000'],wheel:[10,5]},
 1079:{pillars:[-.776,-.289,.821,1.342,.642],quarter:1.058,door:0,ends:[.772,.84],belt:.022,round:.045,
  front:[.624,.158,.412],rear:[.656,.14,.389],stripe:.476,marks:['OPEL','ASCONA 2.0 E'],wheel:[4,4]},
 1083:{pillars:[-.815,-.246,1.015,1.595,.714],quarter:1.339,door:1.246,ends:[.776,.898],belt:.017,round:.044,
  front:[.621,.172,.388],rear:[.671,.168,.364],stripe:.501,marks:['GRANADA','2.8i GHIA'],wheel:[14,5]},
 960:{pillars:[-.88,-.321,.993,1.621,.666],quarter:1.225,door:1.16,ends:[.778,.914],belt:.014,round:.066,
  front:[.643,.143,.324],rear:[.712,.206,.376],stripe:.503,marks:['VOLVO','960   3.0'],wheel:[12,5]}
}
export {shapes as winterShapes}
const {PI,abs,cos,sin,max,min,sqrt}=Math
const mix=(a,b,t)=>a+t*(b-a),unit=t=>max(0,min(t,1))
const span=(a,b,n,fn=x=>x)=>Array.from({length:n+1},(_,i)=>fn(mix(a,b,i/n)))
const sides=[-1,1]

export function winterBody(ctx){
 const {T,model,spec,body,group,mesh,loft,tube,box,cyl,rounded,std,paint,glass,gap,rubber,mould,
  alloy,bright,gpu,red,brakeChamber,backChamber,unlitRed,lens,wing,indicators,headlamp,driving,plate,emblem}=ctx
 const p=shapes[model],bmw=model===1036,benz=model===1201,sierra=model===1089,glt=model===360,
  omega=model===1300,ascona=model===1079,granada=model===1083,volvo=model===960,old=ascona||granada
 const {width,height,arch,rolling,opening:[belt,header],bPost:b,base}=spec
 const [A,H,K,C,rail]=p.pillars,w=width/2,ax=base/2,front=-spec.nose,rear=front+spec.length
 const door=p.door,v=old?.137:glt?.126:.098,f=front+v,r=rear-v
 const steel=std(0x666972,.32,.52,{side:T.DoubleSide}),charcoal=std(0x171921,.44,.12,{side:T.DoubleSide})
 const silver=std(0xced4da,.25,.61,{side:T.DoubleSide}),amber=lens(0xec6e09,.115)
 const cladding=sierra?charcoal:benz?std(0x77736a,.43,.36,{side:T.DoubleSide}):old||glt?charcoal:paint
 const strip=(rows,m=paint)=>loft(body,rows,m)
 const block=(x,y,z,l,h,d,m=paint,bevel=.008)=>rounded(body,x,y,z,l,h,d,m,bevel,2)
 const pipe=(pts,size,m=gap,loop=false)=>tube(body,pts,size,m,loop)
 const seal=(pts,m=gap)=>pipe(pts,.003,m)
 const band=z=>belt+p.belt*unit((z-A)/(C-A))
 const top=z=>z<A?mix(belt,p.ends[0],unit((A-z)/(A-f))**1.55):
  z>C?mix(band(C),p.ends[1],unit((z-C)/(r-C))**1.3):band(z)
 const taper=z=>p.round*(unit((f+.56-z)/.56)**2+.77*unit((z-r+.49)/.49)**2)
 const half=z=>w-.046-taper(z)*.81
 const flare=z=>unit(1-abs(abs(z)-ax)/(arch+.09))
 const side=(s,z,y,out=0)=>{
  const t=unit((y-.19)/(top(z)-.19))
  return [s*(w-.014-taper(z)+.012*flare(z)-.043*(1-t)**6-.034*t**10+out),y,z]
 }
 const cap=(z,u)=>[half(z)*u,top(z)+.024*(1-u*u),z]
 const q=z=>abs(abs(z)-ax),floor=z=>q(z)<=arch+1e-6?rolling+sqrt(max(0,arch*arch-q(z)**2)):.185
 const segments=gpu?30:16,stations=[f,r,A,C,...span(f,r,73)]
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
  for(const [a,z] of [[f+.03,-ax-arch-.035],[-d,d],[ax+arch+.035,r-.03]]){
   moulding(a,z,p.stripe,old?.022:.038,charcoal,.021)
   if(benz||granada||ascona||volvo)moulding(a,z,p.stripe+.017,.004,silver,.023)
  }
  // The crease continues above the wheel openings, independently of the trim.
  strip(span(f+.03,r-.03,52,z=>[.049,.059,.063,.078].map((d,i)=>side(s,z,top(z)-d,[0,.006,.006,0][i]))))
  const mark=(z,y)=>side(s,z,y,.003)
  const start=A+.037
  seal([mark(start,band(start)),mark(start-.038,.706),mark(start-.027,.32),mark(start+.005,.235)])
  seal([mark(b,band(b)),mark(b-.012,.673),mark(b-.023,.27),mark(b-.049,.228)])
  if(door)seal([mark(door,band(door)),mark(door-.014,.757),mark(door-.044,.686),mark(d+.02,.498),mark(d-.077,.27),mark(d-.123,.22)])
  for(const z of door?[b-.134,door-.147]:[b-.135]){
   const [x,y]=mark(z,band(z)-.116)
   block(x,y,z,.023,.057,.18,gap,.011)
   block(x+s*.015,y+.008,z,.023,.023,.148,old?bright:bmw||glt?mould:paint,.009)
   if(gpu)cyl(body,x+s*.024,y-.01,z+.065,.008,.007,alloy,12).rotation.z=PI/2
  }
  if(s===(ascona||sierra||glt?-1:1)){
   const z=(ax+arch+r)*.5,y=.68
   if(bmw||benz||granada||volvo)pipe([[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>mark(z+.084*u,y+.063*v)),.0026,gap,true)
   else pipe(span(0,2*PI,24,t=>mark(z+.082*cos(t),y+.074*sin(t))),.0026)
  }
  // Hinge and door mirror. The glass is set into the back of the cowl.
  const mz=A+.185,ym=band(mz)+.065,mw=benz&&s===1?.135:.176
  block(s*(w-.023),ym-.027,mz,.152,.064,.118,mould,.025)
  block(s*(w+.065),ym,mz,mw,.108,.111,old||glt||sierra?mould:paint,.038)
  block(s*(w+.065),ym,mz+.046,mw-.013,.091,.021,mould,.009)
  block(s*(w+.065),ym,mz+.056,mw-.027,.078,.008,wing||alloy,.003)
  if(!old)block(...side(s,-ax+arch+.105,.693,.008),.012,.032,.073,amber,.006)
 }
 box(body,0,.226,0,min(spec.frontTrack,spec.rearTrack)-spec.tyre-.015,.117,spec.length-.46,gap)
 // Bonnet and deck, with raised swages and independent seams.
 for(const [start,end] of [[f,A],[C,r]]){
  const zz=span(start,end,19)
  strip(zz.map(z=>span(-1,1,20,u=>cap(z,u))))
  for(const s of sides){
   const path=(z,extra=0)=>{const t=unit((A-z)/(A-f)),u=s*((start===f?.863-(bmw?.45:benz?.317:.134)*t:.847)+extra);return cap(z,u)}
   seal(zz.map(z=>path(z)))
   if(start===f)strip(zz.map(z=>[-.073,-.031,-.009].map((e,i)=>{const [x,y]=path(z,e);return [x,y+(i===1?.009:.001),z]})))
  }
 }
 // Continuous side of the greenhouse. Shared edges define both glass and
 // pillars, including the lower reverse turn on the BMW's C-pillar.
 const zA=t=>mix(A,H,t)-.026*sin(PI*t),zC=t=>mix(C,K,t)+.022*sin(PI*t)
 const above=(s,z,t)=>[s*(mix(half(z),rail,t)+.022*sin(t*PI)),mix(band(z),header,t),z]
 const rows=span(0,1,20),leading=t=>zA(t)+(old?.068:.079)+.057*unit((t-.82)/.18)**2
 const trailing=t=>mix(p.quarter,K-(glt?.115:.029),t)+.051*sin(t*PI)+(p.kink||0)*unit(t/.194)*(1-t)**2
  -(glt?.097:.042)*unit((t-.86)/.14)**2+(glt?.126:ascona?.078:sierra?.059:0)*unit(t/.15)*(1-t)
 const B=t=>b-.031*t
 for(const s of sides){
  const panel=(left,right,m)=>strip(rows.map(t=>span(left(t),right(t),6,z=>above(s,z,t))),m)
  panel(zA,leading,paint)
  panel(leading,t=>B(t)-.042,glass)
  panel(t=>B(t)-.042,t=>B(t)+.042,old||sierra||volvo?paint:charcoal)
  panel(t=>B(t)+.042,trailing,glass)
  panel(trailing,zC,paint)
  const edge=(at,m,d)=>pipe(rows.map(t=>above(s,at(t),t)),d,m)
  const frame=old||benz||volvo?bright:mould
  for(const at of [leading,trailing,t=>B(t)-.04,t=>B(t)+.04]){
   edge(at,gap,.014)
   if(old||benz)edge(at,frame,.007)
  }
  for(const t of [0,1]){
   const line=span(leading(t),trailing(t),16,z=>above(s,z,t))
   pipe(line,.015,gap);pipe(line.map(([x,y,z])=>[x+.01*s,y+.005,z]),.007,frame)
  }
  if(door&&!bmw){
   const div=t=>mix(sierra?door:p.quarter-.26,min(K-.173,door-.113),t)
   edge(div,mould,sierra?.047:.014)
   if(sierra)edge(div,paint,.037)
   if(granada||benz)edge(div,bright,.006)
  }
  if(old||glt)pipe(span(H,K,20,z=>above(s,z,1)),.012,bright)
  if(ascona||glt||granada){
   // Extractor vents let into the rear pillars.
   for(let j=0;j<(glt?3:5);j++){
    const t=(glt?.44:.142)+j*.027
    pipe(span(.28,.69,4,q=>above(s,mix(trailing(t),zC(t),q),t)),.0045,mould)
   }
  }
 }
 const windshield=(d,u,t)=>{
  const [x,y,z]=above(u,d<0?zA(t):zC(t),t)
  return [x,y+(1-u*u)*mix(.024,.032,t),z+d*.061*sin(t*PI)*(1-u*u)]
 }
 for(const d of sides){
  const P=(u,t)=>windshield(d,u,t)
  strip(rows.map(t=>span(-1,1,24,u=>P(u,t))),glass)
  for(const s of sides){
   pipe(rows.map(t=>P(s,t)),.016,mould)
   pipe(span(-1,1,20,u=>P(u,(s+1)/2)),.013,mould)
  }
  if(d>0&&gpu)for(let j=1;j<12;j++)pipe(span(-.93,.93,14,u=>P(u,j/12)),.00085,steel)
  if(d<0)for(const offset of benz?[-.58]:[-.84,.013]){
   const sweep=benz?1.04:.769
   pipe([P(offset+sweep*.94,.005),P(offset+sweep*.65,.055),P(offset+sweep*.46,.088)],.008,mould)
   pipe(span(0,1,10,k=>P(offset+sweep*k,.107-.042*k)),.009,rubber)
  }
  else if(sierra||glt)pipe([P(.08,.016),P(-.14,.159),P(-.59,.205)],.01,mould)
 }
 const roof=(z,u)=>{
  const a=sin(PI*(z-H)/(K-H)),crown=height-header-.032
  return [rail*u,header+.032*(1-u*u)+a*crown*(1-.46*u*u),z]
 }
 strip(span(H,K,24,z=>span(-1,1,28,u=>roof(z,u))))
 for(const s of sides){
  strip(span(H,K,20,z=>[above(s,z,1),roof(z,s)]))
  pipe(span(H,K,20,z=>roof(z,s*.948)),.006,old?bright:mould)
 }
 // End panels roll around the corners onto the wings. The lens cells share
 // the same plan curve, so the outer indicators turn with the sheet metal.
 const plan=(z,x)=>z+(z===f?1:-1)*(old?.021:glt?.029:volvo?.038:.041)*unit((abs(x)-.49)/.31)**2
 const face=(z,x,y,o=0)=>[x,y,plan(z,x)+(z===f?-o:o)]
 for(const z of [f,r]){
  const sign=z===f?-1:1,edge=sign<0?front:rear
  const dome=span(-1,1,48,u=>{
   const [x,y]=cap(z,u)
   return [[x,.192,z-sign*.04],face(z,x,.339),face(z,x,.517),face(z,x,y-.046),face(z,x,y-.016,.002),[x,y,z]]
  })
  strip(dome)
  for(const s of sides)strip(span(0,1,12,u=>{
   const y=mix(.191,top(z),u),[x]=side(s,z,y)
   return [[x,y,z],[mix(x,s*half(z),.42),y,z+sign*.008],face(z,s*half(z),y)]
  }))
  const y=sign<0?.419:ascona?.472:glt?.434:.449,depth=v+.065,h=old?.105:glt?.136:benz?.201:volvo||sierra?.214:.185
  block(0,y,edge-sign*depth/2,width-.071,h,depth,cladding,old?.026:.052)
  if(!volvo)block(0,y+.016,edge-sign*.016,width-.108,old?.067:bmw?.048:.071,.033,mould,.016)
  if(old||benz||volvo)block(0,y+.052,edge-sign*.005,width-.146,.011,.012,bright,.005)
  block(0,y-h*.51-.044,z,width-.20,.124,.112,old?paint:cladding,.032)
  for(const s of sides){
   const l=(sign<0?spec.nose:spec.length-spec.nose)-ax-arch-.033
   strip(span(edge-sign*.063,edge-sign*l,15,q=>{
    const a=unit(abs(q-edge)/.13),u=w-.024-.07*(1-a)**2
    return [[s*(u-.075),y-h*.5,q],[s*u,y-h*.42,q],[s*(u+.004),y+h*.38,q],[s*(u-.08),y+h*.49,q]]
   }),cladding)
   if(!volvo)pipe(span(edge-sign*.023,edge-sign*l,12,k=>[s*(w-.018-.063*(1-unit(abs(k-edge)/.13))**2),y+.02,k]),.019,mould)
  }
 }
 const [fy,fh,gi]=p.front,[ty,th,ti]=p.rear
 const cell=(z,s,a,b,y,h,material,o=.023,bevel=.007)=>{
  // Orient each strip towards the observer, even on the left-hand side.
  const left=(z===f?-1:1)*s>0?a:b,right=left===a?b:a
  strip(span(left,right,9,x=>{
   const k=unit(min(abs(x-a),abs(x-b))/bevel),l=y-h*.5+bevel*(1-k),u=y+h*.5-bevel*(1-k)
   return [[l,o-.01],[l+.005,o],[u-.005,o],[u,o-.01]].map(([yy,d])=>face(z,s*x,yy,d))
  }).map(row=>row.reverse()),material)
 }
 const disk=(x,y,z,r,m,d=.009)=>{const a=cyl(body,x,y,z,r,d,m,32);a.rotation.x=PI/2;return a}
 const ring=(x,y,z,size,gauge,material)=>mesh(body,new T.TorusGeometry(size,gauge,6,32),material,x,y,z)
 const oval=(y,z,s)=>{
  const blue=std(0x12365f,.23,.4)
  disk(0,y,z,.072,bright).scale.z=.388
  disk(0,y,z+s*.006,.065,blue).scale.z=.378
  emblem('Ford',0,y,z+s*.012,.083,.032,s<0)
 }
 const roundel=(y,z,s)=>{
  disk(0,y,z,.041,bright);disk(0,y,z+s*.005,.037,gap)
  if(benz){
   ring(0,y,z+s*.012,.036,.0035,bright)
   for(let j=0;j<3;j++){
    const t=j*2*PI/3
    pipe([[0,y,z+s*.012],[sin(t)*.035,y+cos(t)*.035,z+s*.012]],.0025,bright)
   }
  }else if(bmw){
   const blue=std(0x3066a1,.26,.36,{side:T.DoubleSide})
   for(let j=0;j<4;j++)mesh(body,new T.CircleGeometry(.027,10,j*PI/2,PI/2),j%2?blue:silver,0,y,z+s*.011)
  }else{
   ring(0,y,z+s*.009,.034,.004,bright)
   pipe([[-.055,y+.01,z+s*.016],[.01,y+.01,z+s*.016],[-.01,y-.009,z+s*.016],[.055,y-.009,z+s*.016]],.005,bright)
  }
 }
 // Headlamps, two-piece reflector dishes, separate corner lenses and fogs.
 const outer=w-(old?.049:.031),split=outer-(ascona?.093:granada?.077:bmw?.122:.103)
 for(const s of sides){
  const light=indicators[s>0?1:0]
  cell(f,s,gi-.014,outer,fy,fh+.024,gap,.012)
  cell(f,s,split+.004,outer-.007,fy,fh-.009,light,.027)
  if(bmw){
   // E36 has a continuous rectangular glazing over both parabolic lamps.
   for(const t of [-1,1])cell(f,s,gi,split,fy+t*.066,.013,steel,.046)
   for(const [x,m] of [[gi+.096,driving],[gi+.284,headlamp]]){
    disk(s*x,fy,f-.02,.074,steel)
    ring(s*x,fy,f-.029,.065,.007,bright)
    disk(s*x,fy,f-.033,.058,m)
    ring(s*x,fy,f-.041,.044,.0025,silver)
   }

  }else{
   const div=mix(gi,split,benz?.39:.34)
   cell(f,s,gi,div,fy,fh-.009,driving,.026)
   cell(f,s,div+.005,split,fy,fh-.009,headlamp,.027)
   if(gpu)for(const x of span(gi+.016,split-.014,17))if(min(abs(x-gi-.091),abs(x-(gi+split)/2-.086))>.004)pipe([face(f,s*x,fy-fh*.4,.028),face(f,s*x,fy+fh*.4,.028)],.0016,silver)
  }
  if(!old){
   const x=bmw?.58:.547
   block(s*x,.302,f-.059,.204,.079,.034,mould,.013)
   block(s*x,.302,f-.079,.173,.057,.012,sierra||glt?amber:silver,.006)
  }
 }
 // Grille openings are dimensioned from the inboard edges of the lights.
 const grill=(x,y,gw,gh,vertical,border,count)=>{
  block(x,y,f-.017,gw,gh,.03,border,.014)
  block(x,y,f-.032,gw-.023,gh-.021,.014,gap,.006)
  for(let i=1;i<=count;i++){
   const t=i/(count+1)-.5
   box(body,x+(vertical?(gw-.025)*t:0),y+(vertical?0:(gh-.021)*t),f-.043,
    vertical?.007:gw-.027,vertical?gh-.022:.007,.009,benz||volvo?bright:steel)
  }
 }
 if(bmw){
  for(const s of sides)grill(s*.128,fy+.006,.232,.132,true,bright,10)
  roundel(fy+.094,f-.017,-1)
 }else if(sierra){
  block(0,fy,f-.015,gi*1.95,fh,.047,paint,.02)
  for(const s of sides)block(s*.177,fy-.037,f-.04,.184,.026,.012,mould,.006)
  oval(fy+.017,f-.044,-1)
 }else if(benz){
  grill(0,fy+.029,.614,.277,false,bright,6)
  box(body,0,fy+.029,f-.05,.01,.253,.012,bright)
  cyl(body,0,fy+.185,f+.04,.006,.051,bright)
  ring(0,fy+.232,f+.04,.034,.003,bright)
  for(const t of [0,2*PI/3,-2*PI/3])pipe([[0,fy+.232,f+.04],[sin(t)*.034,fy+.232+cos(t)*.034,f+.04]],.003,bright)
 }else if(volvo||glt){
  grill(0,fy,2*gi-.045,volvo?.212:.185,true,volvo?bright:mould,volvo?23:18)
  pipe([[-gi+.045,fy+.081,f-.052],[gi-.045,fy-.081,f-.052]],.011,bright)
  block(0,fy,f-.064,.092,.065,.015,std(0x132b4f,.34,.21),.005)
  emblem('VOLVO',0,fy,f-.073,.081,.022,true)
 }else{
  grill(0,fy,gi*2-.017,fh+.017,false,granada?bright:omega?paint:mould,omega?3:6)
  if(granada)oval(fy,f-.052,-1)
  else roundel(fy,f-.053,-1)
 }
 block(0,.297,f-.056,old?.579:.745,.087,.027,gap,.01)
 for(const k of [-1,0,1])box(body,0,.297+k*.021,f-.071,old?.559:.719,.006,.007,steel)
 plate(0,.417,front-.005,0,true)
 // Rear clusters: block layout by lens colour and circuit. On the 190 each
 // chamber runs behind several of the familiar dirt-shedding horizontal ribs.
 const outside=w-.034,layout=ascona||glt||granada||benz
 const coords={}
 const lensCell=(s,material,x0,x1,y0,y1,key)=>{
  const a=mix(ti,outside,x0),b=mix(ti,outside,x1),y=ty+(y0+y1-1)*th/2
  cell(r,s,a+.003,b-.003,y,th*(y1-y0)-.005,material,.032)
  if(key)coords[key]=face(r,(a+b)/2,y,.034)
 }
 if(omega||sierra||glt)block(0,ty,r+.009,ti*2,th,.029,omega?unlitRed:mould,.008)
 if(glt||sierra){
  block(0,ty+.141,r+.009,width-.25,.083,.041,mould,.014)
  block(0,ty+.133,r+.036,.247,.036,.025,rubber,.01)
 }
 if(bmw||ascona||volvo)block(0,ty+.089,r+.026,.468,.027,.052,paint,.011)
 for(const s of sides){
  cell(r,s,ti-.012,outside+.006,ty,th+.019,gap,.015)
  const turn=indicators[s>0?1:0]
  if(volvo){
   lensCell(s,red,0,1,0,.327,'rear')
   lensCell(s,backChamber,0,.492,.327,.635,'reverse')
   lensCell(s,turn,.492,1,.327,.635)
   lensCell(s,brakeChamber,0,1,.635,1,'brake')
  }else if(omega){
   lensCell(s,brakeChamber,0,1,.632,1,'brake')
   lensCell(s,backChamber,0,.451,.365,.632,'reverse')
   lensCell(s,turn,.451,1,.365,.632)
   lensCell(s,red,0,1,0,.365,'rear')
  }else if(layout){
   lensCell(s,backChamber,0,.214,0,1,'reverse')
   lensCell(s,red,.214,.486,0,1,'rear')
   lensCell(s,brakeChamber,.486,.765,0,1,'brake')
   lensCell(s,turn,.765,1,0,1)
  }else{
   const a=volvo?.35:benz?.32:.42,u=bmw?.6:volvo?.69:.51
   lensCell(s,backChamber,0,a,u,1,'reverse')
   lensCell(s,turn,a,1,u,1)
   lensCell(s,red,0,bmw?.51:.545,0,u,'rear')
   lensCell(s,brakeChamber,bmw?.51:.545,1,0,u,'brake')
  }
  if(gpu)for(const j of span(-.426,.426,benz?5:granada?9:11)){
   // A narrow rib must not cross the optical axis of a lit compartment.
   if(Object.values(coords).some(a=>abs(a[1]-ty-j*th)<.004))continue
   pipe(span(ti+.009,outside-.006,14,x=>face(r,s*x,ty+j*th,.034)),benz?.0048:.0014,benz?mould:steel)
  }
  seal([[s*(ti-.031),ty-th*.5,r+.001],[s*(ti-.031),ty+th*.5,r+.001],cap(r,s*.844)])
  if(p.marks[+(s>0)])emblem(p.marks[+(s>0)],s*(ti+.087),glt||sierra?ty+.144:min(p.ends[1]-.022,ty+th/2+.047),r+(glt||sierra?.035:.012),bmw?.139:omega?.232:.201,.037)
  // Quarter returns bring the coloured lens around the sharp wing joint.
  for(const [z,h,y,out,m] of [[r,th,ty,outside,layout?turn:red],[f,fh,fy,outer,turn]]){
   const k=z===f?1:-1
   const wrap=(a,b,mat)=>{
    const edge=t=>[face(z,s*(out-.008),y+h*t,.035),[s*(out+.012),y+h*t,z-k*.008],side(s,z+k*.038,y+h*t,.013),side(s,z+k*(old?.072:.124),y+h*t,.004)]
    const pts=[edge(a),edge(b)]
    strip(s*k>0?pts.reverse():pts,mat)
   }
   if(z===r&&!layout){
    const u=volvo||omega?.136:bmw?.1:.01
    wrap(-.469,volvo||omega?-.142:u,red)
    wrap(volvo||omega?-.142:u,volvo||omega?u:.47,turn)
    if(volvo||omega)wrap(u,.47,brakeChamber)
   }else wrap(-.46,.46,m)
  }
 }
 const py=omega?.434:ty-.019,pz=omega?rear+.002:r+.037
 block(0,py,pz-.021,.56,.153,.036,ascona||glt||sierra||granada?mould:paint,.016)
 plate(0,py,pz)
 for(const s of sides)box(body,s*.14,py+.072,pz+.006,.047,.009,.016,bright)
 if(bmw||benz||omega)roundel(omega?ty:py+.134,r+.052,1)
 if(sierra||granada)oval(sierra?ty+.144:py+.122,r+.052,1)
 if(glt||omega){
  const z=r-(omega?.055:.051),y=p.ends[1]+(omega?.093:.051),m=omega?paint:mould
  for(const s of sides)block(s*.526,y-.048,z,.062,.102,.128,m,.019)
  strip(span(-.734,.734,27,x=>[[-.109,-.023],[-.099,.009],[.051,.029],[.064,.006],[-.109,-.023]]
   .map(([a,d])=>[x,y+d-.033*(x/.734)**4,z+a-.054*(x/.734)**2])),omega?paint:charcoal)
 }
 if(!old&&!glt){
  const [x,y,z]=windshield(1,0,.055)
  block(x,y,z-.027,.243,.051,.076,mould,.019)
  const stop=block(x,y,z+.013,.198,.023,.01,brakeChamber,.004)
  stop.userData.noBatch=true;body.userData.stop=stop
 }
 const exhaust=volvo?.563:-.533
 for(let i=0;i<(omega||bmw?2:1);i++){
  disk(exhaust+i*.069,.206,rear-.094,.034,steel,.179)
  disk(exhaust+i*.069,.206,rear-.005,.028,gap,.004)
 }
 body.userData.outlet=new T.Vector3(exhaust,.206,rear)
 body.userData.classicLights={front:face(f,(gi+split)/2+.086,fy,.043),high:face(f,gi+.091,fy,.044),...coords}
 if(gpu){
  const interior=group(body),cloth=std(ascona?0x684231:benz?0x554534:0x2c3036,.94,0)
  interior.userData.cabin=true
  const pad=(x,y,z,l,h,d,m=cloth)=>rounded(interior,x,y,z,l,h,d,m,.048,2)
  pad(0,.469,0,width-.226,.204,2*(ax-arch-.035),gap)
  pad(0,belt-.079,A+.202,width-.235,.195,.438,mould)
  pad(0,.668,.849,glt?1.145:width-.302,.263,.53)
  pad(0,band(C)-.08,(1.02+C)/2,width-.254,.116,C-.933,mould)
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
