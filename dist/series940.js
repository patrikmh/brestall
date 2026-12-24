// 900 series. Distances are in metres from the axle midpoint. The 945
// keeps the long roof, narrower upright lamp clusters and one-piece hatch.
// The saloon's outer lamps wrap round the wing, its inner pair lift with
// the lid. Both share the scuttle, front doors and lower body dies.
export function series940(ctx){
 const {T,model,spec,body,mesh,loft,tube,box,cyl,rounded,std,paint,glass,sidePane,
  gap,rubber,mould,alloy,bright,gpu,red,brakeChamber,backChamber,
  indicators,headlamp,plate,emblem}=ctx
 const estate=model===945, {sin,cos,PI:pi,sqrt,abs,max,min}=Math
 const sides=[-1,1],ax=spec.base/2
 const range=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
 const mix=(a,b,t)=>a+(b-a)*t, sat=t=>max(0,min(1,t))
 const skin=(rows,m=paint)=>loft(body,rows,m)
 const bead=(pts,r=.003,m=gap,loop=false)=>tube(body,pts,r,m,loop)
 const block=(...args)=>rounded(body,...args)
 const disc=(x,y,z,r,h,m,n=18)=>{
  const o=cyl(body,x,y,z,r,h,m,n);o.rotation.x=pi/2;return o
 }
 const front=-2.305,back=front+spec.length,nose=front+.116,tail=back-.124
 const belt=.924,roof=spec.height-.039,fw=-.82,b=.242,c=1.18
 const screen=t=>mix(fw,-.222,t)-.013*sin(t*pi)
 const rear=t=>estate?tail-.137*t-.033*t*t:1.77-.607*t-.023*t*t
 const chrome=std(0xd0d5d9,.25,.72,{side:T.DoubleSide})
 const graphite=std(0x282c30,.5,.08,{side:T.DoubleSide})
 const clear=std(0xd6d9db,.22,.35,{side:T.DoubleSide})
 const vinyl=std(0x282729,.72,.01),cloth=std(estate?0x63594b:0x444955,.92,0)
 const windowMat=gpu?glass:sidePane
 if(!gpu)windowMat.side=T.DoubleSide

 // A flat shoulder runs over both wheel openings. The sides tuck under
 // the doors, with a second pressed line just below the rub strip.
 const rise=z=>sat((fw-z)/(fw-nose))
 const beltY=z=>belt-.116*rise(z)**1.43+(estate?0:.031*sat((z-rear(0))/(tail-rear(0))))
 const taper=z=>.062*sat((nose+.203-z)/.203)**2+.043*sat((z-tail+.157)/.157)**2
 const flank=(y,z)=>{
  const r=sat((beltY(z)-y)/.069),low=sat((.51-y)/.269)
  return .867-.018*((y-.613)/.364)**2-.036*low*low-.031*(1-r)**2-taper(z)
 }
 const side=(s,y,z,d=0)=>[s*(flank(y,z)+d),y,z]
 const ar=.374,n=gpu?28:18
 const stations=[0,.012,.033,.068,.107,.158,.22,.303,.362].map(h=>nose+h)
 for(const a of [-ax,ax]){
  stations.push(a-.4,a-.386,...range(n,t=>a-ar*cos(t*pi)),a+.386,a+.4)
  if(a<0)stations.push(-.92,fw,-.61,-.33,0,b,.48,.743,.926)
 }
 stations.push(1.81,1.922,2.126,2.241,...[.151,.11,.07,.042,.024,.01,0].map(h=>tail-h))
 const cut=z=>{
  const d=abs(abs(z)-ax)
  if(d<=ar+.00001)return spec.rolling+(z<0?.36:.349)*sqrt(max(0,1-(d/ar)**2))
  if(z>ax)return .267+.041*sat((z-ax-ar)/.45)
  return z< -ax?.253:.229
 }
 const section=z=>{
  const y=cut(z),h=beltY(z)
  return [y,mix(y,.691,.08),mix(y,.691,.43),mix(y,.691,.75),.691,.728,
   h-.059,h-.035,h-.018,h-.008,h]
 }
 for(const s of sides){
  skin(stations.map(z=>section(z).map(v=>side(s,v,z))))
  for(const a of [-ax,ax]){
   const edge=(t,r,d)=>side(s,spec.rolling+(r-(a<0?.014:.025))*sin(t*pi),a-r*cos(t*pi),d)
   skin(range(n,t=>[[.359,.003],[.362,.006],[.373,.008],
    [.394,.006],[.403,.002],[.409,-.002]].map(([r,d])=>edge(t,r,d))))
   skin(range(n,t=>[edge(t,.359,.003),edge(t,.359,-.115),edge(t,.359,-.346)]),gap)
   // Stop the inner panel at the sill, above the tyre contact patch.
   skin(range(n,t=>[[s*.526,.254,a-ar*cos(t*pi)],edge(t,.359,-.346)]),gap)
   block(s*.714,.222,a+.391,.216,.224,.014,rubber,.006).rotation.x=-.14
  }
  block(.816*s,.245,0,.062,.047,1.995,mould,.013)
  const beltStrip=(z1,z2)=>skin(range(10,t=>{
   const z=mix(z1,z2,t),r=min(1,t*13,(1-t)*13)
   return [[.487,0],[.491,.009],[.504,.014],[.55,.014],[.559,.009],[.561,0]]
    .map(([y,d])=>side(s,y,z,d*r))
  }),graphite)
  beltStrip(-1.026,1.011);beltStrip(1.743,tail-.284)
  bead(range(12,t=>side(s,.546,mix(-1.013,1.006,t),.015)),.003,chrome)
  bead(range(5,t=>side(s,.546,mix(1.758,tail-.285,t),.015)),.003,chrome)
  bead(range(16,t=>side(s,.295,mix(fw+.018,.93,t),.001)))
  for(const z of [fw,b,c]){
   const cutLine=z===c?[[.936,.293],[.967,.426],[1.04,.535],[1.1,.598],[1.155,.633],[c,.667]]
    :[.296,.39,.484,.544,.623,.668].map(y=>[z+(z===fw?.022*sat((.68-y)/.4):0),y])
   bead([...cutLine,...[.716,.781,.843,.869,.892,.911,belt].map(y=>[z,y])].map(([z,y])=>side(s,y,z,.002)))
  }
  for(const z of [b-.148,c-.166]){
   const h=.821,x=flank(h,z)
   block(s*(x+.004),h,z,.02,.061,.195,gap,.01)
   block(s*(x+.016),h+.011,z,.025,.032,.176,graphite,.009,2)
   if(z===b-.148)cyl(body,s*(x+.027),h+.011,z+.069,.01,.006,alloy,12).rotation.z=pi/2
  }
  const lamp=indicators[s>0?1:0]
  block(s*.867,.684,-.938,.014,.036,.082,gap,.006)
  block(s*.875,.684,-.938,.01,.028,.072,lamp,.005)
  if(s<0){
   const corners=[]
   for(const k of range(23,(_,k)=>k)){
    const a=pi*k/12
    corners.push(side(s,.723+.072*Math.sign(sin(a))*abs(sin(a))**.35,
     1.858+.087*Math.sign(cos(a))*abs(cos(a))**.35,.002))
   }
   bead(corners,.0025,gap,true)
  }
 }
 // The centre tunnel, sill returns and two dark inner wheel housings
 // close the bottom even from low angles.
 block(0,.325,.075,1.154,.181,4.24,gap,.034)
 for(const [z,d] of [[0,2.019],[2.074,.607],[-1.95,.36]])block(0,.32,z,1.625,.143,d,gap,.036)
 for(const end of [nose,tail]){
  const h=beltY(end)
  const inset=estate?.034:.029,half=estate?.37:.394
  const p=estate?.741:.732
  const sections=end===nose?[[.251,0],[.49,0],[.599,0],[.77,0],[h,0]]:
   [[.297,0],[.496,0],[.549,0],[p-.109,0],[p-.102,.35],[p-.09,.92],[p-.079,1],
    [p+.063,1],[p+.078,.93],[p+.086,.22],[p+.09,0],[h-.02,0],[h,0]]
  // Sample the precise wing edge even between its crease stations.
  // This keeps the rolled top corners closed above the light clusters.
  const ys=section(end)
  for(const y of ys){
   const i=sections.findIndex(([v])=>v>=y)
   if(i<=0||sections[i][0]===y)continue
   const [lo,a]=sections[i-1],[hi,b]=sections[i]
   sections.splice(i,0,[y,mix(a,b,(y-lo)/(hi-lo))])
  }
  skin(sections.map(([y,depth])=>{
   const i=ys.findIndex(v=>v>=y)
   const x=i<=0?flank(y,end):mix(flank(ys[i-1],end),flank(ys[i],end),(y-ys[i-1])/(ys[i]-ys[i-1]))
   const seq=[[0,1],[half-.07,1],[half-.051,.91],[half-.031,.44],[half-.014,.06],[half,0],[x,0]]
   return [...seq.slice(1).reverse().map(([x,k])=>[-x,k]),...seq].map(([x,k])=>[x,y,end-inset*depth*k])
  }))
 }
 // Bonnet centre crease, wiper plenum and short high saloon boot.
 const curve=(u,t,forward)=>(1-u*u)*(forward?-.068+.038*t:estate?.013*t:.038-.017*t)
 const deck=(u,z,forward)=>{
  const h=beltY(z),k=forward?sat((z-nose)/(fw-nose)):sat((tail-z)/(tail-rear(0)))
  return [u*flank(h,z),h+.023*k*(1-u*u)+(.014+.005*(forward?1:0))*sin(k*pi)*(1-u**6),z+k*curve(u,0,forward)]
 }
 for(const forward of estate?[true]:[true,false]){
  const lo=forward?nose:rear(0),hi=forward?fw:tail
  skin(range(16,t=>range(22,v=>deck(2*v-1,mix(lo,hi,t),forward))))
  for(const s of sides){
   const path=range(16,t=>deck(s*(forward?.903:.827),mix(lo,hi,t),forward))
   bead(path,.0033)
   if(forward){
    bead(range(14,t=>deck(s*(.446+.25*t),mix(lo+.015,hi-.128,t),true)),.005,paint)
    for(let i=0;i<15;i++){
     const [x,y,z]=deck(s*(.115+i*.037),fw-.091,true)
     box(body,x,y+.002,z,.017,.005,.046,graphite)
    }
   }
  }
 }

 // Windshield, side glass and roof all share a single tumblehome.
 // Draw successively inset outlines to round each window corner without
 // placing a dark opaque shell inside the glazed area.
 const width=t=>flank(belt,fw)-.087*t-.035*t*t
 const edgeZ=(z,t)=>estate?.043*sat((z-rear(t)+.157)/.157)**2*(1-t):0
 const sideWindow=(s,z,t,d=0)=>[s*(width(t)+d-edgeZ(z,t)),mix(belt,roof,t),z]
 const endWindow=(forward,u,t,d=0)=>{
  const z=forward?screen(t):rear(t)
  const bow=mix(!forward&&estate?0:.023,.019,t)
  return [u*(width(t)-(forward?0:edgeZ(z,t))),mix(belt,roof,t)+bow*(1-u*u),
   z+curve(u,t,forward)+(forward?-d:d)]
 }
 function windowPanel(fn,[left,right,bottom,top],lateral=false){
  const ring=(f,d)=>{
   const a=left*f,b=1-right*f,y=bottom*f,h=1-top*f
   const rx=(lateral?.022:.014)*f,ry=.048*f,pts=[]
   const knots=[[b-rx,h-ry],[a+rx,h-ry],[a+rx,y+ry],[b-rx,y+ry]]
   for(let j=0;j<4;j++){
    const [x,v]=knots[j],[x1,v1]=knots[(j+1)%4]
    for(let k=0;k<=3;k++){
     const angle=pi*.5*(j+k/3)
     pts.push(fn(x+rx*cos(angle),v+ry*sin(angle),d))
    }
    const angle=pi*.5*(j+1)
    for(const k of [.1,.24,.4,.6,.76,.9,.972])pts.push(fn(mix(x,x1,k)+rx*cos(angle),mix(v,v1,k)+ry*sin(angle),d))
   }
   return [...pts,pts[0]]
  }
  const jamb=ring(1,0),seal=ring(1.13,.006),edge=ring(1.34,.001)
  skin([ring(0,0),ring(.72,0),jamb])
  skin([jamb,seal,edge],gap)
  const mid=fn(.5,.5,.002)
  const pane=skin([edge,...[.67,.33,0].map(f=>edge.map(pt=>pt.map((v,i)=>mix(mid[i],v,f))))],windowMat)
  if(!gpu){
   const {position:p,uv}=pane.geometry.attributes
   for(let i=0;i<p.count;i++){
    const t=sat((p.getY(i)-belt)/(roof-belt))
    uv.setXY(i,sat(lateral?(p.getZ(i)-screen(t))/(rear(t)-screen(t)):.5+.5*p.getX(i)/width(t)),t)
   }
  }
 }
 const B=t=>b+.033*t,C=t=>c-.085*t
 for(const s of sides){
  const pane=(a,z,margin)=>windowPanel((u,t,d)=>sideWindow(s,mix(a(t),z(t),u),t,d),margin,true)
  pane(screen,B,[.058,.041,.046,.066])
  pane(B,C,[.042,.037,.046,.066])
  // A fixed quarter in the sloping C post. The wagon instead has a
  // long straight cargo aperture and a black vent just behind its door.
  if(estate)pane(C,rear,[.032,.094,.049,.062])
  else{
   const edge=t=>mix(1.628,1.158,t)-.026*t*t
   pane(C,edge,[.066,.252,.047,.184])
   skin(range(12,t=>[sideWindow(s,edge(t),t),sideWindow(s,rear(t),t)]))
  }
  for(const z of [B,C]){
   skin(range(10,t=>[sideWindow(s,z(t)-.034,t,.003),sideWindow(s,z(t)+.034,t,.003)]),graphite)
   bead(range(10,t=>sideWindow(s,z(t),t,.005)))
  }
  const end=estate?tail-.14:1.535
  bead(range(16,t=>sideWindow(s,mix(fw+.031,end,t),.011,.005)),.011,mould)
  bead(range(16,t=>sideWindow(s,mix(fw+.031,end,t),.01,.015)),.003,chrome)
  if(estate)for(let j=0;j<7;j++){
   const h=.65+j*.033
   bead([sideWindow(s,C(h)+.01,h,.007),sideWindow(s,C(h)+.042,h,.007)],.004)
  }
  block(s*.837,.966,-.575,.101,.063,.151,gap,.02)
  block(s*.923,1.004,-.574,.198,.115,.118,graphite,.035,3).rotation.y=s*.197
  block(s*.933,1.004,-.519,.177,.094,.022,gap,.01).rotation.y=s*.197
  block(s*.934,1.004,-.506,.164,.081,.008,alloy,.004).rotation.y=s*.197
 }
 windowPanel((u,t,d)=>endWindow(true,u*2-1,t,d),[.042,.042,.046,.059])
 windowPanel((u,t,d)=>endWindow(false,u*2-1,t,d),estate?[.039,.039,.037,.059]:[.057,.057,.05,.067])
 const crown=(u,t)=>[u*width(1),roof+.019*(1-u*u)+.02*sin(t*pi)*(1-u**6),
  mix(screen(1)+curve(u,1,true),rear(1)+curve(u,1,false),t)]
 skin(range(14,t=>range(26,v=>crown(2*v-1,t))))
 for(const s of sides){
  bead(range(16,t=>crown(s*.987,t)),.008,mould)
  bead(range(9,t=>sideWindow(s,screen(t),t,.002)),.005)
  bead([endWindow(true,s*.44,.054,.009),endWindow(true,s*.44-.306,.117,.027)],.006,mould)
  bead(range(7,t=>endWindow(true,s*.44-.531+t*.633,.117,.027)),.007,rubber)
  if(estate){
   // Slim longitudinal rails with raised centres and three feet.
   const rail=t=>{const [x,y,z]=crown(.839*s,t);return [x,y+.068-.065*abs(2*t-1)**8,z]}
   bead(range(22,t=>rail(.029+.942*t)),.016,graphite)
   for(const t of [.064,.5,.936]){
    const [x,y,z]=crown(.839*s,t)
    block(x,y+.019,z,.052,.066,.148,graphite,.018,2)
   }
  }
 }

 // Large charcoal bumper covers. The bottom lip and stainless pinstripe
 // follow the curved corners all the way to the returns by the arches.
 for(const dir of sides){
  const z=dir<0?front:back
  const path=[]
  for(const s of sides){
   const half=range(10,t=>[s*.727*t,-.029*t*t,0,1])
   for(let i=1;i<=12;i++){
    const t=i*pi/24
    half.push([s*(.727+.157*sin(t)),-.186+.157*cos(t),s*sin(t),cos(t)])
   }
   half.push([s*.884,-.341,s,0],[s*.88,-.397,s,0],[s*.867,-.406,s,0])
   path.push(...(s<0?half.reverse():half.slice(1)))
  }
  function sweep(rows,m){
   const points=rows.map(([h,r])=>path.map(([x,d,u,v])=>[x+u*r,h,z+dir*(d+v*r)]))
   skin(dir<0?points.reverse():points,m)
  }
  sweep([[.309,-.128],[.317,-.049],[.329,-.024],[.35,-.018],[.46,-.005],[.487,-.005],
   [.499,-.008],[.508,-.017],[.514,-.06],[.526,-.124],[.526,-.181]],graphite)
  sweep([[.387,-.014],[.392,-.006],[.396,-.007],[.402,-.014]],gap)
  sweep([[.452,-.009],[.455,0],[.462,0],[.466,-.007]],chrome)
  sweep([[.224,-.15],[.231,-.083],[.247,-.058],[.31,-.043],[.337,-.046],[.347,-.07]],paint)
  sweep([[.208,-.139],[.218,-.08],[.229,-.074],[.239,-.081]],graphite)
 }
 // Deep eggcrate grille and diagonal iron mark. Two distinct rectangular
 // reflector chambers sit under the headlamp wiper on each side.
 const fy=.669
 block(0,fy,nose-.006,.664,.252,.037,gap,.016,2)
 block(0,fy,nose-.023,.653,.238,.024,chrome,.009,2)
 block(0,fy,nose-.033,.632,.219,.013,gap,.006)
 for(let i=-6;i<=6;i++)box(body,.047*i,fy,nose-.04,.006,.215,.01,graphite)
 for(let i=-2;i<=2;i++)box(body,0,fy+i*.043,nose-.04,.625,.006,.011,graphite)
 block(0,fy,nose-.048,.644,.019,.011,bright,.004).rotation.z=-.332
 block(0,fy,nose-.055,.095,.092,.012,chrome,.006)
 block(0,fy,nose-.064,.086,.084,.009,gap,.004)
 if(ctx.shield){
  const mark=std(0xffffff,.31,.38,{map:ctx.shield})
  mesh(body,new T.PlaneGeometry(.084,.082),mark,0,fy,nose-.07).rotation.y=pi
 }else emblem('VOLVO',0,fy,nose-.07,.082,.017,true)

 // The front corners and wraparound tail light chambers are swept
 // surfaces. Each gets its own UV rectangle for the live lens texture.
 function corner(s,dir,lo,hi,inner,depth,mat){
  const z=dir<0?nose:tail
  const stations=[0,.031,.13,.26,.38,.418,.455,.493,.53,.568,.606,.641,.69,.76,.83,.9,.972,1]
  const ys=[0,.031,.105,.28,.5,.72,.895,.969,1]
  const lines=ys.map(v=>{
   const y=mix(lo,hi,v),q=abs(2*v-1)**6
   return stations.map(u=>{
    const d=depth-.003*q-.004*abs(2*u-1)**14
    // Round the edge before following the actual wing. A single
    // ellipse here would cut into the pressed corner at the shoulder.
    const a=pi*.5*sat((u-.38)/.226)
    const end=z-dir*.161*sat((u-.606)/.394)
    const x=mix(inner,flank(y,end)-.028,sat(u/.38))+(.028+d)*sin(a)
    return [s*x,y,end+dir*d*cos(a)]
   })
  })
  const flip=s!==dir
  const lens=skin(flip?lines.map(row=>row.reverse()):lines,mat)
  const {uv}=lens.geometry.attributes
  ys.forEach((v,j)=>stations.forEach((u,i)=>uv.setXY(j*stations.length+i,flip?1-stations[stations.length-1-i]:u,v)))
 }
 for(const s of sides){
  const light=indicators[s>0?1:0]
  block(s*.528,fy,nose-.007,.399,.228,.033,gap,.009)
  block(s*.527,fy,nose-.019,.387,.212,.018,chrome,.007)
  for(const [x,w,m] of [[.391,.099,ctx.driving],[.579,.263,headlamp]]){
   block(s*x,fy,nose-.026,w,.199,.011,m,.005)
  }
  corner(s,-1,.548,.789,.716,.012,gap)
  corner(s,-1,.555,.666,.723,.021,light)
  corner(s,-1,.668,.781,.723,.021,clear)
  block(s*.531,.54,nose-.012,.414,.046,.039,paint,.011)
  disc(s*.42,.536,nose-.035,.013,.028,rubber,12)
  bead([[s*.42,.536,nose-.05],[s*.433,.579,nose-.052],[s*.581,.597,nose-.049]],.006,graphite)
  bead([[s*.414,.59,nose-.049],[s*.695,.605,nose-.05]],.008,rubber)
  block(s*.616,.28,nose-.056,.213,.084,.021,gap,.006)
  block(s*.616,.28,nose-.069,.187,.066,.012,clear,.005)
 }
 block(0,.388,front+.014,.524,.153,.016,gap,.008)
 plate(0,.391,front+.007,0,true)
 block(0,.283,front+.047,.967,.081,.013,gap,.006)
 for(let i=-8;i<=8;i++)box(body,i*.055,.28,front+.039,.006,.074,.009,graphite)

 const py=estate?.741:.732,pz=tail-(estate?.024:.018)
 block(0,py,pz-.004,.512,.129,.012,gap,.005)
 plate(0,py,pz)
 block(0,py+.088,tail+.009,estate?.741:.627,.034,.057,estate?graphite:paint,.013,2)
 for(const s of sides){
  block(s*.146,py+.072,tail+.008,.088,.009,.038,clear,.004)
  const signal=indicators[s>0?1:0]
  if(estate){
   // Slim red / clear / amber / red four-cell lens on the D pillar.
   corner(s,1,.54,.925,.729,.009,gap)
   corner(s,1,.548,.657,.737,.019,red)
   corner(s,1,.661,.743,.737,.019,signal)
   corner(s,1,.747,.821,.737,.019,backChamber)
   corner(s,1,.825,.918,.737,.019,brakeChamber)
   bead([[s*.661,.536,tail+.002],[s*.701,.544,tail+.002],[s*.72,.582,tail+.002],
    [s*.723,.923,tail+.002],...range(12,t=>endWindow(false,.932*s,t,.003))],.004)
   bead(range(12,t=>sideWindow(s,rear(t)-.056,t,.003)),.004)
  }else{
   // Leave the opening seam between the fixed and moving chambers black.
   corner(s,1,.606,.838,.665,.012,gap)
   corner(s,1,.614,.685,.672,.022,red)
   corner(s,1,.688,.762,.672,.022,signal)
   corner(s,1,.765,.831,.672,.022,brakeChamber)
   block(s*.509,.722,tail+.004,.303,.232,.023,gap,.011,2)
   for(const [y,h,m] of [[.65,.069,red],[.725,.074,backChamber],[.797,.064,brakeChamber]])
    block(s*.509,y,tail+.015,.29,h,.014,m,.006,2)
   bead([[s*.654,.59,tail+.003],[s*.663,.658,tail+.003],[s*.665,.829,tail+.003],
    [s*.657,.89,tail+.003],[s*.643,beltY(tail),tail]])
  }
 }
 if(estate){
  bead([[-.661,.536,tail+.002],[0,.533,tail+.002],[.661,.536,tail+.002]],.004)
  disc(0,.936,tail+.019,.019,.052,graphite)
  bead([[0,.936,tail+.049],[-.046,.964,tail+.041],[-.298,.981,tail+.004]],.009,mould)
  bead(range(9,t=>endWindow(false,-.639+t*.583,.116,.018)),.009,rubber)
 }else{
  bead([[-.654,.59,tail+.003],[0,.587,tail+.003],[.654,.59,tail+.003]],.003)
  disc(.311,.729,tail-.008,.018,.023,chrome)
  disc(.311,.729,tail+.005,.012,.005,graphite)
  box(body,.311,.729,tail+.009,.003,.014,.003,alloy)
 }
 const badgeY=estate?.633:.884
 emblem('VOLVO',estate?-.596:-.515,badgeY,tail+.003,.196,.03)
 // Both body styles were badged 940. The digits sit on individual
 // black backing pieces, with the upper face picking up the sky.
 const bx=estate?.615:.544
 const digits=[
  [[.09,.12],[.2,.06],[.8,.06],[.94,.18],[.94,.84],[.8,.94],[.18,.94],[.06,.83],[.06,.59],[.17,.48],[.94,.48]],
  [[.79,0],[.79,.93],[.71,.93],[.03,.37],[.03,.29],[1,.29]],
  [[.21,.06],[.08,.18],[.08,.82],[.21,.94],[.8,.94],[.94,.83],[.94,.18],[.8,.06],[.21,.06]]
 ]
 digits.forEach((path,i)=>{
  for(const [r,d,m] of [[.004,.003,gap],[.0026,.006,bright]])
   bead(path.map(([x,y])=>[bx+(i-1)*.045+(x-.5)*.038,badgeY+(y-.5)*.031,tail+d]),r,m)
 })
 // High stop lamp sits just inside the heated backlight.
 const [,stopY,stopZ]=endWindow(false,0,.135)
 const tilt=estate?-.28:-.951
 block(0,stopY-.013,stopZ-.063,.249,.073,.093,mould,.018,2).rotation.x=tilt
 const stop=block(0,stopY,stopZ-.011,.204,.031,.01,brakeChamber,.005)
 stop.rotation.x=tilt;stop.userData.noBatch=true;body.userData.stop=stop
 body.userData.classicLights={
  front:[.553,fy,nose-.032],
  rear:[estate?.779:.586,estate?.603:.65,tail+.024],
  brake:[estate?.779:.586,estate?.871:.797,tail+.024],
  reverse:[estate?.779:.509,estate?.783:.725,tail+.024]
 }

 // Charcoal dash, illuminated radio strip, seats with ribbed headrests,
 // and a four-spoke wheel on the live steering column.
 block(0,.418,.243,1.52,.146,2.38,gap,.047)
 block(0,.831,-.676,1.536,.186,.344,vinyl,.031)
 block(-.377,.952,-.584,.458,.128,.16,vinyl,.042,2)
 block(-.377,.946,-.502,.406,.092,.012,gap,.006)
 for(const x of [-.466,-.31]){
  disc(x,.946,-.491,.042,.016,graphite)
  disc(x,.946,-.481,.037,.006,gap)
  box(body,x-.008,.956,-.476,.003,.033,.002,clear).rotation.z=.76
 }
 block(0,.799,-.481,.263,.21,.091,graphite,.013)
 block(0,.805,-.432,.197,.041,.009,gap,.004)
 box(body,0,.81,-.427,.125,.013,.002,alloy)
 const mount=new T.Group(),rs=new T.Group()
 mount.position.set(-.378,1.039,-.371);mount.rotation.x=-.56
 body.add(mount);mount.add(rs);body.userData.rs=rs
 mesh(rs,new T.TorusGeometry(.175,.016,7,36),mould)
 rounded(rs,0,0,0,.198,.113,.054,graphite,.021,2)
 for(const s of sides)for(const k of sides)
  rounded(rs,s*.123,k*.051,0,.089,.03,.027,mould,.01).rotation.z=s*k*.362
 block(0,1.287,-.166,.239,.064,.03,mould,.014)
 block(0,1.287,-.149,.222,.052,.006,alloy,.003)
 block(0,1.336,-.186,.018,.093,.017,gap,.006).rotation.x=-.36
 block(0,.573,.799,1.298,.159,.504,cloth,.054,2)
 block(0,.777,1.128,1.328,.442,.152,cloth,.045,2).rotation.x=.212
 block(0,.84,estate?1.796:1.442,1.47,.098,estate?1.212:.718,vinyl,.024)
 for(const s of sides){
  const x=s*.387
  block(x,.541,-.062,.528,.163,.531,cloth,.052,2)
  block(x,.827,.228,.514,.543,.133,cloth,.047,2).rotation.x=.258
  block(x,.849,.153,.333,.418,.055,vinyl,.025).rotation.x=.258
  block(s*.781,.709,.173,.084,.399,1.941,vinyl,.03)
  for(const [h,z] of [[1.197,.306],[1.09,1.217]]){
   for(const k of sides){
    cyl(body,x+.076*k,h-.103,z,.007,.13,alloy,9)
    block(x+.134*k,h,z,.042,.149,.081,graphite,.017)
    block(x,h+k*.068,z,.279,.038,.084,graphite,.016)
   }
   for(let j=-1;j<=1;j++)block(x,h+j*.032,z,.261,.017,.066,graphite,.008)
  }
 }
 // Rear silencer and right hand downturned outlet in the same frame
 // as the live exhaust plume.
 const tip=[.517,.216,back-.015]
 block(.42,.266,2.012,.261,.16,.413,alloy,.044,2)
 bead([[.42,.25,2.157],[.438,.245,2.238],[.512,.24,back-.12],tip],.034,alloy)
 disc(...tip,.035,.01,chrome,24).rotation.x+=.216
 disc(tip[0],tip[1]-.001,tip[2]+.006,.029,.004,gap,24).rotation.x+=.216
 body.userData.outlet=new T.Vector3(...tip)
}
