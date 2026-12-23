// PV544, B18. All dimensions in metres. The arch centres are the axle datums.
// Bonnet, passenger cell, projecting wings and boot are separate pressings.
export function pv544(ctx){
 const {T,body,mesh,loft,tube,box,cyl,rounded,std,paint,glass,sidePane,gap,rubber,mould,alloy,bright,gpu,red,brakeChamber,backChamber,unlitRed,indicators,headlamp,plate,emblem}=ctx
 const {sin,cos,PI,abs,sqrt,max,min}=Math
 const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
 const join=(a,b,t)=>a+(b-a)*t
 const lerp=(a,b,t)=>a.map((v,i)=>join(v,b[i],t))
 const clamp=t=>min(1,max(0,t))
 const sample=(rows,u)=>{
  let i=1
  while(i<rows.length-1&&u>rows[i][0])i++
  const a=rows[i-1],b=rows[i]
  return lerp(a,b,clamp((u-a[0])/(b[0]-a[0])))
 }
 const draw=(rows,mat=paint,flip=false)=>loft(body,flip?rows.reverse():rows,mat)
 // Small beads and seals already have densely sampled centre lines.
 // Keep their longitudinal curvature and simplify the circular section.
 const line=(pts,r,m=bright,loop=false)=>{
  if(r>.014||pts.length<4)return tube(body,pts,r,m,loop)
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),loop,'catmullrom',.16)
  const radial=gpu&&r>.006?5:4,n=pts.length
  const steps=n>20?Math.ceil(n*1.5):n*2
  return mesh(body,new T.TubeGeometry(path,steps,r,radial,loop),m)
 }
 const block=(x,y,z,w,h,d,m,r=.012)=>rounded(body,x,y,z,w,h,d,m,r)
 function oval(x,y,z,a,b,c,m,tilt=0){
  const fine=gpu&&max(a,b,c)>.07
  const o=mesh(body,new T.SphereGeometry(1,fine?20:12,fine?12:7),m,x,y,z)
  o.scale.set(a,b,c);o.rotation.x=tilt;return o
 }
 const face=(x,y,z,r,d,m,tilt=0)=>{
  const o=cyl(body,x,y,z,r,d,m,gpu?32:16)
  o.rotation.x=PI/2+tilt;return o
 }
 const sides=[-1,1]
 const black=std(0x121418,.69,.14,{side:T.DoubleSide})
 const nickel=std(0xc8cbcc,.22,.85,{side:T.DoubleSide,envMapIntensity:1.55})
 const ivory=std(0xc1ac8d,.51,.08),vinyl=std(0x47211b,.54,.06)
 const glassSide=gpu?sidePane:glass
 const vertical=[0,.03,.095,.18,.3,.44,.58,.72,.84,.93,.98,1]
 // Each deck section is z, centre height, width to shoulder, roll-off.
 const nose=[
  [-1.982,.52,.313,.048],[-1.972,.693,.36,.069],[-1.944,.816,.391,.091],
  [-1.89,.878,.414,.106],[-1.76,.928,.429,.113],[-1.54,.972,.446,.113],
  [-1.21,1.016,.482,.105],[-.96,1.042,.542,.079],[-.82,1.057,.608,.047],[-.728,1.062,.656,.036]]
 const tail=[
  [1.681,1.062,.618,.074],[1.789,1.019,.6,.078],[1.91,.956,.574,.088],
  [2.023,.88,.548,.094],[2.114,.793,.528,.095],[2.178,.706,.508,.1],
  [2.22,.604,.493,.115],[2.247,.486,.466,.124],[2.25,.4,.449,.106],[2.224,.311,.416,.047]]
 const deck=(row,u,offset=0)=>{
  const [z,y,w,b]=row
  return [u*w,y-b*(.46*u*u+.54*u**6)+offset,z]
 }
 for(const rows of [nose,tail])draw(rows.map(r=>seq(24,t=>deck(r,t*2-1))),paint,true)
 const widths=[[-1.982,.313],[-1.944,.39],[-1.54,.445],[-1.21,.48],[-.935,.546],[-.8,.633],[-.728,.656],[-.58,.694],[-.29,.71],[.19,.714],[.49,.708],[.78,.687],[1.12,.657],[1.45,.638],[1.681,.618],[1.91,.574],[2.114,.528],[2.25,.449]]
 const section=(z)=>z<-.728?sample(nose,z):z>1.681?sample(tail.slice(0,-1),z):[z,1.062,sample(widths,z)[1],join(.036,.074,clamp((z-.53)/1.151))]
 const opening=z=>{
  const d=abs(abs(z)-1.3)
  return d<.358?.338+sqrt(.358**2-d*d):.244
 }
 const waist=(z,t,s)=>{
  const [,y,w,b]=section(z),h=join(y-b,opening(z),t)
  return [s*(w+.025*sin(PI*t)-.026*t**7),h,z]
 }
 const zs=[...new Set([...widths,...nose,...tail.slice(0,-1)].map(p=>p[0]).concat([-.943,-.942,.942,.943,-1.658,1.658,-1.659,1.659]))].sort((a,b)=>a-b)
 block(0,.248,.041,1.015,.113,3.87,black,.038)
 block(0,.295,2.139,.998,.112,.165,paint,.039)
 block(0,.304,-1.874,1.115,.098,.14,paint,.031)
 block(0,.335,0,1.307,.188,1.807,paint,.067)
 for(const s of sides)draw(zs.map(z=>vertical.map(t=>waist(z,t,s))),paint,s>0)
 for(const [row,front] of [[nose[0],true],[tail[tail.length-2],false]]){
  draw([seq(24,t=>deck(row,t*2-1)),seq(24,t=>[(t*2-1)*row[2],.239,row[0]])],paint,!front)
 }
 // Passenger cell. The same horizontal sections generate the pillars,
 // the curved single windscreen, both side openings and the backlight.
 // y, leading and trailing centre points, half beam, shoulder radii.
 const cell=[
  [1.004,-.728,1.681,.682,0,0],[1.032,-.728,1.674,.682,.064,.148],
  [1.062,-.718,1.655,.678,.076,.176],[1.118,-.682,1.592,.67,.092,.183],
  [1.211,-.629,1.435,.656,.116,.197],[1.295,-.578,1.289,.639,.14,.208],
  [1.371,-.527,1.145,.618,.157,.211],[1.42,-.49,1.032,.597,.166,.208],
  [1.458,-.447,.921,.567,.17,.201],[1.488,-.381,.802,.524,.179,.19],
  [1.515,-.27,.68,.452,.171,.172],[1.535,-.13,.53,.352,.153,.143],
  [1.548,.012,.389,.218,.088,.091],[1.552,.116,.31,.093,.069,.061],
  [1.553,.21,.211,.001,.0001,.0001]]
 const chord=(y,z)=>{
  const [,f,b,w,l,r]=sample(cell,y),t=clamp((z-f-l)/(b-r-f-l))
  // Fade the roof crown into the actual door shoulder. Anchor both
  // ends to the same width as the adjoining bonnet and boot sections.
  return join(section(z)[2],w+.016*4*t*(1-t),clamp((y-1.004)/.271))
 }
 const pane=(y,u,rear,d=0)=>{
  if(y===1.004)return deck(rear?tail[0]:nose[nose.length-1],u)
  const [,f,b,,l,r]=sample(cell,y)
  const a=abs(u),q=.23*a*a+.77*a**6
  const spring=.058*(1-q)*(1-clamp((y-1.004)/.072))
  return [u*chord(y,rear?b-r:f+l),y+spring,rear?b-r*q+d:f+l*q-d]
 }
 const side=(y,z,s,d=0)=>{
  if(y===1.004)return waist(z,0,s)
  return [s*(chord(y,z)+d),y,z]
 }
 const beltZ=zs.filter(z=>z>=-.728&&z<=1.681)
 const fillSide=(y,s)=>{
  const [,f,b,,l,r]=sample(cell,y)
  return beltZ.map(z=>side(y,join(f+l,b-r,(z+.728)/2.409),s))
 }
 // Common knots keep the rounded corners watertight, even at the
 // trailing end of the C-pillar where the boot starts to turn down.
 const ranges=[[1.054,1.401],[1.076,1.405],[1.14,1.391]]
 const heights=[...new Set([...cell.map(r=>r[0]),...ranges.flatMap(([l,h])=>vertical.map(t=>join(l,h,t)))])].sort((a,b)=>a-b)
 const slices=(lo,hi)=>heights.filter(y=>y>=lo&&y<=hi).map(y=>(y-lo)/(hi-lo))
 const surround=(fn,m=.011)=>{
  const edge=[...seq(16,t=>fn(0,t)),...seq(12,t=>fn(t,1)).slice(1),...seq(16,t=>fn(1,1-t)).slice(1),...seq(12,t=>fn(1-t,0)).slice(1,-1)]
  line(edge,m,rubber,true)
  if(gpu)line(edge.map(([x,y,z])=>[x*1.012,y,z+.007*Math.sign(z)]),.0035,bright,true)
 }
 for(const rear of [false,true]){
  const [lo,hi]=ranges[rear?2:1],strips=slices(lo,hi)
  const screen=(t,u,d=0)=>{
   const y=join(lo,hi,t),r=rear?.255:.126
   const level=clamp(min(t,1-t)/r),cut=(1-sqrt(1-(1-level)**2))*(rear?.123:.076)
   const w=(rear?join(.757,.808,t):.932)-cut
   return pane(y,(2*u-1)*w,rear,d)
  }
  const whole=y=>seq(24,u=>pane(y,2*u-1,rear))
  draw([...heights.filter(y=>y<lo),lo].map(whole),paint,!rear)
  draw([hi,...heights.filter(y=>y>hi)].map(whole),paint,!rear)
  draw(strips.map(t=>seq(16,u=>screen(t,u))),glass,!rear)
  for(const s of sides)draw(strips.map(t=>{
   const start=screen(t,(s+1)/2)
   return seq(6,u=>pane(start[1],join(start[0]/pane(start[1],1,rear)[0],s,u),rear))
  }),paint,rear?s<0:s>0)
  surround((t,u)=>screen(t,u,.004),rear?.014:.012)
 }
 for(const s of sides){
  const [lo,hi]=ranges[0],strips=slices(lo,hi)
  const openingEdge=(t,u,rear=false,d=0)=>{
   const y=join(lo,hi,t)
   const [,f,,,l]=sample(cell,y)
   const arc=n=>1-sqrt(1-(1-clamp(n))**2)
   const clip=.036*(arc(t/.113)+arc((1-t)/.125))
   const a=rear?.424+.011*t+clip:f+l+.039+clip
   const b=rear?1.134-.079*t-.141*t*t-.079*arc(t/.28)-.147*arc((1-t)/.5):.35+.011*t-clip
   return side(y,join(a,b,u),s,d)
  }
  draw([...heights.filter(y=>y<lo),lo].map(y=>fillSide(y,s)),paint,s>0)
  draw([hi,...heights.filter(y=>y>hi)].map(y=>fillSide(y,s)),paint,s>0)
  for(let i=0;i<3;i++)draw(strips.map(t=>{
   const y=join(lo,hi,t),[,f,b,,l,r]=sample(cell,y)
   const a=i===0?f+l:openingEdge(t,1,i===2)[2],e=i===2?b-r:openingEdge(t,0,i===1)[2]
   return seq(i===2?8:3,u=>side(y,join(a,e,u),s))
  }),paint,s>0)
  for(const rear of [false,true]){
   draw(strips.map(t=>seq(7,u=>openingEdge(t,u,rear))),glassSide,s>0)
   surround((t,u)=>openingEdge(t,u,rear,.004))
  }
  // Hinged vent window, bright channel and rain gutter.
  line(seq(7,t=>side(join(lo,hi,t),-.323+.038*t,s,.005)),.013,rubber)
  line(seq(7,t=>side(join(lo,hi,t),-.323+.038*t,s,.016)),.006)
  line([side(1.032,-.644,s),side(1.143,-.555,s),side(1.334,-.398,s),side(1.418,-.31,s),side(1.437,-.18,s),side(1.443,.113,s),side(1.437,.439,s),side(1.415,.73,s),side(1.373,.933,s),side(1.295,1.076,s),side(1.177,1.27,s,.006),side(1.074,1.443,s,.008)],.009,alloy)
 }
 // Separate bolt-on wings. The front pressing runs back in a long
 // diagonal over the door. The hind wing has a deep rounded skirt.
 const fore=[
  [-1.978,.549,.351,.55,.633],[-1.956,.692,.37,.569,.694],[-1.9,.794,.38,.571,.734],
  [-1.803,.832,.399,.59,.757],[-1.662,.857,.408,.609,.77],[-1.479,.873,.422,.62,.783],
  [-1.281,.866,.438,.625,.79],[-1.092,.827,.479,.637,.789],[-.926,.765,.518,.65,.786],
  [-.811,.689,.582,.675,.782],[-.683,.607,.653,.707,.777],[-.465,.475,.686,.73,.763],
  [-.258,.371,.689,.713,.737],[-.17,.326,.682,.709,.717]]
 const aft=[
  [.507,.318,.658,.7,.711],[.589,.486,.675,.722,.746],[.713,.628,.669,.734,.769],
  [.865,.736,.665,.733,.782],[1.032,.816,.654,.715,.79],[1.222,.856,.643,.69,.796],
  [1.435,.862,.607,.675,.795],[1.637,.84,.573,.66,.786],[1.834,.805,.535,.646,.775],
  [1.986,.745,.498,.625,.751],[2.102,.65,.474,.604,.712],[2.18,.53,.45,.566,.659],
  [2.223,.399,.412,.525,.592],[2.231,.309,.401,.465,.52]]
 for(const s of sides){
  for(const rear of [false,true]){
   const rows=rear?aft:fore,z0=rear?1.3:-1.3
   const arc=seq(gpu?32:20,t=>z0-.357*cos(PI*t))
   const stations=[...new Set([...rows.map(r=>r[0]),...arc,z0-.361,z0+.361])].sort((a,b)=>a-b)
   const profile=z=>{
    const [,h,inner,ridge,width]=sample(rows,z)
    const a=abs(z-z0),hem=a<.3585?.324+sqrt(max(0,.357**2-a*a)):.263
    const span=h-hem,roll=min(.215,span)
    return [[inner-.024,h-.058],[inner,h-.046],[join(inner,ridge,.38),h-.015],
     [join(inner,ridge,.76),h-.002],[ridge,h],[join(ridge,width,.38),h-.058*roll],
     [join(ridge,width,.73),h-.215*roll],[join(ridge,width,.914),h-.431*roll],
     [width-.002,h-.68*roll],[width,h-.77*span],[width-.004,hem+.012],[width-.007,hem],
     [width-.019,hem-.004],[width-.047,hem+.002],[min(inner,.513),hem+.007]]
     .map(([x,y])=>[s*x,y,z])
   }
   draw(stations.map(profile),paint,s>0)
   for(const z of [stations[0],stations[stations.length-1]])
    draw([profile(z),profile(z).map(([x,y,z])=>[x*.913,.248,z+(z<z0?.037:-.037)])])
   line(arc.map(z=>profile(z)[11]),.006,paint)
   // Dark tub behind the visible opening. Leave space for steering lock.
   draw(arc.map(z=>{
    const h=.329+sqrt(max(0,.357**2-(z-z0)**2))
    return [[s*.505,.24,z],[s*.505,h,z],[s*.742,h,z]]
   }),black)
   if(rear)line(rows.slice(1,-1).map(([z,h,i,r])=>[s*join(i,r,.29),h-.026,z]),.0045,gap)
  }
  // Body moulding runs from the bonnet side into the rear quarter.
  line([[s*.418,.833,-1.757],[s*.45,.879,-1.483],[s*.50,.92,-1.16],[s*.568,.955,-.918],
   [s*.669,.975,-.72],[s*.704,.983,-.567],[s*.718,.982,-.26],[s*.72,.98,.171],
   [s*.718,.975,.484],[s*.697,.968,.763],[s*.669,.953,1.12],[s*.647,.937,1.459],[s*.633,.9,1.698]],.01)
  line([[s*.728,.31,-.456],[s*.719,.302,-.23],[s*.718,.304,.18],[s*.718,.308,.59]],.013,alloy)
  const shut=[[s*.698,.545,-.607],[s*.709,.686,-.611],[s*.702,.885,-.613],[s*.701,.999,-.615],
    side(1.054,-.62,s,.011),side(1.297,-.414,s,.011),side(1.42,-.299,s,.012),
    side(1.429,.269,s,.011),side(1.424,.391,s,.01),side(1.056,.386,s,.01),
    ...[.055,.23,.48,.69,.864,.955].map(t=>waist(.391,t,s)),waist(.321,.977,s),waist(.026,.978,s),waist(-.215,.97,s)]
  line(shut,.0039,gap)
  oval(s*.728,.88,.242,.009,.025,.074,gap)
  line([[s*.731,.878,.165],[s*.758,.882,.206],[s*.765,.884,.281],[s*.748,.885,.321],[s*.727,.886,.33]],.011)
  oval(s*.75,.885,.324,.018,.018,.019,alloy)
  oval(s*.732,.827,.324,.009,.012,.012,bright)
  // Small round stalk mirrors.
  line([[s*.698,1.004,-.552],[s*.758,1.043,-.533],[s*.812,1.105,-.527]],.011,alloy)
  oval(s*.809,1.112,-.528,.063,.063,.029,nickel)
  face(s*.809,1.112,-.505,.054,.009,alloy).rotation.y=-s*.18
 }
 // Boot aperture folded around the back panel. T-bar, lock and number lamp.
 const lid=tail.slice(0,-1).map((r,i)=>deck(r,[.63,.69,.75,.797,.829,.854,.865,.857,.817][i],.002))
 line([...seq(15,t=>deck(tail[0],(2*t-1)*.63,.003)),...lid.slice(1),
  ...seq(15,t=>deck(tail[8],.817*(1-2*t),.002)).slice(1),...lid.slice(1,-1).reverse().map(([x,y,z])=>[-x,y,z])],.0042,gap,true)
 oval(0,.798,2.117,.043,.039,.024,nickel,-.64)
 face(0,.8,2.136,.024,.016,mould,-.66)
 line([[-.064,.771,2.152],[-.041,.787,2.153],[0,.792,2.154],[.041,.787,2.153],[.064,.771,2.152]],.008)
 emblem('B18',.238,.782,2.116,.096,.043,false,-.7)
 block(0,.539,2.244,.501,.138,.025,rubber,.009).rotation.x=-.19
 plate(0,.539,2.264,-.19)
 oval(0,.631,2.216,.124,.031,.045,nickel,-.21)
 block(0,.618,2.245,.121,.011,.021,ivory,.004)
 // The bonnet has a raised centre spine and a chromed bullnose.
 line(nose.slice(2).map(([z,y])=>[0,y+.004,z]),.007,alloy)
 for(const s of sides){
  line(nose.slice(2).map(row=>deck(row,s*.95,.001)),.004,gap)
  line([pane(1.069,.42*s,false,.016),pane(1.127,.21*s,false,.017),pane(1.167,-.025*s,false,.018)],.007,rubber)
  line([pane(1.051,.65*s,false,.011),pane(1.117,.31*s,false,.02),pane(1.14,.146*s,false,.023)],.004,alloy)
 }
 const grille=(a,r=1,z=-1.988)=>{
  const curve=t=>Math.sign(t)*abs(t)**.66
  return [.375*curve(cos(a))*r,.658+.176*curve(sin(a))*r,z-.027+.023*r*r*cos(a)**2]
 }
 const loop=(r,d)=>seq(gpu?48:28,t=>grille(2*PI*t,r,d))
 draw([loop(1,-1.988),loop(1,-1.954),loop(1.06,-1.918),loop(1.1,-1.852)],paint)
 draw([loop(.001,-1.985),loop(1,-1.985)],black)
 line(loop(1,-1.993).slice(1),.012,nickel,true)
 for(let i=-5;i<=5;i++){
  const h=i*.029,a=Math.asin(abs(h/.176)**(1/.66)),w=.364*cos(a)**.66
  line(seq(8,t=>{const x=w*(2*t-1);return [x,.658+h,-2.021+.025*(x/.375)**2]}),.0045,alloy)
 }
 for(let i=-5;i<=5;i++)block(i*.064,.647,-2.019+.00074*i*i,.006,.326-.0024*i*i,.009,nickel,.003)
 emblem('V O L V O',0,.655,-2.034,.353,.054,true)
 oval(0,.854,-1.927,.039,.026,.023,bright)
 face(0,.858,-1.945,.022,.012,mould,.74)
 for(const s of sides){
  const turn=indicators[s>0?1:0],x=s*.554
  // Projecting lamp buckets are blended into the wing, behind a rolled rim.
  oval(x,.662,-1.882,.131,.143,.111,paint)
  face(x,.667,-1.963,.116,.021,rubber)
  face(x,.667,-1.976,.111,.022,nickel)
  face(x,.667,-1.988,.097,.012,mould)
  oval(x,.667,-1.988,.092,.092,.023,headlamp)
  if(gpu)line(seq(25,t=>[x+.092*cos(t*PI*2),.667+.092*sin(t*PI*2),-1.996]).slice(1),.003,alloy,true)
  oval(s*.644,.529,-1.956,.055,.042,.046,nickel)
  oval(s*.644,.529,-1.985,.044,.032,.026,turn)
  const tx=s*.632
  // The lens is a single tapered oval set in a bright bezel. The
  // upper amber sector and two red circuits share the moulded flutes.
  oval(tx,.675,2.032,.073,.136,.078,paint,-.42)
  oval(tx,.689,2.062,.066,.122,.043,rubber,-.415)
  const profiles=[[-.099,.003],[-.096,.021],[-.087,.037],[-.067,.049],[-.043,.053],
    [-.026,.054],[.023,.0535],[.042,.052],[.066,.048],[.084,.041],[.096,.029],[.101,.016],[.102,.003]]
  const local=(x,y,d)=>[tx+s*x,.698+y-.002*x,2.106-.425*y+d]
  const arc=(a,b,m)=>draw(profiles.slice(a,b).map(([v,w])=>seq(12,t=>{
   const k=2*t-1
   return local(w*k,v,.013*(1-k*k)*w/.054)
  })),m,s<0)
  arc(0,6,brakeChamber);arc(5,7,red);arc(6,13,turn)
  const rim=[...profiles.map(([v,w])=>local(w,v,0)),...profiles.slice().reverse().map(([v,w])=>local(-w,v,0))]
  draw([rim,rim.map(([x,y,z])=>[tx+(x-tx)*1.148,.698+(y-.698)*1.061,z-.006]),
    rim.map(([x,y,z])=>[tx+(x-tx)*1.141,.698+(y-.698)*1.083,z-.031])],nickel)
  line(rim,.0048,nickel,true)
  line(seq(8,t=>local((2*t-1)*.053,.023,.013*(1-(2*t-1)**2))),.0021,gap)
  if(gpu)for(const y of [-.046,-.032,-.017,.002,.013,.043,.059]){
   const w=sample(profiles,y)[1]
   line(seq(6,t=>local((2*t-1)*w,y,.013*(1-(2*t-1)**2)*w/.054)),.001,y>.023?turn:unlitRed)
  }
  face(tx,.652,2.136,.032,.008,unlitRed,-.415)
  face(tx,.652,2.14,.024,.008,brakeChamber,-.415)
  face(s*.289,.335,2.308,.046,.054,nickel)
  face(s*.289,.335,2.34,.039,.019,backChamber)
 }
 for(const sign of [-1,1]){
  const y=sign>0?.404:.412,tip=sign>0?2.346:-2.078
  const path=[[0,0],[.205,.008],[.413,.027],[.601,.061],[.702,.094],[.757,.141],[.776,.199],[.774,.289],[.755,.393]]
  const bumper=[...path.slice(1).reverse().map(([x,z])=>[-x,z]),...path].map(([x,d],i,A)=>{
   const a=A[max(0,i-1)],b=A[min(i+1,A.length-1)]
   const ang=Math.atan2(b[1]-a[1],b[0]-a[0])
   return [[-.063,-.034],[-.06,-.006],[-.052,.008],[-.031,.014],[.031,.014],[.052,.006],[.058,-.012],[.057,-.052]]
    .map(([h,e])=>[x+sin(ang)*e,y+h,tip+sign*(e*cos(ang)-d)])
  })
  draw(bumper,nickel)
  for(const s of sides){
   const x=s*.425,z=tip-sign*.015
   block(x,y,z-sign*.082,.053,.044,.219,black)
   block(x,y+.008,z,.067,.229,.092,nickel,.031).rotation.x=-sign*.073
   block(x,y+.008,z+sign*.044,.03,.146,.011,rubber,.005)
  }
 }
 plate(0,.393,-2.101,0,true)
 // Cabin, two low-back front seats, a pleated bench and a thin horn ring.
 block(0,.478,.02,1.228,.091,1.745,black)
 block(0,.882,-.595,1.235,.208,.253,mould,.07)
 block(0,.951,-.583,1.226,.044,.264,paint,.02)
 block(0,.937,1.258,1.201,.099,.654,black,.038)
 block(0,.591,.759,1.181,.177,.48,vinyl,.077)
 block(0,.818,.995,1.177,.454,.156,vinyl,.063).rotation.x=.168
 for(const s of sides){
  const x=s*.321
  block(x,.583,.028,.518,.153,.477,vinyl,.065)
  block(x,.855,.236,.524,.581,.132,vinyl,.056).rotation.x=.181
  block(x,.855,.189,.408,.481,.073,ivory,.034).rotation.x=.181
  block(s*.644,.755,.073,.035,.494,1.601,vinyl,.017)
  block(s*.622,.79,.036,.059,.046,.263,ivory)
  if(gpu)for(let i=-3;i<=3;i++)
   line([[x+i*.049,.635,.929],[x+i*.049,.939,.978]],.0033,ivory)
 }
 const wheel=(a,r)=>[-.316+r*cos(a),.92+r*sin(a)*.74,-.316-r*sin(a)*.673]
 line(seq(32,t=>wheel(t*2*PI,.186)).slice(1),.013,ivory,true)
 line(seq(24,t=>wheel(t*2*PI,.119)).slice(1),.005,alloy,true)
 for(const a of [0,PI,1.5*PI])line([wheel(a,0),wheel(a,.182)],.009,alloy)
 line([[-.316,.77,-.577],wheel(0,0)],.021,black)
 oval(-.316,.921,-.316,.046,.035,.038,mould)
 line([[0,.522,-.254],[0,.734,-.114]],.009,alloy)
 oval(0,.734,-.114,.029,.029,.029,black)
 block(0,1.287,-.449,.214,.066,.03,ivory)
 line([[0,1.311,-.462],[0,1.416,-.451]],.008,alloy)
 // Exhaust end is kept in body space for the cold-start plume.
 line([[-.327,.228,1.321],[-.333,.183,1.878],[-.382,.171,2.137],[-.382,.175,2.297]],.028,alloy)
 face(-.382,.175,2.298,.023,.005,black)
 body.userData.outlet=new T.Vector3(-.382,.175,2.304)
 body.userData.classicLights={front:[.554,.667,-2.012],rear:[.632,.697,2.14],reverse:[.289,.335,2.353]}
}
