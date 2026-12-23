// Swedish 140 De Luxe, model year 1971. All dimensions in metres.
// The lower stamping is shared. The two upper bodies have different
// backlights, rear door apertures and rear headers.
export function series140(ctx){
 const {T,model,body,mesh,loft,tube,box,cyl,rounded,std,paint,glass,sidePane,
  gap,rubber,mould,alloy,bright,gpu,red,brakeChamber,backChamber,
  indicators,headlamp,plate,emblem}=ctx
 const estate=+model===145, {sin,cos,PI:pi,sqrt,abs,max,min}=Math
 const range=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
 const lerp=(a,b,t)=>a+(b-a)*t, clamp=t=>max(0,min(1,t))
 const skin=(rows,m=paint)=>loft(body,rows,m)
 const bead=(pts,r=.004,m=bright,loop=false)=>tube(body,pts,r,m,loop)
 const block=(...args)=>rounded(body,...args)
 const disc=(x,y,z,r,h,m,n=24)=>{
  let o=cyl(body,x,y,z,r,h,m,n);o.rotation.x=pi/2;return o
 }
 const sides=[-1,1],axles=[-1.30,1.30], nose=-2.164,tail=2.267
 const chrome=std(0xdce1df,.2,.79,{side:T.DoubleSide})
 const nickel=std(0x92979a,.25,.68,{side:T.DoubleSide})
 const glassMat=gpu?glass:sidePane
 if(!gpu)glassMat.side=T.DoubleSide
 const cabinFloor=std(0x221f1c,.89,0),vinyl=std(0x44332b,.64,.04)
 const lampWhite=std(0xfaf0d2,.28,.18,{emissive:0xffe6bc,emissiveIntensity:.31})
 const belt=.908,roof=estate?1.413:1.393,fw=-.755,b=.192,c=1.058
 const rise=z=>clamp((fw-z)/(fw-nose))
 const beltY=z=>belt-.086*rise(z)**1.45-(estate?0:.017*clamp((z-1.547)/.72))
 const taper=z=>.045*(clamp((z-tail+.128)/.128)**2+clamp((nose+.133-z)/.133)**2)
 const flank=(y,z)=>.863-.021*((y-.651)/.314)**2-.032*clamp((.433-y)/.167)**2
  -.031*clamp((y-(beltY(z)-.049))/.049)**2 - taper(z)
 const a0=flank(belt,fw)
 const side=(s,y,z,d=0)=>[s*(flank(y,z)+d),y,z]
 const rail=(s,t)=>s*(a0-.094*t-.047*t*t)
 const screen=t=>fw+.417*t
 const rear=t=>estate?tail-.131*t-.049*t*t:1.547-.383*t-.061*t*t
 const B=t=>b+.007*t,C=t=>c-(estate?.085:.133)*t
 const rowZ=[nose,-2.14,-2.11,-2.082,-2.04,-1.98,-1.785]
 for(const z of axles) {
  rowZ.push(z-.38,...range(28,t=>z-.365*cos(pi*t)),z+.38)
  if(z<0)rowZ.push(fw,-.68,-.3,b,.5,.807)
 }
 rowZ.push(1.808,1.913,2.053,2.139,2.17,2.2,2.223,2.248,tail)
 const cut=(z,r=.365)=>{
  const d=abs(abs(z)-1.3)
  return d>r+.00001?.257+.065*clamp((abs(z)-1.7)/.52):.318+sqrt(max(0,r*r-d*d))
 }
 for(const s of sides){
  // Use absolute crease heights so the reflections remain level over the wheel cutouts.
  skin(rowZ.map(z=>{
   const y=cut(z),h=beltY(z)
   return [y,lerp(y,.704,.155),lerp(y,.704,.4),lerp(y,.704,.7),.704,.747,.763,.785,
    max(.786,h-.054),h-.022,h-.009,h].map(v=>side(s,v,z))
  }))
  for(const z of axles){
   const rim=(angle,r,d)=>side(s,.318+sin(angle)*r,z+r*cos(angle),d)
   skin(range(30,t=>[[.354,-.024],[.355,.005],[.359,.013],[.365,.015],[.386,.009],[.402,-.004]]
    .map(([r,d])=>rim(t*pi,r,d))))
   skin(range(27,t=>[rim(t*pi,.355,.002),rim(t*pi,.355,-.077),rim(t*pi,.355,-.342)]),gap)
   cyl(body,s*.52,.334,z,.317,.048,gap,28).rotation.z=pi/2
   if(gpu)bead(range(20,t=>rim(pi*t,.358,.013)),.0033,alloy)
   block(s*.697,.269,z+.365,.216,.271,.016,rubber,.005).rotation.x=.12
  }
  // Slim waist moulding bends around both corners. The doors terminate
  // on the front quadrant of the rear arch.
  const waist=range(24,t=>lerp(nose+.121,tail-.156,t))
  bead(waist.map(z=>side(s,.763-.031*rise(z),z,.002)),.009,gap)
  bead(waist.map(z=>side(s,.765-.031*rise(z),z,.008)),.006,bright)
  bead(range(12,t=>side(s,.289,lerp(-.912,.913,t),.003)),.012,alloy)
  for(const z of [fw,b,c]){
   const line=z===c?[[.939,.291],[.928,.371],[.96,.457],[.992,.542],[1.046,.604],[c,.667],[c,.767],[c,.857],[c,belt]]
    :[.28,.327,.38,.45,.57,.682,.738,.822,.858,.884,.899,belt].map(h=>[z,h])
   bead(line.map(([q,y])=>side(s,y,q,.002)),.0036,gap)
  }
  for(const z of [b-.114,c-.138]){
   block(s*.849,.833,z,.023,.043,.115,gap,.01)
   for(const k of sides)block(s*.868,.838,z+k*.072,.046,.026,.026,bright,.008)
   block(s*.891,.844,z,.019,.019,.16,bright,.008)
   cyl(body,s*.888,.829,z+.067,.012,.017,alloy,12).rotation.z=pi/2
  }
  cyl(body,s*.863,.794,b-.059,.012,.013,bright,16).rotation.z=pi/2
  box(body,s*.871,.794,b-.059,.002,.013,.003,gap)
  block(s*.866,.696,-1.039,.009,.038,.151,bright,.004)
  block(s*.872,.696,-1.039,.004,.031,.142,gap,.002)
  if(gpu){
   const badge=ctx.canvas(360,80,(g,w,h)=>{
    g.fillStyle='#15171a';g.fillRect(0,0,w,h);g.fillStyle='#e6e5de'
    g.font='bold 59px Georgia';g.textAlign='center';g.fillText('VOLVO '+model,w/2,61,w-10)
   })
   mesh(body,new T.PlaneGeometry(.14,.03),std(0xffffff,.34,.19,{map:badge}),s*.875,.696,-1.039).rotation.y=s*pi/2
  }
  if(s>0){
   const y=estate?.675:.758,z=2.033
   for(const [x,r,m] of [[.861,.061,rubber],[.865,.055,bright],[.871,.046,alloy]])
    cyl(body,x,y,z,r,.008,m,32).rotation.z=pi/2
   block(.879,y+.006,z,.016,.018,.104,bright,.007)
  }
 }
 // Return lips, front and rear valances, closed underbody.
 block(0,.288,0,1.157,.112,4.216,gap,.047)
 for(const [z,d] of [[0,1.89],[1.974,.568],[-1.921,.48]]){
  block(0,z?.331:.288,z,1.58,.081,d,gap,.031)
 }
 for(const z of [nose,tail]){
  const h=beltY(z)
  if(z===nose){
   skin([cut(z),.352,.426,.498,.565,.716,.767,h-.047,h-.02,h-.007,h].map(y=>
    range(16,t=>[flank(y,z)*(2*t-1),y,z])))
  }else{
   // Pressed recess in the tailgate or across the width of the sedan's
   // rear panel. Rounded dies roll continuously into the lower corners.
   const rows=estate?[[.54,0],[.594,0],[.614,.35],[.634,.86],[.65,1],[.782,1],[.81,.86],[.83,.35],[.84,0],[.85,0]]:
    [[.494,0],[.514,0],[.528,.36],[.539,.81],[.55,1],[.803,1],[.828,.88],[.839,.35],[.846,0],[.85,0]]
   skin([[.322,0],[.388,0],[.449,0],...rows,[h-.018,0],[h-.004,0],[h,0]].map(([y,d])=>{
    const a=estate?.312:.683
    const seq=[[0,1],[a-.092,1],[a-.052,1],[a-.032,.92],[a-.013,.5],[a,.084],[a+.006,0],[flank(y,z),0]]
    return [...seq.slice(1).reverse().map(([x,k])=>[-x,k]),...seq].map(([x,k])=>[x,y,z-(estate?.044:.027)*d*k])
   }))
  }
 }
 // Hood and trunk lids use the same cross-section as the belt at the cowl.
 const bow=u=>1-u*u
 const windBow=(u,t)=>-.054*bow(u)*(1-.43*t)
 const deckBow=(u,t)=>(estate?.012*t:.048-.023*t)*bow(u)
 const deck=(u,z,front)=>{
  const h=beltY(z),k=front?clamp((z-nose)/(fw-nose)):clamp((tail-z)/(tail-rear(0)))
  return [u*flank(h,z),h+.028*k*bow(u),z+k*(front?windBow(u,0):deckBow(u,0))]
 }
 for(const front of estate?[true]:[true,false]){
  const start=front?nose:rear(0),end=front?fw:tail
  skin(range(22,t=>range(28,v=>deck(v*2-1,lerp(start,end,t),front))))
  for(const s of sides){
   const seam=range(13,t=>deck(s*(front?.836:.861),lerp(start,end,t),front))
   bead(seam,.0032,gap)
   if(front)bead(seam.map(([x,y,z])=>[x-.025*s,y-.001,z]),.007,paint)
  }
 }
 // A continuous set of nested rings cuts rounded window corners into the
 // body. Every layer samples the curved surface rather than a flat decal.
 function pane(fn,inset,rad=.068,lateral=false){
  const [l,r,b,t]=inset
  const loop=(f,d,curve)=>{
   const p=[],rr=rad*curve,rx=rr*.51
   const x0=l*f,x1=1-r*f,y0=b*f,y1=1-t*f
   const corners=[[x1-rx,y1-rr],[x0+rx,y1-rr],[x0+rx,y0+rr],[x1-rx,y0+rr]]
   for(let j=0;j<4;j++){
    const [x,y]=corners[j]
    for(let i=0;i<5;i++){
     const a=(j+i*.25)*pi*.5
     p.push(fn(x+rx*cos(a),y+rr*sin(a),d))
    }
    const a=(j+1)*pi*.5,[xx,yy]=corners[(j+1)%4]
    for(let k=1;k<7;k++)p.push(fn(lerp(x,xx,k/7)+rx*cos(a),lerp(y,yy,k/7)+rr*sin(a),d))
   }
   p.push(p[0]);return p
  }
  const sill=loop(1,.001,1),lip=loop(1.16,.007,1),rub=loop(1.35,.005,1),edge=loop(1.51,-.003,1)
  skin([loop(0,0,0),loop(.82,.001,.89),sill])
  skin([sill,lip],gap)
  skin([lip,rub],chrome)
  skin([rub,edge],gap)
  const center=fn(.5,.5,-.003)
  const paneMesh=skin([edge,...[.68,.34,0].map(t=>edge.map(p=>p.map((x,j)=>lerp(center[j],x,t))))],glassMat)
  // Software glazing is a panorama across the complete side of the car.
  // Map it in car coordinates rather than wrapping around each window.
  if(!gpu){
   const {position,uv}=paneMesh.geometry.attributes
   for(let i=0;i<position.count;i++){
    const t=clamp((position.getY(i)-belt)/(roof-belt))
    const u=lateral?(position.getZ(i)-screen(t))/(rear(t)-screen(t)):.5+position.getX(i)/(2*rail(1,t))
    uv.setXY(i,clamp(u),t)
   }
  }
 }
 // Blend the rear corner radius into the glasshouse over the full D-post.
 const corner=(z,t)=>estate?.045*clamp((z-rear(t)+.128)/.128)**2*(1-t):0
 const sidePoint=(s,z,t,d=0)=>[rail(s,t)+s*(d-corner(z,t)),lerp(belt,roof,t),z]
 for(const s of sides){
  const win=(left,right,margin)=>pane((u,t,d)=>sidePoint(s,lerp(left(t),right(t),u),t,d),margin,.083,true)
  win(screen,B,[.059,.037,.052,.065])
  win(B,C,[.042,.044,.052,.065])
  win(C,rear,estate?[.039,.084,.053,.067]:[.075,.23,.06,.085])
  // Fixed chrome divider and pivot of the opening front quarter light.
  const divider=(t,d)=>sidePoint(s,-.436+.054*t,t,d)
  bead([.07,.26,.54,.86].map(t=>divider(t,.001)),.012,gap)
  bead([.07,.26,.54,.86].map(t=>divider(t,.01)),.006,bright)
  block(s*.812,.979,-.439,.018,.016,.042,alloy,.004)
  const jamb=t=>sidePoint(s,B(t),t,.002)
  bead([0,.31,.62,.97].map(jamb),.0033,gap)
  bead([0,.3,.62,.97].map(t=>sidePoint(s,C(t),t,.002)),.003,gap)
  bead(range(18,t=>side(s,.906,lerp(fw+.009,estate?2.151:1.408,t),.003)),.011,bright)
  const v=2.024
  if(estate){
   // The extractor slots are punched directly below the cargo glass.
   block(s*.859,.83,v,.017,.067,.166,alloy,.005)
   block(s*.869,.83,v,.006,.056,.156,gap,.003)
   for(let i=-6;i<=6;i++)box(body,s*.873,.83,v+i*.011,.004,.053,.0037,mould)
  }
  bead([[s*.826,.902,-.515],[s*.858,.936,-.511],[s*.911,.994,-.506]],.012,bright)
  block(s*.938,1.022,-.506,.154,.094,.038,bright,.018,2).rotation.y=.19*s
  block(s*.941,1.022,-.488,.141,.082,.011,gap,.005).rotation.y=.19*s
  block(s*.942,1.022,-.482,.135,.076,.008,alloy,.004).rotation.y=.19*s
 }
 const paneEnd=(front,u,t,d=0)=>{
  const z=front?screen(t):rear(t),y=lerp(front?belt:beltY(rear(0)),roof,t)
  return [u*(rail(1,t)-(front?0:corner(z,t))),y+bow(u)*lerp(!front&&estate?0:.028,.022,t),
   z+(front?windBow(u,t)-d:deckBow(u,t)+d)]
 }
 pane((u,t,d)=>paneEnd(true,2*u-1,t,d),[.031,.031,.067,.07],.103)
 pane((u,t,d)=>paneEnd(false,2*u-1,t,d),estate?[.054,.054,.044,.071]:[.049,.049,.081,.078],.14)
 // Slightly barrelled steel roof with radiused sides flowing into the posts.
 const crown=(u,t)=>{
  const end=lerp(screen(1)+windBow(u,1),rear(1)+deckBow(u,1),t)
  const k=sin(pi*t)**.68
  return [u*rail(1,1),roof+.022*bow(u)+.015*k*(1-u**6),end]
 }
 skin(range(16,t=>range(26,v=>crown(2*v-1,t))))
 for(const s of sides){
  const edge=range(16,t=>crown(s,.009+.975*t))
  bead(edge.map(([x,y,z])=>[x+s*.001,y-.007,z]),.007,paint);bead(edge.map(([x,y,z])=>[x+s*.006,y-.012,z]),.005,bright)
  bead(range(10,t=>sidePoint(s,screen(t*.988),t*.988,.002)),.007,bright)
  const hinge=paneEnd(true,s*.46,.059,.009)
  bead([hinge,paneEnd(true,s*.46-.23,.113,.024),paneEnd(true,s*.46-.36,.133,.031)],.006,alloy)
  bead(range(7,t=>paneEnd(true,s*.46-.41+.6*t,.133,.029)),.006,rubber)
  for(let i=0;i<12;i++){
   const [x,y,z]=deck(s*(.154+i*.034),-.999,true)
   box(body,x,y+.002,z,.014,.004,.058,gap)
  }
 }
 // Polished bumpers wrap past the fenders. Sweep a folded C-section,
 // including the inset black impact strip, along the corner radius.
 for(const dir of sides){
  const y=dir===1?.444:.403,z=dir===1?tail:nose
  const path=[]
  for(const s of sides){
   const half=[...range(4,t=>[s*.761*t,.022+.011*(1-t*t),0,1]),
    ...range(8,t=>[s*(.761+.119*sin(pi*t/2)),-.097+.119*cos(pi*t/2),s*sin(pi*t/2),cos(pi*t/2)]).slice(1),
    [s*.88,-.198,s,0],[s*.875,-.236,s,0],[s*.861,-.253,s,0]]
   path.push(...(s<0?half.reverse():half.slice(1)))
  }
  function sweep(rows,m){
   skin(path.map(([x,d,n,o])=>rows.map(([q,h])=>[x+n*q,y+h,z+dir*(d+o*q)])),m)
  }
  sweep([[-.041,-.045],[.017,-.051],[.04,-.042],[.045,-.029],[.045,.032],[.039,.044],[.025,.052],[-.046,.048]],chrome)
  sweep([[.044,-.026],[.05,-.021],[.055,-.015],[.055,.019],[.049,.025],[.043,.025]],gap)
  for(const s of sides){
   block(s*.491,y,z,.066,.067,.123,gap,.01)
   block(s*.492,y+.006,z+dir*.074,.027,.02,.012,bright,.005)
  }
 }
 // 1971 black rectangular grille and two circular sealed-beam reflectors.
 const beamY=.665
 block(0,beamY,nose-.006,.927,.254,.028,bright,.014,2)
 block(0,beamY,nose-.021,.905,.238,.018,gap,.009)
 for(let i=-21;i<=21;i++)box(body,i*.021,beamY,nose-.032,.005,.23,.009,nickel)
 for(let i=-3;i<=3;i++)box(body,0,beamY+i*.031,nose-.031,.892,.004,.006,mould)
 block(0,beamY,nose-.044,.804,.017,.008,bright,.003).rotation.z=-.278
 // Early medallion is a circular iron mark on the diagonal, offset to
 // the car's left. A dark roundel masks the junction with the slash.
 disc(-.131,.702,nose-.051,.041,.013,bright,28)
 disc(-.131,.702,nose-.059,.034,.005,gap,28)
 block(-.131,.702,nose-.063,.092,.017,.006,mould,.002)
 emblem('VOLVO',-.131,.702,nose-.069,.085,.013,true)
 for(const s of sides){
  const x=s*.603
  block(x,beamY,nose-.009,.286,.249,.036,bright,.018,2)
  block(x,beamY,nose-.019,.269,.23,.027,mould,.013,2)
  block(s*.714,beamY,nose-.031,.039,.18,.019,alloy,.009)
  block(s*.714,beamY,nose-.042,.026,.13,.009,lampWhite,.004)
  for(const k of sides)disc(s*.714,beamY+k*.078,nose-.042,.004,.005,gap,8)
  disc(x,beamY,nose-.031,.11,.015,gap,36)
  disc(x,beamY,nose-.039,.101,.017,bright,36)
  disc(x,beamY,nose-.047,.093,.013,headlamp,36)
  mesh(body,new T.TorusGeometry(.098,.005,6,36),bright,x,beamY,nose-.05)
  // Low corner indicator, integrated into the radiused nose below the grille.
  const signal=indicators[s>0?1:0]
  const cornerLamp=(d,h,m)=>{
   const points=[[.728,nose-.006],[.788,nose-.005],[.809,nose+.006],[.825,nose+.025],[.842,nose+.054],[.85,nose+.096],[.854,nose+.136]]
   const strips=points.map(([u,z],i)=>{
    const a=pi*.5*min(1,i*.246)
    return [[-.007,-h],[d*.63,-h],[d,-h+.006],[d,h-.006],[d*.63,h],[-.007,h]].map(([r,v])=>[s*(u+sin(a)*r),.499+v,z-r*cos(a)])
   })
   skin(s>0?strips:strips.reverse(),m)

  }
  cornerLamp(.006,.036,chrome);cornerLamp(.013,.029,signal)
 }
 for(let j=-4;j<=4;j++)box(body,j*.059,.348,nose-.001,.041,.033,.009,gap)
 plate(0,.299,nose-.073,0,true)
 // The early three-colour lamp has a slim reversing band and a large
 // red double-filament lens. A polished surround rolls into the body.
 const xLamp=estate?.752:.72,hLamp=estate?.69:.679
 const lampW=estate?.113:.145,lampH=estate?.36:.315
 for(const s of sides){
  const x=s*xLamp,y=hLamp,sign=indicators[s>0?1:0]
  const lens=(h0,h1,w,z,d,m,r)=>{
   const l=lampH*(h1-h0),yw=y+lampH*(h0+h1)*.5
   block(x,yw,tail+z,w,l,d,m,r,2)
  }
  lens(-.5,.5,lampW+.012,.001,.027,gap,.013)
  lens(-.494,.494,lampW+.006,.009,.031,chrome,.015)
  lens(-.478,.478,lampW-.005,.018,.022,mould,.01)
  for(const [a,b,m] of [[.092,.473,sign],[-.041,.092,backChamber],[-.29,-.041,brakeChamber],[-.47,-.29,red]]){
   lens(a,b,lampW-.01,.027,.028,m,.011)
   if(gpu&&m!==red){
    for(const dir of sides)disc(x+(lampW/2-.014)*dir,y+(a+b)*lampH/2,tail+.0415,.0031,.003,bright,8)
   }
  }
  if(estate){
   // A narrow painted strip down each side of the glass continues
   // directly into the opening line alongside the lamp carrier.
   const seam=range(16,t=>paneEnd(false,s*(.883+.011*t),t,.002))
   const lower=[[-.049,.505],[-.024,.509],[-.006,.52],[0,.545],[0,.631],[0,.787],[0,.858]].map(([dx,y])=>[s*(.684+dx),y,tail+.003])
   bead([...lower,...seam],.0035,gap)
   block(s*.545,roof+.016,1.995,.05,.023,.188,bright,.011,2)
   block(s*.545,roof+.006,2.088,.05,.042,.049,alloy,.013,2)
   disc(s*.545,roof+.003,2.108,.005,.01,gap,8)
  }else{
   bead([[s*.666,.836,tail-.004],[s*.671,.857,tail+.001],[s*.682,.889,tail+.002]],.0033,gap)
  }
 }
 const ph=estate?.716:.603,pz=tail-(estate?.044:.027)
 block(0,ph,pz+.004,.505,.127,.013,rubber,.006)
 plate(0,ph,pz+.012)
 for(const s of sides){
  block(s*.146,ph+.08,pz+.018,.084,.021,.054,bright,.007)
  box(body,s*.146,ph+.07,pz+.041,.066,.005,.013,lampWhite)
 }
 if(estate){
  block(0,.582,tail+.009,.302,.038,.02,gap,.009)
  for(const s of sides)block(s*.148,.589,tail+.029,.021,.026,.062,bright,.009)
  block(0,.591,tail+.054,.31,.022,.023,bright,.009,2)
  disc(.194,.577,tail+.014,.013,.026,bright,16)
  bead([[-.64,.503,tail+.003],[0,.503,tail+.003],[.64,.503,tail+.003]],.0033,gap)
  disc(0,.912,tail+.023,.015,.044,mould,14)
  bead([[0,.912,tail+.048],[-.06,.94,tail+.038],[-.261,.96,tail+.027]],.006,alloy)
  bead(range(8,t=>paneEnd(false,-.723+.671*t,.121,.021)),.006,mould)
 }else{
  bead(range(17,t=>[(t-.5)*1.336,.843+.009*bow(2*t-1),tail+.003]),.007,gap)
  bead(range(17,t=>[(t-.5)*1.343,.855+.009*bow(2*t-1),tail+.001]),.011,paint)
  disc(0,.782,pz+.015,.026,.028,bright,20)
  disc(0,.782,pz+.03,.016,.005,alloy,16)
  box(body,0,.782,pz+.033,.003,.017,.002,gap)
  block(0,.723,pz+.018,.472,.043,.039,rubber,.014)
  block(0,.729,pz+.047,.448,.034,.049,bright,.014,2)
  block(.445,.752,pz+.005,.195,.037,.011,bright,.005)
  emblem('Automatic',.445,.75,pz+.012,.174,.022)
 }
 const ex=estate?-.491:-.453,ey=estate?.612:.755,ez=estate?tail:pz
 emblem('VOLVO',ex,ey,ez+.006,.208,.028)
 block(ex,ey-.045,ez+.006,.186,.035,.01,bright,.004)
 emblem('de Luxe',ex,ey-.045,ez+.012,.151,.02)
 // Parcel shelf, bench seat, vinyl front seats with pleating and open
 // head restraints, door cards, ribbon speedometer and two-spoke wheel.
 block(0,.524,.116,1.491,.149,2.69,cabinFloor,.028)
 block(0,.664,1.706,1.433,.064,.984,mould,.018)
 if(!estate)block(0,.884,1.205,1.529,.041,.506,cabinFloor,.014)
 block(0,.688,.633,1.371,.136,.517,vinyl,.06,2)
 block(0,.83,.917,1.402,.395,.139,vinyl,.054,2).rotation.x=.204
 block(0,.836,-.721,1.529,.151,.32,mould,.039)
 block(-.379,.895,-.546,.46,.106,.064,gap,.023)
 box(body,-.379,.908,-.513,.386,.017,.007,nickel)
 const steering=mesh(body,new T.TorusGeometry(.176,.014,6,36),mould,-.378,.922,-.35)
 steering.rotation.x=-.398
 block(-.378,.92,-.35,.351,.034,.033,mould,.01)
 block(-.378,.92,-.35,.112,.072,.054,gap,.016)
 block(0,1.278,-.308,.218,.065,.028,mould,.011)
 box(body,0,1.344,-.324,.014,.134,.013,gap).rotation.x=-.24
 for(const s of sides){
  const x=s*.372
  block(x,.629,-.108,.548,.132,.468,vinyl,.043)
  block(x,.836,.121,.55,.49,.121,vinyl,.05,2).rotation.x=.221
  block(s*.768,.736,.045,.089,.336,1.786,cabinFloor,.023)
  for(const k of sides){
   cyl(body,x+.109*k,1.093,.186,.008,.113,alloy,9)
   block(x+.128*k,1.167,.191,.034,.134,.061,mould,.014)
   block(x,1.168+k*.053,.191,.269,.037,.061,mould,.016)
  }
  if(gpu)for(let k=-4;k<=4;k++){
   box(body,x+k*.051,.834,.185,.004,.403,.004,cabinFloor).rotation.x=.221
  }
 }
 const pipe=[[-.31,.222,1.532],[-.43,.195,2.079],[-.49,.198,2.213],[-.562,.207,2.379]]
 bead(pipe,.028,alloy)
 disc(-.563,.207,2.381,.024,.004,gap,18).rotation.y=-.419
 body.userData.outlet=new T.Vector3(...pipe[3])
 body.userData.classicLights={
  front:[.603,beamY,nose-.056],rear:[xLamp,hLamp-.29*lampH,tail+.044],reverse:[xLamp,hLamp+.025*lampH,tail+.044]
 }
}
